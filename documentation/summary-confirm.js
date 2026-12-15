(function () {
  const page = document.querySelector('[data-page="summary-confirm"]');
  if (!page || !window.createButton || !window.createConfirmDialog || !window.createDetails) return;

  const COPY = {
    en: {
      back: "Back",
      cancel: "Cancel",
      sending: "You're sending",
      limit: "Monthly limit",
      request: "Card request for",
      to: "To",
      from: "From",
      purpose: "Purpose",
      bank: "Bank",
      iban: "IBAN",
      fee: "Fee",
      vat: "VAT",
      arrives: "Arrives",
      reference: "Reference",
      holder: "Holder",
      type: "Type",
      categories: "Categories",
      approver: "Approver",
      free: "Free",
      vatHint: "15% on the fee",
      irreversible: "Transfers can't be cancelled once sent. Check the IBAN before you continue.",
      approveNote: "This transfer needs approval. We'll send it as soon as Abdulaziz Ali approves.",
      cardNote: "Lina N. will approve this request. The virtual card is ready as soon as it's approved.",
      send: (amount) => `Send ${amount}`,
      sendApprove: "Send for approval",
      submit: "Submit request",
      approve: "Approve request",
      reject: "Reject",
      sent: "Transfer sent",
      sentHint: "Nour Trading will see this in a few minutes. The receipt is ready to download.",
      submitted: "Request submitted",
      submittedHint: "Lina N. has been asked to approve. We'll notify you when the card is ready.",
      waiting: "Waiting for approval",
      done: "Done",
      receipt: "Download receipt",
      reset: "Start again",
      otp: "482913",
    },
    ar: {
      back: "رجوع",
      cancel: "إلغاء",
      sending: "أنت ترسل",
      limit: "الحد الشهري",
      request: "طلب بطاقة لـ",
      to: "إلى",
      from: "من",
      purpose: "الغرض",
      bank: "البنك",
      iban: "آيبان",
      fee: "الرسوم",
      vat: "ضريبة القيمة المضافة",
      arrives: "يصل",
      reference: "المرجع",
      holder: "حامل البطاقة",
      type: "النوع",
      categories: "الفئات",
      approver: "المعتمد",
      free: "مجاناً",
      vatHint: "١٥٪ على الرسوم",
      irreversible: "لا يمكن إلغاء التحويل بعد إرساله. تحقق من الآيبان قبل المتابعة.",
      approveNote: "هذا التحويل يحتاج موافقة. سنرسله فور موافقة عبدالعزيز علي.",
      cardNote: "ستوافق لينا ن. على هذا الطلب. البطاقة الافتراضية جاهزة بعد الموافقة.",
      send: (amount) => `إرسال ${amount}`,
      sendApprove: "إرسال للاعتماد",
      submit: "إرسال الطلب",
      approve: "اعتماد الطلب",
      reject: "رفض",
      sent: "تم إرسال التحويل",
      sentHint: "ستظهر العملية لشركة نور خلال دقائق. الإيصال جاهز للتنزيل.",
      submitted: "تم إرسال الطلب",
      submittedHint: "تم طلب موافقة لينا ن. سنُعلمك عندما تصبح البطاقة جاهزة.",
      waiting: "بانتظار الموافقة",
      done: "تم",
      receipt: "تنزيل الإيصال",
      reset: "البدء من جديد",
      otp: "482913",
    },
  };

  const scenarios = {
    transfer: {
      kind: "transfer",
      kicker: { en: "Transfers", ar: "التحويلات" },
      title: { en: "Review transfer", ar: "مراجعة التحويل" },
      hero: "sending",
      amount: 8250,
      fee: 0,
      limit: 20000,
      recipient: { en: "Nour Trading Co.", ar: "شركة نور للتجارة" },
      from: { en: "Hala Business •• 1951", ar: "هلا للأعمال •• 1951" },
      purpose: { en: "Supplier payment", ar: "دفعة مورّد" },
      bank: { en: "Al Rajhi Bank", ar: "مصرف الراجحي" },
      iban: "SA03 •• 7519",
      arrives: { en: "Today, within minutes", ar: "اليوم، خلال دقائق" },
      reference: "TRF-88213",
    },
    approval: {
      kind: "transfer",
      kicker: { en: "Transfers", ar: "التحويلات" },
      title: { en: "Review transfer", ar: "مراجعة التحويل" },
      hero: "sending",
      amount: 25000,
      fee: 0,
      limit: 20000,
      recipient: { en: "Nour Trading Co.", ar: "شركة نور للتجارة" },
      from: { en: "Hala Business •• 1951", ar: "هلا للأعمال •• 1951" },
      purpose: { en: "Supplier payment", ar: "دفعة مورّد" },
      bank: { en: "Al Rajhi Bank", ar: "مصرف الراجحي" },
      iban: "SA03 •• 7519",
      arrives: { en: "After approval, within minutes", ar: "بعد الموافقة، خلال دقائق" },
      reference: "TRF-88240",
      approver: { en: "Abdulaziz Ali", ar: "عبدالعزيز علي" },
    },
    card: {
      kind: "card",
      kicker: { en: "Cards", ar: "البطاقات" },
      title: { en: "Review request", ar: "مراجعة الطلب" },
      hero: "limit",
      amount: 10000,
      fee: 0,
      limit: 0,
      holder: { en: "Sara Al-Harbi", ar: "سارة الحربي" },
      type: { en: "Virtual · Visa Business", ar: "افتراضية · فيزا أعمال" },
      categories: { en: "Travel, software, ads", ar: "سفر، برمجيات، إعلانات" },
      approver: { en: "Lina N.", ar: "لينا ن." },
      reference: "CRD-1044",
    },
  };

  const store = { scenario: "transfer", lang: "en", phase: "review" };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function mount(name) {
    return page.querySelector(`[data-sc="${name}"]`);
  }

  function copy() {
    return COPY[store.lang];
  }

  function scenario() {
    return scenarios[store.scenario];
  }

  function pick(value) {
    return value && typeof value === "object" ? value[store.lang] : value;
  }

  function money(value, size) {
    return createAmount(value, { size: size || "s" });
  }

  /* Copy with "SAR 8,250.00" in it, drawn with the Riyal sign. */
  function moneyEl(tag, className, text) {
    const node = el(tag, className);
    node.append(window.createMoneyText ? window.createMoneyText(text) : text);
    return node;
  }

  function moneyLabel(value) {
    return `SAR ${Number(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }

  function icon(name, size) {
    if (window.createIconTile) return createIconTile({ icon: name, size: size || "feature", tone: "brand" });
    return el("span");
  }

  function button(options, onClick) {
    const node = createButton(options);
    if (onClick) node.addEventListener("click", onClick);
    return node;
  }

  function cue(node) {
    node.removeAttribute("data-entering");
    void node.offsetWidth;
    node.dataset.entering = "";
    node.addEventListener("animationend", () => node.removeAttribute("data-entering"), { once: true });
  }

  function rowsFor(item) {
    const t = copy();
    if (item.kind === "card") {
      return [
        { label: t.holder, value: pick(item.holder) },
        { label: t.type, value: pick(item.type) },
        { label: t.categories, value: pick(item.categories) },
        { label: t.approver, value: pick(item.approver) },
        { label: t.reference, value: item.reference, style: "mono" },
      ];
    }
    return [
      { label: t.to, value: pick(item.recipient) },
      { label: t.from, value: pick(item.from), style: "mono" },
      { label: t.purpose, value: pick(item.purpose) },
      { label: t.bank, value: pick(item.bank) },
      { label: t.iban, value: item.iban, style: "mono" },
      { label: t.fee, value: item.fee ? item.fee : t.free, style: item.fee ? "amount" : "text" },
      { label: t.vat, value: t.free, style: "text" },
      { label: t.arrives, value: pick(item.arrives) },
      { label: t.reference, value: item.reference, style: "mono" },
    ];
  }

  function noticeFor(item) {
    const t = copy();
    if (item.kind === "card") return { tone: "info", icon: "info", title: t.cardNote };
    if (item.amount > item.limit) return { tone: "warning", icon: "warning", title: t.approveNote };
    return { tone: "neutral", icon: "info", title: t.irreversible };
  }

  function actionLabel(item) {
    const t = copy();
    if (item.kind === "card") return t.submit;
    if (item.amount > item.limit) return t.sendApprove;
    return t.send(moneyLabel(item.amount + item.fee));
  }

  function heroCaption(item) {
    const t = copy();
    if (item.hero === "limit") return t.limit;
    return t.sending;
  }

  function heroWho(item) {
    if (item.kind === "card") return pick(item.holder);
    return pick(item.recipient);
  }

  function needsApproval(item) {
    return item.kind === "card" || item.amount > item.limit;
  }

  function summaryCard(item) {
    const card = el("div", "sc-card");
    card.append(createDetails(rowsFor(item)));
    return card;
  }

  function heroCard(item) {
    const hero = el("div", "sc-hero");
    hero.append(el("p", "sc-kicker", heroCaption(item)), money(item.amount, "xl"), el("p", "sc-hero-sub", heroWho(item)));
    return hero;
  }

  function alertFor(item) {
    const note = noticeFor(item);
    return createFeedback({
      kind: "alert",
      tone: note.tone,
      title: note.title,
      icon: note.icon,
    });
  }

  function successView(item) {
    const t = copy();
    const body = el("div", "sc-done");
    const tile = icon(needsApproval(item) ? "clock" : "check", "feature");
    if (tile) {
      tile.dataset.tone = needsApproval(item) ? "warning" : "brand";
      body.append(tile);
    }
    body.append(
      el("strong", "", needsApproval(item) ? (item.kind === "card" ? t.submitted : t.waiting) : t.sent),
      el("p", "", needsApproval(item) ? (item.kind === "card" ? t.submittedHint : t.approveNote) : t.sentHint)
    );
    if (window.createAmount) body.append(money(item.amount, "l"));
    const actions = el("div", "sc-toolbar");
    if (!needsApproval(item)) actions.append(button({ label: t.receipt, variant: "secondary", size: "md" }));
    actions.append(button({ label: t.reset, variant: "ghost", size: "md" }, () => {
      store.phase = "review";
      paintWeb();
    }));
    body.append(actions);
    return body;
  }

  function reviewView(item) {
    const t = copy();
    const pageNode = el("div", "sc-page");
    pageNode.lang = store.lang;
    pageNode.dir = store.lang === "ar" ? "rtl" : "ltr";
    const top = el("div", "sc-top");
    top.append(button({ label: t.back, variant: "ghost", size: "sm", icon: "back" }));
    const titles = el("div", "");
    titles.append(el("p", "sc-kicker", pick(item.kicker)), el("h3", "sc-title", pick(item.title)));
    top.append(titles);
    const body = el("div", "sc-body");
    body.append(heroCard(item), summaryCard(item), alertFor(item));
    const foot = el("div", "sc-foot");
    const sendButton = button({ label: actionLabel(item), variant: "primary", size: "lg" }, openConfirm);
    sendButton.querySelector(".button-label")?.replaceChildren(...[window.createMoneyText ? window.createMoneyText(actionLabel(item), { size: "s" }) : actionLabel(item)]);
    foot.append(
      button({ label: t.cancel, variant: "secondary", size: "lg" }),
      sendButton
    );
    pageNode.append(top, body, foot);
    return pageNode;
  }

  function openConfirm() {
    const item = scenario();
    const t = copy();
    const stage = mount("web");
    const host = stage.querySelector(".sc-stage");
    if (!host) return;
    host.querySelectorAll(".ca-overlay").forEach((node) => node.remove());
    const dialog = createConfirmDialog({
      lang: store.lang,
      contained: true,
      open: true,
      recipient: pick(item.recipient) || pick(item.holder),
      from: pick(item.from) || pick(item.type),
      purpose: pick(item.purpose) || pick(item.categories),
      amount: item.amount,
      fee: item.fee,
      limit: item.limit,
      approver: pick(item.approver) || (store.lang === "ar" ? "عبدالعزيز علي" : "Abdulaziz Ali"),
      match: t.otp,
      onCancel(overlay) {
        overlay.setOpen(false);
      },
      onConfirm(overlay) {
        overlay.setOpen(false);
        store.phase = needsApproval(item) ? "waiting" : "success";
        paintWeb();
      },
    });
    host.append(dialog);
  }

  function paintWeb() {
    const host = mount("web");
    if (!host) return;
    const item = scenario();
    let stage = host.querySelector(".sc-stage");
    if (!stage) {
      host.replaceChildren();
      const block = el("div", "dtd-block");
      const head = el("div", "dtd-block-head");
      head.append(el("span", "dtd-kicker", "Web · review page"), el("span", "dtd-live", "Live"));
      stage = el("div", "sc-stage");
      block.append(head, stage);
      host.append(block);
    }
    const next = store.phase === "review" ? reviewView(item) : (() => {
      const pageNode = el("div", "sc-page");
      pageNode.lang = store.lang;
      pageNode.dir = store.lang === "ar" ? "rtl" : "ltr";
      const body = el("div", "sc-body");
      if (store.phase === "waiting" && item.kind === "transfer" && window.createWaitingApproval) {
        body.append(createWaitingApproval({
          lang: store.lang,
          approver: pick(item.approver) || (store.lang === "ar" ? "عبدالعزيز علي" : "Abdulaziz Ali"),
          amount: item.amount,
        }));
        const actions = el("div", "sc-toolbar");
        actions.append(button({ label: copy().reset, variant: "ghost", size: "md" }, () => {
          store.phase = "review";
          paintWeb();
        }));
        body.append(actions);
      } else {
        body.append(successView(item));
      }
      pageNode.append(body);
      return pageNode;
    })();
    stage.replaceChildren(next);
    cue(next);
  }

  function phone(title, inner, caption, lang, foot) {
    const card = el("figure", "lst-phone-card");
    const screen = el("div", "lst-phone");
    screen.lang = lang;
    screen.dir = lang === "ar" ? "rtl" : "ltr";
    const bar = el("div", "lst-phone-bar");
    bar.append(el("span", "lst-phone-title", title));
    const scroll = el("div", "lst-phone-scroll sc-phone-stack");
    scroll.append(inner);
    screen.append(bar, scroll);
    if (foot) {
      const dock = el("div", "sc-phone-foot");
      dock.append(foot);
      screen.append(dock);
    }
    card.append(screen, el("figcaption", "lst-caption", caption));
    return card;
  }

  function finishMobile(screen, item) {
    const scroll = screen.querySelector(".lst-phone-scroll");
    const dock = screen.querySelector(".sc-phone-foot");
    if (!scroll) return;
    scroll.replaceChildren();
    if (dock) dock.remove();
    if (needsApproval(item) && item.kind === "transfer" && window.createWaitingApproval) {
      scroll.append(createWaitingApproval({
        lang: store.lang,
        approver: pick(item.approver) || (store.lang === "ar" ? "عبدالعزيز علي" : "Abdulaziz Ali"),
      }));
      return;
    }
    if (window.createReceiptCard && item.kind === "transfer") {
      scroll.append(createReceiptCard({
        state: needsApproval(item) ? "pending" : "success",
        amount: item.amount,
        recipient: pick(item.recipient),
        bank: pick(item.bank),
        iban: "SA03 8000 0000 6080 1016 7519",
        date: store.lang === "ar" ? "٢ نوفمبر ٢٠٢٦" : "2 Nov 2026",
        fee: item.fee,
        reference: item.reference,
        lang: store.lang,
      }));
      return;
    }
    scroll.append(successView(item));
  }

  function mobileReview(item, platform) {
    const stack = el("div", "sc-phone-stack");
    stack.append(heroCard(item), summaryCard(item), alertFor(item));
    const confirm = createBiometricConfirm({
      platform,
      lang: store.lang,
      onConfirm(node) {
        const screen = node.closest(".lst-phone");
        if (screen) finishMobile(screen, item);
      },
    });
    return { stack, confirm };
  }

  function paintMobile() {
    const host = mount("mobile");
    if (!host) return;
    const item = scenario();
    const ios = mobileReview(item, "ios");
    const android = mobileReview(item, "android");
    host.replaceChildren(
      phone(pick(item.title), ios.stack, "iOS · Confirm with Face ID", store.lang, ios.confirm),
      phone(pick(item.title), android.stack, "Android · fingerprint", store.lang, android.confirm)
    );
  }

  function paintAfter() {
    const host = mount("after");
    if (!host) return;
    host.replaceChildren();
    const sent = el("div", "card sc-variant");
    sent.append(el("span", "kicker quiet", "Success screen"));
    if (window.createReceiptCard) {
      sent.append(createReceiptCard({
        state: "success",
        amount: 8250,
        recipient: "Nour Trading Co.",
        bank: "Al Rajhi Bank",
        iban: "SA03 8000 0000 6080 1016 7519",
        date: "2 Nov 2026",
        fee: 0,
        reference: "TRF-88213",
      }));
    } else {
      const done = successView(scenarios.transfer);
      sent.append(done);
    }
    const wait = el("div", "card sc-variant");
    wait.append(el("span", "kicker quiet", "Waiting for approval"));
    wait.append(createWaitingApproval({ lang: "en", approver: "Abdulaziz Ali", amount: 25000 }));
    host.append(sent, wait);
  }

  function paintVariants() {
    const host = mount("variants");
    if (!host) return;
    host.replaceChildren();
    [
      ["transfer", "Transfer", "Money first, fee, arrival, then Send."],
      ["approval", "Needs approval", "Show the approver before the user confirms."],
      ["card", "Card request", "Limit and holder instead of a debit. Submit request."],
    ].forEach(([id, title, hint]) => {
      const card = el("div", "card sc-variant");
      card.append(el("span", "kicker quiet", title), el("p", "sub type-body-s", hint));
      const preview = el("div", "");
      const item = scenarios[id];
      const was = store.scenario;
      store.scenario = id;
      preview.append(heroCard(item), summaryCard(item));
      store.scenario = was;
      preview.querySelector(".sc-hero .list-amount")?.replaceWith(money(item.amount, "l"));
      card.append(preview);
      host.append(card);
    });
  }

  function fillStatic() {
    const when = mount("when");
    if (when) {
      [
        ["This page", "send", "The last step of a filled flow. The user must check the facts before money moves or something irreversible happens."],
        ["Confirm dialog only", "x", "A single irreversible action from a list or card: freeze this card, delete a beneficiary. No form to review."],
        ["Toast or snackbar", "check", "The action already happened and there is nothing to check. Routine success stays out of the way."],
      ].forEach(([title, glyph, text]) => {
        const card = el("div", "sc-use-card");
        card.append(icon(glyph, "feature"), el("strong", "", title), el("p", "", text));
        when.append(card);
      });
    }

    const anatomy = mount("anatomy");
    if (anatomy) {
      [
        ["01", "Back and title", "The flow name stays visible. Back returns to the last editable step without losing typed values."],
        ["02", "Amount hero", "Money first. The amount uses the amount component, always two decimals, currency before the number."],
        ["03", "Summary rows", "Key facts only: who, from where, purpose, IBAN, fees. Amounts, IBANs and references use mono."],
        ["04", "Fees, VAT, total", "VAT at 15% applies to the fee, not the transfer. The total is the sum of those rounded lines."],
        ["05", "Consequence notice", "Arrival time, who approves, or that the action can't be undone. Never after the button."],
        ["06", "Primary action", "A verb that names the result: Send SAR 8,250.00, Submit request, Approve. One gradient button."],
        ["07", "Confirm layer", "Web opens Confirm for the code. iOS uses Face ID on this screen. Android uses fingerprint."],
      ].forEach(([num, title, text]) => {
        const row = el("div", "sc-anatomy-row");
        const copyBlock = el("div", "sc-anatomy-copy");
        copyBlock.append(el("strong", "", title), moneyEl("span", "", text));
        row.append(el("span", "sc-mark", num), copyBlock);
        anatomy.append(row);
      });
    }

    const platforms = mount("platforms");
    if (platforms) {
      [
        ["Web", [
          "Full page in the content column, under the title.",
          "Sticky footer: Cancel and the verb.",
          "Confirm dialog: review the facts again, then the one-time code.",
          "Keyboard: the primary action is the default. Esc closes Confirm.",
        ]],
        ["iOS", [
          "Full screen. The amount sits at the top.",
          "Confirm with Face ID on the same screen. System biometric sheet.",
          "Success or waiting replaces the page. .symbolEffect(.bounce) on the result icon.",
          "Honour accessibilityReduceMotion: fade instead of rise.",
        ]],
        ["Android", [
          "Full screen. Material 3, shared-axis into this page.",
          "Confirm with fingerprint. System biometric prompt.",
          "Ripple on the confirm control. Honour the animator duration scale.",
          "Snackbar only after a reversible action, never instead of this page.",
        ]],
      ].forEach(([title, lines]) => {
        const card = el("div", "sc-platform");
        card.append(el("strong", "", title));
        const list = el("ul", "");
        lines.forEach((line) => list.append(el("li", "", line)));
        card.append(list);
        platforms.append(card);
      });
    }

    const rules = mount("rules");
    if (rules) {
      [
        [true, "Put the amount first, then the facts, then the verb."],
        [true, "Name the button after the result: Send SAR 8,250.00, not Confirm or OK."],
        [true, "Show who approves and when it arrives before the user confirms."],
        [true, "Mask IBANs and card numbers on this page. Reveal only on demand."],
        [true, "On web, keep the summary on the page and the code in Confirm."],
        [true, "On iOS and Android, confirm on this screen with biometrics."],
        [false, "Don't send money from the form. This page is the last check."],
        [false, "Don't use OK and Cancel. Buttons are verbs."],
        [false, "Don't open a modal just to say success. Use a success screen or a toast."],
        [false, "Don't put the OTP on the web summary page. That is the Confirm dialog."],
        [false, "Don't let the requester approve their own request."],
        [false, "Don't color a normal amount red. Red means a problem."],
      ].forEach(([ok, text]) => {
        const card = el("div", "rule");
        const mark = el("strong", "", ok ? "Do" : "Don't");
        mark.className = "sc-rule";
        mark.dataset.ok = ok ? "true" : "false";
        card.append(mark, moneyEl("span", "", text));
        rules.append(card);
      });
    }
  }

  function paint() {
    paintWeb();
    paintMobile();
    paintAfter();
    paintVariants();
  }

  const tools = mount("tools");
  if (tools) {
    tools.append(createButtonGroup({
      kind: "segment",
      size: "sm",
      label: "Scenario",
      value: store.scenario,
      options: [
        { label: "Transfer", value: "transfer" },
        { label: "Needs approval", value: "approval" },
        { label: "Card request", value: "card" },
      ],
      onChange(value) {
        store.scenario = value;
        store.phase = "review";
        paint();
      },
    }));
    tools.append(createButtonGroup({
      kind: "segment",
      size: "sm",
      label: "Language",
      value: store.lang,
      options: [
        { label: "English", value: "en" },
        { label: "Arabic", value: "ar" },
      ],
      onChange(value) {
        store.lang = value;
        store.phase = "review";
        paint();
      },
    }));
  }

  fillStatic();
  paint();
})();
