(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Read embedded safe JSON data
  var data = { roles: [], projects: [] };
  var dataEl = document.getElementById("portfolio-data");
  if (dataEl) {
    try { data = JSON.parse(dataEl.textContent || "{}"); } catch (e) {}
  }
  var projects = Array.isArray(data.projects) ? data.projects : [];
  var projectById = {};
  projects.forEach(function (p) { projectById[String(p.id)] = p; });

  // Theme toggle
  var themeBtn = document.getElementById("theme-toggle");
  var themeIcon = document.getElementById("theme-icon");
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeIcon) themeIcon.innerHTML = theme === "light" ? "&#9790;" : "&#9788;";
  }
  var savedTheme = null;
  try { savedTheme = localStorage.getItem("portfolio-theme"); } catch (e) {}
  applyTheme(savedTheme === "light" ? "light" : "dark");
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      try { localStorage.setItem("portfolio-theme", next); } catch (e) {}
    });
  }

  // Mobile nav
  var menuBtn = document.getElementById("menu-toggle");
  var navLinks = document.getElementById("nav-links");
  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () { navLinks.classList.toggle("open"); });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { navLinks.classList.remove("open"); });
    });
  }

  // Scroll progress + Back to top + ScrollSpy
  var progressBar = document.getElementById("scroll-progress");
  var topBtn = document.getElementById("back-to-top");
  var navAnchors = navLinks ? Array.prototype.slice.call(navLinks.querySelectorAll("a[href^='#']")) : [];
  var sections = navAnchors.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);

  function onScroll() {
    var scrollTop = window.scrollY || document.documentElement.scrollTop;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = Math.min(100, (scrollTop / docHeight) * 100) + "%";
    }
    if (topBtn) {
      topBtn.classList.toggle("hidden", scrollTop < 380);
    }
    var currentId = "";
    sections.forEach(function (sec) {
      if (sec.getBoundingClientRect().top <= 140) currentId = sec.id;
    });
    navAnchors.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + currentId);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (topBtn) {
    topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  // Typing role cycler
  var roleEl = document.getElementById("typing-role");
  var roles = Array.isArray(data.roles) && data.roles.length ? data.roles : [];
  if (roleEl && roles.length > 1 && !reduceMotion) {
    var roleIdx = 0;
    var charIdx = roles[0].length;
    var deleting = true;
    var tick = function () {
      var word = roles[roleIdx];
      if (deleting) {
        charIdx -= 1;
        roleEl.textContent = word.slice(0, charIdx);
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          setTimeout(tick, 280);
          return;
        }
        setTimeout(tick, 40);
      } else {
        charIdx += 1;
        roleEl.textContent = word.slice(0, charIdx);
        if (charIdx >= word.length) {
          deleting = true;
          setTimeout(tick, 1800);
          return;
        }
        setTimeout(tick, 75);
      }
    };
    setTimeout(tick, 1600);
  }

  // Scroll reveal & animated count-up stats
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reduceMotion) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach(function (el) { obs.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  var statEls = Array.prototype.slice.call(document.querySelectorAll(".stat-value[data-count]"));
  if (!reduceMotion && "IntersectionObserver" in window) {
    var statObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var target = parseInt(el.getAttribute("data-count") || "0", 10);
        if (!target) return;
        var start = 0;
        var duration = 700;
        var startTime = performance.now();
        function step(now) {
          var p = Math.min(1, (now - startTime) / duration);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(start + (target - start) * eased));
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        statObs.unobserve(el);
      });
    }, { threshold: 0.35 });
    statEls.forEach(function (el) { statObs.observe(el); });
  }

  // Spotlight mouse tracking + subtle 3D tilt on project cards
  document.addEventListener("pointermove", function (e) {
    var target = e.target.closest ? e.target.closest(".spotlight") : null;
    if (!target) return;
    var rect = target.getBoundingClientRect();
    target.style.setProperty("--mx", (e.clientX - rect.left) + "px");
    target.style.setProperty("--my", (e.clientY - rect.top) + "px");
  });

  var grid = document.getElementById("projects-grid");
  var cards = grid ? Array.prototype.slice.call(grid.querySelectorAll(".project-card")) : [];
  if (!reduceMotion) {
    cards.forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        if (grid.classList.contains("list-view")) return;
        var rect = card.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = "perspective(700px) rotateX(" + (-y * 5) + "deg) rotateY(" + (x * 5) + "deg) translateY(-3px)";
      });
      card.addEventListener("mouseleave", function () {
        card.style.transform = "";
      });
    });
  }

  // Month-wise scrollable Activity Heatmap built from ALL projects & repo dates
  var hmGrid = document.getElementById("heatmap-grid");
  var hmSummary = document.getElementById("heatmap-summary");
  var hmTip = document.getElementById("heatmap-tooltip");
  var hmScroll = document.querySelector(".heatmap-scroll");
  if (hmGrid && hmSummary) {
    var byDate = {};
    var minTs = Infinity;
    var maxTs = 0;
    projects.forEach(function (p) {
      if (!p.date) return;
      if (!byDate[p.date]) byDate[p.date] = [];
      byDate[p.date].push(p);
      var t = Date.parse(p.date + "T00:00:00Z");
      if (!isNaN(t)) {
        if (t > maxTs) maxTs = t;
        if (t < minTs) minTs = t;
      }
    });

    var activeDays = Object.keys(byDate).length;
    hmSummary.textContent = projects.length + " project(s) across " + activeDays + " active day(s)";

    var endRef = maxTs ? new Date(maxTs) : new Date();
    var startRef = minTs !== Infinity ? new Date(minTs) : new Date(endRef.getTime());
    var startYear = startRef.getUTCFullYear();
    var startMonth = startRef.getUTCMonth();
    var endYear = endRef.getUTCFullYear();
    var endMonth = endRef.getUTCMonth();

    // Ensure at least 4 months shown when all projects are close together
    var totalMonths = (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
    if (totalMonths < 4) {
      startMonth -= (4 - totalMonths);
      while (startMonth < 0) { startMonth += 12; startYear -= 1; }
    }

    var monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    var y = startYear;
    var m = startMonth;

    function formatPrettyDate(iso) {
      var parts = iso.split("-");
      if (parts.length !== 3) return iso;
      return monthNames[parseInt(parts[1], 10) - 1] + " " + parseInt(parts[2], 10) + ", " + parts[0];
    }

    while (y < endYear || (y === endYear && m <= endMonth)) {
      var monthBox = document.createElement("div");
      monthBox.className = "heatmap-month";

      var label = document.createElement("div");
      label.className = "heatmap-month-label";
      label.textContent = monthNames[m] + " " + y;
      monthBox.appendChild(label);

      var mGrid = document.createElement("div");
      mGrid.className = "heatmap-month-grid";

      var firstDay = new Date(Date.UTC(y, m, 1));
      var daysInMonth = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
      var leadBlanks = firstDay.getUTCDay();
      for (var b = 0; b < leadBlanks; b += 1) {
        var pad = document.createElement("span");
        pad.className = "heat-cell empty-pad";
        mGrid.appendChild(pad);
      }

      for (var d = 1; d <= daysInMonth; d += 1) {
        var mm = String(m + 1).padStart(2, "0");
        var dd = String(d).padStart(2, "0");
        var iso = y + "-" + mm + "-" + dd;
        var items = byDate[iso] || [];
        var lvl = items.length === 0 ? 0 : items.length === 1 ? 2 : 3;
        var cell = document.createElement("span");
        cell.className = "heat-cell lvl-" + lvl + (items.length ? " interactive" : "");
        cell.setAttribute("data-date", iso);
        cell.setAttribute("title", iso + (items.length ? " — " + items.map(function (it) { return it.title; }).join(", ") : ""));
        if (items.length) {
          (function (dateIso, list) {
            cell.addEventListener("mouseenter", function (ev) {
              if (!hmTip) return;
              hmTip.textContent = "";
              var strong = document.createElement("strong");
              strong.textContent = formatPrettyDate(dateIso);
              hmTip.appendChild(strong);
              list.forEach(function (item) {
                var line = document.createElement("div");
                line.textContent = "• " + item.title;
                hmTip.appendChild(line);
              });
              var hint = document.createElement("div");
              hint.className = "heatmap-tooltip-hint";
              hint.textContent = "Click to view project →";
              hmTip.appendChild(hint);
              hmTip.classList.remove("hidden");
              var left = Math.min(window.innerWidth - 290, Math.max(10, ev.clientX + 12));
              var top = Math.max(10, ev.clientY - 76);
              hmTip.style.left = left + "px";
              hmTip.style.top = top + "px";
            });
            cell.addEventListener("mouseleave", function () {
              if (hmTip) hmTip.classList.add("hidden");
            });
            cell.addEventListener("click", function () {
              openModal(list[0]);
            });
          })(iso, items);
        }
        mGrid.appendChild(cell);
      }

      monthBox.appendChild(mGrid);
      hmGrid.appendChild(monthBox);

      m += 1;
      if (m > 11) { m = 0; y += 1; }
    }

    // Start scrolled to the most recent month while allowing horizontal scroll back to all past months
    if (hmScroll) {
      var scrollLatest = function () { hmScroll.scrollLeft = hmScroll.scrollWidth; };
      scrollLatest();
      if (window.requestAnimationFrame) window.requestAnimationFrame(scrollLatest);
      setTimeout(scrollLatest, 120);
      setTimeout(scrollLatest, 400);
    }
  }

  // Skill group tabs
  var skillTabs = Array.prototype.slice.call(document.querySelectorAll("[data-skill-tab]"));
  var skillCards = Array.prototype.slice.call(document.querySelectorAll("[data-skill-group]"));
  skillTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var val = tab.getAttribute("data-skill-tab");
      skillTabs.forEach(function (t) { t.classList.toggle("active", t === tab); });
      skillCards.forEach(function (card) {
        card.classList.toggle("hidden", val !== "All" && card.getAttribute("data-skill-group") !== val);
      });
    });
  });

  // Project filter / search / sort / view toggle
  var searchInput = document.getElementById("project-search");
  var sortSelect = document.getElementById("project-sort");
  var catBtns = Array.prototype.slice.call(document.querySelectorAll("#category-filters .filter-pill"));
  var noResults = document.getElementById("no-results");
  var activeCat = "All";

  function updateProjects() {
    if (!grid) return;
    var query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    var sortMode = sortSelect ? sortSelect.value : "newest";

    var sorted = cards.slice().sort(function (a, b) {
      if (sortMode === "az") {
        return (a.getAttribute("data-title") || "").localeCompare(b.getAttribute("data-title") || "");
      }
      var da = a.getAttribute("data-date") || "";
      var db = b.getAttribute("data-date") || "";
      return sortMode === "oldest" ? da.localeCompare(db) : db.localeCompare(da);
    });

    var visible = 0;
    sorted.forEach(function (card) {
      grid.appendChild(card);
      var cat = card.getAttribute("data-category") || "";
      var hay = card.getAttribute("data-search") || "";
      var show = (activeCat === "All" || cat === activeCat) && (!query || hay.indexOf(query) !== -1);
      card.classList.toggle("hidden", !show);
      if (show) visible += 1;
    });
    if (noResults) noResults.classList.toggle("hidden", visible !== 0);
  }

  catBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeCat = btn.getAttribute("data-category") || "All";
      catBtns.forEach(function (b) { b.classList.toggle("active", b === btn); });
      updateProjects();
    });
  });
  if (searchInput) searchInput.addEventListener("input", updateProjects);
  if (sortSelect) sortSelect.addEventListener("change", updateProjects);

  // Keyboard shortcuts: '/' or Ctrl+K focuses search, ESC closes modal
  document.addEventListener("keydown", function (e) {
    if ((e.key === "/" || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) && document.activeElement !== searchInput) {
      var tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
      if (tag !== "input" && tag !== "textarea") {
        e.preventDefault();
        if (searchInput) searchInput.focus();
      }
    }
    if (e.key === "Escape") closeModal();
  });

  // Grid / List toggle
  var viewGridBtn = document.getElementById("view-grid");
  var viewListBtn = document.getElementById("view-list");
  if (viewGridBtn && viewListBtn && grid) {
    viewGridBtn.addEventListener("click", function () {
      grid.classList.remove("list-view");
      viewGridBtn.classList.add("active");
      viewListBtn.classList.remove("active");
    });
    viewListBtn.addEventListener("click", function () {
      grid.classList.add("list-view");
      viewListBtn.classList.add("active");
      viewGridBtn.classList.remove("active");
    });
  }

  // Modal
  var modal = document.getElementById("project-modal");
  var modalClose = document.getElementById("modal-close");
  var modalCat = document.getElementById("modal-category");
  var modalDate = document.getElementById("modal-date");
  var modalTitle = document.getElementById("modal-title");
  var modalDesc = document.getElementById("modal-desc");
  var modalTags = document.getElementById("modal-tags");
  var modalGithub = document.getElementById("modal-github");
  var modalDataset = document.getElementById("modal-dataset");

  function openModal(proj) {
    if (!modal || !proj) return;
    if (modalCat) modalCat.textContent = proj.category || "";
    if (modalDate) modalDate.textContent = proj.dateLabel || proj.date || "";
    if (modalTitle) modalTitle.textContent = proj.title || "";
    if (modalDesc) modalDesc.textContent = proj.description || "";
    if (modalTags) {
      modalTags.textContent = "";
      (proj.tags || []).forEach(function (t) {
        var span = document.createElement("span");
        span.className = "tag-pill";
        span.textContent = t;
        modalTags.appendChild(span);
      });
    }
    if (modalGithub) {
      if (proj.githubUrl) {
        modalGithub.href = proj.githubUrl;
        modalGithub.classList.remove("hidden");
      } else {
        modalGithub.classList.add("hidden");
      }
    }
    if (modalDataset) {
      if (proj.datasetUrl) {
        modalDataset.href = proj.datasetUrl;
        modalDataset.classList.remove("hidden");
      } else {
        modalDataset.classList.add("hidden");
      }
    }
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  cards.forEach(function (card) {
    var open = function () {
      var proj = projectById[card.getAttribute("data-project-id")];
      openModal(proj);
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });

  if (modalClose) modalClose.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });
  }

  // Copy email + toast notification
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.add("hidden"); }, 2200);
  }

  var copyBtn = document.getElementById("copy-email-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var val = copyBtn.getAttribute("data-copy") || "";
      if (!val) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function () {
          showToast("Email copied to clipboard!");
        }).catch(function () {
          showToast(val);
        });
      } else {
        showToast(val);
      }
    });
  }
})();
