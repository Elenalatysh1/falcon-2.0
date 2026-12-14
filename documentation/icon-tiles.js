(function () {
  const page = document.querySelector('[data-page="icon-tiles"]');
  if (!page || !window.createIconTile || !window.halaSpecimens) return;

  const { el, matrix, lines } = window.halaSpecimens;
  const mount = (name) => page.querySelector(`[data-tiles="${name}"]`);
  const card = (node, lang) => {
    const box = el("div", "it-card");
    if (lang === "phone") box.dataset.phone = "true";
    if (lang === "ar") {
      box.dir = "rtl";
      box.lang = "ar";
    }
    box.append(node);
    return box;
  };

  const sizes = ["Inline", "Default", "Nav", "Feature"];
  const tones = [["Brand", "brand"], ["Info", "info"], ["Warning", "warning"], ["Error", "error"], ["Neutral", ""], ["On grey", "grey"]];
  mount("tones").append(matrix(sizes, tones, (size, tone) => {
    const tile = window.createIconTile({ icon: "cards", size: size.toLowerCase(), tone });
    if (tone !== "grey") return tile;
    const well = el("span", "it-well");
    well.append(tile);
    return well;
  }));

  const shortcuts = (items) => {
    const grid = el("div", "it-shortcuts");
    items.forEach(([icon, title, count]) => grid.append(window.createNavTile({ icon, title, count })));
    return grid;
  };
  const home = [["cash", "Send money", "12 this week"], ["cards", "Cards", "4 active"], ["pos", "POS", "8 terminals"], ["payroll", "Team", "6 people"]];
  const homeAr = [["cash", "تحويل", "12 هذا الأسبوع"], ["cards", "البطاقات", "4 نشطة"], ["pos", "نقاط البيع", "8 أجهزة"], ["payroll", "الفريق", "6 أشخاص"]];
  mount("shortcuts").append(lines([
    ["Web", card(shortcuts(home))],
    ["Phone", card(shortcuts(home), "phone")],
    ["Arabic", card(shortcuts(homeAr), "ar")],
  ]));

  const row = ([icon, tone, title, subtitle, amount, credit, [status, label]]) => {
    const side = el("span", "it-side");
    side.append(
      window.createAmount(amount, { signed: true, kind: credit ? "credit" : "plain", size: "s" }),
      window.createBadge({ tone: status, label, size: "sm", icon: true }),
    );
    return window.createListItem({ title, subtitle, leadingNode: window.createIconTile({ icon, tone }), side, trailing: "none" });
  };
  const list = (items) => window.createList({ items });
  const activity = [
    ["cards", "brand", "Olaya · Terminal 04", "mada •• 3391 · 14:22", 1240, true, ["settled", "Settled"]],
    ["receipt-text", "brand", "Web checkout", "Visa •• 8812 · 14:09", 389.5, true, ["settled", "Settled"]],
    ["send", "", "Almarai Supply Co.", "IBAN transfer · 10:42", -8250, false, ["pending", "Pending"]],
  ];
  const activityAr = [
    ["cards", "", "شركة المراعي للتوريد", "تحويل · 10:42", -8250, false, ["settled", "مُسدَّد"]],
    ["pos", "brand", "تسوية نقاط البيع · العليا", "اليوم · 00:14", 21384.5, true, ["settled", "مُسدَّد"]],
  ];
  const plainAr = [["send", "تحويل", "آخر العمليات"], ["cards", "البطاقات", "4 نشطة"]].map(([icon, title, subtitle]) =>
    window.createListItem({ title, subtitle, leading: { icon } }));
  mount("activity").append(lines([
    ["English", card(list(activity.map(row)))],
    ["Arabic", card(list([...activityAr.map(row), ...plainAr]), "ar")],
  ]));
})();
