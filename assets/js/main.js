/* ==========================================================================
   LicenScope — Interactive Vanilla JS
   Features:
   1. Sticky header scroll state
   2. Dynamic copyright year
   3. Accessible mobile slide-over drawer (focus trap + Escape + backdrop)
   4. WCAG 1.4.13 Affiliate popover (hover, focus, click/tap, Escape dismissal)
   5. Homepage quick search redirect to reviews.html?q=...
   6. Reviews & Blogs live search + category filter pills + URL query support
   7. FAQ accordion Expand All / Collapse All controls
   8. Contact form client-side validation (India +91 phone check)
   ========================================================================== */

(function () {
  "use strict";

  /* 1. Sticky Header Scroll Shadow */
  const header = document.querySelector(".site-header");
  if (header) {
    const syncHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 10);
    };
    syncHeader();
    window.addEventListener("scroll", syncHeader, { passive: true });
  }

  /* 2. Dynamic Copyright Year */
  const currentYear = String(new Date().getFullYear());
  document.querySelectorAll(".js-year").forEach((el) => {
    el.textContent = currentYear;
  });

  /* 3. Accessible Mobile Slide-Over Drawer */
  const menuToggle = document.querySelector(".mobile-menu-toggle");
  const drawer = document.getElementById("mobile-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const drawerClose = document.querySelector(".drawer-close");

  if (menuToggle && drawer && backdrop) {
    let lastFocused = null;

    const getFocusable = () =>
      Array.from(
        drawer.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );

    const openDrawer = () => {
      lastFocused = document.activeElement;
      drawer.classList.add("is-open");
      backdrop.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      menuToggle.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
      const focusable = getFocusable();
      if (focusable[0]) {
        focusable[0].focus();
      }
    };

    const closeDrawer = () => {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      menuToggle.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    };

    menuToggle.addEventListener("click", () => {
      if (drawer.classList.contains("is-open")) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });

    if (drawerClose) {
      drawerClose.addEventListener("click", closeDrawer);
    }

    backdrop.addEventListener("click", closeDrawer);

    document.addEventListener("keydown", (event) => {
      if (!drawer.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }
      if (event.key === "Tab") {
        const focusable = getFocusable();
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    drawer.querySelectorAll("a[href]").forEach((link) => {
      link.addEventListener("click", () => {
        if (drawer.classList.contains("is-open")) {
          closeDrawer();
        }
      });
    });
  }

  /* 4. WCAG 1.4.13 Affiliate Hover / Focus / Click Popover */
  const affiliateWraps = document.querySelectorAll(".nav-affiliate-wrap");
  affiliateWraps.forEach((wrap) => {
    const trigger = wrap.querySelector(".nav-affiliate-btn");
    const popover = wrap.querySelector(".affiliate-popover");
    if (!trigger || !popover) return;

    let closeTimer = null;

    const clearCloseTimer = () => {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
    };

    const setExpanded = (isOpen) => {
      trigger.setAttribute("aria-expanded", String(isOpen));
    };

    const openPopover = () => {
      clearCloseTimer();
      wrap.classList.remove("is-dismissed");
      wrap.classList.add("is-open");
      setExpanded(true);
    };

    const closePopover = (dismiss = false) => {
      clearCloseTimer();
      wrap.classList.remove("is-open");
      if (dismiss) {
        wrap.classList.add("is-dismissed");
      }
      setExpanded(false);
    };

    /* Hover (pointerenter/pointerleave) with generous bridge grace */
    wrap.addEventListener("pointerenter", () => {
      clearCloseTimer();
      wrap.classList.remove("is-dismissed");
      setExpanded(true);
    });

    wrap.addEventListener("pointerleave", () => {
      clearCloseTimer();
      closeTimer = window.setTimeout(() => {
        if (!wrap.classList.contains("is-open")) {
          wrap.classList.remove("is-dismissed");
          if (!wrap.contains(document.activeElement)) {
            setExpanded(false);
          }
        }
      }, 140);
    });

    /* Keyboard focus */
    wrap.addEventListener("focusin", () => {
      clearCloseTimer();
      if (!wrap.classList.contains("is-dismissed")) {
        setExpanded(true);
      }
    });

    wrap.addEventListener("focusout", (event) => {
      if (!wrap.contains(event.relatedTarget)) {
        closePopover(false);
        wrap.classList.remove("is-dismissed");
      }
    });

    /* Click / Tap toggle */
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (wrap.classList.contains("is-open")) {
        closePopover(true);
      } else {
        openPopover();
      }
    });

    /* Escape key dismissal (WCAG 1.4.13) */
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        const isActive =
          wrap.classList.contains("is-open") ||
          wrap.matches(":hover") ||
          wrap.contains(document.activeElement);
        if (isActive) {
          closePopover(true);
        }
      }
    });

    /* Outside click dismissal */
    document.addEventListener("click", (event) => {
      if (!wrap.contains(event.target)) {
        closePopover(false);
        wrap.classList.remove("is-dismissed");
      }
    });
  });

  /* 5. Homepage Quick Search Redirect */
  const homeSearchForm = document.getElementById("home-search-form");
  if (homeSearchForm) {
    homeSearchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const input = homeSearchForm.querySelector("input");
      const query = input ? input.value.trim() : "";
      window.location.href = query
        ? `reviews.html?q=${encodeURIComponent(query)}`
        : "reviews.html";
    });
  }

  /* 6. Reviews & Blogs Live Filtering + Keyword Search */
  const filterRoot = document.querySelector("[data-filter-root]");
  if (filterRoot) {
    const items = Array.from(filterRoot.querySelectorAll("[data-filter-item]"));
    const pills = Array.from(filterRoot.querySelectorAll("[data-filter-category]"));
    const searchInput = filterRoot.querySelector("[data-filter-search]");
    const countEl = filterRoot.querySelector("[data-filter-count]");
    const emptyEl = filterRoot.querySelector("[data-filter-empty]");
    const resetBtn = filterRoot.querySelector("[data-filter-reset]");

    let activeCategory = "all";

    const params = new URLSearchParams(window.location.search);
    const paramCat = params.get("category");
    const paramQ = params.get("q");

    if (paramCat) {
      const matched = pills.find(
        (btn) => btn.dataset.filterCategory.toLowerCase() === paramCat.toLowerCase()
      );
      if (matched) activeCategory = matched.dataset.filterCategory;
    }

    if (paramQ && searchInput) {
      searchInput.value = paramQ;
    }

    const applyFilter = () => {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      let visible = 0;

      pills.forEach((btn) => {
        const selected = btn.dataset.filterCategory === activeCategory;
        btn.classList.toggle("is-active", selected);
        btn.setAttribute("aria-pressed", String(selected));
      });

      items.forEach((item) => {
        const cats = (item.dataset.category || "")
          .toLowerCase()
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        const haystack = (
          item.textContent +
          " " +
          (item.dataset.keywords || "")
        ).toLowerCase();

        const matchCat =
          activeCategory === "all" ||
          cats.includes(activeCategory.toLowerCase());
        const matchQuery = !query || haystack.includes(query);
        const show = matchCat && matchQuery;

        item.hidden = !show;
        if (show) visible += 1;
      });

      if (countEl) {
        const noun = filterRoot.dataset.itemNoun || "review";
        const plural = visible === 1 ? noun : `${noun}s`;
        countEl.textContent = `Showing ${visible} of ${items.length} ${plural}`;
      }

      if (emptyEl) {
        emptyEl.classList.toggle("is-visible", visible === 0);
      }
    };

    pills.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.filterCategory;
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        activeCategory = "all";
        if (searchInput) searchInput.value = "";
        applyFilter();
        if (searchInput) searchInput.focus();
      });
    }

    applyFilter();
  }

  /* 7. FAQ Expand All / Collapse All */
  const faqExpandBtn = document.getElementById("faq-expand-all");
  const faqCollapseBtn = document.getElementById("faq-collapse-all");
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));

  if (faqItems.length > 0) {
    if (faqExpandBtn) {
      faqExpandBtn.addEventListener("click", () => {
        faqItems.forEach((item) => {
          item.open = true;
        });
      });
    }
    if (faqCollapseBtn) {
      faqCollapseBtn.addEventListener("click", () => {
        faqItems.forEach((item) => {
          item.open = false;
        });
      });
    }
  }

  /* 8. Contact Form Client-Side Validation (India +91 check) */
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const statusBox = document.getElementById("contact-form-status");
    const subjectSelect = contactForm.querySelector("#contact-subject");

    const prefillSubject = new URLSearchParams(window.location.search).get("subject");
    if (subjectSelect && prefillSubject) {
      const opt = Array.from(subjectSelect.options).find(
        (o) => o.value.toLowerCase() === prefillSubject.toLowerCase()
      );
      if (opt) subjectSelect.value = opt.value;
    }

    const setFieldError = (input, message) => {
      const errorEl = document.getElementById(`${input.id}-error`);
      if (message) {
        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");
      } else {
        input.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
      }
      if (errorEl) errorEl.textContent = message;
    };

    const validateIndianPhone = (raw) => {
      const cleaned = raw.trim();
      if (!cleaned) return true; // optional field
      const digits = cleaned.replace(/[\s\-()]/g, "");
      return /^(?:\+91|91|0)?[6-9]\d{9}$/.test(digits);
    };

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      let valid = true;

      const nameInput = contactForm.querySelector("#contact-name");
      const emailInput = contactForm.querySelector("#contact-email");
      const phoneInput = contactForm.querySelector("#contact-phone");
      const messageInput = contactForm.querySelector("#contact-message");
      const consentInput = contactForm.querySelector("#contact-consent");

      if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
        setFieldError(nameInput, "Please enter your full name (minimum 2 characters).");
        valid = false;
      } else {
        setFieldError(nameInput, "");
      }

      const emailVal = emailInput.value.trim();
      if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
        setFieldError(emailInput, "Please enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailInput, "");
      }

      if (!validateIndianPhone(phoneInput.value)) {
        setFieldError(
          phoneInput,
          "Enter a valid 10-digit Indian mobile number (e.g. +91 98401 38642) or leave blank."
        );
        valid = false;
      } else {
        setFieldError(phoneInput, "");
      }

      if (!messageInput.value.trim() || messageInput.value.trim().length < 20) {
        setFieldError(
          messageInput,
          "Please share at least 20 characters describing your inquiry or correction."
        );
        valid = false;
      } else {
        setFieldError(messageInput, "");
      }

      if (consentInput && !consentInput.checked) {
        setFieldError(
          consentInput,
          "Please acknowledge the Privacy Policy before sending your draft."
        );
        valid = false;
      } else if (consentInput) {
        setFieldError(consentInput, "");
      }

      if (!valid) {
        if (statusBox) {
          statusBox.className = "form-status is-visible error";
          statusBox.textContent =
            "Please fix the highlighted fields above before submitting your inquiry.";
        }
        const firstInvalid = contactForm.querySelector(".is-invalid");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const subject = subjectSelect ? subjectSelect.value : "Editorial Inquiry";
      const bodyLines = [
        `Name: ${nameInput.value.trim()}`,
        `Email: ${emailVal}`,
        phoneInput.value.trim() ? `Phone: ${phoneInput.value.trim()}` : null,
        `Topic: ${subject}`,
        "",
        messageInput.value.trim(),
      ]
        .filter(Boolean)
        .join("\n");

      const mailtoHref = `mailto:editorial@licenscope.in?subject=${encodeURIComponent(
        `[LicenScope] ${subject}`
      )}&body=${encodeURIComponent(bodyLines)}`;

      if (statusBox) {
        statusBox.className = "form-status is-visible success";
        statusBox.innerHTML =
          'Validation passed! Your message draft has been prepared for <strong>editorial@licenscope.in</strong>. If your email client does not open automatically, email <a class="text-link" href="mailto:editorial@licenscope.in">editorial@licenscope.in</a> or call <a class="text-link" href="tel:+919840138642">+91 98401 38642</a>.';
      }

      window.location.href = mailtoHref;
    });
  }
})();
