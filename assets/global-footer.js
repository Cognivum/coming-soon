(function () {
  class CognivumGlobalFooter extends HTMLElement {
    connectedCallback() {
      const year = new Date().getFullYear();
      this.innerHTML =
        '<footer class="cgv-footer">' +
        '  <div class="cgv-footer__inner">' +
        '    <p><span class="cgv-footer__copyright">&copy; ' +
        year +
        ' Cognivum Academic Press.</span> <span class="cgv-footer__rights">All rights reserved.</span></p>' +
        '    <a class="cgv-back-to-top" href="#top" aria-label="Back to top" title="Back to top">&#8593;</a>' +
        "  </div>" +
        "</footer>";

      const backToTop = this.querySelector(".cgv-back-to-top");
      backToTop.addEventListener("click", (event) => {
        if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
            event.ctrlKey || event.shiftKey || event.altKey) return;
        if (!("scrollBehavior" in document.documentElement.style) ||
            window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        if (window.location.hash !== backToTop.hash) {
          window.history.pushState(window.history.state, "", backToTop.hash);
        }
        event.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  if (!customElements.get("cognivum-global-footer")) {
    customElements.define("cognivum-global-footer", CognivumGlobalFooter);
  }
})();
