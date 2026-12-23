/**
 * Button. Load vendor/hala-icons.js, then this script.
 * Names match icons/api.js: download, next, back, refresh.
 *
 * createButton({
 *   label, variant, size, amount, icon, iconPosition,
 *   iconOnly, shape, touch, block,
 *   disabled, loading, state, ariaLabel
 * })
 *
 * Figma names: Variant (primary, ink, secondary, quiet, tonal, ghost, destructive,
 * glass, glass-media), Size, State, Show amount (amount: "44.00").
 * Screen readers hear the amount with amountLabel ("riyals", or "ريال" in Arabic).
 * quiet: true still works and equals variant: "quiet".
 */
(function () {
  const catalog = {
    add: "plus",
    back: "line-arrow-left",
    calendar: "calendar",
    cards: "credit-card",
    close: "x",
    confirm: "check",
    copy: "copy",
    download: "download",
    expand: "chevron-down",
    file: "file",
    filter: "list-filter",
    forward: "line-arrow-right",
    hide: "eye-off",
    more: "ellipsis",
    next: "chevron-right",
    pos: "smartphone",
    notifications: "bell",
    previous: "chevron-left",
    refresh: "refresh-cw",
    sadad: "receipt-text",
    share: "share-2",
    show: "eye",
    transfers: "send",
    upload: "upload",
    users: "users",
    adjust: "sliders-horizontal",
    cash: "banknote",
    freeze: "snowflake",
    language: "globe",
    lock: "lock",
    key: "key-round",
    pending: "clock",
    delivery: "truck",
    "face-id": "face-id",
    fingerprint: "finger-scan",
  };

  const mirror = new Set(["line-arrow-left", "line-arrow-right", "arrow-left", "arrow-right", "chevron-left", "chevron-right", "send"]);

  function pascal(kebab) {
    return kebab
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("");
  }

  function drawIcon(name) {
    const iconSet = window.halaIcons;
    if (!iconSet) return null;
    const kebab = catalog[name] || name;
    const node = iconSet.icons[pascal(kebab)];
    if (!node) return null;
    const svg = iconSet.createElement(node);
    svg.classList.add("hala-icon");
    svg.dataset.icon = kebab;
    svg.style.strokeWidth = "var(--stroke-1-7)";
    if (mirror.has(kebab)) svg.dataset.mirror = "true";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  function createButton(options = {}) {
    const {
      label = "",
      variant = "primary",
      size = "md",
      amount,
      amountLabel = "riyals",
      icon,
      iconPosition = "leading",
      trailingIcon,
      badge,
      dot = false,
      iconOnly = false,
      quiet = false,
      shape,
      touch = false,
      block = false,
      stack = false,
      role,
      selected = false,
      disabled = false,
      loading = false,
      state,
      ariaLabel,
      type = "button",
    } = options;

    const button = document.createElement("button");
    button.type = type;
    button.className = "button";
    button.dataset.variant = variant;
    if (variant === "quiet") button.dataset.quiet = "true";
    button.dataset.size = size;
    if (iconOnly) button.dataset.iconOnly = "true";
    if (quiet) button.dataset.quiet = "true";
    if (shape) button.dataset.shape = shape;
    if (touch) button.dataset.touch = "true";
    if (block) button.dataset.block = "true";
    if (state) button.dataset.state = state;
    if (stack) button.dataset.stack = "true";
    if (role) button.dataset.role = role;
    if (selected) button.dataset.selected = "true";
    if (selected || role === "chip" || role === "segment" || role === "amount") {
      button.setAttribute("aria-pressed", selected ? "true" : "false");
    }

    const glyph = icon ? drawIcon(icon) : null;
    const trail = trailingIcon ? drawIcon(trailingIcon) : null;
    const text = document.createElement("span");
    text.className = "button-label";
    text.textContent = label;
    /* Show amount (Figma): the Amount text component after the label.
       L and M use Amount size S, S and XS use Amount size XS, as in the library. */
    let sum = null;
    if (amount != null && amount !== "" && !iconOnly) {
      const amountSize = size === "lg" || size === "md" ? "s" : "xs";
      if (window.createAmount) {
        sum = window.createAmount(Number(amount), { size: amountSize });
        sum.removeAttribute("aria-label");
      } else {
        sum = document.createElement("span");
        sum.className = "list-amount";
        sum.dataset.size = amountSize;
        sum.textContent = String(amount);
      }
      sum.classList.add("button-amount");
      const spoken = document.createElement("span");
      spoken.className = "button-sr";
      spoken.textContent = ` ${amountLabel}`;
      sum.append(spoken);
    }

    if (stack && glyph) {
      const disc = document.createElement("span");
      disc.className = "button-disc";
      disc.append(glyph);
      button.append(disc);
      if (label) button.append(text);
    } else {
      if (glyph && iconPosition !== "trailing") button.append(glyph);
      if (!iconOnly && label) button.append(text);
      if (sum) button.append(sum);
      if (glyph && iconPosition === "trailing") button.append(glyph);
      if (trail) button.append(trail);
      if (badge) {
        const mark = document.createElement("span");
        mark.className = "button-badge";
        mark.textContent = badge;
        button.append(mark);
      }
    }

    if (dot) {
      const pip = document.createElement("span");
      pip.className = "button-dot";
      button.append(pip);
    }

    const spinner = document.createElement("span");
    spinner.className = "button-spinner";
    spinner.setAttribute("aria-hidden", "true");
    button.append(spinner);

    if (iconOnly) button.setAttribute("aria-label", ariaLabel || label);
    if (disabled) button.disabled = true;
    if (loading) {
      button.dataset.loading = "true";
      button.setAttribute("aria-busy", "true");
      button.setAttribute("aria-disabled", "true");
    }
    return button;
  }

  window.createButton = createButton;
})();
