/*
 * createLink({ label, href, size }) → <a class="link">
 * Figma "Link": Label, Label (Arabic), Size (S), Direction (from dir).
 * Without href it renders a <button> so it still works with the keyboard.
 */
(function () {
  function createLink(options = {}) {
    const { label = "", href, size = "s" } = options;
    const node = document.createElement(href ? "a" : "button");
    node.className = "link";
    node.dataset.size = size;
    if (href) node.href = href;
    else node.type = "button";
    node.textContent = label;
    return node;
  }
  window.createLink = createLink;
})();
