/* Motion docs page. Load after studio.js.
   Times, curves and distances are the ones on the Figma Motion page. The demos are the real components,
   so they show what the code does. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !document.querySelector('[data-page="motion"]')) return;
  const { build, el, codeBlock, table, section, access, panel, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");
  const code = (text) => ({ text, code: true });

  /* ---------- The two springs, as Figma plays them. t goes from 0 to 1 over the whole time. ---------- */

  const SMOOTH = { decay: 11.1803, swing: 0.1581, mix: 70.7054 };
  const LIGHT = { decay: 8.0277, swing: 3.888, mix: 2.0647 };
  const at = (spring, t) => 1 - Math.exp(-t * spring.decay) * (Math.cos(t * spring.swing) + spring.mix * Math.sin(t * spring.swing));
  const omega = (spring, ms) => Math.hypot(spring.decay, spring.swing) / (ms / 1000);
  /* SwiftUI: duration = 2π / ω. Compose: stiffness = ω². */
  const swift = (ms, light) => `.spring(duration: ${((2 * Math.PI) / omega(light ? LIGHT : SMOOTH, ms)).toFixed(2)}, bounce: ${light ? 0.1 : 0})`;
  const compose = (ms, light) => `spring(dampingRatio = ${light ? "0.9f" : "1f"}, stiffness = ${Math.round(omega(light ? LIGHT : SMOOTH, ms) ** 2)}f)`;

  /* ---------- Data ---------- */

  const DURATIONS = [
    ["motion/instant", 100, "--motion-instant", "--ease-out", "Hover, colour, press"],
    ["motion/fast", 200, "--motion-fast", "--ease-standard", "Tooltip, backdrop fade"],
    ["motion/standard", 300, "--motion-standard", "--ease-standard", "Toggle, segment pill, toast"],
    ["motion/modal", 320, "--motion-modal", "--ease-standard", "Modal and alert dialog"],
    ["motion/emphasis", 350, "--motion-emphasis", "--ease-standard", "Accordion, chevron"],
    ["motion/drawer", 380, "--motion-drawer", "--ease-standard", "Drawer"],
    ["motion/sheet", 480, "--motion-sheet", "--ease-sheet", "Bottom sheet, full-screen modal"],
  ];

  const CURVES = [
    ["Smooth spring", "Bounce 0", "--ease-standard", SMOOTH, 380, "Anything that enters, moves or changes size. It slows down by itself and never goes too far."],
    ["Exit", "Bounce 0, shorter", "--ease-standard", SMOOTH, 250, "Anything that leaves. Same curve, in about 65% of the enter time."],
    ["Light spring", "Bounce 0.1, 480 ms", "--ease-sheet", LIGHT, 480, "Bottom sheets and full-screen modals. A hint of bounce, as on iOS."],
  ];

  const STYLES = [
    ["Motion/Modal/In", "Fade, and scale 96 to 100%", "320 ms", "Smooth spring", "--motion-modal"],
    ["Motion/Modal/Out", "Fade, and scale 100 to 96%", "200 ms", "Smooth spring", "--motion-modal-exit"],
    ["Motion/Drawer/In", "Slides in from the right", "380 ms", "Smooth spring", "--motion-drawer"],
    ["Motion/Drawer/Out", "Slides out to the right", "250 ms", "Smooth spring", "--motion-drawer-exit"],
    ["Motion/Drawer/In · RTL", "Slides in from the left", "380 ms", "Smooth spring", "--motion-drawer"],
    ["Motion/Drawer/Out · RTL", "Slides out to the left", "250 ms", "Smooth spring", "--motion-drawer-exit"],
    ["Motion/Sheet/In", "Slides up from the bottom", "480 ms", "Light spring", "--motion-sheet"],
    ["Motion/Sheet/Out", "Slides down", "310 ms", "Smooth spring", "--motion-sheet-exit"],
    ["Motion/Backdrop/In", "Fades in", "200 ms", "Ease in-out", "--motion-fast"],
    ["Motion/Backdrop/Out", "Fades out", "130 ms", "Ease in-out", "--motion-backdrop-exit"],
    ["Motion/Tooltip/In", "Fades in and rises 4 px", "200 ms", "Ease out, and smooth spring for the rise", "--motion-fast"],
    ["Motion/Toast/In", "Fades in and rises 16 px", "300 ms", "Ease in-out, and smooth spring for the rise", "--motion-standard"],
    ["Motion/Toast/Out", "Fades out", "200 ms", "Ease in-out", "--motion-fast"],
    ["Motion/Chevron/Turn", "Turns 180°", "350 ms", "Smooth spring", "--motion-emphasis"],
    ["Motion/Reduced/In", "Fades in, no movement", "200 ms", "Ease in-out", "Reduce Motion only"],
  ];

  /* In the code, without an animation style in Figma. */
  const EXTRA = [
    ["Press", "Scale 100 to 97%", "100 ms", "Ease out", "--motion-instant, --motion-press-scale"],
    ["Popover, in", "Fade, and scale 95 to 100%", "200 ms", "Smooth spring", "--motion-popover, --motion-pop-scale"],
    ["Popover, out", "Fade, and scale 100 to 97%", "150 ms", "Ease in", "--motion-popover-exit, --ease-exit"],
    ["Selection", "The mark slides to the new item", "320 ms", "Spring with bounce", "--motion-indicator, --ease-spring"],
    ["Rows of a list", "Fade and rise 6 px, one after the other", "300 ms, 50 ms apart", "Smooth spring", "--motion-standard, --motion-stagger"],
    ["Tab bar icon", "Scale 100 to 115 to 100%", "350 ms", "Spring with bounce", "--motion-emphasis, --motion-bounce-scale"],
    ["Spinner", "One turn", "1 s", "Linear", "--motion-spin"],
    ["Skeleton", "100 to 55% and back", "1.2 s", "Ease in-out", "--motion-skeleton"],
  ];

  const ITEMS = [
    { id: "modal", group: "overlays", label: "Modal", styles: "Motion/Modal", move: "Fade, and scale 96 to 100%", time: "320 ms in, 200 ms out", curve: "Smooth spring", css: ["--motion-modal", "--motion-modal-exit", "--ease-standard"] },
    { id: "drawer", group: "overlays", label: "Drawer", styles: "Motion/Drawer", move: "Slides in from the end: right in English, left in Arabic", time: "380 ms in, 250 ms out", curve: "Smooth spring", css: ["--motion-drawer", "--motion-drawer-exit", "--ease-standard"] },
    { id: "sheet", group: "overlays", label: "Bottom sheet", styles: "Motion/Sheet", move: "Slides up from the bottom", time: "480 ms in, 310 ms out", curve: "Light spring in, smooth spring out", css: ["--motion-sheet", "--motion-sheet-exit", "--ease-sheet"] },
    { id: "toast", group: "feedback", label: "Toast", styles: "Motion/Toast", move: "Fades in and rises 16 px. Leaves with a fade.", time: "300 ms in, 200 ms out", curve: "Ease in-out, and smooth spring for the rise", css: ["--motion-standard", "--motion-fast", "--ease-standard"] },
    { id: "tooltip", group: "feedback", label: "Tooltip", styles: "Motion/Tooltip", move: "Fades in and rises 4 px", time: "200 ms", curve: "Ease out, and smooth spring for the rise", css: ["--motion-fast", "--ease-out", "--ease-standard"] },
    { id: "chevron", group: "controls", instant: true, label: "Accordion", styles: "Motion/Chevron/Turn", move: "The chevron turns 180° while the answer opens", time: "350 ms", curve: "Smooth spring", css: ["--motion-emphasis", "--ease-standard"] },
    { id: "press", group: "controls", instant: true, label: "Press", styles: "Press", move: "Scale 100 to 97%", time: "100 ms", curve: "Ease out", css: ["--motion-instant", "--motion-press-scale", "--ease-out"] },
    { id: "rows", group: "controls", label: "Rows of a list", styles: "Rows of a list", move: "Fade and rise 6 px, one after the other", time: "300 ms, 50 ms apart", curve: "Smooth spring", css: ["--motion-standard", "--motion-stagger", "--ease-standard"] },
  ];
  const GROUPS = [["overlays", "Overlays"], ["feedback", "Feedback"], ["controls", "Controls"]];
  const byId = new Map(ITEMS.map((item) => [item.id, item]));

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

  function playButton(label, onClick, name = "Play") {
    const button = window.createButton({ label: name, variant: "secondary", size: "sm", ariaLabel: label });
    button.addEventListener("click", onClick);
    return button;
  }

  /* ---------- Demos ---------- */

  const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

  const WORDS = {
    en: {
      rows: [["Al Baik · Olaya", 86.25, "in"], ["Jarir Bookstore", 1249], ["Careem", 38.5]], at: ["19 Oct, 12:41", "19 Oct, 11:08", "18 Oct, 08:44"],
      toast: "Changes saved", balance: "Available balance", hint: "Without card holds.", question: "How long do transfers take?", answer: "Between Hala accounts: instantly.", press: "Send money",
    },
    ar: {
      rows: [["البيك · العليا", 86.25, "in"], ["مكتبة جرير", 1249], ["كريم", 38.5]], at: ["19 أكتوبر، 12:41", "19 أكتوبر، 11:08", "18 أكتوبر، 08:44"],
      toast: "تم حفظ التغييرات", balance: "الرصيد المتاح", hint: "بدون الحجوزات.", question: "كم تستغرق التحويلات؟", answer: "بين حسابات هلا: فوراً.", press: "إرسال الأموال",
    },
  };

  /* The first row is the payment that the drawer opens. */
  const payments = (lang) => {
    const t = WORDS[lang];
    return window.createList({ label: lang === "ar" ? "العمليات" : "Transactions", items: t.rows.map(([merchant, amount, flow = "out"], i) => window.createTransactionRow({ merchant, amount, flow, detail: t.at[i] })) });
  };

  /* A demo rests on its last frame. play() runs the exit and then the entrance on the real component. */
  function demo(id, { lang = "en", theme = "light", reduce = false } = {}) {
    const t = WORDS[lang];
    const host = themed(theme, "mo-demo");
    host.dataset.demo = id;
    host.dataset.still = "true";
    host.lang = lang;
    host.dir = lang === "ar" ? "rtl" : "ltr";
    if (reduce) host.dataset.reduceMotion = "true";
    /* A picture of a component: the page has its own controls. */
    host.inert = true;

    let busy = false;
    let rate = 1;
    const slow = () => host.getAnimations({ subtree: true }).forEach((animation) => { animation.playbackRate = rate; });
    const gap = () => pause(300 / rate);
    let run = async () => {};

    if (byId.get(id).group === "overlays") {
      let closed = null;
      const overlay = window.createOverlay({
        kind: id, contained: true, open: false, lang,
        ...(id === "modal" ? { type: "small" } : {}),
        ...(id === "sheet" ? { state: "full", pay: true, accounts: window.halaSample.accounts[lang] } : {}),
        onClose: () => { if (closed) closed(); },
      });
      overlay.panel.removeAttribute("aria-modal");
      overlay.dataset.open = "true";
      host.append(payments(lang), overlay);
      run = async () => {
        const left = new Promise((resolve) => { closed = resolve; });
        overlay.requestClose();
        slow();
        await left;
        await gap();
        overlay.dataset.open = "true";
        slow();
      };
    } else if (id === "toast") {
      const make = (enter) => window.createFeedback({ kind: "toast", tone: "success", title: t.toast, enter });
      let note = make(false);
      host.append(note);
      run = async () => {
        const left = note.leave();
        slow();
        await left;
        await gap();
        note = make(true);
        host.append(note);
        slow();
      };
    } else if (id === "tooltip") {
      const row = el("div", "mo-tip");
      const tip = window.createOverlay({ kind: "tooltip", open: true, lang, text: t.hint });
      const bubble = tip.querySelector(".overlay-tip-bubble");
      row.append(el("span", "", t.balance), tip);
      host.append(row);
      run = async () => {
        bubble.hidden = true;
        delete bubble.dataset.entering;
        await gap();
        bubble.dataset.entering = "true";
        bubble.hidden = false;
        slow();
      };
    } else if (id === "chevron") {
      const accordion = window.createAccordion({ variant: "card", items: [{ title: t.question, body: t.answer, open: true }] });
      const trigger = accordion.querySelector(".accordion-trigger");
      host.append(accordion);
      run = async () => {
        trigger.click();
        slow();
        await pause(650 / rate);
        trigger.click();
        slow();
      };
    } else if (id === "press") {
      const button = window.createButton({ label: t.press, variant: "primary", size: "lg" });
      host.append(button);
      run = async () => {
        button.dataset.state = "pressed";
        slow();
        await gap();
        delete button.dataset.state;
        slow();
      };
    } else if (id === "rows") {
      const list = payments(lang);
      host.append(list);
      run = async () => {
        delete list.dataset.motion;
        list.style.visibility = "hidden";
        await gap();
        list.style.visibility = "";
        list.dataset.motion = "enter";
        slow();
      };
    }

    async function play(speed = 1) {
      if (busy) return;
      busy = true;
      rate = speed;
      delete host.dataset.still;
      /* The change must be on screen before it is animated. */
      host.getBoundingClientRect();
      await run();
      await Promise.allSettled(host.getAnimations({ subtree: true }).filter((animation) => animation.effect.getComputedTiming().iterations !== Infinity).map((animation) => animation.finished));
      busy = false;
    }
    return { node: host, play };
  }

  /* A demo on the ground of its card, in the theme of the page, with a Play button under it. */
  function sample(id, options, label, change) {
    const { node, play } = demo(id, options);
    node.classList.remove("studio-light");
    delete node.dataset.theme;
    if (change) change(node);
    const box = el("div", "studio-ax-play mo-sample");
    box.append(node, playButton(label, () => play()));
    return box;
  }

  /* Rows with the name and a Play button first, then the same motion in English and in Arabic. */
  function board(ids, reduce = false) {
    const list = el("div", "mo-board");
    ids.forEach(([id, title, text]) => {
      const row = el("div", "mo-row");
      const demos = [demo(id, { reduce }), demo(id, { lang: "ar", reduce })];
      const head = el("div", "sp-head");
      head.append(el("h3", "", title), el("p", "", text), playButton(`Play ${title}`, () => demos.forEach(({ play }) => play())));
      row.append(head, ...demos.map(({ node }) => node));
      list.append(row);
    });
    return list;
  }

  /* ---------- Durations and curves ---------- */

  /* Dots that travel along a line. The line runs from its start to its end, once per play. */
  function track(duration, ease) {
    const line = el("div", "mo-track");
    const dot = el("i");
    line.style.setProperty("--mo-time", `var(${duration})`);
    line.style.setProperty("--mo-ease", `var(${ease})`);
    line.append(dot);
    return line;
  }
  function run(lines) {
    lines.forEach((line) => { delete line.dataset.run; });
    lines[0].getBoundingClientRect();
    lines.forEach((line) => { line.dataset.run = "true"; });
  }

  function durations() {
    const block = withId("motion-durations", section("Durations", "Seven times. The larger the surface, the longer it takes."));
    const list = el("div", "mo-times");
    const lines = DURATIONS.map(([name, ms, css, ease, use]) => {
      const row = el("div", "mo-time");
      const head = el("div", "sp-head");
      head.append(el("h3", "", name), el("p", "", use));
      const line = track(css, ease);
      row.append(head, el("b", "mo-ms", `${ms} ms`), line);
      list.append(row);
      return line;
    });
    const bar = el("div", "mo-bar");
    bar.append(playButton("Play all durations", () => run(lines), "Play all"));
    block.append(bar, list);
    return block;
  }

  function curves() {
    const block = withId("motion-curves", section("Curves", "Springs, not fixed curves. They start quickly and settle softly."));
    const grid = el("div", "mo-curves");
    CURVES.forEach(([name, spec, css, spring, ms, use]) => {
      const card = el("div", "mo-curve");
      const points = Array.from({ length: 61 }, (_, i) => [(i / 60) * 200, 100 - at(spring, i / 60) * 92]);
      const ns = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(ns, "svg");
      svg.setAttribute("viewBox", "-4 0 208 104");
      svg.setAttribute("role", "img");
      svg.setAttribute("aria-label", `${name}: distance over time`);
      const draw = (d, className) => {
        const path = document.createElementNS(ns, "path");
        path.setAttribute("d", d);
        path.setAttribute("class", className);
        svg.append(path);
      };
      draw("M0 100L200 8", "mo-guide");
      draw(`M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`, "mo-line");
      const line = track({ 380: "--motion-drawer", 250: "--motion-drawer-exit", 480: "--motion-sheet" }[ms], css);
      const text = el("div", "sp-head");
      text.append(el("h3", "", name), el("p", "", spec));
      const foot = el("div", "mo-curve-foot");
      foot.append(line, playButton(`Play ${name}`, () => run([line])));
      card.append(text, svg, foot, el("p", "", use));
      grid.append(card);
    });
    block.append(grid);
    return block;
  }

  /* ---------- Code ---------- */

  const WEB = {
    modal: ['const modal = createOverlay({ kind: "modal", open: false });', "document.body.append(modal);", "modal.open();         // backdrop, then the modal 50 ms later", "modal.requestClose(); // 200 ms out"],
    drawer: ['const drawer = createOverlay({ kind: "drawer", open: false });', "document.body.append(drawer);", "drawer.open();         // from the right, or from the left in Arabic", "drawer.requestClose(); // 250 ms out"],
    sheet: ['const sheet = createOverlay({ kind: "sheet", open: false });', "document.body.append(sheet);", "sheet.open();", "sheet.requestClose(); // 310 ms out"],
    toast: ['const toast = createFeedback({ kind: "toast", tone: "success", title: "Changes saved", enter: true });', "host.append(toast);", "setTimeout(() => toast.leave(), 4000); // fades, then removes itself"],
    tooltip: ['createOverlay({ kind: "tooltip", text: "Balance minus pending card holds." });', "// It opens on hover and focus, and moves by itself."],
    chevron: ['createAccordion({ items: [{ title: "How long do transfers take?", body: "Between Hala accounts: instantly." }] });'],
    press: ['createButton({ label: "Send money" });', "// The press is built in."],
    rows: ["const list = createList({ items });", 'list.dataset.motion = "enter"; // only after the person did something'],
  };
  const OWN = {
    modal: [".my-panel { animation: my-in var(--motion-modal) var(--ease-standard) var(--motion-stagger) backwards; }", "@keyframes my-in {", "  from { opacity: 0; scale: 0.96; }", "}"],
    drawer: [".my-panel { animation: my-in var(--motion-drawer) var(--ease-standard) var(--motion-stagger) backwards; }", ".my-panel:dir(rtl) { --my-from: -100%; }", "@keyframes my-in {", "  from { translate: var(--my-from, 100%) 0; }", "}"],
    sheet: [".my-panel { animation: my-in var(--motion-sheet) var(--ease-sheet) var(--motion-stagger) backwards; }", "@keyframes my-in {", "  from { translate: 0 100%; }", "}"],
    toast: [".my-message {", "  animation:", "    motion-fade-in var(--motion-standard) var(--ease-in-out),", "    my-rise var(--motion-standard) var(--ease-standard);", "}", "@keyframes my-rise {", "  from { translate: 0 var(--space-16); }", "}"],
    tooltip: [".my-hint {", "  animation:", "    motion-fade-in var(--motion-fast) var(--ease-out),", "    my-rise var(--motion-fast) var(--ease-standard);", "}", "@keyframes my-rise {", "  from { translate: 0 var(--space-4); }", "}"],
    chevron: [".my-chevron { transition: rotate var(--motion-emphasis) var(--ease-standard); }", '[aria-expanded="true"] > .my-chevron { rotate: 180deg; }'],
    press: [".my-control { transition: scale var(--motion-instant) var(--ease-out); }", ".my-control:active { scale: var(--motion-press-scale); }"],
    rows: [".my-row {", "  animation: motion-rise-in var(--motion-standard) var(--ease-standard) backwards;", "  animation-delay: calc(var(--order) * var(--motion-stagger));", "}"],
  };
  const FADE = { modal: ".my-panel", drawer: ".my-panel", sheet: ".my-panel", toast: ".my-message", tooltip: ".my-hint" };

  function webCode(id) {
    const out = [...WEB[id], "", "/* On your own element */", ...OWN[id]];
    if (FADE[id]) out.push("@media (prefers-reduced-motion: reduce) {", `  ${FADE[id]} { animation-name: motion-fade-in; }`, "}");
    else if (id === "chevron") out.push("@media (prefers-reduced-motion: reduce) {", "  .my-chevron { transition: none; }", "}");
    else out.push("/* With Reduce Motion the variables turn the movement off. */");
    return out.join("\n");
  }

  const REDUCE = "@Environment(\\.accessibilityReduceMotion) private var reduceMotion";
  const whole = (ms) => `// ${ms} ms in Figma is the whole movement. SwiftUI counts only the main part of it.`;

  function iosCode(id) {
    if (id === "sheet") return ["// The system sheet has its own spring and follows the settings of the phone.", "// Do not add another animation.", "content", "    .sheet(isPresented: $showAccounts) {", "        AccountChoices()", "            .presentationDetents([.medium, .large])", "    }"].join("\n");
    if (id === "modal") return ["// On iPhone a modal is an alert or a sheet. The system moves it.", "content", "    .alert(\"Rename card\", isPresented: $renaming) {", "        TextField(\"Card name\", text: $name)", "        Button(\"Cancel\", role: .cancel) { }", "        Button(\"Save\", action: save)", "    }"].join("\n");
    if (id === "drawer") return ["// On iPhone, open the details as a page. It comes from the end,", "// and from the left in Arabic, without extra code.", "NavigationStack {", "    List(transactions) { transaction in", "        NavigationLink(transaction.merchant, value: transaction)", "    }", "    .navigationDestination(for: Transaction.self) { transaction in", "        TransactionDetail(transaction)", "    }", "}"].join("\n");
    if (id === "tooltip") return ["// iPhone has no hover. Show the hint in a popover on tap.", "Button(\"About this balance\", systemImage: \"info.circle\") {", "    showHint = true", "}", ".labelStyle(.iconOnly)", ".popover(isPresented: $showHint) {", "    Text(\"Balance minus pending card holds.\")", "        .padding()", "        .presentationCompactAdaptation(.popover)", "}"].join("\n");
    if (id === "toast") return [
      REDUCE, "",
      "ZStack(alignment: .bottom) {",
      "    content",
      "    if let message {",
      "        HalaToast(message)",
      "            .transition(.asymmetric(",
      "                insertion: reduceMotion ? .opacity : .opacity.combined(with: .offset(y: 16)),",
      "                removal: .opacity",
      "            ))",
      "    }",
      "}",
      whole(300),
      `.animation(reduceMotion ? .easeInOut(duration: 0.2) : ${swift(300)}, value: message)`,
    ].join("\n");
    if (id === "chevron") return [
      "// DisclosureGroup turns its own arrow. For your own row:",
      REDUCE, "",
      "Button {",
      "    isOpen.toggle()",
      "} label: {",
      "    HStack {",
      "        Text(question)",
      "        Spacer()",
      "        Image(systemName: \"chevron.down\")",
      "            .rotationEffect(.degrees(isOpen ? 180 : 0))",
      whole(350).replace(/^/, "            "),
      `            .animation(reduceMotion ? nil : ${swift(350)}, value: isOpen)`,
      "    }",
      "}",
    ].join("\n");
    if (id === "press") return [
      "struct HalaPressStyle: ButtonStyle {",
      `    ${REDUCE}`, "",
      "    func makeBody(configuration: Configuration) -> some View {",
      "        configuration.label",
      "            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.97 : 1)",
      "            .animation(.easeOut(duration: 0.1), value: configuration.isPressed)",
      "    }",
      "}",
    ].join("\n");
    return [
      REDUCE, "",
      "ForEach(Array(transactions.enumerated()), id: \\.element.id) { index, transaction in",
      "    HalaTransactionRow(transaction)",
      "        .opacity(isShown ? 1 : 0)",
      "        .offset(y: isShown || reduceMotion ? 0 : 6)",
      whole(300).replace(/^/, "        "),
      "        .animation(",
      `            reduceMotion ? .easeInOut(duration: 0.2) : ${swift(300)}.delay(Double(min(index, 4)) * 0.05),`,
      "            value: isShown",
      "        )",
      "}",
    ].join("\n");
  }

  function androidCode(id) {
    if (id === "sheet") return ["// The Material sheet has its own motion. Do not add another animation.", "ModalBottomSheet(", "    onDismissRequest = onClose,", "    sheetState = rememberModalBottomSheetState(),", ") {", "    AccountChoices()", "}"].join("\n");
    if (id === "modal") return ["// The Material dialog has its own motion.", "AlertDialog(", "    onDismissRequest = onCancel,", "    title = { Text(\"Rename card\") },", "    text = { OutlinedTextField(value = name, onValueChange = onNameChange, label = { Text(\"Card name\") }) },", "    confirmButton = { TextButton(onClick = onSave) { Text(\"Save\") } },", "    dismissButton = { TextButton(onClick = onCancel) { Text(\"Cancel\") } },", ")"].join("\n");
    if (id === "drawer") return ["// On a phone, open the details as a page. The app theme and Navigation move it.", "composable<TransactionDetail> { entry ->", "    TransactionDetailScreen(entry.toRoute<TransactionDetail>())", "}"].join("\n");
    if (id === "tooltip") return ["// The Material tooltip opens on long press and on hover, with its own motion.", "TooltipBox(", "    positionProvider = TooltipDefaults.rememberPlainTooltipPositionProvider(),", "    tooltip = { PlainTooltip { Text(\"Balance minus pending card holds.\") } },", "    state = rememberTooltipState(),", ") {", "    IconButton(onClick = onInfo) {", "        Icon(painterResource(R.drawable.circle_info), contentDescription = \"About this balance\")", "    }", "}"].join("\n");
    if (id === "toast") return [
      "// The spring takes 300 ms, as in Figma.",
      "AnimatedVisibility(",
      "    visible = message != null,",
      "    enter = fadeIn(tween(300, easing = EaseInOut)) +",
      `        slideInVertically(${compose(300)}) { with(density) { 16.dp.roundToPx() } },`,
      "    exit = fadeOut(tween(200, easing = EaseInOut)),",
      ") {",
      "    HalaToast(message.orEmpty())",
      "}",
    ].join("\n");
    if (id === "chevron") return [
      "// The spring takes 350 ms, as in Figma.",
      "val turn by animateFloatAsState(",
      "    targetValue = if (isOpen) 180f else 0f,",
      `    animationSpec = ${compose(350)},`,
      "    label = \"chevron\",",
      ")",
      "Icon(",
      "    painterResource(R.drawable.chevron_down),",
      "    contentDescription = null,",
      "    modifier = Modifier.graphicsLayer { rotationZ = turn },",
      ")",
    ].join("\n");
    if (id === "press") return [
      "// The Material ripple stays. The scale is the Hala part.",
      "val interactionSource = remember { MutableInteractionSource() }",
      "val pressed by interactionSource.collectIsPressedAsState()",
      "val scale by animateFloatAsState(",
      "    targetValue = if (pressed) 0.97f else 1f,",
      "    animationSpec = tween(100, easing = EaseOut),",
      "    label = \"press\",",
      ")",
      "Button(",
      "    onClick = onSend,",
      "    interactionSource = interactionSource,",
      "    modifier = Modifier.graphicsLayer { scaleX = scale; scaleY = scale },",
      ") {",
      "    Text(\"Send money\")",
      "}",
    ].join("\n");
    return [
      "// Rows that are added, removed or moved in a lazy list.",
      "LazyColumn {",
      "    items(transactions, key = { it.id }) { transaction ->",
      "        HalaTransactionRow(",
      "            transaction,",
      "            modifier = Modifier.animateItem(",
      "                fadeInSpec = tween(300, easing = EaseInOut),",
      `                placementSpec = ${compose(300)},`,
      "            ),",
      "        )",
      "    }",
      "}",
    ].join("\n");
  }

  const codeNotes = {
    web: "Variables from styles/foundations.css. Our components already use them.",
    ios: "Use the system movement when there is one. HalaToast and HalaTransactionRow are proposed names until the iOS developer confirms them.",
    android: "Use the Material movement when there is one. When the person turns animations off in Android, Compose jumps to the end by itself. HalaToast and HalaTransactionRow are proposed names until the Android developer confirms them.",
  };

  /* ---------- Page ---------- */

  const startPlatform = ["ios", "android", "web"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "web";
  const state = { group: "overlays", item: "modal", lang: "en", speed: "1", reduce: "off", platform: startPlatform, theme: scroll?.dataset.theme === "dark" ? "dark" : "light" };

  build({
    page: "motion",
    group: ["Foundations", "#space"],
    title: "Motion",
    updated: "24 Dec 2026",
    lede: "Calm and smooth. Small feedback is instant, large surfaces glide and settle.",
    figma: `${FIGMA_FILE}?node-id=142-29`,
    source: `${REPO}/styles/foundations.css`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(() => ({ web: webCode(state.item), ios: iosCode(state.item), android: androidCode(state.item) }), codeNotes, state.platform);

      function draw() {
        const item = byId.get(state.item);
        const set = (key) => (value) => { state[key] = value; draw(); };
        api.props.replaceChildren();
        choose(api.props, "Group", GROUPS, state.group, (value) => {
          state.group = value;
          state.item = ITEMS.find((entry) => entry.group === value).id;
          draw();
        });
        choose(api.props, "Motion", ITEMS.filter((entry) => entry.group === state.group).map(({ id, label }) => [id, label]), state.item, set("item"));
        choose(api.props, "Speed", [["1", "Normal"], ["0.25", "Slow, ×¼"]], state.speed, set("speed"));
        choose(api.props, "Reduce Motion", [["off", "Off"], ["on", "On"]], state.reduce, set("reduce"));

        const show = demo(state.item, { lang: state.lang, theme: state.theme, reduce: state.reduce === "on" });
        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(
          segment("Language", [["en", "English"], ["ar", "العربية"]], state.lang, set("lang")),
          segment("Theme", [["light", "Light"], ["dark", "Dark"]], state.theme, set("theme")),
        );
        bar.append(playButton(`Play ${item.label}`, () => show.play(Number(state.speed))), tools);

        const stage = themed(state.theme, "ty-stage mo-stage");
        const facts = el("dl", "ty-facts sp-facts");
        const less = state.reduce === "on";
        [["Movement", less ? (item.instant ? "None. It changes at once." : "None. It fades in place.") : item.move], ["Time", less ? (item.instant ? "0 ms" : "200 ms") : item.time], ["Curve", less ? (item.instant ? "None" : "Ease in-out") : item.curve], ["In code", item.css]].forEach(([term, value]) => {
          const fact = el("div");
          const dd = el("dd");
          if (Array.isArray(value)) dd.append(...value.map((text) => el("code", "", text)));
          else dd.textContent = value;
          fact.append(el("dt", "", term), dd);
          facts.append(fact);
        });
        stage.append(show.node, facts);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      /* Overview */
      const overlays = withId("motion-overlays", section("Overlays", "The backdrop fades first. The surface follows 50 ms later."));
      overlays.append(board([
        ["modal", "Modal", "Grows from 96% and fades in. 320 ms in, 200 ms out."],
        ["drawer", "Drawer", "Comes from the end of the page: right in English, left in Arabic. 380 ms in, 250 ms out."],
        ["sheet", "Bottom sheet", "Comes up with a light spring. 480 ms in, 310 ms out."],
      ]));
      const small = withId("motion-feedback", section("Feedback and controls", "Small things move little."));
      small.append(board([
        ["toast", "Toast", "Rises 16 px in 300 ms. Fades out in 200 ms."],
        ["tooltip", "Tooltip", "Rises 4 px in 200 ms."],
        ["chevron", "Accordion", "The chevron turns 180° in 350 ms."],
        ["press", "Press", "Shrinks to 97% in 100 ms."],
        ["rows", "Rows of a list", "Rise 6 px, 50 ms apart."],
      ]));

      const reduced = withId("motion-reduce", section("Reduce Motion", "When the person turns it on, movement becomes a 200 ms fade."));
      reduced.append(board([["modal", "Modal", "Fades in and out in place."]], true));
      const still = el("div", "mo-board");
      [
        ["Spinner", "Keeps turning, so loading stays visible.", () => window.createSpinner({ size: "l" })],
        ["Skeleton", "Stands still.", () => window.createSkeleton({ shape: "list-row" })],
      ].forEach(([title, text, make]) => {
        const row = el("div", "mo-row");
        const head = el("div", "sp-head");
        head.append(el("h3", "", title), el("p", "", text));
        row.append(head, ...["en", "ar"].map((lang) => {
          const cell = themed("light", "mo-demo");
          cell.dataset.demo = "loader";
          cell.dataset.reduceMotion = "true";
          cell.lang = lang;
          cell.dir = lang === "ar" ? "rtl" : "ltr";
          cell.append(make());
          return cell;
        }));
        still.append(row);
      });
      reduced.append(still);

      const dodont = withId("motion-rules", section("Do and don't", "Four habits that keep motion calm and useful."));
      dodont.append(doDont(
        ["Fade the backdrop first, then bring the surface 50 ms later.", sample("modal", {}, "Play the right way")],
        ["Blur the page behind an overlay.", sample("modal", {}, "Play the wrong way", (node) => { node.dataset.blur = "true"; })],
      ), rules([
        [true, "Keep feedback instant, 100 ms. Let large surfaces glide, 300 to 480 ms."],
        [false, "Slow down hover and press, or add bounce to everyday actions."],
        [true, "Leave faster than you enter: about 65% of the enter time."],
        [false, "Play the entrance backwards when something leaves."],
        [true, "Use a short fade when Reduce Motion is on."],
        [false, "Let heights jump. Animate them or keep them fixed."],
      ]));
      panes.overview.append(durations(), curves(), overlays, small, reduced, dodont);

      /* Usage */
      panes.usage.replaceChildren(
        rows("Which time to pick", "Look at how large the thing is and how far it goes.", [
          ["It changes in place", "motion/instant: colour, hover, press."],
          ["It is small and close", "motion/fast: a tooltip, a menu, a backdrop."],
          ["It is part of a control", "motion/standard: the knob of a toggle, the pill of a segment. The same for a toast."],
          ["It opens in the page", "motion/emphasis: an accordion and its chevron."],
          ["It covers the page", "motion/modal, motion/drawer or motion/sheet, by the surface."],
          ["It leaves", "About 65% of the enter time: modal 200, drawer 250, sheet 310 ms."],
        ]),
        rows("How to use motion", "Motion explains a change. It does not decorate.", [
          ["Show where it comes from", "A drawer comes from the side, a sheet from the bottom, a menu from its button."],
          ["One movement at a time", "Do not move two large surfaces together. Only the backdrop starts before."],
          ["After an action only", "Rows rise in after the person opens or filters a list, not each time the page refreshes."],
          ["Never wait for it", "The person can tap the next thing while something still moves."],
          ["Never the only sign", "A change also needs text, an icon or a colour. Motion alone is easy to miss."],
          ["Animated icons", "They have their own moves and times. See the Icons page."],
        ]),
        withId("motion-rtl", rows("Arabic and RTL", "Direction follows the start of reading.", [
          ["Drawer, and pages on a phone", "They come from the left in Arabic."],
          ["Sheet, toast, tooltip, modal", "The same in both languages."],
          ["Spinner", "It turns the same way. It never mirrors."],
        ])),
      );

      /* Code */
      const codeSection = section("Code", "The motion chosen above.");
      codeSection.append(codeTab);
      const native = section("The springs on each platform", "The same movement, in the numbers each platform asks for.");
      native.append(table(["Motion", "Figma time", "SwiftUI", "Compose"], [
        ["Toast in", "300 ms", code(swift(300)), code(compose(300))],
        ["Modal in", "320 ms", code(swift(320)), code(compose(320))],
        ["Modal out", "200 ms", code(swift(200)), code(compose(200))],
        ["Chevron", "350 ms", code(swift(350)), code(compose(350))],
        ["Drawer in", "380 ms", code(swift(380)), code(compose(380))],
        ["Drawer out", "250 ms", code(swift(250)), code(compose(250))],
        ["Sheet in", "480 ms", code(swift(480, true)), code(compose(480, true))],
        ["Sheet out", "310 ms", code(swift(310)), code(compose(310))],
      ]));
      panes.code.append(codeSection, native);

      /* Specs */
      const times = section("Durations", "Figma name, value and CSS variable.");
      times.append(table(["Name", "Time", "CSS variable", "Used for", "Match"], DURATIONS.map(([name, ms, css, , use]) => [name, `${ms} ms`, code(css), use, { text: "✓", className: "studio-ok" }])));
      const eases = section("Curves", "The curves in the code.");
      eases.append(table(["Curve", "CSS variable", "Used for"], [
        ["Smooth spring, bounce 0", code("--ease-standard"), "Enter, move, change size, leave"],
        ["Light spring, bounce 0.1", code("--ease-sheet"), "Bottom sheet, full-screen modal"],
        ["Ease in-out", code("--ease-in-out"), "Fades and loops"],
        ["Ease out", code("--ease-out"), "Colour changes and press"],
        ["Spring with bounce", code("--ease-spring"), "Selection marks and small icons"],
        ["Ease in", code("--ease-exit"), "Popover that closes"],
      ]));
      const styles = withId("motion-styles", section("Animation styles", "Saved in the Figma library. Apply them from the Animation panel."));
      styles.append(table(["Style", "What it does", "Time", "Curve", "CSS variable"], STYLES.map(([name, what, time, curve, css]) => [name, what, time, curve, css.startsWith("--") ? code(css) : css])));
      const more = section("More in the code", "Small movements inside our components. They have no style in Figma.");
      more.append(table(["Motion", "What it does", "Time", "Curve", "CSS variable"], EXTRA.map(([name, what, time, curve, css]) => [name, what, time, curve, code(css)])));
      panes.specs.append(times, eases, styles, more);

      /* Accessibility */
      const { icons, createElement } = globalThis.halaIcons;
      const bell = (reduce) => {
        const svg = createElement(icons.Bell, { animated: true });
        svg.classList.add("hala-icon");
        svg.dataset.size = "feature";
        svg.dataset.animated = "off";
        svg.setAttribute("aria-hidden", "true");
        const box = el("div", "studio-ax-play");
        if (reduce) box.dataset.reduceMotion = "true";
        const play = playButton(reduce ? "Play the bell with Reduce Motion" : "Play the bell", () => {
          svg.dataset.animated = "on";
          svg.addEventListener("animationiteration", () => { svg.dataset.animated = "off"; }, { once: true });
        });
        box.append(svg, play);
        return box;
      };
      const loader = (node, reduce) => {
        const box = el("div", "mo-loader");
        if (reduce) box.dataset.reduceMotion = "true";
        box.append(node);
        return box;
      };
      const setting = (title) => panel(window.createListItem({ title, side: window.createChoice({ kind: "switch", visual: true, checked: true }) }));
      const field = panel(window.createInput({ label: "Card name", value: "Marketing team", state: "focus" }), window.createButton({ label: "Save", size: "sm" }));
      field.classList.add("mo-ax-dialog");
      const toast = window.createFeedback({ kind: "toast", tone: "success", title: "Changes saved" });
      const dialog = window.createOverlay({ kind: "modal", inline: true, title: "Rename card", text: "Only your team sees this name.", content: [], actions: [window.createButton({ label: "Save", size: "sm" })] });
      panes.accessibility.append(access("Movement can make some people dizzy. They must be able to turn it off.", [
        ["Reduce Motion", "Slides, scales and springs become a 200 ms fade. The feedback itself stays. Press Play to see both.",
          [[sample("toast", {}, "Play the toast"), "Normal", "Rises and fades in"], [sample("toast", { reduce: true }, "Play the toast with Reduce Motion"), "Reduce Motion on", "Fades in place"]]],
        ["Loaders", "With Reduce Motion, spinners keep turning, so loading stays visible. Skeletons, dots and the loading bar stand still.",
          [[loader(window.createSpinner({ size: "l" }), true), "Spinner", "Keeps turning"], [loader(window.createSkeleton({ shape: "list-row" }), true), "Skeleton", "Stands still"], [loader(window.createLoadingGuide().querySelector(".ld-dots").parentElement, true), "Bar and dots", "Stand still"]]],
        ["Animated icons", "With Reduce Motion they stay on their still drawing.",
          [[bell(false), "Normal", "Rings once"], [bell(true), "Reduce Motion on", "Stays still"]]],
        ["Flashing", "Nothing flashes more than three times in one second.",
          [[loader(window.createSkeleton({ shape: "list-row" })), "Skeleton", "One pulse in 1.2 s"], [loader(window.createSpinner({ size: "l" })), "Spinner", "One turn in 1 s"]]],
        ["Screen readers", "Motion says nothing to them. A toast is announced, and a dialog takes the focus.",
          [[toast, "Toast", `role="${toast.getAttribute("role")}"`], [dialog, "Dialog", `role="${dialog.panel.getAttribute("role")}"`]], { stack: true }],
        ["Focus", "It moves into the dialog when it opens, and back to the button when the dialog has left.",
          [[field, "The dialog opens", "On the first field"], [window.createButton({ label: "Rename", variant: "secondary", size: "md", state: "focus" }), "The dialog has left", "Back on the button"]], { stack: true }],
        ["Where the setting is", "The person turns it on once, in the Settings of the device. Your app reads it.",
          [[setting("Reduce Motion"), "iOS", "Accessibility, Motion"], [setting("Remove animations"), "Android", "Accessibility, Colour and motion"], [el("code", "mo-ax-code", "@media (prefers-reduced-motion: reduce)"), "Web", "Follows the setting of the device"]], { wide: true, columns: 3, stack: true }],
        ["Arabic and RTL", "A drawer, and a page on a phone, comes from the left in Arabic. A sheet, a toast, a tooltip and a modal move the same way in both languages.",
          [[sample("drawer", {}, "Play the drawer in English"), "English", "From the right"], [sample("drawer", { lang: "ar" }, "Play the drawer in Arabic"), "العربية", "From the left"]], { wide: true, columns: 2, stack: true }],
      ]));

      panes.changelog.append(changelog([
        ["2026-12-24", "Docs", "The drawer opens over its own payment: same name, date and amount as the row in the list."],
        ["2026-12-24", "Docs", "The Accessibility tab shows each rule on real components, with Play. New: a drawn Do and Don't for the backdrop, and a Match column for the seven durations."],
        ["2026-12-23", "Figma", "The Motion board now says that spinners keep turning with Reduce Motion, like the Icons board."],
        ["2026-12-23", "Code", "The two springs are now the exact Figma springs. Before, they were a close guess."],
        ["2026-12-23", "Code", "Modals, drawers and sheets start 50 ms after the backdrop, and leave with their own shorter motion."],
        ["2026-12-23", "Code", "Toasts rise 16 px and fade out, tooltips rise 4 px."],
        ["2026-12-23", "Code", "With Reduce Motion, panels fade instead of appearing at once, and all spinners keep turning."],
        ["2026-12-23", "Docs", "Page rebuilt with the real components, slow playback, and iOS and Android springs."],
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
