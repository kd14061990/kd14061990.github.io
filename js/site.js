(function () {
  const header = document.querySelector(".site-header");
  const menuToggle = document.querySelector(".mobile-menu-toggle");
  const mainNav = document.querySelector(".main-nav");
  const backdrop = document.querySelector(".mobile-nav-backdrop");
  const MOBILE_BP = 768;

  function isMobileNav() {
    return window.innerWidth <= MOBILE_BP;
  }

  function setMenuOpen(open) {
    if (!header || !menuToggle) return;

    header.classList.toggle("site-header--menu-open", open);
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    document.body.classList.toggle("nav-open", open && isMobileNav());

    if (backdrop) {
      backdrop.classList.toggle("is-visible", open);
      backdrop.setAttribute("aria-hidden", open ? "false" : "true");
    }
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      setMenuOpen(!header.classList.contains("site-header--menu-open"));
    });
  }

  if (backdrop) {
    backdrop.addEventListener("click", function () {
      setMenuOpen(false);
    });
  }

  if (mainNav) {
    mainNav.querySelectorAll(".main-nav__link").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuOpen(false);
      });
    });
  }

  window.addEventListener("resize", function () {
    if (!isMobileNav()) {
      setMenuOpen(false);
    }
  });

  document.querySelectorAll(".sidebar-toggle").forEach(function (button) {
    const panelId = button.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    button.addEventListener("click", function () {
      const isOpen = panel.classList.toggle("is-open");
      button.setAttribute("aria-expanded", isOpen ? "true" : "false");
      button.classList.toggle("sidebar-toggle--active", isOpen);
    });
  });

  document.querySelectorAll(".brands-carousel-wrap").forEach(function (wrap) {
    const carousel = wrap.querySelector(".brands-carousel");
    const prevBtn = wrap.querySelector(".brands-carousel__nav--prev");
    const nextBtn = wrap.querySelector(".brands-carousel__nav--next");
    if (!carousel || !prevBtn || !nextBtn) return;

    function getScrollStep() {
      const firstItem = carousel.querySelector(".brand-item");
      if (!firstItem) return 160;
      const styles = window.getComputedStyle(carousel);
      const gap = parseFloat(styles.columnGap || styles.gap || "0") || 0;
      return firstItem.offsetWidth + gap;
    }

    function updateCarouselNav() {
      const maxScroll = carousel.scrollWidth - carousel.clientWidth;
      const scrollable = maxScroll > 4;

      wrap.classList.toggle("is-scrollable", scrollable);
      wrap.classList.toggle("is-at-start", carousel.scrollLeft <= 4);
      wrap.classList.toggle("is-at-end", carousel.scrollLeft >= maxScroll - 4);

      prevBtn.hidden = !scrollable || carousel.scrollLeft <= 4;
      nextBtn.hidden = !scrollable || carousel.scrollLeft >= maxScroll - 4;
    }

    function scrollCarousel(direction) {
      carousel.scrollBy({
        left: direction * getScrollStep() * 2,
        behavior: "smooth",
      });
    }

    prevBtn.addEventListener("click", function () {
      scrollCarousel(-1);
    });

    nextBtn.addEventListener("click", function () {
      scrollCarousel(1);
    });

    carousel.addEventListener("scroll", updateCarouselNav, { passive: true });
    window.addEventListener("resize", updateCarouselNav);
    updateCarouselNav();
  });

  const customDropdowns = [];

  function getDropdownPrefix(wrap) {
    if (wrap.classList.contains("shop-sort-dropdown")) {
      return "shop-sort-dropdown";
    }
    return "search-dropdown";
  }

  function getOptionIconMarkup(prefix) {
    if (prefix === "shop-sort-dropdown") {
      return (
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">' +
        '<path d="M7 16V4M7 4L3 8M7 4l4 4M17 8v12m0 0l4-4m-4 4l-4-4"/></svg>'
      );
    }

    return (
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14">' +
      '<path d="M4 6h16M7 12h10M10 18h4"/></svg>'
    );
  }

  function closeCustomDropdowns(exceptDropdown) {
    customDropdowns.forEach(function (dropdown) {
      if (dropdown !== exceptDropdown) {
        dropdown.close();
      }
    });
  }

  document.querySelectorAll(".custom-dropdown").forEach(function (wrap, wrapIndex) {
    const prefix = getDropdownPrefix(wrap);
    const nativeSelect = wrap.querySelector("." + prefix + "__native");
    if (!nativeSelect) return;

    const panelId = prefix + "-panel-" + wrapIndex;
    const headerText = wrap.dataset.dropdownHeader || nativeSelect.getAttribute("aria-label") || "";
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = prefix + "__trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-controls", panelId);

    const labelledBy = nativeSelect.getAttribute("aria-labelledby");
    if (labelledBy) {
      trigger.setAttribute("aria-labelledby", labelledBy);
    } else if (nativeSelect.getAttribute("aria-label")) {
      trigger.setAttribute("aria-label", nativeSelect.getAttribute("aria-label"));
    }

    trigger.innerHTML =
      '<span class="' + prefix + '__label"></span>' +
      '<svg class="' + prefix + '__chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<path d="M6 9l6 6 6-6"/></svg>';

    const labelEl = trigger.querySelector("." + prefix + "__label");
    const panel = document.createElement("div");
    panel.className = prefix + "__panel";
    panel.id = panelId;
    panel.setAttribute("role", "listbox");
    panel.setAttribute(
      "aria-label",
      nativeSelect.getAttribute("aria-label") || headerText || "Options"
    );
    panel.innerHTML =
      (headerText ? '<p class="' + prefix + '__header">' + headerText + "</p>" : "") +
      '<ul class="' + prefix + '__list" role="presentation"></ul>';

    const listEl = panel.querySelector("." + prefix + "__list");
    const optionButtons = [];
    const optionIcon = getOptionIconMarkup(prefix);

    Array.from(nativeSelect.options).forEach(function (option, index) {
      const item = document.createElement("li");
      item.setAttribute("role", "presentation");
      const button = document.createElement("button");
      button.type = "button";
      button.className = prefix + "__option";
      button.setAttribute("role", "option");
      button.dataset.index = String(index);
      button.innerHTML =
        '<span class="' + prefix + '__option-icon" aria-hidden="true">' +
        optionIcon +
        "</span>" +
        '<span class="' + prefix + '__option-text"></span>' +
        '<svg class="' + prefix + '__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true">' +
        '<path d="M5 13l4 4L19 7"/></svg>';
      button.querySelector("." + prefix + "__option-text").textContent = option.textContent;
      item.appendChild(button);
      listEl.appendChild(item);
      optionButtons.push(button);
    });

    nativeSelect.insertAdjacentElement("afterend", trigger);
    wrap.appendChild(panel);

    const dropdown = {
      isOpen: false,
      open: function () {
        closeCustomDropdowns(dropdown);
        wrap.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
        dropdown.isOpen = true;
        const selectedButton = optionButtons[nativeSelect.selectedIndex];
        if (selectedButton) {
          selectedButton.focus();
        }
      },
      close: function () {
        wrap.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
        dropdown.isOpen = false;
      },
      toggle: function () {
        if (dropdown.isOpen) {
          dropdown.close();
        } else {
          dropdown.open();
        }
      },
    };

    function syncFromNativeSelect() {
      const selectedIndex = nativeSelect.selectedIndex;
      const selectedOption = nativeSelect.options[selectedIndex];
      labelEl.textContent = selectedOption ? selectedOption.textContent : "";
      optionButtons.forEach(function (button, index) {
        const isSelected = index === selectedIndex;
        button.classList.toggle("is-selected", isSelected);
        button.setAttribute("aria-selected", isSelected ? "true" : "false");
      });
    }

    function selectIndex(index) {
      if (index < 0 || index >= nativeSelect.options.length) return;
      nativeSelect.selectedIndex = index;
      nativeSelect.dispatchEvent(new Event("change", { bubbles: true }));
      syncFromNativeSelect();
      dropdown.close();
      trigger.focus();
    }

    trigger.addEventListener("click", function (event) {
      event.stopPropagation();
      dropdown.toggle();
    });

    optionButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        selectIndex(Number(button.dataset.index));
      });
    });

    trigger.addEventListener("keydown", function (event) {
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (!dropdown.isOpen) {
          dropdown.open();
        }
      }
    });

    panel.addEventListener("keydown", function (event) {
      const currentIndex = optionButtons.indexOf(document.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        dropdown.close();
        trigger.focus();
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        const nextIndex = currentIndex < optionButtons.length - 1 ? currentIndex + 1 : 0;
        optionButtons[nextIndex].focus();
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        const prevIndex = currentIndex > 0 ? currentIndex - 1 : optionButtons.length - 1;
        optionButtons[prevIndex].focus();
      }
      if (event.key === "Home") {
        event.preventDefault();
        optionButtons[0].focus();
      }
      if (event.key === "End") {
        event.preventDefault();
        optionButtons[optionButtons.length - 1].focus();
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (currentIndex >= 0) {
          selectIndex(currentIndex);
        }
      }
    });

    nativeSelect.addEventListener("change", syncFromNativeSelect);
    syncFromNativeSelect();
    customDropdowns.push(dropdown);
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".custom-dropdown")) {
      closeCustomDropdowns();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      closeCustomDropdowns();
      setMenuOpen(false);
    }
  });
})();
