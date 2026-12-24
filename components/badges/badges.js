/**
 * Status badges, counts, dots, feature labels, trends, and removable tags.
 * Load vendor/hala-icons.js, then this script.
 *
 * createBadge({
 *   label, tone, variant, size, icon, value, key,
 *   dismissible, onDismiss, ring, caps, mono
 * })
 *
 * variant: subtle | outline | solid | dot | feature | trend | count | presence | tag | frosted
 * tone: settled | pending | processing | scheduled | declined | refunded | frozen | draft | expired
 *       active | cancelled
 *       brand | info | warning | error | neutral | ink | gradient | count | dot | online | offline | up | down | flat
 * size: lg | md | sm
 */
(function () {
  const catalog = {
    calendar: "calendar",
    cards: "credit-card",
    chat: "message-circle",
    close: "x",
    confirm: "check",
    ecommerce: "shopping-cart",
    edit: "pencil",
    error: "circle-x",
    expired: "circle-alert",
    freeze: "snowflake",
    home: "house",
    notifications: "bell",
    pending: "clock",
    refund: "undo-2",
    refresh: "refresh-cw",
    transfers: "send",
  };

  const toneIcon = {
    settled: "confirm",
    pending: "pending",
    processing: "refresh",
    scheduled: "calendar",
    declined: "error",
    refunded: "refund",
    frozen: "freeze",
    draft: "edit",
    expired: "expired",
    active: "confirm",
    cancelled: "error",
    up: "arrow-up-right",
    down: "arrow-down-right",
    flat: "minus",
    verified: "confirm",
  };

  function pascal(kebab) {
    return kebab
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("");
  }

  function drawIcon(name) {
    const iconSet = window.halaIcons;
    if (!iconSet || !name) return null;
    const kebab = catalog[name] || name;
    const node = iconSet.icons[pascal(kebab)];
    if (!node) return null;
    const svg = iconSet.createElement(node);
    svg.classList.add("hala-icon");
    svg.dataset.icon = kebab;
    svg.style.strokeWidth = "var(--stroke-1-7)";
    svg.setAttribute("aria-hidden", "true");
    return svg;
  }

  /* The trend arrows are drawn in the Figma component (12 box, 1.5 stroke); they are not library icons. */
  const trendPaths = {
    "arrow-up-right": "M3.5 3.5H8.5V8.5M8.5 3.5L3.5 8.5",
    "arrow-down-right": "M3.5 3.5L8.5 8.5V3.5M8.5 8.5H3.5",
    minus: "M2.5 6H9.5",
  };

  function drawTrend(name) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 12 12");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.5");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("hala-icon");
    svg.dataset.icon = name;
    const path = document.createElementNS(ns, "path");
    path.setAttribute("d", trendPaths[name]);
    svg.append(path);
    return svg;
  }

  function pip() {
    const dot = document.createElement("span");
    dot.className = "badge-pip";
    return dot;
  }

  function createBadge(options = {}) {
    const {
      label = "",
      tone = "settled",
      variant = "subtle",
      size = "md",
      icon = false,
      value,
      key,
      dismissible = false,
      onDismiss,
      ring = false,
      caps = false,
      mono = false,
      surface,
    } = options;

    const node = document.createElement("span");
    node.className = "badge";
    node.dataset.tone = tone;
    node.dataset.variant = variant;
    node.dataset.size = size;
    if (ring) node.dataset.ring = "true";
    if (caps) node.dataset.caps = "true";
    if (mono) node.dataset.mono = "true";
    if (surface) node.dataset.surface = surface;

    if (variant === "count") {
      if (tone === "dot") return node;
      const count = Number(value) || 0;
      node.textContent = count > 99 ? "99+" : String(count);
      return node;
    }

    if (variant === "presence") {
      if (tone === "verified") {
        const glyph = drawIcon("confirm");
        if (glyph) node.append(glyph);
      }
      return node;
    }

    if (variant === "dot") {
      node.textContent = label;
      return node;
    }

    if (icon === "dot") {
      node.append(pip());
    } else if (icon) {
      const name = icon === true ? toneIcon[tone] : icon;
      const glyph = variant === "trend" && trendPaths[name] ? drawTrend(name) : drawIcon(name);
      if (glyph) node.append(glyph);
    }

    if (variant === "tag") {
      if (key) {
        const name = document.createElement("span");
        name.className = "badge-key";
        name.textContent = `${key}:`;
        node.append(name);
      }
      const valueNode = document.createElement("b");
      valueNode.className = "badge-value";
      valueNode.textContent = label;
      node.append(valueNode);
      if (dismissible) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "badge-remove";
        button.setAttribute("aria-label", /[\u0600-\u06FF]/.test(label) ? `إزالة ${label}` : `Remove ${label}`);
        const glyph = drawIcon("close");
        if (glyph) button.append(glyph);
        button.addEventListener("click", (event) => {
          event.stopPropagation();
          if (onDismiss) onDismiss();
        });
        node.append(button);
      }
      return node;
    }

    if (label) node.append(document.createTextNode(label));
    return node;
  }

  window.createBadge = createBadge;
  window.drawBadgeIcon = drawIcon;
})();
