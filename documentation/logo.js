/* Logo docs page. Load after studio.js.
   Sizes and colours come from the Logos page in Figma. The app icon colours are typed by hand there, so they
   are typed here too. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !document.querySelector('[data-page="logo"]')) return;
  const { build, el, codeBlock, table, section, access, target, arabic, contrast, lightReset, FIGMA_FILE, REPO } = studio;
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");

  /* key, name, colour of the logo, ground, tokens, use, end of the file name */
  const COLOURS = [
    ["green", "Green", "--brand-500", "--background-primary", "green/500 on background/primary", "The first choice, in light and dark", ""],
    ["on-green", "White on green", "#fff", "--brand-700", "White on green/700", "Green areas and the app icon", "white"],
    ["on-ink", "White on ink", "#fff", "--text-primary", "White on text/primary", "Dark areas and photos", "white"],
    ["on-mint", "Green on mint", "--brand-700", "--brand-100", "green/700 on green/100", "Light green areas", "dark-green"],
    ["print", "One colour", "--text-primary", "--background-primary", "text/primary on background/primary", "Print only, when colour is not possible", "black"],
  ];
  const colourOf = (key) => COLOURS.find(([name]) => name === key);
  const css = (value) => (value.startsWith("--") ? `var(${value})` : value);

  /* place, logo, height, unit, notes */
  const PLACES = [
    ["Web header", "word", 24, "px", "At the start of the bar. Opens the home page"],
    ["Sidebar, open", "word", 22, "px", "Next to the button that closes it"],
    ["Sidebar, closed", "symbol", 28, "px", "Opens the sidebar"],
    ["Website header on a phone", "word", 24, "px", "At the start of the bar. Opens the home page"],
    ["App, sign in", "word", 32, "pt / dp", "Above the first field"],
    ["App, home", "symbol", 28, "pt / dp", "Before the greeting"],
    ["App, launch", "symbol", 64, "pt / dp", "In the centre. No text"],
  ];
  const LOGOS = [["word", "Wordmark"], ["symbol", "Symbol"], ["app", "App icon"]];
  const nameOf = (kind) => LOGOS.find(([key]) => key === kind)[1];
  const RATIO = { word: 126 / 40, symbol: 1 };
  const SMALLEST = 22;
  const HEIGHTS = { word: [24, 22, 32], symbol: [28, 64], app: [32, 24] };

  /* Logo / App icon in Figma: surface, outline, brand mark, mono mark */
  const SURFACES = [
    ["white", "White", "#FFFFFF", "#E5E5E5", "#009A78", "#171717"],
    ["grey", "Grey", "#F5F5F5", "#E5E5E5", "#009A78", "#171717"],
    ["black", "Black", "#262626", "#404040", "#40B39A", "#FFFFFF"],
  ];

  /* The Downloads page makes its logo files from the same versions. */
  window.halaLogo = { COLOURS, SURFACES };

  /* ---------- Drawing ---------- */

  function mark(kind, height, colour, label = "") {
    const node = el("span", "lo-mark");
    node.dataset.kind = kind;
    if (height) node.style.setProperty("--lo-height", `${height}px`);
    if (colour) node.style.setProperty("--lo-colour", css(colour));
    if (label) {
      node.setAttribute("role", "img");
      node.setAttribute("aria-label", label);
    } else node.setAttribute("aria-hidden", "true");
    return node;
  }

  function tile(size, { surface = "--brand-700", colour = "#fff", part, radius, outline } = {}) {
    const node = el("span", "lo-tile");
    node.style.setProperty("--lo-size", `${size}px`);
    node.style.setProperty("--lo-surface", css(surface));
    if (part) node.style.setProperty("--lo-part", part);
    if (radius) node.style.borderRadius = radius;
    if (outline) node.style.boxShadow = `inset 0 0 0 ${size / 80}px ${outline}`;
    node.append(mark("symbol", 0, colour));
    return node;
  }

  /* The corner is 6 in both sizes. The symbol is 20 in the 32 and 14 in the 24. */
  function appIcon(size, surface, tone, like = size) {
    const [, , fill, outline, brand, mono] = SURFACES.find(([key]) => key === surface);
    return tile(size, { surface: fill, outline, colour: tone === "mono" ? mono : brand, radius: `${600 / like}%`, part: like === 24 ? 14 / 24 : 20 / 32 });
  }

  const themed = (theme, node) => {
    node.dataset.theme = theme;
    node.classList.toggle("studio-light", theme === "light");
    return node;
  };

  function well(...nodes) {
    const node = el("div", "lo-well");
    node.append(...nodes);
    return node;
  }

  function colourWell(key, height = 40) {
    const [, name, colour, ground] = colourOf(key);
    const node = well(mark("word", height, colour, `Hala, ${name.toLowerCase()}`));
    node.style.setProperty("--lo-ground", css(ground));
    return themed("light", node);
  }

  function specimen(node, ...lines) {
    const item = el("div", "lo-specimen");
    item.append(node, ...lines.map((line) => el("small", "", line)));
    return item;
  }

  function clear(kind, height, colour, ground) {
    const zone = el("div", "lo-clear");
    zone.style.setProperty("--lo-height", `${height}px`);
    zone.style.setProperty("--lo-ground", css(ground));
    zone.style.color = css(colour);
    const inner = el("span", "lo-inner");
    inner.append(mark(kind, height, colour));
    zone.append(inner);
    ["top", "right", "bottom", "left"].forEach((edge) => {
      const label = el("span", "", height >= 64 ? "2x" : "");
      label.style.color = css(colour === "--brand-500" ? "--text-secondary" : colour);
      label.dataset.edge = edge;
      zone.append(label);
    });
    return zone;
  }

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
    const list = el("div", "lo-board");
    items.forEach(([title, use, ...nodes]) => {
      const row = el("div", "lo-row");
      const head = el("div", "sp-head");
      head.append(el("h3", "", title), el("p", "", use));
      const body = el("div", "lo-row-body");
      body.append(...nodes);
      row.append(head, body);
      list.append(row);
    });
    return list;
  }

  /* ---------- Places in the product ---------- */

  function frame(kind, ...nodes) {
    const node = el("div", "lo-frame");
    node.dataset.kind = kind;
    node.append(...nodes);
    return node;
  }

  const push = (node) => {
    node.classList.add("lo-push");
    return node;
  };

  function webHeader(arabic) {
    const links = el("div", "lo-links");
    (arabic ? ["الحسابات", "البطاقات", "الأسعار"] : ["Accounts", "Cards", "Pricing"]).forEach((text) => links.append(el("span", "", text)));
    const node = frame("header", mark("word", 24, "", "Hala"), links, push(window.createButton({ label: arabic ? "افتح حساباً" : "Open account", size: "sm" })));
    if (arabic) {
      node.dir = "rtl";
      node.lang = "ar";
    }
    return node;
  }

  function appHome() {
    const text = el("div", "lo-greeting");
    text.append(el("small", "", "Good morning"), el("b", "", "Khamis Arabia"));
    return frame("phone", mark("symbol", 28, "", "Hala"), text, push(window.createAvatar({ initials: "KA", tone: 4 })));
  }

  function signIn() {
    return frame("signin", mark("word", 32, "", "Hala"), el("span", "", "Business banking"));
  }

  function launch(dark) {
    const node = el("div", "lo-launch");
    node.style.setProperty("--lo-ground", dark ? "var(--background-primary)" : "var(--brand-700)");
    if (dark) themed("dark", node);
    node.append(mark("symbol", 64, dark ? "--brand-500" : "#fff"));
    return specimen(node, dark ? "Dark" : "Light");
  }

  /* ---------- App icons ---------- */

  function homeScreen() {
    const box = el("div", "lo-home");
    const grid = el("div", "lo-home-grid");
    ["Hala", "Mail", "Calendar", "Photos", "Maps", "Notes", "Wallet", "Settings"].forEach((name) => {
      const item = el("div", "lo-home-item");
      const icon = name === "Hala" ? tile(60, { part: 0.56 }) : el("span", "lo-tile");
      icon.style.removeProperty("--lo-size");
      if (name !== "Hala") icon.dataset.empty = "true";
      item.append(icon, el("small", "", name));
      grid.append(item);
    });
    box.append(grid);
    return box;
  }

  function anatomy() {
    const node = el("div", "lo-anatomy");
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", "The symbol inside the 66 dp circle, inside the 72 dp area that shows");
    ["visible", "safe"].forEach((area) => {
      const line = el("i");
      line.dataset.area = area;
      node.append(line);
    });
    node.append(mark("symbol", 96, "#fff"));
    const legend = el("ul", "lo-legend");
    [["layer", "108 dp, each layer"], ["visible", "72 dp, the part that shows"], ["safe", "66 dp, always safe"]].forEach(([area, text]) => {
      const item = el("li");
      const key = el("i", "lo-key");
      key.dataset.area = area;
      item.append(key, document.createTextNode(text));
      legend.append(item);
    });
    return [node, legend];
  }

  function browser() {
    const node = el("div", "lo-browser");
    const tabs = el("div", "lo-tabs");
    [["Hala Business", true], ["Inbox", false]].forEach(([title, on]) => {
      const tab = el("div", "lo-tab");
      tab.dataset.on = String(on);
      if (on) tab.append(tile(16, { part: 0.75 }));
      tab.append(el("span", "", title));
      tabs.append(tab);
    });
    node.append(tabs, el("div", "lo-address", "business.hala.com/dashboard"));
    return node;
  }

  function share() {
    const node = el("div", "lo-share");
    const picture = el("div", "lo-share-picture");
    picture.append(mark("word", 0, "#fff", "Hala"));
    const text = el("div", "lo-share-text");
    text.append(el("small", "", "business.hala.com"), el("b", "", "Hala Business"));
    node.append(picture, text);
    return node;
  }

  function signature(colour, name) {
    const box = el("div", "lo-signature");
    box.append(mark("word", 40, colour, "Hala"));
    return specimen(box, name);
  }

  const NETWORKS = [["mada", "mada", "mada-white"], ["Visa", "visa", "visa-white"], ["Mastercard", "mastercard", "mastercard"]];
  function networks(dark) {
    const node = well(...NETWORKS.map(([name, light, onDark]) => {
      const box = el("span", "lo-network");
      const image = el("img");
      image.src = `../media/networks/${dark ? onDark : light}.svg`;
      image.alt = name;
      box.append(image);
      return box;
    }));
    node.style.minBlockSize = "104px";
    return themed(dark ? "dark" : "light", node);
  }

  /* ---------- Code ---------- */

  const FILES = { word: "hala-wordmark", symbol: "hala-symbol" };
  const snake = (name) => name.replace(/-/g, "_");
  const pascal = (name) => name.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("");
  function fileOf({ logo, colour, surface, tone }) {
    if (logo === "app") return `hala-app-icon-${surface}${tone === "mono" ? "-mono" : ""}`;
    const version = colourOf(colour)[6];
    return version ? `${FILES[logo]}-${version}` : FILES[logo];
  }
  const widthOf = (logo, height) => Math.round(height * (RATIO[logo] || 1));

  function webCode(state) {
    const width = widthOf(state.logo, state.height);
    return [
      "/* In a header: the link has the name, so the picture stays silent. */",
      '<a href="/" aria-label="Hala, home">',
      `  <img src="/brand/${fileOf(state)}.svg" alt="" width="${width}" height="${state.height}">`,
      "</a>",
      "",
      "/* On its own: the picture has the name. */",
      `<img src="/brand/${fileOf(state)}.svg" alt="Hala" width="${width}" height="${state.height}">`,
    ].join("\n");
  }

  function iosCode(state) {
    return [
      "// An SVG in the asset catalog, with Preserve Vector Data on.",
      `Image("${pascal(fileOf(state))}")`,
      "    .resizable()",
      "    .scaledToFit()",
      `    .frame(height: ${state.height})`,
      '    .accessibilityLabel("Hala")',
    ].join("\n");
  }

  function androidCode(state) {
    return [
      "// The SVG, imported as a Vector Asset.",
      "Image(",
      `    painter = painterResource(R.drawable.${snake(fileOf(state))}),`,
      '    contentDescription = "Hala",',
      `    modifier = Modifier.height(${state.height}.dp),`,
      ")",
    ].join("\n");
  }

  const APP_CODE = {
    web: [
      "/* In the head of every page. */",
      '<link rel="icon" href="/favicon.ico" sizes="32x32">',
      '<link rel="icon" href="/favicon.svg" type="image/svg+xml">',
      '<link rel="apple-touch-icon" href="/apple-touch-icon.png">',
      '<link rel="manifest" href="/site.webmanifest">',
      '<meta property="og:image" content="https://business.hala.com/og-image.png">',
      "",
      "/* site.webmanifest */",
      "{",
      '  "icons": [',
      '    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },',
      '    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },',
      '    { "src": "/icon-512-maskable.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }',
      "  ]",
      "}",
    ].join("\n"),
    ios: [
      "// App icon: drag AppIcon from Icon Composer into the Project navigator, then",
      "// Target > General > App Icons and Launch Screen > App Icon: AppIcon",
      "",
      "// Launch screen, in Info.plist. The colour and the image are in the asset catalog.",
      "<key>UILaunchScreen</key>",
      "<dict>",
      "    <key>UIColorName</key>",
      "    <string>LaunchBackground</string>",
      "    <key>UIImageName</key>",
      "    <string>HalaSymbolLaunch</string>",
      "</dict>",
    ].join("\n"),
    android: [
      "// res/mipmap-anydpi-v26/ic_launcher.xml",
      '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">',
      '    <background android:drawable="@color/ic_launcher_background" />',
      '    <foreground android:drawable="@drawable/ic_launcher_foreground" />',
      '    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />',
      "</adaptive-icon>",
      "",
      "// AndroidManifest.xml",
      '<application android:icon="@mipmap/ic_launcher" … />',
      "",
      "// Launch screen, in res/values/themes.xml. Needs androidx.core:core-splashscreen.",
      '<style name="Theme.Hala.Starting" parent="Theme.SplashScreen">',
      '    <item name="windowSplashScreenBackground">@color/launch_background</item>',
      '    <item name="windowSplashScreenAnimatedIcon">@drawable/hala_symbol_launch</item>',
      '    <item name="postSplashScreenTheme">@style/Theme.Hala</item>',
      "</style>",
    ].join("\n"),
  };
  const appNotes = {
    web: "The maskable icon is a separate file, because its symbol is smaller.",
    ios: "Xcode makes the other sizes, and the icon for older iOS versions, from the same file.",
    android: "On the launch screen the symbol sits in a 288 dp drawing, inside a circle of 192 dp.",
  };

  /* ---------- Page ---------- */

  const startPlatform = ["ios", "android", "web"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "ios";
  const state = {
    logo: "word",
    colour: "green",
    surface: "white",
    tone: "brand",
    height: 24,
    clear: "on",
    platform: startPlatform,
    theme: scroll?.dataset.theme === "dark" ? "dark" : "light",
  };

  build({
    page: "logo",
    group: ["Foundations", "#space"],
    title: "Logo",
    updated: "25 Dec 2026",
    lede: "The Hala wordmark and the H symbol. Use the files as they are.",
    figma: `${FIGMA_FILE}?node-id=163-27`,
    source: `${REPO}/media`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(() => ({ web: webCode(state), ios: iosCode(state), android: androidCode(state) }), {}, state.platform);
      const appCode = codeBlock(() => APP_CODE, appNotes, state.platform);

      function show() {
        const isApp = state.logo === "app";
        api.props.replaceChildren();
        choose(api.props, "Logo", LOGOS, state.logo, (value) => set({ logo: value, height: HEIGHTS[value][0] }));
        if (isApp) {
          choose(api.props, "Surface", SURFACES.map(([key, name]) => [key, name]), state.surface, (value) => set({ surface: value }));
          choose(api.props, "Tone", [["brand", "Brand"], ["mono", "Mono"]], state.tone, (value) => set({ tone: value }));
        } else {
          choose(api.props, "Colour", COLOURS.map(([key, name]) => [key, name]), state.colour, (value) => set({ colour: value }));
          choose(api.props, "Clear space", [["on", "Show"], ["off", "Hide"]], state.clear, (value) => set({ clear: value }));
        }
        choose(api.props, "Height", HEIGHTS[state.logo].map((height) => [String(height), String(height)]), String(state.height), (value) => set({ height: Number(value) }));

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        const [, colourName, colour, ground, tokens] = colourOf(state.colour);
        const follows = isApp || state.colour === "green";
        if (follows) tools.append(segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => set({ theme: value })));
        bar.append(el("span", "studio-stage-name", isApp ? nameOf("app") : `${nameOf(state.logo)}, ${colourName.toLowerCase()}`), tools);

        const stage = themed(state.theme, el("div", "ty-stage"));
        const box = el("div", "ty-box lo-stage");
        if (!follows) {
          themed("light", box);
          box.style.background = css(ground);
        }
        const real = el("div", "lo-real");
        real.dataset.wide = String(state.logo === "word");
        if (isApp) {
          box.append(appIcon(128, state.surface, state.tone, state.height));
          real.append(appIcon(state.height, state.surface, state.tone));
        } else {
          const big = state.logo === "word" ? 64 : 96;
          box.append(state.clear === "on" ? clear(state.logo, big, colour, ground) : mark(state.logo, big, colour));
          real.append(mark(state.logo, state.height, colour, "Hala"));
        }
        const small = el("small", "", "Real size");
        if (!isApp) small.style.color = css(colour === "--brand-500" ? "--text-secondary" : colour);
        real.append(small);
        box.append(real);

        const facts = el("dl", "ty-facts sp-facts");
        const width = widthOf(state.logo, state.height);
        const figmaName = isApp ? "Logo / App icon" : `${state.height === 32 ? "Logo / Mobile header" : "Logo / Web header"}, ${state.logo === "word" ? "Full" : "Short"}`;
        const surface = SURFACES.find(([key]) => key === state.surface);
        [
          ["Name in Figma", figmaName],
          ["Size", `${width} × ${state.height}`],
          isApp ? ["Corner", "6"] : ["Clear space", `${state.height / 4} on every side`],
          isApp ? ["For", "Notification, link chip, account header"] : ["Smallest", state.logo === "word" ? `${SMALLEST} high, ${widthOf("word", SMALLEST)} wide` : "20 high"],
          ["Colour", isApp ? `${state.tone === "mono" ? surface[5] : surface[4]} on ${surface[2]}` : tokens],
          ["In Arabic", "Stays the same"],
        ].forEach(([term, text]) => {
          const fact = el("div");
          fact.append(el("dt", "", term), el("dd", "", text));
          facts.append(fact);
        });
        stage.append(box, facts);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      function set(change) {
        Object.assign(state, change);
        show();
      }

      /* ---------- Overview ---------- */

      const pair = (kind, height) => {
        const node = el("div", "lo-pair");
        ["light", "dark"].forEach((theme) => node.append(themed(theme, well(mark(kind, height, "", `Hala, ${theme} theme`)))));
        return node;
      };
      const modes = withId("logo-modes", section("Wordmark and symbol", "The same green in light and dark."));
      modes.append(board([
        ["Wordmark", "When there is room: website, sign in, documents, emails.", pair("word", 48)],
        ["Symbol", "Small places: app icon, favicon, avatar.", pair("symbol", 48)],
      ]));

      const colours = withId("logo-color", section("Colours", "Five pairs. Green comes first."));
      const colourGrid = el("div", "lo-colours");
      COLOURS.forEach(([key, name, , , , use]) => {
        const item = el("div", "lo-colour");
        item.append(colourWell(key), el("b", "", name), el("small", "", use));
        colourGrid.append(item);
      });
      colours.append(colourGrid);

      const space = withId("logo-space", section("Clear space and smallest size", "x is the width of the H stem. Keep 2x empty on every side."));
      const zone = themed("light", well(clear("word", 80, "--brand-500", "--background-primary")));
      zone.style.inlineSize = "100%";
      const smallest = el("div", "lo-well");
      smallest.dataset.align = "end";
      smallest.style.inlineSize = "100%";
      smallest.style.minBlockSize = "112px";
      smallest.append(
        specimen(mark("word", SMALLEST, "", "Hala, smallest wordmark"), "Wordmark", "22 px high, 20 mm wide in print"),
        specimen(mark("symbol", 20, "", "Hala, smallest symbol"), "Symbol", "20 px high, 6 mm in print"),
        specimen(tile(16, { part: 0.75, radius: "4px" }), "Favicon", "16 px, on a green tile"),
      );
      space.append(board([
        ["Clear space", "2x is a quarter of the height of the logo.", zone],
        ["Smallest size", "Drawn at real size. When the wordmark would be under 22 px high, use the symbol. Under 24 px, put the symbol on a green tile.", smallest],
      ]));

      const product = withId("logo-product", section("In the product", "One logo on a screen, at the start of the bar."));
      const panel = (name) => window.createButton({ label: name, icon: "sidebar", iconOnly: true, variant: "ghost", size: "sm" });
      const rail = frame("rail", mark("symbol", 28, "", "Hala"));
      const launches = [launch(false), launch(true)];
      product.append(board([
        ["Web header", "Wordmark, 24 high. Opens the home page.", webHeader(false)],
        ["Web header in Arabic", "The same logo, at the right.", webHeader(true)],
        ["Sidebar", "Wordmark, 22 high. When it closes, the symbol, 28 high.", frame("side", mark("word", 22, "", "Hala"), panel("Close sidebar")), rail],
        ["App, sign in", "Wordmark, 32 high.", signIn()],
        ["App, home", "Symbol, 28 high.", appHome()],
        ["App, launch", "Symbol, 64 high, in the centre. No text.", ...launches],
      ]));

      const ios = withId("logo-ios", section("App icon on iOS", "One square drawing. iOS cuts the corners and makes the other sizes."));
      ios.append(board([
        ["Looks", "People choose the look in their settings. When you give no version, iOS makes one.",
          specimen(tile(96, { part: 0.56 }), "Default"),
          specimen(tile(96, { part: 0.56, surface: "#262626", colour: "#40B39A" }), "Dark"),
          specimen(tile(96, { part: 0.56, surface: "#262626", colour: "#E5E5E5" }), "Tinted, iOS adds the colour")],
        ["On the home screen", "The symbol is 56% of the height.", homeScreen()],
        ["Smaller sizes", "Check that the arrow stays clear.",
          ...[[60, "Home, 60 pt"], [40, "Search, 40 pt"], [29, "Settings, 29 pt"], [20, "Notification, 20 pt"]].map(([size, text]) => specimen(tile(size, { part: 0.56 }), text))],
      ]));

      const android = withId("logo-android", section("App icon on Android", "Two layers: the symbol over a green background. The phone cuts the shape."));
      android.append(board([
        ["Layers", "The symbol is 48 dp high, inside the safe circle.", ...anatomy()],
        ["Shapes", "Each phone has its own shape.",
          ...[["Circle", "50%"], ["Squircle", "30%"], ["Rounded", "24%"], ["Teardrop", "50% 50% 50% 14%"]].map(([name, radius]) => specimen(tile(72, { part: 48 / 72, radius }), name))],
        ["Themed", "Android colours the one-tone layer from the wallpaper.",
          specimen(tile(72, { part: 48 / 72, radius: "50%", surface: "--brand-100", colour: "--brand-700" }), "Light"),
          specimen(tile(72, { part: 48 / 72, radius: "50%", surface: "--brand-700", colour: "--brand-100" }), "Dark")],
        ["Google Play", "A full square. Google Play cuts the corners and adds the shadow.", specimen(tile(96, { part: 0.56, radius: "30%" }), "512 × 512")],
      ]));

      const web = withId("logo-web", section("On the web", "Browser tab, phone home screen and shared links."));
      web.append(board([
        ["Browser tab", "The favicon has the green tile.", browser()],
        ["Favicon and home screen", "The smaller the icon, the bigger the symbol in it.",
          specimen(tile(16, { part: 0.75, radius: "4px" }), "16"),
          specimen(tile(32, { part: 0.69 }), "32"),
          specimen(tile(48, { part: 0.62 }), "48"),
          specimen(tile(64, { part: 0.59 }), "180, iPhone"),
          specimen(tile(72, { part: 0.52, radius: "50%" }), "512, maskable")],
        ["Shared link", "The logo is 38% of the width, so it still fits when an app cuts the picture to a square.", share()],
      ]));

      const email = withId("logo-email", section("Email signature", "Always on white."));
      email.append(board([["Logo", "40 high in a block of 173 × 70.", signature("--brand-500", "Brand"), signature("#171717", "Mono")]]));

      const schemes = withId("logo-schemes", section("Payment networks", "The official files of each network. They keep their own colours."));
      const networkPair = el("div", "lo-pair");
      networkPair.append(networks(false), networks(true));
      schemes.append(board([
        ["mada, Visa, Mastercard", "White wordmark on dark. Never redraw, recolour or stretch them.", networkPair],
      ]));

      const dodont = withId("logo-rules", section("Do and don't"));
      const examples = el("div", "lo-examples");
      const stretched = () => {
        const node = mark("word", 40);
        node.style.transform = "scaleX(1.35)";
        return node;
      };
      const crowded = () => {
        const node = el("span", "lo-crowded");
        node.append(mark("word", 32), el("span", "", "Business"));
        return node;
      };
      [
        [true, "Use the files as they are.", () => well(mark("word", 40))],
        [false, "Stretch, redraw or recolour the logo.", () => well(stretched(), mark("symbol", 40, "--ref-warning-350"))],
        [true, "Use the symbol when the wordmark does not fit at 22 px high.", () => well(mark("symbol", 28))],
        [false, "Make the wordmark smaller than 22 px high.", () => well(mark("word", 14))],
        [true, "Put white on green, on ink or on a calm photo.", () => colourWell("on-green")],
        [false, "Put green on a busy photo or on another strong colour.", () => {
          const node = well(mark("word", 40));
          node.classList.add("lo-busy");
          return node;
        }],
        [true, "Keep 2x empty around it.", () => well(clear("word", 40, "--brand-500", "--background-primary"))],
        [false, "Put text or shapes in the clear space.", () => well(crowded())],
      ].forEach(([ok, text, demo]) => {
        const card = el("div", "lo-example");
        const line = el("div", "bd-dd-item");
        const sign = el("span", "bd-dd-mark", ok ? "✓" : "✕");
        sign.dataset.ok = String(ok);
        sign.setAttribute("aria-label", ok ? "Do" : "Don't");
        line.append(sign, el("span", "", text));
        card.append(demo(), line);
        examples.append(card);
      });
      dodont.append(examples);

      panes.overview.append(modes, colours, space, product, ios, android, web, email, schemes, dodont);

      /* ---------- Usage ---------- */

      panes.usage.replaceChildren(
        rows("Which one to use", "Start with the wordmark.", [
          ["Wordmark", "When it fits at 22 px high or more: website, sidebar, sign in, documents, emails."],
          ["Symbol", "When the place is small, or people already know that they are in Hala."],
          ["App icon", "The symbol on a tile: link chips, notifications, the phone home screen."],
        ]),
        rows("Where it goes", "The logo says where people are. It does not decorate.", [
          ["Header", "At the start of the bar: left in English, right in Arabic. It opens the home page."],
          ["In the app", "On launch, sign in and home. Other screens do not repeat it, because the app icon already says who we are."],
          ["Next to other logos", "Keep the clear space between them."],
        ]),
        rows("Which colour to pick", "Look at what is behind it.", [
          ["White, grey or dark page", "Green."],
          ["Light green", "Dark green."],
          ["Green, ink or a photo", "White. On a photo, only when the part behind the logo is calm and dark."],
          ["Print in one colour", "Ink."],
        ]),
        rows("Launch screen", "It shows for a moment while the app opens.", [
          ["Same start", "The first screen shows the same symbol in the same place, so nothing jumps. Apple asks for a launch screen that looks like the first screen."],
          ["No text", "No slogan, no version and no \"Loading\"."],
          ["No waiting", "Do not keep it on the screen for longer to show the logo."],
        ]),
      );

      /* ---------- Code ---------- */

      const code = section("Logo", "The logo chosen above.");
      code.append(codeTab);
      const codeApp = section("App icon and launch screen", "The files are in the Specs tab.");
      codeApp.append(appCode);
      const cell = (text) => ({ text, code: true });
      const size = [cell("height"), cell(".frame(height:)"), cell("Modifier.height()")];
      const picture = (web) => [cell(web), cell("Image()"), cell("painterResource()")];
      const header = (name) => [
        [cell(name), "Type", "Short, Full", "Short", ...picture("hala-symbol.svg, hala-wordmark.svg")],
        [cell(name), "Tone", "Mono, Brand", "Mono", ...picture("-black or -white, no ending for Brand")],
      ];
      const mapping = section("Figma → code properties", "The code has one file for each look, so most Figma choices are a file name. iOS and Android use the same names in their own style, such as HalaWordmark and hala_wordmark.");
      mapping.append(table(["Figma component", "Figma property", "Values", "Default", "Web (img)", "iOS", "Android"], [
        ...header("Logo / Web header"),
        ...header("Logo / Mobile header"),
        [cell("Logo / App icon"), "Size", "32, 24", "32", ...size],
        [cell("Logo / App icon"), "Surface", "White, Grey, Black", "White", ...picture("hala-app-icon-white, -grey, -black")],
        [cell("Logo / App icon"), "Tone", "Mono, Brand", "Mono", ...picture("-mono, no ending for Brand")],
        [cell("Logo / Email signature"), "Tone", "Mono, Brand", "Mono", ...picture("hala-wordmark-black.svg, hala-wordmark.svg")],
        [cell("Scheme mark"), "Type", "mada, Visa, Mastercard, Apple Pay, Google Pay", "mada", ...picture("mada.svg, visa.svg, mastercard.svg")],
        [cell("Scheme mark"), "Surface", "On dark, On light, On color", "On dark", ...picture("-white on dark, for mada and Visa")],
      ]));
      panes.code.append(code, codeApp, mapping);

      /* ---------- Specs ---------- */

      const px = (height, unit) => `${height} ${unit}`;
      const places = section("Height in each place", "The width follows the height.");
      places.append(table(["Place", "Logo", "Height", "Notes"], PLACES.map(([place, logo, height, unit, note]) => [el("b", "", place), nameOf(logo), px(height, unit), note])));

      const drawing = section("Drawing", "All numbers come from the height of the logo.");
      drawing.append(table(["Part", "Wordmark", "Symbol"], [
        ["Width at 40 high", "126", "40"],
        ["x, the H stem", "1/8 of the height", "1/8 of the height"],
        ["Clear space, 2x", "1/4 of the height", "1/4 of the height"],
        ["Smallest on a screen", "22 px high, 69 px wide", "20 px high"],
        ["Smallest in print", "20 mm wide", "6 mm high"],
      ]));

      const inFigma = section("In Figma", "The components on the Logos page.");
      inFigma.append(table(["Component", "Size", "Choices"], [
        ["Logo / Web header", "126 × 40, 40 × 40", "Type Full or Short, Tone Brand or Mono"],
        ["Logo / Mobile header", "101 × 32, 32 × 32", "Type Full or Short, Tone Brand or Mono"],
        ["Logo / App icon", "32 × 32, 24 × 24", "Surface White, Grey or Black, Tone Brand or Mono"],
        ["Logo / Email signature", "173 × 70", "Tone Brand or Mono"],
        ["Scheme mark", "48 × 30, 72 × 30", "Network, and Surface On light, On dark or On color"],
      ].map(([name, size, choices]) => [{ text: name, code: true }, size, choices])));

      const colourTable = section("Colours", "A logo is a graphic, so it needs at least 3:1 with what is behind it.");
      const swatch = (key) => {
        const [, name] = colourOf(key);
        const node = colourWell(key, 16);
        node.style.cssText += "min-block-size:32px;padding:0 var(--space-8);border-radius:var(--radius-8)";
        node.firstChild.removeAttribute("role");
        node.firstChild.removeAttribute("aria-label");
        const cell = el("span", "lo-inline");
        cell.append(node, el("b", "", name));
        return cell;
      };
      const RATIOS = { green: "3.5:1 light, 5.0:1 dark", "on-green": "5.6:1", "on-ink": "17.1:1", "on-mint": "5.0:1", print: "17.1:1" };
      colourTable.append(table(["Colour", "Figma variables", "Contrast", "For"], COLOURS.map(([key, , , , tokens, use]) => [swatch(key), { text: tokens, code: true }, RATIOS[key], use])));

      const files = withId("logo-files", section("Files to export", "SVG wherever the platform takes it. "));
      const ready = el("a", "", "The wordmark, the symbol and the app icon are ready on the Downloads page.");
      ready.href = "#downloads";
      files.querySelector(".studio-sub").append(ready);
      files.append(table(["File", "Size", "Format", "Notes"], [
        ["hala-wordmark.svg", "Vector", "SVG", "Green. Other colours end in -dark-green, -white or -black"],
        ["hala-symbol.svg", "Vector", "SVG", "Green. Other colours end in -dark-green, -white or -black"],
        ["AppIcon", "1024 × 1024 px", "Icon Composer", "iOS. A full green background layer and the symbol as SVG. No corners, no shadow"],
        ["AppIcon.png, dark and tinted", "1024 × 1024 px", "PNG", "iOS, only when the app still uses an asset catalog"],
        ["ic_launcher_foreground.xml", "108 × 108 dp", "Vector", "Android. The symbol, 48 dp high, in the centre"],
        ["ic_launcher_background", "green/700", "Colour", "Android. The background layer"],
        ["ic_launcher_monochrome.xml", "108 × 108 dp", "Vector", "Android 13 and later, themed icons"],
        ["play-store-icon.png", "512 × 512 px", "PNG", "Google Play. sRGB, up to 1024 KB, no corners, no shadow"],
        ["favicon.svg, favicon.ico", "16, 32, 48 px", "SVG, ICO", "SVG for new browsers, ICO for the others"],
        ["apple-touch-icon.png", "180 × 180 px", "PNG", "iPhone, Add to Home Screen"],
        ["icon-192.png, icon-512.png", "192, 512 px", "PNG", "Installed web app"],
        ["icon-512-maskable.png", "512 × 512 px", "PNG", "Installed web app on Android. The symbol stays in the middle circle, 80% of the width"],
        ["og-image.png", "1200 × 630 px", "PNG", "Shared links in WhatsApp, Slack, X and LinkedIn"],
      ].map(([file, ...rest]) => [{ text: file, code: true }, ...rest])));
      panes.specs.append(places, drawing, inFigma, colourTable, files);

      /* ---------- Accessibility ---------- */

      const homeLink = (focus) => {
        const link = el("a", "lo-link");
        link.href = "#logo";
        link.inert = true;
        link.setAttribute("aria-label", "Hala, home");
        if (focus) link.dataset.state = "focus";
        link.append(mark("word", 32));
        return link;
      };
      const bar = (label) => {
        const node = frame("header", mark("word", 24, "", "Hala"), push(window.createButton({ label, size: "sm" })));
        node.inert = true;
        return node;
      };
      const network = ([name, light]) => {
        const box = el("span", "lo-network");
        const image = el("img");
        image.src = `../media/networks/${light}.svg`;
        image.alt = name;
        box.append(image);
        return [themed("light", well(box)), "Screen readers say", `“${name}, image”`];
      };
      const measure = (text, fill, label, theme = "light") => contrast({ text, fill, label, theme, need: 3, sample: mark("word", 24, text) });
      panes.accessibility.append(access("Names, contrast and direction: what people hear and see.", [
        ["Name", "The name is “Hala”, not “logo” or “Hala logo image”. Say it once on a screen.",
          [[mark("word", 40, "", "Hala"), "Wordmark", "“Hala, image”"], [mark("symbol", 40, "", "Hala"), "Symbol", "“Hala, image”"]]],
        ["As a link", "The link has the name and the picture inside it is silent, so people hear it once.",
          [[homeLink(), "Link", "“Hala, home, link”"], [mark("word", 32), "Picture inside", 'alt=""']]],
        ["Size to press", "The area to press keeps its size when the logo is smaller.",
          [[target(mark("symbol", 28), "ios"), "iOS", "44 × 44 pt"], [target(mark("symbol", 28), "android"), "Android", "48 × 48 dp"]]],
        ["Focus (web)", "A logo that opens the home page is a link, so Tab reaches it and Enter opens it. The focus ring is always visible.",
          [[homeLink(true), "Focus ring", "Around the link, 2 px"]]],
        ["Arabic and RTL", "The logo keeps its drawing and never flips. Only its place changes, from left to right.",
          [[bar("Open account"), "English", "Logo on the left"], [arabic(bar("افتح حساباً")), "العربية", "Logo on the right"]], { stack: true }],
        ["Payment networks", "Each mark has the name of its network.", NETWORKS.map(network)],
        ["Contrast", "The five colours on their own background, measured from the tokens. Green is also measured in Dark, because it stays the same there. A logo needs 3 : 1.", [
          measure("--brand-500", "--background-primary", "Green, Light"),
          measure("--brand-500", "--background-primary", "Green, Dark", "dark"),
          measure("--text-on-action", "--brand-700", "White on green"),
          measure("--text-on-action", "--text-primary", "White on ink"),
          measure("--brand-700", "--brand-100", "Green on mint"),
          measure("--text-primary", "--background-primary", "One colour, print"),
        ], { wide: true, columns: 6 }],
      ]));

      panes.changelog.append(changelog([
        ["2026-12-25", "Docs", "The logo files are ready to download, as SVG and PNG, on the Downloads page."],
        ["2026-12-24", "Docs", "The Accessibility tab now shows each rule with the real logo and measures every colour. The Code tab has a table from Figma properties to code."],
        ["2026-12-23", "Figma", "The Sidebar and the web header on a phone use the written sizes: 22, 28 and 24. The Logos page says 22 px high for the smallest wordmark."],
        ["2026-12-23", "Code", "Navigation: the wordmark is 22 high in the open sidebar and 24 in a header. The closed sidebar has the symbol, 28 high. The smallest wordmark is 22 high."],
        ["2026-12-23", "Docs", "Green tiles use green/700, as in Figma. Clear space is drawn at its real size, and the payment networks have their official marks."],
        ["2026-12-23", "Docs", "Page rebuilt: choose the logo, its colour and its height, see each place at real size, and copy iOS, Android and web code."],
      ]));

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        codeTab.setPlatform(state.platform);
        appCode.setPlatform(state.platform);
        show();
      });
      show();
    },
  });
})();
