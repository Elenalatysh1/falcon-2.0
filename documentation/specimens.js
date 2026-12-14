/* Specimen layouts shared by component pages: column and row labels once, components in the cells.
   Load before the page scripts that use window.halaSpecimens. */
(function () {
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function matrix(columns, rows, cell) {
    const grid = el("div", "spec-matrix");
    grid.style.setProperty("--cols", columns.length);
    grid.append(el("span"));
    columns.forEach((name) => grid.append(el("span", "spec-matrix-head", name)));
    rows.forEach(([label, value]) => {
      grid.append(el("span", "spec-row", label));
      columns.forEach((name) => grid.append(cell(name, value)));
    });
    return grid;
  }

  /* The label once on the left, the components on the right. A label may be a node. */
  function lines(rows) {
    const list = el("div", "spec-lines");
    rows.forEach(([label, ...items]) => {
      const head = typeof label === "string" ? el("span", "spec-row", label) : label;
      const row = el("div", "spec-items");
      items.forEach((item) => row.append(item));
      list.append(head, row);
    });
    return list;
  }

  function rtl(...nodes) {
    const wrap = el("div", "spec-items");
    wrap.dir = "rtl";
    wrap.lang = "ar";
    nodes.forEach((node) => wrap.append(node));
    return wrap;
  }

  window.halaSpecimens = { el, matrix, lines, rtl };
})();
