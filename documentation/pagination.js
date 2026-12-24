(function () {
  const page = document.querySelector('[data-page="pagination"]');
  if (!page || !window.createPagination) return;
  const { el, lines, matrix, rtl } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-pgz="${name}"]`);
  const label = (name, note) => {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  };
  const wide = (...nodes) => {
    const box = el("div", "pgz-wide");
    box.append(...nodes);
    return box;
  };

  /* A table pagination that moves when it is used. */
  function live(options) {
    const host = el("div", "pgz-wide");
    const state = { page: options.page || 5, size: options.size || 10, total: options.total || 248 };
    function paint() {
      host.replaceChildren(createPagination({
        ...options,
        page: state.page,
        size: state.size,
        total: state.total,
        pages: Math.ceil(state.total / state.size),
        onPage: (next) => { state.page = next; paint(); },
        /* Keep the first visible row in view when rows per page changes. */
        onSize: (size) => { state.page = Math.floor(((state.page - 1) * state.size) / size) + 1; state.size = size; paint(); },
      }));
    }
    paint();
    return host;
  }

  mount("table").append(live({}));

  const PAGE_STATES = { Default: "default", Hover: "hover", Current: "current", Focus: "focus", Gap: "gap" };
  const numbers = matrix(Object.keys(PAGE_STATES), [["Page button", ""]], (column) => createPageButton({ number: 5, state: PAGE_STATES[column] }));
  const ARROW_STATES = { Default: "default", Hover: "hover", Focus: "focus", Disabled: "disabled" };
  const arrows = matrix(Object.keys(ARROW_STATES), [["Previous", "previous"], ["Next", "next"], ["Arabic · Previous", "previous:ar"], ["Arabic · Next", "next:ar"]], (column, value) => {
    const [direction, lang] = value.split(":");
    const node = createPageArrow({ direction, lang, state: ARROW_STATES[column] });
    return lang ? rtl(node) : node;
  });
  const meaning = (name, text) => [label(name), el("p", "pgz-meaning", text)];
  mount("states").append(numbers, arrows, lines([
    meaning("Default", "A page number is plain text. An arrow has a border, so it looks clickable."),
    meaning("Hover", "Web only. A light fill shows that a click opens the page."),
    meaning("Current", "The page that is open. An ink pill, and only one at a time."),
    meaning("Focus", "Keyboard only. A 2 px green ring with a 4 px gap."),
    meaning("Gap", "Pages that are not shown. It is not clickable."),
    meaning("Disabled", "An arrow on the first or last page. It fades to 45% and stays in place."),
  ]));

  mount("responsive").append(lines([
    [label("Full", "Range, numbers and rows per page"), live({ layout: "full" })],
    [label("Medium", "No rows per page"), live({ layout: "medium" })],
    [label("Compact", "Range and arrows"), live({ layout: "compact" })],
  ]));

  function stepper(lang) {
    const host = el("div", "pgz-card-width");
    let item = 1;
    const paint = () => host.replaceChildren(createPagination({ kind: "step", lang, page: item, pages: 248, total: 248, size: 1, onPage: (next) => { item = next; paint(); host.querySelector(".button:not(:disabled)")?.focus(); } }));
    paint();
    return host;
  }
  const narrow = (node) => {
    const box = el("div", "pgz-card-width");
    box.append(node);
    return box;
  };
  mount("variants").append(lines([
    [label("Card pager", "Small lists in a card or drawer"), narrow(createPagination({ kind: "card", page: 1, size: 4, total: 12, pages: 3 }))],
    [label("Previous / next", "Detail views. J / K or ← / →"), stepper("en")],
    [label("Load more", "Short feeds"), narrow(createPagination({ kind: "more", label: "Show 3 more", page: 1, size: 4, total: 12, pages: 3 }))],
  ]));

  const dots = (options) => createPagination({ kind: "dots", page: 2, pages: 4, ...options });
  mount("dots").append(lines([
    [label("Brand", "Onboarding and content carousels"), dots({})],
    [label("Neutral", "Under payment cards"), dots({ tone: "neutral" })],
    [label("3 and 5 items"), dots({ pages: 3, page: 1 }), dots({ pages: 5, page: 3 })],
    [label("Arabic", "The first page is on the right"), rtl(dots({ lang: "ar" }), dots({ lang: "ar", tone: "neutral" }))],
  ]));

  const end = (state, lang) => narrow(createListEnd({ state, lang }));
  mount("ends").append(lines([
    [label("Loading", "Loading the next batch"), end("loading")],
    [label("Failed", "Try again sits in place"), end("failed")],
    [label("End", "Start of the account"), end("end")],
    [label("Filtered", "No more results"), end("filtered")],
  ]));

  const phone = el("div", "pgz-phone");
  const head = el("div", "pgz-phone-head");
  head.append(el("strong", "type-title", "Activity"), el("span", "pgz-total", "20 of 100"));
  phone.append(head, window.createList({
    divided: true,
    items: [["Al Baik · Olaya", 86.25], ["Panda", -105.7], ["Danube", -199.4], ["STC Pay top-up", -300], ["Kudu", -386.8]]
      .map(([title, amount]) => window.createTransactionRow({ merchant: title, detail: "15 Oct", amount: Math.abs(amount), flow: amount > 0 ? "in" : "out" })),
  }), createListEnd({ state: "loading" }));
  mount("mobile").append(lines([[label("Infinite scroll", "Batch of 20 rows. After 2 screens, “Back to top” appears."), phone]]));

  mount("arabic").append(lines([
    [label("Table"), rtl(wide(createPagination({ kind: "table", page: 5, pages: 25, total: 248, size: 10, lang: "ar", layout: "full" })))],
    [label("Medium"), rtl(wide(createPagination({ kind: "table", page: 5, pages: 25, total: 248, size: 10, lang: "ar", layout: "medium" })))],
    [label("Card pager"), rtl(narrow(createPagination({ kind: "card", page: 1, size: 4, total: 12, pages: 3, lang: "ar" })))],
    [label("Previous / next"), rtl(stepper("ar"))],
    [label("Compact"), rtl(narrow(createPagination({ kind: "table", page: 5, pages: 25, total: 248, size: 10, lang: "ar", layout: "compact" })))],
    [label("Load more"), rtl(narrow(createPagination({ kind: "more", label: "عرض 3 أخرى", page: 1, size: 4, total: 12, pages: 3, lang: "ar" })))],
    [label("Loading"), rtl(end("loading", "ar"))],
    [label("Failed"), rtl(end("failed", "ar"))],
    [label("End"), rtl(end("end", "ar"))],
    [label("Filtered"), rtl(end("filtered", "ar"))],
  ]));
})();
