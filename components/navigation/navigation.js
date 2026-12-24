/**
 * Navigation and app shell. Load vendor/hala-icons.js, components/button/button.js,
 * components/button-groups/button-groups.js, components/tabs/tabs.js, components/badges/badges.js and components/lists/lists.js, then this script.
 * The Glass samples also use components/cards/payment-cards.js and components/inputs/inputs.js.
 *
 * createNavShell({ locale, page })    Web app shell: Sidebar, Web top bar and the page. page is the active item, "dashboard" by default.
 *                                     Desktop shows the 272 sidebar, Tablet the 80 rail.
 * createNavWebTopBar({ locale })      72 tall bar: search, account switcher, notifications, avatar.
 * createNavMobile({ locale, controls }) Phone app shell: status bar, Mobile top bar, Tab bar.
 * createNavTopBars()                  Mobile top bar types for iOS and Android.
 * createNavLiquidBars({ locale })     iOS 26 Liquid Glass top bars over content.
 * createNavStates()                   Sidebar item, Tab bar item and large title states.
 * createNavMobileWeb({ locale })      The web app at phone size: a drawer, with or without a bottom bar.
 * createNavHeaders({ locale })
 * createNavFooters({ locale })
 * createNavPart(kind, options)   One sidebar, tab bar or top bar, for the docs screen.
 *                                Top bar: type, platform, title, back, scrolled, showLarge.
 *
 * locale is "en" or "ar". Arabic must sit inside dir="rtl" lang="ar".
 * In the web shell, G then a letter jumps to a main item (G D, G T, G S, G P, G C).
 * Escape closes drawers, menus and the notifications panel.
 */
(function () {
  const WORDMARK = "../media/type=full, color=brand.svg";
  const SYMBOL = "../media/type=short, color=brand.svg";
  const NAMES = {
    dashboard: "category",
    transactions: "arrow-swap-horizontal",
    transfers: "send",
    payroll: "calendar-2",
    cards: "credit-card",
    sadad: "receipt",
    pos: "smartphone",
    invoicing: "file-text",
    locations: "map-pin",
    team: "people",
    help: "circle-help",
    settings: "settings",
    home: "home",
    payments: "send",
    inbox: "bell",
    search: "search-normal",
    notifications: "notifications",
    close: "x",
    expand: "chevron-down",
    previous: "chevron-left",
    next: "chevron-right",
    back: "line-arrow-left",
    sidebar: "panel-left",
    more: "ellipsis-vertical",
    "sign-out": "log-out",
    menu: "menu",
    ecommerce: "shopping-cart",
    users: "users",
    receipt: "receipt",
    linkedin: "linkedin",
    x: "x",
    instagram: "instagram",
  };
  const MIRROR = new Set(["line-arrow-left", "arrow-left", "arrow-right", "chevron-left", "chevron-right", "send", "log-out", "panel-left", "arrow-swap-horizontal"]);

  const SIDEBAR = [
    { id: "dashboard", group: "main", key: "G D", en: "Dashboard", ar: "لوحة التحكم",
      enNote: "Balances, sales and what needs your attention.", arNote: "الأرصدة والمبيعات وما يحتاج إلى انتباهك.",
      enAction: "New transfer", arAction: "تحويل جديد" },
    { id: "transactions", group: "main", key: "G T", count: "4", en: "Transactions", ar: "العمليات",
      enNote: "Every payment in and out, with filters and export.", arNote: "كل المدفوعات الواردة والصادرة مع التصفية والتصدير." },
    { id: "transfers", group: "main", key: "G S", en: "Transfers", ar: "التحويلات",
      enNote: "Send money, schedule payouts and track approvals.", arNote: "أرسل الأموال وجدول الدفعات وتابع الموافقات.",
      enAction: "New transfer", arAction: "تحويل جديد" },
    { id: "payroll", group: "main", key: "G P", en: "Payroll", ar: "الرواتب",
      enNote: "Pay your team through WPS.", arNote: "ادفع رواتب فريقك عبر نظام حماية الأجور.",
      enAction: "Run payroll", arAction: "تشغيل الرواتب" },
    { id: "cards", group: "main", key: "G C", en: "Cards", ar: "البطاقات",
      enNote: "Corporate and purchase cards, limits and spend.", arNote: "بطاقات الشركة والمشتريات وحدودها والإنفاق.",
      enAction: "Request card", arAction: "طلب بطاقة" },
    { id: "sadad", group: "business", en: "SADAD", ar: "سداد",
      enNote: "Pay government and utility bills.", arNote: "ادفع الفواتير الحكومية وفواتير الخدمات.",
      enAction: "Pay a bill", arAction: "دفع فاتورة" },
    { id: "pos", group: "business", count: "4", en: "POS terminals", ar: "نقاط البيع",
      enNote: "Terminals, orders and settlements.", arNote: "الأجهزة والطلبات والتسويات.",
      enAction: "Order POS", arAction: "طلب جهاز" },
    { id: "invoicing", group: "business", en: "Invoicing", ar: "الفواتير",
      enNote: "Create invoices and payment links.", arNote: "أنشئ الفواتير وروابط الدفع.",
      enAction: "New invoice", arAction: "فاتورة جديدة" },
    { id: "locations", group: "business", en: "Locations", ar: "الفروع",
      enNote: "Branches and their terminals.", arNote: "الفروع والأجهزة التابعة لها.",
      enAction: "Add location", arAction: "إضافة فرع" },
    { id: "team", group: "business", en: "Team", ar: "الفريق",
      enNote: "People, roles and permissions.", arNote: "الأشخاص والأدوار والصلاحيات.",
      enAction: "Invite member", arAction: "دعوة عضو" },
    { id: "help", group: "foot", en: "Help", ar: "المساعدة",
      enNote: "Guides and chat with support.", arNote: "الأدلة والمحادثة مع الدعم.",
      enAction: "Contact support", arAction: "تواصل مع الدعم" },
    { id: "settings", group: "foot", en: "Settings", ar: "الإعدادات",
      enNote: "Company profile, security and notifications.", arNote: "ملف الشركة والأمان والإشعارات." },
  ];

  const TABBAR = [
    { id: "home", en: "Home", ar: "الرئيسية" },
    { id: "cards", en: "Cards", ar: "البطاقات" },
    { id: "payments", en: "Payments", ar: "المدفوعات", count: "4" },
    { id: "inbox", en: "Inbox", ar: "الوارد", count: "4" },
  ];

  const PENDING = ["Pending", "معلّق", "pending"];
  const ACTIVE = ["Active", "نشطة", "success"];
  const ONLINE = ["Online", "متصل", "success"];
  const SENT = ["Sent", "أُرسلت", "success"];

  /* Sample rows: [title, title in Arabic, second line, second line in Arabic, icon or avatar tone, amount or status]. */
  const TRANSACTIONS = [
    ["Al Baik · Olaya", "البيك · العليا", "12:41 · mada •• 3301", "12:41 · مدى \u200e•• 3301", 1, 86.25],
    ["Almarai Supply Co.", "شركة المراعي للتوريد", "10:05 · TRF-88213", "10:05 · TRF-88213", 1, -8250, PENDING],
    ["Nour Trading", "نور للتجارة", "09:30 · Transfer", "09:30 · تحويل", 3, -25000, PENDING],
    ["STC Pay top-up", "شحن STC Pay", "09:12 · Visa •• 3399", "09:12 · فيزا \u200e•• 3399", 2, -300],
    ["Jarir Bookstore", "مكتبة جرير", "Yesterday · Visa •• 3399", "أمس · فيزا \u200e•• 3399", 2, -1249],
    ["Careem", "كريم", "Yesterday · mada •• 3301", "أمس · مدى \u200e•• 3301", 5, -38.5],
    ["Google Ads", "إعلانات جوجل", "17 Oct · Visa •• 3399", "17 أكتوبر · فيزا \u200e•• 3399", 2, -2000],
    ["Panda", "بنده", "15 Oct · mada •• 3301", "15 أكتوبر · مدى \u200e•• 3301", 3, -214],
    ["Saudi Electricity", "السعودية للكهرباء", "14 Oct · SADAD", "14 أكتوبر · سداد", 3, -1860.4],
  ];
  const ROWS = {
    dashboard: TRANSACTIONS.slice(0, 5),
    transactions: TRANSACTIONS,
    transfers: [
      TRANSACTIONS[1],
      ["Nour Trading", "نور للتجارة", "Al Rajhi · SA03 •• 6080", "الراجحي · SA03 •• 6080", 3, -25000, PENDING],
      ["Savings", "الادخار", "Your account · •• 4410", "حسابك · \u200e•• 4410", "wallet", -10000],
      ["Khalid Al-Harbi", "خالد الحربي", "Al Rajhi · SA44 •• 5303", "الراجحي · SA44 •• 5303", 5, -1200],
    ],
    payroll: [
      ["October 2026", "أكتوبر 2026", "42 employees", "42 موظفاً", "calendar-2", ["Ready", "جاهزة", "info"]],
      ["September 2026", "سبتمبر 2026", "42 employees · 25 Sep", "42 موظفاً · 25 سبتمبر", "calendar-2", SENT],
      ["August 2026", "أغسطس 2026", "41 employees · 25 Aug", "41 موظفاً · 25 أغسطس", "calendar-2", SENT],
    ],
    cards: [
      ["Purchase card", "بطاقة المشتريات", "Operations · •• 3399", "العمليات · \u200e•• 3399", "credit-card", ACTIVE],
      ["Platinum card", "البطاقة البلاتينية", "Mona Alharbi · •• 0918", "منى الحربي · \u200e•• 0918", "credit-card", ["Not activated", "غير مفعّلة", "neutral"]],
      ["Marketing card", "بطاقة التسويق", "Virtual · •• 4417", "افتراضية · \u200e•• 4417", "credit-card", ACTIVE],
      ["Operations card", "بطاقة العمليات", "Physical · •• 2086", "فعلية · \u200e•• 2086", "credit-card", ["Frozen", "مجمّدة", "info"]],
    ],
    sadad: [
      TRANSACTIONS[8],
      ["National Water Company", "شركة المياه الوطنية", "Due 25 Oct", "تستحق 25 أكتوبر", 2, -412.75, PENDING],
      ["STC Business", "إس تي سي أعمال", "Due 28 Oct", "تستحق 28 أكتوبر", 2, -690, PENDING],
    ],
    pos: [
      ["Olaya · counter 1", "العليا · الصندوق 1", "Smart POS · T-0411", "الجهاز الذكي · T-0411", "smartphone", ONLINE],
      ["Olaya · counter 2", "العليا · الصندوق 2", "Smart POS · T-0412", "الجهاز الذكي · T-0412", "smartphone", ["Offline", "غير متصل", "error"]],
      ["Al Malqa", "الملقا", "Mini · T-0388", "ميني · T-0388", "smartphone", ONLINE],
      ["Jeddah Corniche", "كورنيش جدة", "Smart POS · T-0420", "الجهاز الذكي · T-0420", "smartphone", ONLINE],
    ],
    invoicing: [
      ["INV-2041", "INV-2041", "Nour Trading · due 30 Oct", "نور للتجارة · تستحق 30 أكتوبر", "file-text", 25000, PENDING],
      ["INV-2040", "INV-2040", "Gulf Logistics · paid 12 Oct", "الخليج للخدمات اللوجستية · سُددت 12 أكتوبر", "file-text", 18400],
      ["INV-2039", "INV-2039", "Jarir Bookstore · paid 8 Oct", "مكتبة جرير · سُددت 8 أكتوبر", "file-text", 1249],
    ],
    locations: [
      ["Olaya", "العليا", "Riyadh · 2 terminals", "الرياض · جهازان", "map-pin", ["Open", "مفتوح", "success"]],
      ["Al Malqa", "الملقا", "Riyadh · 1 terminal", "الرياض · جهاز واحد", "map-pin", ["Open", "مفتوح", "success"]],
      ["Jeddah Corniche", "كورنيش جدة", "Jeddah · 1 terminal", "جدة · جهاز واحد", "map-pin", ["Closed", "مغلق", "neutral"]],
    ],
    team: [
      ["Mona Alharbi", "منى الحربي", "All accounts", "كل الحسابات", 3, ["Admin", "مسؤول", "info"]],
      ["Faisal A.", "فيصل أ.", "Approves transfers", "يعتمد التحويلات", 1, ["Approver", "معتمد", "neutral"]],
      ["Omar Bakr", "عمر بكر", "Marketing card", "بطاقة التسويق", 2, ["Accountant", "محاسب", "neutral"]],
    ],
    help: [
      ["Chat with us", "تحدث معنا", "We reply within minutes", "نرد خلال دقائق", "message-circle"],
      ["Call us", "اتصل بنا", "Sunday to Thursday, 9:00 to 18:00", "من الأحد إلى الخميس، 9:00 إلى 18:00", "phone"],
      ["How long do transfers take?", "كم تستغرق التحويلات؟", "Instant between Hala accounts", "فورية بين حسابات هلا", "circle-help"],
    ],
    settings: [
      ["Company profile", "ملف الشركة", "Khamis Arabia Trading", "خميس العربية للتجارة", "building-2"],
      ["Security", "الأمان", "Password, Face ID and devices", "كلمة المرور وبصمة الوجه والأجهزة", "lock"],
      ["Notifications", "الإشعارات", "Payments, approvals and cards", "المدفوعات والموافقات والبطاقات", "bell"],
    ],
    inbox: [
      ["Transfer needs approval", "تحويل بانتظار الموافقة", "Almarai Supply Co. · today 10:05", "شركة المراعي للتوريد · اليوم 10:05", "send"],
      ["Card frozen", "تم تجميد البطاقة", "Operations •• 2086 · today", "العمليات \u200e•• 2086 · اليوم", "snowflake"],
      ["Payment received", "وصلت دفعة", "POS Olaya · today 10:02", "نقطة بيع العليا · اليوم 10:02", "circle-check"],
      ["Payroll is ready", "الرواتب جاهزة", "42 employees · today 08:00", "42 موظفاً · اليوم 08:00", "calendar-2"],
      ["POS terminal offline", "جهاز نقاط البيع غير متصل", "Olaya · counter 2 · yesterday", "العليا · الصندوق 2 · أمس", "smartphone"],
      ["Bill due soon", "فاتورة تستحق قريباً", "National Water Company · yesterday", "شركة المياه الوطنية · أمس", "receipt"],
      ["Statement ready", "الكشف جاهز", "September 2026 · 1 Oct", "سبتمبر 2026 · 1 أكتوبر", "file-text"],
      ["New sign-in", "تسجيل دخول جديد", "iPhone 17 · Riyadh · 1 Oct", "iPhone 17 · الرياض · 1 أكتوبر", "lock"],
      ["VAT certificate checked", "تم التحقق من شهادة الضريبة", "Your limits stay the same · 28 Sep", "حدودك كما هي · 28 سبتمبر", "circle-check"],
      ["Platinum card sent", "أُرسلت البطاقة البلاتينية", "•• 0918 · 27 Sep", "\u200e•• 0918 · 27 سبتمبر", "credit-card"],
    ],
  };
  /* The groups under each tab of the phone app: [heading, heading in Arabic, rows]. */
  const PHONE_ROWS = {
    home: [["Recent transactions", "أحدث العمليات", TRANSACTIONS], ["Bills", "الفواتير", ROWS.sadad.slice(1)]],
    cards: [["Company cards", "بطاقات الشركة", ROWS.cards], ["Card payments", "مدفوعات البطاقات", TRANSACTIONS.filter((row) => row[2].includes("••"))]],
    payments: [["Transfers", "التحويلات", ROWS.transfers], ["SADAD", "سداد", ROWS.sadad], ["Payroll", "الرواتب", ROWS.payroll]],
    inbox: [["Messages", "الرسائل", ROWS.inbox]],
  };

  const COPY = {
    en: {
      lang: "en", sidebar: "Hala Business", search: "Search or jump to…", company: "Khamis Arabia Trading", role: "Admin",
      initials: "KA", user: "MA", userName: "Mona Alharbi", business: "Business", home: "Home", export: "Export",
      tabs: ["Overview", "Activity", "Settings"], amount: "Amount", account: "Main account •• 7519", details: "Details", status: "Status", openMenu: "Open menu", closeMenu: "Close menu", collapse: "Collapse sidebar", expand: "Expand sidebar",
      notifications: "Notifications", switcher: "Switch account", desktop: "Desktop", tablet: "Tablet",
      breakpoint: "Breakpoint", back: "Back", close: "Close", done: "Done", tabbar: "App", time: "9:41", find: "Search", main: "Main", manage: "Manage",
      markRead: "Mark all read", alerts: [["Transfer needs approval", "Nour Trading · today"], ["Card frozen", "Operations •• 2086"], ["Statement ready", "September 2026"]],
    },
    ar: {
      lang: "ar", sidebar: "هلا للأعمال", search: "ابحث أو انتقل إلى…", company: "خميس العربية للتجارة", role: "مسؤول",
      initials: "خ", user: "م", userName: "منى الحربي", business: "الأعمال", home: "الرئيسية", export: "تصدير",
      tabs: ["نظرة عامة", "النشاط", "الإعدادات"], amount: "المبلغ", account: "الحساب الرئيسي \u200e•• 7519", details: "التفاصيل", status: "الحالة", openMenu: "فتح القائمة", closeMenu: "إغلاق القائمة", collapse: "طي الشريط الجانبي", expand: "توسيع الشريط الجانبي",
      notifications: "الإشعارات", switcher: "تبديل الحساب", desktop: "سطح المكتب", tablet: "الجهاز اللوحي",
      breakpoint: "نقطة التوقف", back: "رجوع", close: "إغلاق", done: "تم", tabbar: "التطبيق", time: "9:41", find: "بحث", main: "الرئيسية", manage: "الإدارة",
      markRead: "تحديد الكل كمقروء", alerts: [["تحويل بانتظار الموافقة", "نور للتجارة · اليوم"], ["تم تجميد البطاقة", "العمليات \u200e•• 2086"], ["الكشف جاهز", "سبتمبر 2026"]],
    },
  };

  function copy(locale) {
    return COPY[locale === "ar" ? "ar" : "en"];
  }

  function pascal(kebab) {
    return kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  }

  function icon(name, size, active) {
    const iconSet = window.halaIcons;
    const kebab = NAMES[name] || name;
    if (!iconSet || !kebab || !iconSet.icons[pascal(kebab)]) return null;
    const svg = iconSet.createElement(iconSet.icons[pascal(kebab)]);
    svg.classList.add("hala-icon");
    svg.dataset.icon = kebab;
    if (size) svg.dataset.size = size;
    if (active) svg.dataset.active = "true";
    if (MIRROR.has(kebab)) svg.dataset.mirror = "true";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function logo(word) {
    const img = document.createElement("img");
    img.className = "nv-logo";
    img.alt = "";
    img.src = word ? WORDMARK : SYMBOL;
    if (word) img.classList.add("nv-word");
    return img;
  }

  function avatar(text, size) {
    const node = el("span", "nv-avatar", text);
    if (size) node.dataset.size = size;
    return node;
  }

  function button(className, label, onClick, key) {
    const node = el("button", className);
    node.type = "button";
    if (key) node.dataset.key = key;
    if (onClick) node.addEventListener("click", onClick);
    if (label) node.append(document.createTextNode(label));
    return node;
  }

  function iconButton(name, label, onClick, key) {
    const node = button("nv-icon-btn", "", onClick, key);
    node.setAttribute("aria-label", label);
    node.title = label;
    const glyph = icon(name);
    if (glyph) node.append(glyph);
    return node;
  }

  /* One sample row, from the Lists component. */
  function dataRow(row, t, onClick, key) {
    const ar = t.lang === "ar";
    const [title, detail] = ar ? [row[1], row[3]] : [row[0], row[2]];
    const [, , , , lead, end, state] = row;
    const tag = Array.isArray(end) ? end : state;
    const status = tag && { label: tag[ar ? 1 : 0], tone: tag[2] };
    const leading = typeof lead === "number" ? { initials: window.companyInitials(title, t.lang), tone: lead } : { icon: lead };
    if (typeof end === "number") {
      return createTransactionRow({ merchant: title, detail, amount: end, flow: end > 0 ? "in" : "out", status, ...leading, onClick, key });
    }
    return createListItem({ title, subtitle: detail, leading, status, onClick, key });
  }

  /* One page of the web app. A main page has no breadcrumbs. A row opens a deeper page, which has them.
     view: { page, row }. narrow: only the way back to the parent. */
  function pageParts(view, t, { go, narrow }) {
    const entry = SIDEBAR.find((item) => item.id === view.page) || SIDEBAR[0];
    const at = t.lang === "ar" ? 1 : 0;
    const row = view.row === undefined ? null : ROWS[entry.id][view.row];
    const card = el("div", "nv-card");
    if (row) {
      const tag = Array.isArray(row[5]) ? row[5] : row[6];
      const facts = [{ label: t.details, value: row[2 + at] }];
      if (typeof row[5] === "number") facts.push({ label: t.amount, value: row[5], style: "amount", signed: true });
      if (tag) facts.push({ label: t.status, value: createBadge({ label: tag[at], tone: tag[2], variant: "subtle", size: "sm" }) });
      card.append(createDetails(facts));
      card.dataset.kind = "details";
      const up = () => go(entry.id, undefined, `row-${view.row}`);
      const crumbs = createBreadcrumbs({ items: [{ label: entry[t.lang], onClick: up }, { label: row[at] }], back: narrow, locale: t.lang });
      return { entry, title: row[at], note: entry[t.lang], crumbs, card };
    }
    card.append(createList({ label: entry[t.lang], items: ROWS[entry.id].map((item, index) => dataRow(item, t, () => go(entry.id, index, "page-title"), `row-${index}`)) }));
    return { entry, title: entry[t.lang], note: entry[`${t.lang}Note`], card };
  }

  function counter(value, kind) {
    const node = el("span", kind === "alert" ? "nv-count" : "nv-pill", value);
    node.setAttribute("aria-hidden", "true");
    return node;
  }

  function focusKey(root, key) {
    if (!key) return;
    const node = root.querySelector(`[data-key="${CSS.escape(key)}"]`);
    if (node) node.focus();
  }

  function reducedMotion(node) {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches || Boolean(node.closest("[data-reduce-motion='true']"));
  }

  function afterAnimation(node, done) {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      node.removeEventListener("animationend", onEnd);
      done();
    };
    const onEnd = (event) => { if (event.target === node) finish(); };
    node.addEventListener("animationend", onEnd);
    setTimeout(finish, 600);
  }

  /* Popover presence: data-entering while it appears, data-exiting while it leaves, then hidden. */
  function presence(node, open) {
    if (open) {
      if (!node.hidden && !node.hasAttribute("data-exiting")) return;
      node.removeAttribute("data-exiting");
      node.hidden = false;
      node.setAttribute("data-entering", "");
      afterAnimation(node, () => node.removeAttribute("data-entering"));
      return;
    }
    if (node.hidden || node.hasAttribute("data-exiting")) return;
    node.removeAttribute("data-entering");
    node.setAttribute("data-exiting", "");
    afterAnimation(node, () => {
      if (!node.hasAttribute("data-exiting")) return;
      node.removeAttribute("data-exiting");
      node.hidden = true;
    });
  }

  /* One-off motion moment (page change, mode change, tab pick) so repaints don't replay it. */
  function cue(node, name) {
    node.dataset.motion = name;
    clearTimeout(node.cueTimer);
    node.cueTimer = setTimeout(() => {
      if (node.dataset.motion === name) delete node.dataset.motion;
    }, 700);
  }

  function modeBar(modes, current, onPick, label) {
    const bar = el("div", "nv-modes");
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", label);
    modes.forEach(([id, text]) => {
      const tab = button("nv-mode", text, () => onPick(id), `mode-${id}`);
      tab.setAttribute("aria-pressed", id === current ? "true" : "false");
      tab.dataset.on = id === current ? "true" : "false";
      bar.append(tab);
    });
    return bar;
  }

  function paintModes(bar, current) {
    bar.querySelectorAll(".nv-mode").forEach((tab) => {
      const on = tab.dataset.key === `mode-${current}`;
      tab.dataset.on = on ? "true" : "false";
      tab.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  /* Sidebar item: icon, label, counter and shortcut. Rail shows the icon, a red counter and a tooltip. */
  function sideItem(entry, t, rail, on, onClick, state) {
    const label = entry[t.lang];
    const row = button("nv-item", "", onClick, `side-${entry.id}`);
    row.dataset.on = on ? "true" : "false";
    if (on) row.setAttribute("aria-current", "page");
    if (state) {
      row.dataset.state = state;
      row.tabIndex = -1;
      if (state === "disabled") row.setAttribute("aria-disabled", "true");
    }
    const glyph = icon(entry.id);
    if (glyph) row.append(glyph);
    if (rail || entry.count) row.setAttribute("aria-label", entry.count ? `${label}, ${entry.count}` : label);
    if (rail) row.dataset.tip = label;
    else row.append(el("span", "nv-label", label));
    if (entry.count) row.append(counter(entry.count, rail ? "alert" : undefined));
    return row;
  }

  /* Web top bar: search at the start; account switcher, notifications and avatar at the end. */
  function createNavWebTopBar(options = {}) {
    const t = copy(options.locale);
    const bar = el("header", "nv-webbar");
    const search = button("nv-websearch", "", null, "search");
    search.setAttribute("aria-label", `${t.search} ⌘K`);
    const glyph = icon("search", "inline");
    if (glyph) search.append(glyph);
    search.append(el("span", "nv-placeholder", t.search));
    const keycap = el("kbd", "nv-keycap", "⌘K");
    keycap.setAttribute("aria-hidden", "true");
    search.append(keycap);

    const actions = el("div", "nv-webbar-actions");
    const switcher = button("nv-switcher", "", null, "switcher");
    switcher.setAttribute("aria-label", `${t.switcher}: ${t.company}`);
    switcher.append(el("span", "nv-label", t.company));
    const chev = icon("expand", "inline");
    if (chev) switcher.append(chev);

    let open = false;
    let read = false;
    const wrap = el("div", "nv-bell-wrap");
    const bell = iconButton("notifications", t.notifications, () => { open = !open; paint(); }, "bell");
    bell.setAttribute("aria-haspopup", "dialog");
    const dot = el("i", "nv-dot");
    dot.setAttribute("aria-hidden", "true");
    bell.append(dot);
    const pop = el("div", "nv-pop");
    pop.hidden = true;
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", t.notifications);

    /* A click anywhere else closes the panel. The page listens only while it is open. */
    function outside(event) {
      if (wrap.contains(event.target)) return;
      open = false;
      paint();
    }
    function paint() {
      document[open ? "addEventListener" : "removeEventListener"]("click", outside);
      bell.dataset.open = open ? "true" : "false";
      bell.setAttribute("aria-expanded", open ? "true" : "false");
      presence(dot, !read);
      presence(pop, open);
      pop.replaceChildren();
      const head = el("header");
      head.append(el("strong", "", t.notifications), button("nv-text-btn", t.markRead, () => { read = true; paint(); }));
      pop.append(head);
      t.alerts.forEach(([name, detail]) => {
        const pip = el("i", "nv-pip");
        pip.setAttribute("aria-hidden", "true");
        const row = createListItem({ title: name, subtitle: detail, leadingNode: pip, density: "compact" });
        row.classList.add("nv-note-row");
        row.dataset.unread = read ? "false" : "true";
        pop.append(row);
      });
    }
    wrap.append(bell, pop);
    wrap.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !open) return;
      event.stopPropagation();
      open = false;
      paint();
      bell.focus();
    });
    paint();

    actions.append(switcher, wrap, avatar(t.user, "md"));
    if (options.search === false) {
      bar.dataset.search = "false";
      bar.append(actions);
    } else {
      bar.append(search, actions);
    }
    return bar;
  }

  function createNavShell(options = {}) {
    const t = copy(options.locale);
    const root = el("div", "nv-stack");
    let mode = "desktop";
    let page = SIDEBAR.some((entry) => entry.id === options.page) ? options.page : "dashboard";
    let opened;
    let restore = "";
    let pending = 0;

    const toolbar = el("div", "nv-toolbar");
    const modes = modeBar([["desktop", t.desktop], ["tablet", t.tablet]], mode, (id) => {
      mode = id;
      restore = `mode-${id}`;
      paint();
    }, t.breakpoint);
    toolbar.append(modes);

    const stage = el("div", "nv-stage");
    const side = el("aside", "nv-side");
    side.setAttribute("aria-label", t.sidebar);
    const main = el("div", "nv-main");
    const pageEl = el("div", "nv-page");
    main.append(createNavWebTopBar(options), pageEl);
    stage.append(side, main);

    function go(id, row, key) {
      page = id;
      opened = row;
      restore = key || `side-${id}`;
      paint();
    }

    function paintSide() {
      const rail = mode === "tablet";
      side.replaceChildren();
      const head = el("div", "nv-head");
      const brand = el("div", "nv-brand-row");
      if (rail) {
        const home = button("nv-logo-btn", "", () => { mode = "desktop"; restore = "collapse"; paint(); }, "expand-logo");
        home.setAttribute("aria-label", t.expand);
        home.dataset.tip = t.expand;
        home.append(logo(false));
        brand.append(home);
      } else {
        brand.append(logo(true), iconButton("sidebar", t.collapse, () => { mode = "tablet"; restore = "expand"; paint(); }, "collapse"));
      }
      head.append(brand);

      const nav = el("nav", "nv-nav");
      nav.setAttribute("aria-label", t.sidebar);
      [["main", t.main], ["business", t.business], ["foot", t.manage]].forEach(([group, title]) => {
        const block = el("div", "nv-group");
        const kicker = el("span", "nv-kicker", rail ? "" : title);
        kicker.setAttribute("role", rail ? "separator" : "presentation");
        block.append(kicker);
        SIDEBAR.filter((entry) => entry.group === group).forEach((entry) => {
          block.append(sideItem(entry, t, rail, entry.id === page, () => go(entry.id)));
        });
        nav.append(block);
      });

      const foot = el("div", "nv-side-foot");
      if (rail) foot.append(iconButton("sidebar", t.expand, () => { mode = "desktop"; restore = "collapse"; paint(); }, "expand"));
      const account = button("nv-account-row", "", null, "account");
      account.setAttribute("aria-label", `${t.switcher}: ${t.userName}, ${t.company}, ${t.role}`);
      if (rail) account.dataset.tip = t.userName;
      const face = avatar(t.user);
      face.append(el("i", "nv-online"));
      account.append(face);
      if (!rail) {
        const who = el("span", "nv-user-copy");
        who.append(el("strong", "", t.userName), el("span", "", `${t.company} · ${t.role}`));
        account.append(who);
        const chev = icon("expand", "inline");
        if (chev) account.append(chev);
      }
      foot.append(account);
      side.append(head, nav, foot);
    }

    function paintPage() {
      const { entry, title, note, crumbs, card } = pageParts({ page, row: opened }, t, { go });
      pageEl.replaceChildren();
      const header = el("div", "nv-page-head");
      const titles = el("div", "nv-page-titles");
      const heading = el("h3", "nv-title", title);
      heading.dataset.key = "page-title";
      heading.tabIndex = -1;
      titles.append(heading, el("p", "nv-page-note", note));
      const actions = el("div", "nv-page-actions");
      if (window.createButton) {
        actions.append(createButton({ label: t.export, variant: "secondary", size: "md" }));
        /* On the dashboard the balance has the main action. */
        const action = !crumbs && entry.id !== "dashboard" && entry[`${t.lang}Action`];
        if (action) actions.append(createButton({ label: action, variant: "primary", size: "md" }));
      }
      header.append(titles, actions);
      if (crumbs) pageEl.append(crumbs);
      pageEl.append(header);
      if (!crumbs && window.createTabs) pageEl.append(createTabs({ label: title, options: t.tabs, value: t.tabs[0] }));
      /* The dashboard opens with the balance of the main account. */
      if (entry.id === "dashboard" && !crumbs && window.createBalanceHeader) {
        pageEl.append(createBalanceHeader({ lang: t.lang, account: t.account, balance: 1284530.2, trend: 10.4 }));
      }
      pageEl.append(card);
    }

    let indicatorY = null;
    function indicatorTop(nav, active) {
      return active.getBoundingClientRect().top - nav.getBoundingClientRect().top + nav.scrollTop;
    }

    function placeIndicator(slide) {
      const nav = side.querySelector(".nv-nav");
      const active = nav && nav.querySelector('.nv-item[data-on="true"]');
      if (!active) {
        indicatorY = null;
        return;
      }
      nav.dataset.indicator = "true";
      const mark = el("span", "nv-indicator");
      mark.setAttribute("aria-hidden", "true");
      nav.prepend(mark);
      if (!active.isConnected || !active.offsetHeight) {
        indicatorY = null;
        return;
      }
      const y = indicatorTop(nav, active);
      mark.style.setProperty("--nv-indicator-h", `${active.offsetHeight}px`);
      mark.style.setProperty("--nv-indicator-y", `${y}px`);
      if (slide && indicatorY != null && indicatorY !== y) slideFrom(mark, indicatorY, y);
      indicatorY = y;
    }

    function slideFrom(mark, from, to) {
      const tokens = getComputedStyle(mark);
      const duration = parseFloat(tokens.getPropertyValue("--motion-indicator")) || 0;
      if (!duration || reducedMotion(mark)) return;
      mark.animate(
        [{ transform: `translateY(${from}px)` }, { transform: `translateY(${to}px)` }],
        { duration, easing: tokens.getPropertyValue("--ease-spring").trim() },
      );
    }

    /* Re-sync without sliding when the sidebar resizes (mount, rail width transition). */
    new ResizeObserver(() => {
      const nav = side.querySelector(".nv-nav");
      const mark = nav && nav.querySelector(".nv-indicator");
      const active = nav && nav.querySelector('.nv-item[data-on="true"]');
      if (!mark || !active || !active.offsetHeight) return;
      const y = indicatorTop(nav, active);
      if (y === indicatorY && mark.style.getPropertyValue("--nv-indicator-h")) return;
      mark.style.setProperty("--nv-indicator-h", `${active.offsetHeight}px`);
      mark.style.setProperty("--nv-indicator-y", `${y}px`);
      indicatorY = y;
    }).observe(side);

    function paint() {
      const sameMode = stage.dataset.mode === mode;
      const place = opened === undefined ? page : `${page}/${opened}`;
      if (stage.dataset.mode && !sameMode) cue(stage, "mode");
      else if (stage.dataset.page && stage.dataset.page !== place) cue(stage, "page");
      stage.dataset.mode = mode;
      stage.dataset.page = place;
      paintModes(modes, mode);
      paintSide();
      placeIndicator(sameMode);
      paintPage();
      if (restore) focusKey(root, restore);
      restore = "";
    }

    stage.addEventListener("keydown", (event) => {
      if (event.target.closest("input, textarea") || event.metaKey || event.ctrlKey || event.altKey) return;
      const letter = event.key.toUpperCase();
      if (pending && Date.now() - pending < 1200) {
        pending = 0;
        const entry = SIDEBAR.find((item) => item.key === `G ${letter}`);
        if (entry) {
          event.preventDefault();
          go(entry.id);
        }
        return;
      }
      pending = letter === "G" ? Date.now() : 0;
    });

    paint();
    root.append(toolbar, stage);
    return root;
  }

  /* Liquid Glass control: a 44 pt glass circle. Prominent is the tinted confirm button in sheets. */
  function glassButton(name, label, tone) {
    const node = button("nv-glass-btn", "", null);
    node.setAttribute("aria-label", label);
    node.title = label;
    if (tone) node.dataset.tone = tone;
    const glyph = icon(name);
    if (glyph) node.append(glyph);
    return node;
  }

  /* Several trailing actions share one glass capsule. */
  function glassGroup(actions) {
    const group = el("span", "nv-glass-group");
    group.setAttribute("role", "group");
    actions.forEach(([name, label]) => group.append(glassButton(name, label)));
    return group;
  }

  /* Mobile top bar. Standard: back, title, one action. Large title: big title below the bar. Modal: close, title, Done.
     iOS with style "glass" is Liquid Glass: no bar fill, floating glass controls, a blurred scroll edge. */
  function mobileBar(options) {
    const t = copy(options.locale);
    const liquid = options.platform !== "android" && options.style === "glass";
    const bar = el("div", "nv-appbar");
    bar.dataset.type = options.type || "standard";
    bar.dataset.scrolled = options.scrolled ? "true" : "false";
    bar.dataset.style = liquid ? "liquid" : options.style || "solid";
    if (options.tone) bar.dataset.tone = options.tone;
    const edge = el("span", "nv-scroll-edge");
    edge.setAttribute("aria-hidden", "true");
    const row = el("div", "nv-appbar-row");
    const start = el("span", "nv-appbar-slot");
    const title = el("strong", "nv-appbar-title", options.title);
    const end = el("span", "nv-appbar-slot");
    if (liquid) {
      if (options.type === "modal") start.append(glassButton("x", t.close));
      else if (options.back) start.append(glassButton("previous", t.back));
      if (options.type === "modal") end.append(glassButton("check", t.done, "prominent"));
      else if (options.actions === 1) end.append(glassButton("notifications", t.notifications));
      else end.append(glassGroup([["search", t.find], ["notifications", t.notifications]]));
    } else {
      if (options.type === "modal") start.append(iconButton("close", t.close));
      else if (options.back) start.append(iconButton(options.platform === "android" ? "back" : "previous", t.back));
      if (options.type === "modal") {
        end.append(window.createButton ? createButton({ label: t.done, variant: "ghost", size: "sm" }) : el("span", "", t.done));
      } else {
        end.append(iconButton("notifications", t.notifications));
      }
    }
    row.append(start, title, end);
    bar.append(edge, row);
    if (options.type === "large" && options.showLarge) {
      const large = el("div", "nv-large", options.title);
      large.setAttribute("aria-hidden", "true");
      bar.append(large);
    }
    return bar;
  }

  /* Tab bar item. Docked: icon over label. Floating: icon only, the active one is an ink pill with its label. */
  function tabItem(entry, t, options) {
    const label = entry[t.lang];
    const node = button("nv-tabitem", "", options.onClick, options.key);
    node.dataset.on = options.on ? "true" : "false";
    if (options.on) node.setAttribute("aria-current", "page");
    if (options.state) {
      node.dataset.state = options.state;
      node.tabIndex = -1;
    }
    node.setAttribute("aria-label", entry.count ? `${label}, ${entry.count}` : label);
    const wrap = el("span", "nv-tabitem-icon");
    const glyph = icon(entry.id, "nav");
    if (glyph) wrap.append(glyph);
    if (entry.count) wrap.append(counter(entry.count, "alert"));
    node.append(wrap, el("span", "nv-tabitem-label", label));
    return node;
  }

  function tabBar(t, options) {
    const nav = el("nav", "nv-tabbar");
    nav.dataset.layout = options.layout || "docked";
    nav.setAttribute("aria-label", t.tabbar);
    const pill = el("div", "nv-tabbar-pill");
    TABBAR.forEach((entry) => {
      pill.append(tabItem(entry, t, {
        on: entry.id === options.current,
        key: `${options.prefix || "tab"}-${entry.id}`,
        onClick: () => options.onPick && options.onPick(entry.id),
      }));
    });
    nav.append(pill);
    return nav;
  }

  function statusBar(t) {
    const bar = el("div", "nv-statusbar");
    bar.setAttribute("aria-hidden", "true");
    const signal = el("span", "nv-signal");
    signal.append(el("i"), el("i"), el("i"), el("i"));
    bar.append(el("span", "nv-time", t.time), el("span", "nv-island"), el("span", "nv-status-icons"));
    bar.lastChild.append(signal, el("span", "nv-battery"));
    return bar;
  }

  function phoneList(groups, t) {
    const list = el("div", "nv-device-list");
    groups.forEach(([en, ar, rows]) => {
      const label = t.lang === "ar" ? ar : en;
      const card = el("div", "nv-card");
      card.append(createList({ label, items: [createListHeader({ label, level: 4 }), ...rows.map((row) => dataRow(row, t))] }));
      list.append(card);
    });
    return list;
  }

  function createPhone(options = {}) {
    const t = copy(options.locale);
    const state = {
      platform: options.platform || "ios",
      type: options.type || "large",
      layout: options.layout || "docked",
      style: options.style || "solid",
      tab: "cards",
      scrolled: false,
    };
    const device = el("div", "nv-device");
    const scroller = el("div", "nv-device-scroll");
    const barHost = el("div", "nv-device-bar");
    const tabHost = el("div", "nv-device-tabs");
    const indicator = el("span", "nv-home-indicator");
    indicator.setAttribute("aria-hidden", "true");
    device.append(statusBar(t), scroller, barHost, tabHost, indicator);
    let restore = "";

    function title() {
      const entry = TABBAR.find((item) => item.id === state.tab);
      return entry[t.lang];
    }

    function paintBar() {
      device.dataset.platform = state.platform;
      device.dataset.type = state.type;
      device.dataset.layout = state.layout;
      device.dataset.style = state.style;
      device.dataset.scrolled = state.scrolled ? "true" : "false";
      barHost.replaceChildren(mobileBar({
        locale: t.lang,
        platform: state.platform,
        type: state.type,
        scrolled: state.scrolled,
        style: state.style,
        title: title(),
      }));
    }

    function paintContent() {
      scroller.replaceChildren();
      if (state.type === "large") scroller.append(el("h3", "nv-large", title()));
      scroller.append(phoneList(PHONE_ROWS[state.tab], t));
    }

    function paintTabs() {
      tabHost.replaceChildren(tabBar(t, {
        layout: state.layout,
        current: state.tab,
        prefix: `phone-${t.lang}`,
        onPick(id) {
          if (id === state.tab) {
            scroller.scrollTo({ top: 0, behavior: "smooth" });
            return;
          }
          state.tab = id;
          state.scrolled = false;
          cue(device, "tab");
          restore = `phone-${t.lang}-${id}`;
          paint();
          scroller.scrollTop = 0;
        },
      }));
    }

    function paint() {
      device.dataset.under = "false";
      paintBar();
      paintContent();
      paintTabs();
      if (restore) focusKey(device, restore);
      restore = "";
    }

    scroller.addEventListener("scroll", () => {
      device.dataset.under = scroller.scrollTop > 0 ? "true" : "false";
      const threshold = state.type === "large" ? scroller.querySelector(".nv-large").offsetHeight : 1;
      const next = scroller.scrollTop > threshold - 8;
      if (next === state.scrolled) return;
      state.scrolled = next;
      cue(device, "scroll");
      paintBar();
    });

    paint();
    device.set = (key, value) => {
      state[key] = value;
      cue(device, "set");
      state.scrolled = false;
      paint();
      scroller.scrollTop = 0;
    };
    return device;
  }

  function createNavMobile(options = {}) {
    const t = copy(options.locale);
    const root = el("div", "nv-stack");
    const phone = createPhone({ locale: t.lang, type: options.type, layout: options.layout, platform: options.platform });
    if (options.controls === false) {
      root.append(phone);
      return root;
    }
    const wrap = el("div", "nv-mobile-live");
    const controls = el("div", "nv-controls");
    const rows = [
      ["Platform", "platform", [["iOS", "ios"], ["Android", "android"]], "ios"],
      ["Top bar", "type", [["Standard", "standard"], ["Large title", "large"]], "large"],
      ["Tab bar", "layout", [["Docked", "docked"], ["Floating", "floating"]], "docked"],
      ["Style", "style", [["Solid", "solid"], ["Glass", "glass"]], "solid"],
    ];
    rows.forEach(([label, key, values, value]) => {
      const row = el("div", "nv-control");
      row.append(el("span", "nv-control-label", label));
      if (window.createButtonGroup) {
        row.append(createButtonGroup({
          kind: "segment",
          size: "sm",
          label,
          options: values.map(([text, id]) => ({ label: text, value: id })),
          value,
          onChange: (next) => phone.set(key, next),
        }));
      }
      controls.append(row);
    });
    const side = el("div", "nv-stack");
    side.append(controls);
    wrap.append(phone, side);
    root.append(wrap);
    return root;
  }

  function createNavTopBars() {
    const root = el("div", "nv-topbar-grid");
    const head = el("div", "nv-topbar-head");
    head.append(el("span", ""), el("span", "", "iOS"), el("span", "", "Android"));
    root.append(head);
    [
      ["Standard · top", { type: "standard", back: true }],
      ["Standard · scrolled", { type: "standard", back: true, scrolled: true }],
      ["Large title · top", { type: "large", back: true, showLarge: true }],
      ["Large title · scrolled", { type: "large", back: true, scrolled: true }],
      ["Modal", { type: "modal", scrolled: true }],
      ["Glass · scrolled", { type: "standard", back: true, scrolled: true, style: "glass" }],
      ["Arabic · standard", { type: "standard", back: true, scrolled: true, locale: "ar" }],
      ["Arabic · large title", { type: "large", back: true, showLarge: true, locale: "ar" }],
      ["Arabic · modal", { type: "modal", scrolled: true, locale: "ar" }],
    ].forEach(([caption, spec]) => {
      const row = el("div", "nv-topbar-line");
      row.append(el("span", "nv-topbar-caption", caption));
      ["ios", "android"].forEach((platform) => {
        const frame = el("div", "nv-bar-frame");
        frame.dataset.platform = platform;
        if (spec.locale === "ar") {
          frame.dir = "rtl";
          frame.lang = "ar";
        }
        frame.append(mobileBar({ ...spec, platform, title: spec.locale === "ar" ? "البطاقات" : "Cards" }));
        /* Shown on a narrow page, where the bars leave the columns. */
        row.append(el("span", "nv-topbar-platform", platform === "ios" ? "iOS" : "Android"), frame);
      });
      root.append(row);
    });
    return root;
  }

  function liquidContent(spec, t) {
    const ar = t.lang === "ar";
    const content = el("div", "nv-liquid-content");
    content.setAttribute("aria-hidden", "true");
    content.inert = true;
    if (spec.kind === "media") {
      content.append(el("div", "nv-liquid-photo"));
    } else if (spec.kind === "sheet") {
      const form = el("div", "nv-liquid-form");
      form.append(
        createInput({ label: ar ? "إلى" : "To", value: ar ? "شركة المراعي للتوريد" : "Almarai Supply Co." }),
        createInput({ label: t.amount, value: "8,250.00", format: "amount" }),
      );
      content.append(form);
      return content;
    }
    if (spec.type === "large" && !spec.scrolled) content.append(el("h3", "nv-large", spec.title));
    if (spec.kind !== "media") {
      const hero = el("div", "nv-liquid-hero");
      hero.append(createPaymentCard({ product: "purchase", size: "medium", last4: "3399", lang: t.lang }));
      content.append(hero);
    }
    // These phones are narrow, so a row shows its day only.
    const [heading, headingAr, rows] = PHONE_ROWS.cards[1];
    const day = (text) => text.split(" · ")[0];
    content.append(phoneList([[heading, headingAr, rows.map(([name, nameAr, sub, subAr, ...rest]) => [name, nameAr, day(sub), day(subAr), ...rest])]], t));
    return content;
  }

  /* iOS 26 Liquid Glass top bars, each over real content so the glass has something to refract. */
  function createNavLiquidBars(options = {}) {
    const t = copy(options.locale);
    const root = el("div", "nv-stack");
    const grid = el("div", "nv-liquid-grid");
    const title = t.lang === "ar" ? "البطاقات" : "Cards";
    const ar = t.lang === "ar";
    const screens = [
      [...(ar ? ["عادي · الأعلى", "رجوع وعنوان وكبسولة للإجراءات. الشريط بلا خلفية."]
        : ["Standard · top", "Back, title and a capsule of actions. No fill: the bar is the content."]),
        { type: "standard", back: true, scrolled: false }],
      [...(ar ? ["عادي · بعد التمرير", "يمر المحتوى تحت الأزرار، ويبقى العنوان واضحاً فوق ضباب خفيف."]
        : ["Standard · scrolled", "Content passes under the controls. A soft blur at the top edge keeps the title readable."]),
        { type: "standard", back: true, scrolled: true }],
      [...(ar ? ["عنوان كبير · الأعلى", "العنوان داخل المحتوى. لا زر رجوع في الشاشات الرئيسية."]
        : ["Large title · top", "The title sits in the content. Root screens have no back button."]),
        { type: "large", scrolled: false, actions: 1 }],
      [...(ar ? ["عنوان كبير · بعد التمرير", "يختفي العنوان الكبير ويظهر العنوان الصغير في الشريط."]
        : ["Large title · scrolled", "The large title scrolls away and the inline title appears in the bar."]),
        { type: "large", scrolled: true, actions: 1 }],
      [...(ar ? ["ورقة", "الإغلاق في البداية، وعلامة صح ملوّنة في النهاية للتأكيد."]
        : ["Sheet", "Close on the leading side, a tinted check on the trailing side to confirm."]),
        { type: "modal", scrolled: false, kind: "sheet", title: ar ? "تحويل جديد" : "New transfer" }],
      [...(ar ? ["فوق صورة", "فوق الصور وتصاميم البطاقات تصبح الأزرار زجاجاً داكناً برموز بيضاء."]
        : ["Over media", "On photos and card art the controls switch to dark glass with white glyphs."]),
        { type: "standard", back: true, scrolled: false, kind: "media", tone: "media", title: "" }],
    ];
    screens.forEach(([caption, note, spec]) => {
      const card = el("figure", "nv-liquid-card");
      const screen = el("div", "nv-liquid-screen");
      screen.dataset.platform = "ios";
      screen.dataset.under = spec.scrolled ? "true" : "false";
      if (spec.kind) screen.dataset.kind = spec.kind;
      const barHost = el("div", "nv-liquid-bar");
      barHost.append(mobileBar({
        locale: t.lang,
        platform: "ios",
        style: "glass",
        type: spec.type,
        back: spec.back,
        actions: spec.actions,
        scrolled: spec.scrolled,
        tone: spec.tone,
        title: spec.title != null ? spec.title : title,
      }));
      const status = statusBar(t);
      if (spec.kind === "sheet") {
        const sheet = el("div", "nv-liquid-sheet");
        sheet.append(barHost, liquidContent({ ...spec, title }, t));
        screen.append(status, liquidContent({ type: "standard", title }, t), sheet);
      } else {
        screen.append(status, liquidContent({ ...spec, title }, t), barHost);
      }
      const label = el("figcaption", "nv-liquid-caption");
      label.append(el("strong", "", caption), el("p", "", note));
      card.append(screen, label);
      grid.append(card);
    });
    root.append(grid);
    return root;
  }

  function createNavStates() {
    const t = copy("en");
    const root = el("div", "nv-states");
    const { matrix, lines } = window.halaSpecimens;
    const dashboard = { ...SIDEBAR[0], count: "" };
    const rows = [["Default", "default"], ["Hover", "hover"], ["Active", "active"], ["Focus", "focus"], ["Pressed", "pressed"], ["Disabled", "disabled"]];
    const side = (rail, state, locale) => {
      const item = sideItem(dashboard, copy(locale), rail, state === "active", null, state);
      const box = el("div", rail ? "nv-rail-sample" : "nv-side-sample");
      if (locale === "ar") {
        box.dir = "rtl";
        box.lang = "ar";
      }
      box.append(item);
      return box;
    };
    const tab = (layout, state, locale) => {
      const nav = el("div", "nv-tabbar nv-tabbar-sample");
      nav.dataset.layout = layout;
      if (locale === "ar") {
        nav.dir = "rtl";
        nav.lang = "ar";
      }
      nav.append(tabItem({ ...TABBAR[0] }, copy(locale), { on: state === "active", state: state === "pressed" ? "pressed" : "default" }));
      return nav;
    };
    const large = (scrolled) => {
      const frame = el("div", "nv-bar-frame");
      frame.dataset.platform = "ios";
      frame.append(mobileBar({ type: "large", back: true, scrolled, showLarge: !scrolled, title: "Cards" }));
      return frame;
    };
    root.append(
      matrix(["Sidebar item", "Rail item", "Sidebar item, Arabic"], rows, (column, state) => side(column === "Rail item", state, column.endsWith("Arabic") ? "ar" : "en")),
      matrix(["Tab bar, docked", "Tab bar, floating", "Docked, Arabic", "Floating, Arabic"], [["Default", "default"], ["Active", "active"], ["Pressed", "pressed"]], (column, state) => tab(/docked/i.test(column) ? "docked" : "floating", state, column.endsWith("Arabic") ? "ar" : "en")),
      lines([[el("span", "spec-row", "Large title · top"), large(false)], [el("span", "spec-row", "Large title · scrolled"), large(true)]]),
    );
    return root;
  }

  /* Parts for the docs studio screen. */
  function createNavPart(kind, options = {}) {
    const t = copy(options.locale);
    if (kind === "sidebar") {
      const list = el("nav", "nv-part-side");
      list.setAttribute("aria-label", t.sidebar);
      SIDEBAR.filter((entry) => entry.group !== "manage").forEach((entry) => list.append(sideItem(entry, t, false, entry.id === "dashboard", null, options.state === "default" ? undefined : entry.id === "transactions" ? options.state : undefined)));
      return list;
    }
    if (kind === "tabbar") return tabBar(t, { current: options.current || "cards", layout: options.layout, prefix: "studio-tab" });
    return mobileBar({
      locale: t.lang,
      type: options.type,
      platform: options.platform,
      back: options.back !== false,
      scrolled: options.scrolled !== false,
      showLarge: Boolean(options.showLarge),
      title: options.title || (t.lang === "ar" ? "البطاقات" : "Cards"),
    });
  }

  function createNavMobileWeb(options = {}) {
    const t = copy(options.locale);
    const ar = t.lang === "ar";
    const root = el("div", "nv-stack");
    let page = "transfers";
    let opened;
    const drawers = [false, false];
    let restore = "";
    const phones = el("div", "nv-phones");
    const variants = ar ? [
      ["أ · القائمة الجانبية فقط", false, "الأبسط. كل شيء في القائمة. تناسب من يستخدم قسماً أو قسمين في كل زيارة."],
      ["ب · القائمة مع شريط سفلي", true, "أكثر أربعة أقسام استخداماً بضغطة واحدة، وزر القائمة يفتح الباقي. نوصي بها لمن يستخدمها كل يوم."],
    ] : [
      ["A · drawer only", false, "Simplest. Everything lives in the drawer; good when people use one or two areas per visit."],
      ["B · drawer + bottom bar", true, "Four most used areas one tap away; Menu opens the same drawer for the rest. Recommended for daily users."],
    ];
    /* The bottom bar uses the names of the sidebar. */
    const tabs = [...["dashboard", "transactions", "transfers", "cards"].map((id) => [SIDEBAR.find((item) => item.id === id)[t.lang], id, id]), [ar ? "القائمة" : "Menu", null, "menu"]];

    function go(next, row, key) {
      page = next;
      opened = row;
      drawers[0] = false;
      drawers[1] = false;
      restore = key || "";
      paint();
    }

    const frames = variants.map((spec, index) => {
      const card = el("div", "nv-phone-card");
      const header = el("header");
      header.append(el("h3", "", spec[0]));
      const phone = el("div", "nv-phone");
      phone.dataset.index = String(index);
      card.append(header, phone, el("p", "nv-note", spec[2]));
      phones.append(card);
      return phone;
    });

    const shown = variants.map(() => false);

    function paint() {
      frames.forEach((phone, index) => {
        const { entry, title, note, crumbs, card } = pageParts({ page, row: opened }, t, { go, narrow: true });
        const was = shown[index];
        const bottom = variants[index][1];
        const open = drawers[index];
        phone.replaceChildren();
        phone.append(el("span", "nv-url", "business.hala.com"));
        const bar = el("div", "nv-top");
        const menu = iconButton("menu", t.openMenu, () => { drawers[index] = true; restore = `close-${index}`; paint(); }, `open-${index}`);
        menu.setAttribute("aria-expanded", open ? "true" : "false");
        const bell = iconButton("notifications", t.notifications);
        bar.append(menu, logo(true), bell, avatar(t.user, "sm"));
        const body = el("div", "nv-phone-body");
        const heading = el("h3", "nv-title", title);
        heading.dataset.key = "page-title";
        heading.tabIndex = -1;
        if (crumbs) body.append(crumbs, heading, card);
        else body.append(heading, el("p", "nv-page-note", note), card);
        phone.append(bar, body);
        if (bottom) {
          const nav = el("nav", "nv-tabbar");
          nav.dataset.layout = "docked";
          nav.setAttribute("aria-label", t.main);
          const pill = el("div", "nv-tabbar-pill");
          tabs.forEach(([label, dest, glyph]) => {
            const on = Boolean(dest && page === dest);
            const node = button("nv-tabitem", "", () => {
              if (!dest) { drawers[index] = true; restore = `close-${index}`; paint(); return; }
              go(dest, undefined, `tab-${index}-${dest}`);
            }, `tab-${index}-${dest}`);
            node.dataset.on = on ? "true" : "false";
            if (on) node.setAttribute("aria-current", "page");
            const wrap = el("span", "nv-tabitem-icon");
            const mark = icon(glyph, "nav");
            if (mark) wrap.append(mark);
            node.append(wrap, el("span", "nv-tabitem-label", label));
            pill.append(node);
          });
          nav.append(pill);
          phone.append(nav);
        }
        const scrim = el("div", "nv-scrim");
        scrim.dataset.open = was ? "true" : "false";
        scrim.addEventListener("click", () => { drawers[index] = false; restore = `open-${index}`; paint(); });
        const drawer = el("div", "nv-drawer");
        drawer.dataset.open = was ? "true" : "false";
        if (open && !was) drawer.dataset.motion = "open";
        drawer.inert = !open;
        drawer.setAttribute("role", "dialog");
        drawer.setAttribute("aria-label", tabs[4][0]);
        const dHead = el("div", "nv-drawer-head");
        const close = iconButton("close", t.closeMenu, () => { drawers[index] = false; restore = `open-${index}`; paint(); }, `close-${index}`);
        dHead.append(logo(true), close);
        const search = el("div", "nv-drawer-search");
        const searchIcon = icon("search", "inline");
        if (searchIcon) search.append(searchIcon);
        search.append(document.createTextNode(t.search));
        const nav = el("nav", "nv-nav");
        let order = 0;
        [["main", ""], ["business", t.business], ["foot", ""]].forEach(([group, title]) => {
          const block = el("div", "nv-group");
          if (title) block.append(el("span", "nv-kicker", title));
          SIDEBAR.filter((item) => item.group === group).forEach((item) => {
            const row = sideItem({ ...item, key: "" }, t, false, item.id === page, () => go(item.id, undefined, `open-${index}`));
            row.dataset.key = `m-${index}-${item.id}`;
            row.style.setProperty("--nv-order", String(order));
            order += 1;
            block.append(row);
          });
          nav.append(block);
        });
        const account = el("div", "nv-account-row");
        account.append(avatar(t.initials, "sm"));
        const who = el("span", "nv-user-copy");
        who.append(el("strong", "", t.company), el("span", "", t.role));
        account.append(who);
        drawer.append(dHead, search, nav, account);
        phone.append(scrim, drawer);
        if (was !== open) {
          drawer.getBoundingClientRect();
          scrim.dataset.open = open ? "true" : "false";
          drawer.dataset.open = open ? "true" : "false";
        }
        shown[index] = open;
      });
      if (restore) focusKey(root, restore);
      restore = "";
    }

    root.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      const index = drawers.findIndex(Boolean);
      if (index < 0) return;
      drawers[index] = false;
      restore = `open-${index}`;
      paint();
    });
    paint();

    root.append(phones);
    return root;
  }

  function createNavHeaders(options = {}) {
    const ar = options.locale === "ar";
    const say = (en, arabic) => (ar ? arabic : en);
    const root = el("div", "nv-stack");

    const top = el("div", "nv-panel");
    const topHead = el("header");
    const topCopy = el("div");
    topCopy.append(el("h3", "", say("Web top bar", "الشريط العلوي للويب")), el("p", "", say("Search (⌘K opens the Command menu) at the start; account switcher, notifications with a dot and the avatar at the end. The page title lives in the page, not the bar.", "البحث في البداية، ثم تبديل الحساب والإشعارات والصورة في النهاية. عنوان الصفحة داخل الصفحة وليس في الشريط.")));
    topHead.append(topCopy);
    const topFrame = el("div", "nv-frame");
    topFrame.append(createNavWebTopBar(options));
    top.append(topHead, topFrame);

    let mega = false;
    const market = el("div", "nv-panel");
    const marketHead = el("header");
    const marketCopy = el("div");
    marketCopy.append(el("h3", "", say("Marketing header", "رأس الموقع التسويقي")), el("p", "", say("Logo, 4–5 links, sign in and one call to action. Products open a mega menu.", "الشعار و4 إلى 5 روابط وتسجيل الدخول وزر رئيسي واحد. المنتجات تفتح قائمة كبيرة.")));
    marketHead.append(marketCopy);
    const frame = el("div", "nv-market");
    const mbar = el("div", "nv-mbar");
    const links = el("nav", "nv-links");
    const products = [
      [say("Business account", "حساب الأعمال"), say("IBAN in minutes", "آيبان خلال دقائق"), "cards"],
      [say("POS terminals", "نقاط البيع"), say("Smart, Mini, Tap on Phone", "ذكي وميني والدفع عبر الجوال"), "pos"],
      [say("eCommerce", "التجارة الإلكترونية"), say("Online checkout", "الدفع عبر الإنترنت"), "ecommerce"],
      [say("Transfers", "التحويلات"), say("Local and international", "محلية ودولية"), "transfers"],
      [say("Payroll", "الرواتب"), say("WPS compliant", "متوافقة مع نظام حماية الأجور"), "users"],
      [say("Invoicing", "الفواتير"), say("Payment links", "روابط الدفع"), "receipt"],
    ];
    const menu = el("div", "nv-mega");
    function paintMega() {
      links.querySelector("[data-key='products']").setAttribute("aria-expanded", mega ? "true" : "false");
      presence(menu, mega);
    }
    [[say("Products", "المنتجات"), true], [say("Pricing", "الأسعار"), false], [say("Business", "الأعمال"), false], [say("Help", "المساعدة"), false]].forEach(([label, dropdown]) => {
      const link = button("nv-link", label, (event) => {
        if (!dropdown || event.detail !== 0) return;
        mega = !mega;
        paintMega();
      }, dropdown ? "products" : "");
      if (dropdown) {
        link.setAttribute("aria-expanded", "false");
        link.setAttribute("aria-haspopup", "true");
        const chev = icon("expand", "inline");
        if (chev) link.append(chev);
        link.addEventListener("mouseenter", () => { mega = true; paintMega(); });
      }
      links.append(link);
    });
    products.forEach(([name, detail, glyph]) => {
      const prod = el("div", "nv-prod");
      const tile = el("span", "nv-prod-icon");
      const mark = icon(glyph);
      if (mark) tile.append(mark);
      const text = el("div");
      text.append(el("strong", "", name), el("span", "", detail));
      prod.append(tile, text);
      menu.append(prod);
    });
    const feature = el("div", "nv-feature");
    feature.append(el("em", "", say("New", "جديد")), el("strong", "", say("Tap on Phone", "الدفع عبر الجوال")), el("span", "", say("Accept cards on any Android phone. No terminal needed.", "اقبل البطاقات على أي جوال أندرويد من دون جهاز.")));
    menu.append(feature);
    menu.hidden = true;
    mbar.append(logo(true), links, el("span", "nv-secondary", say("Sign in", "تسجيل الدخول")), el("span", "nv-primary", say("Open an account", "افتح حساباً")));
    frame.append(mbar, menu);
    frame.addEventListener("mouseleave", () => { mega = false; paintMega(); });
    frame.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mega) { mega = false; paintMega(); links.querySelector("[data-key='products']").focus(); }
    });
    market.append(marketHead, frame);

    const flow = el("div", "nv-panel");
    const flowCopy = el("div");
    flowCopy.append(el("h3", "", say("Flow header", "رأس المهمة")), el("p", "", say("Onboarding, POS order, card request. No navigation; only close, steps and help.", "فتح الحساب وطلب الجهاز وطلب البطاقة. بلا تنقل، فقط الإغلاق والخطوات والمساعدة.")));
    const flowBar = el("div", "nv-flow");
    const close = el("span", "nv-close");
    const closeIcon = icon("close", "inline");
    if (closeIcon) close.append(closeIcon);
    const steps = el("div", "nv-steps");
    [true, true, false, false].forEach((on) => {
      const step = el("span", "nv-step");
      if (on) step.dataset.on = "true";
      steps.append(step);
    });
    flowBar.append(close, el("strong", "", say("Order POS", "طلب جهاز")), steps, el("span", "nv-quiet", say("Need help?", "تحتاج مساعدة؟")));
    flow.append(flowCopy, flowBar, el("p", "nv-note", say("Close asks to confirm if anything was entered. Progress shows steps without labels when space is tight.", "يطلب الإغلاق التأكيد إذا أُدخل أي شيء. تظهر الخطوات بلا أسماء عندما تضيق المساحة.")));

    const tabsCard = el("div", "nv-panel");
    const tabsCopy = el("div");
    tabsCopy.append(el("h3", "", say("Section tabs · under the page title", "تبويبات القسم · تحت عنوان الصفحة")), el("p", "", say("For sibling views of one object, like a card's details. These are the Tabs component; see the Tabs page.", "لعروض مختلفة للشيء نفسه، مثل تفاصيل البطاقة. هذا هو مكوّن التبويبات.")));
    tabsCard.append(tabsCopy);
    if (window.createTabs) {
      const names = ar ? ["نظرة عامة", "الحدود", "الإعدادات", "النشاط"] : ["Overview", "Limits", "Settings", "Activity"];
      tabsCard.append(createTabs({ label: say("Purchase card", "بطاقة المشتريات"), options: names, value: names[0] }));
    }

    root.append(top, market, flow, tabsCard);
    return root;
  }

  function createNavFooters(options = {}) {
    const say = (en, arabic) => (options.locale === "ar" ? arabic : en);
    const root = el("div", "nv-stack");
    const footer = el("footer", "nv-footer");
    const top = el("div", "nv-footer-top");
    const brand = el("div", "nv-brand");
    brand.append(logo(true), el("p", "", say("Business banking, payments and POS for Saudi companies.", "الخدمات البنكية والمدفوعات ونقاط البيع للشركات السعودية.")));
    const social = el("div", "nv-social");
    [[say("LinkedIn", "لينكد إن"), "linkedin"], [say("X", "إكس"), "x"], [say("Instagram", "إنستغرام"), "instagram"]].forEach(([label, name]) => {
      const item = el("span");
      item.setAttribute("aria-label", label);
      item.setAttribute("role", "img");
      const glyph = icon(name);
      if (glyph) item.append(glyph);
      social.append(item);
    });
    brand.append(social);
    top.append(brand);
    [
      say(["Products", ["Business account", "POS terminals", "Cards", "Payroll"]], ["المنتجات", ["حساب الأعمال", "نقاط البيع", "البطاقات", "الرواتب"]]),
      say(["Company", ["About", "Careers", "Press", "Contact"]], ["الشركة", ["من نحن", "الوظائف", "الأخبار", "تواصل معنا"]]),
      say(["Resources", ["Help centre", "Pricing", "API docs", "Status"]], ["المصادر", ["مركز المساعدة", "الأسعار", "وثائق API", "حالة الخدمة"]]),
      say(["Legal", ["Terms", "Privacy", "Complaints", "Security"]], ["قانوني", ["الشروط", "الخصوصية", "الشكاوى", "الأمان"]]),
    ].forEach(([heading, items]) => {
      const col = el("div", "nv-col");
      col.append(el("strong", "", heading));
      items.forEach((link) => col.append(el("span", "", link)));
      top.append(col);
    });
    /* Sample CR and VAT numbers: use the real ones in a product. */
    const legal = el("div", "nv-legal");
    legal.append(
      el("span", "", say("© 2026 Hala. Licensed by the Saudi Central Bank (SAMA). CR 1010000000 · VAT 300000000000003.", "© 2026 هلا. مرخّصة من البنك المركزي السعودي. السجل التجاري 1010000000 · الرقم الضريبي 300000000000003.")),
      el("span", "", "English · العربية"),
    );
    footer.append(top, legal);

    const slimCard = el("div", "nv-panel");
    const slimCopy = el("div");
    slimCopy.append(el("h3", "", say("App footer", "تذييل التطبيق")), el("p", "", say("Bottom of long app pages. Legal links and status only.", "أسفل صفحات التطبيق الطويلة. روابط قانونية وحالة الخدمة فقط.")));
    const slim = el("div", "nv-slim");
    const status = el("span", "nv-status");
    status.append(el("i"), document.createTextNode(say("All systems normal", "كل الأنظمة تعمل")));
    const inline = el("div", "nv-links-inline");
    inline.append(el("span", "", say("Terms", "الشروط")), el("span", "", say("Privacy", "الخصوصية")), el("span", "", say("© 2026 Hala", "© 2026 هلا")));
    slim.append(status, inline);
    slimCard.append(slimCopy, slim);

    const stickyCard = el("div", "nv-panel");
    const stickyCopy = el("div");
    stickyCopy.append(el("h3", "", say("Sticky action footer", "تذييل الإجراءات الثابت")), el("p", "", say("Forms and drawers. Appears when there are unsaved changes.", "للنماذج والأدراج. يظهر عند وجود تغييرات غير محفوظة.")));
    const sticky = el("div", "nv-sticky");
    const dirty = el("span", "nv-dirty");
    dirty.append(el("i"), document.createTextNode(say("2 unsaved changes", "تغييران غير محفوظين")));
    const stickyActions = el("span", "nv-sticky-actions");
    stickyActions.append(el("span", "nv-secondary", say("Discard", "تجاهل")), el("span", "nv-primary", say("Save changes", "حفظ التغييرات")));
    sticky.append(dirty, stickyActions);
    stickyCard.append(stickyCopy, sticky);
    const pair = el("div", "nv-cards-2");
    pair.append(slimCard, stickyCard);
    root.append(footer, pair);
    return root;
  }

  window.createNavShell = createNavShell;
  window.createNavWebTopBar = createNavWebTopBar;
  window.createNavMobile = createNavMobile;
  window.createNavTopBars = createNavTopBars;
  window.createNavLiquidBars = createNavLiquidBars;
  window.createNavStates = createNavStates;
  window.createNavMobileWeb = createNavMobileWeb;
  window.createNavHeaders = createNavHeaders;
  window.createNavFooters = createNavFooters;
  window.createNavPart = createNavPart;
})();
