/* Downloads page. Load after studio.js, files.js and downloads-data.js.
   Versions, dates and counts come from downloads-data.js, which npm run build:downloads writes. */
(function () {
  const studio = window.halaStudio;
  const files = window.halaFiles;
  const data = window.halaDownloads;
  if (!studio || !files || !data || !document.querySelector('[data-page="downloads"]')) return;
  const { build, el, section, lightReset, FIGMA_FILE } = studio;
  const NOTION = "https://app.notion.com/p/3e9f76bf461a808a9a37ec0b7b2f759c";
  const TEMPLATE = "https://www.figma.com/design/Ak6kQThGkYSntr6bRtmAhY";

  const day = (date) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const number = (count) => count.toLocaleString("en-US");
  const version = ({ version: of, date }) => `Version ${of}, ${day(date)}`;
  /* On a card the version stays on one line. */
  const together = (file) => version(file).replace(/ /g, "\u00a0");
  const { icons, illustrations, animations, logo, tokens, news } = data;
  const latest = day(news[0][0]);

  const glyph = (name) => {
    const svg = window.halaIcons.createElement(window.halaIcons.icons[name]);
    svg.classList.add("hala-icon");
    svg.dataset.size = "nav";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  };
  const picture = (name) => {
    const image = el("img");
    image.loading = "lazy";
    image.src = `../media/illustrations-library/${name}.png`;
    image.alt = "";
    return image;
  };
  const mark = (kind) => {
    const node = el("span", "lo-mark");
    node.dataset.kind = kind;
    node.style.setProperty("--lo-height", kind === "word" ? "28px" : "32px");
    node.style.setProperty("--lo-colour", "var(--brand-500)");
    node.setAttribute("aria-hidden", "true");
    return node;
  };
  const swatches = () => ["--action-primary", "--text-primary", "--status-info-text", "--status-warning-text", "--status-error-text"].map((name) => {
    const dot = el("i", "dl-dot");
    dot.style.background = `var(${name})`;
    return dot;
  });

  function link(label, href, variant, icon) {
    const node = el("a", "dl-action");
    node.href = href;
    if (!href.startsWith("#")) {
      node.target = "_blank";
      node.rel = "noopener";
    }
    const button = window.createButton({ label, variant, size: "sm", icon });
    button.tabIndex = -1;
    node.append(button);
    return node;
  }

  /* downloads: [label, name for screen readers, file name, make(progress)]. make gives a Blob, or text for a small file. */
  function card({ art, title, text, facts, downloads, more }) {
    const node = el("article", "dl-card");
    const well = el("div", "dl-art");
    well.setAttribute("aria-hidden", "true");
    well.append(...art);
    const line = el("small", "", facts);
    line.setAttribute("role", "status");
    const body = el("div", "dl-body");
    body.append(el("h3", "", title), el("p", "", text), line);
    const foot = el("div", "dl-foot");
    let timer = 0;
    const say = (message, back) => {
      clearTimeout(timer);
      line.textContent = message;
      if (back) timer = setTimeout(() => { line.textContent = facts; }, 8000);
    };
    downloads.forEach(([label, spoken, name, make]) => {
      const button = window.createButton({ label, variant: "primary", size: "sm", icon: "download" });
      button.setAttribute("aria-label", spoken);
      const busy = (on) => {
        if (on) button.dataset.loading = "true";
        else delete button.dataset.loading;
        button.setAttribute("aria-busy", String(on));
        button.setAttribute("aria-disabled", String(on));
      };
      button.addEventListener("click", async () => {
        if (button.dataset.loading) return;
        busy(true);
        say("Preparing the file…");
        try {
          const content = await make((done, all) => { if (done % 12 === 0 && done < all) say(`Preparing the file, ${done} of ${all}…`); });
          files.save(name, content, name.endsWith(".css") ? "text/css" : "application/json");
          say(`Ready: ${name}`, true);
        } catch (error) {
          say("The file could not be made. Check your connection and try again.");
        }
        busy(false);
      });
      foot.append(button);
    });
    if (more) foot.append(more);
    node.append(well, body, foot);
    return node;
  }

  function lines(items) {
    const list = el("div", "dl-lines");
    items.forEach(([icon, title, text, ...actions]) => {
      const row = el("div", "dl-line");
      const well = el("span", "dl-line-icon");
      well.append(glyph(icon));
      const body = el("div");
      body.append(el("b", "", title), el("span", "", text));
      row.append(well, body, ...actions);
      list.append(row);
    });
    return list;
  }

  const SKILLS = [
    ["Category", "hala-dna-library", "Start here. For every screen or flow in Figma."],
    ["Add", "hala-build", "To make or change a part of the library itself."],
    ["Verified", "hala-review", "To check a screen or a part before you hand it over."],
    ["Documents", "hala-dev", "For developers: names, tokens and handoff."],
    ["Sparkles", "hala-illustration", "To draw a new illustration in our style."],
  ];

  build({
    page: "downloads",
    group: ["Get started", "#introduction"],
    title: "Downloads",
    updated: latest,
    lede: "The files of Hala DNA in one place, always the latest version.",
    tabs: [["files", "Files"], ["changelog", "What's new"]],
    fill(panes, api) {
      lightReset();
      const block = section("Files", "Each file is made from the library at the moment you press the button.");
      const grid = el("div", "dl-grid");
      const about = `${version(tokens)}.`;
      grid.append(
        card({
          art: ["Transfers", "Cards", "Notifications", "Lock", "Wallet", "Search"].map(glyph),
          title: "Icons",
          text: "Ready to use on web, iOS and Android. For one icon, press it on the Icons page.",
          facts: `${number(icons.count)} icons. SVG. ${together(icons)}`,
          downloads: [["Download ZIP", "Download ZIP, Icons", `hala-icons-v${icons.version}.zip`, files.iconsZip]],
          more: link(`All ${number(icons.total)} icons`, "#icons/set", "ghost"),
        }),
        card({
          art: ["bank-payout", "refund", "scan-qr"].map(picture),
          title: "Illustrations",
          text: "The approved set with no background, from an angle and from the front. The ones that move come with their sound.",
          facts: `${illustrations.count} pictures, ${together(illustrations)}. ${animations.count} animations, ${together(animations)}`,
          downloads: [
            ["Pictures", "Pictures, download ZIP", `hala-illustrations-v${illustrations.version}.zip`, (progress) => files.illustrationsZip(illustrations.files, progress)],
            ["Animations", "Animations, download ZIP", `hala-animations-v${animations.version}.zip`, (progress) => files.animationsZip(animations.files, progress)],
          ],
          more: link("How to use them", "#illustrations", "ghost"),
        }),
        card({
          art: [mark("word"), mark("symbol")],
          title: "Logo",
          text: "Wordmark, symbol and app icon, for light and dark backgrounds.",
          facts: `SVG and PNG. ${together(logo)}`,
          downloads: [["Download ZIP", "Download ZIP, Logo", `hala-logo-v${logo.version}.zip`, files.logoZip]],
          more: link("Logo rules", "#logo", "ghost"),
        }),
        card({
          art: swatches(),
          title: "Tokens",
          text: "Colours, spacing, corners, type and shadows, in Light and Dark. The names follow Figma.",
          facts: `CSS and JSON. ${together(tokens)}`,
          downloads: [
            ["CSS", "CSS, download the tokens", `hala-tokens-v${tokens.version}.css`, async () => files.tokensCss(await files.foundations(), about)],
            ["JSON", "JSON, download the tokens", `hala-tokens-v${tokens.version}.json`, async () => files.tokensJson(await files.foundations(), { name: "Hala DNA tokens", version: tokens.version, date: tokens.date })],
          ],
        }),
      );
      block.append(grid);

      const skills = section("Skills for Claude", "They teach Claude our rules, so it builds with the real library. For the Hala team only, on Notion.");
      const get = el("div", "dl-get");
      get.append(link("Get the skills on Notion", NOTION, "primary", "open-link"));
      skills.append(lines(SKILLS), get);

      const links = section("Quick links", "The places you open most.");
      links.append(lines([
        ["LayoutCells", "Figma library", "Every component, colour and style.", link("Open", FIGMA_FILE, "secondary")],
        ["Copy", "New file template", "Start each task from the same Figma file.", link("Open", TEMPLATE, "secondary")],
      ]));
      panes.files.append(block, skills, links);

      const log = section("What's new", "What changed in the files, newest first.");
      const list = el("div", "studio-log");
      news.forEach(([date, what, text]) => {
        const row = el("div");
        const time = el("time", "", date);
        time.dateTime = date;
        row.append(time, el("b", "", what), el("span", "", text));
        list.append(row);
      });
      log.append(list);
      panes.changelog.append(log);

      const sums = el("dl", "gs-sums");
      [["Icons in the library", number(icons.total)], ["Illustrations", String(illustrations.count)], ["Skills for Claude", String(SKILLS.length)], ["Last update", latest]].forEach(([label, value]) => {
        const row = el("div");
        row.append(el("dt", "", label), el("dd", "", value));
        sums.append(row);
      });
      api.stage.classList.add("gs-same-stage");
      api.stage.append(sums);
      api.props.remove();
    },
  });
})();
