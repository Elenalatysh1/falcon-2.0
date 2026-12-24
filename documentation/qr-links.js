(function () {
  const page = document.querySelector('[data-page="qr-links"]');
  if (!page || !window.createQrCode) return;
  const { el, matrix, lines } = window.halaSpecimens;

  const DATA = "https://hala.link/albaik-64";
  const T = {
    en: { created: "Payment link", scan: "Scan to pay", done: "Done", asks: "Al Baik · Olaya is requesting a payment", secure: "Pay securely with Hala" },
    ar: { created: "رابط الدفع", scan: "امسح للدفع", done: "تم", asks: "البيك · العليا يطلب دفعة", secure: "ادفع بأمان عبر هلا" },
  };
  const scroll = document.querySelector(".docs-scroll");
  const modes = { theme: scroll?.dataset.theme || "light", platform: scroll?.dataset.platform || "ios" };
  const painters = [];

  const mount = (name) => page.querySelector(`[data-qr="${name}"]`);

  const group = (title, ...content) => {
    const node = el("div", "qrd-group");
    node.append(el("h3", "qrd-group-title", title), ...content);
    return node;
  };

  /* A piece of page in one theme, whatever theme the site is in. */
  function themed(theme, ...nodes) {
    const stage = el("div", "qrd-stage");
    if (theme === "dark") stage.dataset.theme = "dark";
    else stage.classList.add("studio-light");
    stage.append(...nodes);
    return stage;
  }

  function fillScanning() {
    const SIZE = { "S · 136": "s", "M · 224": "m", "L · 312": "l" };
    const tiles = matrix(Object.keys(SIZE), [["Light", "light"], ["Dark", "dark"]], (column, theme) => {
      const cell = themed(theme, createQrCode({ data: DATA, size: SIZE[column] }));
      cell.classList.add("qrd-bare");
      return cell;
    });
    tiles.classList.add("qrd-sizes");
    mount("scanning").append(
      group("QR code · S, M, L × Light, Dark", tiles),
      group("QR code · Show logo", lines([
        ["On", createQrCode({ data: DATA, size: "s" })],
        ["Off", createQrCode({ data: DATA, size: "s", logo: false })],
      ])),
      group("Scan to pay · English, Arabic", lines([
        ["Light", themed("light", createScanToPay({ lang: "en" }), createScanToPay({ lang: "ar" }))],
        ["Dark", themed("dark", createScanToPay({ lang: "en" }), createScanToPay({ lang: "ar" }))],
        ["Dark, held up to a POS scanner", themed("dark", createScanToPay({ lang: "en", light: true }))],
      ])),
    );
  }

  /* The preview the way a chat app shows it. The bubble is only context, not a Hala component. */
  function chat(lang) {
    const bubble = el("div", "qrd-chat");
    bubble.lang = lang;
    bubble.dir = lang === "ar" ? "rtl" : "ltr";
    const link = el("span", "qrd-chat-link", "hala.link/albaik-64");
    link.dir = "ltr";
    const meta = el("div", "qrd-chat-meta");
    meta.append(el("strong", "", T[lang].asks), el("span", "", T[lang].secure), link);
    bubble.append(createLinkPreview({ lang }), meta);
    return bubble;
  }
  window.halaLinkChat = chat;

  function fillSharing() {
    mount("sharing").append(
      group("Link chip", lines([
        ["English", createLinkChip({ lang: "en" })],
        ["Arabic", createLinkChip({ lang: "ar" })],
        ["Show copy off", createLinkChip({ lang: "en", showCopy: false })],
      ])),
      group("Payment link card", lines([
        ["English", themed(null, createPaymentLinkCard({ lang: "en" }))],
        ["Arabic", themed(null, createPaymentLinkCard({ lang: "ar" }))],
      ])),
      group("Link preview", lines([
        ["English", createLinkPreview({ lang: "en" })],
        ["Arabic", createLinkPreview({ lang: "ar" })],
        ["In a chat", chat("en"), chat("ar")],
      ])),
    );
    /* The card follows the theme of the site. */
    mount("sharing").querySelectorAll(".qrd-stage").forEach((stage) => stage.classList.remove("studio-light"));
  }

  function phone(lang, title, body, foot) {
    const host = el("div", "qrd-phone");
    painters.push(() => {
      const platform = modes.platform === "android" ? "android" : "ios";
      const frame = window.halaStudio.device({ lang, platform, theme: modes.theme }, null, () => ({ title, node: body(), foot: foot && foot() }));
      frame.querySelector(".studio-body").classList.add("qrd-body");
      host.replaceChildren(frame);
    });
    return host;
  }

  function fillScreens() {
    const row = el("div", "qrd-phones");
    ["en", "ar"].forEach((lang) => {
      const t = T[lang];
      const done = () => createButton({ label: t.done, variant: "primary", size: "lg", block: true });
      row.append(
        phone(lang, t.created, () => createPaymentLinkCard({ lang })),
        phone(lang, t.scan, () => createScanToPay({ lang }), done),
      );
    });
    mount("screens").append(row);
  }

  function ready() {
    window.halaStudio?.lightReset();
    fillScanning();
    fillSharing();
    fillScreens();
    const paint = () => painters.forEach((draw) => draw());
    paint();
    document.addEventListener("docs:modes", (event) => {
      Object.assign(modes, { theme: event.detail.theme, platform: event.detail.platform });
      paint();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
