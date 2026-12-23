// =========================================================================
// Góc Giáng sinh bên lò sưởi: Tự tay trang trí cây thông Noel & treo tất ghi tên
// =========================================================================
(function bootstrapDecorStudio() {
  let initialized = false;
  const openBtn = document.getElementById("openDecorStudioBtn");

  function initDecorStudio() {
    if (initialized) return;
    initialized = true;
    const studioEl = document.getElementById("decorStudio");
  const closeBtn = document.getElementById("closeDecorStudioBtn");
  const counterEl = document.getElementById("decorCounter");
  const lightsBtn = document.getElementById("decorLightsBtn");
  const undoBtn = document.getElementById("decorUndoBtn");
  const saveBtn = document.getElementById("decorSaveBtn");
  const toastEl = document.getElementById("decorToast");
  const treeZoneEl = document.getElementById("decorTreeZone");
  const decorRoomEl = document.getElementById("decorRoom");
  const treeLightsEl = document.getElementById("decorTreeLights");
  const ornamentsLayerEl = document.getElementById("decorOrnamentsLayer");
  const hearthZoneEl = document.getElementById("decorHearthZone");
  const fireCanvas = document.getElementById("decorFireCanvas");
  const fireAmbientEl = document.getElementById("decorFireAmbient");
  const hooksLayerEl = document.getElementById("decorHooksLayer");
  const hookEls = Array.from(document.querySelectorAll(".decor-hook"));
  const tabTreeBtn = document.getElementById("decorTabTree");
  const tabStockingBtn = document.getElementById("decorTabStocking");
  const panelTreeEl = document.getElementById("decorPanelTree");
  const panelStockingsEl = document.getElementById("decorPanelStockings");
  const ornamentPaletteEl = document.getElementById("decorOrnamentPalette");
  const stockingPaletteEl = document.getElementById("decorStockingPalette");
  const stockingNameInput = document.getElementById("stockingNameInput");

  if (!studioEl || !openBtn || !treeZoneEl || !ornamentsLayerEl || !hooksLayerEl) {
    return;
  }

  const STORAGE_KEY = "xmas_decor_state_v1";
  const MAX_ORNAMENTS = 40;
  const HOOK_COUNT = 5;

  // Chèn 1 khối <defs> dùng chung cho toàn bộ đồ trang trí & tất (tránh trùng ID SVG trong DOM)
  const sharedDefsSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  sharedDefsSvg.setAttribute("aria-hidden", "true");
  sharedDefsSvg.setAttribute("width", "0");
  sharedDefsSvg.setAttribute("height", "0");
  sharedDefsSvg.style.cssText =
    "position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;";
  sharedDefsSvg.innerHTML = `
    <defs>
      <clipPath id="dsCatPatchClip">
        <circle cx="43" cy="60" r="15.5" />
      </clipPath>
      <radialGradient id="dsStarGrad" cx="44%" cy="38%" r="62%">
        <stop offset="0%" stop-color="#FFFDF5" />
        <stop offset="38%" stop-color="#FFE69A" />
        <stop offset="76%" stop-color="#E6A942" />
        <stop offset="100%" stop-color="#A86914" />
      </radialGradient>
      <radialGradient id="dsRedOrb" cx="34%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#FF9BA8" />
        <stop offset="28%" stop-color="#D6243E" />
        <stop offset="74%" stop-color="#8B1125" />
        <stop offset="100%" stop-color="#4A0712" />
      </radialGradient>
      <radialGradient id="dsGoldOrb" cx="34%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#FFF7D8" />
        <stop offset="30%" stop-color="#F0C46B" />
        <stop offset="74%" stop-color="#B98026" />
        <stop offset="100%" stop-color="#6B430C" />
      </radialGradient>
      <radialGradient id="dsIceOrb" cx="34%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#FFFFFF" />
        <stop offset="30%" stop-color="#A6E0FF" />
        <stop offset="72%" stop-color="#418CC7" />
        <stop offset="100%" stop-color="#1B4675" />
      </radialGradient>
      <linearGradient id="dsGoldMetal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FFF2C2" />
        <stop offset="48%" stop-color="#DFAA48" />
        <stop offset="100%" stop-color="#8B5B14" />
      </linearGradient>
      <linearGradient id="dsVelvetRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#D83149" />
        <stop offset="52%" stop-color="#9A162B" />
        <stop offset="100%" stop-color="#560916" />
      </linearGradient>
      <linearGradient id="dsGinger" x1="20%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stop-color="#D79455" />
        <stop offset="55%" stop-color="#B46B33" />
        <stop offset="100%" stop-color="#7F4219" />
      </linearGradient>
      <linearGradient id="dsStockRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#C92B3E" />
        <stop offset="55%" stop-color="#9A1A2B" />
        <stop offset="100%" stop-color="#610C18" />
      </linearGradient>
      <linearGradient id="dsStockGreen" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2E7452" />
        <stop offset="55%" stop-color="#1C5239" />
        <stop offset="100%" stop-color="#0E3021" />
      </linearGradient>
      <linearGradient id="dsStockWine" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#8E223C" />
        <stop offset="55%" stop-color="#621226" />
        <stop offset="100%" stop-color="#380814" />
      </linearGradient>
      <linearGradient id="dsStockIvory" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#FAF4E8" />
        <stop offset="58%" stop-color="#E6DAC5" />
        <stop offset="100%" stop-color="#C8B69B" />
      </linearGradient>
      <linearGradient id="dsStockCat" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#C24764" />
        <stop offset="55%" stop-color="#942B46" />
        <stop offset="100%" stop-color="#5E162A" />
      </linearGradient>
      <linearGradient id="dsCuffFleece" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#FFFDF8" />
        <stop offset="65%" stop-color="#F1E6D2" />
        <stop offset="100%" stop-color="#D7C5AA" />
      </linearGradient>
    </defs>
  `;
  studioEl.insertBefore(sharedDefsSvg, studioEl.firstChild);

  // =========================================================================
  // Danh mục 10 món đồ trang trí cây thông thủ công
  // =========================================================================
  const ORNAMENT_CATALOG = [
    {
      type: "star-topper",
      label: "Sao đỉnh",
      isTopper: true,
      render() {
        return `
          <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="32" cy="32" r="24" fill="rgba(255, 224, 146, 0.24)" />
            <path d="M32,4 L36.8,22.4 L54,14 L41.6,27.2 L60,32 L41.6,36.8 L54,50 L36.8,41.6 L32,60 L27.2,41.6 L10,50 L22.4,36.8 L4,32 L22.4,27.2 L10,14 L27.2,22.4 Z" fill="url(#dsStarGrad)" stroke="#FFF6D6" stroke-width="1" stroke-linejoin="round" />
            <path d="M32,12 L34.6,26.6 L48,32 L34.6,37.4 L32,52 L29.4,37.4 L16,32 L29.4,26.6 Z" fill="#FFFDF2" opacity="0.72" />
            <circle cx="32" cy="32" r="4.2" fill="#FFFFFF" />
          </svg>
        `;
      }
    },
    {
      type: "bauble-red",
      label: "Châu đỏ",
      render() {
        return `
          <svg viewBox="0 0 48 54" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M21,8 C21,4 27,4 27,8" fill="none" stroke="#F0CA7A" stroke-width="2" stroke-linecap="round" />
            <rect x="19" y="8" width="10" height="5.5" rx="1.6" fill="url(#dsGoldMetal)" />
            <circle cx="24" cy="31" r="18" fill="url(#dsRedOrb)" />
            <path d="M8.2,29 Q16,35 24,29 T39.8,29" fill="none" stroke="#F6D58E" stroke-width="1.5" stroke-opacity="0.7" />
            <ellipse cx="17.5" cy="23.5" rx="4.4" ry="7" transform="rotate(-24 17.5 23.5)" fill="#FFFFFF" opacity="0.34" />
            <circle cx="15.5" cy="20" r="1.8" fill="#FFFFFF" opacity="0.82" />
          </svg>
        `;
      }
    },
    {
      type: "bauble-gold",
      label: "Châu vàng",
      render() {
        return `
          <svg viewBox="0 0 48 54" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M21,8 C21,4 27,4 27,8" fill="none" stroke="#FFF0B8" stroke-width="2" stroke-linecap="round" />
            <rect x="19" y="8" width="10" height="5.5" rx="1.6" fill="url(#dsGoldMetal)" />
            <circle cx="24" cy="31" r="18" fill="url(#dsGoldOrb)" />
            <circle cx="24" cy="31" r="13.5" fill="none" stroke="#FFF6D8" stroke-width="1" stroke-dasharray="2.5 3.5" opacity="0.65" />
            <ellipse cx="17.5" cy="23.5" rx="4.4" ry="7" transform="rotate(-24 17.5 23.5)" fill="#FFFFFF" opacity="0.4" />
            <circle cx="15.5" cy="20" r="1.9" fill="#FFFFFF" opacity="0.9" />
          </svg>
        `;
      }
    },
    {
      type: "bauble-ice",
      label: "Châu băng",
      render() {
        return `
          <svg viewBox="0 0 48 54" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M21,8 C21,4 27,4 27,8" fill="none" stroke="#DCEFFF" stroke-width="2" stroke-linecap="round" />
            <rect x="19" y="8" width="10" height="5.5" rx="1.6" fill="#CFE6FA" />
            <circle cx="24" cy="31" r="18" fill="url(#dsIceOrb)" />
            <g stroke="#FFFFFF" stroke-width="1.2" stroke-linecap="round" opacity="0.78">
              <path d="M24,22 L24,40 M16.2,26.5 L31.8,35.5 M31.8,26.5 L16.2,35.5" />
            </g>
            <ellipse cx="17.2" cy="23.5" rx="4.2" ry="6.6" transform="rotate(-24 17.2 23.5)" fill="#FFFFFF" opacity="0.42" />
          </svg>
        `;
      }
    },
    {
      type: "bell",
      label: "Chuông vàng",
      render() {
        return `
          <svg viewBox="0 0 50 54" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="25" cy="43" r="4.8" fill="#A06A14" />
            <path d="M25,10 C15,10 12,20 11,30 L7,39 C6.2,40.8 7.5,42.5 9.5,42.5 L40.5,42.5 C42.5,42.5 43.8,40.8 43,39 L39,30 C38,20 35,10 25,10 Z" fill="url(#dsGoldMetal)" stroke="#75480D" stroke-width="1.2" />
            <path d="M16,18 Q15,28 13,36" fill="none" stroke="#FFF9DF" stroke-width="2.4" stroke-linecap="round" opacity="0.72" />
            <path d="M25,11 C19,5 12,7 14,13 C16,16 21,15 25,12 C29,15 34,16 36,13 C38,7 31,5 25,11 Z" fill="url(#dsVelvetRed)" />
            <circle cx="25" cy="11.5" r="3" fill="#D82A42" />
          </svg>
        `;
      }
    },
    {
      type: "snowflake",
      label: "Bông tuyết",
      render() {
        return `
          <svg viewBox="0 0 50 50" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <g stroke="#E6F7FF" stroke-width="2.2" stroke-linecap="round" fill="none">
              <path d="M25,4 L25,46 M6.8,14.5 L43.2,35.5 M43.2,14.5 L6.8,35.5" />
              <path d="M20.5,9.5 L25,14 L29.5,9.5 M20.5,40.5 L25,36 L29.5,40.5" />
              <path d="M10.5,20.5 L15.5,19.5 L14.5,14.5 M39.5,29.5 L34.5,30.5 L35.5,35.5" />
              <path d="M35.5,14.5 L34.5,19.5 L39.5,20.5 M14.5,35.5 L15.5,30.5 L10.5,29.5" />
            </g>
            <circle cx="25" cy="25" r="4.2" fill="#FFFFFF" stroke="#9AD6FF" stroke-width="1.4" />
          </svg>
        `;
      }
    },
    {
      type: "candy-cane",
      label: "Kẹo gậy",
      render() {
        return `
          <svg viewBox="0 0 46 54" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M27,48 L27,18 C27,10 14,10 14,18 L14,22" fill="none" stroke="#FFF9EE" stroke-width="8.5" stroke-linecap="round" />
            <path d="M27,48 L27,18 C27,10 14,10 14,18 L14,22" fill="none" stroke="#CF2238" stroke-width="8.5" stroke-dasharray="5 5.5" stroke-linecap="butt" />
            <path d="M25.5,46 L25.5,18 C25.5,12.5 16,12.5 15.5,18" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.58" />
            <path d="M27,26 L20,22 L21,29 Z M27,26 L34,22 L33,29 Z" fill="#236E4A" />
            <circle cx="27" cy="26" r="2.6" fill="#2F8A5E" />
          </svg>
        `;
      }
    },
    {
      type: "gingerbread",
      label: "Bánh gừng",
      render() {
        return `
          <svg viewBox="0 0 50 56" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M25,7 C19.5,7 15.5,11 15.5,16.2 C15.5,19 16.8,21.4 18.8,23 L10,25.5 C7.5,26.2 7.8,31.2 10.6,31.4 L17.8,31.6 L14.8,47.5 C14.3,50.5 19.6,51.6 21,48.6 L25,40.4 L29,48.6 C30.4,51.6 35.7,50.5 35.2,47.5 L32.2,31.6 L39.4,31.4 C42.2,31.2 42.5,26.2 40,25.5 L31.2,23 C33.2,21.4 34.5,19 34.5,16.2 C34.5,11 30.5,7 25,7 Z" fill="url(#dsGinger)" stroke="#6C3612" stroke-width="1.3" />
            <circle cx="21.5" cy="14.8" r="1.5" fill="#2A140A" />
            <circle cx="28.5" cy="14.8" r="1.5" fill="#2A140A" />
            <path d="M21.5,18.8 Q25,21.5 28.5,18.8" fill="none" stroke="#FFF7EA" stroke-width="1.4" stroke-linecap="round" />
            <path d="M25,24.5 L20.5,22.2 L20.5,26.8 Z M25,24.5 L29.5,22.2 L29.5,26.8 Z" fill="#C9243A" />
            <circle cx="25" cy="30.5" r="2" fill="#FFF8EC" />
            <circle cx="25" cy="35.8" r="2" fill="#2A7A50" />
          </svg>
        `;
      }
    },
    {
      type: "ribbon-bow",
      label: "Nơ nhung",
      render() {
        return `
          <svg viewBox="0 0 54 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M25,22 L15,43 L22,39 L26,44 L27,23 Z" fill="#7D1022" />
            <path d="M29,22 L39,43 L32,39 L28,44 L27,23 Z" fill="#92152A" />
            <path d="M27,20 C17,8 5,11 7,21 C9,29 19,27 27,22 Z" fill="url(#dsVelvetRed)" stroke="#5E0A17" stroke-width="1" />
            <path d="M27,20 C37,8 49,11 47,21 C45,29 35,27 27,22 Z" fill="url(#dsVelvetRed)" stroke="#5E0A17" stroke-width="1" />
            <circle cx="27" cy="21" r="4.6" fill="#C42138" stroke="#F0CA7A" stroke-width="1" />
          </svg>
        `;
      }
    },
    {
      type: "cat-charm",
      label: "Mèo :3",
      render() {
        return `
          <div style="position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center;">
            <div style="position:relative;width:88%;height:88%;border-radius:50%;border:2.2px solid #ecc474;background:radial-gradient(circle at 35% 30%, #fff7e8, #dfc7a0);box-shadow:inset 0 0 0 1px rgba(138, 22, 42, 0.55);overflow:hidden;display:flex;align-items:center;justify-content:center;">
              <img src="./cat-face.png" alt="Mèo :3" style="width:94%;height:94%;object-fit:contain;margin-top:2px;" />
            </div>
            <span style="position:absolute;top:0;left:50%;width:6px;height:6px;border-radius:50%;transform:translateX(-50%);border:1.5px solid #f0ca7a;background:#7c1424;"></span>
          </div>
        `;
      }
    }
  ];

  // =========================================================================
  // Danh mục 5 mẫu tất len & nhung thủ công treo bên lò sưởi
  // =========================================================================
  function buildStockingSvg(bodyFill, heelFill, trimColor, extraCenterMarkup = "") {
    return `
      <svg viewBox="0 0 90 124" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <!-- Quai treo gắn vào móc đồng -->
        <path d="M40,14 C38,4 52,4 50,14" fill="none" stroke="#EBC276" stroke-width="3.2" stroke-linecap="round" />
        <!-- Thân tất + bàn chân -->
        <path d="M22,30 L64,30 L64,74 C64,84 69,89 75,93 C84,99 83,116 70,119 C57,122 39,117 28,108 C20,101 19,89 22,78 Z" fill="url(#${bodyFill})" stroke="rgba(18, 9, 10, 0.45)" stroke-width="1.6" />
        <!-- Gót tất & mũi tất đan nổi -->
        <path d="M21,82 C29,82 33,91 27,102 C21,96 19,88 21,82 Z" fill="${heelFill}" opacity="0.88" />
        <path d="M68,91 C79,95 83,108 75,116 C68,120 62,119 59,116 C65,109 66,99 68,91 Z" fill="${heelFill}" opacity="0.92" />
        <!-- Đường chỉ thêu trang trí -->
        <path d="M24,44 L62,44 M24,72 L62,72" stroke="${trimColor}" stroke-width="1.8" stroke-dasharray="4 3.5" stroke-linecap="round" opacity="0.72" />
        ${extraCenterMarkup}
        <!-- Cổ tất lông trắng mịn để thêu tên -->
        <rect x="16" y="13" width="54" height="24" rx="8" fill="url(#dsCuffFleece)" stroke="rgba(148, 114, 72, 0.45)" stroke-width="1.3" />
        <path d="M20,33 Q32,37 43,33 Q55,37 66,33" fill="none" stroke="rgba(170, 138, 98, 0.35)" stroke-width="1.2" />
      </svg>
    `;
  }

  const STOCKING_CATALOG = [
    {
      style: "nordic-red",
      label: "Len đỏ",
      render() {
        return buildStockingSvg(
          "dsStockRed",
          "#F2E5CF",
          "#F8DFAA",
          `<g stroke="#FFF4DC" stroke-width="1.4" stroke-linecap="round" opacity="0.82">
            <path d="M43,51 L43,65 M36.9,54.5 L49.1,61.5 M49.1,54.5 L36.9,61.5" />
          </g>`
        );
      }
    },
    {
      style: "forest-green",
      label: "Xanh thông",
      render() {
        return buildStockingSvg(
          "dsStockGreen",
          "#9E1E32",
          "#ECC478",
          `<path d="M43,50 L49,58 L43,66 L37,58 Z" fill="none" stroke="#F6D896" stroke-width="1.6" />
           <circle cx="43" cy="58" r="2.2" fill="#FFE6A8" />`
        );
      }
    },
    {
      style: "velvet-wine",
      label: "Nhung rượu",
      render() {
        return buildStockingSvg(
          "dsStockWine",
          "#C89648",
          "#F4D492",
          `<path d="M43,50 L45,56 L51,58 L45,60 L43,66 L41,60 L35,58 L41,56 Z" fill="#FFE8AD" opacity="0.9" />`
        );
      }
    },
    {
      style: "snow-ivory",
      label: "Tuyết trắng",
      render() {
        return buildStockingSvg(
          "dsStockIvory",
          "#5A96C8",
          "#6EA8DA",
          `<g stroke="#4E8CC2" stroke-width="1.4" stroke-linecap="round" opacity="0.85">
            <path d="M43,51 L43,65 M36.9,54.5 L49.1,61.5 M49.1,54.5 L36.9,61.5" />
          </g>`
        );
      }
    },
    {
      style: "cat-knit",
      label: "Tất Mèo :3",
      render() {
        return buildStockingSvg(
          "dsStockCat",
          "#F6E7D2",
          "#FCE0B0",
          `<circle cx="43" cy="60" r="16.8" fill="#FFF7EA" stroke="#F0CA7A" stroke-width="1.8" />
           <image href="./cat-face.png" x="27" y="45" width="32" height="31" preserveAspectRatio="xMidYMid meet" clip-path="url(#dsCatPatchClip)" />`
        );
      }
    }
  ];

  const ORNAMENT_MAP = new Map(ORNAMENT_CATALOG.map((o) => [o.type, o]));
  const STOCKING_MAP = new Map(STOCKING_CATALOG.map((s) => [s.style, s]));

  // =========================================================================
  // Trạng thái góc trang trí + Undo + LocalStorage
  // =========================================================================
  let state = {
    lightsOn: true,
    ornaments: [], // { id, type, xPct, yPct }
    stockings: {}  // { "0": { style, label }, ... }
  };

  let undoStack = [];
  let activeTab = "tree";
  let selectedOrnamentType = "bauble-red";
  let selectedStockingStyle = "nordic-red";
  let isStudioOpen = false;
  let hasTrackedOpen = false;
  let toastTimer = null;
  let nextOrnId = 1;

  function cloneState(s) {
    return {
      lightsOn: Boolean(s.lightsOn),
      ornaments: s.ornaments.map((o) => ({ ...o })),
      stockings: Object.fromEntries(
        Object.entries(s.stockings).map(([k, v]) => [k, { ...v }])
      )
    };
  }

  function pushUndo() {
    undoStack.push(cloneState(state));
    if (undoStack.length > 30) undoStack.shift();
    updateUndoButton();
  }

  function updateUndoButton() {
    if (undoBtn) {
      undoBtn.disabled = undoStack.length === 0;
    }
  }

  function persistLocal() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Bỏ qua nếu trình duyệt chặn storage
    }
  }

  function hydrateLocal() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return;
      if (typeof parsed.lightsOn === "boolean") state.lightsOn = parsed.lightsOn;
      if (Array.isArray(parsed.ornaments)) {
        state.ornaments = parsed.ornaments
          .filter((o) => o && ORNAMENT_MAP.has(o.type))
          .slice(0, MAX_ORNAMENTS)
          .map((o) => ({
            id: `o_${nextOrnId++}`,
            type: o.type,
            xPct: clamp(Number(o.xPct) || 50, 8, 92),
            yPct: clamp(Number(o.yPct) || 50, 6, 84)
          }));
      }
      if (parsed.stockings && typeof parsed.stockings === "object") {
        const clean = {};
        for (let i = 0; i < HOOK_COUNT; i++) {
          const item = parsed.stockings[String(i)];
          if (item && STOCKING_MAP.has(item.style)) {
            clean[String(i)] = {
              style: item.style,
              label: String(item.label || "").trim().slice(0, 14)
            };
          }
        }
        state.stockings = clean;
      }
    } catch {
      // Bỏ qua dữ liệu hỏng
    }
  }

  function clamp(n, min, max) {
    return Math.min(max, Math.max(min, n));
  }

  function showToast(message, durationMs = 2400) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, durationMs);
  }

  function updateCounter() {
    if (!counterEl) return;
    const ornCount = state.ornaments.length;
    const stockCount = Object.keys(state.stockings).length;
    if (ornCount === 0 && stockCount === 0) {
      counterEl.textContent =
        "Chạm hoặc kéo thả đồ lên cây thông và treo tất lên 5 móc lò sưởi";
      return;
    }
    const parts = [];
    if (ornCount > 0) parts.push(`Đã gắn ${ornCount} món lên cây thông`);
    if (stockCount > 0) parts.push(`treo ${stockCount}/5 tất bên lò sưởi`);
    counterEl.textContent = parts.join(" · ");
  }

  function spawnMicroSparkles(clientX, clientY, count = 6) {
    if (typeof gsap === "undefined") return;
    const symbols = ["✦", "✧", "❄", "•"];
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.textContent = symbols[i % symbols.length];
      el.style.cssText = `
        position:fixed;left:${clientX}px;top:${clientY}px;z-index:95;
        pointer-events:none;font-size:${10 + (i % 3) * 3}px;
        color:${i % 2 === 0 ? "#FFE7A6" : "#FFFDF6"};
        text-shadow:0 0 8px rgba(255,220,136,0.9);
        transform:translate(-50%,-50%);
      `;
      document.body.appendChild(el);
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 18 + Math.random() * 24;
      gsap.fromTo(
        el,
        { scale: 0.4, opacity: 1, x: 0, y: 0 },
        {
          scale: 1.15,
          opacity: 0,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist - 10,
          duration: 0.55 + Math.random() * 0.25,
          ease: "power2.out",
          onComplete: () => el.remove()
        }
      );
    }
  }

  // Giữ đồ trang trí luôn nằm gọn tự nhiên trên 5 tầng tán thông
  function clampToTreeCanopy(xPct, yPct) {
    const y = clamp(yPct, 15.5, 80.5);
    const halfW = 4.8 + ((y - 13) / 68) * 34.2;
    const x = clamp(xPct, 50 - halfW, 50 + halfW);
    return {
      xPct: Number(x.toFixed(1)),
      yPct: Number(y.toFixed(1))
    };
  }

  function getPointInTreeZone(clientX, clientY) {
    const rect = treeZoneEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const xPct = ((clientX - rect.left) / rect.width) * 100;
    const yPct = ((clientY - rect.top) / rect.height) * 100;
    return { xPct, yPct, inside: xPct >= -4 && xPct <= 104 && yPct >= -4 && yPct <= 92 };
  }

  // =========================================================================
  // Render Cây thông, Đồ trang trí & 5 Móc treo tất
  // =========================================================================
  function syncTreeLights() {
    if (treeLightsEl) {
      treeLightsEl.classList.toggle("is-on", state.lightsOn);
    }
    if (lightsBtn) {
      lightsBtn.classList.toggle("is-active", state.lightsOn);
      lightsBtn.setAttribute("aria-pressed", String(state.lightsOn));
    }
  }

  function syncTopperHint() {
    const wantsTopper =
      activeTab === "tree" &&
      selectedOrnamentType === "star-topper" &&
      !state.ornaments.some((o) => o.type === "star-topper");
    treeZoneEl.classList.toggle("is-topper-hint", wantsTopper);
  }

  function renderOrnaments(animateId = null) {
    ornamentsLayerEl.innerHTML = "";

    for (const item of state.ornaments) {
      const meta = ORNAMENT_MAP.get(item.type);
      if (!meta) continue;

      const node = document.createElement("div");
      node.className = "placed-ornament" + (meta.isTopper ? " placed-ornament--topper" : "");
      node.dataset.ornId = item.id;
      node.style.left = `${item.xPct}%`;
      node.style.top = `${item.yPct}%`;
      node.innerHTML = `${meta.render()}<button type="button" class="placed-ornament__del" aria-label="Gỡ ${meta.label}">×</button>`;

      // Kéo thả lại vị trí món đồ trực tiếp trên cây thông (hoặc chạm để hiện nút gỡ)
      node.addEventListener("pointerdown", (ev) => {
        if (ev.target && ev.target.closest(".placed-ornament__del")) return;
        ev.stopPropagation();
        if (ev.pointerType === "mouse" && ev.button !== 0) return;

        // Topper luôn gắn đỉnh cây -> chạm vào chỉ lóe sáng nhẹ + chọn hiện nút gỡ
        if (meta.isTopper) {
          ornamentsLayerEl
            .querySelectorAll(".placed-ornament.is-selected-item")
            .forEach((el) => el.classList.remove("is-selected-item"));
          node.classList.add("is-selected-item");
          spawnMicroSparkles(ev.clientX, ev.clientY, 5);
          return;
        }

        const startX = ev.clientX;
        const startY = ev.clientY;
        let moved = false;
        let snapshotSaved = false;

        const onMove = (moveEv) => {
          const dist = Math.hypot(moveEv.clientX - startX, moveEv.clientY - startY);
          if (!moved && dist < 5) return;
          if (!moved) {
            moved = true;
            if (!snapshotSaved) {
              pushUndo();
              snapshotSaved = true;
            }
          }
          const pt = getPointInTreeZone(moveEv.clientX, moveEv.clientY);
          if (!pt) return;
          const clamped = clampToTreeCanopy(pt.xPct, pt.yPct);
          item.xPct = clamped.xPct;
          item.yPct = clamped.yPct;
          node.style.left = `${item.xPct}%`;
          node.style.top = `${item.yPct}%`;
        };

        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onUp);
          if (moved) {
            persistLocal();
          } else {
            const wasSelected = node.classList.contains("is-selected-item");
            ornamentsLayerEl
              .querySelectorAll(".placed-ornament.is-selected-item")
              .forEach((el) => el.classList.remove("is-selected-item"));
            if (!wasSelected) node.classList.add("is-selected-item");
          }
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
        window.addEventListener("pointercancel", onUp);
      });

      const delBtn = node.querySelector(".placed-ornament__del");
      delBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        pushUndo();
        state.ornaments = state.ornaments.filter((o) => o.id !== item.id);
        persistLocal();
        renderOrnaments();
        updateCounter();
        syncTopperHint();
      });

      ornamentsLayerEl.appendChild(node);

      if (animateId && item.id === animateId && typeof gsap !== "undefined") {
        gsap.fromTo(
          node,
          { scale: 0.25, rotation: meta.isTopper ? -22 : -14 },
          {
            scale: 1,
            rotation: 0,
            duration: 0.45,
            ease: "back.out(2.1)",
            clearProps: "transform"
          }
        );
      }
    }
  }

  function swingStockingEl(el) {
    if (!el || typeof gsap === "undefined") return;
    gsap.killTweensOf(el);
    gsap
      .timeline()
      .fromTo(el, { rotation: -14 }, { rotation: 10, duration: 0.24, ease: "sine.inOut" })
      .to(el, { rotation: -6, duration: 0.22, ease: "sine.inOut" })
      .to(el, { rotation: 3, duration: 0.2, ease: "sine.inOut" })
      .to(el, { rotation: 0, duration: 0.22, ease: "sine.out", clearProps: "transform" });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function syncHookDropHints(forceReady = false) {
    const ready = forceReady || activeTab === "stockings";
    hookEls.forEach((btn) => {
      const idx = btn.dataset.hook;
      const has = Boolean(state.stockings[idx]);
      btn.classList.toggle("has-stocking", has);
      btn.classList.toggle("is-drop-ready", ready && !has);
    });
  }

  function renderStockings(swingHookIdx = null) {
    hookEls.forEach((btn) => {
      const idx = btn.dataset.hook;
      const slot = btn.querySelector(".decor-hook__slot");
      if (!slot) return;
      const item = state.stockings[idx];
      slot.innerHTML = "";

      if (!item || !STOCKING_MAP.has(item.style)) {
        btn.classList.remove("has-stocking");
        return;
      }

      const meta = STOCKING_MAP.get(item.style);
      btn.classList.add("has-stocking");

      const wrap = document.createElement("div");
      wrap.className = "hung-stocking";
      wrap.innerHTML = `
        ${meta.render()}
        <span class="hung-stocking__name">${escapeHtml(item.label || "")}</span>
        <span class="hung-stocking__del" role="button" tabindex="0" aria-label="Gỡ chiếc tất này">×</span>
      `;

      const delEl = wrap.querySelector(".hung-stocking__del");
      const removeThisStocking = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        pushUndo();
        delete state.stockings[idx];
        persistLocal();
        renderStockings();
        updateCounter();
        syncHookDropHints();
      };
      delEl.addEventListener("click", removeThisStocking);
      delEl.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") removeThisStocking(ev);
      });

      slot.appendChild(wrap);
      if (swingHookIdx !== null && String(swingHookIdx) === String(idx)) {
        swingStockingEl(wrap);
      }
    });

    syncHookDropHints();
  }

  function placeOrnament(type, xPct, yPct, clientX, clientY) {
    const meta = ORNAMENT_MAP.get(type);
    if (!meta) return;

    pushUndo();

    let finalX = xPct;
    let finalY = yPct;

    if (meta.isTopper) {
      // Thay thế ngôi sao đỉnh cũ nếu có
      state.ornaments = state.ornaments.filter((o) => o.type !== "star-topper");
      finalX = 50;
      finalY = 8.6;
    } else {
      if (state.ornaments.length >= MAX_ORNAMENTS) {
        showToast("Cây thông đã đầy ắp đồ trang trí rồi!");
        undoStack.pop();
        updateUndoButton();
        return;
      }
      const clamped = clampToTreeCanopy(xPct, yPct);
      finalX = clamped.xPct;
      finalY = clamped.yPct;
    }

    const newItem = {
      id: `o_${nextOrnId++}`,
      type,
      xPct: finalX,
      yPct: finalY
    };
    state.ornaments.push(newItem);
    persistLocal();
    renderOrnaments(newItem.id);
    updateCounter();
    syncTopperHint();

    if (typeof clientX === "number" && typeof clientY === "number") {
      spawnMicroSparkles(clientX, clientY, meta.isTopper ? 10 : 6);
    }
  }

  function hangStockingOnHook(hookIdx, style, customLabel, clientX, clientY) {
    const key = String(hookIdx);
    if (!STOCKING_MAP.has(style)) return;
    const cleanLabel = String(customLabel || "").trim().slice(0, 14);

    pushUndo();
    state.stockings[key] = { style, label: cleanLabel };
    persistLocal();
    renderStockings(key);
    updateCounter();

    if (typeof clientX === "number" && typeof clientY === "number") {
      spawnMicroSparkles(clientX, clientY, 8);
    }
    showToast(
      cleanLabel
        ? `Đã treo tất của "${cleanLabel}" bên lò sưởi!`
        : "Đã treo thêm một chiếc tất ấm áp!"
    );
  }

  // =========================================================================
  // Tạo khay chọn đồ trang trí & khay tất (hỗ trợ cả Kéo-Thả & Chạm-Nhanh)
  // =========================================================================
  function setActiveTab(tab) {
    activeTab = tab;
    const isTree = tab === "tree";
    tabTreeBtn.classList.toggle("is-active", isTree);
    tabTreeBtn.setAttribute("aria-selected", String(isTree));
    tabStockingBtn.classList.toggle("is-active", !isTree);
    tabStockingBtn.setAttribute("aria-selected", String(!isTree));
    panelTreeEl.hidden = !isTree;
    panelStockingsEl.hidden = isTree;
    if (decorRoomEl) {
      decorRoomEl.classList.toggle("is-focus-stockings", !isTree);
    }
    syncTopperHint();
    syncHookDropHints();
  }

  tabTreeBtn.addEventListener("click", () => setActiveTab("tree"));
  tabStockingBtn.addEventListener("click", () => setActiveTab("stockings"));

  function syncPaletteActive() {
    ornamentPaletteEl.querySelectorAll(".decor-item-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.type === selectedOrnamentType);
    });
    stockingPaletteEl.querySelectorAll(".decor-item-btn").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.style === selectedStockingStyle);
    });
    syncTopperHint();
  }

  function findClosestHookFromPoint(clientX, clientY) {
    let bestIdx = null;
    let bestDist = Infinity;
    for (const btn of hookEls) {
      const r = btn.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.4;
      const d = Math.hypot(clientX - cx, clientY - cy);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = btn.dataset.hook;
      }
    }
    return bestDist <= 135 ? bestIdx : null;
  }

  function bindPaletteDrag(btn, kind, idValue, previewMarkup, onTap) {
    btn.addEventListener("pointerdown", (ev) => {
      if (ev.pointerType === "mouse" && ev.button !== 0) return;

      const startX = ev.clientX;
      const startY = ev.clientY;
      let dragging = false;
      let ghost = null;

      const onMove = (moveEv) => {
        const dist = Math.hypot(moveEv.clientX - startX, moveEv.clientY - startY);
        if (!dragging && dist < 8) return;

        if (!dragging) {
          dragging = true;
          ghost = document.createElement("div");
          ghost.className = "decor-drag-ghost";
          ghost.style.width = kind === "stocking" ? "64px" : "46px";
          ghost.style.height = kind === "stocking" ? "86px" : "46px";
          ghost.innerHTML = previewMarkup;
          document.body.appendChild(ghost);
          if (kind === "stocking") syncHookDropHints(true);
          if (kind === "ornament" && idValue === "star-topper") {
            treeZoneEl.classList.add("is-topper-hint");
          }
        }

        if (ghost) {
          ghost.style.left = `${moveEv.clientX}px`;
          ghost.style.top = `${moveEv.clientY}px`;
        }
      };

      const onUp = (upEv) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);

        if (ghost) {
          ghost.remove();
          ghost = null;
        }

        if (!dragging) {
          onTap(upEv);
          return;
        }

        if (kind === "ornament") {
          const pt = getPointInTreeZone(upEv.clientX, upEv.clientY);
          if (pt && pt.inside) {
            selectedOrnamentType = idValue;
            syncPaletteActive();
            placeOrnament(idValue, pt.xPct, pt.yPct, upEv.clientX, upEv.clientY);
          } else {
            syncTopperHint();
            showToast("Hãy thả đồ vào tán cây thông nhé!");
          }
        } else if (kind === "stocking") {
          const hookIdx = findClosestHookFromPoint(upEv.clientX, upEv.clientY);
          if (hookIdx !== null) {
            selectedStockingStyle = idValue;
            syncPaletteActive();
            const label = stockingNameInput ? stockingNameInput.value : "";
            hangStockingOnHook(hookIdx, idValue, label, upEv.clientX, upEv.clientY);
          } else {
            syncHookDropHints();
            showToast("Hãy kéo tất tới một trong 5 móc đồng trên bệ lò sưởi!");
          }
        }
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    });
  }

  // Render 10 nút đồ trang trí cây thông
  ORNAMENT_CATALOG.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "decor-item-btn";
    btn.dataset.type = item.type;
    btn.innerHTML = `
      <span class="decor-item-btn__preview">${item.render()}</span>
      <span class="decor-item-btn__label">${item.label}</span>
    `;

    bindPaletteDrag(btn, "ornament", item.type, item.render(), () => {
      selectedOrnamentType = item.type;
      syncPaletteActive();
      if (item.isTopper) {
        // Chạm "Sao đỉnh" -> gắn thẳng lên ngọn cây thông với tia sáng ấm áp luôn!
        const rect = treeZoneEl.getBoundingClientRect();
        placeOrnament(
          "star-topper",
          50,
          8.6,
          rect.left + rect.width * 0.5,
          rect.top + rect.height * 0.09
        );
        showToast("Đã gắn ngôi sao sáng lên đỉnh cây thông!");
      } else {
        showToast(`Đã chọn "${item.label}" — chạm lên cây thông để gắn!`);
      }
    });

    ornamentPaletteEl.appendChild(btn);
  });

  // Render 5 nút mẫu tất bên lò sưởi
  STOCKING_CATALOG.forEach((item) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "decor-item-btn";
    btn.dataset.style = item.style;
    btn.innerHTML = `
      <span class="decor-item-btn__preview">${item.render()}</span>
      <span class="decor-item-btn__label">${item.label}</span>
    `;

    bindPaletteDrag(btn, "stocking", item.style, item.render(), () => {
      selectedStockingStyle = item.style;
      syncPaletteActive();
      syncHookDropHints(true);
      showToast(`Đã chọn "${item.label}" — chạm vào móc đồng bất kỳ để treo!`);
    });

    stockingPaletteEl.appendChild(btn);
  });

  // Chạm trực tiếp lên cây thông để gắn món đồ đang chọn
  treeZoneEl.addEventListener("click", (ev) => {
    if (ev.target && ev.target.closest(".placed-ornament")) return;
    if (activeTab !== "tree") {
      setActiveTab("tree");
    }
    const pt = getPointInTreeZone(ev.clientX, ev.clientY);
    if (!pt || !pt.inside) return;
    placeOrnament(selectedOrnamentType, pt.xPct, pt.yPct, ev.clientX, ev.clientY);
  });

  // Chạm vào từng móc đồng trên bệ lò sưởi để treo tất (hoặc đung đưa & hiện nút gỡ chiếc tất đang treo)
  hookEls.forEach((btn) => {
    btn.addEventListener("click", (ev) => {
      const idx = btn.dataset.hook;
      const existing = state.stockings[idx];
      if (existing) {
        const hungEl = btn.querySelector(".hung-stocking");
        swingStockingEl(hungEl);
        const wasSelected = btn.classList.contains("is-selected-item");
        hookEls.forEach((h) => h.classList.remove("is-selected-item"));
        if (!wasSelected) btn.classList.add("is-selected-item");
        showToast("Bấm dấu × trên tất để gỡ xuống, hoặc chọn móc trống khác nha!");
        return;
      }
      hookEls.forEach((h) => h.classList.remove("is-selected-item"));
      if (activeTab !== "stockings") {
        setActiveTab("stockings");
      }
      const label = stockingNameInput ? stockingNameInput.value : "";
      const rect = btn.getBoundingClientRect();
      hangStockingOnHook(
        idx,
        selectedStockingStyle,
        label,
        rect.left + rect.width * 0.5,
        rect.top + 18
      );
    });
  });

  // =========================================================================
  // Các nút điều khiển Topbar: Bật/Tắt đèn, Hoàn tác, Lưu góc Giáng sinh
  // =========================================================================
  if (lightsBtn) {
    lightsBtn.addEventListener("click", () => {
      pushUndo();
      state.lightsOn = !state.lightsOn;
      syncTreeLights();
      persistLocal();
      showToast(state.lightsOn ? "Đã bật dây đèn vàng ấm trên cây thông!" : "Đã tắt đèn cây thông.");
    });
  }

  if (undoBtn) {
    undoBtn.addEventListener("click", () => {
      if (!undoStack.length) return;
      state = undoStack.pop();
      updateUndoButton();
      persistLocal();
      syncTreeLights();
      renderOrnaments();
      renderStockings();
      updateCounter();
      syncTopperHint();
      showToast("Đã hoàn tác bước vừa rồi.");
    });
  }

  if (saveBtn) {
    saveBtn.addEventListener("click", async () => {
      persistLocal();
      const stockingsArr = [];
      for (let i = 0; i < HOOK_COUNT; i++) {
        const st = state.stockings[String(i)];
        if (st) {
          stockingsArr.push({
            hookIdx: i,
            style: st.style,
            label: st.label || ""
          });
        }
      }

      const decorationPayload = {
        lightsOn: state.lightsOn,
        ornamentCount: state.ornaments.length,
        stockingCount: stockingsArr.length,
        ornaments: state.ornaments.map((o) => ({
          type: o.type,
          xPct: o.xPct,
          yPct: o.yPct
        })),
        stockings: stockingsArr
      };

      const prevText = saveBtn.textContent;
      saveBtn.disabled = true;
      saveBtn.textContent = "Đang lưu...";

      let savedRemote = false;
      if (typeof window.xmasTrackEvent === "function") {
        const res = await window.xmasTrackEvent("decorate_save", {
          decoration: decorationPayload
        });
        savedRemote = Boolean(res && res.ok);
      }

      saveBtn.disabled = false;
      saveBtn.textContent = "Đã lưu ✓";
      const r = saveBtn.getBoundingClientRect();
      spawnMicroSparkles(r.left + r.width * 0.5, r.top + r.height * 0.5, 10);

      showToast(
        savedRemote
          ? "Đã lưu góc Giáng sinh ấm cúng này gửi người tặng rồi nha!"
          : "Đã lưu góc Giáng sinh trên máy của bạn rồi nha!",
        3200
      );

      setTimeout(() => {
        saveBtn.textContent = prevText || "Lưu góc này";
      }, 2200);
    });
  }

  // =========================================================================
  // Lửa lò sưởi 60fps sống động + tàn lửa bay lên trên Canvas (chạm để cời lửa)
  // =========================================================================
  const fireCtx = fireCanvas ? fireCanvas.getContext("2d") : null;
  let fireRafId = null;
  let fireLastTime = 0;
  let fireBoost = 0;
  const embers = [];

  function spawnEmber(boosted = false) {
    if (!fireCanvas) return;
    const w = fireCanvas.width;
    const h = fireCanvas.height;
    embers.push({
      x: w * (0.28 + Math.random() * 0.44),
      y: h * (0.76 + Math.random() * 0.14),
      vx: (Math.random() - 0.5) * (boosted ? 48 : 22),
      vy: -(40 + Math.random() * (boosted ? 95 : 52)),
      r: 1.1 + Math.random() * (boosted ? 2.4 : 1.7),
      life: 0,
      maxLife: 0.9 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2
    });
  }

  function drawFlameTongue(ctx, cx, baseY, width, height, sway, colorStopInner, colorStopOuter) {
    const grad = ctx.createRadialGradient(
      cx + sway * 0.25,
      baseY - height * 0.28,
      width * 0.08,
      cx,
      baseY - height * 0.35,
      height * 0.88
    );
    grad.addColorStop(0, colorStopInner);
    grad.addColorStop(0.58, colorStopOuter);
    grad.addColorStop(1, "rgba(255, 72, 12, 0)");

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(cx - width * 0.52, baseY);
    ctx.bezierCurveTo(
      cx - width * 0.62,
      baseY - height * 0.38,
      cx - width * 0.18 + sway * 0.5,
      baseY - height * 0.72,
      cx + sway,
      baseY - height
    );
    ctx.bezierCurveTo(
      cx + width * 0.24 + sway * 0.5,
      baseY - height * 0.72,
      cx + width * 0.62,
      baseY - height * 0.38,
      cx + width * 0.52,
      baseY
    );
    ctx.closePath();
    ctx.fill();
  }

  function renderFireFrame(now) {
    if (!isStudioOpen || !fireCtx || !fireCanvas) {
      fireRafId = null;
      return;
    }

    if (document.hidden) {
      fireLastTime = now;
      fireRafId = requestAnimationFrame(renderFireFrame);
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - (fireLastTime || now)) / 1000));
    fireLastTime = now;
    fireBoost = Math.max(0, fireBoost - dt * 0.55);

    const t = now * 0.001;
    const w = fireCanvas.width;
    const h = fireCanvas.height;
    const baseY = h * 0.92;
    const amp = 1 + fireBoost * 0.36;

    fireCtx.clearRect(0, 0, w, h);

    // Ánh than hồng tỏa phía dưới khúc củi
    const bedGrad = fireCtx.createRadialGradient(w * 0.5, baseY, 8, w * 0.5, baseY - 12, w * 0.48);
    bedGrad.addColorStop(0, `rgba(255, 168, 64, ${(0.55 + fireBoost * 0.22).toFixed(2)})`);
    bedGrad.addColorStop(0.52, "rgba(235, 84, 22, 0.24)");
    bedGrad.addColorStop(1, "rgba(120, 24, 6, 0)");
    fireCtx.fillStyle = bedGrad;
    fireCtx.fillRect(0, 0, w, h);

    fireCtx.save();
    fireCtx.globalCompositeOperation = "lighter";

    // 3 lưỡi lửa đỏ cam lớp ngoài
    drawFlameTongue(
      fireCtx,
      w * 0.36,
      baseY,
      58 * amp,
      (86 + Math.sin(t * 7.2) * 11) * amp,
      Math.sin(t * 5.4) * 11,
      "rgba(255, 134, 38, 0.78)",
      "rgba(218, 48, 16, 0.42)"
    );
    drawFlameTongue(
      fireCtx,
      w * 0.64,
      baseY,
      56 * amp,
      (82 + Math.cos(t * 6.8) * 12) * amp,
      Math.cos(t * 4.9) * 11,
      "rgba(255, 132, 36, 0.76)",
      "rgba(216, 46, 14, 0.4)"
    );
    drawFlameTongue(
      fireCtx,
      w * 0.5,
      baseY,
      78 * amp,
      (118 + Math.sin(t * 8.4 + 1.1) * 15) * amp,
      Math.sin(t * 6.1 + 0.7) * 14,
      "rgba(255, 166, 52, 0.88)",
      "rgba(236, 72, 18, 0.48)"
    );

    // 2 lưỡi lửa hổ phách trung tâm
    drawFlameTongue(
      fireCtx,
      w * 0.45,
      baseY + 2,
      48 * amp,
      (88 + Math.sin(t * 10.2 + 2) * 10) * amp,
      Math.sin(t * 7.8) * 9,
      "rgba(255, 224, 118, 0.9)",
      "rgba(255, 128, 32, 0.44)"
    );
    drawFlameTongue(
      fireCtx,
      w * 0.56,
      baseY + 2,
      44 * amp,
      (82 + Math.cos(t * 9.5) * 10) * amp,
      Math.cos(t * 7.3) * 9,
      "rgba(255, 220, 112, 0.88)",
      "rgba(255, 124, 30, 0.42)"
    );

    // Lõi trắng vàng nóng nhất ở tâm
    drawFlameTongue(
      fireCtx,
      w * 0.5,
      baseY + 3,
      36 * amp,
      (56 + Math.sin(t * 12.4) * 7) * amp,
      Math.sin(t * 8.5) * 6,
      "rgba(255, 253, 232, 0.95)",
      "rgba(255, 212, 108, 0.52)"
    );

    // Tàn lửa bay lơ lửng lên ống khói
    if (embers.length < 28 && Math.random() < (0.32 + fireBoost * 0.45)) {
      spawnEmber(fireBoost > 0.25);
    }

    for (let i = embers.length - 1; i >= 0; i--) {
      const e = embers[i];
      e.life += dt;
      if (e.life >= e.maxLife || e.y < -6) {
        embers.splice(i, 1);
        continue;
      }
      const prog = e.life / e.maxLife;
      e.x += (e.vx + Math.sin(t * 6 + e.phase) * 16) * dt;
      e.y += e.vy * dt;
      const alpha = (1 - prog) * 0.95;
      const rad = e.r * (1 - prog * 0.45);

      fireCtx.globalAlpha = alpha;
      fireCtx.fillStyle = prog < 0.35 ? "#FFF7D2" : "#FFA53B";
      fireCtx.beginPath();
      fireCtx.arc(e.x, e.y, rad, 0, Math.PI * 2);
      fireCtx.fill();
    }

    fireCtx.globalAlpha = 1;
    fireCtx.restore();

    fireRafId = requestAnimationFrame(renderFireFrame);
  }

  function startFireLoop() {
    if (!fireCtx || fireRafId) return;
    fireLastTime = performance.now();
    fireRafId = requestAnimationFrame(renderFireFrame);
  }

  function stopFireLoop() {
    if (fireRafId) {
      cancelAnimationFrame(fireRafId);
      fireRafId = null;
    }
  }

  function stokeFire(ev) {
    fireBoost = 1;
    for (let i = 0; i < 16; i++) spawnEmber(true);
    if (fireAmbientEl && typeof gsap !== "undefined") {
      gsap.fromTo(
        fireAmbientEl,
        { opacity: 1 },
        { opacity: 0.88, duration: 0.7, ease: "power2.out", clearProps: "opacity" }
      );
    }
    if (ev && typeof ev.clientX === "number") {
      spawnMicroSparkles(ev.clientX, ev.clientY, 6);
    }
    showToast("Lửa lò sưởi bùng ấm lên rồi!");
  }

  if (fireCanvas) {
    fireCanvas.addEventListener("click", stokeFire);
  }

  // =========================================================================
  // Mở & Đóng Góc trang trí từ trên tấm thiệp
  // =========================================================================
  function openStudio() {
    if (isStudioOpen) return;
    isStudioOpen = true;

    if (stockingNameInput && !stockingNameInput.value.trim()) {
      const prefill = (window.xmasRecipientName || "").trim().slice(0, 14);
      if (prefill) stockingNameInput.value = prefill;
    }

    document.documentElement.classList.add("is-decor-open");
    studioEl.hidden = false;
    studioEl.setAttribute("aria-hidden", "false");
    requestAnimationFrame(() => {
      studioEl.classList.add("is-open");
    });

    startFireLoop();
    syncTreeLights();
    renderOrnaments();
    renderStockings();
    syncPaletteActive();
    updateCounter();
    updateUndoButton();

    if (!hasTrackedOpen) {
      hasTrackedOpen = true;
      if (typeof window.xmasTrackEvent === "function") {
        window.xmasTrackEvent("decorate_open");
      }
    }
  }

  function closeStudio() {
    if (!isStudioOpen) return;
    isStudioOpen = false;
    studioEl.classList.remove("is-open");
    studioEl.setAttribute("aria-hidden", "true");
    document.documentElement.classList.remove("is-decor-open");
    stopFireLoop();
    setTimeout(() => {
      if (!isStudioOpen) studioEl.hidden = true;
    }, 340);
  }

  openBtn.addEventListener("click", openStudio);
  if (closeBtn) closeBtn.addEventListener("click", closeStudio);
  window.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && isStudioOpen) {
      closeStudio();
    }
  });

  // Khôi phục góc trang trí người dùng đã làm trước đó (nếu có)
  hydrateLocal();
  syncTreeLights();
  syncPaletteActive();
  updateUndoButton();

  // Xuất API nhỏ hỗ trợ kiểm thử tự động và gỡ lỗi nhanh
  window.xmasDecorStudio = {
    open: openStudio,
    close: closeStudio,
    placeOrnament,
    hangStockingOnHook,
    getState: () => cloneState(state)
  };
  }

  // Trì hoãn khởi tạo Decor Studio sang lúc trình duyệt rảnh để không chặn giây đầu mở trang
  if (openBtn) {
    openBtn.addEventListener(
      "click",
      () => {
        if (!initialized) {
          initDecorStudio();
          if (window.xmasDecorStudio) window.xmasDecorStudio.open();
        }
      },
      { once: true }
    );
  }

  const scheduleInit = () => {
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(initDecorStudio, { timeout: 3500 });
    } else {
      setTimeout(initDecorStudio, 2200);
    }
  };

  if (document.readyState === "complete") {
    scheduleInit();
  } else {
    window.addEventListener("load", scheduleInit, { once: true });
  }
})();
