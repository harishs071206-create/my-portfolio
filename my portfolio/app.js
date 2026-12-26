(() => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // --- Theme Management with Smooth Color Interpolation ---
  const themeLabel = document.getElementById("themeLabel");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  let targetRgb1 = [0, 212, 255];
  let targetRgb2 = [20, 191, 188];
  let targetRgb3 = [94, 234, 212];

  let curRgb1 = [0, 212, 255];
  let curRgb2 = [20, 191, 188];
  let curRgb3 = [94, 234, 212];

  let activeRgb1 = "0, 212, 255";
  let activeRgb2 = "20, 191, 188";
  let activeRgb3 = "94, 234, 212";

  function parseRgbArr(str, fallback) {
    const parts = (str || "").split(",").map(n => parseFloat(n.trim()));
    if (parts.length === 3 && parts.every(n => !Number.isNaN(n))) return parts;
    return fallback;
  }

  function hexToRgbArr(hex, fallback) {
    if (hex && hex.startsWith("#") && hex.length === 7) {
      return [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16)
      ];
    }
    return fallback;
  }

  function syncThemeColors(snap = false) {
    const styles = getComputedStyle(document.body);
    targetRgb1 = parseRgbArr(styles.getPropertyValue("--canvas-rgb").trim(), [0, 212, 255]);
    targetRgb2 = parseRgbArr(styles.getPropertyValue("--canvas-rgb-2").trim(), [20, 191, 188]);
    targetRgb3 = hexToRgbArr(styles.getPropertyValue("--accent-3").trim(), [94, 234, 212]);
    if (snap) {
      curRgb1 = targetRgb1.slice();
      curRgb2 = targetRgb2.slice();
      curRgb3 = targetRgb3.slice();
    }
  }

  function stepThemeColorLerp() {
    const k = reducedMotion ? 1 : 0.08;
    for (let i = 0; i < 3; i++) {
      curRgb1[i] += (targetRgb1[i] - curRgb1[i]) * k;
      curRgb2[i] += (targetRgb2[i] - curRgb2[i]) * k;
      curRgb3[i] += (targetRgb3[i] - curRgb3[i]) * k;
    }
    activeRgb1 = `${Math.round(curRgb1[0])}, ${Math.round(curRgb1[1])}, ${Math.round(curRgb1[2])}`;
    activeRgb2 = `${Math.round(curRgb2[0])}, ${Math.round(curRgb2[1])}, ${Math.round(curRgb2[2])}`;
    activeRgb3 = `${Math.round(curRgb3[0])}, ${Math.round(curRgb3[1])}, ${Math.round(curRgb3[2])}`;
  }

  function themeLerpLoop() {
    stepThemeColorLerp();
    if (!reducedMotion) requestAnimationFrame(themeLerpLoop);
  }
  themeLerpLoop();

  function applyEmberTheme() {
    document.body.dataset.theme = "ember";
    if (themeLabel) themeLabel.textContent = "Ember";
    if (themeMeta) themeMeta.setAttribute("content", "#08040b");
    syncThemeColors(true);
  }
  applyEmberTheme();

  // --- Toast Notification ---
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  const enquiryForm = document.getElementById("enquiryForm");
  const whatsappMessageBtn = document.getElementById("whatsappMessageBtn");
  if (enquiryForm && whatsappMessageBtn) {
    whatsappMessageBtn.addEventListener("click", () => {
      if (!enquiryForm.reportValidity()) return;
      const formData = new FormData(enquiryForm);
      const message = [
        "Portfolio inquiry",
        `Name: ${formData.get("name")}`,
        `Email: ${formData.get("email")}`,
        "",
        String(formData.get("message"))
      ].join("\n");
      const whatsappUrl = `https://wa.me/919629627712?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  }

  // --- Mobile Navigation ---
  const menuBtn = document.getElementById("menuBtn");
  const navLinks = document.getElementById("navLinks");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });
    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --- Scroll Progress & Active Section ---
  const scrollBar = document.getElementById("scrollProgress");
  const sections = document.querySelectorAll("main section[id]");
  const navItems = document.querySelectorAll(".nav-links a");

  function updateScrollBar() {
    if (!scrollBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    scrollBar.style.width = `${pct.toFixed(2)}%`;
  }
  window.addEventListener("scroll", updateScrollBar, { passive: true });
  updateScrollBar();

  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navItems.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      }
    });
  }, { rootMargin: "-35% 0px -55% 0px" });
  sections.forEach(sec => sectionObserver.observe(sec));

  // --- Reveal on Scroll & 3D Module Scroll Entrance ---
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.06 });
  document.querySelectorAll(".reveal").forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.96) el.classList.add("visible");
    else revealObserver.observe(el);
  });

  const scroll3dTargets = document.querySelectorAll(
    ".about-profile-card, .about-timeline-entry, .radar-card, .skill-card, .project-card, .certificate-card, .social-card, .enquiry-form"
  );
  const scroll3dObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        scroll3dObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -3% 0px" });

  scroll3dTargets.forEach((el, idx) => {
    if (reducedMotion) {
      el.classList.add("is-in");
      return;
    }
    el.classList.add("scroll-3d");
    el.style.setProperty("--reveal-delay", `${(idx % 3) * 75}ms`);
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      requestAnimationFrame(() => el.classList.add("is-in"));
    } else {
      scroll3dObserver.observe(el);
    }
  });

  // --- Typewriter Role Rotator ---
  const roleEl = document.getElementById("roleDynamic");
  const roles = [
    "AI & Machine Learning",
    "Data Science & Analytics",
    "Web Application Developer",
    "Python, Java & SQL"
  ];
  if (roleEl && !reducedMotion) {
    let rIdx = 0;
    let charIdx = roles[0].length;
    let deleting = true;
    let waitTicks = 18;

    setInterval(() => {
      if (waitTicks > 0) {
        waitTicks--;
        return;
      }
      const word = roles[rIdx];
      if (deleting) {
        charIdx--;
        roleEl.textContent = word.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          rIdx = (rIdx + 1) % roles.length;
          waitTicks = 4;
        }
      } else {
        charIdx++;
        roleEl.textContent = word.slice(0, charIdx);
        if (charIdx >= word.length) {
          deleting = true;
          waitTicks = 22;
        }
      }
    }, 68);
  }

  // --- Shared Pointer & Smooth Scroll Physics ---
  const spotlight = document.getElementById("cursorSpotlight");
  const sharedPointer = { nx: 0, ny: 0, sx: 0, sy: 0, px: -999, py: -999 };
  const scrollState = {
    rawY: window.scrollY || 0,
    lastRawY: window.scrollY || 0,
    smoothY: window.scrollY || 0,
    velocity: 0,
    ratio: 0,
    depth: 0,
    spin: 0
  };

  function stepScrollPhysics() {
    scrollState.rawY = window.scrollY || window.pageYOffset || 0;
    const delta = scrollState.rawY - scrollState.lastRawY;
    scrollState.lastRawY = scrollState.rawY;

    if (reducedMotion) {
      scrollState.smoothY = scrollState.rawY;
      scrollState.velocity = 0;
    } else {
      scrollState.smoothY += (scrollState.rawY - scrollState.smoothY) * 0.14;
      scrollState.velocity += (delta - scrollState.velocity) * 0.22;
      scrollState.spin += scrollState.velocity * 0.0022;
    }

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollState.ratio = Math.min(1, Math.max(0, scrollState.smoothY / maxScroll));
    scrollState.depth = scrollState.smoothY / Math.max(1, window.innerHeight);

    if (!reducedMotion) requestAnimationFrame(stepScrollPhysics);
  }
  stepScrollPhysics();

  if (finePointer) {
    window.addEventListener("pointermove", e => {
      sharedPointer.nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      sharedPointer.ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      sharedPointer.px = e.clientX;
      sharedPointer.py = e.clientY;
      if (spotlight && !reducedMotion) {
        spotlight.style.left = `${e.clientX}px`;
        spotlight.style.top = `${e.clientY}px`;
      }
    }, { passive: true });
  }

  if (finePointer && !reducedMotion) {
    const avatarFrameEl = document.getElementById("avatarFrame");
    const tiltTargets = document.querySelectorAll(
      ".profile-card, .skill-card, .project-card, .certificate-card, .about-story, .radar-card"
    );
    tiltTargets.forEach(card => {
      card.classList.add("tilt-card");
      card.addEventListener("pointermove", e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        card.style.setProperty("--pointer-x", `${(x * 100).toFixed(2)}%`);
        card.style.setProperty("--pointer-y", `${(y * 100).toFixed(2)}%`);
        card.style.setProperty("--rotate-y", `${((x - 0.5) * 11).toFixed(2)}deg`);
        card.style.setProperty("--rotate-x", `${((0.5 - y) * 11).toFixed(2)}deg`);
        if (card.id === "profileCard" && avatarFrameEl) {
          avatarFrameEl.style.setProperty("--img-x", `${((x - 0.5) * 12).toFixed(2)}px`);
          avatarFrameEl.style.setProperty("--img-y", `${((y - 0.5) * 12).toFixed(2)}px`);
        }
      });
      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rotate-x", "0deg");
        card.style.setProperty("--rotate-y", "0deg");
        if (card.id === "profileCard" && avatarFrameEl) {
          avatarFrameEl.style.setProperty("--img-x", "0px");
          avatarFrameEl.style.setProperty("--img-y", "0px");
        }
      });
    });

    document.querySelectorAll(".magnetic").forEach(btn => {
      btn.addEventListener("pointermove", e => {
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width * 0.5)) * 0.16;
        const dy = (e.clientY - (r.top + r.height * 0.5)) * 0.16;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  // --- Interactive Filters (Skills & Projects) ---
  function bindFilterGroup(barId, itemSelector) {
    const bar = document.getElementById(barId);
    if (!bar) return;
    const buttons = bar.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(itemSelector);
    buttons.forEach(btn => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        buttons.forEach(b => b.classList.toggle("active", b === btn));
        items.forEach(item => {
          const cats = (item.dataset.category || "").split(" ");
          const show = filter === "all" || cats.includes(filter);
          item.classList.toggle("is-hidden", !show);
        });
      });
    });
  }
  bindFilterGroup("skillFilters", ".skill-card");
  bindFilterGroup("projectFilters", ".project-card");
  bindFilterGroup("certFilters", ".cert-module");

  // --- Project Case Study Modal ---
  const projectData = {
    ot: {
      code: "PROJECT_01 · FEATURED ARCHITECTURE",
      title: "Intelligent OT Scheduling",
      summary:
        "A scheduling system concept engineered to coordinate operating-room time slots, surgical staff availability, equipment readiness, and emergency priority queues.",
      architecture: [
        "Priority-aware slot allocation separating elective and emergency procedures",
        "Resource constraint checks across rooms, staff rosters, and medical equipment",
        "Conflict detection and timeline visualization via a clean web interface"
      ],
      stack: [
        "Python scheduling logic and constraint handling",
        "Web application front-end for schedule visibility",
        "Structured state modeling for rooms, teams, and equipment"
      ],
      tags: ["Python", "Scheduling", "Web App", "Priority Queue"]
    },
    billing: {
      code: "PROJECT_02 · SYSTEMS & DATA",
      title: "Billing System",
      summary:
        "A structured billing application built to manage product catalog details, compute itemized totals accurately, and present clean, verifiable invoice summaries.",
      architecture: [
        "Product detail entry, lookup, and quantity/unit-price management",
        "Automated line-item calculation and grand-total aggregation",
        "Persistent record storage using foundational database operations"
      ],
      stack: [
        "Core programming logic for arithmetic & validation",
        "Database basics for product and transaction records",
        "Clear tabular output for itemized bill review"
      ],
      tags: ["Programming", "Database Basics", "SQL Concepts"]
    },
    webapp: {
      code: "PROJECT_03 · FRONT-END CRAFT",
      title: "Web-Based Application",
      summary:
        "An interactive web application created to strengthen semantic HTML structure, responsive CSS styling, and client-side JavaScript DOM behavior.",
      architecture: [
        "Semantic document layout designed for clarity and maintainability",
        "Responsive styling adapting smoothly across desktop and mobile viewports",
        "Event-driven JavaScript interactions with immediate visual feedback"
      ],
      stack: [
        "HTML5 semantic landmarks and accessible controls",
        "Modern CSS Grid, Flexbox, and responsive breakpoints",
        "Vanilla JavaScript DOM manipulation and state updates"
      ],
      tags: ["HTML", "CSS", "JavaScript", "Responsive UI"]
    },
    aidata: {
      code: "PROJECT_04 · APPLIED INTELLIGENCE",
      title: "AI & Data Projects",
      summary:
        "Ongoing exploratory builds applying machine learning fundamentals, exploratory data analysis, and visual reporting to real-world datasets.",
      architecture: [
        "Data cleaning, feature inspection, and exploratory visualization",
        "Introductory supervised learning workflows and model evaluation",
        "Insight dashboards turning raw spreadsheets into readable trends"
      ],
      stack: [
        "Python data analysis workflows & ML fundamentals",
        "Power BI and Excel for visual analytics & KPI tracking",
        "SQL querying for structured dataset exploration"
      ],
      tags: ["AI", "Data Science", "Machine Learning", "Power BI"]
    }
  };

  const modalBackdrop = document.getElementById("projectModal");
  const modalClose = document.getElementById("modalClose");
  const modalCode = document.getElementById("modalCode");
  const modalTitle = document.getElementById("modalTitle");
  const modalSummary = document.getElementById("modalSummary");
  const modalArch = document.getElementById("modalArch");
  const modalStack = document.getElementById("modalStack");
  const modalTags = document.getElementById("modalTags");
  let lastFocusedEl = null;

  function openProjectModal(key) {
    const data = projectData[key];
    if (!data || !modalBackdrop) return;
    lastFocusedEl = document.activeElement;
    modalCode.textContent = data.code;
    modalTitle.textContent = data.title;
    modalSummary.textContent = data.summary;
    modalArch.innerHTML = data.architecture.map(item => `<li>${item}</li>`).join("");
    modalStack.innerHTML = data.stack.map(item => `<li>${item}</li>`).join("");
    modalTags.innerHTML = data.tags.map(tag => `<span class="tag">${tag}</span>`).join("");
    modalBackdrop.classList.add("open");
    modalBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (modalClose) modalClose.focus();
  }

  function closeProjectModal() {
    if (!modalBackdrop || !modalBackdrop.classList.contains("open")) return;
    modalBackdrop.classList.remove("open");
    modalBackdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  document.querySelectorAll(".project-card[data-project]").forEach(card => {
    card.addEventListener("click", () => openProjectModal(card.dataset.project));
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openProjectModal(card.dataset.project);
      }
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeProjectModal);
  if (modalBackdrop) {
    modalBackdrop.addEventListener("click", e => {
      if (e.target === modalBackdrop) closeProjectModal();
    });
  }
  window.addEventListener("keydown", e => {
    if (e.key === "Escape") closeProjectModal();
  });

  // --- Copy Buttons ---
  document.querySelectorAll(".copy-btn[data-copy]").forEach(btn => {
    btn.addEventListener("click", async e => {
      e.preventDefault();
      e.stopPropagation();
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied: ${val}`);
      } catch (_) {
        showToast(`Ready: ${val}`);
      }
    });
  });

  // --- Footer Year ---
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // =========================================================================
  // 1. WEBGL PROCEDURAL VOLUMETRIC SPACE NEBULA SHADER (#nebula-canvas)
  // =========================================================================
  const nebulaCanvas = document.getElementById("nebula-canvas");
  function initWebGLNebula() {
    if (!nebulaCanvas) return false;
    const gl = nebulaCanvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "high-performance" });
    if (!gl) return false;

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fsSrc = `
      precision mediump float;
      varying vec2 vUv;
      uniform float uTime;
      uniform vec2 uRes;
      uniform vec2 uMouse;
      uniform float uScroll;
      uniform vec3 uC1;
      uniform vec3 uC2;
      uniform vec3 uC3;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = rot * p * 2.02;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec2 aspect = vec2(uRes.x / max(1.0, uRes.y), 1.0);
        vec2 p = (vUv - 0.5) * aspect * (1.0 - clamp(uScroll, 0.0, 1.0) * 0.14);
        p += uMouse * 0.075;
        p.y -= uScroll * 0.65;

        float t = uTime * 0.06;
        vec2 q = vec2(fbm(p * 1.55 + vec2(t, -t * 0.6)), fbm(p * 1.55 + vec2(3.1, 1.7)));
        float n = fbm(p * 2.15 + q * 1.4 + vec2(-t * 0.4, t * 0.35));

        // Deep navy layers keep the cyan HUD luminous without washing out content.
        float s = clamp(uScroll, 0.0, 1.0);
        vec3 spaceA = vec3(0.008, 0.014, 0.04);
        vec3 spaceB = vec3(0.006, 0.032, 0.045);
        vec3 spaceC = vec3(0.012, 0.012, 0.045);
        vec3 deepSpace = s < 0.5
          ? mix(spaceA, spaceB, s * 2.0)
          : mix(spaceB, spaceC, (s - 0.5) * 2.0);

        float leftField = fbm(p * 1.65 + q * 0.85 + vec2(t * 0.32, -t));
        float rightField = fbm(p * 2.15 - q * 0.72 + vec2(-t * 0.24, t * 0.28));
        float leftCloud = smoothstep(0.26, 0.76, leftField)
          * (1.0 - smoothstep(0.08, 1.52, length(p - vec2(-0.58, -0.06))));
        float rightCloud = smoothstep(0.24, 0.74, rightField)
          * (1.0 - smoothstep(0.06, 1.48, length(p - vec2(0.62, 0.06))));
        float cloudVeil = smoothstep(0.32, 0.75, n)
          * (1.0 - smoothstep(0.20, 1.42, length(p - vec2(0.0, -0.08))));
        float centerHalo = exp(-dot(p - vec2(0.0, 0.12), p - vec2(0.0, 0.12)) * 2.9);

        // Diagonal Space Aurora Ribbon sweeping across the deep starfield
        float ribbonWave = sin(p.x * 2.3 + q.x * 2.4 - t * 0.8 + s * 2.5) * 0.22;
        float auroraBand = exp(-pow((p.y - ribbonWave + p.x * 0.28) * 3.1, 2.0)) * smoothstep(0.25, 0.82, n);

        vec3 spaceGlow = vec3(0.12, 0.72, 0.98);
        vec3 spaceCyan = mix(uC1, vec3(0.0, 0.82, 1.0), 0.22);
        vec3 spaceTeal = mix(uC2, vec3(0.0, 0.62, 0.7), 0.24);
        vec3 spaceSky = mix(spaceCyan, uC3, 0.36 + 0.28 * sin(s * 3.14159));

        vec3 col = deepSpace;
        col += spaceTeal * leftCloud * 0.46;
        col += mix(spaceSky, spaceTeal, 0.38) * rightCloud * 0.43;
        col += mix(spaceCyan, uC3, 0.48) * cloudVeil * 0.3;
        col += mix(spaceCyan, spaceGlow, 0.36) * auroraBand * 0.24;
        col += mix(uC1, uC2, 0.38) * centerHalo * 0.23;
        col += vec3(0.008, 0.024, 0.042) * smoothstep(0.28, 0.84, n);

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    function makeShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = makeShader(gl.VERTEX_SHADER, vsSrc);
    const fs = makeShader(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "uTime");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uScroll = gl.getUniformLocation(prog, "uScroll");
    const uC1 = gl.getUniformLocation(prog, "uC1");
    const uC2 = gl.getUniformLocation(prog, "uC2");
    const uC3 = gl.getUniformLocation(prog, "uC3");

    function resize() {
      const scale = 0.5; // Half-res procedural FBM for ultra-smooth 60+ FPS
      nebulaCanvas.width = Math.max(320, Math.floor(window.innerWidth * scale));
      nebulaCanvas.height = Math.max(240, Math.floor(window.innerHeight * scale));
      gl.viewport(0, 0, nebulaCanvas.width, nebulaCanvas.height);
    }
    window.addEventListener("resize", resize);
    resize();

    gl.useProgram(prog);
    let t = 0;
    let last = performance.now();

    function draw(now = performance.now()) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (!reducedMotion) {
        t += dt;
        sharedPointer.sx += (sharedPointer.nx - sharedPointer.sx) * 0.05;
        sharedPointer.sy += (sharedPointer.ny - sharedPointer.sy) * 0.05;
      }

      gl.uniform1f(uTime, t);
      gl.uniform2f(uRes, nebulaCanvas.width, nebulaCanvas.height);
      gl.uniform2f(uMouse, sharedPointer.sx, -sharedPointer.sy);
      gl.uniform1f(uScroll, reducedMotion ? 0 : scrollState.ratio);
      gl.uniform3f(uC1, curRgb1[0] / 255, curRgb1[1] / 255, curRgb1[2] / 255);
      gl.uniform3f(uC2, curRgb2[0] / 255, curRgb2[1] / 255, curRgb2[2] / 255);
      gl.uniform3f(uC3, curRgb3[0] / 255, curRgb3[1] / 255, curRgb3[2] / 255);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!reducedMotion) requestAnimationFrame(draw);
    }
    draw();
    return true;
  }
  initWebGLNebula();

  // =========================================================================
  // 2. WEBGL 3D SPHERICAL GALAXY & DEEP STARFIELD (#neural-canvas)
  // =========================================================================
  const galaxyCanvas = document.getElementById("neural-canvas");
  function initWebGLSphericalGalaxy() {
    if (!galaxyCanvas) return false;
    const gl = galaxyCanvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance"
    });
    if (!gl) return false;

    const vertSrc = `
      attribute vec3 aPos;
      attribute float aSize;
      attribute float aPhase;
      attribute float aSpeed;
      attribute float aColorMix;
      attribute float aType;
      attribute float aSpinFactor;

      uniform float uTime;
      uniform float uAspect;
      uniform float uDpr;
      uniform float uYaw;
      uniform float uPitch;
      uniform float uRoll;
      uniform float uZoom;
      uniform vec2 uCenterShift;

      varying float vTwinkle;
      varying float vColorMix;
      varying float vType;
      varying float vDepthAlpha;

      mat3 rotY(float a) {
        float c = cos(a), s = sin(a);
        return mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
      }
      mat3 rotX(float a) {
        float c = cos(a), s = sin(a);
        return mat3(1.0, 0.0, 0.0, 0.0, c, -s, 0.0, s, c);
      }
      mat3 rotZ(float a) {
        float c = cos(a), s = sin(a);
        return mat3(c, -s, 0.0, s, c, 0.0, 0.0, 0.0, 1.0);
      }

      void main() {
        vec3 p = rotY(uTime * aSpinFactor) * aPos;
        p = rotZ(uRoll) * rotX(uPitch) * rotY(uYaw) * p;

        float camZ = p.z + 6.8 - uZoom;
        float fov = 2.05;
        float invZ = 1.0 / max(0.65, camZ);

        vec2 projected = vec2(
          (p.x * fov * invZ) / max(0.5, uAspect) + uCenterShift.x,
          (p.y * fov * invZ) + uCenterShift.y
        );

        float twinkle = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * aSpeed + aPhase));
        vTwinkle = aType > 0.5 ? (0.7 + 0.3 * sin(uTime * 0.8 + aPhase)) : twinkle;
        vColorMix = aColorMix;
        vType = aType;
        vDepthAlpha = clamp(1.25 - camZ * 0.06, 0.2, 1.0);

        float sizePulse = aType > 0.5 ? 1.0 : (0.8 + 0.35 * twinkle);
        gl_Position = vec4(projected, clamp((camZ - 1.0) / 18.0, -0.99, 0.99), 1.0);
        gl_PointSize = clamp(aSize * uDpr * 5.0 * invZ * sizePulse, 1.0, 96.0);
      }
    `;

    const fragSrc = `
      precision mediump float;
      varying float vTwinkle;
      varying float vColorMix;
      varying float vType;
      varying float vDepthAlpha;

      uniform vec3 uColor1;
      uniform vec3 uColor2;
      uniform vec3 uColor3;

      void main() {
        vec2 uv = gl_PointCoord - vec2(0.5);
        float d = length(uv) * 2.0;
        if (d > 1.0) discard;

        vec3 coreWhite = vec3(1.0, 0.98, 0.96);
        vec3 baseCol;
        if (vColorMix < 0.33) {
          baseCol = mix(coreWhite, uColor1, vColorMix / 0.33);
        } else if (vColorMix < 0.68) {
          baseCol = mix(uColor1, uColor2, (vColorMix - 0.33) / 0.35);
        } else {
          baseCol = mix(uColor2, uColor3, (vColorMix - 0.68) / 0.32);
        }

        if (vType > 0.5) {
          float soft = pow(1.0 - d, 2.8);
          gl_FragColor = vec4(baseCol, soft * 0.06 * vTwinkle * vDepthAlpha);
        } else {
          float core = exp(-d * d * 11.0);
          float halo = pow(1.0 - d, 2.6) * 0.42;
          float spike = exp(-abs(uv.x) * 26.0) * exp(-abs(uv.y) * 5.0)
                      + exp(-abs(uv.y) * 26.0) * exp(-abs(uv.x) * 5.0);
          float alpha = clamp((core + halo + spike * 0.25) * vTwinkle * vDepthAlpha, 0.0, 1.0);
          vec3 finalCol = mix(baseCol, coreWhite, core * 0.72);
          gl_FragColor = vec4(finalCol, alpha);
        }
      }
    `;

    function compileShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vertSrc);
    const fs = compileShader(gl.FRAGMENT_SHADER, fragSrc);
    if (!vs || !fs) return false;

    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

    const count = 4200;
    const stride = 9;
    const data = new Float32Array(count * stride);

    for (let i = 0; i < count; i++) {
      const idx = i * stride;
      let x = 0, y = 0, z = 0;
      let size = 2.0, colorMix = 0.3, type = 0.0, spinFactor = 0.05;

      if (i < 750) {
        const r = Math.pow(Math.random(), 2.1) * 1.25;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi) * 0.88;
        z = r * Math.sin(phi) * Math.sin(theta);
        size = 1.5 + Math.random() * 2.4;
        colorMix = Math.random() * 0.35;
        spinFactor = 0.11 - r * 0.03;
      } else if (i < 2450) {
        const arms = 4;
        const arm = i % arms;
        const dist = 0.45 + Math.pow(Math.random(), 0.78) * 3.1;
        const angle = (arm / arms) * Math.PI * 2 + dist * 1.5 + (Math.random() - 0.5) * (0.45 + dist * 0.18);
        const elev = (Math.random() - 0.5) * Math.PI * 0.5 * Math.exp(-dist * 0.24);
        x = dist * Math.cos(elev) * Math.cos(angle);
        y = dist * Math.sin(elev) * 0.78 + (Math.random() - 0.5) * 0.35;
        z = dist * Math.cos(elev) * Math.sin(angle);
        size = 1.2 + Math.random() * 2.5;
        colorMix = 0.2 + (dist / 3.5) * 0.75;
        spinFactor = 0.085 / (0.65 + dist * 0.35);
      } else if (i < 2620) {
        const r = Math.pow(Math.random(), 0.85) * 2.8;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi) * 0.72;
        z = r * Math.sin(phi) * Math.sin(theta);
        size = 24 + Math.random() * 34;
        colorMix = 0.18 + Math.random() * 0.65;
        type = 1.0;
        spinFactor = 0.04;
      } else {
        const r = 4.2 + Math.random() * 8.5;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.cos(phi);
        z = r * Math.sin(phi) * Math.sin(theta);
        size = 1.1 + Math.random() * 2.9;
        colorMix = Math.random() > 0.45 ? 0.04 : 0.7 + Math.random() * 0.3;
        spinFactor = 0.008;
      }

      data[idx] = x;
      data[idx + 1] = y;
      data[idx + 2] = z;
      data[idx + 3] = size;
      data[idx + 4] = Math.random() * Math.PI * 2;
      data[idx + 5] = 0.9 + Math.random() * 2.6;
      data[idx + 6] = Math.min(1, Math.max(0, colorMix));
      data[idx + 7] = type;
      data[idx + 8] = spinFactor;
    }

    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);

    const bindAttr = (name, size, offset) => {
      const loc = gl.getAttribLocation(prog, name);
      if (loc >= 0) {
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, stride * 4, offset * 4);
      }
    };
    bindAttr("aPos", 3, 0);
    bindAttr("aSize", 1, 3);
    bindAttr("aPhase", 1, 4);
    bindAttr("aSpeed", 1, 5);
    bindAttr("aColorMix", 1, 6);
    bindAttr("aType", 1, 7);
    bindAttr("aSpinFactor", 1, 8);

    const uTime = gl.getUniformLocation(prog, "uTime");
    const uAspect = gl.getUniformLocation(prog, "uAspect");
    const uDpr = gl.getUniformLocation(prog, "uDpr");
    const uYaw = gl.getUniformLocation(prog, "uYaw");
    const uPitch = gl.getUniformLocation(prog, "uPitch");
    const uRoll = gl.getUniformLocation(prog, "uRoll");
    const uZoom = gl.getUniformLocation(prog, "uZoom");
    const uCenterShift = gl.getUniformLocation(prog, "uCenterShift");
    const uColor1 = gl.getUniformLocation(prog, "uColor1");
    const uColor2 = gl.getUniformLocation(prog, "uColor2");
    const uColor3 = gl.getUniformLocation(prog, "uColor3");

    let width = 0, height = 0, dpr = 1;
    function resizeGL() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      galaxyCanvas.width = Math.floor(width * dpr);
      galaxyCanvas.height = Math.floor(height * dpr);
      gl.viewport(0, 0, galaxyCanvas.width, galaxyCanvas.height);
    }
    window.addEventListener("resize", resizeGL);
    resizeGL();

    gl.useProgram(prog);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.disable(gl.DEPTH_TEST);

    let time = 0;
    let lastTs = performance.now();

    function renderGL(now = performance.now()) {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!reducedMotion) time += dt;

      const sRatio = reducedMotion ? 0 : scrollState.ratio;
      const sSpin = reducedMotion ? 0 : scrollState.spin;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1f(uTime, time);
      gl.uniform1f(uAspect, width / Math.max(1, height));
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uYaw, sharedPointer.sx * 0.36 + sRatio * 1.9 + sSpin * 0.45);
      gl.uniform1f(uPitch, 0.34 + sharedPointer.sy * 0.24 + Math.sin(time * 0.14) * 0.06 + sRatio * 0.28);
      gl.uniform1f(uRoll, -0.18 + sRatio * 0.42);
      gl.uniform1f(uZoom, sRatio * 2.15 + Math.min(0.65, Math.abs(scrollState.velocity) * 0.015));
      gl.uniform2f(uCenterShift, 0.0, 0.08 - sRatio * 0.24);

      gl.uniform3f(uColor1, curRgb1[0] / 255, curRgb1[1] / 255, curRgb1[2] / 255);
      gl.uniform3f(uColor2, curRgb2[0] / 255, curRgb2[1] / 255, curRgb2[2] / 255);
      gl.uniform3f(uColor3, curRgb3[0] / 255, curRgb3[1] / 255, curRgb3[2] / 255);

      gl.drawArrays(gl.POINTS, 0, count);
      if (!reducedMotion) requestAnimationFrame(renderGL);
    }
    renderGL();
    return true;
  }
  initWebGLSphericalGalaxy();

  // =========================================================================
  // 3. FUTURISTIC SCROLL-ANIMATED ROBOT SENTINEL & RECON DRONE (#planet-canvas)
  // =========================================================================
  function drawAstronautBot(ctx, x, y, scale, phase, time, alpha, tilt) {
    ctx.save();
    ctx.translate(x, y + Math.sin(time * 1.3 + phase) * 2);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);
    ctx.globalAlpha *= alpha;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    function roundedPart(px, py, width, height, radius, fill, stroke, lineWidth) {
      const r = Math.min(radius, width * 0.5, height * 0.5);
      ctx.beginPath();
      ctx.moveTo(px + r, py);
      ctx.lineTo(px + width - r, py);
      ctx.quadraticCurveTo(px + width, py, px + width, py + r);
      ctx.lineTo(px + width, py + height - r);
      ctx.quadraticCurveTo(px + width, py + height, px + width - r, py + height);
      ctx.lineTo(px + r, py + height);
      ctx.quadraticCurveTo(px, py + height, px, py + height - r);
      ctx.lineTo(px, py + r);
      ctx.quadraticCurveTo(px, py, px + r, py);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.stroke();
      }
    }

    function limb(x1, y1, x2, y2, width, color, outline) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = outline;
      ctx.lineWidth = width + 3;
      ctx.stroke();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x1 - width * 0.18, y1);
      ctx.lineTo(x2 - width * 0.18, y2);
      ctx.strokeStyle = "rgba(220, 244, 238, 0.28)";
      ctx.lineWidth = Math.max(1, width * 0.16);
      ctx.stroke();
    }

    const tealEdge = `rgba(${activeRgb1}, 0.82)`;
    const suitAccent = "#168c9b";
    const suitHighlight = "#8ffbff";
    const suit = ctx.createLinearGradient(-22, -18, 24, 30);
    suit.addColorStop(0, "#75a9a7");
    suit.addColorStop(0.42, "#39767c");
    suit.addColorStop(1, "#173d4a");

    ctx.beginPath();
    ctx.ellipse(0, 47, 28, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(3, 10, 25, 0.34)";
    ctx.fill();

    roundedPart(-29, -17, 15, 34, 7, "#344c56", tealEdge, 1.1);
    roundedPart(-27, -13, 10, 25, 5, "#527078", "rgba(227, 241, 238, 0.28)", 0.7);
    [-1, 1].forEach(side => {
      const sx = side * 12;
      limb(sx, 13, side * 14, 33, 12, suit, "rgba(8, 24, 34, 0.9)");
      roundedPart(side * 14 - 9, 24, 18, 12, 5, "#66888a", tealEdge, 1);
      roundedPart(side * 14 - 12, 35, 24, 13, 5, "#263e48", tealEdge, 1);
      roundedPart(side * 14 - 10, 36, 20, 4, 2, suitAccent, null, 0);
    });

    limb(-15, -8, -24, 9, 13, suit, "rgba(8, 24, 34, 0.9)");
    limb(15, -8, 24, 9, 13, suit, "rgba(8, 24, 34, 0.9)");
    roundedPart(-31, 2, 14, 16, 6, "#496b70", tealEdge, 1);
    roundedPart(17, 2, 14, 16, 6, "#496b70", tealEdge, 1);
    ctx.beginPath();
    ctx.arc(-24, 21, 7, 0, Math.PI * 2);
    ctx.arc(24, 21, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#52676a";
    ctx.fill();
    ctx.strokeStyle = "rgba(228, 238, 231, 0.48)";
    ctx.lineWidth = 1;
    ctx.stroke();

    roundedPart(-20, -14, 40, 35, 10, suit, tealEdge, 1.4);
    roundedPart(-18, 13, 36, 8, 4, "#253e46", tealEdge, 1);
    roundedPart(-18, 14, 8, 6, 2, suitAccent, null, 0);
    roundedPart(10, -5, 8, 11, 2, "#223843", "rgba(233, 239, 230, 0.42)", 0.7);
    roundedPart(12, -3, 4, 3, 1, suitHighlight, null, 0);
    roundedPart(-11, -7, 22, 12, 4, "#203944", "rgba(203, 229, 222, 0.62)", 1);
    roundedPart(-7, -4, 14, 6, 2, suitAccent, "rgba(190, 250, 255, 0.58)", 0.7);

    roundedPart(-14, -22, 28, 12, 6, suitAccent, "rgba(143, 251, 255, 0.7)", 1);
    ctx.beginPath();
    ctx.moveTo(6, -18);
    ctx.lineTo(15, -12);
    ctx.lineTo(9, -3);
    ctx.lineTo(2, -10);
    ctx.closePath();
    ctx.fillStyle = "#0e6475";
    ctx.fill();

    [-1, 1].forEach(side => {
      ctx.beginPath();
      ctx.ellipse(side * 24, -39, 9, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#273f49";
      ctx.fill();
      ctx.strokeStyle = suitHighlight;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(side * 24, -39, 5.5, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#677e7e";
      ctx.fill();
    });

    const helmet = ctx.createLinearGradient(-18, -57, 18, -22);
    helmet.addColorStop(0, "#87aaa8");
    helmet.addColorStop(0.4, "#52777c");
    helmet.addColorStop(1, "#294d59");
    roundedPart(-25, -58, 50, 39, 17, helmet, "rgba(187, 225, 214, 0.78)", 1.5);
    roundedPart(-19, -49, 38, 25, 10, "#101d26", "rgba(230, 164, 83, 0.88)", 1.3);

    [-8, 8].forEach(ex => {
      const eyeGlow = ctx.createRadialGradient(ex, -37, 1, ex, -37, 7);
      eyeGlow.addColorStop(0, "rgba(170, 255, 255, 0.78)");
      eyeGlow.addColorStop(1, "rgba(0, 212, 255, 0)");
      ctx.fillStyle = eyeGlow;
      ctx.beginPath();
      ctx.arc(ex, -37, 7, 0, Math.PI * 2);
      ctx.fill();
      roundedPart(ex - 2.4, -42, 4.8, 10, 2.4, suitHighlight, null, 0);
    });

    roundedPart(-16, -55, 22, 3, 1.5, "rgba(222, 239, 231, 0.42)", null, 0);
    ctx.beginPath();
    ctx.moveTo(-10, -57);
    ctx.lineTo(-13, -65);
    ctx.strokeStyle = "rgba(214, 231, 225, 0.86)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-13, -66, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = suitHighlight;
    ctx.fill();

    ctx.restore();
  }

  const planetCanvas = document.getElementById("planet-canvas");
  if (planetCanvas) {
    const pctx = planetCanvas.getContext("2d");
    let pw = 0, ph = 0, dpr = 1, pTime = 0;

    function resizePlanet() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      pw = window.innerWidth;
      ph = window.innerHeight;
      planetCanvas.width = Math.floor(pw * dpr);
      planetCanvas.height = Math.floor(ph * dpr);
      pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    window.addEventListener("resize", resizePlanet);
    resizePlanet();

    function drawServoRing(cx, cy, r, startA, endA, color, lw, dashed = false) {
      pctx.save();
      pctx.beginPath();
      if (dashed) pctx.setLineDash([6, 6]);
      pctx.arc(cx, cy, r, startA, endA);
      pctx.strokeStyle = color;
      pctx.lineWidth = lw;
      pctx.stroke();
      pctx.restore();
    }

    function drawCompanionBot(x, y, scale, phase, alpha) {
      const tilt = Math.sin(scrollState.ratio * 3 + phase) * 0.08;
      drawAstronautBot(pctx, x, y, scale, phase, pTime, alpha, tilt);
    }

    function renderRobots() {
      if (!reducedMotion) pTime += 0.018;
      pctx.clearRect(0, 0, pw, ph);

      const sRatio = reducedMotion ? 0 : scrollState.ratio;
      const sVel = reducedMotion ? 0 : scrollState.velocity;
      const scrollPhase = sRatio * Math.PI * 3.2 + (reducedMotion ? 0 : scrollState.spin * 0.65);
      const energyBoost = Math.min(1, Math.abs(sVel) * 0.045);

      const isNarrow = pw < 760;
      const scale = (isNarrow ? 0.68 : Math.min(1.18, pw / 1180)) * (1 + sRatio * 0.14);
      const rx = pw * (isNarrow ? 0.84 : 0.885)
        + Math.sin(scrollPhase * 0.55) * pw * 0.045
        - sharedPointer.sx * 24;
      const ry = ph * (isNarrow ? 0.25 : 0.30)
        + Math.sin(pTime * 1.3 + scrollPhase * 0.4) * 8
        + Math.sin(scrollPhase * 0.55) * ph * 0.06
        + sRatio * ph * 0.28
        - sharedPointer.sy * 16;
      const mechAlpha = isNarrow ? 0.52 : 0.72;

      pctx.save();
      pctx.globalAlpha = mechAlpha;

      // Ambient cybernetic aura behind the Future Robot Sentinel
      const aura = pctx.createRadialGradient(rx, ry, 10 * scale, rx, ry, 145 * scale);
      aura.addColorStop(0, `rgba(${activeRgb1}, ${0.24 + energyBoost * 0.18})`);
      aura.addColorStop(0.55, `rgba(${activeRgb2}, 0.12)`);
      aura.addColorStop(1, "rgba(0,0,0,0)");
      pctx.fillStyle = aura;
      pctx.beginPath();
      pctx.arc(rx, ry, 145 * scale, 0, Math.PI * 2);
      pctx.fill();

      // Counter-rotating gyroscopic servo rings driven by scroll
      const ringRot1 = pTime * 0.45 + scrollPhase * 0.75;
      const ringRot2 = -pTime * 0.32 - scrollPhase * 0.55;
      drawServoRing(rx, ry - 4 * scale, 76 * scale, ringRot1, ringRot1 + Math.PI * 1.45, `rgba(${activeRgb1}, 0.42)`, 1.6 * scale, true);
      drawServoRing(rx, ry - 4 * scale, 92 * scale, ringRot2, ringRot2 + Math.PI * 1.2, `rgba(${activeRgb2}, 0.34)`, 1.4 * scale, false);
      drawServoRing(rx, ry - 4 * scale, 108 * scale, ringRot1 * 0.6, ringRot1 * 0.6 + 0.9, `rgba(${activeRgb3}, 0.48)`, 2.2 * scale, false);

      const headTilt = sharedPointer.sx * 0.1 + Math.sin(scrollPhase * 0.7) * 0.08;
      drawAstronautBot(pctx, rx, ry + 10 * scale, scale * 1.45, scrollPhase, pTime, 0.96, headTilt);

      // Companion AI units float at different depths and drift with scrolling.
      const companionBots = isNarrow
        ? [
          { x: 0.14, y: 0.62, scale: 0.58, phase: 0.8, alpha: 0.55, drift: 0.18, orbitX: 0.06, orbitY: 0.08 },
          { x: 0.74, y: 0.78, scale: 0.4, phase: 2.6, alpha: 0.34, drift: 0.16, orbitX: 0.05, orbitY: 0.07 }
        ]
        : [
          { x: 0.13, y: 0.62, scale: 0.72, phase: 0.8, alpha: 0.55, drift: 0.18, orbitX: 0.08, orbitY: 0.1 },
          { x: 0.56, y: 0.17, scale: 0.48, phase: 2.4, alpha: 0.38, drift: 0.13, orbitX: 0.07, orbitY: 0.08 },
          { x: 0.27, y: 0.38, scale: 0.43, phase: 4.1, alpha: 0.32, drift: 0.15, orbitX: 0.06, orbitY: 0.09 },
          { x: 0.74, y: 0.78, scale: 0.42, phase: 3.2, alpha: 0.3, drift: 0.12, orbitX: 0.06, orbitY: 0.08 },
          { x: 0.39, y: 0.68, scale: 0.38, phase: 5.3, alpha: 0.27, drift: 0.16, orbitX: 0.07, orbitY: 0.09 }
        ];

      companionBots.forEach(bot => {
        const orbit = scrollPhase * 0.75 + bot.phase;
        drawCompanionBot(
          pw * (bot.x + Math.sin(orbit) * bot.orbitX) - sharedPointer.sx * 16 * bot.scale,
          ph * (bot.y + Math.cos(orbit) * bot.orbitY + sRatio * bot.drift) - sharedPointer.sy * 10,
          bot.scale,
          bot.phase,
          bot.alpha
        );
      });

      // Autonomous recon drones use distinct sizes and scroll paths.
      const droneSpecs = isNarrow
        ? [{ x: 0.16, y: 0.43, scale: 0.62, phase: 0.7 }]
        : [
          { x: 0.085, y: 0.32, scale: 1, phase: 0 },
          { x: 0.70, y: 0.53, scale: 0.72, phase: 1.9 },
          { x: 0.34, y: 0.78, scale: 0.52, phase: 3.4 }
        ];

      droneSpecs.forEach(drone => {
        const droneOrbit = scrollPhase * 0.7 + drone.phase;
        const dx = pw * drone.x - sharedPointer.sx * 18 * drone.scale
          + Math.sin(pTime * 0.9 + drone.phase + sRatio * 2.5) * 14 * drone.scale
          + Math.sin(droneOrbit) * 26 * drone.scale;
        const dy = ph * drone.y + sRatio * ph * 0.24
          + Math.cos(pTime * 1.2 + drone.phase) * 10 * drone.scale
          + Math.cos(droneOrbit) * 22 * drone.scale - sharedPointer.sy * 12;
        const droneTilt = Math.max(-0.35, Math.min(0.35, sVel * 0.012));
        const droneScale = drone.scale;

        pctx.save();
        pctx.translate(dx, dy);
        pctx.rotate(droneTilt);

        [-22, 22].forEach(rxOff => {
          pctx.beginPath();
          pctx.ellipse(rxOff * droneScale, -8 * droneScale, 12 * droneScale, 3.2 * droneScale, 0, 0, Math.PI * 2);
          pctx.strokeStyle = `rgba(${activeRgb1}, ${0.48 + energyBoost * 0.3})`;
          pctx.lineWidth = 1.5 * droneScale;
          pctx.stroke();

          pctx.beginPath();
          pctx.moveTo(rxOff * 0.55 * droneScale, 0);
          pctx.lineTo(rxOff * droneScale, -6 * droneScale);
          pctx.strokeStyle = `rgba(${activeRgb2}, 0.75)`;
          pctx.lineWidth = 1.4 * droneScale;
          pctx.stroke();
        });

        pctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          const hx = Math.cos(a) * 13 * droneScale;
          const hy = Math.sin(a) * 11 * droneScale;
          if (k === 0) pctx.moveTo(hx, hy);
          else pctx.lineTo(hx, hy);
        }
        pctx.closePath();
        pctx.fillStyle = "rgba(8, 18, 42, 0.94)";
        pctx.fill();
        pctx.strokeStyle = `rgb(${activeRgb1})`;
        pctx.lineWidth = 1.5 * droneScale;
        pctx.stroke();

        pctx.beginPath();
        pctx.arc(0, 0, 4.2 * droneScale, 0, Math.PI * 2);
        pctx.fillStyle = `rgb(${activeRgb3})`;
        pctx.fill();
        pctx.beginPath();
        pctx.arc(0, 0, 1.8 * droneScale, 0, Math.PI * 2);
        pctx.fillStyle = "#ffffff";
        pctx.fill();
        pctx.restore();
      });

      pctx.restore();
      if (!reducedMotion) requestAnimationFrame(renderRobots);
    }
    renderRobots();
  }

  // =========================================================================
  // 4. JARVIS HOLOGRAPHIC HUD & CYBER FLOOR (#fx-canvas 2D fallback)
  // =========================================================================
  const fxCanvas = document.getElementById("fx-canvas");
  if (fxCanvas && !window.__CITY_3D_ACTIVE__) {
    const fctx = fxCanvas.getContext("2d");
    let width = 0, height = 0, dpr = 1, time = 0;
    const dustMotes = [];
    const pulses = [];

    function buildHolographicDust() {
      const dustCount = width < 760 ? 16 : 30;
      dustMotes.length = 0;
      for (let i = 0; i < dustCount; i++) {
        dustMotes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.7 + Math.random() * 1.3,
          alpha: 0.14 + Math.random() * 0.28,
          vy: -(0.18 + Math.random() * 0.42),
          phase: Math.random() * Math.PI * 2
        });
      }
    }

    function resizeFX() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      fxCanvas.width = Math.floor(width * dpr);
      fxCanvas.height = Math.floor(height * dpr);
      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildHolographicDust();
    }
    window.addEventListener("resize", resizeFX);
    resizeFX();

    window.addEventListener("click", e => {
      if (reducedMotion) return;
      pulses.push({ x: e.clientX, y: e.clientY, r: 8, alpha: 0.65 });
    });

    function drawHolographicCore(sRatio, sVel) {
      const yaw = time * 0.22 + sRatio * Math.PI * 2.4 + scrollState.spin * 0.001;
      const pitch = 0.36 + Math.sin(time * 0.17) * 0.12 + sRatio * 0.18;
      const radius = Math.min(width, height) * (0.16 + Math.min(0.035, Math.abs(sVel) * 0.0007));
      const cx = width * (0.22 + sRatio * 0.56) + Math.sin(yaw * 0.55) * width * 0.025;
      const cy = height * 0.47 + Math.cos(yaw * 0.42) * height * 0.075;
      const cosYaw = Math.cos(yaw), sinYaw = Math.sin(yaw);
      const cosPitch = Math.cos(pitch), sinPitch = Math.sin(pitch);
      const fov = 900;

      function projectRingPoint(angle, ringRadius, plane) {
        const x = Math.cos(angle) * ringRadius;
        const y = Math.sin(angle) * ringRadius * Math.cos(plane);
        const z = Math.sin(angle) * ringRadius * Math.sin(plane);
        const x1 = x * cosYaw - z * sinYaw;
        const z1 = x * sinYaw + z * cosYaw;
        const y2 = y * cosPitch - z1 * sinPitch;
        const z2 = y * sinPitch + z1 * cosPitch;
        const perspective = fov / (fov + z2 + radius * 2.6);
        return { x: cx + x1 * perspective, y: cy + y2 * perspective, z: z2 };
      }

      const halo = fctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius * 1.55);
      halo.addColorStop(0, `rgba(${activeRgb3}, 0.19)`);
      halo.addColorStop(0.6, `rgba(${activeRgb1}, 0.09)`);
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      fctx.fillStyle = halo;
      fctx.beginPath();
      fctx.arc(cx, cy, radius * 1.55, 0, Math.PI * 2);
      fctx.fill();

      fctx.save();
      fctx.translate(cx, cy);
      fctx.rotate(yaw * 0.42);
      fctx.scale(1, 0.34);
      fctx.beginPath();
      fctx.ellipse(0, 0, radius * 1.52, radius * 1.52, 0, 0, Math.PI * 2);
      fctx.setLineDash([3, 8]);
      fctx.strokeStyle = `rgba(${activeRgb1}, 0.44)`;
      fctx.lineWidth = 1;
      fctx.stroke();
      fctx.setLineDash([]);
      fctx.beginPath();
      fctx.ellipse(0, 0, radius * 1.34, radius * 1.34, 0, Math.PI * 0.08, Math.PI * 0.92);
      fctx.strokeStyle = `rgba(${activeRgb2}, 0.42)`;
      fctx.lineWidth = 2;
      fctx.stroke();
      fctx.beginPath();
      fctx.ellipse(0, 0, radius * 1.63, radius * 1.63, 0, Math.PI * 1.08, Math.PI * 1.82);
      fctx.strokeStyle = `rgba(${activeRgb3}, 0.42)`;
      fctx.lineWidth = 1.4;
      fctx.stroke();
      fctx.restore();

      const reactorRings = [
        { radius: radius * 0.92, plane: 0.18, speed: 0.16, precession: 0.18, color: activeRgb1, alpha: 0.76, gapEvery: 8 },
        { radius: radius * 0.72, plane: 1.14, speed: -0.22, precession: -0.12, color: activeRgb2, alpha: 0.68, gapEvery: 0 },
        { radius: radius * 0.5, plane: 0.6, speed: 0.3, precession: 0.09, color: activeRgb3, alpha: 0.8, gapEvery: 12 }
      ];

      reactorRings.forEach((ring, ringIndex) => {
        const plane = ring.plane + time * ring.precession;
        const points = [];
        for (let step = 0; step <= 64; step++) {
          const angle = step / 64 * Math.PI * 2 + time * ring.speed;
          points.push(projectRingPoint(angle, ring.radius, plane));
        }

        for (let step = 0; step < 64; step++) {
          if (ring.gapEvery && step % ring.gapEvery < 2) continue;
          const a = points[step];
          const b = points[step + 1];
          const depth = Math.max(0.28, Math.min(1, 0.7 - (a.z + b.z) / (radius * 5)));
          fctx.beginPath();
          fctx.moveTo(a.x, a.y);
          fctx.lineTo(b.x, b.y);
          fctx.strokeStyle = `rgba(${ring.color}, ${ring.alpha * depth})`;
          fctx.lineWidth = ringIndex === 0 ? 2 : 1.4;
          fctx.stroke();

          if (step % 8 === 0) {
            fctx.beginPath();
            fctx.arc(a.x, a.y, ringIndex === 0 ? 2.2 : 1.7, 0, Math.PI * 2);
            fctx.fillStyle = `rgba(${ring.color}, ${0.55 + depth * 0.4})`;
            fctx.fill();
          }
        }
      });

      const spokePlane = 0.28 + time * 0.07;
      for (let spoke = 0; spoke < 12; spoke++) {
        const angle = spoke / 12 * Math.PI * 2 + time * 0.1;
        const inner = projectRingPoint(angle, radius * 0.3, spokePlane);
        const outer = projectRingPoint(angle, radius * 0.84, spokePlane);
        fctx.beginPath();
        fctx.moveTo(inner.x, inner.y);
        fctx.lineTo(outer.x, outer.y);
        fctx.strokeStyle = `rgba(${spoke % 3 === 0 ? activeRgb3 : activeRgb1}, 0.46)`;
        fctx.lineWidth = spoke % 3 === 0 ? 1.5 : 0.9;
        fctx.stroke();
      }

      const coreGlow = fctx.createRadialGradient(cx, cy, 1, cx, cy, radius * 0.34);
      coreGlow.addColorStop(0, "#ffffff");
      coreGlow.addColorStop(0.18, `rgba(${activeRgb3}, 0.98)`);
      coreGlow.addColorStop(0.58, `rgba(${activeRgb1}, 0.72)`);
      coreGlow.addColorStop(1, `rgba(${activeRgb2}, 0)`);
      fctx.fillStyle = coreGlow;
      fctx.beginPath();
      fctx.arc(cx, cy, radius * 0.34, 0, Math.PI * 2);
      fctx.fill();

      fctx.beginPath();
      fctx.arc(cx, cy, radius * (0.12 + Math.sin(time * 2) * 0.008), 0, Math.PI * 2);
      fctx.strokeStyle = `rgba(${activeRgb3}, 0.84)`;
      fctx.lineWidth = 1.4;
      fctx.stroke();
    }

    function drawHudPanel(x, y, w, h, label, phase, sVel) {
      fctx.save();
      fctx.fillStyle = `rgba(${activeRgb1}, 0.075)`;
      fctx.fillRect(x, y, w, h);
      fctx.strokeStyle = `rgba(${activeRgb1}, ${0.38 + Math.min(0.12, Math.abs(sVel) * 0.003)})`;
      fctx.lineWidth = 1.2;
      fctx.beginPath();
      fctx.moveTo(x, y + 12);
      fctx.lineTo(x, y);
      fctx.lineTo(x + 16, y);
      fctx.moveTo(x + w - 16, y);
      fctx.lineTo(x + w, y);
      fctx.lineTo(x + w, y + 12);
      fctx.moveTo(x, y + h - 12);
      fctx.lineTo(x, y + h);
      fctx.lineTo(x + 16, y + h);
      fctx.moveTo(x + w - 16, y + h);
      fctx.lineTo(x + w, y + h);
      fctx.lineTo(x + w, y + h - 12);
      fctx.stroke();

      fctx.font = '600 9px "JetBrains Mono", monospace';
      fctx.fillStyle = `rgba(${activeRgb1}, 0.78)`;
      fctx.fillText(label, x + 8, y + 14);
      for (let row = 0; row < 3; row++) {
        const barWidth = w * (0.32 + ((row * 7 + phase) % 5) * 0.1);
        fctx.fillStyle = `rgba(${row === 1 ? activeRgb2 : activeRgb1}, ${0.24 + row * 0.04})`;
        fctx.fillRect(x + 8, y + 22 + row * 7, barWidth, 2);
      }

      const scanX = x + 8 + ((time * 24 + phase * 13) % Math.max(12, w - 16));
      fctx.fillStyle = `rgba(${activeRgb3}, 0.82)`;
      fctx.fillRect(scanX, y + 20, 1, h - 25);
      fctx.restore();
    }

    function drawHolographicHud(sRatio, sVel) {
      const cx = width * 0.5 + sharedPointer.sx * 12;
      const cy = height * 0.47 + sharedPointer.sy * 8;
      const radius = Math.min(width, height) * 0.23;
      const rotation = reducedMotion ? 0 : time * 0.12 + sRatio * 0.8 + scrollState.spin * 0.001;
      const pulse = 0.46 + Math.min(0.1, Math.abs(sVel) * 0.004);

      fctx.save();
      fctx.translate(cx, cy);
      fctx.rotate(rotation);
      fctx.scale(1, 0.76);

      [radius, radius * 0.88, radius * 0.68].forEach((r, index) => {
        fctx.beginPath();
        fctx.arc(0, 0, r, 0, Math.PI * 2);
        const ringOpacity = index === 1 ? 0.78 : index === 2 ? 0.56 : 0.68;
        fctx.strokeStyle = `rgba(${index === 1 ? activeRgb2 : activeRgb1}, ${pulse * ringOpacity})`;
        fctx.lineWidth = index === 1 ? 0.8 : 1;
        if (index === 1) fctx.setLineDash([3, 8]);
        else fctx.setLineDash([]);
        fctx.stroke();
      });
      fctx.setLineDash([]);

      for (let i = 0; i < 48; i++) {
        const angle = i * Math.PI / 24;
        const inner = radius * (i % 4 === 0 ? 0.91 : 0.96);
        const outer = radius * 1.015;
        fctx.beginPath();
        fctx.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
        fctx.lineTo(Math.cos(angle) * outer, Math.sin(angle) * outer);
        fctx.strokeStyle = `rgba(${activeRgb1}, ${i % 4 === 0 ? 0.58 : 0.3})`;
        fctx.lineWidth = i % 4 === 0 ? 1.1 : 0.7;
        fctx.stroke();
      }

      const sweepAngle = time * 0.42 + sRatio * Math.PI * 2;
      fctx.beginPath();
      fctx.moveTo(0, 0);
      fctx.arc(0, 0, radius * 0.98, sweepAngle, sweepAngle + 0.28);
      fctx.closePath();
      const sweep = fctx.createRadialGradient(0, 0, radius * 0.1, 0, 0, radius);
      sweep.addColorStop(0, `rgba(${activeRgb1}, 0.025)`);
      sweep.addColorStop(1, `rgba(${activeRgb1}, 0.2)`);
      fctx.fillStyle = sweep;
      fctx.fill();

      fctx.beginPath();
      fctx.arc(0, 0, radius * 0.11, 0, Math.PI * 2);
      fctx.strokeStyle = `rgba(${activeRgb3}, 0.52)`;
      fctx.lineWidth = 1;
      fctx.stroke();
      fctx.restore();

      if (width > 760) {
        drawHudPanel(width * 0.035, height * 0.19, 122, 49, "SYSTEM MAP", 0, sVel);
        drawHudPanel(width * 0.85, height * 0.19, 132, 49, "AI CORE", 2, sVel);
        drawHudPanel(width * 0.035, height * 0.78, 122, 49, "NEURAL LINK", 1, sVel);
        drawHudPanel(width * 0.85, height * 0.78, 132, 49, "SENSOR SCAN", 3, sVel);
      }
    }

    let lastFx = performance.now();
    function renderFX(now = performance.now()) {
      const dt = Math.min(0.05, (now - lastFx) / 1000);
      lastFx = now;
      if (!reducedMotion) time += dt;

      fctx.clearRect(0, 0, width, height);

      const sVel = reducedMotion ? 0 : scrollState.velocity;
      const sRatio = reducedMotion ? 0 : scrollState.ratio;

      // 1. Perspective Cybernetic Grid Floor (scrolls dynamically with page scroll)
      const horizonY = height * 0.72;
      const floorH = height - horizonY;
      const vanishX = width * 0.5 + sharedPointer.sx * 42;
      fctx.save();
      fctx.strokeStyle = `rgba(${activeRgb1}, 0.14)`;
      fctx.lineWidth = 1;
      for (let g = -10; g <= 10; g++) {
        const bx = width * 0.5 + g * (width * 0.12);
        fctx.beginPath();
        fctx.moveTo(vanishX + g * 18, horizonY);
        fctx.lineTo(bx, height);
        fctx.stroke();
      }
      const gridOffset = ((time * 0.28 + scrollState.smoothY * 0.0045) % 1 + 1) % 1;
      for (let r = 0; r < 9; r++) {
        const t = ((r + gridOffset) / 9);
        const y = horizonY + Math.pow(t, 1.9) * floorH;
        fctx.strokeStyle = `rgba(${activeRgb1}, ${(0.04 + t * 0.16).toFixed(3)})`;
        fctx.beginPath();
        fctx.moveTo(0, y);
        fctx.lineTo(width, y);
        fctx.stroke();
      }
      fctx.restore();

      // Floating holographic interface nodes
      for (let i = 0; i < dustMotes.length; i++) {
        const d = dustMotes[i];
        if (!reducedMotion) {
          d.y += d.vy - sVel * 0.12;
          d.x += Math.sin(time * 1.4 + d.phase) * 0.35;
          if (d.y < -12) {
            d.y = height + 12;
            d.x = Math.random() * width;
          } else if (d.y > height + 12) {
            d.y = -12;
            d.x = Math.random() * width;
          }
        }
        fctx.globalAlpha = d.alpha;
        fctx.fillStyle = `rgb(${activeRgb1})`;
        fctx.beginPath();
        fctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        fctx.fill();
      }
      fctx.globalAlpha = 1;

      // Holographic interface core and telemetry overlay.
      drawHolographicCore(sRatio, sVel);
      drawHolographicHud(sRatio, sVel);

      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k];
        p.r += 5.5;
        p.alpha *= 0.93;
        fctx.beginPath();
        fctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        fctx.strokeStyle = `rgba(${activeRgb1}, ${p.alpha.toFixed(3)})`;
        fctx.lineWidth = 1.5;
        fctx.stroke();
        if (p.alpha < 0.02) pulses.splice(k, 1);
      }

      // Subtle Jarvis cursor reticle on fine-pointer desktops
      if (finePointer && sharedPointer.px > 0) {
        fctx.save();
        fctx.strokeStyle = `rgba(${activeRgb1}, 0.38)`;
        fctx.lineWidth = 1;
        fctx.beginPath();
        fctx.arc(sharedPointer.px, sharedPointer.py, 11, 0, Math.PI * 2);
        fctx.stroke();
        fctx.fillStyle = `rgba(${activeRgb3}, 0.78)`;
        fctx.beginPath();
        fctx.arc(sharedPointer.px, sharedPointer.py, 1.8, 0, Math.PI * 2);
        fctx.fill();
        fctx.restore();
      }

      if (!reducedMotion) requestAnimationFrame(renderFX);
    }
    renderFX();
  }

  // =========================================================================
  // 5. HERO 3D GEODESIC NEURAL SPHERE WITH SYNAPTIC PULSES (#hero-sphere-canvas)
  // =========================================================================
  const heroSphereCanvas = document.getElementById("hero-sphere-canvas");
  if (heroSphereCanvas) {
    const sctx = heroSphereCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 290;
    heroSphereCanvas.width = size * dpr;
    heroSphereCanvas.height = size * dpr;
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sphereRadius = 118;
    const nodeCount = 72;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const sphereNodes = [];
    for (let i = 0; i < nodeCount; i++) {
      const y = 1 - (i / (nodeCount - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      sphereNodes.push({
        x: Math.cos(theta) * r * sphereRadius,
        y: y * sphereRadius,
        z: Math.sin(theta) * r * sphereRadius,
        pulse: Math.random() * Math.PI * 2
      });
    }

    const edges = [];
    for (let i = 0; i < sphereNodes.length; i++) {
      for (let j = i + 1; j < sphereNodes.length; j++) {
        const dist = Math.hypot(
          sphereNodes[i].x - sphereNodes[j].x,
          sphereNodes[i].y - sphereNodes[j].y,
          sphereNodes[i].z - sphereNodes[j].z
        );
        if (dist < 56) edges.push([i, j]);
      }
    }

    // Synaptic energy packets racing across edges
    const signals = Array.from({ length: 14 }, (_, idx) => ({
      edgeIdx: (idx * 7) % Math.max(1, edges.length),
      t: Math.random(),
      speed: 0.015 + Math.random() * 0.02
    }));

    let angleY = 0;
    let angleX = 0.25;
    function drawSphere() {
      if (!reducedMotion) {
        angleY += 0.005 + Math.abs(scrollState.velocity) * 0.0008;
        angleX = 0.25 + sharedPointer.sy * 0.2 + Math.min(0.45, scrollState.depth * 0.28);
      }
      const yaw = angleY + sharedPointer.sx * 0.35 + scrollState.depth * 1.15;
      const cY = Math.cos(yaw), sY = Math.sin(yaw);
      const cX = Math.cos(angleX), sX = Math.sin(angleX);
      const cx = size * 0.5, cy = size * 0.5;
      const fov = 390 - Math.min(80, scrollState.depth * 55);

      sctx.clearRect(0, 0, size, size);

      const projected = sphereNodes.map(n => {
        const x1 = n.x * cY - n.z * sY;
        const z1 = n.x * sY + n.z * cY;
        const y2 = n.y * cX - z1 * sX;
        const z2 = n.y * sX + z1 * cX;
        const scale = fov / (fov + z2 + 60);
        return { x: cx + x1 * scale, y: cy + y2 * scale, z: z2, scale, pulse: n.pulse };
      });

      for (let e = 0; e < edges.length; e++) {
        const a = projected[edges[e][0]];
        const b = projected[edges[e][1]];
        const avgZ = (a.z + b.z) * 0.5;
        const depthNorm = (sphereRadius - avgZ) / (sphereRadius * 2);
        const alpha = 0.04 + Math.max(0, depthNorm) * 0.26;
        sctx.beginPath();
        sctx.moveTo(a.x, a.y);
        sctx.lineTo(b.x, b.y);
        sctx.strokeStyle = `rgba(${avgZ < 0 ? activeRgb1 : activeRgb2}, ${alpha.toFixed(3)})`;
        sctx.lineWidth = avgZ < 0 ? 1.1 : 0.65;
        sctx.stroke();
      }

      // Synaptic data packets
      if (edges.length > 0) {
        signals.forEach(sig => {
          if (!reducedMotion) {
            sig.t += sig.speed;
            if (sig.t >= 1) {
              sig.t = 0;
              sig.edgeIdx = Math.floor(Math.random() * edges.length);
            }
          }
          const [u, v] = edges[sig.edgeIdx];
          const a = projected[u];
          const b = projected[v];
          const sx = a.x + (b.x - a.x) * sig.t;
          const sy = a.y + (b.y - a.y) * sig.t;
          const sz = a.z + (b.z - a.z) * sig.t;
          if (sz < 40) {
            sctx.beginPath();
            sctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
            sctx.fillStyle = `rgba(255, 255, 255, 0.9)`;
            sctx.fill();
          }
        });
      }

      const sorted = projected.slice().sort((a, b) => b.z - a.z);
      const nowSec = performance.now() * 0.002;
      for (let i = 0; i < sorted.length; i++) {
        const p = sorted[i];
        const front = (sphereRadius - p.z) / (sphereRadius * 2);
        const tw = 0.65 + 0.35 * Math.sin(nowSec + p.pulse);
        const alpha = (0.12 + Math.max(0, front) * 0.72) * tw;
        const r = (1.0 + Math.max(0, front) * 1.8) * p.scale;

        sctx.beginPath();
        sctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        sctx.fillStyle = `rgba(${p.z < 0 ? activeRgb1 : activeRgb2}, ${alpha.toFixed(3)})`;
        sctx.fill();
      }

      if (!reducedMotion) requestAnimationFrame(drawSphere);
    }
    drawSphere();
  }

  // =========================================================================
  // 6. 3D PORTRAIT POINT-CLOUD & HOLOGRAPHIC BUST (#portrait-3d-canvas)
  // =========================================================================
  const portraitCanvas = document.getElementById("portrait-3d-canvas");
  const portraitImg = document.getElementById("portraitImg");
  const avatarFrame = document.getElementById("avatarFrame");
  const portraitModeBtn = document.getElementById("portraitModeBtn");
  const portraitModeLabel = document.getElementById("portraitModeLabel");

  if (portraitCanvas && avatarFrame) {
    const pctx = portraitCanvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = 168;
    const ph = 188;
    portraitCanvas.width = pw * dpr;
    portraitCanvas.height = ph * dpr;
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    let meshMode = false;
    let portraitPoints = [];

    function buildHolographicBustFallback() {
      const pts = [];
      // 3D Sculpted Head + Shoulders Point-Cloud Silhouette
      for (let i = 0; i < 620; i++) {
        const phi = Math.acos(1 - 2 * Math.random());
        const theta = Math.random() * Math.PI * 2;
        const radX = 27;
        const radY = 34;
        const radZ = 25;
        pts.push({
          x: radX * Math.sin(phi) * Math.cos(theta),
          y: radY * Math.cos(phi) - 24,
          z: radZ * Math.sin(phi) * Math.sin(theta),
          r: 90,
          g: 220,
          b: 255
        });
      }
      // Neck & Shoulders
      for (let y = 12; y <= 78; y += 4.5) {
        const t = (y - 12) / 66;
        const widthR = 14 + Math.sin(t * Math.PI * 0.5) * 44;
        for (let a = 0; a < Math.PI * 2; a += 0.24) {
          pts.push({
            x: Math.cos(a) * widthR,
            y,
            z: Math.sin(a) * (12 + t * 14),
            r: 130,
            g: 170,
            b: 255
          });
        }
      }
      portraitPoints = pts;
    }

    function samplePortraitTo3D() {
      if (!portraitImg || !portraitImg.complete || !portraitImg.naturalWidth) return;
      try {
        const cols = 52;
        const rows = 60;
        const off = document.createElement("canvas");
        off.width = cols;
        off.height = rows;
        const octx = off.getContext("2d");
        octx.drawImage(portraitImg, 0, 0, cols, rows);
        const imgData = octx.getImageData(0, 0, cols, rows).data;
        const pts = [];

        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const idx = (row * cols + col) * 4;
            const r = imgData[idx];
            const g = imgData[idx + 1];
            const b = imgData[idx + 2];
            const a = imgData[idx + 3];
            if (a < 95) continue;

            const nx = (col / (cols - 1) - 0.5) * 2;
            const ny = (row / (rows - 1) - 0.5) * 2;
            const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const cylinder = Math.cos(Math.min(1.45, Math.abs(nx) * 1.15)) * 22;
            const facePop = row < rows * 0.68 ? (0.35 + lum * 0.65) * 15 : lum * 7;
            pts.push({
              x: nx * (pw * 0.42),
              y: ny * (ph * 0.45),
              z: cylinder + facePop - 10,
              r, g, b
            });
          }
        }
        if (pts.length > 100) portraitPoints = pts;
        else buildHolographicBustFallback();
      } catch (_) {
        buildHolographicBustFallback();
      }
    }

    if (portraitImg) {
      if (portraitImg.complete && portraitImg.naturalWidth > 0) samplePortraitTo3D();
      else portraitImg.addEventListener("load", samplePortraitTo3D);
    }
    if (portraitPoints.length === 0) buildHolographicBustFallback();

    let pTime = 0;
    function renderPortrait3D() {
      const noPhoto = avatarFrame.classList.contains("no-photo");
      if (meshMode || noPhoto) {
        if (!reducedMotion) pTime += 0.024;
        const yaw = Math.sin(pTime * 0.85) * 0.42 + sharedPointer.sx * 0.35;
        const pitch = Math.cos(pTime * 0.6) * 0.12 + sharedPointer.sy * 0.22;
        const cY = Math.cos(yaw), sY = Math.sin(yaw);
        const cX = Math.cos(pitch), sX = Math.sin(pitch);
        const fov = 320;

        pctx.clearRect(0, 0, pw, ph);

        // 3D Holographic Grid Base
        pctx.strokeStyle = `rgba(${activeRgb1}, 0.16)`;
        pctx.lineWidth = 0.8;
        for (let gx = -54; gx <= 54; gx += 18) {
          pctx.beginPath();
          pctx.moveTo(pw * 0.5 + gx, ph * 0.82);
          pctx.lineTo(pw * 0.5 + gx * 1.4, ph);
          pctx.stroke();
        }

        const projected = [];
        for (let i = 0; i < portraitPoints.length; i++) {
          const pt = portraitPoints[i];
          const x1 = pt.x * cY - pt.z * sY;
          const z1 = pt.x * sY + pt.z * cY;
          const y2 = pt.y * cX - z1 * sX;
          const z2 = pt.y * sX + z1 * cX;
          const scale = fov / (fov + z2 + 40);
          projected.push({
            sx: pw * 0.5 + x1 * scale,
            sy: ph * 0.52 + y2 * scale,
            z: z2,
            scale,
            r: pt.r,
            g: pt.g,
            b: pt.b
          });
        }

        projected.sort((a, b) => b.z - a.z);
        const scanWave = Math.sin(pTime * 2.2) * 65;

        for (let i = 0; i < projected.length; i++) {
          const p = projected[i];
          const blend = noPhoto ? 0.65 : 0.26;
          const rr = Math.round(p.r * (1 - blend) + curRgb1[0] * blend);
          const gg = Math.round(p.g * (1 - blend) + curRgb1[1] * blend);
          const bb = Math.round(p.b * (1 - blend) + curRgb1[2] * blend);
          const waveBoost = Math.abs(p.sy - ph * 0.5 - scanWave) < 9 ? 0.35 : 0;
          const alpha = Math.min(0.98, Math.max(0.28, 0.72 - p.z * 0.009 + waveBoost));
          pctx.fillStyle = `rgba(${rr}, ${gg}, ${bb}, ${alpha.toFixed(2)})`;
          const dotR = Math.max(1.1, 1.55 * p.scale + waveBoost * 1.2);
          pctx.fillRect(p.sx - dotR * 0.5, p.sy - dotR * 0.5, dotR * 1.35, dotR * 1.35);
        }
      }

      if (!reducedMotion) requestAnimationFrame(renderPortrait3D);
    }
    renderPortrait3D();

    if (portraitModeBtn) {
      portraitModeBtn.addEventListener("click", () => {
        meshMode = !meshMode;
        avatarFrame.classList.toggle("mesh-mode", meshMode);
        if (portraitModeLabel) {
          portraitModeLabel.textContent = meshMode ? "3D Photo" : "3D Mesh";
        }
        if (meshMode) {
          if (portraitPoints.length < 150) samplePortraitTo3D();
          showToast("Switched to 3D Holographic Point-Cloud");
        } else {
          showToast("Switched to 3D Depth Portrait");
        }
      });
    }
  }

  // =========================================================================
  // 7. INTERACTIVE 3D ROBOT AT COMPUTER VIEWING SKILLS & LIBRARIES (#ai-core-canvas)
  // =========================================================================
  const aiCoreCanvas = document.getElementById("ai-core-canvas");

  if (aiCoreCanvas && typeof THREE !== "undefined") {
    const w = 420;
    const h = 330;
    const renderer = new THREE.WebGLRenderer({
      canvas: aiCoreCanvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 100);
    camera.position.set(1.65, 1.05, 5.6);
    camera.lookAt(0, 0.15, 0);

    // Studio & Ember Rim Lighting
    scene.add(new THREE.AmbientLight(0x3a2030, 1.85));
    const keyLight = new THREE.DirectionalLight(0xfff7f4, 2.2);
    keyLight.position.set(3.5, 5.5, 4.5);
    scene.add(keyLight);
    const emberRim = new THREE.DirectionalLight(0xff8a5b, 1.9);
    emberRim.position.set(-4.0, 2.5, -3.5);
    scene.add(emberRim);
    const screenGlowLight = new THREE.PointLight(0xfbbf24, 1.8, 8);
    screenGlowLight.position.set(0, 0.55, 0.85);
    scene.add(screenGlowLight);

    // Root Stage (rotates with drag & gentle idle motion)
    const stageGroup = new THREE.Group();
    stageGroup.position.y = -0.25;
    scene.add(stageGroup);

    // Materials
    const matArmor = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.22, metalness: 0.45 });
    const matSilver = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.72 });
    const matJoint = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.85 });
    const matDarkDesk = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.26, metalness: 0.88 });
    const matVisor = new THREE.MeshStandardMaterial({ color: 0x050814, roughness: 0.08, metalness: 0.95 });
    const matEmberGlow = new THREE.MeshBasicMaterial({ color: 0xff8a5b });
    const matAmberGlow = new THREE.MeshBasicMaterial({ color: 0xfbbf24 });

    // Holographic Floor Pedestal
    const pedRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(1.75, 0.022, 12, 64),
      new THREE.MeshBasicMaterial({ color: 0xff8a5b, transparent: true, opacity: 0.62 })
    );
    pedRingOuter.rotation.x = Math.PI / 2;
    pedRingOuter.position.y = -1.05;
    stageGroup.add(pedRingOuter);

    // --- 3D Neural Network Constellation behind the Workstation ---
    const neuralGroup = new THREE.Group();
    neuralGroup.position.set(0, 0.55, -1.6);
    stageGroup.add(neuralGroup);

    const neuralNodes = [];
    for (let i = 0; i < 26; i++) {
      neuralNodes.push(new THREE.Vector3(
        (Math.random() - 0.5) * 4.4,
        (Math.random() - 0.5) * 2.6,
        (Math.random() - 0.5) * 1.2
      ));
    }
    neuralGroup.add(new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(neuralNodes),
      new THREE.PointsMaterial({ color: 0xfbbf24, size: 0.065, transparent: true, opacity: 0.82 })
    ));
    const neuralLinePts = [];
    for (let i = 0; i < neuralNodes.length; i++) {
      for (let j = i + 1; j < neuralNodes.length; j++) {
        if (neuralNodes[i].distanceTo(neuralNodes[j]) < 1.35) {
          neuralLinePts.push(neuralNodes[i], neuralNodes[j]);
        }
      }
    }
    neuralGroup.add(new THREE.LineSegments(
      new THREE.BufferGeometry().setFromPoints(neuralLinePts),
      new THREE.LineBasicMaterial({ color: 0xff8a5b, transparent: true, opacity: 0.32 })
    ));

    // --- 3D Computer Workstation (Desk, Keyboard, Live Skills & Libraries Monitor) ---
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0, -0.18, 0.72);
    stageGroup.add(deskGroup);

    // Desk Top & Legs
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.1, 1.05), matDarkDesk);
    deskGroup.add(deskTop);

    const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.03, 1.08), matEmberGlow);
    deskTrim.position.y = -0.04;
    deskGroup.add(deskTrim);

    [-0.95, 0.95].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.82, 0.85), matJoint);
      leg.position.set(lx, -0.45, 0);
      deskGroup.add(leg);
    });

    // Glowing Keyboard Pad
    const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.035, 0.32), matJoint);
    keyboard.position.set(0, 0.065, -0.2);
    deskGroup.add(keyboard);

    const keyGlow = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.015, 0.24), matAmberGlow);
    keyGlow.position.set(0, 0.082, -0.2);
    deskGroup.add(keyGlow);

    // Monitor Stand & Frame
    const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.36, 12), matSilver);
    monStand.position.set(0, 0.22, 0.28);
    deskGroup.add(monStand);

    const monBezel = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.98, 0.07), matDarkDesk);
    monBezel.position.set(0, 0.68, 0.28);
    monBezel.rotation.x = 0.08;
    deskGroup.add(monBezel);

    // Dynamic CanvasTexture for the Computer Screen displaying Skills & Libraries
    const screenCanvas = document.createElement("canvas");
    screenCanvas.width = 512;
    screenCanvas.height = 300;
    const sctx = screenCanvas.getContext("2d");
    const screenTex = new THREE.CanvasTexture(screenCanvas);
    screenTex.colorSpace = THREE.SRGBColorSpace;

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.54, 0.86),
      new THREE.MeshBasicMaterial({ map: screenTex, side: THREE.DoubleSide })
    );
    screenMesh.position.set(0, 0.68, 0.24);
    screenMesh.rotation.y = Math.PI; // Faces the seated robot at z < 0.24
    screenMesh.rotation.x = -0.08;
    deskGroup.add(screenMesh);

    // Back-side holographic projection of the screen so viewer also sees it clearly
    const screenFrontMirror = new THREE.Mesh(
      new THREE.PlaneGeometry(1.54, 0.86),
      new THREE.MeshBasicMaterial({ map: screenTex, transparent: true, opacity: 0.92 })
    );
    screenFrontMirror.position.set(0, 0.68, 0.32);
    screenFrontMirror.rotation.x = 0.08;
    deskGroup.add(screenFrontMirror);

    const screenItems = [
      { cat: "SKILL", name: "Python", pct: 0.92 },
      { cat: "LIB", name: "NumPy", pct: 0.88 },
      { cat: "LIB", name: "Pandas", pct: 0.88 },
      { cat: "SKILL", name: "AI / ML", pct: 0.85 },
      { cat: "LIB", name: "scikit-learn", pct: 0.84 },
      { cat: "LIB", name: "Matplotlib", pct: 0.82 },
      { cat: "LIB", name: "SQL", pct: 0.86 },
      { cat: "LIB", name: "Power BI", pct: 0.84 },
      { cat: "LIB", name: "Java & JS", pct: 0.82 },
      { cat: "LIB", name: "Excel & CSS", pct: 0.86 }
    ];

    function updateComputerScreen(t) {
      sctx.fillStyle = "#08040e";
      sctx.fillRect(0, 0, 512, 300);

      sctx.strokeStyle = "#ff8a5b";
      sctx.lineWidth = 3;
      sctx.strokeRect(6, 6, 500, 288);

      sctx.fillStyle = "#fbbf24";
      sctx.font = '700 18px "JetBrains Mono", monospace';
      sctx.fillText("SKILLS & LIBRARIES // LIVE MONITOR", 22, 34);

      const startIdx = Math.floor(t * 0.65) % screenItems.length;
      for (let i = 0; i < 5; i++) {
        const item = screenItems[(startIdx + i) % screenItems.length];
        const y = 66 + i * 44;
        const isLib = item.cat === "LIB";

        sctx.fillStyle = isLib ? "#fbbf24" : "#ff8a5b";
        sctx.font = '700 13px "JetBrains Mono", monospace';
        sctx.fillText(`[${item.cat}]`, 22, y);

        sctx.fillStyle = "#fff7f4";
        sctx.font = '700 17px "JetBrains Mono", monospace';
        sctx.fillText(item.name, 108, y);

        // Progress bar
        sctx.fillStyle = "rgba(255, 138, 91, 0.18)";
        sctx.fillRect(265, y - 12, 215, 14);
        sctx.fillStyle = isLib ? "#fbbf24" : "#ff8a5b";
        sctx.fillRect(265, y - 12, 215 * item.pct, 14);
      }
      screenTex.needsUpdate = true;
    }

    // --- 3D Futuristic Chair & Seated Robot ---
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0, -0.52, -0.45);
    stageGroup.add(chairGroup);

    const chairBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.32, 0.45, 16), matJoint);
    chairBase.position.y = -0.3;
    chairGroup.add(chairBase);

    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.1, 0.66), matDarkDesk);
    chairGroup.add(chairSeat);

    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.85, 0.1), matDarkDesk);
    chairBack.position.set(0, 0.44, -0.3);
    chairBack.rotation.x = -0.12;
    chairGroup.add(chairBack);

    const robotGroup = new THREE.Group();
    robotGroup.position.set(0, -0.34, -0.42);
    stageGroup.add(robotGroup);

    // Seated Legs (thighs forward, shins down)
    [-1, 1].forEach(side => {
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.56, 14), matArmor);
      thigh.rotation.x = Math.PI / 2;
      thigh.position.set(side * 0.22, -0.06, 0.26);
      robotGroup.add(thigh);

      const knee = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), matJoint);
      knee.position.set(side * 0.22, -0.06, 0.54);
      robotGroup.add(knee);

      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.54, 14), matArmor);
      shin.position.set(side * 0.22, -0.35, 0.54);
      robotGroup.add(shin);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.32), matJoint);
      foot.position.set(side * 0.22, -0.64, 0.62);
      robotGroup.add(foot);
    });

    // Pelvis, Spine, Torso & Chest Core
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.2, 0.36), matArmor);
    pelvis.position.y = 0.0;
    robotGroup.add(pelvis);

    const abdomen = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.38, 16), matJoint);
    abdomen.position.y = 0.28;
    robotGroup.add(abdomen);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.62, 0.44), matArmor);
    chest.position.y = 0.72;
    robotGroup.add(chest);

    const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 20), matEmberGlow);
    chestCore.rotation.x = Math.PI / 2;
    chestCore.position.set(0, 0.74, 0.23);
    robotGroup.add(chestCore);

    // Neck & Head looking at the Computer Monitor
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.2, 12), matJoint);
    neck.position.y = 1.1;
    robotGroup.add(neck);

    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.38, 0.04);
    robotGroup.add(headGroup);

    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.31, 24, 20), matArmor);
    helmet.scale.set(0.95, 1.08, 1.02);
    headGroup.add(helmet);

    [-0.3, 0.3].forEach(ex => {
      const earPod = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 14), matSilver);
      earPod.rotation.z = Math.PI / 2;
      earPod.position.set(ex, 0, 0);
      headGroup.add(earPod);
    });

    const visor = new THREE.Mesh(new THREE.SphereGeometry(0.26, 20, 16), matVisor);
    visor.scale.set(0.92, 0.85, 0.55);
    visor.position.set(0, -0.01, 0.18);
    headGroup.add(visor);

    [-0.095, 0.095].forEach(ex => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), matEmberGlow);
      eye.scale.set(1.2, 0.8, 0.6);
      eye.position.set(ex, 0.01, 0.31);
      headGroup.add(eye);
    });

    // Articulated Arms reaching forward onto the Keyboard
    const armPivots = [];
    [-1, 1].forEach(side => {
      const sh = new THREE.Group();
      sh.position.set(side * 0.5, 0.92, 0.02);
      robotGroup.add(sh);
      sh.add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), matArmor));

      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.085, 0.44, 12), matArmor);
      upper.position.y = -0.24;
      sh.add(upper);

      const el = new THREE.Group();
      el.position.y = -0.46;
      sh.add(el);
      el.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), matJoint));

      const fore = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.07, 0.44, 12), matArmor);
      fore.position.y = -0.24;
      el.add(fore);

      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), matAmberGlow);
      hand.position.y = -0.46;
      el.add(hand);

      sh.rotation.set(-0.65, side * -0.1, side * -0.08);
      el.rotation.set(-0.92, 0, 0);
      armPivots.push({ sh, el, side });
    });

    // Orbiting 3D Skill & Library Badges around the Workstation
    function createBadgeSprite(label, isLib) {
      const c = document.createElement("canvas");
      c.width = 256;
      c.height = 72;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "rgba(12, 6, 18, 0.9)";
      ctx.strokeStyle = isLib ? "#fbbf24" : "#ff8a5b";
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(8, 8, 240, 56, 16);
      else ctx.rect(8, 8, 240, 56);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff7f4";
      ctx.font = '700 24px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, 128, 37);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
      sprite.scale.set(1.12, 0.32, 1);
      return sprite;
    }

    const orbiterSpecs = [
      { label: "Python", lib: false, angle: 0.0, radius: 2.15 },
      { label: "NumPy", lib: true, angle: 0.45, radius: 2.2 },
      { label: "Pandas", lib: true, angle: 0.9, radius: 2.1 },
      { label: "AI / ML", lib: false, angle: 1.35, radius: 2.2 },
      { label: "Matplotlib", lib: true, angle: 1.8, radius: 2.15 },
      { label: "scikit-learn", lib: true, angle: 2.25, radius: 2.25 },
      { label: "SQL", lib: true, angle: 2.7, radius: 2.1 },
      { label: "Java", lib: true, angle: 3.15, radius: 2.2 },
      { label: "JavaScript", lib: true, angle: 3.6, radius: 2.15 },
      { label: "HTML & CSS", lib: true, angle: 4.05, radius: 2.1 },
      { label: "Power BI", lib: true, angle: 4.5, radius: 2.2 },
      { label: "Excel", lib: true, angle: 4.95, radius: 2.12 },
      { label: "Web Dev", lib: false, angle: 5.4, radius: 2.22 },
      { label: "Problem Solving", lib: false, angle: 5.85, radius: 2.15 }
    ];

    const orbitSprites = orbiterSpecs.map(spec => {
      const sprite = createBadgeSprite(spec.label, spec.lib);
      stageGroup.add(sprite);
      return { ...spec, sprite };
    });

    // Interactive Drag-to-Orbit
    let coreTime = 0;
    let dragYaw = 0;
    let dragPitch = 0;
    let dragging = false;
    let lastDragX = 0;
    let lastDragY = 0;

    aiCoreCanvas.addEventListener("pointerdown", e => {
      dragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      aiCoreCanvas.setPointerCapture(e.pointerId);
    });
    aiCoreCanvas.addEventListener("pointermove", e => {
      if (!dragging) return;
      dragYaw += (e.clientX - lastDragX) * 0.012;
      dragPitch = Math.max(-0.55, Math.min(0.55, dragPitch + (e.clientY - lastDragY) * 0.01));
      lastDragX = e.clientX;
      lastDragY = e.clientY;
    });
    const endDrag = () => { dragging = false; };
    aiCoreCanvas.addEventListener("pointerup", endDrag);
    aiCoreCanvas.addEventListener("pointercancel", endDrag);

    const coreResetButton = document.getElementById("coreResetButton");
    if (coreResetButton) {
      coreResetButton.addEventListener("click", () => {
        dragYaw = 0;
        dragPitch = 0;
      });
    }

    function drawAICore() {
      if (!aiCoreCanvas.classList.contains("is-hidden")) {
        if (!reducedMotion && !dragging) coreTime += 0.016 + Math.abs(scrollState.velocity) * 0.0004;

        stageGroup.rotation.y = dragYaw + Math.sin(coreTime * 0.28) * 0.22 + sharedPointer.sx * 0.18;
        stageGroup.rotation.x = dragPitch + sharedPointer.sy * 0.1;

        // Robot looks slightly down at the computer monitor & types gently
        headGroup.rotation.x = 0.26 + Math.sin(coreTime * 1.1) * 0.06;
        headGroup.rotation.y = Math.sin(coreTime * 0.9) * 0.16;

        armPivots.forEach((a, idx) => {
          a.el.rotation.x = -0.92 + Math.sin(coreTime * 5.2 + idx * Math.PI) * 0.07;
        });

        neuralGroup.rotation.y = Math.sin(coreTime * 0.35) * 0.16;
        pedRingOuter.rotation.z = coreTime * 0.4;

        updateComputerScreen(coreTime);

        orbitSprites.forEach((o, i) => {
          const a = o.angle + coreTime * 0.42;
          o.sprite.position.set(
            Math.cos(a) * o.radius,
            0.55 + Math.sin(a * 1.5 + i) * 0.42,
            Math.sin(a) * o.radius
          );
        });

        renderer.render(scene, camera);
      }
      if (!reducedMotion) requestAnimationFrame(drawAICore);
    }
    drawAICore();
  }

  // =========================================================================
  // 8. LIVE TELEMETRY CANVASES INSIDE PROJECT CARDS (.project-canvas)
  // =========================================================================
  const projectCanvases = document.querySelectorAll(".project-canvas[data-viz]");
  if (projectCanvases.length > 0) {
    const vizList = [];
    projectCanvases.forEach(canvas => {
      const ctx = canvas.getContext("2d");
      vizList.push({ canvas, ctx, type: canvas.dataset.viz, w: 420, h: 132 });
    });

    function resizeProjectCanvases() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      vizList.forEach(v => {
        const rect = v.canvas.getBoundingClientRect();
        v.w = Math.max(280, rect.width || 420);
        v.h = Math.max(110, rect.height || 132);
        v.canvas.width = Math.floor(v.w * dpr);
        v.canvas.height = Math.floor(v.h * dpr);
        v.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    }
    window.addEventListener("resize", resizeProjectCanvases);
    resizeProjectCanvases();

    let vizTime = 0;
    function renderProjectViz() {
      if (!reducedMotion) vizTime += 0.025 + Math.min(0.06, Math.abs(scrollState.velocity) * 0.0014);

      vizList.forEach(v => {
        const { ctx, w, h, type } = v;
        ctx.clearRect(0, 0, w, h);

        if (type === "ot") {
          // Animated OT Gantt timeline + live ECG waveform
          ctx.strokeStyle = "rgba(255,255,255,0.08)";
          ctx.strokeRect(6, 8, w - 12, h - 16);
          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.fillStyle = "rgba(180,200,235,0.75)";
          ["OT-01", "OT-02", "EMERG"].forEach((lbl, idx) => {
            ctx.fillText(lbl, 16, 33 + idx * 30);
          });

          const slide = (Math.sin(vizTime * 0.9) * 0.5 + 0.5) * 14;
          const bars = [
            { x: 64 + slide, y: 20, bw: 112, c: activeRgb2 },
            { x: 186 + slide, y: 20, bw: 92, c: activeRgb1 },
            { x: 84 - slide * 0.5, y: 50, bw: 145, c: activeRgb1 },
            { x: 242, y: 50, bw: 96, c: activeRgb2 },
            { x: 64, y: 80, bw: 72, c: activeRgb3 }
          ];
          bars.forEach(b => {
            if (b.x + b.bw > w - 14) return;
            ctx.fillStyle = `rgba(${b.c}, 0.28)`;
            ctx.strokeStyle = `rgba(${b.c}, 0.85)`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(b.x, b.y, b.bw, 17, 5);
            ctx.fill();
            ctx.stroke();
          });

          // Live ECG wave
          ctx.beginPath();
          const startX = 148;
          const endX = w - 16;
          for (let x = startX; x <= endX; x += 3) {
            const phase = ((x - startX) * 0.08 - vizTime * 4) % (Math.PI * 2);
            const norm = phase < 0 ? phase + Math.PI * 2 : phase;
            let dy = 0;
            if (norm > 2.6 && norm < 3.0) dy = -11 * Math.sin((norm - 2.6) * 7.8);
            else if (norm >= 3.0 && norm < 3.35) dy = 8 * Math.sin((norm - 3.0) * 9.0);
            const y = 89 + dy;
            if (x === startX) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgb(${activeRgb1})`;
          ctx.lineWidth = 1.8;
          ctx.stroke();
        } else if (type === "billing") {
          // Animated invoice card + streaming DB packets
          const cardW = Math.min(220, w * 0.54);
          ctx.fillStyle = "rgba(255,255,255,0.03)";
          ctx.strokeStyle = "rgba(255,255,255,0.12)";
          ctx.beginPath();
          ctx.roundRect(12, 10, cardW, h - 20, 10);
          ctx.fill();
          ctx.stroke();

          for (let r = 0; r < 4; r++) {
            const ry = 26 + r * 20;
            const pulse = 0.5 + 0.5 * Math.sin(vizTime * 2 - r);
            ctx.fillStyle = r === 3 ? `rgba(${activeRgb1}, 0.75)` : `rgba(255,255,255,${0.16 + pulse * 0.1})`;
            ctx.fillRect(24, ry, cardW * (r === 3 ? 0.35 : 0.52), 6);
            ctx.fillStyle = `rgba(${activeRgb3}, ${0.45 + pulse * 0.45})`;
            ctx.fillRect(cardW - 36, ry, 28, 6);
          }

          // Animated data packet dots flowing to 3D DB stack
          const dbX = w * 0.78;
          const pipeStart = 12 + cardW;
          for (let p = 0; p < 3; p++) {
            const prog = (vizTime * 0.7 + p * 0.33) % 1;
            const px = pipeStart + (dbX - 42 - pipeStart) * prog;
            ctx.beginPath();
            ctx.arc(px, h * 0.5, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgb(${activeRgb1})`;
            ctx.fill();
          }

          ctx.strokeStyle = `rgba(${activeRgb2}, 0.8)`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(dbX, 34, 40, 11, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(dbX - 40, 34);
          ctx.lineTo(dbX - 40, 86);
          ctx.ellipse(dbX, 86, 40, 11, 0, Math.PI, 0, true);
          ctx.lineTo(dbX + 40, 34);
          ctx.stroke();
        } else if (type === "webapp") {
          // 3D Isometric floating UI layers
          ctx.fillStyle = "rgba(255,255,255,0.025)";
          ctx.strokeStyle = "rgba(255,255,255,0.1)";
          ctx.beginPath();
          ctx.roundRect(14, 10, w - 28, h - 20, 10);
          ctx.fill();
          ctx.stroke();

          const colColors = [activeRgb1, activeRgb2, activeRgb3];
          const cw = (w - 76) / 3;
          for (let i = 0; i < 3; i++) {
            const lift = Math.sin(vizTime * 1.8 + i * 1.1) * 4;
            const cx = 28 + i * (cw + 10);
            const cy = 34 + lift;
            ctx.fillStyle = `rgba(${colColors[i]}, 0.08)`;
            ctx.strokeStyle = `rgba(${colColors[i]}, 0.55)`;
            ctx.beginPath();
            ctx.roundRect(cx, cy, cw, 64, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = `rgb(${colColors[i]})`;
            ctx.fillRect(cx + 10, cy + 14, cw * 0.55, 6);
            ctx.fillStyle = "rgba(255,255,255,0.22)";
            ctx.fillRect(cx + 10, cy + 28, cw * 0.72, 4);
            ctx.fillRect(cx + 10, cy + 38, cw * 0.58, 4);
          }
        } else if (type === "aidata") {
          // Live neural network forward pass + training curve
          const layers = [
            [{ x: 34, y: 28 }, { x: 34, y: 66 }, { x: 34, y: 104 }],
            [{ x: 96, y: 22 }, { x: 96, y: 66 }, { x: 96, y: 110 }],
            [{ x: 158, y: 42 }, { x: 158, y: 90 }]
          ];

          for (let l = 0; l < layers.length - 1; l++) {
            layers[l].forEach(a => {
              layers[l + 1].forEach(b => {
                ctx.beginPath();
                ctx.moveTo(a.x, a.y);
                ctx.lineTo(b.x, b.y);
                ctx.strokeStyle = "rgba(255,255,255,0.14)";
                ctx.lineWidth = 1;
                ctx.stroke();
              });
            });
          }

          // Animated pulse traveling layer 0 -> 1 -> 2
          const step = (vizTime * 0.85) % 1;
          const a = layers[0][1];
          const b = layers[1][0];
          const c = layers[2][0];
          const px = step < 0.5 ? a.x + (b.x - a.x) * (step * 2) : b.x + (c.x - b.x) * ((step - 0.5) * 2);
          const py = step < 0.5 ? a.y + (b.y - a.y) * (step * 2) : b.y + (c.y - b.y) * ((step - 0.5) * 2);
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = "#ffffff";
          ctx.fill();

          const lColors = [activeRgb1, activeRgb2, activeRgb3];
          layers.forEach((lay, li) => {
            lay.forEach((n, ni) => {
              const glow = 0.65 + 0.35 * Math.sin(vizTime * 3 - li - ni);
              ctx.beginPath();
              ctx.arc(n.x, n.y, 5.5, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(${lColors[li]}, ${glow.toFixed(2)})`;
              ctx.fill();
            });
          });

          // Right analytics spline curve
          const gx = 196;
          const gw = w - gx - 16;
          ctx.strokeStyle = "rgba(255,255,255,0.1)";
          ctx.beginPath();
          ctx.roundRect(gx, 14, gw, h - 28, 10);
          ctx.stroke();

          ctx.beginPath();
          for (let i = 0; i <= 24; i++) {
            const t = i / 24;
            const x = gx + 12 + t * (gw - 24);
            const y = 96 - Math.pow(t, 0.72) * 56 - Math.sin(t * 7 + vizTime * 2) * 5;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgb(${activeRgb1})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });

      if (!reducedMotion) requestAnimationFrame(renderProjectViz);
    }
    renderProjectViz();
  }
})();
