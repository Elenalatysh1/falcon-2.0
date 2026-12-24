/* Space, radius, size and stroke docs page. Load after studio.js.
   GROUPS lists the number variables of the Figma Dimension collection. The values are read from
   styles/foundations.css, so the page always shows what the code uses.
   parts: Figma components that use the token, with the closest use first. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !document.querySelector('[data-page="space"]')) return;
  const { build, el, codeBlock, table, section, access, target, panel, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");

  /* shape: how the stage draws the token. gap, corner, line, high, wide, square, dot, card or count. */
  const SPACE = [
    ["1", "Thin lines between joined buttons", "Attached buttons, Split button, Divider"],
    ["2", "Title to the line under it", "List item, Transaction row, Text field"],
    ["3", "Segments of the share bar", "Share bar, Payment card, Command row"],
    ["4", "Riyal mark to the number", "Button, List item, Transaction row"],
    ["6", "Icon to text in small controls", "Chip, Status badge, Button XS"],
    ["7", "Feature badge in the code", "No Figma component uses it"],
    ["8", "Icon to label in a button", "Button, Modal, Notification"],
    ["10", "Sides of a badge", "Status badge, Button XS, Command row"],
    ["12", "Icon to text in a row", "List item, Transaction row, Menu option"],
    ["14", "Sides of a field", "Text field, Button S, Filter pill"],
    ["16", "Sides of a row, phone screen margin", "List item, App shell, Data table"],
    ["18", "Bottom of a dialog footer", "Modal, Drawer, Command menu"],
    ["20", "Sides of a dialog or sheet", "Modal, Drawer, Bottom sheet"],
    ["24", "Between blocks on a page", "App shell, Chart card, Receipt card"],
    ["28", "Sides of a large button", "Button L, Split button, Action pair"],
    ["32", "Sides of a web page", "App shell, Web top bar, Dropzone"],
    ["40", "Above and below an empty result", "Command menu, Filter bar"],
    ["48", "Around an empty state in a table", "Data table, Empty state"],
    ["52", "Row line that starts after the icon", "Divider / Inset"],
    ["56", "Smallest height of a row", "List item, Accordion item, Quick action"],
  ].map(([step, use, parts]) => ({ name: `space/${step}`, css: `--space-${step}`, shape: "gap", use, parts }));

  const RADIUS = [
    ["2", "Slider track", "Amount range popover"],
    ["4", "Checkbox, keycaps, breadcrumbs", "Checkbox, Keycap, Breadcrumbs, Table cell"],
    ["5", "Small card picture in a table", "No Figma component uses it"],
    ["6", "Tops of chart bars", "Chart bar"],
    ["8", "Fields, tabs and small tiles", "Text field, Tab item, Tooltip"],
    ["12", "Rows, menus and icon tiles", "List item, Menu, Toast"],
    ["16", "Payment cards, tables, inner cards", "Payment card, Data table, Notification"],
    ["20", "Dialogs and cards", "Modal, Drawer, Chart card"],
    ["24", "Largest panels", "Full-screen modal, Command menu, Balance hero"],
    ["28", "Top corners of a sheet", "Bottom sheet, Filter sheet, Date sheet"],
    ["pill", "Buttons, chips, badges, switches", "Button, Chip, Status badge"],
  ].map(([step, use, parts]) => ({ name: `radius/${step}`, css: `--radius-${step}`, shape: "corner", use, parts }));

  const STROKE = [
    ["0-5", "Hairline between rows", "Divider"],
    ["default", "Border of a card, field or button", "Text field, Menu, Data table"],
    ["1-5", "Checkbox, radio and focused field", "Checkbox, Text field, Choice chip"],
    ["1-7", "Lines of the LinkedIn icon", "Icon at rest"],
    ["focus", "Focus ring and selected state", "List item, Tab item, Selection card"],
    ["2-2", "Lines of the LinkedIn icon when active", "Icon in the active state"],
    ["4", "Ring around a status dot", "Status badge"],
  ].map(([step, use, parts]) => ({ name: `stroke/${step}`, css: `--stroke-${step}`, shape: "line", use, parts }));

  const size = (shape, rows, prefix = "size") => rows.map(([step, use, parts, css, second]) => ({
    name: `${prefix}/${step}`, css: css || `--${prefix}-${step}`, second, shape, use, parts,
  }));

  const SIZES = [
    ["controls", "Controls", "Heights of the things people press.", [
      ...size("high", [
        ["control", "Buttons and icon buttons. Grows on a phone", "Button M, Modal, Drawer"],
        ["control-mobile", "Large buttons, the phone height", "Button L, Bottom sheet, Alert dialog"],
        ["input", "Field with a label inside", "Text field, Password field, Dropdown field"],
        ["field-small", "Compact field and search", "Compact inputs in the code"],
        ["md", "Medium segment, choice chip, calendar day", "Segmented control, Choice chip, Day cell"],
        ["sm", "Small segment, tag, toolbar button", "Segmented control, Tag, Icon button / Toolbar"],
        ["badge", "Badge", "Status badge, Counter, Trend"],
        ["switch", "Switch height", "Toggle, Choice row"],
        ["otp", "Code box height", "OTP box, OTP code"],
        ["command-field", "Search field of the command menu", "Command menu"],
        ["handle-bar", "Grabber on a sheet", "Bottom sheets in the code"],
      ]),
      ...size("wide", [
        ["otp-box", "Code box width", "OTP box"],
        ["switch-small", "Small switch width", "Toggle"],
        ["segment-small", "Small segment width", "Segmented control"],
        ["segment-medium", "Medium segment width", "Segmented control"],
        ["segment-large", "Large segment width", "Segmented control"],
      ]),
      ...size("square", [["check", "Checkbox and radio", "Checkbox, Selection card, Table cell"]]),
      ...size("dot", [
        ["presence", "Online dot on an avatar", "Presence"],
        ["badge-dot", "Dot in a counter", "Counter, Frosted badge"],
        ["badge-dot-large", "Large dot in a counter", "Counter"],
        ["divider-dot", "Dot between two words", "Divider / Dot"],
      ]),
    ]],
    ["icons", "Icons", "The icon, and the tile behind it.", size("square", [
      ["icon-badge-small", "Icon in a small badge", "Status badge"],
      ["icon-trend", "Trend arrow", "Trend, Avatar"],
      ["icon-badge", "Icon in a badge", "Status badge, Verification badge"],
      ["icon-badge-large", "Icon in a large badge, small arrows", "Status badge, Filter pill, Table header cell"],
      ["icon-inline", "Icon next to text", "Modal, Selection card, Icon tile"],
      ["icon-small", "Icon inside a compact row", "Accordion item, Search entry, Avatar"],
      ["icon-default", "Default icon", "Text field, List item, Sidebar item"],
      ["icon-nav", "Tab bar icon", "Tab bar item, Recipient item, Icon tile"],
      ["icon-large", "Large icon", "Payment card, Keypad key, Avatar"],
      ["icon-feature", "Icon on a feature tile", "Icon tile, Avatar"],
      ["icon-tile-inline", "Inline tile, radius/8", "Icon tile"],
      ["icon-tile-default", "Default tile, radius/12. Also button S and chip height", "Icon tile, List item, Button S"],
      ["icon-tile-nav", "Tile for navigation, radius/12", "Icon tile, Notification, Dropzone"],
      ["icon-tile-feature", "Feature tile, radius/16", "Icon tile, Empty state, Receipt card"],
    ])],
    ["overlays", "Overlays", "Widths of the panels that open over a page.", size("wide", [
      ["popover", "Row menu", "Row menu"],
      ["tooltip", "Widest a tooltip gets", "Tooltips in the code"],
      ["date-presets", "List of ready date ranges", "Date range panel"],
      ["calendar", "Calendar", "Calendar popover, Date field, Time field"],
      ["modal-small", "Small modal", "Modal"],
      ["modal-confirm", "Confirm dialog", "Modal"],
      ["dropdown", "Widest a dropdown gets", "Dropdowns in the code"],
      ["drawer", "Drawer for reading", "Drawer"],
      ["modal-medium", "Medium modal", "Modal"],
      ["drawer-edit", "Drawer with a form", "Drawer"],
      ["command", "Command menu", "Command menu"],
      ["modal-large", "Large modal", "Modal"],
    ])],
    ["layout", "Layout", "The frame of a screen.", [
      ...size("wide", [
        ["content-max", "Widest the page content gets", "Page layout in the code"],
        ["card-min", "Smallest card in a grid", "Card grids in the code"],
        ["sidebar", "Open sidebar", "Sidebar, App shell"],
        ["sidebar-rail", "Closed sidebar", "Sidebar"],
      ], "layout"),
      ...size("high", [
        ["topbar", "Web top bar", "Web top bar, App shell"],
        ["tabbar", "Tab bar with the space under it", "Tab bars in the code"],
      ], "layout"),
      ...size("gap", [
        ["gutter", "Between two columns", "Page grid"],
        ["page-padding", "Sides of the page", "App shell"],
        ["card-padding-y", "Top and bottom of a card", "Cards in the code"],
        ["card-padding-x", "Sides of a card", "Cards in the code"],
      ], "layout"),
      ...size("count", [["columns", "Columns in the page grid. A count, not px", "Page grid"]], "layout"),
    ]],
    ["targets", "Touch targets", "The smallest area a person can press.", size("square", [
      ["web", "On the web", "Menu option, Sidebar item, Choice row"],
      ["ios", "On iOS", "Page dots, Card carousel"],
      ["android", "On Android", "Android apps"],
    ], "target")],
    ["people", "Avatars and cards", "People, accounts and payment cards.", [
      ...size("dot", [
        ["avatar-xs", "In dense rows and stacks", "Avatar"],
        ["avatar-s", "In rows and tables", "Transaction row, Table cell, Sidebar"],
        ["avatar-small", "Top bar and notifications", "Web top bar, Account header, Notification"],
        ["avatar-l", "Recipient and receipt", "Recipient item, Transaction detail"],
        ["avatar-xl", "Profile header", "Avatar"],
      ]),
      ...size("card", [
        ["card-full", "Payment card on a phone", "Payment card", "--size-card-full-width", "--size-card-full-height"],
        ["card-medium", "Card in a carousel", "Payment card", "--size-card-medium-width", "--size-card-medium-height"],
        ["card-mini", "Card in a list", "Card mini", "--size-card-mini-width", "--size-card-mini-height"],
      ]),
    ]],
  ];

  const GROUPS = [["space", "Spacing", SPACE], ["radius", "Radius", RADIUS], ["stroke", "Stroke", STROKE], ["size", "Size", SIZES.flatMap(([, , , rows]) => rows)]];
  const byName = new Map(GROUPS.flatMap(([, , rows]) => rows).map((token) => [token.name, token]));

  /* The app values of the tokens that change with the screen. */
  const APP = { "size/control": 52, "layout/page-padding": 16, "layout/card-padding-y": 16, "layout/card-padding-x": 16 };
  const WEB = { "size/control": 44, "layout/page-padding": 32, "layout/card-padding-y": 24, "layout/card-padding-x": 28 };

  /* ---------- Shared parts ---------- */

  const px = (css) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(css));

  function resolved(css) {
    const probe = el("i");
    probe.style.cssText = `position:absolute;visibility:hidden;inline-size:var(${css})`;
    scroll.append(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return Math.round(width * 100) / 100;
  }

  const UNITLESS = new Set(["--layout-columns", "--stroke-1-7", "--stroke-2-2"]);
  const numberOf = (css) => (UNITLESS.has(css) || /^--stroke/.test(css) ? px(css) : resolved(css));
  const valueOf = (token, screen = "web") => (screen === "web" ? WEB : APP)[token.name] ?? numberOf(token.css);
  const shown = (token) => {
    if (token.second) return `${numberOf(token.css)} × ${numberOf(token.second)}`;
    return token.name in APP ? `${WEB[token.name]}, app ${APP[token.name]}` : String(numberOf(token.css));
  };
  const cssOf = (token) => (token.second ? [token.css, token.second] : [token.css]);

  const themed = (mode, className) => {
    const node = el("div", `${className}${mode === "light" ? " studio-light" : ""}`);
    node.dataset.theme = mode;
    return node;
  };

  const segment = (label, options, value, onChange) => group({ kind: "segment", size: "sm", label, value, onChange, options: options.map(([key, text]) => ({ value: key, label: text })) });

  function choose(host, title, options, value, onChange) {
    const row = el("div", "studio-prop");
    row.append(el("span", "", title), group({ kind: "choice", size: "sm", label: title, options: options.map(([key, text]) => ({ value: key, label: text })), value, onChange }));
    host.append(row);
  }

  function rules(items) {
    const list = el("div", "bd-dd");
    items.forEach(([ok, text]) => {
      const entry = el("div", "bd-dd-item");
      const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
      mark.dataset.ok = String(ok);
      mark.setAttribute("aria-label", ok ? "Do" : "Don't");
      entry.append(mark, el("span", "", text));
      list.append(entry);
    });
    return list;
  }

  function rows(title, sub, items) {
    const block = section(title, sub);
    const list = el("div", "studio-rows");
    items.forEach(([head, text]) => {
      const row = el("div");
      row.append(el("b", "", head), el("span", "", text));
      list.append(row);
    });
    block.append(list);
    return block;
  }

  function changelog(items) {
    const log = section("Changelog", "What changed in the Figma library and in the code, newest first.");
    const list = el("div", "studio-log");
    items.forEach(([date, where, text]) => {
      const row = el("div");
      const time = el("time", "", date);
      time.dateTime = date;
      row.append(time, el("b", "", where), el("span", "", text));
      list.append(row);
    });
    log.append(list);
    return log;
  }

  const withId = (id, node) => {
    node.id = id;
    return node;
  };

  /* ---------- Stage ---------- */

  function measure(text, vertical) {
    const node = el("span", "sp-measure");
    if (vertical) node.dataset.vertical = "true";
    node.append(el("b", "", text));
    return node;
  }

  /* Big sizes are drawn smaller, by a whole step. */
  const STEPS = [[1, ""], [2, "Drawn at half size"], [3, "Drawn at a third of the size"], [4, "Drawn at a quarter of the size"], [6, "Drawn at a sixth of the size"]];

  function drawing(token, screen) {
    const n = valueOf(token, screen);
    const parts = [];
    const part = (label, node) => {
      const box = el("div", "sp-part");
      if (label) box.append(el("small", "", label));
      box.append(node);
      parts.push(box);
    };
    if (token.shape === "gap") {
      const pair = (times) => {
        const node = el("div", "sp-gap");
        const mark = el("i", "sp-mark");
        mark.style.inlineSize = `${n * times}px`;
        node.append(el("i", "sp-block"), mark, el("i", "sp-block"));
        return node;
      };
      if (n > 10) part("", pair(1));
      else {
        part("Real size", pair(1));
        part("8 times larger", pair(8));
      }
    } else if (token.shape === "corner") {
      const box = el("i", "sp-corner");
      box.style.borderRadius = `var(${token.css})`;
      if (token.name === "radius/pill") box.dataset.pill = "true";
      if (n > 6) part("", box);
      else {
        part("Real size", box);
        const large = el("i", "sp-corner-zoom");
        large.style.borderStartStartRadius = `${n * 8}px`;
        part("8 times larger", large);
      }
    } else if (token.shape === "line") {
      const box = el("i", "sp-frame");
      box.style.borderWidth = `${n}px`;
      part("Real size", box);
      const line = el("i", "sp-line");
      line.style.blockSize = `${n * 8}px`;
      part("8 times larger", line);
    } else if (token.shape === "count") {
      const grid = el("div", "sp-columns");
      for (let i = 0; i < n; i += 1) grid.append(el("i"));
      part("", grid);
    } else {
      const width = token.shape === "high" ? 160 : n;
      const height = token.shape === "wide" ? 72 : token.shape === "card" ? numberOf(token.second) : n;
      const [step, note] = STEPS.find(([by]) => width / by <= 210) || STEPS[STEPS.length - 1];
      const make = (scale) => {
        const holder = el("div", "sp-size");
        const box = el("i", "sp-box");
        box.style.inlineSize = `${width * scale}px`;
        box.style.blockSize = `${(token.shape === "wide" ? height : height * scale)}px`;
        box.style.borderRadius = `${Math.min(8, Math.min(width, height) * scale * 0.28)}px`;
        if (token.shape === "dot") box.dataset.round = "true";
        if (token.shape === "card") box.dataset.card = "true";
        holder.append(box);
        if (token.shape === "high") holder.append(measure(String(n), true));
        else if (token.shape !== "dot" || n >= 24) {
          holder.dataset.stack = "true";
          holder.append(measure(token.shape === "card" ? `${n} × ${height}` : String(n)));
          holder.lastChild.style.inlineSize = `${width * scale}px`;
        }
        return holder;
      };
      const small = Math.min(width, height) < 20 && (token.shape === "dot" || token.shape === "square");
      if (small) {
        const plain = make(1);
        plain.querySelector(".sp-measure")?.remove();
        part("Real size", plain);
        const large = make(6);
        large.querySelector(".sp-measure")?.remove();
        part("6 times larger", large);
      } else part(note, make(1 / step));
    }
    return parts;
  }

  /* ---------- Overview ---------- */

  function spacing() {
    const list = el("div", "sp-list");
    SPACE.forEach((token) => {
      const row = el("div", "sp-row");
      const head = el("div", "sp-head");
      head.append(el("h3", "", token.name), el("p", "", token.use));
      const track = el("div", "sp-track");
      const bar = el("i", "sp-mark");
      bar.style.inlineSize = `var(${token.css})`;
      track.append(bar);
      row.append(head, track);
      list.append(row);
    });
    return list;
  }

  function radii() {
    const grid = el("div", "sp-grid");
    RADIUS.forEach((token) => {
      const card = el("div", "sp-card");
      const shape = el("i", "sp-corner");
      shape.style.borderRadius = `var(${token.css})`;
      if (token.name === "radius/pill") shape.dataset.pill = "true";
      const head = el("div", "sp-head");
      head.append(el("h3", "", token.name), el("p", "", token.use));
      card.append(shape, head);
      grid.append(card);
    });
    return grid;
  }

  function strokes() {
    const grid = el("div", "sp-grid");
    STROKE.forEach((token) => {
      const card = el("div", "sp-card");
      const line = el("i", "sp-line");
      line.style.blockSize = `${numberOf(token.css)}px`;
      const holder = el("div", "sp-line-box");
      holder.append(line);
      const head = el("div", "sp-head");
      head.append(el("h3", "", token.name), el("p", "", `${numberOf(token.css)} px. ${token.use}`));
      card.append(holder, head);
      grid.append(card);
    });
    return grid;
  }

  const HEIGHTS = ["size/badge", "size/sm", "size/icon-tile-default", "size/md", "size/control", "size/control-mobile", "size/input"];
  const HEIGHT_NAMES = { "size/badge": "Badge", "size/sm": "Tag", "size/icon-tile-default": "Button S, chip", "size/md": "Choice chip", "size/control": "Button M", "size/control-mobile": "Button L", "size/input": "Text field" };

  function heights() {
    const list = el("div", "sp-heights");
    HEIGHTS.forEach((name) => {
      const token = byName.get(name);
      const n = valueOf(token, "web");
      const item = el("div", "sp-height");
      const box = el("i", "sp-box");
      box.style.blockSize = `${n}px`;
      if (name === "size/input") box.style.borderRadius = "var(--radius-8)";
      item.append(box, el("b", "", String(n)), el("span", "", HEIGHT_NAMES[name]));
      list.append(item);
    });
    return list;
  }

  const TILES = [
    ["Inline", "inline", "Next to text"],
    ["Default", "default", "In a list row"],
    ["Nav", "nav", "Navigation"],
    ["Feature", "feature", "Empty state, receipt"],
  ];

  function tiles() {
    const list = el("div", "sp-heights");
    TILES.forEach(([name, key, use]) => {
      const item = el("div", "sp-height");
      const box = el("span", "icon-tile sp-tile");
      box.style.inlineSize = `var(--size-icon-tile-${key})`;
      box.style.blockSize = `var(--size-icon-tile-${key})`;
      box.style.borderRadius = `var(--icon-tile-radius-${key})`;
      if (window.halaIcons?.icons) {
        const svg = window.halaIcons.createElement(window.halaIcons.icons.Send);
        svg.classList.add("hala-icon");
        svg.setAttribute("data-size", key);
        svg.setAttribute("aria-hidden", "true");
        box.append(svg);
      }
      item.append(box, el("b", "", `${numberOf(`--size-icon-${key}`)} in ${numberOf(`--size-icon-tile-${key}`)}`), el("span", "", `${name}. ${use}`));
      list.append(item);
    });
    return list;
  }

  /* ---------- Code ---------- */

  /* HalaSpace.space16, HalaStroke.stroke1_5, HalaSize.control: a word alone needs no prefix. */
  const label = (token) => (/^(space|radius|stroke)\//.test(token.name) ? token.name.replace(/(\d)-(\d)/, "$1_$2") : token.name.split("/")[1]);
  const words = (name) => name.replace(/[/-]/g, " ").split(" ");
  const camel = (name) => words(name).map((word, i) => (i ? word[0].toUpperCase() + word.slice(1) : word)).join("");
  const pascal = (name) => words(name).map((word) => word[0].toUpperCase() + word.slice(1)).join("");
  /* The same roof names in both apps: HalaSpace, HalaRadius, HalaStroke, HalaSize. */
  const roof = (token) => `Hala${pascal(token.name.split("/")[0])}`;
  const isPill = (token) => token.name === "radius/pill";
  const isTarget = (token) => token.name.startsWith("target/");
  /* Each platform has its own smallest tap area. */
  const own = (token, platform) => (isTarget(token) ? byName.get(`target/${platform}`) : token);

  function webCode(chosen) {
    const token = own(chosen, "web");
    const name = `var(${token.css})`;
    const amount = token.name in APP ? `${WEB[token.name]} px, and ${APP[token.name]} px on a page narrower than 600` : `${shown(token)}${token.shape === "count" ? "" : " px"}`;
    const out = [`/* ${token.name} = ${amount}. ${isTarget(token) ? "Smallest area to press" : token.use}. */`];
    const rule = (selector, ...lines) => out.push(`${selector} {`, ...lines.map((line) => `  ${line}`), "}");
    if (token.shape === "gap" && /padding/.test(token.name)) rule(".my-block", /padding-y/.test(token.name) ? `padding-block: ${name};` : `padding-inline: ${name};`);
    else if (token.shape === "gap") rule(".my-row", "display: flex;", `gap: ${name};`);
    else if (token.shape === "corner") rule(".my-box", `border-radius: ${name};`);
    else if (token.name === "stroke/focus") rule(".my-control:focus-visible", "/* --focus-ring already holds this width and the colour. */", "outline: var(--focus-ring);", "outline-offset: var(--space-4);");
    else if (/stroke\/[12]-[27]/.test(token.name)) rule(".my-icon", `stroke-width: ${name};`);
    else if (token.name === "stroke/0-5") rule(".my-row + .my-row", `border-block-start: ${name} solid var(--border-quiet);`);
    else if (token.shape === "line") rule(".my-box", `border: ${name} solid var(--border-default);`);
    else if (token.shape === "count") rule(".my-page", "display: grid;", `grid-template-columns: repeat(${name}, minmax(0, 1fr));`, "gap: var(--layout-gutter);");
    else if (token.shape === "card") rule(".my-card", `inline-size: ${name};`, `block-size: var(${token.second});`);
    else if (token.name.startsWith("target/")) rule(".my-control", `min-inline-size: ${name};`, `min-block-size: ${name};`);
    else if (token.name === "layout/card-min") rule(".my-grid", "display: grid;", `grid-template-columns: repeat(auto-fill, minmax(min(100%, ${name}), 1fr));`, "gap: var(--layout-gutter);");
    else if (token.shape === "wide") rule(".my-panel", `inline-size: min(100%, ${name});`);
    else if (token.shape === "high") rule(".my-control", `min-block-size: ${name};`);
    else rule(".my-icon", `inline-size: ${name};`, `block-size: ${name};`);
    return out.join("\n");
  }

  function iosCode(chosen) {
    const token = own(chosen, "ios");
    const n = valueOf(token, "app");
    const key = camel(label(token));
    const name = `${roof(token)}.${key}`;
    const out = [];
    const constant = (...pairs) => out.push(`enum ${roof(token)} {`, ...pairs.map(([title, value]) => `    static let ${title}: CGFloat = ${value}`), "}", "");
    if (isPill(token)) return ["// radius/pill is a capsule in SwiftUI. It needs no number.", "Text(\"Paid\")", "    .padding(.horizontal, 10)", "    .background(Color(.statusSuccessTint), in: .capsule)"].join("\n");
    if (token.shape === "count") return ["// The 12 column grid is for the web.", "// In the app, let the grid fit the cards by their smallest width.", "LazyVGrid(columns: [GridItem(.adaptive(minimum: 320), spacing: 12)], spacing: 12) {", "    cards", "}"].join("\n");
    if (token.shape === "card") constant([`${key}Width`, n], [`${key}Height`, numberOf(token.second)]);
    else constant([key, n]);
    if (token.shape === "gap" && /padding/.test(token.name)) out.push("content", `    .padding(.${/padding-y/.test(token.name) ? "vertical" : "horizontal"}, ${name})`);
    else if (token.shape === "gap") out.push(`HStack(spacing: ${name}) {`, "    Image(systemName: \"building.columns\")", "    Text(\"Al Rajhi Bank\")", "}");
    else if (token.shape === "corner") out.push("content", `    .background(Color(.backgroundPrimary), in: .rect(cornerRadius: ${name}))`);
    else if (/stroke\/[12]-[27]/.test(token.name)) out.push("iconPath", `    .stroke(style: StrokeStyle(lineWidth: ${name}, lineCap: .round, lineJoin: .round))`);
    else if (token.name === "stroke/0-5") out.push("Rectangle()", "    .fill(Color(.borderQuiet))", `    .frame(height: ${name})`);
    else if (token.shape === "line") out.push("content", "    .overlay {", "        RoundedRectangle(cornerRadius: 12)", `            .strokeBorder(Color(.${token.name === "stroke/focus" ? "actionPrimary" : "borderDefault"}), lineWidth: ${name})`, "    }");
    else if (token.shape === "card") out.push("card", `    .frame(width: ${name}Width, height: ${name}Height)`);
    else if (token.name.startsWith("target/")) out.push("// The icon stays small. The area around it reacts to the tap.", "Button(action: close) {", "    Image(systemName: \"xmark\")", `        .frame(minWidth: ${name}, minHeight: ${name})`, "        .contentShape(.rect)", "}", ".accessibilityLabel(\"Close\")");
    else if (token.name === "layout/card-min") out.push(`LazyVGrid(columns: [GridItem(.adaptive(minimum: ${name}), spacing: 12)], spacing: 12) {`, "    cards", "}");
    else if (token.shape === "wide") out.push("panel", `    .frame(maxWidth: ${name})`);
    else if (token.shape === "high") out.push("// minHeight lets the control grow with larger text.", "label", `    .frame(minHeight: ${name})`);
    else {
      out.length = 0;
      out.push("// ScaledMetric grows the size with the person's text size.", `@ScaledMetric(relativeTo: .body) private var ${key}: CGFloat = ${n}`, "", "Image(.send)", "    .resizable()", `    .frame(width: ${key}, height: ${key})`, "    .accessibilityHidden(true)");
    }
    return out.join("\n");
  }

  function androidCode(chosen) {
    const token = own(chosen, "android");
    const n = valueOf(token, "app");
    const key = pascal(label(token));
    const name = `${roof(token)}.${key}`;
    const out = [];
    const constant = (...pairs) => out.push(`object ${roof(token)} {`, ...pairs.map(([title, value]) => `    val ${title} = ${value}.dp`), "}", "");
    if (isPill(token)) return ["// radius/pill is CircleShape in Compose. It needs no number.", "Text(", "    text = \"Paid\",", "    modifier = Modifier", "        .background(HalaTheme.colors.statusSuccessTint, CircleShape)", "        .padding(horizontal = 10.dp),", ")"].join("\n");
    if (token.shape === "count") return ["// The 12 column grid is for the web.", "// In the app, let the grid fit the cards by their smallest width.", "LazyVerticalGrid(", "    columns = GridCells.Adaptive(minSize = 320.dp),", "    horizontalArrangement = Arrangement.spacedBy(12.dp),", "    verticalArrangement = Arrangement.spacedBy(12.dp),", ") {", "    items(cards) { card -> SummaryCard(card) }", "}"].join("\n");
    if (token.shape === "card") constant([`${key}Width`, n], [`${key}Height`, numberOf(token.second)]);
    else constant([key, n]);
    const chain = (lines) => (lines.length === 1 ? [`    modifier = Modifier${lines[0]},`] : ["    modifier = Modifier", ...lines.map((line, i) => `        ${line}${i === lines.length - 1 ? "," : ""}`)]);
    const modifier = (...lines) => out.push("Box(", ...chain(lines), ") {", "    content()", "}");
    if (token.shape === "gap" && /padding/.test(token.name)) modifier(`.padding(${/padding-y/.test(token.name) ? "vertical" : "horizontal"} = ${name})`);
    else if (token.shape === "gap") out.push("Row(", `    horizontalArrangement = Arrangement.spacedBy(${name}),`, "    verticalAlignment = Alignment.CenterVertically,", ") {", "    Icon(painterResource(R.drawable.bank), contentDescription = null)", "    Text(\"Al Rajhi Bank\")", "}");
    else if (token.shape === "corner") modifier(`.background(HalaTheme.colors.backgroundPrimary, RoundedCornerShape(${name}))`);
    else if (/stroke\/[12]-[27]/.test(token.name)) out.push("Canvas(Modifier.size(24.dp)) {", "    drawPath(", "        path = iconPath,", "        color = iconColor,", `        style = Stroke(width = ${name}.toPx(), cap = StrokeCap.Round, join = StrokeJoin.Round),`, "    )", "}");
    else if (token.name === "stroke/0-5") out.push(`HorizontalDivider(thickness = ${name}, color = HalaTheme.colors.borderQuiet)`);
    else if (token.shape === "line") modifier(`.border(${name}, HalaTheme.colors.${token.name === "stroke/focus" ? "actionPrimary" : "borderDefault"}, RoundedCornerShape(12.dp))`);
    else if (token.shape === "card") modifier(`.size(${name}Width, ${name}Height)`);
    else if (token.name.startsWith("target/")) out.push("// IconButton already keeps a 48 dp touch area. For your own control:", "Box(", "    modifier = Modifier", "        .clickable(role = Role.Button, onClick = onClose)", `        .sizeIn(minWidth = ${name}, minHeight = ${name}),`, "    contentAlignment = Alignment.Center,", ") {", "    Icon(painterResource(R.drawable.close), contentDescription = \"Close\")", "}");
    else if (token.name === "layout/card-min") out.push("LazyVerticalGrid(", `    columns = GridCells.Adaptive(minSize = ${name}),`, "    horizontalArrangement = Arrangement.spacedBy(12.dp),", "    verticalArrangement = Arrangement.spacedBy(12.dp),", ") {", "    items(cards) { card -> SummaryCard(card) }", "}");
    else if (token.shape === "wide") modifier(`.widthIn(max = ${name})`, ".fillMaxWidth()");
    else if (token.shape === "high") {
      out.push("// heightIn lets the control grow with larger text.");
      modifier(`.heightIn(min = ${name})`);
    } else out.push("Icon(", "    painter = painterResource(R.drawable.send),", "    contentDescription = null,", `    modifier = Modifier.size(${name}),`, ")");
    return out.join("\n");
  }

  const codeNotes = {
    web: "Variables from styles/foundations.css. The name ends with the value in px, as in Figma.",
    ios: "Figma px are pt on iOS. The names under Hala are the ones we suggest for your app.",
    android: "Figma px are dp on Android. The names under Hala are the ones we suggest for your app.",
  };

  /* ---------- Page ---------- */

  const startPlatform = ["ios", "android", "web"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "ios";
  const state = {
    group: "space",
    kind: "controls",
    token: "space/16",
    screen: startPlatform === "web" ? "web" : "app",
    platform: startPlatform,
    theme: scroll?.dataset.theme === "dark" ? "dark" : "light",
  };
  const FIRST = { space: "space/16", radius: "radius/20", stroke: "stroke/default" };
  const kindRows = (key) => SIZES.find(([id]) => id === key)[3];

  build({
    page: "space",
    group: ["Foundations", "#space"],
    title: "Space, radius, size & stroke",
    updated: "24 Dec 2026",
    lede: "The measurements behind every Hala screen. The name carries the value, so space/16 is 16 px in Figma and --space-16 in the code.",
    figma: `${FIGMA_FILE}?node-id=3-5`,
    source: `${REPO}/styles/foundations.css`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(() => {
        const token = byName.get(state.token);
        return { web: webCode(token), ios: iosCode(token), android: androidCode(token) };
      }, codeNotes, state.platform);

      function draw() {
        const token = byName.get(state.token);
        const pick = (rowsIn) => rowsIn.map(({ name }) => [name, name.split("/")[1]]);
        const set = (key) => (value) => { state[key] = value; draw(); };
        api.props.replaceChildren();
        choose(api.props, "Group", GROUPS.map(([key, title]) => [key, title]), state.group, (value) => {
          state.group = value;
          state.token = value === "size" ? kindRows(state.kind)[0].name : FIRST[value];
          draw();
        });
        if (state.group === "size") {
          choose(api.props, "Kind", SIZES.map(([key, title]) => [key, title]), state.kind, (value) => { state.kind = value; state.token = kindRows(value)[0].name; draw(); });
          choose(api.props, "Token", pick(kindRows(state.kind)), state.token, set("token"));
        } else choose(api.props, "Token", pick(GROUPS.find(([key]) => key === state.group)[2]), state.token, set("token"));
        if (token.name in APP) choose(api.props, "Screen", [["web", "Web"], ["app", "App"]], state.screen, set("screen"));

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, set("theme")));
        bar.append(el("span", "studio-stage-name", token.name), tools);

        const stage = themed(state.theme, "ty-stage");
        const box = el("div", "ty-box sp-stage");
        box.append(...drawing(token, state.screen));
        const facts = el("dl", "ty-facts sp-facts");
        [["Value", token.second ? shown(token) : String(valueOf(token, state.screen))], ["In code", cssOf(token)], ["Used for", token.use], ["Used by", token.parts]].forEach(([term, value]) => {
          const item = el("div");
          const dd = el("dd");
          if (Array.isArray(value)) dd.append(...value.map((name) => el("code", "", name)));
          else dd.textContent = value;
          item.append(el("dt", "", term), dd);
          facts.append(item);
        });
        stage.append(box, facts);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      /* Overview */
      const space = withId("space-spacing", section("Spacing", "Small steps inside a component, large steps between them."));
      space.append(spacing());
      const radius = withId("space-radius", section("Radius", "The larger the surface, the rounder the corner. Buttons, chips and badges are always pills."));
      radius.append(radii());
      const stroke = withId("space-stroke", section("Stroke", "One line weight for borders, and heavier ones only for a state."));
      stroke.append(strokes());
      const sizes = withId("space-sizes", section("Heights", "What people press, on the web. In the app, Button M is as tall as Button L."));
      sizes.append(heights());
      const icons = withId("space-icons", section("Icon tiles", "Each icon size has its own tile."));
      icons.append(tiles());
      const dodont = withId("space-rules", section("Do and don't", "Three habits that keep spacing, height and corners the same in Figma and in the code."));
      const dialog = (wrong) => {
        const node = panel(window.createInput({ label: "Full name", value: "Sara Ahmed" }), window.createButton({ label: "Save", size: "md" }));
        node.classList.add("sp-dd-dialog");
        if (wrong) node.dataset.wrong = "true";
        return node;
      };
      dodont.append(doDont(
        ["Use the radius the component owns: radius/8 on fields, radius/20 on dialogs, pill on buttons.", dialog(false)],
        ["Type a corner value like 14, or make up a corner for one screen.", dialog(true)],
      ), rules([
        [true, "Use a space token for gaps and padding, like space/16."],
        [false, "Type a value that has no token, like 15."],
        [true, "Use size/control for the height of a button. It becomes 52 in the app by itself."],
        [false, "Type 44 as a button height. It stays 44 in the app."],
      ]));
      panes.overview.append(space, radius, stroke, sizes, icons, dodont);

      /* Usage */
      const padding = section("Padding inside components", "What each component already uses, so you can match it when you place something next to it.");
      padding.append(table(["Component", "Top", "Sides", "Bottom", "Gap"], [
        ["Button L", "0", "28", "0", "8"],
        ["Button M", "0", "20", "0", "8"],
        ["Button S", "0", "14", "0", "8"],
        ["Button XS", "0", "10", "0", "6"],
        ["Text field", "0", "14", "0", "10, and 2 between label and value"],
        ["Chip", "0", "12, filter chip 14", "0", "6, filter chip 8"],
        ["Status badge L, M, S", "0", "12, 10, 8", "0", "6"],
        ["List item, Transaction row", "12", "16", "12", "12"],
        ["Selection card", "12", "12", "12", "12"],
        ["Notification", "16", "16", "16", "12"],
        ["Modal header", "20", "20", "14", "12"],
        ["Modal footer", "14", "20", "18", "8"],
        ["Alert dialog", "24", "20", "20", "16"],
        ["Bottom sheet footer", "12", "20", "32", "8"],
        ["Chart card, web", "24", "24", "24", "24"],
        ["Chart card, app", "20", "20", "20", "16"],
        ["Command menu field", "0", "18", "0", "12"],
      ].map((row) => [el("span", "ty-name", row[0]), ...row.slice(1)])));

      const change = section("What changes with the screen", "The same name gives a different value on the web and in the app. The app column is for tablets and phones.");
      change.append(table(["Token", "Web", "App", "CSS variable", "For"], [
        ["size/control", "44", "52", "--size-control", "Buttons and icon buttons"],
        ["layout/page-padding", "32", "16", "--layout-page-padding", "Sides of the page"],
        ["layout/card-padding-y", "24", "16", "--layout-card-padding-y", "Top and bottom of a card"],
        ["layout/card-padding-x", "28", "16", "--layout-card-padding-x", "Sides of a card"],
        ["layout/grid-gap", "24", "12", "", "Between cards in a grid"],
        ["layout/grid-min", "240", "320", "", "Smallest card before the grid wraps"],
        ["layout/actions-min", "200", "300", "", "Smallest group of buttons"],
        ["layout/actions-max", "360", "Full width", "", "Largest group of buttons"],
      ].map(([name, web, app, css, use]) => [el("span", "ty-name", name), web, app, css ? { text: css, code: true } : "No CSS variable", use])));

      const points = withId("space-layout", section("Breakpoints", "Where a web page changes its layout."));
      points.append(table(["Screen", "Width", "Layout"], [
        ["Mobile", "Below 600", "One column, 16 at the sides"],
        ["Tablet", "600 to 1023", "Two columns, sidebar closed to 80"],
        ["Desktop", "1024 to 1439", "Sidebar 272 and a grid of 12 columns, 12 between them"],
        ["Wide", "1440 and up", "The same, and the content stops at 1240"],
      ].map((row) => [el("span", "ty-name", row[0]), ...row.slice(1)])));

      const behaviour = section("Fixed or flexible", "Some sizes never change. Others are a starting point.");
      behaviour.append(table(["Size", "Width", "Behaviour"], [
        ["Modal, small", "400", "The height follows the content, up to 90% of the screen. Then the body scrolls"],
        ["Modal, confirm", "420", "Short text only, it never scrolls"],
        ["Modal, medium", "560", "The same height rule as small"],
        ["Modal, large", "720", "For tables and previews. Never wider than this"],
        ["Drawer, reading", "480", "Full height"],
        ["Drawer, editing", "640", "Full height. For long forms: the header and footer stay, the body scrolls"],
        ["Dropdown", "430", "The widest it gets. On a small screen it is as wide as its field"],
        ["On a tablet or phone", "Full width", "Drawers, and modals wider than 400, become full-height sheets with the same header and footer"],
      ].map((row) => [el("span", "ty-name", row[0]), ...row.slice(1)])));

      const platform = withId("space-platform", section("iOS and Android", "Native sizes that differ between the two. The name is the same."));
      platform.append(table(["Token", "iOS, pt", "Android, dp", "For"], [
        ["target", "44", "48", "Smallest area a person can press"],
        ["statusbar/height", "44", "28", "System status bar"],
        ["topbar/height", "52", "64", "Top bar"],
        ["topbar/large", "96", "112", "Top bar with a large title, before scrolling"],
        ["tabbar/height", "58", "80", "Tab bar, without the space under it"],
        ["safearea/bottom", "34", "16", "Space for the home indicator or the gesture bar"],
        ["snackbar/offset", "16", "88", "From the bottom. On Android it sits above the navigation bar"],
        ["sheet/radius", "28", "28", "Top corners of a bottom sheet"],
        ["handle/width", "36", "32", "Handle on a sheet"],
        ["handle/height", "5", "4", "Handle on a sheet"],
      ].map((row) => [el("span", "ty-name", row[0]), ...row.slice(1)])));

      panes.usage.replaceChildren(
        rows("Which step to pick", "Go from the inside out.", [
          ["Inside a control", "2 to 8: icon to text, title to the line under it."],
          ["Inside a component", "10 to 20: the sides of a field, a row or a dialog."],
          ["Between blocks", "24 to 32: between cards, and at the sides of a web page."],
          ["Around empty space", "40 and 48: above and below a message in an empty list."],
          ["A card inside a card", "The inner corner is the outer corner minus the padding between them. In radius/20 with 8 of padding, use radius/12."],
        ]),
        padding,
        change,
        points,
        behaviour,
        rows("Example: a drawer with a form", "How the sizes work together in the 640 drawer.", [
          ["Header and footer", "Stay in place. The body scrolls when the fields pass the height of the screen."],
          ["Groups", "Add a section title every 4 to 6 fields."],
          ["Line above the footer", "Shows only while the body is scrolled."],
          ["Width", "Always 640. The page behind it still stops at 1240."],
        ]),
        platform,
      );

      /* Code */
      const code = section("Code", "The token chosen above.");
      code.append(codeTab);
      panes.code.append(code);

      /* Specs */
      const specTable = (list) => table(["Token", "Value", "CSS variable", "For", "Used by", "Match"], list.map((token) => {
        const css = el("span", "ty-css");
        cssOf(token).forEach((name) => css.append(el("code", "", name)));
        return [el("span", "ty-name", token.name), { text: shown(token), className: "mono ty-size" }, css, token.use, token.parts, { text: "✓", className: "studio-ok" }];
      }));
      [["Spacing", "All 20 steps, in px on the web, pt on iOS and dp on Android.", SPACE], ["Radius", "All 11 corners.", RADIUS], ["Stroke", "All 7 line weights.", STROKE], ...SIZES.map(([, title, sub, list]) => [title, sub, list])].forEach(([title, sub, list]) => {
        const block = section(title, sub);
        block.append(specTable(list));
        panes.specs.append(block);
      });
      const code2 = section("Names that exist only in the code", "Older shortcuts that components still use. Each one gives the same value as a Figma step.");
      code2.append(table(["CSS variable", "Same as", "For"], [
        ["--gap-input-label", "space/2", "Label to value in a field"],
        ["--gap-day", "space/2", "Between days in a calendar"],
        ["--icon-gap-inline", "space/6", "Inline icon to text"],
        ["--pad-badge-feature-x", "space/7", "Sides of a feature badge"],
        ["--gap-button-icon", "space/8", "Icon to label in a button"],
        ["--icon-gap-default", "space/10", "Default icon to text"],
        ["--pad-badge-x", "space/10", "Sides of a badge"],
        ["--pad-chip-x, --icon-gap-nav", "space/12", "Sides of a chip, navigation icon to text"],
        ["--pad-input-x, --icon-gap-feature", "space/14", "Sides of a field, feature icon to text"],
        ["--pad-row-y", "space/14", "Top and bottom of a row"],
        ["--pad-command-x", "space/18", "Sides of the command menu field"],
        ["--pad-button-x, --pad-modal", "space/20", "Sides of a button, padding of a modal"],
        ["--inset-row", "space/52", "Row line that starts after the icon"],
      ].map(([css, same, use]) => {
        const names = el("span", "ty-css");
        css.split(", ").forEach((name) => names.append(el("code", "", name)));
        return [names, same, use];
      })));
      panes.specs.append(code2);

      /* Accessibility */
      const button = (options) => window.createButton({ label: "Continue", variant: "primary", ...options });
      const more = () => window.createButton({ label: "More", icon: "more", iconOnly: true, variant: "secondary", size: "sm" });
      const clear = el("div", "studio-ax-pair sp-ax-room");
      clear.append(window.createButton({ label: "Copy", variant: "secondary", size: "xs" }), window.createButton({ label: "Share", variant: "secondary", size: "xs" }));
      const bigger = button({ size: "lg" });
      bigger.classList.add("sp-ax-larger");
      const cut = el("div", "sp-ax-cut");
      cut.append(button({ size: "md", state: "focus" }));
      const notice = (width) => {
        const node = el("div", "sp-ax-screen");
        node.dataset.width = width;
        node.append(window.createFeedback({ kind: "alert", tone: "info", title: "New fees", description: "They start on 1 January." }));
        return node;
      };
      const line = (weight) => panel(window.createListItem({ title: "Payment" }), window.createDivider({ tone: "strong", weight }), window.createListItem({ title: "Refund" }));
      panes.accessibility.append(access("What the sizes do for touch, zoom and focus.", [
        ["Touch target", "At least 44 on iOS and the web, and 48 on Android. Keep the icon small and grow the area around it.",
          [[target(more(), "ios"), "iOS and web", "44 × 44"], [target(more(), "android"), "Android", "48 × 48 dp"]]],
        ["Small controls", "Button S and XS, chips and badges are shorter than that. Give them empty space around, or use a larger size on a phone.",
          [[clear, "Button XS, 28 high", "Space around it"], [button({ size: "lg" }), "On a phone", "Button L, 52 high"]]],
        ["Larger text", "On iOS and Android use the height as a minimum, so a button grows with the person's text size.",
          [[button({ size: "lg" }), "Usual text size", "52 high"], [bigger, "Larger text", "Taller, never cut"]], { stack: true }],
        ["Zoom on the web", "At 400% zoom the page is as narrow as a phone. Nothing may need sideways scrolling, so give panels a maximum width, not a fixed one.",
          [[notice("wide"), "100%", "As wide as it needs"], [notice("narrow"), "400%", "Shrinks with the page"]], { stack: true }],
        ["Focus", "The ring is stroke/focus. Leave room for it, and never cut it off with a hidden overflow.",
          [[button({ size: "md", state: "focus" }), "Room around it", "The ring shows"], [cut, "Hidden overflow", "The ring is cut"]]],
        ["Lines", "Do not use stroke/0-5 as the only sign of something. It can disappear on a low-density screen.",
          [[line("regular"), "stroke/default", "1 px, always there"], [line("hairline"), "stroke/0-5", "0.5 px, can disappear"]], { stack: true }],
      ]));

      panes.changelog.append(changelog([
        ["2026-12-24", "Docs", "The Accessibility tab shows each rule on real components. New: a drawn Do and Don't for corners, and a Match column in Specs. Every value there is the same in Figma and in the code."],
        ["2026-12-24", "Figma", "The checkbox has corners of 4 again. No component uses radius/5 now."],
        ["2026-12-24", "Code", "The checkbox and the shortcut key in the search field have the same corners."],
        ["2026-12-22", "Code", "Every spacing, size, radius, stroke and opacity variable now has the same name as in Figma. The old names are in the table below."],
        ["2026-12-22", "Code", "Added the steps that were only in Figma: space/1, space/3, radius/2, stroke/4 and size/icon-large."],
        ["2026-12-22", "Docs", "Page rebuilt: every token drawn with its value, its name in the code and the components that use it, and iOS and Android code."],
        ["2026-12-22", "Docs", "The iOS tab bar is listed as 58, the value of its Figma variable. The 84 before included the space under it."],
      ]));
      if (window.halaRenames) panes.changelog.append(window.halaRenames("space"));

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.screen = event.detail.platform === "web" ? "web" : "app";
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        codeTab.setPlatform(state.platform);
        draw();
      });
      draw();
    },
  });
})();
