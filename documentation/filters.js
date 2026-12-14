(function () {
  const page = document.querySelector('[data-page="filters"]');
  if (!page || !window.createFilterPill || !window.halaSpecimens) return;
  const { el, lines } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-filters="${name}"]`);
  const label = (name, note) => {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  };
  const card = (className, ...nodes) => {
    const node = el("div", className ? `flt-surface ${className}` : "flt-surface");
    node.append(...nodes);
    return node;
  };
  const group = (title, rows) => {
    const node = el("div", "flt-group-spec");
    node.append(el("h3", "flt-sub", title), lines(rows));
    return node;
  };

  /* Specimens don't take focus or join the tab order. */
  function still(node) {
    node.querySelectorAll("button, input").forEach((control) => { control.tabIndex = -1; });
    return node;
  }

  const bar = (options) => card("flt-wide", createTransactionFilters(options));

  const pill = (options) => createFilterPill(options);

  function build() {
    mount("bar").append(bar({}));

    mount("bar-states").append(lines([
      [label("Default"), still(bar({ preset: "default" }))],
      [label("Applied", "One tag per value, Clear all and the result count"), still(bar({ preset: "applied" }))],
      [label("No results", "Always a way out"), still(bar({ preset: "empty" }))],
      [label("Arabic"), still(bar({ preset: "applied", lang: "ar" }))],
    ]));

    mount("pills").append(lines([
      [label("Default", "No value set"), pill({})],
      [label("Hover", "Web only"), pill({ state: "hover" })],
      [label("Open", "Popover showing"), pill({ state: "open" })],
      [label("Applied one", "The value is in the label, × clears it"), pill({ state: "applied", label: "Status: Settled" })],
      [label("Applied many", "A count"), pill({ state: "count", label: "Status", count: 2 })],
      [label("Disabled", "Not available for this view"), pill({ state: "disabled" })],
      [label("Arabic"), pill({ lang: "ar" }), pill({ lang: "ar", state: "applied", label: "الحالة: مُسدَّد" }), pill({ lang: "ar", state: "count", count: 2 })],
    ]));

    mount("popovers").append(
      group("Multi-select popover", [
        [label("English"), createBranchMenu()],
        [label("Arabic"), createBranchMenu({ lang: "ar" })],
      ]),
      group("Amount range popover", [
        [label("English"), createAmountMenu()],
        [label("Arabic"), createAmountMenu({ lang: "ar" })],
      ]),
      group("Quick filters", [
        [label("English", "For the one or two filters people use most"), createQuickFilters()],
        [label("Arabic"), createQuickFilters({ lang: "ar" })],
      ]),
    );

    mount("applied").append(lines([
      [label("English"), card("flt-wide", createAppliedFilters())],
      [label("Arabic"), card("flt-wide", createAppliedFilters({ lang: "ar" }))],
    ]));

    mount("drawer").append(lines([
      [label("English"), createFilterDrawer()],
      [label("Arabic"), createFilterDrawer({ lang: "ar" })],
    ]));

    mount("chart").append(
      group("Chart filter header", [
        [label("English"), card("flt-mid", createSalesFilters())],
        [label("Arabic"), card("flt-mid", createSalesFilters({ lang: "ar" }))],
      ]),
      group("Card list filter", [
        [label("English"), card("flt-mid", createCardFilters())],
        [label("Arabic"), card("flt-mid", createCardFilters({ lang: "ar" }))],
      ]),
    );

    mount("mobile-parts").append(
      group("Mobile filter row", [
        [label("Default"), card("flt-narrow", createFilterRow())],
        [label("Applied", "The filter button turns ink, with the number of filters set"), card("flt-narrow", createFilterRow({ applied: true }))],
        [label("Arabic"), card("flt-narrow", createFilterRow({ lang: "ar" }))],
      ]),
      group("Filter sheet", [
        [label("Results"), card("flt-sheet-card", createFilterSheet())],
        [label("No results", "The button is disabled and says so"), card("flt-sheet-card", createFilterSheet({ results: false }))],
        [label("Arabic"), card("flt-sheet-card", createFilterSheet({ lang: "ar" }))],
      ]),
    );
  }

  /* Phones are built from the studio blocks, which load after this script. */
  const modes = { platform: "ios", theme: "light" };
  const scroll = document.querySelector(".docs-scroll");
  if (scroll?.dataset.platform === "android") modes.platform = "android";
  if (scroll?.dataset.theme) modes.theme = scroll.dataset.theme;

  function phone({ sheet = false, lang = "en", platform, theme }) {
    /* Money in: a list that fits the screen, every row in full. */
    const node = createActivityFilters({ lang, sheet, type: "Money in" });
    const frame = window.halaStudio.device({ lang, platform, theme }, null, () => ({ title: lang === "ar" ? "النشاط" : "Activity", node }));
    frame.querySelector(".studio-body").classList.add("flt-phone-body");
    return frame;
  }
  window.halaFiltersPhone = phone;

  const painters = [];
  function host(options) {
    const node = el("div", "flt-phone");
    painters.push(() => node.replaceChildren(phone({ ...options, ...modes })));
    return node;
  }

  function buildPhones() {
    mount("mobile").append(lines([
      [label("List", "Try the chips and the filter button"), host({})],
      [label("Sheet", "Choices apply with one button"), host({ sheet: true })],
      [label("Arabic"), host({ lang: "ar" }), host({ lang: "ar", sheet: true })],
    ]));
    painters.forEach((paint) => paint());
  }

  const areas = [
    ["Transactions", [["Date", true], ["Status", true], ["Method", true], ["Type", false], ["Branch", false], ["Card", false], ["Amount", false]]],
    ["POS sales chart", [["Period", true], ["Compare", true], ["Channel", true], ["Branch", false], ["Terminal", false]]],
    ["Cards", [["Status", true], ["Holder", true], ["Type", false], ["Team", false]]],
    ["Transfers", [["Status", true], ["Date", true], ["Beneficiary", false], ["Amount", false]]],
    ["Payroll", [["Month", true], ["Department", false], ["Status", false]]],
  ];

  function buildAreas() {
    mount("areas").append(lines(areas.map(([name, filters]) => {
      const row = el("div", "flt-area-row");
      filters.forEach(([text, primary]) => {
        const chipNode = el("span", "flt-area-chip", text);
        if (primary) chipNode.dataset.primary = "true";
        row.append(chipNode);
      });
      return [label(name), row];
    })));
  }

  /* Every script has run by then: tabs, empty states and lists are used here. */
  function ready() {
    build();
    buildAreas();
    buildPhones();
  }
  if (window.halaStudio) ready();
  else window.addEventListener("DOMContentLoaded", ready);

  document.addEventListener("docs:modes", (event) => {
    modes.platform = event.detail.platform === "android" ? "android" : "ios";
    modes.theme = event.detail.theme;
    painters.forEach((paint) => paint());
  });
})();
