/* Colors and Color roles docs pages. Load after studio.js.
   TOKENS lists every Figma Color variable. Colours are read live from foundations.css;
   the hex values here are used only for the ones that live in artwork files and have no CSS variable. */
(function () {
  const studio = window.halaStudio;
  if (!studio || !document.querySelector('[data-page="colors"]')) return;
  const { build, el, codeBlock, table, section, access, arabic, panel, doDont, lightReset, FIGMA_FILE, REPO } = studio;
  const group = (options) => window.createButtonGroup(options);
  const scroll = document.querySelector(".docs-scroll");

  /* Figma variable, CSS variable, points to (Light), points to (Dark, when different), Light, Dark (when different), use */
  const TOKENS = [
    ["background/primary", "--background-primary", "neutral/50", "neutral/900", "#ffffff", "#171717", "Cards, modals"],
    ["text/primary", "--text-primary", "ink/900", "neutral/50", "#0c1f1a", "#ffffff", "Headings, body"],
    ["text/secondary", "--text-secondary", "ink/600", "neutral/200", "#4a615a", "#e5e5e5", "Descriptions"],
    ["border/default", "--border-default", "neutral/150", "neutral/500", "#e1e8e5", "#737373", "Card edges"],
    ["success", "--success", "green/550", "success/400", "#0b8f6e", "#4ade80", "Settled, done"],
    ["warning", "--warning", "warning/600", "warning/400", "#b45309", "#fbbf24", "Pending"],
    ["error", "--error", "error/550", "error/400", "#e02424", "#ff7171", "Errors, declined"],
    ["border/button", "--border-button", "neutral/250", "neutral/500", "#d7e0dc", "#737373", "Outline buttons"],
    ["border/quiet", "--border-quiet", "neutral/150-soft", "neutral/800", "#eef2f0", "#262626", "Dividers"],
    ["border/strong", "--border-strong", "canvas/350", "neutral/50", "#c9d4d0", "#ffffff", "Table header"],
    ["info", "--info", "info/550", "info/400", "#2f5bd3", "#60a5fa", "Information"],
    ["background/inverse", "--background-inverse", "ink/900", "neutral/100", "#0c1f1a", "#f5f5f5", "Tooltips, ink buttons"],
    ["background/canvas", "--background-canvas", "canvas/100", "neutral/950", "#eef3f1", "#000000", "Page background behind white cards"],
    ["scheduled", "--scheduled", "scheduled/500", "", "#6d4cd3", "", "Scheduled"],
    ["text/disabled", "--text-disabled", "neutral/disabled", "neutral/500", "#9aaca6", "#737373", "Disabled text"],
    ["text/tertiary", "--text-tertiary", "ink/600", "ink/200", "#4a615a", "#a9b8b3", "Captions, meta"],
    ["text/label", "--text-label", "ink/450", "neutral/400", "#5c736c", "#a3a3a3", "Section labels"],
    ["background/subtle", "--background-subtle", "canvas/50", "neutral/800", "#f4f7f6", "#262626", "Grey container inside a card"],
    ["background/sunken", "--background-sunken", "canvas/25", "", "#f7faf9", "#232323", "Cards on a white page, tracks, wells"],
    ["background/hover", "--background-hover", "canvas/25", "neutral/800", "#f7faf9", "#262626", "Row hover"],
    ["border/input", "--border-input", "neutral/300", "neutral/500", "#d9d9d9", "#737373", "Text fields"],
    ["danger", "--danger", "error/650", "error/400", "#c81e1e", "#ff7171", "Destructive"],
    ["count", "--count", "error/550", "", "#e02424", "", "Unread counts"],
    ["chart/1", "--chart-1", "green/550", "green/400", "#0b8f6e", "#40b39a", "Main series"],
    ["chart/2", "--chart-2", "info/300", "", "#7fa2ff", "", "Comparison"],
    ["chart/3", "--chart-3", "warning/350", "", "#f5b94a", "", "Third"],
    ["chart/4", "--chart-4", "scheduled/300", "", "#a78bfa", "", "Fourth"],
    ["chart/grid", "--chart-grid", "neutral/150-soft", "neutral/800", "#eef2f0", "#262626", "Grid lines"],
    ["text/on-action", "--text-on-action", "", "", "#ffffff", "", "Text and icons on the green button"],
    ["text/on-inverse", "--text-on-inverse", "", "", "#ffffff", "#171717", "Text on ink buttons and tooltips, and check marks"],
    ["background/inverse-hover", "--background-inverse-hover", "", "", "#1d332d", "#e5e5e5", "Ink button hover and pressed"],
    ["background/pressed", "--background-pressed", "", "", "#e9efec", "#333333", "Pressed secondary, quiet and ghost"],
    ["border/control-hover", "--border-control-hover", "", "", "#c3d0cb", "#a3a3a3", "Secondary button hover border"],
    ["action/soft-hover", "--action-soft-hover", "", "", "#d3f0e5", "#22493c", "Tonal button hover"],
    ["action/soft-pressed", "--action-soft-pressed", "", "", "#c2e8da", "#2a5848", "Tonal button pressed"],
    ["error/soft", "--error-soft", "", "", "#fdecec", "#4a1a1f", "Destructive button background"],
    ["error/soft-hover", "--error-soft-hover", "", "", "#fbdcdc", "#5a1f25", "Destructive button hover"],
    ["error/soft-pressed", "--error-soft-pressed", "", "", "#f8caca", "#6b242b", "Destructive button pressed"],
    ["background/selected", "--background-selected", "green/25", "", "#f3fbf8", "#1a3a30", "Selected row in menus and lists"],
    ["background/disabled", "--background-disabled", "", "", "#eef2f0", "#2a2a2a", "Disabled buttons, chips and tiles"],
    ["action/ghost-text", "--action-ghost-text", "green/800", "green/300", "#0e7c62", "#9dd3c2", "Ghost and text button label"],
    ["control/border", "--control-border", "", "", "#7c8984", "#7c8984", "Checkbox and radio border, off"],
    ["control/on-pressed", "--control-on-pressed", "", "", "#086a51", "#4fbf9e", "Checked control while pressed"],
    ["control/track-pressed", "--control-track-pressed", "", "", "#bfc9c5", "#4a4f4d", "Toggle track while pressed, off"],
    ["error/track", "--error-track", "", "", "#f3c4c4", "#5a2a2e", "Toggle track in error, off"],
    ["control/track-hover", "--control-track-hover", "", "", "#c9d4d0", "#5a5a5a", "Toggle track on hover, off"],
    ["control/knob", "--control-knob", "", "", "#ffffff", "#f2f2f2", "Toggle knob, stays light in both modes"],
    ["status/success/tint", "--status-success-tint", "", "", "#e3f6ef", "#10302a", "Soft background"],
    ["status/success/text", "--status-success-text", "", "", "#0b4f3e", "#7fe0c0", "Text on the tint"],
    ["status/success/border", "--status-success-border", "", "", "#bfe6d6", "#1f4a3f", "Outline on the tint"],
    ["status/success/on-inverse", "--status-success-on-inverse", "", "green/700", "#5ee0b5", "#0a7559", "Icon and action in a snackbar"],
    ["status/warning/tint", "--status-warning-tint", "", "", "#fff4e0", "#3a2a12", "Soft background"],
    ["status/warning/text", "--status-warning-text", "", "", "#7a4508", "#f5c46b", "Text on the tint"],
    ["status/warning/border", "--status-warning-border", "", "", "#f5d9a8", "#5a4220", "Outline on the tint"],
    ["status/processing/fg", "--status-processing-fg", "", "", "#0e7c62", "#5ec9a6", "Icon and dot on a card"],
    ["status/processing/tint", "--status-processing-tint", "", "", "#e6f4f1", "#12302b", "Soft background"],
    ["status/processing/border", "--status-processing-border", "", "", "#bfe0d8", "#1f4a42", "Outline on the tint"],
    ["status/scheduled/tint", "--status-scheduled-tint", "", "", "#f0ecff", "#26203f", "Soft background"],
    ["status/scheduled/text", "--status-scheduled-text", "", "", "#3f2a8c", "#c4b5fd", "Text on the tint"],
    ["status/scheduled/border", "--status-scheduled-border", "", "", "#d8cefa", "#3e3366", "Outline on the tint"],
    ["status/error/tint", "--status-error-tint", "", "", "#fdecec", "#3a1a1d", "Soft background"],
    ["status/error/text", "--status-error-text", "", "", "#8a1414", "#f7a1a1", "Text on the tint"],
    ["status/error/border", "--status-error-border", "", "", "#f3c4c4", "#5a2a2e", "Outline on the tint"],
    ["status/info/tint", "--status-info-tint", "", "", "#e8f0ff", "#18233f", "Soft background"],
    ["status/info/text", "--status-info-text", "", "", "#1e3a8a", "#a9c1ff", "Text on the tint"],
    ["status/info/border", "--status-info-border", "", "", "#c9d7fb", "#2c3a66", "Outline on the tint"],
    ["status/neutral/text", "--status-neutral-text", "", "", "#2e403b", "#d0d6d4", "Text on the tint"],
    ["status/neutral/border", "--status-neutral-border", "", "", "#dde4e1", "#3a3f3d", "Outline on the tint"],
    ["status/expired/fg", "--status-expired-fg", "", "", "#9a6a6a", "#c79a9a", "Icon and dot on a card"],
    ["status/expired/solid", "--status-expired-solid", "", "", "#8a5a5a", "", "Filled badge or dot, white text"],
    ["status/expired/tint", "--status-expired-tint", "", "", "#f7efef", "#33262a", "Soft background"],
    ["status/expired/text", "--status-expired-text", "", "", "#6b3a3a", "#e3c1c1", "Text on the tint"],
    ["status/expired/border", "--status-expired-border", "", "", "#e8d5d5", "#4a3639", "Outline on the tint"],
    ["status/online", "--status-online", "", "", "#0fa37f", "#2bc59b", "Online presence dot"],
    ["status/warning/solid", "--status-warning-solid", "", "", "#b45309", "#a84d08", "Filled badge or dot, white text"],
    ["status/processing/solid", "--status-processing-solid", "", "", "#0e7c62", "", "Filled badge or dot, white text"],
    ["status/neutral/solid", "--status-neutral-solid", "", "", "#4a5a55", "#4a5250", "Filled badge or dot, white text"],
    ["status/draft/solid", "--status-draft-solid", "", "", "#5e7770", "#56625e", "Filled badge or dot, white text"],
    ["input/border-hover", "--input-border-hover", "", "", "#a9b5b0", "#6e7a76", "Field border on hover"],
    ["input/border-muted", "--input-border-muted", "", "", "#e6ece9", "#2e3331", "Disabled and read-only field border"],
    ["input/border-quiet", "--input-border-quiet", "", "", "#b9c8c2", "#5a6662", "Rule ticks and checks, off"],
    ["input/divider", "--input-divider", "", "", "#e6e6e6", "#333333", "Divider inside a field (prefix)"],
    ["text/placeholder", "--text-placeholder", "", "", "#6b6b6b", "#9a9a9a", "Label sitting inside an empty field"],
    ["text/hint", "--text-hint", "", "", "#5c5c5c", "#a3a3a3", "Helper line under a field"],
    ["input/bg-disabled", "--input-bg-disabled", "", "", "#f4f6f5", "#222624", "Disabled field background"],
    ["input/bg-readonly", "--input-bg-readonly", "", "", "#fafcfb", "#1c1f1e", "Read-only field background"],
    ["input/bg-error", "--input-bg-error", "", "", "#fffbfb", "#2a1a1c", "Field background in error"],
    ["input/bg-success", "--input-bg-success", "", "", "#f0faf6", "#12261f", "Field and OTP background on success"],
    ["status/success/solid", "--status-success-solid", "green/550", "", "#0b8f6e", "", "Filled badge or dot, white text"],
    ["status/info/solid", "--status-info-solid", "info/550", "", "#2f5bd3", "", "Filled badge or dot, white text"],
    ["status/error/solid", "--status-error-solid", "error/550", "", "#e02424", "", "Filled badge or dot, white text"],
    ["status/success/strong", "--status-success-strong", "green/700", "", "#0a7559", "", "Darker fill for emphasis"],
    ["status/info/strong", "--status-info-strong", "info/550", "", "#2f5bd3", "", "Fill for emphasis"],
    ["status/warning/strong", "--status-warning-strong", "warning/600", "", "#b45309", "", "Fill for emphasis"],
    ["status/error/strong", "--status-error-strong", "error/650", "", "#c81e1e", "", "Darker fill for emphasis"],
    ["status/warning/on-inverse", "--status-warning-on-inverse", "warning/350", "warning/600", "#f5b94a", "#b45309", "Warning icon on an ink surface"],
    ["border/tint", "--border-tint", "", "neutral/900", "#dde6e2", "#171717", "Soft edge on tinted containers"],
    ["border/on-inverse", "--border-on-inverse", "", "", "#ffffff1f", "#0c1f1a1f", "Divider on ink surfaces"],
    ["border/danger", "--border-danger", "", "status/error/border", "#f3c6c7", "#5a2a2e", "Error edge on fields and destructive controls"],
    ["overlay/scrim-modal", "--overlay-scrim-modal", "", "", "#0c1f1a73", "#00000099", "Behind a modal"],
    ["overlay/scrim-drawer", "--overlay-scrim-drawer", "", "", "#0c1f1a38", "#00000066", "Behind a drawer"],
    ["overlay/scrim-sheet", "--overlay-scrim-sheet", "", "", "#0c1f1a6b", "#0000008c", "Behind a bottom sheet"],
    ["text/selected", "--text-selected", "green/700", "green/300", "#0a7559", "#9dd3c2", "Selected and applied controls"],
    ["overlay/scrim-command", "--overlay-scrim-command", "", "", "#0c1f1a59", "#00000080", "Behind the command menu"],
    ["card/purchase/start", "", "card/gradient-1", "", "#0f3d33", "", ""],
    ["card/purchase/mid", "", "green/700", "", "#0a7559", "", ""],
    ["card/purchase/end", "", "card/gradient-3", "", "#2c957a", "", ""],
    ["card/purchase/text", "--card-purchase-text", "neutral/50", "", "#ffffff", "", "White on purchase art: 5.7:1 at the PAN"],
    ["card/purchase/accent", "", "green/300", "", "#9dd3c2", "", "Accent marks on purchase card art."],
    ["card/corporate/start", "", "card/ink-1", "", "#1a1a1a", "", ""],
    ["card/corporate/end", "", "card/ink-2", "", "#3a4a45", "", ""],
    ["card/corporate/text", "--card-corporate-text", "neutral/50", "", "#ffffff", "", "Text on corporate card art."],
    ["card/corporate/accent", "", "card/cash-1", "", "#7acb52", "", "Lime product line on ink"],
    ["card/platinum/start", "", "card/metal-1", "", "#c9d6e8", "", ""],
    ["card/platinum/end", "", "card/metal-2", "", "#9fb4d3", "", ""],
    ["card/platinum/text", "--card-platinum-text", "ink/900", "", "#0c1f1a", "", "Ink on metal: 8.1:1"],
    ["card/platinum/accent", "", "ink/600", "", "#4a615a", "", "Accent marks on platinum card art."],
    ["card/expense/start", "", "card/expense-1", "", "#1d8f55", "", ""],
    ["card/expense/mid", "", "card/expense-2", "", "#3db06a", "", ""],
    ["card/expense/end", "", "card/expense-3", "", "#7acb6a", "", ""],
    ["card/expense/weave", "", "card/expense-weave", "", "#ffffff12", "", ""],
    ["card/expense/text", "--card-expense-text", "ink/900", "", "#0c1f1a", "", "Ink, not white: white is 2.8:1 on this green"],
    ["card/cash/start", "", "card/cash-1", "", "#7acb52", "", ""],
    ["card/cash/mid", "", "card/cash-2", "", "#5db43f", "", ""],
    ["card/cash/end", "", "card/cash-3", "", "#479a31", "", ""],
    ["card/cash/text", "--card-cash-text", "ink/900", "", "#0c1f1a", "", "Ink on mada green: 6.6:1"],
    ["card/sdb/start", "", "card/sdb-1", "", "#12284d", "", ""],
    ["card/sdb/end", "", "card/sdb-2", "", "#0e1f3d", "", ""],
    ["card/sdb/wave-1", "", "card/sdb-3", "", "#16305a", "", ""],
    ["card/sdb/wave-2", "", "card/sdb-4", "", "#1b8fa6", "", ""],
    ["card/sdb/wave-3", "", "card/sdb-5", "", "#2a9d84", "", ""],
    ["card/sdb/text", "--card-sdb-text", "neutral/50", "", "#ffffff", "", "Keep the PAN off the teal wave (white is 3.8:1 there)"],
    ["card/hurr/sadu/start", "", "card/sadu-1", "", "#2a221b", "", ""],
    ["card/hurr/sadu/end", "", "card/sadu-2", "", "#14100c", "", ""],
    ["card/hurr/sadu/band", "", "card/sadu-3", "", "#35271c", "", ""],
    ["card/hurr/sadu/motif", "", "card/asiri-red", "", "#b5412d", "", ""],
    ["card/hurr/foil", "", "card/hurr-gold", "", "#c8a46a", "", ""],
    ["card/hurr/sadu/text", "--card-hurr-sadu-text", "card/sadu-ink", "", "#efe3cb", "", "Text on Sadu card art."],
    ["card/hurr/najdi/start", "", "card/najdi-1", "", "#93523a", "", ""],
    ["card/hurr/najdi/end", "", "card/najdi-2", "", "#6a3221", "", ""],
    ["card/hurr/najdi/parapet", "", "card/najdi-3", "", "#4a2216", "", ""],
    ["card/hurr/najdi/foil", "", "card/najdi-foil", "", "#e9c98e", "", ""],
    ["card/hurr/najdi/text", "--card-hurr-najdi-text", "card/najdi-ink", "", "#f6e4d2", "", "Text on Najdi card art."],
    ["card/hurr/nafud/sky-1", "", "card/nafud-1", "", "#f3e6ca", "", ""],
    ["card/hurr/nafud/sky-2", "", "card/nafud-2", "", "#e7d2a6", "", ""],
    ["card/hurr/nafud/dune-1", "", "card/nafud-3", "", "#ddbe84", "", ""],
    ["card/hurr/nafud/dune-2", "", "card/nafud-4", "", "#c99f5f", "", ""],
    ["card/hurr/nafud/dune-3", "", "card/nafud-5", "", "#a97c43", "", ""],
    ["card/hurr/nafud/sun", "", "card/nafud-sun", "", "#fbf1dc", "", ""],
    ["card/hurr/nafud/foil", "", "card/nafud-foil", "", "#7a5c36", "", ""],
    ["card/hurr/nafud/text", "--card-hurr-nafud-text", "card/nafud-ink", "", "#3a2b18", "", "Keep the PAN on the mid dune (5.6:1), not the bottom one"],
    ["card/hurr/asiri/bg", "", "card/asiri-bg", "", "#f1e8d8", "", ""],
    ["card/hurr/asiri/red", "", "card/asiri-red", "", "#b5412d", "", ""],
    ["card/hurr/asiri/green", "", "card/asiri-green", "", "#2f7a57", "", ""],
    ["card/hurr/asiri/ochre", "", "card/asiri-ochre", "", "#d9a23a", "", ""],
    ["card/hurr/asiri/blue", "", "card/asiri-blue", "", "#2d5a86", "", ""],
    ["card/hurr/asiri/foil", "", "card/asiri-red", "", "#b5412d", "", ""],
    ["card/hurr/asiri/text", "--card-hurr-asiri-text", "card/asiri-ink", "", "#241b12", "", "Text on Asiri card art."],
    ["card/on-dark", "--card-on-dark", "neutral/50", "", "#ffffff", "", "Default text on dark card art"],
    ["card/on-light", "--card-on-light", "ink/900", "", "#0c1f1a", "", "Text on light art (metal, cash, expense, Nafud, Asiri)"],
    ["card/chip-1", "", "neutral/300", "", "#d9d9d9", "", "EMV chip"],
    ["card/chip-2", "", "neutral/400", "", "#a3a3a3", "", "EMV chip shade"],
    ["avatar/tint-1", "--avatar-tint-1", "status/warning/tint", "", "#fff4e0", "#3a2a12", "Background of initials 1"],
    ["avatar/text-1", "--avatar-text-1", "status/warning/text", "", "#7a4508", "#f5c46b", "Initials on tint 1"],
    ["avatar/tint-2", "--avatar-tint-2", "status/scheduled/tint", "", "#f0ecff", "#26203f", "Background of initials 2"],
    ["avatar/text-2", "--avatar-text-2", "status/scheduled/text", "", "#3f2a8c", "#c4b5fd", "Initials on tint 2"],
    ["avatar/tint-3", "--avatar-tint-3", "status/success/tint", "", "#e3f6ef", "#10302a", "Background of initials 3"],
    ["avatar/text-3", "--avatar-text-3", "status/success/text", "", "#0b4f3e", "#7fe0c0", "Initials on tint 3"],
    ["avatar/tint-4", "--avatar-tint-4", "status/info/tint", "", "#e8f0ff", "#18233f", "Background of initials 4"],
    ["avatar/text-4", "--avatar-text-4", "status/info/text", "", "#1e3a8a", "#a9c1ff", "Initials on tint 4"],
    ["avatar/tint-5", "--avatar-tint-5", "neutral/150", "neutral/800", "#e1e8e5", "#262626", "Background of initials 5"],
    ["avatar/text-5", "--avatar-text-5", "text/secondary", "", "#4a615a", "#e5e5e5", "Initials on tint 5"],
    ["status/frozen/tint", "--status-frozen-tint", "status/info/tint", "", "#e8f0ff", "#18233f", "Soft background"],
    ["status/frozen/text", "--status-frozen-text", "status/info/text", "", "#1e3a8a", "#a9c1ff", "Text on the tint"],
    ["status/frozen/border", "--status-frozen-border", "status/info/border", "", "#c9d7fb", "#2c3a66", "Outline on the tint"],
    ["chart/bar-default", "--chart-bar-default", "green/300", "green/800", "#9dd3c2", "#0e7c62", "Bars in a period"],
    ["chart/bar-current", "", "green/550", "green/400", "#0b8f6e", "#40b39a", "Today, the current period"],
    ["chart/bar-muted", "--chart-bar-muted", "neutral/150", "neutral/800", "#e1e8e5", "#262626", "Empty or out of range bars"],
    ["chart/average", "--chart-average", "ink/450", "ink/200", "#5c736c", "#a9b8b3", "Dashed average line, Other in a share bar"],
    ["skeleton/base", "--skeleton-base", "neutral/150", "neutral/800", "#e1e8e5", "#262626", "Loading bones"],
    ["tile/neutral", "--tile-neutral", "background/sunken", "neutral/800", "#f7faf9", "#262626", "Neutral icon tile"],
    ["action/primary", "--action-primary", "green/550", "green/400", "#0b8f6e", "#40b39a", "Checked controls, progress"],
    ["action/soft", "--action-soft", "green/100", "", "#e3f6ef", "#1a3a30", "Tonal button and icon button"],
    ["qr/surface", "--qr-surface", "neutral/50", "ink/900", "#ffffff", "#0c1f1a", "QR tile and logo pad"],
    ["qr/module", "--qr-module", "ink/900", "neutral/50", "#0c1f1a", "#ffffff", "QR dots"],
    ["qr/eye", "--qr-eye", "green/550", "green/400", "#0b8f6e", "#40b39a", "Rings of the three eyes"],
    ["qr/eye-centre", "--qr-eye-centre", "ink/900", "green/400", "#0c1f1a", "#40b39a", "Centre of the three eyes"],
    ["glass/fill", "--glass-fill", "alpha/white-8", "", "#ffffff14", "", "Clear glass over media"],
    ["glass/fill-strong", "--glass-fill-strong", "alpha/white-85", "alpha/neutral-900-85", "#ffffffd9", "#171717d9", "Glass control and tab bar"],
    ["glass/stroke", "--glass-stroke", "alpha/ink-900-8", "alpha/white-8", "#0c1f1a14", "#ffffff14", "Edge of a glass control"],
    ["glass/highlight", "--glass-highlight", "alpha/white-85", "alpha/white-12", "#ffffffd9", "#ffffff1f", "Light along the top edge"],
    ["glass/hover", "--glass-hover", "alpha/ink-900-8", "alpha/white-8", "#0c1f1a14", "#ffffff14", "Hover on glass"],
    ["glass/pressed", "--glass-pressed", "alpha/ink-900-14", "alpha/white-12", "#0c1f1a24", "#ffffff1f", "Pressed on glass"],
    ["glass/selected-pill", "--glass-selected-pill", "green/100", "", "#e3f6ef", "#1a3a30", "Selected tab"],
    ["glass/selected-pill-pressed", "--glass-selected-pill-pressed", "", "", "#c2e8da", "#2a5848", "Selected tab, pressed"],
    ["glass/media-fill", "--glass-media-fill", "alpha/black-55", "", "#0000008c", "", "Control on a photo or video"],
    ["glass/on-media-text", "--glass-on-media-text", "neutral/50", "", "#ffffff", "", "Text and icon on media"],
    ["glass/scroll-edge-start", "--glass-scroll-edge-start", "alpha/canvas-100-90", "alpha/neutral-950-90", "#eef3f1e5", "#000000e5", "Top bar fade, start"],
    ["glass/scroll-edge-end", "--glass-scroll-edge-end", "alpha/canvas-100-0", "alpha/neutral-950-0", "#eef3f100", "#00000000", "Top bar fade, end"],
    ["glass/edge-tint", "--glass-edge-tint", "alpha/canvas-100-55", "alpha/neutral-950-50", "#eef3f18c", "#00000080", "Top of the edge blur"],
    ["glass/control-shadow", "", "alpha/ink-900-10", "alpha/black-40", "#0c1f1a1a", "#00000066", "Shadow under a glass control"],
    ["glass/art-objects", "--glass-art-objects", "", "", "#0ffcc84a", "#03a07d4a", "Soft shapes behind glass"],
    ["status/processing/text", "--status-processing-text", "", "", "#0e7c62", "#5ec9a6", "Text on the tint"],
    ["card/visa-blue", "", "card/visa-blue", "", "#1434cb", "", "Visa Blue from the Visa brand kit. Only for the Visa product"],
    ["glass/bar-tint", "", "alpha/white-30", "alpha/neutral-950-30", "#ffffff4d", "#0000004d", "Tint of the glass tab bar"],
  ].map(([name, css, from, fromDark, light, dark, use]) => ({ name, css, from: from || "", fromDark: fromDark || from || "", light, dark: dark || light, use }));

  const PRIMITIVES = [
    ["green/500", "--brand-500", "#009a78", "Logo, app icon"],
    ["green/550", "--brand-600", "#0b8f6e", "Selected, checkboxes"],
    ["green/700", "--brand-700", "#0a7559", "Pressed primary"],
    ["green/800", "--brand-800", "#0e7c62", "Links, tertiary"],
    ["green/300", "--brand-300", "#9dd3c2", "Chart fills"],
    ["green/100", "--brand-100", "#e3f6ef", "Success tint, chips"],
    ["green/25", "--brand-50", "#f3fbf8", "Soft highlight"],
  ].map(([name, css, hex, use]) => ({ name, css, from: "", fromDark: "", light: hex, dark: hex, use }));

  const byName = new Map([...PRIMITIVES, ...TOKENS].map((token) => [token.name, token]));
  const pick = (...names) => names.map((name) => byName.get(name));
  const like = (pattern) => TOKENS.filter((token) => pattern.test(token.name));

  /* ---------- Reading and measuring colours ---------- */

  const probes = {};
  function probe(mode) {
    if (!probes[mode]) {
      const node = el("span", mode === "light" ? "studio-light" : "");
      node.dataset.theme = mode;
      node.hidden = true;
      document.body.append(node);
      probes[mode] = node;
    }
    return getComputedStyle(probes[mode]);
  }

  function parse(text) {
    const value = text.trim();
    if (value.startsWith("#")) {
      const hex = value.length <= 5 ? [...value.slice(1)].map((char) => char + char).join("") : value.slice(1);
      const part = (at) => parseInt(hex.slice(at, at + 2), 16);
      return { r: part(0), g: part(2), b: part(4), a: hex.length === 8 ? part(6) / 255 : 1 };
    }
    const [r, g, b, a = 1] = (value.match(/[\d.]+/g) || [0, 0, 0]).map(Number);
    return { r, g, b, a };
  }

  const colourOf = (token, mode) => parse((token.css && probe(mode).getPropertyValue(token.css)) || token[mode]);
  const hexOf = ({ r, g, b }) => `#${[r, g, b].map((part) => part.toString(16).padStart(2, "0")).join("")}`.toUpperCase();
  const label = (colour) => (colour.a < 1 ? `${hexOf(colour)} · ${Math.round(colour.a * 100)}%` : hexOf(colour));
  const copyable = (colour) => (colour.a < 1 ? `rgba(${colour.r}, ${colour.g}, ${colour.b}, ${Number(colour.a.toFixed(2))})` : hexOf(colour));

  function luminance({ r, g, b }) {
    const [x, y, z] = [r, g, b].map((part) => part / 255).map((part) => (part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4));
    return 0.2126 * x + 0.7152 * y + 0.0722 * z;
  }

  function contrast(one, two) {
    const [high, low] = [luminance(one), luminance(two)].sort((a, b) => b - a);
    return (high + 0.05) / (low + 0.05);
  }

  /* Rounded down, so 4.47 never reads as a pass. */
  const ratioText = (ratio) => `${(Math.floor(ratio * 10) / 10).toFixed(1)}:1`;
  const between = (front, back, mode) => contrast(colourOf(byName.get(front), mode), colourOf(byName.get(back), mode));

  /* ---------- Shared parts ---------- */

  const live = el("span", "cl-live");
  live.setAttribute("role", "status");
  document.querySelector('[data-page="colors"]').append(live);

  function copy(text, target) {
    const done = (message) => {
      live.textContent = `${message} ${text}`;
      if (!target) return;
      clearTimeout(target.timer);
      if (target.before === undefined) target.before = target.textContent;
      target.textContent = message;
      target.timer = setTimeout(() => {
        target.textContent = target.before;
        target.before = undefined;
      }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => done("Copied"), () => done("Could not copy"));
    else done("Could not copy");
  }

  const themed = (mode, className) => {
    const node = el("div", `${className}${mode === "light" ? " studio-light" : ""}`);
    node.dataset.theme = mode;
    return node;
  };

  const themeSwitch = (value, onChange) => group({
    kind: "segment", size: "sm", label: "Theme", value, onChange,
    options: [{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }],
  });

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

  function choose(host, title, options, value, onChange) {
    const row = el("div", "studio-prop");
    row.append(el("span", "", title), group({ kind: "choice", size: "sm", label: title, options: options.map(([key, text]) => ({ value: key, label: text })), value, onChange }));
    host.append(row);
  }

  /* pairs: [name, front, back, needed] */
  function contrastTable(pairs) {
    const sample = (front, back, mode) => {
      const node = themed(mode, "cl-pair-chip");
      node.style.color = copyable(colourOf(byName.get(front), mode));
      node.style.background = copyable(colourOf(byName.get(back), mode));
      node.textContent = "Aa";
      const cell = el("span", "cl-pair-cell");
      const ratio = between(front, back, mode);
      cell.append(node, el("span", "cl-num", ratioText(ratio)));
      return cell;
    };
    return table(["What", "Colours", "Light", "Dark", "Needs", "Result"], pairs.map(([name, front, back, needed]) => {
      const low = ["light", "dark"].filter((mode) => between(front, back, mode) < needed);
      const result = el("span", low.length ? "studio-bad" : "studio-ok", low.length ? `Low in ${low.map((mode) => mode[0].toUpperCase() + mode.slice(1)).join(" and ")}` : "Passes");
      return [name, { text: `${front} on ${back}`, code: true }, sample(front, back, "light"), sample(front, back, "dark"), `${needed}:1`, result];
    }));
  }

  const camel = (name) => name.split(/[/-]/).map((part, index) => (index ? part[0].toUpperCase() + part.slice(1) : part)).join("");
  const kotlin = (colour) => `Color(0x${Math.round(colour.a * 255).toString(16).padStart(2, "0").toUpperCase()}${hexOf(colour).slice(1)})`;

  /* iOS and Android code for a surface with text on it. */
  function nativeCode(surface, text, sentence) {
    const [back, front] = [byName.get(surface), byName.get(text)];
    const [backName, frontName] = [camel(surface), camel(text)];
    const line = (mode) => `    ${backName} = ${kotlin(colourOf(back, mode))},\n    ${frontName} = ${kotlin(colourOf(front, mode))},`;
    return {
      web: `<!-- Dark mode: set the theme once, every colour follows. -->
<html data-theme="dark">

.panel {
  background: var(${back.css}); /* ${surface} */
  color: var(${front.css}); /* ${text} */
}`,
      ios: `// Assets.xcassets: one Color Set per colour.
// Appearances: Any, Dark
//   ${backName}   Any ${label(colourOf(back, "light"))}   Dark ${label(colourOf(back, "dark"))}
//   ${frontName}   Any ${label(colourOf(front, "light"))}   Dark ${label(colourOf(front, "dark"))}

Text("${sentence}")
    .foregroundStyle(Color(.${frontName}))
    .padding()
    .background(Color(.${backName}), in: .rect(cornerRadius: 12))

// See both themes in Xcode.
#Preview("Dark") {
    ContentView()
        .preferredColorScheme(.dark)
}`,
      android: `@Immutable
data class HalaColors(
    val ${backName}: Color,
    val ${frontName}: Color,
)

private val LightColors = HalaColors(
${line("light")}
)

private val DarkColors = HalaColors(
${line("dark")}
)

val LocalHalaColors = staticCompositionLocalOf { LightColors }

@Composable
fun HalaTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    val colors = if (darkTheme) DarkColors else LightColors
    CompositionLocalProvider(LocalHalaColors provides colors) {
        MaterialTheme(content = content)
    }
}

object HalaTheme {
    val colors: HalaColors
        @Composable
        get() = LocalHalaColors.current
}

@Composable
fun Sample() {
    Text(
        text = "${sentence}",
        color = HalaTheme.colors.${frontName},
        modifier = Modifier
            .background(HalaTheme.colors.${backName}, RoundedCornerShape(12.dp))
            .padding(16.dp),
    )
}`,
    };
  }

  /* A picture of a real row inside a card. */
  const paymentRow = (side) => panel(window.createListItem({ title: "Careem", subtitle: "10:05", leading: { initials: "CA" }, side }));

  const codeNotes = {
    web: "Real variables from styles/foundations.css. The CSS names are listed next to the Figma names in Specs.",
    ios: "Color sets with an Any and a Dark appearance, from Apple's guide Supporting Dark Mode in your interface. Xcode creates the .name symbols from the asset names. The names are the ones we suggest for your app.",
    android: "Follows the Android guide Custom design systems in Compose. Keep dynamic colour off, so brand and status colours stay the same on every phone. HalaTheme is the name we suggest for your app.",
  };

  const startTheme = scroll?.dataset.theme === "dark" ? "dark" : "light";
  const startPlatform = ["ios", "android", "web"].includes(scroll?.dataset.platform) ? scroll.dataset.platform : "ios";

  /* ---------- Colors ---------- */

  const MAIN = [
    ["brand", "Brand", "Logo, primary actions, links, focus and selection.", [...PRIMITIVES, ...pick("action/primary", "action/soft")]],
    ["text", "Text", "Ink at several strengths. Never pure black.", pick("text/primary", "text/secondary", "text/tertiary", "text/label", "text/disabled", "text/selected", "text/on-action", "text/on-inverse")],
    ["surfaces", "Surfaces", "White cards sit on the canvas. Grey containers sit inside cards.", [...like(/^background\//), ...pick("tile/neutral", "skeleton/base")]],
    ["borders", "Borders", "Pick by how strong the edge needs to be.", like(/^border\//)],
    ["status", "Status", "Strong colours for icons and marks. Status only.", pick("success", "warning", "error", "danger", "info", "scheduled", "count", "status/online")],
    ["charts", "Charts", "Green first, then blue, amber and purple.", like(/^chart\//)],
  ];
  const statusRow = (key, title, sub) => [`status-${key}`, title, sub, like(new RegExp(`^status/${key}/`))];
  const DETAIL = [
    ["controls", "Controls", "Hover, pressed and off colours of buttons, checkboxes and toggles.", [...like(/^action\/(soft-|ghost)/), ...like(/^error\//), ...like(/^control\//)]],
    ["fields", "Fields", "Borders, backgrounds and helper text by state.", [...like(/^input\//), ...pick("text/placeholder", "text/hint")]],
    ["avatars", "Avatars", "Decorative pairs for initials. They never mean a status.", like(/^avatar\//)],
    ["glass", "Glass", "The floating bars and controls on iOS.", like(/^glass\//)],
    ["overlays", "Behind overlays", "The veil under modals, drawers and sheets.", like(/^overlay\//)],
    ["qr", "QR code", "Turns over in Dark so the code still scans.", like(/^qr\//)],
  ];
  const STATUS = [
    statusRow("success", "Success", "Settled, verified, done."),
    statusRow("warning", "Warning", "Pending, needs attention."),
    statusRow("error", "Error", "Declined, failed."),
    statusRow("info", "Info", "Neutral news and hints."),
    statusRow("processing", "Processing", "On its way."),
    statusRow("scheduled", "Scheduled", "Will happen later."),
    statusRow("neutral", "Neutral", "Refunded, closed."),
    statusRow("expired", "Expired", "No longer valid."),
    statusRow("frozen", "Frozen", "Frozen card or account."),
    statusRow("draft", "Draft", "Not sent yet."),
  ];
  const cardTokens = like(/^card\//);
  const GROUPS = [...MAIN, ...DETAIL.slice(0, 4)];

  const PAIR = {
    brand: ["action/soft", "text/selected"], text: ["background/primary", "text/primary"], surfaces: ["background/subtle", "text/primary"],
    borders: ["background/primary", "text/secondary"], status: ["status/success/tint", "status/success/text"], charts: ["background/primary", "text/secondary"],
    controls: ["error/soft", "danger"], fields: ["input/bg-error", "text/primary"], avatars: ["avatar/tint-1", "avatar/text-1"], glass: ["glass/selected-pill", "text/selected"],
  };

  const state = { group: "brand", copy: "hex", theme: startTheme, platform: startPlatform };

  // Card colours live in the card pictures. The rest have no CSS variable of their own.
  const noCss = (token) => (token.name.startsWith("card/") ? "In the card picture" : "No CSS variable");

  // A long name breaks after a slash, never inside a word.
  function nameNode(name) {
    const node = el("span", "cl-swatch-name");
    name.split("/").forEach((part, index, all) => {
      node.append(index < all.length - 1 ? `${part}/` : part);
      if (index < all.length - 1) node.append(document.createElement("wbr"));
    });
    return node;
  }

  function swatch(token, mode) {
    const colour = colourOf(token, mode);
    const node = el("button", "cl-swatch");
    node.type = "button";
    const chip = el("span", "cl-swatch-chip");
    chip.style.setProperty("--cl-colour", copyable(colour));
    if (colour.a < 1) chip.dataset.clear = "true";
    else {
      const card = colourOf(byName.get("background/primary"), mode);
      const ink = colourOf(byName.get("text/primary"), mode);
      /* A filled status always carries white words, so it is measured with them. */
      const white = /^status\/.+\/(solid|strong)$/.test(token.name) && colourOf(byName.get("text/on-action"), mode);
      const text = white || (contrast(colour, card) >= contrast(colour, ink) ? card : ink);
      const ratio = el("span", "cl-swatch-ratio", ratioText(contrast(colour, text)));
      ratio.style.color = copyable(text);
      chip.append(ratio);
    }
    const value = el("span", "cl-swatch-hex", label(colour));
    const css = el("span", "cl-swatch-css", token.css || noCss(token));
    if (!token.css) css.dataset.none = "true";
    node.append(chip, nameNode(token.name), css, value, el("span", "cl-swatch-use", token.use));
    node.addEventListener("click", () => {
      const text = { hex: copyable(colour), css: token.css ? `var(${token.css})` : copyable(colour), figma: token.name }[state.copy];
      copy(text, value);
    });
    return node;
  }

  function board(list, mode) {
    const node = themed(mode, "cl-board");
    list.forEach(([, title, sub, tokens]) => {
      const row = el("div", "cl-row");
      const head = el("div", "cl-row-head");
      head.append(el("h3", "", title), el("p", "", sub));
      const grid = el("div", "cl-swatches");
      grid.append(...tokens.map((token) => swatch(token, mode)));
      row.append(head, grid);
      node.append(row);
    });
    return node;
  }

  const GRADIENTS = [
    ["Primary button", "Action/Primary", "--gradient-primary", "One primary per screen."],
    ["Primary button, hover", "Action/Hover", "--gradient-primary-hover", "Web only."],
    ["Primary button, pressed", "Action/Pressed", "--gradient-primary-pressed", "While the finger is down."],
    ["Card · emerald", "Gradient/Card", "--gradient-card", "Purchase card art."],
    ["Card · ink", "Gradient/Card-ink", "--gradient-card-ink", "Corporate card art."],
    ["Card · metal", "Gradient/Card-metal", "--gradient-card-metal", "Platinum card art."],
    ["Haze", "Gradient/Haze", "--gradient-haze", "Onboarding and sign-in background."],
    ["Approved banner", "Gradient/Approved", "--gradient-approved", "Verified company card (KYB)."],
  ];

  const CARDS = [
    ["purchase", "card/purchase/", "Emerald, white text"],
    ["corporate", "card/corporate/", "Ink, lime product line"],
    ["platinum", "card/platinum/", "Metal, ink text"],
    ["expense", "card/expense/", "Green weave, ink text"],
    ["cash", "card/cash/", "mada green, ink text"],
    ["sdb", "card/sdb/", "Navy with teal waves"],
    ["hurr-sadu", "card/hurr/sadu/", "Matte charcoal, gold foil"],
    ["hurr-najdi", "card/hurr/najdi/", "Clay, parapet band"],
    ["hurr-nafud", "card/hurr/nafud/", "Sand dunes, ink text"],
    ["hurr-asiri", "card/hurr/asiri/", "Cream, painted column"],
  ];

  function cardArt() {
    const list = el("div", "cl-cards");
    CARDS.forEach(([product, prefix, sub]) => {
      const row = el("div", "cl-card");
      const copyNode = el("div", "cl-card-copy");
      const dots = el("div", "cl-dots");
      cardTokens.filter((token) => token.name.startsWith(prefix)).forEach((token) => {
        const colour = colourOf(token, "light");
        const dot = el("button", "cl-dot");
        dot.type = "button";
        dot.style.setProperty("--cl-colour", copyable(colour));
        const value = el("span", "cl-num", label(colour));
        dot.append(el("i"), el("span", "", token.name.slice(prefix.length)), value);
        dot.addEventListener("click", () => copy(state.copy === "figma" ? token.name : state.copy === "css" && token.css ? `var(${token.css})` : copyable(colour), value));
        dots.append(dot);
      });
      copyNode.append(el("h3", "", window.PAYMENT_CARD_PRODUCTS[product].name), el("p", "", sub), el("code", "", `${prefix}*`), dots);
      row.append(window.createCardMini({ product, size: "l" }), copyNode);
      list.append(row);
    });
    return list;
  }

  function gradients() {
    const list = el("div", "cl-cards");
    GRADIENTS.forEach(([title, figma, css, use]) => {
      const row = el("div", "cl-card");
      const chip = el("span", "cl-grad");
      chip.style.background = `var(${css})`;
      const copyNode = el("div", "cl-card-copy");
      const names = el("button", "cl-copy", css);
      names.type = "button";
      names.addEventListener("click", () => copy(`var(${css})`, names));
      copyNode.append(el("h3", "", title), el("p", "", use), el("code", "", figma), names);
      row.append(chip, copyNode);
      list.append(row);
    });
    return list;
  }

  build({
    page: "colors",
    group: ["Foundations", "#colors"],
    title: "Colors",
    updated: "24 Dec 2026",
    lede: "Hala green is for the brand and primary actions only. Ink carries text, surfaces stay white and mint grey, and status colours only show status.",
    figma: `${FIGMA_FILE}?node-id=3-3`,
    source: `${REPO}/styles/foundations.css`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(() => nativeCode(...PAIR[state.group], "Balance updated"), codeNotes, state.platform);
      const boards = [];
      const switches = [];

      function setTheme(value) {
        state.theme = value;
        draw();
      }

      function boardSection(title, sub, list) {
        const block = section(title, sub);
        const tools = el("div", "cl-tools");
        const slot = el("div");
        block.append(tools, slot);
        switches.push(tools);
        boards.push([slot, list]);
        return block;
      }

      function drawBoards() {
        boards.forEach(([slot, list]) => slot.replaceChildren(board(list, state.theme)));
        switches.forEach((tools) => tools.replaceChildren(themeSwitch(state.theme, setTheme)));
      }

      function draw(only) {
        api.props.replaceChildren();
        choose(api.props, "Group", GROUPS.map(([key, title]) => [key, title]), state.group, (value) => { state.group = value; draw("stage"); });
        choose(api.props, "Click copies", [["hex", "Hex"], ["css", "CSS variable"], ["figma", "Figma name"]], state.copy, (value) => { state.copy = value; draw("stage"); });
        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(themeSwitch(state.theme, setTheme));
        const chosen = GROUPS.find(([key]) => key === state.group);
        bar.append(el("span", "studio-stage-name", `${chosen[3].length} colours`), tools);
        const stage = themed(state.theme, "cl-stage");
        const grid = el("div", "cl-swatches");
        grid.append(...chosen[3].map((token) => swatch(token, state.theme)));
        stage.append(grid);
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
        if (only !== "stage") drawBoards();
      }

      const main = boardSection("Palette", "The number on each colour is its contrast with the text drawn on it. Click a colour to copy it.", MAIN);
      const dodont = section("Do and don't", "Habits that keep colour meaningful.");
      const bareDot = window.createBadge({ variant: "count", tone: "dot" });
      dodont.append(doDont(
        ["Pair each status with its soft background and its text colour.", paymentRow(window.createBadge({ label: "Declined", tone: "declined", size: "sm", icon: true }))],
        ["Signal an error with colour alone and no words.", paymentRow(bareDot)],
      ), rules([
        [true, "Use action/primary for checked controls, borders and focus."],
        [false, "Use green/500 (Hala green) for text below 18 px. It is for the logo and app icon."],
        [true, "Use text/primary for reading text on the page."],
        [false, "Use text/on-inverse on the page background. It is for ink surfaces."],
      ]));
      panes.overview.append(main, dodont);

      const grads = section("Gradients", "Use sparingly. The button and card gradients are the same in both themes.");
      grads.append(gradients());
      const art = section("Card art", "The colours of the real cards. They never change with the theme. Click a colour to copy it.");
      art.append(cardArt());
      panes.usage.replaceChildren(
        rows("Which colour to pick", "Start from the job, not from the look.", [
          ["Words", "text/primary to read, text/secondary for descriptions, text/tertiary for captions."],
          ["A surface", "background/canvas for the page, background/primary for a card, background/subtle for a container inside a card."],
          ["Something to press", "The Action/Primary gradient for the main button, action/primary for a checked control and focus, action/ghost-text for a text button."],
          ["The chosen item", "background/selected with text/selected."],
          ["A status", "The tint and the text colour of its family. The strong colour alone is for icons and marks."],
        ]),
        rows("A status for a new product", "New products bring new words. They do not bring new colours.", [
          ["Pick by meaning", "Match the status to a family that already means it, such as Success or Warning. Never pick a colour for a product."],
          ["Words", "The badge shows the product's own word. The colour and the icon come from the family."],
          ["A new family", "Only when no meaning fits. The design system owner approves it, with a tint, text, border and solid colour in Light and Dark."],
        ]),
        boardSection("Status parts", "Each status brings its own background, text, border and fill for badges, alerts and rows.", STATUS),
        boardSection("Component colours", "Colours that belong to one kind of component. Reach for the palette first.", DETAIL),
        grads,
        art,
      );

      const code = section("Code", "The colours of the group chosen above, by name, in both themes.");
      code.append(codeTab);
      panes.code.append(code);

      const specs = section("All colours", `${TOKENS.length} Figma variables. The CSS name is not always the Figma name, so both are listed. A ✓ means the code has the Figma value in both themes.`);
      const search = window.createInput({ type: "search", label: "Find a colour", placeholder: "Name, CSS variable or hex", leadingIcon: "search" });
      const field = el("div", "cl-search");
      field.append(search);
      const count = el("p", "studio-sub cl-count");
      count.setAttribute("role", "status");
      const dotted = (colour) => {
        const cell = el("span", "cl-pair-cell");
        const dot = el("i", "cl-spot");
        dot.style.setProperty("--cl-colour", copyable(colour));
        cell.append(dot, el("span", "cl-num", label(colour)));
        return cell;
      };
      const same = (token) => Boolean(token.css) && ["light", "dark"].every((mode) => label(parse(token[mode])) === label(colourOf(token, mode)));
      const all = table(["Figma variable", "CSS variable", "Points to", "Light", "Dark", "Match"], TOKENS.map((token) => [
        { text: token.name, code: true },
        token.css ? { text: token.css, code: true } : noCss(token),
        !token.from && !token.fromDark ? "Own value" : token.from === token.fromDark ? token.from : `${token.from || "Own value"} / ${token.fromDark || "Own value"}`,
        dotted(colourOf(token, "light")),
        dotted(colourOf(token, "dark")),
        same(token) ? { text: "✓", className: "studio-ok" } : "",
      ]));
      all.classList.add("cl-all");
      const lines = [...all.querySelectorAll("tbody tr")];
      search.querySelector("input").addEventListener("input", (event) => {
        const words = event.target.value.trim().toLowerCase();
        let shown = 0;
        lines.forEach((line) => {
          line.hidden = !line.textContent.toLowerCase().includes(words);
          if (!line.hidden) shown += 1;
        });
        count.textContent = words ? (shown ? `${shown} of ${lines.length} colours` : "No colour matches. Try part of the name, like border.") : "";
      });
      specs.append(field, count, all);
      panes.specs.append(specs);

      const checks = section("Contrast", "Measured from the live colours in both themes. Text needs 4.5:1. Icons, borders of controls and large text need 3:1.");
      checks.append(contrastTable([
        ["Reading text", "text/primary", "background/primary", 4.5],
        ["Supporting text", "text/secondary", "background/primary", 4.5],
        ["Captions on the page", "text/tertiary", "background/canvas", 4.5],
        ["Field label", "text/label", "background/primary", 4.5],
        ["Helper text", "text/hint", "background/primary", 4.5],
        ["Text in an empty field", "text/placeholder", "background/primary", 4.5],
        ["Selected row", "text/selected", "background/selected", 4.5],
        ["Tooltip and ink button", "text/on-inverse", "background/inverse", 4.5],
        ["Tonal button", "text/selected", "action/soft", 4.5],
        ["Ghost button", "action/ghost-text", "background/primary", 4.5],
        ["Destructive button", "danger", "error/soft", 4.5],
        ["Success badge", "status/success/text", "status/success/tint", 4.5],
        ["Warning badge", "status/warning/text", "status/warning/tint", 4.5],
        ["Error badge", "status/error/text", "status/error/tint", 4.5],
        ["Info badge", "status/info/text", "status/info/tint", 4.5],
        ["Processing badge", "status/processing/text", "status/processing/tint", 4.5],
        ["Scheduled badge", "status/scheduled/text", "status/scheduled/tint", 4.5],
        ["Expired badge", "status/expired/text", "status/expired/tint", 4.5],
        ["Checked control", "action/primary", "background/primary", 3],
        ["Check mark", "text/on-inverse", "action/primary", 3],
        ["Checkbox border", "control/border", "background/primary", 3],
      ]));
      const badge = (text, tone, icon) => window.createBadge({ label: text, tone, icon });
      const off = el("div", "cl-ax-off");
      off.append(window.createButton({ label: "Transfer", size: "md", disabled: true }), el("span", "", "Add a beneficiary first"));
      const checkbox = (checked) => window.createChoice({ kind: "checkbox", visual: true, checked });
      panes.accessibility.append(access("What colour must do for everyone, and what it cannot do alone.", [
        ["Never colour alone", "A status always comes with words, and with an icon or a dot.",
          [[badge("Declined", "declined", true), "Colour, words", "And an icon"], [badge("Settled", "settled", "dot"), "Colour, words", "And a dot"]]],
        ["Disabled", "Disabled text is allowed to be lighter. Keep the reason in normal text next to it.",
          [[off, "The reason", "Normal text, not faded"]]],
        ["Words and shapes", "Text needs 4.5 : 1. Icons, borders of controls and large text need 3 : 1.",
          [studio.contrast({ text: "--text-secondary", fill: "--background-primary", label: "Text, 4.5 : 1", sample: "Aa" }),
            studio.contrast({ text: "--control-border", fill: "--background-primary", need: 3, label: "Border, 3 : 1", sample: checkbox(false) })]],
        ["Both themes", "Check a new pair in Light and in Dark. A pair that passes in one can fail in the other: scheduled is made for marks, so words use status/scheduled/text.",
          ["light", "dark"].map((theme) => studio.contrast({ text: "--scheduled", fill: "--background-primary", theme, sample: "Scheduled" }))],
        ["More contrast", "On iOS, a colour set can also hold a High Contrast value for people who turn on Increase Contrast. For example, a label can go from text/label to text/primary.",
          [studio.contrast({ text: "--text-label", fill: "--background-primary", label: "text/label", sample: "IBAN" }),
            studio.contrast({ text: "--text-primary", fill: "--background-primary", label: "text/primary", sample: "IBAN" })]],
        ["Arabic and RTL", "Colours are the same in both languages. Only the order turns around: the icon moves to the right of the words.",
          [[badge("Pending", "pending", true), "English", "Icon on the left"], [arabic(badge("معلّق", "pending", true)), "العربية", "Icon on the right"]]],
      ]), checks);

      panes.changelog.append(changelog([
        ["2026-12-24", "Docs", "The Accessibility tab shows each rule on real components. New: a drawn Do and Don't, which colour to pick, how to colour the status of a new product, and a Match column in Specs."],
        ["2026-12-23", "Code", "The Haze gradient sits on background/primary, so in Dark it is #171717 and no longer black. Same change in Figma."],
        ["2026-12-23", "Code", "control/border is darker in Light: #7C8984, 3.6:1 on white. Check marks use text/on-inverse, so they read in Dark. Same change in Figma."],
        ["2026-12-22", "Code", "Colour variables now have the same names as in Figma. The old names are in the table below."],
        ["2026-12-22", "Code", "Labels, times and the average line are darker in Light. The red count is the same in both themes. Icons on ink surfaces are darker in Dark, and the green gradients end darker."],
        ["2026-12-22", "Code", "The destructive button uses error/soft, which is lighter than the badge background in Dark. Chart bars in Dark and the selected tab on glass match Figma."],
        ["2026-12-22", "Docs", "Page rebuilt: every Figma colour with its CSS name, a search, card art for all products, live contrast checks, and iOS and Android code."],
      ]));
      if (window.halaRenames) panes.changelog.append(window.halaRenames("colour"));

      document.addEventListener("docs:modes", (event) => {
        state.platform = event.detail.platform;
        state.theme = event.detail.theme === "dark" ? "dark" : "light";
        codeTab.setPlatform(state.platform);
        draw();
      });
      draw();
    },
  });

  /* ---------- Color roles ---------- */

  const roleState = { sample: "inverse", theme: startTheme, platform: startPlatform };

  const parts = {
    inverse() {
      const node = el("div", "cl-sample");
      const tip = el("span", "overlay-tip-bubble cl-tip", "Fees are included");
      node.append(tip, window.createFeedback({ kind: "snackbar", tone: "success", title: "Card frozen", action: "Undo" }));
      return node;
    },
    layers() {
      const canvas = el("div", "cl-layer");
      const card = el("div", "cl-layer-card");
      const inside = el("div", "cl-layer-subtle");
      inside.append(el("b", "", "Card"), el("span", "", "Grey container inside"));
      card.append(window.createIconTile({ icon: "wallet", tone: "neutral" }), inside);
      canvas.append(card);
      return canvas;
    },
    avatars() {
      const node = el("div", "cl-avatars");
      ["AS", "ST", "KT", "FA", "MO"].forEach((initials, index) => node.append(window.createAvatar({ initials, tone: index + 1 })));
      node.append(window.createBadge({ label: "Frozen", tone: "frozen", variant: "outline" }));
      return node;
    },
    status() {
      const node = el("div", "cl-avatars");
      [["Settled", "settled"], ["Pending", "pending"], ["Declined", "declined"], ["Scheduled", "scheduled"]].forEach(([text, tone]) => node.append(window.createBadge({ label: text, tone, icon: true })));
      return node;
    },
  };

  const lowest = (mode, list) => Math.min(...list.map(([front, back]) => between(front, back, mode)));
  const avatarPairs = [1, 2, 3, 4, 5].map((n) => [`avatar/text-${n}`, `avatar/tint-${n}`]);
  const statusPairs = ["success", "warning", "error", "scheduled"].map((name) => [`status/${name}/text`, `status/${name}/tint`]);

  const ROLES = [
    ["inverse", "Tooltip and snackbar", "One ink surface that floats above everything.", "background/inverse + text/on-inverse", (mode) => `Contrast ${ratioText(between("text/on-inverse", "background/inverse", mode))}`],
    ["layers", "Surfaces and layers", "Cards sit on the canvas. Grey containers sit inside cards.", "background/canvas → primary → subtle, tile/neutral", (mode) => `Card against canvas ${ratioText(between("background/primary", "background/canvas", mode))}, so the edge does the work`],
    ["avatars", "Avatars and frozen", "Decorative tints for initials. A frozen card or account uses its own blue.", "avatar/tint-1…5 + avatar/text-1…5, status/frozen/*", (mode) => `Lowest contrast ${ratioText(lowest(mode, avatarPairs))}`],
    ["status", "Status", "Words, an icon and the colour together.", "status/*/tint + status/*/text", (mode) => `Lowest contrast ${ratioText(lowest(mode, statusPairs))}`],
  ];
  const ROLE_PAIR = { inverse: ["background/inverse", "text/on-inverse"], layers: ["background/subtle", "text/primary"], avatars: ["avatar/tint-2", "avatar/text-2"], status: ["status/success/tint", "status/success/text"] };

  function roleRow([key, title, sub, tokens, measure]) {
    const row = el("div", "cl-row cl-role");
    const head = el("div", "cl-row-head");
    head.append(el("h3", "", title), el("p", "", sub), el("code", "", tokens));
    const pair = el("div", "cl-role-pair");
    ["light", "dark"].forEach((mode) => {
      const panel = themed(mode, "cl-role-panel");
      panel.dataset.sample = key;
      panel.append(parts[key](), el("small", "", `${mode === "light" ? "Light" : "Dark"} · ${measure(mode)}`));
      pair.append(panel);
    });
    row.append(head, pair);
    return row;
  }

  build({
    page: "color-roles",
    group: ["Foundations", "#colors"],
    title: "Color roles",
    updated: "24 Dec 2026",
    lede: "How the colours on the Colors page work together in real UI, in Light and Dark.",
    figma: `${FIGMA_FILE}?node-id=571-29`,
    source: `${REPO}/styles/foundations.css`,
    fill(panes, api) {
      lightReset();
      const codeTab = codeBlock(() => nativeCode(...ROLE_PAIR[roleState.sample], "Saved"), codeNotes, roleState.platform);

      function draw() {
        api.props.replaceChildren();
        choose(api.props, "Role", ROLES.map(([key, title]) => [key, title]), roleState.sample, (value) => { roleState.sample = value; draw(); });
        const chosen = ROLES.find(([key]) => key === roleState.sample);
        const bar = el("div", "studio-stage-bar");
        const tools = el("div", "studio-stage-tools");
        tools.append(themeSwitch(roleState.theme, (value) => { roleState.theme = value; draw(); }));
        bar.append(el("span", "studio-stage-name", chosen[3]), tools);
        const stage = themed(roleState.theme, "cl-stage cl-role-stage");
        stage.append(parts[roleState.sample](), el("small", "", chosen[4](roleState.theme)));
        api.stage.replaceChildren(bar, stage);
        codeTab.refresh();
      }

      const samples = section("Roles together", "Everyday combinations. Light and Dark use the same names.");
      const list = el("div", "cl-roles");
      list.append(...ROLES.map(roleRow));
      samples.append(list);
      const dodont = section("Do and don't", "Habits that keep each colour doing its one job.");
      const flat = parts.layers();
      flat.dataset.flat = "true";
      dodont.append(doDont(
        ["Layer surfaces: canvas for the page, primary for cards, subtle inside cards.", parts.layers()],
        ["Put a card on a surface of the same colour, or skip a layer.", flat],
      ), rules([
        [true, "Use background/inverse for tooltips and snackbars, with text/on-inverse on it."],
        [false, "Use background/inverse as a page or card background."],
        [true, "Show status with words and its colour: success, warning, error or info."],
        [false, "Signal status with colour alone."],
      ]));
      panes.overview.append(samples, dodont);

      const pages = section("Page and cards", "Two pairs are allowed. Pick one for the whole screen.");
      pages.append(table(["Screen", "Page", "Cards", "Inside a card"], [
        ["White cards on a grey page", { text: "background/canvas", code: true }, { text: "background/primary", code: true }, { text: "background/subtle", code: true }],
        ["Grey cards on a white page", { text: "background/primary", code: true }, { text: "background/sunken", code: true }, "Never another sunken item"],
        ["No cards, or only payment cards", { text: "background/primary", code: true }, "Payment cards do not count as cards", "Not used"],
      ]));
      const statusParts = section("Parts of a status", "Every status has the same parts, so a badge, an alert and a row speak the same way.");
      statusParts.append(table(["Part", "Job", "Goes with"], [
        [{ text: "status/*/tint", code: true }, "Soft background of a badge, an alert or a highlighted row", { text: "status/*/text", code: true }],
        [{ text: "status/*/text", code: true }, "Words and icon on the tint", { text: "status/*/tint", code: true }],
        [{ text: "status/*/border", code: true }, "Outline of an outlined badge or alert", { text: "status/*/text", code: true }],
        [{ text: "status/*/solid", code: true }, "Filled badge or dot", { text: "text/on-action", code: true }],
        [{ text: "status/*/strong", code: true }, "Fill for emphasis, darker for success and error", { text: "text/on-action", code: true }],
        [{ text: "status/*/on-inverse", code: true }, "Icon or dot on an ink surface", { text: "background/inverse", code: true }],
      ]));
      panes.usage.replaceChildren(pages, statusParts);

      const code = section("Code", "The colours of the role chosen above, in both themes.");
      code.append(codeTab);
      panes.code.append(code);

      const specs = section("Which colour goes where", "The colours of each role, with their CSS names.");
      const line = (role, part, name) => [role, part, { text: name, code: true }, { text: byName.get(name).css, code: true }, label(colourOf(byName.get(name), "light")), label(colourOf(byName.get(name), "dark"))];
      specs.append(table(["Role", "Part", "Figma variable", "CSS variable", "Light", "Dark"], [
        line("Tooltip and snackbar", "Surface", "background/inverse"),
        line("Tooltip and snackbar", "Words", "text/on-inverse"),
        line("Snackbar", "Icon and action", "status/success/on-inverse"),
        line("Layers", "Page", "background/canvas"),
        line("Layers", "Card", "background/primary"),
        line("Layers", "Card edge", "border/default"),
        line("Layers", "Container in a card", "background/subtle"),
        line("Layers", "Icon tile", "tile/neutral"),
        ...[1, 2, 3, 4, 5].flatMap((n) => [line("Avatar", `Background ${n}`, `avatar/tint-${n}`), line("Avatar", `Initials ${n}`, `avatar/text-${n}`)]),
        line("Frozen", "Background", "status/frozen/tint"),
        line("Frozen", "Words", "status/frozen/text"),
        line("Frozen", "Outline", "status/frozen/border"),
      ]));
      panes.specs.append(specs);

      const checks = section("Contrast", "Measured from the live colours in both themes. Text needs 4.5:1.");
      checks.append(contrastTable([
        ["Tooltip and snackbar", "text/on-inverse", "background/inverse", 4.5],
        ["Text in a card", "text/primary", "background/primary", 4.5],
        ["Text in a grey container", "text/secondary", "background/subtle", 4.5],
        ...avatarPairs.map(([front, back], index) => [`Avatar ${index + 1}`, front, back, 4.5]),
        ["Frozen badge", "status/frozen/text", "status/frozen/tint", 4.5],
      ]));
      const layer = (mode) => {
        const node = themed(mode, "cl-ax-layer");
        node.append(parts.layers());
        return [node, mode === "light" ? "Light" : "Dark", `Fill alone ${ratioText(between("background/primary", "background/canvas", mode)).replace(":", " : ")}`];
      };
      const float = (mode) => {
        const node = themed(mode, "cl-ax-theme");
        node.append(window.createFeedback({ kind: "snackbar", tone: "success", title: "Card frozen", action: "Undo" }));
        return [node, mode === "light" ? "Light" : "Dark", mode === "light" ? "Ink surface, white words" : "Light surface, ink words"];
      };
      const status = (text, tone) => window.createBadge({ label: text, tone, icon: true });
      panes.accessibility.append(access("What the colours expect from the layout.", [
        ["Card edges", "The canvas and the card are close in both themes. Keep the card border or shadow, never rely on the fill.", [layer("light"), layer("dark")], { stack: true }],
        ["Status", "Screen readers cannot see the colour. The badge text says the status.",
          [[status("Declined", "declined"), "Screen readers say", "“Declined”"], [status("Scheduled", "scheduled"), "Screen readers say", "“Scheduled”"]]],
        ["Avatars", "The tint is decoration. Give the person's name next to the avatar or in its label.",
          [[panel(window.createListItem({ title: "Sara Ahmed", leading: { initials: "SA", tone: 2 } })), "Name in the row", "Initials are not read"],
            [window.createAvatar({ initials: "SA", tone: 2, size: "l", label: "Sara Ahmed" }), "Avatar alone", 'aria-label="Sara Ahmed"']], { stack: true }],
        ["Both themes", "A role keeps its name and turns over in Dark, so the words stay easy to read.", [float("light"), float("dark")], { stack: true }],
        ["Contrast", "The words in a grey container, measured from the tokens. Every pair of this page is in the table below.",
          ["light", "dark"].map((theme) => studio.contrast({ text: "--text-secondary", fill: "--background-subtle", theme, sample: "Fees" }))],
        ["Arabic and RTL", "The roles are the same in Arabic. An avatar shows one letter, without the article, and moves to the right.",
          [[panel(window.createListItem({ title: "Sara Ahmed", leading: { initials: "SA", tone: 2 } })), "English", "Two letters"],
            [arabic(panel(window.createListItem({ title: "سارة أحمد", leading: { initials: "س", tone: 2 } }))), "العربية", "One letter"]], { stack: true }],
      ]), checks);

      panes.changelog.append(changelog([
        ["2026-12-24", "Docs", "The Accessibility tab shows each rule on real components, in Light and Dark. A drawn Do and Don't shows how surfaces layer."],
        ["2026-12-22", "Docs", "Page rebuilt with real components, a Status sample, the two allowed page and card pairs, live contrast checks, and iOS and Android code."],
        ["2026-12-22", "Docs", "Tooltip words are listed as text/on-inverse, the colour the Figma component uses. The value is the same as before."],
      ]));

      document.addEventListener("docs:modes", (event) => {
        roleState.platform = event.detail.platform;
        roleState.theme = event.detail.theme === "dark" ? "dark" : "light";
        codeTab.setPlatform(roleState.platform);
        draw();
      });
      draw();
    },
  });
})();
