/* Banking docs page. Load after fintech.js, which shares its helpers.
   Seven jobs of a business bank, each built once and used on the stage and in the Overview.
   The card, its limit and the spending are the ones in the Figma templates (Cards, Card detail). */
(function () {
  const studio = window.halaStudio;
  const screens = window.halaScreens;
  const shared = window.halaPatterns;
  if (!studio || !screens || !shared || !document.querySelector('[data-page="banking"]')) return;
  const { build, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = studio;
  const { scope, pageHeader, web, phone, fit } = screens;
  const { el, button, group, badge, money, card, withId, pair, lines, segment, choose, rows, dos } = shared;
  const scroll = document.querySelector(".docs-scroll");
  const code = (text) => ({ text, code: true });
  const wait = (time) => new Promise((resolve) => { setTimeout(resolve, time); });
  const alertBox = (options) => window.createFeedback({ kind: "alert", style: "subtle", ...options });
  const sum = (list, pick) => list.reduce((total, item) => total + pick(item), 0);

  /* ---------- Copy ---------- */

  const T = {
    en: {
      jobs: { pay: "Send money", card: "Purchase card", limits: "Limits", bulk: "Approvals", upload: "Upload payroll", fees: "Fees and VAT", mask: "Private details" },
      home: "Home", cancel: "Cancel", reset: "Start again",
      payTo: "Pay to", search: "Search by name, bank or last 4 digits", saved: (shown, all) => (shown === all ? `${all} saved` : `${shown} of ${all}`),
      people: [
        ["nour", "Nour Trading Co", "Al Rajhi Bank", "7519", "verified", "NT", 2],
        ["jarir", "Jarir Bookstore", "SNB", "2210", "verified", "JB", 3],
        ["omar", "Omar Bakr", "Riyad Bank", "0846", "verified", "OB", 1],
        ["gulf", "Gulf Logistics LLC", "Emirates NBD", "3391", "unverified", "GL", 4],
        ["sara", "Sara Al-Qahtani", "Alinma Bank", "5127", "verified", "SQ", 5],
      ],
      states: { verified: ["Verified", "The name matches the account at the bank."], unverified: ["Unverified", "The bank has not confirmed this name. Check the details before you pay."], fresh: ["New", "First payment to this person. We are checking the name with the bank."] },
      none: ["No one matches", "Check the spelling, or add a new beneficiary."], add: "Add beneficiary",
      name: "Name", nameHint: "As it is on their account", iban: "IBAN", example: "Fill example", save: "Save and select", newName: "Al Safi Catering", badIban: "This IBAN is not correct. Look for a wrong digit.", needName: "Enter the name on their account", goodIban: "We check the name after you save.", ibanCount: (n) => `${n} of 24 characters`,
      selected: "Selected", bank: "Bank",
      noDetails: "Unfreeze the card to show its number.", freeze: ["Freeze card", "Stop new payments right away"], unfreeze: ["Unfreeze card", "New payments are declined"], monthly: "Monthly limit", resets: "Resets 1 Nov",
      where: "Where it works", channels: [["ecommerce", "Online payments", "Websites and apps", true], ["cash", "ATM withdrawals", "Cash in Saudi Arabia", false], ["language", "Payments abroad", "Foreign currency, 2.5% fee", true]],
      categories: "Limits by category", categoryNames: ["Advertising", "Travel", "Software"], total: "Total", less: (name) => `Lower the ${name} limit`, more: (name) => `Raise the ${name} limit`,
      spend: "Card spending", spendWays: [["6200", "On track"], ["8600", "Near"], ["10400", "Over"]],
      budget: "Marketing budget, Q4", used: "Used", parts: ["Advertising", "Events", "Travel", "Software", "Left"],
      payroll: "October payroll", funded: ["Not fully funded", "Fully funded"], of: "of", fundNote: [["Add ", " by 24 Oct, 11:59 PM."], "42 salaries are paid on 25 Oct."], addMoney: "Add",
      approvals: "Waiting for you", beneficiary: "Beneficiary", status: "Status", amount: "Amount", picked: (n) => `${n} selected`, export: "Export", approve: (n) => `Approve ${n}`, reject: "Reject", results: { yes: "Approved", no: "Rejected", wait: "Pending" }, said: { yes: (n) => `${n} approved. They are sent now.`, no: (n) => `${n} rejected. The people who asked were told.` }, waiting: (n) => `${n} payments`, doneAll: "Nothing is waiting",
      payments: [["Nour Trading Co", "INV-2041", 25000, 2], ["Gulf Logistics LLC", "INV-2052", 18400, 4], ["Jarir Bookstore", "PO-7781", 8900, 3], ["Al Safi Catering", "INV-118", 4650.5, 5], ["Elm Software", "SUB-OCT", 12000, 1], ["Omar Bakr", "Expense claim", 2349.75, 2]],
      drop: ["Upload the October payroll", "CSV or XLSX, up to 2,000 rows", "Try payroll_oct.csv"], checking: "Checking IBANs, amounts and repeated employees", checked: "48 rows checked",
      stats: ["Ready to pay", "To fix", "Skipped"], issues: [[12, "Khalid Al-Harbi", "The IBAN has 23 characters. It needs 24.", 6500], [27, "Reem Al-Otaibi", "The amount is empty. Add the salary.", 7200], [41, "Fahad Al-Dossari", "Same employee ID as row 18. Remove one.", 5800]],
      readyTotal: "Total ready", errors: "Download errors", go: (n) => `Continue with ${n} rows`, again: "Upload again", sent: (n) => `${n} salaries are ready for approval`, draft: (n) => (n ? `${n} rows are saved as a draft to fix later.` : "Every row is included."), csv: "Row,Name,Problem",
      transfer: "Transfer amount", kinds: [["local", "Local"], ["intl", "International"]], kind: "Transfer type", fee: ["Transfer fee", "SWIFT fee"], vat: "VAT (15%) on the fee", debit: "You pay", feeNotes: { local: "Arrives in seconds, at any hour.", intl: "The other bank may take its own fee. The exchange rate is on the next step.", over: "One instant transfer can be up to SAR 20,000.00. Lower the amount to continue." },
      invoice: "Tax invoice", invoiceRows: ["Invoice", "VAT number", "Subtotal", "Discount", "Before VAT", "VAT (15%)", "Total"], scan: "Tax QR code",
      secrets: [["iban", "Account IBAN", "low"], ["card", "Card number, Purchase card", "medium"], ["salary", "Salary, Omar Bakr", "high"]], atOnce: "Shows at once", ways: { web: "Passkey or PIN", ios: "Face ID or PIN", android: "Fingerprint or PIN" }, log: ", and the view is logged", show: "Show", hide: "Hide", hides: (n) => `Hides in ${n} s`, logged: "This view is saved in the audit log",
      pin: "Enter your PIN", pinNote: { card: "To show the card number. Any 4 digits work in this example.", salary: "To show the salary. This view is logged. Any 4 digits work in this example." }, digits: (n) => `${n} of 4 digits`,
    },
    ar: {
      jobs: { pay: "إرسال الأموال", card: "بطاقة المشتريات", limits: "الحدود", bulk: "الموافقات", upload: "رفع الرواتب", fees: "الرسوم والضريبة", mask: "البيانات الخاصة" },
      home: "الرئيسية", cancel: "إلغاء", reset: "من البداية",
      payTo: "الدفع إلى", search: "ابحث بالاسم أو البنك أو آخر 4 أرقام", saved: (shown, all) => (shown === all ? `المحفوظون: ${all}` : `${shown} من ${all}`),
      people: [
        ["nour", "نور للتجارة", "مصرف الراجحي", "7519", "verified", "ن", 2],
        ["jarir", "مكتبة جرير", "البنك الأهلي", "2210", "verified", "ج", 3],
        ["omar", "عمر بكر", "بنك الرياض", "0846", "verified", "ع", 1],
        ["gulf", "الخليج للخدمات اللوجستية", "الإمارات دبي الوطني", "3391", "unverified", "خ", 4],
        ["sara", "سارة القحطاني", "مصرف الإنماء", "5127", "verified", "س", 5],
      ],
      states: { verified: ["موثّق", "الاسم مطابق للحساب لدى البنك."], unverified: ["غير موثّق", "لم يؤكد البنك هذا الاسم. تحقق من البيانات قبل الدفع."], fresh: ["جديد", "أول دفعة لهذا المستفيد. نتحقق من الاسم مع البنك."] },
      none: ["لا توجد نتائج", "تحقق من الكتابة، أو أضف مستفيداً جديداً."], add: "إضافة مستفيد",
      name: "الاسم", nameHint: "كما هو في الحساب البنكي", iban: "الآيبان", example: "تعبئة مثال", save: "حفظ واختيار", newName: "الصافي للتموين", badIban: "الآيبان غير صحيح. ابحث عن رقم خاطئ.", needName: "أدخل الاسم كما في الحساب", goodIban: "نتحقق من الاسم بعد الحفظ.", ibanCount: (n) => `${n} من 24 خانة`,
      selected: "المستفيد المختار", bank: "البنك",
      noDetails: "ألغِ التجميد لإظهار رقم البطاقة.", freeze: ["تجميد البطاقة", "إيقاف الدفعات الجديدة فوراً"], unfreeze: ["إلغاء التجميد", "الدفعات الجديدة مرفوضة"], monthly: "الحد الشهري", resets: "يتجدد في 1 نوفمبر",
      where: "أين تعمل البطاقة", channels: [["ecommerce", "الدفع عبر الإنترنت", "المواقع والتطبيقات", true], ["cash", "السحب من الصراف", "نقداً داخل السعودية", false], ["language", "الدفع خارج السعودية", "بعملة أجنبية، رسوم 2.5%", true]],
      categories: "الحدود حسب الفئة", categoryNames: ["الإعلانات", "السفر", "البرامج"], total: "الإجمالي", less: (name) => `خفض حد ${name}`, more: (name) => `رفع حد ${name}`,
      spend: "إنفاق البطاقة", spendWays: [["6200", "ضمن الحد"], ["8600", "قريب"], ["10400", "تجاوز"]],
      budget: "ميزانية التسويق، الربع الرابع", used: "المستخدم", parts: ["الإعلانات", "الفعاليات", "السفر", "البرامج", "المتبقي"],
      payroll: "رواتب أكتوبر", funded: ["التمويل غير مكتمل", "التمويل مكتمل"], of: "من", fundNote: [["أضف ", " قبل 24 أكتوبر، 11:59 م."], "تُصرف 42 راتباً في 25 أكتوبر."], addMoney: "إضافة",
      approvals: "بانتظار موافقتك", beneficiary: "المستفيد", status: "الحالة", amount: "المبلغ", picked: (n) => `المحدد: ${n}`, export: "تصدير", approve: (n) => `موافقة (${n})`, reject: "رفض", results: { yes: "تمت الموافقة", no: "مرفوض", wait: "معلّق" }, said: { yes: (n) => `تمت الموافقة على ${n}، وتُرسل الآن.`, no: (n) => `تم رفض ${n}، ووصل إشعار إلى أصحاب الطلبات.` }, waiting: (n) => `عدد الدفعات: ${n}`, doneAll: "لا يوجد ما ينتظرك",
      payments: [["نور للتجارة", "INV-2041", 25000, 2], ["الخليج للخدمات اللوجستية", "INV-2052", 18400, 4], ["مكتبة جرير", "PO-7781", 8900, 3], ["الصافي للتموين", "INV-118", 4650.5, 5], ["علم للبرمجيات", "SUB-OCT", 12000, 1], ["عمر بكر", "مطالبة مصروفات", 2349.75, 2]],
      drop: ["ارفع ملف رواتب أكتوبر", "CSV أو XLSX، حتى 2,000 صف", "جرّب payroll_oct.csv"], checking: "نتحقق من الآيبان والمبالغ والموظفين المكررين", checked: "تم فحص 48 صفاً",
      stats: ["جاهز للدفع", "يحتاج تصحيحاً", "تم تخطيه"], issues: [[12, "خالد الحربي", "الآيبان 23 خانة، والمطلوب 24.", 6500], [27, "ريم العتيبي", "المبلغ فارغ. أضف الراتب.", 7200], [41, "فهد الدوسري", "رقم الموظف مكرر مع الصف 18. احذف أحدهما.", 5800]],
      readyTotal: "إجمالي الجاهز", errors: "تنزيل الأخطاء", go: (n) => `متابعة (${n})`, again: "رفع ملف آخر", sent: (n) => `الرواتب الجاهزة للموافقة: ${n}`, draft: (n) => (n ? `الصفوف المحفوظة كمسودة لتصحيحها لاحقاً: ${n}.` : "كل الصفوف مشمولة."), csv: "الصف,الاسم,المشكلة",
      transfer: "مبلغ التحويل", kinds: [["local", "محلي"], ["intl", "دولي"]], kind: "نوع التحويل", fee: ["رسوم التحويل", "رسوم سويفت"], vat: "ضريبة القيمة المضافة (15%) على الرسوم", debit: "المبلغ المخصوم", feeNotes: { local: "يصل خلال ثوانٍ في أي وقت.", intl: "قد يخصم البنك الآخر رسومه. يظهر سعر الصرف في الخطوة التالية.", over: "الحد الأعلى للتحويل الفوري الواحد SAR 20,000.00. قلّل المبلغ للمتابعة." },
      invoice: "فاتورة ضريبية", invoiceRows: ["الفاتورة", "الرقم الضريبي", "المجموع", "الخصم", "قبل الضريبة", "ضريبة القيمة المضافة (15%)", "الإجمالي"], scan: "رمز الفاتورة الضريبية",
      secrets: [["iban", "آيبان الحساب", "low"], ["card", "رقم بطاقة المشتريات", "medium"], ["salary", "راتب عمر بكر", "high"]], atOnce: "يظهر مباشرة", ways: { web: "مفتاح المرور أو الرقم السري", ios: "بصمة الوجه أو الرقم السري", android: "بصمة الإصبع أو الرقم السري" }, log: "، ويُسجّل الاطلاع", show: "إظهار", hide: "إخفاء", hides: (n) => `يختفي خلال ${n} ث`, logged: "سُجّل هذا الاطلاع في سجل التدقيق",
      pin: "أدخل الرقم السري", pinNote: { card: "لإظهار رقم البطاقة. أي 4 أرقام تعمل في هذا المثال.", salary: "لإظهار الراتب. يُسجّل هذا الاطلاع. أي 4 أرقام تعمل في هذا المثال." }, digits: (n) => `${n} من 4 أرقام`,
    },
  };

  const heading = (text, end) => {
    const row = el("div", "ft-head");
    row.append(el("h3", "scr-section", text));
    if (end) row.append(end);
    return row;
  };
  const stack = (...nodes) => {
    const node = el("div", "bk-stack");
    node.append(...nodes);
    return node;
  };
  const latin = (text) => {
    const node = el("bdi", "", text);
    node.dir = "ltr";
    return node;
  };
  const beside = (...nodes) => {
    const node = el("span", "ft-inline");
    node.append(...nodes);
    return node;
  };
  const said = (text = "") => {
    const node = el("p", "ft-note", text);
    node.setAttribute("role", "status");
    return node;
  };

  /* ---------- Pay to ---------- */

  const TONE = { verified: "settled", unverified: "warning", fresh: "info" };
  const stateBadge = (lang, state) => badge({ label: T[lang].states[state][0], tone: TONE[state], size: "sm" });

  /* The search stays in place while the list under it changes. */
  function picker(lang, { onPick = () => {}, start = "nour" } = {}) {
    const t = T[lang];
    const people = [...t.people];
    let query = "";
    let chosen = start;
    const count = said();
    const list = el("div", "bk-list");
    const foot = el("div");
    const field = window.createInput({ label: t.payTo, placeholder: t.search, leadingIcon: "search", size: "md", onChange: (value) => { query = String(value).trim().toLowerCase(); paint(); } });
    const input = field.querySelector("input");

    function pick(id, focus) {
      chosen = id;
      paint();
      if (focus) list.querySelector('[aria-pressed="true"]')?.focus();
      onPick(people.find((person) => person[0] === id));
    }
    function paint() {
      const found = people.filter(([, name, bank, last]) => [name.toLowerCase(), bank.toLowerCase(), last].some((text) => text.includes(query)));
      count.textContent = t.saved(found.length, people.length);
      list.replaceChildren(found.length
        ? window.createList({ items: found.map(([id, title, bank, last, state, initials, tone]) => window.createListItem({
          title, subtitle: `${bank} · ${lang === "ar" ? "\u200e" : ""}•• ${last}`, leading: { initials, tone }, side: stateBadge(lang, state), selected: id === chosen, trailing: id === chosen ? "check" : "none", onClick: () => pick(id, true),
        })) })
        : window.createEmptyState({ lang, icon: "search", title: t.none[0], body: t.none[1], showAction: false }));
    }
    function closed(focus) {
      const open = button(t.add, { variant: "secondary", icon: "add" }, form);
      foot.replaceChildren(open);
      if (focus) open.focus();
    }
    function form() {
      const box = el("div", "bk-add");
      const name = window.createInput({ label: t.name, placeholder: t.nameHint });
      const iban = window.createInput({ label: t.iban, format: "iban", placeholder: "SA00 0000 0000 0000 0000 0000", iban: { check: true, banks: {}, match: t.goodIban, invalid: t.badIban, count: t.ibanCount } });
      const fields = [name, iban].map((node) => node.querySelector("input"));
      const fill = (node, value) => {
        node.value = value;
        node.dispatchEvent(new Event("input", { bubbles: true }));
        node.dispatchEvent(new Event("blur", { bubbles: true }));
      };
      const problem = said();
      problem.dataset.tone = "error";
      const tools = el("div", "ft-tools");
      tools.append(
        button(t.cancel, { variant: "secondary" }, () => closed(true)),
        button(t.example, { variant: "secondary" }, () => { fill(fields[0], t.newName); fill(fields[1], "SA0380000000608010167519"); problem.textContent = ""; }),
        button(t.save, {}, () => {
          const title = fields[0].value.trim();
          const number = fields[1].value.replace(/\s/g, "").toUpperCase();
          problem.textContent = !title ? t.needName : !validIban(number) ? t.badIban : "";
          if (problem.textContent) return fields[title ? 1 : 0].focus();
          const id = `new-${people.length}`;
          people.push([id, title, bankOf(number, lang), number.slice(-4), "fresh", window.dataTableInitials(title, lang), 5]);
          fill(input, "");
          query = "";
          closed();
          return pick(id, true);
        }),
      );
      box.append(name, iban, problem, tools);
      foot.replaceChildren(box);
      fields[0].focus();
    }
    paint();
    closed();
    return [field, count, list, foot];
  }

  /* ISO 13616: the first four characters move to the end, letters become numbers, and the rest of 97 is 1. */
  function validIban(text) {
    if (!/^SA\d{22}$/.test(text)) return false;
    const digits = `${text.slice(4)}${text.slice(0, 4)}`.replace(/[A-Z]/g, (letter) => String(letter.charCodeAt(0) - 55));
    return [...digits].reduce((rest, digit) => (rest * 10 + Number(digit)) % 97, 0) === 1;
  }
  const BANKS = { "05": ["Alinma Bank", "مصرف الإنماء"], 10: ["SNB", "البنك الأهلي"], 20: ["Riyad Bank", "بنك الرياض"], 45: ["SAB", "البنك السعودي الأول"], 80: ["Al Rajhi Bank", "مصرف الراجحي"] };
  const bankOf = (iban, lang) => (BANKS[iban.slice(4, 6)] || ["Bank", "البنك"])[lang === "ar" ? 1 : 0];

  function chosen(lang, [, name, bank, last, state]) {
    const t = T[lang];
    return [
      heading(t.selected, stateBadge(lang, state)),
      window.createDetails([{ label: t.name, value: name }, { label: t.bank, value: bank }, { label: t.iban, value: `SA•• •••• ${last}`, style: "mono" }]),
      alertBox({ tone: state === "verified" ? "success" : state === "unverified" ? "warning" : "info", title: t.states[state][1] }),
    ];
  }

  function pay(lang, start = "nour") {
    const side = card(...chosen(lang, T[lang].people.find(([id]) => id === start)));
    return [card(...picker(lang, { start, onPick: (person) => side.replaceChildren(...chosen(lang, person)) })), side];
  }

  /* ---------- Card ---------- */

  const SECRET = { number: "4847 2911 0283 3399", expiry: "08/29", cvv: "482", name: "SARA AL OTAIBI" };

  function cardControls(lang, { platform = "web", frozen: start = false } = {}) {
    const t = T[lang];
    const caps = [5000, 3000, 1500];
    const spent = [3120, 410, 1490];
    const on = t.channels.map((item) => item[3]);
    let frozen = start;
    const main = card();
    const places = card();
    const limits = card();

    function paintCard(focus) {
      const [title, subtitle] = frozen ? t.unfreeze : t.freeze;
      const item = window.createListItem({ title, subtitle, leading: { icon: frozen ? "unlock" : "freeze" }, trailing: "none", onClick: () => { frozen = !frozen; paint(true); } });
      const plain = { product: "purchase", last4: "3399", lang };
      main.replaceChildren(
        frozen ? stack(window.createPaymentCard({ ...plain, state: "frozen" }), said(t.noDetails)) : window.createCardDetails({ ...plain, platform, authenticate: () => wait(1100).then(() => true), load: () => Promise.resolve(SECRET) }),
        window.createList({ items: [item] }),
        window.createSpendMeter({ label: t.monthly, spent: 12000, limit: 20000, status: frozen ? "frozen" : undefined, note: t.resets, lang }),
      );
      if (focus) main.querySelector(".list-item").focus();
    }
    function paintPlaces(focus) {
      const items = t.channels.map(([icon, label, sub], index) => window.createChoice({ kind: "switch", icon, label, sub, checked: on[index], disabled: frozen, onChange: () => { on[index] = !on[index]; paintPlaces(index); } }));
      places.replaceChildren(heading(t.where), ...items);
      if (typeof focus === "number") items[focus].focus();
    }
    function paintLimits(focus) {
      const items = t.categoryNames.map((label, index) => {
        const row = el("div", "bk-limit");
        const step = (change, icon, name) => {
          const node = window.createButton({ icon, iconOnly: true, ariaLabel: name(label), variant: "secondary", size: "sm", disabled: frozen || caps[index] + change < 500 });
          node.addEventListener("click", () => { caps[index] += change; paintLimits([index, change]); });
          node.dataset.step = `${index}${change}`;
          return node;
        };
        row.append(window.createSpendMeter({ label, spent: spent[index], limit: caps[index], status: frozen ? "frozen" : undefined, lang }), step(-500, "minus", t.less), step(500, "add", t.more));
        return row;
      });
      limits.replaceChildren(heading(t.categories, beside(el("span", "ft-near", t.total), money(sum(caps, (cap) => cap), { size: "s" }))), ...items);
      if (focus) {
        const same = limits.querySelector(`[data-step="${focus.join("")}"]`);
        (same.disabled ? limits.querySelector(`[data-step="${focus[0]}500"]`) : same).focus();
      }
    }
    function paint(focus) {
      paintCard(focus);
      paintPlaces();
      paintLimits();
    }
    paint();
    return [main, stack(places, limits)];
  }

  /* ---------- Limits ---------- */

  function meters(lang) {
    const t = T[lang];
    const spend = card();
    const slot = el("div");
    const show = (value) => slot.replaceChildren(window.createSpendMeter({ label: t.monthly, spent: Number(value), limit: 10000, note: t.resets, lang }));
    show("6200");
    spend.append(heading(t.spend), slot, group({ kind: "choice", size: "sm", label: t.spend, value: "6200", options: t.spendWays.map(([value, label]) => ({ value, label })), onChange: show }));

    const values = [52000, 21500, 14200, 9800, 22500];
    const budget = card(
      heading(t.budget),
      beside(el("span", "ft-near", t.used), money(97500, { size: "s" }), el("span", "ft-near", t.of), money(120000, { size: "s", kind: "muted" })),
      window.createShareBar({ legend: "list", lang, segments: values.map((value, index) => ({ label: t.parts[index], labelAr: t.parts[index], value, amount: value, percent: Math.round(value / 1200), tone: ["1", "2", "3", "inverse", "muted"][index] })) }),
    );

    const payroll = card();
    let full = false;
    function paint(focus) {
      const have = full ? 340000 : 268400;
      const line = el("div", "bk-fund");
      const words = el("div", "ft-words");
      const note = el("span");
      if (full) note.append(t.fundNote[1]);
      else note.append(t.fundNote[0][0], money(71600, { size: "xs" }), t.fundNote[0][1]);
      words.append(el("b", "", t.funded[Number(full)]), beside(money(have, { size: "s" }), el("span", "", t.of), money(340000, { size: "s", kind: "muted" })), note);
      words.setAttribute("aria-live", "polite");
      line.append(window.createProgressRing({ value: Math.floor((have / 340000) * 100), tone: full ? "success" : "warning", size: "l", label: t.payroll }), words);
      const action = full ? button(t.reset, { variant: "secondary" }) : button(t.addMoney, { amount: "71600", amountLabel: lang === "ar" ? "ريال" : undefined });
      action.addEventListener("click", () => { full = !full; paint(true); });
      payroll.replaceChildren(heading(t.payroll), line, action);
      if (focus) action.focus();
    }
    paint();
    return [stack(spend, payroll), budget];
  }

  /* ---------- Approvals ---------- */

  const RESULT = { yes: "settled", no: "declined", wait: "pending" };

  function approvals(lang, { picked = [] } = {}) {
    const t = T[lang];
    const done = {};
    let chosenRows = [...picked];
    let list;
    const bar = el("div", "bk-bar");
    const note = said();
    const host = el("div", "bk-list");

    const total = () => sum(chosenRows, (id) => t.payments[id][2]);
    function finish(result) {
      const count = chosenRows.length;
      chosenRows.forEach((id) => { done[id] = result; });
      chosenRows = [];
      note.textContent = t.said[result](count);
      paint();
      bar.querySelector("button")?.focus();
    }
    function paintBar() {
      if (chosenRows.length) {
        const count = chosenRows.length;
        bar.replaceChildren(window.createBulkBar({
          lang, count, every: count === t.payments.filter((item, id) => !done[id]).length,
          text: beside(el("span", "", `${t.picked(count)} ·`), money(total(), { size: "s" })),
          actions: [
            { label: t.export, variant: "secondary" },
            { label: t.approve(count), variant: "secondary", onClick: () => finish("yes") },
            { label: t.reject, variant: "destructive", onClick: () => finish("no") },
          ],
          onClear: () => { chosenRows = []; paint(); host.querySelector('[role="checkbox"]')?.focus(); },
        }));
        return;
      }
      const left = t.payments.filter((item, id) => !done[id]);
      const line = el("div", "bk-bar-idle");
      line.append(el("span", "ft-near", left.length ? `${t.waiting(left.length)} ·` : t.doneAll));
      if (left.length) line.append(money(sum(left, (item) => item[2]), { size: "s" }));
      if (Object.keys(done).length) line.append(button(t.reset, { variant: "ghost", size: "sm" }, () => { Object.keys(done).forEach((id) => delete done[id]); note.textContent = ""; paint(); }));
      bar.replaceChildren(line);
    }
    function paint() {
      list = window.createColumnTable({
        lang, label: t.approvals, selected: chosenRows,
        columns: [
          { type: "checkbox" },
          { type: "avatar", label: t.beneficiary },
          { type: "slot", label: t.status, priority: "tablet", render: (row) => badge({ label: t.results[done[row.id] || "wait"], tone: RESULT[done[row.id] || "wait"], size: "sm", icon: true }) },
          { type: "amount", label: t.amount },
        ],
        rows: t.payments.map(([name, ref, amount, tone], id) => ({ id, name, ar: name, sub: ref, subAr: ref, amount: -amount, tone, locked: Boolean(done[id]) })),
        onSelect: (ids) => { chosenRows = ids; note.textContent = ""; paintBar(); },
      });
      host.replaceChildren(list);
      paintBar();
    }
    paint();
    return [bar, host, note];
  }

  /* The same job on a phone: one tap picks a row, and the actions stay above the tab bar. */
  function approvalsPhone(lang, picked) {
    const t = T[lang];
    const done = {};
    let ids = [...picked];
    const list = el("section", "scr-card");
    list.dataset.kind = "list";
    const foot = el("div");
    function finish(result) {
      ids.forEach((id) => { done[id] = result; });
      ids = [];
      paint();
    }
    function paint(focus) {
      const items = t.payments.map(([title, subtitle, amount], id) => {
        const on = ids.includes(id);
        const result = done[id];
        const item = window.createListItem({
          title, subtitle, trailing: "none",
          leadingNode: window.createChoice({ kind: "checkbox", visual: true, checked: on, disabled: Boolean(result) }),
          side: result ? badge({ label: t.results[result], tone: RESULT[result], size: "sm" }) : money(-amount, { size: "s", signed: true }),
          ...(result ? {} : { onClick: () => { ids = on ? ids.filter((one) => one !== id) : [...ids, id]; paint(id); } }),
        });
        if (!result) {
          item.setAttribute("role", "checkbox");
          item.setAttribute("aria-checked", String(on));
        }
        return item;
      });
      list.replaceChildren(...items);
      if (typeof focus === "number") items[focus].focus({ preventScroll: true });
      foot.replaceChildren();
      if (!ids.length) return;
      const bar = screens.actionBar({ actions: [button(t.reject, { variant: "destructive" }, () => finish("no")), button(t.approve(ids.length), {}, () => finish("yes"))] });
      const words = beside(el("b", "", t.picked(ids.length)), money(sum(ids, (id) => t.payments[id][2]), { size: "s" }));
      words.classList.add("bk-picked");
      bar.prepend(words);
      foot.append(bar);
    }
    paint();
    return { list, foot };
  }

  /* ---------- Upload ---------- */

  function upload(lang, step = "idle") {
    const t = T[lang];
    const host = card();
    let timer;
    let left = [];
    let ready = 45;
    let skipped = 0;
    let total = 318250;
    const file = (options) => window.createFileRow({ lang, type: "csv", name: "payroll_oct.csv", ...options });

    function idle() {
      clearInterval(timer);
      left = [...t.issues];
      ready = 45;
      skipped = 0;
      total = 318250;
      host.replaceChildren(heading(t.payroll), window.createDropzone({ lang, title: t.drop[0], hint: t.drop[1], onFiles: check }), button(t.drop[2], { variant: "secondary" }, () => check()));
    }
    function check() {
      let progress = 10;
      const draw = () => host.replaceChildren(heading(t.payroll), file({ state: "uploading", progress, meta: t.checking, onCancel: idle }));
      draw();
      timer = setInterval(() => {
        progress += 15;
        if (!host.isConnected) return clearInterval(timer);
        if (progress <= 100) return draw();
        clearInterval(timer);
        return report(true);
      }, 220);
    }
    function report(focus) {
      const stats = el("div", "bk-stats");
      [["ready", ready], ["fix", left.length], ["skipped", skipped]].forEach(([tone, count], index) => stats.append(window.createImportStat({ tone, count, label: t.stats[index] })));
      stats.setAttribute("role", "status");
      const settle = (item, fixed) => {
        left = left.filter((other) => other !== item);
        if (fixed) { ready += 1; total += item[3]; } else skipped += 1;
        report(true);
      };
      const issues = el("div", "bk-issues");
      issues.append(...left.map((item) => window.createImportIssue({ lang, row: item[0], name: item[1], reason: item[2], onFix: () => settle(item, true), onSkip: () => settle(item, false) })));
      const tools = el("div", "ft-tools");
      tools.append(button(t.again, { variant: "secondary" }, idle));
      if (left.length) tools.append(button(t.errors, { variant: "secondary", icon: "download" }, download));
      const next = button(t.go(ready), {}, finish);
      tools.append(next);
      host.replaceChildren(heading(t.payroll), file({ meta: t.checked, onRemove: idle }), stats, ...(left.length ? [issues] : []), window.createDetails([{ label: t.readyTotal, value: total, style: "total" }]), tools);
      if (focus) (issues.querySelector("button") || next).focus({ preventScroll: true });
    }
    /* A real file, so the person can fix the rows in a spreadsheet. The first mark keeps Arabic readable in Excel. */
    function download() {
      const lineOf = (cells) => cells.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(",");
      const text = [t.csv, ...left.map(([row, name, reason]) => lineOf([row, name, reason]))].join("\r\n");
      const link = el("a");
      link.href = URL.createObjectURL(new Blob([`\uFEFF${text}`], { type: "text/csv" }));
      link.download = "payroll_oct_errors.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }
    function finish() {
      const words = el("span");
      words.append(money(total, { size: "xs" }), ` · ${t.draft(48 - ready)}`);
      const again = button(t.again, { variant: "secondary" }, idle);
      host.replaceChildren(heading(t.payroll), alertBox({ tone: "success", title: t.sent(ready), description: words }), again);
      again.focus();
    }
    idle();
    if (step === "report") report();
    return [host];
  }

  /* ---------- Fees ---------- */

  /* Every line is a whole number of halalas, so the total is always the sum of the lines. */
  function feesOf(kind, amount) {
    const main = Math.round(amount * 100);
    const fee = kind === "intl" ? 3500 : main <= 250000 ? 50 : 100;
    const vat = Math.round((fee * 15) / 100);
    return { fee: fee / 100, vat: vat / 100, total: (main + fee + vat) / 100 };
  }

  function transferFees(lang) {
    const t = T[lang];
    let kind = "local";
    let amount = 1000;
    const slot = el("div");
    const note = said();
    const paint = () => {
      const { fee, vat, total } = feesOf(kind, amount);
      const over = kind === "local" && amount > 20000;
      if (over) slot.replaceChildren();
      else slot.replaceChildren(window.createDetails([
        { label: t.transfer, value: amount, style: "amount" },
        { label: t.fee[kind === "intl" ? 1 : 0], value: fee, style: "amount" },
        { label: t.vat, value: vat, style: "amount" },
        { label: t.debit, value: total, style: "total" },
      ]));
      note.dataset.tone = over ? "error" : "";
      note.replaceChildren(window.createMoneyText(t.feeNotes[over ? "over" : kind]));
    };
    const field = window.createInput({ label: t.transfer, value: "1000", format: "amount", onChange: (value) => { amount = Number(String(value).replace(/[^\d.]/g, "")) || 0; paint(); } });
    paint();
    return card(group({ kind: "choice", size: "sm", label: t.kind, value: kind, options: t.kinds.map(([value, label]) => ({ value, label })), onChange: (value) => { kind = value; paint(); } }), field, slot, note);
  }

  /* The code on a Saudi tax invoice: seller, VAT number, time, total and VAT, each with its number and length. */
  function invoiceCode() {
    const bytes = ["Hala Business", "300123456789003", "2026-10-19T12:41:00Z", "13800.00", "1800.00"].flatMap((text, index) => {
      const value = [...new TextEncoder().encode(text)];
      return [index + 1, value.length, ...value];
    });
    return btoa(String.fromCharCode(...bytes));
  }

  function invoice(lang) {
    const t = T[lang];
    const [number, vatNumber, subtotal, discount, before, vat, total] = t.invoiceRows;
    const qr = el("div", "bk-qr");
    const image = window.createQrCode({ data: invoiceCode(), size: "s", logo: false, lang });
    image.setAttribute("aria-label", t.scan);
    qr.append(image);
    return card(heading(t.invoice), window.createDetails([
      { label: number, value: "INV-2041", style: "mono" },
      { label: vatNumber, value: "300 1234 5678 9003", style: "mono" },
      { label: subtotal, value: 12400, style: "amount" },
      { label: discount, value: -400, style: "amount", signed: true },
      { label: before, value: 12000, style: "amount" },
      { label: vat, value: 1800, style: "amount" },
      { label: total, value: 13800, style: "total" },
    ]), qr);
  }

  /* ---------- Private details ---------- */

  /* Asks for the PIN. place(overlay) puts it over the screen it belongs to. */
  function askPin(lang, id, platform, place, onDone) {
    const t = T[lang];
    let typed = 0;
    const dots = el("span", "ft-dots bk-dots");
    dots.setAttribute("role", "img");
    const paint = () => {
      dots.replaceChildren(...Array.from({ length: 4 }, (_, index) => {
        const dot = el("span", "ft-dot");
        dot.dataset.on = String(index < typed);
        return dot;
      }));
      dots.setAttribute("aria-label", t.digits(typed));
    };
    paint();
    let overlay;
    const finish = () => { overlay.requestClose(); onDone(); };
    const press = (kind) => {
      if (kind === "biometric") return finish();
      typed = Math.max(0, Math.min(4, typed + (kind === "delete" ? -1 : 1)));
      paint();
      if (typed === 4) wait(200).then(finish);
      return undefined;
    };
    const pad = window.createKeypad({ type: "pin", lang, onKey: press });
    overlay = window.createOverlay({
      kind: platform === "web" ? "modal" : "sheet", ...(platform === "web" ? { type: "small" } : {}), lang, open: false,
      title: t.pin, text: t.pinNote[id], content: [dots, pad], ...place.options,
      onClose: () => overlay.remove(),
    });
    overlay.addEventListener("keydown", (event) => {
      if (/^\d$/.test(event.key)) press("digit");
      else if (event.key === "Backspace") press("delete");
    });
    place.host().append(overlay);
    overlay.open();
  }

  const masks = new Set();
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "hidden") return;
    masks.forEach((mask) => { if (mask.node.isConnected) mask.hide(); else masks.delete(mask); });
  });

  function privateRows(lang, { platform = "web", place }) {
    const t = T[lang];
    const host = card();
    host.dataset.kind = "list";
    const until = {};
    let timer;
    const VALUE = {
      iban: (on) => latin(on ? "SA03 8000 0000 6080 1016 7519" : "SA03 •••• 7519"),
      card: (on) => latin(on ? SECRET.number : "•••• 3399"),
      salary: (on) => money(18500, { size: "s", masked: !on }),
    };
    const isOn = (id) => until[id] > Date.now();
    function paint(focus) {
      const items = t.secrets.map(([id, title, level]) => {
        const on = isOn(id);
        const action = button(on ? t.hide : t.show, { variant: "secondary", size: "sm" }, () => {
          if (on) { delete until[id]; paint(id); } else if (level === "low") show(id);
          else askPin(lang, id, platform, place, () => show(id));
        });
        action.dataset.secret = id;
        action.setAttribute("aria-label", `${on ? t.hide : t.show}: ${title}`);
        const logged = on && id === "salary" ? ` · ${t.logged}` : "";
        const item = window.createListItem({ title, subtitle: " ", meta: on ? `${t.hides(Math.max(1, Math.ceil((until[id] - Date.now()) / 1000)))}${logged}` : (level === "low" ? t.atOnce : `${t.ways[platform]}${level === "high" ? t.log : ""}`), end: action });
        item.querySelector(".list-subtitle").replaceChildren(VALUE[id](on));
        item.classList.add("bk-secret");
        return item;
      });
      host.replaceChildren(...items);
      if (focus) host.querySelector(`[data-secret="${focus}"]`)?.focus({ preventScroll: true });
    }
    function show(id) {
      until[id] = Date.now() + 30000;
      paint(id);
      clearInterval(timer);
      timer = setInterval(() => {
        const open = Object.keys(until);
        open.forEach((key) => { if (!isOn(key)) delete until[key]; });
        if (!host.isConnected || !open.length) return clearInterval(timer);
        const active = host.contains(document.activeElement) ? document.activeElement.dataset.secret : "";
        return paint(active);
      }, 1000);
    }
    masks.add({ node: host, hide: () => { Object.keys(until).forEach((key) => delete until[key]); paint(); } });
    paint();
    return [host];
  }

  /* ---------- Screens ---------- */

  const NAMES = { pay: "Pay to", card: "Card", limits: "Limits", bulk: "Approvals", upload: "Upload", fees: "Fees", mask: "Private details" };
  const ACTIVE = { pay: "transfers", card: "cards", limits: "cards", bulk: "transactions", upload: "payroll", fees: "transfers", mask: "settings" };

  function split(nodes, kind) {
    const node = el("div", "bk-split");
    if (kind) node.dataset.kind = kind;
    node.append(...nodes);
    return node;
  }

  function parts(id, lang, platform, place) {
    if (id === "pay") return pay(lang);
    if (id === "card") return cardControls(lang, { platform });
    if (id === "limits") return meters(lang);
    if (id === "bulk") return approvals(lang, { picked: [0, 2, 4] });
    if (id === "upload") return upload(lang, "report");
    if (id === "fees") return [transferFees(lang), invoice(lang)];
    return privateRows(lang, { platform, place });
  }

  function webScreen(id, { lang, theme }) {
    const t = T[lang];
    let root;
    const place = { options: { contained: true }, host: () => root };
    const body = parts(id, lang, "web", place);
    root = web({ lang, theme, active: ACTIVE[id], body: [pageHeader({ lang, crumbs: [t.home, t.jobs[id]], title: t.jobs[id] }), ...(["bulk", "upload", "mask"].includes(id) ? body : [split(body, id)])] });
    return root;
  }

  function appScreen(id, { lang, theme, platform }) {
    const t = T[lang];
    const common = { lang, platform, theme };
    let frame;
    const inScreen = () => frame.querySelector(".studio-screen");
    if (id === "pay") {
      const entry = window.createAmountEntry({ lang, value: 1000, balance: 45000, keypad: true });
      frame = phone({ ...common, background: "primary", bar: { type: "modal", title: t.jobs.pay }, body: [entry], footer: [window.createKeypad({ type: "amount", lang, onKey: (kind, digit) => entry.press(kind, digit) })] });
      const [field, count, list, foot] = picker(lang);
      field.querySelector(".input-label")?.remove();
      inScreen().append(window.createOverlay({ kind: "sheet", contained: true, open: true, fixed: true, state: "full", lang, title: t.payTo, content: [field, count, list, foot] }));
      return frame;
    }
    if (id === "bulk") {
      const { list, foot } = approvalsPhone(lang, [0, 2, 4]);
      frame = phone({ ...common, bar: { type: "standard", title: t.jobs.bulk }, body: [list], footer: [foot], tabs: "home" });
      return frame;
    }
    const place = { options: { contained: true }, host: inScreen };
    frame = phone({ ...common, bar: { type: "standard", title: t.jobs[id] }, body: parts(id, lang, platform, place) });
    return frame;
  }

  /* ---------- Page ---------- */

  const now = () => (["ios", "android"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "web");
  const state = { platform: now(), job: "card", lang: "en", theme: scroll?.dataset.theme === "dark" ? "dark" : "light" };

  const SNIPPETS = {
    web: {
      pay: ["createListItem({", `  title: "Nour Trading Co",`, `  subtitle: "Al Rajhi Bank · •• 7519",`, `  leading: { initials: "NT", tone: 2 },`, `  side: createBadge({ label: "Verified", tone: "settled", size: "sm" }),`, "  selected: true,", "  onClick: () => pick(beneficiary),", "});"],
      card: ["createCardDetails({", `  product: "purchase",`, `  last4: "3399",`, "  authenticate: askForPasskey, // before anything is loaded", "  load: () => getCardDetails(cardId),", "  seconds: 30,", "});", "", `createSpendMeter({ label: "Monthly limit", spent: 12000, limit: 20000, note: "Resets 1 Nov" });`],
      limits: ["// Near from 80%, over after 100%.", `createSpendMeter({ label: "Monthly limit", spent: 8600, limit: 10000 });`, "", `createProgressRing({ value: 78, tone: "warning", size: "l", label: "October payroll" });`],
      bulk: ["createColumnTable({", "  columns, rows, // locked: true for a row that is already settled", "  onSelect: (ids) => {", "    bar.replaceChildren(createBulkBar({", "      count: ids.length,", "      every: ids.length === openRows, // ticks the box when no row is left out", "      text: countAndTotal(ids),", "      actions: [", `        { label: "Export", variant: "secondary", onClick: exportRows },`, "        { label: `Approve ${ids.length}`, variant: \"secondary\", onClick: approve },", `        { label: "Reject", variant: "destructive", onClick: reject },`, "      ],", "      onClear: clearRows,", "    }));", "  },", "});"],
      upload: [`createImportStat({ tone: "ready", count: 45, label: "Ready to pay" });`, "", "createImportIssue({", "  row: 12,", `  name: "Khalid Al-Harbi",`, `  reason: "The IBAN has 23 characters. It needs 24.",`, "  onFix: openRow,", "  onSkip: skipRow,", "});"],
      fees: ["// Count in halalas, so the lines always add up to the total.", "const vat = Math.round((feeInHalalas * 15) / 100);", "", "createDetails([", `  { label: "Transfer amount", value: 1000, style: "amount" },`, `  { label: "Transfer fee", value: 0.5, style: "amount" },`, `  { label: "VAT (15%) on the fee", value: vat / 100, style: "amount" },`, `  { label: "You pay", value: 1000.58, style: "total" },`, "]);"],
      mask: ["// Ask the server for the full value only after the check.", "const value = await reveal(cardId, proof);", "show(value);", "setTimeout(hide, 30000);", "", `document.addEventListener("visibilitychange", () => {`, "  if (document.hidden) hide();", "});"],
    },
    ios: {
      pay: ["List(results) { beneficiary in", "    Button { pick(beneficiary) } label: {", "        HalaListItem(beneficiary)", "    }", "    .accessibilityAddTraits(beneficiary == selected ? .isSelected : [])", "}", `.searchable(text: $query, prompt: "Name, bank or last 4 digits")`],
      card: [`Toggle("Freeze card", isOn: $isFrozen)`, "", "Section(\"Where it works\") {", `    Toggle("Online payments", isOn: $allowsOnline)`, `    Toggle("ATM withdrawals", isOn: $allowsATM)`, `    Toggle("Payments abroad", isOn: $allowsAbroad)`, "}", ".disabled(isFrozen)"],
      limits: ["ProgressView(value: spent, total: limit) {", `    Text("Monthly limit")`, "} currentValueLabel: {", "    HalaAmountText(limit - spent)", "}", ".tint(meterColor)"],
      bulk: ["List(payments, selection: $selected) { payment in", "    HalaListItem(payment)", "        .selectionDisabled(payment.isSettled)", "}", ".toolbar { EditButton() }", ".safeAreaInset(edge: .bottom) {", "    if !selected.isEmpty {", "        HalaBulkBar(count: selected.count, total: selectedTotal)", "    }", "}"],
      upload: ["content.fileImporter(", "    isPresented: $isPicking,", "    allowedContentTypes: [.commaSeparatedText, .spreadsheet]", ") { result in", "    guard case .success(let url) = result else { return }", "    guard url.startAccessingSecurityScopedResource() else { return }", "    defer { url.stopAccessingSecurityScopedResource() }", "    check(url)", "}"],
      fees: ["LabeledContent(\"Transfer fee\") { HalaAmountText(quote.fee) }", "LabeledContent(\"VAT (15%) on the fee\") { HalaAmountText(quote.vat) }", "LabeledContent(\"You pay\") { HalaAmountText(quote.total) }", "    .fontWeight(.semibold)"],
      mask: ["Text(isShown ? iban : maskedIBAN)", "    .monospaced()", "    .privacySensitive()", "    .onChange(of: scenePhase) { _, phase in", "        if phase != .active { isShown = false }", "    }", "    .task(id: isShown) {", "        guard isShown else { return }", "        try? await Task.sleep(for: .seconds(30))", "        isShown = false", "    }"],
    },
    android: {
      pay: ["ListItem(", "    headlineContent = { Text(beneficiary.name) },", "    supportingContent = { Text(beneficiary.bankAndLast4) },", "    trailingContent = { HalaStatusBadge(beneficiary.state) },", "    modifier = Modifier.selectable(", "        selected = beneficiary == selected,", "        role = Role.RadioButton,", "        onClick = { onPick(beneficiary) },", "    ),", ")"],
      card: ["ListItem(", "    headlineContent = { Text(stringResource(R.string.online_payments)) },", "    trailingContent = {", "        Switch(checked = isOnline, onCheckedChange = null, enabled = !isFrozen)", "    },", "    modifier = Modifier.toggleable(", "        value = isOnline,", "        enabled = !isFrozen,", "        role = Role.Switch,", "        onValueChange = onOnlineChange,", "    ),", ")"],
      limits: ["LinearProgressIndicator(", "    progress = { (spent / limit).toFloat().coerceIn(0f, 1f) },", "    color = meterColor,", "    modifier = Modifier.semantics { stateDescription = amountLeft },", ")"],
      bulk: ["ListItem(", "    headlineContent = { Text(payment.name) },", "    leadingContent = { Checkbox(checked = isPicked, onCheckedChange = null) },", "    trailingContent = { HalaAmountText(payment.amount) },", "    modifier = Modifier.toggleable(", "        value = isPicked,", "        enabled = !payment.isSettled,", "        role = Role.Checkbox,", "        onValueChange = { onPick(payment) },", "    ),", ")"],
      upload: ["val picker = rememberLauncherForActivityResult(", "    ActivityResultContracts.OpenDocument()", ") { uri -> uri?.let(onCheckFile) }", "", "Button(onClick = {", "    picker.launch(arrayOf(", `        "text/csv",`, `        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",`, "    ))", "}) { Text(stringResource(R.string.upload_payroll)) }"],
      fees: ["HalaDetailRow(stringResource(R.string.transfer_fee)) { HalaAmountText(quote.fee) }", "HalaDetailRow(stringResource(R.string.vat_on_fee)) { HalaAmountText(quote.vat) }", "HalaDetailRow(stringResource(R.string.you_pay)) { HalaAmountText(quote.total) }"],
      mask: ["LifecycleEventEffect(Lifecycle.Event.ON_PAUSE) { isShown = false }", "", "LaunchedEffect(isShown) {", "    if (isShown) {", "        delay(30.seconds)", "        isShown = false", "    }", "}", "", "Text(if (isShown) iban else maskedIban, fontFamily = HalaMono)"],
    },
  };
  const snippets = () => Object.fromEntries(Object.entries(SNIPPETS).map(([platform, jobs]) => [platform, jobs[state.job].join("\n")]));
  const codeNotes = {
    web: "Limits, fees and permissions are checked again on the server.",
    ios: "The Hala names are suggested until the iOS library is ready.",
    android: "The Hala names are suggested until the Android library is ready.",
  };

  screens.samples.banking = (view) => (view.platform === "web" ? fit(webScreen("card", view), 1120) : appScreen("card", view));

  build({
    page: "banking",
    group: ["Patterns", "#card"],
    title: "Banking",
    updated: "24 Dec 2026",
    lede: "Seven jobs of a business bank, from choosing who to pay to showing a private number.",
    figma: `${FIGMA_FILE}?node-id=435-383`,
    source: `${REPO}/documentation/banking.js`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        api.props.replaceChildren();
        choose(api.props, "Job", Object.entries(NAMES), state.job, (value) => { state.job = value; draw(); });
        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(
          segment("Platform", [["web", "Web"], ["ios", "iOS"], ["android", "Android"]], state.platform, (value) => { state.platform = value; codeTab.setPlatform(value); draw(); }),
          segment("Language", [["en", "English"], ["ar", "العربية"]], state.lang, (value) => { state.lang = value; draw(); }),
          segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => { state.theme = value; draw(); }),
        );
        bar.append(tools);
        const shot = el("div", "ft-shot");
        shot.append(state.platform === "web" ? fit(webScreen(state.job, state), 1120) : appScreen(state.job, state));
        const stage = el("div", "ty-stage ft-stage");
        stage.append(shot);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      /* Overview */
      const both = (id, title, sub, make) => {
        const block = withId(id, section(title, sub));
        ["en", "ar"].forEach((lang) => {
          const cell = scope(el("div", "bk-both"), lang);
          cell.append(...[].concat(make(lang)));
          block.append(cell);
        });
        return block;
      };
      const people = pair("bank-beneficiary", "Pay to", "Search by name, bank or last 4 digits. Add someone new without leaving the transfer.", (lang) => pay(lang));
      people.append(lines([
        ["Verified", "The name matches the account at the bank. Pay as normal.", beside(stateBadge("en", "verified"), stateBadge("ar", "verified"))],
        ["Unverified", "The name did not match, or is not confirmed yet. Ask the person to check it before sending.", beside(stateBadge("en", "unverified"), stateBadge("ar", "unverified"))],
        ["New", "The first payment to this person. Show one warning.", beside(stateBadge("en", "fresh"), stateBadge("ar", "fresh"))],
      ]));
      const controls = both("bank-card", "Card and controls", "Freeze, limits and private numbers sit next to the card.", (lang) => split(cardControls(lang), "card"));
      const limits = both("bank-meters", "Limits", "One meter for one question, always with the amount left.", (lang) => split(meters(lang), "limits"));
      const bulk = both("bank-bulk", "Approvals", "The bar shows when a row is ticked, with the count and the total.", (lang) => approvals(lang, { picked: lang === "en" ? [0, 2, 4] : [] }));
      const files = pair("bank-upload", "Upload", "The summary comes first, then each problem with its row and how to fix it.", (lang) => upload(lang, lang === "en" ? "report" : "idle"));
      const fees = pair("bank-fees", "Fees and VAT", "The VAT is on the fee, not on the money sent. The same list is used in reviews, receipts and invoices.", (lang) => [transferFees(lang), invoice(lang)]);
      const hidden = pair("bank-mask", "Private details", "Hidden first. A shown number hides after 30 seconds, or when the page goes to the background.", (lang) => {
        const cell = el("div");
        cell.append(...privateRows(lang, { place: { options: {}, host: () => cell } }));
        return cell;
      });

      const modes = { theme: state.theme, platform: state.platform };
      const phones = withId("bank-mobile", section("In the app", "Pay to opens as a sheet, the controls sit under the card, and the actions stay above the tab bar."));
      const host = el("div", "ft-phones bk-phones");
      phones.append(host);
      const paintPhones = () => host.replaceChildren(...["en", "ar"].flatMap((lang) => ["pay", "card", "bulk"].map((id) => {
        const cell = el("div", "ft-phone");
        cell.append(appScreen(id, { lang, theme: modes.theme, platform: modes.platform === "android" ? "android" : "ios" }));
        return cell;
      })));

      const list = withId("bank-rules", section("Do and don't", ""));
      list.append(dos([
        [true, "Show on every row if the name is verified."],
        [false, "Make people leave the transfer to add someone new."],
        [true, "Keep freeze, limits and the number next to the card. A freeze works at once."],
        [false, "Show the full card number or CVV without a PIN or Face ID."],
        [true, "Show the amount used and the amount left, not only the bar."],
        [false, "Use more than 5 parts in a split. Put the rest in Other."],
        [true, "Put the count in the button: Approve 3."],
        [false, "Let people tick a row that has no action."],
        [true, "Let people continue with the good rows of a file."],
        [false, "Hide a fee until after the person confirms."],
        [true, "Hide private numbers again after 30 seconds."],
        [false, "Hide what people need to check, such as the name or the last 4 digits."],
      ]));
      panes.overview.append(people, controls, limits, bulk, files, fees, hidden, phones, list);

      /* Usage */
      const secrets = section("What needs a check", "");
      secrets.append(table(["Detail", "Risk", "To show it"], [
        ["Your own IBAN", "Low", "One press"],
        ["Card number, expiry and CVV", "Medium", "PIN or Face ID"],
        ["A salary, and other payroll data", "High", "PIN or Face ID each time. The view is saved in the audit log."],
      ]));
      panes.usage.replaceChildren(
        rows("Which meter", "", [
          ["Bar", "How much of one limit is used."],
          ["Split bar", "Where one budget went. Up to 5 parts."],
          ["Ring", "How close something is to complete, such as the money for payroll."],
        ]),
        rows("Approving many at once", "", [
          ["Count and total", "Both are in the bar, so the approver knows what they sign."],
          ["Order", "Export, Approve, then Reject. The red action is last."],
          ["After", "Each row keeps its result, and cannot be ticked again."],
        ]),
        rows("Checking a file", "", [
          ["Before", "Say the file types and the most rows it can have."],
          ["Problem", "The row number, the name, what is wrong and what to do."],
          ["Continue", "The good rows go on. The others are saved as a draft."],
        ]),
        rows("Tax invoice", "", [
          ["Always there", "The VAT number and the QR code."],
          ["Discount", "It comes off before the VAT."],
          ["Rounding", "Each line has two decimals. The total is the sum of the lines."],
        ]),
        secrets,
      );

      /* Code */
      const codeSection = section("Code", "The job chosen above.");
      codeSection.append(codeTab);
      panes.code.append(codeSection);

      /* Specs */
      const meterSpec = section("Meter levels", "The same for a card, a category and a budget.");
      meterSpec.append(table(["Level", "From", "Colour"], [
        ["Normal", "0%", "Green"],
        ["Near", "80%", "Amber, with the share used"],
        ["Over", "Above 100%", "Red, with the amount over"],
        ["Frozen", "Any", "Grey"],
      ]));
      const feeSpec = section("Fees in the example", "Take the real fees from the server. Local fees follow the SAMA tariff.");
      feeSpec.append(table(["Transfer", "Fee", "VAT on the fee"], [
        ["Local, up to SAR 2,500", money(0.5, { size: "s" }), money(0.08, { size: "s" })],
        ["Local, over SAR 2,500 and up to SAR 20,000", money(1, { size: "s" }), money(0.15, { size: "s" })],
        ["International (example)", money(35, { size: "s" }), money(5.25, { size: "s" })],
      ].map(([name, ...cells]) => [window.createMoneyText(name), ...cells])));
      const limitSpec = section("Values", "");
      limitSpec.append(table(["Item", "Value"], [
        ["A shown number hides after", "30 seconds"],
        ["PIN", "4 digits"],
        ["One step of a category limit", money(500, { size: "s" })],
        ["Rows in one file", "2,000"],
        ["VAT number", "15 digits, starts and ends with 3"],
        ["Masked IBAN", code("SA03 •••• 7519")],
      ]));
      panes.specs.append(meterSpec, feeSpec, limitSpec);

      /* Accessibility */
      panes.accessibility.append(rows("For screen readers and keyboards", "", [
        ["Pay to", "The number of results is read after each search. The chosen row is marked as pressed."],
        ["Freeze", "The focus stays on the button, and its name changes to Unfreeze card."],
        ["Meter", "Read as the amount used and the limit, not as a percentage alone."],
        ["Approvals", "Each box says whose payment it is. The header box ticks every open row."],
        ["Results", "“3 approved” is read when it happens, without moving the focus away from the table."],
        ["Private details", "Each button says what it shows. The focus goes back to it after the PIN."],
        ["PIN", "The digits are never read, only how many were typed. The number keys work too."],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const entries = el("div", "studio-log");
      const news = el("div");
      const day = el("time", "", "2026-12-24");
      day.dateTime = "2026-12-24";
      news.append(day, el("b", "", "Docs"), el("span", "", "In Arabic, the dots come before the last four digits, as in Figma."));
      entries.append(news);
      const entry = el("div");
      const time = el("time", "", "2026-12-23");
      time.dateTime = "2026-12-23";
      entry.append(time, el("b", "", "Docs"), el("span", "", "Page rebuilt from the real components, now also in Arabic. The meters turn amber at 80%, as in Figma, not 75%. The local transfer fees follow the new SAMA tariff."));
      entries.append(entry);
      log.append(entries);
      panes.changelog.append(log);

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        Object.assign(modes, { theme: state.theme, platform: state.platform });
        codeTab.setPlatform(state.platform);
        draw();
        paintPhones();
      });
      draw();
      paintPhones();
    },
  });
})();
