/* Whole screens that no Patterns page has: Transactions, one transaction, and Cards. They follow the Templates page in Figma.
   Load after the Patterns pages: at-work.js puts the components in them. */
(function () {
  const studio = window.halaStudio;
  const screens = window.halaScreens;
  if (!studio || !screens) return;
  const { el } = studio;
  const { web, phone, pageHeader, examples } = screens;

  const T = {
    en: {
      home: "Home", transactions: "Transactions", all: "All transactions", note: "Every payment in and out of your accounts.", export: "Export", send: "New transfer", one: "Transaction",
      cards: "Cards", company: "Company cards", cardsNote: "Company cards, their limits and status.", order: "Order card", monthly: "Monthly limit", resets: "Resets 1 Nov",
      list: [["purchase", "3399", "Purchase card", "Operations"], ["platinum", "0918", "Platinum card", "Not activated"]],
    },
    ar: {
      home: "الرئيسية", transactions: "العمليات", all: "كل العمليات", note: "كل ما دخل وخرج من حساباتك.", export: "تصدير", send: "تحويل جديد", one: "العملية",
      cards: "البطاقات", company: "بطاقات الشركة", cardsNote: "بطاقات الشركة وحدودها وحالتها.", order: "طلب بطاقة", monthly: "الحد الشهري", resets: "يتجدد 1 نوفمبر",
      list: [["purchase", "3399", "بطاقة المشتريات", "العمليات"], ["platinum", "0918", "البطاقة البلاتينية", "غير مفعّلة"]],
    },
  };
  const actions = (t, main, exporter) => [exporter || window.createButton({ label: t.export, variant: "secondary", size: "md" }), window.createButton({ label: main, variant: "primary", size: "md" })];

  /* body: the nodes under the header. drawer: { title, body, actions } opens the drawer of the web.
     exporter: a node in the place of Export. A phone puts it at the bottom of the screen. */
  function transactions({ lang, theme, platform, body, drawer, exporter }) {
    const t = T[lang];
    if (platform === "web") {
      const root = web({ lang, theme, active: "transactions", background: "primary", body: [pageHeader({ lang, crumbs: [t.home, t.transactions, t.all], title: t.transactions, note: t.note, actions: actions(t, t.send, exporter) }), ...body] });
      if (drawer) root.append(side(lang, drawer));
      return root;
    }
    const buttons = el("div", "app-two");
    buttons.append(...actions(t, t.send).slice(exporter ? 1 : 0));
    return phone({ lang, theme, platform, tabs: "home", bar: { type: "large", title: t.transactions }, body: [el("p", "scr-note", t.note), buttons, ...body], footer: exporter ? [screens.actionBar({ actions: [exporter] })] : undefined });
  }

  /* options: for a drawer that closes. */
  function side(lang, { title, body, actions: labels, ...options }) {
    const drawer = window.createOverlay({ kind: "drawer", contained: true, open: true, fixed: true, lang, title, ...options });
    drawer.querySelector(".overlay-body").replaceChildren(...body);
    drawer.querySelectorAll(".overlay-foot .button").forEach((button, index) => {
      if (labels) button.replaceWith(window.createButton({ label: labels[1 - index], variant: index ? "primary" : "secondary", size: "lg" }));
    });
    return drawer;
  }

  /* One transaction: a page of its own on a phone, the drawer over the list on the web.
     detail: options of createTransactionDetail. above: nodes over it. */
  function transaction({ lang, theme, platform, detail, above = [] }) {
    const title = T[lang].one;
    if (platform === "web") {
      const { actions: labels, ...rest } = detail;
      return transactions({ lang, theme, platform, body: [window.halaSample.table({ lang })], drawer: { title, body: [...above, window.createTransactionDetail(rest)], actions: labels } });
    }
    return phone({ lang, theme, platform, background: "primary", bar: { type: "standard", title }, body: [...above, window.createTransactionDetail(detail)] });
  }

  /* stage: the cards of the company, over the limit and the list. list: other cards for the list. size: of the small cards in it.
     more(index, title): a button at the end of each row, in the place of the arrow.
     rows: a node in the place of the list. It has its own limits, so the one of the phone goes. */
  function cards({ lang, theme, platform, stage, list, size, more, meter: limit = true, rows: own }) {
    const t = T[lang];
    const mark = lang === "ar" ? "\u200e" : "";
    const rows = own || window.createList({ items: (list || t.list).map(([product, last4, title, owner], index) => window.createListItem({ title, subtitle: `${owner} · ${mark}•••• ${last4}`, leadingNode: window.createCardMini({ product, last4, size }), ...(more ? { trailing: "none", end: more(index, title) } : { trailing: "chevron" }) })) });
    if (platform === "web") return web({ lang, theme, active: "cards", background: "primary", body: [pageHeader({ lang, crumbs: [t.home, t.cards, t.company], title: t.cards, note: t.cardsNote, actions: actions(t, t.order) }), ...stage, rows] });
    const meter = window.createSpendMeter({ label: t.monthly, spent: 12000, limit: 20000, note: t.resets, lang });
    return phone({ lang, theme, platform, background: "primary", tabs: "cards", bar: { type: "standard", title: t.cards }, body: [...stage, ...(limit && !own ? [meter] : []), rows] });
  }

  /* ---------- Forms ---------- */

  const FORMS = {
    en: {
      cancel: "Cancel", next: "Continue", save: "Save changes", draft: "Changes stay a draft until you submit.", from: "From", to: "To", main: "Main account •• 7519", amount: "Amount",
      details: { crumbs: ["Home", "Transfers", "New transfer"], title: "Send money", short: "Transfer details", note: "Pay a supplier or another business from your Hala account.",
        to: "Almarai Supply Co.", bank: "Al Rajhi · SA44 •••• 8812", purpose: "Transfer purpose", purposeValue: "Supplier payment", date: "Send on", dateNote: "Tuesday 20 October · arrives the same day", time: "Send at", message: "Note to beneficiary", messageValue: "Invoice INV-2026-1043" },
      beneficiary: { crumbs: ["Home", "Transfers", "New beneficiary"], title: "Add beneficiary", note: "Save the people and businesses you pay often.", name: "Beneficiary name", nameValue: "Nour Trading Co", bank: "Bank", bankValue: "Al Rajhi Bank", nickname: "Nickname (optional)", action: "Add beneficiary" },
      move: { crumbs: ["Home", "Transfers", "Between your accounts"], title: "Move money", note: "Between your own accounts. It arrives at once and has no fee.", target: "Savings •• 4410", reference: "Reference (optional)", referenceValue: "VAT for October" },
      store: { crumbs: ["Home", "Online store", "Settings"], title: "Online store", note: "What your customers see when they open your store.", name: "Store name", nameValue: "Noor", phone: "Support number", phoneValue: "50 333 1226" },
      payroll: { crumbs: ["Home", "Payroll", "October"], title: "Schedule payroll", note: "October salaries for 42 employees are checked and ready.", total: "Total", people: "Employees", from: "Pay from", date: "Run on", dateNote: "Tuesday 20 October", time: "Run at", action: "Schedule payroll" },
      join: {
        steps: ["Mobile number", "Password", "Business", "Owner", "Documents"], next: "Next step",
        account: ["Account type", "Choose the one that matches your papers."],
        kind: ["Business type", "We set up your account for the way you sell."],
        mobile: ["Your mobile number", "We send a code to this number.", "Mobile number"],
        password: ["Create a password", "You use it to sign in on a new device.", "Password"],
        business: ["Your business", "Enter the details as written on your CR.", "Company name (English)", "CR number", "Khamis Arabia Co"],
        owner: ["Owner details", "The person who signs for the business.", "Full name", "National ID or Iqama", "Date of birth", "Mona Alharbi"],
        documents: ["Company documents", "We check them before we open your account."],
      },
      signin: ["Welcome back", "Sign in to Khamis Arabia Trading.", "Mobile number", "Password", "Sign in"],
      verify: "Verify",
    },
    ar: {
      cancel: "إلغاء", next: "متابعة", save: "حفظ التغييرات", draft: "تبقى التغييرات مسودة حتى ترسلها.", from: "من", to: "إلى", main: "الحساب الرئيسي \u200e•• 7519", amount: "المبلغ",
      details: { crumbs: ["الرئيسية", "التحويلات", "تحويل جديد"], title: "إرسال الأموال", short: "بيانات التحويل", note: "ادفع لمورد أو منشأة أخرى من حسابك في هلا.",
        to: "شركة المراعي للتوريد", bank: "الراجحي · SA44 •••• 8812", purpose: "غرض التحويل", purposeValue: "دفعة مورّد", date: "الإرسال في", dateNote: "الثلاثاء 20 أكتوبر · يصل في اليوم نفسه", time: "وقت الإرسال", message: "ملاحظة للمستفيد", messageValue: "فاتورة INV-2026-1043" },
      beneficiary: { crumbs: ["الرئيسية", "التحويلات", "مستفيد جديد"], title: "إضافة مستفيد", note: "احفظ الأشخاص والمنشآت التي تدفع لها كثيراً.", name: "اسم المستفيد", nameValue: "نور للتجارة", bank: "البنك", bankValue: "مصرف الراجحي", nickname: "اسم مختصر (اختياري)", action: "إضافة مستفيد" },
      move: { crumbs: ["الرئيسية", "التحويلات", "بين حساباتك"], title: "نقل الأموال", note: "بين حساباتك. يصل فوراً ومن دون رسوم.", target: "الادخار \u200e•• 4410", reference: "المرجع (اختياري)", referenceValue: "ضريبة أكتوبر" },
      store: { crumbs: ["الرئيسية", "المتجر الإلكتروني", "الإعدادات"], title: "المتجر الإلكتروني", note: "ما يراه عملاؤك عند فتح متجرك.", name: "اسم المتجر", nameValue: "نور", phone: "رقم الدعم", phoneValue: "50 333 1226" },
      payroll: { crumbs: ["الرئيسية", "الرواتب", "أكتوبر"], title: "جدولة الرواتب", note: "تمت مراجعة رواتب أكتوبر لـ 42 موظفاً وهي جاهزة.", total: "الإجمالي", people: "الموظفون", from: "الدفع من", date: "التشغيل في", dateNote: "الثلاثاء 20 أكتوبر", time: "وقت التشغيل", action: "جدولة الرواتب" },
      join: {
        steps: ["رقم الجوال", "كلمة المرور", "المنشأة", "المالك", "المستندات"], next: "الخطوة التالية",
        account: ["نوع الحساب", "اختر ما يطابق أوراقك."],
        kind: ["نوع النشاط", "نجهّز حسابك حسب طريقة بيعك."],
        mobile: ["رقم جوالك", "نرسل رمزاً إلى هذا الرقم.", "رقم الجوال"],
        password: ["أنشئ كلمة مرور", "تستخدمها لتسجيل الدخول من جهاز جديد.", "كلمة المرور"],
        business: ["منشأتك", "أدخل البيانات كما هي في السجل التجاري.", "اسم المنشأة", "رقم السجل التجاري", "شركة خميس العربية للتجارة"],
        owner: ["بيانات المالك", "الشخص المفوّض بالتوقيع عن المنشأة.", "الاسم الكامل", "رقم الهوية أو الإقامة", "تاريخ الميلاد", "منى الحربي"],
        documents: ["مستندات المنشأة", "نتحقق منها قبل فتح حسابك."],
      },
      signin: ["مرحباً بعودتك", "سجّل الدخول إلى خميس العربية للتجارة.", "رقم الجوال", "كلمة المرور", "تسجيل الدخول"],
      verify: "التحقق",
    },
  };
  const field = (label, value, extra = {}) => window.createInput({ label, value, ...extra });
  const pick = (label, value, extra) => field(label, value, { trailingIcon: "expand", ...extra });
  const number = (label, value) => field(label, value, { prefix: "+966", mono: true });

  /* The fields of each form, by name. A component page puts its own component in the place of one. */
  const FIELDS = {
    details: (t, app) => ({
      ...(app ? {} : { to: pick(t.to, t.details.to, { leadingIcon: "search", trailingIcon: undefined }), amount: window.createAmountEntry({ lang: t.lang, value: 1250, balance: BALANCE }) }),
      purpose: pick(t.details.purpose, t.details.purposeValue),
      date: field(t.details.date, "20/10/2026", { mono: true, trailingIcon: "calendar", hint: t.details.dateNote }),
      time: field(t.details.time, t.lang === "ar" ? "10:00 ص" : "10:00 AM", { mono: true, trailingIcon: "clock" }),
      message: field(t.details.message, t.details.messageValue),
    }),
    beneficiary: (t) => ({
      name: field(t.beneficiary.name, t.beneficiary.nameValue),
      bank: pick(t.beneficiary.bank, t.beneficiary.bankValue),
      iban: field(t.lang === "ar" ? "الآيبان" : "IBAN", "SA03 8000 0000 6080 1016 7519", { mono: true }),
      nickname: field(t.beneficiary.nickname, ""),
    }),
    move: (t) => ({
      from: pick(t.from, t.main),
      to: pick(t.to, t.move.target),
      amount: field(t.amount, "25,000.00", { format: "amount" }),
      reference: field(t.move.reference, t.move.referenceValue),
    }),
    store: (t) => ({ name: field(t.store.name, t.store.nameValue), link: field("", ""), phone: number(t.store.phone, t.store.phoneValue) }),
    payroll: (t) => ({
      from: pick(t.payroll.from, t.main),
      date: field(t.payroll.date, "20/10/2026", { mono: true, trailingIcon: "calendar", hint: t.payroll.dateNote }),
      time: field(t.payroll.time, t.lang === "ar" ? "09:30 ص" : "09:30 AM", { mono: true, trailingIcon: "clock" }),
    }),
    mobile: (t) => ({ mobile: number(t.join.mobile[2], "50 333 1226") }),
    password: (t) => ({ password: field(t.join.password[2], "Hala2026", { type: "password", strength: true }) }),
    business: (t) => ({ name: field(t.join.business[2], t.join.business[4]), cr: field(t.join.business[3], "2346041544", { mono: true }) }),
    owner: (t) => ({ name: field(t.join.owner[2], t.join.owner[5]), id: field(t.join.owner[3], "1098 5521 12", { mono: true }), birth: field(t.join.owner[4], "12/12/1991", { mono: true, trailingIcon: "calendar" }) }),
    /* File upload brings its own parts to this step. */
    documents: () => ({}),
    signin: (t) => ({ mobile: number(t.signin[2], "50 333 1226"), password: field(t.signin[3], "Hala2026", { type: "password" }) }),
  };
  const JOIN = ["mobile", "password", "business", "owner", "documents"];
  /* Two choices that open the Business step. A component page brings their cards. */
  const JOIN_STEP = { account: 2, kind: 2 };
  const HOME_OF = { details: "transfers", beneficiary: "transfers", move: "transfers", store: "settings", payroll: "payroll" };
  const BALANCE = 1284530.2;

  /* A form: id from FIELDS. fields: { name: node } puts a node in the place of a field. ready: false keeps the next step off. */
  function form(id, { lang, theme, platform, fields, ready = true }) {
    const t = { ...FORMS[lang], lang };
    const app = platform !== "web";
    const nodes = Object.values({ ...FIELDS[id]?.(t, app), ...fields });
    const join = JOIN_STEP[id] ?? JOIN.indexOf(id);
    const button = (label, variant = "primary", extra = {}) => window.createButton({ label, variant, size: "md", ...extra });
    const go = (label) => [screens.actionBar({ actions: [button(label, "primary", { disabled: !ready })] })];
    if (join >= 0 || id === "signin") {
      const [title, note] = join < 0 ? t.signin : t.join[id];
      const box = el("div", "scr-fields");
      box.append(...nodes);
      const stepper = join < 0 ? undefined : window.createStepper({ steps: t.join.steps, current: join + 1, lang, label: t.join.steps[join] });
      if (app) return guest(phone({ lang, theme, platform, background: "primary", bar: { type: "standard", title: join < 0 ? t.signin[4] : t.join.steps[join] }, body: [...(stepper ? [stepper] : []), words(title, note), box], footer: go(join < 0 ? t.signin[4] : t.next) }));
      const action = join < 0 ? button(t.signin[4], "primary", { size: "lg", block: true }) : button("", "primary", { size: "lg", shape: "wide", icon: "forward", iconOnly: true, ariaLabel: t.join.next, disabled: !ready });
      return screens.flow({ lang, theme, stepper: stepper || el("span"), title, note, body: [box], action, guest: true });
    }
    const copy = t[id];
    const action = copy.action || (id === "store" ? t.save : t.next);
    const facts = id === "payroll" ? [window.createDetails([{ label: copy.people, value: "42" }, { label: copy.total, value: 186400, style: "amount" }])] : [];
    if (app) {
      const top = id === "details" ? [window.createList({ items: [window.createListItem({ title: copy.to, subtitle: copy.bank, leading: { initials: lang === "ar" ? "م" : "AS", tone: 1 }, side: window.createAmount(1250, { size: "s" }), trailing: "none" })] })] : facts;
      const box = el("div", "scr-fields");
      box.append(...nodes);
      return phone({ lang, theme, platform, background: "primary", bar: { type: "standard", title: copy.short || copy.title }, body: [...top, box], footer: go(action) });
    }
    const box = el("section", "scr-card");
    box.dataset.kind = "form";
    box.append(...facts, ...nodes);
    return web({
      lang, theme, active: HOME_OF[id], body: [pageHeader({ lang, crumbs: copy.crumbs, title: copy.title, note: copy.note }), box],
      footer: screens.actionBar({ note: t.draft, actions: [button(t.cancel, "secondary"), button(action)] }),
    });
  }

  /* ---------- Add card ---------- */

  const ADD_CARD = {
    en: { crumbs: ["Home", "Top up", "Add card"], title: "Add card", note: "Top up your account with a card from any bank.", after: "You choose the amount next.", cancel: "Cancel" },
    ar: { crumbs: ["الرئيسية", "إيداع", "إضافة بطاقة"], title: "إضافة بطاقة", note: "أودع في حسابك ببطاقة من أي بنك.", after: "تختار المبلغ في الخطوة التالية.", cancel: "إلغاء" },
  };
  let forms = 0;

  /* Paying into the account with another card. entry: the form of createAddCard. networks: the marks of the cards we take.
     The button of the form moves to the bar at the end of the screen. It still sends the form, and waits until the card is complete. */
  function addCard({ lang, theme, platform, entry, networks }) {
    const t = ADD_CARD[lang];
    const add = entry.querySelector('[type="submit"]');
    entry.id = `add-card-${forms += 1}`;
    add.setAttribute("form", entry.id);
    add.dataset.size = "md";
    delete add.dataset.block;
    add.remove();
    if (platform !== "web") return phone({ lang, theme, platform, background: "primary", bar: { type: "standard", title: t.title }, body: [el("p", "scr-note", t.note), entry, networks], footer: [screens.actionBar({ actions: [add] })] });
    const box = el("section", "scr-card");
    box.dataset.kind = "form";
    box.append(entry, networks);
    return web({
      lang, theme, active: "dashboard", body: [pageHeader({ lang, crumbs: t.crumbs, title: t.title, note: t.note }), box],
      footer: screens.actionBar({ note: t.after, actions: [window.createButton({ label: t.cancel, variant: "secondary", size: "md" }), add] }),
    });
  }

  function words(title, note) {
    const node = el("div", "scr-flow-words");
    node.append(el("h4", "", title), el("p", "", note));
    return node;
  }

  /* The code of a text message, on a page of its own. The web asks for it in the dialog: examples.code. */
  function verify({ lang, theme, platform, code, keypad }) {
    return guest(phone({ lang, theme, platform, background: "primary", bar: { type: "standard", title: FORMS[lang].verify }, body: [code], footer: [keypad || window.createKeypad({ type: "code", style: "keys", lang })] }));
  }

  /* Before sign-in there are no notifications, so the bar has no bell. */
  function guest(screen) {
    screen.querySelector(".scr-topbar .nv-appbar-slot:last-child").replaceChildren();
    return screen;
  }

  /* A sheet at the bottom edge, or a dialog in the middle, over the whole phone. */
  function over(screen, node, place = "bottom") {
    const layer = el("div", "aw-over");
    layer.dataset.place = place;
    layer.lang = node.lang || "";
    layer.append(node);
    screen.querySelector(".studio-screen").append(layer);
    return screen;
  }

  /* ---------- Order POS terminal ---------- */

  const POS = {
    en: {
      title: "Order POS terminal", crumbs: ["POS terminals", "Order"], names: ["Terminals", "Plan", "Settlement"], next: "Next step", go: "Continue", place: "Place order",
      steps: {
        terminals: ["Terminals", "Choose what you need. Prices are per month, before VAT."],
        plan: ["Plan", "The price is for one terminal, before VAT."],
        settlement: ["Settlement", "Choose when your sales reach your account."],
      },
      order: "Your order", facts: ["Terminals", "Paid into", "Delivery", "VAT (15%)", "Due today"], picked: ["Smart POS × 2", "Main account •• 7519"], plan: "Monthly rental",
    },
    ar: {
      title: "طلب جهاز نقاط البيع", crumbs: ["نقاط البيع", "طلب جديد"], names: ["الأجهزة", "الباقة", "التسوية"], next: "الخطوة التالية", go: "متابعة", place: "تأكيد الطلب",
      steps: {
        terminals: ["الأجهزة", "اختر ما تحتاجه. الأسعار شهرية قبل الضريبة."],
        plan: ["الباقة", "السعر لجهاز واحد، قبل الضريبة."],
        settlement: ["التسوية", "اختر متى تصل مبيعاتك إلى حسابك."],
      },
      order: "طلبك", facts: ["الأجهزة", "الإيداع في", "التوصيل", "ضريبة القيمة المضافة (15%)", "المستحق اليوم"], plan: "إيجار شهري", picked: ["الجهاز الذكي × 2", "الحساب الرئيسي \u200e•• 7519"],
    },
  };
  const POS_STEPS = ["terminals", "plan", "settlement"];

  /* One step of the order. body: the choices of the step. total: a node that stays with the main button. */
  function pos(id, { lang, theme, platform, body, total }) {
    const t = POS[lang];
    const step = POS_STEPS.indexOf(id);
    const last = step === 2;
    const [title, note] = t.steps[id];
    const stepper = window.createStepper({ steps: t.names, current: step + 1, lang, label: t.names[step] });
    const nodes = last ? [...body, orderFacts(t)] : body;
    if (platform !== "web") {
      const bar = screens.actionBar({ actions: [window.createButton({ label: last ? t.place : t.go, variant: "primary", size: "md" })] });
      if (total) bar.prepend(total);
      return phone({ lang, theme, platform, background: "primary", bar: { type: "standard", title: t.title }, body: [stepper, words(title, note), ...nodes], footer: [bar] });
    }
    const action = last ? window.createButton({ label: t.place, variant: "primary", size: "lg" }) : window.createButton({ variant: "primary", size: "lg", shape: "wide", icon: "forward", iconOnly: true, ariaLabel: t.next });
    return screens.flow({ lang, theme, crumbs: t.crumbs, stepper, title, note, body: total ? [...nodes, total] : nodes, action });
  }

  /* Two Smart POS on the monthly plan. The three amounts add up. */
  function orderFacts(t) {
    const [terminals, account, delivery, vat, due] = t.facts;
    const box = el("section", "scr-card");
    box.dataset.fill = "sunken";
    box.append(el("h3", "scr-section", t.order), window.createDetails([
      { label: terminals, value: t.picked[0] }, { label: account, value: t.picked[1] },
      { label: t.plan, value: 198, style: "amount" }, { label: delivery, value: 0, style: "amount" }, { label: vat, value: 29.7, style: "amount" }, { label: due, value: 227.7, style: "total" },
    ]));
    return box;
  }

  /* ---------- Help ---------- */

  const HELP = {
    en: {
      title: "Help", note: "Answers to the questions we get most.", search: "Search help", none: ["No answers found", "Try another word, or talk to us."],
      more: "Still need help?", ways: [["message-circle", "Chat with us", "We reply within minutes"], ["phone", "Call us", "Sunday to Thursday, 9:00 to 18:00"]],
      questions: [
        ["How long do transfers take?", "Between Hala accounts: instantly. To other Saudi banks: within minutes via sarie. International: 1–3 business days."],
        ["When do POS sales reach my account?", "Next business day by default. With instant settlement, within seconds for 0.2% per transaction."],
        ["Can I set limits for each card?", "Yes. Admins set daily, monthly and per-transaction limits for each card and can change them any time."],
        ["Which documents do I need?", "Your CR, the owner's national ID or Iqama, and the VAT certificate if you are registered."],
        ["How do I freeze a card?", "Open Cards, choose the card, then Freeze card. New payments stop right away."],
        ["How do I add someone to my team?", "Open Team, then Invite user. You choose what this person can do."],
      ],
    },
    ar: {
      title: "المساعدة", note: "إجابات عن أكثر الأسئلة التي تصلنا.", search: "ابحث في المساعدة", none: ["لا توجد إجابات", "جرّب كلمة أخرى، أو تحدث معنا."],
      more: "ما زلت تحتاج مساعدة؟", ways: [["message-circle", "تحدث معنا", "نرد خلال دقائق"], ["phone", "اتصل بنا", "من الأحد إلى الخميس، 9:00 إلى 18:00"]],
      questions: [
        ["كم تستغرق التحويلات؟", "بين حسابات هلا: فوراً. إلى البنوك السعودية الأخرى: خلال دقائق عبر سريع. الدولية: من يوم إلى 3 أيام عمل."],
        ["متى تصل مبيعات نقاط البيع إلى حسابي؟", "في يوم العمل التالي افتراضياً. مع التسوية الفورية خلال ثوانٍ مقابل 0.2% لكل عملية."],
        ["هل يمكنني تحديد حدود لكل بطاقة؟", "نعم. يحدد المسؤول حداً يومياً وشهرياً ولكل عملية لكل بطاقة، ويمكنه تغييرها في أي وقت."],
        ["ما المستندات المطلوبة؟", "السجل التجاري، وهوية المالك أو إقامته، وشهادة ضريبة القيمة المضافة إن كنت مسجلاً."],
        ["كيف أجمّد بطاقة؟", "افتح البطاقات، واختر البطاقة، ثم تجميد البطاقة. تتوقف الدفعات الجديدة فوراً."],
        ["كيف أضيف شخصاً إلى فريقي؟", "افتح الفريق، ثم دعوة مستخدم. أنت تختار ما يمكنه فعله."],
      ],
    },
  };

  /* variant: the style of the questions. The search keeps the questions that have the word. */
  function help({ lang, theme, platform, variant = "divided" }) {
    const t = HELP[lang];
    const slot = el("div", "app-questions");
    const paint = (word) => {
      const found = t.questions.filter((texts) => texts.some((text) => text.toLowerCase().includes(word)));
      slot.replaceChildren(found.length
        ? window.createAccordion({ variant, items: found.map(([title, body], index) => ({ title, body, open: !index })) })
        : window.createEmptyState({ lang, icon: "search", title: t.none[0], body: t.none[1], showAction: false }));
    };
    paint("");
    if (variant === "divided") slot.classList.add("scr-card");
    const search = window.createInput({ kind: "search", placeholder: t.search, leadingIcon: "search", size: "md", onChange: (value) => paint(String(value).trim().toLowerCase()) });
    search.querySelector("input").setAttribute("aria-label", t.search);
    const contact = el("section", "scr-card");
    contact.append(el("h3", "scr-section", t.more), window.createList({ items: t.ways.map(([icon, title, subtitle]) => window.createListItem({ title, subtitle, leading: { icon }, onClick: () => {} })) }));
    if (platform !== "web") return phone({ lang, theme, platform, bar: { type: "large", title: t.title }, body: [search, slot, contact] });
    const main = el("div", "app-stack");
    main.append(search, slot);
    const split = el("div", "app-help");
    split.append(main, contact);
    return web({ lang, theme, active: "help", body: [pageHeader({ lang, crumbs: [T[lang].home, t.title], title: t.title, note: t.note }), split] });
  }

  /* ---------- Payment link ---------- */

  const LINK = {
    en: {
      crumbs: ["Home", "Invoicing", "Payment link"], title: "Payment link", note: "Share the link, or let people scan the code.", scan: "Scan to pay", show: "Show this code",
      code: ["QR code", "People point their camera at it to pay."], save: "Save image", print: "Print",
      details: "Details", rows: [["Status", "Waiting for payment"], ["Created", "19 Oct 2026, 12:41"], ["Expires", "20 Oct 2026, 12:41"], ["Paid into", "Main account •• 7519"]],
    },
    ar: {
      crumbs: ["الرئيسية", "الفواتير", "رابط الدفع"], title: "رابط الدفع", note: "شارك الرابط، أو اعرض الرمز ليُمسح.", scan: "امسح للدفع", show: "اعرض هذا الرمز",
      code: ["رمز QR", "يوجّه العميل الكاميرا إليه ليدفع."], save: "حفظ الصورة", print: "طباعة",
      details: "التفاصيل", rows: [["الحالة", "بانتظار الدفع"], ["تاريخ الإنشاء", "19 أكتوبر 2026، 12:41"], ["ينتهي في", "20 أكتوبر 2026، 12:41"], ["يُودع في", "الحساب الرئيسي \u200e•• 7519"]],
    },
  };

  /* One payment link: the card to share it, its code and its details. code: a QR code in the place of the usual one.
     scan: Scan to pay is open, over the page on the web and on a page of its own on a phone. */
  function paymentLink({ lang, theme, platform, code, scan }) {
    const t = LINK[lang];
    const pay = window.halaSample.payLink[lang];
    const app = platform !== "web";
    if (scan && app) {
      const middle = el("div", "app-middle");
      middle.append(scan);
      return phone({ lang, theme, platform, bar: { type: "modal", title: t.scan }, body: [middle] });
    }
    let root;
    const show = (node, still) => {
      const dialog = window.createOverlay({ kind: "modal", type: "small", contained: true, open: true, fixed: still, lang, title: t.show, content: [node], onClose: () => dialog.remove() });
      dialog.classList.add("app-scan");
      root.append(dialog);
    };
    const group = (name, ...nodes) => {
      const node = el("section", "scr-card");
      node.append(el("h3", "scr-section", name), ...nodes);
      return node;
    };
    const side = el("div", "app-code-words");
    const buttons = el("div", app ? "app-two" : "scr-actions");
    buttons.append(...[t.save, t.print].map((label) => window.createButton({ label, variant: "secondary", size: "md" })));
    side.append(el("p", "scr-note", t.code[1]), buttons);
    const box = el("div", "app-code");
    box.append(code || window.createQrCode({ data: "https://hala.link/khamis-64", lang }), side);
    const share = window.createPaymentLinkCard({ lang, ...pay, ...(app ? {} : { onShowQr: () => show(window.createScanToPay({ lang, ...pay })) }) });
    const facts = group(t.details, window.createDetails(t.rows.map(([label, value]) => ({ label, value }))));
    const scanned = group(t.code[0], box);
    if (app) return phone({ lang, theme, platform, bar: { type: "standard", title: t.title }, body: [share, scanned, facts] });
    const start = el("div", "app-column");
    start.append(share, facts);
    const columns = el("div", "app-link");
    columns.append(start, scanned);
    root = web({ lang, theme, active: "invoicing", body: [pageHeader({ lang, crumbs: t.crumbs, title: t.title, note: t.note }), columns] });
    if (scan) show(scan, true);
    return root;
  }

  Object.assign(examples, { transactions, transaction, cards, form, addCard, verify, over, side, pos, help, paymentLink });
})();
