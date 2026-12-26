/* Illustrations docs page. Load after studio.js, screens.js, files.js and illustrations-data.js.
   The names, the groups and the lines come from illustrations-data.js, the Cut-outs from media/illustrations-library.
   A new picture: its two PNGs, a line in illustrations-data.js, then npm run build:downloads. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !document.querySelector('[data-page="illustrations"]')) return;
  const { build, atWork, el, codeBlock, table, section, access, arabic, panel, contrast, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const { groups, all } = window.halaIllustrations;
  const group = (options) => window.createButtonGroup(options);
  const screens = window.halaScreens;
  const scroll = document.querySelector(".docs-scroll");
  const code = (text) => ({ text, code: true });

  /* ---------- Data ---------- */

  const FILES = new Set(window.halaDownloads.illustrations.files);
  const byId = (id) => all.find((item) => item.id === id);
  /* Six pictures look the same from both sides, so they have one file. */
  const hasFront = (item) => FILES.has(`${item.id}-front`);
  const nameOf = (item, angle) => (angle === "front" && hasFront(item) ? `${item.id}-front` : item.id);
  const iosOf = (file) => `Illustration/${file.split("-").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join("")}`;
  const androidOf = (file) => `illustration_${file.replace(/-/g, "_")}`;
  const LIGHTS = { green: "Green, done or ready", red: "Red, a problem or nothing here", amber: "Amber, a wait or a planned stop" };
  /* The place of a picture, and its size there. */
  const PLACES = { screen: ["In a screen", 160], card: ["In a card", 120], message: ["Beside a message", 64], alone: ["Alone", 240] };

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

  /* A Cut-out has no ground of its own, so the page shows behind it. */
  function cutout(file, size = 160, alt = "") {
    const image = el("img", "il-cut");
    image.src = `../media/illustrations-library/${file}.png`;
    image.width = size;
    image.height = size;
    image.loading = "lazy";
    image.alt = alt;
    return image;
  }

  /* The title, the text and the button that go with a picture. */
  function words(item, lang, options = {}) {
    const [title, body, action] = item[lang];
    return window.createEmptyState({ size: "page", showIcon: false, title, body, action, showAction: Boolean(action), lang, ...options });
  }

  /* The rest of the page under a card, the same words as on the Help page. */
  const HELP = {
    en: ["Still need help?", [["message-circle", "Chat with us", "We reply within minutes"], ["phone", "Call us", "Sunday to Thursday, 9:00 to 18:00"]]],
    ar: ["ما زلت تحتاج مساعدة؟", [["message-circle", "تحدث معنا", "نرد خلال دقائق"], ["phone", "اتصل بنا", "من الأحد إلى الخميس، 9:00 إلى 18:00"]]],
  };
  function helpCard(lang) {
    const [title, ways] = HELP[lang];
    const card = el("section", "scr-card");
    card.append(el("h3", "scr-section", title), window.createList({ items: ways.map(([icon, name, subtitle]) => window.createListItem({ title: name, subtitle, leading: { icon }, onClick: () => {} })) }));
    return card;
  }

  /* The chosen picture at work: a full screen, a card or a short message, on a whole page of the app or the web. */
  function atPlace(state) {
    const { lang, theme, platform, show } = state;
    const item = byId(state.art);
    const image = cutout(nameOf(item, state.angle), PLACES[show][1]);
    image.loading = "eager";
    const node = el("section", show === "screen" ? "il-full" : `scr-card il-${show}`);
    if (show === "message") {
      const text = el("div", "il-message-words");
      text.append(el("b", "", item[lang][0]), el("p", "scr-note", item[lang][1]));
      node.append(image, text);
    } else {
      node.dataset.middle = "";
      node.append(image, words(item, lang));
    }
    const body = show === "screen" ? [node] : [node, helpCard(lang)];
    const title = item.place[lang];
    const view = { lang, theme, platform, background: show === "screen" ? "primary" : "canvas" };
    const at = { platform, find: ".il-cut", key: `${platform}/${show}/${item.id}`, address: "business.hala.com" };
    if (platform !== "web") return { ...at, screen: screens.phone({ ...view, bar: { type: "standard", title }, body }) };
    const home = lang === "ar" ? "الرئيسية" : "Home";
    const screen = screens.web({ ...view, active: item.page || "dashboard", body: [...(item.page === "login" ? [] : [screens.pageHeader({ lang, crumbs: [home, title], title })]), ...body] });
    /* A page that is not in the menu, such as Customers. */
    if (!item.page) {
      const current = screen.querySelector(".nv-side [aria-current]");
      current.dataset.on = "false";
      current.removeAttribute("aria-current");
    }
    /* Before the login there is no menu and no top bar. */
    if (item.page === "login") screen.querySelectorAll(".nv-side, .nv-webbar").forEach((part) => part.remove());
    return { ...at, screen };
  }
  screens.atWork.illustrations = atPlace;

  /* A small empty screen for the cards: the picture, the words and the button. No size leaves the picture out. */
  function small(item, { lang = "en", size = 120, showAction = false } = {}) {
    const node = el("div", "il-small");
    node.inert = true;
    if (size) node.append(cutout(item.id, size));
    node.append(words(item, lang, { showAction }));
    return node;
  }

  /* Pictures in a row, each one with a short label. */
  function figures(items) {
    const list = el("div", "il-figures");
    items.forEach(([file, label]) => {
      const figure = el("figure", "il-figure");
      figure.append(cutout(file, 160), el("figcaption", "", label));
      list.append(figure);
    });
    return list;
  }

  /* A Scene beside its words, as one section of a web page. */
  function wide(scene, lang, theme, [title, body, action]) {
    const node = themed(theme, "il-wide");
    node.lang = lang;
    node.dir = lang === "ar" ? "rtl" : "ltr";
    node.inert = true;
    const text = el("div", "il-wide-words");
    text.append(el("h4", "", title), el("p", "", body), window.createButton({ label: action, variant: "primary", size: "md" }));
    const image = el("img");
    image.src = `../media/illustrations-scenes/${scene}.jpg`;
    image.width = 1280;
    image.height = 960;
    image.loading = "lazy";
    image.alt = "";
    node.append(text, image);
    return node;
  }

  function head(title, text) {
    const node = el("div", "sp-head");
    node.append(el("h3", "", title), el("p", "", text));
    return node;
  }

  /* ---------- Animated ---------- */

  /* The card moves only after a tap, plays once and stops on a still picture. Safari takes the .mov, the others take the .webm. */
  const CLIPS = "../media/animations";
  /* The longest time from the tap to the last picture. After it the still picture shows, so a slow connection never leaves the card halfway. */
  const WAIT = 6000;
  /* One entry for each card animation. A step is one state of the sheet: go = the next step, clip = what plays on the way to it, at = the moment the words change. */
  const MOVES = {
    activate: {
      dir: "activate-card", first: "ready",
      steps: {
        ready: { still: "inactive", go: "done", clip: "activate", at: 900, variant: "primary" },
        done: { still: "active", go: "ready", variant: "primary" },
      },
      en: {
        title: "Cash card",
        ready: ["Your new card is here", "Activate it to start paying.", "Activate card"],
        done: ["Your card is active", "Pay with it online, in shops and with your phone.", "Done"],
        page: ["Your card has arrived. Activate it to start using it.", "Activate card"],
      },
      ar: {
        title: "بطاقة النقد",
        ready: ["وصلت بطاقتك الجديدة", "فعّلها لتبدأ الدفع بها.", "تفعيل البطاقة"],
        done: ["بطاقتك مفعّلة", "ادفع بها في المتاجر وعبر الإنترنت وبجوالك.", "تم"],
        page: ["وصلت بطاقتك. فعّلها لتبدأ استخدامها.", "تفعيل البطاقة"],
      },
      label: ["Activate card", "Tap the button on the phone. A light leaves the chip, runs through the metal and turns the card green."],
      facts: [["When", "The user activates a new card"], ["Length", "1.5 s"]],
    },
    freeze: {
      dir: "freeze-card", first: "active",
      steps: {
        active: { still: "active", go: "frozen", clip: "freeze", at: 2000, variant: "destructive" },
        frozen: { still: "frozen", go: "back", clip: "unfreeze", at: 520, variant: "primary" },
        back: { still: "active", go: "frozen", clip: "freeze", at: 2000, variant: "destructive" },
      },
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
      label: ["Freeze card", "Tap the button on the phone. Frost grows over the card when it is frozen, and breaks off when it is not."],
      facts: [["When", "The user freezes or unfreezes a card"], ["Length", "Freeze 2.6 s, unfreeze 1.9 s"]],
    },
  };
  const stillFile = (move, name) => `${CLIPS}/${move.dir}/still/card-${name}.png`;

  function stillCard(move, name, size = 120) {
    const image = el("img", "il-cut");
    image.src = stillFile(move, name);
    image.width = image.height = size;
    image.loading = "lazy";
    image.alt = "";
    return image;
  }

  function clip(move, name) {
    const video = el("video", "il-clip");
    video.width = video.height = 160;
    video.playsInline = true;
    video.preload = "metadata";
    video.setAttribute("aria-hidden", "true");
    video.tabIndex = -1;
    [["ios", "mov", 'video/quicktime; codecs="hvc1"'], ["web", "webm", "video/webm"]].forEach(([folder, type, mime]) => {
      const source = el("source");
      source.src = `${CLIPS}/${move.dir}/${folder}/${name}.${type}`;
      source.type = mime;
      video.append(source);
    });
    return video;
  }

  /* The still pictures and the clips share one place. The next one shows only when it has a frame to draw, so nothing blinks. */
  function moving(move) {
    const node = el("div", "il-move");
    const steps = Object.values(move.steps);
    const still = {};
    const clips = {};
    steps.forEach(({ still: name, clip: file }) => {
      if (!still[name]) {
        still[name] = el("img");
        still[name].src = stillFile(move, name);
        still[name].width = still[name].height = 160;
        still[name].alt = "";
      }
      if (file) clips[file] ??= clip(move, file);
    });
    const show = (part) => [...node.children].forEach((child) => { child.dataset.on = String(child === part); });
    node.append(...Object.values(still), ...Object.values(clips));
    show(still[move.steps[move.first].still]);
    const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
    /* The clips load when the phone comes into view, so the first tap finds them ready. */
    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      if (!calm()) Object.values(clips).forEach((video) => { video.preload = "auto"; });
    });
    near.observe(node);
    return {
      node,
      /* land runs when the clip itself reaches the moment at, not some time after the tap: on a slow connection the clip starts late. */
      async play(file, to, at, land) {
        const video = clips[file];
        if (!video || calm()) return show(still[to]);
        let on = true;
        const follow = () => {
          if (!on) return;
          if (video.currentTime * 1000 >= at) land();
          else requestAnimationFrame(follow);
        };
        const run = async () => {
          const ended = new Promise((done) => { video.addEventListener("ended", done, { once: true }); });
          await video.play();
          await new Promise((done) => { video.requestVideoFrameCallback ? video.requestVideoFrameCallback(done) : requestAnimationFrame(done); });
          if (!on) return;
          show(video);
          follow();
          await ended;
        };
        video.currentTime = 0;
        try {
          await Promise.race([run(), new Promise((_, late) => { setTimeout(late, WAIT); })]);
        } catch { video.pause(); /* It did not play, or it took too long: the still picture says the same. */ }
        on = false;
        return show(still[to]);
      },
    };
  }

  /* The real place of the picture: the sheet on the page of the card. The words change at the moment the light lands, or the ice locks or breaks. */
  function moveScreen(move, lang, theme, platform) {
    const t = move[lang];
    const face = (state) => window.createPaymentCard({ product: "cash", last4: "3301", lang, ...(state === "active" ? {} : { state }) });
    /* Before it is active, the page has the card, one line and one button, like Not activated on the Payment cards page. */
    const page = (state) => {
      const node = window.halaScreens.examples.card({ lang, theme, platform, title: t.title, face: () => face(state) });
      if (state !== "inactive") return node;
      const [box, ...others] = node.querySelectorAll(".scr-card");
      others.forEach((other) => other.remove());
      box.replaceChildren(box.querySelector(".pay-card"), el("p", "scr-note", t.page[0]), window.createButton({ label: t.page[1], variant: "primary", size: "lg" }));
      return node;
    };
    const screen = page(move.steps[move.first].still);
    const art = moving(move);
    const words = el("div", "il-move-words");
    words.setAttribute("role", "status");
    const write = (name) => {
      const [title, body] = t[name];
      words.replaceChildren(window.createEmptyState({ size: "page", showIcon: false, title, body, showAction: false, lang }));
    };
    const button = (name) => {
      const step = move.steps[name];
      const node = window.createButton({ label: t[name][2], variant: step.variant, size: "lg" });
      node.addEventListener("click", async () => {
        const to = move.steps[step.go].still;
        node.disabled = true;
        let changed = false;
        const change = () => {
          if (changed) return;
          changed = true;
          write(step.go);
          if (t.page) screen.querySelector(".scr-content")?.replaceWith(page(to).querySelector(".scr-content"));
          else screen.querySelector(".scr-content .pay-card")?.replaceWith(face(to));
        };
        await art.play(step.clip, to, step.at, change);
        change();
        const other = button(step.go);
        node.replaceWith(other);
        other.focus({ preventScroll: true });
      });
      return node;
    };
    write(move.first);
    const sheet = window.createOverlay({ kind: "sheet", contained: true, open: true, fixed: true, lang, title: "", content: [art.node, words], actions: [button(move.first)] });
    sheet.classList.add("il-move-sheet");
    screen.querySelector(".studio-screen").append(sheet);
    return screen;
  }

  /* The same files as on the Downloads page, only this animation. */
  function download(move) {
    const files = window.halaDownloads.animations.files.filter((name) => name.startsWith(`${move.dir}/`));
    const zip = `hala-${move.dir}.zip`;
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
        window.halaFiles.save(zip, await window.halaFiles.animationsZip(files), "application/zip");
        line.textContent = `Ready: ${zip}`;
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
    const list = el("div", "il-plays");
    const rows = Object.values(MOVES).map((move) => {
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
        host.replaceChildren(moveScreen(move, view.lang, view.theme, at.platform === "android" ? "android" : "ios"));
      };
      const facts = el("dl", "ty-facts sp-facts");
      [...move.facts, ["Size", "160, with no background"], ["Sound", "Soft and short. It follows the silent switch"], ["Reduce Motion", "The still picture changes, nothing moves"]].forEach(([term, value]) => {
        const fact = el("div");
        fact.append(el("dt", "", term), el("dd", "", value));
        facts.append(fact);
      });
      side.append(head(...move.label), tools, facts, download(move));
      row.append(side, host);
      list.append(row);
      draw();
      /* The switches of the site win, as in the example at the top of the page. */
      return () => { view.theme = at.theme; draw(); };
    });
    block.append(list);
    return { block, redraw() { rows.forEach((redraw) => redraw()); } };
  }

  /* ---------- Page ---------- */

  const state = {
    art: all[0].id, angle: "angled", show: "screen", lang: "en",
    platform: ["ios", "android", "web"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "web",
    theme: scroll?.dataset.theme === "dark" ? "dark" : "light",
  };

  const snippets = () => {
    const item = byId(state.art);
    const file = nameOf(item, state.angle);
    const size = PLACES[state.show][1];
    return {
      web: [`<img src="media/illustrations-library/${file}.png" width="${size}" height="${size}" alt="">`, "<!-- alt is empty: the title below says the same thing. -->"].join("\n"),
      ios: [
        "VStack(spacing: 16) {",
        `    Image(decorative: "${iosOf(file)}")`,
        "        .resizable()",
        "        .scaledToFit()",
        `        .frame(width: ${size}, height: ${size})`,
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
        `        painter = painterResource(R.drawable.${androidOf(file)}),`,
        "        contentDescription = null, // decorative",
        `        modifier = Modifier.size(${size}.dp),`,
        "    )",
        `    Text("${item.en[0]}", style = MaterialTheme.typography.titleLarge)`,
        "}",
      ].join("\n"),
    };
  };
  const codeNotes = {
    web: "The file is 720 px wide, so it stays sharp on every screen.",
    ios: "Put the PNG in the 3x slot, in a folder of the asset catalog named Illustration with Provides Namespace on.",
    android: "Keep the PNG in res/drawable-nodpi, so Android does not scale it by density.",
  };

  build({
    page: "illustrations",
    group: ["Foundations", "#space"],
    title: "Illustrations",
    updated: "26 Dec 2026",
    lede: "Real objects from the shop, with one light that tells the result: green is done or ready, red is a problem or nothing here, amber is a wait.",
    figma: `${FIGMA_FILE}?node-id=142-30`,
    source: `${REPO}/media/illustrations-library`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(snippets, codeNotes, state.platform);
      const sample = byId("no-transactions");

      const inPlace = atWork("illustrations", state, api, () => codeTab.refresh());

      function props() {
        api.props.replaceChildren();
        const row = el("div", "studio-prop il-pick");
        row.append(el("span", "", "Picture"), window.createSelect({
          kind: "select", label: "Name", value: state.art,
          options: all.map(({ id, name }) => ({ value: id, label: name })),
          onChange: (value) => choosePicture(value),
        }));
        api.props.append(row);
        choose(api.props, "Angle", [["angled", "Angled"], ["front", "Front"]], state.angle, (value) => { state.angle = value; props(); draw(true); library(); });
        choose(api.props, "Place", Object.entries(PLACES).map(([key, [label]]) => [key, label]), state.show, (value) => { state.show = value; draw(true); });
      }

      function draw(mark = false) {
        if (state.show !== "alone") return inPlace(mark);
        const item = byId(state.art);
        const file = nameOf(item, state.angle);
        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, (value) => { state.theme = value; draw(); }));
        bar.append(el("span", "studio-stage-name", item.name), tools);
        const stage = themed(state.theme, "ty-stage il-stage");
        const facts = el("dl", "ty-facts sp-facts");
        [["Light", LIGHTS[item.light]], ["Group", item.group], ["Angle", hasFront(item) ? { angled: "Angled", front: "Front" }[state.angle] : "The same from both sides"], ["File", code(`${file}.png`)]].forEach(([term, value]) => {
          const fact = el("div");
          const dd = el("dd");
          if (value.code) dd.append(el("code", "", value.text));
          else dd.textContent = value;
          fact.append(el("dt", "", term), dd);
          facts.append(fact);
        });
        const well = el("div", "il-screen");
        well.append(cutout(file, PLACES.alone[1], item.en[0]));
        stage.append(well, facts);
        api.stage.replaceChildren(bar, stage);
        api.stage.closest(".studio-top").dataset.window = "false";
        return codeTab.refresh();
      }

      /* ---------- All pictures ---------- */

      const pick = { group: "all", query: "", open: false };
      const results = el("div", "ic-groups");
      const note = el("p", "ic-note");
      note.setAttribute("role", "status");
      const count = el("p", "ic-count");
      const dock = el("div", "ic-dock");
      dock.setAttribute("role", "group");
      dock.setAttribute("aria-label", "The chosen picture");
      dock.hidden = true;

      const mark = () => results.querySelectorAll("button").forEach((button) => button.setAttribute("aria-pressed", String(pick.open && button.dataset.id === state.art)));

      function choosePicture(id) {
        state.art = id;
        props();
        draw();
        mark();
        if (pick.open) showDock();
      }

      function library() {
        const query = pick.query.toLowerCase().trim();
        const found = groups
          .filter(({ title }) => pick.group === "all" || pick.group === title)
          .map(({ title, text, items }) => ({ title, text, items: items.filter((item) => !query || [title, item.name, item.line].some((part) => part.toLowerCase().includes(query))) }))
          .filter(({ items }) => items.length);
        const shown = found.reduce((sum, { items }) => sum + items.length, 0);
        count.textContent = `${shown} ${shown === 1 ? "picture" : "pictures"}`;
        note.textContent = shown ? "" : `No picture matches "${pick.query}". Ask the design system team when one is missing.`;
        results.replaceChildren(...found.map(({ title, text, items }) => {
          const block = el("div", "ic-group");
          const name = el("h3", "", title);
          name.append(el("span", "ic-number", String(items.length)));
          const grid = el("div", "il-grid");
          grid.append(...items.map((item) => {
            const button = el("button", "il-item");
            button.type = "button";
            button.dataset.id = item.id;
            const words = el("span", "il-item-words");
            words.append(el("b", "", item.name), el("small", "", item.line));
            button.append(cutout(nameOf(item, state.angle), 160), words);
            button.addEventListener("click", () => { pick.open = true; choosePicture(item.id); });
            return button;
          }));
          block.append(name, el("p", "il-group-note", text), grid);
          return block;
        }));
        mark();
        if (pick.open) showDock();
      }

      function showDock() {
        const item = byId(state.art);
        const file = nameOf(item, state.angle);
        const well = el("span", "ic-dock-well");
        well.append(cutout(file, 48));
        const text = el("span", "ic-dock-text");
        const about = `${file}.png`;
        const said = el("small", "", about);
        said.setAttribute("role", "status");
        text.append(el("b", "", item.name), said);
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
        const actions = el("div", "ic-dock-actions");
        actions.append(
          button("In a screen", "show", "secondary", () => {
            if (state.show === "alone") { state.show = "screen"; props(); }
            draw(true);
            api.stage.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
          }),
          button("Download PNG", "download", "primary", async () => {
            try {
              const answer = await fetch(`../media/illustrations-library/${file}.png`);
              if (!answer.ok) throw new Error(answer.status);
              window.halaFiles.save(`${file}.png`, await answer.blob(), "image/png");
              say("Downloaded");
            } catch {
              say("The file did not load. Check your connection and try again.");
            }
          }),
        );
        const close = window.createButton({ label: "Close", ariaLabel: "Close", variant: "ghost", size: "sm", icon: "close", iconOnly: true });
        close.addEventListener("click", () => {
          const from = results.querySelector('[aria-pressed="true"]');
          pick.open = false;
          dock.hidden = true;
          mark();
          from?.focus({ preventScroll: true });
        });
        dock.replaceChildren(well, text, actions, close);
        dock.hidden = false;
      }

      const search = window.createInput({ type: "search", placeholder: `Search ${all.length} pictures`, leadingIcon: "search" });
      search.querySelector("input").setAttribute("aria-label", "Find a picture");
      search.querySelector("input").addEventListener("input", (event) => { pick.query = event.target.value; library(); });
      const field = el("div", "ic-search");
      field.append(search);
      const filter = el("div", "ic-filter");
      filter.append(window.createSelect({
        kind: "select", label: "Group", value: "all",
        options: [{ value: "all", label: "All groups" }, ...groups.map(({ title }) => ({ value: title, label: title }))],
        onChange: (value) => { pick.group = value; library(); },
      }));
      const tools = el("div", "ic-tools");
      tools.append(field, filter, count);
      const set = withId("illustrations-set", section("All pictures", "The same groups as in Figma. Press one to see it in a screen or to download it. The angle follows the choice at the top."));
      set.append(tools, note, results, dock);

      /* ---------- Overview ---------- */

      const family = withId("illustrations-style", section("One family", "Satin titanium and dark glass, with nothing extra around the object."));
      const board = el("div", "ic-board");
      [
        ["The light tells the result", "Green is done or ready to go. Red is a problem or nothing here. Amber is a wait or a planned stop.", [["payment-accepted", "Green, accepted"], ["payment-pending", "Amber, still waiting"], ["payment-declined", "Red, declined"]]],
        ["Two angles", "Angled shows the side, Front faces you. Both are right everywhere. Six objects look the same in both.", [["store-is-live", "Angled"], ["store-is-live-front", "Front"]]],
        ["The Hala mark and the card", "The real mark, engraved in 3D. The card is always the Hala Cash card, light green with the mada mark.", [["bank-payout", "The mark in the metal"], ["activate-your-card", "The Hala Cash card"]]],
      ].forEach(([title, text, items]) => {
        const row = el("div", "ic-row");
        row.append(head(title, text), figures(items));
        board.append(row);
      });
      family.append(board);

      const scenes = withId("illustrations-samples", section("Scenes, for wide pictures", "The same object on a dark stone counter, 4 : 3. On the web it fills one whole side of a section. On a phone it goes edge to edge at the top."));
      const pair = el("div", "il-wides");
      pair.append(
        wide("bank-payout", "en", "light", ["Your sales, straight to your bank", "Follow every payout from your Hala terminal to your bank account.", "Open an account"]),
        wide("scan-qr-device", "ar", "dark", ["استقبل مدفوعاتك بالرمز", "يمسح العميل رمز جهاز هلا ويدفع.", "افتح حساباً"]),
      );
      scenes.append(pair, el("p", "studio-sub il-files", "The Scenes are in Figma only: choose Type, Scene, and export the one you need at 4x."));

      const dodont = withId("illustrations-rules", section("Do and don't", "For every picture on a screen."));
      dodont.append(
        doDont(
          ["Pick the picture that shows the message, and say it in the title too.", small(sample)],
          ["Leave the picture alone to explain.", cutout(sample.id, 120)],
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
      panes.overview.append(set, family, scenes, move.block, dodont);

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
          ["On dark", "The picture has no background, so the same file sits on the light and the dark page. Put nothing behind it."],
          ["Angle", "Angled or Front, the choice is yours. Both are right everywhere."],
          ["Size", "160 on any screen, app and web. 120 in a card, a sheet or a banner. 64 beside a short message. 240 only in a large empty area, never on a phone."],
          ["Clear space", "At least 40 around a picture of 160, 32 around 120, 24 around 64 and 48 around 240."],
          ["Arabic", "The picture does not mirror. The text and the button do."],
          ["No words in it", "Text in a picture can't be translated or read aloud."],
          ["Shape", "Keep its shape: square, or 4 : 3 for a Scene. Do not crop, stretch or tint it."],
        ]),
        rows("When the picture moves", "An Animated illustration answers something the user did.", [
          ["Start", "After the tap that did it. Never when the screen opens."],
          ["Once", "It plays one time and stops on a still picture. It never repeats by itself."],
          ["Size", "160, also in a sheet. The light and the frost are too fine for a smaller picture."],
          ["The words", "They change when the light lands or the ice locks or breaks: 0.9 s into the activation, 2 s into the freeze, 0.5 s into the unfreeze."],
          ["Sound", "It follows the silent switch and does not stop the user's music."],
          ["If the request fails", "Wait for the answer before you play it, so the picture never shows a card that is not active or not frozen."],
        ]),
      );

      /* Code */
      const codeSection = section("Code", "The picture chosen above.");
      codeSection.append(codeTab);
      const files = withId("illustrations-platforms", section("Files", "Every picture, named the way each platform expects. The PNGs are in media/illustrations-library. Add -front for the front: no-transactions-front.png, NoTransactionsFront, illustration_no_transactions_front."));
      files.append(table(["Figma name", "Web", "iOS", "Android"], all.map((item) => [
        hasFront(item) ? item.name : `${item.name} (one file for both angles)`, code(`${item.id}.png`), code(iosOf(item.id)), code(androidOf(item.id)),
      ])));
      const mapping = section("Figma → code properties", "The Illustration set in Figma, and the code that picks the same picture.");
      mapping.append(table(["Figma property", "Values", "Default", "Web (img)", "iOS", "Android"], [
        ["Name", `${all.length} pictures`, "No transactions", code("src"), code("Image(decorative:)"), code("painterResource()")],
        ["Type", "Cut-out, Scene", "Cut-out", "The files are Cut-outs. A Scene comes from Figma", "The same", "The same"],
        ["Angle", "Angled, Front", "Angled", code("name.png, name-front.png"), code("Name, NameFront"), code("name, name_front")],
      ]));
      const playTab = codeBlock(() => PLAY, PLAY_NOTES, state.platform);
      const playing = withId("illustrations-animated-code", section("Animated, code", "Freeze card. Play it after the tap, once. The others work the same way with their own files."));
      playing.append(playTab, table(["File", "Web", "iOS", "Android"], [
        ["Activate card", code("web/activate.webm, ios/activate.mov"), code("ios/activate.mov"), code("android/activate.webp + .ogg")],
        ["Freeze card", code("web/freeze.webm, ios/freeze.mov"), code("ios/freeze.mov"), code("android/freeze.webp + .ogg")],
        ["Unfreeze card", code("web/unfreeze.webm, ios/unfreeze.mov"), code("ios/unfreeze.mov"), code("android/unfreeze.webp + .ogg")],
        ["Still pictures", code("still/card-inactive.png, still/card-active.png, still/card-frozen.png"), "The same three", "The same three"],
      ]), el("p", "studio-sub il-files", "The Animated illustration set in Figma:"), table(["Figma property", "Values", "Default", "In code"], [
        ["Name", "Freeze card, Unfreeze card, Activate card", "Freeze card", "The file"],
        ["Theme", "Light, Dark", "Light", "Nothing to set. The files have no background, so one file fits both"],
      ]));
      panes.code.append(codeSection, files, mapping, playing);

      /* Specs */
      const recipe = section("Recipe", "What every picture shares.");
      recipe.append(table(["Part", "Value"], [
        ["Object", "One real object from the shop, a phone or the Hala terminal. A second object only when the message needs it"],
        ["Material", "Satin titanium and dark glass"],
        ["Light", "One light in the object: green, red or amber. It follows the message"],
        ["Hala mark", "The real mark, engraved in 3D"],
        ["Card", "The Hala Cash card, light green with the mada mark"],
        ["Coin", "A true circle with the riyal in its centre"],
        ["Scene", "The same object on one dark stone counter"],
        ["Never", "People, sentences to read, other brands"],
      ]));
      const sizes = section("Files and sizes", "");
      sizes.append(table(["Item", "Value"], [
        ["Cut-out, shown at", "160, 120, 64 or 240"],
        ["Clear space around it", "40 at 160, 32 at 120, 24 at 64, 48 at 240"],
        ["Cut-out, file", "PNG with no background, 720 × 720"],
        ["Cut-out, in Figma", "240 × 240"],
        ["Scene, in Figma", "320 × 240, on a dark counter. Export it at 4x"],
      ]));
      panes.specs.append(recipe, sizes);

      /* Accessibility */
      const activity = sample;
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
          [[stillCard(MOVES.freeze, "active"), "Before", "Card active"], [stillCard(MOVES.freeze, "frozen"), "After", "“Card frozen”"]]],
        ["Not by colour alone", "The light in the picture follows the message. The title always says it in words, so never show success or an error with the picture only.",
          ["payment-accepted", "payment-pending", "payment-declined"].map((id) => [cutout(id, 120), LIGHTS[byId(id).light].split(",")[0], `“${byId(id).en[0]}”`])],
        ["Arabic and RTL", "The picture does not mirror. The text and the button do.",
          [[panel(small(activity, { showAction: true })), "English", "Same picture"], [arabic(panel(small(activity, { lang: "ar", showAction: true }))), "العربية", "Same picture"]], { stack: true }],
        ["Sound off", "The sound is an extra too. With the phone on silent, the picture and the words still say that the card is frozen.",
          [[panel(window.createEmptyState({ size: "page", showIcon: false, title: MOVES.freeze.en.frozen[0], body: MOVES.freeze.en.frozen[1], showAction: false })), "On silent", "Nothing is lost"]]],
        ["Contrast", "The words carry the message, so they are measured on the page in both themes. Words need 4.5 : 1.", words, { wide: true, columns: 4 }],
      ]));

      panes.changelog.append(changelog([
        ["2026-12-26", "Code", "A new Animated illustration: activate the Cash card, 1.5 seconds, with sound and no background, in media/animations/activate-card."],
        ["2026-12-26", "Docs", "The page shows the whole set: 52 pictures in the five groups of Figma, each one in a real screen, a card and a message, and ready to download."],
        ["2026-12-26", "Code", "13 more pictures in media/illustrations-library, each one from both angles. The three paper and glass pictures and the folder media/illustrations are gone."],
        ["2026-12-26", "Code", "The first Animated illustrations: freeze and unfreeze the Cash card, with sound and no background, in media/animations."],
        ["2026-12-26", "Docs", "New section Animated: try it on a phone, download the files, and the code for each platform."],
        ["2026-12-24", "Docs", "Every picture shows at 160 on a screen, also in the code."],
        ["2026-12-24", "Code", "The first six Cut-outs from the Illustration set are in the code."],
        ["2026-12-24", "Docs", "The Accessibility tab now shows each rule with a real picture. The empty screens show their Cut-outs, the rules follow Figma, and there is a table from Figma properties to code."],
        ["2026-12-23", "Docs", "Page rebuilt: a picture in a real screen, in English and Arabic, with the code for each platform."],
      ]));

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        codeTab.setPlatform(state.platform);
        playTab.setPlatform(state.platform);
        draw();
        move.redraw();
      });
      props();
      library();
      draw();
    },
  });
})();
