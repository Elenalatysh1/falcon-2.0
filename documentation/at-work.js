/* The component pages at work: each one puts its component in a whole screen with real data, for the stage at the top of the page.
   Load after the Patterns pages: the screens come from halaScreens.examples.
   atWork[page](state) => { platform, screen, find, key, address }, for halaScreens.stage. */
(function () {
  const studio = window.halaStudio;
  const screens = window.halaScreens;
  if (!studio || !screens) return;
  const { el } = studio;
  const { examples } = screens;

  const HOME = "business.hala.com/dashboard";
  const PHONE = ["ios", "android"];
  /* A part that only the app has shows a phone on the Web choice too, and a part of the web always shows the window. */
  const onPhone = (platform) => (PHONE.includes(platform) ? platform : "ios");
  const view = ({ lang, theme }, platform) => ({ lang, theme, platform });
  const home = (state, platform, options) => ({
    platform, key: `${platform}/home`, address: HOME, screen: examples.home({ ...view(state, platform), ...options }),
  });
  const card = (...nodes) => {
    const node = el("section", "scr-card");
    node.append(...nodes);
    return node;
  };
  const title = (text) => el("h3", "scr-section", text);

  /* ---------- Navigation ---------- */

  function navigation(state) {
    const { component, type, layout, item } = state;
    if (component === "sidebar") {
      const at = home(state, "web");
      const entry = at.screen.querySelectorAll(".nv-side .nv-item")[1];
      if (item !== "default") entry.dataset.state = item;
      entry.classList.add("aw-target");
      return { ...at, find: ".aw-target" };
    }
    const platform = onPhone(state.platform);
    if (component === "tabbar") return { ...home(state, platform, { show: { layout } }), key: `${platform}/${layout}`, find: layout === "floating" ? ".nv-tabbar-pill" : ".nv-tabbar" };
    const id = { standard: "card", large: "sales", modal: "amount" }[type];
    return { platform, key: `${platform}/${id}`, screen: examples[id](view(state, platform)), find: type === "large" ? ".scr-large" : ".scr-topbar" };
  }

  /* ---------- Balance and receipts ---------- */

  function balance(state) {
    const { part, onMasked } = state;
    if (part === "hero") {
      const platform = onPhone(state.platform);
      const options = { style: state.style, masked: state.masked, showOnHold: state.onHold, showActions: state.actions, onToggle: onMasked };
      return { ...home(state, platform, { show: { balance: options } }), find: ".br-hero" };
    }
    if (part === "account") {
      const platform = onPhone(state.platform);
      const compact = state.header === "compact" ? { company: state.lang === "ar" ? "الأعمال" : "Business" } : {};
      return { ...home(state, platform, { show: { account: { style: state.header, ...compact } } }), find: ".br-account-header" };
    }
    if (part === "header") {
      const at = home(state, "web", { show: { balance: { layout: state.layout, masked: state.masked } } });
      at.screen.querySelector(".br-balance-header .br-eye").addEventListener("click", (event) => onMasked(event.currentTarget.closest(".br-balance-header").dataset.masked === "true"));
      return { ...at, find: ".br-balance-header" };
    }
    /* The web confirms a transfer in a dialog, so the Review receipt is only in the app. */
    const review = part === "receipt" && state.receipt === "review";
    const platform = review ? onPhone(state.platform) : state.platform;
    const done = part === "receipt" ? state.receipt : "success";
    return {
      platform, key: `${platform}/${review ? "review" : "done"}`, address: "business.hala.com/transfers/TRF-88213",
      screen: review ? examples.review(view(state, platform)) : examples.transfer({ ...view(state, platform), state: done }),
      find: part === "receipt" ? ".br-receipt" : ".br-perforation",
    };
  }

  /* ---------- Feedback ---------- */

  const MESSAGES = {
    en: {
      alert: {
        success: ["Payroll sent", "42 salaries are on their way.", "View report"], info: ["Instant settlement", "Get your POS sales in seconds.", "Turn on"],
        warning: ["Daily limit close", "Limits reset at midnight.", "Raise the limit"], error: ["Transfer failed", "The bank rejected the IBAN. No money left your account.", "Edit transfer"], neutral: ["New statement", "September is ready.", "Open"],
      },
      compact: { success: "Up to date at 12:41", info: "1 payment was refunded", warning: "1 transfer waits for approval", error: "1 payment was declined" },
      banner: { warning: ["Your CR expires in 12 days.", "Renew it to keep your account open.", "Renew CR"], inverse: ["Scheduled maintenance", "· Transfers pause Friday 2:00–3:00 am. POS keeps working.", "Details"] },
      notification: {
        warning: ["6 transfers need approval", "Waiting for you since 09:12.", "Review", "Later", "now"], info: ["VAT certificate expires soon", "Upload the new one within 5 days to keep your limits.", "Upload", "Later", "12m"],
        success: ["Payroll is ready to send", "October salaries for 42 employees are checked.", "Send payroll", "Later", "3h"], error: ["POS terminal offline", "Olaya · counter 2 has not connected for 2 hours.", "Troubleshoot", "Dismiss", "2h"],
        avatar: ["Omar Bakr requested a card", "Virtual card for Marketing.", "Approve", "Decline", "1h"],
      },
      initials: "OB",
      toast: { success: ["Changes saved"], action: ["Card frozen", "Undo"], info: ["Statement is being prepared"], error: ["Upload failed", "Try again"], loading: ["Exporting transactions…"] },
      snackbar: { default: ["IBAN copied"], action: ["Card frozen", "Undo"], error: ["Upload failed", "Try again"], multi: ["The statement is saved in Files. Share it from there."] },
      push: ["New payment", "POS Olaya · counter 1", "now"],
    },
    ar: {
      alert: {
        success: ["تم إرسال الرواتب", "42 راتباً في الطريق.", "عرض التقرير"], info: ["تسوية فورية", "مبيعات نقاط البيع في حسابك خلال ثوانٍ.", "تفعيل"],
        warning: ["اقتربت من الحد اليومي", "يُعاد ضبط الحدود عند منتصف الليل.", "رفع الحد"], error: ["فشل التحويل", "رفض البنك رقم الآيبان. لم يُخصم أي مبلغ.", "تعديل التحويل"], neutral: ["كشف حساب جديد", "كشف سبتمبر جاهز.", "فتح"],
      },
      compact: { success: "محدّثة حتى 12:41", info: "تم استرداد دفعة واحدة", warning: "تحويل واحد بانتظار الموافقة", error: "رُفضت دفعة واحدة" },
      banner: { warning: ["ينتهي سجلك التجاري خلال 12 يوماً.", "جدّده ليبقى حسابك مفتوحاً.", "تجديد السجل"], inverse: ["صيانة مجدولة", "· تتوقف التحويلات الجمعة من 2:00 إلى 3:00 صباحاً. تستمر نقاط البيع.", "التفاصيل"] },
      notification: {
        warning: ["6 تحويلات تحتاج موافقة", "بانتظارك منذ 09:12.", "مراجعة", "لاحقاً", "الآن"], info: ["تنتهي شهادة الضريبة قريباً", "ارفع الشهادة الجديدة خلال 5 أيام للحفاظ على حدودك.", "رفع", "لاحقاً", "12 د"],
        success: ["الرواتب جاهزة للإرسال", "تمت مراجعة رواتب أكتوبر لـ 42 موظفاً.", "إرسال الرواتب", "لاحقاً", "3 س"], error: ["جهاز نقاط البيع غير متصل", "العليا · الكاشير 2 غير متصل منذ ساعتين.", "حل المشكلة", "تجاهل", "2 س"],
        avatar: ["عمر بكر طلب بطاقة", "بطاقة افتراضية لقسم التسويق.", "موافقة", "رفض", "1 س"],
      },
      initials: "ع",
      toast: { success: ["تم حفظ التغييرات"], action: ["تم تجميد البطاقة", "تراجع"], info: ["جارٍ تجهيز كشف الحساب"], error: ["فشل الرفع", "أعد المحاولة"], loading: ["جارٍ تصدير العمليات…"] },
      snackbar: { default: ["تم نسخ الآيبان"], action: ["تم تجميد البطاقة", "تراجع"], error: ["فشل الرفع", "أعد المحاولة"], multi: ["تم حفظ كشف الحساب في الملفات. يمكنك مشاركته من هناك."] },
      push: ["تم استلام دفعة", "نقطة بيع العليا · الكاشير 1", "الآن"],
    },
  };

  /* A message that floats over the screen. place: "top" or "bottom" of a phone, "corner" (top) or "end" (bottom) of the web page. */
  const floating = (node, place) => {
    const layer = el("div", "aw-float");
    layer.dataset.place = place;
    layer.append(node);
    return layer;
  };

  function feedback(state) {
    const t = MESSAGES[state.lang];
    const { part, tone, style } = state;
    const make = (options) => window.createFeedback(options);
    if (part === "alert") {
      const [head, description, action] = t.alert[tone];
      const node = make({ kind: "alert", tone, style, title: head, description, action, dismissible: true });
      return { ...home(state, state.platform, { show: { between: [node] } }), find: '.feedback[data-kind="alert"]' };
    }
    if (part === "compact") {
      const node = make({ kind: "compact", tone: state.compact, title: t.compact[state.compact] });
      return { ...home(state, state.platform, { show: { note: [node] } }), find: '.feedback[data-kind="compact"]' };
    }
    if (part === "banner") {
      const [head, description, action] = t.banner[state.banner];
      const node = make({ kind: "banner", tone: "warning", style: state.banner === "inverse" ? "inverse" : "subtle", icon: state.banner === "warning" ? "invoicing" : undefined, title: head, description, action, dismissible: true });
      return { ...home(state, state.platform, { show: { first: [node] } }), find: '.feedback[data-kind="banner"]' };
    }
    const web = ["notification", "toast"].includes(part);
    const platform = web ? "web" : onPhone(state.platform);
    const at = home(state, platform);
    if (part === "notification") {
      const [head, description, action, secondary, time] = t.notification[state.notification];
      const avatar = state.notification === "avatar";
      at.screen.querySelector(".scr-main").append(floating(make({ kind: "notification", tone: avatar ? "neutral" : state.notification, avatar: avatar ? t.initials : "", title: head, description, action, secondary, time, actions: state.actions, dismissible: true }), "corner"));
    } else if (part === "toast") {
      const [head, action] = t.toast[state.toast];
      const toneOf = { action: "success", loading: "info" }[state.toast] || state.toast;
      at.screen.querySelector(".scr-main").append(floating(make({ kind: "toast", tone: toneOf, title: head, action, loading: state.toast === "loading", dismissible: state.toast !== "loading" }), "end"));
    } else if (part === "snackbar") {
      const [head, action] = t.snackbar[state.snackbar];
      at.screen.querySelector(".scr-foot").append(floating(make({ kind: "snackbar", tone: state.snackbar === "error" ? "error" : "success", title: head, action, icon: state.snackbar === "multi" ? false : undefined }), "bottom"));
    } else {
      const [head, description, time] = t.push;
      at.screen.querySelector(".studio-status").after(floating(make({ kind: "push", tone: "success", title: head, description, time, avatar: "H" }), "top"));
    }
    return { ...at, find: `.feedback[data-kind="${part}"]` };
  }

  /* ---------- Loading ---------- */

  const WAIT = { en: { check: "Looking up the account holder…", refresh: "Refreshing" }, ar: { check: "جارٍ البحث عن صاحب الحساب…", refresh: "جارٍ التحديث" } };

  /* Skeleton: Home before its data. Spinner S: in the button that saves. M: in the field that is checked. L: at the top of the phone while it refreshes, at the end of the list on the web. */
  function loading(state) {
    const { platform, lang, loader, size } = state;
    const t = WAIT[lang];
    if (loader === "skeleton") return { ...home(state, platform, { state: "loading" }), find: ".bk-list > :first-child" };
    /* The spinner cuts its own line away, so the line goes round a box that holds it. */
    const spin = el("span", "aw-target");
    spin.append(window.createSpinner({ size }));
    if (size === "l") {
      const at = home(state, platform);
      const row = el("div", "aw-refresh");
      row.append(spin);
      if (platform === "web") at.screen.querySelector(".bk-list").append(row);
      else at.screen.querySelector(".scr-content").prepend(row);
      return { ...at, find: ".aw-target" };
    }
    const screen = examples.pay(view(state, platform));
    const scope = platform === "web" ? screen.querySelector(".scr-content") : screen;
    [...scope.querySelectorAll(".bk-list + div .button")].pop().click();
    const form = scope.querySelector(".bk-add");
    /* This button fills the form of the Banking page. A customer never sees it. */
    const example = form.querySelectorAll(".button")[1];
    example.click();
    example.remove();
    form.classList.add("aw-form");
    if (size === "s") {
      const save = [...form.querySelectorAll(".button")].pop();
      const busy = window.createButton({ label: save.textContent.trim(), variant: "primary", size: "md", loading: true });
      save.replaceWith(busy);
      return { platform, key: `${platform}/pay`, address: "business.hala.com/transfers/new", screen, find: ".aw-form .button[data-loading]" };
    }
    const box = form.querySelectorAll(".input-field, .input")[1];
    box.querySelectorAll(".input-trail, .input-status").forEach((mark) => mark.remove());
    (box.querySelector(".input-box") || box).append(spin);
    const hint = box.querySelector(".input-hint");
    if (hint) hint.textContent = t.check;
    return { platform, key: `${platform}/pay`, address: "business.hala.com/transfers/new", screen, find: ".aw-target" };
  }

  /* ---------- Icon tiles ---------- */

  const TILES = {
    en: {
      attention: "Needs your attention", glance: "At a glance",
      rows: {
        warning: ["Approve transfer to Almarai", "Faisal A. needs your approval · 2 min", "notifications"], info: ["Card •• 3399 frozen", "Frozen by Sara at 09:10", "freeze"],
        brand: ["September statement is ready", "PDF and CSV in Statements", "document-text"], error: ["Payment failed · Careem", "Card declined · retry or update the card", "receipt"], neutral: ["New sign-in", "Chrome on macOS · Riyadh", "globe"],
      },
      links: { brand: ["Cards", "4 active", "cards"], info: ["Statements", "September is new", "document-text"], warning: ["Approvals", "6 waiting for you", "notifications"], error: ["Failed payments", "1 to fix", "receipt"], neutral: ["Team", "6 people", "users"] },
      empty: {
        neutral: ["No transactions yet", "Share your IBAN to get your first payment.", "Share IBAN", "arrow-left-right"], brand: ["Your new card is ready", "Activate it to start paying.", "Activate card", "cards"],
        info: ["We're checking your documents", "It takes one working day. Your account works as usual.", "", "info"], warning: ["Your CR has expired", "Renew it to see your activity again.", "Renew CR", "warning"], error: ["Couldn't load your activity", "Your money is safe. Try again in a moment.", "Try again", "circle-alert"],
      },
    },
    ar: {
      attention: "يحتاج إلى انتباهك", glance: "نظرة سريعة",
      rows: {
        warning: ["اعتماد تحويل إلى المراعي", "فيصل أ. ينتظر موافقتك · قبل دقيقتين", "notifications"], info: ["تم تجميد البطاقة \u200e•• 3399", "جمّدتها سارة الساعة 09:10", "freeze"],
        brand: ["كشف حساب سبتمبر جاهز", "PDF وCSV في كشوف الحساب", "document-text"], error: ["فشل الدفع · كريم", "رُفضت البطاقة · حدّثها وأعد المحاولة", "receipt"], neutral: ["تسجيل دخول جديد", "كروم على ماك · الرياض", "globe"],
      },
      links: { brand: ["البطاقات", "4 نشطة", "cards"], info: ["كشوف الحساب", "كشف سبتمبر جديد", "document-text"], warning: ["الموافقات", "6 بانتظارك", "notifications"], error: ["مدفوعات فاشلة", "1 يحتاج إصلاحاً", "receipt"], neutral: ["الفريق", "6 أشخاص", "users"] },
      empty: {
        neutral: ["لا توجد عمليات بعد", "شارك الآيبان لاستلام أول دفعة.", "مشاركة الآيبان", "arrow-left-right"], brand: ["بطاقتك الجديدة جاهزة", "فعّلها لتبدأ الدفع بها.", "تفعيل البطاقة", "cards"],
        info: ["نراجع مستنداتك", "تستغرق المراجعة يوم عمل واحداً. حسابك يعمل كالمعتاد.", "", "info"], warning: ["انتهى سجلك التجاري", "جدّده لتظهر عملياتك مرة أخرى.", "تجديد السجل", "warning"], error: ["تعذّر تحميل العمليات", "أموالك في أمان. أعد المحاولة بعد قليل.", "أعد المحاولة", "circle-alert"],
      },
    },
  };
  const TONES = ["warning", "info", "brand", "error", "neutral"];

  /* Every size in the place it is made for: Inline in a dense list, Default in a list, Nav for the big rows of Home, Feature in an empty state.
     A tone is a status, so each tone has its own row. On grey: all the tiles, on a grey card. */
  function iconTiles(state) {
    const { size, lang, platform } = state;
    const t = TILES[lang];
    const grey = state.tone === "grey";
    const tone = grey ? "warning" : state.tone;
    const tile = (icon, name, big = size) => window.createIconTile({ icon, size: big, tone: grey ? "grey" : name === "neutral" ? "" : name });
    const surface = { background: grey ? "primary" : undefined, fill: grey ? "sunken" : undefined };
    if (size === "feature") {
      const name = grey ? "neutral" : tone;
      const [head, body, action, icon] = t.empty[name];
      const empty = window.createEmptyState({ lang, size: "page", icon, title: head, body, action, showAction: Boolean(action) });
      const fresh = tile(icon, name);
      fresh.classList.add("aw-target");
      empty.querySelector(".icon-tile, .list-tile, :scope > :first-child").replaceWith(fresh);
      return { ...home(state, platform, { state: name === "neutral" ? "empty" : "default", show: { ...surface, activity: [empty] } }), key: `${platform}/feature`, find: ".aw-target" };
    }
    const list = (source, options = {}) => window.createList({
      items: TONES.map((name) => {
        const [head, subtitle, icon] = source[name];
        const leadingNode = tile(icon, name);
        if (name === tone) leadingNode.classList.add("aw-target");
        return window.createListItem({ title: head, subtitle, leadingNode, trailing: "chevron", ...options });
      }),
    });
    if (size === "default" && platform !== "web") {
      const screen = screens.phone({ ...view(state, platform), background: "primary", tabs: "inbox", bar: { type: "large", title: lang === "ar" ? "الوارد" : "Inbox", back: false }, body: grey ? [card(list(t.rows))] : [list(t.rows)] });
      if (grey) screen.querySelector(".scr-card").dataset.fill = "sunken";
      return { platform, key: `${platform}/inbox`, screen, find: grey ? ".list" : ".aw-target" };
    }
    const nav = size === "nav";
    const box = card(title(nav ? t.glance : t.attention), list(nav ? t.links : t.rows, size === "inline" ? { density: "compact" } : {}));
    box.classList.add("aw-list");
    if (grey) box.dataset.fill = "sunken";
    return { ...home(state, platform, { show: { ...surface, between: [box] } }), key: `${platform}/${size}`, find: grey ? ".aw-list .list" : ".aw-list .aw-target" };
  }

  /* ---------- Data tables, filters, pagination ---------- */

  const TRANSACTIONS = "business.hala.com/transactions";
  const PICKED = ["albaik-0", "stc-2", "careem-4"];
  const list = (state, body, find, key = "list") => ({ platform: state.platform, key: `${state.platform}/${key}`, address: TRANSACTIONS, screen: examples.transactions({ ...view(state, state.platform), body }), find });

  function dataTables(state) {
    const { platform, lang } = state;
    if (platform === "web") {
      const options = state.web === "bulk" ? { selected: PICKED } : state.web === "default" ? {} : { state: state.web };
      return list(state, [window.halaSample.table({ ...options, lang })], ".dt");
    }
    if (state.mobile === "rows") return list(state, [rowsCard(lang)], ".scr-card");
    return list(state, [window.halaSample.table({ lang, state: state.mobile === "loading" ? "loading" : undefined, filters: state.mobile !== "loading" })], ".dt");
  }

  /* The list of the phone: a card of transaction rows under day headers. */
  function rowsCard(lang, ...more) {
    const node = card(window.halaDayList(lang === "ar"), ...more);
    node.dataset.kind = "list";
    return node;
  }

  function filters(state) {
    const { platform, lang } = state;
    if (platform === "web") return list(state, [window.createTransactionFilters({ preset: state.web, lang })], ".flt-stage");
    const sheet = state.mobile === "sheet";
    const at = list(state, [window.createActivityFilters({ lang, sheet, type: sheet ? undefined : "All" })], sheet ? ".flt-sheet" : ".flt-activity-screen", state.mobile);
    return at;
  }

  const DOTS = [["purchase", "3399"], ["corporate", "2086"], ["platinum", "7731"], ["expense", "9902"]];

  /* A phone has no page numbers: every pattern but the dots ends its list. */
  function pagination(state) {
    const { platform, lang, pattern, page, size = 10, onPage, onSize } = state;
    if (pattern === "dots") {
      const now = ((page - 1) % 4) + 1;
      const [product, last4] = DOTS[now - 1];
      const on = onPhone(platform);
      const dots = window.createPagination({ kind: "dots", lang, tone: state.tone, page: now, pages: 4, onPage });
      const stage = el("div", "aw-cards");
      stage.append(window.createPaymentCard({ product, last4, lang }), dots);
      return { platform: on, key: `${on}/cards`, screen: examples.cards({ ...view(state, on), stage: [stage] }), find: ".pgz-dots" };
    }
    const end = () => window.createListEnd({ state: state.end, lang });
    if (platform !== "web") return list(state, [rowsCard(lang), end()], ".pgz-end");
    if (pattern === "scroll") {
      const table = window.halaSample.table({ lang });
      table.querySelector(".dt-foot").replaceWith(end());
      return list(state, [table], ".pgz-end");
    }
    if (pattern === "table") {
      const pages = Math.ceil(63 / size);
      const now = Math.min(page, pages);
      const table = window.halaSample.table({ lang, page: now, pageSize: size });
      table.querySelector(".dt-foot").replaceWith(window.createPagination({ lang, page: now, pages, total: 63, size, sizes: [10, 25, 50], onPage, onSize }));
      /* A new size moves the pager, so it counts as a new screen and the stage looks for the pager again. */
      return { ...list(state, [table], ".pgz-box"), key: `web/list/${size}` };
    }
    if (pattern === "step") {
      const rows = window.halaSample.rows;
      const steps = window.createPagination({ kind: "step", lang, page, pages: 63, total: 63, size: 1, onPage });
      return { platform, key: "web/step", address: TRANSACTIONS, screen: examples.transaction({ ...view(state, platform), detail: payment(rows[(page - 1) % rows.length], lang), above: [steps] }), find: ".overlay .pgz-step" };
    }
    const at = home(state, platform);
    at.screen.querySelector(".bk-list").after(window.createPagination({ kind: "more", lang, page: 1, pages: 25, total: 248, size: 4 }));
    return { ...at, find: ".pgz-more" };
  }

  /* ---------- One transaction: badges and avatars ---------- */

  const WORDS = {
    en: {
      when: "Date", method: "Method", kind: "Category", ref: "Reference", bank: "Bank transfer", to: "To",
      status: { Settled: "Settled", Pending: "Pending", Processing: "Processing", Scheduled: "Scheduled", Declined: "Declined", Refunded: "Refunded" },
      actions: { paid: ["Download receipt", "Report a problem"], wait: ["Share details", "Report a problem"], scheduled: ["Edit transfer", "Cancel transfer"], draft: ["Continue", "Delete draft"], again: ["Try again", "Report a problem"] },
      jarir: ["Jarir Bookstore", "Visa •• 3399", "Books and stationery"], nour: ["Nour Trading Co", "Supplier invoice"], unsent: "Not sent yet",
      omar: ["Omar Bakr", "Expenses"], expired: ["This card stopped working on 1 Oct. Your limit moves to the new card.", "See new card"],
    },
    ar: {
      when: "التاريخ", method: "طريقة الدفع", kind: "الفئة", ref: "المرجع", bank: "تحويل بنكي", to: "إلى",
      status: { Settled: "مُسدَّد", Pending: "معلّق", Processing: "قيد المعالجة", Scheduled: "مجدول", Declined: "مرفوض", Refunded: "مُسترد" },
      actions: { paid: ["تنزيل الإيصال", "الإبلاغ عن مشكلة"], wait: ["مشاركة التفاصيل", "الإبلاغ عن مشكلة"], scheduled: ["تعديل التحويل", "إلغاء التحويل"], draft: ["متابعة", "حذف المسودة"], again: ["أعد المحاولة", "الإبلاغ عن مشكلة"] },
      jarir: ["مكتبة جرير", "فيزا \u200e•• 3399", "كتب وقرطاسية"], nour: ["نور للتجارة", "فاتورة مورّد"], unsent: "لم يُرسل بعد",
      omar: ["عمر بكر", "مصاريف"], expired: ["توقفت هذه البطاقة في 1 أكتوبر. ينتقل حدّك إلى البطاقة الجديدة.", "عرض البطاقة الجديدة"],
    },
  };
  const dayOf = (lang, day, time) => (lang === "ar" ? `${day} أكتوبر 2026، ${time}` : `${day} Oct 2026, ${time}`);
  const facts = (lang, when, method, kind, ref) => {
    const t = WORDS[lang];
    return [{ label: t.when, value: when }, { label: t.method, value: method }, { label: t.kind, value: kind }, { label: t.ref, value: ref, style: "mono" }];
  };

  /* A row of the Data table, as one transaction. */
  function payment(row, lang) {
    const t = WORDS[lang];
    const ar = lang === "ar";
    const name = ar ? row.ar : row.name;
    const method = row.last ? `${ar ? { visa: "فيزا", mada: "مدى" }[row.method] : { visa: "Visa", mada: "mada" }[row.method]} ${ar ? "\u200e" : ""}•• ${row.last}` : row.method === "sadad" ? (ar ? "سداد" : "SADAD") : t.bank;
    const paid = { Pending: "wait", Processing: "wait", Scheduled: "scheduled", Declined: "again" }[row.status] || "paid";
    return {
      merchant: name, initials: window.dataTableInitials(name, lang), tone: row.tone, amount: Math.abs(row.amount), flow: row.status === "Declined" ? "declined" : row.amount > 0 ? "in" : "out",
      status: { label: t.status[row.status], tone: row.status.toLowerCase() }, details: facts(lang, dayOf(lang, 19 - row.ago, row.time), method, ar ? row.subAr : row.sub, row.ref || `TX-${row.time.replace(":", "")}-104`), actions: t.actions[paid],
    };
  }

  /* A card is active, frozen or expired. A payment has every other status: a purchase at Jarir, or a transfer to Nour Trading. */
  const CARD_STATUS = ["active", "frozen", "expired"];
  const TRANSFER_STATUS = { pending: "wait", processing: "wait", scheduled: "scheduled", draft: "draft", cancelled: "again" };

  function badges(state) {
    const { platform, lang, status, badge } = state;
    const t = WORDS[lang];
    badge.classList.add("aw-badge");
    if (CARD_STATUS.includes(status)) {
      const screen = examples.card({ ...view(state, platform), frozen: status === "frozen" });
      const box = screen.querySelector(".scr-card");
      const head = el("div", "aw-head");
      head.append(el("h3", "scr-section", lang === "ar" ? "بطاقة المشتريات \u200e•• 3399" : "Purchase card •• 3399"), badge);
      box.prepend(head);
      /* A card that has expired has nothing to control: order the next one. */
      if (status === "expired") {
        const [note, order] = t.expired;
        screen.querySelectorAll(".scr-card").forEach((other) => other !== box && other.remove());
        box.replaceChildren(head, window.createPaymentCard({ product: "purchase", last4: "3399", lang, state: "expired" }), el("p", "scr-note", note), window.createButton({ label: order, variant: "primary", size: "lg" }));
      }
      return { platform, key: `${platform}/card${status === "expired" ? "/expired" : ""}`, address: "business.hala.com/cards/3399", screen, find: ".aw-badge" };
    }
    const kind = TRANSFER_STATUS[status];
    const [name, ...rest] = kind ? t.nour : t.jarir;
    const when = status === "draft" ? t.unsent : status === "scheduled" ? dayOf(lang, 22, "09:00") : kind ? dayOf(lang, 19, "09:30") : dayOf(lang, 18, "18:30");
    const detail = {
      merchant: name, amount: kind ? 25000 : 1249, flow: status === "declined" ? "declined" : status === "refunded" ? "in" : "out",
      status: { label: "", tone: status }, details: facts(lang, when, kind ? t.bank : rest[0], kind ? rest[0] : rest[1], kind ? "TRF-88209" : "TX-1830-104"),
      actions: t.actions[kind || (status === "declined" ? "again" : "paid")],
    };
    detail.initials = window.dataTableInitials(name, lang);
    const screen = examples.transaction({ ...view(state, platform), detail });
    screen.querySelector(".list-tx-hero .badge").replaceWith(badge);
    return { platform, key: `${platform}/transaction`, address: TRANSACTIONS, screen, find: ".aw-badge" };
  }

  function avatars(state) {
    const { platform, lang, type, mark } = state;
    const t = WORDS[lang];
    /* A photo and presence belong to a person, a logo to a company. */
    const person = type !== "logo" && (type === "image" || type === "icon" || (state.badge !== "off" && mark === "online"));
    const detail = person
      ? { merchant: t.omar[0], amount: 1240, flow: "out", status: { label: t.status.Settled, tone: "settled" }, details: facts(lang, dayOf(lang, 19, "11:20"), t.bank, t.omar[1], "TX-1120-204"), actions: t.actions.paid }
      : payment(window.halaSample.rows[0], lang);
    const node = window.createAvatar(state.options({ name: detail.merchant, initials: person ? (lang === "ar" ? "ع" : "OB") : detail.initials }));
    /* The snippet writes the English initials of the same name. */
    state.initials = person ? "OB" : window.dataTableInitials(window.halaSample.rows[0].name, "en");
    node.classList.add("aw-avatar");
    const screen = examples.transaction({ ...view(state, platform), detail });
    screen.querySelector(".list-tx-hero .list-avatar").replaceWith(node);
    return { platform, key: `${platform}/transaction`, address: TRANSACTIONS, screen, find: ".aw-avatar" };
  }

  /* ---------- Empty states ---------- */

  function emptyStates(state) {
    const { platform, lang, size } = state;
    const node = (options) => window.createEmptyState({ lang, size, showIcon: state.icon === "on", showAction: state.action === "on", ...options });
    if (size === "page") {
      const day = list(state, [node()], ".es-state", "day-one");
      screens.noCounts(day.screen);
      return day;
    }
    const [head, body, action] = lang === "ar" ? ["لا توجد عمليات بعد", "شارك الآيبان لاستلام أول دفعة.", "مشاركة الآيبان"] : ["No transactions yet", "Share your IBAN to get your first payment.", "Share IBAN"];
    const at = home(state, platform, { state: "empty" });
    screens.noCounts(at.screen);
    at.screen.querySelector(".es-state").replaceWith(node({ icon: "arrow-left-right", title: head, body, action }));
    return { ...at, key: `${platform}/empty`, find: ".es-state" };
  }

  /* ---------- Dividers ---------- */

  const LINES = {
    en: { text: "Earlier", overline: "Yesterday", chip: "12 new", danger: "Unread" },
    ar: { text: "الأقدم", overline: "أمس", chip: "12 جديدة", danger: "غير مقروء" },
  };

  /* Recent activity on Home: a line between the rows, a label where the day changes, a dot between the time and the card.
     On dark: the line of the balance card, which only the app has. Danger marks one place, so it is one line. */
  function dividers(state) {
    const { lang, tone, weight, labelStyle } = state;
    const dark = tone === "inverse";
    const platform = dark ? onPhone(state.platform) : state.platform;
    const tint = tone === "tint";
    const at = home(state, platform, { show: tint ? { background: "primary", fill: "sunken" } : {} });
    const box = at.screen.querySelector(".bk-list");
    const cells = [...box.querySelectorAll(".list-cell")];
    const line = (kind) => {
      const item = el("li", "aw-line");
      item.setAttribute("role", "presentation");
      item.append(kind);
      return item;
    };
    cells.forEach((cell, index) => {
      const sub = cell.querySelector(".list-subtitle");
      const parts = sub.textContent.split(" · ");
      sub.replaceChildren(...parts.flatMap((part, at2) => (at2 ? [window.createDivider({ variant: "dot" }), el("span", "", part)] : [el("span", "", part)])));
      sub.classList.add("aw-facts");
      if (!index) return;
      if (index === 2) {
        cell.before(line(window.createDivider({ tone: labelStyle === "danger" ? "danger" : "default", weight, label: LINES[lang][labelStyle], labelStyle: labelStyle === "danger" ? "text" : labelStyle, align: state.align })));
        return;
      }
      const plain = dark || (tone === "danger" && index !== 1);
      cell.before(line(window.createDivider({ tone: plain ? "subtle" : tone, weight, inset: "text" })));
    });
    if (!dark) return { ...at, key: `${platform}/${tint ? "tint" : "home"}`, find: ".bk-list > .list" };
    at.screen.querySelector(".br-rule").replaceWith(window.createDivider({ tone, weight }));
    return { ...at, find: ".br-hero" };
  }

  /* ---------- Fields: a form of the app or the web ---------- */

  const PATHS = { details: "transfers/new", beneficiary: "transfers/beneficiaries/new", move: "transfers/between-accounts", store: "store/settings", payroll: "payroll/october", mobile: "join/mobile", password: "join/password", business: "join/business", owner: "join/owner", signin: "sign-in" };
  const form = (state, platform, id, fields, find = ".aw-target", also) => ({
    platform, key: `${platform}/${id}`, address: `business.hala.com/${PATHS[id]}`, screen: examples.form(id, { ...view(state, platform), fields }), find, also,
  });
  const aim = (node) => { node.classList.add("aw-target"); return node; };

  const FIELD_IN = { phone: ["mobile", "mobile"], iban: ["beneficiary", "iban"], amount: ["move", "amount"], date: ["owner", "birth"], link: ["store", "link"] };

  /* Each field in the form that asks for it. The compact field is a filter over a table, so it shows the web. */
  function inputs(state) {
    const { set, platform } = state;
    const node = aim(state.field());
    if (set === "compact") {
      const bar = el("div", "aw-toolbar");
      bar.append(...state.toolbar(node));
      const web = { ...state, platform: "web" };
      return list(web, [bar, window.halaSample.table({ lang: state.lang, filters: false, applied: true })], ".aw-target", "toolbar");
    }
    if (set === "otp") {
      if (platform !== "web") return { platform, key: `${platform}/verify`, screen: examples.verify({ ...view(state, platform), code: node }), find: ".aw-target" };
      const screen = examples.code(view(state, platform));
      screen.querySelector(".otp").replaceWith(node);
      return { platform, key: "web/code", address: "business.hala.com/transfers/new", screen, find: ".aw-target" };
    }
    if (set === "text") return form(state, platform, "business", { name: node });
    if (set === "password") return form(state, platform, state.status === "error" ? "signin" : "password", { password: node });
    const [id, name] = FIELD_IN[state.type];
    return form(state, platform, id, { [name]: node });
  }

  const textarea = (state) => form(state, state.platform, "details", { message: aim(state.field()) });

  /* Select: the purpose of a transfer. Combobox: the bank of a new beneficiary. Multi: the branches over the sales. */
  function dropdown(state) {
    const { kind, platform, lang } = state;
    const node = aim(state.field());
    const open = state.status === "open";
    const menu = node.querySelector(".input-menu");
    const at = kind === "select" ? form(state, platform, "details", { purpose: node }) : kind === "combobox" ? form(state, platform, "beneficiary", { bank: node, iban: window.createInput({ label: lang === "ar" ? "الآيبان" : "IBAN", value: "SA44 2000 0001 2345 6789 1234", mono: true }) })
      : { platform, key: `${platform}/sales`, address: "business.hala.com/sales", screen: examples.sales(view(state, platform)), find: ".aw-target" };
    if (kind === "multi") {
      const box = el("div", "aw-branches");
      box.append(node);
      const content = at.screen.querySelector(".scr-content");
      const head = content.querySelector(":scope > .scr-large, :scope > .scr-head");
      if (head) head.after(box);
      else content.prepend(box);
    }
    if (!open) return at;
    if (platform === "web") return { ...at, also: ".aw-target .input-menu" };
    const name = node.querySelector(".input-label").textContent;
    at.screen.querySelector(".studio-screen").append(window.createOverlay({ kind: "sheet", contained: true, open: true, fixed: true, lang, title: name, content: [menu] }));
    return { ...at, find: ".overlay .input-menu", also: ".aw-target" };
  }

  /* ---------- Date and time ---------- */

  const TODAY = [2026, 9, 19];

  function datePickers(state) {
    const { lang, platform } = state;
    if (platform === "web") {
      if (state.web === "single") return form(state, platform, "details", { date: aim(window.createDatePicker({ lang, today: TODAY })) }, ".aw-target", ".aw-target .date-popover");
      const at = list(state, [window.halaSample.table({ lang })], ".aw-target", "range");
      at.screen.querySelector(".scr-actions").prepend(aim(window.createDateRange({ lang, today: TODAY, start: [2026, 8, 20], end: TODAY })));
      return { ...at, also: ".aw-target .date-range-panel" };
    }
    if (state.mobile === "wheel") return sheet(form(state, platform, "owner"), window.createDateWheel({ lang }));
    return sheet(form(state, platform, "details"), window.createDateSheet({ lang, today: TODAY }));
  }

  function sheet(at, node, place) {
    examples.over(at.screen, aim(node), place);
    return { ...at, find: ".aw-over > .aw-target" };
  }

  /* The wheel is the picker of iOS and the dial is the one of Android. */
  function timePicker(state) {
    const { lang, platform } = state;
    /* The helper of the slots speaks of today, so the transfer goes out today. */
    const [day, note] = lang === "ar" ? ["الإرسال في", "الاثنين 19 أكتوبر · يصل في اليوم نفسه"] : ["Send on", "Monday 19 October · arrives the same day"];
    const days = lang === "ar" ? ["الاثنين 19 أكتوبر", "الثلاثاء 20 أكتوبر"] : ["Mon 19 Oct", "Tue 20 Oct"];
    if (platform === "web") {
      return state.web === "slots" ? form(state, platform, "details", { date: window.createInput({ label: day, value: "19/10/2026", mono: true, trailingIcon: "calendar", hint: note }), time: aim(window.createTimeSlots({ lang, days })) }) : form(state, platform, "payroll", { time: aim(window.createTimeColumns({ lang })) });
    }
    const dial = platform === "android";
    /* The dial opens on the time of its field. */
    const time = dial && { time: window.createInput({ label: lang === "ar" ? "وقت التشغيل" : "Run at", value: lang === "ar" ? "04:00 م" : "04:00 PM", mono: true, trailingIcon: "clock" }) };
    return sheet(form(state, platform, "payroll", time || {}), dial ? window.createTimeDial({ lang }) : window.createTimeWheel({ lang }), dial ? "middle" : "bottom");
  }

  /* ---------- Money entry ---------- */

  const BALANCE = 1284530.2;

  /* A PIN is four dots, never digits. */
  function pinDots(lang) {
    const node = el("div", "otp");
    const dots = el("span", "ft-dots bk-dots");
    dots.setAttribute("role", "img");
    dots.setAttribute("aria-label", lang === "ar" ? "2 من 4 أرقام" : "2 of 4 digits");
    dots.append(...[0, 1, 2, 3].map((index) => {
      const dot = el("span", "ft-dot");
      dot.dataset.on = String(index < 2);
      return dot;
    }));
    node.append(el("p", "otp-title", lang === "ar" ? "أدخل الرقم السري" : "Enter your PIN"), dots);
    return node;
  }

  /* The keypad, the strip and their keys are parts of the app. The amount is on both. */
  function moneyEntry(state) {
    const { lang, part } = state;
    const value = state.value[part];
    const platform = part === "entry" ? state.platform : onPhone(state.platform);
    const kind = part === "pad" ? value : part === "key" ? { empty: "phone", biometric: "pin" }[value] || "amount" : "amount";
    const style = part === "pad" || part === "key" ? state.style[part] : "plain";
    const pad = (onKey) => window.createKeypad({ type: kind, style, lang, onKey });
    let screen;
    if (kind === "pin" || kind === "code") screen = examples.verify({ ...view(state, platform), code: kind === "pin" ? pinDots(lang) : state.code(), keypad: pad() });
    else if (kind === "phone") {
      screen = examples.form("mobile", view(state, platform));
      screen.querySelector(".scr-foot").append(pad());
    } else {
      screen = examples.amount({ ...view(state, platform), amount: 1250 });
      /* Continue is off while there is no amount or it is over the balance. */
      const go = screen.querySelector('.button[data-variant="primary"]');
      screen.querySelector(".me-amount").replaceWith(window.createAmountEntry({
        lang, value: { empty: "", error: 1500000 }[value] ?? 1250, balance: BALANCE, keypad: platform !== "web", ...(value === "warning" ? { state: "warning" } : {}),
        onChange: (_, now) => { go.disabled = ["empty", "error"].includes(now); },
      }));
      const entry = screen.querySelector(".me-amount");
      screen.querySelector(".me-keypad")?.replaceWith(pad((key, digit) => entry.press(key, digit)));
      if (part === "strip") screen.querySelector(".me-strip").replaceWith(state.strip());
    }
    const at = { platform, key: `${platform}/${kind}`, address: "business.hala.com/transfers/new", screen };
    if (part !== "key") return { ...at, find: { entry: ".me-amount", pad: ".me-keypad", strip: ".me-strip" }[part] };
    const now = [...screen.querySelectorAll(`.me-key[data-kind="${value}"]`)][value === "digit" ? 1 : 0];
    const key = window.createKey({ kind: value, digit: "2", style, state: state.keyState === "default" ? "specimen" : state.keyState, lang });
    now.replaceWith(aim(key));
    return { ...at, find: ".aw-target" };
  }

  /* ---------- Button ---------- */

  /* One transfer to Nour Trading, and the button is its action. The status, the date and the button beside it follow the variant, so the action always makes sense.
     beside: the English and Arabic words of the other button. It stays quiet, so the screen has one main action. */
  const ACTION_OF = {
    primary: { status: "Pending", tone: "pending", time: [19, "09:30"], beside: ["Reject", "رفض"], by: true },
    ink: { status: "Draft", tone: "draft", beside: ["Edit transfer", "تعديل التحويل"] },
    secondary: { status: "Settled", tone: "settled", time: [19, "09:30"], beside: ["Report a problem", "الإبلاغ عن مشكلة"], quiet: true },
    quiet: { status: "Processing", tone: "processing", time: [19, "09:30"], beside: ["Report a problem", "الإبلاغ عن مشكلة"], quiet: true },
    tonal: { status: "Settled", tone: "settled", time: [19, "09:30"], beside: ["Download receipt", "تنزيل الإيصال"], quiet: true },
    ghost: { status: "Settled", tone: "settled", time: [19, "09:30"], beside: ["Download receipt", "تنزيل الإيصال"] },
    destructive: { status: "Scheduled", tone: "scheduled", time: [22, "09:00"], beside: ["Edit transfer", "تعديل التحويل"] },
  };

  function button(state) {
    const { platform, lang, variant, size } = state;
    const t = WORDS[lang];
    const ar = lang === "ar";
    const web = platform === "web";
    const { status, tone, time, beside, quiet, by } = ACTION_OF[variant];
    const [name, kind] = t.nour;
    const details = facts(lang, time ? dayOf(lang, ...time) : t.unsent, t.bank, kind, "TRF-88209");
    if (by) details.splice(1, 0, { label: ar ? "مقدّم الطلب" : "Requested by", value: t.omar[0] });
    const detail = { merchant: name, initials: window.dataTableInitials(name, lang), amount: 25000, flow: "out", status: { label: t.status[status] || (ar ? "مسودة" : status), tone }, details, actions: beside };
    const screen = examples.transaction({ ...view(state, platform), detail });
    const node = aim(state.button());
    const ghost = variant === "ghost";
    /* A phone puts the quiet one under the main one, and the web before it. */
    const other = window.createButton({ label: beside[ar ? 1 : 0], variant: ghost || (web && !quiet) ? "secondary" : "ghost", size, block: !web });
    const row = screen.querySelector(web ? ".overlay-foot" : ".list-tx-actions");
    row.replaceChildren(...(ghost !== web ? [other, node] : [node, other]));
    return { platform, key: `${platform}/transaction`, address: TRANSACTIONS, screen, find: ".aw-target" };
  }

  /* ---------- Button groups ---------- */

  const GROUP = {
    en: {
      method: "Method", view: "Chart view", views: ["Bar chart", "Line chart"], transfer: "Transfer", tools: ["Edit", "Duplicate", "Delete"],
      file: "Export transactions", action: "Export", more: "More export formats", cancel: "Cancel", form: "Send money", next: "Continue", review: "Review transfer", confirm: "Confirm transfer",
    },
    ar: {
      method: "الطريقة", view: "طريقة العرض", views: ["مخطط أعمدة", "مخطط خطي"], transfer: "التحويل", tools: ["تعديل", "تكرار", "حذف"],
      file: "تصدير العمليات", action: "تصدير", more: "صيغ تصدير أخرى", cancel: "إلغاء", form: "إرسال الأموال", next: "متابعة", review: "مراجعة التحويل", confirm: "تأكيد التحويل",
    },
  };

  /* Each group where the product has it. Segmented: the range of the sales in the app, and of the cash flow on the web. Single choice: the transfer type over the fees.
     Filter: the methods in the filters. Icon toggle: bars or a line in the cash flow. Attached: a transfer that is not sent yet. Split: the export of the transactions. Pair: the end of a transfer. */
  function buttonGroups(state) {
    const { platform, lang, type } = state;
    const t = GROUP[lang];
    const web = platform === "web";
    const at = view(state, platform);
    const make = (options) => aim(window.createButtonGroup(options));
    const done = (key, address, screen) => ({ platform, key: `${platform}/${key}`, address: `business.hala.com/${address}`, screen, find: ".aw-target" });
    if (type === "segment") {
      const range = {
        count: Number(state.count), value: state.range,
        make: (options) => make({
          kind: "segment", ...(state.size === "block" ? { block: true } : { size: state.size }), state: state.status === "default" ? "" : state.status, ...options,
          onChange: (value) => { state.range = value; options.onChange(value); },
        }),
      };
      return done(web ? "flow" : "sales", "cash-flow", examples[web ? "flow" : "sales"]({ ...at, show: { range } }));
    }
    if (type === "choice") {
      const screen = examples.fees(at);
      aim(screen.querySelector('.scr-content .button-group[data-kind="choice"]'));
      return done("fees", "transfers/fees", screen);
    }
    if (type === "filter") {
      const body = web ? window.createTransactionFilters({ lang, preset: "applied", more: true }) : window.createActivityFilters({ lang, sheet: true });
      aim(body.querySelector(`.button-group[data-kind="filter"][aria-label="${t.method}"]`));
      return list(state, [body], ".aw-target", "filters");
    }
    if (type === "icon") {
      const views = { make: (onChange, value = "bar") => make({ kind: "icon", label: t.view, value, options: [{ label: t.views[0], value: "bar", icon: "bar-chart" }, { label: t.views[1], value: "line", icon: "line-chart" }], onChange }) };
      return done("flow", "cash-flow", examples.flow({ ...at, show: { view: views } }));
    }
    if (type === "attached") {
      const [edit, duplicate, remove] = t.tools;
      const tools = make({ kind: "attached", label: t.transfer, options: [{ label: edit }, { label: duplicate }, { label: remove, tone: "danger" }] });
      return done("approval", "transfers/TRF-88213", examples.approval({ ...at, amount: 8250, tools }));
    }
    if (type === "split") {
      /* New transfer is the main button of the screen, so the export is Secondary. */
      const exporter = make({
        kind: "split", variant: "secondary", label: t.file, action: t.action, value: "PDF", menuLabel: t.more, size: web ? "md" : "lg", block: !web,
        presentation: web ? "menu" : "sheet", cancelLabel: t.cancel, options: ["PDF", "CSV", "MT940"],
      });
      return done("export", "transactions", examples.transactions({ ...at, body: [web ? window.halaSample.table({ lang }) : rowsCard(lang)], exporter }));
    }
    if (!web) {
      const tools = make({ kind: "pair", layout: "stack", label: t.review, options: [{ label: t.confirm, variant: "primary" }, { label: t.cancel, variant: "ghost" }] });
      return done("review", "", examples.review({ ...at, tools }));
    }
    /* The words of the main button follow the amount, as on the Send money screen. */
    const pair = make({ kind: "pair", label: t.form, options: [{ label: t.cancel, variant: "secondary" }, { label: t.next, variant: "primary" }] });
    let slot;
    const follow = () => {
      const next = slot.querySelector(".button");
      const main = pair.lastElementChild;
      main.querySelector(".button-label").textContent = next.textContent.trim();
      main.disabled = next.disabled;
    };
    const screen = examples.amount({ ...at, setAmount: () => queueMicrotask(follow) });
    const actions = screen.querySelector(".scr-action > .scr-actions");
    slot = actions.lastElementChild;
    follow();
    actions.replaceChildren(pair);
    return done("amount", "transfers/new", screen);
  }

  /* ---------- Confirm and auth ---------- */

  /* The web asks in a dialog over Send money. The app has no dialog: its Review transfer page holds the Face ID or fingerprint button. */
  function confirmAuth(state) {
    const { part, step, approver, wallet, lang, onStep, onSent, onBack } = state;
    if (part === "waiting") {
      const { platform } = state;
      return { platform, key: `${platform}/waiting`, address: "business.hala.com/transfers/TRF-88213", screen: examples.confirm({ ...view(state, platform), step: "done", example: "approval", go: onBack }), find: ".ca-wait" };
    }
    if (part === "wallet") {
      const { platform } = state;
      /* A phone adds the card to its own wallet. */
      const own = { ios: "apple", android: "google" }[platform] || wallet;
      const screen = examples.card(view(state, platform));
      screen.querySelector(".pay-secure").after(window.createWalletBadge({ wallet: own, lang }));
      return { platform, key: `${platform}/card`, address: "business.hala.com/cards/3399", screen, find: "[data-wallet]" };
    }
    const biometric = part === "biometric";
    const platform = biometric ? onPhone(state.platform) : state.platform;
    /* Over 5,000 a second person approves. */
    const amount = biometric || approver ? 8250 : 3500;
    const go = (next) => {
      if (next === "code") onStep("verify");
      else if (next === "review") onStep("review");
      else if (next !== "amount") onSent();
    };
    const id = platform === "web" && step === "verify" ? "code" : "review";
    return {
      platform, key: `${platform}/review`, address: "business.hala.com/transfers/new", screen: examples[id]({ ...view(state, platform), amount, go }),
      find: biometric ? ".br-receipt .button" : platform === "web" ? ".ca-dialog" : ".br-receipt",
    };
  }

  /* ---------- Breadcrumbs ---------- */

  /* Every way to one transfer. Its page is the same for all of them. */
  const TRAILS = {
    en: { home: "Home", transfers: "Transfers", local: "Local transfers", to: "Almarai Supply Co.", menu: "Open menu", bell: "Notifications" },
    ar: { home: "الرئيسية", transfers: "التحويلات", local: "التحويلات المحلية", to: "شركة المراعي للتوريد", menu: "فتح القائمة", bell: "الإشعارات" },
  };
  const LEVELS = { 2: ["home"], 3: ["home", "transfers"], 4: ["home", "transfers", "local"], collapsed: ["home", "transfers", "local", "to"], back: ["home", "transfers"] };

  /* Web: the path in the page header, and Back in the browser of a phone, where the web is narrow. The app has only the back button of its top bar. */
  function breadcrumbs(state) {
    const { count, lang } = state;
    const t = TRAILS[lang];
    const address = "business.hala.com/transfers/TRF-88213";
    const status = (platform) => examples.status({ ...view(state, platform), amount: 8250 });
    const back = count === "back";
    if (back && state.platform !== "web") {
      const screen = status(state.platform);
      screen.querySelector(".scr-topbar button").classList.add("aw-target");
      return { platform: state.platform, key: `${state.platform}/status`, screen, find: ".aw-target" };
    }
    const names = [...LEVELS[count].map((level) => t[level]), "TRF-88213"];
    const nav = window.createBreadcrumbs({ items: names.map((label, index) => ({ label, home: index === 0 && state.home === "on", onClick: index < names.length - 1 ? () => {} : null })), back, locale: lang });
    if (!back) {
      const screen = status("web");
      screen.querySelector(".scr-head .bc-nav").replaceWith(nav);
      return { platform: "web", key: "web/status", address, screen, find: ".scr-head .bc-nav" };
    }
    const screen = status("ios");
    const head = screens.pageHeader({ lang, title: `${lang === "ar" ? "التحويل" : "Transfer"} TRF-88213` });
    head.prepend(nav);
    screen.querySelector(".scr-content").prepend(head);
    screen.querySelector(".scr-topbar").replaceWith(narrowBar(lang, t));
    return { platform: "web", key: "narrow/status", screen, find: ".scr-head .bc-nav" };
  }

  /* The top of the web app in the browser of a phone: the address, then the menu, the section and the bell. */
  function narrowBar(lang, t) {
    const top = screens.scope(el("div", "scr-flow-top"), lang);
    const bar = el("div", "scr-flow-bar");
    const control = (icon, ariaLabel) => window.createButton({ icon, ariaLabel, iconOnly: true, variant: "secondary", size: "sm" });
    bar.append(control("menu", t.menu), el("strong", "scr-section", t.transfers), control("notifications", t.bell));
    top.append(el("span", "scr-url", "business.hala.com"), bar);
    return top;
  }

  /* ---------- Progress ---------- */

  /* Each part where it is made for: the steps of a flow, the limit of a card, a transfer on its way, and the money for the payroll. */
  function progress(state) {
    const { component, platform } = state;
    const at = view(state, platform);
    const web = platform === "web";
    if (component === "stepper") {
      const screen = web ? examples.confirm(at) : examples.order(at);
      return { platform, key: `${platform}/stepper`, address: "business.hala.com/transfers/new", screen, find: ".pg-stepper" };
    }
    if (component === "meter") {
      const screen = examples.card(at);
      screen.querySelector(".pg-meter").classList.add("aw-target");
      return { platform, key: `${platform}/card`, address: "business.hala.com/cards/3399", screen, find: ".aw-target" };
    }
    /* Step 2: two steps are done, one runs now and one waits. */
    if (component === "checklist") return { platform, key: `${platform}/status`, address: "business.hala.com/transfers/TRF-88213", screen: examples.status({ ...at, amount: 8250, step: 2 }), find: ".pg-check" };
    return { platform, key: `${platform}/limits`, address: "business.hala.com/cards/limits", screen: examples.limits(at), find: ".pg-ring" };
  }

  /* ---------- Selection controls ---------- */

  const PICK = {
    en: {
      agree: "I agree to the card terms and fees.", agreeError: "Accept the terms to place the order.", noneError: "Choose at least one permission.",
      settle: "Settlement schedule", settleError: "Choose when your sales reach your account.", times: [["Daily", "Next business day · free"], ["Weekly", "Every Sunday · free"], ["Instant", "In seconds · 0.2% per sale"]],
      delivery: "Delivery", free: "Free", ways: [["Standard", "3 to 5 days"], ["Express", "Next business day"], ["Express with setup", "We install it at your branch"]],
      plan: "Terminal plan", plans: [["Annual rental", "Billed yearly, 20% less", "per month"], ["Monthly rental", "Cancel anytime", "per month"], ["Buy outright", "12-month warranty", "one-time"]], noPlan: "Not available for 2 terminals",
      account: "Account type", accountError: "Choose an account type to continue.", accounts: [["Business", "For registered companies"], ["Freelancer", "For a freelance permit"]],
      kind: "Business type", kinds: [["Restaurant", "Restaurants, cafés, cloud kitchens"], ["Shop", "Retail stores and boutiques"], ["Supplier", "Wholesale and B2B services"], ["Corporate", "Spend, payroll and teams"]],
      saving: "Updating…", failed: "Couldn't save. Try again.",
      tiles: [["pos", "POS", "12 terminals"], ["cards", "Cards", "3 active"], ["invoicing", "Suppliers", "8 saved"], ["payroll", "Payroll", "42 employees"]], locked: "Not on your plan",
    },
    ar: {
      agree: "أوافق على شروط البطاقة والرسوم.", agreeError: "وافق على الشروط لتأكيد الطلب.", noneError: "اختر صلاحية واحدة على الأقل.",
      settle: "موعد التسوية", settleError: "اختر متى تصل مبيعاتك إلى حسابك.", times: [["يومي", "يوم العمل التالي · مجاناً"], ["أسبوعي", "كل يوم أحد · مجاناً"], ["فوري", "خلال ثوانٍ · 0.2% لكل عملية بيع"]],
      delivery: "التوصيل", free: "مجاناً", ways: [["عادي", "من 3 إلى 5 أيام"], ["سريع", "يوم العمل التالي"], ["سريع مع التركيب", "نركّبه في فرعك"]],
      plan: "باقة الجهاز", plans: [["إيجار سنوي", "تُدفع سنوياً، أقل بـ 20%", "شهرياً"], ["إيجار شهري", "ألغِ في أي وقت", "شهرياً"], ["شراء", "ضمان 12 شهراً", "مرة واحدة"]], noPlan: "غير متاح لجهازين",
      account: "نوع الحساب", accountError: "اختر نوع الحساب للمتابعة.", accounts: [["أعمال", "للشركات المسجلة"], ["عمل حر", "لحاملي وثيقة العمل الحر"]],
      kind: "نوع النشاط", kinds: [["مطعم", "مطاعم ومقاهٍ ومطابخ سحابية"], ["متجر", "متاجر التجزئة والأزياء"], ["مورّد", "بيع الجملة وخدمات الشركات"], ["شركة", "الإنفاق والرواتب والفرق"]],
      saving: "جارٍ التحديث…", failed: "تعذّر الحفظ. أعد المحاولة.",
      tiles: [["pos", "نقاط البيع", "12 جهازاً"], ["cards", "البطاقات", "3 نشطة"], ["invoicing", "الموردون", "8 محفوظون"], ["payroll", "الرواتب", "42 موظفاً"]], locked: "غير متاح في باقتك",
    },
  };
  const POS_AT = "business.hala.com/pos/order";
  /* What the State option means for a real control. */
  const flags = (status) => ({
    ...(["hover", "pressed", "focus"].includes(status) ? { state: status } : {}),
    ...(["disabled", "error", "loading", "danger"].includes(status) ? { [status]: true } : {}),
  });
  const wrong = (text) => {
    const node = el("p", "ft-note", text);
    node.dataset.tone = "error";
    node.setAttribute("role", "alert");
    return node;
  };

  /* A group with one choice. make(index, on, fresh, pick) draws one of them. The first is the component of the page:
     it keeps the state of the page until the reader picks another. */
  function oneOf(className, label, count, start, make, message) {
    const host = el("div", className);
    host.setAttribute("role", "radiogroup");
    host.setAttribute("aria-label", label);
    const paint = (chosen, fresh) => {
      const nodes = Array.from({ length: count }, (_, index) => make(index, index === chosen, fresh, () => {
        paint(index, false);
        host.children[index].focus({ preventScroll: true });
      }));
      aim(nodes[0]);
      host.replaceChildren(...nodes, ...(fresh && message ? [wrong(message)] : []));
    };
    paint(start, true);
    return host;
  }

  /* A card that is a radio button. The three cards of this page have no shared web component yet. */
  const cardOf = (className, on, pick, ...nodes) => {
    const node = el("button", className);
    node.type = "button";
    node.setAttribute("role", "radio");
    node.setAttribute("aria-checked", String(on));
    node.addEventListener("click", pick);
    node.append(...nodes);
    return node;
  };
  const named = (className, head, note) => {
    const node = el("span", className);
    node.append(el("strong", "", head), el("span", className === "sel-photo-copy" ? "" : "choice-sub", note));
    return node;
  };
  const dot = (on, more) => window.createChoice({ kind: "radio", visual: true, checked: on, ...more });

  function selection(state) {
    const { set, status, value, lang, platform, size } = state;
    const t = PICK[lang];
    const error = status === "error";
    const on = value !== "off";
    const plain = view(state, platform);
    if (set === "checkbox") {
      /* Some of them: only a checkbox that selects a whole list can say that. */
      if (platform === "web" || value === "mixed") {
        const screen = examples.invite({ ...plain, select: { value, ...flags(status), error: error ? t.noneError : "" } });
        aim(screen.querySelector(".wf-permissions .choice"));
        return { platform, key: `${platform}/invite`, address: "business.hala.com/team/invite", screen, find: ".aw-target" };
      }
      const terms = (checked, fresh) => {
        const node = aim(window.createChoice({ kind: "checkbox", label: t.agree, checked, ...(fresh ? flags(status) : {}), onChange: () => {
          note.remove();
          node.replaceWith(terms(!checked, false));
        } }));
        return node;
      };
      const note = wrong(t.agreeError);
      return { platform, key: `${platform}/order`, screen: examples.order({ ...plain, step: 3, show: { terms: [terms(on, true), ...(error ? [note] : [])] } }), find: ".aw-target" };
    }
    if (set === "toggle") {
      if (status === "danger") {
        const screen = examples.card({ ...plain, frozen: on, show: { size, freeze: {} } });
        return { platform, key: `${platform}/card`, address: "business.hala.com/cards/3399", screen, find: '.choice[data-danger]' };
      }
      const online = { checked: on, ...flags(status), ...(status === "loading" ? { sub: t.saving } : error ? { sub: t.failed } : {}) };
      const screen = examples.card({ ...plain, show: { size, online } });
      return { platform, key: `${platform}/card`, address: "business.hala.com/cards/3399", screen, find: '.choice[data-kind="switch"]:has([data-icon="shopping-cart"])' };
    }
    if (set === "nav") {
      const grid = el("div", "aw-tiles");
      grid.append(...t.tiles.map(([icon, name, count], index) => {
        const off = !index && status === "disabled";
        return window.createNavTile({ icon, title: name, count: off ? t.locked : count, disabled: off });
      }));
      aim(grid.firstChild);
      return { ...home(state, platform, { show: { between: [grid] } }), find: ".aw-target" };
    }
    if (set === "card" || set === "image") {
      const node = set === "card" ? accounts(t, status) : kinds(t, status);
      const id = set === "card" ? "account" : "kind";
      return { platform, key: `${platform}/${id}`, address: `business.hala.com/join/${id}`, screen: examples.form(id, { ...plain, fields: { [id]: node } }), find: ".aw-target" };
    }
    if (set === "radio") {
      const times = oneOf("aw-choices", t.settle, 3, error ? -1 : on ? 0 : 1, (index, chosen, fresh, pick) => {
        const [label, sub] = t.times[index];
        return window.createChoice({ kind: "radio", label, sub, checked: chosen, ...(fresh && (!index || error) ? flags(status) : {}), onChange: pick });
      }, error && t.settleError);
      return { platform, key: `${platform}/settlement`, address: POS_AT, screen: examples.pos("settlement", { ...plain, body: [times] }), find: ".aw-target" };
    }
    /* Choice row and Plan card share the Plan step. */
    const row = set === "row";
    const body = [plans(t, row ? "" : status), title(t.delivery), ways(t, row ? status : "")];
    body[row ? 0 : 2].querySelector(".aw-target").classList.remove("aw-target");
    return { platform, key: `${platform}/plan`, address: POS_AT, screen: examples.pos("plan", { ...plain, body }), find: ".aw-target" };
  }

  function accounts(t, status) {
    const start = { selected: 0, focus: 0, disabled: 1 }[status] ?? -1;
    return oneOf("aw-cards-one", t.account, 2, start, (index, on, fresh, pick) => {
      const now = fresh && (!index || status === "error") ? status : "default";
      const well = el("span", "sel-well");
      well.append(window.drawChoiceIcon(["store", "office-badge"][index]));
      const node = cardOf("sel-mini", on, pick, well, named("choice-copy", ...t.accounts[index]), dot(on, { error: now === "error", disabled: now === "disabled" }));
      if (on) node.dataset.on = "true";
      if (now !== "default") node.dataset.state = now;
      node.disabled = now === "disabled";
      return node;
    }, status === "error" && t.accountError);
  }

  const kinds = (t, status) => oneOf("aw-photos", t.kind, 4, status === "selected" ? 0 : -1, (index, on, fresh, pick) => {
    const art = el("span", "sel-art");
    if (index) art.dataset.art = "soft";
    return cardOf("sel-photo", on, pick, art, named("sel-photo-copy", ...t.kinds[index]));
  });

  /* Monthly is chosen, until Annual is. */
  const plans = (t, status) => oneOf("aw-cards-one", t.plan, 3, status === "selected" ? 0 : 1, (index, on, fresh, pick) => {
    const off = fresh && !index && status === "disabled";
    const [name, note, unit] = t.plans[index];
    const price = el("span", "sel-price");
    price.append(window.createAmount([79, 99, 1450][index], { size: "s", whole: true, kind: off ? "muted" : "plain" }), el("span", "", unit));
    const node = cardOf("sel-plan", on, pick, dot(on, { disabled: off }), named("choice-copy", name, off ? t.noPlan : note), price);
    if (off) node.dataset.disabled = "true";
    node.disabled = off;
    return node;
  });

  const ways = (t, status) => oneOf("aw-choices", t.delivery, 3, status === "disabled" ? 1 : 0, (index, on, fresh, pick) => {
    const [label, sub] = t.ways[index];
    const node = window.createChoice({ kind: "radio", label, sub, extra: index ? "" : t.free, checked: on, ...(fresh && !index ? flags(status) : {}), onChange: pick });
    if (!index) return node;
    const price = window.createAmount([0, 50, 150][index], { size: "s" });
    price.classList.add("choice-extra");
    node.append(price);
    return node;
  });

  /* ---------- Lists ---------- */

  const LISTS = {
    en: {
      paid: ["Last paid 12 Oct", "Last paid 3 Oct", "Last paid 28 Sep", "Not paid yet", "Last paid 25 Sep"], days: ["Today", "Today", "1 Oct", "Yesterday", "Yesterday"],
      flows: { in: "Settled", out: "Pending", declined: "Declined" },
      goods: [["Smart POS", "Prints receipts"], ["Mini POS", "Pairs with a phone"], ["Tap on Phone", "No terminal needed"]], month: "per month", order: "In your order", more: "Add more", total: "Total with VAT",
    },
    ar: {
      paid: ["آخر دفعة 12 أكتوبر", "آخر دفعة 3 أكتوبر", "آخر دفعة 28 سبتمبر", "لم يُدفع له بعد", "آخر دفعة 25 سبتمبر"], days: ["اليوم", "اليوم", "1 أكتوبر", "أمس", "أمس"],
      flows: { in: "مُسدَّد", out: "معلّق", declined: "مرفوض" },
      goods: [["الجهاز الذكي", "يطبع الإيصالات"], ["الجهاز الصغير", "يقترن بالجوال"], ["الدفع عبر الجوال", "بلا جهاز"]], month: "شهرياً", order: "في طلبك", more: "أضف المزيد", total: "الإجمالي مع الضريبة",
    },
  };
  const FIRST_ROW = ".list-cell:first-child > .list-item";

  function lists(state) {
    const { component, lang, platform, lines, flow } = state;
    const t = LISTS[lang];
    if (component === "tx") {
      const status = { label: t.flows[flow], tone: { in: "settled", out: "pending" }[flow] || flow };
      return { ...home(state, platform, { show: { row: { flow, status, density: state.density } } }), find: `.bk-list ${FIRST_ROW}` };
    }
    if (component === "item") {
      /* Every row of a list has the same number of lines. */
      const copy = (meta) => ({ ...(lines === "1" ? { subtitle: "" } : {}), ...(lines === "3" ? { meta } : {}) });
      if (platform === "web") {
        return { platform, key: "web/pay", address: "business.hala.com/transfers/new", screen: examples.pay({ ...view(state, platform), show: { row: (index) => copy(t.paid[index]) } }), find: `.bk-list ${FIRST_ROW}` };
      }
      const rows = TONES.map((name, index) => {
        const [head, subtitle, icon] = TILES[lang].rows[name];
        return window.createListItem({ title: head, subtitle, leading: { icon }, onClick: () => {}, ...copy(t.days[index]) });
      });
      return { platform, key: `${platform}/inbox`, screen: screens.phone({ ...view(state, platform), background: "primary", tabs: "inbox", bar: { type: "large", title: lang === "ar" ? "الوارد" : "Inbox", back: false }, body: [window.createList({ items: rows })] }), find: FIRST_ROW };
    }
    const { body, total } = terminals(state, t);
    return { platform, key: `${platform}/terminals`, address: POS_AT, screen: examples.pos("terminals", { ...view(state, platform), body: [body], total }), find: ".aw-target" };
  }

  /* Prices per month, before VAT. Select: tick what you need. Cart: what is in the order has a quantity, the rest can be added. */
  function terminals(state, t) {
    const { component, lang, kind } = state;
    const prices = [99, 59, 19];
    const cart = component === "stepper" || kind === "cart";
    const limits = { one: { quantity: 1 }, more: { quantity: 2 }, min: { quantity: 1, min: 1 }, max: { quantity: 10, max: 10 } }[component === "stepper" ? state.quantity : "more"];
    const count = [cart ? limits.quantity : 1, 0, 0];
    const body = el("div", "aw-products");
    const total = el("div", "aw-total");
    const sum = () => total.replaceChildren(window.createDetails([{ label: t.total, value: prices.reduce((all, price, index) => all + price * count[index], 0) * 1.15, style: "total" }]));

    function product(index) {
      const [name, sub] = t.goods[index];
      const inCart = cart && count[index] > 0;
      const row = window.createProductRow({ kind: inCart ? "cart" : "select", name, sub, lang, price: prices[index] * (inCart ? count[index] : 1), selected: count[index] > 0, ...(inCart ? { unitPrice: prices[index], unitLabel: t.month } : {}) });
      if (inCart) {
        const stepper = window.createQuantityStepper({
          ...(index ? {} : limits), quantity: count[index], lang, label: name,
          onChange: (value) => { count[index] = value; row.querySelector(".list-price").replaceChildren(window.createAmount(prices[index] * value, { size: "s" })); sum(); },
          onRemove: () => { count[index] = 0; paint(index); },
        });
        row.querySelector(".list-stepper").replaceWith(stepper);
        if (!index && component === "stepper") aim(stepper);
      } else {
        row.querySelector(".list-check").addEventListener("click", () => {
          count[index] = count[index] ? 0 : 1;
          if (cart) paint(index);
          else sum();
        });
      }
      if (!index && component !== "stepper") aim(row);
      row.dataset.item = index;
      return row;
    }
    const some = (test) => prices.map((_, index) => index).filter((index) => test(count[index])).map(product);
    function paint(focus) {
      const inside = cart ? some((value) => value > 0) : [];
      const rest = cart ? some((value) => !value) : some(() => true);
      body.replaceChildren(...(inside.length ? [title(t.order), ...inside] : []), ...(cart && rest.length ? [title(t.more)] : []), ...rest);
      sum();
      if (focus !== undefined) body.querySelector(`[data-item="${focus}"] :is(.list-step-more, .list-check)`).focus({ preventScroll: true });
    }
    paint();
    return { body, total };
  }

  /* ---------- Accordions ---------- */

  const FOLDS = {
    en: {
      card: [
        ["cards", "Card limits", "Daily, monthly, per payment", "3 set", [["Daily", 5000], ["Monthly", 20000], ["Per transaction", 2500]]],
        ["tag", "Limits by category", "Advertising, travel, software", "3 set", [["Advertising", 5000], ["Travel", 3000], ["Software", 1500]]],
        ["notifications", "Alerts", "Sent to Mona Alharbi", "2 on", [["Every payment", "On"], ["Declined payments", "On"], ["Weekly summary", "Off"]]],
      ],
      filters: "Filters", more: "More filters", show: "Show results", reset: "Reset",
      groups: [["Status", ["Settled", "Pending", "Refunded", "Declined"]], ["Method", ["mada", "Visa", "Apple Pay", "Transfer"]], ["Branch", ["Olaya", "Al Malqa", "Jeddah", "Online"]]],
      to: ["To", "Almarai Supply Co."], total: "Total",
      detail: [
        ["Details", "Today, 12:41", [["From", "Main account •• 7519"], ["Bank", "Al Rajhi Bank"], ["Reference", "TRF-88213"]]],
        ["Approvals", "1 of 1", [["Requested by", "Mona Alharbi · 12:41"], ["Approved by", "Faisal A. · 12:52"]]],
        ["Fees", 0, [["Fee", 0], ["VAT (15%)", 0]]],
      ],
    },
    ar: {
      card: [
        ["cards", "حدود البطاقة", "يومي وشهري ولكل دفعة", "3 محددة", [["يومي", 5000], ["شهري", 20000], ["لكل عملية", 2500]]],
        ["tag", "الحدود حسب الفئة", "الإعلانات والسفر والبرامج", "3 محددة", [["الإعلانات", 5000], ["السفر", 3000], ["البرامج", 1500]]],
        ["notifications", "التنبيهات", "تصل إلى منى الحربي", "2 مفعّلة", [["كل دفعة", "مفعّل"], ["الدفعات المرفوضة", "مفعّل"], ["ملخص أسبوعي", "متوقف"]]],
      ],
      filters: "الفلاتر", more: "فلاتر أخرى", show: "عرض النتائج", reset: "إعادة ضبط",
      groups: [["الحالة", ["مُسدَّد", "معلّق", "مُسترد", "مرفوض"]], ["طريقة الدفع", ["مدى", "فيزا", "Apple Pay", "تحويل"]], ["الفرع", ["العليا", "الملقا", "جدة", "أونلاين"]]],
      to: ["إلى", "شركة المراعي للتوريد"], total: "الإجمالي",
      detail: [
        ["التفاصيل", "اليوم، 12:41", [["من", "الحساب الرئيسي \u200e•• 7519"], ["البنك", "مصرف الراجحي"], ["الرقم المرجعي", "TRF-88213"]]],
        ["الموافقات", "1 من 1", [["طلب التحويل", "منى الحربي · 12:41"], ["وافق عليه", "فيصل أ. · 12:52"]]],
        ["الرسوم", 0, [["الرسوم", 0], ["ضريبة القيمة المضافة (15%)", 0]]],
      ],
    },
  };
  const foldLines = (rows) => rows.map(([label, value]) => (typeof value === "number" ? { label, amount: value } : { label, value }));

  function accordions(state) {
    const { style, lang, platform } = state;
    const t = FOLDS[lang];
    const plain = view(state, platform);
    const make = (items) => aim(window.createAccordion({ variant: style, items: items.map((item, index) => ({ open: !index, ...item })) }));
    if (style === "card") {
      const node = make(t.card.map(([icon, head, subtitle, meta, rows]) => ({
        title: head, lines: foldLines(rows),
        icon: state.icon === "on" ? icon : undefined, subtitle: state.subtitle === "on" ? subtitle : undefined, meta: state.meta === "on" ? meta : undefined,
      })));
      return { platform, key: `${platform}/card`, address: "business.hala.com/cards/3399", screen: examples.card({ ...plain, show: { limits: node } }), find: ".aw-target" };
    }
    if (style === "compact") {
      const slot = el("div");
      const paint = (picked) => slot.replaceChildren(make(t.groups.map(([head, options]) => ({ title: head, options: options.map((label) => ({ label, checked: label === picked })) }))));
      paint(t.groups[0][1][0]);
      if (platform === "web") {
        const at = { platform, key: "web/filters", address: TRANSACTIONS, screen: examples.transactions({ ...plain, body: [window.halaSample.table({ lang })], drawer: { title: t.more, body: [slot], actions: [t.show, t.reset] } }), find: ".aw-target" };
        at.screen.querySelector(".overlay-foot .button").addEventListener("click", () => paint());
        return at;
      }
      const at = list(state, [rowsCard(lang)], ".aw-target", "filters");
      const reset = window.createButton({ label: t.reset, variant: "secondary", size: "lg" });
      reset.addEventListener("click", () => paint());
      at.screen.querySelector(".studio-screen").append(window.createOverlay({ kind: "sheet", contained: true, open: true, fixed: true, lang, title: t.filters, content: [slot], actions: [reset, window.createButton({ label: t.show, variant: "primary", size: "lg" })] }));
      return at;
    }
    if (style === "detail") {
      /* The receiver and the total stay in view. The rest opens. Over 5,000 a transfer has an approval to show. */
      const main = card(window.createDetails([{ label: t.to[0], value: t.to[1] }, { label: lang === "ar" ? "الآيبان" : "IBAN", value: "SA44 •••• 8812", style: "mono" }, { label: t.total, value: 8250, style: "total" }]));
      const node = make(t.detail.map(([head, meta, rows]) => ({ title: head, meta: meta === 0 ? window.createAmount(0, { size: "s" }) : meta, lines: foldLines(rows) })));
      return { platform, key: `${platform}/status`, address: "business.hala.com/transfers/TRF-88213", screen: examples.status({ ...plain, amount: 8250, below: [main, node] }), find: ".aw-target" };
    }
    const screen = examples.help({ ...plain, variant: style });
    return { platform, key: `${platform}/help`, address: "business.hala.com/help", screen, find: ".app-questions > .accordion" };
  }

  /* ---------- Amounts ---------- */

  /* What each kind of amount is in real life: name, detail in the list, status, then the lines of the transaction.
     at: the day and time, when it is not today at 12:41. Almarai and Jarir have the time of their row in the table. */
  const SUMS = {
    en: {
      plain: { name: "Savings •• 4410", detail: "12:41 · Own accounts", mark: "SA", status: ["Settled", "settled"], lines: [["From", "Main account •• 7519"], ["To", "Savings •• 4410"]], ref: "TRF-88240" },
      credit: { name: "POS Olaya", detail: "12:41 · mada •• 3391", mark: "PO", status: ["Settled", "settled"], lines: [["Method", "mada •• 3391"], ["Category", "Sales"]], ref: "TX-1241-104" },
      debit: { name: "Almarai Supply Co.", detail: "10:05 · Al Rajhi", at: [19, "10:05"], mark: "AS", status: ["Pending", "pending"], wait: true, lines: [["Method", "Bank transfer"], ["Category", "Suppliers"]], ref: "TRF-88213" },
      muted: { name: "Jarir Bookstore", detail: "Yesterday · Reversed", at: [18, "18:30"], mark: "JB", status: ["Cancelled", "cancelled"], lines: [["Method", "Visa •• 3399"], ["Category", "Books and stationery"]], ref: "TX-1830-204" },
      declined: { name: "Jarir Bookstore", detail: "Yesterday · Visa •• 3399", at: [18, "18:30"], mark: "JB", status: ["Declined", "declined"], lines: [["Method", "Visa •• 3399"], ["Category", "Books and stationery"]], ref: "TX-1830-204", again: true },
      usd: { name: "Google Ads", detail: "12:41 · Visa •• 3399", mark: "GA", status: ["Settled", "settled"], lines: [["Method", "Visa •• 3399"], ["Category", "Advertising"], ["In riyals", 4650]], ref: "TX-1241-304" },
      eur: { name: "DHL Freight", detail: "12:41 · SWIFT", mark: "DF", status: ["Settled", "settled"], lines: [["Method", "International transfer"], ["Category", "Shipping"], ["In riyals", 35887.5]], ref: "TRF-88221" },
      words: { when: "Date", ref: "Reference", paid: ["Download receipt", "Report a problem"], again: ["Try again", "Report a problem"], hidden: "Amount hidden" },
    },
    ar: {
      plain: { name: "الادخار \u200e•• 4410", detail: "12:41 · بين حساباتك", mark: "ا", status: ["مُسدَّد", "settled"], lines: [["من", "الحساب الرئيسي \u200e•• 7519"], ["إلى", "الادخار \u200e•• 4410"]], ref: "TRF-88240" },
      credit: { name: "نقطة بيع العليا", detail: "12:41 · مدى \u200e•• 3391", mark: "ن", status: ["مُسدَّد", "settled"], lines: [["طريقة الدفع", "مدى \u200e•• 3391"], ["الفئة", "المبيعات"]], ref: "TX-1241-104" },
      debit: { name: "شركة المراعي للتوريد", detail: "10:05 · الراجحي", at: [19, "10:05"], mark: "م", status: ["معلّق", "pending"], wait: true, lines: [["طريقة الدفع", "تحويل بنكي"], ["الفئة", "الموردون"]], ref: "TRF-88213" },
      muted: { name: "مكتبة جرير", detail: "أمس · ألغاها المتجر", at: [18, "18:30"], mark: "م", status: ["ملغى", "cancelled"], lines: [["طريقة الدفع", "فيزا \u200e•• 3399"], ["الفئة", "كتب وقرطاسية"]], ref: "TX-1830-204" },
      declined: { name: "مكتبة جرير", detail: "أمس · فيزا \u200e•• 3399", at: [18, "18:30"], mark: "م", status: ["مرفوض", "declined"], lines: [["طريقة الدفع", "فيزا \u200e•• 3399"], ["الفئة", "كتب وقرطاسية"]], ref: "TX-1830-204", again: true },
      usd: { name: "إعلانات جوجل", detail: "12:41 · فيزا \u200e•• 3399", mark: "إ", status: ["مُسدَّد", "settled"], lines: [["طريقة الدفع", "فيزا \u200e•• 3399"], ["الفئة", "الإعلانات"], ["بالريال", 4650]], ref: "TX-1241-304" },
      eur: { name: "دي إتش إل للشحن", detail: "12:41 · سويفت", mark: "د", status: ["مُسدَّد", "settled"], lines: [["طريقة الدفع", "تحويل دولي"], ["الفئة", "الشحن"], ["بالريال", 35887.5]], ref: "TRF-88221" },
      words: { when: "التاريخ", ref: "المرجع", paid: ["تنزيل الإيصال", "الإبلاغ عن مشكلة"], again: ["أعد المحاولة", "الإبلاغ عن مشكلة"], hidden: "المبلغ مخفي" },
    },
  };

  /* XS and S end a row of Home, in the compact and the normal list. M, L and XL lead one transaction.
     Key stat: the Money in tile of Cash flow. Its neighbours take the same size. */
  function amounts(state) {
    const { platform, lang, part } = state;
    const size = state.size[part];
    const value = state.value[part];
    if (part === "stat") {
      const screen = examples.flow({ ...view(state, platform), state: value, show: { size, fail: 1 } });
      screen.classList.add("aw-stats");
      screen.dataset.size = size;
      return { platform, key: `${platform}/flow`, address: "business.hala.com/cash-flow", screen, find: ".db-tiles > :nth-child(2) > .key-stat, .db-two > :first-child > .key-stat" };
    }
    const masked = value === "masked";
    const sum = SUMS[lang][masked ? "credit" : value];
    const { words } = SUMS[lang];
    const node = aim(state.amount());
    if (size === "xs" || size === "s") {
      const compact = size === "xs";
      /* A row of yesterday is the last one. Any other takes the place of the first, so what came in today is the refund and this amount. */
      const past = sum.at?.[0] === 18;
      const received = past ? window.halaSample.received : 38.5 + (sum === SUMS[lang].credit ? 1240 : 0);
      const at = home(state, platform, { show: { rows: { density: compact ? "compact" : undefined, masked }, balance: { masked, onToggle: state.onMasked, ...(platform === "web" ? {} : { received }) } } });
      /* The header of the web has no callback: its button tells the page too. */
      at.screen.querySelector(".br-balance-header .br-eye")?.addEventListener("click", (event) => state.onMasked(event.currentTarget.closest(".br-balance-header").dataset.masked === "true"));
      const end = el("span", "list-side");
      end.append(node);
      if (!compact || value === "declined") end.append(window.createBadge({ label: sum.status[0], tone: sum.status[1], variant: "subtle", size: "sm" }));
      const row = window.createListItem({ title: sum.name, subtitle: compact ? "" : sum.detail, leading: { initials: sum.mark }, side: end, trailing: "none", density: compact ? "compact" : undefined });
      [...at.screen.querySelectorAll(".bk-list .list-item")].at(past ? -1 : 0).replaceWith(row);
      return { ...at, find: ".aw-target" };
    }
    const detail = {
      merchant: sum.name, initials: sum.mark, amount: 0, status: { label: sum.status[0], tone: sum.status[1] }, actions: sum.again ? words.again : sum.wait ? WORDS[lang].actions.wait : words.paid,
      details: [{ label: words.when, value: dayOf(lang, ...(sum.at || [19, "12:41"])) }, ...sum.lines.map(([label, text]) => ({ label, value: text, style: typeof text === "number" ? "amount" : "text" })), { label: words.ref, value: sum.ref, style: "mono" }],
    };
    const screen = examples.transaction({ ...view(state, platform), detail });
    screen.querySelector(".list-tx-hero .list-amount").replaceWith(node);
    if (masked) screen.querySelectorAll(".list-amount:not(.aw-target)").forEach((other) => other.replaceWith(window.createAmount(0, { size: other.dataset.size, masked: true, maskedLabel: words.hidden })));
    return { platform, key: `${platform}/transaction`, address: TRANSACTIONS, screen, find: ".aw-target" };
  }

  /* ---------- Payment cards ---------- */

  /* The last digits of each card, the same on every screen. */
  const LAST4 = { purchase: "3399", expense: "7710", corporate: "2086", cash: "3301", platinum: "0918", sdb: "6025", "hurr-sadu": "5842", "hurr-najdi": "6127", "hurr-nafud": "7043", "hurr-asiri": "8265" };
  const cardName = (product, lang) => window.PAYMENT_CARD_PRODUCTS[product][lang === "ar" ? "ar" : "name"];
  const WALLET = {
    en: [["purchase", "Operations"], ["expense", "Frozen"], ["hurr-sadu", "Faisal A."], ["platinum", "Not activated"]],
    ar: [["purchase", "العمليات"], ["expense", "مجمّدة"], ["hurr-sadu", "فيصل أ."], ["platinum", "غير مفعّلة"]],
  };
  const inList = (lang, entries) => entries.map(([product, owner]) => [product, LAST4[product], cardName(product, lang), owner]);

  /* A card that does not work has one thing to say and one thing to do. */
  const CARD_NEXT = {
    en: {
      inactive: ["Your card has arrived. Activate it to start using it.", "Activate card"],
      expired: WORDS.en.expired,
      locked: ["Three wrong PINs locked this card. Set a new PIN to unlock it.", "Set a new PIN"],
      shipped: ["Your card is on the way. It arrives on 21 Oct.", "Track delivery"],
      cancelled: ["This card was closed for good on 1 Oct.", "Order a new card"],
      replaced: ["A new card, •• 4471, took the place of this one on 1 Oct.", "Open the new card"],
    },
    ar: {
      inactive: ["وصلت بطاقتك. فعّلها لتبدأ استخدامها.", "تفعيل البطاقة"],
      expired: WORDS.ar.expired,
      locked: ["قُفلت هذه البطاقة بعد ثلاث محاولات خاطئة للرقم السري. عيّن رقماً سرياً جديداً لفتحها.", "تعيين رقم سري جديد"],
      shipped: ["بطاقتك في الطريق. تصل في 21 أكتوبر.", "تتبّع الشحنة"],
      cancelled: ["أُغلقت هذه البطاقة نهائياً في 1 أكتوبر.", "طلب بطاقة جديدة"],
      replaced: ["حلّت محلها بطاقة جديدة \u200e•• 4471 في 1 أكتوبر.", "فتح البطاقة الجديدة"],
    },
  };

  /* Payment card: the face on the page of that card. Placeholder: the place for one more card, in the list of all cards.
     Card mini: a row of that list on the web, a card type in the app. The carousel and the steps of Order card are only in the app. */
  function paymentCards(state) {
    const { part, lang, product, cardState } = state;
    const cardsAt = (platform, options) => ({ platform, key: `${platform}/cards`, address: "business.hala.com/cards", screen: examples.cards({ ...view(state, platform), stage: [], ...options }) });
    if (part === "carousel") return { ...cardsAt(onPhone(state.platform), { stage: [state.carouselNode()], list: inList(lang, WALLET[lang].slice(0, 3)) }), find: ".pay-carousel" };
    if (part === "mini" && state.platform === "web") {
      const at = cardsAt("web", { size: state.miniSize, list: inList(lang, [[product, WALLET[lang][0][1]], ...WALLET[lang].filter(([other]) => other !== product && other !== "purchase"), ...(product === "purchase" ? [] : [WALLET[lang][0]])]) });
      at.screen.querySelector(".pay-mini").replaceWith(aim(state.mini()));
      return { ...at, find: ".aw-target" };
    }
    if (part !== "card") {
      const platform = onPhone(state.platform);
      const step = { mini: 1, option: 2, offer: 3 }[part];
      const show = part === "mini" ? { product, size: state.miniSize } : { selected: state.option === "selected" ? "hurr-sadu" : "hurr-najdi", onPick: state.onPick };
      const screen = examples.order({ step, ...view(state, platform), show });
      if (part === "mini") screen.querySelectorAll(".pay-mini")[product.startsWith("hurr") ? 1 : 0].replaceWith(aim(state.mini()));
      return { platform, key: `${platform}/order/${step}`, screen, find: { mini: ".aw-target", option: ".pay-options > :first-child", offer: ".pay-offer" }[part] };
    }
    const { platform } = state;
    const last4 = LAST4[product];
    if (cardState === "placeholder") {
      const row = el("div", "aw-wallet");
      if (platform === "web") row.append(window.createPaymentCard({ product: "purchase", size: state.size, last4: LAST4.purchase, lang }), window.createPaymentCard({ product: "platinum", size: state.size, state: "inactive", last4: LAST4.platinum, lang }));
      row.append(aim(state.card(last4)));
      return { ...cardsAt(platform, { stage: [row], meter: false }), find: ".aw-target" };
    }
    const closed = CARD_NEXT[lang][cardState];
    const screen = examples.card({ ...view(state, platform), title: cardName(product, lang), frozen: cardState === "frozen", face: () => aim(state.card(last4)), onFreeze: state.onFreeze });
    if (closed) {
      const box = screen.querySelector(".scr-card");
      screen.querySelectorAll(".scr-card").forEach((other) => other !== box && other.remove());
      box.replaceChildren(box.querySelector(".pay-card"), el("p", "scr-note", closed[0]), window.createButton({ label: closed[1], variant: "primary", size: "lg" }));
    }
    return { platform, key: `${platform}/card${closed ? "/closed" : ""}`, address: `business.hala.com/cards/${last4}`, screen, find: ".aw-target" };
  }

  /* ---------- Bank card ---------- */

  /* The cards of the company with what they spent. The first one is the Purchase card of every other screen.
     Short names, so that they fit a row of the phone. */
  const SPENT = {
    en: [["Purchase card", "Mona A.", "purchase", 12000, 20000], ["Marketing ads", "Omar B.", "cash", 4400, 5000], ["Operations", "Sara Q.", "corporate", 600, 3000, true]],
    ar: [["بطاقة المشتريات", "منى الحربي", "purchase", 12000, 20000], ["إعلانات التسويق", "عمر بكر", "cash", 4400, 5000], ["العمليات", "سارة القحطاني", "corporate", 600, 3000, true]],
  };

  /* Card details: under the face, on the page of that card. The list: the Cards screen. Add a card and Networks: the page where
     another card pays into the account. */
  function bankCard(state) {
    const { part, lang, platform, product } = state;
    if (part === "details") {
      const last4 = LAST4[product];
      const face = (frozen) => aim(frozen ? window.createPaymentCard({ product, last4, lang, state: "frozen" }) : state.details(last4));
      return { platform, key: `${platform}/card`, address: `business.hala.com/cards/${last4}`, screen: examples.card({ ...view(state, platform), title: cardName(product, lang), face }), find: ".aw-target" };
    }
    if (part === "list") {
      const cards = SPENT[lang].map(([name, holder, type, spent, limit, frozen]) => ({ name, holder, product: type, last4: LAST4[type], spent, limit, frozen }));
      const top = platform === "web" ? [] : [window.createPaymentCard({ product: "purchase", last4: LAST4.purchase, lang })];
      return { platform, key: `${platform}/cards`, address: "business.hala.com/cards", screen: examples.cards({ ...view(state, platform), stage: top, rows: state.list(cards) }), find: ".bcard-list" };
    }
    return { platform, key: `${platform}/add-card`, address: "business.hala.com/top-up/new-card", screen: examples.addCard({ ...view(state, platform), entry: state.entry(), networks: state.networks() }), find: part === "add" ? ".pay-add" : ".bcard-accept" };
  }

  /* The pages show the same digits in their code. */
  screens.last4 = LAST4;

  /* ---------- Tabs ---------- */

  const VIEWS = {
    en: {
      inbox: "Inbox", fresh: "New",
      tasks: [["Approve transfer", "Nour Trading · due today", "send"], ["Review invoice", "INV-2041 · due 30 Oct", "receipt"], ["Confirm beneficiary", "Al Noor Logistics", "user-plus"]],
      updates: [["Card limit raised", "Purchase card •• 3399 · today", "credit-card"], ["Statement ready", "September 2026", "document-text"], ["Payroll sent", "September · 42 employees", "users"], ["New sign-in", "Riyadh · Chrome on Mac", "globe"]],
      columns: ["Beneficiary", "Decision", "Amount"], history: "History", results: { yes: "Approved", no: "Rejected" },
      past: [["Almarai Supply Co.", "TRF-88190 · 14 Oct", 8250, 2, "yes"], ["Gulf Logistics LLC", "INV-1988 · 11 Oct", 9600, 4, "no"], ["Elm Software", "SUB-SEP · 28 Sep", 12000, 1, "yes"], ["Payroll · September", "42 employees · 24 Sep", 184200, 5, "yes"]],
      about: "About this card", facts: [["Cardholder", "Sara Al Otaibi"], ["Team", "Operations"], ["Paid from", "Main account •• 7519"], ["Expires", "08/29"]],
      month: "October", latest: "Recent activity", limits: ["Monthly limit", "Spent this month", "Per transaction"], paid: { settled: "Settled", pending: "Pending" },
      payments: [["Google Ads", "19 Oct · Advertising", 2000, "pending"], ["Careem Business", "18 Oct · Travel", 410, "settled"], ["Elm Software", "15 Oct · Software", 1490, "settled"], ["Google Ads", "8 Oct · Advertising", 1120, "settled"], ["Jarir Bookstore", "5 Oct · Office supplies", 1249, "settled"]],
    },
    ar: {
      inbox: "الوارد", fresh: "جديد",
      tasks: [["اعتماد تحويل", "نور للتجارة · مطلوب اليوم", "send"], ["مراجعة فاتورة", "INV-2041 · قبل 30 أكتوبر", "receipt"], ["تأكيد مستفيد", "النور اللوجستية", "user-plus"]],
      updates: [["رفع حد البطاقة", "بطاقة المشتريات \u200e•• 3399 · اليوم", "credit-card"], ["كشف الحساب جاهز", "سبتمبر 2026", "document-text"], ["صرف الرواتب", "سبتمبر · 42 موظفاً", "users"], ["تسجيل دخول جديد", "الرياض · كروم على ماك", "globe"]],
      columns: ["المستفيد", "القرار", "المبلغ"], history: "الموافقات السابقة", results: { yes: "تمت الموافقة", no: "مرفوض" },
      past: [["شركة المراعي للتوريد", "TRF-88190 · 14 أكتوبر", 8250, 2, "yes"], ["الخليج للخدمات اللوجستية", "INV-1988 · 11 أكتوبر", 9600, 4, "no"], ["علم للبرمجيات", "SUB-SEP · 28 سبتمبر", 12000, 1, "yes"], ["رواتب · سبتمبر", "42 موظفاً · 24 سبتمبر", 184200, 5, "yes"]],
      about: "عن هذه البطاقة", facts: [["حامل البطاقة", "سارة العتيبي"], ["الفريق", "العمليات"], ["الدفع من", "الحساب الرئيسي \u200e•• 7519"], ["تنتهي في", "08/29"]],
      month: "أكتوبر", latest: "آخر العمليات", limits: ["الحد الشهري", "المصروف هذا الشهر", "لكل عملية"], paid: { settled: "مُسدَّد", pending: "معلّق" },
      payments: [["إعلانات جوجل", "19 أكتوبر · الإعلانات", 2000, "pending"], ["كريم للأعمال", "18 أكتوبر · السفر", 410, "settled"], ["علم للبرمجيات", "15 أكتوبر · البرامج", 1490, "settled"], ["إعلانات جوجل", "8 أكتوبر · الإعلانات", 1120, "settled"], ["مكتبة جرير", "5 أكتوبر · لوازم مكتبية", 1249, "settled"]],
    },
  };
  const panelOf = (...nodes) => {
    const node = el("div", "bk-split");
    node.append(...nodes);
    return node;
  };

  /* Two tabs: the Inbox of the phone, the approvals of the web. Three and four: one card, cut into its views. */
  function tabs(state) {
    const { platform, lang, count } = state;
    const t = VIEWS[lang];
    if (count === "2" && platform !== "web") {
      const rows = (source, fresh) => window.createList({ items: source.map(([head, subtitle, icon], index) => window.createListItem({
        title: head, subtitle, leading: { icon }, trailing: "chevron", ...(fresh && !index ? { side: window.createBadge({ label: t.fresh, tone: "info", size: "sm" }) } : {}),
      })) });
      const panels = [rows(t.tasks), rows(t.updates, true)];
      const screen = screens.phone({ ...view(state, platform), background: "primary", tabs: "inbox", bar: { type: "large", title: t.inbox, back: false }, body: [aim(state.tabs(panels)), ...panels] });
      return { platform, key: `${platform}/inbox`, screen, find: ".aw-target" };
    }
    if (count === "2") {
      const screen = examples.bulk({ ...view(state, platform), picked: [] });
      const head = screen.querySelector(".scr-head");
      const waiting = el("div", "bk-stack");
      while (head.nextSibling) waiting.append(head.nextSibling);
      const past = window.createColumnTable({
        lang, label: t.history,
        columns: [{ type: "avatar", label: t.columns[0] }, { type: "slot", label: t.columns[1], render: (row) => window.createBadge({ label: t.results[row.result], tone: row.result === "yes" ? "settled" : "declined", size: "sm", icon: true }) }, { type: "amount", label: t.columns[2] }],
        rows: t.past.map(([name, sub, amount, tone, result], id) => ({ id, name, ar: name, sub, subAr: sub, amount: -amount, tone, result })),
      });
      const history = el("div", "bk-list");
      history.append(past);
      head.after(aim(state.tabs([waiting, history])), waiting, history);
      return { platform, key: "web/approvals", address: "business.hala.com/approvals", screen, find: ".aw-target" };
    }
    const screen = examples.card(view(state, platform));
    const content = screen.querySelector(".scr-content");
    const [main, places, limits] = content.querySelectorAll(".scr-card");
    const about = card(title(t.about), window.createDetails(t.facts.map(([label, value]) => ({ label, value }))));
    const month = card(title(t.month), window.createDetails([20000, 12000, 5000].map((value, index) => ({ label: t.limits[index], value, style: "amount" }))));
    const payments = card(title(t.latest), window.createList({ items: t.payments.map(([merchant, detail, amount, status]) => window.createTransactionRow({ merchant, detail, amount, flow: "out", lang, status: { label: t.paid[status], tone: status } })) }));
    const settings = el("div", "bk-stack");
    settings.append(places);
    places.dataset.kind = "form";
    const panels = [panelOf(main, about), panelOf(limits, month), settings, payments].slice(0, Number(count));
    const head = content.querySelector(".scr-head");
    content.replaceChildren(...(head ? [head] : []), aim(state.tabs(panels)), ...panels);
    return { platform, key: `${platform}/card`, address: "business.hala.com/cards/3399", screen, find: ".aw-target" };
  }

  /* ---------- Overlays ---------- */

  const LAYERS = {
    en: { add: "Add beneficiary", from: "Pay from", about: "Choose what to do with this card.", card: "Purchase card •• 3399", more: (name) => `Options for ${name}`, accounts: window.halaSample.accounts.en },
    ar: { add: "إضافة مستفيد", from: "الدفع من", about: "اختر ما تريد فعله بهذه البطاقة.", card: "بطاقة المشتريات \u200e•• 3399", more: (name) => `خيارات ${name}`, accounts: window.halaSample.accounts.ar },
  };

  /* The layer is open from the start. It closes like in the product, and the control it came from opens it again.
     opener: the selector of that control. Its screen may draw it again, so the click is heard on the screen.
     The rest of the docs page stays open to a screen reader, so the layer is not modal here. */
  function layer(screen, opener, options) {
    const node = window.createOverlay({ contained: true, open: true, onClose: () => screen.querySelector(opener)?.focus({ preventScroll: true }), ...options });
    node.panel.removeAttribute("aria-modal");
    screen.addEventListener("click", (event) => { if (event.target.closest(opener)) node.open(); });
    (screen.querySelector(".studio-screen") || screen).append(node);
    return node;
  }

  /* The three dots of a card, with its menu on the web. */
  function dots(lang, name, menu) {
    const wrap = el("span", "aw-more");
    const button = window.createButton({ icon: "more", iconOnly: true, variant: "ghost", size: "sm", ariaLabel: LAYERS[lang].more(name) });
    button.setAttribute("aria-haspopup", menu ? "menu" : "dialog");
    wrap.append(button);
    if (!menu) return wrap;
    const list = window.createOverlay({ kind: "menu", lang, ...menu });
    list.anchor = button;
    button.setAttribute("aria-expanded", String(!list.hidden));
    button.addEventListener("click", () => list.toggle(button));
    list.addEventListener("keydown", (event) => { if (event.key === "Escape") list.requestClose(); });
    wrap.append(list);
    return wrap;
  }

  const PANEL = ".overlay-panel";

  function overlays(state) {
    const { pattern, lang } = state;
    const t = LAYERS[lang];
    const app = ["sheet", "action", "fullscreen", "alert"].includes(pattern);
    const platform = app ? onPhone(state.platform) : "web";
    const at = (key, address, screen, find = PANEL) => ({ platform, key: `${platform}/${key}`, address: `business.hala.com/${address}`, screen, find });
    const show = (id, options) => examples[id]({ ...view(state, platform), ...options });

    if (pattern === "modal") {
      const screen = show("pay");
      const open = window.createButton({ label: t.add, variant: "secondary", size: "md", icon: "add" });
      open.classList.add("aw-open");
      [...screen.querySelectorAll(".scr-content .bk-list + div .button")].pop().replaceWith(open);
      layer(screen, ".aw-open", { kind: "modal", lang });
      return at("pay", "transfers/new", screen);
    }
    if (pattern === "drawer") {
      const table = window.halaSample.table({ lang });
      const screen = show("transactions", { body: [table] });
      let drawer;
      const open = (row) => {
        const { actions, ...detail } = payment(row, lang);
        drawer?.remove();
        drawer = examples.side(lang, {
          title: lang === "ar" ? "العملية" : "Transaction", body: [window.createTransactionDetail(detail)], actions, fixed: false,
          onClose: () => rowOf(row)?.querySelector(".dt-cell-menu button").focus({ preventScroll: true }),
        });
        drawer.panel.removeAttribute("aria-modal");
        screen.append(drawer);
      };
      const nameOf = (row) => (lang === "ar" ? row.ar : row.name);
      const rowOf = (row) => [...table.querySelectorAll(".dt-body .dt-row")].find((line) => line.textContent.includes(nameOf(row)));
      /* A press on a row opens it. Only its box selects it. */
      table.addEventListener("click", (event) => {
        const line = event.target.closest(".dt-body .dt-row");
        const row = line && !event.target.closest(".dt-cell-check") && window.halaSample.rows.find((item) => line.textContent.includes(nameOf(item)));
        if (!row) return;
        event.stopPropagation();
        open(row);
      }, true);
      open(window.halaSample.rows[0]);
      return at("transactions", "transactions", screen);
    }
    if (pattern === "menu") return at("cards", "cards", show("cards", { stage: [], more: (index, name) => dots(lang, name, { open: !index }) }), ".overlay-menu:not([hidden])");
    if (pattern === "tooltip") {
      const screen = show("amount");
      const caption = screen.querySelector(".me-caption");
      const tip = window.createOverlay({ kind: "tooltip", open: true, placement: "bottom", lang });
      caption.append(tip);
      /* The line is written again with each digit. */
      new MutationObserver(() => { if (!tip.isConnected && caption.querySelector(".list-amount")) caption.append(tip); }).observe(caption, { childList: true });
      return at("amount", "transfers/new", screen, ".overlay-tip-bubble");
    }
    if (pattern === "sheet") {
      const screen = show("amount");
      const from = el("div", "aw-from");
      const account = (index) => {
        const [name, number] = t.accounts[index];
        from.replaceChildren(window.createListItem({ title: name, subtitle: `${t.from} · ${number}`, leading: { icon: "landmark" }, trailing: "chevron", onClick: () => {} }));
      };
      account(0);
      screen.querySelector(".scr-content").append(from);
      const sheet = layer(screen, ".aw-from .list-item", { kind: "sheet", state: "half", pay: true, accounts: t.accounts, lang });
      sheet.querySelector(".overlay-foot .button").addEventListener("click", () => account([...sheet.querySelectorAll(".choice")].findIndex((choice) => choice.dataset.checked === "true")));
      return at("amount", "", screen);
    }
    if (pattern === "action") {
      const screen = show("cards", { stage: [], more: (index, name) => dots(lang, name) });
      layer(screen, ".list-cell:first-child .aw-more .button", { kind: "action", title: t.card, text: t.about, lang });
      return at("cards", "", screen);
    }
    if (pattern === "fullscreen") {
      const screen = show("home", { show: { balance: { showActions: true } } });
      layer(screen, ".br-hero-actions > .button:first-child", { kind: "fullscreen", lang, balance: BALANCE });
      return at("home", "", screen);
    }
    const screen = show("amount");
    layer(screen, ".scr-topbar .nv-appbar-slot:first-child button", { kind: "alert", type: "destructive", lang });
    return at("amount", "", screen);
  }

  /* ---------- Command menu ---------- */

  /* Home with the menu open over it. On a phone the search fills the screen, under the time.
     It closes like in the product. The search field it came from opens it again. */
  function commandMenu(state) {
    const web = state.platform === "web";
    const at = home(state, state.platform);
    const { screen } = at;
    const over = el("div", "aw-search");
    over.dataset.place = web ? "window" : "phone";
    let field = screen.querySelector(".nv-websearch");
    if (!web) {
      field = window.createSearchEntry({ type: "mobile", lang: state.lang });
      screen.querySelector(".scr-content").firstElementChild.after(field);
    }
    const close = () => { over.hidden = true; field.focus({ preventScroll: true }); };
    const menu = state.menu({ onRun: close });
    over.append(menu);
    field.addEventListener("click", () => { over.hidden = false; menu.focusField(); });
    menu.querySelector(".command-menu-cancel")?.addEventListener("click", close);
    if (web) over.addEventListener("click", (event) => { if (event.target === over) close(); });
    /* Esc first clears the field and the scope, as the menu does by itself. */
    over.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !menu.querySelector("input").value && !menu.querySelector(".command-menu-scope:not([hidden])")) close();
    }, true);
    (screen.querySelector(".studio-screen") || screen).append(over);
    return { ...at, find: ".command-menu" };
  }

  /* ---------- File upload ---------- */

  const UPLOADS = {
    en: {
      app: { full: { title: "Add photos or files", browse: "Choose files" }, compact: { title: "Add your CR document" } },
      full: { drag: { title: "Drop to upload" }, error: { title: "This is a .docx file", hint: "Upload a PDF, JPG or PNG." }, disabled: { title: "5 of 5 files added", hint: "Remove one to add another." } },
      compact: { default: { title: "Drop CR document or browse", dragTitle: "Drop CR document to upload", hint: "PDF, JPG · up to 10 MB" }, drag: { title: "Drop CR document to upload", hint: "PDF, JPG · up to 10 MB" }, error: { title: "This is a .docx file", dragTitle: "Drop CR document to upload", hint: "Upload a PDF or JPG." }, disabled: { title: "CR already added", hint: "Remove it to upload another." } },
      names: { cr: "Commercial registration (CR)", vat: "VAT certificate", address: "National address", bank: "Bank letter (IBAN)", owner: "Owner ID / Iqama" },
      uploaded: (size) => `${size} MB · Uploaded`, added: (n) => `${n} of 5 files added`, sent: (n) => `${n} of 5 submitted`,
      row: { uploading: "2.1 MB · 3 s left", uploaded: "2.1 MB · Uploaded", failed: "Too large · 14.2 MB. Max 10 MB." },
      approved: (file, size) => `${file} · ${size} MB · approved 12\u00a0Oct`, review: (file, size) => `${file} · ${size} MB · Usually within 1\u00a0business day`,
      owner: { required: "PDF, JPG or PNG · up to 10 MB", uploading: "owner-id.jpg · 60%", rejected: "The photo is not clear. Upload a new one." },
    },
    ar: {
      app: { full: { title: "أضف صوراً أو ملفات", browse: "اختر الملفات" }, compact: { title: "أضف السجل التجاري" } },
      full: { drag: { title: "أفلت الملف لرفعه" }, error: { title: "هذا ملف DOCX", hint: "ارفع ملف PDF أو JPG أو PNG." }, disabled: { title: "تمت إضافة 5 من 5 ملفات", hint: "احذف ملفاً لإضافة آخر." } },
      compact: { default: { title: "أفلت السجل التجاري أو تصفّح", dragTitle: "أفلت السجل التجاري لرفعه", hint: "ملف PDF أو JPG · حتى 10 ميجابايت" }, drag: { title: "أفلت السجل التجاري لرفعه", hint: "ملف PDF أو JPG · حتى 10 ميجابايت" }, error: { title: "هذا ملف DOCX", dragTitle: "أفلت السجل التجاري لرفعه", hint: "ارفع ملف PDF أو JPG." }, disabled: { title: "تمت إضافة السجل التجاري", hint: "احذفه لرفع ملف آخر." } },
      names: { cr: "السجل التجاري", vat: "شهادة ضريبة القيمة المضافة", address: "العنوان الوطني", bank: "خطاب البنك (الآيبان)", owner: "هوية المالك / الإقامة" },
      uploaded: (size) => `${size} ميجابايت · تم الرفع`, added: (n) => `تمت إضافة ${n} من 5 ملفات`, sent: (n) => `تم إرسال ${n} من 5`,
      row: { uploading: "2.1 ميجابايت · بقي 3 ث", uploaded: "2.1 ميجابايت · تم الرفع", failed: "كبير جداً · 14.2 ميجابايت. الحد 10 ميجابايت." },
      approved: (file, size) => `قُبل 12 أكتوبر · ${size} ميجابايت · ${file}`, review: (file, size) => `عادةً خلال يوم عمل · ${size} ميجابايت · ${file}`,
      owner: { required: "حتى 10 ميجابايت · PDF أو JPG أو PNG", uploading: "60% · owner-id.jpg", rejected: "الصورة غير واضحة. ارفع صورة جديدة." },
    },
  };
  const FILES = { cr: ["CR-2346041544.pdf", "2.1"], vat: ["VAT-310245.pdf", "0.8"], address: ["national-address.pdf", "0.6"], bank: ["bank-letter.pdf", "0.4"], owner: ["owner-id.jpg", "1.4"] };

  /* Company documents, the last step before the account opens. Dropzone and File row: all the files in one place.
     Compact: a field for each document. Document slot: the fixed list with the status of each one, Stacked on phones.
     The next step is on when every document is there. Import check: the payroll file, after it is checked. */
  function fileUpload(state) {
    const { part, platform, lang } = state;
    const t = UPLOADS[lang];
    const app = platform !== "web";
    if (part === "stat") {
      const step = { ready: "ready", fix: "report", skipped: "skipped" }[state.value.stat];
      return { platform, key: `${platform}/payroll`, address: "business.hala.com/payroll/upload", screen: examples.upload({ ...view(state, platform), step }), find: `.upl-stat[data-tone="${state.value.stat}"]` };
    }
    /* A finger does not drag files, so the app has no Drag over. */
    const value = app && state.value[part] === "drag" ? "default" : state.value[part];
    const row = (id, extra) => window.createFileRow({ lang, name: FILES[id][0], type: FILES[id][0].split(".")[1], meta: t.uploaded(FILES[id][1]), ...extra });
    const files = (...nodes) => {
      const box = el("div", "aw-files");
      box.append(...nodes);
      return box;
    };
    const step = (nodes, ready) => ({
      platform, key: `${platform}/documents/${part === "row" ? "dropzone" : part}`, address: "business.hala.com/join/documents",
      screen: examples.form("documents", { ...view(state, platform), fields: { ...nodes }, ready }), find: ".aw-target",
    });
    if (part === "compact") {
      const field = (id, ...nodes) => files(el("span", "aw-label", t.names[id]), ...nodes);
      const added = value === "disabled";
      const drop = aim(window.createDropzone({ lang, size: "compact", state: value, ...t.compact[value], ...(app && value === "default" ? t.app.compact : {}) }));
      return step([field("cr", drop, ...(added ? [row("cr")] : [])), field("vat", row("vat")), ...["address", "bank", "owner"].map((id) => field(id, row(id)))], added);
    }
    if (part === "slot") {
      const slot = (id, status, detail) => window.createDocumentSlot({ lang, status, title: t.names[id], layout: app ? "stacked" : state.layout, detail: detail || t[status](...FILES[id]), progress: 60 });
      const sent = ["review", "approved"].includes(value);
      return step([files(
        el("p", "scr-note", t.sent(sent ? 5 : 4)),
        aim(slot("owner", value, t.owner[value])), slot("cr", "approved"), slot("vat", "review"), slot("address", "review"), slot("bank", "approved"),
      )], sent);
    }
    const full = part === "dropzone";
    const all = full && value === "disabled";
    const now = full ? value : "default";
    const drop = window.createDropzone({ lang, state: now, ...(app && now === "default" ? t.app.full : t.full[now]) });
    const first = row("cr", full ? {} : { state: value, meta: t.row[value], progress: 60 });
    const rows = [first, row("vat"), ...(all ? [row("address"), row("bank"), row("owner")] : [])];
    aim(full ? drop : first);
    return step([files(drop, ...(all ? [] : [el("p", "scr-note", t.added(full || value === "uploaded" ? 2 : 1))]), ...rows)], all);
  }

  /* ---------- QR and links ---------- */

  const LINKS = {
    en: { receipt: "Link to this receipt", person: ["Omar Bakr", "OB"], ask: "Can I pay for the lunch order online?", field: "Message", back: "Back", stage: "A chat in another app" },
    ar: { receipt: "رابط هذا الإيصال", person: ["عمر بكر", "ع"], ask: "هل يمكنني دفع طلب الغداء عبر الإنترنت؟", field: "رسالة", back: "رجوع", stage: "A chat in another app" },
  };

  /* QR code, Scan to pay and the card: the page of one payment link. Link chip: under a receipt, with the link of that receipt.
     Link preview: the message that carries the link. It is in another app, so the screen has none of the bars of Hala. */
  function qrLinks(state) {
    const { part, lang } = state;
    const t = LINKS[lang];
    if (part === "chip") {
      const { platform } = state;
      const screen = examples.transfer(view(state, platform));
      const box = el("div", "aw-share");
      box.append(el("p", "scr-note", t.receipt), aim(window.createLinkChip({ lang, slug: "trf-88213", showCopy: state.copy })));
      screen.querySelector(platform === "web" ? ".sc-done" : ".scr-content").append(box);
      return { platform, key: `${platform}/done`, address: "business.hala.com/transfers/TRF-88213", screen, find: ".aw-target" };
    }
    if (part === "preview") {
      const platform = onPhone(state.platform);
      const bar = el("div", "aw-chat-bar");
      bar.append(window.createButton({ label: t.back, icon: platform === "ios" ? "previous" : "back", iconOnly: true, variant: "ghost", size: "sm" }), window.createAvatar({ initials: t.person[1], tone: 1 }), el("strong", "", t.person[0]));
      const bubble = window.halaLinkChat(lang);
      const chat = el("div", "aw-chat");
      chat.append(el("p", "aw-chat-text", t.ask), bubble);
      const field = el("div", "aw-chat-field");
      field.append(el("span", "", t.field));
      const screen = screens.phone({ ...view(state, platform), top: bar, body: [chat], footer: [field] });
      return { platform, name: t.stage, key: `${platform}/chat`, screen, find: ".qr-preview" };
    }
    const { platform } = state;
    const at = { platform, key: `${platform}/link`, address: "business.hala.com/invoicing/links/khamis-64" };
    if (part === "scan") return { ...at, key: `${platform}/scan`, screen: examples.paymentLink({ ...view(state, platform), scan: window.createScanToPay({ lang, light: state.pos, ...window.halaSample.payLink[lang] }) }), find: ".qr-scan" };
    const code = window.createQrCode({ data: "https://hala.link/khamis-64", size: state.size, logo: state.logo, light: state.pos, lang });
    return { ...at, screen: examples.paymentLink({ ...view(state, platform), ...(part === "qr" ? { code } : {}) }), find: part === "qr" ? ".qr-code" : ".qr-card" };
  }

  screens.atWork = {
    button, "button-groups": buttonGroups,
    card: bankCard,
    "payment-cards": paymentCards,
    amounts,
    "command-menu": commandMenu,
    overlays,
    tabs,
    "qr-links": qrLinks,
    "file-upload": fileUpload,
    inputs, textarea, dropdown, "date-pickers": datePickers, "time-picker": timePicker, "money-entry": moneyEntry,
    messages: MESSAGES.en, navigation, "balance-receipts": balance, feedback, loading, "icon-tiles": iconTiles,
    "data-tables": dataTables, filters, pagination, badges, avatars, "empty-states": emptyStates, dividers,
    "confirm-auth": confirmAuth, breadcrumbs, progress,
    selection, lists, accordions,
  };
})();
