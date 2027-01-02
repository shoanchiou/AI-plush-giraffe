(function () {
  "use strict";

  const toastEl = document.getElementById("toast");
  const reducedMotionMQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  let toastTimer = null;

  function prefersReducedMotion() {
    return Boolean(reducedMotionMQ && reducedMotionMQ.matches);
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2600);
  }

  // ---------- Theme Toggle (Light / Dark Mode) ----------
  const THEME_KEY = "shuidi_report_theme_v1";
  const btnTheme = document.getElementById("btn-theme");
  const colorSchemeMQ = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function applyTheme(theme, persist) {
    const resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);
    if (btnTheme) {
      const isDark = resolved === "dark";
      btnTheme.textContent = isDark ? "淺色" : "深色";
      btnTheme.setAttribute("aria-pressed", isDark ? "true" : "false");
    }
    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, resolved);
      } catch (_e) {}
    }
  }

  const initialAttr = document.documentElement.getAttribute("data-theme");
  const initialTheme =
    initialAttr === "dark" || initialAttr === "light"
      ? initialAttr
      : (colorSchemeMQ && colorSchemeMQ.matches ? "dark" : "light");
  applyTheme(initialTheme, false);

  if (btnTheme) {
    btnTheme.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = cur === "dark" ? "light" : "dark";
      applyTheme(next, true);
      showToast(next === "dark" ? "已切換為深色模式" : "已切換為淺色模式");
    });
  }

  if (colorSchemeMQ) {
    const onSchemeChange = (ev) => {
      try {
        const savedTheme = localStorage.getItem(THEME_KEY);
        if (savedTheme === "dark" || savedTheme === "light") return;
      } catch (_e) {}
      applyTheme(ev.matches ? "dark" : "light", false);
    };
    if (typeof colorSchemeMQ.addEventListener === "function") {
      colorSchemeMQ.addEventListener("change", onSchemeChange);
    } else if (typeof colorSchemeMQ.addListener === "function") {
      colorSchemeMQ.addListener(onSchemeChange);
    }
  }

  // ---------- Mobile Chapter Drawer ----------
  const btnMenu = document.getElementById("btn-menu");
  const mobileDrawer = document.getElementById("mobile-drawer");

  function setDrawerOpen(open, returnFocus) {
    if (!btnMenu || !mobileDrawer) return;
    mobileDrawer.hidden = !open;
    btnMenu.setAttribute("aria-expanded", open ? "true" : "false");
    btnMenu.textContent = open ? "收起" : "目錄";
    if (!open && returnFocus) {
      btnMenu.focus();
    }
  }

  if (btnMenu && mobileDrawer) {
    btnMenu.addEventListener("click", () => {
      setDrawerOpen(mobileDrawer.hidden, false);
    });

    mobileDrawer.addEventListener("click", (ev) => {
      if (ev.target.closest("a")) {
        setDrawerOpen(false, false);
      }
    });

    document.addEventListener("click", (ev) => {
      if (mobileDrawer.hidden) return;
      if (!mobileDrawer.contains(ev.target) && !btnMenu.contains(ev.target)) {
        setDrawerOpen(false, false);
      }
    });

    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !mobileDrawer.hidden) {
        setDrawerOpen(false, true);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960 && !mobileDrawer.hidden) {
        setDrawerOpen(false, false);
      }
    });
  }

  // ---------- Reading Progress Bar & Back-to-Top ----------
  const readProgressEl = document.getElementById("read-progress");
  const btnTop = document.getElementById("btn-top");
  let scrollTicking = false;

  function updateScrollUI() {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (readProgressEl) {
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      readProgressEl.style.width = `${pct.toFixed(1)}%`;
    }
    if (btnTop) {
      btnTop.classList.toggle("visible", scrollTop > 420);
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if (btnTop) {
    btnTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });
  }

  // ---------- Print / Save PDF ----------
  const btnPrint = document.getElementById("btn-print");
  if (btnPrint) {
    btnPrint.addEventListener("click", () => {
      window.print();
    });
  }

  // ---------- Scroll Spy (Desktop + Mobile Drawer) ----------
  const desktopNavLinks = Array.from(document.querySelectorAll("#site-nav a[href^='#']"));
  const drawerNavLinks = Array.from(document.querySelectorAll("#mobile-drawer a[href^='#']"));
  const allNavLinks = desktopNavLinks.concat(drawerNavLinks);
  const sections = desktopNavLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function setActiveNav(id) {
    allNavLinks.forEach((a) => {
      const active = a.getAttribute("href") === id;
      a.classList.toggle("active", active);
      if (active) {
        a.setAttribute("aria-current", "location");
      } else {
        a.removeAttribute("aria-current");
      }
    });
  }

  if ("IntersectionObserver" in window && sections.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav("#" + entry.target.id);
          }
        });
      },
      { rootMargin: "-22% 0px -68% 0px", threshold: 0.01 }
    );
    sections.forEach((sec) => obs.observe(sec));
    setActiveNav("#s1");
  }

  // ---------- Unified Workbench: Simulator + 3-Skin × 5-Expression Proofs ----------
  const simImg = document.getElementById("sim-img");
  const simScreen = document.getElementById("sim-screen");
  const simTimerEl = document.getElementById("sim-timer");
  const simMetaEl = document.getElementById("sim-meta");
  const simBadge = document.getElementById("sim-badge");

  const exprMeta = [
    { key: "idle", label: "idle · 待機", note: "開機尚未啟動倒數或完成任務後的預設表情。" },
    { key: "focus", label: "focus · 專注", note: "啟動番茄鐘倒數期間常駐顯示，搭配 4 號大字 MM:SS。" },
    { key: "listening", label: "listening · 聆聽", note: "長按藍色按鍵錄音中（最長 12s），提醒使用者對準麥克風。" },
    { key: "happy", label: "happy · 開心", note: "倒數結束、語音確認入隊或完成待辦後的正向回饋表情。" },
    { key: "sleepy", label: "sleepy · 休息", note: "比出 ✋ 冪等暫停後切換，同步計算休息時間觸發 ntfy。" },
  ];

  const skinDescs = {
    shuidi_3d:
      "3D 盲盒療癒風（目前板端預設）：板端共支援 7 種狀態表情（含 thinking、phone_alert），轉為 240×320 RGB565 RLE 存放於 microSD 卡 skins/shuidi_3d/；下方預覽其中 5 種代表表情。",
    shuidi_flat:
      "日系扁平貼紙風：高對比色塊在 2.2 吋 TFT 螢幕上清晰度佳，板端同樣支援 7 種表情狀態（下方預覽 5 種代表表情），可透過網頁主控台或 /skin/select 即時無線切換。",
    shuidi_pixel:
      "Pixel 復古夜燈風：柔和像素顆粒與藍光邊緣呼應桌面番茄鐘氛圍；全三套共 21 個 .rle 檔已實測無線推送全數成功（failed=0），下方預覽 5 種代表表情。",
  };

  const skinDesc = document.getElementById("skin-desc");
  const skinExprNote = document.getElementById("skin-expr-note");
  const skinGallery = document.getElementById("skin-gallery");
  let activeSkin = "shuidi_3d";
  let activeExpr = "idle";

  const sampleTodos = ["整理實驗數據", "複習嵌入式期末考", "寫微積分作業"];
  const simState = {
    skin: activeSkin,
    mode: "focus", // focus | paused | draft | listening | happy
    prevMode: "focus",
    seconds: 25 * 60,
    queue: ["寫微積分作業", "讀英文簡報"],
    draftText: null,
    sampleIdx: 0,
  };
  let transientTimer = null;

  function fmtMMSS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function simExpression() {
    switch (simState.mode) {
      case "paused":
        return "sleepy";
      case "listening":
        return "listening";
      case "happy":
        return "happy";
      case "draft":
        return "idle";
      default:
        return "focus";
    }
  }

  function renderSim() {
    if (!simImg || !simTimerEl || !simMetaEl || !simBadge) return;
    const expr = simExpression();
    simImg.src = `assets/${simState.skin}_${expr}.png`;
    simImg.alt = `水滴 TFT 模擬畫面（${simState.skin} · ${expr}）`;
    simTimerEl.textContent = fmtMMSS(simState.seconds);

    if (simScreen) {
      simScreen.classList.toggle("is-listening", simState.mode === "listening");
    }

    simBadge.className = "sim-status-pill";
    if (simState.mode === "focus") {
      simBadge.classList.add("running");
      simBadge.textContent = "專注中";
    } else if (simState.mode === "paused") {
      simBadge.classList.add("paused");
      simBadge.textContent = "休息暫停";
    } else if (simState.mode === "draft") {
      simBadge.classList.add("draft");
      simBadge.textContent = "草稿待確認";
    } else if (simState.mode === "listening") {
      simBadge.classList.add("listening");
      simBadge.textContent = "聆聽語音";
    } else {
      simBadge.classList.add("happy");
      simBadge.textContent = "已完成";
    }

    if (simState.mode === "draft" && simState.draftText) {
      simMetaEl.textContent = `待確認：${simState.draftText}（👍/👎）`;
    } else if (simState.mode === "listening") {
      simMetaEl.textContent = "Gemma 4 CPU 解析音訊中…";
    } else if (simState.queue.length > 0) {
      const extra = simState.queue.length > 1 ? ` (+${simState.queue.length - 1})` : "";
      simMetaEl.textContent = `1 · ${simState.queue[0]}${extra}`;
    } else {
      simMetaEl.textContent = "目前無待辦 · 可長按語音新增";
    }
  }

  function renderSkinGallery() {
    if (!skinGallery || !skinDesc) return;
    skinDesc.textContent = skinDescs[activeSkin] || "";
    const curExpr = exprMeta.find((e) => e.key === activeExpr) || exprMeta[0];
    if (skinExprNote) {
      skinExprNote.innerHTML = `目前檢視：<strong>${curExpr.label}</strong> — ${curExpr.note}`;
    }

    const ordered = [
      curExpr,
      ...exprMeta.filter((e) => e.key !== curExpr.key),
    ];

    skinGallery.innerHTML = ordered
      .map((item, idx) => {
        const isMain = idx === 0;
        const label = isMain ? item.label : item.key;
        return `<button type="button" class="proof-item${isMain ? " main" : ""}" data-expr="${item.key}" aria-pressed="${isMain}">
          <img src="assets/${activeSkin}_${item.key}.png" alt="水滴 ${activeSkin} ${item.key}" />
          <span>${label}</span>
        </button>`;
      })
      .join("");
  }

  function clearTransient() {
    if (transientTimer) {
      clearTimeout(transientTimer);
      transientTimer = null;
    }
  }

  if (simImg && simTimerEl && simMetaEl && simBadge) {
    setInterval(() => {
      if (simState.mode === "focus" && simState.seconds > 0) {
        simState.seconds -= 1;
        if (simState.seconds === 0) {
          simState.mode = "happy";
          showToast("倒數完成，水滴進入開心狀態");
        }
        renderSim();
      }
    }, 1000);

    document.querySelectorAll("[data-sim-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.simAction;
        if (simState.mode === "listening") return;
        clearTransient();

        if (action === "thumbs_up") {
          if (simState.mode === "draft" && simState.draftText) {
            const item = simState.draftText;
            simState.draftText = null;
            if (simState.queue.includes(item)) {
              showToast(`同名去重：「${item}」已在 FIFO 佇列中`);
            } else {
              simState.queue.push(item);
              showToast(`已確認入隊（FIFO 尾端）：${item}`);
            }
            simState.mode = "happy";
            renderSim();
            transientTimer = setTimeout(() => {
              simState.mode = simState.seconds > 0 ? "focus" : "happy";
              renderSim();
            }, 900);
            return;
          }
          if (simState.seconds === 0) {
            simState.seconds = 25 * 60;
          }
          simState.mode = "focus";
          showToast("啟動／繼續專注倒數");
          renderSim();
        } else if (action === "open_palm") {
          if (simState.mode === "paused") {
            showToast("冪等暫停：連比不會反向啟動，持續計時休息中");
          } else {
            simState.mode = "paused";
            simState.draftText = null;
            showToast("已暫停番茄鐘（滿 5 / 10 分鐘將觸發 ntfy 手機提醒）");
          }
          renderSim();
        } else if (action === "thumbs_down") {
          if (simState.mode === "draft") {
            const cancelled = simState.draftText;
            simState.draftText = null;
            simState.mode = simState.prevMode || "focus";
            showToast(`已取消草稿：${cancelled}`);
          } else if (simState.queue.length > 0) {
            const removed = simState.queue.shift();
            showToast(`已移出 FIFO 最舊第 1 項：${removed}`);
          } else {
            showToast("佇列已空，沒有可移除的待辦");
          }
          renderSim();
        } else if (action === "voice_10s") {
          simState.prevMode = simState.mode === "draft" ? "focus" : simState.mode;
          simState.draftText = null;
          simState.mode = "listening";
          renderSim();
          transientTimer = setTimeout(() => {
            simState.seconds = 10;
            simState.mode = "focus";
            showToast("Gemma 4（約 2.2s）解析 set_timer: 10s，立即倒數");
            renderSim();
          }, prefersReducedMotion() ? 50 : 750);
        } else if (action === "voice_todo") {
          simState.prevMode = simState.mode === "draft" ? "focus" : simState.mode;
          simState.mode = "listening";
          renderSim();
          transientTimer = setTimeout(() => {
            const todo = sampleTodos[simState.sampleIdx % sampleTodos.length];
            simState.sampleIdx += 1;
            simState.draftText = todo;
            simState.mode = "draft";
            showToast("草稿待確認：請按 👍 入隊或 👎 取消");
            renderSim();
          }, prefersReducedMotion() ? 50 : 750);
        }
      });
    });

    renderSim();
  }

  document.querySelectorAll("[data-skin]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeSkin = btn.dataset.skin;
      simState.skin = activeSkin;
      document.querySelectorAll("[data-skin]").forEach((b) => {
        const isSelected = b === btn;
        b.classList.toggle("active", isSelected);
        b.setAttribute("aria-selected", isSelected ? "true" : "false");
      });
      renderSkinGallery();
      renderSim();
    });
  });

  if (skinGallery) {
    skinGallery.addEventListener("click", (ev) => {
      const thumb = ev.target.closest("[data-expr]");
      if (!thumb) return;
      activeExpr = thumb.dataset.expr;
      renderSkinGallery();
      // Keep keyboard focus on the newly promoted print button for accessibility
      const promoted = skinGallery.querySelector(`[data-expr="${activeExpr}"]`);
      if (promoted) promoted.focus();
    });
    renderSkinGallery();
  }

  // ---------- Tabs (Flow & Evolution) ----------
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", isActive ? "true" : "false");
      });
      document.querySelectorAll(".tab-panel").forEach((p) => {
        p.classList.toggle("active", p.id === target);
      });
    });
  });

  // ---------- Diagram & Photo Lightbox ----------
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbTitle = document.getElementById("lb-title");
  const lbZoom = document.getElementById("lb-zoom");
  const lbClose = document.getElementById("lb-close");
  const lbBody = document.getElementById("lb-body");
  let lastLightboxTrigger = null;

  function openLightbox(src, title, triggerEl) {
    if (!lightbox || !lbImg) return;
    lastLightboxTrigger = triggerEl || document.activeElement;
    lbImg.src = src;
    lbImg.alt = title || "系統圖表放大檢視";
    if (lbTitle) lbTitle.textContent = title || "圖表檢視";
    lightbox.classList.add("open");
    lightbox.classList.remove("zoomed");
    lightbox.setAttribute("aria-hidden", "false");
    if (lbZoom) lbZoom.textContent = "放大 155%";
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove("open", "zoomed");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === "function") {
      lastLightboxTrigger.focus();
      lastLightboxTrigger = null;
    }
  }

  function toggleLightboxZoom() {
    if (!lightbox || !lbZoom) return;
    const zoomed = lightbox.classList.toggle("zoomed");
    lbZoom.textContent = zoomed ? "符合視窗" : "放大 155%";
  }

  document.querySelectorAll("[data-lightbox]").forEach((el) => {
    el.addEventListener("click", () => {
      openLightbox(el.dataset.lightbox, el.dataset.lightboxTitle, el);
    });
  });

  if (lbZoom) lbZoom.addEventListener("click", toggleLightboxZoom);
  if (lbImg) lbImg.addEventListener("click", toggleLightboxZoom);
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbBody) {
    lbBody.addEventListener("click", (ev) => {
      if (ev.target === lbBody) closeLightbox();
    });
  }
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && lightbox && lightbox.classList.contains("open")) {
      closeLightbox();
    }
  });

  // ---------- Debug Accordions & Category Filters ----------
  function setCardOpen(card, open) {
    card.classList.toggle("open", open);
    const head = card.querySelector(".debug-head");
    if (head) head.setAttribute("aria-expanded", open ? "true" : "false");
  }

  document.querySelectorAll(".debug-head").forEach((head) => {
    head.addEventListener("click", () => {
      const card = head.closest(".debug-card");
      if (card) setCardOpen(card, !card.classList.contains("open"));
    });
  });

  const btnExpandAll = document.getElementById("btn-expand-all");
  const btnCollapseAll = document.getElementById("btn-collapse-all");
  if (btnExpandAll) {
    btnExpandAll.addEventListener("click", () => {
      document.querySelectorAll(".debug-card").forEach((c) => setCardOpen(c, true));
    });
  }
  if (btnCollapseAll) {
    btnCollapseAll.addEventListener("click", () => {
      document.querySelectorAll(".debug-card").forEach((c) => setCardOpen(c, false));
    });
  }

  const filterBtns = Array.from(document.querySelectorAll("[data-filter]"));
  const debugCards = Array.from(document.querySelectorAll(".debug-card[data-cat]"));
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
      debugCards.forEach((card) => {
        const show = cat === "all" || card.dataset.cat === cat;
        card.classList.toggle("hidden-by-filter", !show);
      });
    });
  });

  // ---------- Copy Mermaid Code ----------
  const btnCopyMmd = document.getElementById("btn-copy-mmd");
  if (btnCopyMmd) {
    btnCopyMmd.addEventListener("click", async () => {
      try {
        const resp = await fetch("assets/shuidi-diagrams.mmd");
        const text = await resp.text();
        await navigator.clipboard.writeText(text);
        showToast("已複製 Mermaid 方塊圖原始碼，可直接貼到 mermaid.live");
      } catch (_err) {
        showToast("請直接點開 shuidi-diagrams.mmd 檢視複製");
      }
    });
  }

  // ---------- Benchmark Bar Animation on Scroll ----------
  const benchSection = document.getElementById("bench-chart");
  if (benchSection && "IntersectionObserver" in window && !prefersReducedMotion()) {
    const fills = Array.from(benchSection.querySelectorAll(".bar-fill"));
    fills.forEach((f) => {
      f.dataset.w = f.style.getPropertyValue("--target-w") || "0%";
      f.style.setProperty("--target-w", "0%");
    });
    const bObs = new IntersectionObserver(
      (entries, observer) => {
        if (entries.some((e) => e.isIntersecting)) {
          fills.forEach((f) => f.style.setProperty("--target-w", f.dataset.w));
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    bObs.observe(benchSection);
  }
})();
