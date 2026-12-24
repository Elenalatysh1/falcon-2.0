(function () {
  const page = document.querySelector('[data-page="command-menu"]');
  if (!page || !window.createCommandMenu || !window.halaSpecimens) return;
  const { el, lines } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-command="${name}"]`);
  const label = (name, note) => {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  };
  const box = (className, ...nodes) => {
    const node = el("div", className);
    node.append(...nodes);
    return node;
  };

  /* Specimens don't take focus or join the tab order. */
  function still(node) {
    node.querySelectorAll("button, input").forEach((control) => { control.tabIndex = -1; });
    return node;
  }
  const menu = (options) => still(createCommandMenu({ label: options.lang === "ar" ? "مثال لقائمة الأوامر" : "Command menu example", ...options }));

  /* Web stage: the menu over a page, under the scrim. */
  const live = createCommandMenu({ shortcut: true, label: "Command menu" });

  [["Empty", "", null], ['"nour"', "nour", null], ["Scope: Cards", "", "Cards"], ["No results", "zzz", null]].forEach(([name, query, scope]) => {
    let row = mount("presets").querySelector(".cm-presets");
    if (!row) row = mount("presets").appendChild(el("div", "cm-presets"));
    const button = createButton({ label: name, variant: "secondary", size: "xs" });
    button.addEventListener("click", () => live.setQuery(query, scope));
    row.append(button);
  });

  (function stage() {
    const root = el("div", "cm-stage");
    const app = el("div", "cm-app");
    app.setAttribute("aria-hidden", "true");
    const entry = createSearchEntry({ type: "web" });
    entry.tabIndex = -1;
    const cards = box("cm-cards", el("span", "cm-block"), el("span", "cm-block"), el("span", "cm-block"));
    app.append(el("span", "cm-side"), box("cm-main", entry, cards, el("span", "cm-block cm-block-tall")));
    root.append(app, el("div", "cm-scrim"), live);
    mount("stage").append(root);
  })();

  mount("states").append(lines([
    [label("Empty query", "Recent items, top actions and Go to. Never a blank box."), menu({})],
    [label("Typing", "Results filter on every key and the match is highlighted."), menu({ query: "nour" })],
    [label("Scoped", "Tab picks a scope. Backspace on an empty field removes it."), menu({ scope: "Cards" })],
    [label("Loading", "A spinner while server results load. Local results show at once."), menu({ query: "SA44", loading: true })],
    [label("No results", "Says what was searched and offers support."), menu({ query: "zzz" })],
    [label("Arabic", "Every state, right to left."), box("cm-stack",
      menu({ lang: "ar" }),
      menu({ lang: "ar", query: "نور" }),
      menu({ lang: "ar", scope: "Cards" }),
      menu({ lang: "ar", query: "SA44", loading: true }),
      menu({ lang: "ar", query: "zzz" }),
    )],
  ]));

  const rowList = (...nodes) => {
    const list = box("cm-rowlist", ...nodes);
    list.setAttribute("role", "listbox");
    list.setAttribute("aria-label", "Rows");
    return list;
  };
  const row = (type, selected, lang) => createCommandRow({ type, selected, lang });

  mount("rows").append(lines([
    [label("Recent"), rowList(row("recent"))],
    [label("Action", "Green tile, shortcut at the end"), rowList(row("action"))],
    [label("Risky action", "Red tile"), rowList(row("risky"))],
    [label("Go to", "Same letters as the sidebar"), rowList(row("goto"))],
    [label("Person"), rowList(row("person"))],
    [label("Transaction", "Amount at the end"), rowList(row("transaction"))],
    [label("Card"), rowList(row("card"))],
    [label("Document"), rowList(row("document"))],
    [label("Match", "Typed letters highlighted"), rowList(row("match"))],
    [label("Selected", "The row Enter will open"), rowList(row("transaction", true))],
    [label("Arabic"), rowList(row("action", false, "ar"), row("transaction", true, "ar"), row("match", false, "ar"))],
    [label("Arabic, all types"), rowList(...["recent", "risky", "goto", "person", "card", "document"].map((type) => row(type, false, "ar")))],
    [label("Keycap", "Field size in the field and the footer. Key size on a row."), box("cm-keys", el("span", "command-menu-kbd", "ESC"), el("span", "command-menu-key", "G"))],
  ]));

  const entry = (type, state, lang) => {
    const node = createSearchEntry({ type, state, lang });
    node.tabIndex = -1;
    return box(`cm-entry cm-entry-${type}`, node);
  };

  mount("entry").append(lines([
    [label("Web", "In the top bar"), entry("web")],
    [label("Web, focused"), entry("web", "focus")],
    [label("Mobile", "On Home"), entry("mobile")],
    [label("Mobile, focused", "Just before the screen opens"), entry("mobile", "focus")],
    [label("Arabic"), box("cm-stack", entry("web", "default", "ar"), entry("mobile", "default", "ar"))],
    [label("Arabic, focused"), box("cm-stack", entry("web", "focus", "ar"), entry("mobile", "focus", "ar"))],
  ]));

  /* Phones are built from the studio blocks, which load after this script. */
  const modes = { platform: "ios", theme: "light" };
  const scroll = document.querySelector(".docs-scroll");
  if (scroll?.dataset.platform === "android") modes.platform = "android";
  if (scroll?.dataset.theme) modes.theme = scroll.dataset.theme;

  function phone(screen, { lang = "en", platform, theme }) {
    const ar = lang === "ar";
    if (screen === "home") {
      const home = el("div", "cm-home");
      const pill = createSearchEntry({ type: "mobile", lang });
      const list = createList({
        divided: true,
        items: (ar
          ? [["البيك · العليا", "اليوم 12:41", 86.25, "in"], ["مكتبة جرير", "أمس", 1249, "out"], ["كريم", "أمس", 38.5, "out"], ["بنده", "15 أكتوبر", 214, "out"]]
          : [["Al Baik · Olaya", "Today 12:41", 86.25, "in"], ["Jarir Bookstore", "Yesterday", 1249, "out"], ["Careem", "Yesterday", 38.5, "out"], ["Panda", "15 Oct", 214, "out"]]
        ).map(([merchant, detail, amount, flow]) => createTransactionRow({ merchant, detail, amount, flow })),
      });
      home.append(pill, list);
      const top = window.halaStudio.device({ lang, platform, theme }, null, () => ({ title: ar ? "الرئيسية" : "Home", node: home }));
      top.querySelectorAll(".studio-appbar .button").forEach((button) => button.remove());
      return top;
    }
    const frame = window.halaStudio.device({ lang, platform, theme }, null, () => ({ title: "", node: el("div") }));
    frame.querySelector(".studio-appbar").remove();
    const body = frame.querySelector(".studio-body");
    body.classList.add("cm-full");
    body.replaceChildren(createCommandMenu({ variant: "mobile", lang, query: screen === "results" ? (ar ? "نور" : "nour") : "" }));
    still(frame);
    return frame;
  }

  const painters = [];
  function host(screen, lang) {
    const node = el("div", "cm-phone");
    const paint = () => node.replaceChildren(still(phone(screen, { lang, ...modes })));
    painters.push(paint);
    return node;
  }

  function buildPhones() {
    mount("mobile").append(lines([
      [label("Entry", "The search field on Home"), host("home"), host("home", "ar")],
      [label("Suggested", "Before typing"), host("suggested"), host("suggested", "ar")],
      [label("Results", "While typing"), host("results"), host("results", "ar")],
    ]));
    painters.forEach((paint) => paint());
  }

  if (window.halaStudio) buildPhones();
  else window.addEventListener("DOMContentLoaded", buildPhones);

  document.addEventListener("docs:modes", (event) => {
    modes.platform = event.detail.platform === "android" ? "android" : "ios";
    modes.theme = event.detail.theme;
    painters.forEach((paint) => paint());
  });
})();
