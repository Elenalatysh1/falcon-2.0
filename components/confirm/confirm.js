/**
 * Confirm & auth: Confirm dialog, Result hero, Waiting for approval, Biometric confirm and Wallet badge.
 * Load vendor/hala-icons.js, button.js, inputs.js (createOtp), feedback.js,
 * lists.js (createAmount, createDetails) and progress.js, then this script.
 *
 * createConfirmDialog({
 *   step: "review" | "verify", lang, contained, open,
 *   recipient, from, purpose, amount, fee, approver, limit, phone, match,
 *   onCancel, onContinue, onBack, onConfirm(dialog, code), onResend
 * })
 *   Web only. The approver notice shows when the amount is over the limit.
 *   match: the right code, for demos. In a product leave it out and check the code on the server.
 *   Returns the root with setStep(step), getStep(), setOpen(open) and showCodeError(text).
 * createResultHero({ tone, title, body, lang })  tone "success" | "info" | "warning" | "error". body: text or a node.
 * createWaitingApproval({ approver, amount, time, lang, onBack })  Result hero, the approval steps and the way back.
 * createBiometricConfirm({ platform: "ios" | "android", lang, size, block, onConfirm })
 * createWalletBadge({ wallet: "apple" | "google", lang, block, onAdd })
 *   Placeholder: in the app use the official Apple and Google button.
 */
(function () {
  const COPY = {
    en: {
      steps: ["Step 1 of 2", "Step 2 of 2"],
      review: "Review transfer",
      verify: "Confirm with code",
      close: "Close",
      progress: "Confirm transfer",
      to: "To",
      from: "From",
      purpose: "Purpose",
      fee: "Fee",
      total: "Total",
      noticeTitle: "Second approval needed",
      notice: (amount, approver) => ["Over ", amount, `, so ${approver} is asked to approve once you confirm.`],
      cancel: "Cancel",
      continue: "Continue",
      otpTitle: "Enter the code",
      otpDesc: "Sent by SMS to ",
      prompt: "Didn't get it?",
      resend: "Resend code",
      resendIn: "Resend in",
      wrong: "Wrong code. Check it and try again.",
      verified: "Code verified",
      missing: "Enter all 6 digits.",
      back: "Back",
      confirm: "Confirm transfer",
      waiting: "Waiting for approval",
      waitingDesc: (approver, amount) => (amount ? [`${approver} has been asked to approve this transfer of `, amount, "."] : [`${approver} has been asked to approve this transfer.`]),
      approval: "Approval",
      you: "You confirmed",
      youTime: "19 Oct, 12:41",
      approverStep: (name) => `${name} approves`,
      approverDesc: "Notified in the app and by email",
      sent: "Transfer is sent",
      sentDesc: "Arrives instantly via sarie",
      backToTransfers: "Back to transfers",
      face: "Confirm with Face ID",
      finger: "Confirm with fingerprint",
      apple: "Add to Apple Wallet",
      google: "Add to Google Wallet",
      approver: "Faisal A.",
    },
    ar: {
      steps: ["الخطوة 1 من 2", "الخطوة 2 من 2"],
      review: "مراجعة التحويل",
      verify: "تأكيد برمز التحقق",
      close: "إغلاق",
      progress: "تأكيد التحويل",
      to: "إلى",
      from: "من",
      purpose: "الغرض",
      fee: "الرسوم",
      total: "الإجمالي",
      noticeTitle: "تحتاج موافقة ثانية",
      notice: (amount, approver) => ["المبلغ أكثر من ", amount, `، لذلك سيُطلب من ${approver} الموافقة بعد تأكيدك.`],
      cancel: "إلغاء",
      continue: "متابعة",
      otpTitle: "أدخل الرمز",
      otpDesc: "أُرسل برسالة نصية إلى ",
      prompt: "لم يصلك الرمز؟",
      resend: "إعادة الإرسال",
      resendIn: "إعادة الإرسال خلال",
      wrong: "الرمز غير صحيح. تحقق منه وحاول مرة أخرى.",
      verified: "تم التحقق من الرمز",
      missing: "أدخل الأرقام الستة كاملة.",
      back: "رجوع",
      confirm: "تأكيد التحويل",
      waiting: "بانتظار الموافقة",
      waitingDesc: (approver, amount) => (amount ? [`طُلب من ${approver} الموافقة على تحويل `, amount, "."] : [`طُلب من ${approver} الموافقة على هذا التحويل.`]),
      approval: "الموافقة",
      you: "أكدت التحويل",
      youTime: "19 أكتوبر، 12:41",
      approverStep: (name) => `موافقة ${name}`,
      approverDesc: "أُرسل له إشعار في التطبيق وبالبريد",
      sent: "إرسال التحويل",
      sentDesc: "يصل فوراً عبر سريع",
      backToTransfers: "العودة إلى التحويلات",
      face: "تأكيد ببصمة الوجه",
      finger: "تأكيد ببصمة الإصبع",
      apple: "أضف إلى Apple Wallet",
      google: "أضف إلى Google Wallet",
      approver: "فيصل أ.",
    },
  };
  const HERO_GLYPH = { success: "check", info: "info", warning: "triangle-alert", error: "circle-x" };

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.append(text);
    return node;
  }

  function icon(name) {
    const set = window.halaIcons;
    const pascal = name.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
    if (!set || !set.icons[pascal]) return null;
    const svg = set.createElement(set.icons[pascal]);
    svg.classList.add("hala-icon");
    svg.dataset.icon = name;
    svg.style.strokeWidth = "var(--stroke-1-7)";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  /* Words with an amount inside, so the Riyal sign and the digits stay one left-to-right piece. */
  function sentence(parts) {
    const line = el("span");
    parts.forEach((part, i) => {
      const mark = typeof part === "string" && i && /^[.,،]/.test(part) ? part[0] : "";
      if (!mark) return line.append(part);
      /* The comma or full stop stays on the line of the amount before it. */
      const joined = el("span", "ca-joined");
      joined.append(line.lastChild, mark);
      line.append(joined, part.slice(1));
    });
    return line;
  }

  function money(value, options) {
    return window.createAmount(value, options);
  }

  function scope(node, lang) {
    node.lang = lang;
    node.dir = lang === "ar" ? "rtl" : "ltr";
  }

  let ids = 0;

  function createConfirmDialog(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const copy = COPY[lang];
    const recipient = options.recipient || (lang === "ar" ? "شركة المراعي للتوريد" : "Almarai Supply Co.");
    const from = options.from || (lang === "ar" ? "هلا للأعمال \u200e•• 1951" : "Hala Business •• 1951");
    const purpose = options.purpose || (lang === "ar" ? "دفعة مورّد" : "Supplier payment");
    const amount = options.amount == null ? 8250 : options.amount;
    const fee = options.fee == null ? 0 : options.fee;
    const approver = options.approver || copy.approver;
    const limit = options.limit == null ? 5000 : options.limit;
    const phone = options.phone || "+966 50 ••• •• 26";
    let step = options.step === "verify" ? "verify" : "review";
    let code = "";
    let otp = null;
    let trigger = null;

    const overlay = el("div", "overlay ca-overlay");
    overlay.dataset.kind = "modal";
    overlay.dataset.open = options.open === false ? "false" : "true";
    overlay.dataset.dismiss = "explicit";
    if (options.contained !== false) overlay.dataset.contained = "true";
    scope(overlay, lang);

    /* Money is on the line, so a click outside never closes the dialog. */
    const scrim = el("div", "overlay-scrim");
    const panel = el("div", "overlay-panel ca-dialog");
    const titleId = `ca-title-${(ids += 1)}`;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", titleId);
    panel.tabIndex = -1;
    overlay.append(scrim, panel);

    const stepLabel = el("p", "ca-step");
    const title = el("h2", "ca-title");
    title.id = titleId;
    const words = el("div", "ca-copy");
    words.append(stepLabel, title);
    const close = createButton({ variant: "secondary", size: "sm", icon: "x", iconOnly: true, ariaLabel: copy.close });
    close.classList.add("ca-close");
    close.addEventListener("click", cancel);
    const head = el("header", "ca-head");
    head.append(words, close);
    const bar = el("div", "ca-progress");
    const progress = createProgressBar({ value: 50, size: "s", label: copy.progress });
    bar.append(progress);
    const body = el("div", "ca-body");
    const foot = el("footer", "ca-foot");
    panel.append(head, bar, body, foot);

    function cancel() {
      if (options.onCancel) options.onCancel(overlay);
      else overlay.setOpen(false);
    }

    function review() {
      body.append(createDetails([
        { label: copy.to, value: recipient },
        { label: copy.from, value: from },
        { label: copy.purpose, value: purpose },
        { label: copy.fee, value: fee, style: "amount" },
        { label: copy.total, value: amount + fee, style: "total" },
      ]));
      if (amount > limit) {
        body.append(createFeedback({
          kind: "alert",
          tone: "info",
          style: "subtle",
          title: copy.noticeTitle,
          description: sentence(copy.notice(money(limit, { size: "xs", whole: true }), approver)),
        }));
      }
      const no = createButton({ label: copy.cancel, variant: "secondary", size: "md" });
      const next = createButton({ label: copy.continue, variant: "primary", size: "md" });
      no.addEventListener("click", cancel);
      next.addEventListener("click", () => {
        if (options.onContinue) options.onContinue(overlay);
        overlay.setStep("verify", true);
      });
      foot.append(no, next);
    }

    function digits() {
      return [...otp.querySelectorAll("input")].map((box) => box.value).join("");
    }

    function verify() {
      const number = el("bdi", "", phone);
      number.dir = "ltr";
      otp = createOtp({
        title: copy.otpTitle,
        description: sentence([copy.otpDesc, number]),
        value: code,
        match: options.match,
        countdown: 40,
        lang,
        prompt: copy.prompt,
        resendLabel: copy.resend,
        resendIn: copy.resendIn,
        wrong: copy.wrong,
        verified: copy.verified,
        digitLabel: lang === "ar" ? (index, length) => `الرقم ${index} من ${length}` : undefined,
        onResend: options.onResend,
      });
      body.append(otp);
      const back = createButton({ label: copy.back, variant: "secondary", size: "md" });
      const submit = createButton({ label: copy.confirm, variant: "primary", size: "md" });
      back.addEventListener("click", () => {
        if (options.onBack) options.onBack(overlay);
        overlay.setStep("review", true);
      });
      submit.addEventListener("click", () => {
        code = digits();
        const boxes = [...otp.querySelectorAll("input")];
        const empty = boxes.find((box) => !box.value);
        if (empty) {
          overlay.showCodeError(copy.missing);
          empty.focus();
          return;
        }
        if (options.match != null && code !== options.match) {
          overlay.showCodeError(copy.wrong);
          return;
        }
        if (options.onConfirm) options.onConfirm(overlay, code);
      });
      foot.append(back, submit);
    }

    function paint() {
      body.replaceChildren();
      foot.replaceChildren();
      stepLabel.textContent = copy.steps[step === "review" ? 0 : 1];
      title.textContent = copy[step];
      progress.setValue(step === "review" ? 50 : 100);
      progress.setAttribute("aria-valuetext", stepLabel.textContent);
      overlay.dataset.step = step;
      if (step === "review") review();
      else verify();
    }

    /* moved: the person changed the step, so the focus follows. */
    overlay.setStep = (next, moved) => {
      if (otp && step === "verify") code = digits();
      step = next === "verify" ? "verify" : "review";
      paint();
      if (!moved) return;
      const target = step === "verify" ? otp.querySelector("input") : panel;
      target.focus({ preventScroll: true });
    };
    overlay.getStep = () => step;
    overlay.showCodeError = (text) => {
      if (!otp) return;
      otp.dataset.status = "error";
      const note = otp.querySelector(".otp-msg");
      note.dataset.tone = "error";
      note.setAttribute("role", "alert");
      note.textContent = text;
      /* The person is in the dialog, so the next digit they type starts a new code. */
      if (panel.contains(document.activeElement)) otp.querySelector("input").focus({ preventScroll: true });
    };
    overlay.setOpen = (open) => {
      if (open) trigger = document.activeElement;
      overlay.dataset.open = open ? "true" : "false";
      if (open) panel.focus({ preventScroll: true });
      else if (trigger && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
    panel.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        cancel();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [...panel.querySelectorAll("button, input, a[href]")].filter((item) => !item.disabled && !item.closest("[hidden]"));
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    paint();
    return overlay;
  }

  function createResultHero(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const tone = HERO_GLYPH[options.tone] ? options.tone : "success";
    const root = el("div", "ca-hero");
    root.dataset.tone = tone;
    scope(root, lang);
    const ring = el("span", "ca-hero-ring");
    const disc = el("span", "ca-hero-disc");
    const glyph = icon(HERO_GLYPH[tone]);
    if (glyph) disc.append(glyph);
    ring.append(disc);
    ring.setAttribute("aria-hidden", "true");
    const words = el("div", "ca-hero-copy");
    words.append(el("h3", "ca-hero-title", options.title));
    if (options.body) words.append(el("p", "ca-hero-body", options.body));
    root.append(ring, words);
    return root;
  }

  function createWaitingApproval(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const copy = COPY[lang];
    const approver = options.approver || copy.approver;
    const root = el("section", "ca-wait");
    scope(root, lang);
    const amount = options.amount == null ? null : money(options.amount, { size: "s" });
    const back = createButton({ label: copy.backToTransfers, variant: "secondary", size: "md", block: true });
    if (options.onBack) back.addEventListener("click", () => options.onBack(root));
    root.append(
      createResultHero({ tone: "info", title: copy.waiting, body: sentence(copy.waitingDesc(approver, amount)), lang }),
      createProgressChecklist({
        lang,
        title: copy.approval,
        steps: [
          { title: copy.you, description: options.time || copy.youTime, status: "done" },
          { title: copy.approverStep(approver), description: copy.approverDesc, status: "current" },
          { title: copy.sent, description: copy.sentDesc, status: "upcoming" },
        ],
      }),
      back,
    );
    return root;
  }

  function createBiometricConfirm(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const ios = options.platform !== "android";
    const button = createButton({
      label: ios ? COPY[lang].face : COPY[lang].finger,
      variant: "ink",
      size: options.size || "lg",
      icon: ios ? "face-id" : "fingerprint",
      block: options.block !== false,
    });
    scope(button, lang);
    if (options.onConfirm) button.addEventListener("click", () => options.onConfirm(button));
    return button;
  }

  function createWalletBadge(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const wallet = options.wallet === "google" ? "google" : "apple";
    const button = createButton({
      label: COPY[lang][wallet],
      variant: "ink",
      size: "lg",
      icon: "wallet",
      block: options.block !== false,
    });
    button.dataset.wallet = wallet;
    scope(button, lang);
    if (options.onAdd) button.addEventListener("click", () => options.onAdd(button));
    return button;
  }

  window.createConfirmDialog = createConfirmDialog;
  window.createResultHero = createResultHero;
  window.createWaitingApproval = createWaitingApproval;
  window.createBiometricConfirm = createBiometricConfirm;
  window.createWalletBadge = createWalletBadge;
})();
