(function () {
  const MENU = [
    { key: "home", label: "Home", href: "https://www.cognivum.com/" },
    { key: "about", label: "About", href: "https://www.cognivum.com/#about" },
    { key: "journals", label: "Journals", href: "https://www.cognivum.com/journals" },
    { key: "authors", label: "For Authors", href: "https://www.cognivum.com/#for-authors" },
    { key: "contact", label: "Contact", href: "https://www.cognivum.com/#contact" },
  ];

  const JOURNALS = [
    {
      label: "Journal of Marketing Theory, Research and Applications",
      href: "https://journals.cognivum.com/journal-of-marketing-theory-research-and-applications",
    },
    {
      label: "Cognivum Journal of Business",
      href: "https://journals.cognivum.com/cognivum-journal-of-business",
    },
    {
      label: "Annals of Decision Analytics",
      href: "https://journals.cognivum.com/annals-of-decision-analytics",
    },
  ];

  function makeLink(item, active) {
    const cls = active === item.key ? "cgv-nav__link is-active" : "cgv-nav__link";
    return '<a class="' + cls + '" href="' + item.href + '">' + item.label + "</a>";
  }

  class CognivumGlobalHeader extends HTMLElement {
    connectedCallback() {
      const active = (this.getAttribute("active") || "").toLowerCase();
      const logoSrc = this.getAttribute("logo-src") || "https://www.cognivum.com/assets/cognivum-logo-small.png";
      const logoAlt = this.getAttribute("logo-alt") || "Cognivum Academic Press";

      const home = makeLink(MENU[0], active);
      const about = makeLink(MENU[1], active);
      const journalsCls = active === "journals" ? "cgv-nav__link is-active" : "cgv-nav__link";
      const authors = makeLink(MENU[3], active);
      const contact = makeLink(MENU[4], active);

      const dropdownItems = JOURNALS.map(
        (item) => '<a class="cgv-dropdown__item" href="' + item.href + '">' + item.label + "</a>"
      ).join("");

      this.innerHTML =
        '<header class="cgv-header">' +
        '  <div class="cgv-header__inner">' +
        '    <a class="cgv-brand" href="https://www.cognivum.com/" aria-label="Cognivum home">' +
        '      <img src="' +
        logoSrc +
        '" alt="' +
        logoAlt +
        '" />' +
        "    </a>" +
        '    <button class="cgv-menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="cgvPrimaryNav">' +
        '      <span class="cgv-menu-toggle__bars" aria-hidden="true"></span>' +
        "    </button>" +
        '    <nav class="cgv-nav" id="cgvPrimaryNav" aria-label="Primary">' +
        home +
        about +
        '      <div class="cgv-dropdown">' +
        '        <a class="' +
        journalsCls +
        '" href="https://www.cognivum.com/journals">Journals</a>' +
        '        <div class="cgv-dropdown__menu" role="menu" aria-label="Journals">' +
        dropdownItems +
        "        </div>" +
        "      </div>" +
        authors +
        contact +
        "    </nav>" +
        '    <a class="cgv-cta" href="https://www.cognivum.com/journals">Visit Journals</a>' +
        "  </div>" +
        "</header>";

      this.bindInteractions();
      if (active === "home") this.bindHomeSections();
    }

    bindHomeSections() {
      const main = document.querySelector("main#home");
      const home = this.querySelector('.cgv-nav__link[href="https://www.cognivum.com/"]');
      if (!main || !home) return;

      const sections = ["about", "for-authors", "contact"].map((id) => ({
        section: main.querySelector("#" + id),
        link: this.querySelector('.cgv-nav__link[href$="#' + id + '"]'),
      })).filter(({ section, link }) => section && link);
      if (!sections.length) return;

      const links = [home, ...sections.map(({ link }) => link)];
      const root = document.documentElement;
      let activeLink;
      let framePending = false;
      let offset = 0;

      const update = () => {
        framePending = false;
        let current = home;
        const scroll = window.scrollY;
        if (scroll > 1) {
          for (const { section, link } of sections) {
            if (section.getBoundingClientRect().top <= offset) current = link;
          }
          if (scroll + window.innerHeight >= root.scrollHeight - 2) {
            current = sections[sections.length - 1].link;
          }
        }

        if (current === activeLink) return;
        activeLink = current;
        for (const link of links) {
          link.classList.toggle("is-active", link === current);
          if (link === current) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        }
      };

      const scheduleUpdate = () => {
        if (framePending) return;
        framePending = true;
        window.requestAnimationFrame(update);
      };

      const measure = () => {
        const headerHeight = parseFloat(window.getComputedStyle(root).getPropertyValue("--cgv-header-height"));
        offset = (headerHeight || 84) + 12;
        scheduleUpdate();
      };

      window.addEventListener("scroll", scheduleUpdate, { passive: true });
      window.addEventListener("hashchange", scheduleUpdate);
      window.addEventListener("resize", measure, { passive: true });
      window.addEventListener("pageshow", measure);
      measure();
    }

    bindInteractions() {
      const header = this.querySelector(".cgv-header");
      const toggle = this.querySelector(".cgv-menu-toggle");
      if (!header || !toggle) return;

      const closeMenu = () => {
        header.classList.remove("is-menu-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
      };

      const openMenu = () => {
        header.classList.add("is-menu-open");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close menu");
      };

      const toggleMenu = () => {
        if (header.classList.contains("is-menu-open")) {
          closeMenu();
          return;
        }
        openMenu();
      };

      toggle.addEventListener("click", function (event) {
        event.preventDefault();
        toggleMenu();
      });

      this.addEventListener("click", function (event) {
        if (window.innerWidth > 1040) return;
        const anchor = event.target && event.target.closest ? event.target.closest("a") : null;
        if (anchor) closeMenu();
      });

      document.addEventListener("click", function (event) {
        if (window.innerWidth > 1040) return;
        if (!header.contains(event.target)) closeMenu();
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeMenu();
      });

      window.addEventListener(
        "resize",
        function () {
          if (window.innerWidth > 1040) closeMenu();
        },
        { passive: true }
      );
    }
  }

  if (!customElements.get("cognivum-global-header")) {
    customElements.define("cognivum-global-header", CognivumGlobalHeader);
  }
})();
