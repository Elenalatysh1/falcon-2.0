(function () {
  const page = document.querySelector('[data-page="empty-states"]');
  if (!page || !window.createEmptyAnatomy) return;

  function mount(name) {
    return page.querySelector(`[data-empty="${name}"]`);
  }

  const { el, lines, rtl } = window.halaSpecimens;
  const card = (node) => {
    const box = el("div", "es-box");
    box.append(node);
    return box;
  };

  mount("anatomy").append(createEmptyAnatomy());
  mount("sizes").append(lines([
    ["Inline", card(createEmptyState())],
    ["Page", card(createEmptyState({ size: "page" }))],
    ["Without icon", card(createEmptyState({ showIcon: false }))],
    ["Without action", card(createEmptyState({ showAction: false }))],
    ["Arabic inline", rtl(card(createEmptyState({ lang: "ar" })))],
    ["Arabic page", rtl(card(createEmptyState({ lang: "ar", size: "page", icon: "credit-card", title: "لا بطاقات بعد", body: "اطلب بطاقة افتراضية للبدء في الإنفاق.", action: "طلب بطاقة" })))],
  ]));
  mount("charts").append(createEmptyCharts());
  mount("tables").append(createEmptyTable());
  mount("widgets").append(createEmptyWidgets());
  mount("pages").append(createEmptyPages());
  const phones = createEmptyPhones();
  mount("mobile").append(lines([...phones.children].map((phone) => {
    const label = phone.querySelector(".es-kicker");
    label.remove();
    return [label.textContent, phone];
  })));
  mount("writing").append(createEmptyWriting());
})();