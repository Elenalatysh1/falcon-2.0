(function () {
  const page = document.querySelector('[data-page="navigation"]');
  if (!page || !window.createNavShell) return;

  function mount(name) {
    return page.querySelector(`[data-nav="${name}"]`);
  }

  function arabic(node) {
    const wrap = document.createElement("div");
    wrap.dir = "rtl";
    wrap.lang = "ar";
    wrap.append(node);
    return wrap;
  }

  /* One line for each state, under the matrix. */
  function stateNotes() {
    const notes = document.createElement("div");
    notes.className = "nv-notes";
    [
      ["Default", "Grey icon and label. A floating tab shows only its icon."],
      ["Hover", "Web only. A soft grey fill."],
      ["Active", "The open page. Mint fill and a stronger label in the sidebar, green in a docked tab, a filled pill in a floating tab."],
      ["Focus", "Keyboard only. A strong ring of 2 px."],
      ["Pressed", "A darker fill while the item is held, and it shrinks slightly."],
      ["Disabled", "The whole item fades, counter included. It opens nothing."],
    ].forEach(([name, text]) => {
      const note = document.createElement("div");
      const title = document.createElement("b");
      const line = document.createElement("span");
      title.textContent = name;
      line.textContent = text;
      note.append(title, line);
      notes.append(note);
    });
    return notes;
  }

  mount("shell").append(createNavShell(), arabic(createNavShell({ locale: "ar" })));
  mount("mobile").append(createNavMobile(), arabic(createNavMobile({ locale: "ar", controls: false })));
  mount("top-bars").append(createNavTopBars());
  mount("liquid").append(createNavLiquidBars(), arabic(createNavLiquidBars({ locale: "ar" })));
  mount("states").append(createNavStates(), stateNotes());
  mount("mobile-web").append(createNavMobileWeb(), arabic(createNavMobileWeb({ locale: "ar" })));
  mount("headers").append(createNavHeaders(), arabic(createNavHeaders({ locale: "ar" })));
  mount("footers").append(createNavFooters(), arabic(createNavFooters({ locale: "ar" })));

  /* The phones sit in the same frame as the one at the top of the page. It takes the theme of the page. */
  function framed(node, platform) {
    const lang = node.closest('[lang="ar"]') ? "ar" : "en";
    const frame = window.halaStudio.device({ lang, platform, theme: "light" }, null, () => ({ title: "", node: document.createElement("div") }));
    const screen = frame.querySelector(".studio-screen");
    delete screen.dataset.theme;
    node.replaceWith(frame);
    return { frame, screen };
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!window.halaStudio) return;
    /* The app draws its own status bar, because its glass runs under it. */
    page.querySelectorAll('[data-nav="mobile"] .nv-device').forEach((device) => {
      const { frame, screen } = framed(device, device.dataset.platform);
      screen.replaceChildren(device);
      new MutationObserver(() => { frame.dataset.platform = device.dataset.platform; }).observe(device, { attributeFilter: ["data-platform"] });
    });
    /* The web app runs in the browser of the phone, under the status bar. */
    page.querySelectorAll('[data-nav="mobile-web"] .nv-phone').forEach((phone) => {
      const { screen } = framed(phone, "ios");
      screen.querySelectorAll(".studio-appbar, .studio-foot").forEach((part) => part.remove());
      screen.querySelector(".studio-body").replaceChildren(phone);
    });
  });
})();
