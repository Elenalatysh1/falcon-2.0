/* Fintech core docs page. Load after screens.js.
   One transfer from the first digit to the money arriving, built from the real components.
   The names, amounts and the approval limit are the ones in the Figma templates (Send money, Confirm transfer). */
(function () {
  const studio = window.halaStudio;
  const screens = window.halaScreens;
  if (!studio || !screens || !document.querySelector('[data-page="fintech"]')) return;
  const { build, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const { scope, pageHeader, actionBar, web, phone, fit } = screens;
  const badge = (options) => window.createBadge(options);
  const money = (value, options) => window.createAmount(value, options);
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");
  const code = (text) => ({ text, code: true });

  const BALANCE = 1284530.2;
  const LIMIT = 5000;
  /* More than the balance. */
  const OVER = 1520000;
  const CODE = "123456";
  const BANKS = {
    "05": ["Alinma Bank", "مصرف الإنماء"],
    10: ["Saudi National Bank", "البنك الأهلي السعودي"],
    15: ["Bank Albilad", "بنك البلاد"],
    20: ["Riyad Bank", "بنك الرياض"],
    30: ["Arab National Bank", "البنك العربي الوطني"],
    45: ["SAB", "البنك السعودي الأول"],
    55: ["Banque Saudi Fransi", "البنك السعودي الفرنسي"],
    60: ["Bank AlJazira", "بنك الجزيرة"],
    65: ["Saudi Investment Bank", "البنك السعودي للاستثمار"],
    80: ["Al Rajhi Bank", "مصرف الراجحي"],
  };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    /* "SAR 20,000" in the copy is drawn with the Riyal sign. */
    if (text != null) node.append(typeof text === "string" ? window.createMoneyText(text) : text);
    return node;
  }

  function button(label, extra = {}, onClick) {
    const node = window.createButton({ label, variant: "primary", size: "md", ...extra });
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }

  /* ---------- Copy ---------- */

  const T = {
    en: {
      crumbs: ["Home", "Transfers", "New transfer"], done: ["Home", "Transfers", "TRF-88213"],
      send: "Send money", note: "Pay a supplier or another business from your Hala account.",
      to: "To", find: "Search by name, IBAN or phone", supplier: "Almarai Supply Co.", bank: "Al Rajhi Bank",
      from: "From", account: "Main account •• 7519", fee: "Fee", vat: "VAT (15%)", total: "Total",
      arrives: "Arrives", soon: "Within minutes", later: "After approval", reference: "Reference",
      draft: "Changes stay a draft until you submit.", cancel: "Cancel", next: "Continue", approveNext: "Continue · needs approval", empty: "Enter an amount", over: "Not enough balance",
      review: "Review transfer", transfer: "Transfer", share: "Share receipt",
      people: [["Almarai", "AS", "SA44 •••• 8812 · Al Rajhi", 1], ["STC", "ST", "SA03 •••• 2210 · SNB", 2], ["Khamis", "KT", "SA61 •••• 0457 · Alinma", 3]],
      events: [["Created", "Mona Alharbi", "12:41"], ["Approved", "Faisal A.", "12:52"], ["Sent to the bank", "Via sarie", "12:53"], ["Received", "Almarai · Al Rajhi", "12:53"]],
      returned: "Returned", rejectedBy: "The bank could not accept it",
      heads: ["Waiting for Faisal to approve", "Approved. Sending to Al Rajhi Bank", "Sent. It arrives within minutes", "Almarai received it at 12:53"],
      headReturned: "Returned. The money is back in your account",
      nextEvent: "Next event", fail: "Return it", reset: "Start again",
      amountField: "Amount", available: "Available \uE100 1,284,530.20", approval: "Over \uE100 5,000.00 needs approval from Faisal A.", tooMuch: "This is more than your balance. Lower the amount or add money.",
      coming: "Sunday, 25 Oct", today: "Today",
      rows: [
        ["Al Baik · Olaya", "12:41 · mada •• 3301", 86.25, "in", "", "", "AB", 1],
        ["Nour Trading", "09:30 · Al Rajhi •• 6080", 25000, "out", "Pending", "pending", "NT"],
        ["Careem", "08:15 · Visa •• 2086", 38.5, "in", "Refunded", "neutral", "CA"],
        ["Amazon.sa", "07:52 · Visa •• 4417", 420, "declined", "Declined", "declined", "AM"],
      ],
      planned: ["Payroll · October", "42 employees · WPS", 186400, "out", "Scheduled", "scheduled", "PR", 5],
      alertNormal: "A sent transfer cannot be cancelled. Check the IBAN first.",
      alertApproval: ["This transfer needs approval", "It is sent as soon as Faisal A. approves."],
      alertOver: ["This is more than your balance", "Lower the amount to continue."],
      cases: ["Ready to send", "Needs approval", "Over the balance"], sendNow: "Send", sendApproval: "Send for approval",
      chain: "Approval", chainRule: ["Over ", ", Finance approves first, then the owner."],
      team: [["Omar Bakr", "Requested it", "09:30"], ["Sara Al-Qahtani", "Finance manager", "09:42"], ["Abdulaziz Ali", "Owner", ""], ["Hala", "Sends the transfer", ""]],
      teamSent: "Sent", teamStopped: "Not sent",
      chainStatus: ["1 of 2 approved", "Approved and sent", "Rejected"],
      hints: ["You are signed in as Abdulaziz.", "Omar and Sara were told. The transfer was sent at once.", "Omar was told why. He can edit it and send it again."],
      reject: "Reject", approve: "Approve", rejectedTitle: "Abdulaziz Ali rejected it", rejectedNote: "Please attach the signed invoice and send it again.",
      short: [["Transfer to Nour Trading", "Abdulaziz Ali is next", "1 of 2", "pending", "NT"], ["Card limit · Marketing", "Sara Al-Qahtani is next", "0 of 1", "pending", "CL", 3], ["Payroll · October", "Everyone approved", "2 of 2", "settled", "PR"]],
      otpTitle: "Enter the code", otpSent: "Sent by SMS to ", otpWrong: "Wrong code. Check it and try again.", otpDone: "Code verified", otpAsk: "Didn't get it?", otpAgain: "Resend code", otpIn: "Resend in",
      ways: [["sms", "SMS"], ["nafath", "Nafath"]], way: "Confirm with",
      nafath: "Approve it in the Nafath app", nafathNote: "Open Nafath on your phone and choose this number.", nafathDone: "Approved in Nafath", nafathDoneNote: "Your identity is confirmed. Sending the transfer now.",
      nafathLate: "The request expired", nafathLateNote: "Send a new request to try again.", nafathGo: "Approve in Nafath", nafathAgain: "Send a new request",
      iban: "IBAN", ibanDone: "Correct. The account name is checked next.", ibanCount: (n) => `${n} of 24 characters`, ibanBad: "This IBAN is not correct. Look for a wrong digit.", samples: ["Al Rajhi", "SNB", "Wrong digit", "Too short", "Clear"],
    },
    ar: {
      crumbs: ["الرئيسية", "التحويلات", "تحويل جديد"], done: ["الرئيسية", "التحويلات", "TRF-88213"],
      send: "إرسال الأموال", note: "ادفع لمورد أو منشأة أخرى من حسابك في هلا.",
      to: "إلى", find: "ابحث بالاسم أو الآيبان أو رقم الجوال", supplier: "شركة المراعي للتوريد", bank: "مصرف الراجحي",
      from: "من", account: "الحساب الرئيسي \u200e•• 7519", fee: "الرسوم", vat: "ضريبة القيمة المضافة (15%)", total: "الإجمالي",
      arrives: "الوصول", soon: "خلال دقائق", later: "بعد الموافقة", reference: "الرقم المرجعي",
      draft: "تبقى التغييرات مسودة حتى ترسلها.", cancel: "إلغاء", next: "متابعة", approveNext: "متابعة · تحتاج موافقة", empty: "أدخل المبلغ", over: "الرصيد لا يكفي",
      review: "مراجعة التحويل", transfer: "التحويل", share: "مشاركة الإيصال",
      people: [["المراعي", "م", "الراجحي · SA44 •••• 8812", 1], ["إس تي سي", "س", "الأهلي · SA03 •••• 2210", 2], ["خميس", "خ", "الإنماء · SA61 •••• 0457", 3]],
      events: [["أُنشئ", "منى الحربي", "12:41"], ["تمت الموافقة", "فيصل أ.", "12:52"], ["أُرسل إلى البنك", "عبر سريع", "12:53"], ["وصل", "المراعي · الراجحي", "12:53"]],
      returned: "أُعيد", rejectedBy: "لم يتمكن البنك من قبوله",
      heads: ["بانتظار موافقة فيصل", "تمت الموافقة. جارٍ الإرسال إلى مصرف الراجحي", "أُرسل. يصل خلال دقائق", "وصل إلى المراعي الساعة 12:53"],
      headReturned: "أُعيد التحويل. رجع المبلغ إلى حسابك",
      nextEvent: "الحدث التالي", fail: "إعادة التحويل", reset: "من البداية",
      amountField: "المبلغ", available: "المتاح \uE100 1,284,530.20", approval: "ما فوق \uE100 5,000.00 يحتاج موافقة فيصل أ.", tooMuch: "المبلغ أكبر من رصيدك. قلّل المبلغ أو أضف أموالاً.",
      coming: "الأحد، 25 أكتوبر", today: "اليوم",
      rows: [
        ["البيك · العليا", "12:41 · مدى \u200e•• 3301", 86.25, "in", "", "", "ب", 1],
        ["نور للتجارة", "09:30 · الراجحي \u200e•• 6080", 25000, "out", "معلّق", "pending", "ن"],
        ["كريم", "08:15 · فيزا \u200e•• 2086", 38.5, "in", "مُسترد", "neutral", "ك"],
        ["أمازون", "07:52 · فيزا \u200e•• 4417", 420, "declined", "مرفوض", "declined", "أ"],
      ],
      planned: ["الرواتب · أكتوبر", "42 موظفاً · حماية الأجور", 186400, "out", "مجدول", "scheduled", "ر", 5],
      alertNormal: "لا يمكن إلغاء التحويل بعد إرساله. تحقق من الآيبان أولاً.",
      alertApproval: ["هذا التحويل يحتاج موافقة", "يُرسل فور موافقة فيصل أ."],
      alertOver: ["المبلغ أكبر من رصيدك", "قلّل المبلغ للمتابعة."],
      cases: ["جاهز للإرسال", "يحتاج موافقة", "أكبر من الرصيد"], sendNow: "إرسال", sendApproval: "إرسال للموافقة",
      chain: "الموافقة", chainRule: ["ما فوق ", "، توافق المالية أولاً ثم المالك."],
      team: [["عمر بكر", "طلب التحويل", "09:30"], ["سارة القحطاني", "مديرة المالية", "09:42"], ["عبدالعزيز علي", "المالك", ""], ["هلا", "ترسل التحويل", ""]],
      teamSent: "أُرسل", teamStopped: "لم يُرسل",
      chainStatus: ["وافق 1 من 2", "تمت الموافقة والإرسال", "مرفوض"],
      hints: ["أنت مسجل باسم عبدالعزيز.", "وصل إشعار إلى عمر وسارة. أُرسل التحويل فوراً.", "وصل السبب إلى عمر. يمكنه التعديل والإرسال مرة أخرى."],
      reject: "رفض", approve: "موافقة", rejectedTitle: "رفض عبدالعزيز علي التحويل", rejectedNote: "أرفق الفاتورة الموقعة وأرسله مرة أخرى.",
      short: [["تحويل إلى نور للتجارة", "الدور على عبدالعزيز علي", "1 من 2", "pending", "ن"], ["حد البطاقة · التسويق", "الدور على سارة القحطاني", "0 من 1", "pending", "ح", 3], ["الرواتب · أكتوبر", "وافق الجميع", "2 من 2", "settled", "ر"]],
      otpTitle: "أدخل الرمز", otpSent: "أُرسل برسالة نصية إلى ", otpWrong: "الرمز غير صحيح. تحقق منه وحاول مرة أخرى.", otpDone: "تم التحقق من الرمز", otpAsk: "لم يصلك الرمز؟", otpAgain: "إعادة الإرسال", otpIn: "إعادة الإرسال خلال",
      ways: [["sms", "رسالة"], ["nafath", "نفاذ"]], way: "التأكيد عبر",
      nafath: "وافق من تطبيق نفاذ", nafathNote: "افتح نفاذ على جوالك واختر هذا الرقم.", nafathDone: "تمت الموافقة في نفاذ", nafathDoneNote: "تم تأكيد هويتك. جارٍ إرسال التحويل.",
      nafathLate: "انتهت صلاحية الطلب", nafathLateNote: "أرسل طلباً جديداً للمحاولة مرة أخرى.", nafathGo: "الموافقة في نفاذ", nafathAgain: "إرسال طلب جديد",
      iban: "الآيبان", ibanDone: "الآيبان صحيح. الخطوة التالية التحقق من اسم الحساب.", ibanCount: (n) => `${n} من 24 خانة`, ibanBad: "الآيبان غير صحيح. ابحث عن رقم خاطئ.", samples: ["الراجحي", "الأهلي", "رقم خاطئ", "ناقص", "مسح"],
      hiddenBalance: "الرصيد المتاح", codeDigit: (index, total) => `الرقم ${index} من ${total}`,
    },
  };

  /* ---------- The transfer ---------- */

  const needsApproval = (amount) => amount > LIMIT;

  function checklist(lang, step, { failed = false, layout = "horizontal" } = {}) {
    const t = T[lang];
    return window.createProgressChecklist({
      lang, layout, title: failed ? t.headReturned : t.heads[step - 1],
      steps: t.events.map(([title, who, time], index) => {
        const bad = failed && index === 2;
        const status = bad ? "error" : failed ? (index < 2 ? "done" : "upcoming") : index < step ? "done" : index === step ? "current" : "upcoming";
        return { title: bad ? t.returned : title, description: bad ? t.rejectedBy : who, status, time: status === "done" || bad ? time : "" };
      }),
    });
  }

  function facts(lang, amount, { approval = needsApproval(amount), reference = false, received = false } = {}) {
    const t = T[lang];
    const [arrived, , at] = t.events[3];
    return window.createDetails([
      { label: t.to, value: t.supplier },
      { label: t.iban, value: "SA44 •••• 8812", style: "mono" },
      { label: t.from, value: t.account },
      received ? { label: arrived, value: at } : { label: t.arrives, value: approval ? t.later : t.soon },
      ...(reference ? [{ label: t.reference, value: "TRF-88213", style: "mono" }] : []),
      { label: t.fee, value: 0, style: "amount" },
      { label: t.vat, value: 0, style: "amount" },
      { label: t.total, value: amount, style: "total" },
    ]);
  }

  function card(...nodes) {
    const node = el("section", "scr-card");
    node.append(...nodes);
    return node;
  }

  /* The main button says what the amount means: too much, nothing yet, or needs approval. */
  function nextButton(lang, amount) {
    const t = T[lang];
    const over = amount > BALANCE;
    return button(over ? t.over : !amount ? t.empty : needsApproval(amount) ? t.approveNext : t.next, { disabled: over || !amount });
  }

  function amountForm(lang, value, onAmount, go, keypad) {
    const slot = el("span", "ft-slot");
    const paint = (amount) => {
      const node = nextButton(lang, amount);
      node.addEventListener("click", go);
      slot.replaceChildren(node);
    };
    const entry = window.createAmountEntry({ lang, value, balance: BALANCE, keypad, onChange: (amount) => { onAmount(amount); paint(amount); } });
    return { entry, slot };
  }

  /* id: amount, review, code, approval, status. step: how far the status is, 1 to 4. The receipt comes with the last one.
     tools: a component page puts its own actions in the header of Approval, and in the footer of Review and Approval on a phone.
     below: nodes in the place of the facts of the transfer, from a component page. */
  function webScreen(id, { lang, theme, amount, setAmount, go, tools, step = 4, below }) {
    const t = T[lang];
    if (id === "approval" || id === "status") {
      return web({
        lang, theme, active: "transfers",
        body: [
          pageHeader({ lang, crumbs: t.done, title: `${t.transfer} TRF-88213`, actions: id === "status" ? (step === 4 ? [button(t.share, { variant: "secondary" })] : []) : tools ? [tools] : [] }),
          card(checklist(lang, id === "status" ? step : 1)),
          ...(below || [card(facts(lang, amount, { approval: id === "approval", reference: true, received: id === "status" && step === 4 }))]),
        ],
      });
    }
    const { entry, slot } = amountForm(lang, amount, setAmount, () => go("review"));
    const form = card(
      window.createInput({ label: t.to, value: t.supplier, hint: t.find, leadingIcon: "search", trailingIcon: "expand", size: "lg" }),
      entry,
    );
    form.dataset.kind = "form";
    const root = web({
      lang, theme, active: "transfers",
      body: [pageHeader({ lang, crumbs: t.crumbs, title: t.send, note: t.note }), form],
      footer: actionBar({ note: t.draft, actions: [button(t.cancel, { variant: "secondary" }), slot] }),
    });
    if (id !== "amount") {
      root.append(window.createConfirmDialog({
        lang, amount, from: t.account, limit: LIMIT, match: CODE, step: id === "code" ? "verify" : "review",
        onCancel: () => go("amount"), onContinue: () => go("code"), onBack: () => go("review"),
        onConfirm: () => go(needsApproval(amount) ? "approval" : "status"),
      }));
    }
    return root;
  }

  function appScreen(id, { lang, theme, platform, amount, setAmount, go, tools, step = 4, below }) {
    const t = T[lang];
    const common = { lang, platform, theme };
    const footer = tools ? [actionBar({ actions: [tools] })] : undefined;
    if (id === "amount") {
      const { entry, slot } = amountForm(lang, amount, setAmount, () => go("review"), true);
      return phone({
        ...common, background: "primary", bar: { type: "modal", title: t.send },
        body: [window.createRecipientStrip({ lang, label: t.to, recipients: t.people.map(([name, initials, account, tone]) => ({ name, initials, account, tone })), selected: t.people[0][0] }), entry],
        footer: [actionBar({ actions: [slot] }), window.createKeypad({ type: "amount", lang, onKey: (kind, digit) => entry.press(kind, digit) })],
      });
    }
    if (id === "review") {
      const receipt = window.createReceiptCard({
        lang, platform, state: "review", amount, recipient: t.supplier, bank: t.bank, iban: "SA44 •••• 8812", date: "19 Oct 2026, 12:41", fee: 0,
        ...(lang === "ar" ? { date: "19 أكتوبر 2026، 12:41" } : {}),
        showActions: !tools,
        onConfirm: () => go(needsApproval(amount) ? "approval" : "status"),
      });
      const body = [receipt];
      if (needsApproval(amount)) body.push(window.createFeedback({ kind: "alert", tone: "info", style: "subtle", title: t.alertApproval[0], description: t.alertApproval[1] }));
      return phone({ ...common, background: "canvas", bar: { type: "standard", title: t.review }, body, footer });
    }
    if (id === "approval") {
      return phone({ ...common, background: "primary", bar: { type: "standard", title: t.transfer }, body: [window.createWaitingApproval({ lang, amount, onBack: () => go("amount") })], footer });
    }
    return phone({
      ...common, background: "canvas", bar: { type: "standard", title: t.transfer },
      body: [card(checklist(lang, step, { layout: "vertical" })), ...(below || [card(facts(lang, amount, { approval: false, reference: true, received: step === 4 }))])],
    });
  }

  /* ---------- Overview parts ---------- */

  const NAMES = { amount: "Amount", review: "Review", code: "Code", approval: "Approval", status: "Status" };
  const stepsOf = (platform, amount) => ["amount", "review", ...(platform === "web" ? ["code"] : []), ...(needsApproval(amount) ? ["approval"] : []), "status"];

  function withId(id, node) {
    node.id = id;
    return node;
  }

  function pair(id, title, sub, make) {
    const block = withId(id, section(title, sub));
    const host = el("div", "ft-pair");
    ["en", "ar"].forEach((lang) => {
      const cell = scope(el("div", "ft-cell"), lang);
      cell.append(...[].concat(make(lang)));
      host.append(cell);
    });
    block.append(host);
    return block;
  }

  /* A label at the start of the row, its example in English and Arabic beside it. */
  function lines(items) {
    const list = el("div", "ft-lines");
    items.forEach(([label, note, ...cells]) => {
      const row = el("div", "ft-line");
      const words = el("div", "ft-words");
      words.append(el("b", "", label));
      if (note) words.append(el("span", "", note));
      row.append(words, ...cells.map((node) => { const cell = el("div", "ft-sample"); cell.append(node); return cell; }));
      row.dataset.cells = String(cells.length);
      list.append(row);
    });
    return list;
  }

  function amounts() {
    const block = withId("fintech-amount", section("Amounts", "One look for each meaning."));
    const withBadge = (node, label, tone) => {
      const row = el("span", "ft-inline");
      row.append(node, badge({ label, tone, size: "sm" }));
      return row;
    };
    const foreign = el("span", "ft-inline");
    foreign.append(money(1200, { size: "m", currency: "usd" }), el("span", "ft-near", "≈ "), money(4503, { size: "xs", kind: "muted" }));
    const arabic = scope(el("span", "ft-inline"), "ar");
    arabic.append(el("span", "ft-near", T.ar.hiddenBalance), money(BALANCE, { size: "m", lang: "ar" }));
    block.append(lines([
      ["Money in", "Green, with a plus.", money(86.25, { size: "m", signed: true, kind: "credit" })],
      ["Money out", "Normal text, with a minus. Never red.", money(-1249, { size: "m", signed: true })],
      ["Pending", "Normal text, with a badge until it settles.", withBadge(money(-25000, { size: "m", signed: true }), "Pending", "pending")],
      ["Declined", "Struck through. The money never left.", withBadge(money(-420, { size: "m", signed: true, kind: "declined" }), "Declined", "declined")],
      ["Refund", "Money in, with a label, so nobody counts it as a sale.", withBadge(money(38.5, { size: "m", signed: true, kind: "credit" }), "Refunded", "neutral")],
      ["Foreign", "The first currency, then the riyals beside it.", foreign],
      ["Hidden", "The same width for every amount.", money(0, { size: "m", masked: true })],
      ["Zero", "Write 0.00, not a dash.", money(0, { size: "m", kind: "muted" })],
      ["Arabic", "The number and the sign stay left to right.", arabic],
    ]));
    return block;
  }

  function typing() {
    return pair("fintech-input", "Typing an amount", "The balance is always in view. The note changes before the person presses anything.", (lang) => {
      const t = T[lang];
      return ["1000", "8250", String(OVER)].map((value) => window.createInput({
        label: t.amountField, value, format: "amount", placeholder: "0.00", emphasis: true,
        amount: { limit: BALANCE, approval: LIMIT, available: t.available, approvalNote: t.approval, over: t.tooMuch },
      }));
    });
  }

  function history(refresh) {
    const block = withId("fintech-rows", section("Transactions", "One row for each payment, in groups by day."));
    const tools = el("div", "ft-tools");
    const host = el("div", "ft-pair");
    let masked = false;
    const row = ([merchant, detail, amount, flow, label, tone, initials, avatar], lang) => window.createTransactionRow({ merchant, detail, amount, flow, initials, tone: avatar, masked, lang, status: label ? { label, tone } : null });
    const paint = () => host.replaceChildren(...["en", "ar"].map((lang) => {
      const t = T[lang];
      const cell = scope(el("div", "ft-cell"), lang);
      cell.append(window.createList({ items: [
        window.createListHeader({ label: t.coming }), row(t.planned, lang),
        window.createListHeader({ label: t.today }), ...t.rows.map((item) => row(item, lang)),
      ] }));
      return cell;
    }));
    tools.append(group({ kind: "segment", size: "sm", label: "Amounts", value: "show", options: [{ value: "show", label: "Show" }, { value: "hide", label: "Hide" }], onChange: (value) => { masked = value === "hide"; paint(); } }));
    block.append(tools, host);
    paint();
    return block;
  }

  function reviews() {
    const block = withId("fintech-review", section("Review", "The last look before the money moves. The total stands apart."));
    const host = el("div", "ft-grid");
    ["en", "ar"].forEach((lang) => {
      const t = T[lang];
      [1000, 8250, OVER].forEach((amount, index) => {
        const cell = scope(card(), lang);
        const alert = [
          { tone: "neutral", title: t.alertNormal, icon: "info" },
          { tone: "info", title: t.alertApproval[0], description: t.alertApproval[1] },
          { tone: "error", title: t.alertOver[0], description: t.alertOver[1] },
        ][index];
        const label = index === 0 ? t.sendNow : index === 1 ? t.sendApproval : t.over;
        const send = button(label, { block: true, disabled: index === 2, ...(index === 0 ? { amount: String(amount), amountLabel: lang === "ar" ? "ريال" : undefined } : {}) });
        cell.append(el("h3", "scr-section", t.cases[index]), facts(lang, amount), window.createFeedback({ kind: "alert", style: "subtle", ...alert }), send);
        host.append(cell);
      });
    });
    block.append(host);
    return block;
  }

  function timeline() {
    const block = withId("fintech-timeline", section("Status", "The title says what happens next, and where the money is."));
    ["en", "ar"].forEach((lang) => {
      const t = T[lang];
      const cell = scope(card(), lang);
      let step = 1;
      let failed = false;
      const slot = el("div");
      slot.setAttribute("aria-live", "polite");
      const tools = el("div", "ft-tools");
      const next = button(t.nextEvent, { variant: "secondary", size: "sm" }, () => { step = Math.min(4, step + 1); paint(); });
      const fail = button(t.fail, { variant: "secondary", size: "sm" }, () => { failed = true; paint(); });
      const reset = button(t.reset, { variant: "ghost", size: "sm" }, () => { step = 1; failed = false; paint(); });
      function paint() {
        slot.replaceChildren(checklist(lang, step, { failed }));
        next.disabled = failed || step === 4;
        fail.disabled = failed || step < 2 || step === 4;
      }
      tools.append(next, fail, reset);
      cell.append(slot, tools);
      block.append(cell);
      paint();
    });
    return block;
  }

  function approvals() {
    const block = withId("fintech-approval", section("Approval", "Who said yes, whose turn it is, and the rule behind it. Approve or reject to see what follows."));
    ["en", "ar"].forEach((lang) => {
      const t = T[lang];
      const cell = scope(card(), lang);
      let result = "wait";
      function paint(focus) {
        const index = result === "wait" ? 0 : result === "yes" ? 1 : 2;
        const head = el("div", "ft-head");
        const words = el("div", "ft-words");
        const rule = el("span");
        rule.append(t.chainRule[0], money(20000, { size: "xs", whole: true }), t.chainRule[1]);
        words.append(el("b", "", t.short[0][0]), rule);
        const state = el("span", "ft-inline");
        state.append(money(25000, { size: "m" }), badge({ label: t.chainStatus[index], tone: ["pending", "settled", "declined"][index], size: "sm" }));
        head.append(words, state);
        const steps = window.createProgressChecklist({
          lang, layout: "horizontal", title: t.chain,
          steps: t.team.map(([title, description, time], person) => {
            const status = person < 2 ? "done" : person === 2 ? ["current", "done", "error"][index] : index === 1 ? "done" : "upcoming";
            return { title, description: person === 3 ? [description, t.teamSent, t.teamStopped][index] : description, time, status };
          }),
        });
        const foot = el("div", "ft-head");
        const tools = el("div", "ft-tools");
        if (result === "wait") {
          tools.append(
            button(t.reject, { variant: "destructive" }, () => { result = "no"; paint(true); }),
            button(t.approve, {}, () => { result = "yes"; paint(true); }),
          );
        } else tools.append(button(t.reset, { variant: "secondary" }, () => { result = "wait"; paint(true); }));
        const hint = el("span", "ft-note", t.hints[index]);
        hint.setAttribute("role", "status");
        foot.append(hint, tools);
        const note = result === "no" ? [window.createFeedback({ kind: "alert", tone: "error", style: "subtle", title: t.rejectedTitle, description: t.rejectedNote })] : [];
        cell.replaceChildren(head, steps, ...note, foot);
        if (focus) tools.querySelector("button").focus();
      }
      paint();
      block.append(cell);
    });
    const host = el("div", "ft-pair");
    ["en", "ar"].forEach((lang) => {
      const cell = scope(el("div", "ft-cell"), lang);
      cell.append(window.createList({ items: T[lang].short.map(([title, subtitle, label, tone, initials, avatar]) => window.createListItem({ title, subtitle, leading: { initials, tone: avatar }, status: { label, tone }, trailing: "chevron" })) }));
      host.append(cell);
    });
    block.append(host);
    return block;
  }

  function otp(lang) {
    const t = T[lang];
    const words = el("span", "", t.otpSent);
    const number = el("bdi", "", "+966 50 ••• •• 26");
    number.dir = "ltr";
    words.append(number);
    return window.createOtp({
      title: t.otpTitle, description: words, match: CODE, countdown: 40, verified: t.otpDone, wrong: t.otpWrong,
      prompt: t.otpAsk, resendLabel: t.otpAgain, resendIn: t.otpIn, digitLabel: t.codeDigit,
    });
  }

  /* The number stays for 60 seconds. The clock stops when the example leaves the page. */
  function nafath(lang) {
    const t = T[lang];
    const root = el("div", "ft-nafath");
    let left = 60;
    let state = "wait";
    let timer;
    function clock() {
      clearInterval(timer);
      timer = setInterval(() => {
        if (!root.isConnected) return clearInterval(timer);
        if (!root.offsetParent) return undefined;
        left -= 1;
        if (left <= 0) { state = "late"; clearInterval(timer); paint(); } else tick();
        return undefined;
      }, 1000);
    }
    const bar = window.createProgressBar({ value: 100, size: "s", label: t.nafath });
    const time = el("bdi", "ft-time");
    time.dir = "ltr";
    function tick() {
      bar.setValue((left / 60) * 100);
      time.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
    }
    function paint() {
      const again = button(t.nafathAgain, { variant: "secondary", size: "sm" }, () => { left = 60; state = "wait"; paint(); clock(); });
      if (state !== "wait") {
        const done = state === "done";
        root.replaceChildren(window.createResultHero({ lang, tone: done ? "success" : "warning", title: done ? t.nafathDone : t.nafathLate, body: done ? t.nafathDoneNote : t.nafathLateNote }), again);
        return;
      }
      tick();
      const line = el("div", "ft-clock");
      line.append(bar, time);
      const tools = el("div", "ft-tools");
      tools.append(button(t.nafathGo, { variant: "secondary", size: "sm" }, () => { state = "done"; clearInterval(timer); paint(); }), again);
      root.replaceChildren(el("p", "ft-nafath-title", t.nafath), el("p", "ft-note", t.nafathNote), el("strong", "ft-nafath-number", "42"), line, tools);
    }
    paint();
    clock();
    return root;
  }

  function codes() {
    const block = pair("fintech-otp", "Code and Nafath", "The right code here is 123456. Nafath is for an action with more risk.", (lang) => {
      const t = T[lang];
      const slot = el("div", "ft-way");
      const show = (way) => slot.replaceChildren(way === "sms" ? otp(lang) : nafath(lang));
      show("sms");
      return [card(group({ kind: "segment", size: "sm", label: t.way, value: "sms", options: t.ways.map(([value, label]) => ({ value, label })), onChange: show }), slot)];
    });
    const boxes = (value, status, active = -1) => window.createOtp({ length: 6, value, status, interactive: false, active });
    const dots = el("span", "ft-dots");
    dots.setAttribute("role", "img");
    dots.setAttribute("aria-label", "2 of 4 digits");
    for (let index = 0; index < 4; index += 1) {
      const dot = el("span", "ft-dot");
      dot.dataset.on = String(index < 2);
      dots.append(dot);
    }
    block.append(lines([
      ["Empty", "The first box has the focus.", boxes("", "", 0)],
      ["Typing", "The focus moves on by itself. Delete moves it back.", boxes("482", "filled", 3)],
      ["Wrong", "It turns red and stays, so one digit can be fixed.", boxes("111111", "error")],
      ["Right", "It turns green, then the screen moves on.", boxes("123456", "success")],
      ["Locked", "After three wrong codes, for five minutes. Offer Nafath.", boxes("", "disabled")],
      ["Card PIN", "Dots, never digits. Ask for it twice, and refuse easy ones such as 1234.", dots],
    ]));
    return block;
  }

  /* The two check digits come from the rest of the number (ISO 13616, mod 97). */
  function iban(bank, account) {
    const rest = `${bank}${account}`;
    const digits = `${rest}SA00`.replace(/[A-Z]/g, (letter) => String(letter.charCodeAt(0) - 55));
    let mod = 0;
    for (const digit of digits) mod = (mod * 10 + Number(digit)) % 97;
    return `SA${String(98 - mod).padStart(2, "0")}${rest}`;
  }

  function ibans() {
    const good = iban("80", "000000608010167519");
    const values = [good, iban("10", "000012345678901234"), `${good.slice(0, 23)}${(Number(good[23]) + 1) % 10}`, good.slice(0, 15), ""];
    const block = pair("fintech-iban", "IBAN", "The bank shows by itself. The number is checked when the person leaves the field.", (lang) => {
      const t = T[lang];
      const banks = Object.fromEntries(Object.entries(BANKS).map(([key, names]) => [key, names[lang === "ar" ? 1 : 0]]));
      const field = window.createInput({ label: t.iban, value: good, format: "iban", placeholder: "SA00 0000 0000 0000 0000 0000", iban: { banks, check: true, match: t.ibanDone, invalid: t.ibanBad, count: t.ibanCount } });
      const input = field.querySelector("input");
      const fill = (value) => {
        input.value = value;
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.dispatchEvent(new Event("blur", { bubbles: true }));
      };
      const tools = el("div", "ft-tools");
      tools.append(...t.samples.map((label, index) => button(label, { variant: "secondary", size: "sm" }, () => fill(values[index]))));
      return [field, tools];
    });
    const parts = el("div", "ft-parts");
    parts.dir = "ltr";
    [["SA", "Country"], [good.slice(2, 4), "Check"], ["80", "Bank"], [good.slice(6).replace(/(.{4})/g, "$1 ").trim(), "Account, 18 digits"]].forEach(([value, name]) => {
      const part = el("span", "ft-part");
      part.append(el("strong", "", value), el("span", "", name));
      parts.append(part);
    });
    block.append(parts);
    return block;
  }

  /* ---------- Small helpers ---------- */

  const segment = (label, options, value, onChange) => group({ kind: "segment", size: "sm", label, value, onChange, options: options.map(([key, text]) => ({ value: key, label: text })) });

  function choose(host, title, options, value, onChange) {
    const row = el("div", "studio-prop");
    row.append(el("span", "", title), group({ kind: "choice", size: "sm", label: title, options: options.map(([key, text]) => ({ value: key, label: text })), value, onChange }));
    host.append(row);
  }

  function rows(title, sub, items) {
    const block = section(title, sub);
    const list = el("div", "studio-rows");
    items.forEach(([name, text]) => {
      const row = el("div");
      row.append(el("b", "", name), el("span", "", text));
      list.append(row);
    });
    block.append(list);
    return block;
  }

  function dos(items) {
    const list = el("div", "bd-dd");
    items.forEach(([ok, text]) => {
      const entry = el("div", "bd-dd-item");
      const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
      mark.dataset.ok = String(ok);
      mark.setAttribute("aria-label", ok ? "Do" : "Don't");
      entry.append(mark, el("span", "", text));
      list.append(entry);
    });
    return list;
  }

  /* The other Patterns pages use the same helpers. */
  window.halaPatterns = { el, button, group, badge, money, card, withId, pair, lines, segment, choose, rows, dos };

  /* ---------- Page ---------- */

  const now = () => (["ios", "android"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "web");
  const state = { platform: now(), step: "amount", amount: 8250, lang: "en", theme: scroll?.dataset.theme === "dark" ? "dark" : "light" };

  const SNIPPETS = {
    web: {
      amount: () => [
        "const entry = createAmountEntry({",
        `  value: ${state.amount},`,
        `  balance: ${BALANCE},`,
        "  onChange: (amount, state) => {",
        `    next.disabled = !amount || state === "error";`,
        "  },",
        "});",
      ],
      review: () => [
        "createConfirmDialog({",
        `  recipient: "Almarai Supply Co.",`,
        `  amount: ${state.amount},`,
        `  limit: ${LIMIT}, // over this, the approver is named`,
        `  approver: "Faisal A.",`,
        "  onContinue: sendCode,",
        "  onConfirm: (dialog, code) => checkCode(code),",
        "});",
      ],
      code: () => [
        "const dialog = createConfirmDialog({",
        `  step: "verify",`,
        `  amount: ${state.amount},`,
        "  // Check the code on the server, never in the page.",
        "  onConfirm: async (dialog, code) => {",
        "    const ok = await checkCode(code);",
        `    if (!ok) dialog.showCodeError("Wrong code. Check it and try again.");`,
        "  },",
        "});",
      ],
      approval: () => ["createWaitingApproval({", `  approver: "Faisal A.",`, `  amount: ${state.amount},`, "  onBack: openTransfers,", "});"],
      status: () => [
        "createProgressChecklist({",
        `  layout: "horizontal",`,
        `  title: "Almarai received it at 12:53",`,
        "  steps: [",
        `    { title: "Created", description: "Mona Alharbi", time: "12:41", status: "done" },`,
        `    { title: "Approved", description: "Faisal A.", time: "12:52", status: "done" },`,
        `    { title: "Sent to the bank", description: "Via sarie", time: "12:53", status: "done" },`,
        `    { title: "Received", description: "Almarai · Al Rajhi", time: "12:53", status: "done" },`,
        "  ],",
        "});",
      ],
    },
    ios: {
      amount: () => [
        "@State private var amount: Decimal?",
        "",
        "TextField(",
        `    "0",`,
        "    value: $amount,",
        "    format: .number.precision(.fractionLength(0...2)).locale(Locale(identifier: \"en_US\"))",
        ")",
        ".keyboardType(.decimalPad)",
        ".multilineTextAlignment(.center)",
        ".monospacedDigit()",
        `.accessibilityLabel("Amount in Saudi riyals")`,
      ],
      review: () => ["HalaReceiptCard(transfer: transfer) {", "    // Asks for Face ID or Touch ID. See Confirm & auth.", "    BiometricConfirmButton(onConfirmed: send, onUsePIN: askForPIN)", "}"],
      approval: () => ["HalaResultHero(", "    tone: .info,", `    title: "Waiting for approval",`, `    message: "Faisal A. has been asked to approve it."`, ")", `HalaProgressChecklist(title: "Approval", steps: transfer.approvalSteps)`],
      status: () => ["HalaProgressChecklist(title: transfer.headline, steps: transfer.events)", "", "// Say the change out loud when it happens on the open screen.", ".onChange(of: transfer.headline) { _, headline in", "    AccessibilityNotification.Announcement(headline).post()", "}"],
    },
    android: {
      amount: () => [
        "val amount = rememberTextFieldState()",
        "",
        "OutlinedTextField(",
        "    state = amount,",
        "    label = { Text(stringResource(R.string.amount)) },",
        "    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),",
        "    lineLimits = TextFieldLineLimits.SingleLine,",
        "    isError = isOverBalance,",
        "    supportingText = { Text(balanceText) },",
        ")",
      ],
      review: () => ["HalaReceiptCard(transfer) {", "    // Asks with BiometricPrompt. See Confirm & auth.", "    BiometricConfirmButton(onConfirmed = onSend, onUsePin = onAskPin)", "}"],
      approval: () => ["HalaResultHero(", "    tone = HalaTone.Info,", "    title = stringResource(R.string.waiting_for_approval),", "    message = transfer.approvalNotice(approver),", ")", "HalaProgressChecklist(title = stringResource(R.string.approval), steps = transfer.approvalSteps)"],
      status: () => ["HalaProgressChecklist(", "    title = transfer.headline,", "    steps = transfer.events,", "    // TalkBack reads the change when it happens on the open screen.", "    modifier = Modifier.semantics { liveRegion = LiveRegionMode.Polite },", ")"],
    },
  };
  /* The apps confirm with the face or the finger, so Code there shows the review. */
  const snippets = () => Object.fromEntries(Object.entries(SNIPPETS).map(([platform, steps]) => [platform, (steps[state.step] || steps.review)().join("\n")]));
  const codeNotes = {
    web: "The limit, the balance and the code are checked again on the server.",
    ios: "The Hala names are suggested until the iOS library is ready.",
    android: "The Hala names are suggested until the Android library is ready.",
  };

  /* The screens that show a component at work, on its own page. */
  ["amount", "review", "code", "approval", "status"].forEach((id) => {
    screens.examples[id] = (view) => (view.platform === "web" ? webScreen : appScreen)(id, { amount: 3500, setAmount: () => {}, go: () => {}, ...view });
  });

  screens.samples.fintech = (view) => {
    const options = { ...view, amount: 8250, setAmount: () => {}, go: () => {} };
    return view.platform === "web" ? fit(webScreen("amount", options), 1120) : appScreen("amount", options);
  };

  build({
    page: "fintech",
    group: ["Patterns", "#card"],
    title: "Fintech core",
    updated: "24 Dec 2026",
    lede: "How money is typed, checked, approved and followed.",
    figma: `${FIGMA_FILE}?node-id=435-383`,
    source: `${REPO}/documentation/fintech.js`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const isWeb = state.platform === "web";
        const steps = stepsOf(state.platform, state.amount);
        if (!steps.includes(state.step)) state.step = state.step === "code" ? "review" : "status";
        if (state.amount > BALANCE || !state.amount) state.step = "amount";
        /* An amount over the balance goes no further, so a later step takes one that can be sent. */
        const go = (step) => { if (step !== "amount" && (state.amount > BALANCE || !state.amount)) state.amount = 8250; state.step = step; draw(); };
        api.props.replaceChildren();
        choose(api.props, "Step", steps.map((id) => [id, NAMES[id]]), state.step, go);
        choose(api.props, "Amount", [["1000", "Small"], ["8250", "Needs approval"], [String(OVER), "Over the balance"]], String(state.amount), (value) => { state.amount = Number(value); draw(); });

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(
          segment("Platform", [["web", "Web"], ["ios", "iOS"], ["android", "Android"]], state.platform, (value) => { state.platform = value; codeTab.setPlatform(value); draw(); }),
          segment("Language", [["en", "English"], ["ar", "العربية"]], state.lang, (value) => { state.lang = value; draw(); }),
          segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => { state.theme = value; draw(); }),
        );
        bar.append(tools);
        /* Without its own step the status screen shows the last one, Received. */
        const options = { ...state, step: undefined, go, setAmount: (amount) => { state.amount = amount; codeTab.refresh(); } };
        const facts = el("dl", "ty-facts sp-facts");
        [["Balance", money(BALANCE, { size: "s" })], ["Approval over", money(LIMIT, { size: "s" })]].forEach(([term, value]) => {
          const fact = el("div");
          const dd = el("dd");
          dd.append(value);
          fact.append(el("dt", "", term), dd);
          facts.append(fact);
        });
        const dialog = isWeb && ["review", "code"].includes(state.step);
        screens.pattern(api, {
          bar, facts, key: `${state.platform}/${state.step}`, address: `business.hala.com/transfers/${["approval", "status"].includes(state.step) ? "TRF-88213" : "new"}`,
          screen: (isWeb ? webScreen : appScreen)(state.step, options), ...(dialog ? { find: ".ca-dialog" } : {}),
        });
        codeTab.refresh();
      }

      /* Overview */
      const modes = { theme: state.theme, platform: state.platform };
      const live = [];
      const whole = section("One transfer in the app", "Amount, review, approval, status.");
      const host = el("div", "ft-phones");
      live.push(() => host.replaceChildren(...["en", "ar"].flatMap((lang) => ["amount", "review", "approval", "status"].map((id) => {
        const cell = el("div", "ft-phone");
        cell.append(appScreen(id, { lang, theme: modes.theme, platform: modes.platform === "android" ? "android" : "ios", amount: 8250, setAmount: () => {}, go: () => {} }));
        return cell;
      }))));
      whole.append(host);
      const list = withId("fintech-rules", section("Do and don't", "What keeps a transfer clear and safe."));
      const spending = (red) => {
        const [merchant, detail, , , , , initials, tone] = T.en.rows[2];
        const node = panel(
          window.createTransactionRow({ merchant, detail, amount: 38.5, flow: "out", initials, tone }),
          window.createTransactionRow({ merchant: "Jarir", detail: "11:08 · Visa •• 3399", amount: 1249, flow: "out", initials: "JB", tone: 2 }),
        );
        if (red) node.classList.add("ft-wrong");
        return node;
      };
      list.append(doDont(
        ["Show normal spending in the normal text colour, with a minus.", spending()],
        ["Use red for normal spending. Red means a problem.", spending(true)],
      ), dos([
        [true, "Show the balance next to any amount the person types."],
        [false, "Let the person who asked approve their own request."],
        [true, "End with a review: the total, the fees and when it arrives."],
        [false, "Accept an IBAN before it passes the check."],
        [true, "Say who approves, and why, before the person sends."],
        [false, "Clear a code while the person can still fix it."],
        [true, "Hide most of an IBAN or card number, and show it all only on request."],
        [false, "Type an amount as plain text. Use the amount styles."],
        [true, "Say what happens next in the title of a status."],
      ]));
      panes.overview.append(whole, amounts(), typing(), history(), reviews(), timeline(), approvals(), codes(), ibans(), list);

      /* Usage */
      const formats = section("Writing an amount", "");
      formats.append(table(["Part", "Write", "Not"], [
        ["Sign", money(-1249, { size: "s", signed: true }), "-1249.00"],
        ["Decimals", money(25000, { size: "s" }), "25000"],
        ["Separators", money(BALANCE, { size: "s" }), "1.284.530,20"],
        ["Currency", "The riyal sign, before the number", "The letters after it"],
        ["Large values", "1.2M, in charts only", "1.2 million"],
      ]));
      panes.usage.replaceChildren(
        rows("Which size", "", [
          ["XL", "The balance on Home and on an account. One on each screen."],
          ["L", "The total on a review or a receipt."],
          ["M", "Cards with one number, and the total of a list."],
          ["S", "Rows and table cells."],
          ["XS", "Inside a sentence, such as “You sent SAR 38.50 to Careem”."],
        ]),
        formats,
        rows("The riyal sign", "", [
          ["Size", "It grows with the number. Never set it by hand."],
          ["Space", "A small gap. The sign and the number never touch."],
          ["Colour", "The same as the number."],
          ["Place", "Before the number, in English and in Arabic."],
          ["No sign available", "Use the currency letters in SMS, plain email and CSV files."],
        ]),
        rows("A transaction row", "", [
          ["Start", "A circle for a person or a shop. An icon for a bank or an account."],
          ["Title", "The name, on one line."],
          ["Second line", "The time, then how it was paid."],
          ["Status", "Only when something is not normal. A settled payment shows nothing."],
          ["Press", "The whole row opens the details: a drawer on the web, a new screen in the app."],
        ]),
        rows("Kinds of approval", "", [
          ["In order", "Finance, then the owner. Each one sees it when their turn comes."],
          ["Any one of a group", "One of two finance managers. Show the group as one step."],
          ["Never your own", "The person who asked cannot approve, even with the right role."],
        ]),
      );

      /* Code */
      const codeSection = section("Code", "The step chosen above.");
      codeSection.append(codeTab);
      panes.code.append(codeSection);

      /* Specs */
      const ibanSpec = section("Saudi IBAN", "24 characters, shown in groups of four.");
      ibanSpec.append(table(["Part", "Characters", "Example"], [
        ["Country", "1–2", code("SA")],
        ["Check", "3–4", code("03")],
        ["Bank", "5–6", code("80")],
        ["Account", "7–24", code("000000608010167519")],
      ]));
      const bankSpec = section("Bank codes", "Check this list with SAMA before launch.");
      bankSpec.append(table(["Code", "Bank", "Arabic"], Object.entries(BANKS).sort(([a], [b]) => Number(a) - Number(b)).map(([key, [name, arabic]]) => [code(key), name, arabic])));
      const limits = section("Limits", "");
      limits.append(table(["Item", "Value"], [
        ["Amount", "Two decimals"],
        ["Code", "6 digits, checked on the last one"],
        ["Card PIN", "4 digits"],
        ["Wrong codes before the lock", "3, then 5 minutes"],
        ["Nafath request", "60 seconds"],
      ]));
      panes.specs.append(ibanSpec, bankSpec, limits);

      /* Accessibility */
      const t = T.en;
      const still = (node) => {
        node.inert = true;
        return node;
      };
      const plain = (...nodes) => still(panel(...nodes));
      const amountItem = (value, options) => {
        const node = money(value, { size: "m", ...options });
        return [node, "Screen readers say", `“${node.getAttribute("aria-label")}”`];
      };
      const withStatus = (value, kind, label, tone) => {
        const pairNode = el("span", "studio-ax-pair");
        pairNode.append(money(value, { size: "s", signed: true, kind }), badge({ label, tone, size: "sm" }));
        return pairNode;
      };
      const tooMuch = window.createInput({
        label: t.amountField, value: String(OVER), format: "amount", placeholder: "0.00", emphasis: true,
        amount: { limit: BALANCE, approval: LIMIT, available: t.available, approvalNote: t.approval, over: t.tooMuch },
      });
      const digits = (lang) => window.createOtp({ length: 6, value: "482", status: "filled", interactive: false, active: 3, ...(lang === "ar" ? { digitLabel: T.ar.codeDigit } : {}) });
      const kinds = [["Money in", "--text-selected"], ["Money out", "--text-primary"], ["Declined", "--text-tertiary"]];
      panes.accessibility.append(access("What people hear and see when money moves, with a screen reader and a keyboard.", [
        ["Amount", "The sign and the currency are read in words. The riyal sign alone is never read.",
          [amountItem(86.25, { signed: true, kind: "credit", size: "s" }), amountItem(-1249, { signed: true, size: "s" })], { stack: true }],
        ["Hidden amount", "A hidden amount says that it is hidden. The number is not in the page, so it can't be read by accident.",
          [amountItem(0, { masked: true })]],
        ["Not by colour alone", "Money in has a plus, and a declined payment has a badge and a line through it.",
          [[money(86.25, { size: "s", signed: true, kind: "credit" }), "Money in", "Has a plus"], [withStatus(-420, "declined", "Declined", "declined"), "Declined", "Has a badge"]], { stack: true }],
        ["Amount note", "“This is more than your balance” is read at once, without moving the focus.",
          [[plain(tooMuch), "Note under the field", 'role="alert"']]],
        ["Code", "The boxes are one group. Each box says its place, and a pasted code fills them all.",
          [[still(digits("en")), "Each box says", "“Digit 1 of 6”"]]],
        ["Focus (web)", "Tab reaches every field and button, and Enter or Space presses a button. The focus ring is always visible.",
          [[button(t.sendNow, { amount: "1000", state: "focus" }), "Focus ring", "2 px, always visible"]]],
        ["Status", "The current step is marked with aria-current. A new event is read when it arrives, because the steps sit in a polite live region.",
          [[plain(checklist("en", 2)), "Sent to the bank", 'aria-current="step"']], { wide: true }],
        ["Arabic and RTL", "The page runs from right to left. Amounts, IBANs, codes and times stay left to right.", [
          [arabic(plain(window.createDetails([
            { label: T.ar.amountField, value: 25000, style: "amount" },
            { label: T.ar.iban, value: "SA44 •••• 8812", style: "mono" },
            { label: T.ar.events[3][0], value: "12:53", style: "mono" },
          ]))), "Amount, IBAN and time", "Left to right"],
          [arabic(still(digits("ar"))), "Code", "First digit at the left"],
        ], { wide: true, stack: true }],
        ["Contrast", "The colours of an amount on a white card, measured from the tokens in both themes. Words need 4.5 : 1.",
          kinds.flatMap(([name, text]) => ["light", "dark"].map((theme) => contrast({ text, fill: "--background-primary", theme, sample: "86.25", label: `${name}, ${theme === "dark" ? "Dark" : "Light"}` }))),
          { wide: true, columns: 6 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const entries = el("div", "studio-log");
      [["2026-12-24", "Docs", "The web example is now one big window, 1440 by 900, under the options."], ["2026-12-24", "Docs", "Over the balance now uses an amount above the balance. The scheduled payment is on a coming day."], ["2026-12-24", "Docs", "The Accessibility tab now shows each rule with the real parts, such as amounts, codes and steps. The rules have a drawn Do and Don't."], ["2026-12-24", "Docs", "In Arabic, the dots come before the last four digits, as in Figma, and STC is إس تي سي."], ["2026-12-23", "Docs", "Page rebuilt from the real components. One transfer can be followed from the amount to the end, on web and in the app. The example amounts and the approval limit are now the ones in Figma."]].forEach(([date, where, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", where), el("span", "", text));
        entries.append(row);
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
