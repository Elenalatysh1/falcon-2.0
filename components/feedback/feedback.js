/**
 * Alerts, banners, notifications, toasts, and snackbars.
 * Load vendor/hala-icons.js, then this script. Button actions use createButton when it is loaded.
 *
 * createFeedback({
 *   kind: "alert" | "compact" | "banner" | "notification" | "toast" | "snackbar" | "inbox" | "push",
 *   tone: "success" | "info" | "warning" | "error" | "neutral",
 *   style: "subtle" | "outline" | "filled" | "inverse",
 *   title, description, action, secondary, time, icon,
 *   avatar                          initials in place of the icon tile (notification),
 *   loading, progress, unread, dismissible,
 *   actions: "buttons" | "links"   (notification),
 *   enter,                          plays the entrance once
 *   onAction, onSecondary, onDismiss, onActivate
 * })
 * .leave() fades the message out, then removes it.
 */
(function () {
  const APP_ICON = "../media/type=app-icon, surface=white.svg";

  const catalog = {
    add: "plus",
    close: "x",
    confirm: "check",
    copy: "copy",
    delete: "trash-2",
    error: "circle-x",
    inbox: "inbox",
    info: "info",
    invoicing: "file-text",
    notifications: "bell",
    refresh: "refresh-cw",
    success: "circle-check",
    warning: "triangle-alert",
  };

  const toneIcon = {
    success: "success",
    info: "info",
    warning: "warning",
    error: "error",
    neutral: "info",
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

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text instanceof Node) node.append(text);
    else if (text != null) node.textContent = text;
    return node;
  }

  function stop(event, fn) {
    event.stopPropagation();
    if (fn) fn();
  }

  function pill(label, onClick) {
    const button = el("button", "feedback-pill", label);
    button.type = "button";
    button.addEventListener("click", (event) => stop(event, onClick));
    return button;
  }

  function buttonAction(label, variant, onClick) {
    let button;
    if (window.createButton) {
      button = createButton({ label, variant, size: "sm" });
    } else {
      button = el("button", "feedback-pill", label);
      button.type = "button";
    }
    button.addEventListener("click", (event) => stop(event, onClick));
    return button;
  }

  /* Info toast: a bare "i" inside the filled circle, as in Figma. */
  function letterI() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("hala-icon");
    svg.innerHTML = '<path d="M12 11v7M12 6h.01" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>';
    return svg;
  }

  /* Figma Toast, Type=Loading: three quarters of a ring, 16 wide with a 2 line, in the 22 mark. */
  function loadingArc() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 22 22");
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("hala-icon");
    svg.innerHTML = '<path d="M19 11a8 8 0 1 1-8-8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
    return svg;
  }

  function createFeedback(options = {}) {
    const {
      kind = "alert",
      tone = "info",
      style = "subtle",
      title = "",
      description = "",
      action = "",
      secondary = "",
      time = "",
      avatar = "",
      icon,
      loading = false,
      progress,
      unread = false,
      dismissible = false,
      actions = "buttons",
      enter = false,
      onAction,
      onSecondary,
      onDismiss,
      onActivate,
    } = options;

    const root = document.createElement(kind === "inbox" ? "button" : "div");
    if (root.tagName === "BUTTON") root.type = "button";
    root.className = "feedback";
    root.dataset.kind = kind;
    root.dataset.tone = tone;
    if (style) root.dataset.style = style;
    if (loading) root.dataset.loading = "true";
    if (kind === "inbox") root.dataset.unread = unread ? "true" : "false";
    if (kind === "alert" || kind === "banner" || kind === "toast" || kind === "snackbar" || kind === "push") {
      root.setAttribute("role", tone === "error" ? "alert" : "status");
    }

    const toastGlyph = { success: "confirm", error: "close" };
    const glyphName = loading ? "refresh" : icon || (kind === "toast" ? toastGlyph[tone] : kind === "snackbar" ? (tone === "error" ? "error" : "success") : toneIcon[tone]);
    let glyph = icon === false ? null : drawIcon(glyphName);
    if (kind === "toast" && tone === "info" && !loading && !icon) glyph = letterI();
    if (kind === "toast" && loading) glyph = loadingArc();

    if (kind === "toast") {
      const mark = el("span", "feedback-mark");
      if (glyph) mark.append(glyph);
      root.append(mark);
    } else if (kind === "notification" && avatar) {
      root.append(el("span", "feedback-avatar", avatar));
    } else if (kind === "push") {
      const app = el("img", "feedback-app");
      app.src = APP_ICON;
      app.alt = "";
      root.append(app);
    } else if (kind === "notification" || kind === "inbox") {
      const well = el("span", "feedback-well");
      if (glyph) well.append(glyph);
      root.append(well);
    } else if (glyph) {
      const holder = el("span", "feedback-icon");
      holder.append(glyph);
      root.append(holder);
    }

    const copy = el("span", "feedback-copy");
    const inline = kind === "compact" || kind === "banner" || kind === "snackbar";
    if (inline) {
      if (title) copy.append(el("span", "feedback-title", title));
    } else if (title || time) {
      const row = el("span", "feedback-head");
      if (title) row.append(el("span", "feedback-title", title));
      if (time) row.append(el("span", "feedback-time", time));
      copy.append(row);
    }
    if (description && kind !== "compact" && kind !== "snackbar") {
      /* The banner is running text, so a line may end between the title and the description. */
      if (kind === "banner" && title) copy.append(el("wbr"));
      copy.append(el("span", "feedback-desc", description));
    }
    if (kind === "snackbar" && title) {
      /* title already added */
    }

    if (action && (kind === "alert" || kind === "compact" || kind === "toast")) {
      const link = el("button", "feedback-link", action);
      link.type = "button";
      link.addEventListener("click", (event) => stop(event, onAction));
      copy.append(link);
    }

    if (kind === "notification" && (action || secondary)) {
      const row = el("span", "feedback-actions");
      if (actions === "links") {
        row.dataset.actions = "links";
        const link = (label, className, handler) => {
          const node = el("button", className, label);
          node.type = "button";
          node.addEventListener("click", (event) => stop(event, handler));
          return node;
        };
        if (action) row.append(link(action, "feedback-link", onAction));
        if (action && secondary) row.append(el("span", "feedback-sep", "·"));
        if (secondary) row.append(link(secondary, "feedback-link feedback-link-quiet", onSecondary || onDismiss));
      } else {
        if (action) row.append(buttonAction(action, "ink", onAction));
        if (secondary) row.append(buttonAction(secondary, "ghost", onSecondary || onDismiss));
      }
      copy.append(row);
    }

    root.append(copy);
    if (kind === "banner" && action) root.append(pill(action, onAction));
    if (kind === "snackbar" && action) {
      const undo = el("button", "feedback-undo", action);
      undo.type = "button";
      undo.addEventListener("click", (event) => stop(event, onAction));
      root.append(undo);
    }

    if (kind === "inbox") {
      root.append(el("span", "feedback-dot"));
      root.addEventListener("click", () => {
        if (onActivate) onActivate();
      });
    }

    if (dismissible && kind !== "inbox") {
      const close = el("button", "feedback-close");
      close.type = "button";
      close.setAttribute("aria-label", /[\u0600-\u06FF]/.test(`${title}${description}`) ? "إغلاق" : "Dismiss");
      const x = drawIcon("close");
      if (x) close.append(x);
      close.addEventListener("click", (event) => stop(event, onDismiss));
      root.append(close);
    }

    if ((kind === "toast" || kind === "snackbar") && tone !== "error" && !loading && icon !== false) {
      const bar = el("span", "feedback-progress");
      if (progress != null) root.style.setProperty("--feedback-progress", String(progress));
      root.append(bar);
    }

    /* enter: plays the entrance once. leave(): plays the exit, then removes the message. */
    if (enter) root.dataset.entering = "true";
    root.leave = () => {
      delete root.dataset.entering;
      root.dataset.leaving = "true";
      return Promise.allSettled(root.getAnimations().map((animation) => animation.finished)).then(() => root.remove());
    };

    return root;
  }

  window.createFeedback = createFeedback;
  window.drawFeedbackIcon = drawIcon;
})();
