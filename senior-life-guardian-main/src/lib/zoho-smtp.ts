/**
 * Envío de correo vía SMTP de Zoho Mail (sin dependencias externas).
 */
import tls from "node:tls";
import { SITE_ORIGIN } from "@/lib/market";
import { SENIOR_SAFE_SUPPORT_EMAIL } from "@/lib/senior-safe-ai";

export const ZOHO_SUPPORT_AUDIT_BCC = "enriquecasadesign@gmail.com";
export const SENIOR_SAFE_ADMIN_EMAIL = "administrador@alarmaseniorsafe.cl";

export type SendSupportEmailInput = {
  to: string;
  subject: string;
  textBody: string;
  htmlBody: string;
  /** Message-ID del correo entrante (para threading). */
  inReplyTo?: string | null;
  references?: string | null;
  /** BCC adicional (p. ej. copia al administrador). */
  bcc?: string | string[];
  /** No agrega el BCC de auditoría. Útil cuando el aviso ya se envía directo a cada bandeja. */
  omitDefaultBcc?: boolean;
  /** Cabeceras extra (p. ej. correos transaccionales de facturación). */
  extraHeaders?: Record<string, string>;
};

export type ZohoSmtpConfig = {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  from: string;
  bcc: string;
};

export function getZohoSmtpConfig(): ZohoSmtpConfig | null {
  const user = process.env.ZOHO_SMTP_USER?.trim();
  const password = process.env.ZOHO_SMTP_PASSWORD?.trim();
  if (!user || !password) return null;

  const fromName = process.env.ZOHO_SMTP_FROM_NAME?.trim() || "Senior Safe";
  const fromEmail = process.env.ZOHO_SMTP_FROM?.trim() || user || SENIOR_SAFE_SUPPORT_EMAIL;

  return {
    host: process.env.ZOHO_SMTP_HOST?.trim() || "smtp.zoho.com",
    port: Number(process.env.ZOHO_SMTP_PORT || "465"),
    secure: (process.env.ZOHO_SMTP_SECURE ?? "true") !== "false",
    user,
    password,
    from: `"${fromName.replace(/"/g, "")}" <${fromEmail}>`,
    bcc: process.env.ZOHO_SMTP_BCC?.trim() || ZOHO_SUPPORT_AUDIT_BCC,
  };
}

function b64(s: string): string {
  return Buffer.from(s, "utf8").toString("base64");
}

function escapeHeaderValue(v: string): string {
  return v.replace(/[\r\n]/g, " ").trim();
}

function collectBccRecipients(
  cfg: ZohoSmtpConfig,
  extra?: string | string[],
  omitDefaultBcc?: boolean,
): string[] {
  const list: string[] = [];
  if (!omitDefaultBcc && cfg.bcc.trim()) list.push(cfg.bcc.trim());
  if (extra) {
    const extras = Array.isArray(extra) ? extra : [extra];
    list.push(...extras.map((s) => s.trim()).filter(Boolean));
  }
  return [...new Set(list)];
}

function buildMimeMessage(input: SendSupportEmailInput, cfg: ZohoSmtpConfig): string {
  const boundary = `ss_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const date = new Date().toUTCString();
  const messageId = `<${Date.now()}.${Math.random().toString(36).slice(2)}@alarmaseniorsafe.cl>`;
  const bccList = collectBccRecipients(cfg, input.bcc, input.omitDefaultBcc);

  const headers = [
    `From: ${cfg.from}`,
    `To: ${escapeHeaderValue(input.to)}`,
    ...(bccList.length ? [`Bcc: ${bccList.map(escapeHeaderValue).join(", ")}`] : []),
    `Reply-To: ${SENIOR_SAFE_SUPPORT_EMAIL}`,
    `Subject: =?UTF-8?B?${b64(input.subject)}?=`,
    `Date: ${date}`,
    `Message-ID: ${messageId}`,
    `MIME-Version: 1.0`,
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ];

  for (const [key, value] of Object.entries(input.extraHeaders ?? {})) {
    if (value) headers.push(`${key}: ${escapeHeaderValue(value)}`);
  }

  if (input.inReplyTo) {
    headers.push(`In-Reply-To: ${escapeHeaderValue(input.inReplyTo)}`);
  }
  if (input.references) {
    headers.push(`References: ${escapeHeaderValue(input.references)}`);
  }

  const parts = [
    headers.join("\r\n"),
    "",
    `--${boundary}`,
    `Content-Type: text/plain; charset="UTF-8"`,
    `Content-Transfer-Encoding: base64`,
    "",
    b64(input.textBody),
    `--${boundary}`,
    `Content-Type: text/html; charset="UTF-8"`,
    `Content-Transfer-Encoding: base64`,
    "",
    b64(input.htmlBody),
    `--${boundary}--`,
    "",
  ].join("\r\n");

  return parts;
}

class SmtpSession {
  private buffer = "";

  constructor(
    private socket: tls.TLSSocket,
    private timeoutMs = 25_000,
  ) {
    this.socket.setEncoding("utf8");
    this.socket.setTimeout(this.timeoutMs);
  }

  private onData(chunk: string) {
    this.buffer += chunk;
  }

  private async readResponse(expectedCodes: number[]): Promise<string> {
    return new Promise((resolve, reject) => {
      let settled = false;
      const finish = (fn: () => void) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.socket.off("data", onChunk);
        fn();
      };
      const timer = setTimeout(() => {
        finish(() => reject(new Error("SMTP timeout")));
      }, this.timeoutMs);
      const tryParse = () => {
        const lines = this.buffer.split(/\r?\n/).filter(Boolean);
        if (lines.length === 0) return;
        const last = lines[lines.length - 1];
        const code = parseInt(last.slice(0, 3), 10);
        if (Number.isNaN(code)) return;
        const isComplete = last.length >= 4 && last[3] === " ";
        if (!isComplete) return;
        const full = this.buffer;
        this.buffer = "";
        finish(() => {
          if (!expectedCodes.includes(code)) {
            reject(new Error(`SMTP ${code}: ${full.trim()}`));
            return;
          }
          resolve(full);
        });
      };
      const onChunk = (d: string) => {
        this.onData(d);
        tryParse();
      };
      this.socket.on("data", onChunk);
      tryParse();
    });
  }

  private async send(cmd: string, expected: number[]) {
    this.socket.write(`${cmd}\r\n`);
    return this.readResponse(expected);
  }

  async run(cfg: ZohoSmtpConfig, mime: string, to: string, bccList: string[]) {
    await this.readResponse([220]);
    await this.send(`EHLO alarmaseniorsafe.cl`, [250]);
    await this.send("AUTH LOGIN", [334]);
    await this.send(b64(cfg.user), [334]);
    await this.send(b64(cfg.password), [235]);
    const fromEmail = cfg.user;
    await this.send(`MAIL FROM:<${fromEmail}>`, [250]);
    await this.send(`RCPT TO:<${to}>`, [250, 251]);
    for (const bcc of bccList) {
      if (bcc.toLowerCase() === to.toLowerCase()) continue;
      try {
        await this.send(`RCPT TO:<${bcc}>`, [250, 251]);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        const rejected = /^SMTP [45]\d\d:/.test(message);
        if (!rejected) throw err;
        console.error(`[zoho-smtp] copia no aceptada <${bcc}>: ${message}`);
      }
    }
    await this.send("DATA", [354]);
    this.socket.write(`${mime.replace(/\r\n\./g, "\r\n..")}\r\n.\r\n`);
    await this.readResponse([250]);
    await this.send("QUIT", [221]);
  }

  close() {
    try {
      this.socket.end();
    } catch {
      /* ignore */
    }
  }
}

/** Correo transaccional de facturación/renovación (mejor entrega que soporte automático). */
export async function sendBillingEmailViaZoho(input: SendSupportEmailInput): Promise<void> {
  return sendSupportEmailViaZoho({
    ...input,
    extraHeaders: {
      "X-Entity-Ref-ID": `billing-${Date.now()}`,
      Precedence: "normal",
      ...input.extraHeaders,
    },
  });
}

export async function sendSupportEmailViaZoho(input: SendSupportEmailInput): Promise<void> {
  const cfg = getZohoSmtpConfig();
  if (!cfg) {
    throw new Error("Zoho SMTP no configurado (ZOHO_SMTP_USER / ZOHO_SMTP_PASSWORD)");
  }

  const mime = buildMimeMessage(input, cfg);
  const bccList = collectBccRecipients(cfg, input.bcc, input.omitDefaultBcc);

  await new Promise<void>((resolve, reject) => {
    const socket = cfg.secure
      ? tls.connect({ host: cfg.host, port: cfg.port, servername: cfg.host })
      : null;

    if (!socket) {
      reject(new Error("Solo se soporta SMTP SSL (puerto 465) en esta configuración"));
      return;
    }

    socket.once("error", reject);
    socket.once("secureConnect", async () => {
      const session = new SmtpSession(socket);
      try {
        await session.run(cfg, mime, input.to, bccList);
        resolve();
      } catch (e) {
        reject(e);
      } finally {
        session.close();
      }
    });
  });
}

/** Plantilla HTML institucional para respuestas de soporte. */
export function wrapSupportHtmlReply(bodyText: string, customerName?: string): string {
  const greeting = customerName ? `Estimado/a ${escapeHtml(customerName)},` : "Estimado/a cliente,";
  const paragraphs = bodyText
    .split(/\n{2,}|\r\n\r\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p style="margin:0 0 14px;line-height:1.55;color:#1e293b;">${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8"/></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:Segoe UI,Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:24px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(15,23,42,.08);">
    <tr>
      <td style="background:linear-gradient(135deg,#0f766e,#134e4a);padding:22px 28px;">
        <div style="color:#fff;font-size:20px;font-weight:700;">Senior Safe</div>
        <div style="color:#ccfbf1;font-size:13px;margin-top:4px;">Teleasistencia para adultos mayores</div>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <p style="margin:0 0 16px;font-size:15px;color:#334155;">${greeting}</p>
        ${paragraphs}
        <p style="margin:20px 0 0;font-size:14px;color:#64748b;">Atentamente,<br/><strong style="color:#0f766e;">Equipo de Soporte — Senior Safe</strong><br/>
        <a href="mailto:${SENIOR_SAFE_SUPPORT_EMAIL}" style="color:#0f766e;">${SENIOR_SAFE_SUPPORT_EMAIL}</a> ·
        <a href="${SITE_ORIGIN}" style="color:#0f766e;">${SITE_ORIGIN.replace("https://", "")}</a></p>
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;font-size:11px;color:#94a3b8;">
        Respuesta automática generada para orientarte sobre nuestro servicio. Si tu consulta requiere gestión de cuenta, reembolso o datos personales, indícalo en tu respuesta y te contactaremos.
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
