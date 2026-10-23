// Jobersity — enlace de pago del plan Pro.
// Con Stripe (Payment Link de suscripción) el pago queda ligado a la cuenta por client_reference_id,
// y el email llega rellenado. Sin Stripe se usa el enlace de Wise de siempre.
import { CONFIG, hasSubscription } from "@/config";

export function proCheckoutUrl(leadId: string, email?: string, lang: "es" | "en" = "es"): string {
  if (hasSubscription()) {
    try {
      const u = new URL(CONFIG.stripeProLink);
      u.searchParams.set("client_reference_id", leadId);
      if (email) u.searchParams.set("prefilled_email", email);
      u.searchParams.set("locale", lang);
      return u.toString();
    } catch {
      return CONFIG.stripeProLink;
    }
  }
  return CONFIG.wiseProLink;
}

// Texto bajo el botón de pago, coherente con el método de pago real
export function billingNote(lang: "es" | "en"): string {
  if (hasSubscription())
    return lang === "es"
      ? "Suscripción mensual. Cancelas en 1 clic cuando quieras, sin permanencia."
      : "Monthly subscription. Cancel in 1 click anytime, no lock-in.";
  return lang === "es"
    ? "Pagas mes a mes y lo dejas cuando quieras: sin permanencia y sin renovación automática."
    : "Pay month by month and stop whenever you want: no lock-in, no automatic renewal.";
}
