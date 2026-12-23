/* Illustrations docs page. Load after studio.js.
   The three pictures are exports of the components on the Illustrations page in Figma, at three times 260. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !document.querySelector('[data-page="illustrations"]')) return;
  const { build, el, codeBlock, table, section, lightReset, FIGMA_FILE, REPO } = studio;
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
    ["No activity", "Nothing has happened yet."],
    ["No results", "A search or a filter found nothing."],
    ["No connection", "The phone is offline."],
  ];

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

  function art(item, alt = "") {
    const image = el("img", "il-art");
    image.src = `../${fileOf(item)}`;
    image.width = 260;
    image.height = 260;
    image.loading = "lazy";
    image.alt = alt;
    return image;
  }

  /* The picture above the title, the text and the one button of an Empty state. */
  function screen(item, lang, theme) {
    const [title, body, action] = item[lang];
    const node = themed(theme, "il-screen");
    node.lang = lang;
    node.dir = lang === "ar" ? "rtl" : "ltr";
    node.inert = true;
    node.append(art(item), window.createEmptyState({ size: "page", showIcon: false, title, body, action, lang }));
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
      web: [`<img src="${fileOf(item)}" width="260" height="260" alt="">`, "<!-- alt is empty: the title below says the same thing. -->"].join("\n"),
      ios: [
        "VStack(spacing: 16) {",
        `    Image(decorative: "Illustration/${item.asset}")`,
        "        .resizable()",
        "        .scaledToFit()",
        "        .frame(width: 260, height: 260)",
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
        "        modifier = Modifier.size(260.dp).clip(RoundedCornerShape(20.dp)),",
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
    updated: "23 Dec 2026",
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
        [["Main object", item.hero], ["Small objects", item.small], ["Size", "260 × 260, always square"], ["File", code(`${item.id}.png`)]].forEach(([term, value]) => {
          const fact = el("div");
          const dd = el("dd");
          if (value.code) dd.append(el("code", "", value.text));
          else dd.textContent = value;
          fact.append(el("dt", "", term), dd);
          facts.append(fact);
        });
        const well = state.view === "screen" ? screen(item, state.lang, state.theme) : el("div", "il-screen");
        if (state.view === "alone") well.append(art(item, item.alt));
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

      const scenes = withId("illustrations-samples", section("Empty-state scenes", "The artwork is still in design. Until then, an Empty state shows its icon."));
      const list = el("div", "il-board");
      SCENES.forEach(([name, text]) => {
        const row = el("div", "il-row");
        row.append(head(name, text), ...["light", "dark"].map((theme) => {
          const cell = themed(theme, "il-slot");
          cell.append(el("b", "", theme === "light" ? "Light" : "Dark"), el("span", "", "Artwork in design"));
          return cell;
        }));
        list.append(row);
      });
      scenes.append(list);

      const dodont = withId("illustrations-rules", section("Do and don't", "For the empty-state scenes."));
      dodont.append(rules([
        [true, "Keep one object in the centre, with the same composition."],
        [false, "Add decoration or a second main object."],
        [true, "Draw with 2 px rounded lines and 12 px corners."],
        [false, "Change the line or the corners from scene to scene."],
        [true, "Change light and dark with colour roles only."],
        [false, "Redraw a scene or change its shapes for the dark theme."],
      ]));
      panes.overview.append(library, scenes, dodont);

      /* Usage */
      panes.usage.replaceChildren(
        rows("When to use one", "A picture helps when the screen has room and little to say.", [
          ["Yes", "The first visit to a feature, a full empty page, a step that introduces a product."],
          ["No", "Inside a table, a card or a form. Use an icon tile there."],
          ["Errors with money", "Say what happened in words, with an alert icon. No picture."],
        ]),
        rows("How to place it", "", [
          ["Order", "Picture, title, one or two lines of text, one button."],
          ["One on a screen", "Two pictures compete for the same look."],
          ["On dark", "The background of the picture is white. Keep it as a white tile with a corner of 20."],
          ["Arabic", "The picture does not mirror. The text and the button do."],
          ["No words in it", "Text in a picture can't be translated or read aloud."],
          ["Shape", "Keep it square. Do not crop, stretch or tint it."],
        ]),
      );

      /* Code */
      const codeSection = section("Code", "The picture chosen above.");
      codeSection.append(codeTab);
      const files = withId("illustrations-platforms", section("Files", "The same picture, named the way each platform expects. The PNGs are in media/illustrations."));
      files.append(table(["Web", "iOS", "Android"], ART.map((item) => [code(`${item.id}.png`), code(`Illustration/${item.asset}`), code(androidOf(item))])));
      panes.code.append(codeSection, files);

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
        ["Shown at", "260 × 260"],
        ["File", "PNG, 780 × 780"],
        ["Corner of the tile", "20"],
        ["Empty-state scene", "440 × 220, corner 12"],
      ]));
      panes.specs.append(recipe, palette, sizes);

      /* Accessibility */
      panes.accessibility.append(rows("A picture is an extra", "The screen must make sense without it.", [
        ["Screen readers", "They skip the picture: an empty alt on the web, Image(decorative:) on iOS, contentDescription = null on Android."],
        ["Meaning", "The title and the text say everything. The picture only supports them."],
        ["Large text", "When the text grows, the picture can shrink or go away. The button must stay on the screen."],
        ["Colour", "Do not use the colours of a picture to show success or an error."],
      ]));

      panes.changelog.append(changelog([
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
