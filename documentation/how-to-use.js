/* How to use. The guide for the four groups who build with Hala DNA.
   The Designers and Words tabs follow the Getting started boards in Figma (page 3:2). */
(function () {
  const studio = window.halaStudio;
  const shared = window.halaPatterns;
  if (!studio || !shared || !document.querySelector('[data-page="how-to-use"]')) return;
  const { build, codeBlock, table, section, lightReset } = studio;
  const { el, button, money, withId, rows } = shared;

  const code = (text) => ({ text, code: true });
  const box = (className, ...nodes) => {
    const node = el("div", className);
    node.append(...nodes);
    return node;
  };
  const link = (text, target) => {
    const node = el("a", "gs-link", text);
    node.href = target;
    return node;
  };
  const words = (...parts) => {
    const node = el("span");
    node.append(...parts);
    return node;
  };
  const file = (name, text, note) => codeBlock(() => ({ file: text }), note ? { file: note } : null, "file", [["file", name]]);

  /* A list the reader can tick while they check their work. Nothing is saved. */
  function checklist(id, title, sub, items) {
    const block = withId(id, section(title, sub));
    const count = el("p", "gs-count");
    count.setAttribute("role", "status");
    const list = el("div", "gs-checks");
    const ticked = new Set();
    /* createChoice draws one state, so a tick draws the row again and keeps the focus. */
    const draw = (label) => {
      const choice = window.createChoice({
        kind: "checkbox",
        label,
        checked: ticked.has(label),
        onChange: () => {
          if (!ticked.delete(label)) ticked.add(label);
          const next = draw(label);
          choice.replaceWith(next);
          next.focus();
          paint();
        },
      });
      return choice;
    };
    const paint = () => {
      count.textContent = `${ticked.size} of ${items.length} done`;
    };
    list.append(...items.map(draw));
    block.append(list, count);
    paint();
    return block;
  }

  function steps(id, title, sub, items) {
    const block = withId(id, section(title, sub));
    const list = el("ol", "gs-steps-list");
    items.forEach(([name, text, extra]) => {
      const item = el("li");
      item.append(el("h3", "", name), typeof text === "string" ? el("p", "", text) : text);
      if (extra) item.append(extra);
      list.append(item);
    });
    block.append(list);
    return block;
  }

  const tabled = (id, title, sub, head, lines) => {
    const block = withId(id, section(title, sub));
    block.append(table(head, lines));
    return block;
  };

  /* ---------- Start here ---------- */

  function start() {
    return [
      withId("how-essentials", rows("Five things to remember", "They matter more than any other rule here.", [
        ["Tokens, not values", "Use action/primary, never #0B8F6E. Light, Dark and later changes then need no work from you."],
        ["One primary button", "Each screen has one. It is the next step, so it says what happens: Send, Add card, Approve."],
        ["Money looks the same", "The riyal mark, the sign, then the number with two decimals. Always in Hala Mono."],
        ["Arabic from day one", "Draw and build the Arabic screen with the first version, not after it."],
        ["Every state", "Hover, focus, error, disabled, loading and empty. A screen without them is not finished."],
      ])),
      tabled("how-names", "One name everywhere", "A name in Figma is the name in the code, written the way each language writes it.",
        ["What", "Figma", "Web", "iOS", "Android"], [
          ["Component", "Button", code("createButton"), code("HalaButton"), code("HalaButton")],
          ["Variant", "Variant = Primary", code('variant: "primary"'), code("variant: .primary"), code("HalaButtonVariant.Primary")],
          ["Colour", "background/canvas", code("--background-canvas"), code(".backgroundCanvas"), code("backgroundCanvas")],
          ["Space", "space/16", code("--space-16"), code("16"), code("16.dp")],
          ["Text", "Label, Label (Arabic)", code("label"), code("LocalizedStringKey"), code("stringResource")],
        ]),
      el("p", "wrap gs-foot", "The web names are in the code today. The iOS and Android names are the ones we suggest for your app."),
      steps("how-new", "When a part is missing", "Go down the list and stop at the first one that works.", [
        ["Reuse it", "A component already does the job. Use it as it is."],
        ["Set it up", "The same component with another property, size or text."],
        ["Put parts together", words("Combine components the way the Patterns pages do, such as ", link("Fintech core", "#fintech"), " and ", link("Banking", "#banking"), ".")],
        ["Ask for it", "Nothing fits. Send the design team the use case, a screenshot and the platforms that need it, before you build."],
      ]),
    ];
  }

  /* ---------- Designers ---------- */

  function swatch(...names) {
    const node = el("span", "gs-dots");
    names.forEach((name) => {
      const dot = el("i");
      dot.style.background = `var(--${name.replace(/\//g, "-")})`;
      /* One piece, so a dot never stays behind on the line before its name. */
      const part = el("span");
      part.append(dot, el("code", "", name));
      node.append(part);
    });
    return node;
  }

  function designers() {
    return [
      steps("designers", "Set up a file", "Five steps before the first screen.", [
        ["Turn on the library", "Assets, then Libraries, then Hala DNA. Never detach a component."],
        ["Start from the App shell", "It brings the bars, the page background and the slots for content, footer and overlays."],
        ["Set the shell", "Choose Breakpoint, Platform, Direction, Lang and Background in its panel. The parts inside follow."],
        ["Fill the slots", "Use library components, and let every one fill the width."],
        ["Set Light or Dark on the screen frame", "Only there. A mode on a part inside wins over the frame and breaks Dark."],
      ]),
      tabled("how-shell", "Pick the screen size", "The App shell has three breakpoints.",
        ["Breakpoint", "Width", "What it is", "In code"], [
          ["Desktop", "1440", "The web app, with the full sidebar. It stays fluid down to 1024.", "Media query from 1024"],
          ["Tablet", "834", "The iPad app. The web from 600 to 1023 has a rail.", "Native app. On the web, media query from 600 to 1023"],
          ["Mobile", "390", "The phone app, iOS and Android. The web under 600 has a drawer.", "Native app. On the web, media query under 600"],
        ]),
      tabled("how-mobile", "Web part, phone part", "Some parts change to another one on a phone. Swap the component, do not shrink it.",
        ["On the web", "On a phone"], [
          ["Modal", "Bottom sheet"],
          ["Drawer", "Full-screen modal"],
          ["Menu", "Action sheet"],
          ["Calendar", "Date sheet"],
          ["Command menu", "Command menu, mobile"],
          ["Tooltip", "A short hint in the page"],
          ["Alert dialog", "The same alert dialog"],
        ]),
      tabled("how-colour", "Reach for these colours", "Use the Color collection only, never Primitives or a typed value.",
        ["For", "Variable"], [
          ["Grey page with white cards", swatch("background/canvas", "background/primary")],
          ["White page with grey cards", swatch("background/primary", "background/sunken")],
          ["Row under the pointer", swatch("background/hover")],
          ["Selected row or option", swatch("background/selected", "text/selected")],
          ["Checked, focus and progress", swatch("action/primary")],
          ["Tonal button", swatch("action/soft", "text/selected")],
          ["Status badge", swatch("status/success/tint", "status/success/text")],
          ["Charts, in this order", swatch("chart/1", "chart/2", "chart/3", "chart/4")],
        ]),
      withId("how-naming", rows("Name your own parts", "Developers and AI assistants read these names.", [
        ["Sizes", "XS, S, M, L and XL."],
        ["On or off", "Starts with Show, such as Show icon."],
        ["Choices", "Variant, State, Size, Direction, Tone and Count. Each word means one thing."],
        ["Text", "Always in pairs: Label and Label (Arabic)."],
      ])),
      withId("how-arabic", rows("Draw the Arabic screen", "Arabic is a variant, not a flipped picture.", [
        ["Direction", "Set RTL on the App shell and on every component inside it."],
        ["Words", "Fill the Arabic text properties. Arabic lines are taller, so check nothing is cut."],
        ["Numbers", "Amounts, IBANs, codes and the keypad stay left to right."],
        ["Payment cards", "The face of the card stays in Latin letters."],
        ["Widths", "Test every Arabic screen at two widths."],
      ])),
      withId("how-files", rows("Where things live", "In the library file, from top to bottom.", [
        ["Foundations", "Colour, type, space, shadows, icons, logo, motion and illustrations."],
        ["Component pages", "Each has a Source for the component and a board that shows how to use it."],
        ["Templates", "Finished screens for web and phone. Copy one instead of starting empty."],
        ["Test round", "A place to try things. Copy what you need and never edit someone else's work."],
      ])),
      checklist("how-handoff", "Before you hand over", "Tick them as you go. Nothing is saved.", [
        "Every state is drawn, with empty, error and loading",
        "Web and phone frames, or a note that says why not",
        "An Arabic frame for every new layout",
        "Only library components and variables",
        "Real words and real amounts with the riyal mark",
        "Notes for what opens, closes and moves",
        "Hard cases: long names, no results, limit reached",
        "A link to the ticket",
      ]),
    ];
  }

  /* ---------- Developers ---------- */

  const TOKENS = `<!-- One file holds every colour, size, font and shadow. -->
<html lang="en" dir="ltr" data-theme="light">
<link rel="stylesheet" href="styles/foundations.css">

.card {
  background: var(--background-primary);
  color: var(--text-primary);
  padding: var(--space-24);
  border-radius: var(--radius-20);
}`;

  const FONTS = `<!-- IBM Plex stands in until you have the Hala font files. -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:wght@400;500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">

.reference {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}`;

  const COMPONENT = `<link rel="stylesheet" href="components/button/button.css">
<link rel="stylesheet" href="components/lists/lists.css">
<script src="vendor/hala-icons.js"></script>
<script src="components/lists/lists.js"></script>
<script src="components/button/button.js"></script>

const send = createButton({ label: "Send", variant: "primary", amount: "250.00" });
send.addEventListener("click", submit);
footer.append(send);`;

  const ICONS = `import { icon } from "./icons/api.js";

row.append(icon("transfers"));
field.append(icon("search", { size: "inline" }));   // 16
tile.append(icon("cards", { tone: "default" }));    // two tones`;

  const ARABIC = `<html lang="ar" dir="rtl">

/* Start and end, never left and right. */
.row   { padding-inline: var(--space-16); }
.badge { inset-inline-end: 0; }

<!-- Numbers keep their order. -->
<bdi dir="ltr">SA03 •••• 7519</bdi>

// Riyal mark, sign, number. Screen readers hear "Saudi riyals".
row.append(createAmount(-25000, { signed: true }));`;

  function developers() {
    return [
      steps("developers", "Set up the web", "The parts are plain CSS and JavaScript, so they work in any framework.", [
        ["Add the tokens", words("Load the file once, before any other style. All the names are on ", link("Colors", "#colors"), " and ", link("Space", "#space"), "."), file("index.html and card.css", TOKENS)],
        ["Load the fonts", "Words use Hala DS Font and numbers use Hala Mono. Ask the design team for the files.", file("index.html and type.css", FONTS)],
        ["Add a component", "Each one is a style file, a script and one function. Its Code tab has the options.", file("index.html and transfer.js", COMPONENT)],
        ["Draw the icons", words("Use the names on the ", link("Icons", "#icons"), " page. An icon-only button also needs a name for screen readers."), file("row.js", ICONS)],
        ["Support Arabic and money", "One attribute turns the page. The amount function writes the riyal mark for you.", file("index.html and row.js", ARABIC)],
      ]),
      tabled("how-modes", "Modes in Figma, attributes in code", "Set each one once, on the page or on any part of it.",
        ["Figma", "Web", "iOS", "Android"], [
          ["Light, Dark", code('data-theme="dark"'), code(".preferredColorScheme(.dark)"), code("isSystemInDarkTheme()")],
          ["iOS, Android", code('data-platform="ios"'), "The app itself", "The app itself"],
          ["LTR, RTL", code('dir="rtl"'), code("\\.layoutDirection"), code("LocalLayoutDirection")],
          ["Desktop", code("@media (min-width: 1024px)"), "Not used", "Not used"],
          ["Tablet", code("@media (min-width: 600px) and (max-width: 1023px)"), "The app itself", "The app itself"],
          ["Mobile", code("@media (max-width: 599px)"), "The app itself", "The app itself"],
        ]),
      tabled("how-platforms", "Each platform", "The same names and numbers, with the habits of the platform.",
        ["Platform", "Build with", "Smallest tap target", "Good to know"], [
          ["Web", "CSS variables and the functions here", "44 px", "Keyboard, visible focus and hover"],
          ["iOS", "SwiftUI", "44 pt", "Dynamic Type, VoiceOver and system sheets"],
          ["Android", "Jetpack Compose", "48 dp", "TalkBack, ripple and system back"],
          ["Email and PDF", "Inline styles with the same values", "44 px", "IBM Plex, then a system font"],
        ]),
      checklist("how-component", "Before you merge", "Tick them as you go. Nothing is saved.", [
        "Only variables, no typed colour or size",
        "Hover, focus, pressed and disabled",
        "Error and empty, with words that help",
        "Loading shows the shape of the content",
        "Works with Tab, Enter, Space and Esc",
        "Tap targets are big enough on a phone",
        "Works in Arabic, right to left",
        "Works in Dark and with Reduce Motion",
      ]),
    ];
  }

  /* ---------- AI assistants ---------- */

  const RULES = `# Hala DNA rules

You build screens for Hala Business, a Saudi business bank.
Follow Hala DNA exactly. If something is missing, ask. Do not invent it.

## Tokens
- Use the CSS variables in styles/foundations.css. Never type a hex, a radius or a shadow.
- Names match Figma: background/canvas is --background-canvas, space/16 is --space-16.
- Grey page (--background-canvas) with white cards, or white page with --background-sunken cards.

## Components
- Use the functions in components/ before you write new markup.
- One primary button on each screen. Buttons are verbs.
- Draw every state: hover, focus, error, disabled, loading and empty.

## Money and numbers
- Riyal mark, sign, number, two decimals: createAmount(-25000, { signed: true }).
- Never write the currency as letters.
- Amounts, IBANs, card digits, dates and codes use --font-mono.
- Dates are DD/MM/YYYY in fields, and 19 Oct 2026 in lists and details. The week starts on Sunday. VAT is 15%.

## Icons
- icon("transfers") from icons/api.js, in 16, 20, 22 or 28. No other icon set and no emoji.
- An icon-only button needs an accessible name and a tooltip.

## Arabic and access
- Use start and end, never left and right. Wrap numbers in <bdi dir="ltr">.
- Arabic uses --font-arabic with no letter spacing.
- Tap targets are at least 44. Respect Reduce Motion.`;

  const TOOLS = [
    ["cursor", "Cursor", "Save as .cursor/rules/hala-dna-system.mdc", "---\ndescription: Hala DNA design system\nalwaysApply: true\n---\n\n"],
    ["claude", "Claude Code", "Save as CLAUDE.md at the top of the repository", ""],
    ["copilot", "Copilot", "Save as .github/copilot-instructions.md", ""],
  ];

  const PROMPTS = [
    ["component", "Component", `Build a transfer amount field with Hala DNA.
Read the rules file and styles/foundations.css first.
Start from createAmountEntry in components/money.
Show default, focus, filled, disabled and this error: "This is above your daily limit".
Do it in English and Arabic.`],
    ["screen", "Screen", `Build step 1 of "Order POS terminals" for the web.
Use Hala DNA components only: a page header, a quantity stepper, and an order total with 15% VAT.
One primary button. No new colours.
Show it in Light and Dark.`],
    ["review", "Review", `Check this file against Hala DNA.
List typed colours and sizes, missing states, Arabic problems, access problems and more than one primary button.
For each one give the line and the fix.`],
    ["phone", "Phone version", `Turn this web table into the Hala DNA phone pattern.
Use a list grouped by day. Put the amount and the status at the end of each row.
Keep 16 between the content and the edge of the screen.`],
  ];

  function assistants() {
    const rulesBlock = withId("assistants", section("Add the rules file", "The assistant reads it before every answer. Pick your tool."));
    rulesBlock.append(codeBlock(
      () => Object.fromEntries(TOOLS.map(([key, , , top]) => [key, top + RULES])),
      Object.fromEntries(TOOLS.map(([key, , note]) => [key, note])),
      "cursor",
      TOOLS.map(([key, label]) => [key, label]),
    ));
    const prompts = withId("how-prompts", section("Ask for one thing at a time", "Copy one and change the details."));
    const ask = codeBlock(() => Object.fromEntries(PROMPTS.map(([key, , text]) => [key, text])), null, "component", PROMPTS.map(([key, label]) => [key, label]));
    ask.classList.add("gs-prompt");
    prompts.append(ask);
    return [
      rulesBlock,
      withId("how-context", rows("Show it what to follow", "The more it sees, the less it guesses.", [
        ["Rules", "The file above, always on."],
        ["Tokens", "styles/foundations.css."],
        ["An example", "The code of a component that is close to the one you need."],
        ["A picture", "A screenshot of the page here, or the Figma frame."],
        ["Real data", "Field names and sample values from your product."],
      ])),
      prompts,
      tabled("how-skills", "Skills for Figma work", "Four skills teach Claude the library. They work as a chain.",
        ["Skill", "Load it to", "It never"], [
          [code("hala-dna-library"), "Build screens from the library", "Changes the library"],
          [code("hala-build"), "Add or change a component in the library", "Edits before the plan is approved"],
          [code("hala-review"), "Check a screen or a component", "Edits anything"],
          [code("hala-dev"), "Move from Figma to code", "Makes up a second set of names"],
        ]),
      checklist("how-ai-review", "Check what it made", "The mistakes that come back most often.", [
        "No typed colours or sizes",
        "One primary button",
        "Amounts have the riyal mark and two decimals",
        "Start and end, not left and right",
        "Focus, disabled and error states are there",
        "Every icon is from the Hala set",
      ]),
    ];
  }

  /* ---------- Words and formats ---------- */

  const wrong = (text) => {
    const node = el("span", "gs-wrong");
    node.append(text);
    return node;
  };
  const mono = (text) => {
    const node = el("bdi", "mono", text);
    node.dir = "ltr";
    return node;
  };

  function content() {
    return [
      tabled("content", "Formats", "One way to write each thing, in both languages.",
        ["What", "Write", "Not"], [
          ["Money", money(25000), wrong("25000 SR")],
          ["Money out", money(-1249, { signed: true, kind: "debit" }), wrong("-1249")],
          ["Money in", money(86.25, { signed: true, kind: "credit" }), wrong("86.25+")],
          ["Date in lists and details", "19 Oct, or 19 Oct 2026 when the year matters", wrong("Oct 19th")],
          ["Date in fields", mono("14/10/2026"), wrong("10/14/2026")],
          ["Today", "Today, 12:41", wrong("14 Oct 2026 12:41:07")],
          ["Time", "04:00 PM, or 16:00 if the whole screen uses 24 hours", wrong("Both on one screen")],
          ["IBAN", mono("SA03 •••• 7519"), wrong("The full number in a list")],
          ["Card", mono("•• 4417"), wrong("XXXX-XXXX-XXXX-4417")],
        ]),
      tabled("how-words", "Words", "Short, clear and never blaming.",
        ["Rule", "Write", "Not"], [
          ["Buttons are verbs", "Add beneficiary", wrong("OK")],
          ["Errors say how to fix it", "Saudi IBANs have 24 characters", wrong("Invalid input")],
          ["Say what comes next", "Arrives the next business day", wrong("Success!")],
          ["Capital on the first word only", "Add beneficiary", wrong("Add Beneficiary")],
          ["Names, not numbers", "Freeze the Marketing card?", wrong("Freeze card #2086?")],
          ["No blame", "We couldn't reach the bank", wrong("You entered wrong data")],
        ]),
      withId("how-amounts", rows("Amounts", "The number is the first thing people look for.", [
        ["Component", "Use Amount text in Figma and createAmount in code. Do not type the riyal mark by hand."],
        ["Sign", "Minus for money out and plus for money in. No sign for a balance or a price."],
        ["Colour", "Green is only for money in. Money out stays in the text colour."],
        ["Hidden", "Turn on Masked, so the digits become dots."],
        ["Arabic", "The number stays left to right and keeps the same digits."],
      ])),
    ];
  }

  /* ---------- Page ---------- */

  build({
    page: "how-to-use",
    group: ["Get started", "#introduction"],
    title: "How to use",
    updated: "24 Dec 2026",
    lede: "Set it up once, then build with the same parts and names in Figma and in code.",
    figma: `${studio.FIGMA_FILE}?node-id=3-2`,
    tabs: [["start", "Start here"], ["designers", "Designers"], ["developers", "Developers"], ["assistants", "AI assistants"], ["words", "Words and formats"], ["changelog", "Changelog"]],
    fill(panes, api) {
      lightReset();
      panes.start.append(...start());
      panes.designers.append(...designers());
      panes.developers.append(...developers());
      panes.assistants.append(...assistants());
      panes.words.append(...content());

      const log = section("Changelog", "What changed in this guide, newest first.");
      const news = el("div");
      const day = el("time", "", "2026-12-24");
      day.dateTime = "2026-12-24";
      news.append(day, el("b", "", "Docs"), el("span", "", "The tables now say what the web does at tablet and phone widths, and dates have one format for lists and one for fields."));
      const entry = el("div");
      const time = el("time", "", "2026-12-23");
      time.dateTime = "2026-12-23";
      entry.append(time, el("b", "", "Docs"), el("span", "", "Guide rebuilt with a tab for each role. The names, setup and rules are checked against the Figma guides and the code. New: phone parts, colours to reach for, and skills for Figma work."));
      log.append(box("studio-log", news, entry));
      panes.changelog.append(log);

      /* The same button, by its name in each place. */
      const names = el("dl", "gs-same");
      [["Figma", "Button, Variant = Primary"], ["Web", 'createButton({ variant: "primary" })'], ["iOS", 'HalaButton("Send", variant: .primary)'], ["Android", "HalaButton(variant = HalaButtonVariant.Primary)"]].forEach(([where, name]) => {
        const line = el("div");
        const value = el("dd");
        value.append(el("code", "", name));
        line.append(el("dt", "", where), value);
        names.append(line);
      });
      const picture = box("gs-same-part", button("Send", { amount: "250.00", size: "lg" }));
      picture.inert = true;
      picture.setAttribute("aria-hidden", "true");
      api.stage.classList.add("gs-same-stage");
      api.stage.append(picture, names);
      api.props.remove();
    },
  });
})();
