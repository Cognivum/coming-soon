(function () {
  "use strict";

  const host = window.location.hostname;
  const sharedDomain = host === "cognivum.com" || host.endsWith(".cognivum.com");
  const journalHost = host === "journals.cognivum.com";
  const privateJournalPage = /\/(?:login|user|admin|management|dashboard|submission|workflow|\$\$\$call\$\$\$)(?:\/|$)/i;
  if (journalHost && privateJournalPage.test(window.location.pathname)) return;

  const preferenceName = "cgv_cookie_consent";
  const analytics = "v1.analytics";
  const essential = "v1.essential";
  const privacyUrl = "https://www.cognivum.com/privacy";
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  const domain = sharedDomain ? "; Domain=cognivum.com" : "";
  const cookieAttributes = "; Path=/; SameSite=Lax" + secure;
  let tagLoaded = false;

  function preference() {
    const cookie = document.cookie.split(/;\s*/).find((part) => part.startsWith(preferenceName + "="));
    return cookie ? cookie.slice(preferenceName.length + 1) : "";
  }

  function storePreference(value) {
    document.cookie = preferenceName + "=" + value + "; Max-Age=15552000" + cookieAttributes + domain;
  }

  function removeAnalyticsCookies() {
    for (const cookie of document.cookie.split(/;\s*/)) {
      const name = cookie.split("=")[0];
      if (!/^_ga(?:_[A-Za-z0-9]+)?$/.test(name)) continue;
      const expired = name + "=; Max-Age=0" + cookieAttributes;
      document.cookie = expired;
      if (domain) document.cookie = expired + domain;
    }
  }

  function consentSignal(action, analyticsStorage) {
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("consent", action, {
      analytics_storage: analyticsStorage,
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
  }

  function loadAnalytics() {
    if (tagLoaded) return;
    tagLoaded = true;
    consentSignal("default", "denied");
    consentSignal("update", "granted");
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=GTM-NDPC5NBB";
    document.head.append(script);
  }

  function applyPreference(value) {
    if (value === analytics) {
      loadAnalytics();
      return;
    }
    if (tagLoaded) consentSignal("update", "denied");
    removeAnalyticsCookies();
    if (tagLoaded) window.location.reload();
  }

  function addPreferenceControls() {
    const banner = document.createElement("aside");
    banner.className = "cgv-cookie-banner";
    banner.setAttribute("aria-labelledby", "cgv-cookie-title");
    banner.hidden = true;
    banner.innerHTML =
      '<h2 id="cgv-cookie-title" tabindex="-1">Cookie preferences</h2>' +
      '<p>We use essential cookies to keep the site working. With your permission, we also use Google Analytics to understand how visitors use Cognivum.</p>' +
      '<div class="cgv-cookie-actions">' +
      '<button type="button" data-choice="essential">Reject analytics</button>' +
      '<button type="button" data-choice="analytics">Allow analytics</button>' +
      '<a href="' + privacyUrl + '">Privacy &amp; cookies</a>' +
      '</div>';
    document.body.append(banner);

    const links = document.createElement("nav");
    links.className = "cgv-cookie-links";
    links.setAttribute("aria-label", "Privacy and cookies");
    const link = document.createElement("a");
    link.href = privacyUrl;
    link.textContent = "Privacy";
    const settings = document.createElement("button");
    settings.type = "button";
    settings.textContent = "Cookie settings";
    links.append(link, settings);
    const backToTop = document.querySelector(".cgv-footer__inner > .cgv-back-to-top");
    if (backToTop) {
      backToTop.before(links);
    } else {
      const footer = document.querySelector("footer") || document.body;
      footer.append(links);
    }

    const showBanner = (moveFocus) => {
      banner.hidden = false;
      if (moveFocus) banner.querySelector("h2").focus();
    };

    settings.addEventListener("click", () => showBanner(true));
    banner.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && [analytics, essential].includes(preference())) {
        banner.hidden = true;
        settings.focus();
      }
    });
    banner.querySelectorAll("[data-choice]").forEach((button) => {
      button.addEventListener("click", () => {
        const value = button.dataset.choice === "analytics" ? analytics : essential;
        storePreference(value);
        banner.hidden = true;
        button.blur();
        saved = preference();
        applyPreference(saved === analytics && value === analytics ? analytics : essential);
      });
    });

    let saved = preference();
    if (![analytics, essential].includes(saved)) showBanner(false);
    applyPreference(saved);

    // A choice made on another Cognivum page also applies when this tab is revisited.
    window.addEventListener("pageshow", syncPreference);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) syncPreference();
    });
    function syncPreference() {
      const current = preference();
      if (current === saved) return;
      saved = current;
      applyPreference(current);
      if ([analytics, essential].includes(current)) banner.hidden = true;
      else showBanner(false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addPreferenceControls, { once: true });
  } else {
    addPreferenceControls();
  }
})();
