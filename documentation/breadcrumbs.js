(function () {
  const page = document.querySelector('[data-page="breadcrumbs"]');
  if (!page || !window.createBreadcrumbs) return;
  const { el, lines, rtl } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-crumbs="${name}"]`);
  const label = (name, note) => {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  };
  const path = (...names) => names.map((name) => ({ label: name, onClick: () => {} }));
  const current = (text, number) => {
    const node = el("span", "", text + " ");
    const digits = el("bdi", "bc-num", number);
    digits.dir = "ltr";
    node.append(digits);
    return node;
  };
  const item = (options) => createBreadcrumbItem(options);
  const separatorSample = () => createBreadcrumbs({ items: path("", "") }).querySelector(".bc-sep");

  mount("states").append(lines([
    [label("Anatomy"), createBreadcrumbs({ items: [{ label: "Dashboard", home: true, onClick: () => {} }, ...path("Cards"), { label: current("Marketing card", "•• 4417") }] })],
    [label("Default", "Earlier level. Secondary text."), item({ label: "Cards", state: "default" })],
    [label("Hover", "Ink text on a soft fill."), item({ label: "Cards", state: "hover" })],
    [label("Current", "Ink, semibold, not a link."), item({ label: "Marketing card", state: "current" })],
    [label("Focus", "Keyboard ring around the link."), item({ label: "Cards", state: "focus" })],
    [label("Separator", "Chevron, hidden from screen readers. It mirrors in Arabic."), separatorSample()],
    [label("Arabic", "Default, hover, current, focus and separator."), rtl(item({ label: "البطاقات", state: "default" }), item({ label: "البطاقات", state: "hover" }), item({ label: "بطاقة التسويق", state: "current" }), item({ label: "البطاقات", state: "focus" }), separatorSample())],
  ]));

  const depths = [
    ["2 levels", "Home and the current page", ["Home", "Review"]],
    ["3 levels", "The most common depth", ["Home", "Transfers", "Review"]],
    ["4 levels", "The longest full path", ["Home", "Payments", "Transfers", "Review"]],
    ["Collapsed", "5 levels or more; … opens a menu", ["Home", "Payments", "Local", "Transfers", "Review"]],
  ];
  const arTrail = (names, back) => createBreadcrumbs({ items: path(...names), back, locale: "ar" });
  const arRow = (name, node) => [label(name), rtl(node)];
  mount("depth").append(lines([
    ...depths.map(([name, note, en]) => [label(name, note), createBreadcrumbs({ items: path(...en) })]),
    [label("Back", "Narrow web: chevron and parent"), createBreadcrumbs({ items: path("Home", "Review"), back: true })],
    arRow("Arabic · 3 levels", arTrail(["الرئيسية", "التحويلات", "مراجعة"])),
    arRow("Arabic · collapsed", arTrail(["الرئيسية", "المدفوعات", "المحلية", "التحويلات", "مراجعة"])),
    arRow("Arabic · back", arTrail(["الرئيسية", "مراجعة"], true)),
  ]));

  mount("header").append(createBreadcrumbHeader());

  mount("long").append(lines([
    [label("Collapsed middle", "Full path: Dashboard › Accept payments › POS › Jeddah Corniche › Terminal T-0412"), createBreadcrumbs({ items: path("Dashboard", "Accept payments", "POS", "Jeddah Corniche", "Terminal T-0412") })],
    [label("Truncated name", "Hover the middle crumb to see the full name."), createBreadcrumbs({ items: path("Transfers", "Khamis Arabia Trading and Contracting Company", "TRF-88213") })],
    [label("Home icon", "Show home icon on the first step."), createBreadcrumbs({ items: [{ label: "Home", home: true, onClick: () => {} }, ...path("Transfers", "Review")] })],
  ]));

  const heading = el("strong", "type-heading-m", "Marketing card");
  const arabic = createBreadcrumbs({ items: [...path("الرئيسية", "البطاقات"), { label: current("بطاقة التسويق", "•• 4417") }], locale: "ar" });
  mount("narrow").append(lines([
    [label("Narrow web", "A chevron and the parent name, not \"Back\"."), createBreadcrumbs({ items: path("Cards", "Marketing card"), back: true }), heading],
    [label("Arabic · RTL", "الأرقام تبقى من اليسار إلى اليمين داخل المسار."), rtl(arabic)],
  ]));

  mount("mobile").append(createMobileBreadcrumbs());
})();
