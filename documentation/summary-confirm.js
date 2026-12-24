/* Summary and confirmation docs page. Load after fintech.js, which shares its helpers.
   The review follows the Summary and Review invite templates in Figma, and the app screens the Review and Success ones. */
(function () {
  const studio = window.halaStudio;
  const screens = window.halaScreens;
  const shared = window.halaPatterns;
  if (!studio || !screens || !shared || !document.querySelector('[data-page="summary-confirm"]')) return;
  const { build, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const { scope, pageHeader, actionBar, web, flow, flowPhone, phone, fit } = screens;
  const { el, button, badge, money, card, withId, pair, lines, segment, choose, rows, dos } = shared;
  const scroll = document.querySelector(".docs-scroll");
  const code = (text) => ({ text, code: true });

  const LIMIT = 5000;
  const CODE = "482913";
  const SEND = 3500;
  const APPROVE = 8250;
  const CARDS = 12;
  const ISSUE = CARDS * 100;
  const VAT = ISSUE * 0.15;
  const CARD_LIMIT = 10000;

  /* ---------- Copy ---------- */

  const T = {
    en: {
      to: "To", bank: "Bank", iban: "IBAN", from: "From", purpose: "Purpose", arrives: "Arrives", amount: "Amount", vat: "VAT (15%)", total: "Total", reference: "Reference",
      supplier: "Almarai Supply Co.", bankName: "Al Rajhi Bank", account: "Main account •• 7519", supply: "Supplier payment", soon: "Within minutes", later: "After approval",
      date: "19 Oct 2026, 12:41", approver: "Faisal A.",
      terms: ["By pressing ", ", you agree to our ", "Terms of Service", " and have read our ", "Privacy Policy", "."],
      next: "What happens next", cancel: "Cancel",
      transfer: {
        crumbs: ["Transfers", "New transfer"], steps: ["Recipient", "Amount", "Review"], title: "Review transfer", note: "Check the details. A sent transfer cannot be cancelled.",
        facts: "Transfer details", sum: "Total", fee: "Transfer fee", action: "Send",
        bar: "Transfer",
      },
      approval: {
        note: "Faisal A. approves this transfer before it is sent.", action: "Send for approval",
        next: ["Faisal A. approves the transfer", "Hala sends it to Al Rajhi Bank", "Almarai receives it within minutes"],
        alert: ["This transfer needs approval", "It is sent as soon as Faisal A. approves."],
      },
      cards: {
        crumbs: ["Cards", "Order cards"], steps: ["Card type", "Design", "Review"], title: "Review order", note: "The cards are printed as soon as you pay.",
        facts: "Card details", rows: [["Card", "Hurr Business · Najdi"], ["Type", "Physical · pre-printed"], ["Design", "Najdi · Diriyah"], ["Cards", String(CARDS)], ["Delivery", "3 business days"]],
        name: "Hurr Business · Najdi", type: "Physical · pre-printed", sum: "Order total", fee: `Issuance fee (${CARDS} cards)`, paid: "Paid from", action: "Confirm and pay", agree: "I agree to the card terms and fees.",
        bar: "Order cards", doneTitle: "Order placed", done: "The 12 cards arrive in 3 business days.", go: "Track order",
      },
      request: {
        crumbs: ["Cards", "Request a card"], steps: ["Card type", "Limit", "Review"], title: "Review request", note: "Sara Al-Qahtani approves this request.",
        facts: "Card details", rows: [["Holder", "Lina Nasser"], ["Type", "Virtual · Visa Business"], ["Categories", "Travel, software, ads"], ["Purpose", "Marketing campaigns"]], limit: "Monthly limit", action: "Submit request",
        next: ["Sara Al-Qahtani approves the request", "Hala creates the virtual card", "Lina Nasser adds it to a phone wallet"],
        bar: "Request a card", doneTitle: "Waiting for approval", done: "Sara Al-Qahtani has been asked to approve this card.", go: "Back to cards",
      },
      invite: {
        crumbs: ["Users", "Invite new user"], steps: ["User details", "Permissions", "Summary"], title: "Review invite", note: "Lina will get an invite to join Khamis Arabia Trading.",
        facts: "User details", rows: [["Full name", "Lina Nasser"], ["National ID or Iqama", "1098 •••• 12", "mono"], ["Mobile number", "+966 50 333 1212", "mono"], ["Email", "lina@khamis.sa"]],
        permissions: "Permissions", on: "Selected", off: "Not selected", list: [["Internal transfers", true], ["Local transfers", true], ["SADAD", true], ["POS", false], ["Users", false]], action: "Send invite",
        next: ["Lina gets an SMS with a link", "Lina confirms her identity with Nafath", "Access starts"],
        doneTitle: "Invite sent", done: "Lina has 7 days to accept it.", go: "Back to team",
      },
    },
    ar: {
      to: "إلى", bank: "البنك", iban: "الآيبان", from: "من", purpose: "الغرض", arrives: "الوصول", amount: "المبلغ", vat: "ضريبة القيمة المضافة (15%)", total: "الإجمالي", reference: "الرقم المرجعي",
      supplier: "شركة المراعي للتوريد", bankName: "مصرف الراجحي", account: "الحساب الرئيسي \u200e•• 7519", supply: "دفعة مورّد", soon: "خلال دقائق", later: "بعد الموافقة",
      date: "19 أكتوبر 2026، 12:41", approver: "فيصل أ.",
      terms: ["بالضغط على «", "»، فإنك توافق على ", "شروط الخدمة", " وتؤكد أنك قرأت ", "سياسة الخصوصية", "."],
      next: "ماذا يحدث بعد ذلك", cancel: "إلغاء",
      transfer: {
        crumbs: ["التحويلات", "تحويل جديد"], steps: ["المستفيد", "المبلغ", "المراجعة"], title: "مراجعة التحويل", note: "تحقق من البيانات. لا يمكن إلغاء التحويل بعد إرساله.",
        facts: "بيانات التحويل", sum: "الإجمالي", fee: "رسوم التحويل", action: "إرسال",
        bar: "التحويل",
      },
      approval: {
        note: "يوافق فيصل أ. على هذا التحويل قبل إرساله.", action: "إرسال للموافقة",
        next: ["يوافق فيصل أ. على التحويل", "ترسله هلا إلى مصرف الراجحي", "يصل إلى المراعي خلال دقائق"],
        alert: ["هذا التحويل يحتاج موافقة", "يُرسل فور موافقة فيصل أ."],
      },
      cards: {
        crumbs: ["البطاقات", "طلب بطاقات"], steps: ["نوع البطاقة", "التصميم", "المراجعة"], title: "مراجعة الطلب", note: "تُطبع البطاقات فور الدفع.",
        facts: "بيانات البطاقة", rows: [["البطاقة", "حُر للأعمال · نجدي"], ["النوع", "فعلية · مطبوعة مسبقاً"], ["التصميم", "الشرفات النجدية · الدرعية"], ["عدد البطاقات", String(CARDS)], ["التوصيل", "3 أيام عمل"]],
        name: "حُر للأعمال · نجدي", type: "فعلية · مطبوعة مسبقاً", sum: "إجمالي الطلب", fee: `رسوم الإصدار (${CARDS} بطاقة)`, paid: "الدفع من", action: "تأكيد ودفع", agree: "أوافق على شروط البطاقة والرسوم.",
        bar: "طلب بطاقات", doneTitle: "تم الطلب", done: "تصل 12 بطاقة خلال 3 أيام عمل.", go: "تتبع الطلب",
      },
      request: {
        crumbs: ["البطاقات", "طلب بطاقة"], steps: ["نوع البطاقة", "الحد", "المراجعة"], title: "مراجعة الطلب", note: "توافق سارة القحطاني على هذا الطلب.",
        facts: "بيانات البطاقة", rows: [["حامل البطاقة", "لينا ناصر"], ["النوع", "افتراضية · فيزا أعمال"], ["الفئات", "سفر، برمجيات، إعلانات"], ["الغرض", "الحملات التسويقية"]], limit: "الحد الشهري", action: "إرسال الطلب",
        next: ["توافق سارة القحطاني على الطلب", "تُصدر هلا البطاقة الافتراضية", "تضيفها لينا ناصر إلى محفظة الجوال"],
        bar: "طلب بطاقة", doneTitle: "بانتظار الموافقة", done: "طُلب من سارة القحطاني الموافقة على هذه البطاقة.", go: "العودة إلى البطاقات",
      },
      invite: {
        crumbs: ["المستخدمون", "دعوة مستخدم"], steps: ["بيانات المستخدم", "الصلاحيات", "الملخص"], title: "مراجعة الدعوة", note: "ستصل إلى لينا دعوة للانضمام إلى خميس العربية للتجارة.",
        facts: "بيانات المستخدم", rows: [["الاسم الكامل", "لينا ناصر"], ["رقم الهوية أو الإقامة", "1098 •••• 12", "mono"], ["رقم الجوال", "+966 50 333 1212", "mono"], ["البريد الإلكتروني", "lina@khamis.sa"]],
        permissions: "الصلاحيات", on: "محددة", off: "غير محددة", list: [["التحويلات الداخلية", true], ["التحويلات المحلية", true], ["سداد", true], ["نقاط البيع", false], ["المستخدمون", false]], action: "إرسال الدعوة",
        next: ["تصل إلى لينا رسالة نصية فيها رابط", "تؤكد لينا هويتها عبر نفاذ", "يبدأ الوصول إلى الحساب"],
        doneTitle: "أُرسلت الدعوة", done: "أمام لينا 7 أيام لقبولها.", go: "العودة إلى الفريق",
      },
    },
  };

  const EXAMPLES = [["transfer", "Transfer"], ["approval", "Needs approval"], ["cards", "Card order"], ["request", "Card request"], ["invite", "Invite"]];
  const STEPS = { review: "Review", confirm: "Code", done: "Done" };
  const isTransfer = (id) => id === "transfer" || id === "approval";
  const amountOf = (id) => (id === "approval" ? APPROVE : SEND);
  const examplesOf = (platform) => (platform === "web" ? EXAMPLES : EXAMPLES.filter(([id]) => id !== "invite"));
  const stepsOf = (platform, id) => (platform === "web" && isTransfer(id) ? ["review", "confirm", "done"] : ["review", "done"]);
  /* Needs approval is the same transfer with its own notes. */
  const copyOf = (lang, id) => (id === "approval" ? { ...T[lang].transfer, ...T[lang].approval } : T[lang][id]);

  /* ---------- The parts ---------- */

  function box(title, ...nodes) {
    const node = el("section", "sc-box");
    node.append(el("h5", "sc-box-title", title), ...nodes);
    return node;
  }

  const details = (list) => window.createDetails(list);

  function factRows(lang, id) {
    const t = T[lang];
    if (isTransfer(id)) {
      return [
        { label: t.to, value: t.supplier },
        { label: t.bank, value: t.bankName },
        { label: t.iban, value: "SA44 •••• 8812", style: "mono" },
        { label: t.from, value: t.account },
        { label: t.purpose, value: t.supply },
        { label: t.arrives, value: id === "approval" ? t.later : t.soon },
      ];
    }
    const own = copyOf(lang, id);
    const list = own.rows.map(([label, value, style]) => ({ label, value, style }));
    if (id === "request") list.splice(2, 0, { label: own.limit, value: CARD_LIMIT, style: "amount" });
    return list;
  }

  function sumRows(lang, id) {
    const t = T[lang];
    if (id === "cards") {
      return [
        { label: t.cards.fee, value: ISSUE, style: "amount" },
        { label: t.vat, value: VAT, style: "amount" },
        { label: t.total, value: ISSUE + VAT, style: "total" },
      ];
    }
    return [
      { label: t.amount, value: amountOf(id), style: "amount" },
      { label: t.transfer.fee, value: 0, style: "amount" },
      { label: t.vat, value: 0, style: "amount" },
      { label: t.total, value: amountOf(id), style: "total" },
    ];
  }

  function permissions(lang) {
    const t = T[lang].invite;
    const list = el("dl", "list-details");
    t.list.forEach(([label, on]) => {
      const row = el("div", "list-detail");
      const value = el("dd", "list-detail-value");
      value.append(badge({ label: on ? t.on : t.off, tone: on ? "settled" : "cancelled", icon: true, size: "sm" }));
      row.append(el("dt", "list-detail-label", label), value);
      list.append(row);
    });
    return list;
  }

  const upcoming = (lang, id) => window.createProgressChecklist({
    lang, title: T[lang].next, showProgress: false,
    steps: copyOf(lang, id).next.map((title) => ({ title, status: "upcoming" })),
  });

  function nextBox(lang, id) {
    const node = el("section", "sc-box");
    node.dataset.kind = "next";
    node.append(upcoming(lang, id));
    return node;
  }

  function terms(lang, action) {
    const [start, middle, service, and, privacy, end] = T[lang].terms;
    const node = el("p", "sc-terms");
    const link = (label) => {
      const anchor = window.createLink({ label, href: "#summary-confirm" });
      anchor.addEventListener("click", (event) => event.preventDefault());
      return anchor;
    };
    node.append(start, action, middle, link(service), and, link(privacy), end);
    return node;
  }

  /* The button says what happens, and how much. */
  function mainButton(lang, id, onClick, size = "lg") {
    const own = copyOf(lang, id);
    const total = id === "transfer" ? SEND : undefined;
    const node = button(own.action, { size, ...(total ? { amount: total, amountLabel: lang === "ar" ? "ريال سعودي" : "Saudi riyals" } : {}) }, onClick);
    node.classList.add("sc-main");
    return node;
  }

  /* ---------- Web ---------- */

  const stepperOf = (lang, id) => {
    const { steps } = copyOf(lang, id);
    return window.createStepper({ steps, current: steps.length, lang, label: steps[steps.length - 1] });
  };

  /* Left: what it is. Right: what it costs, or what happens next, then the button. */
  function columns(lang, id, action) {
    const own = copyOf(lang, id);
    const start = el("div", "sc-column");
    const end = el("div", "sc-column");
    start.append(box(own.facts, details(factRows(lang, id))));
    if (id === "invite") start.append(box(own.permissions, permissions(lang)));
    if (isTransfer(id) || id === "cards") {
      const sum = box(own.sum, details(sumRows(lang, id)));
      sum.dataset.kind = "sum";
      if (id !== "approval") sum.append(terms(lang, own.action));
      end.append(sum);
    }
    if (own.next) {
      const next = nextBox(lang, id);
      next.append(terms(lang, own.action));
      end.append(next);
    }
    if (action) {
      const foot = el("div", "scr-flow-next");
      foot.append(action);
      end.append(foot);
    }
    const node = el("div", "sc-columns");
    node.append(start, end);
    return node;
  }

  function webReview(id, { lang, theme, go, dialog }) {
    const own = copyOf(lang, id);
    const next = () => go(isTransfer(id) ? "confirm" : "done");
    const root = flow({ lang, theme, width: "two", crumbs: own.crumbs, stepper: stepperOf(lang, id), title: own.title, note: own.note, body: [columns(lang, id, mainButton(lang, id, next))] });
    if (dialog) root.append(dialog);
    return root;
  }

  function confirmDialog(id, { lang, go, step }) {
    const t = T[lang];
    return window.createConfirmDialog({
      lang, contained: true, open: true, step, recipient: t.supplier, from: t.account, purpose: t.supply,
      amount: amountOf(id), fee: 0, limit: LIMIT, approver: t.approver, match: CODE,
      onCancel: () => go("review"), onConfirm: () => go("done"),
    });
  }

  function webDone(id, { lang, theme, go, state }) {
    const own = copyOf(lang, id);
    const active = isTransfer(id) ? "transfers" : id === "invite" ? "team" : "cards";
    const body = el("div", "sc-done");
    body.append(...doneParts(id, { lang, platform: "web", go, state }));
    return web({ lang, theme, active, background: "canvas", body: [pageHeader({ lang, crumbs: own.crumbs, title: own.title === own.facts ? own.facts : own.bar || own.crumbs[1] }), body] });
  }

  function receipt(id, { lang, platform, state, onConfirm }) {
    const t = T[lang];
    return window.createReceiptCard({ lang, platform, state, amount: amountOf(id), recipient: t.supplier, bank: t.bankName, iban: "SA44 •••• 8812", date: t.date, reference: "TRF-88213", fee: 0, onConfirm });
  }

  /* What the person sees after it: a receipt, who approves next, or what was ordered. */
  function doneParts(id, { lang, platform, go, state = "success" }) {
    const t = T[lang];
    if (id === "transfer") return [receipt(id, { lang, platform, state })];
    if (id === "approval") return [card(window.createWaitingApproval({ lang, approver: t.approver, amount: APPROVE, onBack: () => go("review") }))];
    const own = copyOf(lang, id);
    const list = {
      cards: () => [...factRows(lang, id).slice(0, 1), { label: own.paid, value: t.account }, { label: t.reference, value: "CRD-1046", style: "mono" }, { label: t.total, value: ISSUE + VAT, style: "total" }],
      request: () => [...factRows(lang, id).slice(0, 3), { label: t.reference, value: "CRD-1044", style: "mono" }],
      invite: () => factRows(lang, id).filter((row, index) => index !== 1),
    }[id]();
    return [card(
      window.createResultHero({ lang, tone: id === "request" ? "info" : "success", title: own.doneTitle, body: own.done }),
      details(list),
      button(own.go, { variant: "secondary", block: true }, () => go("review")),
    )];
  }

  /* ---------- App ---------- */

  function appReview(id, { lang, theme, platform, go }) {
    const own = copyOf(lang, id);
    const common = { lang, theme, platform, background: "canvas", bar: { type: "standard", title: own.title } };
    if (isTransfer(id)) {
      const body = [receipt(id, { lang, platform, state: "review", onConfirm: () => go("done") })];
      if (id === "approval") body.push(window.createFeedback({ kind: "alert", tone: "info", style: "subtle", title: own.alert[0], description: own.alert[1] }));
      return phone({ ...common, body });
    }
    const bar = actionBar({ actions: [mainButton(lang, id, () => go("done"), "md")] });
    if (id === "cards") {
      const t = T[lang];
      bar.prepend(window.createChoice({ kind: "checkbox", label: own.agree }));
      return phone({ ...common, footer: [bar], body: [window.createCardOfferSummary({
        lang, product: "hurr-najdi", name: own.name, type: own.type, facts: own.rows.slice(2),
        fees: [{ label: own.fee, amount: ISSUE }, { label: t.vat, amount: VAT }],
      })] });
    }
    return phone({ ...common, footer: [bar], body: [
      card(el("h5", "scr-section", own.facts), details(factRows(lang, id))),
      card(upcoming(lang, id)),
    ] });
  }

  function appDone(id, { lang, theme, platform, go, state }) {
    return phone({ lang, theme, platform, background: "canvas", bar: { type: "modal", title: copyOf(lang, id).bar }, body: doneParts(id, { lang, platform, go, state }) });
  }

  const appScreen = (step, id, options) => (step === "done" ? appDone : appReview)(id, options);

  function webScreen(step, id, options) {
    if (step === "done") return webDone(id, options);
    return webReview(id, { ...options, dialog: step === "confirm" ? confirmDialog(id, { ...options, step: "verify" }) : undefined });
  }

  /* The web page in the browser of a phone. */
  function browser(id, { lang, theme }) {
    const own = copyOf(lang, id);
    return flowPhone({ lang, theme, stepper: stepperOf(lang, id), title: own.title, note: own.note, body: [columns(lang, id)], action: mainButton(lang, id) });
  }

  /* ---------- Page ---------- */

  const now = () => (["ios", "android"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "web");
  const state = { platform: now(), example: "transfer", step: "review", lang: "en", theme: scroll?.dataset.theme === "dark" ? "dark" : "light" };
  const still = () => {};

  const label = () => copyOf("en", state.example);
  const quote = (text) => JSON.stringify(text);
  const rowCode = (list, indent) => list.map(({ label: name, value, style }) => `${indent}{ label: ${quote(name)}, value: ${typeof value === "number" ? value : quote(value)}${style ? `, style: ${quote(style)}` : ""} },`);

  const WEB = {
    review: () => [
      "const facts = createDetails([",
      ...rowCode(factRows("en", state.example), "  "),
      "]);",
      ...(isTransfer(state.example) || state.example === "cards" ? ["const total = createDetails([", ...rowCode(sumRows("en", state.example), "  "), "]);"] : []),
      ...(label().next ? [
        "const next = createProgressChecklist({",
        `  title: "What happens next",`,
        "  showProgress: false,",
        "  steps: [",
        ...label().next.map((title) => `    { title: ${quote(title)}, status: "upcoming" },`),
        "  ],",
        "});",
      ] : []),
      "",
      "const submit = createButton({",
      `  label: ${quote(label().action)},`,
      ...(state.example === "transfer" ? [`  amount: ${SEND},`] : []),
      `  size: "lg",`,
      "});",
      `submit.addEventListener("click", ${isTransfer(state.example) ? "openConfirm" : "submitOnce"});`,
    ],
    confirm: () => [
      "const dialog = createConfirmDialog({",
      "  contained: false,",
      "  open: false,",
      `  recipient: "Almarai Supply Co.",`,
      `  from: "Main account •• 7519",`,
      `  purpose: "Supplier payment",`,
      `  amount: ${amountOf(state.example)},`,
      "  fee: 0,",
      `  limit: ${LIMIT},`,
      `  approver: "Faisal A.",`,
      "  onConfirm: async (root, code) => {",
      "    const result = await sendTransfer(code);",
      "    if (result.ok) openReceipt(result.id);",
      `    else root.showCodeError("Wrong code. Check it and try again.");`,
      "  },",
      "});",
      "",
      "document.body.append(dialog);",
      "dialog.setOpen(true);",
    ],
    done: () => {
      if (state.example === "transfer") {
        return ["createReceiptCard({", `  state: "success",`, `  amount: ${SEND},`, `  recipient: "Almarai Supply Co.",`, `  bank: "Al Rajhi Bank",`, `  iban: "SA44 •••• 8812",`, `  date: "19 Oct 2026, 12:41",`, `  reference: "TRF-88213",`, "  fee: 0,", "});"];
      }
      if (state.example === "approval") return ["createWaitingApproval({", `  approver: "Faisal A.",`, `  amount: ${APPROVE},`, "  onBack: openTransfers,", "});"];
      return ["createResultHero({", `  tone: "${state.example === "request" ? "info" : "success"}",`, `  title: ${quote(label().doneTitle)},`, `  body: ${quote(label().done)},`, "});"];
    },
  };

  const IOS = {
    review: () => (isTransfer(state.example) ? [
      "ScrollView {",
      "    HalaReceiptCard(transfer: transfer) {",
      "        // Asks for Face ID or Touch ID. See Confirm & auth.",
      "        BiometricConfirmButton(onConfirmed: send, onUsePIN: askForPIN)",
      "    }",
      "    .padding(16)",
      "}",
      `.navigationTitle("Review transfer")`,
      ".navigationBarTitleDisplayMode(.inline)",
    ] : [
      "ScrollView {",
      "    VStack(spacing: 24) {",
      ...(state.example === "cards" ? ["        HalaCardOfferSummary(order)"] : ["        HalaDetails(request.facts)", `        HalaProgressChecklist(title: "What happens next", steps: request.nextSteps)`]),
      "    }",
      "    .padding(16)",
      "}",
      `.navigationTitle(${quote(label().title)})`,
      ".navigationBarTitleDisplayMode(.inline)",
      ".safeAreaInset(edge: .bottom) {",
      `    Button(${quote(label().action)}, action: submit)`,
      "        .disabled(isSending)",
      "}",
    ]),
    done: () => [
      `// Shown in place of the review, so “back” can never send it again.`,
      "NavigationStack {",
      "    ScrollView {",
      `        ${{ transfer: "HalaReceiptCard(transfer: transfer)", approval: "WaitingForApproval(transfer: transfer)" }[state.example] || `HalaResultHero(tone: ${state.example === "request" ? ".info" : ".success"}, title: ${quote(label().doneTitle)}, message: ${quote(label().done)})`}`,
      "            .padding(16)",
      "    }",
      "    .toolbar {",
      "        ToolbarItem(placement: .cancellationAction) {",
      `            Button("Close", systemImage: "xmark", action: close)`,
      "        }",
      "    }",
      "}",
    ],
  };

  const ANDROID = {
    review: () => (isTransfer(state.example) ? [
      "HalaReceiptCard(transfer) {",
      "    // Asks with BiometricPrompt. See Confirm & auth.",
      "    BiometricConfirmButton(onConfirmed = onSend, onUsePin = onAskPin)",
      "}",
    ] : [
      "Scaffold(",
      "    bottomBar = {",
      "        BottomAppBar {",
      "            Button(",
      "                onClick = onSubmit,",
      "                enabled = !isSending,",
      "                modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),",
      "            ) {",
      `                Text(stringResource(R.string.${{ cards: "confirm_and_pay", request: "submit_request" }[state.example] || "send_invite"}))`,
      "            }",
      "        }",
      "    },",
      ") { innerPadding ->",
      "    Column(",
      "        modifier = Modifier",
      "            .padding(innerPadding)",
      "            .verticalScroll(rememberScrollState())",
      "            .padding(16.dp),",
      "        verticalArrangement = Arrangement.spacedBy(24.dp),",
      "    ) {",
      ...(state.example === "cards" ? ["        HalaCardOfferSummary(order)"] : ["        HalaDetails(request.facts)", "        HalaProgressChecklist(", "            title = stringResource(R.string.what_happens_next),", "            steps = request.nextSteps,", "        )"]),
      "    }",
      "}",
    ]),
    done: () => [
      "// The nested graph that holds every step of the flow.",
      "@Serializable object SendFlow",
      "@Serializable data class Done(val id: String)",
      "",
      "navController.navigate(Done(id)) {",
      `    // “Back” leaves the flow. It never opens a review that was already sent.`,
      "    popUpTo<SendFlow> { inclusive = true }",
      "}",
    ],
  };
  /* The apps have no code step, so Code there shows the review. */
  const snippets = () => Object.fromEntries(Object.entries({ web: WEB, ios: IOS, android: ANDROID }).map(([platform, steps]) => [platform, (steps[state.step] || steps.review)().join("\n")]));
  const codeNotes = {
    web: "Turn the button off after the first press, and let the server refuse the same request twice.",
    ios: "The Hala names are suggested until the iOS library is ready.",
    android: "The Hala names are suggested until the Android library is ready.",
  };

  screens.samples["summary-confirm"] = (view) => {
    const options = { ...view, go: () => {} };
    return view.platform === "web" ? fit(webScreen("review", "transfer", options), 1240) : appScreen("review", "transfer", options);
  };

  /* The screen that shows the receipt at work, on its own page. */
  screens.examples.transfer = (view) => (view.platform === "web" ? webDone : appDone)("transfer", { go: still, ...view });
  screens.examples.confirm = ({ step = "review", example = "transfer", go = still, ...view }) => (view.platform === "web" ? webScreen : appScreen)(step, example, { go, ...view });

  build({
    page: "summary-confirm",
    group: ["Patterns", "#card"],
    title: "Summary and confirmation",
    updated: "24 Dec 2026",
    lede: "The last check before money moves or a request is sent.",
    figma: `${FIGMA_FILE}?node-id=6977-93430`,
    source: `${REPO}/documentation/summary-confirm.js`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw(focus) {
        const isWeb = state.platform === "web";
        if (!isWeb && state.example === "invite") Object.assign(state, { example: "transfer", step: "review" });
        const steps = stepsOf(state.platform, state.example);
        if (!steps.includes(state.step)) state.step = "review";
        api.props.replaceChildren();
        choose(api.props, "Example", examplesOf(state.platform), state.example, (value) => { Object.assign(state, { example: value, step: "review" }); draw(); });
        choose(api.props, "Step", steps.map((id) => [id, STEPS[id]]), state.step, (value) => { state.step = value; draw(); });

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(
          segment("Platform", [["web", "Web"], ["ios", "iOS"], ["android", "Android"]], state.platform, (value) => { state.platform = value; codeTab.setPlatform(value); draw(); }),
          segment("Language", [["en", "English"], ["ar", "العربية"]], state.lang, (value) => { state.lang = value; draw(); }),
          segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => { state.theme = value; draw(); }),
        );
        bar.append(tools);
        /* A press inside the example moves on, and the focus goes with it. */
        const options = { ...state, go: (step) => { state.step = step; draw(true); } };
        const screen = isWeb ? webScreen(state.step, state.example, options) : appScreen(state.step, state.example, options);
        const facts = el("dl", "ty-facts sp-facts");
        const pairs = isWeb && state.step === "done" ? [["Background", code("background/canvas")], ["Width", "500"]]
          : isWeb ? [["Background", code("Gradient/Haze")], ["Width", "Two columns of 500"]]
            : [["Background", code("background/canvas")], ["Width", "Full width"]];
        pairs.forEach(([term, value]) => {
          const fact = el("div");
          const dd = el("dd");
          if (value.code) dd.append(el("code", "", value.text));
          else dd.textContent = value;
          fact.append(el("dt", "", term), dd);
          facts.append(fact);
        });
        const paths = { cards: "cards/order", request: "cards/request", invite: "team/invite" };
        const shot = screens.pattern(api, {
          bar, facts, screen, key: `${state.platform}/${state.example}/${state.step}`,
          address: `business.hala.com/${paths[state.example] || (state.step === "done" ? "transfers/TRF-88213" : "transfers/new")}`,
          ...(isWeb && state.step === "confirm" ? { find: ".ca-dialog" } : {}),
        });
        codeTab.refresh();
        if (!focus) return;
        const target = shot.querySelector({ confirm: ".ca-dialog", done: ".ca-hero-title, .br-receipt-title" }[state.step] || ".sc-main, .br-receipt .button") || screen;
        if (target.tagName !== "BUTTON") target.tabIndex = -1;
        target.focus({ preventScroll: true });
      }

      /* Overview */
      const modes = { theme: state.theme, platform: state.platform };
      const live = [];
      const app = () => (modes.platform === "android" ? "android" : "ios");
      const wide = (id, title, sub, make, at = 1240) => {
        const block = withId(id, section(title, sub));
        const host = el("div", "sc-stack");
        live.push(() => host.replaceChildren(...["en", "ar"].map((lang) => fit(make(lang), at))));
        block.append(host);
        return block;
      };
      const phones = (id, title, sub, draws) => {
        const block = withId(id, section(title, sub));
        const host = el("div", "ft-phones");
        live.push(() => host.replaceChildren(...["en", "ar"].flatMap((lang) => draws.map((make) => {
          const cell = el("div", "ft-phone");
          cell.append(make({ lang, theme: modes.theme, platform: app(), go: still }));
          return cell;
        }))));
        block.append(host);
        return block;
      };

      const both = (make) => ["en", "ar"].map((lang) => {
        const node = scope(el("div", "sc-part"), lang);
        node.append(make(lang));
        return node;
      });
      const parts = withId("sc-anatomy", section("The parts", "Always in this order."));
      parts.append(lines([
        ["Title", "What is checked, and one line about it.", ...both((lang) => {
          const words = el("div", "scr-flow-words");
          words.append(el("h4", "", T[lang].transfer.title), el("p", "", T[lang].transfer.note));
          return words;
        })],
        ["Details", "Only what helps to spot a mistake.", ...both((lang) => box(T[lang].transfer.facts, details(factRows(lang, "transfer").slice(0, 4))))],
        ["Total", "The fee, the VAT on it, then the total.", ...both((lang) => { const node = box(T[lang].cards.sum, details(sumRows(lang, "cards"))); node.dataset.kind = "sum"; return node; })],
        ["What happens next", "When it does not end with the button.", ...both((lang) => nextBox(lang, "request"))],
        ["Terms", "One small line above the button.", ...both((lang) => terms(lang, T[lang].cards.action))],
        ["Main button", "A verb that says what will happen.", ...both((lang) => mainButton(lang, "transfer"))],
      ]));

      const list = withId("sc-rules", section("Do and don't", "What makes the last check worth reading."));
      list.append(doDont(
        ["Say on the button what happens, and how much.", mainButton("en", "transfer")],
        ["Write only “OK” or “Confirm” on it.", button("OK", { size: "lg" })],
      ), dos([
        [true, "Show the fee, the VAT and the total before the button."],
        [false, "Send money straight from the form."],
        [true, "Say who approves and when it arrives, before the person confirms."],
        [false, "Let the person who asked approve their own request."],
        [true, "Hide most of an IBAN or card number, and show it all only on request."],
        [false, "Put the code on the page itself. It belongs in the Confirm dialog."],
        [true, "End with a receipt, or with who approves next."],
        [false, "Open a dialog only to say that it worked."],
        [true, "Let the person go back and change one thing without losing the rest."],
        [false, "Colour a normal amount red. Red means a problem."],
      ]));

      panes.overview.append(
        parts,
        wide("sc-web", "Review on the web", "The details at the start. The cost and the button at the end.", (lang) => webReview("cards", { lang, theme: modes.theme, go: still })),
        wide("sc-confirm", "Confirm with a code", "Only when money leaves the account. The page stays behind the dialog.", (lang) => webReview("approval", { lang, theme: modes.theme, go: still, dialog: confirmDialog("approval", { lang, go: still, step: "verify" }) })),
        phones("sc-browser", "Web on a phone", "One column. The button stays in view.", ["transfer", "cards", "request", "invite"].map((id) => (options) => browser(id, options))),
        phones("sc-mobile", "Review in the app", "A transfer is confirmed here with the face or the finger. There is no code.", ["transfer", "approval", "cards", "request"].map((id) => (options) => appReview(id, options))),
        phones("sc-after", "After it", "A receipt when it is done. Who approves next when it is not.", ["transfer", "approval", "cards", "request"].map((id) => (options) => appDone(id, options))),
        list,
      );

      /* Usage */
      const choices = withId("sc-variants", section("What each page shows", ""));
      choices.append(table(["Page", "Shown big", "Button", "After it"], [
        ["Transfer", "The total", "Send, with the total", "The receipt"],
        ["Transfer that needs approval", "The total", "Send for approval", "Who approves next"],
        ["Order", "The order total", "Confirm and pay", "What was ordered and when it arrives"],
        ["Request", "Nothing. The limit is one of the details", "Submit request", "Who approves next"],
        ["Invite", "Nothing", "Send invite", "How long the invite is open"],
      ]));
      panes.usage.replaceChildren(
        withId("sc-when", rows("When to use it", "", [
          ["This page", "At the end of a flow with more than one step, before money moves or something is sent."],
          ["Only the Confirm dialog", "For one action from a list or a card, such as freezing a card."],
          ["Only a toast", "When the action is small and easy to undo."],
        ])),
        choices,
        withId("sc-platforms", rows("How to confirm", "", [
          ["Web", "The button opens the Confirm dialog, then a 6-digit code. Escape closes it and nothing is sent."],
          ["iOS", "Face ID or Touch ID on the same screen. The PIN is the other way."],
          ["Android", "The fingerprint prompt of the system on the same screen. The PIN is the other way."],
          ["Orders, requests and invites", "The button is enough, unless the risk is high. A new admin or a higher limit needs a code too."],
        ])),
        rows("What to write", "", [
          ["Title", "“Review” and the thing: Review transfer, Review order."],
          ["Line under it", "The one fact that is easy to miss, such as “A sent transfer cannot be cancelled”."],
          ["Button", "The same verb everywhere: on the page, in the dialog and in the message after it."],
          ["What happens next", "Three short steps. Name the person who acts."],
        ]),
      );

      /* Code */
      const codeSection = section("Code", "The example and the step chosen above.");
      codeSection.append(codeTab);
      panes.code.append(codeSection);

      /* Specs */
      const layout = section("Layout", "");
      layout.append(table(["Part", "Web", "Phone"], [
        ["Columns", "Two of 500, 56 between them", "One, full width"],
        ["Between the title and the line", "12", "12"],
        ["Between the cards", "24", "24"],
        ["Card corner", code("radius/20"), code("radius/20")],
        ["A row", "16 at the top, the bottom and the sides", "16 at the top, the bottom and the sides"],
        ["Main button", "210 wide, 52 tall, at the end", "Full width. 52 tall on the web, 44 in the bottom bar of the app"],
      ]));
      const looks = section("Colours and text", "");
      looks.append(table(["Part", "Token or style"], [
        ["Page, web", code("background/primary, Gradient/Haze")],
        ["Page, app", code("background/canvas")],
        ["Card, web", code("background/sunken")],
        ["Card, app", code("background/primary")],
        ["Title", code("Title/XLarge")],
        ["Card title", code("Body/Medium")],
        ["Title of the total", code("Title/Medium")],
        ["Terms", code("Caption/Regular")],
        ["Line between rows", code("border/quiet")],
      ]));
      const used = section("Made from", "");
      used.append(table(["Part", "Component"], [
        ["Rows and total", "Detail row"],
        ["What happens next", "Progress checklist, without the count and the bar"],
        ["Review and receipt in the app", "Receipt card"],
        ["Card order in the app", "Card offer summary"],
        ["Code", "Confirm dialog"],
        ["After it", "Receipt card, Result hero or Waiting for approval"],
      ]));
      panes.specs.append(layout, looks, used);

      /* Accessibility */
      const ringed = mainButton("en", "transfer");
      ringed.classList.add("sc-ax-focus");
      const dialog = confirmDialog("transfer", { lang: "en", go: still, step: "review" }).querySelector(".ca-dialog");
      dialog.inert = true;
      const after = card(window.createResultHero({ tone: "info", title: T.en.request.doneTitle, body: T.en.request.done }));
      const wrong = window.createOtp({ value: "482910", match: CODE, countdown: 40, wrong: "Wrong code. Check it and try again." });
      wrong.querySelector("input").dispatchEvent(new Event("input"));
      const allowed = (on) => badge({ label: on ? T.en.invite.on : T.en.invite.off, tone: on ? "settled" : "cancelled", icon: true, size: "sm" });
      const inks = [["Label", "--text-secondary", "--background-sunken", "Bank"], ["Value", "--text-primary", "--background-sunken", "Al Rajhi"], ["Selected", "--status-success-text", "--status-success-tint", "Selected"], ["Not selected", "--text-secondary", "--background-subtle", "Not selected"]];
      panes.accessibility.append(access("What a review must do for everyone.", [
        ["Rows", "Each value is read with its label.",
          [[panel(details(factRows("en", "transfer").slice(0, 3))), "Screen readers say", `“${T.en.bank}, ${T.en.bankName}”`]], { stack: true }],
        ["Main button", "Read with the amount, so a person who cannot see the screen knows what will be sent.",
          [[mainButton("en", "transfer"), "Accessible name", "“Send 3,500.00 Saudi riyals”"]], { stack: true }],
        ["Confirm dialog", "The focus moves into it and stays there. When it closes, the focus goes back to the button.",
          [[dialog, "Escape", "Closes it, nothing is sent"]], { stack: true }],
        ["After it", "The focus goes to the new title, so the result is read at once.",
          [[after, "Read first", `“${T.en.request.doneTitle}”`]], { stack: true }],
        ["Permissions", "The words “Selected” and “Not selected” and the icon say it, not only the colour.",
          [[allowed(true), "Allowed", "Green, with a check"], [allowed(false), "Not allowed", "Grey, with a cross"]]],
        ["Focus (web)", "Tab reaches the links, then the main button. The focus ring is always visible.",
          [[ringed, "Focus ring", "2 px, always visible"]], { stack: true }],
        ["Wrong code", "The reason is written under the code and read at once. After Confirm, the focus goes back to the first digit.",
          [[wrong, "Not only red", "Words say what to do"]], { stack: true }],
        ["Arabic", "The labels start from the right. IBANs, amounts and references stay left to right.",
          [[arabic(panel(details([...factRows("ar", "transfer").slice(1, 3), { label: T.ar.reference, value: "TRF-88213", style: "mono" }, sumRows("ar", "transfer").at(-1)]))), "العربية", "Latin digits, left to right"]], { stack: true }],
        ["Contrast", "The small words on their own fills, measured from the tokens. Words need 4.5 : 1.",
          ["light", "dark"].flatMap((theme) => inks.map(([name, ink, fill, sample]) =>
            contrast({ text: ink, fill, theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample }))),
          { wide: true, columns: 4 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const entries = el("div", "studio-log");
      [
        ["Docs", "The web example is now one big window, 1440 by 900, under the options. The step Code shows the six boxes.", "2026-12-24"],
        ["Docs", "On the web on a phone, the main button has its own bar at the bottom and no longer covers the content.", "2026-12-24"],
        ["Docs", "Accessibility is now a set of cards with real parts, and there is a drawn do and don't.", "2026-12-24"],
        ["Docs", "The example card is Hurr Business, Najdi design, like the Order card screens in Figma.", "2026-12-24"],
        ["Figma", "The page, its header and its cards now turn dark. On a phone the steps read “Step 3 of 3”, and the Arabic pages are complete."],
        ["Code", "The page behind a flow is background/primary in Dark, no longer black. Permission badges carry an icon, and the terms use text/primary."],
        ["Docs", "Page rebuilt from the Figma templates and the real components, now also in Arabic. The card order, the invite and the web page on a phone are new, and the approval limit is the one in Figma."],
      ].forEach(([where, text, date = "2026-12-23"]) => {
        const entry = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        entry.append(time, el("b", "", where), el("span", "", text));
        entries.append(entry);
      });
      log.append(entries);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        Object.assign(modes, { theme: state.theme, platform: state.platform });
        codeTab.setPlatform(state.platform);
        draw();
        live.forEach((paint) => paint());
      });
      draw();
      live.forEach((paint) => paint());
    },
  });
})();
