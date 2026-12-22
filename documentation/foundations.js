const read = (node, name) => getComputedStyle(node).getPropertyValue(name).trim();

const value = (name) => read(document.documentElement, name);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function themed(mode, className) {
  const node = el("div", className);
  node.dataset.theme = mode;
  return node;
}

const modes = [["light", "Light mode"], ["dark", "Dark mode"]];

const rules = {
  shadows: [
    ["Leave cards flat on the canvas. Elevation means something floats above the page.", "Add a shadow to every card to separate it from the canvas."],
    ["Pick the level by what floats: Floating for toasts and menus, Overlay for modals and date pickers, Dialog for the command menu.", "Use a black or hand-made shadow on Light screens. Light shadows are ink-tinted with a negative spread."],
    ["Use the glow only under the gradient primary button.", "Blur the page behind an overlay. Use the backdrop color only."],
    ["On Dark mode screens, use the Dark set. Dark surfaces also step lighter as they rise.", "Use the Light shadows on Dark mode. Ink-tinted shadows disappear on a dark background."],
  ],
  motion: [
    ["Keep feedback instant (100 ms) and let big surfaces glide (300–480 ms).", "Slow down hover and press, or add bounce to routine actions."],
    ["Exit faster than you enter: about 65% of the enter time.", "Play the enter animation backwards for exits."],
    ["Fade the backdrop first, then bring the panel in 50 ms later.", "Blur the page behind an overlay."],
    ["Swap movement for a short fade when reduce motion is on.", "Let heights jump; animate them or keep them fixed."],
  ],
};

function renderRules(root, rows) {
  rows.forEach(([good, bad], index) => {
    const row = el("div", "dd-row");
    const yes = el("div", "rule");
    yes.append(el("span", "kicker", "Do"), el("p", "", good));
    const no = el("div", "rule");
    no.append(el("span", "kicker danger", "Don’t"), el("p", "", bad));
    row.append(el("span", "dd-num", String(index + 1).padStart(2, "0")), yes, no);
    root.append(row);
  });
}

function renderNotes(root, rows) {
  rows.forEach(([title, body]) => {
    const card = el("div", "rule");
    card.append(el("strong", "", title), el("span", "use", body));
    root.append(card);
  });
}

/* Shadows */

const shadows = [
  ["Flat", "none", "none", "--shadow-0", "Default card on canvas. No shadow."],
  ["Raised", "Shadow/Raised", "Shadow/Dark/Raised", "--shadow-1", "Hover on clickable cards, segmented pill."],
  ["Floating", "Shadow/Floating", "Shadow/Dark/Floating", "--shadow-2", "Toasts, menus, popovers."],
  ["Overlay", "Shadow/Overlay", "Shadow/Dark/Overlay", "--shadow-3", "Modals, date pickers, sidebar."],
  ["Dialog", "Shadow/Dialog", "Shadow/Dark/Dialog", "--shadow-4", "Command menu, large modals."],
  ["Primary glow", "Shadow/Brand", "Shadow/Dark/Brand", "--shadow-brand", "Gradient primary button only."],
  ["Card lift", "Shadow/Card", "Shadow/Dark/Card", "--shadow-card", "Payment card resting on the canvas."],
  ["Floating tab bar", "Shadow/Tabbar", "Shadow/Dark/Tabbar", "--shadow-tabbar", "Floating pill tab bar over content."],
];

function renderShadows(root) {
  modes.forEach(([mode, label], index) => {
    const stage = themed(mode, "stage");
    const kicker = el("span", "kicker quiet", label);
    kicker.style.gridColumn = "1 / -1";
    stage.append(kicker);
    const notes = [];
    shadows.forEach(([name, light, dark, variable, use]) => {
      const card = el("div", "shadow-card");
      card.style.boxShadow = `var(${variable})`;
      const meta = el("div", "between");
      meta.append(el("span", "grad-name", name), el("span", "tok", index ? dark : light));
      const spec = el("span", "mono");
      notes.push([spec, variable]);
      card.append(meta, el("span", "use", `${variable} · ${use}`), spec);
      stage.append(card);
    });
    root.append(stage);
    requestAnimationFrame(() => {
      notes.forEach(([spec, variable]) => {
        spec.textContent = read(stage, variable);
      });
    });
  });
}

/* Motion */

const motion = [
  ["motion/instant", "--motion-instant", "--ease-out", "Hover, color, press"],
  ["motion/fast", "--motion-fast", "--ease-standard", "Tooltip, backdrop fade"],
  ["motion/standard", "--motion-standard", "--ease-standard", "Toggle, segment pill, toast"],
  ["motion/modal", "--motion-modal", "--ease-standard", "Modal and alert dialog"],
  ["motion/emphasis", "--motion-emphasis", "--ease-standard", "Accordion, chevron"],
  ["motion/drawer", "--motion-drawer", "--ease-standard", "Drawer"],
  ["motion/sheet", "--motion-sheet", "--ease-sheet", "Bottom sheet, full-screen modal"],
  ["motion/popover", "--motion-popover", "--ease-standard", "Popover, menu, mega menu (closes on --motion-popover-exit, --ease-exit)"],
  ["motion/indicator", "--motion-indicator", "--ease-spring", "Sliding selection: sidebar, tabs, segments"],
];

const curves = [
  ["Smooth spring", "spring · bounce 0 · --ease-standard", "Enter, move, resize: drawers, modals, toggles, accordions, toasts. Slows down naturally, never overshoots."],
  ["Exit", "spring · bounce 0 · 65% of enter", "Anything leaving, about 65% of the enter time: modal 200, drawer 250, sheet 310 ms (--motion-modal-exit, --motion-drawer-exit, --motion-sheet-exit)."],
  ["Light spring", "spring · bounce 0.1 · 480 ms · --ease-sheet", "Bottom sheets and full-screen modals on mobile. A hint of bounce, like iOS sheets."],
];

const animations = [
  ["Motion/Modal/In", "Fade + scale 96 → 100%", "320 ms", "Smooth spring", "Modal and alert dialog open"],
  ["Motion/Modal/Out", "Fade + scale 100 → 96%", "200 ms", "Smooth spring", "Modal close"],
  ["Motion/Drawer/In", "Slide in from the end (right), 480 px", "380 ms", "Smooth spring", "Drawer open, LTR"],
  ["Motion/Drawer/Out", "Slide out to the end", "250 ms", "Smooth spring", "Drawer close, LTR"],
  ["Motion/Drawer/In · RTL", "Slide in from the left", "380 ms", "Smooth spring", "Drawer open, Arabic"],
  ["Motion/Drawer/Out · RTL", "Slide out to the left", "250 ms", "Smooth spring", "Drawer close, Arabic"],
  ["Motion/Sheet/In", "Slide up from the bottom with overshoot", "480 ms", "Light spring (0.1)", "Bottom sheet, full-screen modal"],
  ["Motion/Sheet/Out", "Slide down", "310 ms", "Smooth spring", "Sheet close"],
  ["Motion/Backdrop/In", "Fade in", "200 ms", "Ease-in-out", "Scrims"],
  ["Motion/Backdrop/Out", "Fade out", "130 ms", "Ease-in-out", "Scrims"],
  ["Motion/Tooltip/In", "Fade + 4 px rise", "200 ms", "Ease-out + spring", "Tooltips"],
  ["Motion/Toast/In", "Fade + 16 px rise", "300 ms", "Smooth spring", "Toasts and snackbars"],
  ["Motion/Toast/Out", "Fade out", "200 ms", "Ease-in-out", "Toast dismiss"],
  ["Motion/Chevron/Turn", "Rotate 0 → 180°", "350 ms", "Smooth spring", "Accordion and dropdown chevrons"],
  ["Motion/Press", "Scale 100 → 97% (--motion-press-scale)", "100 ms", "Smooth spring", "Every button-like control"],
  ["Motion/Popover/In", "Fade + scale 95 → 100% from the trigger", "200 ms", "Smooth spring", "Popovers, menus, notifications"],
  ["Motion/Popover/Out", "Fade + scale 100 → 97%", "150 ms", "Ease-exit", "Popover and menu close"],
  ["Motion/Indicator/Slide", "Active fill slides to the new item", "320 ms", "Spring (bounce 0.2) · --ease-spring", "Sidebar, tabs, segments"],
  ["Motion/List/Rise", "Fade + 6 px rise, 50 ms stagger", "300 ms", "Smooth spring", "Menu rows, page content, drawer items"],
  ["Motion/Icon/Bounce", "Scale 100 → 115 → 100%", "350 ms", "Spring (bounce 0.2)", "Tab bar icon on pick"],
  ["Motion/Reduced/In", "Fade only", "200 ms", "Ease-in-out", "Any entrance when reduce motion is on"],
];

const reduce = [
  ["Movement", "Slides, scales and springs become a fade."],
  ["Timing", "200 ms ease-in-out for everything."],
  ["Loops", "Spinners and shimmer stop; show static progress."],
  ["Never", "Remove the feedback itself — only the movement."],
];

function renderMotion(root) {
  motion.forEach(([figma, duration, ease, use]) => {
    const row = el("div", "motion-row");
    const track = el("div", "track");
    const dot = el("span", "dot");
    dot.style.transition = `transform var(${duration}) var(${ease}), opacity var(--motion-fast) var(--ease-out)`;
    track.append(dot);
    row.append(el("span", "tok", figma), el("span", "mono mono-strong", value(duration)), track, el("span", "use", `${duration} · ${use}`));
    root.append(row);
  });
}

function renderCurves(root) {
  curves.forEach(([title, spec, body]) => {
    const card = el("div", "rule");
    card.append(el("strong", "", title), el("span", "tok", spec), el("span", "use", body));
    root.append(card);
  });
}

function renderAnimations(root) {
  const head = el("div", "anim-row table-head");
  ["Style", "What it does", "Time", "Curve", "Use for"].forEach((label) => head.append(el("span", "", label)));
  root.append(head);
  animations.forEach(([style, what, time, curve, use]) => {
    const row = el("div", "anim-row");
    row.append(el("span", "tok", style), el("span", "", what), el("span", "mono mono-strong", time), el("span", "use", curve), el("span", "use", use));
    root.append(row);
  });
}

const page = (id) => document.querySelector(`[data-page="${id}"]`);
const slot = (id, hook) => page(id).querySelector(hook);

renderShadows(slot("shadows", "[data-shadows]"));
renderMotion(slot("motion", "[data-motion]"));
renderCurves(slot("motion", "[data-curves]"));
renderAnimations(slot("motion", "[data-anim]"));
renderNotes(slot("motion", "[data-reduce]"), reduce);

document.querySelectorAll("[data-rules]").forEach((root) => renderRules(root, rules[root.dataset.rules]));

slot("motion", "[data-play]").addEventListener("click", () => {
  const rows = page("motion").querySelectorAll(".motion-row");
  rows.forEach((row) => row.classList.remove("is-on"));
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      rows.forEach((row) => row.classList.add("is-on"));
    });
  });
});
