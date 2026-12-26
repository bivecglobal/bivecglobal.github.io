/**
 * BIVEC Open Lab — Multi-Gateway Billing Adapter (Drop-in Reference for Cloudflare Worker `bivec-bfes-api`)
 * Supports: Dodo Payments (recommended for Ecuador Individual MoR), Creem.io (MoR), PayPal Checkout, and Paddle.
 *
 * 5-MINUTE PLUG-IN VARIABLES (Cloudflare Workers → Settings → Variables & Secrets):
 *   BILLING_PROVIDER     = "dodo" | "creem" | "paypal" | "paddle"
 *   BILLING_ENV          = "production" | "sandbox"
 *   BILLING_API_KEY      = <Dodo API Key / Creem API Key / PayPal Client Secret>
 *   BILLING_CLIENT_ID    = <PayPal Client ID (only if provider === "paypal")>
 *   BILLING_WEBHOOK_SEC  = <Webhook signing secret>
 *   PRICE_STUDY_PASS     = <Product/Price ID for $29 USD one-time>
 *   PRICE_PRO_ANNUAL     = <Product/Price ID for $149 USD/year>
 *   PAYMENT_LINK_STUDY   = <Optional hosted link fallback for $29>
 *   PAYMENT_LINK_PRO     = <Optional hosted link fallback for $149>
 */

export function resolveBillingConfig(env) {
  const provider = String(env.BILLING_PROVIDER || (env.PADDLE_CLIENT_TOKEN ? "paddle" : "none")).toLowerCase();
  const environment = String(env.BILLING_ENV || env.PADDLE_ENV || "production").toLowerCase() === "sandbox" ? "sandbox" : "production";

  if (provider === "dodo" || provider === "creem" || provider === "paypal") {
    const hasApi = Boolean(env.BILLING_API_KEY && env.PRICE_STUDY_PASS && env.PRICE_PRO_ANNUAL);
    const hasLinks = Boolean(env.PAYMENT_LINK_STUDY && env.PAYMENT_LINK_PRO);
    return {
      ok: true,
      enabled: hasApi || hasLinks,
      provider,
      checkout_mode: "redirect",
      environment,
      client_token: "",
      payment_links: hasLinks ? {
        study_pass: env.PAYMENT_LINK_STUDY,
        pro_annual: env.PAYMENT_LINK_PRO
      } : undefined,
      prices: {
        study_pass: { price_id: env.PRICE_STUDY_PASS || "", amount_usd: 29, max_rows: 500 },
        pro_annual: { price_id: env.PRICE_PRO_ANNUAL || "", amount_usd: 149, max_rows: 2000 }
      }
    };
  }

  const paddleEnabled = Boolean(env.PADDLE_CLIENT_TOKEN && env.PADDLE_PRICE_STUDY && env.PADDLE_PRICE_PRO);
  return {
    ok: true,
    enabled: paddleEnabled,
    provider: "paddle",
    checkout_mode: "paddle",
    environment,
    client_token: paddleEnabled ? env.PADDLE_CLIENT_TOKEN : "",
    prices: {
      study_pass: { price_id: paddleEnabled ? env.PADDLE_PRICE_STUDY : "", amount_usd: 29, max_rows: 500 },
      pro_annual: { price_id: paddleEnabled ? env.PADDLE_PRICE_PRO : "", amount_usd: 149, max_rows: 2000 }
    }
  };
}

/**
 * Creates a hosted checkout URL for Dodo Payments or Creem.io from `/api/billing/checkout-context`.
 * Frontend (`shared/bivec-paywall.js`) automatically detects `checkout_url` and redirects cleanly,
 * then polls `/api/billing/status` on return (`?paid=1`).
 */
export async function createHostedCheckoutSession(env, { plan, email, returnUrl, metadata }) {
  const provider = String(env.BILLING_PROVIDER || "").toLowerCase();
  const isSandbox = String(env.BILLING_ENV || "production").toLowerCase() === "sandbox";
  const productId = plan === "pro_annual" ? env.PRICE_PRO_ANNUAL : env.PRICE_STUDY_PASS;

  if (provider === "dodo") {
    const base = isSandbox ? "https://test.dodopayments.com" : "https://live.dodopayments.com";
    const res = await fetch(`${base}/checkouts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${env.BILLING_API_KEY}`
      },
      body: JSON.stringify({
        product_cart: [{ product_id: productId, quantity: 1 }],
        customer: email ? { email } : undefined,
        return_url: returnUrl,
        metadata
      })
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || !d.checkout_url) {
      throw new Error(d.message || "Error al crear sesión de pago en Dodo Payments.");
    }
    return { checkout_url: d.checkout_url, session_id: d.session_id || d.payment_id || "" };
  }

  if (provider === "creem") {
    const base = isSandbox ? "https://test-api.creem.io/v1" : "https://api.creem.io/v1";
    const res = await fetch(`${base}/checkouts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": env.BILLING_API_KEY
      },
      body: JSON.stringify({
        product_id: productId,
        customer: email ? { email } : undefined,
        success_url: returnUrl,
        metadata
      })
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok || !d.checkout_url) {
      throw new Error(d.message || "Error al crear sesión de pago en Creem.");
    }
    return { checkout_url: d.checkout_url, session_id: d.id || "" };
  }

  // Fallback to static payment link if configured
  const link = plan === "pro_annual" ? env.PAYMENT_LINK_PRO : env.PAYMENT_LINK_STUDY;
  if (link) {
    const u = new URL(link);
    if (email) u.searchParams.set("email", email);
    return { checkout_url: u.toString(), session_id: "" };
  }
  throw new Error("Proveedor de cobro no configurado.");
}
