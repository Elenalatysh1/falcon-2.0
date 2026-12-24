(function () {
  const page = document.querySelector('[data-page="empty-states"]');
  if (!page || !window.createEmptyAnatomy) return;

  function mount(name) {
    return page.querySelector(`[data-empty="${name}"]`);
  }

  const { el, lines, rtl } = window.halaSpecimens;
  const card = (node) => {
    const box = el("div", "es-box");
    box.append(node);
    return box;
  };

  mount("anatomy").append(createEmptyAnatomy());
  mount("sizes").append(lines([
    ["Inline", card(createEmptyState())],
    ["Page", card(createEmptyState({ size: "page" }))],
    ["Without icon", card(createEmptyState({ showIcon: false }))],
    ["Without action", card(createEmptyState({ showAction: false }))],
    ["Arabic inline", rtl(card(createEmptyState({ lang: "ar" })))],
    ["Arabic page", rtl(card(createEmptyState({ lang: "ar", size: "page", icon: "credit-card", title: "لا بطاقات بعد", body: "اطلب بطاقة افتراضية للبدء في الإنفاق.", action: "طلب بطاقة" })))],
  ]));
  /* The same group in Arabic, under the English one. */
  const inArabic = (node) => {
    const list = lines([["Arabic", rtl(node)]]);
    list.classList.add("es-arabic");
    return list;
  };
  mount("charts").append(createEmptyCharts(), inArabic(createChartCard({ platform: "web", state: "empty", lang: "ar" })));
  mount("tables").append(createEmptyTable(), inArabic(createDataTable({ lang: "ar", state: "empty", filters: false })));
  mount("widgets").append(createEmptyWidgets(), inArabic(createEmptyWidgets({ lang: "ar" })));
  mount("pages").append(createEmptyPages(), inArabic(createEmptyPages({ lang: "ar" })));
  mount("writing").append(createEmptyWriting(), inArabic(createEmptyWriting({ lang: "ar" })));

  /* ---------- Phones: whole screens, English on iOS and Arabic on Android ---------- */

  const PHONE = {
    en: {
      activity: "Activity", cards: "Cards", search: "Search transactions", clear: "Clear search", query: "Nour Tradng", offline: "You're offline", offlineNote: "Showing data from 10:42.",
      first: ["Your account is ready", "Add money or share your IBAN to receive your first payment.", "Add money"],
      none: ["No matches for “Nour Tradng”", "Check the spelling or search by IBAN or amount.", "Clear search"],
      error: ["Couldn't load activity", "Your money is safe. Pull down or tap to try again.", "Try again"],
      freeze: ["Can't freeze cards offline", "Card controls need a connection. Your cards keep their last settings.", "Open settings"],
    },
    ar: {
      activity: "النشاط", cards: "البطاقات", search: "ابحث في العمليات", clear: "مسح البحث", query: "نور للتجاره", offline: "أنت غير متصل", offlineNote: "نعرض البيانات كما كانت عند 10:42.",
      first: ["حسابك جاهز", "أضف أموالاً أو شارك الآيبان لاستلام أول دفعة.", "إضافة أموال"],
      none: ["لا نتائج باسم «نور للتجاره»", "تحقق من الكتابة أو ابحث بالآيبان أو المبلغ.", "مسح البحث"],
      error: ["تعذّر تحميل النشاط", "أموالك في أمان. اسحب للأسفل أو اضغط لإعادة المحاولة.", "أعد المحاولة"],
      freeze: ["لا يمكن تجميد البطاقات دون اتصال", "يحتاج التحكم بالبطاقات إلى اتصال. تبقى بطاقاتك على آخر إعداداتها.", "فتح الإعدادات"],
    },
  };

  /* The Page size in the middle of the room that the screen leaves. */
  const whole = (lang, [title, body, action], options) => {
    const room = el("div", "es-room");
    room.append(createEmptyState({ lang, size: "page", title, body, action, ...options }));
    return room;
  };

  /* The search field with its clear button. Both clear buttons bring the list back. */
  function search(lang) {
    const t = PHONE[lang];
    const field = createInput({ type: "search", size: "md", placeholder: t.search, leadingIcon: "search", value: t.query });
    const clear = el("button", "input-clear");
    clear.type = "button";
    clear.setAttribute("aria-label", t.clear);
    const cross = halaIcons.createElement(halaIcons.icons.X);
    cross.classList.add("hala-icon");
    cross.dataset.size = "badge";
    clear.append(cross);
    field.querySelector(".input-box").append(clear);
    const result = whole(lang, t.none, { icon: "search-x", onAction: reset });
    function reset() {
      const input = field.querySelector("input");
      input.value = "";
      clear.hidden = true;
      const rows = el("section", "scr-card");
      rows.dataset.kind = "list";
      rows.append(halaDayList(lang === "ar"));
      result.replaceWith(rows);
      input.focus({ preventScroll: true });
    }
    clear.addEventListener("click", reset);
    return [field, result];
  }

  const SCREENS = [
    ["First use · home", (view) => halaScreens.noCounts(halaScreens.examples.home({ ...view, state: "empty", show: { activity: [whole(view.lang, PHONE[view.lang].first, { icon: "plus" })] } }))],
    ["No results · search", (view) => halaScreens.phone({ ...view, background: "primary", tabs: "home", bar: { type: "large", title: PHONE[view.lang].activity }, body: search(view.lang) })],
    ["Error · list", (view) => halaScreens.phone({ ...view, background: "primary", tabs: "home", bar: { type: "large", title: PHONE[view.lang].activity }, body: [whole(view.lang, PHONE[view.lang].error, { icon: "circle-alert", tone: "error" })] })],
    ["Offline · cards", (view) => {
      const t = PHONE[view.lang];
      const note = createFeedback({ kind: "alert", tone: "info", title: t.offline, description: t.offlineNote });
      return halaScreens.phone({ ...view, background: "primary", tabs: "cards", bar: { type: "standard", title: t.cards }, body: [note, whole(view.lang, t.freeze, { icon: "wifi-off", tone: "info" })] });
    }],
  ];

  /* The screens load after this file. */
  document.addEventListener("DOMContentLoaded", () => {
    const paint = (theme) => mount("mobile").replaceChildren(lines(SCREENS.map(([name, draw]) => [name, draw({ lang: "en", platform: "ios", theme }), draw({ lang: "ar", platform: "android", theme })])));
    paint(document.querySelector(".docs-scroll").dataset.theme);
    document.addEventListener("docs:modes", (event) => paint(event.detail.theme));
  });
})();
