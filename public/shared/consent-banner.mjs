// Banner de consentimento (CMP) pra cookies de ads personalizados —
// exigido pela EU User Consent Policy do Google quando servimos ads
// pra visitantes EEA/UK/Suíça. Antes do consentimento, o padrão é
// "non-personalized ads" (issue #15 lê CONSENT_KEY antes de pedir ads
// personalizados ao AdSense). Sem dependência externa.
const CONSENT_KEY = "qtb-ad-consent";

export function getAdConsent() {
  return localStorage.getItem(CONSENT_KEY);
}

function setAdConsent(value) {
  localStorage.setItem(CONSENT_KEY, value);
  document.getElementById("consentBanner")?.classList.add("hidden");
}

const banner = document.getElementById("consentBanner");
if (banner && !getAdConsent()) {
  banner.classList.remove("hidden");
}

document.getElementById("consentAccept")?.addEventListener("click", () => setAdConsent("granted"));
document.getElementById("consentReject")?.addEventListener("click", () => setAdConsent("denied"));
