import "./lib/error-capture";
import { getArchivedBlogArticle } from "./lib/archived-blog";
import { getBlogPost } from "./lib/blog";
import { legacyBlogSlugExists, redirectLegacyBlogPost } from "./lib/blog-post-redirect";
import { hostCanonicalRedirect, staticAssetIfAny } from "./lib/host-redirect";
import { bindWorkerExecutionContext, type WorkerExecutionContext } from "./lib/cloudflare-context";
import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { isInternational, SITE_ORIGIN } from "./lib/market";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => ((m as { default?: ServerEntry }).default ?? (m as unknown as ServerEntry)),
    );
  }
  return serverEntryPromise;
}

function brandedErrorResponse(): Response {
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isCatastrophicSsrErrorBody(body: string, responseStatus: number): boolean {
  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch {
    return false;
  }

  if (!payload || Array.isArray(payload) || typeof payload !== "object") {
    return false;
  }

  const fields = payload as Record<string, unknown>;
  const expectedKeys = new Set(["message", "status", "unhandled"]);
  if (!Object.keys(fields).every((key) => expectedKeys.has(key))) {
    return false;
  }

  return (
    fields.unhandled === true &&
    fields.message === "HTTPError" &&
    (fields.status === undefined || fields.status === responseStatus)
  );
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isCatastrophicSsrErrorBody(body, response.status)) {
    return response;
  }

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return brandedErrorResponse();
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    bindWorkerExecutionContext(ctx as WorkerExecutionContext);
    const legacyPost = redirectLegacyBlogPost(request, {
      origin: SITE_ORIGIN,
      slugExists: (slug) =>
        legacyBlogSlugExists(slug, {
          international: isInternational,
          isArchived: (value) => Boolean(getArchivedBlogArticle(value)),
          isEditorial: (value) => Boolean(getBlogPost(value)),
        }),
    });
    if (legacyPost) return legacyPost;
    const hostRedirect = hostCanonicalRedirect(request);
    if (hostRedirect) return hostRedirect;
    try {
      const asset = await staticAssetIfAny(request, env);
      if (asset) return asset;
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return brandedErrorResponse();
    }
  },

  /** Cloudflare Cron: avisos de renovación, cobro recurrente Oneclick y suspensión por falta de pago. */
  async scheduled(_event: ScheduledEvent, _env: unknown, ctx: ExecutionContext) {
    ctx.waitUntil(
      import("./lib/subscription-renewal").then(({ runSubscriptionRenewalJob }) =>
        runSubscriptionRenewalJob(),
      ),
    );
  },
};
