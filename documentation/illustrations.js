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

  /* ---------- Animated ---------- */

  /* The card moves only after a tap, plays once and stops on a still picture. Safari takes the .mov, the others take the .webm. */
  const MOVES = {
    dir: "../media/animations/freeze-card",
    en: {
      title: "Cash card",
      active: ["Freeze this card?", "New payments stop right away. You can unfreeze it at any time.", "Freeze card"],
      frozen: ["Card frozen", "New payments are declined. You can unfreeze it at any time.", "Unfreeze card"],
      back: ["Card unfrozen", "You can pay with it again, online, in shops and with your phone.", "Freeze card"],
    },
    ar: {
      title: "بطاقة النقد",
      active: ["تجميد هذه البطاقة؟", "تتوقف الدفعات الجديدة فوراً. يمكنك إلغاء التجميد في أي وقت.", "تجميد البطاقة"],
      frozen: ["البطاقة مجمّدة", "تُرفض الدفعات الجديدة. يمكنك إلغاء التجميد في أي وقت.", "إلغاء التجميد"],
      back: ["تم إلغاء التجميد", "يمكنك الدفع بها من جديد، في المتاجر وعبر الإنترنت وبجوالك.", "تجميد البطاقة"],
    },
  };

  function stillCard(name, size = 120) {
    const image = el("img", "il-cut");
    image.src = `${MOVES.dir}/still/card-${name}.png`;
    image.width = image.height = size;
    image.loading = "lazy";
    image.alt = "";
    return image;
  }

  function clip(name) {
    const video = el("video", "il-clip");
    video.width = video.height = 160;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-hidden", "true");
    video.tabIndex = -1;
    [["ios", "mov", 'video/quicktime; codecs="hvc1"'], ["web", "webm", "video/webm"]].forEach(([folder, type, mime]) => {
      const source = el("source");
      source.src = `${MOVES.dir}/${folder}/${name}.${type}`;
      source.type = mime;
      video.append(source);
    });
    return video;
  }

  /* The still picture and the two clips share one place. The next one shows only when it has a frame to draw, so nothing blinks. */
  function moving() {
    const node = el("div", "il-move");
    const still = {};
    ["active", "frozen"].forEach((name) => {
      still[name] = el("img");
      still[name].src = `${MOVES.dir}/still/card-${name}.png`;
      still[name].width = still[name].height = 160;
      still[name].alt = "";
    });
    const clips = { frozen: clip("freeze"), active: clip("unfreeze") };
    const show = (part) => [...node.children].forEach((child) => { child.dataset.on = String(child === part); });
    node.append(still.active, still.frozen, clips.frozen, clips.active);
    show(still.active);
    return {
      node,
      async play(to) {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return show(still[to]);
        const video = clips[to];
        video.currentTime = 0;
        try {
          const ended = new Promise((done) => { video.addEventListener("ended", done, { once: true }); });
          await video.play();
          await new Promise((done) => { video.requestVideoFrameCallback ? video.requestVideoFrameCallback(done) : requestAnimationFrame(done); });
          show(video);
          await ended;
        } catch { /* The browser did not play it: the still picture says the same. */ }
        return show(still[to]);
      },
    };
  }

  /* The real place of the pair: the sheet that asks before a card is frozen. The words change at the moment the ice locks or breaks. */
  function freezeScreen(lang, theme, platform) {
    const t = MOVES[lang];
    const face = (state) => window.createPaymentCard({ product: "cash", last4: "3301", lang, ...(state === "frozen" ? { state } : {}) });
    const screen = window.halaScreens.examples.card({ lang, theme, platform, title: t.title, face: () => face() });
    const art = moving();
    const words = el("div", "il-move-words");
    words.setAttribute("role", "status");
    let now = "active";
    const write = (step) => {
      const [title, body] = t[step];
      words.replaceChildren(window.createEmptyState({ size: "page", showIcon: false, title, body, showAction: false, lang }));
    };
    const button = (step) => {
      const node = window.createButton({ label: t[step][2], variant: step === "frozen" ? "primary" : "destructive", size: "lg" });
      node.addEventListener("click", async () => {
        const to = now === "active" ? "frozen" : "active";
        const next = to === "frozen" ? "frozen" : "back";
        now = to;
        node.disabled = true;
        const change = () => { write(next); screen.querySelector(".scr-content .pay-card")?.replaceWith(face(to)); };
        const timer = setTimeout(change, to === "frozen" ? 2000 : 520);
        await art.play(to);
        clearTimeout(timer);
        change();
        const other = button(next);
        node.replaceWith(other);
        other.focus({ preventScroll: true });
      });
      return node;
    };
    write("active");
    const sheet = window.createOverlay({ kind: "sheet", contained: true, open: true, fixed: true, lang, title: "", content: [art.node, words], actions: [button("active")] });
    sheet.classList.add("il-move-sheet");
    screen.querySelector(".studio-screen").append(sheet);
    return screen;
  }

  /* The same files as on the Downloads page, only this pair. */
  function download() {
    const files = window.halaDownloads.animations.files.filter((name) => name.startsWith("freeze-card/"));
    const node = el("div", "il-get");
    const button = window.createButton({ label: "Download files", icon: "download", variant: "secondary", size: "sm" });
    const line = el("small", "", "Web, iOS and Android, with the sound and a guide.");
    line.setAttribute("role", "status");
    button.addEventListener("click", async () => {
      if (button.dataset.loading) return;
      button.dataset.loading = "true";
      button.setAttribute("aria-busy", "true");
      line.textContent = "Preparing the file…";
      try {
        window.halaFiles.save("hala-freeze-card.zip", await window.halaFiles.animationsZip(files), "application/zip");
        line.textContent = "Ready: hala-freeze-card.zip";
      } catch {
        line.textContent = "The file could not be made. Check your connection and try again.";
      }
      delete button.dataset.loading;
      button.removeAttribute("aria-busy");
    });
    node.append(button, line);
    return node;
  }

  /* The clip in code. The full guide is in the README of the download. */
  const PLAY = {
    web: [
      '<video id="freeze" width="160" height="160" playsinline preload="auto" poster="card-active.png" aria-hidden="true">',
      '  <source src="freeze.mov" type=\'video/quicktime; codecs="hvc1"\'>',
      '  <source src="freeze.webm" type="video/webm">',
      "</video>",
      "",
      "<script>",
      "  // Call it from the tap, so the browser allows the sound.",
      '  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;',
      '  if (still) freeze.poster = "card-frozen.png"; else freeze.play();',
      "</script>",
    ].join("\n"),
    ios: [
      "// Follows the silent switch and does not stop the music.",
      "try? AVAudioSession.sharedInstance().setCategory(.ambient)",
      'let url = Bundle.main.url(forResource: "freeze", withExtension: "mov")!',
      "let player = AVPlayer(url: url)",
      "player.actionAtItemEnd = .pause // stays on the last frame",
      "",
      "let layer = AVPlayerLayer(player: player)",
      "layer.backgroundColor = UIColor.clear.cgColor",
      "// With Reduce Motion on, show card-frozen.png instead.",
      "if !UIAccessibility.isReduceMotionEnabled { player.play() }",
    ].join("\n"),
    android: [
      "val source = ImageDecoder.createSource(resources, R.raw.freeze)",
      "val clip = ImageDecoder.decodeDrawable(source) as AnimatedImageDrawable",
      "clip.repeatCount = 0 // plays once and stays on the last frame",
      "imageView.setImageDrawable(clip)",
      "",
      "// freeze.ogg, loaded before the tap",
      "soundPool.play(freezeSound, 1f, 1f, 1, 0, 1f)",
      "clip.start()",
    ].join("\n"),
  };
  const PLAY_NOTES = {
    web: "Safari plays the .mov, the other browsers play the .webm. Unfreeze is the same, with card-frozen.png as the poster.",
    ios: "Use AVPlayerLayer. VideoPlayer in SwiftUI draws a black background.",
    android: "Android 9 and later. Do not use a video player: it drops the transparency. With animations turned off, show the still picture.",
  };

  function animated(at) {
    const block = withId("illustrations-animated", section("Animated", "A picture that moves when the user does something. It plays once after the tap, then stays still."));
    const row = el("div", "il-play");
    const side = el("div", "il-play-side");
    const view = { lang: "en", theme: at.theme };
    const host = el("div", "il-play-phone");
    const tools = el("div", "studio-stage-tools");
    const draw = () => {
      tools.replaceChildren(
        segment("Language", [["en", "English"], ["ar", "العربية"]], view.lang, (value) => { view.lang = value; draw(); }),
        segment("Theme", [["light", "Light"], ["dark", "Dark"]], view.theme, (value) => { view.theme = value; draw(); }),
      );
      host.replaceChildren(freezeScreen(view.lang, view.theme, at.platform === "android" ? "android" : "ios"));
    };
    const facts = el("dl", "ty-facts sp-facts");
    [["When", "The user freezes or unfreezes a card"], ["Length", "Freeze 2.6 s, unfreeze 1.9 s"], ["Size", "160, with no background"], ["Sound", "Soft and short. It follows the silent switch"], ["Reduce Motion", "The still picture changes, nothing moves"]].forEach(([term, value]) => {
      const fact = el("div");
      fact.append(el("dt", "", term), el("dd", "", value));
      facts.append(fact);
    });
    side.append(head("Freeze card", "Tap the button on the phone. Frost grows over the card when it is frozen, and breaks off when it is not."), tools, facts, download());
    row.append(side, host);
    const list = el("div", "il-plays");
    list.append(row);
    block.append(list);
    draw();
    /* The switches of the site win, as in the example at the top of the page. */
    return { block, redraw() { view.theme = at.theme; draw(); } };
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
    updated: "26 Dec 2026",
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
      const move = animated(state);
      panes.overview.append(library, scenes, move.block, dodont);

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
        rows("When the picture moves", "An Animated illustration answers something the user did.", [
          ["Start", "After the tap that did it. Never when the screen opens."],
          ["Once", "It plays one time and stops on a still picture. It never repeats by itself."],
          ["Size", "160, also in a sheet. The frost is too fine for a smaller picture."],
          ["The words", "They change when the ice locks or breaks: 2 s into the freeze, 0.5 s into the unfreeze."],
          ["Sound", "It follows the silent switch and does not stop the user's music."],
          ["If the request fails", "Wait for the answer before you play it, so the picture never shows a card that is not frozen."],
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
      const playTab = codeBlock(() => PLAY, PLAY_NOTES, state.platform);
      const playing = withId("illustrations-animated-code", section("Animated, code", "Freeze card. Play it after the tap, once."));
      playing.append(playTab, table(["File", "Web", "iOS", "Android"], [
        ["Freeze card", code("web/freeze.webm, ios/freeze.mov"), code("ios/freeze.mov"), code("android/freeze.webp + .ogg")],
        ["Unfreeze card", code("web/unfreeze.webm, ios/unfreeze.mov"), code("ios/unfreeze.mov"), code("android/unfreeze.webp + .ogg")],
        ["Still pictures", code("still/card-active.png, still/card-frozen.png"), "The same two", "The same two"],
      ]), el("p", "studio-sub il-files", "The Animated illustration set in Figma:"), table(["Figma property", "Values", "Default", "In code"], [
        ["Name", "Freeze card, Unfreeze card", "Freeze card", "The file"],
        ["Theme", "Light, Dark", "Light", "Nothing to set. The files have no background, so one file fits both"],
      ]));
      panes.code.append(codeSection, files, mapping, playing);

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
        ["Reduce Motion", "When it is on, the still picture changes and nothing plays. The words change the same way.",
          [[stillCard("active"), "Before", "Card active"], [stillCard("frozen"), "After", "“Card frozen”"]]],
        ["Not by colour alone", "The light in the picture follows the message. The title always says it in words, so never show success or an error with the picture only.",
          STATUS.map(([id, title, light]) => [cutout(id, 120), light, `“${title}”`])],
        ["Arabic and RTL", "The picture does not mirror. The text and the button do.",
          [[panel(small(activity, { showAction: true })), "English", "Same picture"], [arabic(panel(small(activity, { lang: "ar", showAction: true }))), "العربية", "Same picture"]], { stack: true }],
        ["Sound off", "The sound is an extra too. With the phone on silent, the picture and the words still say that the card is frozen.",
          [[panel(window.createEmptyState({ size: "page", showIcon: false, title: MOVES.en.frozen[0], body: MOVES.en.frozen[1], showAction: false })), "On silent", "Nothing is lost"]]],
        ["Contrast", "The words carry the message, so they are measured on the page in both themes. Words need 4.5 : 1.", words, { wide: true, columns: 4 }],
      ]));

      panes.changelog.append(changelog([
        ["2026-12-26", "Code", "The first Animated illustrations: freeze and unfreeze the Cash card, with sound and no background, in media/animations."],
        ["2026-12-26", "Docs", "New section Animated: try it on a phone, download the files, and the code for each platform."],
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
        playTab.setPlatform(state.platform);
        draw();
        move.redraw();
      });
      draw();
    },
  });
})();
