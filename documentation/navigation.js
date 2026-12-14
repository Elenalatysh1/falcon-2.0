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

  mount("shell").append(createNavShell(), arabic(createNavShell({ locale: "ar" })));
  mount("mobile").append(createNavMobile(), arabic(createNavMobile({ locale: "ar", controls: false })));
  mount("top-bars").append(createNavTopBars());
  mount("liquid").append(createNavLiquidBars());
  mount("states").append(createNavStates());
  mount("mobile-web").append(createNavMobileWeb());
  mount("headers").append(createNavHeaders());
  mount("footers").append(createNavFooters());
})();
