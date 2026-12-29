/* ============================================================
   KATREDDI HARISH — HAVREN portfolio interactions
   Vanilla JS · no libraries · respects prefers-reduced-motion
   ============================================================ */
(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Loader ---------- */
  var loader = document.getElementById("loader");
  var loaderBar = document.getElementById("loaderBar");
  var loaderPct = document.getElementById("loaderPct");

  function finishLoader() {
    if (!loader) return;
    loader.classList.add("is-done");
    window.setTimeout(function () {
      if (loader.parentNode) loader.parentNode.removeChild(loader);
    }, 900);
  }

  if (loader && !reducedMotion) {
    var progress = 0;
    var tick = window.setInterval(function () {
      progress += Math.random() * 16 + 7;
      if (progress >= 100) {
        progress = 100;
        window.clearInterval(tick);
        window.setTimeout(finishLoader, 220);
      }
      if (loaderBar) loaderBar.style.width = progress + "%";
      if (loaderPct) loaderPct.textContent = String(Math.floor(progress)).padStart(2, "0");
    }, 90);
    /* Safety: never trap the visitor behind the loader */
    window.setTimeout(finishLoader, 3200);
  } else {
    finishLoader();
  }

  /* ---------- Navigation: scrolled state + mobile menu ---------- */
  var nav = document.getElementById("nav");
  var burger = document.getElementById("navBurger");
  var navLinks = document.getElementById("navLinks");

  function onScrollNav() {
    if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  function closeMenu() {
    if (!navLinks || !burger) return;
    navLinks.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("modal-open");
  }

  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", String(open));
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("modal-open", open);
    });
    navLinks.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }

  /* ---------- Active nav highlighting ---------- */
  var navAnchors = {};
  document.querySelectorAll("[data-nav]").forEach(function (a) {
    navAnchors[a.getAttribute("data-nav")] = a;
  });
  var sections = ["home", "about", "aerospace", "design", "experience", "skills", "resume", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          Object.keys(navAnchors).forEach(function (key) {
            navAnchors[key].classList.toggle("is-active", key === entry.target.id);
          });
        }
      });
    }, { rootMargin: "-38% 0px -55% 0px" });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (entry.isIntersecting) {
          entry.target.style.transitionDelay = Math.min(i * 70, 280) + "ms";
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Subtle parallax (hero orbit + gateways) ---------- */
  var orbit = document.querySelector(".hero-orbit");
  if (orbit && !reducedMotion) {
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          var y = window.scrollY;
          if (y < window.innerHeight * 1.2) {
            orbit.style.transform = "translateY(" + y * 0.16 + "px)";
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  /* ---------- Custom cursor: flight reticle + pen nib + trail ---------- */
  var cursor = document.getElementById("cursor");
  var trailCanvas = document.getElementById("cursorTrail");
  if (cursor && finePointer && !reducedMotion) {
    document.body.classList.add("has-cursor");
    var mouseX = -100, mouseY = -100, ringX = -100, ringY = -100;
    var points = [];
    var ctx = trailCanvas ? trailCanvas.getContext("2d") : null;

    function sizeCanvas() {
      if (!trailCanvas) return;
      trailCanvas.width = window.innerWidth;
      trailCanvas.height = window.innerHeight;
    }
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);

    document.addEventListener("mousemove", function (e) {
      mouseX = e.clientX;
      mouseY = e.clientY;
      points.push({ x: mouseX, y: mouseY, life: 1 });
      if (points.length > 26) points.shift();
    }, { passive: true });

    document.querySelectorAll("a, button, .work-card, input, select, textarea").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cursor.classList.add("is-hover"); });
      el.addEventListener("mouseleave", function () { cursor.classList.remove("is-hover"); });
    });

    (function animateCursor() {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursor.style.transform = "translate(" + ringX + "px," + ringY + "px)";
      if (ctx) {
        ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);
        for (var i = 1; i < points.length; i++) {
          var p = points[i];
          p.life *= 0.92;
          ctx.beginPath();
          ctx.moveTo(points[i - 1].x, points[i - 1].y);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = "rgba(201,201,201," + (p.life * 0.28).toFixed(3) + ")";
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        points = points.filter(function (pt) { return pt.life > 0.04; });
      }
      window.requestAnimationFrame(animateCursor);
    })();
  }

  /* ---------- Nozzle component explorer ---------- */
  var stations = {
    chamber: {
      index: "Station 01 / 03",
      title: "Combustion Chamber",
      text: "Propellant burns here at the highest pressure and temperature in the engine. Gas velocity is low; nearly all energy is thermal, waiting to be converted into kinetic energy.",
      mach: "Subsonic · M ≪ 1",
      pressure: "Maximum",
      focus: "Combustion stability, cooling"
    },
    throat: {
      index: "Station 02 / 03",
      title: "Throat",
      text: "The narrowest section of the nozzle. Flow chokes here at exactly Mach 1, and this small area sets the engine's mass flow rate — which is why throat sizing drives the whole design.",
      mach: "Sonic · M = 1",
      pressure: "Critical ratio",
      focus: "Area sizing, heat flux, erosion"
    },
    exit: {
      index: "Station 03 / 03",
      title: "Exit Plane",
      text: "Supersonic exhaust leaves here. When exit pressure matches ambient pressure, expansion is optimal — a variable-area nozzle moves this point as altitude changes, recovering thrust a fixed bell would lose.",
      mach: "Supersonic · M > 1",
      pressure: "Matched to ambient (ideal)",
      focus: "Area ratio, altitude compensation"
    }
  };

  var stationIndex = document.getElementById("stationIndex");
  var stationTitle = document.getElementById("stationTitle");
  var stationText = document.getElementById("stationText");
  var stationMach = document.getElementById("stationMach");
  var stationPressure = document.getElementById("stationPressure");
  var stationFocus = document.getElementById("stationFocus");

  function setStation(key) {
    var s = stations[key];
    if (!s) return;
    if (stationIndex) stationIndex.textContent = s.index;
    if (stationTitle) stationTitle.textContent = s.title;
    if (stationText) stationText.textContent = s.text;
    if (stationMach) stationMach.textContent = s.mach;
    if (stationPressure) stationPressure.textContent = s.pressure;
    if (stationFocus) stationFocus.textContent = s.focus;
    document.querySelectorAll(".hotspot").forEach(function (h) {
      h.classList.toggle("is-active", h.getAttribute("data-station") === key);
    });
    document.querySelectorAll(".station-tabs button").forEach(function (b) {
      b.setAttribute("aria-selected", String(b.getAttribute("data-station") === key));
    });
  }

  document.querySelectorAll("[data-station]").forEach(function (el) {
    el.addEventListener("click", function () {
      setStation(el.getAttribute("data-station"));
    });
  });

  /* ---------- Design filter ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var workCards = document.querySelectorAll(".work-card");
  /* Hide any filter tab that has no projects, so visitors never hit an empty state. */
  filterBtns.forEach(function (btn) {
    var f = btn.getAttribute("data-filter");
    if (f === "all") return;
    var count = 0;
    workCards.forEach(function (card) {
      if ((card.getAttribute("data-cat") || "").split(/\s+/).indexOf(f) !== -1) count++;
    });
    if (count === 0) btn.hidden = true;
  });

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var filter = btn.getAttribute("data-filter");
      filterBtns.forEach(function (b) {
        var active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      var visible = 0;
      workCards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
        var show = filter === "all" || cats.indexOf(filter) !== -1;
        card.classList.toggle("is-hidden", !show);
        if (show) {
          visible++;
          card.classList.add("is-visible");
        }
      });
    });
  });

  /* ---------- Project modal ---------- */
  var projects = {
    getmyserv: {
      title: "GetMyServ — Compare Quotes",
      cat: "03 Social Media Design · 04 Poster Design · Case Study",
      desc: "Social media campaign for GetMyServ, a UAE B2B corporate services marketplace. The poster and matching story make the post–compare–choose model instantly readable: three sample provider cards with price, timeline and a Best Value highlight, trust cues for verified partners and UAE compliance, and a premium Dubai skyline in the brand's deep-green palette. Researched the brand first, built the hierarchy headline-first, designed and refined in Adobe Illustrator with Montserrat and Inter, then adapted one design system across poster (1080 × 1350) and story (1080 × 1920) formats with editable source files.",
      tags: ["Adobe Illustrator", "Instagram Poster", "Story Design", "B2B Marketing", "Montserrat · Inter"],
      img: "assets/getmyserv-poster.svg",
      alt: "GetMyServ Compare quotes Instagram poster",
      fallback: "GETMYSERV",
      contain: true
    },
    beancraft: {
      title: "BeanCraft",
      cat: "01 Brand Identity · 02 Logo Design",
      desc: "Complete brand identity for BeanCraft — logo, colour system and brand board built around a warm, premium coffee-house character with clean typography and a confident visual hierarchy.",
      tags: ["Brand Identity", "Logo Design", "Brand Board"],
      img: "assets/beancraft-logo-4x3.svg",
      alt: "BeanCraft brand identity board",
      fallback: "BEANCRAFT"
    },
    gowan: {
      title: "Gowan Biotech",
      cat: "02 Logo Design · Branding · Social Media",
      desc: "Logo and branding support created during my web designing internship at Gowan Biotech (Jun 2025) — visual assets and social-media content for the company's digital presence.",
      tags: ["Logo Design", "Branding", "Social Media", "Internship"],
      img: "assets/gowan-logo-4x3.svg",
      alt: "Gowan Biotech logo",
      fallback: "GOWAN BIOTECH",
      light: true
    },
    avia: {
      title: "AVIA — Concept",
      cat: "01 Brand Identity · Concept",
      desc: "Aerospace identity concept exploring how a launch company could look: precise letterforms, flight-path geometry and a restrained dark system. This is a self-initiated concept, not client work.",
      tags: ["Identity Concept", "Aerospace", "Typography"],
      fallback: "AVIA"
    },
    nss: {
      title: "NSS Cell HITS",
      cat: "04 Poster Design · Event Communication",
      desc: "As Designing Team Head of the NSS Cell at HITS, I lead event communication design — posters, banners, invitations and certificates that keep a consistent, recognisable identity across every campus event.",
      tags: ["Posters", "Banners", "Invitations", "Certificates", "Design Leadership"],
      fallback: "NSS CELL · HITS"
    },
    cards: {
      title: "Business & Product Cards",
      cat: "05 Print Design · Brand Collateral",
      desc: "Print-ready business and product card designs — compact brand collateral where typography, spacing and finish carry the entire identity in the palm of a hand.",
      tags: ["Print Design", "Business Cards", "Product Cards"],
      fallback: "PRINT — CARDS"
    },
    exploration: {
      title: "Design Exploration 001",
      cat: "04 Poster Design · 03 Social Media Design",
      desc: "An entry from my ongoing design exploration series — poster and social-media creative experiments refining composition, type scale and dark premium aesthetics.",
      tags: ["Poster Design", "Social Media", "Exploration"],
      img: "assets/design-exploration-001.webp",
      alt: "Design Exploration 001 artwork",
      fallback: "EXPLORATION — 001"
    }
  };

  var modal = document.getElementById("projectModal");
  var modalMedia = document.getElementById("modalMedia");
  var modalCat = document.getElementById("modalCat");
  var modalTitle = document.getElementById("modalTitle");
  var modalDesc = document.getElementById("modalDesc");
  var modalTags = document.getElementById("modalTags");
  var modalClose = document.getElementById("modalClose");
  var lastFocused = null;

  function openModal(key, trigger) {
    var p = projects[key];
    if (!p || !modal) return;
    lastFocused = trigger || document.activeElement;
    modalCat.textContent = p.cat;
    modalTitle.textContent = p.title;
    modalDesc.textContent = p.desc;
    modalTags.innerHTML = "";
    p.tags.forEach(function (t) {
      var li = document.createElement("li");
      li.textContent = t;
      modalTags.appendChild(li);
    });
    modalMedia.className = "modal-media" + (p.light ? " modal-media--light" : "") + (p.contain ? " modal-media--contain" : "");
    modalMedia.innerHTML = "";
    var fallback = document.createElement("span");
    fallback.className = "work-fallback";
    fallback.textContent = p.fallback;
    modalMedia.appendChild(fallback);
    if (p.img) {
      var img = document.createElement("img");
      img.src = p.img;
      img.alt = p.alt || p.title;
      img.onerror = function () { img.classList.add("img-missing"); };
      modalMedia.appendChild(img);
    }
    modal.hidden = false;
    document.body.classList.add("modal-open");
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  workCards.forEach(function (card) {
    card.addEventListener("click", function () {
      openModal(card.getAttribute("data-project"), card);
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(card.getAttribute("data-project"), card);
      }
    });
  });

  if (modal) {
    modal.querySelector("[data-close]").addEventListener("click", closeModal);
    if (modalClose) modalClose.addEventListener("click", closeModal);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeModal();
        closeMenu();
      }
      /* Simple focus trap inside the open modal */
      if (e.key === "Tab" && !modal.hidden) {
        var focusables = modal.querySelectorAll("button, a[href]");
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- Contact form → mailto ---------- */
  var form = document.getElementById("contactForm");
  var formStatus = document.getElementById("formStatus");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("cfName").value.trim();
      var email = document.getElementById("cfEmail").value.trim();
      var type = document.getElementById("cfType").value;
      var message = document.getElementById("cfMsg").value.trim();

      if (!name || !email || !message) {
        if (formStatus) formStatus.textContent = "Please fill in your name, email and message first.";
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (formStatus) formStatus.textContent = "That email address doesn't look complete — please check it.";
        return;
      }

      var subject = encodeURIComponent(type + " — enquiry from " + name);
      var body = encodeURIComponent(
        "Hello Harish,\n\n" + message +
        "\n\n— " + name + "\n" + email +
        "\nEnquiry type: " + type
      );
      window.location.href =
        "mailto:katreddiharish@gmail.com?subject=" + subject + "&body=" + body;
      if (formStatus) {
        formStatus.textContent = "Opening your email app with the message ready — just press send there.";
      }
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Click thrust: exhaust plume bursts from behind every click ---------- */
  (function () {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var canvas = document.createElement("canvas");
    canvas.className = "thrust-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);
    var ctx = canvas.getContext("2d");
    var particles = [];
    var raf = null;
    var lastX = null, lastY = null, velX = 0, velY = 1;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    document.addEventListener("pointermove", function (e) {
      if (lastX !== null) {
        velX = e.clientX - lastX;
        velY = e.clientY - lastY;
      }
      lastX = e.clientX; lastY = e.clientY;
    }, { passive: true });

    function spawn(x, y) {
      /* Exhaust fires backward: opposite to cursor travel, default downward */
      var speed = Math.hypot(velX, velY);
      var bx = speed > 2 ? -velX / speed : 0;
      var by = speed > 2 ? -velY / speed : 1;
      var baseAngle = Math.atan2(by, bx);
      var count = 46;
      for (var i = 0; i < count; i++) {
        var spread = (Math.random() - 0.5) * 0.85;
        var angle = baseAngle + spread;
        var power = 2.2 + Math.random() * 6.5 * (1 - Math.abs(spread));
        var life = 34 + Math.random() * 30;
        var kind = Math.random();
        particles.push({
          x: x, y: y,
          vx: Math.cos(angle) * power,
          vy: Math.sin(angle) * power,
          life: life, maxLife: life,
          size: kind < 0.22 ? 3.2 + Math.random() * 3.4 : 1 + Math.random() * 2.2,
          /* white-hot core -> silver smoke -> burgundy embers */
          color: kind < 0.3 ? "255,244,230" : kind < 0.62 ? "205,205,212" : kind < 0.85 ? "160,32,52" : "110,16,32",
          drag: 0.92 + Math.random() * 0.04,
          grow: kind >= 0.3 && kind < 0.62 ? 0.09 : 0.015
        });
      }
      /* Core flash */
      particles.push({ x: x, y: y, vx: bx * 1.4, vy: by * 1.4, life: 12, maxLife: 12,
        size: 13, color: "255,250,240", drag: 0.9, grow: 0.55 });
      /* Shockwave ring */
      var ring = document.createElement("span");
      ring.className = "thrust-ring";
      ring.style.left = x + "px";
      ring.style.top = y + "px";
      document.body.appendChild(ring);
      setTimeout(function () { ring.remove(); }, 600);
      if (!raf) raf = requestAnimationFrame(tick);
    }

    function tick() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = "lighter";
      particles = particles.filter(function (p) { return p.life > 0; });
      for (var i = 0; i < particles.length; i++) {
        var p = particles[i];
        p.life--;
        p.x += p.vx; p.y += p.vy;
        p.vx *= p.drag; p.vy *= p.drag;
        p.vy += 0.035; /* exhaust settles downward */
        p.size += p.grow;
        var alpha = Math.max(p.life / p.maxLife, 0);
        var grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
        grad.addColorStop(0, "rgba(" + p.color + "," + (alpha * 0.95) + ")");
        grad.addColorStop(0.55, "rgba(" + p.color + "," + (alpha * 0.38) + ")");
        grad.addColorStop(1, "rgba(" + p.color + ",0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
      raf = particles.length ? requestAnimationFrame(tick) : null;
      if (!raf) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }

    document.addEventListener("pointerdown", function (e) {
      spawn(e.clientX, e.clientY);
    }, { passive: true });
  })();

})();
