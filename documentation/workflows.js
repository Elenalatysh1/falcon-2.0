/* Workflows docs page. Load after screens.js.
   The step screens follow the Workflows component and the Order card templates in Figma. The four journeys are written here. */
(function () {
  const studio = window.halaStudio;
  const screens = window.halaScreens;
  const page = document.querySelector('[data-page="workflows"]');
  if (!studio || !screens || !page) return;
  const { build, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const { flow, flowPhone, phone, fit, actionBar } = screens;
  const badge = (options) => window.createBadge(options);
  const button = (label, extra = {}) => window.createButton({ label, variant: "primary", size: "md", ...extra });
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");
  const code = (text) => ({ text, code: true });

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    /* "SAR 20,000" in the copy is drawn with the Riyal sign. */
    if (text != null) node.append(window.createMoneyText(String(text)));
    return node;
  }

  /* ---------- The step screens ---------- */

  const T = {
    en: {
      crumbs: ["Users", "Invite new user"], steps: ["User details", "Permissions", "Summary"], next: "Next step", send: "Send invite",
      details: "User details", account: "Account details", accountStep: "Details", detailsNote: "Enter the details as they are in the person’s documents.",
      name: "Full name", id: "National ID or Iqama", birth: "Date of birth", mobile: "Mobile number", email: "Email",
      last: "Last name", first: "First name", cr: "CR number", opened: "Account opening date", work: "Company phone number", workEmail: "Company email",
      togo: (n) => `${n} digits to go`,
      permissions: "Permissions", permissionsNote: "Choose what this person can do.", all: "Select all permissions", verify: "Can approve as well",
      list: [["Internal transfers", "Between your own accounts"], ["Local transfers", "To any bank in the Kingdom"], ["SADAD", "Government payments and bills"], ["POS", "Request and manage terminals"], ["Users", "Add and remove people"]],
      summary: "Summary", summaryNote: "Check the details before you send the invite.",
      rows: [["Full name", "Mona Alharbi"], ["National ID or Iqama", "1098 •••• 12"], ["Mobile number", "+966 50 333 1212"], ["Email", "mona@khamis.sa"], ["Permissions", "5 of 5"]],
      order: "Order card", orderSteps: ["Card type", "Design", "Review"],
      types: [["Purchase card", "Physical or virtual · no issuance fee", "purchase"], ["Hurr Business Card", "Regional designs · issuance fee", "hurr-sadu"]],
      designs: [["Sadu", "Bedouin weave", "hurr-sadu"], ["Najdi", "Diriyah", "hurr-najdi"], ["Nafud", "Empty Quarter", "hurr-nafud"]],
      use: "Use this design", confirm: "Confirm request", agree: "I agree to the card terms and fees.",
      offer: { name: "Hurr Business · Najdi", type: "Physical · pre-printed", facts: [["Delivery", "3 business days"], ["Delivery fee", "Free"]], fees: ["Issuance fee", "VAT (15%)", "Launch offer"] },
    },
    ar: {
      crumbs: ["المستخدمون", "دعوة مستخدم"], steps: ["بيانات المستخدم", "الصلاحيات", "الملخص"], next: "الخطوة التالية", send: "إرسال الدعوة",
      details: "بيانات المستخدم", account: "بيانات الحساب", accountStep: "البيانات", detailsNote: "أدخل البيانات كما هي في مستندات الشخص.",
      name: "الاسم الكامل", id: "رقم الهوية أو الإقامة", birth: "تاريخ الميلاد", mobile: "رقم الجوال", email: "البريد الإلكتروني",
      last: "اسم العائلة", first: "الاسم الأول", cr: "رقم السجل التجاري", opened: "تاريخ فتح الحساب", work: "رقم هاتف المنشأة", workEmail: "بريد المنشأة",
      togo: (n) => (n === 1 ? "بقي رقم واحد" : n === 2 ? "بقي رقمان" : `بقي ${n} أرقام`),
      permissions: "الصلاحيات", permissionsNote: "اختر ما يمكن لهذا الشخص فعله.", all: "تحديد كل الصلاحيات", verify: "يمكنه الموافقة أيضاً",
      list: [["التحويلات الداخلية", "بين حساباتك"], ["التحويلات المحلية", "إلى أي بنك في المملكة"], ["سداد", "المدفوعات الحكومية والفواتير"], ["نقاط البيع", "طلب الأجهزة وإدارتها"], ["المستخدمون", "إضافة الأشخاص وحذفهم"]],
      summary: "الملخص", summaryNote: "راجع البيانات قبل إرسال الدعوة.",
      rows: [["الاسم الكامل", "منى الحربي"], ["رقم الهوية أو الإقامة", "1098 •••• 12"], ["رقم الجوال", "+966 50 333 1212"], ["البريد الإلكتروني", "mona@khamis.sa"], ["الصلاحيات", "5 من 5"]],
      order: "طلب بطاقة", orderSteps: ["نوع البطاقة", "التصميم", "المراجعة"],
      types: [["بطاقة المشتريات", "فعلية أو افتراضية · بدون رسوم إصدار", "purchase"], ["بطاقة حُر للأعمال", "تصاميم محلية · تطبق رسوم الإصدار", "hurr-sadu"]],
      designs: [["السدو", "نسيج البادية", "hurr-sadu"], ["الشرفات النجدية", "الدرعية", "hurr-najdi"], ["كثبان النفود", "الربع الخالي", "hurr-nafud"]],
      use: "استخدم هذا التصميم", confirm: "تأكيد الطلب", agree: "أوافق على شروط البطاقة والرسوم.",
      offer: { name: "حُر للأعمال · نجدي", type: "فعلية · مطبوعة مسبقاً", facts: [["التوصيل", "3 أيام عمل"], ["رسوم التوصيل", "مجاناً"]], fees: ["رسوم الإصدار", "ضريبة القيمة المضافة (15%)", "عرض الإطلاق"] },
    },
  };

  const input = (label, extra = {}) => window.createInput({ label, size: "lg", ...extra });
  const mobile = (t, label, value = "5033312") => input(label, { value, format: "phone", prefix: "+966", phone: { togo: t.togo } });

  function fields(lang, two) {
    const t = T[lang];
    const wrap = el("div", "scr-fields");
    const date = (label, value) => input(label, { value, mono: true });
    if (!two) wrap.append(input(t.name), input(t.id), date(t.birth, "12/12/1994"), mobile(t, t.mobile), input(t.email));
    else {
      wrap.append(input(t.first), input(t.last), input(t.id), input(t.cr), date(t.birth, "12/12/1994"), date(t.opened, "12/12/2026"),
        mobile(t, t.mobile), mobile(t, t.work, "5044412"), input(t.email), input(t.workEmail));
    }
    return wrap;
  }

  /* The switch at the top turns every permission on or off.
     select: a checkbox in its place, for a component page: { value: "on" | "off" | "mixed", error: the message, ...options of createChoice }. */
  function permissions(lang, select) {
    const t = T[lang];
    const wrap = el("div", "wf-permissions");
    const { value = "on", error, ...extra } = select || {};
    const on = t.list.map((_, index) => (value === "off" || (value === "mixed" && index > 1) ? [false, false] : [true, index < 4]));
    let touched = false;
    function paint() {
      touched = touched || wrap.childElementCount > 0;
      const all = on.every(([main, sub], index) => main && (index === 4 || sub));
      const head = el("div", select ? "wf-permission" : "wf-permission wf-permission-all");
      const flipAll = () => {
        on.forEach((entry, index) => { entry[0] = !all; entry[1] = !all && index < 4; });
        paint();
      };
      if (select) {
        head.append(window.createChoice({ kind: "checkbox", label: t.all, checked: all, mixed: !all && on.some(([main]) => main), ...(touched ? {} : { ...extra, error: Boolean(error) }), onChange: flipAll }));
        if (error && !touched) {
          const message = el("p", "ft-note", error);
          message.dataset.tone = "error";
          head.append(message);
        }
      } else head.append(el("span", "", t.all), window.createChoice({ kind: "switch", bare: true, label: t.all, checked: all, onChange: flipAll }));
      wrap.replaceChildren(head, ...t.list.map(([label, sub], index) => {
        const row = el("div", "wf-permission");
        row.append(window.createChoice({ kind: "checkbox", label, sub, checked: on[index][0], disabled: extra.disabled, onChange: () => {
          on[index][0] = !on[index][0];
          if (!on[index][0]) on[index][1] = false;
          paint();
        } }));
        if (index < 4) {
          const child = window.createChoice({ kind: "checkbox", label: t.verify, checked: on[index][1], disabled: extra.disabled || !on[index][0], onChange: () => { on[index][1] = !on[index][1]; paint(); } });
          child.classList.add("wf-permission-sub");
          row.append(child);
        }
        return row;
      }));
    }
    paint();
    return wrap;
  }

  function summary(lang) {
    const card = el("section", "scr-card");
    card.append(window.createDetails(T[lang].rows.map(([label, value]) => ({ label, value, style: /^[+\d]/.test(value) && !/من|of/.test(value) ? "mono" : "text" }))));
    return card;
  }

  const stepper = (lang, names, current) => window.createStepper({ steps: names, current, lang, label: names[current - 1] });

  const arrow = (lang, extra = {}) => window.createButton({ variant: "primary", size: "lg", shape: "wide", icon: "forward", iconOnly: true, ariaLabel: T[lang].next, ...extra });

  /* step: 1 details, 2 permissions, 3 summary. go(step) runs from the main button. */
  function userStep(step, lang, { two, go, sticky, select } = {}) {
    const t = T[lang];
    const last = step === 3;
    const action = last
      ? button(t.send, { size: "lg" })
      : arrow(lang);
    if (go && !last) action.addEventListener("click", () => go(step + 1));
    return {
      lang, sticky, crumbs: t.crumbs, stepper: stepper(lang, two ? [t.accountStep, ...t.steps.slice(1)] : t.steps, step), width: two && step === 1 ? "two" : "one", action,
      title: [two ? t.account : t.details, t.permissions, t.summary][step - 1],
      note: [t.detailsNote, t.permissionsNote, t.summaryNote][step - 1],
      body: [step === 1 ? fields(lang, two) : step === 2 ? permissions(lang, select) : summary(lang)],
    };
  }

  /* The Order card steps in the app. A task has no tab bar, only its own top bar.
     show: what a component page asks for. product: the card of one type, size: of the small cards, selected and onPick: the design.
     terms: nodes in the place of the checkbox over the last button. */
  function cardStep(step, lang, platform, theme, go, { terms, ...show } = {}) {
    const t = T[lang];
    /* A Hurr card has the second type, every other card the first. */
    const own = String(show.product).startsWith("hurr") ? 1 : 0;
    const types = t.types.map(([title, subtitle, product], index) => (show.product && index === own ? [own ? title : window.PAYMENT_CARD_PRODUCTS[show.product][lang === "ar" ? "ar" : "name"], subtitle, show.product] : [title, subtitle, product]));
    const chosen = show.selected || "hurr-najdi";
    const next = (label) => {
      const node = button(label);
      if (go && step < 3) node.addEventListener("click", () => go(step + 1));
      return node;
    };
    const body = [stepper(lang, t.orderSteps, step)];
    let footer;
    if (step === 1) {
      body.push(...types.map(([title, subtitle, product]) => window.createListItem({
        title, subtitle, leadingNode: window.createCardMini({ product, size: show.size || "s" }), trailing: "chevron", onClick: go ? () => go(2) : undefined,
      })));
    } else if (step === 2) {
      const face = el("div", "wf-face");
      const draw = (product) => face.replaceChildren(window.createPaymentCard({ product, last4: "5842", lang }));
      draw(chosen);
      body.push(face, window.createDesignOptions({ lang, selected: chosen, options: t.designs.map(([title, subtitle, product]) => ({ product, title, subtitle })), onChange: (option) => { draw(option.product); show.onPick?.(option.product); } }));
      footer = [actionBar({ actions: [next(t.use)] })];
    } else {
      body.push(window.createCardOfferSummary({
        lang, product: "hurr-najdi", ...t.offer, reference: "042917001824",
        fees: [[100], [15], [-115, "success"]].map(([amount, tone], index) => ({ label: t.offer.fees[index], amount, tone })),
      }));
      const confirm = next(t.confirm);
      const bar = actionBar({ actions: [confirm] });
      const agree = (checked) => {
        const node = window.createChoice({ kind: "checkbox", label: t.agree, checked, onChange: () => { node.replaceWith(agree(!checked)); bar.querySelector(".choice").focus(); } });
        return node;
      };
      bar.prepend(...(terms || [agree(false)]));
      /* The button waits for the box. When the box shows an error, the button was the one that asked for it. */
      const follow = () => {
        const { checked, error } = bar.querySelector(".choice").dataset;
        confirm.disabled = checked !== "true" && error !== "true";
      };
      bar.addEventListener("click", follow);
      follow();
      footer = [bar];
    }
    return phone({ lang, platform, theme, background: step === 1 ? "primary" : "canvas", bar: { type: "standard", title: t.order }, body, footer });
  }

  /* ---------- The journeys ---------- */

  const actors = {
    Employee: ["warning", "EM"],
    Manager: ["info", "MG"],
    Admin: ["brand", "AD"],
    Owner: ["brand", "OW"],
    Hala: ["ink", "H"],
    "New user": ["scheduled", "NU"],
    Courier: ["neutral", "CR"],
    Finance: ["info", "FI"],
  };
  const statuses = {
    Draft: "draft",
    Pending: "pending",
    Approved: "settled",
    Rejected: "declined",
    Processing: "processing",
    Shipped: "info",
    Active: "settled",
    Frozen: "frozen",
    Invited: "scheduled",
    Expired: "expired",
    Sent: "settled",
    Scheduled: "scheduled",
    Failed: "declined",
    Delivered: "info",
    Blocked: "declined",
  };

  const web = ["Web", "App"];
  const desk = ["Web"];
  const app = ["App"];

  function step(title, summary, actor, platforms, screen, components, detail, rules, errors, type) {
    return { title, summary, actor, platforms, screen, components, detail, rules, errors, type };
  }

  const workflows = [
    {
      name: "Request a card",
      icon: "cards",
      goal: "An employee asks for a company card with a limit; a manager approves; Hala issues it and the employee activates it.",
      meta: [["Time", "2 min + approval"], ["Steps", "7"], ["Approval", "1 level"], ["Platforms", "Web, iOS, Android"]],
      actors: [["Employee", "Requests and activates"], ["Manager", "Approves or rejects"], ["Hala", "Issues and ships"]],
      steps: [
        step("Choose card type", "Virtual or physical", "Employee", web, "Cards › Request", ["Selection cards", "Progress bar"], "Two selection cards. Virtual is ready instantly; physical arrives in 3 business days.", ["Virtual preselected", "Physical needs a delivery address"], [["Card limit reached", "Company has the maximum number of cards; banner with link to Settings."]]),
        step("Set limit and purpose", "Amount chips + reason", "Employee", web, "Cards › Request › Limit", ["Amount input", "Chips", "Text area"], "Monthly limit with chips (5k, 10k, 25k) and a short reason the approver will read.", ["Limit ≤ company policy", "Reason required above SAR 10,000"], [["Above policy", 'Amber note: "Needs Owner approval".']]),
        step("Review and submit", "Check details", "Employee", web, "Review", ["Review summary", "Primary button"], "Card type, holder, limit, merchant categories and who will approve.", ["Shows approver by name"], [["Network error", "Keep draft; retry button."]]),
        step("Approve?", "Manager decides", "Manager", web, "Approvals", ["Approval chain", "Drawer", "Text area"], "Manager gets a push and sees the request in Approvals with the reason.", ["Reject needs a reason", "Cannot approve own request"], [["No response 24 h", "Reminder, then escalate to Owner."]], "decision"),
        step("Issue card", "Hala creates it", "Hala", web, "—", ["Status timeline"], "Virtual card is created in seconds; physical card is produced and handed to courier.", ["Card frozen until activation"], [["Issuer down", 'Status "Delayed", notify both.']]),
        step("Activate", "Set PIN, add to wallet", "Employee", app, "Cards › Activate", ["OTP input", "PIN input"], "Confirm with OTP, set a 4-digit PIN, offer Apple Pay and Google Pay.", ["PIN not 1234 or 0000"], [["Wrong OTP 3×", "Locked 5 min; Nafath option."]]),
        step("Card active", "Ready to use", "Hala", web, "Cards › Detail", ["Badge", "Toast"], "Card shows Active; employee and manager are notified.", [], [], "end"),
      ],
      statuses: [["Draft", "Saved, not submitted"], ["Pending", "Waiting for approval"], ["Rejected", "With reason; can resubmit"], ["Processing", "Being issued"], ["Shipped", "Physical card on the way"], ["Active", "Ready to use"]],
      notifications: [["Card request to approve", "Manager", "Push"], ["Card approved", "Employee", "Push"], ["Card shipped", "Employee", "SMS"], ["Card active", "Employee, Manager", "In-app"]],
      permissions: [["Request", "Any employee"], ["Approve", "Manager, Owner"], ["Set limits above policy", "Owner"], ["Freeze or cancel", "Holder, Admin"]],
    },
    {
      name: "Order POS terminal",
      icon: "pos",
      goal: "A business orders terminals, picks a plan, assigns them to branches and pays; Hala delivers and installs them.",
      meta: [["Time", "4 min"], ["Steps", "7"], ["Delivery", "3–5 days"], ["Platforms", "Web, iOS, Android"]],
      actors: [["Admin", "Orders and pays"], ["Hala", "Delivers and activates"], ["Courier", "Installs on site"]],
      steps: [
        step("Choose terminals", "Model + quantity", "Admin", web, "POS › Order", ["Selection cards", "Stepper", "Order summary"], "Smart POS, Mini, Tap on Phone with quantity steppers and a live summary.", ["At least 1 terminal", "Total with VAT always visible"], [["Out of stock", 'Card shows "Back in 2 weeks"; still orderable.']]),
        step("Pick a plan", "Rent or buy", "Admin", web, "POS › Order › Plan", ["Radio cards", "Toggle"], "Monthly, annual (20% less) or buy; instant settlement toggle.", ["Fees shown per terminal"], []),
        step("Assign branches", "Where each goes", "Admin", web, "POS › Order › Branches", ["Stepper", "Inline alert"], "Spread terminals across branches; on-site contact and delivery window.", ["Sum must equal ordered quantity"], [["Mismatch", "Amber alert; Continue disabled with reason."]]),
        step("Review and pay", "Agree to terms", "Admin", web, "POS › Order › Review", ["Review summary", "Checkbox", "OTP input"], "Full order, fees, VAT, payment account; confirm with OTP.", ["Terms must be accepted"], [["Low balance", 'Error with "Add money".']]),
        step("Prepare and ship", "Configured per branch", "Hala", web, "POS › Orders", ["Status timeline"], "Terminals are configured with branch names and shipped.", [], [["Delay", "New date and reason shown on the order."]]),
        step("Install", "On-site activation", "Courier", app, "—", ["SMS"], "Courier texts the contact, installs and runs a test transaction.", ["Contact confirms with code"], [["Nobody on site", "Reschedule link by SMS."]]),
        step("Terminals live", "Accepting payments", "Hala", web, "POS › Terminals", ["Badge", "Notification"], "Each terminal shows Active and its first sale.", [], [], "end"),
      ],
      statuses: [["Draft", "Order not placed"], ["Processing", "Being prepared"], ["Shipped", "With courier"], ["Delivered", "Installed"], ["Active", "Taking payments"]],
      notifications: [["Order placed", "Admin", "Email"], ["Out for delivery", "Branch contact", "SMS"], ["Terminal active", "Admin", "Push"]],
      permissions: [["Order terminals", "Admin, Owner"], ["Assign to branch", "Admin"], ["Pay", "Owner, Finance"]],
    },
    {
      name: "Add a user",
      icon: "users",
      goal: "An admin invites a team member with a role and limits; the person accepts, verifies identity and gets access.",
      meta: [["Time", "1 min + invitee"], ["Steps", "6"], ["Invite valid", "7 days"], ["Platforms", "Web"]],
      actors: [["Admin", "Invites and sets role"], ["New user", "Accepts and verifies"], ["Hala", "Checks identity"]],
      steps: [
        step("Enter details", "Name, mobile, email", "Admin", desk, "Users › Invite", ["Inputs", "Phone input"], "Full name, Saudi mobile and work email.", ["Mobile +966 5XXXXXXXX", "No duplicate users"], [["Already a user", "Inline error with link to their profile."]]),
        step("Choose role", "Permissions preset", "Admin", desk, "Users › Invite › Role", ["Radio cards", "Accordion"], "Viewer, Employee, Manager, Admin; expand to see exactly what each can do.", ["Only Owner can add Admins"], []),
        step("Set limits", "Spending and approvals", "Admin", desk, "Users › Invite › Limits", ["Amount input", "Toggle"], "Daily transfer limit, card request rights, approval rights.", ["Limit ≤ inviter's limit"], []),
        step("Confirm", "OTP for admin action", "Admin", desk, "Review", ["Review summary", "OTP input"], "Review and confirm with OTP; invite is sent.", ["New Admin role needs Nafath"], [["Wrong OTP", "Attempts left; lockout after 3."]]),
        step("Accept invite", "Verify with Nafath", "New user", web, "Invite link", ["Nafath", "Password"], "Opens link, verifies with Nafath, sets password and Face ID.", ["Name must match national ID"], [["Expired link", "Ask admin to resend."], ["Name mismatch", "Admin is asked to correct."]], "decision"),
        step("User active", "Access granted", "Hala", web, "Users", ["Badge", "Toast"], "User shows Active; admin is notified.", [], [], "end"),
      ],
      statuses: [["Invited", "Waiting for the person"], ["Expired", "Link older than 7 days"], ["Active", "Can sign in"], ["Blocked", "Access removed"]],
      notifications: [["Invitation", "New user", "SMS"], ["Invite accepted", "Admin", "In-app"], ["New admin added", "Owner", "Email"]],
      permissions: [["Invite users", "Admin, Owner"], ["Add Admins", "Owner"], ["Remove users", "Admin, Owner"]],
    },
    {
      name: "Send a transfer",
      icon: "transfers",
      goal: "A user sends money to a beneficiary; large amounts go through approval; the recipient receives it.",
      meta: [["Time", "1 min"], ["Steps", "6"], ["Approval", "Over SAR 20,000"], ["Platforms", "Web, iOS, Android"]],
      actors: [["Employee", "Creates transfer"], ["Finance", "Approves"], ["Hala", "Sends via sarie"]],
      steps: [
        step("Pick beneficiary", "Saved or new IBAN", "Employee", web, "Transfers › New", ["Search", "IBAN field"], "Recent and saved beneficiaries; add new with IBAN and bank detection.", ["IBAN checksum", "New beneficiary needs OTP"], [["Invalid IBAN", "Inline error, keep input."]]),
        step("Enter amount", "With available balance", "Employee", web, "Transfers › Amount", ["Amount input"], "Amount, reference and optional note.", ["≤ available balance", "≤ daily limit"], [["Over balance", "Red error; button disabled."]]),
        step("Review", "Fees and arrival", "Employee", web, "Review", ["Review summary"], "From, to, amount, fee, VAT, arrival time.", ["Shows approver when needed"], []),
        step("Approve?", "Over SAR 20,000", "Finance", web, "Approvals", ["Approval chain"], "Sequential approval with reasons on reject.", ["Requester cannot approve"], [["Rejected", "Requester edits and resubmits."]], "decision"),
        step("Send", "Via sarie", "Hala", web, "—", ["Status timeline"], "Sent instantly Sun–Thu, 24/7 via sarie.", [], [["Returned", "Funds back; reason shown."]]),
        step("Received", "Confirmed", "Hala", web, "Transactions", ["Toast", "Receipt"], "Status Sent; downloadable receipt.", [], [], "end"),
      ],
      statuses: [["Draft", "Not submitted"], ["Pending", "Waiting for approval"], ["Scheduled", "Will send later"], ["Sent", "Delivered to bank"], ["Failed", "Returned with reason"]],
      notifications: [["Transfer to approve", "Finance", "Push"], ["Transfer sent", "Employee", "Push"], ["Receipt", "Employee", "Email"]],
      permissions: [["Create transfer", "Employee and up"], ["Approve", "Finance, Owner"], ["Add beneficiary", "Manager and up"]],
    },
  ];

  const rules = [
    ["Show progress", "Every flow over 2 steps has a progress bar and a clear step name."],
    ["Review before commit", "Money, cards, users: always a review step before the final action."],
    ["Approval is visible", "Requester sees who must approve and the status, any time."],
    ["Save drafts", "Leaving mid-flow keeps a draft; closing asks only if something was entered."],
    ["OTP for risk", "New beneficiary, limit increase, new admin: confirm with OTP."],
    ["Notify both sides", "Requester and approver get push and in-app; email for final results."],
    ["Recoverable errors", "Explain the reason and the fix; keep what was entered."],
    ["Same flow, both platforms", "Same steps and names on web and mobile; only layout changes."],
  ];


  const kind = (item) => (item.type || (item.actor === "Hala" ? "system" : "step"));
  const actorBadge = (name) => badge({ label: name, tone: (actors[name] || actors.Hala)[0], size: "sm" });

  function lines(items) {
    const list = el("div", "wf-lines");
    list.append(...items);
    return list;
  }

  function journeys() {
    const now = { workflow: 0, step: 0 };
    const about = withId("workflows-summary", section("Full journeys", "Who does what, on which screen, and what happens when it fails."));
    const flowPart = withId("workflows-flow", section("Steps", "Press a step to see its details."));
    const detail = withId("workflows-step", section("The step", ""));
    const records = withId("workflows-records", section("Status, notifications and permissions", ""));
    const pick = el("div", "wf-pick");
    const lead = el("div", "wf-lead");
    const track = el("ol", "wf-track");
    const panel = el("div", "wf-detail");
    panel.setAttribute("aria-live", "polite");
    const board = el("div", "wf-records");
    const legend = el("div", "wf-legend");
    [["step", "Person"], ["system", "Hala"], ["decision", "Decision"], ["end", "Done"]].forEach(([name, label]) => {
      const item = el("span", "wf-legend-item");
      const key = el("span", "wf-key");
      key.dataset.kind = name;
      item.append(key, el("span", "", label));
      legend.append(item);
    });
    about.append(pick, lead);
    flowPart.append(legend, track);
    detail.append(panel);
    records.append(board);

    function paintStep() {
      const current = workflows[now.workflow];
      const item = current.steps[now.step];
      [...track.querySelectorAll("button")].forEach((node, index) => node.setAttribute("aria-pressed", String(index === now.step)));
      const main = el("div", "wf-detail-main");
      const top = el("div", "wf-top");
      top.append(el("span", "wf-index", `Step ${now.step + 1} of ${current.steps.length}`), actorBadge(item.actor));
      if (item.screen !== "—") top.append(el("span", "wf-screen", item.screen));
      const chips = el("div", "wf-top");
      item.components.forEach((name) => chips.append(badge({ label: name, variant: "outline", tone: "neutral", size: "sm" })));
      const move = el("div", "wf-top");
      [["Previous", -1, "back", "leading"], ["Next step", 1, "forward", "trailing"]].forEach(([label, by, icon, iconPosition]) => {
        const node = window.createButton({ label, variant: "secondary", size: "sm", icon, iconPosition, disabled: !current.steps[now.step + by] });
        node.addEventListener("click", () => {
          now.step += by;
          paintStep();
          const twin = [...panel.querySelectorAll(".wf-detail-main .button")];
          const same = twin[by < 0 ? 0 : 1];
          (same.disabled ? twin[by < 0 ? 1 : 0] : same).focus();
        });
        move.append(node);
      });
      main.append(top, el("h4", "", item.title), el("p", "", item.detail), chips, move);
      const side = el("div", "wf-side");
      if (item.rules.length) {
        const block = el("div");
        const list = el("ul", "wf-list");
        list.append(...item.rules.map((text) => el("li", "", text)));
        block.append(el("h5", "", "Rules"), list);
        side.append(block);
      }
      if (item.errors.length) {
        const block = el("div");
        block.append(el("h5", "", "When it fails"), ...item.errors.map(([title, text]) => {
          const row = el("p", "wf-error");
          row.append(el("b", "", title), " ", el("span", "", text));
          return row;
        }));
        side.append(block);
      }
      panel.replaceChildren(main, ...(side.childElementCount ? [side] : []));
    }

    function paint() {
      const current = workflows[now.workflow];
      pick.replaceChildren(group({
        kind: "choice", size: "sm", label: "Journey", value: String(now.workflow),
        options: workflows.map((item, index) => ({ value: String(index), label: item.name })),
        onChange: (value) => { now.workflow = Number(value); now.step = 0; paint(); },
      }));
      const facts = el("dl", "wf-facts");
      [...current.meta, ...current.actors].forEach(([term, value]) => {
        const fact = el("div");
        fact.append(el("dt", "", term), el("dd", "", value));
        facts.append(fact);
      });
      lead.replaceChildren(el("p", "wf-goal", current.goal), facts);
      track.replaceChildren(...current.steps.map((item, index) => {
        const cell = el("li");
        const node = el("button", "wf-step");
        node.type = "button";
        node.dataset.kind = kind(item);
        const top = el("span", "wf-top");
        top.append(el("span", "wf-index", String(index + 1)), actorBadge(item.actor));
        node.append(top, el("span", "wf-step-title", item.title), el("span", "wf-step-copy", item.summary), el("span", "wf-step-copy wf-plats", item.platforms.join(" · ")));
        node.addEventListener("click", () => { now.step = index; paintStep(); });
        cell.append(node);
        return cell;
      }));
      board.replaceChildren(...[
        ["Statuses", current.statuses.map(([label, text]) => {
          const row = el("div");
          row.append(badge({ label, tone: statuses[label] || "neutral", size: "sm" }), el("span", "", text));
          return row;
        })],
        ["Notifications", current.notifications.map(([label, to, channel]) => {
          const row = el("div");
          row.append(el("b", "", label), el("span", "", `${to} · ${channel}`));
          return row;
        })],
        ["Permissions", current.permissions.map(([label, who]) => {
          const row = el("div");
          row.append(el("b", "", label), el("span", "", who));
          return row;
        })],
      ].map(([title, items]) => {
        const column = el("div", "wf-record");
        column.append(el("h4", "", title), lines(items));
        return column;
      }));
      paintStep();
    }
    paint();
    return [about, flowPart, detail, records];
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

  function withId(id, node) {
    node.id = id;
    return node;
  }

  /* The screens that show a component at work, on its own page. The app has no invite, so a phone opens it in its browser. */
  screens.examples.invite = ({ lang, theme, platform, select }) => (platform === "web" ? flow({ theme, ...userStep(2, lang, { select }) }) : flowPhone({ theme, platform, ...userStep(2, lang, { select }) }));

  /* ---------- Page ---------- */

  const now = () => (["ios", "android"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "web");
  const state = { platform: now(), step: 1, columns: "one", lang: "en", theme: scroll?.dataset.theme === "dark" ? "dark" : "light" };

  const snippets = () => ({
    web: state.platform === "web" && state.step === 3 ? [
      `const stepper = createStepper({ steps: ["User details", "Permissions", "Summary"], current: 3 });`,
      `const send = createButton({ label: "Send invite", size: "lg" });`,
      "",
      `send.addEventListener("click", sendInvite);`,
    ].join("\n") : [
      `const stepper = createStepper({ steps: ["User details", "Permissions", "Summary"], current: ${state.step === 3 ? 2 : state.step} });`,
      "const next = createButton({",
      `  icon: "forward", iconOnly: true, shape: "wide", size: "lg",`,
      `  ariaLabel: "Next step",`,
      "});",
      "",
      `next.addEventListener("click", () => stepper.setCurrent(${(state.step === 3 ? 2 : state.step) + 1}));`,
    ].join("\n"),
    ios: [
      "NavigationStack(path: $path) {",
      "    CardTypeStep(path: $path)",
      "        .navigationDestination(for: OrderStep.self) { step in",
      "            switch step {",
      "            case .design: DesignStep(path: $path)",
      "            case .review: ReviewStep()",
      "            }",
      "        }",
      "}",
      "",
      "// Inside DesignStep",
      "ScrollView {",
      "    VStack(alignment: .leading, spacing: 24) {",
      `        ProgressView("Step 2 of 3", value: 2, total: 3)`,
      "            .tint(Color(.actionPrimary))",
      "        // The designs",
      "    }",
      "    .padding(16)",
      "}",
      `.navigationTitle("Order card")`,
      ".navigationBarTitleDisplayMode(.inline)",
      ".safeAreaInset(edge: .bottom) {",
      `    Button("Use this design") { path.append(OrderStep.review) }`,
      "}",
    ].join("\n"),
    android: [
      "@Serializable object CardType",
      "@Serializable object Design",
      "@Serializable object Review",
      "",
      "val navController = rememberNavController()",
      "",
      "NavHost(navController, startDestination = CardType) {",
      "    composable<CardType> { CardTypeStep(onNext = { navController.navigate(Design) }) }",
      "    composable<Design> { DesignStep(onNext = { navController.navigate(Review) }) }",
      "    composable<Review> { ReviewStep() }",
      "}",
      "",
      "// Inside DesignStep",
      `Text("Step 2 of 3")`,
      "LinearProgressIndicator(",
      "    progress = { 2 / 3f },",
      "    color = HalaTheme.colors.actionPrimary,",
      ")",
    ].join("\n"),
  });
  const codeNotes = {
    web: "Below 520 px the stepper turns into “Step 2 of 3” by itself.",
    ios: "The back button and the swipe back come with NavigationStack. Keep the values in one model, so nothing is lost.",
    android: "The system back button works by itself. Keep the values in one ViewModel, so nothing is lost.",
  };

  /* The Order card steps with a component at work, on its own page. */
  screens.examples.order = ({ step = 2, lang, platform, theme, show }) => cardStep(step, lang, platform, theme, undefined, show);

  screens.samples.workflows = ({ lang, theme, platform }) => (platform === "web"
    ? fit(flow({ theme, ...userStep(1, lang, { go: () => {} }) }), 1120)
    : cardStep(1, lang, platform, theme, () => {}));

  build({
    page: "workflows",
    group: ["Patterns", "#card"],
    title: "Workflows",
    updated: "24 Dec 2026",
    lede: "One step on each screen: a title, a few fields and one main button.",
    figma: `${FIGMA_FILE}?node-id=6957-48737`,
    source: `${REPO}/documentation/workflows.js`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const isWeb = state.platform === "web";
        const names = isWeb ? T.en.steps : T.en.orderSteps;
        const go = (step) => { state.step = step; draw(); };
        api.props.replaceChildren();
        choose(api.props, "Step", names.map((name, index) => [String(index + 1), name]), String(state.step), (value) => go(Number(value)));
        if (isWeb && state.step === 1) choose(api.props, "Columns", [["one", "One"], ["two", "Two"]], state.columns, (value) => { state.columns = value; draw(); });

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(
          segment("Platform", [["web", "Web"], ["ios", "iOS"], ["android", "Android"]], state.platform, (value) => { state.platform = value; codeTab.setPlatform(value); draw(); }),
          segment("Language", [["en", "English"], ["ar", "العربية"]], state.lang, (value) => { state.lang = value; draw(); }),
          segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => { state.theme = value; draw(); }),
        );
        bar.append(tools);
        const two = isWeb && state.columns === "two";
        const background = !isWeb && state.step > 1 ? "background/canvas" : isWeb ? "Gradient/Haze" : "background/primary";
        const facts = el("dl", "ty-facts sp-facts");
        [["Background", code(background)], ["Width", isWeb ? (two && state.step === 1 ? "Two columns of 500" : "500") : "Full width"]].forEach(([term, value]) => {
          const fact = el("div");
          const dd = el("dd");
          if (value.code) dd.append(el("code", "", value.text));
          else dd.textContent = value;
          fact.append(el("dt", "", term), dd);
          facts.append(fact);
        });
        screens.pattern(api, {
          bar, facts, key: `${state.platform}/${state.step}`, address: "business.hala.com/team/invite",
          screen: isWeb ? flow({ theme: state.theme, ...userStep(state.step, state.lang, { two, go, sticky: state.step === 2 }) }) : cardStep(state.step, state.lang, state.platform, state.theme, go),
        });
        codeTab.refresh();
      }

      /* Overview */
      const modes = { theme: state.theme, platform: state.platform };
      const live = [];
      const stack = (title, sub, options) => {
        const block = section(title, sub);
        const host = el("div", "wf-stack");
        live.push(() => host.replaceChildren(...["en", "ar"].map((lang) => fit(flow({ theme: modes.theme, ...userStep(options.step, lang, options) }), options.at))));
        block.append(host);
        return block;
      };
      const phones = (title, sub, draws) => {
        const block = section(title, sub);
        const host = el("div", "wf-phones");
        live.push(() => host.replaceChildren(...["en", "ar"].flatMap((lang) => draws.map((make) => {
          const cell = el("div", "wf-phone");
          cell.append(make(lang));
          return cell;
        }))));
        block.append(host);
        return block;
      };
      panes.overview.append(
        stack("One column", "For most steps. Up to six fields.", { step: 1, at: 1120 }),
        stack("Two columns", "For a longer form. The fields read across, then down.", { step: 1, two: true, at: 1240 }),
        stack("A long step", "The page scrolls. The main button stays in view.", { step: 2, sticky: true, at: 1120 }),
        phones("Web on a phone", "One column. The logo takes the place of the path.", [1, 2, 3].map((step) => (lang) => flowPhone({ theme: modes.theme, ...userStep(step, lang) }))),
        phones("In the app", "The same idea with the app bars. The button says what it does.", [1, 2, 3].map((step) => (lang) => cardStep(step, lang, modes.platform === "android" ? "android" : "ios", modes.theme))),
        ...journeys(),
        withId("workflows-rules", rows("Rules for every journey", "", rules)),
      );
      const list = section("Do and don't", "What keeps a flow short and safe.");
      const ending = (action) => {
        const node = el("div", "wf-ending");
        node.inert = true;
        const card = el("section", "scr-card");
        card.append(window.createDetails([T.en.rows[0], T.en.rows[4]].map(([label, value]) => ({ label, value }))));
        node.append(card, action);
        return node;
      };
      list.append(doDont(
        ["End with a summary, and a button that says what will happen.", ending(button(T.en.send, { size: "lg" }))],
        ["Use the arrow button for the last step. It sends something.", ending(arrow("en"))],
      ), dos([
        [true, "Name every step with one or two words."],
        [false, "Use more than five steps. Join the short ones."],
        [true, "Keep what the person entered when they go back."],
        [false, "Put two main buttons on one step."],
      ]));
      panes.overview.append(list);

      /* Usage */
      panes.usage.replaceChildren(
        rows("When to use it", "", [
          ["Use it", "Creating an account, adding a user, asking for a card or a terminal."],
          ["Use a modal", "When everything fits in one short form."],
          ["Use a drawer", "When the person needs to see the page behind."],
        ]),
        rows("Which layout", "", [
          ["One column", "The first choice. It is quicker to read and to fill in."],
          ["Two columns", "Only on a wide screen, and only when the fields come in pairs."],
          ["Phone", "Always one column."],
        ]),
        rows("The parts", "", [
          ["Top bar", "Back goes one step back. Close leaves the workflow and keeps a draft."],
          ["Stepper", "Three to five steps. On a phone it shows “Step 2 of 3”."],
          ["Title", "What this step asks for, with one line under it."],
          ["Main button", "An arrow between the steps. Words on the last one."],
        ]),
      );

      /* Code */
      const codeSection = section("Code", "How to move from one step to the next.");
      codeSection.append(codeTab);
      const mapping = section("Figma → code properties", "The Workflow component in Figma, and what sets the same thing in code. The app uses its own bars, so it has no version of it.");
      mapping.append(table(["Figma property", "Values", "Default", "Web", "iOS", "Android"], [
        ["Device", "Web, Mobile Web", "Web", code("@media (max-width: 599px)"), "Web only", "Web only"],
        ["Direction", "LTR, RTL", "LTR", code("dir"), code("layoutDirection"), code("LayoutDirection")],
        ["Contents, a slot", "Any fields", "Empty", "The fields of the step", "The fields of the step", "The fields of the step"],
      ]));
      panes.code.append(codeSection, mapping);

      /* Specs */
      const sizes = section("Sizes", "");
      sizes.append(table(["Item", "Token", "Web", "Phone"], [
        ["Top bar", code("layout/topbar"), "72", "72"],
        ["Stepper", "–", "720 wide", "Full width"],
        ["Around the stepper, top and bottom", code("space/16"), "16", "16"],
        ["Column", "–", "500", "Full width"],
        ["Between two columns", code("space/56"), "56", "–"],
        ["Above the title", "–", "40", "24"],
        ["Title to text", code("space/12"), "12", "12"],
        ["Between fields", code("space/24"), "24", "24"],
        ["Arrow button", code("size/control-mobile"), "120 × 52", "120 × 52"],
      ]));
      const type = section("Text", "");
      type.append(table(["Item", "Style", "Web", "Phone"], [
        ["Title", "Title/XLarge", "34 / 40", "28 / 34"],
        ["Text under it", "Body/Regular", "15 / 22", "16 / 22"],
      ]));
      panes.specs.append(sizes, type);

      /* Accessibility */
      const still = (node) => {
        node.inert = true;
        return node;
      };
      const words = el("div", "scr-flow-words wf-words");
      const heading = el("h4", "", T.en.permissions);
      heading.dataset.focus = "true";
      words.append(heading, el("p", "", T.en.permissionsNote));
      const filled = () => still(panel(input(T.en.name, { value: "Mona Alharbi" })));
      const texts = [["Title", "--text-primary"], ["Text under it", "--text-secondary"]];
      panes.accessibility.append(access("Moving between steps: where the focus goes, what is read, and what stays.", [
        ["New step", "Move the focus to the title of the new step, so a screen reader starts there.",
          [[words, "Screen readers say", `“${T.en.permissions}, heading”`]]],
        ["Errors", "When a field is wrong, stay on the step and move the focus to that field. The message under it is read too.",
          [[still(panel(input(T.en.mobile, { value: "50 333", state: "error", format: "phone", prefix: "+966", hint: "The number has 9 digits." }))), "Focus goes to", "The field with the error"]]],
        ["Arrow button", "It has no words, so it needs a label in the language of the screen.",
          [[arrow("en"), "aria-label", `“${T.en.next}”`], [arabic(arrow("ar")), "aria-label", `“${T.ar.next}”`]]],
        ["Focus (web)", "Tab goes through the fields and then to the main button. Enter or Space presses it. The focus ring is always visible.",
          [[arrow("en", { state: "focus" }), "Focus ring", "2 px, always visible"]]],
        ["Back", "Going back never clears a field.",
          [[filled(), "Before", "The person fills it in"], [filled(), "After Back", "Still there"]], { stack: true }],
        ["On a phone", "When there is no room for the names, the stepper says the step in words. Nothing is cut.",
          [[still(panel(stepper("en", T.en.steps, 2))), "Stepper", "“Step 2 of 3, Permissions”"]]],
        ["Stepper", "The current step is marked for screen readers with aria-current. The ones before it are read as completed.",
          [[still(panel(stepper("en", T.en.steps, 2))), "Permissions", 'aria-current="step"']], { wide: true }],
        ["Arabic and RTL", "The steps and the arrow run from right to left. The numbers in a field do not.", [
          [arabic(still(panel(stepper("ar", T.ar.steps, 2)))), "Steps", "From the right"],
          [arabic(arrow("ar")), "Arrow", "Points to the left"],
          [arabic(still(panel(mobile(T.ar, T.ar.mobile)))), "Numbers", "Stay left to right"],
        ], { wide: true, stack: true }],
        ["Contrast", "The words on the page, measured from the tokens in both themes. Words need 4.5 : 1.",
          ["light", "dark"].flatMap((theme) => texts.map(([name, text]) => contrast({ text, fill: "--background-primary", theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}` }))),
          { wide: true, columns: 4 }],
      ]));

      const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
      const entries = el("div", "studio-log");
      [
        ["2026-12-24", "Docs", "The web example is now one big window, 1440 by 900, under the options. The arrow button on a phone is 120 wide, as in the Specs."],
        ["2026-12-24", "Docs", "The Order card steps have no tab bar, and each design is written in the language of the screen."],
        ["2026-12-24", "Docs", "The Accessibility tab now shows each rule with the real parts, and the last step has a drawn Do and Don't. The text under a title is 15 / 22 on the web, as in Figma and in the code."],
        ["2026-12-24", "Docs", "The new card is Hurr Business, Najdi design, with 5842. Its Arabic button says تأكيد الطلب. Same change in Figma."],
        ["2026-12-23", "Figma", "The step pages now turn dark. On a phone the steps read “Step 1 of 3”, and the Arabic labels are complete."],
        ["2026-12-23", "Code", "The page behind a step is background/primary in Dark, no longer black. The card on the summary step is background/sunken."],
        ["2026-12-23", "Docs", "Page rebuilt. The step screens from Figma are new here, and the four journeys moved under them."],
      ].forEach(([date, where, text]) => {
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
