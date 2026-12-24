/* Shadows docs page. Load after studio.js.
   GROUPS lists the effect styles of the Figma library. The values are read from styles/foundations.css in
   both themes, so the page always shows what the code uses.
   parts: Figma components that use the style. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !document.querySelector('[data-page="shadows"]')) return;
  const { build, el, codeBlock, table, section, access, arabic, contrast, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");

  /* shape: how the stage draws it. corner: the corner of the component that uses it.
     dark: the name of the Figma style for the Dark theme, when there is one. */
  const style = (name, css, use, parts, corner, shape = "panel", dark = "") => ({ name, css, use, parts, corner, shape, dark });
  const LEVELS = [
    style("Shadow/Raised", "--shadow-1", "The chosen part inside a control", "Segmented control, Icon toggle group, Toggle", 999, "control", "Shadow/Dark/Raised"),
    style("Shadow/Floating", "--shadow-2", "Messages and small menus over the page", "Toast, Notification, In-app banner, Split menu, Quantity stepper on a photo", 12, "panel", "Shadow/Dark/Floating"),
    style("Shadow/Overlay", "--shadow-3", "Sheets that come from the bottom", "Bottom sheet, Filter sheet, Date sheet, Date wheel, Time wheel, Snackbar", 20, "panel", "Shadow/Dark/Overlay"),
    style("Shadow/Dialog", "--shadow-4", "An alert that stops the person", "Alert dialog", 20, "panel", "Shadow/Dark/Dialog"),
  ];
  const PARTS = [
    style("Shadow/Modal", "--shadow-modal", "Dialog in the middle of the page", "Modal, Confirm dialog", 20),
    style("Shadow/Drawer", "--shadow-drawer-stage", "Panel at the side of the page", "Drawer, More filters drawer", 20, "panel", "Shadow/Dark/Overlay"),
    style("Shadow/Command", "--shadow-command", "Command menu", "Command menu", 20),
    style("Shadow/Menu", "--shadow-menu", "List under a field or a button", "Menu, Row menu, Time slot list", 12),
    style("Shadow/Menu-soft", "--shadow-menu-soft", "List that opens while typing", "Menu, Combobox kind", 12),
    style("Shadow/Popover", "--shadow-popover", "Small filter panel", "Multi-select popover, Amount range popover", 16),
    style("Shadow/Date", "--shadow-date", "Calendar and clock", "Calendar popover, Time columns, Time dial", 16),
    style("Shadow/Date-range", "--shadow-date-range", "Calendar with two months", "Date range panel", 16),
    style("Shadow/Prompt", "--shadow-ask", "Short question next to a field", "No Figma component uses it", 16),
    style("Shadow/Card", "--shadow-card", "Payment card on the page", "Payment card, set by hand on the card", 16, "panel", "Shadow/Dark/Card"),
    style("Shadow/Tabbar", "--shadow-tabbar", "Tab bar that floats over content", "Tab bar, Floating layout", 999, "bar", "Shadow/Dark/Tabbar"),
    style("Shadow/Key", "--shadow-key", "Bottom edge of a key", "Keypad, Keys style", 8, "key"),
    style("Shadow/Bar label", "", "Value above a bar in a chart", "No Figma component uses it", 8, "key"),
  ];
  const BRAND = [
    style("Shadow/Brand", "--shadow-brand", "Green glow under the primary action", "Button on Hover and Loading; Icon button, Arrow button, Split button and Quantity stepper at rest", 999, "glow", "Shadow/Dark/Brand"),
  ];
  const FOCUS = [
    style("Focus/Ring", "--focus-ring", "Keyboard focus on anything people press", "Button, Icon button, Chip, Segmented control, Checkbox, Radio, Toggle, Accordion item, Page button", 999, "control"),
    style("Focus/Input", "--shadow-input", "Field while typing", "Text field, Password field, Formatted field, Compact field, Textarea, Dropdown field", 12, "field"),
    style("Focus/Input-error", "--shadow-input-error", "Field with an error while typing", "In the code: Text field and Textarea with an error", 12, "field"),
    style("Focus/Strong", "--shadow-focus-strong", "Card people choose", "Selection card", 12, "field"),
    style("Focus/Soft", "--shadow-focus", "Pill with its menu open", "Filter pill, Open", 999, "control"),
    style("Focus/Control", "--shadow-control", "Small control while pressed", "Checkbox, Radio, Toggle", 4, "check"),
    style("Hover/Control", "--shadow-control-hover", "Small control under the pointer", "No Figma component uses it", 4, "check"),
  ];
  const GLASS = [
    style("Glass/Control", "--shadow-glass-control", "Light edge and soft shadow of a glass button", "Button and Icon button Glass, Glass control, Mobile top bar on iOS", 999, "glass"),
    style("Frost/12", "--card-badge-blur", "Blur under a badge on card art. The badge is solid white, so it needs none", "No Figma component uses it", 999, "frost"),
    style("Frost/6", "", "Blur under the white layer of a frozen card. The card stays sharp, so it needs none", "No Figma component uses it", 16, "frost"),
  ];
  const LINES = [
    style("Stroke/Inset", "--shadow-inset", "Line inside the edge, so the size does not grow", "In the code: QR code, bank logo", 12, "panel"),
    style("Stroke/Today", "--shadow-today", "Today in a calendar", "No Figma component uses it", 999, "day"),
  ];
  const GROUPS = [["levels", "Levels", LEVELS], ["parts", "One part", PARTS], ["brand", "Brand glow", BRAND], ["focus", "Focus", FOCUS], ["glass", "Glass", GLASS], ["lines", "Lines", LINES]];
  const ALL = GROUPS.flatMap(([, , list]) => list);
  const byName = new Map(ALL.map((item) => [item.name, item]));
  const FROST = { "Frost/12": 12, "Frost/6": 6 };
  /* Two styles have no variable. Their value is the Figma one. */
  const FIGMA_ONLY = { "Shadow/Bar label": "0 2px 8px rgba(0, 0, 0, 0.08)" };

  const themed = (mode, className) => {
    const node = el("div", `${className}${mode === "light" ? " studio-light" : ""}`);
    node.dataset.theme = mode;
    return node;
  };

  /* ---------- Values ---------- */

  const hex = (rgb) => `#${rgb.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  const boxShadow = (item) => FIGMA_ONLY[item.name] || `var(${item.css})`;

  const cache = new Map();
  /* Every layer as { inset, x, y, blur, spread, color, alpha }, first one on top. */
  function layers(item, theme) {
    const key = `${item.name}|${theme}`;
    if (cache.has(key)) return cache.get(key);
    if (item.name === "Focus/Ring") return [{ inset: false, x: 0, y: 0, blur: 0, spread: 2, color: "#0B8F6E", alpha: 100, gap: 4 }];
    if (item.name in FROST) return [];
    const holder = themed(theme, "");
    holder.style.cssText = "position:absolute;visibility:hidden";
    const probe = el("i");
    probe.style.boxShadow = boxShadow(item);
    holder.append(probe);
    scroll.append(holder);
    const text = getComputedStyle(probe).boxShadow;
    holder.remove();
    const found = text === "none" ? [] : text.split(/,(?![^(]*\))/).map((part) => {
      const color = part.match(/rgba?\(([^)]+)\)/)[1].split(/[ ,/]+/).filter(Boolean).map(Number);
      const [x, y, blur, spread] = part.replace(/rgba?\([^)]+\)/, "").match(/-?[\d.]+(?=px)/g).map(Number);
      return { inset: /inset/.test(part), x, y, blur, spread, color: hex(color.slice(0, 3)), alpha: Math.round((color[3] ?? 1) * 100) };
    });
    cache.set(key, found);
    return found;
  }

  const minus = (n) => String(n).replace("-", "\u2212");
  const line = (layer) => `${layer.inset ? "Inside, " : ""}${[layer.x, layer.y, layer.blur, layer.spread].map(minus).join(" ")}, ${layer.color} ${layer.alpha}%`;
  function shown(item, theme) {
    if (item.name in FROST) return [`Background blur ${FROST[item.name]}`];
    if (item.name === "Focus/Ring") return ["2 px ring in #0B8F6E, after a gap of 4 px"];
    return layers(item, theme).map(line);
  }
  const themeName = (item, theme) => (theme === "dark" && item.dark ? item.dark : item.name);

  /* ---------- Small helpers ---------- */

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

  /* ---------- Drawing ---------- */

  function surface(item) {
    if (item && item.name in FROST) {
      const card = el("div", "sh-card");
      card.append(window.createPaymentCard({ product: "purchase", size: "medium", state: "frozen", label: "Digital", last4: "3399" }));
      return card;
    }
    const box = el("i", "sh-surface");
    box.dataset.shape = item ? item.shape : "panel";
    if (!item) return box;
    box.style.borderRadius = `${item.corner}px`;
    if (item.name === "Focus/Ring") box.dataset.ring = "true";
    else box.style.boxShadow = boxShadow(item);
    return box;
  }

  function backdrop(item, className) {
    const box = el("div", className);
    if (item && item.shape === "glass") box.dataset.art = "true";
    box.append(surface(item));
    return box;
  }

  /* One row: the name, then the same style in Light and in Dark. */
  function board(items) {
    const list = el("div", "sh-board");
    items.forEach(([title, use, item]) => {
      const row = el("div", "sh-row");
      const head = el("div", "sp-head");
      head.append(el("h3", "", title), el("p", "", use));
      row.append(head);
      ["light", "dark"].forEach((theme) => {
        const cell = themed(theme, "sh-cell");
        if (item && item.name === "Shadow/Dialog") cell.dataset.room = "true";
        cell.append(el("span", "sh-theme", theme === "light" ? "Light" : "Dark"), surface(item));
        row.append(cell);
      });
      list.append(row);
    });
    return list;
  }

  /* Real components, each with the style it uses. */
  function gallery(items) {
    const wrap = el("div", "sh-gallery");
    ["light", "dark"].forEach((theme) => {
      const panel = themed(theme, "sh-panel");
      items.forEach(([name, draw]) => {
        const item = el("div", "sh-item");
        const holder = el("div", "sh-holder");
        holder.append(draw());
        item.append(holder, el("small", "", name));
        panel.append(item);
      });
      wrap.append(panel);
    });
    return wrap;
  }

  const onComponents = [
    ["Shadow/Raised", () => group({ kind: "segment", size: "sm", label: "Period", value: "week", options: [{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }] })],
    ["Shadow/Floating", () => window.createQuantityStepper({ surface: "raised", quantity: 2 })],
    ["Shadow/Brand", () => window.createButton({ label: "Send money", variant: "primary", size: "md", state: "hover" })],
    ["Shadow/Card", () => {
      const holder = el("div", "sh-card");
      holder.append(window.createPaymentCard({ product: "purchase", size: "medium", label: "Digital", last4: "3399" }));
      return holder;
    }],
  ];
  const onFocus = [
    ["Focus/Ring", () => window.createButton({ label: "Pay", variant: "primary", size: "md", state: "focus" })],
    ["Focus/Input", () => window.createInput({ label: "Full name", value: "Sara Ahmed", state: "focus" })],
    ["Focus/Soft", () => window.createFilterPill({ label: "Status", state: "open" })],
    ["Focus/Control", () => window.createChoice({ kind: "checkbox", label: "Save this card", checked: true, state: "pressed" })],
  ];

  /* ---------- Code ---------- */

  const words = (item) => item.name.replace(/^(Shadow|Focus|Glass|Frost|Hover|Stroke)\//, (all, first) => (first === "Shadow" ? "" : `${first} `)).split(/[ /-]+/);
  const constant = (item) => words(item).map((word, i) => (i ? word[0].toUpperCase() + word.slice(1) : word.toLowerCase())).join("");
  const pill = (item) => item.corner === 999;

  const SELECTOR = {
    "Hover/Control": ".my-control:hover",
    "Focus/Control": ".my-control:active",
    "Focus/Soft": '.my-pill[aria-expanded="true"]',
    "Shadow/Brand": ".my-button",
    "Shadow/Raised": '.my-segment[aria-checked="true"]',
    "Shadow/Tabbar": ".my-tab-bar",
    "Shadow/Card": ".my-card",
    "Shadow/Key": ".my-key",
    "Stroke/Inset": ".my-logo",
    "Stroke/Today": '.my-day[aria-current="date"]',
  };

  function webCode(item) {
    const out = [`/* ${item.name}. ${item.use}.${item.dark ? " It changes by itself in the Dark theme." : ""} */`];
    const rule = (selector, ...lines) => out.push(`${selector} {`, ...lines.map((text) => `  ${text}`), "}");
    if (item.name === "Focus/Ring") rule(".my-control:focus-visible", "outline: var(--focus-ring);", "outline-offset: var(--space-4);");
    else if (item.name in FROST) {
      out.push("/* The white layer hides the blur, so leave it out. */");
      rule(item.name === "Frost/12" ? ".my-badge" : ".my-tint", `background: var(${item.name === "Frost/12" ? "--card-on-dark" : "--card-tint-frozen"});`);
    } else if (item.name === "Glass/Control") rule(".my-glass", "background: var(--glass-fill);", "border: var(--stroke-default) solid var(--glass-stroke);", "backdrop-filter: blur(var(--glass-blur));", "box-shadow: var(--shadow-glass-control);");
    else if (/^Focus\/(Input|Strong)/.test(item.name)) rule(item.name === "Focus/Strong" ? ".my-card:focus-within" : ".my-field:focus-within", `border-color: var(${{ "Focus/Input": "--text-primary", "Focus/Input-error": "--error", "Focus/Strong": "--action-primary" }[item.name]});`, `box-shadow: var(${item.css});`);
    else if (!item.css) {
      out.push("/* There is no variable for it yet. */");
      rule(".my-label", `box-shadow: ${FIGMA_ONLY[item.name]};`);
    } else rule(SELECTOR[item.name] || ".my-panel", ...((LEVELS.includes(item) || PARTS.includes(item)) && item.name !== "Shadow/Card" ? ["background: var(--background-primary);"] : []), `box-shadow: var(${item.css});`);
    return out.join("\n");
  }

  const alpha = (layer) => (layer.alpha / 100).toString();
  const same = (item) => JSON.stringify(layers(item, "light")) === JSON.stringify(layers(item, "dark"));

  function iosCode(item) {
    if (item.name === "Focus/Ring") return ["// iOS and iPadOS draw the keyboard focus for you.", "// Use the system Button, and give a custom view the right shape.", "Button(\"Pay\", action: pay)", "    .contentShape(.focusEffect, .capsule)"].join("\n");
    if (item.name === "Frost/6") return ["// A white layer over the card. No blur, so the words stay sharp.", "card", "    .overlay {", "        RoundedRectangle(cornerRadius: 16)", "            .fill(.white.opacity(0.38))", "    }"].join("\n");
    if (item.name in FROST) return ["// A solid badge. No blur, because nothing shows through it.", "Text(\"Frozen\")", "    .foregroundStyle(Color(red: 12 / 255, green: 31 / 255, blue: 26 / 255))", "    .padding(.horizontal, 10)", "    .background(.white, in: .capsule)"].join("\n");
    if (item.name === "Glass/Control") return ["// iOS 26: Liquid Glass draws its own edge and shadow. Do not add this one.", "Button(\"Close\", systemImage: \"xmark\", action: close)", "    .labelStyle(.iconOnly)", "    .buttonStyle(.glass)"].join("\n");
    if (LINES.includes(item)) {
      const [layer] = layers(item, "light");
      return [`// ${item.name}`, "content", "    .overlay {", `        ${pill(item) ? "Circle()" : `RoundedRectangle(cornerRadius: ${item.corner})`}`, `            .strokeBorder(Color(.${item.name === "Stroke/Today" ? "brand600" : "borderDefault"}), lineWidth: ${layer.spread})`, "    }"].join("\n");
    }
    const list = (theme) => layers(item, theme).map((layer) => {
      const rgb = layer.color === "#FFFFFF" ? ".white" : layer.color === "#000000" ? ".black" : `Color(red: ${parseInt(layer.color.slice(1, 3), 16)} / 255, green: ${parseInt(layer.color.slice(3, 5), 16)} / 255, blue: ${parseInt(layer.color.slice(5, 7), 16)} / 255)`;
      return `        ShadowLayer(color: ${rgb}.opacity(${alpha(layer)}), blur: ${layer.blur}, y: ${layer.y}, spread: ${layer.spread}),`;
    });
    const name = constant(item);
    const shape = pill(item) ? ".capsule" : `.rect(cornerRadius: ${item.corner})`;
    return [
      "struct ShadowLayer {",
      "    var color: Color",
      "    var blur: CGFloat",
      "    var y: CGFloat",
      "    var spread: CGFloat",
      "}",
      "",
      `// ${item.name}${same(item) ? "" : ` and ${item.dark}`}`,
      "extension [ShadowLayer] {",
      ...(same(item)
        ? [`    static var ${name}: Self {`, "        [", ...list("light").map((text) => `    ${text}`), "        ]", "    }"]
        : [`    static func ${name}(_ scheme: ColorScheme) -> Self {`, "        scheme == .dark ? [", ...list("dark").map((text) => `    ${text}`), "        ] : [", ...list("light").map((text) => `    ${text}`), "        ]", "    }"]),
      "}",
      "",
      "extension View {",
      "    // SwiftUI .shadow has no spread, so draw the shape itself:",
      "    // shrink it, blur it by half the Figma blur, and move it down.",
      "    func halaShadow(_ layers: [ShadowLayer], in shape: some InsettableShape) -> some View {",
      "        background {",
      "            ForEach(layers.indices, id: \\.self) { index in",
      "                shape",
      "                    .inset(by: -layers[index].spread)",
      "                    .fill(layers[index].color)",
      "                    .blur(radius: layers[index].blur / 2)",
      "                    .offset(y: layers[index].y)",
      "            }",
      "        }",
      "    }",
      "}",
      "",
      ...(same(item) ? [] : ["@Environment(\\.colorScheme) private var scheme", ""]),
      "content",
      `    .background(Color(.${BRAND.includes(item) ? "actionPrimary" : "backgroundPrimary"}), in: ${shape})`,
      `    .halaShadow(.${name}${same(item) ? "" : "(scheme)"}, in: ${shape})`,
    ].join("\n");
  }

  function androidCode(item) {
    const shape = pill(item) ? "CircleShape" : `RoundedCornerShape(${item.corner}.dp)`;
    if (item.name === "Focus/Ring") return [
      "// Material components show their own focus state.",
      "// For your own control: a 2 dp ring after a 4 dp gap.",
      "val interactionSource = remember { MutableInteractionSource() }",
      "val focused by interactionSource.collectIsFocusedAsState()",
      "val ring = if (focused) HalaTheme.colors.actionPrimary else Color.Transparent",
      "",
      "Box(",
      "    modifier = Modifier",
      "        .border(2.dp, ring, CircleShape)",
      "        .padding(6.dp)",
      "        .clip(CircleShape)",
      "        .clickable(",
      "            interactionSource = interactionSource,",
      "            indication = ripple(),",
      "            role = Role.Button,",
      "            onClick = onPay,",
      "        ),",
      ") {",
      "    content()",
      "}",
    ].join("\n");
    if (item.name === "Frost/6") return ["// A white layer over the card. No blur, so the words stay sharp.", "Box(", "    modifier = Modifier", "        .matchParentSize()", "        .background(Color.White.copy(alpha = 0.38f), RoundedCornerShape(16.dp)),", ")"].join("\n");
    if (item.name in FROST) return ["// A solid badge. No blur, because nothing shows through it.", "Text(", "    text = \"Frozen\",", "    color = Color(0xFF0C1F1A),", "    modifier = Modifier", "        .background(Color.White, CircleShape)", "        .padding(horizontal = 10.dp),", ")"].join("\n");
    if (item.name === "Glass/Control") return ["// Android bars and buttons are not glass. Use the tonal button.", "FilledTonalIconButton(onClick = onClose) {", "    Icon(painterResource(R.drawable.close), contentDescription = \"Close\")", "}"].join("\n");
    if (LINES.includes(item)) {
      const [layer] = layers(item, "light");
      return [`// ${item.name}. Compose draws a border inside the edge.`, "Box(", `    modifier = Modifier.border(${layer.spread}.dp, HalaTheme.colors.${item.name === "Stroke/Today" ? "brand600" : "borderDefault"}, ${shape}),`, ") {", "    content()", "}"].join("\n");
    }
    const list = (theme, pad) => layers(item, theme).map((layer) => {
      const a = Math.round((layer.alpha / 100) * 255).toString(16).padStart(2, "0").toUpperCase();
      const bits = [`radius = ${layer.blur}.dp`, `color = Color(0x${a}${layer.color.slice(1)})`];
      if (layer.spread) bits.push(`spread = ${layer.spread < 0 ? `(${layer.spread})` : layer.spread}.dp`);
      if (layer.y) bits.push(`offset = DpOffset(0.dp, ${layer.y}.dp)`);
      return `${pad}Shadow(${bits.join(", ")}),`;
    });
    const name = constant(item);
    return [
      "// Needs Compose UI 1.9 or later. Modifier.shadow() has no spread.",
      "fun Modifier.halaShadow(shape: Shape, layers: List<Shadow>): Modifier =",
      "    layers.fold(this) { modifier, layer -> modifier.dropShadow(shape, layer) }",
      "",
      `// ${item.name}${same(item) ? "" : ` and ${item.dark}`}`,
      ...(same(item)
        ? [`val ${name}Shadow = listOf(`, ...list("light", "    "), ")"]
        : [`val ${name}Shadow = if (isSystemInDarkTheme()) {`, "    listOf(", ...list("dark", "        "), "    )", "} else {", "    listOf(", ...list("light", "        "), "    )", "}"]),
      `val shape = ${shape}`,
      "",
      "Box(",
      "    modifier = Modifier",
      `        .halaShadow(shape, ${name}Shadow)`,
      `        .background(HalaTheme.colors.${BRAND.includes(item) ? "actionPrimary" : "backgroundPrimary"}, shape),`,
      ") {",
      "    content()",
      "}",
    ].join("\n");
  }

  const codeNotes = {
    web: "Variables from styles/foundations.css. They hold the Light and the Dark value.",
    ios: "Sheets, alerts and menus from the system already have their shadow. Use this on your own surface.",
    android: "Material sheets, dialogs and menus already have their shadow. Use this on your own surface.",
  };

  /* ---------- Page ---------- */

  const startPlatform = ["ios", "android", "web"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "ios";
  const state = {
    group: "levels",
    item: "Shadow/Floating",
    platform: startPlatform,
    theme: scroll?.dataset.theme === "dark" ? "dark" : "light",
  };
  const listOf = (key) => GROUPS.find(([id]) => id === key)[2];
  const short = (name) => (state.group === "levels" || state.group === "parts" || state.group === "brand" ? name.split("/")[1] : name.replace("/", " "));

  build({
    page: "shadows",
    group: ["Foundations", "#space"],
    title: "Shadows",
    updated: "24 Dec 2026",
    lede: "A shadow means something floats above the page. Most cards have none.",
    figma: `${FIGMA_FILE}?node-id=142-27`,
    source: `${REPO}/styles/foundations.css`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(() => {
        const item = byName.get(state.item);
        return { web: webCode(item), ios: iosCode(item), android: androidCode(item) };
      }, codeNotes, state.platform);

      function draw() {
        const item = byName.get(state.item);
        api.props.replaceChildren();
        choose(api.props, "Group", GROUPS.map(([key, title]) => [key, title]), state.group, (value) => {
          state.group = value;
          state.item = value === "levels" ? "Shadow/Floating" : listOf(value)[0].name;
          draw();
        });
        if (listOf(state.group).length > 1) choose(api.props, "Style", listOf(state.group).map(({ name }) => [name, short(name)]), state.item, (value) => { state.item = value; draw(); });

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => { state.theme = value; draw(); }));
        bar.append(el("span", "studio-stage-name", themeName(item, state.theme)), tools);

        const stage = themed(state.theme, "ty-stage sh-stage");
        const facts = el("dl", "ty-facts sp-facts");
        [["Value: x, y, blur, spread", shown(item, state.theme)], ["In code", [item.css || "No CSS variable"]], ["Used for", item.use], ["Used by", item.parts]].forEach(([term, value], i) => {
          const fact = el("div");
          const dd = el("dd");
          if (Array.isArray(value)) dd.append(...value.map((text) => (i ? el(item.css ? "code" : "span", "", text) : el("span", "sh-value", text))));
          else dd.textContent = value;
          fact.append(el("dt", "", i || (item.name !== "Focus/Ring" && !(item.name in FROST)) ? term : "Value"), dd);
          facts.append(fact);
        });
        const box = backdrop(item, "ty-box sh-box");
        if (["Shadow/Dialog", "Shadow/Modal", "Shadow/Command"].includes(item.name)) box.dataset.room = "true";
        stage.append(box, facts);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      /* Overview */
      const levels = withId("shadow-levels", section("Levels", "The higher it floats, the larger and softer the shadow."));
      levels.append(board([
        ["Flat", "A card on the page. No shadow.", null],
        ["Raised", LEVELS[0].use, LEVELS[0]],
        ["Floating", LEVELS[1].use, LEVELS[1]],
        ["Overlay", LEVELS[2].use, LEVELS[2]],
        ["Dialog", LEVELS[3].use, LEVELS[3]],
        ["Primary glow", BRAND[0].use, BRAND[0]],
        ["Card lift", byName.get("Shadow/Card").use, byName.get("Shadow/Card")],
        ["Floating tab bar", byName.get("Shadow/Tabbar").use, byName.get("Shadow/Tabbar")],
      ]));
      const real = withId("shadow-components", section("On components", "The component brings its own shadow. You do not add one."));
      real.append(gallery(onComponents));
      const focus = withId("shadow-focus", section("Focus and touch", "A ring or a soft halo around the control. It never changes the size."));
      focus.append(gallery(onFocus));
      const dodont = withId("shadow-rules", section("Do and don't", "Four habits that keep a shadow meaningful."));
      const accounts = (wrong) => {
        /* On Light in both themes: a shadow does not show on a black page. */
        const page = themed("light", "sh-dd-page");
        if (wrong) page.dataset.wrong = "true";
        [["Main account", window.halaSample.balance], ["Payroll account", 268400]].forEach(([title, amount]) => {
          const card = el("div", "sh-dd-card");
          card.append(window.createListItem({ title, side: window.createAmount(amount, { size: "s" }) }));
          page.append(card);
        });
        return page;
      };
      dodont.append(doDont(
        ["Leave cards flat on the page.", accounts(false)],
        ["Add a shadow to every card to separate it from the page.", accounts(true)],
      ), rules([
        [true, "Pick the style by what floats: Floating for a toast, Modal for a modal, Menu for a list."],
        [false, "Use a black or hand-made shadow on a Light screen."],
        [true, "Keep the green glow for the primary action."],
        [false, "Blur the page behind a modal. Use the scrim colour only."],
        [true, "On a Dark screen in Figma, use the Shadow/Dark style where one exists."],
        [false, "Use the Light shadows on a Dark screen. They disappear on the dark background."],
      ]));
      panes.overview.append(levels, real, focus, dodont);

      /* Usage */
      panes.usage.replaceChildren(
        rows("Which shadow to pick", "Ask what floats, and how much of the page it covers.", [
          ["It is part of the page", "No shadow. Separate it with a background colour or a line."],
          ["It moves inside a control", "Shadow/Raised: the chosen segment, the knob of a toggle."],
          ["It opens next to a field or a button", "Shadow/Menu for a list, Shadow/Popover for a small panel, Shadow/Date for a calendar."],
          ["It shows a message", "Shadow/Floating for a toast or a notification, Shadow/Overlay for a snackbar."],
          ["It covers the page", "Shadow/Modal, Shadow/Drawer, or Shadow/Overlay for a sheet. They sit on a scrim."],
          ["It stops the person", "Shadow/Dialog, only for an alert dialog."],
        ]),
        rows("How the shadows are made", "What makes them soft and not black.", [
          ["Ink, not black", "In Light the colour is ink, #0C1F1A, so the shadow stays close to the green family."],
          ["Smaller than the surface", "Large shadows have a negative spread. The shadow shows under the surface, not at its sides."],
          ["Straight down", "The light comes from above. A shadow never moves to the side, so it needs no change in Arabic."],
          ["Dark theme", "Raised, Floating, Overlay, Dialog and Drawer use a deeper black, and a thin white edge at 6%. Surfaces also get lighter as they rise."],
        ]),
        rows("Together with other things", "", [
          ["Two floating surfaces", "Each one keeps its own shadow. Do not make the top one stronger."],
          ["A surface in a scrolling area", "Leave room around it, so the edge of the area does not cut the shadow."],
          ["Animation", "Fade and move the surface. The shadow comes with it, so do not animate the shadow alone."],
        ]),
      );

      /* Code */
      const code = section("Code", "The style chosen above.");
      code.append(codeTab);
      panes.code.append(code);

      /* Specs */
      const specTable = (list) => table(["Style", "Light", "Dark", "CSS variable", "Used by", "Match"], list.map((item) => {
        const names = el("span", "ty-css");
        names.append(el("span", "ty-name", item.name));
        if (item.dark) names.append(el("span", "ty-name sh-second", item.dark));
        const value = (theme) => {
          const cell = el("span", "ty-css sh-value");
          shown(item, theme).forEach((text) => cell.append(el("span", "", text)));
          return cell;
        };
        return [names, value("light"), JSON.stringify(shown(item, "light")) === JSON.stringify(shown(item, "dark")) ? el("span", "ty-same", "Same") : value("dark"), item.css ? { text: item.css, code: true } : "No CSS variable", item.parts, item.css ? { text: "✓", className: "studio-ok" } : ""];
      }));
      [["Levels", "The numbers are x, y, blur and spread in px, then the colour.", LEVELS], ["One part", "Made for one kind of surface.", PARTS], ["Brand glow", "", BRAND], ["Focus, hover and pressed", "Drawn outside the control.", FOCUS], ["Glass", "For glass on iOS and for card art.", GLASS], ["Lines", "Drawn inside the edge.", LINES]].forEach(([title, sub, list]) => {
        const block = section(title, sub);
        block.append(specTable(list));
        panes.specs.append(block);
      });
      const extra = section("Names that exist only in the code", "Helpers that components use.");
      extra.append(table(["CSS variable", "Value", "For"], [
        ["--shadow-0", "None", "Turns a shadow off"],
        ["--shadow-glass-highlight", "The light edge of Glass/Control alone", "Glass bars, which have no shadow under them"],
        ["--shadow-selected", "1 px line inside the edge, action/primary", "Chosen item"],
      ].map(([css, value, use]) => [{ text: css, code: true }, value, use])));
      panes.specs.append(extra);

      /* Accessibility */
      const menu = (lang) => window.createOverlay({ kind: "menu", inline: true, lang, items: lang === "ar" ? [["تعديل الاسم", "pencil"], ["تجميد البطاقة", "snowflake"]] : [["Edit name", "pencil"], ["Freeze card", "snowflake"]] });
      const scrim = el("div", "sh-ax-scrim");
      scrim.append(window.createOverlay({ kind: "modal", inline: true, title: "Rename card", text: "Only your team sees this name.", content: [], actions: [window.createButton({ label: "Save", size: "sm" })] }));
      const ring = (theme) => {
        const holder = themed(theme, "sh-ax-page");
        holder.append(window.createButton({ label: "Pay", variant: "primary", size: "md", state: "focus" }));
        const [, , value, tone] = contrast({ text: "--brand-600", fill: "--background-canvas", theme, need: 3 });
        return [holder, `Ring on the page, ${theme === "dark" ? "Dark" : "Light"}`, value, tone];
      };
      const flat = el("div", "sh-ax-flat");
      flat.append(window.createQuantityStepper({ surface: "raised", quantity: 2 }));
      const glass = (solid) => {
        const art = el("div", "sh-ax-art");
        const bar = el("span", "sh-ax-bar", "Cards");
        if (solid) bar.dataset.solid = "true";
        art.append(el("i"), bar);
        return art;
      };
      panes.accessibility.append(access("A shadow helps the eye. It is never the only sign.", [
        ["Edges", "Many people do not see a soft shadow. A menu or a field keeps its border, and a modal keeps its scrim.",
          [[menu("en"), "Menu", "Border and shadow"], [scrim, "Modal", "Scrim and shadow"]], { stack: true }],
        ["Focus", "The ring is 2 px and stands out from the page by more than 3 : 1 in both themes. Never remove it.",
          [ring("light"), ring("dark")]],
        ["Halos", "Focus/Input and Focus/Soft are too light to be the only sign. The border changes colour at the same time.",
          [[window.createInput({ label: "Full name", value: "Sara Ahmed", state: "focus" }), "Focus/Input", "New border and halo"], [window.createFilterPill({ label: "Status", state: "open" }), "Focus/Soft", "New border and halo"]], { stack: true }],
        ["High contrast on Windows", "The browser removes every box-shadow there. That is why the focus ring is an outline.",
          [[window.createButton({ label: "Pay", variant: "primary", size: "md", state: "focus" }), "Focus ring", "Outline, it stays"], [flat, "Shadow", "Removed"]]],
        ["Reduce Transparency on iOS", "The system makes its glass and materials solid. Check that the words on them still read.",
          [[glass(false), "Usual", "The page shows through"], [glass(true), "Reduce Transparency", "Solid"]], { stack: true }],
        ["Arabic and RTL", "The light comes from above, so a shadow never moves to the side. It is the same in both languages.",
          [[menu("en"), "English", "Straight down"], [arabic(menu("ar")), "العربية", "Straight down"]], { stack: true }],
      ]));

      panes.changelog.append(changelog([
        ["2026-12-24", "Docs", "The Accessibility tab shows each rule on real components. New: a drawn Do and Don't for cards, and a Match column in Specs for the values that are the same in Figma and in the code."],
        ["2026-12-24", "Code", "The variable --card-badge-blur is 12 px, like Frost/12 in Figma. It was 6."],
        ["2026-12-24", "Figma", "In Dark, a drawer uses Shadow/Dark/Overlay. The cards on the board name the right parts, and the green glow says 0 8 24 in Light."],
        ["2026-12-24", "Code", "The drawer has the same dark shadow, with a thin light edge."],
        ["2026-12-23", "Code", "Three styles that no Figma component uses are marked: Hover/Control, Frost/12 and Frost/6. The toggle and the card badge do not use them any more."],
        ["2026-12-22", "Code", "Accordion, filter sheet, row menus, icon buttons, glass buttons and the quantity stepper now use the same shadow as in Figma."],
        ["2026-12-22", "Docs", "Page rebuilt: all 30 styles in Light and Dark with their values, the components that use them, and iOS and Android code."],
        ["2026-12-22", "Docs", "Modals are listed with Shadow/Modal and calendars with Shadow/Date, the styles their Figma components use."],
      ]));

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        codeTab.setPlatform(state.platform);
        draw();
      });
      draw();
    },
  });
})();
