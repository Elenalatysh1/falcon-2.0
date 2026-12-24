/* Figma vs Code. The open differences are kept by hand in this file: change a row when a difference is fixed.
   The Names tab is read from the "Names in Figma" tables on the component pages, so load this after them. */
(function () {
  const studio = window.halaStudio;
  const shared = window.halaPatterns;
  if (!studio || !shared || !document.querySelector('[data-page="figma-vs-code"]')) return;
  const { build, table, section, lightReset } = studio;
  const { el, badge, group, withId, rows } = shared;

  const link = (text, target) => {
    const node = el("a", "gs-link", text);
    node.href = target;
    return node;
  };
  const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;

  /* ---------- Open differences ---------- */

  const WHO = { code: ["Code", "info"], figma: ["Figma", "scheduled"], decision: ["Design decision", "pending"] };

  /* part, page, in Figma, in the code, who */
  const OPEN = [
    ["Fonts", "typography", "Hala DS Font and Hala Mono", "IBM Plex stands in until the font files arrive", "code"],
    ["Letters on keypad keys", "money-entry", "11 on a 16 line, spacing 1.5", "11 on a 14 line, spacing 1.32", "code"],
    ["Counter on an avatar", "avatars", "20, with a ring of 2", "16, with a ring of 2", "code"],
    ["Cards inside a wallet", "payment-cards", "The new card art", "Older pictures", "code"],
    ["iOS and Android", "how-to-use/how-names", "Drawn for both platforms", "Suggested code on each page, no package yet", "code"],
    ["Words in a list that loads more", "pagination", "Avatar 36, bars 10", "Avatar 38, bars 12 and 10", "code"],
    ["Chart card, web header", "charts", "40 and 36 high, Compare as a chip after the series", "36 and 32 high, Compare beside the range", "code"],
    ["Number on a card, type", "payment-cards", "Hala DS Font Regular 15, spacing 1.5", "Mono 15", "code"],
    ["Riyal sign of a receipt total", "balance-receipts", "34", "26", "code"],
    ["Loading rows, order", "data-tables", "Checkbox, date, merchant, method, status, amount", "The merchant before the date", "code"],
    ["Filters, no result message", "filters", "Padding 40 and 24, gap 8", "Padding 24, gap 12", "code"],
    ["Product card, corners and width", "lists", "No corners in a row, a card 165 wide", "Corners of 12, a card 168 wide", "code"],
    ["Product card, not available", "lists", "Picture at 48%", "Picture at 45%", "code"],
    ["LinkedIn icon", "icons", "Not in the library", "Drawn from Lucide, for the web footer", "figma"],
    ["Text on the Space board", "space", "Six phone sizes show a CSS name", "The phone sizes are native only, with no CSS variable", "figma"],
    ["Table rows in Arabic", "data-tables", "Latin letters in the avatar", "One Arabic letter", "figma"],
    ["More filters drawer in Dark", "filters", "The light shadow", "The dark shadow, like Drawer", "figma"],
    ["Notification in Arabic", "feedback", "Two letters in the avatar", "One Arabic letter", "figma"],
    ["Icon tile in an Empty state", "empty-states", "Neutral only", "Red, amber or blue when the state is a problem", "decision"],
    ["Green glow behind a flow", "workflows", "Blurred shapes", "The Gradient/Haze style", "figma"],
    ["Text on a filled alert", "feedback", "White at 88%", "White at 100%, so Warning reads at 4.5 : 1", "decision"],
    ["Scopes in the command menu", "command-menu", "Transactions, People, Cards and Documents", "The same four and Actions", "decision"],
    ["Low bottom sheet", "overlays", "No close button", "A close button in the header", "decision"],
    ["Focus on a table row", "data-tables", "A ring of 2 round the row", "The ring is on the checkbox and on the row menu", "decision"],
    ["Empty table", "data-tables", "No button", "Clear filters, when the table works", "decision"],
    ["Day name in Opening hours", "time-picker", "120 wide", "140 wide, so “Thursday · today” fits", "decision"],
    ["Note in a dialog", "confirm-auth", "88 high", "As high as its text, about 94", "decision"],
    ["Foot of a multi-select", "dropdown", "29 high, with Clear all at 20", "53 high, with a tap area of 44", "decision"],
  ];
  const countOf = (who) => OPEN.filter((row) => row[4] === who).length;

  function open() {
    const block = withId("fvc-open", section("Open differences", "Each one has an owner. Everything not listed here should match."));
    const host = el("div");
    const count = el("p", "gs-count");
    count.setAttribute("role", "status");
    const show = (who) => {
      const seen = OPEN.filter((row) => who === "all" || row[4] === who);
      count.textContent = plural(seen.length, "difference", "differences");
      host.replaceChildren(table(["Part", "In Figma", "In the code", "Who fixes it"], seen.map(([part, page, figma, code, owner]) => [
        link(part, `#${page}`), figma, code, badge({ label: WHO[owner][0], tone: WHO[owner][1] }),
      ])));
    };
    const filter = group({
      kind: "choice", size: "sm", label: "Who fixes it", value: "all",
      options: [["all", "All"], ["code", "Code"], ["figma", "Figma"], ["decision", "Design decision"]].filter(([value]) => value === "all" || countOf(value)).map(([value, label]) => ({ value, label })),
      onChange: show,
    });
    const bar = el("div", "gs-filter");
    bar.append(filter, count);
    block.append(bar, host);
    show("all");
    return block;
  }

  /* ---------- Only on one side ---------- */

  const ONLY_FIGMA = [
    ["App shell", "One component with slots. The code has its bars as separate functions", "navigation"],
    ["Page header, Action bar, Card grid", "Drawn in the example screens here, with no function yet", "fintech"],
    ["Selection card", "A large choice with a picture or an icon", "selection"],
    ["Plan card", "A plan with its price", "selection"],
    ["Image card", "A picture with a title", "payment-cards"],
    ["Keypad, Style = POS", "The keypad on a payment terminal", "money-entry"],
    ["Amount entry, Caption", "Your own text under the amount. The code always says Available", "money-entry"],
  ];
  const ONLY_CODE = [
    ["Cash flow chart, balance line, spark rows and category meter", "createCashFlowChart and its neighbours", "charts"],
    ["Tip on a bar with In, Out and Net", "createBarChart", "charts"],
    ["Loading dots", "createLoadingIndicators", "loading"],
    ["Message box with bubbles", "createSupportComposer", "textarea"],
    ["Text area, Hover and Read only", "createTextArea", "textarea"],
    ["Currency as letters, for other systems", "createAmount", "amounts"],
  ];

  function onlyFigma() {
    const block = withId("fvc-figma", section("In Figma, not in the code yet", "Use them in a design. Tell the developers before the handover."));
    block.append(table(["Component", "What it is", "Closest page"], ONLY_FIGMA.map(([name, what, page]) => [name, what, pageLink(page)])));
    return block;
  }
  function onlyCode() {
    const block = withId("fvc-code", section("In the code, not in Figma yet", "They work today. The design team decides which ones to draw."));
    block.append(table(["Component", "In the code", "Page"], ONLY_CODE.map(([name, what, page]) => [name, what, pageLink(page)])));
    return block;
  }

  /* ---------- Names ---------- */

  const nameOf = (id) => {
    const node = document.querySelector(`.docs-link[href="#${id}"]`);
    return node ? (node.querySelector("[data-label]") || node).textContent.trim() : id;
  };
  function pageLink(id) {
    return link(nameOf(id), `#${id}`);
  }

  /* The function a page is about: the ones in its first code example. */
  const functionsOf = (page) => [...new Set(page.querySelector("[data-pane=code] pre")?.textContent.match(/\bcreate[A-Z]\w+/g) || [])];

  /* Every row as { page, functions, part, property, values, web }. */
  function readNames() {
    const all = [];
    document.querySelectorAll('.docs-group[data-section="components"] .docs-link').forEach((item) => {
      const id = item.getAttribute("href").slice(1);
      const page = document.querySelector(`.doc-page[data-page="${id}"]`);
      const functions = page ? functionsOf(page) : [];
      page?.querySelectorAll("section").forEach((part) => {
        if (!/Figma/.test(part.querySelector("h2")?.textContent || "")) return;
        part.querySelectorAll("table").forEach((node) => {
          const heads = [...node.querySelectorAll("th")].map((cell) => cell.textContent.trim());
          const at = (pattern) => heads.findIndex((head) => pattern.test(head));
          const [component, property, values, web] = [at(/^Figma component/), at(/property$/i), at(/^Values/), at(/^Web/)];
          if (property < 0 || web < 0) return;
          node.querySelectorAll("tbody tr").forEach((line) => {
            const text = (index) => (index < 0 ? "" : line.children[index]?.textContent.trim() || "");
            all.push({ page: id, functions, part: component < 0 ? nameOf(id) : text(component), property: text(property), values: text(values), web: text(web) });
          });
        });
      });
    });
    return all;
  }

  function names() {
    const block = withId("fvc-names", section("The same part in Figma and in the code", "Search for a name from either side."));
    const all = readNames();
    const list = el("div", "gs-names");
    const count = el("p", "gs-count");
    count.setAttribute("role", "status");
    const show = (query) => {
      const need = query.trim().toLowerCase();
      const found = all.filter((row) => !need || [nameOf(row.page), row.part, row.property, row.values, row.web, ...row.functions].join(" ").toLowerCase().includes(need));
      const pages = [...new Set(found.map((row) => row.page))];
      count.textContent = need ? `${plural(found.length, "name", "names")} on ${plural(pages.length, "page", "pages")}` : `${all.length} names on ${pages.length} pages`;
      if (!pages.length) {
        list.replaceChildren(window.createEmptyState({ size: "inline", icon: "search", showAction: false, title: "No name found", body: "Try a shorter word, such as state or icon." }));
        return;
      }
      list.replaceChildren(window.createAccordion({
        variant: "divided",
        exclusive: false,
        items: pages.map((page, index) => {
          const mine = found.filter((row) => row.page === page);
          const content = el("div", "gs-names-open");
          const code = el("p", "gs-names-code", "Web function: ");
          code.append(...mine[0].functions.flatMap((name, at) => [at ? ", " : "", el("code", "", name)]));
          if (mine[0].functions.length) content.append(code);
          content.append(table(["Figma component", "Property", "Values", "Web"], mine.map((row) => [row.part, row.property, row.values, { text: row.web, className: "gs-code" }])), link(`Open ${nameOf(page)}`, `#${page}`));
          return { title: nameOf(page), meta: plural(mine.length, "name", "names"), open: need ? pages.length < 4 || index === 0 : index === 0, content };
        }),
      }));
    };
    const field = window.createInput({ type: "search", label: "Search names", placeholder: "Button, state, size", leadingIcon: "search", size: "lg", onChange: (value) => show(String(value ?? "")) });
    const bar = el("div", "gs-filter gs-names-bar");
    bar.append(field, count);
    block.append(bar, list);
    show("");
    return block;
  }

  /* ---------- Page ---------- */

  build({
    page: "figma-vs-code",
    group: ["Resources", "#figma-vs-code"],
    title: "Figma vs Code",
    updated: "24 Dec 2026",
    lede: "What still differs between the library and the code, and who fixes it.",
    figma: studio.FIGMA_FILE,
    source: studio.REPO,
    tabs: [["overview", "Overview"], ["open", "Open differences"], ["one-side", "Only on one side"], ["names", "Names"], ["changelog", "Changelog"]],
    fill(panes, api) {
      lightReset();

      panes.overview.append(
        withId("fvc-rules", rows("How we settle a difference", "The same four rules every time.", [
          ["A value differs", "Figma wins. The code changes to match, never the other way round."],
          ["Two places in Figma differ", "The design team decides, then both places change."],
          ["The code has something extra", "It stays, and the design team decides if Figma needs it too."],
          ["You found a new one", "Tell the design team the part, both values and where you saw it."],
        ])),
        withId("fvc-match", rows("What already matches", "Checked on 23 Dec 2026.", [
          ["Names", "Every CSS variable with a Figma variable behind it has the Figma name. The old names are in the Changelog of Colors, Typography and Space."],
          ["Values", "Colours, spacing, corners, shadows, springs and type sizes come from the Figma variables and styles."],
          ["Properties", "The options of each web function follow the properties of its Figma component. The Names tab lists them."],
        ])),
      );
      panes.open.append(open());
      panes["one-side"].append(onlyFigma(), onlyCode());

      const log = section("Changelog", "What changed on this page, newest first.");
      const lines = el("div", "studio-log");
      [
        ["2026-12-24", "Docs", "Every difference on the Specs tabs is now listed here, with an owner. The Code keypad is in the code, so it left the list."],
        ["2026-12-24", "Docs", "Three differences are closed: the texts on the Shadows board and on the Icons board, and the Arabic avatars in the side menu, top bar, account header and recipients. Three new ones are listed: the avatars of Arabic table rows and of Arabic notifications, and the More filters drawer in Dark."],
        ["2026-12-23", "Docs", "First version: the open differences with an owner, the parts that are only on one side, and a search over all the names."],
      ].forEach(([date, where, text]) => {
        const entry = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        entry.append(time, el("b", "", where), el("span", "", text));
        lines.append(entry);
      });
      log.append(lines);
      panes.changelog.append(log);

      /* How many are open, by owner. Each line opens the list. */
      const sums = el("dl", "gs-sums");
      [["To fix in the code", countOf("code")], ["To fix in Figma", countOf("figma")], ["Waiting for a design decision", countOf("decision")], ["Only in Figma", ONLY_FIGMA.length], ["Only in the code", ONLY_CODE.length]].forEach(([label, value]) => {
        const line = el("div");
        line.append(el("dt", "", label), el("dd", "", String(value)));
        sums.append(line);
      });
      api.stage.classList.add("gs-same-stage");
      api.stage.append(sums);
      api.props.remove();

      /* The component pages build their tables first. */
      let ready = false;
      const fillNames = () => {
        if (ready) return;
        ready = true;
        panes.names.append(names());
      };
      document.addEventListener("docs:modes", ({ detail }) => { if (detail.page === "figma-vs-code") fillNames(); });
    },
  });
})();
