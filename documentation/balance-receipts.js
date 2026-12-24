(function () {
  const page = document.querySelector('[data-page="balance-receipts"]');
  if (!page || !window.createBalanceHero) return;
  const { matrix, lines } = window.halaSpecimens;

  const { balance: BALANCE, received: RECEIVED, iban: IBAN, trend: TREND, account: ACCOUNT } = window.halaSample;
  const ACTIVITY = [
    { initials: "AB", merchant: "Al Baik · Olaya", merchantAr: "البيك · العليا", detail: "12:41 · mada •• 3301", detailAr: "12:41 · مدى \u200e•• 3301", amount: 86.25, flow: "in", status: "Settled", statusAr: "مُسدَّد" },
    { initials: "ST", merchant: "STC Business", merchantAr: "إس تي سي للأعمال", detail: "10:05 · Bill payment", detailAr: "10:05 · سداد فاتورة", amount: 345, flow: "out", status: "Settled", statusAr: "مُسدَّد" },
    { initials: "NT", merchant: "Nour Trading Co", merchantAr: "نور للتجارة", detail: "09:30 · Al Rajhi •• 6080", detailAr: "09:30 · الراجحي \u200e•• 6080", amount: 25000, flow: "out", status: "Pending", statusAr: "معلّق" },
    { initials: "JB", merchant: "Jarir Bookstore", merchantAr: "مكتبة جرير", detail: "09:12 · Visa •• 3399", detailAr: "09:12 · فيزا \u200e•• 3399", amount: 1249, flow: "out", status: "Settled", statusAr: "مُسدَّد" },
  ];
  const TONE = { Pending: "pending", Settled: "settled" };
  const RECEIPT = {
    en: { amount: 1250, recipient: "Mohammed Alotaibi", bank: "Al Rajhi Bank", iban: "SA03 8000 •••• 4519", date: "19 Oct 2026, 12:41", reference: "TRX-4471-0938", fee: 0 },
    ar: { amount: 1250, recipient: "محمد العتيبي", bank: "مصرف الراجحي", iban: "SA03 8000 •••• 4519", date: "19 أكتوبر 2026، 12:41", reference: "TRX-4471-0938", fee: 0 },
  };
  const T = {
    en: {
      recent: "Recent activity",
      print: "Transfer receipt",
      printSub: "Hala Payments · Riyadh, Saudi Arabia",
      printNote: "Generated 19 Oct 2026, 12:42. Keep this receipt for your records. For help, contact Hala support in the app.",
      review: "Review transfer",
      sent: "Transfer sent",
      company: "Khamis Arabia Trading",
      hello: "Good afternoon",
      compact: "Business",
      discount: "Discount",
      total: "Total",
    },
    ar: {
      recent: "آخر العمليات",
      print: "إيصال التحويل",
      printSub: "هلا للمدفوعات · الرياض، المملكة العربية السعودية",
      printNote: "أُنشئ في 19 أكتوبر 2026، 12:42. احتفظ بهذا الإيصال لسجلاتك. للمساعدة، تواصل مع دعم هلا في التطبيق.",
      review: "مراجعة التحويل",
      sent: "تم التحويل",
      company: "خميس العربية للتجارة",
      hello: "مساء الخير",
      compact: "الأعمال",
      discount: "الخصم",
      total: "الإجمالي",
    },
  };
  const modes = { theme: document.querySelector(".docs-scroll")?.dataset.theme || "light" };
  const painters = [];
  const copyOf = (lang) => T[lang === "ar" ? "ar" : "en"];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-br="${name}"]`);
  }

  const group = (title, ...content) => {
    const node = el("div", "brd-group");
    node.append(el("h3", "brd-group-title", title), ...content);
    return node;
  };

  const rtl = (node, lang) => {
    node.dir = lang === "ar" ? "rtl" : "ltr";
    node.lang = lang;
    return node;
  };

  function activity(lang) {
    const t = copyOf(lang);
    return createList({
      label: t.recent,
      items: ACTIVITY.map((row) => createTransactionRow({
        merchant: lang === "ar" ? row.merchantAr : row.merchant,
        detail: lang === "ar" ? row.detailAr : row.detail,
        initials: lang === "ar" ? window.dataTableInitials(row.merchantAr, lang) : row.initials,
        amount: row.amount,
        flow: row.flow,
        status: { label: lang === "ar" ? row.statusAr : row.status, tone: TONE[row.status] },
      })),
    });
  }

  function receipt(state, lang, extras) {
    return createReceiptCard({
      state,
      lang,
      ...RECEIPT[lang === "ar" ? "ar" : "en"],
      onConfirm: (root) => root.setState("success"),
      ...extras,
    });
  }

  /* The real App shell sidebar from the Navigation component, copied still so the page keeps its content. */
  const sidebars = {};
  function sidebar(lang) {
    if (!sidebars[lang]) {
      const host = el("div", "brd-probe");
      const shell = createNavShell({ locale: lang });
      host.append(shell);
      document.body.append(host);
      sidebars[lang] = shell.querySelector(".nv-side").cloneNode(true);
      host.remove();
    }
    const side = sidebars[lang].cloneNode(true);
    side.querySelectorAll("button, a, [tabindex]").forEach((control) => { control.tabIndex = -1; });
    return side;
  }

  function dashboard(lang, options = {}) {
    const t = copyOf(lang);
    const root = el("div", "brd-app");
    rtl(root, lang);
    const main = el("div", "brd-main");
    const body = el("div", "brd-page");
    const card = el("section", "brd-activity");
    card.append(el("h4", "brd-section", t.recent), activity(lang));
    body.append(createBalanceHeader({ balance: BALANCE, trend: TREND, account: ACCOUNT[lang], lang, remember: options.remember, masked: options.masked }), card);
    main.append(createNavWebTopBar({ locale: lang }), body);
    root.append(sidebar(lang), main);
    return root;
  }

  function dashboardWithDrawer(lang) {
    const stage = el("div", "brd-stage");
    const drawer = createOverlay({ kind: "drawer", mode: "read", contained: true, open: true, lang });
    /* The payment of the first row in the list, so it happened today. The other words are the sample of the drawer. */
    drawer.querySelector(".overlay-desc").textContent = lang === "ar" ? "19 أكتوبر، 12:41 · مدى \u200e•• 3301" : "19 Oct, 12:41 · mada •• 3301";
    drawer.querySelectorAll("dd")[2].textContent = "TX-2026-1019-0412";
    stage.append(dashboard(lang), drawer);
    return stage;
  }

  function printable(lang) {
    const t = copyOf(lang);
    const sheet = el("article", "brd-a4");
    rtl(sheet, lang);
    const head = el("header", "brd-letterhead");
    const mark = el("img");
    mark.src = "../media/type=short, color=brand.svg";
    mark.alt = "";
    const titles = el("div");
    titles.append(el("strong", "", t.print), el("p", "", t.printSub));
    head.append(mark, titles);
    const card = receipt("success", lang, { showActions: false });
    card.style.setProperty("--br-notch", "var(--background-primary)");
    sheet.append(head, card, el("p", "brd-print-note", t.printNote));
    return sheet;
  }

  function home(lang, options = {}) {
    const t = copyOf(lang);
    const body = rtl(el("div", "brd-home"), lang);
    body.append(
      createAccountHeader({
        style: options.compact ? "compact" : "greeting",
        lang,
        greeting: t.hello,
        tone: 3,
        company: options.compact ? t.compact : t.company,
      }),
      createBalanceHero({
        style: options.hero || "card",
        balance: BALANCE,
        received: RECEIVED,
        label: options.hero === "plain" ? ACCOUNT[lang] : undefined,
        iban: IBAN,
        lang,
        masked: options.masked,
        remember: options.remember,
      }),
    );
    const list = el("section", options.hero === "plain" ? "brd-activity" : "brd-recent");
    list.append(el("h4", "brd-section", t.recent), activityRows(lang, options.rows || 3));
    body.append(list);
    return body;
  }

  function activityRows(lang, count) {
    const list = activity(lang);
    [...list.children].slice(count).forEach((row) => row.remove());
    return list;
  }

  /* A phone from the studio device with the Figma bar (back, title, bell) and the app Tab bar. */
  function phone(lang, title, body, options = {}) {
    const node = el("div", "brd-phone-host");
    painters.push(() => {
      const frame = window.halaStudio.device({ lang, platform: "ios", theme: modes.theme }, null, () => ({
        title,
        node: body(),
        foot: footer(lang, options),
      }));
      const bar = frame.querySelector(".studio-appbar");
      if (options.bare) bar.remove();
      else {
        const bell = createButton({ variant: "ghost", size: "sm", icon: "notifications", iconOnly: true, ariaLabel: lang === "ar" ? "الإشعارات" : "Notifications" });
        const last = bar.lastElementChild;
        if (last && last !== bar.querySelector("strong")) last.replaceWith(bell);
      }
      frame.querySelector(".studio-body").classList.add("brd-body");
      node.replaceChildren(frame);
    });
    return node;
  }

  function footer(lang, options) {
    const wrap = el("div", "brd-foot");
    if (options.tabs && window.createNavPart) wrap.append(window.createNavPart("tabbar", { locale: lang, state: "default", layout: "docked", type: "standard", platform: "ios", current: "home" }));
    return wrap;
  }

  function reviewBody(lang, state) {
    const body = rtl(el("div", "brd-review"), lang);
    body.append(receipt(state, lang));
    return body;
  }

  function fillWeb() {
    mount("web").append(
      group("Dashboard", dashboard("en", { remember: "hala-dna-br-web" })),
      group("Dashboard · transaction drawer", dashboardWithDrawer("en")),
      group("Printable receipt · A4", printable("en")),
    );
  }

  function fillMobile() {
    const t = copyOf("en");
    mount("mobile").append(
      group("Home", phone("en", t.company, () => home("en", { remember: "hala-dna-br-home" }), { bare: true, tabs: true })),
      group("Review transfer", phone("en", t.review, () => reviewBody("en", "review"))),
      group("Transfer sent", phone("en", t.sent, () => reviewBody("en", "success"))),
    );
  }

  function amountRow(value, lang) {
    return createDetails([{ label: copyOf(lang).discount, value, style: "amount", signed: true, kind: "credit" }]);
  }

  /* The three states of the receipt on the grey page of the app, so the card has an edge and its notches look cut out. */
  function receipts(lang) {
    const panel = el("div", "brd-receipts");
    [["Review", "review"], ["Success", "success"], ["Pending", "pending"]].forEach(([name, state]) => {
      const cell = el("div");
      cell.append(el("span", "spec-matrix-head", lang === "ar" ? `${name} · Arabic` : name), receipt(state, lang));
      panel.append(cell);
    });
    return panel;
  }

  function fillStates() {
    const host = mount("states");
    const hero = (style, lang, masked, extras) => createBalanceHero({
      style,
      lang,
      masked,
      balance: BALANCE,
      received: RECEIVED,
      iban: IBAN,
      label: style !== "card" ? ACCOUNT[lang] : undefined,
      ...extras,
    });

    host.append(
      group("Balance hero · Plain, Card × Shown, Hidden", matrix(["Shown", "Hidden"], [["Plain", ["plain", "en"]], ["Card", ["card", "en"]], ["Card · Arabic", ["card", "ar"]]], (column, [style, lang]) => hero(style, lang, column === "Hidden"))),
      group("Balance hero · Hero (Home), Card (Account card) + Show on hold + Show actions", matrix(["Hero (Home)", "Card (Account card)"], [["English", ["en", false]], ["Arabic · Hidden", ["ar", true]]], (column, [lang, masked]) => hero(column === "Hero (Home)" ? "hero" : "card", lang, masked, { showOnHold: true, showActions: true }))),
      group("Account header · Greeting, Compact · LTR + RTL", matrix(["Greeting", "Compact"], [["English", "en"], ["Arabic", "ar"]], (column, lang) => createAccountHeader({ style: column === "Greeting" ? "greeting" : "compact", lang, company: column === "Greeting" ? copyOf(lang).company : copyOf(lang).compact }))),
      group("Balance header · Shown, Hidden × Inline, Stacked", lines([
        ["Inline · Shown", createBalanceHeader({ balance: BALANCE, trend: TREND, account: ACCOUNT.en, layout: "inline" })],
        ["Inline · Hidden", createBalanceHeader({ balance: BALANCE, trend: TREND, account: ACCOUNT.en, layout: "inline", masked: true })],
        ["Stacked · Shown", createBalanceHeader({ balance: BALANCE, trend: TREND, account: ACCOUNT.en, layout: "stacked" })],
        ["Stacked · Hidden", createBalanceHeader({ balance: BALANCE, trend: TREND, account: ACCOUNT.en, layout: "stacked", masked: true })],
        ["Arabic · Stacked · Hidden", createBalanceHeader({ balance: BALANCE, trend: TREND, account: ACCOUNT.ar, lang: "ar", layout: "stacked", masked: true })],
      ])),
      group("Receipt card · Review, Success, Pending", ...["en", "ar"].map(receipts)),
      group("Detail row · Amount, Total", matrix(["Amount", "Total"], [["English", "en"], ["Arabic", "ar"]], (column, lang) => {
        const node = column === "Amount" ? amountRow(1200, lang) : createDetails([{ label: copyOf(lang).total, value: 1250, style: "total" }]);
        return rtl(node, lang);
      })),
      group("Perforated divider", createPerforatedDivider()),
    );
    const notes = el("div", "brd-notes");
    [
      ["Shown", "The amount is visible. The eye is open."],
      ["Hidden", "Dots replace every amount, also in the trend and on hold. The eye is crossed."],
      ["Review", "Before sending. One Confirm button, no reference yet."],
      ["Success", "The money was sent. The reference joins the rows, with Share and Download PDF."],
      ["Pending", "The bank has not finished yet. Track transfer is the only button."],
    ].forEach(([name, text]) => {
      const note = el("div");
      note.append(el("b", "", name), el("span", "", text));
      notes.append(note);
    });
    host.append(notes);
  }

  function fillArabic() {
    mount("arabic").append(
      group("Dashboard · transaction drawer · Arabic", dashboardWithDrawer("ar")),
      group("Home · Arabic", phone("ar", copyOf("ar").company, () => home("ar", { remember: "hala-dna-br-home-ar" }), { bare: true, tabs: true })),
      group("Home · balance hidden · Arabic", phone("ar", copyOf("ar").company, () => home("ar", { masked: true }), { bare: true, tabs: true })),
      group("Transfer sent · Arabic", phone("ar", copyOf("ar").sent, () => reviewBody("ar", "success"))),
    );
  }

  function fillResponsive() {
    const frames = el("div", "brd-frames");
    const make = (width, title, build) => {
      const frame = el("div", "brd-frame");
      frame.dataset.width = width;
      frame.append(build());
      return { width, node: group(title, frame) };
    };
    const tabbar = () => window.createNavPart("tabbar", { locale: "en", state: "default", layout: "docked", type: "standard", platform: "ios", current: "home" });
    const items = [
      make("desktop", "Dashboard · web", () => dashboard("en")),
      make("tablet", "Home · iPad app · 834", () => {
        const wrap = el("div", "brd-app-frame");
        wrap.append(home("en", { compact: true, hero: "plain", rows: 4, remember: "hala-dna-br-ipad" }), tabbar());
        return wrap;
      }),
      make("mobile", "Home · phone app · 390", () => {
        const wrap = el("div", "brd-app-frame");
        wrap.append(home("en", { remember: "hala-dna-br-phone" }), tabbar());
        return wrap;
      }),
    ];
    function paint(choice) {
      frames.replaceChildren(...items.filter((item) => choice === "all" || item.width === choice).map((item) => item.node));
    }
    paint("all");
    const switcher = window.createButtonGroup({
      kind: "segment",
      size: "sm",
      label: "Breakpoint",
      options: [{ value: "all", label: "All" }, { value: "desktop", label: "Web" }, { value: "tablet", label: "iPad" }, { value: "mobile", label: "Phone" }],
      value: "all",
      onChange: paint,
    });
    switcher.classList.add("brd-switcher");
    mount("responsive").append(switcher, frames);
  }

  function ready() {
    fillWeb();
    fillMobile();
    fillStates();
    fillArabic();
    fillResponsive();
    painters.forEach((paint) => paint());
    document.addEventListener("docs:modes", (event) => {
      modes.theme = event.detail.theme;
      painters.forEach((paint) => paint());
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
