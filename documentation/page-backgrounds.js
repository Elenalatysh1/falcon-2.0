(function () {
  const page = document.querySelector('[data-page="page-backgrounds"]');
  const ready = page
    && window.createButton
    && window.createButtonGroup
    && window.createListItem
    && window.createList
    && window.createTransactionRow
    && window.createBalanceHeader
    && window.createBalanceHero
    && window.createAccountHeader
    && window.createAmountEntry
    && window.createInput
    && window.createRecipientStrip
    && window.createKeypad;
  if (!ready) return;

  const copy = {
    en: {
      brand: "HALA",
      dashboard: "Dashboard",
      transactions: "Transactions",
      transfers: "Transfers",
      payroll: "Payroll",
      cards: "Cards",
      business: "Business",
      sadad: "SADAD",
      pos: "POS terminals",
      invoicing: "Invoicing",
      locations: "Locations",
      team: "Team",
      help: "Help",
      settings: "Settings",
      search: "Search or jump to…",
      company: "Khamis Arabia Trading",
      send: "Send money",
      sendNote: "Pay a supplier or another business from your Hala account.",
      sections: "Sections",
      workflows: "Workflows",
      workflowsNote: "Each step is its own card. The gap between cards is space/24.",
      steps: "Steps",
      stepsNote: "The request moves through three people.",
      approval: "Who approves",
      approvalNote: "The manager sees the reason and the limit before the card is issued.",
      open: "Open request",
      draft: "Changes stay a draft until you submit.",
      cancel: "Cancel",
      save: "Save and submit",
      to: "To",
      reference: "Reference (optional)",
      referenceHint: "As written on your CR",
      activity: "Recent activity",
      home: "Home",
      inbox: "Inbox",
      transfer: "Send",
      payments: "Payments",
      review: "Review",
      screen: "Screen",
      platform: "Platform",
      tabBar: "Tab bar",
      footer: "Footer",
      show: "Show",
      hide: "Hide",
      homeNote: "Canvas. 16px inset. 24px between the account header, the balance card, and the activity. Tab bar on, footer off.",
      inboxNote: "Primary. No card. Each row is 24px from the next, so the list is not a divided stack.",
      transferNote: "Primary. Tab bar off. The action bar and the keypad are the footer, outside the content padding.",
      trail: ["Home", "Transfers", "New transfer"],
      crumbs: ["Home", "Workflows"],
    },
    ar: {
      brand: "هلا",
      dashboard: "لوحة المعلومات",
      transactions: "العمليات",
      transfers: "التحويلات",
      payroll: "الرواتب",
      cards: "البطاقات",
      business: "الأعمال",
      sadad: "سداد",
      pos: "نقاط البيع",
      invoicing: "الفواتير",
      locations: "المواقع",
      team: "الفريق",
      help: "المساعدة",
      settings: "الإعدادات",
      search: "بحث",
      company: "الخميس العربية للتجارة",
      send: "إرسال أموال",
      sendNote: "ادفع لمورّد أو لشركة أخرى من حساب هلا.",
      sections: "أقسام",
      workflows: "سير العمل",
      workflowsNote: "كل خطوة بطاقة. المسافة بين البطاقات space/24.",
      steps: "الخطوات",
      stepsNote: "يمر الطلب على ثلاثة أشخاص.",
      approval: "من يوافق",
      approvalNote: "يرى المدير السبب والحد قبل إصدار البطاقة.",
      open: "فتح الطلب",
      draft: "تبقى التغييرات مسودة حتى الإرسال.",
      cancel: "إلغاء",
      save: "حفظ وإرسال",
      to: "إلى",
      reference: "المرجع (اختياري)",
      referenceHint: "كما هو في السجل التجاري",
      activity: "النشاط الأخير",
      home: "الرئيسية",
      inbox: "الوارد",
      transfer: "إرسال",
      payments: "المدفوعات",
      review: "مراجعة",
      screen: "الشاشة",
      platform: "المنصة",
      tabBar: "شريط التبويب",
      footer: "التذييل",
      show: "إظهار",
      hide: "إخفاء",
      homeNote: "خلفية رمادية. هامش ١٦. ٢٤ بين الترويسة وبطاقة الرصيد والنشاط. شريط التبويب ظاهر، والتذييل مخفي.",
      inboxNote: "خلفية بيضاء بلا بطاقة. بين كل صف والذي يليه ٢٤، والقائمة ليست متلاصقة.",
      transferNote: "خلفية بيضاء. شريط التبويب مخفي. شريط الإجراء ولوحة المفاتيح في التذييل، خارج هامش المحتوى.",
      trail: ["الرئيسية", "التحويلات", "تحويل جديد"],
      crumbs: ["الرئيسية", "سير العمل"],
    },
  };

  let lang = "en";
  let canvasPage = "transfer";
  let screen = "home";
  let platform = "ios";
  let showTabs = true;
  let showFooter = false;

  function t() {
    return copy[lang];
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function scope(node) {
    node.dir = lang === "ar" ? "rtl" : "ltr";
    node.lang = lang;
  }

  function icon(name) {
    const button = createButton({ icon: name, iconOnly: true, variant: "ghost", size: "sm", ariaLabel: name });
    const glyph = button.querySelector(".hala-icon");
    button.remove();
    return glyph;
  }

  function cue(node) {
    node.removeAttribute("data-entering");
    void node.offsetWidth;
    node.setAttribute("data-entering", "");
    node.addEventListener("animationend", () => node.removeAttribute("data-entering"), { once: true });
  }

  function setLang(value) {
    lang = value;
    paintCanvas();
    paintDashboard();
    paintMobile();
  }

  function labeled(label, control) {
    const wrap = el("div", "pb-control");
    wrap.append(el("span", "pb-control-label", label), control);
    return wrap;
  }

  function langGroup() {
    return createButtonGroup({
      kind: "segment",
      label: "Language",
      size: "sm",
      value: lang,
      options: [
        { label: "English", value: "en" },
        { label: "العربية", value: "ar" },
      ],
      onChange: setLang,
    });
  }

  function navButton(id, label, glyph, current) {
    const button = el("button", "pb-nav-btn");
    button.type = "button";
    const mark = icon(glyph);
    if (mark) button.append(mark);
    button.append(el("span", "", label));
    if (current) button.setAttribute("aria-current", "page");
    return button;
  }

  function sidebar(current) {
    const text = t();
    const side = el("aside", "pb-side");
    side.setAttribute("aria-label", text.brand);
    const brand = el("div", "pb-mark");
    brand.append(el("i"), el("span", "", text.brand));
    side.append(brand);
    const main = [
      ["dashboard", text.dashboard, "dashboard"],
      ["transactions", text.transactions, "transactions"],
      ["transfers", text.transfers, "transfers"],
      ["payroll", text.payroll, "payroll"],
      ["cards", text.cards, "cards"],
    ];
    const business = [
      ["sadad", text.sadad, "sadad"],
      ["pos", text.pos, "pos"],
      ["invoicing", text.invoicing, "invoicing"],
      ["locations", text.locations, "locations"],
      ["team", text.team, "users"],
    ];
    main.forEach(([id, label, glyph]) => side.append(navButton(id, label, glyph, id === current)));
    side.append(el("p", "pb-nav-label", text.business));
    business.forEach(([id, label, glyph]) => side.append(navButton(id, label, glyph, id === current)));
    return side;
  }

  function topbar() {
    const text = t();
    const bar = el("div", "pb-topbar");
    const search = el("div", "pb-search");
    search.append(createInput({
      type: "search",
      size: "sm",
      label: text.search,
      placeholder: text.search,
      leadingIcon: "search",
    }));
    bar.append(el("span", ""), search, createButton({
      label: text.company,
      variant: "secondary",
      size: "sm",
      icon: "expand",
      iconPosition: "trailing",
    }));
    return bar;
  }

  function frame(current, content, footer) {
    const root = el("div", "pb-frame");
    const main = el("div", "pb-main");
    main.dataset.role = "canvas";
    scope(root);
    scope(main);
    main.append(topbar(), content);
    if (footer) main.append(footer);
    root.append(sidebar(current), main);
    return root;
  }

  function trail(items) {
    const nav = el("nav", "pb-trail");
    nav.setAttribute("aria-label", items[items.length - 1]);
    items.forEach((item, index) => {
      if (index) nav.append(el("span", "", "/"));
      const node = el("span", "", item);
      if (index === items.length - 1) node.setAttribute("aria-current", "page");
      nav.append(node);
    });
    return nav;
  }

  function pageHead(crumbs, title, note) {
    const head = el("div", "pb-page-head");
    head.append(trail(crumbs), el("h3", "", title), el("p", "pb-quiet", note));
    return head;
  }

  function moves() {
    const pending = lang === "ar" ? "قيد الانتظار" : "Pending";
    const settled = lang === "ar" ? "مُسوّى" : "Settled";
    const name = lang === "ar" ? "البيك · العليا" : "Al Baik · Olaya";
    return [
      { amount: 820.5, flow: "out", status: pending, tone: "pending" },
      { amount: 1240, flow: "in", status: settled, tone: "settled" },
      { amount: 820.5, flow: "out", status: pending, tone: "pending" },
      { amount: 820.5, flow: "out", status: pending, tone: "pending" },
    ].map((item) => createTransactionRow({
      merchant: name,
      detail: "12:41 · mada ·• 3301",
      amount: item.amount,
      flow: item.flow,
      initials: "AS",
      tone: 1,
      status: { label: item.status, tone: item.tone, icon: true },
    }));
  }

  function activityCard() {
    const card = el("section", "pb-activity");
    card.append(el("h3", "", t().activity), createList({ label: t().activity, items: moves() }));
    return card;
  }

  function paintCanvas() {
    const slot = page.querySelector('[data-pb="canvas"]');
    const text = t();
    const bar = el("div", "pb-toolbar");
    scope(bar);
    bar.append(
      labeled(lang === "ar" ? "اللغة" : "Language", langGroup()),
      labeled(lang === "ar" ? "الصفحة" : "Page", createButtonGroup({
        kind: "segment",
        label: "Page",
        size: "sm",
        value: canvasPage,
        options: [
          { label: text.send, value: "transfer" },
          { label: text.sections, value: "sections" },
        ],
        onChange(value) {
          canvasPage = value;
          paintCanvas();
        },
      }))
    );
    const content = el("div", "pb-content");
    let footer = null;
    let current = "transfers";
    if (canvasPage === "transfer") {
      content.append(pageHead(text.trail, text.send, text.sendNote));
      const form = el("form", "pb-form");
      form.addEventListener("submit", (event) => event.preventDefault());
      form.append(
        createInput({
          label: text.to,
          value: lang === "ar" ? "شركة المراعي للتوريد" : "Almarai Supply Co.",
          placeholder: lang === "ar" ? "الاسم أو الآيبان أو الجوال" : "Search by name, IBAN or phone",
          leadingIcon: "search",
          trailingIcon: "expand",
          size: "lg",
        }),
        createAmountEntry({ lang, value: 1250, balance: 45000 }),
        createInput({
          label: text.reference,
          value: "INV-2026-1043",
          hint: text.referenceHint,
          size: "lg",
        })
      );
      content.append(form);
      footer = el("div", "pb-action");
      const buttons = el("div", "pb-action-buttons");
      buttons.append(
        createButton({ label: text.cancel, variant: "secondary", size: "md" }),
        createButton({ label: text.save, variant: "primary", size: "md" })
      );
      footer.append(el("p", "pb-quiet", text.draft), buttons);
    } else {
      current = "team";
      content.append(pageHead(text.crumbs, text.workflows, text.workflowsNote));
      const steps = el("section", "pb-section-card");
      steps.append(el("h3", "", text.steps), el("p", "pb-quiet", text.stepsNote));
      steps.append(createList({
        items: [
          [lang === "ar" ? "اختر البطاقة" : "Choose card", lang === "ar" ? "الموظف" : "Employee"],
          [lang === "ar" ? "حدّد الحد" : "Set limit", lang === "ar" ? "الموظف" : "Employee"],
          [lang === "ar" ? "موافقة المدير" : "Manager approves", lang === "ar" ? "المدير" : "Manager"],
        ].map(([title, subtitle]) => createListItem({ title, subtitle, trailing: "none" })),
      }));
      const approval = el("section", "pb-section-card");
      approval.append(el("h3", "", text.approval), el("p", "pb-quiet", text.approvalNote));
      approval.append(createButton({ label: text.open, variant: "primary", size: "md" }));
      content.append(steps, approval);
    }
    slot.replaceChildren(bar, frame(current, content, footer));
    cue(content);
  }

  function paintDashboard() {
    const slot = page.querySelector('[data-pb="gradient"]');
    const bar = el("div", "pb-toolbar");
    scope(bar);
    bar.append(labeled(lang === "ar" ? "اللغة" : "Language", langGroup()));
    const content = el("div", "pb-content");
    content.append(
      createBalanceHeader({
        lang,
        balance: 45000,
        trend: 8.1,
        account: lang === "ar" ? "الحساب الرئيسي •• 1951" : "Main account •• 1951",
      }),
      activityCard()
    );
    slot.replaceChildren(bar, frame("dashboard", content));
    cue(content);
  }

  const screens = {
    home: { bg: "canvas", tabs: true, footer: false },
    inbox: { bg: "primary", tabs: true, footer: false },
    transfer: { bg: "primary", tabs: false, footer: true },
  };

  function applyScreen(id) {
    screen = id;
    showTabs = screens[id].tabs;
    showFooter = screens[id].footer;
  }

  function inboxList() {
    const text = t();
    const rows = [
      [lang === "ar" ? "وافق على التحويل إلى المراعي" : "Approve transfer to Almarai", lang === "ar" ? "فيصل يحتاج موافقتك · قبل ٢ د" : "Faisal A. needs your approval · 2 min", "notifications", "warning"],
      [lang === "ar" ? "البطاقة •• ١٩٥١ مجمّدة" : "Card •• 1951 frozen", lang === "ar" ? "جمّدتها سارة الساعة ٩:١٠" : "Frozen by Sara at 09:10", "freeze", "info"],
      [lang === "ar" ? "كشف سبتمبر جاهز" : "September statement is ready", lang === "ar" ? "PDF و CSV في الكشوف" : "PDF and CSV in Statements", "documents", "brand"],
      [lang === "ar" ? "فشل الدفع · كريم" : "Payment failed · Careem", lang === "ar" ? "رُفضت البطاقة · أعد المحاولة" : "Card declined · retry or update the card", "error", "error"],
    ];
    const list = el("div", "pb-inbox");
    list.setAttribute("role", "list");
    rows.forEach(([title, subtitle, glyph, tone]) => {
      const row = createListItem({
        title,
        subtitle,
        leading: { icon: glyph },
        trailing: "chevron",
      });
      const tile = row.querySelector(".list-tile");
      if (tile) tile.dataset.tone = tone;
      list.append(row);
    });
    list.setAttribute("aria-label", text.inbox);
    return list;
  }

  function phoneBody() {
    const text = t();
    if (screen === "home") {
      const block = el("div", "pb-block");
      block.append(el("h3", "pb-block-title", text.activity), createList({ label: text.activity, items: moves().slice(0, 4) }));
      return [
        createAccountHeader({ lang, initials: "AA", company: text.company }),
        createBalanceHero({
          lang,
          style: "card",
          balance: 45000,
          received: 2530,
          label: lang === "ar" ? "هلا أعمال · محمد" : "Hala Business · Muhammad",
          iban: "SA57 3010 •••• 1951",
        }),
        block,
      ];
    }
    if (screen === "inbox") return [inboxList()];
    return [
      createRecipientStrip({
        lang,
        recipients: [
          { name: lang === "ar" ? "المراعي" : "Almarai", initials: "AL", tone: 1 },
          { name: lang === "ar" ? "نور" : "Nour", initials: "NO", tone: 2 },
        ],
        selected: lang === "ar" ? "المراعي" : "Almarai",
      }),
      createAmountEntry({ lang, value: 1250, balance: 45000, keypad: true }),
    ];
  }

  function paintMobile() {
    const slot = page.querySelector('[data-pb="mobile"]');
    const text = t();
    const bar = el("div", "pb-toolbar");
    scope(bar);
    bar.append(
      labeled(text.screen, createButtonGroup({
        kind: "segment",
        label: text.screen,
        size: "sm",
        value: screen,
        options: [
          { label: text.home, value: "home" },
          { label: text.inbox, value: "inbox" },
          { label: text.transfer, value: "transfer" },
        ],
        onChange(value) {
          applyScreen(value);
          paintMobile();
        },
      })),
      labeled(text.platform, createButtonGroup({
        kind: "segment",
        label: text.platform,
        size: "sm",
        value: platform,
        options: [
          { label: "iOS", value: "ios" },
          { label: "Android", value: "android" },
        ],
        onChange(value) {
          platform = value;
          paintMobile();
        },
      })),
      labeled(text.tabBar, createButtonGroup({
        kind: "segment",
        label: text.tabBar,
        size: "sm",
        value: showTabs ? "show" : "hide",
        options: [
          { label: text.show, value: "show" },
          { label: text.hide, value: "hide" },
        ],
        onChange(value) {
          showTabs = value === "show";
          paintMobile();
        },
      })),
      labeled(text.footer, createButtonGroup({
        kind: "segment",
        label: text.footer,
        size: "sm",
        value: showFooter ? "show" : "hide",
        options: [
          { label: text.show, value: "show" },
          { label: text.hide, value: "hide" },
        ],
        onChange(value) {
          showFooter = value === "show";
          paintMobile();
        },
      }))
    );

    const phone = el("div", "pb-phone");
    phone.dataset.bg = screens[screen].bg;
    phone.dataset.platform = platform;
    scope(phone);
    const status = el("div", "pb-status");
    status.append(el("span", "", "9:41"), el("span", "", platform === "ios" ? "" : "LTE"));
    const top = el("div", "pb-top");
    if (screen === "home") top.hidden = true;
    if (screen === "inbox") top.dataset.size = "page";
    if (screen === "transfer") {
      top.append(createButton({
        icon: platform === "ios" ? "previous" : "back",
        iconOnly: true,
        variant: "ghost",
        size: "sm",
        ariaLabel: lang === "ar" ? "رجوع" : "Back",
      }));
    }
    const title = screen === "inbox" ? text.inbox : screen === "transfer" ? text.send : "";
    if (title) top.append(el("strong", "", title));
    if (screen === "inbox") {
      top.append(createButton({
        icon: "notifications",
        iconOnly: true,
        variant: "ghost",
        size: "sm",
        ariaLabel: text.inbox,
      }));
    }
    const body = el("div", "pb-body");
    phoneBody().forEach((node) => body.append(node));
    const tabs = el("nav", "pb-tabs");
    tabs.hidden = !showTabs;
    tabs.setAttribute("aria-label", text.tabBar);
    [
      ["home", text.home],
      ["cards", text.cards],
      ["payments", text.payments],
      ["inbox", text.inbox],
    ].forEach(([id, label]) => {
      const tab = el("button", "pb-tab", label);
      tab.type = "button";
      if ((screen === "inbox" && id === "inbox") || (screen === "home" && id === "home") || (screen === "transfer" && id === "payments")) {
        tab.setAttribute("aria-current", "page");
      }
      tab.addEventListener("click", () => {
        if (id === "inbox" || id === "home") {
          applyScreen(id);
          paintMobile();
        }
      });
      tabs.append(tab);
    });
    const foot = el("div", "pb-foot");
    foot.hidden = !showFooter;
    const footBar = el("div", "pb-foot-bar");
    footBar.append(createButton({ label: text.review, variant: "primary", size: "md", block: true }));
    foot.append(footBar);
    if (screen === "transfer") {
      const pad = createKeypad({ type: "amount", lang });
      const entry = body.querySelector(".me-amount");
      if (entry) {
        pad.querySelectorAll(".me-key").forEach((key) => {
          if (key.tagName !== "BUTTON") return;
          key.addEventListener("click", () => entry.press(key.dataset.kind, key.textContent.trim()));
        });
      }
      foot.append(pad);
    }
    const home = el("span", "pb-home");
    home.setAttribute("aria-hidden", "true");
    phone.append(status, top, body, foot, tabs, home);

    const notes = el("div", "pb-rules-copy");
    [
      [text.home, text.homeNote],
      [text.inbox, text.inboxNote],
      [text.transfer, text.transferNote],
    ].forEach(([name, note]) => {
      const card = el("div", "card");
      card.append(el("h3", "", name), el("p", "sub type-body-regular", note));
      notes.append(card);
    });
    const row = el("div", "pb-phone-row");
    row.append(phone, notes);
    slot.replaceChildren(bar, row);
    cue(phone);
  }

  function paintRules() {
    const slot = page.querySelector('[data-pb="rules"]');
    const rules = [
      ["Inset, then gap", "Web content is padded by space/32. The next block is space/24 below it. Phone content is padded by space/16, and sections use the same space/24."],
      ["One card per group", "Send money cards the form. Dashboard cards Recent activity and leaves the balance on the canvas. A sectioned page cards each step, with space/24 between cards."],
      ["Footer is a slot", "The action bar sits outside the content padding. Hide it when the screen has no action bar or keypad, so the empty slot does not leave a band."],
      ["Inbox is not a stack", "Rows on a primary page keep space/24 between them. A divided list glues the rows together."],
      ["Shell owns the bars", "The phone sets iOS or Android for the status bar, the back icon, the tab bar, and the system nav together. Desktop ignores platform."],
      ["Tab bar on primary screens", "Home and Inbox keep the tab bar. Send money hides it, and hides the nav-area fill with it."],
      ["Overlay stays off", "Turn Show overlay on only while a sheet, drawer or dialog is open, so the slot does not block the screen."],
      ["Glass is opt-in", "iOS can use a glass top bar and a floating glass tab bar. Solid is the default. Android bars stay solid. Turn Docked fill off when the tab bar floats."],
    ];
    slot.replaceChildren();
    rules.forEach(([title, body]) => {
      const card = el("div", "card");
      card.append(el("h3", "", title), el("p", "sub type-body-regular", body));
      slot.append(card);
    });
  }

  paintCanvas();
  paintDashboard();
  paintMobile();
  paintRules();
})();
