(function () {
  const page = document.querySelector('[data-page="avatars"]');
  if (!page || !window.createAvatar || !window.createRecipientItem || !window.halaSpecimens) return;

  const { el, matrix, lines, rtl } = window.halaSpecimens;
  const mount = (name) => page.querySelector(`[data-avatars="${name}"]`);
  const avatar = (options) => window.createAvatar(options);

  const people = [
    ["AB", 1, "Al Baik · Olaya", "Today, 12:41", 86.25, "in", ["settled", "Settled"]],
    ["JB", 2, "Jarir Bookstore", "Today, 11:08", -1249, "out", ["pending", "Pending"]],
    ["NT", 3, "Nour Trading", "Today, 09:30", -25000, "out", ["pending", "Pending"]],
  ];
  const peopleAr = [
    ["ب", 1, "البيك · العليا", "اليوم، 12:41", 86.25, "in", ["settled", "مُسدَّد"]],
    ["ج", 2, "جرير", "اليوم، 11:08", -1249, "out", ["pending", "معلّق"]],
  ];
  const recipients = [
    { name: "Almarai", nameAr: "المراعي", initials: "AS", initialsAr: "م", tone: 1, account: "SA44 8000 •••• 8812 · Al Rajhi", accountAr: "الراجحي · SA44 8000 •••• 8812" },
    { name: "Nour", nameAr: "نور", initials: "NT", initialsAr: "ن", tone: 3, account: "SA03 8000 •••• 6080 · Al Rajhi", accountAr: "الراجحي · SA03 8000 •••• 6080" },
    { name: "Jarir", nameAr: "جرير", initials: "JB", initialsAr: "ج", tone: 2, account: "SA15 1000 •••• 2041 · SNB", accountAr: "الأهلي · SA15 1000 •••• 2041" },
  ];

  function activity(list, status) {
    return window.createList({
      items: list.map(([initials, tone, title, subtitle, amount, flow, [key, label]]) => window.createListItem({
        title,
        subtitle,
        leading: { initials, tone },
        side: status
          ? side(amount, flow, key, label)
          : window.createAmount(amount, { signed: true, kind: flow === "in" ? "credit" : "plain", size: "s" }),
        trailing: "none",
      })),
    });
  }

  function side(amount, flow, key, label) {
    const node = el("span", "av-side");
    node.append(
      window.createBadge({ tone: key, label, size: "sm", icon: true }),
      window.createAmount(amount, { signed: true, kind: flow === "in" ? "credit" : "plain", size: "s" }),
    );
    return node;
  }

  const card = (node, lang) => {
    const box = el("div", "av-card");
    if (lang === "ar") {
      box.dir = "rtl";
      box.lang = "ar";
    }
    box.append(node);
    return box;
  };

  const tones = [1, 2, 3, 4, 5];
  const toned = (options) => tones.map((tone) => avatar({ ...options, tone }));

  mount("types").append(lines([
    ["Initials", ...toned({ initials: "AS", size: "l" })],
    ["Icon", ...toned({ type: "icon", size: "l" })],
    ["Image", avatar({ type: "image", size: "l" })],
    ["Logo", avatar({ type: "logo", size: "l" })],
    ["Arabic", rtl(avatar({ initials: "ب", tone: 1, size: "l" }), avatar({ initials: "ج", tone: 2, size: "l" }))],
  ]));

  const sizes = [["xs", "XS"], ["s", "S"], ["m", "M"], ["l", "L"], ["xl", "XL"]];
  mount("sizes").append(lines([
    ...sizes.map(([size, label]) => [label,
      avatar({ initials: "AS", size }),
      avatar({ type: "icon", size }),
      avatar({ type: "image", size }),
      avatar({ type: "logo", size }),
    ]),
    ["Arabic", rtl(...sizes.map(([size]) => avatar({ initials: "م", size })))],
  ]));

  mount("badges").append(lines([
    ["Presence", avatar({ initials: "AS", size: "l", badge: "online", label: "AS, online" }), avatar({ initials: "AS", size: "l", tone: 2, badge: "offline", label: "AS, offline" })],
    ["Counter", avatar({ initials: "AS", size: "l", tone: 3, badge: 4, label: "AS, 4 new" })],
    ["Selected", avatar({ initials: "AS", size: "l", tone: 4, badge: "selected", label: "AS, selected" })],
    ["Arabic", rtl(avatar({ initials: "ب", size: "l", badge: "online", label: "متصل" }))],
  ]));

  mount("activity").append(lines([
    ["Web", card(activity(people, true))],
    ["Arabic", card(activity(peopleAr, true), "ar")],
  ]));

  const strip = (lang) => window.createRecipientStrip({ recipients, selected: "Almarai", lang });
  mount("strip").append(lines([
    ["English", card(strip("en"))],
    ["Arabic", card(strip("ar"), "ar")],
  ]));

  const states = ["Default", "Hover", "Pressed", "Selected", "Focus", "Disabled"];
  const item = (state, [kind, name, initials]) => {
    const node = window.createRecipientItem({ kind, name, initials, state: state === "Default" ? "default" : state.toLowerCase() });
    return initials === "م" || name === "جديد" ? rtl(node) : node;
  };
  mount("states").append(matrix(states, [
    ["Contact", ["contact", "Almarai", "AS"]],
    ["New", ["new", "New"]],
    ["Arabic", ["contact", "المراعي", "م"]],
    ["New, Arabic", ["new", "جديد"]],
  ], item));
  const notes = el("div", "av-notes");
  [
    ["Default", "No ring. The name is under the avatar."],
    ["Hover", "Web only. The ring gets a soft fill."],
    ["Pressed", "The ring fills a little darker, and the item shrinks slightly."],
    ["Selected", "A green ring and a check. One recipient at a time."],
    ["Focus", "Keyboard only. A strong ring of 2 px."],
    ["Disabled", "The avatar and the name fade. It cannot be picked."],
  ].forEach(([name, text]) => {
    const note = el("div");
    note.append(el("b", "", name), el("span", "", text));
    notes.append(note);
  });
  mount("states").append(notes);

  mount("mobile").append(lines([
    ["Activity", card(activity(people, false))],
    ["Arabic", card(activity(peopleAr, false), "ar")],
  ]));
})();
