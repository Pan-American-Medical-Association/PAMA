// PAMA site script: mobile menu and the campaign pop-up.
(function () {
  // Remember when the visitor first arrived on the site (this browser tab).
  var entered = Date.now();
  try {
    var saved = parseInt(sessionStorage.getItem("pamaEntered"), 10);
    if (saved) entered = saved; else sessionStorage.setItem("pamaEntered", String(entered));
  } catch (e) {}

  // Mobile menu
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Click-to-play videos: swap the placeholder for the Google Drive player on click.
  document.querySelectorAll(".video-play").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = document.createElement("iframe");
      f.src = btn.getAttribute("data-src");
      f.title = btn.getAttribute("data-title") || "Video";
      f.allow = "autoplay; fullscreen";
      f.setAttribute("allowfullscreen", "");
      btn.replaceWith(f);
      if (window.pamaTrack) window.pamaTrack("video_play", { video_title: f.title, page_path: location.pathname });
    });
  });

  // Close the "More" menu when clicking elsewhere
  document.addEventListener("click", function (e) {
    document.querySelectorAll(".site-nav details[open]").forEach(function (d) {
      if (!d.contains(e.target)) d.removeAttribute("open");
    });
  });

  // End of Year campaign pop-up, on pages that include #pamaPopup.
  // Opens 20 seconds after the visitor first arrives on the site (the clock keeps
  // running if they move to another page), at most once every 12 hours per visitor.
  var popup = document.getElementById("pamaPopup");
  var overlay = document.getElementById("pamaOverlay");
  if (!popup || !overlay) return;

  var COOKIE = "pamaCubaEOY2026";
  var DELAY_MS = 20000;
  var REPEAT_HOURS = 12;
  var lastFocus = null;

  function setCookie(name, value, hours) {
    var expires = "";
    if (hours) {
      var date = new Date();
      date.setTime(date.getTime() + hours * 60 * 60 * 1000);
      expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "") + expires + "; path=/; SameSite=Lax";
  }

  function getCookie(name) {
    var parts = document.cookie.split(";");
    for (var i = 0; i < parts.length; i++) {
      var c = parts[i].replace(/^\s+/, "");
      if (c.indexOf(name + "=") === 0) return c.substring(name.length + 1);
    }
    return null;
  }

  // PayPal's donate button. The plain PayPal link already in the page
  // stays in place if PayPal's script can't load.
  function loadPayPalButton() {
    var s = document.createElement("script");
    s.src = "https://www.paypalobjects.com/donate/sdk/donate-sdk.js";
    s.charset = "UTF-8";
    s.onload = function () {
      try {
        var box = document.getElementById("paypal-donate-button-container");
        box.innerHTML = "";
        PayPal.Donation.Button({
          env: "production",
          hosted_button_id: "RUC6Z8YEYPXPA",
          image: {
            src: "https://www.paypalobjects.com/en_US/i/btn/btn_donateCC_LG.gif",
            alt: "Donate with PayPal button",
            title: "Donate with PayPal"
          }
        }).render("#paypal-donate-button-container");
      } catch (err) {}
    };
    document.head.appendChild(s);
  }

  // Floating hearts in the card background
  var heartsStarted = false;
  function startHearts() {
    if (heartsStarted) return;
    heartsStarted = true;
    var box = document.getElementById("pamaHearts");
    if (!box) return;
    var colors = ["var(--pama-accent)", "var(--pama-accent-2)", "var(--pama-primary)"];
    for (var i = 0; i < 12; i++) {
      var h = document.createElement("span");
      h.className = "pama-heart-float";
      h.textContent = "♥";
      h.style.left = Math.random() * 95 + "%";
      h.style.color = colors[i % colors.length];
      h.style.fontSize = 12 + Math.random() * 14 + "px";
      h.style.animationDuration = 5 + Math.random() * 4 + "s";
      h.style.animationDelay = Math.random() * 6 + "s";
      box.appendChild(h);
    }
  }

  var paypalLoaded = false;
  function openPopup() {
    if (!paypalLoaded) { paypalLoaded = true; loadPayPalButton(); }
    lastFocus = document.activeElement;
    popup.classList.remove("pama-hide");
    popup.classList.add("pama-show");
    popup.setAttribute("aria-hidden", "false");
    overlay.classList.add("pama-show");
    startHearts();
    popup.focus({ preventScroll: true });
  }

  function closePopup() {
    if (!popup.classList.contains("pama-show")) return;
    popup.classList.remove("pama-show");
    popup.classList.add("pama-hide");
    popup.setAttribute("aria-hidden", "true");
    overlay.classList.remove("pama-show");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  // Once the drop-out animation ends, hide the card fully so it can't be tabbed to.
  popup.addEventListener("animationend", function (e) {
    if (e.animationName === "pamaDropOut") popup.classList.remove("pama-hide");
  });

  overlay.addEventListener("click", closePopup);
  popup.querySelector(".pama-close").addEventListener("click", closePopup);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closePopup();
  });

  window.addEventListener("load", function () {
    if (getCookie(COOKIE)) return;
    var wait = Math.max(1000, DELAY_MS - (Date.now() - entered));
    setTimeout(function () {
      if (getCookie(COOKIE)) return;
      openPopup();
      setCookie(COOKIE, "yes", REPEAT_HOURS);
    }, wait);
  });
})();

// Cookie consent for visitors in Europe (EEA, UK, Switzerland).
// Google Analytics is set to "denied" for those regions in each page's <head>
// until the visitor accepts here. The choice is kept in this browser only.
(function () {
  var KEY = "pama_cookie_consent";
  var me = document.currentScript || document.querySelector('script[src$="assets/js/site.js"]');
  var ROOT = me ? me.getAttribute("src").replace(/assets\/js\/site\.js.*$/, "") : "/";
  var T = {
    en: ["Cookies on this site", "We use Google Analytics cookies to understand how visitors use our site. We do not use advertising cookies.", "Accept", "Decline", "Privacy policy"],
    es: ["Cookies en este sitio", "Usamos cookies de Google Analytics para entender cómo se usa nuestro sitio. No usamos cookies publicitarias.", "Aceptar", "Rechazar", "Política de privacidad"],
    pt: ["Cookies neste site", "Usamos cookies do Google Analytics para entender como nosso site é usado. Não usamos cookies de publicidade.", "Aceitar", "Recusar", "Política de privacidade"],
    fr: ["Cookies sur ce site", "Nous utilisons des cookies Google Analytics pour comprendre comment notre site est utilisé. Nous n’utilisons pas de cookies publicitaires.", "Accepter", "Refuser", "Politique de confidentialité"],
    it: ["Cookie su questo sito", "Usiamo i cookie di Google Analytics per capire come viene usato il nostro sito. Non usiamo cookie pubblicitari.", "Accetta", "Rifiuta", "Informativa sulla privacy"],
    de: ["Cookies auf dieser Website", "Wir verwenden Google-Analytics-Cookies, um zu verstehen, wie unsere Website genutzt wird. Wir verwenden keine Werbe-Cookies.", "Akzeptieren", "Ablehnen", "Datenschutzerklärung"],
    pl: ["Pliki cookie na tej stronie", "Używamy plików cookie Google Analytics, aby zrozumieć, jak korzystasz z naszej strony. Nie używamy reklamowych plików cookie.", "Akceptuję", "Odrzucam", "Polityka prywatności"],
    ru: ["Файлы cookie на этом сайте", "Мы используем файлы cookie Google Analytics, чтобы понять, как используется наш сайт. Мы не используем рекламные файлы cookie.", "Принять", "Отклонить", "Политика конфиденциальности"],
    zh: ["本网站使用 Cookie", "我们使用 Google Analytics Cookie 来了解访客如何使用本网站。我们不使用广告 Cookie。", "接受", "拒绝", "隐私政策"]
  };
  var lang = (document.documentElement.lang || "en").slice(0, 2).toLowerCase();
  var t = T[lang] || T.en;

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function inEurope() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      return /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$/.test(tz);
    } catch (e) { return false; }
  }
  function choose(value, box) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
    if (typeof window.gtag === "function") window.gtag("consent", "update", { analytics_storage: value });
    box.hidden = true;
  }
  function show() {
    var box = document.getElementById("pama-cc");
    if (!box) {
      box = document.createElement("section");
      box.id = "pama-cc";
      box.className = "pama-cc";
      box.setAttribute("role", "region");
      box.setAttribute("aria-label", t[0]);
      var h = document.createElement("h2"); h.textContent = t[0];
      var p = document.createElement("p"); p.textContent = t[1] + " ";
      var a = document.createElement("a"); a.href = ROOT + "privacy-transparency/"; a.textContent = t[4];
      p.appendChild(a);
      var row = document.createElement("div"); row.className = "pama-cc-actions";
      var yes = document.createElement("button"); yes.type = "button"; yes.className = "pama-cc-accept"; yes.textContent = t[2];
      var no = document.createElement("button"); no.type = "button"; no.className = "pama-cc-decline"; no.textContent = t[3];
      yes.addEventListener("click", function () { choose("granted", box); });
      no.addEventListener("click", function () { choose("denied", box); });
      row.appendChild(yes); row.appendChild(no);
      box.appendChild(h); box.appendChild(p); box.appendChild(row);
      document.body.appendChild(box);
    }
    box.hidden = false;
  }
  window.pamaCookieSettings = show;
  document.querySelectorAll("[data-cookie-settings]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); show(); });
  });
  if (!stored() && inEurope()) show();
})();
