import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { CONTRACT_SIGNUPS_TABLE } from "@/lib/signups-db";
import {
  sendBillingEmailViaZoho,
  SENIOR_SAFE_ADMIN_EMAIL,
  ZOHO_SUPPORT_AUDIT_BCC,
} from "@/lib/zoho-smtp";

export type AdminSignupNotice = "checkout" | "paid";

type SignupNoticeRow = {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  plan: string;
  periodo: string;
  payment_status: string;
  webpay_amount: number | null;
  list_price: number | null;
  discount_code: string | null;
  discount_percent: number | null;
  created_at: string;
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function chileStamp(iso?: string | null): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-CL", {
    timeZone: "America/Santiago",
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function clp(amount: number | null | undefined): string | null {
  if (amount == null || !Number.isFinite(amount) || amount <= 0) return null;
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

function periodoLabel(periodo: string): string {
  if (periodo === "anual") return "anual";
  if (periodo === "mensual") return "mensual";
  return periodo || "mensual";
}

function statusLabel(kind: AdminSignupNotice, paymentStatus: string): string {
  if (kind === "paid" || paymentStatus === "paid") return "Pago confirmado";
  if (paymentStatus === "failed") return "Pago rechazado";
  if (paymentStatus === "comp") return "Cuenta de cortesía";
  return "Pendiente de pago";
}

function noticeRecipients(): string[] {
  return [...new Set([SENIOR_SAFE_ADMIN_EMAIL, ZOHO_SUPPORT_AUDIT_BCC].map((s) => s.trim()).filter(Boolean))];
}

/**
 * Aviso directo al administrador cuando alguien deja sus datos o confirma el pago.
 * No depende de la copia oculta del correo de instalación al cliente.
 */
export async function notifyAdminOfSignup(signupId: string, kind: AdminSignupNotice): Promise<void> {
  try {
    const { data, error } = await supabaseAdmin
      .from(CONTRACT_SIGNUPS_TABLE)
      .select(
        "id, nombre, email, telefono, plan, periodo, payment_status, webpay_amount, list_price, discount_code, discount_percent, created_at",
      )
      .eq("id", signupId)
      .maybeSingle();

    if (error || !data) {
      console.error("[admin-signup] no se pudo cargar la inscripción", error?.message ?? signupId);
      return;
    }

    const row = data as SignupNoticeRow;
    const nombre = row.nombre?.trim() || "Sin nombre";
    const email = row.email?.trim().toLowerCase() || "sin correo";
    const telefono = row.telefono?.trim() || "sin teléfono";
    const estado = statusLabel(kind, row.payment_status);
    const monto = clp(row.webpay_amount) ?? clp(row.list_price);
    const when = chileStamp(row.created_at);
    const subject =
      kind === "paid"
        ? `Senior Safe — pago confirmado: ${nombre}`
        : `Senior Safe — nueva inscripción: ${nombre}`;

    const lines = [
      kind === "paid"
        ? "Una persona confirmó el pago de Alarma Senior Safe."
        : "Una persona dejó sus datos para contratar Alarma Senior Safe.",
      "",
      `Nombre: ${nombre}`,
      `Correo: ${email}`,
      `Teléfono: ${telefono}`,
      `Plan: Plan Único (${periodoLabel(row.periodo)})`,
      `Estado: ${estado}`,
      ...(monto ? [`Monto: ${monto}`] : []),
      ...(row.discount_code
        ? [`Código: ${row.discount_code}${row.discount_percent ? ` (${row.discount_percent}%)` : ""}`]
        : []),
      ...(when ? [`Fecha: ${when} (Chile)`] : []),
      `Referencia: ${row.id}`,
    ];

    const textBody = `${lines.join("\n")}\n`;
    const htmlBody = `<!DOCTYPE html>
<html lang="es">
<body style="margin:0;padding:24px;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:#0f172a;">
  <p style="margin:0 0 12px;">${escapeHtml(lines[0])}</p>
  <table cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
    ${lines
      .slice(2)
      .map((line) => {
        const split = line.indexOf(": ");
        const label = split === -1 ? line : line.slice(0, split);
        const value = split === -1 ? "" : line.slice(split + 2);
        return `<tr><td style="padding:4px 12px 4px 0;color:#64748b;">${escapeHtml(label)}</td><td style="padding:4px 0;font-weight:600;">${escapeHtml(value)}</td></tr>`;
      })
      .join("")}
  </table>
</body>
</html>`;

    let delivered = 0;
    for (const to of noticeRecipients()) {
      try {
        await sendBillingEmailViaZoho({
          to,
          subject,
          textBody,
          htmlBody,
          omitDefaultBcc: true,
        });
        delivered += 1;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        console.error(`[admin-signup] no se pudo avisar a ${to}: ${message}`);
      }
    }

    if (!delivered) {
      console.error("[admin-signup] ningún aviso llegó a la bandeja del administrador");
    }
  } catch (err) {
    console.error("[admin-signup]", err);
  }
}
