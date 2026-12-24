(function () {
  const page = document.querySelector('[data-page="payment-cards"]');
  if (!page || !window.createPaymentCard) return;

  const PRODUCTS = Object.keys(window.PAYMENT_CARD_PRODUCTS);
  const WALLET = [
    { product: "purchase", title: "Purchase card", owner: "Operations", last4: "3399", state: "active", spent: 12000, limit: 20000 },
    { product: "expense", title: "Expense card", owner: "Frozen", last4: "7710", state: "frozen", spent: 4200, limit: 10000 },
    { product: "hurr-sadu", title: "Hurr Business", owner: "Faisal A.", last4: "5842", state: "active", spent: 18000, limit: 20000 },
  ];
  const DESIGNS = [
    { product: "hurr-sadu", title: "Sadu · Bedouin weave", subtitle: "السدو · نسيج البادية" },
    { product: "hurr-najdi", title: "Najdi parapet · Diriyah", subtitle: "الدرعية" },
    { product: "hurr-nafud", title: "Nafud dunes · Empty Quarter", subtitle: "الربع الخالي" },
    { product: "hurr-asiri", title: "Al-Qatt Al-Asiri · Asir", subtitle: "القط العسيري" },
  ];
  const OFFER = {
    product: "hurr-sadu",
    name: "Hurr Business · Sadu",
    type: "Physical · pre-printed",
    facts: [["Delivery", "3 business days"], ["Delivery fee", "Free"]],
    reference: "042917001824",
    fees: [
      { label: "Issuance fee", amount: 100 },
      { label: "VAT (15%)", amount: 15 },
      { label: "Launch offer", amount: -115, tone: "success" },
    ],
  };

  const OFFER_AR = {
    product: "hurr-sadu",
    lang: "ar",
    name: "حُر للأعمال · السدو",
    type: "فعلية · مطبوعة مسبقاً",
    facts: [["التوصيل", "3 أيام عمل"], ["رسوم التوصيل", "مجاناً"]],
    reference: "042917001824",
    fees: [
      { label: "رسوم الإصدار", amount: 100 },
      { label: "ضريبة القيمة المضافة (15%)", amount: 15 },
      { label: "عرض الإطلاق", amount: -115, tone: "success" },
    ],
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-pc="${name}"]`);
  }

  function actionRow(iconName, title, subtitle, onClick) {
    return createListItem({ title, subtitle, leading: { icon: iconName }, onClick: onClick || (() => {}) });
  }

  function cardsPage(lang = "en") {
    const ar = lang === "ar";
    const root = el("div", "pcd-web");
    root.dir = ar ? "rtl" : "ltr";
    root.lang = lang;
    const wallet = WALLET.map((card) => ({ ...card }));
    let current = 0;

    const main = el("div", "pcd-main");
    const head = el("div", "pcd-head");
    head.append(el("h3", "pcd-title", ar ? "البطاقات" : "Cards"), el("p", "pcd-sub", ar ? "بطاقات الشركة وحدودها وحالتها." : "Company cards, their limits and status."));
    const grid = el("div", "pcd-grid");
    const list = el("div", "pcd-list");
    main.append(head, grid, list);

    const panel = el("aside", "pcd-panel");
    panel.setAttribute("aria-label", ar ? "تفاصيل البطاقة" : "Card details");

    const names = {
      purchase: ar ? "بطاقة المشتريات" : "Purchase card",
      expense: ar ? "بطاقة المصاريف" : "Expense card",
      "hurr-sadu": ar ? "حُر للأعمال" : "Hurr Business",
    };
    const owner = (card) => (card.state === "frozen" ? (ar ? "مجمّدة" : "Frozen") : ar && card.owner === "Operations" ? "العمليات" : ar && card.owner === "Faisal A." ? "فيصل أ." : card.owner);

    function paint(focusKey) {
      grid.replaceChildren(...[
        { product: "purchase", state: wallet[0].state, last4: "3399" },
        { product: "expense", state: wallet[1].state, last4: "7710" },
        { product: "corporate", state: "inactive", last4: "1024" },
      ].map((spec) => createPaymentCard({ ...spec, size: "medium", lang })));

      list.replaceChildren(...wallet.map((card, index) => {
        const row = createListItem({
          title: names[card.product],
          subtitle: `${owner(card)} · •••• ${card.last4}`,
          leadingNode: createCardMini({ product: card.product, size: "s" }),
          selected: index === current,
          key: `card-${index}`,
          onClick: () => { current = index; paint(`card-${index}`); },
        });
        row.dataset.key = `card-${index}`;
        return row;
      }));

      const card = wallet[current];
      const frozen = card.state === "frozen";
      panel.replaceChildren(
        createPaymentCard({ product: card.product, state: card.state, last4: card.last4, lang }),
        createSpendMeter({ spent: card.spent, limit: card.limit, status: frozen ? "frozen" : undefined, lang }),
        actionRow(frozen ? "lock" : "freeze", frozen ? (ar ? "إلغاء التجميد" : "Unfreeze card") : (ar ? "تجميد البطاقة" : "Freeze card"), frozen ? (ar ? "استئناف الإنفاق" : "Resume spending") : (ar ? "إيقاف كل الإنفاق فوراً" : "Stop all spending instantly"), () => {
          card.state = frozen ? "active" : "frozen";
          paint("freeze");
        }),
        actionRow("settings", ar ? "إعدادات البطاقة" : "Card settings", ar ? "الحدود والرقم السري والتجميد" : "Limits, PIN and freeze"),
      );
      panel.querySelectorAll(".list-item")[0].dataset.key = "freeze";
      if (focusKey) {
        const target = root.querySelector(`[data-key="${focusKey}"]`);
        if (target) target.focus();
      }
    }

    paint();
    root.append(main, panel);
    return root;
  }


  const group = (title, ...content) => {
    const node = el("div", "pcd-group");
    node.append(el("h3", "pcd-group-title", title), ...content);
    return node;
  };

  const modes = { theme: document.querySelector(".docs-scroll")?.dataset.theme || "light" };
  const painters = [];

  /* A phone from the studio device with the Figma bar (back, title, bell) and the app Tab bar. */
  /* A step of a request has its own button in place of the tab bar. */
  function phone(platform, title, body, foot) {
    const node = el("div", "pcd-phone-host");
    painters.push(() => {
      const frame = window.halaStudio.device({ lang: "en", platform, theme: modes.theme }, null, () => ({
        title,
        node: body(),
        foot: footer(foot ? foot() : null, platform),
      }));
      const bar = frame.querySelector(".studio-appbar");
      const bell = createButton({ variant: "ghost", size: "sm", icon: "notifications", iconOnly: true, ariaLabel: "Notifications" });
      const last = bar.lastElementChild;
      if (platform === "ios" && last && last !== bar.querySelector("strong")) last.replaceWith(bell);
      else if (platform === "android") bar.append(bell);
      frame.querySelector(".studio-body").classList.add("pcd-body");
      node.replaceChildren(frame);
    });
    return node;
  }

  function footer(extra, platform) {
    const wrap = el("div", "pcd-foot");
    if (extra) wrap.append(extra);
    else if (window.createNavPart) wrap.append(window.createNavPart("tabbar", { locale: "en", state: "default", layout: "docked", type: "standard", platform }));
    return wrap;
  }

  function wide(label, variant) {
    const button = createButton({ label, variant: variant || "primary", size: "lg" });
    button.classList.add("pcd-wide");
    return button;
  }

  function still(node) {
    node.querySelectorAll("button, input, a, [tabindex]").forEach((control) => { control.tabIndex = -1; });
    return node;
  }

  const ANATOMY = [
    ["Visa on dark art", "Network mark top-left, 24 high, 21 from the edges. White Visa on dark art. Logo top-right, last 4 and card type on one bottom line.", { product: "purchase" }],
    ["Visa on light art + identifier", "Visa Blue on light art. Show product identifier puts “Business” or “Platinum Business” under the mark, in the mark colour.", { product: "platinum", tier: "Platinum Business" }],
    ["mada on colour art", "mada is black on light-colour art, where its green bar would vanish. Never narrower than 60, on Medium too.", { product: "cash" }],
    ["Hurr collection", "Network mark top-left, Hurr mark top-right, HALA bottom-right. The pattern never runs under the number.", { product: "hurr-sadu" }],
    ["Show contactless", "Off by default. Tap icon on the right in the card text colour. A library stand-in until Hala has the licensed EMVCo file.", { product: "corporate", contactless: true }],
  ];

  function fillAnatomy() {
    const grid = el("div", "pcd-anatomy");
    ANATOMY.forEach(([title, text, spec]) => {
      const item = el("figure", "pcd-fig");
      item.append(createPaymentCard(spec), el("strong", "", title), el("p", "", text));
      grid.append(item);
    });
    mount("anatomy").append(grid);
  }

  function fillWeb() {
    mount("web").append(cardsPage());
  }

  function fillMobile() {
    const host = mount("mobile");
    const actions = () => {
      const list = el("div", "pcd-actions");
      list.append(
        actionRow("freeze", "Freeze card", "Stop all spending instantly"),
        actionRow("cards", "Card details", "Number, expiry and CVV"),
        actionRow("settings", "Card settings", "Limits, PIN and freeze"),
      );
      return list;
    };
    const cards = () => {
      const wrap = el("div", "pcd-stack");
      wrap.append(
        createCardCarousel({ cards: WALLET.map(({ product, last4, state }) => ({ product, last4, state })) }),
        createSpendMeter({ spent: 12000, limit: 20000 }),
        actions(),
      );
      return wrap;
    };

    const design = () => {
      const wrap = el("div", "pcd-stack");
      let pick = DESIGNS[0].product;
      const preview = el("div", "pcd-preview");
      let face = createPaymentCard({ product: pick, last4: "5842" });
      preview.append(face);
      const options = createDesignOptions({
        options: DESIGNS,
        selected: pick,
        onChange: (option) => {
          pick = option.product;
          const next = createPaymentCard({ product: pick, last4: "5842" });
          face.replaceWith(next);
          face = next;
        },
      });
      wrap.append(el("p", "pcd-intro", "One Hurr Business Card, four regional designs. Your choice doesn’t change fees or limits."), preview, options);
      return wrap;
    };

    const review = () => {
      const wrap = el("div", "pcd-stack");
      wrap.append(createStepper({ steps: ["Card", "Design", "Review"], current: 3, label: "Card request steps" }), createCardOfferSummary(OFFER));
      return wrap;
    };
    const reviewFoot = () => {
      const agree = createChoice({ kind: "checkbox", label: "I agree to the card terms and fees." });
      const confirm = wide("Confirm request");
      confirm.disabled = true;
      agree.addEventListener("click", () => {
        const on = agree.dataset.checked !== "true";
        agree.dataset.checked = on ? "true" : "false";
        agree.setAttribute("aria-checked", on ? "true" : "false");
        const box = agree.querySelector(".choice-box");
        box.replaceChildren();
        if (on && window.drawChoiceIcon) box.append(drawChoiceIcon("confirm"));
        confirm.disabled = !on;
      });
      const wrap = el("div", "pcd-agree");
      wrap.append(agree, confirm);
      return wrap;
    };

    host.append(
      group("Cards · iOS", phone("ios", "Cards", cards)),
      group("Choose a design · Android", phone("android", "Choose a design", design, () => wide("Use this design"))),
      group("Review request · iOS", phone("ios", "Review request", review, reviewFoot)),
    );
  }

  const STATES = [["active", "Active"], ["frozen", "Frozen"], ["inactive", "Not activated"], ["expired", "Expired"], ["locked", "Locked"], ["shipped", "Shipped"], ["cancelled", "Cancelled"], ["replaced", "Replaced"], ["placeholder", "Placeholder"]];
  const STATE_NOTES = [
    ["Active", "Ready to use. No veil and no badge."],
    ["Frozen", "Paused by the holder or an admin. Light veil."],
    ["Not activated", "Arrived or created, not in use yet. Dark veil. Called Inactive in Figma."],
    ["Expired", "Past its expiry date. A strong light veil."],
    ["Locked", "Three wrong PINs. Light veil."],
    ["Shipped", "The physical card is on the way. Light veil."],
    ["Cancelled", "Closed for good. Dark veil."],
    ["Replaced", "Lost or damaged, a new card took its place. A strong light veil."],
    ["Placeholder", "No card yet. A dashed button the size of a card."],
  ];
  const TEN = ["purchase", "expense", "corporate", "cash", "platinum", "sdb", "hurr-sadu", "hurr-najdi", "hurr-nafud", "hurr-asiri"];

  function grid(cols) {
    const node = el("div", "pcd-specimens");
    if (cols) node.dataset.cols = String(cols);
    return node;
  }

  function fillStates() {
    const host = mount("states");
    const products = grid();
    TEN.forEach((product) => products.append(still(createPaymentCard({ product, size: "medium" }))));

    const states = grid();
    STATES.forEach(([state]) => states.append(still(createPaymentCard({ product: "purchase", state }))));

    const mediums = grid();
    STATES.forEach(([state]) => mediums.append(still(createPaymentCard({ product: "corporate", state, size: "medium" }))));

    const notes = el("div", "pcd-notes");
    STATE_NOTES.forEach(([name, text]) => {
      const note = el("div", "pcd-note");
      note.append(el("strong", "", name), el("span", "", text));
      notes.append(note);
    });

    const ribbon = grid();
    ribbon.append(still(createPaymentCard({ product: "purchase", size: "medium", ribbon: "Virtual" })));

    const minis = el("div", "pcd-sizes");
    ["hurr-asiri", "purchase"].forEach((product) => ["s", "m", "l"].forEach((size) => minis.append(createCardMini({ product, size }))));

    const options = grid(2);
    [["en", "default"], ["en", "selected"], ["ar", "default"], ["ar", "selected"]].forEach(([lang, state]) => {
      const spec = DESIGNS[0];
      options.append(still(createDesignOption({ ...spec, titleAr: "السدو · نسيج البادية", subtitleAr: "Sadu · Bedouin weave", lang, state })));
    });

    const cards = WALLET.map(({ product, last4, state }) => ({ product, last4, state }));
    const carousels = grid(2);
    ["en", "ar"].forEach((lang) => ["carousel", "fanned"].forEach((style) => {
      const box = el("div", "pcd-carousel");
      box.dir = lang === "ar" ? "rtl" : "ltr";
      box.lang = lang;
      box.append(still(createCardCarousel({ cards, style, lang })));
      carousels.append(box);
    }));

    const offers = grid(2);
    offers.append(createCardOfferSummary(OFFER), createCardOfferSummary(OFFER_AR));

    host.append(
      group("Card · all 10 products · Medium", products),
      group("Payment card · states · Full", states),
      group("Payment card · states · Medium", mediums),
      group("What each state means", notes),
      group("Ribbon · Virtual · Medium", ribbon),
      group("Card mini · S, M, L", minis),
      group("Design option · default, selected · LTR, RTL", options),
      group("Card carousel · carousel, fanned · LTR, RTL", carousels),
      group("Card offer summary · LTR, RTL", offers),
    );
  }

  function fillDetails() {
    const row = el("div", "pcd-anatomy");
    [
      ["1 · Front + Show details", "Show details is a Button, Glass on media, over the card art. Tapping asks for Face ID or PIN first.", { product: "purchase", onShowDetails: () => {} }],
      ["2 · Side = Details", "Same art, face hidden, details in Card styles on a dark veil. The number, Valid thru and CVV have a copy button each. Hides again after 30 s or when the app goes to the background.", { product: "purchase", side: "details" }],
    ].forEach(([title, text, spec]) => {
      const item = el("figure", "pcd-fig");
      item.append(still(createPaymentCard(spec)), el("strong", "", title), el("p", "", text));
      row.append(item);
    });
    mount("details").append(row);
  }

  function fillArabic() {
    const host = mount("arabic");
    host.append(cardsPage("ar"));
    const row = grid();
    STATES.forEach(([state]) => row.append(still(createPaymentCard({ product: "purchase", state, size: "medium", lang: "ar" }))));
    row.dir = "rtl";
    host.append(group("Every state in Arabic", row));
  }

  function fillResponsive() {
    const frames = el("div", "pcd-frames");
    const make = (width, title) => {
      const frame = el("div", "pcd-frame");
      frame.dataset.width = width;
      const cards = el("div", "pcd-cards");
      [["purchase", "active"], ["expense", "frozen"], ["corporate", "inactive"]].forEach(([product, state]) => {
        cards.append(still(createPaymentCard({ product, state, size: "medium" })));
      });
      frame.append(cards);
      return { width, node: group(title, frame) };
    };
    const items = [make("desktop", "Web · desktop"), make("tablet", "Cards · iPad app · 760"), make("mobile", "Cards · phone app · 390")];
    function paint(choice) {
      frames.replaceChildren(...items.filter((item) => choice === "all" || item.width === choice).map((item) => item.node));
    }
    paint("all");
    const switcher = window.createButtonGroup({
      kind: "segment",
      size: "sm",
      label: "Breakpoint",
      options: [{ value: "all", label: "All" }, { value: "desktop", label: "Desktop" }, { value: "tablet", label: "iPad" }, { value: "mobile", label: "Phone" }],
      value: "all",
      onChange: paint,
    });
    switcher.classList.add("pcd-switcher");
    mount("responsive").append(switcher, frames);
  }

  function ready() {
    fillAnatomy();
    fillWeb();
    fillMobile();
    fillStates();
    fillDetails();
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
