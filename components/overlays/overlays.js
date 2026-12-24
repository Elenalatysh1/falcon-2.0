/**
 * Overlays. Load vendor/hala-icons.js, button.js, inputs.js, lists.js, badges.js, selection.js,
 * progress.js, textarea.js and feedback.js, then this script.
 *
 * createOverlay({
 *   kind: "modal" | "drawer" | "menu" | "tooltip" | "sheet" | "action" | "fullscreen" | "alert",
 *   type,            modal: "small" | "medium" | "large" | "error" | "submitting" | "confirm"
 *                    alert: "default" | "destructive"  ·  sheet: "standard" | "web" | "methods"
 *   mode,            drawer: "read" | "edit"
 *   state,           sheet: "peek" | "half" | "full"
 *   step,            fullscreen: "details" | "review"
 *   placement,       tooltip: "top" | "bottom"
 *   lang, label, text, items, tabs, open, contained, inline, fixed, onSelect, onClose, onSubmit
 * })
 *
 * title, text, content, actions: your own words, nodes for the Body slot and buttons, on "modal" and "sheet".
 * title and text also name the item on "action". accounts: your own [name, number, balance] rows, on "sheet" with pay.
 * from, balance: the account the money leaves and what it holds, on "fullscreen".
 * label: the name a screen reader reads, on "menu" and on the "tooltip" button.
 *
 * inline: the panel sits in the page at its own size, with no scrim (specimens).
 * fixed: contained specimen that stays open.
 * Escape, the scrim and the close button dismiss modals, drawers, menus and sheets.
 * Confirmations and alerts stay until a button is chosen.
 * Focus moves into the dialog and returns to the trigger on close.
 */
(function () {
  const stack = [];
  const snaps = ["peek", "half", "full"];

  const COPY = {
    en: {
      close: "Close", cancel: "Cancel", save: "Save", cont: "Continue",
      rename: ["Rename card", "Only your team sees this name."],
      cardName: ["Card name", "Marketing team"],
      beneficiary: ["Add beneficiary", "We check the IBAN with the bank before saving."],
      fullName: ["Full name", "Khalid Al-Harbi"], iban: "IBAN", nickname: ["Nickname (optional)", "Khalid · supplier"],
      add: "Add beneficiary", retry: "Try again",
      rejected: "The bank rejected this IBAN. Check it and try again.", badIban: "IBAN not recognised",
      statement: ["Export statement", "Choose the account, period and format."],
      statementFields: [["Account", "SA57 •• 1951 · Main"], ["Period", "1 Sep – 30 Sep 2026"], ["Format", "PDF"], ["Language", "English"], ["Send copy to", "finance@khamis.sa"]],
      export: "Export",
      remove: ["Delete beneficiary?", "Khalid Al-Harbi will be removed. Scheduled transfers to Khalid are cancelled."],
      keep: "Keep", delete: "Delete",
      tx: ["Al Baik · Olaya", "15 Oct, 12:41 · mada •• 3301"], settled: "Settled",
      facts: [["Card", "mada •• 3301"], ["Terminal", "Olaya · 04"], ["Reference", "TX-2026-1015-0412"], ["Category", "Restaurants"]],
      report: "Report a problem", receipt: "Download receipt",
      category: ["Category", "Restaurants"], note: ["Note to beneficiary", "Invoice INV-2041, September supplies", "Shown on their statement"],
      reference: ["Reference", "TX-2026-1015-0412"], saveChanges: "Save changes",
      ask: ["Discard your changes?", "Your changes aren't saved yet."], keepEditing: "Keep editing", discard: "Discard",
      menu: ["Edit name", "Freeze card", "Show details", "Delete card"],
      tip: "Balance minus pending card holds.", about: "About available balance",
      payFrom: ["Pay from", "Choose the account to debit."],
      accounts: [["Main account", "SA57 •• 1951", 175000], ["Payroll", "SA12 •• 2433", 82400], ["Savings", "SA88 •• 0412", 310000], ["Branch Jeddah", "SA30 •• 7710", 12900]],
      transfer: ["Transfer to Khalid Al-Harbi", "Arrives in minutes via sarie."], confirm: "Confirm transfer",
      methods: ["Choose a connection method", "Pick how to connect your noon account."],
      methodRows: [["Sign in with noon", "Opens a secure page by noon"], ["Use partner credentials", "Enter the ID and key from noon"]],
      web: ["Sign in with noon", "Secure page provided by noon", "Partner page"],
      resize: "Resize sheet",
      action: ["Marketing card •• 4417", "Choose what to do with this card."],
      actions: ["Freeze card", "Show card details", "Cancel card"],
      steps: (n) => `Step ${n} of 2`, newTransfer: ["New transfer", "Enter the amount and recipient."], reviewTransfer: ["Review transfer", "Check the details before you send."],
      recipient: ["Recipient", "Khalid Al-Harbi"], amount: "Amount", available: "Available balance",
      purpose: ["Purpose", "Supplier payment"], to: "To", from: "From", fromValue: "Main · SA57 •• 1951", send: "Send transfer",
      notify: ["Turn on notifications?", "We alert you for every card payment and incoming transfer."], turnOn: "Turn on", notNow: "Not now",
      leave: ["Leave without saving?", "The transfer details you entered will be lost."], discardChanges: "Discard changes",
      menuName: "Actions", tabs: ["Details", "Activity"],
    },
    ar: {
      close: "إغلاق", cancel: "إلغاء", save: "حفظ", cont: "متابعة",
      rename: ["إعادة تسمية البطاقة", "يرى فريقك فقط هذا الاسم."],
      cardName: ["اسم البطاقة", "فريق التسويق"],
      beneficiary: ["إضافة مستفيد", "نتحقق من الآيبان مع البنك قبل الحفظ."],
      fullName: ["الاسم الكامل", "خالد الحربي"], iban: "الآيبان", nickname: ["اسم مختصر (اختياري)", "خالد · مورّد"],
      add: "إضافة المستفيد", retry: "أعد المحاولة",
      rejected: "رفض البنك هذا الآيبان. تحقق منه وحاول مرة أخرى.", badIban: "آيبان غير صحيح",
      statement: ["تصدير كشف الحساب", "اختر الحساب والفترة والصيغة."],
      statementFields: [["الحساب", "SA57 •• 1951 · الرئيسي"], ["الفترة", "1 سبتمبر – 30 سبتمبر 2026"], ["الصيغة", "PDF"], ["اللغة", "العربية"], ["إرسال نسخة إلى", "finance@khamis.sa"]],
      export: "تصدير",
      remove: ["حذف المستفيد؟", "سيتم حذف خالد الحربي وإلغاء التحويلات المجدولة له."],
      keep: "إبقاء", delete: "حذف",
      tx: ["البيك · العليا", "15 أكتوبر، 12:41 · مدى \u200e•• 3301"], settled: "مُسدَّد",
      facts: [["البطاقة", "مدى \u200e•• 3301"], ["الجهاز", "العليا · 04"], ["المرجع", "TX-2026-1015-0412"], ["الفئة", "مطاعم"]],
      report: "الإبلاغ عن مشكلة", receipt: "تنزيل الإيصال",
      category: ["الفئة", "مطاعم"], note: ["ملاحظة للمستفيد", "فاتورة INV-2041، توريدات سبتمبر", "تظهر في كشف حسابه"],
      reference: ["المرجع", "TX-2026-1015-0412"], saveChanges: "حفظ التغييرات",
      ask: ["تجاهل التغييرات؟", "لم تُحفظ تغييراتك بعد."], keepEditing: "متابعة التعديل", discard: "تجاهل",
      menu: ["تعديل الاسم", "تجميد البطاقة", "عرض التفاصيل", "حذف البطاقة"],
      tip: "الرصيد بعد خصم الحجوزات المعلقة على البطاقة.", about: "عن الرصيد المتاح",
      payFrom: ["الدفع من", "اختر الحساب الذي يُخصم منه المبلغ."],
      accounts: [["الحساب الرئيسي", "SA57 •• 1951", 175000], ["الرواتب", "SA12 •• 2433", 82400], ["الادخار", "SA88 •• 0412", 310000], ["فرع جدة", "SA30 •• 7710", 12900]],
      transfer: ["تحويل إلى خالد الحربي", "يصل خلال دقائق عبر سريع."], confirm: "تأكيد التحويل",
      methods: ["اختر طريقة الربط", "اختر كيف تربط حسابك في نون."],
      methodRows: [["سجّل الدخول عبر نون", "تفتح صفحة آمنة من نون"], ["استخدم بيانات الشريك", "أدخل المعرّف والمفتاح من نون"]],
      web: ["سجّل الدخول عبر نون", "صفحة آمنة مقدّمة من نون", "صفحة الشريك"],
      resize: "تغيير ارتفاع الورقة",
      action: ["بطاقة التسويق \u200e•• 4417", "اختر ما تريد فعله بهذه البطاقة."],
      actions: ["تجميد البطاقة", "عرض بيانات البطاقة", "إلغاء البطاقة"],
      steps: (n) => `الخطوة ${n} من 2`, newTransfer: ["تحويل جديد", "أدخل المبلغ والمستفيد."], reviewTransfer: ["مراجعة التحويل", "تأكد من التفاصيل قبل الإرسال."],
      recipient: ["المستفيد", "خالد الحربي"], amount: "المبلغ", available: "الرصيد المتاح",
      purpose: ["الغرض", "مدفوعات موردين"], to: "إلى", from: "من", fromValue: "الرئيسي · SA57 •• 1951", send: "إرسال التحويل",
      notify: ["تفعيل الإشعارات؟", "نرسل لك تنبيهاً عند كل عملية بطاقة وكل تحويل وارد."], turnOn: "تفعيل", notNow: "ليس الآن",
      leave: ["تغادر دون حفظ؟", "ستفقد تفاصيل التحويل التي أدخلتها."], discardChanges: "تجاهل التغييرات",
      menuName: "الإجراءات", tabs: ["التفاصيل", "النشاط"],
    },
  };

  function pascal(kebab) {
    return kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  }

  function drawIcon(name) {
    const iconSet = window.halaIcons;
    const node = iconSet && iconSet.icons[pascal(name)];
    if (!node) return null;
    const svg = iconSet.createElement(node);
    svg.classList.add("hala-icon");
    svg.dataset.icon = name;
    svg.style.strokeWidth = "var(--stroke-1-7)";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function btn(label, variant, extra) {
    if (window.createButton) return window.createButton({ label, variant, size: "md", ...extra });
    const node = el("button", "", label);
    node.type = "button";
    return node;
  }

  function focusables(node) {
    return [...node.querySelectorAll("button, input, textarea, select, a[href], [tabindex]")].filter((item) => !item.disabled && item.tabIndex !== -1 && !item.closest("[hidden]"));
  }

  function openLayers() {
    return stack.filter((item) => item.isConnected && item.dataset.open === "true" && !item.closest("[hidden]"));
  }

  function onDocKey(event) {
    const open = openLayers();
    if (!open.length) return;
    const focused = open.find((item) => item.contains(document.activeElement));
    const top = focused || open[open.length - 1];
    if (event.key === "Escape") {
      if (top.dataset.dismiss === "explicit") return;
      event.preventDefault();
      top.requestClose();
      return;
    }
    if (event.key !== "Tab" || !focused) return;
    const items = focusables(top.panel || top);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  if (!window.__halaDnaOverlayKeys) {
    window.addEventListener("keydown", onDocKey);
    window.__halaDnaOverlayKeys = true;
  }

  function uid() {
    return `overlay-title-${Math.random().toString(36).slice(2, 7)}`;
  }

  function direct(root, options) {
    if (options.lang === "ar") {
      root.dir = "rtl";
      root.lang = "ar";
    }
  }

  function shell(options) {
    const root = el("div", "overlay");
    const inline = !!options.inline;
    root.dataset.kind = options.kind;
    root.dataset.open = options.open === false ? "false" : "true";
    if (options.contained && !inline) root.dataset.contained = "true";
    if (inline) root.dataset.inline = "true";
    if (options.dismiss) root.dataset.dismiss = options.dismiss;
    direct(root, options);
    const t = COPY[options.lang === "ar" ? "ar" : "en"];
    const scrim = el("button", "overlay-scrim");
    scrim.type = "button";
    scrim.setAttribute("aria-label", t.close);
    const panel = el("div", "overlay-panel");
    const titleId = uid();
    panel.setAttribute("role", "dialog");
    if (!inline && !options.fixed) panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", titleId);
    panel.tabIndex = -1;
    if (inline) root.append(panel);
    else root.append(scrim, panel);
    root.panel = panel;
    root.scrim = scrim;
    root.titleId = titleId;
    root.copy = t;
    let trigger = null;
    let dirty = false;
    const specimen = inline || options.fixed;

    function finishClose() {
      if (root.dataset.leaving !== "true") return;
      root.dataset.open = "false";
      root.dataset.leaving = "false";
      const index = stack.indexOf(root);
      if (index >= 0) stack.splice(index, 1);
      if (trigger && trigger.focus) trigger.focus();
      if (options.onClose) options.onClose();
    }

    root.requestClose = () => {
      if (root.dataset.open !== "true" || root.dataset.leaving === "true") return;
      if (dirty && root.showAsk) {
        root.showAsk();
        return;
      }
      if (specimen) return;
      root.dataset.leaving = "true";
      /* Close when the panel and the backdrop have left. */
      Promise.allSettled([panel, scrim].flatMap((part) => part.getAnimations()).map((animation) => animation.finished)).then(finishClose);
    };
    root.open = () => {
      trigger = options.trigger || document.activeElement;
      root.dataset.leaving = "false";
      root.dataset.open = "true";
      if (!stack.includes(root)) stack.push(root);
      window.setTimeout(() => {
        const field = panel.querySelector("input, textarea, button");
        if (field) field.focus({ preventScroll: true });
        else panel.focus({ preventScroll: true });
      }, 0);
    };
    root.setDirty = (value) => {
      dirty = !!value;
    };
    scrim.addEventListener("click", () => {
      if (root.dataset.dismiss === "explicit") return;
      root.requestClose();
    });
    if (!specimen && root.dataset.open === "true") stack.push(root);
    return root;
  }

  function closeButton(root) {
    const close = btn("", "secondary", { icon: "x", iconOnly: true, size: "sm", ariaLabel: root.copy.close });
    close.classList.add("overlay-close");
    close.addEventListener("click", () => root.requestClose());
    return close;
  }

  function header(root, [title, description], { close = true, mark } = {}) {
    const head = el("div", "overlay-head");
    if (mark) head.append(mark);
    const copy = el("div", "overlay-copy");
    const heading = el("h3", "overlay-title", title);
    heading.id = root.titleId;
    copy.append(heading);
    if (description) {
      const line = el("p", "overlay-desc", description);
      line.id = `${root.titleId}-text`;
      root.panel.setAttribute("aria-describedby", line.id);
      copy.append(line);
    }
    head.append(copy);
    if (close) head.append(closeButton(root));
    return head;
  }

  function foot(...buttons) {
    const node = el("div", "overlay-foot");
    node.append(...buttons);
    return node;
  }

  function field([label, value], extra) {
    if (window.createInput) return window.createInput({ label, value, ...extra });
    return el("p", "", `${label}: ${value}`);
  }

  function modalParts(root, type, from) {
    const t = root.copy;
    const iban = (value, extra) => field([t.iban, value], { mono: true, ...extra });
    const beneficiary = (last) => [field(t.fullName), iban("SA44 8000 0001 2345 6789 5303"), ...(last ? [field(t.nickname)] : [])];
    if (type === "small") return { head: t.rename, fields: [field(t.cardName)], primary: t.save };
    if (type === "large") return { head: t.statement, fields: t.statementFields.map(([label, value], index) => field([label, (!index && from) || value])), primary: t.export };
    if (type === "error") {
      const alert = el("div", "overlay-alert");
      alert.setAttribute("role", "alert");
      const icon = drawIcon("circle-alert");
      if (icon) alert.append(icon);
      alert.append(el("span", "", t.rejected));
      return { head: t.beneficiary, fields: [alert, field(t.fullName), iban("SA44 8000 0001 2345 6789 5330", { state: "error", hint: t.badIban })], primary: t.retry };
    }
    if (type === "submitting") return { head: t.beneficiary, fields: beneficiary(true), primary: t.add, loading: true };
    if (type === "confirm") return { head: t.remove, fields: [], primary: t.delete, cancel: t.keep, danger: true };
    return { head: t.beneficiary, fields: beneficiary(true), primary: t.add };
  }

  function createModal(options) {
    const type = options.type || "medium";
    const root = shell({ ...options, kind: "modal", dismiss: type === "confirm" ? "explicit" : options.dismiss });
    root.dataset.type = type;
    root.dataset.size = { small: "s", large: "l", confirm: "confirm" }[type] || "m";
    if (type === "submitting") root.dataset.busy = "true";
    const parts = options.content ? { head: [options.title, options.text], fields: options.content } : modalParts(root, type, options.from);
    const mark = parts.danger && window.createIconTile ? window.createIconTile({ icon: "trash-2", tone: "error" }) : null;
    const head = header(root, parts.head, { close: !parts.danger, mark });
    const body = el("div", "overlay-body");
    body.append(...parts.fields);
    if (!parts.fields.length) body.hidden = true;
    if (options.content) {
      root.panel.append(head, body);
      if (options.actions) root.panel.append(foot(...options.actions));
      return root;
    }
    const cancel = btn(parts.cancel || root.copy.cancel, "secondary");
    const submit = btn(parts.primary, parts.danger ? "destructive" : "primary", { loading: !!parts.loading });
    cancel.addEventListener("click", () => {
      root.dataset.dismiss = "any";
      root.requestClose();
    });
    submit.addEventListener("click", () => {
      if (parts.loading) return;
      if (options.onSubmit && options.onSubmit() === false) return;
      root.dataset.dismiss = "any";
      root.requestClose();
    });
    root.panel.append(head, body, foot(cancel, submit));
    return root;
  }

  function askLayer(root) {
    const t = root.copy;
    const ask = el("div", "overlay-ask");
    ask.hidden = true;
    const card = el("div", "overlay-ask-card");
    card.append(el("strong", "", t.ask[0]), el("p", "", t.ask[1]));
    const actions = el("div", "overlay-ask-actions");
    const keep = btn(t.keepEditing, "secondary", { size: "sm" });
    const discard = btn(t.discard, "destructive", { size: "sm" });
    keep.addEventListener("click", () => { ask.hidden = true; });
    discard.addEventListener("click", () => {
      root.setDirty(false);
      ask.hidden = true;
      if (root.reset) root.reset();
      root.requestClose();
    });
    actions.append(keep, discard);
    card.append(actions);
    ask.append(card);
    root.showAsk = () => {
      ask.hidden = false;
      keep.focus({ preventScroll: true });
    };
    return ask;
  }

  function createDrawer(options) {
    const mode = options.mode || "read";
    const root = shell({ ...options, kind: "drawer" });
    const t = root.copy;
    root.dataset.mode = mode;
    const head = header(root, [options.title || t.tx[0], options.title ? "" : t.tx[1]]);
    const body = el("div", "overlay-body");
    const activity = el("div", "overlay-body");
    activity.hidden = true;
    const footer = el("div", "overlay-foot");

    if (mode === "edit") {
      const [label, value, hint] = t.note;
      const save = btn(t.saveChanges, "primary");
      save.disabled = true;
      const note = window.createTextArea
        ? window.createTextArea({ label, value, hint, maxLength: 140, onChange: (next) => { const changed = next !== value; save.disabled = !changed; root.setDirty(changed); } })
        : field([label, value]);
      body.append(field(t.category), note, field(t.reference, { mono: true, state: "readonly" }));
      const cancel = btn(t.cancel, "secondary");
      cancel.addEventListener("click", () => root.requestClose());
      save.addEventListener("click", () => {
        save.disabled = true;
        root.setDirty(false);
        root.requestClose();
      });
      footer.append(cancel, save);
      root.reset = () => {
        const area = note.querySelector("textarea");
        if (area) area.value = value;
        save.disabled = true;
      };
    } else {
      const money = el("div", "overlay-figure");
      if (window.createAmount) money.append(window.createAmount(86.25, { signed: true, kind: "credit", size: "l" }));
      body.append(money);
      if (window.createBadge) body.append(window.createBadge({ label: t.settled, tone: "settled", icon: true }));
      if (window.createDetails) body.append(window.createDetails(t.facts.map(([label, value]) => ({ label, value }))));
      footer.append(btn(t.report, "secondary"), btn(t.receipt, "primary"));
    }

    root.panel.append(head);
    /* Details and Activity tabs, for drawers that list history. */
    if (options.tabs) {
      const tabs = el("div", "overlay-tabs");
      tabs.setAttribute("role", "tablist");
      const panels = [body, activity];
      t.tabs.forEach((label, index) => {
        const button = el("button", "overlay-tab", label);
        button.type = "button";
        button.setAttribute("role", "tab");
        button.setAttribute("aria-selected", index === 0 ? "true" : "false");
        button.addEventListener("click", () => {
          panels.forEach((panel, at) => { panel.hidden = at !== index; });
          [...tabs.children].forEach((child, at) => child.setAttribute("aria-selected", at === index ? "true" : "false"));
        });
        tabs.append(button);
      });
      root.panel.append(tabs);
    }
    root.panel.append(body, activity, footer, askLayer(root));
    root.body = body;
    root.activity = activity;
    root.footer = footer;
    return root;
  }

  function menuItem(label, icon, danger, className = "overlay-menu-item") {
    const item = el("button", className);
    item.type = "button";
    if (danger) item.dataset.danger = "true";
    const glyph = drawIcon(icon);
    if (glyph) item.append(glyph);
    item.append(el("span", "", label));
    return item;
  }

  function createMenu(options) {
    const t = COPY[options.lang === "ar" ? "ar" : "en"];
    const root = el("div", "overlay-menu");
    direct(root, options);
    root.setAttribute("role", "menu");
    root.setAttribute("aria-label", options.label || t.menuName);
    if (options.inline) root.dataset.inline = "true";
    root.hidden = !options.inline && options.open === false;
    const items = options.items || [
      [t.menu[0], "pencil"],
      [t.menu[1], "snowflake"],
      [t.menu[2], "eye"],
      [t.menu[3], "trash-2", true],
    ];
    items.forEach(([label, icon, danger]) => {
      const item = menuItem(label, icon, danger);
      item.setAttribute("role", "menuitem");
      item.addEventListener("click", () => {
        if (options.inline) return;
        root.requestClose();
        if (options.onSelect) options.onSelect(label);
      });
      if (danger) root.append(el("span", "overlay-menu-line"));
      root.append(item);
    });
    root.dataset.kind = "menu";
    root.dataset.open = root.hidden ? "false" : "true";
    root.toggle = (anchor) => {
      if (anchor) root.anchor = anchor;
      root.hidden = !root.hidden;
      root.dataset.open = root.hidden ? "false" : "true";
      if (root.anchor) root.anchor.setAttribute("aria-expanded", root.hidden ? "false" : "true");
      if (!root.hidden) {
        if (!stack.includes(root)) stack.push(root);
        const first = root.querySelector("button");
        if (first) first.focus({ preventScroll: true });
      } else {
        const index = stack.indexOf(root);
        if (index >= 0) stack.splice(index, 1);
        if (root.anchor && root.anchor.focus) root.anchor.focus({ preventScroll: true });
      }
    };
    root.requestClose = () => {
      if (!options.inline && !root.hidden) root.toggle();
    };
    root.addEventListener("keydown", (event) => {
      const rows = [...root.querySelectorAll("button")];
      const at = rows.indexOf(document.activeElement);
      const next = { ArrowDown: (at + 1) % rows.length, ArrowUp: (at - 1 + rows.length) % rows.length, Home: 0, End: rows.length - 1 }[event.key];
      if (next === undefined || at < 0) return;
      event.preventDefault();
      rows[next].focus();
    });
    if (!options.inline) {
      document.addEventListener("pointerdown", (event) => {
        if (root.hidden || root.contains(event.target)) return;
        if (root.anchor && root.anchor.contains(event.target)) return;
        root.requestClose();
      });
    }
    root.panel = root;
    return root;
  }

  function createTooltip(options) {
    const t = COPY[options.lang === "ar" ? "ar" : "en"];
    const root = el("span", "overlay-tip");
    direct(root, options);
    root.dataset.placement = options.placement || "top";
    const trigger = el("button", "overlay-tip-trigger");
    trigger.type = "button";
    trigger.setAttribute("aria-label", options.label || t.about);
    const icon = drawIcon("info");
    if (icon) trigger.append(icon);
    const bubble = el("span", "overlay-tip-bubble", options.text || t.tip);
    bubble.id = uid();
    trigger.setAttribute("aria-describedby", bubble.id);
    bubble.setAttribute("role", "tooltip");
    bubble.hidden = !options.open;
    let timer = 0;
    function show() {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        bubble.dataset.entering = "true";
        bubble.hidden = false;
      }, 300);
    }
    function hide() {
      window.clearTimeout(timer);
      bubble.hidden = true;
    }
    if (!options.open) {
      trigger.addEventListener("mouseenter", show);
      trigger.addEventListener("mouseleave", hide);
      trigger.addEventListener("focus", show);
      trigger.addEventListener("blur", hide);
      trigger.addEventListener("keydown", (event) => { if (event.key === "Escape") hide(); });
    }
    root.append(trigger, bubble);
    return root;
  }

  function createSheet(options) {
    const type = options.type || "standard";
    const root = shell({ ...options, kind: "sheet" });
    const t = root.copy;
    let snap = Math.max(0, snaps.indexOf(type === "web" ? "full" : options.state || "half"));
    root.dataset.type = type;
    const own = options.content;
    root.dataset.snap = type === "methods" || (own && !options.state) ? "auto" : snaps[snap];
    const handle = el("button", "overlay-handle");
    handle.type = "button";
    handle.setAttribute("aria-label", t.resize);
    handle.append(el("span"));
    const copy = own ? [options.title, options.text] : type === "web" ? t.web : type === "methods" ? t.methods : options.pay ? t.payFrom : t.transfer;
    const head = header(root, [copy[0], copy[1]]);
    const list = el("div", "overlay-sheet-list");
    root.panel.append(handle, head, list);

    if (own) {
      list.append(...own);
      if (options.actions) root.panel.append(foot(...options.actions));
    } else if (type === "web") {
      const domain = el("span", "overlay-domain");
      const lock = drawIcon("lock");
      if (lock) domain.append(lock);
      const name = el("bdi", "", "noon.com");
      name.dir = "ltr";
      domain.append(name);
      head.querySelector(".overlay-copy").append(domain);
      list.append(el("div", "overlay-partner", copy[2]));
    } else if (type === "methods") {
      if (window.createList) {
        list.append(window.createList({
          items: t.methodRows.map(([title, subtitle]) => window.createListItem({ title, subtitle, leading: { icon: "cards" }, onClick: () => {} })),
        }));
      }
    } else {
      list.setAttribute("role", "radiogroup");
      list.setAttribute("aria-label", copy[0]);
      let selected = 0;
      const accounts = (options.accounts || t.accounts).slice(0, options.rows);
      const paint = () => {
        list.replaceChildren(...accounts.map(([name, number, balance], index) => {
          if (!window.createChoice) return el("p", "", name);
          const row = window.createChoice({ kind: "radio", label: name, sub: number, checked: index === selected, onChange: undefined });
          const sub = row.querySelector(".choice-sub");
          if (sub && window.createAmount) sub.append(" · ", window.createAmount(balance, { kind: "muted", size: "xs" }));
          row.addEventListener("click", () => {
            selected = index;
            paint();
            list.children[index].focus({ preventScroll: true });
          });
          return row;
        }));
      };
      paint();
      const confirm = btn(options.pay ? t.cont : t.confirm, "primary", { size: "lg" });
      confirm.addEventListener("click", () => root.requestClose());
      root.panel.append(foot(confirm));
    }
    handle.addEventListener("click", () => {
      if (type !== "standard" || root.dataset.snap === "auto") return;
      snap = (snap + 1) % snaps.length;
      root.dataset.snap = snaps[snap];
    });
    return root;
  }

  function createAction(options) {
    const root = shell({ ...options, kind: "action" });
    const t = root.copy;
    const card = el("div", "overlay-action-card");
    const title = el("div", "overlay-action-title");
    const heading = el("strong", "", options.title || t.action[0]);
    heading.id = root.titleId;
    title.append(heading, el("span", "", options.text || t.action[1]));
    card.append(title);
    [[t.actions[0], "snowflake"], [t.actions[1], "eye"], [t.actions[2], "trash-2", true]].forEach(([label, icon, danger]) => {
      const row = menuItem(label, icon, danger, "overlay-action");
      row.addEventListener("click", () => root.requestClose());
      card.append(row);
    });
    const close = btn(t.close, "secondary", { size: "lg" });
    close.classList.add("overlay-cancel");
    close.addEventListener("click", () => root.requestClose());
    root.panel.append(card, close);
    return root;
  }

  function createFull(options) {
    const step = options.step || "details";
    const review = step === "review";
    const root = shell({ ...options, kind: "fullscreen" });
    const t = root.copy;
    root.dataset.step = step;
    const top = el("div", "overlay-topbar");
    top.append(closeButton(root), el("span", "overlay-step", t.steps(review ? 2 : 1)), el("span", "overlay-balance"));
    const progress = el("div", "overlay-progress");
    if (window.createProgressBar) progress.append(window.createProgressBar({ value: review ? 100 : 50, size: "s", label: t.steps(review ? 2 : 1) }));
    const head = header(root, review ? t.reviewTransfer : t.newTransfer, { close: false });
    const body = el("div", "overlay-body");
    if (review) {
      if (window.createDetails) {
        body.append(window.createDetails([
          { label: t.to, value: t.recipient[1] },
          { label: t.from, value: options.from || t.fromValue },
          { label: t.purpose[0], value: t.purpose[1] },
          { label: t.amount, value: 2400, style: "amount" },
        ]));
      }
    } else {
      const box = el("div", "overlay-amount");
      box.append(el("span", "overlay-amount-label", t.amount));
      if (window.createAmount) box.append(window.createAmount(2400, { size: "l" }));
      const available = el("span", "overlay-available", t.available);
      if (window.createAmount) available.append(" ", window.createAmount(options.balance ?? 175000, { size: "xs", kind: "muted" }));
      box.append(available);
      body.append(field(t.recipient), box, field(t.purpose));
    }
    const next = btn(review ? t.send : t.cont, "primary", { size: "lg" });
    next.addEventListener("click", () => root.requestClose());
    root.panel.append(top, progress, head, body, foot(next));
    return root;
  }

  function createAlert(options) {
    const type = options.type || "default";
    const root = shell({ ...options, kind: "alert", dismiss: "explicit" });
    const t = root.copy;
    root.dataset.type = type;
    root.panel.setAttribute("role", "alertdialog");
    const copy = type === "destructive" ? t.leave : options.copy || t.notify;
    const head = header(root, copy, { close: false });
    const labels = options.actions || (type === "destructive" ? [t.discardChanges, t.keepEditing] : [t.turnOn, t.notNow]);
    const first = btn(labels[0], type === "destructive" ? "destructive" : "primary", { size: "lg" });
    const second = btn(labels[1], "secondary", { size: "lg" });
    [first, second].forEach((button) => button.addEventListener("click", () => {
      root.dataset.dismiss = "any";
      root.requestClose();
    }));
    root.panel.append(head, foot(first, second));
    return root;
  }

  function createOverlay(options = {}) {
    const kind = options.kind === "full" ? "fullscreen" : (options.kind || "modal");
    if (kind === "drawer") return createDrawer(options);
    if (kind === "menu") return createMenu(options);
    if (kind === "tooltip") return createTooltip(options);
    if (kind === "sheet") return createSheet(options);
    if (kind === "action") return createAction(options);
    if (kind === "fullscreen") return createFull(options);
    if (kind === "alert") return createAlert(options);
    return createModal(options);
  }

  window.createOverlay = createOverlay;
  window.overlayGuide = [
    ["Modal dialog", "A short task or decision that must be finished first: add beneficiary, rename card.", "Yes", "danger", "Cancel, ×, Esc, backdrop", "Web"],
    ["Confirmation", "Before an irreversible or costly action: delete, freeze all cards, send above limit.", "Yes", "danger", "Explicit button only", "Web + mobile"],
    ["Drawer", "Details or editing while keeping the list visible: transaction detail, filters, card settings.", "Partly", "partial", "×, Esc, backdrop", "Web"],
    ["Popover / menu", "A few options tied to one element: row actions, date range, column picker.", "No", "brand", "Click outside, Esc, select", "Web"],
    ["Tooltip", "One-line explanation of an icon or term. Never actions or essential info.", "No", "brand", "Mouse leaves, blur", "Web"],
    ["Bottom sheet", "Choices or short forms on mobile: pick account, filters, share IBAN.", "Partly", "partial", "Swipe down, ×, backdrop", "Mobile"],
    ["Full-screen modal", "Multi-step or long tasks on mobile: new transfer, card request, KYB upload.", "Yes", "danger", "Back / ×, asks if unsaved", "Mobile"],
    ["Action sheet", "2–5 actions on one item on mobile: freeze, rename, report card.", "Yes", "danger", "Select, Close, swipe", "Mobile"],
  ];
})();
