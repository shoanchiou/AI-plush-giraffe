(function () {
  "use strict";

  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  // ---------- Scroll Spy ----------
  const navLinks = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = "#" + entry.target.id;
            navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
          }
        });
      },
      { rootMargin: "-25% 0px -65% 0px", threshold: 0.01 }
    );
    sections.forEach((sec) => obs.observe(sec));
  }

  // ---------- Tabs (Flow & Evolution) ----------
  const tabBtns = Array.from(document.querySelectorAll(".tab-btn"));
  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".tab-panel").forEach((p) => {
        p.classList.toggle("active", p.id === target);
      });
    });
  });

  // ---------- Skin Preview Switcher ----------
  const skinData = {
    shuidi_3d: {
      desc: "3D 盲盒治癒風（目前板端預設）：搭配 focus、listening、happy、sleepy 等 7 種狀態表情，轉為 240×320 RGB565 RLE 存放於 microSD 卡 skins/shuidi_3d/。",
      main: { src: "assets/shuidi_3d_idle.png", label: "idle · 待機" },
      extras: [
        { src: "assets/shuidi_3d_focus.png", label: "focus" },
        { src: "assets/shuidi_3d_listening.png", label: "listening" },
        { src: "assets/shuidi_3d_happy.png", label: "happy" },
        { src: "assets/shuidi_3d_sleepy.png", label: "sleepy" },
      ],
    },
    shuidi_flat: {
      desc: "日系扁平貼紙風：高對比色塊在 2.2 吋 TFT 螢幕上清晰度佳，支援同樣 7 種表情狀態，可透過網頁主控台或 /skin/select 即時無線切換。",
      main: { src: "assets/shuidi_flat_idle.png", label: "flat · 待機" },
      extras: [
        { src: "assets/shuidi_3d_idle.png", label: "3D 對照" },
        { src: "assets/shuidi_pixel_idle.png", label: "Pixel 對照" },
      ],
    },
    shuidi_pixel: {
      desc: "Pixel 復古夜燈風：柔和像素顆粒與藍光邊緣呼應桌面番茄鐘氛圍；全三套共 21 個 .rle 檔已實測無線推送全數成功（failed=0）。",
      main: { src: "assets/shuidi_pixel_idle.png", label: "pixel · 待機" },
      extras: [
        { src: "assets/shuidi_3d_idle.png", label: "3D 對照" },
        { src: "assets/shuidi_flat_idle.png", label: "Flat 對照" },
      ],
    },
  };

  const skinDesc = document.getElementById("skin-desc");
  const skinGallery = document.getElementById("skin-gallery");

  function renderSkin(id) {
    const info = skinData[id];
    if (!info || !skinGallery || !skinDesc) return;
    skinDesc.textContent = info.desc;
    const html = [
      `<div class="skin-thumb main"><img src="${info.main.src}" alt="${info.main.label}"><span>${info.main.label}</span></div>`,
      ...info.extras.map(
        (item) => `<div class="skin-thumb"><img src="${item.src}" alt="${item.label}"><span>${item.label}</span></div>`
      ),
    ].join("");
    skinGallery.innerHTML = html;
  }

  document.querySelectorAll("[data-skin]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-skin]").forEach((b) => b.classList.toggle("active", b === btn));
      renderSkin(btn.dataset.skin);
    });
  });

  // ---------- Debug Accordions ----------
  document.querySelectorAll(".debug-head").forEach((head) => {
    head.addEventListener("click", () => {
      const card = head.closest(".debug-card");
      if (card) card.classList.toggle("open");
    });
  });

  const btnExpandAll = document.getElementById("btn-expand-all");
  const btnCollapseAll = document.getElementById("btn-collapse-all");
  if (btnExpandAll) {
    btnExpandAll.addEventListener("click", () => {
      document.querySelectorAll(".debug-card").forEach((c) => c.classList.add("open"));
    });
  }
  if (btnCollapseAll) {
    btnCollapseAll.addEventListener("click", () => {
      document.querySelectorAll(".debug-card").forEach((c) => c.classList.remove("open"));
    });
  }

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

  // ---------- Filming Checklist (localStorage) ----------
  const STORAGE_KEY = "shuidi_report_checklist_v1";
  const checks = Array.from(document.querySelectorAll(".check-item input[type='checkbox']"));
  const progressText = document.getElementById("check-progress-text");
  const progressBar = document.getElementById("check-progress-bar");
  const resetBtn = document.getElementById("btn-reset-checks");

  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch (_e) {
    saved = {};
  }

  function updateChecklistUI() {
    let done = 0;
    checks.forEach((cb) => {
      const item = cb.closest(".check-item");
      if (cb.checked) {
        done += 1;
        item && item.classList.add("checked");
      } else {
        item && item.classList.remove("checked");
      }
    });
    const total = checks.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    if (progressText) progressText.textContent = `${done} / ${total} 完成（${pct}%）`;
    if (progressBar) progressBar.style.width = `${pct}%`;
  }

  checks.forEach((cb) => {
    const key = cb.dataset.key;
    if (key && saved[key]) cb.checked = true;
    cb.addEventListener("change", () => {
      if (key) {
        saved[key] = cb.checked;
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
        } catch (_e) {
          // ignore quota issues
        }
      }
      updateChecklistUI();
    });
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      checks.forEach((cb) => {
        cb.checked = false;
      });
      saved = {};
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_e) {}
      updateChecklistUI();
      showToast("已重設拍攝檢核進度");
    });
  }

  updateChecklistUI();

  // ---------- Benchmark Bar Animation on Scroll ----------
  const benchSection = document.getElementById("bench-chart");
  if (benchSection && "IntersectionObserver" in window) {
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
