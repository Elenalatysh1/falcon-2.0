/* Icons docs page. Load after studio.js.
   Every icon comes from icons/library.json. LIBRARY lists the everyday names in icons/api.js. MOTIONS lists the animated icons that the code has.
   Values are read from styles/foundations.css, so the page always shows what the code uses. */
(function () {
  const studio = window.halaStudio;
  const iconSet = window.halaIcons;
  if (!studio || !iconSet || !document.querySelector('[data-page="icons"]')) return;
  const { build, el, codeBlock, table, section, access, target, arabic, contrast, lightReset, FIGMA_FILE, REPO } = studio;
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");

  /* ---------- Data ---------- */

  const LIBRARY = [
    ["Navigation", [["Home", "home"], ["Dashboard", "dashboard"], ["Transactions", "transactions"], ["Transfers", "transfers"], ["Payroll", "payroll"], ["Cards", "cards"], ["SADAD", "sadad"], ["POS", "pos"], ["eCommerce", "ecommerce"], ["Invoicing", "invoicing"], ["Food delivery", "food-delivery"], ["Locations", "locations"], ["Users", "users"], ["Documents", "documents"], ["Help", "help"], ["Settings", "settings"]]],
    ["Money", [["Account", "account"], ["Wallet", "wallet"], ["Cash", "cash"], ["Savings", "savings"], ["Income", "income"], ["Outgoing", "outgoing"], ["Trend up", "trend-up"], ["Trend down", "trend-down"], ["Bar chart", "bar-chart"], ["Line chart", "line-chart"], ["Percent", "percent"], ["Refund", "refund"], ["QR pay", "qr-pay"], ["Contactless", "contactless"]]],
    ["Actions", [["Add", "add"], ["Close", "close"], ["Confirm", "confirm"], ["Edit", "edit"], ["Delete", "delete"], ["Backspace", "backspace"], ["Copy", "copy"], ["Download", "download"], ["Upload", "upload"], ["Share", "share"], ["Filter", "filter"], ["Adjust", "adjust"], ["Search", "search"], ["Refresh", "refresh"], ["More", "more"], ["Open link", "open-link"], ["Link", "link-2"]]],
    ["Security", [["Lock", "lock"], ["Unlock", "unlock"], ["Verified", "verified"], ["Fingerprint", "fingerprint"], ["Face ID", "face-id"], ["Show", "show"], ["Hide", "hide"], ["Freeze", "freeze"], ["Key", "key"], ["Sign out", "sign-out"]]],
    ["Status", [["Success", "success"], ["Error", "error"], ["Warning", "warning"], ["Info", "info"], ["Pending", "pending"], ["Notifications", "notifications"], ["Muted", "muted"], ["Offline", "offline"]]],
    ["Business and content", [["Company", "company"], ["Shop", "shop"], ["Delivery", "delivery"], ["Product", "product"], ["Tag", "tag"], ["Calendar", "calendar"], ["Camera", "camera"], ["Image", "image"], ["Attachment", "attachment"], ["Email", "email"], ["Phone", "phone"], ["Chat", "chat"], ["Language", "language"], ["Support", "support"], ["24h support", "support-24"], ["Gift", "gift"], ["Sparkles", "sparkles"]]],
    ["Arrows", [["Back", "back"], ["Forward", "forward"], ["Expand", "expand"], ["Collapse", "collapse"], ["Next", "next"], ["Previous", "previous"], ["Sort", "sort"], ["Sidebar", "sidebar"]]],
  ];

  /* key, name, icon, tile, use */
  const SIZES = [
    ["inline", "Inline", 16, 28, "Next to small text: small buttons, menus, breadcrumbs."],
    ["default", "Default", 20, 36, "Most places: buttons, list rows, dropdown fields, the sidebar."],
    ["nav", "Navigation", 22, 40, "Tab bar and quick actions."],
    ["feature", "Feature", 28, 56, "Empty states and large tiles."],
  ];
  const FIXED = [
    ["--size-icon-badge-small", "Badge, Small"],
    ["--size-icon-trend", "Trend arrow next to a percentage"],
    ["--size-icon-badge", "Badge, Medium"],
    ["--size-icon-badge-large", "Badge, Large. Filter pill"],
    ["--size-icon-small", "Accordion, large search field"],
    ["--size-icon-large", "Keypad"],
  ];

  /* The modes of the Icon colour collection in Figma. main and soft are the first and the second tone. */
  const MODES = [
    ["default", "Default", "--text-primary", "--text-tertiary", "On the page and on cards", ""],
    ["secondary", "Secondary", "--text-secondary", "--text-tertiary", "Sidebar and tab bar items at rest, field icons", ""],
    ["tertiary", "Tertiary", "--text-tertiary", "--text-tertiary", "Quiet marks", ""],
    ["brand", "Brand", "--text-selected", "--text-selected", "The chosen item, brand tiles", ""],
    ["error", "Error", "--status-error-text", "--status-error-text", "Declined, failed, delete", ""],
    ["info", "Info", "--status-info-text", "--status-info-text", "Info tiles and notes", ""],
    ["warning", "Warning", "--status-warning-text", "--status-warning-text", "Warning tiles, near a limit", ""],
    ["disabled", "Disabled", "--text-disabled", "--text-disabled", "Anything people cannot press now", ""],
    ["on-inverse", "On inverse", "--text-on-inverse", "--text-on-inverse", "On ink: snackbar, ink button", "--background-inverse"],
    ["on-action", "On action", "--text-on-action", "--text-on-action", "On green: primary button", "--action-primary"],
  ];
  const modeOf = (key) => MODES.find(([id]) => id === key);
  const sizeOf = (key) => SIZES.find(([id]) => id === key);

  /* motion, name, icons, what moves, how, use */
  const MOTIONS = [
    ["spin", "Spin", ["refresh"], "Whole icon", "One turn against the clock, 1 s, even speed", "Refreshing"],
    ["pop", "Pop", ["success"], "Whole icon", "Grows from 60% to 110%, then 100%, in 0.4 s. Plays once", "Success, done"],
    ["ring", "Ring", ["notifications"], "Bell, from its top", "Swings for 0.5 s, then rests", "New notification"],
    ["nudge", "Nudge", ["chevron-down"], "Whole icon", "1 px down and back", "More below"],
    ["scan-line", "Scan line", ["fingerprint", "face-id", "qr-pay"], "A line", "Goes down and back up", "Biometric sign-in, scanning a code"],
    ["ticking", "Ticking", ["pending"], "Hands", "A quarter turn every 0.25 s", "Waiting, code countdown"],
    ["signal", "Signal", ["contactless"], "Waves", "Light up from the centre outward", "Connecting, waiting for a tap"],
    ["blink", "Blink", ["show"], "Whole icon", "Closes and opens", "Show and hide"],
    ["twinkle", "Twinkle", ["sparkles"], "Star and sparkle", "The star grows a little while the sparkle fades", "New feature"],
    ["tap", "Tap", ["cards"], "Whole icon", "Tilts 12° and dips, like a card on a reader", "Card payment"],
    ["lock", "Lock", ["lock"], "Shackle", "Snaps 1 px down", "Card frozen"],
    ["unlock", "Unlock", ["unlock"], "Shackle", "Lifts 1 px", "Card active again"],
    ["drop", "Drop", ["locations"], "Whole icon", "Lifts 1 px and drops back", "Location set"],
    ["lid", "Lid", ["delete"], "Lid", "Lifts 1 px and tilts 10°", "Delete"],
  ];
  const MOVING = MOTIONS.flatMap(([motion, label, names]) => names.map((name) => [name, motion, label]));

  /* ---------- Drawing ---------- */

  const pascal = (kebab) => kebab.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  const halaName = (key) => iconSet.catalog[key] || key;
  /* chevron-down is only on the animated board, so it has no label in LIBRARY. */
  const labelOf = (key) => (LIBRARY.flatMap(([, items]) => items).find(([, name]) => name === key) || ["Chevron down"])[0];
  const mirrors = (key) => iconSet.mirror.has(halaName(key));

  function draw(name, { size = "default", mode = "", animated } = {}) {
    const node = iconSet.icons[pascal(halaName(name))];
    const parts = animated !== undefined && Boolean(node.animated);
    const svg = iconSet.createElement(node, { animated: parts });
    if (parts) svg.dataset.animated = animated ? "on" : "off";
    svg.classList.add("hala-icon");
    svg.dataset.size = size;
    if (mirrors(name)) svg.dataset.mirror = "true";
    if (mode) paint(svg, mode);
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function paint(node, key) {
    const [, , main, soft] = modeOf(key);
    node.style.color = `var(${main})`;
    node.style.setProperty("--icon-secondary", `var(${soft})`);
  }

  const themed = (theme, className) => {
    const node = el("div", `${className}${theme === "light" ? " studio-light" : ""}`);
    node.dataset.theme = theme;
    return node;
  };

  const segment = (label, options, value, onChange) => group({ kind: "segment", size: "sm", label, value, onChange, options: options.map(([key, text]) => ({ value: key, label: text })) });

  function choose(host, title, options, value, onChange) {
    const row = el("div", "studio-prop");
    row.append(el("span", "", title), group({ kind: "choice", size: "sm", label: title, options: options.map(([key, text]) => ({ value: key, label: text })), value, onChange }));
    host.append(row);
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

  /* A label on the left, the drawing on the right. */
  function board(items) {
    const list = el("div", "ic-board");
    items.forEach(([title, use, ...nodes]) => {
      const row = el("div", "ic-row");
      const head = el("div", "sp-head");
      head.append(el("h3", "", title), el("p", "", use));
      const body = el("div", "ic-row-body");
      body.append(...nodes);
      row.append(head, body);
      list.append(row);
    });
    return list;
  }

  /* ---------- Animated icons ---------- */

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* Same as setAnimated() in icons/api.js: stopping finishes the current loop. */
  function setPlaying(svg, on) {
    if (on) {
      svg.dataset.animated = "on";
      return;
    }
    if (svg.dataset.animated !== "on") return;
    if (!svg.getAnimations({ subtree: true }).some((a) => a.playState === "running")) {
      svg.dataset.animated = "off";
      return;
    }
    svg.dataset.animated = "stopping";
    const rest = () => {
      svg.removeEventListener("animationiteration", rest);
      svg.removeEventListener("animationend", rest);
      if (svg.dataset.animated === "stopping") svg.dataset.animated = "off";
    };
    svg.addEventListener("animationiteration", rest);
    svg.addEventListener("animationend", rest);
  }

  function animatedGrid() {
    const wrap = el("div", "ic-animated");
    const grid = el("div", "ic-grid");
    const cells = MOVING.map(([name, , label]) => {
      const button = el("button", "ic-cell");
      button.type = "button";
      const svg = draw(name, { size: "feature", mode: "default", animated: false });
      const text = el("span", "ic-cell-text");
      text.append(el("b", "", labelOf(name)), el("small", "", label));
      button.append(svg, text);
      const press = (on) => {
        button.setAttribute("aria-pressed", String(on));
        setPlaying(svg, on);
      };
      press(false);
      button.addEventListener("click", () => {
        press(button.getAttribute("aria-pressed") !== "true");
        sync();
      });
      grid.append(button);
      return { button, press };
    });
    const holder = el("div", "ic-play");
    function sync() {
      const on = cells.some(({ button }) => button.getAttribute("aria-pressed") === "true");
      if (holder.dataset.on === String(on)) return;
      const hadFocus = holder.contains(document.activeElement);
      holder.dataset.on = String(on);
      const button = window.createButton({ label: on ? "Stop all" : "Play all", variant: "secondary", size: "sm" });
      button.addEventListener("click", () => {
        cells.forEach(({ press }) => press(!on));
        sync();
      });
      holder.replaceChildren(button);
      if (hadFocus) button.focus();
    }
    sync();
    const note = el("p", "ic-note", "Reduce Motion is on, so only Refresh moves. The other icons stay still.");
    const syncNote = () => { note.hidden = !reduceMotion.matches; };
    syncNote();
    reduceMotion.addEventListener("change", syncNote);
    wrap.append(holder, note, grid);
    return wrap;
  }

  /* ---------- Code ---------- */

  const camel = (name) => name.replace(/-(\w)/g, (all, letter) => letter.toUpperCase());
  const asset = (name) => name.replace(/-/g, "_");
  const token = (css) => camel(css.replace(/^--/, ""));

  function webCode({ icon, size, mode }) {
    const options = [];
    if (size !== "default") options.push(`size: "${size}"`);
    if (["default", "secondary"].includes(mode)) options.push(`tone: "${mode}"`);
    const out = [
      'import { icon } from "./icons/api.js";',
      "",
      `const glyph = icon("${icon}"${options.length ? `, { ${options.join(", ")} }` : ""});`,
    ];
    if (!["default", "secondary"].includes(mode)) out.push(`glyph.style.color = "var(${modeOf(mode)[2]})";`);
    out.push(
      "button.append(glyph);",
      "",
      "// React: wrap it once and use the same names.",
      "export function HalaIcon({ name, size, tone }) {",
      "  const ref = useRef(null);",
      "  useLayoutEffect(() => {",
      "    ref.current.replaceChildren(icon(name, { size, tone }));",
      "  }, [name, size, tone]);",
      "  return <span ref={ref} />;",
      "}",
    );
    return out.join("\n");
  }

  function iosCode({ icon, size, mode }) {
    const [, , main, soft] = modeOf(mode);
    const points = sizeOf(size)[2];
    const two = main !== soft;
    return [
      two ? "// A custom symbol with two layers in the asset catalog." : "// An SVG in the asset catalog. Render As: Template Image.",
      `Image("${icon}")`,
      "    .resizable()",
      "    .scaledToFit()",
      `    .frame(width: ${points}, height: ${points})`,
      ...(two ? ["    .symbolRenderingMode(.palette)", `    .foregroundStyle(Color(.${token(main)}), Color(.${token(soft)}))`] : [`    .foregroundStyle(Color(.${token(main)}))`]),
      ...(mirrors(icon) ? ["    .flipsForRightToLeftLayoutDirection(true)"] : []),
      "    .accessibilityHidden(true)",
      "",
      "// A button with only an icon still has a name.",
      "Button(action: onOpen) {",
      `    Label("${labelOf(icon)}", image: "${icon}")`,
      "        .labelStyle(.iconOnly)",
      "        .frame(minWidth: 44, minHeight: 44)",
      "        .contentShape(.rect)",
      "}",
    ].join("\n");
  }

  function androidCode({ icon, size, mode }) {
    const [, , main, soft] = modeOf(mode);
    const two = main !== soft;
    return [
      ...(mirrors(icon) ? [`// res/drawable/${asset(icon)}.xml has android:autoMirrored="true".`] : []),
      ...(two ? ["// Two tones: the vector uses @color/icon_primary and @color/icon_secondary,", "// each with a value in values-night."] : []),
      "Icon(",
      `    painter = painterResource(R.drawable.${asset(icon)}),`,
      "    contentDescription = null,",
      `    modifier = Modifier.size(${sizeOf(size)[2]}.dp),`,
      `    tint = ${two ? "Color.Unspecified" : `HalaTheme.colors.${token(main)}`},`,
      ")",
      "",
      "// A button with only an icon still has a name. It is 48 dp to press.",
      "IconButton(onClick = onOpen) {",
      "    Icon(",
      `        painter = painterResource(R.drawable.${asset(icon)}),`,
      `        contentDescription = "${labelOf(icon)}",`,
      "    )",
      "}",
    ].join("\n");
  }

  const codeNotes = {
    web: "Without a tone the whole icon takes the colour of the text around it.",
    ios: "One tone: add the SVG from Figma as an image set. Two tones or motion: make a custom symbol from it in the SF Symbols app. Keep the name you see here.",
    android: "Export the icon from Figma as SVG, then import it as a Vector Asset.",
  };

  const ANIMATED_CODE = {
    web: ['import { icon, setAnimated } from "./icons/api.js";', "", 'const waves = icon("contactless", { animated: false });', "tile.append(waves);", "", "setAnimated(waves, true);   // the reader is waiting", "setAnimated(waves, false);  // finishes the loop, then rests"].join("\n"),
    ios: ["// A custom symbol with one layer for each wave.", "@Environment(\\.accessibilityReduceMotion) private var reduceMotion", "", 'Image("contactless")', "    .symbolEffect(", "        .variableColor.iterative,", "        options: .repeating,", "        isActive: isWaiting && !reduceMotion", "    )"].join("\n"),
    android: ["// One animated vector for each icon. Each moving part is a <group>.", "val image = AnimatedImageVector.animatedVectorResource(", "    R.drawable.contactless_animated,", ")", "", "Icon(", "    painter = rememberAnimatedVectorPainter(image, atEnd = isWaiting),", "    contentDescription = null,", ")"].join("\n"),
  };
  const animatedNotes = {
    web: "Stopping lets the loop finish, so the icon does not jump.",
    ios: "Needs iOS 17 or later.",
    android: "Animations follow the animation setting of the phone.",
  };

  /* ---------- Page ---------- */

  const startPlatform = ["ios", "android", "web"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "ios";
  const state = {
    icon: "transfers",
    size: "default",
    mode: "default",
    query: "",
    platform: startPlatform,
    theme: scroll?.dataset.theme === "dark" ? "dark" : "light",
  };
  const QUICK = ["transfers", "cards", "notifications", "search", "back", "lock"];

  build({
    page: "icons",
    group: ["Foundations", "#space"],
    title: "Icons",
    updated: "25 Dec 2026",
    lede: "One set for web, iOS and Android: rounded lines, one weight, two tones.",
    figma: `${FIGMA_FILE}?node-id=142-28`,
    source: `${REPO}/icons/api.js`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(() => ({ web: webCode(state), ios: iosCode(state), android: androidCode(state) }), codeNotes, state.platform);
      const animatedCode = codeBlock(() => ANIMATED_CODE, animatedNotes, state.platform);

      function show() {
        api.props.replaceChildren();
        const names = QUICK.includes(state.icon) ? QUICK : [state.icon, ...QUICK];
        choose(api.props, "Icon", names.map((name) => [name, labelOf(name)]), state.icon, (value) => set({ icon: value }));
        choose(api.props, "Size", SIZES.map(([key, name]) => [key, name]), state.size, (value) => set({ size: value }));
        choose(api.props, "Colour", MODES.map(([key, name]) => [key, name]), state.mode, (value) => set({ mode: value }));

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => set({ theme: value })));
        bar.append(el("span", "studio-stage-name", labelOf(state.icon)), tools);

        const [, sizeName, px] = sizeOf(state.size);
        const [, , main, soft, , surface] = modeOf(state.mode);
        const stage = themed(state.theme, "ty-stage");
        const box = el("div", "ty-box ic-stage");
        if (surface) {
          box.style.background = `var(${surface})`;
          box.style.color = `var(${main})`;
          box.dataset.surface = "true";
        }
        const grid = el("div", "ic-canvas");
        grid.append(draw(state.icon, { mode: state.mode }));
        const real = el("div", "ic-real");
        real.append(draw(state.icon, { size: state.size, mode: state.mode }));
        box.append(grid, real);
        const facts = el("dl", "ty-facts sp-facts");
        const colour = main === soft ? [main] : [main, `${soft}, second tone`];
        [["Name in code", [state.icon]], ["Name in Figma", iconSet.figmaName(state.icon)], ["Size", `${sizeName}, ${px} px`], ["Colour", colour], ["In Arabic", mirrors(state.icon) ? "Flips" : "Stays the same"], ["Animated", MOVING.find(([name]) => name === state.icon)?.[2] || "No"]].forEach(([term, value]) => {
          const fact = el("div");
          const dd = el("dd");
          if (Array.isArray(value)) dd.append(...value.map((text) => el("code", "", text)));
          else dd.textContent = value;
          fact.append(el("dt", "", term), dd);
          facts.append(fact);
        });
        stage.append(box, facts);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      /* ---------- The set: every icon of the library, from icons/library.json ---------- */

      const files = window.halaFiles;
      const { total } = window.halaDownloads.icons;
      const number = (count) => count.toLocaleString("en-US");
      let groups = [];
      const pick = { group: "all", chosen: "", full: false };
      const drawings = new Map();

      /* Name in Figma → its names in code. An icon with no everyday name has the name of its drawing. */
      const inCode = new Map();
      const addName = (figma, name) => inCode.set(figma, [...(inCode.get(figma) || []), name]);
      LIBRARY.forEach(([, items]) => items.forEach(([, name]) => addName(iconSet.figmaName(name), name)));
      iconSet.names().forEach((name) => { if (!inCode.has(iconSet.figmaName(name))) addName(iconSet.figmaName(name), name); });
      const everyday = new Set(LIBRARY.flatMap(([, items]) => items.map(([, name]) => name)));

      function drawFile(paths, size, mode) {
        const svg = iconSet.createElement({ set: "hala", name: "", paths });
        paths.forEach(([, , , opacity], at) => { if (opacity) svg.children[at].setAttribute("fill-opacity", opacity); });
        svg.classList.add("hala-icon");
        svg.dataset.size = size;
        svg.setAttribute("aria-hidden", "true");
        paint(svg, mode);
        return svg;
      }

      const results = el("div", "ic-groups");
      const note = el("p", "ic-note");
      const count = el("p", "ic-count");
      count.setAttribute("role", "status");
      const more = el("div", "ic-more");
      const dock = el("div", "ic-dock");
      dock.setAttribute("role", "group");
      dock.setAttribute("aria-label", "The chosen icon");
      dock.hidden = true;

      function showDock() {
        const [from, [name, , id, paths], free] = drawings.get(pick.chosen);
        const codeNames = inCode.get(pick.chosen);
        const well = el("span", "ic-dock-well");
        well.append(drawFile(paths, "feature", "default"));
        const text = el("span", "ic-dock-text");
        /* The line under the name also says what was copied, so the buttons never move. */
        const about = codeNames ? `${from}. In code: ${codeNames.join(", ")}` : from;
        const said = el("small", "", about);
        said.setAttribute("role", "status");
        text.append(el("b", "", name), said);
        let timer = 0;
        const say = (message) => {
          said.textContent = message;
          clearTimeout(timer);
          timer = setTimeout(() => { said.textContent = about; }, 2000);
        };
        const button = (label, icon, variant, press) => {
          const node = window.createButton({ label, variant, size: "sm", icon });
          node.addEventListener("click", press);
          return node;
        };
        const copy = (value, message) => (navigator.clipboard ? navigator.clipboard.writeText(value) : Promise.reject(new Error("no clipboard"))).then(() => say(message), () => say("The browser did not allow the copy"));
        const copyName = codeNames?.includes(state.icon) ? state.icon : codeNames?.[0] || name;
        const actions = el("div", "ic-dock-actions");
        if (!free) actions.append(el("span", "ic-dock-note", "This file comes from Figma only"));
        actions.append(button("Copy name", "copy", "secondary", () => copy(copyName, `Copied "${copyName}"`)));
        if (free) {
          actions.append(
            button("Copy SVG", "copy", "secondary", () => copy(files.iconSvg(paths, true), "Copied the SVG")),
            button("Download SVG", "download", "primary", () => files.save(`${name}.svg`, files.iconSvg(paths), "image/svg+xml")),
          );
        } else {
          const link = el("a", "ic-dock-link");
          link.href = `${FIGMA_FILE}?node-id=${id.replace(":", "-")}`;
          link.target = "_blank";
          link.rel = "noopener";
          const open = window.createButton({ label: "Open in Figma", variant: "primary", size: "sm", icon: "open-link" });
          open.tabIndex = -1;
          link.append(open);
          actions.append(link);
        }
        const close = window.createButton({ label: "Close", ariaLabel: "Close", variant: "ghost", size: "sm", icon: "close", iconOnly: true });
        close.addEventListener("click", () => {
          const from = results.querySelector('[aria-pressed="true"]');
          pick.chosen = "";
          dock.hidden = true;
          mark();
          from?.focus({ preventScroll: true });
        });
        close.classList.add("ic-dock-close");
        dock.replaceChildren(well, text, actions, close);
        dock.hidden = false;
      }

      const names = el("div", "ic-groups");

      /* In the set the chosen drawing is marked. In the Code tab two names can share a drawing, so the name is marked. */
      const isChosen = ({ dataset }) => (dataset.name ? dataset.name === state.icon : dataset.figma === pick.chosen);
      const mark = () => [results, names].forEach((part) => part.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(isChosen(button)))));

      function choosePart(figma, name) {
        pick.chosen = figma;
        if (name) state.icon = name;
        else {
          const known = (inCode.get(figma) || []).filter((item) => everyday.has(item));
          /* Two names can share a drawing: the one in the search wins. */
          const query = plain(state.query);
          const searched = query && known.find((item) => [item, labelOf(item)].some((text) => plain(text).includes(query)));
          if (searched) state.icon = searched;
          else if (known.length && !known.includes(state.icon)) state.icon = known[0];
        }
        show();
        mark();
        if (drawings.has(figma)) showDock();
      }

      function iconButton(figma, name, glyph, ...text) {
        const button = el("button", name ? "ic-cell" : "ic-tile");
        button.type = "button";
        button.title = figma;
        button.dataset.figma = figma;
        if (name) button.dataset.name = name;
        const well = el("span", "ic-well");
        const surface = modeOf(state.mode)[5];
        if (surface) well.style.background = `var(${surface})`;
        well.append(glyph);
        button.append(well, ...text);
        button.setAttribute("aria-pressed", String(isChosen(button)));
        button.addEventListener("click", () => choosePart(figma, name));
        return button;
      }
      const unnamed = (from, [name, , , paths]) => iconButton(`icon / ${from} / ${name}`, "", drawFile(paths, state.size, state.mode), el("span", "ic-tile-name", name));
      function named([label, name]) {
        const text = el("span", "ic-cell-text");
        text.append(el("b", "", label), el("small", "", name));
        return iconButton(iconSet.figmaName(name), name, draw(name, { size: state.size, mode: state.mode }), text);
      }

      /* A group far down the page is drawn when it comes near. */
      const near = new IntersectionObserver((entries) => entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        near.unobserve(entry.target);
        entry.target.fill();
      }), { root: scroll, rootMargin: "800px" });

      const searchText = (title, item) => {
        const figma = `icon / ${title} / ${item[0]}`;
        return [title, item[0], ...(inCode.get(figma) || []), ...(inCode.get(figma) || []).map(labelIn)];
      };
      const labelIn = (name) => (everyday.has(name) ? labelOf(name) : "");
      const plain = (text) => text.toLowerCase().replace(/[-\s]+/g, " ").trim();

      function library() {
        near.disconnect();
        results.replaceChildren();
        more.replaceChildren();
        if (!groups.length) return;
        const query = plain(state.query);
        const found = groups
          .filter(([title]) => pick.group === "all" || pick.group === title)
          .map(([title, items]) => [title, items.filter((item) => !query || searchText(title, item).some((text) => plain(text).includes(query)))])
          .filter(([, items]) => items.length);
        const shown = found.reduce((sum, [, items]) => sum + items.length, 0);
        count.textContent = `${number(shown)} ${shown === 1 ? "icon" : "icons"}`;
        note.textContent = shown ? "" : `No icon matches "${state.query}". Ask design to add it to the library.`;

        /* The page opens with the first rows, so the rest of the page stays close. */
        const short = !pick.full && pick.group === "all" && !query;
        (short ? found.slice(0, 1) : found).forEach(([title, items]) => {
          const block = el("div", "ic-group");
          const head = el("h3", "", title);
          head.append(el("span", "ic-number", number(items.length)));
          const grid = el("div", "ic-tiles");
          block.append(head, grid);
          results.append(block);
          const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
          if (short) grid.append(...items.slice(0, columns * 8).map((item) => unnamed(title, item)));
          else {
            /* The height it will have, so the scroll bar does not jump. */
            grid.style.minBlockSize = `${Math.ceil(items.length / columns) * 104 - 8}px`;
            grid.fill = () => {
              if (grid.children.length) return;
              grid.style.minBlockSize = "";
              grid.append(...items.map((item) => unnamed(title, item)));
            };
            near.observe(grid);
          }
        });
        if (short) {
          const all = window.createButton({ label: `Show all ${number(total)} icons`, variant: "secondary", size: "md" });
          all.addEventListener("click", () => {
            const last = results.querySelectorAll(".ic-tile").length;
            pick.full = true;
            library();
            /* The focus goes to the first icon that was not there before. */
            results.querySelector(".ic-tiles")?.fill?.();
            results.querySelectorAll(".ic-tile")[last]?.focus({ preventScroll: true });
          });
          more.append(all);
        }
      }

      function set(change) {
        Object.assign(state, change);
        show();
        if ("size" in change || "mode" in change) {
          library();
          drawNames();
        }
        if ("icon" in change) mark();
      }

      const search = window.createInput({ type: "search", placeholder: `Search ${number(total)} icons`, leadingIcon: "search" });
      search.querySelector("input").setAttribute("aria-label", "Find an icon");
      search.querySelector("input").addEventListener("input", (event) => {
        state.query = event.target.value;
        library();
      });
      const tools = el("div", "ic-tools");
      const field = el("div", "ic-search");
      field.append(search);
      const filter = el("div", "ic-filter");
      function drawFilter() {
        pick.group = "all";
        filter.replaceChildren(window.createSelect({
          kind: "select", label: "Group", value: "all",
          options: [{ value: "all", label: "All groups" }, ...groups.map(([name]) => ({ value: name, label: name }))],
          onChange: (value) => { pick.group = value; library(); },
        }));
      }
      tools.append(field, filter, count);

      function drawNames() {
        names.replaceChildren(...LIBRARY.map(([title, items]) => {
          const block = el("div", "ic-group");
          const head = el("h3", "", title);
          head.append(el("span", "ic-number", number(items.length)));
          const grid = el("div", "ic-grid");
          grid.append(...items.map(named));
          block.append(head, grid);
          return block;
        }));
      }
      drawNames();

      const libraryBlock = withId("set", section("All icons", "Every icon of the Hala DNA library, in the same groups as Figma. Press one to copy it or download it. Size and colour follow the choice above."));
      libraryBlock.append(tools, note, results, more, dock);
      drawFilter();

      /* The file is large, so it loads when the page opens and not with the site. */
      function load() {
        more.replaceChildren();
        note.textContent = "Loading the icons…";
        files.icons().then((loaded) => {
          loaded.forEach(([from, items]) => items.forEach((icon) => drawings.set(`icon / ${from} / ${icon[0]}`, [from, icon, files.free(icon)])));
          groups = loaded;
          note.textContent = "";
          drawFilter();
          library();
          if (pick.chosen) showDock();
        }).catch(() => {
          note.textContent = "The icons did not load. Check your connection and try again.";
          const again = window.createButton({ label: "Try again", variant: "secondary", size: "sm", icon: "refresh" });
          again.addEventListener("click", load);
          more.replaceChildren(again);
        });
      }
      const opened = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        opened.disconnect();
        load();
      });
      opened.observe(document.querySelector('[data-page="icons"]'));

      /* ---------- Overview ---------- */

      const tiles = withId("icons-color", section("Colours and tiles", "An icon takes the colour of its text. On its own it sits in a tile."));
      const colours = el("div", "ic-modes");
      MODES.forEach(([key, name, , , use, surface]) => {
        const item = el("div", "ic-mode");
        const well = el("div", "ic-mode-well");
        if (surface) well.style.background = `var(${surface})`;
        well.append(...["transfers", "cards", "notifications"].map((icon) => draw(icon, { mode: key })));
        item.append(well, el("b", "", name), el("small", "", use));
        colours.append(item);
      });
      const tile = (icon, tone) => window.createIconTile({ icon, tone, size: "nav" });
      const grey = el("span", "ic-grey");
      grey.append(tile("landmark", "grey"));
      tiles.append(colours, board([
        ["Neutral", "List rows and quick actions", tile("landmark")],
        ["Brand", "Chosen, done, verified", tile("circle-check", "brand")],
        ["Info", "Frozen, information", tile("snowflake", "info")],
        ["Warning", "Pending, needs an action", tile("clock", "warning")],
        ["Error", "Declined, failed", tile("circle-x", "error")],
        ["On grey", "On a grey surface", grey],
      ]));

      const inUse = withId("components", section("On components", "The component sets the size and the colour of its icon."));
      const tabbar = el("div", "ic-tabbar");
      tabbar.append(window.createNavPart("tabbar", { locale: "en", state: "default", layout: "docked", type: "standard", platform: "ios", current: "home" }));
      const badges = [["Settled", "settled"], ["Frozen", "frozen"]].map(([label, tone]) => window.createBadge({ label, tone, variant: "subtle", icon: true }));
      const wide = (node) => {
        const holder = el("div", "ic-wide");
        holder.append(node);
        return holder;
      };
      inUse.append(board([
        ["Button", "The icon comes before the label", window.createButton({ label: "New transfer", variant: "primary", icon: "add" }), window.createButton({ label: "Export", variant: "secondary", icon: "download" }), window.createButton({ variant: "secondary", icon: "more", iconOnly: true, ariaLabel: "More" })],
        ["List row", "In a tile at the start", wide(window.createListItem({ title: "Main account", subtitle: "SA03 •• 7519", leading: { icon: "landmark" }, chevron: true }))],
        ["Field", "Inside, before the text", wide(window.createInput({ type: "search", label: "Search beneficiaries", placeholder: "Name or IBAN", leadingIcon: "search" }))],
        ["Badge", "Smaller than the text", ...badges],
        ["Tab bar", "Above the label. The chosen tab is green", tabbar],
      ]));

      const rtl = withId("rtl", section("Arabic, right to left", "Icons that point somewhere flip. Objects and symbols stay as they are."));
      const flips = [["Back", "back"], ["Next", "next"], ["Send", "transfers"], ["Sign out", "sign-out"], ["Undo", "refund"], ["Sidebar", "sidebar"]];
      const stays = [["Search", "search"], ["Check", "success"], ["Bell", "notifications"], ["Card", "cards"], ["Clock", "pending"], ["Chart", "bar-chart"]];
      const directions = (items) => {
        const grid = el("div", "ic-directions");
        items.forEach(([label, name]) => {
          const item = el("div", "ic-direction");
          const pair = el("div", "ic-pair");
          [["ltr", "EN"], ["rtl", "AR"]].forEach(([dir, text]) => {
            const side = el("span");
            const glyph = el("i");
            glyph.dir = dir;
            glyph.append(draw(name, { size: "nav", mode: "default" }));
            side.append(glyph, el("small", "", text));
            pair.append(side);
          });
          item.append(pair, el("b", "", label));
          grid.append(item);
        });
        return grid;
      };
      rtl.append(board([["Flip", "Direction and movement", directions(flips)], ["Stay", "Objects, symbols and time", directions(stays)]]));

      const moving = withId("animated", section("Animated icons", "They move only while something is happening. Press one to start and stop it."));
      moving.append(animatedGrid());

      const dodont = withId("practice", section("Do and don't", "Four habits that keep icons easy to read."));
      const tinted = (color, name) => {
        const glyph = draw(name);
        glyph.style.color = `var(${color})`;
        return glyph;
      };
      const flipped = (name) => {
        const glyph = draw(name, { size: "nav", mode: "default" });
        glyph.classList.add("ic-flip");
        return glyph;
      };
      const examples = el("div", "ic-examples");
      [
        [true, "Use one size in a row of icons.", () => ["transfers", "cards", "notifications"].map((name) => draw(name, { mode: "default" }))],
        [false, "Mix sizes in the same row.", () => [draw("transfers", { size: "inline", mode: "default" }), draw("cards", { size: "feature", mode: "default" }), draw("notifications", { mode: "default" })]],
        [true, "Use a status colour only for a status.", () => [tinted("--status-success-text", "success"), tinted("--status-error-text", "error")]],
        [false, "Use status colours to decorate.", () => [tinted("--status-warning-text", "transfers"), tinted("--status-info-text", "cards")]],
        [true, "Put the icon before the label.", () => [window.createButton({ label: "Export", variant: "secondary", size: "sm", icon: "download" })]],
        [false, "Put it after the label, unless it is an arrow.", () => [window.createButton({ label: "Export", variant: "secondary", size: "sm", icon: "download", iconPosition: "trailing" })]],
        [true, "Flip direction icons in Arabic.", () => ["back", "next", "transfers"].map(flipped)],
        [false, "Flip objects and symbols.", () => ["search", "notifications", "cards"].map(flipped)],
      ].forEach(([ok, text, demo]) => {
        const card = el("div", "ic-example");
        const stage = el("div", "ic-example-stage");
        stage.append(...demo());
        const line = el("div", "bd-dd-item");
        const mark = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        mark.dataset.ok = String(ok);
        mark.setAttribute("aria-label", ok ? "Do" : "Don't");
        line.append(mark, el("span", "", text));
        card.append(stage, line);
        examples.append(card);
      });
      dodont.append(examples);

      panes.overview.append(libraryBlock, tiles, inUse, rtl, moving, dodont);

      /* ---------- Usage ---------- */

      panes.usage.replaceChildren(
        rows("When to use an icon", "An icon helps people find something they already know.", [
          ["With a label", "The usual case. The word says what it does, the icon helps the eye."],
          ["On its own", "Only for signs everybody knows: close, back, search, more. Add a tooltip on the web."],
          ["In a tile", "When the icon starts a row or a card. The tone supports the status. The icon and the text say it."],
          ["No icon", "When no icon fits. A wrong icon is worse than a word alone."],
        ]),
        rows("Which colour to pick", "The icon follows the text next to it.", [
          ["Two tones", "Default and Secondary show the second tone lighter. Many icons have one tone only, and that is fine."],
          ["One tone", "On green, on ink, in a status colour and when disabled, both tones have the same colour."],
          ["Status colours", "Only for a status, and always with a word."],
        ]),
        rows("When to animate", "The motion says that something is happening now.", [
          ["Start", "When the state starts: connecting, scanning, a new notification."],
          ["Stop", "When the state ends. The icon finishes its loop and rests."],
          ["Success", "Plays once, when the result appears."],
          ["Never", "To decorate, or on more than one icon at a time."],
        ]),
        rows("A new icon", "Every icon comes from the Icons page in Figma.", [
          ["Look first", "Search the set in the Overview tab. It has every icon of the library."],
          ["Ask design", "If nothing fits, design draws it on the same grid with the same line."],
          ["Bring it to the code", "Export it into icons/source, add its name in icons/build.mjs and run npm run build:icons. The build stops when a drawing differs from Figma."],
        ]),
        rows("A file of an icon", "Press an icon in the set, or take them all from the Downloads page.", [
          ["Download SVG", "A file with the two colours of Light, the same as an export from Figma. For iOS, Android and design tools."],
          ["Copy SVG", "Code for a web page. It takes the colour of the text around it."],
          ["From Figma only", "Some icons are from Iconsax. Their licence lets us use them in Hala products, but not offer the files here."],
        ]),
      );

      /* ---------- Code ---------- */

      const code = section("Code", "The name chosen below.");
      code.append(codeTab);
      const codeMoving = section("Animated icon", "Contactless, while the reader waits for a card.");
      codeMoving.append(animatedCode);
      const css = (text) => ({ text, code: true });
      const mapping = section("Figma → code properties", "Every icon is its own component in Figma, so its name is the first property.");
      mapping.append(table(["Figma property", "Values", "Default", "Web (icon)", "iOS", "Android"], [
        ["Icon", "Any icon on the Icons page", "None", css('icon("transfers")'), css('Image("transfers")'), css("painterResource()")],
        ["Size", "16, 20, 22, 28", "16", css('size: "inline" | "default" | "nav" | "feature"'), css(".frame(width:height:)"), css("Modifier.size()")],
        ["Icon colour, a mode", "Ten modes, see Colours in Specs", "Default", css('tone: "default" | "secondary", or color'), css(".foregroundStyle()"), css("tint")],
        ["Animated, on the sets that move", "Off, On", "Off", css("animated: true | false"), css(".symbolEffect(isActive:)"), css("AnimatedImageVector")],
      ]));
      const inCodeNames = withId("names", section("Names in code", "The everyday names. Press one to go to its code."));
      inCodeNames.append(names);
      const codeTitle = code.querySelector("h2");
      codeTitle.tabIndex = -1;
      names.addEventListener("click", (event) => {
        if (!event.target.closest("button")) return;
        code.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        codeTitle.focus({ preventScroll: true });
      });
      panes.code.append(code, inCodeNames, codeMoving, mapping);

      /* ---------- Specs ---------- */

      const root = getComputedStyle(document.documentElement);
      const value = (css) => root.getPropertyValue(css).trim().replace(/px$/, " px");
      const cssNames = (...names) => {
        const node = el("span", "ty-css");
        names.forEach((name) => node.append(el("code", "", name)));
        return node;
      };
      const cell = (...nodes) => {
        const node = el("span", "ic-inline");
        node.append(...nodes);
        return node;
      };

      const drawing = section("Drawing", "The same for every icon.");
      drawing.append(table(["Part", "Value"], [
        ["Grid", "16 × 16. The icon scales from it"],
        ["Line", "1.5 on the grid, with rounded ends, saved as a filled shape"],
        ["Tones", "Up to two: icon/primary and icon/secondary"],
      ]));
      const sizes = withId("sizes", section("Sizes", "One size in a row of icons."));
      sizes.append(table(["Size", "Icon", "Tile", "Tile corner", "CSS variables", "For"], SIZES.map(([key, name, px, tilePx, use]) => [
        cell(draw("cards", { size: key, mode: "default" }), el("b", "", name)),
        `${px} px`,
        `${tilePx} px`,
        { inline: "8 px", default: "12 px", nav: "12 px", feature: "16 px" }[key],
        cssNames(`--size-icon-${key}`, `--size-icon-tile-${key}`, `--icon-tile-radius-${key}`),
        use,
      ])));
      const fixed = section("Sizes inside one component", "The component sets them.");
      fixed.append(table(["CSS variable", "Icon", "For"], FIXED.map(([css, use]) => [{ text: css, code: true }, value(css), use])));
      const colourTable = section("Colours", "The modes of the Icon colour collection in Figma.");
      colourTable.append(table(["Mode", "First tone", "Second tone", "For"], MODES.map(([key, name, main, soft, use, surface]) => {
        const well = el("span", "ic-swatch");
        if (surface) well.style.background = `var(${surface})`;
        well.append(draw("transfers", { mode: key }));
        return [cell(well, el("b", "", name)), { text: main, code: true }, main === soft ? el("span", "ty-same", "Same") : { text: soft, code: true }, use];
      })));
      const motionTable = section("Motions", "A loop lasts 1 s. The time comes from --motion-icon-loop and --motion-icon-pop.");
      motionTable.append(table(["Motion", "Icons", "What moves", "How", "For"], MOTIONS.map(([, name, icons, part, how, use]) => [
        el("b", "", name),
        cell(...icons.map((icon) => {
          const glyph = draw(icon, { size: "inline", mode: "default" });
          glyph.removeAttribute("aria-hidden");
          glyph.setAttribute("role", "img");
          glyph.setAttribute("aria-label", labelOf(icon));
          return glyph;
        })),
        part, how, use,
      ])));
      panes.specs.append(drawing, sizes, fixed, colourTable, motionTable);

      /* ---------- Accessibility ---------- */

      const glyph = (name, options) => draw(name, { size: "feature", mode: "default", ...options });
      const download = (ariaLabel, state) => window.createButton({ label: ariaLabel, icon: "download", iconOnly: true, variant: "secondary", size: "md", ariaLabel, state });
      const status = (label, tone) => [window.createBadge({ label, tone, variant: "subtle", icon: true }), "Icon and word", label];
      const still = (name) => {
        const holder = el("div");
        holder.dataset.reduceMotion = "true";
        holder.append(glyph(name, { animated: true }));
        return holder;
      };
      const measured = MODES.filter(([key]) => key !== "disabled").flatMap(([key, name, text, , , fill]) => ["light", "dark"].map((theme) =>
        contrast({ text, fill: fill || "--background-primary", theme, need: 3, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}`, sample: draw("cards", { size: "feature" }) })));
      panes.accessibility.append(access("Names, contrast and motion: what people hear, see and feel.", [
        ["Next to a label", "The icon is hidden from screen readers. The label says it once.",
          [[glyph("download"), "Icon", 'aria-hidden="true"'], [window.createButton({ label: "Download", icon: "download", variant: "secondary", size: "md" }), "Screen readers say", "“Download, button”"]]],
        ["On its own", "The button has a name, in the language of the screen. Say what it does, not what it looks like: “Download”, not “arrow icon”. On the web, add a tooltip.",
          [[download("Download"), "English name", "“Download”"], [arabic(download("تنزيل")), "Arabic name", "“تنزيل”"]]],
        ["Size to press", "The area to press keeps its size when the icon is only 20.",
          [[target(draw("close", { mode: "default" }), "ios"), "iOS", "44 × 44 pt"], [target(draw("close", { mode: "default" }), "android"), "Android", "48 × 48 dp"]]],
        ["Focus (web)", "An icon never takes the focus. The button around it does, and shows the ring.",
          [[download("Download", "focus"), "Focus ring", "On the button, 2 px"]]],
        ["Not by colour alone", "Colour is never the only sign. A status has a word next to its icon.",
          [status("Settled", "settled"), status("Frozen", "frozen")]],
        ["Reduce Motion", "Animated icons stay still. Only Refresh keeps turning, so people know that something is loading.",
          [[still("refresh"), "Refresh", "Keeps turning"], [still("contactless"), "Contactless", "Stays still"], [still("notifications"), "Bell", "Stays still"]]],
        ["Arabic and RTL", "Icons that point somewhere flip. Objects, symbols and time stay as they are.",
          [["Back", "back"], ["Send", "transfers"], ["Search", "search"], ["Clock", "pending"]].map(([label, name]) => {
            const pair = el("div", "ic-pair");
            [["ltr", "EN"], ["rtl", "AR"]].forEach(([dir, text]) => {
              const side = el("span");
              const holder = el("i");
              holder.dir = dir;
              holder.append(glyph(name));
              side.append(holder, el("small", "", text));
              pair.append(side);
            });
            return [pair, label, mirrors(name) ? "Flips" : "Stays the same"];
          }), { wide: true, columns: 4 }],
        ["Contrast", "Each colour on its own background, measured from the tokens in both themes. An icon needs 3 : 1. Disabled icons are the exception. White on the plain action colour misses it in Dark, so put it on the primary gradient, as buttons do.", measured, { wide: true, columns: 6 }],
      ]));

      panes.changelog.append(changelog([
        ["2026-12-26", "Code", "Image in the code is now the Image icon of Figma. Before, it was drawn as Gallery."],
        ["2026-12-25", "Figma", "75 icons, such as Gear, House, Bug and Snowflake, are now as dark as the rest of their set. The code and the downloads have the same change."],
        ["2026-12-25", "Docs", "The names in code are now in the Code tab. Press one to go to its code."],
        ["2026-12-25", "Docs", "The page shows every icon of the library, not only the names in the code. Press one to copy its name or its SVG, or to download it."],
        ["2026-12-24", "Docs", "The Accessibility tab now shows each rule with real icons and measures every icon colour in both themes. The Code tab has a table from Figma properties to code."],
        ["2026-12-24", "Figma", "Two new icon colours: Info and Warning. There are ten now."],
        ["2026-12-24", "Code", "Bar chart, Email, Forward and Share are now the Figma drawings."],
        ["2026-12-23", "Code", "Account, Wallet, Savings, Trend up, Trend down, Delivery, Email and Phone are now the Figma drawings. Their lines were thinner before."],
        ["2026-12-23", "Code", "The loading ring of the button, the accordion and the spinner has the Figma line and shape."],
        ["2026-12-23", "Code", "Inside components, dark icons have the lighter second tone from Figma."],
        ["2026-12-23", "Code", "Face ID is the face from Figma, on buttons and on the keypad. Next and Previous are the plain Figma chevrons."],
        ["2026-12-23", "Docs", "Page rebuilt: search, sizes, the icon colours from Figma, animated icons, and iOS and Android code."],
      ]));

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        codeTab.setPlatform(state.platform);
        animatedCode.setPlatform(state.platform);
        show();
      });
      show();
    },
  });
})();
