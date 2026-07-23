(function () {
  "use strict";

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Mobile nav toggle ---------- */
  var header = document.getElementById("header");
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");

  if (navToggle && header) {
    navToggle.addEventListener("click", function () {
      var isOpen = header.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        header.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Live open / closed status per location ----------
     data-hours is a JSON array of 7 entries (Mon..Sun).
     Each entry is either null (closed all day) or ["HH:MM","HH:MM"].
     Times are interpreted in the visitor's local time, which matches
     Europe/Zurich for the vast majority of real visitors to this site. */
  function parseTime(str) {
    var parts = str.split(":");
    return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
  }

  function updateLocationStatus(card) {
    var badge = card.querySelector("[data-status]");
    if (!badge) return;

    var raw = card.getAttribute("data-hours");
    if (!raw) return;

    var hours;
    try {
      hours = JSON.parse(raw);
    } catch (e) {
      return;
    }

    var now = new Date();
    var dayIndex = (now.getDay() + 6) % 7; // 0 = Monday ... 6 = Sunday
    var today = hours[dayIndex];
    var nowMinutes = now.getHours() * 60 + now.getMinutes();

    badge.classList.remove("status-open", "status-closed");

    if (!today) {
      badge.textContent = "Heute geschlossen";
      badge.classList.add("status-closed");
      return;
    }

    var open = parseTime(today[0]);
    var close = parseTime(today[1]);

    if (nowMinutes >= open && nowMinutes < close) {
      badge.textContent = "Jetzt geöffnet";
      badge.classList.add("status-open");
    } else if (nowMinutes < open) {
      badge.textContent = "Öffnet " + today[0] + " Uhr";
      badge.classList.add("status-closed");
    } else {
      badge.textContent = "Heute geschlossen";
      badge.classList.add("status-closed");
    }
  }

  var locationCards = document.querySelectorAll(".location-card[data-hours]");
  locationCards.forEach(updateLocationStatus);
  // Keep badges fresh for visitors who leave the tab open.
  setInterval(function () {
    locationCards.forEach(updateLocationStatus);
  }, 60000);

  /* ---------- Contact form (FormSubmit.co) ----------
     Posts directly to FormSubmit, which relays the message to
     info@kuhnenlenk.ch. No backend of our own required. */
  var form = document.getElementById("contactForm");
  if (form) {
    var subjectSelect = document.getElementById("subject");
    var subjectField = document.getElementById("formSubject");
    var nextField = document.getElementById("formNext");

    if (nextField) {
      nextField.value = window.location.href.split("#")[0] + "#kontakt-danke";
    }

    if (subjectSelect && subjectField) {
      subjectSelect.addEventListener("change", function () {
        subjectField.value = "Website-Anfrage: " + subjectSelect.value;
      });
    }

    /* Prefill from a "Jetzt bewerben" link on a job detail page,
       e.g. index.html?job=Hilfsb%C3%A4cker#kontakt */
    var jobParam = new URLSearchParams(window.location.search).get("job");
    if (jobParam && subjectSelect && subjectField) {
      subjectSelect.value = "Bewerbung";
      subjectField.value = "Website-Anfrage: Bewerbung – " + jobParam;
      var messageField = document.getElementById("message");
      if (messageField && !messageField.value) {
        messageField.value = "Ich interessiere mich für die Stelle als " + jobParam + ".";
      }
    }
  }

  /* ---------- Thank-you state after form submission ---------- */
  if (window.location.hash === "#kontakt-danke") {
    var contactForm = document.getElementById("contactForm");
    if (contactForm) {
      var thanks = document.createElement("div");
      thanks.className = "form-thanks";
      thanks.innerHTML =
        "<strong>Danke für Ihre Nachricht!</strong>" +
        "<span>Wir melden uns so schnell wie möglich bei Ihnen zurück.</span>";
      contactForm.replaceWith(thanks);
    }
    var contactSection = document.getElementById("kontakt");
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }

  /* ---------- Header: shrink shadow + auto-hide on scroll ---------- */
  var lastScrolled = false;
  var lastY = window.scrollY;
  var hideThreshold = 80; // don't start hiding until we're past the hero area

  window.addEventListener("scroll", function () {
    var y = window.scrollY;

    var scrolled = y > 8;
    if (scrolled !== lastScrolled && header) {
      header.style.boxShadow = scrolled ? "0 8px 24px -16px rgba(36,24,17,0.4)" : "none";
      lastScrolled = scrolled;
    }

    var delta = y - lastY;
    if (header && !header.classList.contains("nav-open") && Math.abs(delta) > 4) {
      if (delta > 0 && y > hideThreshold) {
        header.classList.add("header-hidden"); // scrolling down -> hide
      } else {
        header.classList.remove("header-hidden"); // scrolling up -> reveal
      }
      lastY = y;
    }
  });
})();
