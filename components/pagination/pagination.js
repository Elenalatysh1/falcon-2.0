/**
 * Pagination. Load vendor/hala-icons.js, button.js, button-groups.js and loading.js.
 *
 * createPagination({ kind, page, pages, total, size, sizes, layout, lang, onPage, onSize, onMore })
 *   kind: "table" | "card" | "step" | "more" | "dots"
 *   layout (table): "full" | "medium" | "compact"; follows the width when left out.
 *   tone (dots): "brand" | "neutral"
 * createPageButton({ number, state })   state: default | hover | current | focus | gap
 * createPageArrow({ direction, state, lang })   direction: previous | next
 * createListEnd({ state, message, lang, onRetry, onClear })
 *   state: "loading" | "failed" | "end" | "filtered"
 */
(function () {
  const MAX_SLOTS = 7;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function glyph(name) {
    const set = window.halaIcons;
    const key = name.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
    if (!set || !set.icons[key]) return null;
    const svg = set.createElement(set.icons[key]);
    svg.classList.add("hala-icon");
    svg.dataset.mirror = "true";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  const COPY = {
    en: {
      of: (total) => `of ${total}`,
      perPage: "Rows per page",
      prev: "Previous",
      next: "Next",
      newer: "Newer",
      older: "Older",
      more: "Load more",
      nav: "Pagination",
      page: (n) => `Page ${n}`,
      pages: "Pages",
      loading: "Loading more",
      failed: "Couldn’t load more.",
      retry: "Try again",
      end: "You’ve reached the start of your account",
      filtered: "No more results for these filters",
      clear: "Clear filters",
    },
    ar: {
      of: (total) => `من ${total}`,
      perPage: "لكل صفحة",
      prev: "السابق",
      next: "التالي",
      newer: "الأحدث",
      older: "الأقدم",
      more: "تحميل المزيد",
      nav: "التنقل بين الصفحات",
      page: (n) => `صفحة ${n}`,
      pages: "الصفحات",
      loading: "جارٍ تحميل المزيد",
      failed: "تعذّر تحميل المزيد.",
      retry: "أعد المحاولة",
      end: "وصلت إلى بداية حسابك",
      filtered: "لا مزيد من النتائج لهذه الفلاتر",
      clear: "مسح الفلاتر",
    },
  };

  const copyFor = (lang) => COPY[lang === "ar" ? "ar" : "en"];

  function createPageButton({ number, state, lang, onClick } = {}) {
    if (state === "gap") {
      const gap = el("span", "pgz-gap", "…");
      gap.setAttribute("aria-hidden", "true");
      return gap;
    }
    const button = el("button", "pgz-page", String(number));
    button.type = "button";
    button.setAttribute("aria-label", copyFor(lang).page(number));
    if (state === "current") button.setAttribute("aria-current", "page");
    else if (state && state !== "default") button.dataset.state = state;
    if (onClick) button.addEventListener("click", onClick);
    return button;
  }

  function createPageArrow({ direction = "next", state, lang, onClick } = {}) {
    const copy = copyFor(lang);
    const button = el("button", "pgz-arrow");
    button.type = "button";
    button.setAttribute("aria-label", direction === "previous" ? copy.prev : copy.next);
    if (state === "disabled") button.disabled = true;
    else if (state && state !== "default") button.dataset.state = state;
    const icon = glyph(direction === "previous" ? "chevron-left" : "chevron-right");
    if (icon) button.append(icon);
    if (onClick) button.addEventListener("click", onClick);
    return button;
  }

  /* Page numbers in at most seven slots, gaps included. */
  function slots(page, pages, compact) {
    if (compact) {
      if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1);
      if (page <= 2) return [1, 2, 3, "gap", pages];
      if (page >= pages - 1) return [1, "gap", pages - 2, pages - 1, pages];
      return [1, "gap", page, "gap", pages];
    }
    if (pages <= MAX_SLOTS) return Array.from({ length: pages }, (_, i) => i + 1);
    if (page <= 4) return [1, 2, 3, 4, 5, "gap", pages];
    if (page >= pages - 3) return [1, "gap", pages - 4, pages - 3, pages - 2, pages - 1, pages];
    return [1, "gap", page - 1, page, page + 1, "gap", pages];
  }

  function range(start, end, total, lang) {
    const node = el("span", "pgz-range");
    const shown = el("bdi", "pgz-shown", `${start}–${end}`);
    shown.dir = "ltr";
    node.append(shown);
    if (total != null) node.append(el("span", "pgz-total", copyFor(lang).of(total)));
    return node;
  }

  function createPagination(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const copy = COPY[lang];
    const kind = options.kind || "table";
    const page = options.page || 1;
    const pages = Math.max(1, options.pages || 1);
    const size = options.size || 10;
    const total = options.total || pages * size;
    const start = (page - 1) * size + 1;
    const end = Math.min(page * size, total);
    const go = (next) => (options.onPage ? () => options.onPage(next) : null);
    const arrow = (direction) => createPageArrow({
      direction,
      lang,
      state: (direction === "previous" ? page <= 1 : page >= pages) ? "disabled" : "",
      onClick: go(direction === "previous" ? page - 1 : page + 1),
    });
    const withDir = (node) => {
      node.lang = lang;
      node.dir = lang === "ar" ? "rtl" : "ltr";
      return node;
    };

    if (kind === "dots") {
      const nav = el("nav", "pgz-dots");
      nav.dataset.tone = options.tone || "brand";
      nav.setAttribute("aria-label", copy.pages);
      for (let index = 1; index <= pages; index += 1) {
        const dot = el("button", "pgz-dot");
        dot.type = "button";
        if (index === page) dot.setAttribute("aria-current", "page");
        dot.setAttribute("aria-label", copy.page(index));
        if (options.onPage) dot.addEventListener("click", go(index));
        nav.append(dot);
      }
      return withDir(nav);
    }

    if (kind === "step") {
      const nav = el("nav", "pgz-step");
      nav.setAttribute("aria-label", copy.nav);
      const newer = createButton({ label: copy.newer, variant: "secondary", size: "sm", icon: "chevron-left" });
      const older = createButton({ label: copy.older, variant: "secondary", size: "sm", icon: "chevron-right", iconPosition: "trailing" });
      newer.querySelector(".hala-icon")?.setAttribute("data-mirror", "true");
      older.querySelector(".hala-icon")?.setAttribute("data-mirror", "true");
      newer.disabled = page <= 1;
      older.disabled = page >= pages;
      if (options.onPage) {
        newer.addEventListener("click", go(page - 1));
        older.addEventListener("click", go(page + 1));
        /* J / K or the arrow keys move one item while the control has focus. */
        nav.addEventListener("keydown", (event) => {
          const forward = lang === "ar" ? "ArrowLeft" : "ArrowRight";
          const back = lang === "ar" ? "ArrowRight" : "ArrowLeft";
          if ((event.key === "j" || event.key === forward) && page < pages) options.onPage(page + 1);
          if ((event.key === "k" || event.key === back) && page > 1) options.onPage(page - 1);
        });
      }
      const position = el("span", "pgz-position");
      position.append(el("span", "pgz-current", String(page)), el("span", "pgz-total", copy.of("").trim()), el("span", "pgz-figure", String(total)));
      nav.append(newer, position, older);
      return withDir(nav);
    }

    if (kind === "more") {
      const wrap = el("div", "pgz-more");
      const button = createButton({ label: options.label || copy.more, variant: "secondary", size: "md" });
      if (options.onMore) button.addEventListener("click", options.onMore);
      wrap.append(button, range(1, end, total, lang));
      return withDir(wrap);
    }

    if (kind === "card") {
      const nav = el("nav", "pgz-pager");
      nav.setAttribute("aria-label", copy.nav);
      const arrows = el("div", "pgz-pages");
      arrows.append(arrow("previous"), arrow("next"));
      nav.append(range(start, end, total, lang), arrows);
      return withDir(nav);
    }

    const box = el("div", "pgz-box");
    const nav = el("nav", "pgz-table");
    nav.setAttribute("aria-label", copy.nav);
    if (options.layout) nav.dataset.layout = options.layout;
    nav.append(range(start, end, total, lang));
    const pagesRow = el("div", "pgz-pages");
    pagesRow.append(arrow("previous"));
    const numbers = (list, className) => {
      const group = el("div", `pgz-numbers ${className}`);
      list.forEach((value) => {
        group.append(value === "gap"
          ? createPageButton({ state: "gap" })
          : createPageButton({ number: value, lang, state: value === page ? "current" : "", onClick: go(value) }));
      });
      return group;
    };
    const count = el("bdi", "pgz-count", `${page} / ${pages}`);
    count.dir = "ltr";
    pagesRow.append(numbers(slots(page, pages), "pgz-numbers-full"), numbers(slots(page, pages, true), "pgz-numbers-medium"), count, arrow("next"));
    nav.append(pagesRow);
    const sizes = el("div", "pgz-sizes");
    sizes.append(el("span", "", copy.perPage), createButtonGroup({
      kind: "segment",
      size: "sm",
      label: copy.perPage,
      options: (options.sizes || [10, 25, 50]).map((value) => ({ value: String(value), label: String(value) })),
      value: String(size),
      onChange: options.onSize ? (value) => options.onSize(Number(value)) : undefined,
    }));
    nav.append(sizes);
    box.append(nav);
    return withDir(box);
  }

  function createListEnd(options = {}) {
    const lang = options.lang === "ar" ? "ar" : "en";
    const copy = COPY[lang];
    const state = options.state || "end";
    const node = el("div", "pgz-end");
    node.dataset.state = state;
    node.lang = lang;
    node.dir = lang === "ar" ? "rtl" : "ltr";
    node.setAttribute("role", state === "failed" ? "alert" : "status");
    if (state === "loading") {
      node.setAttribute("aria-label", copy.loading);
      for (let i = 0; i < 3; i += 1) node.append(createSkeleton({ shape: "list-row" }));
      return node;
    }
    node.append(el("p", "", options.message || copy[state]));
    const action = state === "failed" ? [copy.retry, options.onRetry] : state === "filtered" ? [copy.clear, options.onClear] : null;
    if (action) {
      const button = createButton({ label: action[0], variant: "secondary", size: "xs" });
      if (action[1]) button.addEventListener("click", action[1]);
      node.append(button);
    }
    return node;
  }

  window.createPagination = createPagination;
  window.createPageButton = createPageButton;
  window.createPageArrow = createPageArrow;
  window.createListEnd = createListEnd;
})();
