/* Illustrations docs page. Load after studio.js.
   The three pictures are exports from the Illustration playground page in Figma, at three times 260.
   The Cut-outs are exports of the Illustration set, at three times 240. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !document.querySelector('[data-page="illustrations"]')) return;
  const { build, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");
  const code = (text) => ({ text, code: true });

  /* ---------- Data ---------- */

  const ART = [
    {
      id: "payment-gateway", name: "Payment gateway", asset: "PaymentGateway", alt: "A browser window with a payment card and a shield",
      hero: "Browser window", small: "Payment card, shield",
      en: ["Take payments online", "Add Hala checkout to your website.", "Set up checkout"],
      ar: ["استقبل المدفوعات على موقعك", "أضف صفحة دفع هلا إلى موقعك.", "إعداد الدفع"],
    },
    {
      id: "online-invoicing", name: "Online invoicing", asset: "OnlineInvoicing", alt: "An invoice in an envelope with a paper plane",
      hero: "Invoice", small: "Envelope, paper plane",
      en: ["Send your first invoice", "Your customer pays from the link.", "Create invoice"],
      ar: ["أرسل أول فاتورة", "يدفع عميلك من الرابط.", "إنشاء فاتورة"],
    },
    {
      id: "ecommerce", name: "Ecommerce", asset: "Ecommerce", alt: "A storefront with a shopping bag and a box",
      hero: "Storefront", small: "Shopping bag, box",
      en: ["Open your online store", "Add your products and start selling.", "Create store"],
      ar: ["افتح متجرك الإلكتروني", "أضف منتجاتك وابدأ البيع.", "إنشاء متجر"],
    },
  ];
  const byId = (id) => ART.find((item) => item.id === id);
  const fileOf = (item) => `media/illustrations/${item.id}.png`;
  const androidOf = (item) => `illustration_${item.id.replace(/-/g, "_")}`;
  const SCENES = [
    {
      id: "no-transactions", name: "No transactions", text: "Nothing has happened yet.",
      en: ["No transactions yet", "Payments and transfers show up here as they happen.", "Send money"],
      ar: ["لا توجد عمليات بعد", "ستظهر هنا المدفوعات والتحويلات.", "إرسال أموال"],
    },
    {
      id: "no-results", name: "No results", text: "A search or a filter found nothing.",
      en: ["No results", "Try another word or clear the filters.", "Clear filters"],
      ar: ["لا توجد نتائج", "جرّب كلمة أخرى أو امسح الفلاتر.", "مسح الفلاتر"],
    },
    {
      id: "no-internet", name: "No internet", text: "The phone is offline.",
      en: ["No internet", "Check your connection and try again.", "Try again"],
      ar: ["لا يوجد اتصال بالإنترنت", "تحقق من الاتصال وحاول مرة أخرى.", "أعد المحاولة"],
    },
  ];
  const STATUS = [["payment-accepted", "Payment accepted", "Green light"], ["payment-pending", "Payment pending", "Amber light"], ["payment-declined", "Payment declined", "Red light"]];

  /* ---------- Small helpers ---------- */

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

  function art(item, size = 160, alt = "") {
    const image = el("img", "il-art");
    image.src = `../${fileOf(item)}`;
    image.width = size;
    image.height = size;
    image.loading = "lazy";
    image.alt = alt;
    return image;
  }

  /* A Cut-out has no ground of its own, so the page shows behind it. */
  function cutout(id, size = 240, alt = "") {
    const image = el("img", "il-cut");
    image.src = `../media/illustrations/${id}.png`;
    image.width = size;
    image.height = size;
    image.loading = "lazy";
    image.alt = alt;
    return image;
  }

  /* The picture above the title, the text and the one button of an Empty state. */
  function screen(item, lang, theme, picture = art(item)) {
    const [title, body, action] = item[lang];
    const node = themed(theme, "il-screen");
    node.lang = lang;
    node.dir = lang === "ar" ? "rtl" : "ltr";
    node.inert = true;
    node.append(picture, window.createEmptyState({ size: "page", showIcon: false, title, body, action, lang }));
    return node;
  }

  /* A small empty screen for the cards: the picture, the words and the button. No size leaves the picture out. */
  function small(item, { lang = "en", size = 120, showAction = false, picture } = {}) {
    const [title, body, action] = item[lang];
    const node = el("div", "il-small");
    node.inert = true;
    if (size) node.append(picture || cutout(item.id, size));
    node.append(window.createEmptyState({ size: "page", showIcon: false, title, body, action, showAction, lang }));
    return node;
  }

  function head(title, text) {
    const node = el("div", "sp-head");
    node.append(el("h3", "", title), el("p", "", text));
    return node;
  }

  /* ---------- Page ---------- */

  const state = {
    art: ART[0].id, view: "screen", lang: "en",
    platform: ["ios", "android", "web"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "web",
    theme: scroll?.dataset.theme === "dark" ? "dark" : "light",
  };

  const snippets = () => {
    const item = byId(state.art);
    return {
      web: [`<img src="${fileOf(item)}" width="160" height="160" alt="">`, "<!-- alt is empty: the title below says the same thing. -->"].join("\n"),
      ios: [
        "VStack(spacing: 16) {",
        `    Image(decorative: "Illustration/${item.asset}")`,
        "        .resizable()",
        "        .scaledToFit()",
        "        .frame(width: 160, height: 160)",
        "        .clipShape(.rect(cornerRadius: 20))",
        `    Text("${item.en[0]}")`,
        "        .font(.title2.bold())",
        "}",
      ].join("\n"),
      android: [
        "Column(",
        "    horizontalAlignment = Alignment.CenterHorizontally,",
        "    verticalArrangement = Arrangement.spacedBy(16.dp),",
        ") {",
        "    Image(",
        `        painter = painterResource(R.drawable.${androidOf(item)}),`,
        "        contentDescription = null, // decorative",
        "        modifier = Modifier.size(160.dp).clip(RoundedCornerShape(20.dp)),",
        "    )",
        `    Text("${item.en[0]}", style = MaterialTheme.typography.titleLarge)`,
        "}",
      ].join("\n"),
    };
  };
  const codeNotes = {
    web: "The file is 780 px wide, so it stays sharp on every screen.",
    ios: "Put the PNG in the 3x slot, in a folder of the asset catalog named Illustration with Provides Namespace on.",
    android: "Keep the PNG in res/drawable-nodpi, so Android does not scale it by density.",
  };

  build({
    page: "illustrations",
    group: ["Foundations", "#space"],
    title: "Illustrations",
    updated: "24 Dec 2026",
    lede: "Small scenes that explain a screen at a glance, without visual noise.",
    figma: `${FIGMA_FILE}?node-id=142-30`,
    source: `${REPO}/media/illustrations`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);

      function draw() {
        const item = byId(state.art);
        const set = (key) => (value) => { state[key] = value; draw(); };
        api.props.replaceChildren();
        choose(api.props, "Picture", ART.map(({ id, name }) => [id, name]), state.art, set("art"));
        choose(api.props, "Show", [["screen", "In a screen"], ["alone", "Alone"]], state.view, set("view"));

        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        if (state.view === "screen") tools.append(segment("Language", [["en", "English"], ["ar", "العربية"]], state.lang, set("lang")));
        tools.append(segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, set("theme")));
        bar.append(el("span", "studio-stage-name", item.name), tools);

        const stage = themed(state.theme, "ty-stage il-stage");
        const facts = el("dl", "ty-facts sp-facts");
        [["Main object", item.hero], ["Small objects", item.small], ["Size", "160 on a screen, always square"], ["File", code(`${item.id}.png`)]].forEach(([term, value]) => {
          const fact = el("div");
          const dd = el("dd");
          if (value.code) dd.append(el("code", "", value.text));
          else dd.textContent = value;
          fact.append(el("dt", "", term), dd);
          facts.append(fact);
        });
        const well = state.view === "screen" ? screen(item, state.lang, state.theme) : el("div", "il-screen");
        if (state.view === "alone") well.append(art(item, 240, item.alt));
        stage.append(well, facts);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      /* Overview */
      const library = withId("illustrations-style", section("Frosted glass and layered paper", "Paper gives the shape, mint glass gives the detail. One large object leads."));
      const board = el("div", "il-board");
      ART.forEach((item) => {
        const row = el("div", "il-row");
        row.append(head(item.name, `${item.hero} first. Smaller: ${item.small.toLowerCase()}.`), screen(item, "en", "light"), screen(item, "ar", "light"));
        board.append(row);
      });
      library.append(board);

      const scenes = withId("illustrations-samples", section("Cut-outs for empty screens", "They have no background, so the same file sits on the light and the dark page. Each one goes above an Empty state with its icon off."));
      const list = el("div", "il-board");
      SCENES.forEach((item) => {
        const row = el("div", "il-row");
        row.append(head(item.name, item.text), screen(item, "en", "light", cutout(item.id, 160)), screen(item, "ar", "dark", cutout(item.id, 160)));
        list.append(row);
      });
      scenes.append(list);

      const dodont = withId("illustrations-rules", section("Do and don't", "For every picture on a screen."));
      dodont.append(
        doDont(
          ["Pick the picture that shows the message, and say it in the title too.", small(SCENES[0])],
          ["Leave the picture alone to explain.", cutout(SCENES[0].id, 120)],
        ),
        rules([
          [true, "Match the light to the message: green for good, red for a problem, amber for a wait."],
          [false, "Recolour the light, or show green for an error."],
          [true, "Use the exact sizes: 160 on a screen, 120 in a card, 64 beside a short message."],
          [false, "Use 240 on a phone, or put a box behind a Cut-out."],
          [true, "Keep the ratio, and use the same picture in English and Arabic."],
          [false, "Mirror, crop, stretch or rotate a picture."],
          [true, "Show one illustration on a screen at most."],
          [false, "Use one as an icon, a real QR code, a contactless mark or a logo."],
          [true, "Use the same Cut-out on the light and the dark page."],
          [false, "Redraw a picture or change its shapes for the dark theme."],
          [true, "Ask the design system team when a picture is missing."],
          [false, "Make your own with AI."],
        ]),
      );
      panes.overview.append(library, scenes, dodont);

      /* Usage */
      panes.usage.replaceChildren(
        rows("When to use one", "A picture helps when the screen has room and little to say.", [
          ["Yes", "The first visit to a feature, a full empty page, a step that introduces a product."],
          ["No", "Inside a table or a form. Use an icon tile there."],
          ["Errors with money", "Say what happened in words first. A picture never replaces the message."],
        ]),
        rows("How to place it", "", [
          ["Order", "Picture, title, one or two lines of text, one button."],
          ["One on a screen", "Two pictures compete for the same look."],
          ["On dark", "A Cut-out needs nothing behind it. The three pictures on white stay a white tile with a corner of 20."],
          ["Size", "160 on any screen, app and web. 120 in a card, a sheet or a banner. 64 beside a short message. 240 only in a large empty area, never on a phone."],
          ["Clear space", "At least 40 around a picture of 160, 32 around 120, 24 around 64 and 48 around 240."],
          ["Arabic", "The picture does not mirror. The text and the button do."],
          ["No words in it", "Text in a picture can't be translated or read aloud."],
          ["Shape", "Keep its shape: square, or 4 : 3 for a Scene. Do not crop, stretch or tint it."],
        ]),
      );

      /* Code */
      const codeSection = section("Code", "The picture chosen above.");
      codeSection.append(codeTab);
      const files = withId("illustrations-platforms", section("Files", "The same picture, named the way each platform expects. The PNGs are in media/illustrations."));
      files.append(table(["Web", "iOS", "Android"], ART.map((item) => [code(`${item.id}.png`), code(`Illustration/${item.asset}`), code(androidOf(item))])));
      files.append(el("p", "studio-sub il-files", "The six Cut-outs that are in the code today:"), table(["Figma name", "Web", "iOS", "Android"], [...SCENES.map(({ id, name }) => [id, name]), ...STATUS].map(([id, name]) => [
        name, code(`${id}.png`), code(`Illustration/${name.replace(/ (.)/g, (all, letter) => letter.toUpperCase())}`), code(`illustration_${id.replace(/-/g, "_")}`),
      ])));
      const mapping = section("Figma → code properties", "The Illustration set in Figma, and the code that picks the same picture.");
      mapping.append(table(["Figma property", "Values", "Default", "Web (img)", "iOS", "Android"], [
        ["Name", "39 pictures", "No transactions", code("src"), code("Image(decorative:)"), code("painterResource()")],
        ["Type", "Cut-out, Scene", "Cut-out", "Part of the file. All six are Cut-outs", "Part of the file", "Part of the file"],
        ["Angle", "Angled, Front", "Angled", "Part of the file. All six are Angled", "Part of the file", "Part of the file"],
      ]));
      panes.code.append(codeSection, files, mapping);

      /* Specs */
      const recipe = section("Recipe", "What every picture in this style shares.");
      recipe.append(table(["Part", "Value"], [
        ["Canvas", "Square, on white"],
        ["Margin", "15% on every side"],
        ["Main object", "About 55% of the width"],
        ["All objects together", "Up to 72% of the width"],
        ["Material", "About 65% paper, 35% glass"],
        ["Green", "30 to 35% of what you see"],
        ["View", "Almost from the front, 8° from above"],
        ["Light", "Soft, from the upper left. Short shadows to the lower right"],
        ["Never", "People, text, numbers, currency signs, logos, neon, chrome"],
      ]));
      const palette = section("Colours in the artwork", "Fixed inside the picture. They do not follow the theme.");
      const swatches = el("div", "il-palette");
      [["Mint", "#72CBB2"], ["Deep green", "#23775E"], ["Ivory", "#FAFAF5"], ["Pale mint", "#E5F5EE"], ["Gold, under 2%", "#F1CF78"]].forEach(([name, value]) => {
        const swatch = el("div", "il-swatch");
        const chip = el("i");
        chip.style.background = value;
        swatch.append(chip, el("b", "", name), el("code", "", value));
        swatches.append(swatch);
      });
      palette.append(swatches);
      const sizes = section("Files and sizes", "");
      sizes.append(table(["Item", "Value"], [
        ["Pictures on white, shown at", "160, 120, 64 or 240, like a Cut-out"],
        ["Pictures on white, file", "PNG, 780 × 780"],
        ["Corner of the white tile", "20"],
        ["Cut-out", "240 × 240 in Figma, no background. Shown at 160, 120, 64 or 240. File: PNG, 720 × 720"],
        ["Scene", "320 × 240, on a dark counter"],
      ]));
      panes.specs.append(recipe, palette, sizes);

      /* Accessibility */
      const activity = SCENES[0];
      const large = small(activity, { size: 64, showAction: true });
      large.dataset.large = "true";
      const words = ["light", "dark"].flatMap((theme) => [["Title", "--text-primary"], ["Text", "--text-secondary"]].map(([name, text]) =>
        contrast({ text, fill: "--background-primary", theme, label: `${name}, ${theme === "dark" ? "Dark" : "Light"}` })));
      panes.accessibility.append(access("A picture is an extra. The screen must make sense without it.", [
        ["Screen readers", "They skip the picture and read the words. The web uses an empty alt, iOS uses Image(decorative:) and Android uses contentDescription = null.",
          [[cutout(activity.id, 120), "Picture", 'alt=""'], [panel(small(activity, { size: 0 })), "Screen readers say", "“No transactions yet. Payments and transfers show up here as they happen.”"]], { stack: true }],
        ["A picture with no words next to it", "Then the alt text gives the message, not the object.",
          [[cutout("no-internet", 120, "No internet"), "Screen readers say", "“No internet, image”"]]],
        ["Meaning", "The title and the text say everything. The picture only supports them.",
          [[panel(small(activity)), "With the picture", "Easier to see at a glance"], [panel(small(activity, { size: 0 })), "Without it", "Nothing is lost"]], { stack: true }],
        ["Large text", "When the text grows, the picture can shrink or go away. The button must stay on the screen.",
          [[panel(small(activity, { showAction: true })), "Default text", "Picture at 120"], [panel(large), "Larger text", "Picture at 64, same button"]], { stack: true }],
        ["Not by colour alone", "The light in the picture follows the message. The title always says it in words, so never show success or an error with the picture only.",
          STATUS.map(([id, title, light]) => [cutout(id, 120), light, `“${title}”`])],
        ["Arabic and RTL", "The picture does not mirror. The text and the button do.",
          [[panel(small(activity, { showAction: true })), "English", "Same picture"], [arabic(panel(small(activity, { lang: "ar", showAction: true }))), "العربية", "Same picture"]], { stack: true }],
        ["Contrast", "The words carry the message, so they are measured on the page in both themes. Words need 4.5 : 1.", words, { wide: true, columns: 4 }],
      ]));

      panes.changelog.append(changelog([
        ["2026-12-24", "Docs", "Every picture shows at 160 on a screen, also in the code."],
        ["2026-12-24", "Code", "Six Cut-outs from the Illustration set are in media/illustrations: no transactions, no results, no internet, and payment accepted, pending and declined."],
        ["2026-12-24", "Docs", "The Accessibility tab now shows each rule with a real picture. The empty screens show their Cut-outs, the rules follow Figma, and there is a table from Figma properties to code."],
        ["2026-12-23", "Code", "The three pictures are exported again from Figma at 780 px, so they are sharp on phones."],
        ["2026-12-23", "Docs", "Page rebuilt: pictures in a real screen, in English and Arabic, with the recipe and code for each platform."],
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
