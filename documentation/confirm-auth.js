(function () {
  const page = document.querySelector('[data-page="confirm-auth"]');
  if (!page || !window.createConfirmDialog) return;
  const { el, lines } = window.halaSpecimens;
  const ACCOUNT = window.halaSample.account;

  const T = {
    en: {
      transfers: "Transfers",
      sub: "Send money, schedule payouts and track approvals.",
      export: "Export",
      create: "New transfer",
      review: "Review transfer",
      transfer: "Transfer",
      card: "Purchase card",
      number: "Card number",
      limit: "Monthly limit",
      status: "Status",
      active: "Active",
      notifications: "Notifications",
      back: "Back",
      rows: [["Savings •• 4410", "SA", "11:52 · Own accounts", 5000, "out", "Settled", "settled"], ["Nour Trading Co", "NT", "09:30 · Al Rajhi •• 6080", 25000, "out", "Pending", "pending"], ["Omar Bakr", "OB", "09:05 · Expense claim", 2349.75, "out", "Settled", "settled"]],
      receipt: { amount: 8250, recipient: "Almarai Supply Co.", bank: "Al Rajhi Bank", iban: "SA44 8000 •••• 8812", date: "19 Oct 2026, 12:41", fee: 0 },
      noticeTitle: "Second approval needed",
      notice: (amount) => ["Over ", amount, ", so Faisal A. is asked to approve once you confirm."],
    },
    ar: {
      transfers: "التحويلات",
      sub: "أرسل الأموال وجدول الدفعات وتابع الموافقات.",
      export: "تصدير",
      create: "تحويل جديد",
      review: "مراجعة التحويل",
      transfer: "التحويل",
      card: "بطاقة المشتريات",
      number: "رقم البطاقة",
      limit: "الحد الشهري",
      status: "الحالة",
      active: "نشطة",
      notifications: "الإشعارات",
      back: "رجوع",
      rows: [["الادخار \u200e•• 4410", "ا", "11:52 · بين حساباتك", 5000, "out", "مُسدَّد", "settled"], ["نور للتجارة", "ن", "09:30 · الراجحي \u200e•• 6080", 25000, "out", "معلّق", "pending"], ["عمر بكر", "ع", "09:05 · مطالبة مصروفات", 2349.75, "out", "مُسدَّد", "settled"]],
      receipt: { amount: 8250, recipient: "شركة المراعي للتوريد", bank: "مصرف الراجحي", iban: "SA44 8000 •••• 8812", date: "19 أكتوبر 2026، 12:41", fee: 0 },
      noticeTitle: "تحتاج موافقة ثانية",
      notice: (amount) => ["المبلغ أكثر من ", amount, "، لذلك سيُطلب من فيصل أ. الموافقة بعد تأكيدك."],
    },
  };
  const scroll = document.querySelector(".docs-scroll");
  const modes = { theme: scroll?.dataset.theme || "light", platform: scroll?.dataset.platform || "ios" };
  const painters = [];

  const mount = (name) => page.querySelector(`[data-ca="${name}"]`);

  const group = (title, ...content) => {
    const node = el("div", "cad-group");
    node.append(el("h3", "cad-group-title", title), ...content);
    return node;
  };

  const scope = (node, lang) => {
    node.lang = lang;
    node.dir = lang === "ar" ? "rtl" : "ltr";
    return node;
  };

  /* The real App shell sidebar on its Transfers page, copied still so the example keeps its content. */
  function sidebar(lang) {
    const host = el("div", "cad-probe");
    const shell = createNavShell({ locale: lang });
    host.append(shell);
    document.body.append(host);
    shell.querySelector('[data-key="side-transfers"]')?.click();
    const side = shell.querySelector(".nv-side").cloneNode(true);
    host.remove();
    side.querySelectorAll("button, a, [tabindex]").forEach((control) => { control.tabIndex = -1; });
    return side;
  }

  function notice(lang) {
    const t = T[lang];
    const line = el("span");
    line.append(...t.notice(createAmount(5000, { size: "xs", whole: true })));
    return createFeedback({ kind: "alert", tone: "info", style: "subtle", title: t.noticeTitle, description: line });
  }

  function transfers(lang) {
    const t = T[lang];
    const root = scope(el("div", "cad-app"), lang);
    const main = el("div", "cad-main");
    const body = el("div", "cad-page");
    main.append(createNavWebTopBar({ locale: lang }), body);
    root.append(sidebar(lang), main);

    function list() {
      const head = el("div", "cad-page-head");
      const words = el("div", "cad-page-copy");
      words.append(el("h4", "cad-page-title", t.transfers), el("p", "cad-page-sub", t.sub));
      const create = createButton({ label: t.create, variant: "primary", size: "md" });
      const actions = el("div", "cad-page-actions");
      actions.append(createButton({ label: t.export, variant: "secondary", size: "md" }), create);
      head.append(words, actions);
      const card = el("section", "cad-list");
      card.append(createList({
        label: t.transfers,
        items: t.rows.map(([merchant, initials, detail, amount, flow, status, tone]) => createTransactionRow({ merchant, initials, detail, amount, flow, status: { label: status, tone } })),
      }));
      body.replaceChildren(head, card);
      return create;
    }

    function start(open, focus) {
      const create = list();
      root.querySelector(".ca-overlay")?.remove();
      const dialog = createConfirmDialog({
        lang,
        from: ACCOUNT[lang],
        open,
        onConfirm(box) {
          box.remove();
          const wait = createWaitingApproval({ lang, amount: 8250, onBack: () => start(false, true) });
          body.replaceChildren(wait);
          wait.querySelector("button")?.focus({ preventScroll: true });
        },
      });
      create.addEventListener("click", () => dialog.setOpen(true));
      root.append(dialog);
      if (focus) create.focus({ preventScroll: true });
    }
    start(true, false);
    return root;
  }

  function fillWeb() {
    mount("web").append(group("English", transfers("en")), group("Arabic", transfers("ar")));
  }

  function review(lang, platform, onConfirm, approver = true) {
    const body = scope(el("div", "cad-review"), lang);
    body.append(createReceiptCard({ state: "review", lang, platform, ...T[lang].receipt, onConfirm }));
    if (approver) body.append(notice(lang));
    return body;
  }

  function cardReady(lang, platform) {
    const t = T[lang];
    const body = scope(el("div", "cad-card"), lang);
    body.append(
      createPaymentCard({ product: "purchase", last4: "3399", lang }),
      createWalletBadge({ wallet: platform === "android" ? "google" : "apple", lang }),
      createDetails([
        { label: t.number, value: "•••• 3399", style: "mono" },
        { label: t.limit, value: 20000, style: "amount" },
        { label: t.status, value: t.active },
      ]),
    );
    return body;
  }

  function phone(lang, screen) {
    const host = el("div", "cad-phone");
    const t = T[lang];
    let now = screen;
    const paint = () => {
      const platform = modes.platform === "android" ? "android" : "ios";
      const move = (next) => {
        now = next;
        paint();
        host.querySelector(".studio-body button")?.focus({ preventScroll: true });
      };
      const views = {
        review: () => ({ title: t.review, node: review(lang, platform, () => move("waiting")) }),
        waiting: () => ({ title: t.transfer, node: createWaitingApproval({ lang, amount: 8250, onBack: screen === "review" ? () => move("review") : undefined }) }),
        card: () => ({ title: t.card, node: cardReady(lang, platform) }),
      };
      const frame = window.halaStudio.device({ lang, platform, theme: modes.theme }, null, views[now]);
      frame.querySelector(".studio-body").classList.add("cad-body");
      host.replaceChildren(frame);
    };
    painters.push(paint);
    return host;
  }

  /* iPad uses the app pattern: the review screen, not the dialog. */
  function ipad(lang) {
    const t = T[lang];
    const host = el("div");
    painters.push(() => {
      const frame = scope(el("div", "cad-ipad"), lang);
      const bar = el("div", "cad-ipad-bar");
      bar.append(
        createButton({ variant: "glass", size: "sm", icon: "previous", iconOnly: true, ariaLabel: t.back }),
        el("strong", "", t.review),
        createButton({ variant: "glass", size: "sm", icon: "notifications", iconOnly: true, ariaLabel: t.notifications }),
      );
      frame.append(bar, review(lang, "ios"));
      host.replaceChildren(frame);
    });
    return host;
  }

  function fillApp() {
    const phones = (screen) => {
      const row = el("div", "cad-phones");
      row.append(phone("en", screen), phone("ar", screen));
      return row;
    };
    mount("app").append(
      group("Review and confirm", phones("review")),
      group("Waiting for approval", phones("waiting")),
      group("Card ready", phones("card")),
      group("iPad app", ipad("en")),
    );
  }

  function dialogs(options, prepare) {
    const row = el("div", "cad-dialogs");
    ["en", "ar"].forEach((lang) => {
      const stage = el("div", "cad-stage");
      const dialog = createConfirmDialog({ lang, from: ACCOUNT[lang], onCancel: () => {}, ...options });
      if (prepare) prepare(dialog, lang);
      stage.append(dialog);
      row.append(stage);
    });
    return row;
  }

  const HEROES = [
    ["success", "Success: it is done", ["Transfer sent", "The money will reach the recipient in seconds."], ["تم إرسال التحويل", "ستصل الأموال إلى المستفيد خلال ثوانٍ."]],
    ["info", "Info: someone else acts next", ["Waiting for approval", "Faisal A. has been asked to approve this transfer."], ["بانتظار الموافقة", "طُلب من فيصل أ. الموافقة على هذا التحويل."]],
    ["warning", "Warning: nothing was sent, try again", ["The request expired", "Send a new request to try again."], ["انتهت صلاحية الطلب", "أرسل طلباً جديداً للمحاولة مرة أخرى."]],
    ["error", "Error: it failed, and why", ["Transfer failed", "The beneficiary bank rejected the IBAN. No money left your account."], ["فشل التحويل", "رفض بنك المستفيد رقم الآيبان. لم يُخصم أي مبلغ من حسابك."]],
  ];
  const hero = (tone, lang, [title, body]) => createResultHero({ tone, lang, title, body });

  function fillParts() {
    const small = { size: "lg", block: false };
    const wide = (node) => {
      const box = el("div", "cad-wait");
      box.append(node);
      return box;
    };
    mount("parts").append(
      group("Confirm dialog · Review", dialogs({ step: "review" })),
      group("Confirm dialog · Verify", dialogs({ step: "verify" })),
      group("Confirm dialog · Wrong code", dialogs({ step: "verify" }, (dialog, lang) => {
        dialog.querySelectorAll(".otp-box").forEach((box, index) => {
          box.value = "482910"[index];
          box.dataset.filled = "true";
        });
        dialog.showCodeError(lang === "ar" ? "رمز غير صحيح، تبقّت محاولتان" : "Wrong code, 2 tries left");
      })),
      group("Biometric confirm", lines([
        ["iOS", createBiometricConfirm({ platform: "ios", lang: "en", ...small }), createBiometricConfirm({ platform: "ios", lang: "ar", ...small })],
        ["Android", createBiometricConfirm({ platform: "android", lang: "en", ...small }), createBiometricConfirm({ platform: "android", lang: "ar", ...small })],
      ])),
      group("Wallet badge · placeholder until the official artwork", lines([
        ["Apple", createWalletBadge({ wallet: "apple", lang: "en", block: false }), createWalletBadge({ wallet: "apple", lang: "ar", block: false })],
        ["Google", createWalletBadge({ wallet: "google", lang: "en", block: false }), createWalletBadge({ wallet: "google", lang: "ar", block: false })],
      ])),
      group("Result hero", lines(HEROES.map(([tone, label, en, ar]) => [label, wide(hero(tone, "en", en)), wide(hero(tone, "ar", ar))]))),
      group("Second approver", lines([
        ["Before the confirm", notice("en"), scope(notice("ar"), "ar")],
        ["After it", wide(createWaitingApproval({ lang: "en", amount: 8250 })), wide(createWaitingApproval({ lang: "ar", amount: 8250 }))],
      ])),
    );
  }

  function ready() {
    window.halaStudio?.lightReset();
    fillWeb();
    fillApp();
    fillParts();
    const paint = () => painters.forEach((draw) => draw());
    paint();
    document.addEventListener("docs:modes", (event) => {
      Object.assign(modes, { theme: event.detail.theme, platform: event.detail.platform });
      paint();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready);
  else ready();
})();
