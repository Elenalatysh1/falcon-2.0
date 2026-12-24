(function () {
  const page = document.querySelector('[data-page="breadcrumbs"]');
  if (!page || !window.createBreadcrumbs) return;
  const { el, lines, matrix, rtl } = window.halaSpecimens;

  const mount = (name) => page.querySelector(`[data-crumbs="${name}"]`);
  const label = (name, note) => {
    const node = el("span", "spec-row", name);
    if (note) node.append(el("small", "", note));
    return node;
  };
  const path = (...names) => names.map((name) => ({ label: name, onClick: () => {} }));
  const current = (text, number) => {
    const node = el("span", "", text + " ");
    const digits = el("bdi", "", number);
    digits.dir = "ltr";
    node.append(digits);
    return node;
  };
  const item = (options) => createBreadcrumbItem(options);
  const separatorSample = () => createBreadcrumbs({ items: path("", "") }).querySelector(".bc-sep");

  const states = [
    ["Default", "Earlier level. Secondary text.", "default", "Cards", "البطاقات"],
    ["Hover", "Ink text on a soft fill.", "hover", "Cards", "البطاقات"],
    ["Current", "Ink, semibold, not a link.", "current", "Marketing card", "بطاقة التسويق"],
    ["Focus", "Keyboard ring around the link.", "focus", "Cards", "البطاقات"],
    ["Separator", "Chevron, hidden from screen readers. It mirrors in Arabic."],
  ];
  const grid = matrix(["English", "Arabic"], states.map((row) => [row[0], row]), (column, [, , state, en, ar]) => {
    const arabic = column === "Arabic";
    const node = state ? item({ label: arabic ? ar : en, state }) : separatorSample();
    return arabic ? rtl(node) : node;
  });
  grid.querySelectorAll(".spec-row").forEach((row, index) => row.append(el("small", "", states[index][1])));
  mount("states").append(
    lines([[label("Anatomy"), createBreadcrumbs({ items: [{ label: "Dashboard", home: true, onClick: () => {} }, ...path("Cards"), { label: current("Marketing card", "•• 4417") }] })]]),
    grid,
  );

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
    arRow("Arabic · 2 levels", arTrail(["الرئيسية", "مراجعة"])),
    arRow("Arabic · 3 levels", arTrail(["الرئيسية", "التحويلات", "مراجعة"])),
    arRow("Arabic · 4 levels", arTrail(["الرئيسية", "المدفوعات", "التحويلات", "مراجعة"])),
    arRow("Arabic · collapsed", arTrail(["الرئيسية", "المدفوعات", "المحلية", "التحويلات", "مراجعة"])),
    arRow("Arabic · back", arTrail(["الرئيسية", "مراجعة"], true)),
  ]));

  mount("header").append(createBreadcrumbHeader(), rtl(createBreadcrumbHeader({ locale: "ar" })));

  mount("long").append(lines([
    [label("Collapsed middle", "Full path: Dashboard › Accept payments › POS › Jeddah Corniche › Terminal T-0412"), createBreadcrumbs({ items: path("Dashboard", "Accept payments", "POS", "Jeddah Corniche", "Terminal T-0412") })],
    [label("Truncated name", "Hover the middle crumb to see the full name."), createBreadcrumbs({ items: path("Transfers", "Khamis Arabia Trading and Contracting Company", "TRF-88213") })],
    [label("Home icon", "Show home icon on the first step."), createBreadcrumbs({ items: [{ label: "Home", home: true, onClick: () => {} }, ...path("Transfers", "Review")] })],
    arRow("Arabic · truncated name", createBreadcrumbs({ items: path("التحويلات", "شركة خميس العربية للتجارة والمقاولات والخدمات اللوجستية المحدودة", "مراجعة"), locale: "ar" })),
    arRow("Arabic · home icon", createBreadcrumbs({ items: [{ label: "الرئيسية", home: true, onClick: () => {} }, ...path("التحويلات", "مراجعة")], locale: "ar" })),
  ]));

  const heading = el("strong", "type-title-small", "Marketing card");
  const arabic = createBreadcrumbs({ items: [...path("الرئيسية", "البطاقات"), { label: current("بطاقة التسويق", "•• 4417") }], locale: "ar" });
  mount("narrow").append(lines([
    [label("Narrow web", "A chevron and the parent name, not \"Back\"."), createBreadcrumbs({ items: path("Cards", "Marketing card"), back: true }), heading],
    [label("Arabic", "Numbers stay left to right inside the path."), rtl(arabic)],
  ]));

  mount("mobile").append(createMobileBreadcrumbs(), rtl(createMobileBreadcrumbs({ locale: "ar" })));

  /* The phones sit in the shared frame, which loads after this script. It takes the theme of the page. */
  document.addEventListener("DOMContentLoaded", () => {
    if (!window.halaStudio) return;
    mount("mobile").querySelectorAll(".bc-phone").forEach((phone) => {
      const lang = phone.closest('[lang="ar"]') ? "ar" : "en";
      const frame = window.halaStudio.device({ lang, platform: phone.dataset.platform, theme: "light" }, null, () => ({ title: "", node: el("div") }));
      const screen = frame.querySelector(".studio-screen");
      delete screen.dataset.theme;
      screen.querySelectorAll(".studio-appbar, .studio-foot").forEach((part) => part.remove());
      phone.replaceWith(frame);
      screen.querySelector(".studio-body").replaceChildren(phone);
    });
  });
})();
