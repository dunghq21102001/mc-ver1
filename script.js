// Luôn đưa trang về đầu màn cây thông và khóa cuộn cho đến khi hộp quà rớt xuống
document.documentElement.classList.add("is-scroll-locked");
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
try {
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
} catch {
  window.scrollTo(0, 0);
}

// =========================================================================
// Tùy chỉnh lời chúc Giáng sinh tại đây
// Mẹo: Có thể cá nhân hóa qua URL, ví dụ: ?to=Minh&from=Dũng
// =========================================================================
const GREETING_CONFIG = {
  englishTitle: "Merry Christmas",
  defaultRecipient: "", // Ví dụ: "Minh" hoặc để trống
  defaultSender: "",    // Ví dụ: "Dũng" hoặc để trống
  autoRotateMs: 10000,  // Tự động đổi câu chúc ngắn sau 10 giây (đặt 0 để tắt)
  wishes: [
    "Giáng sinh an lành, ấm áp nhé.",
    "Chúc một mùa Noel thật bình yên.",
    "Trời lạnh rồi, nhớ giữ ấm nhé.",
    "Mong mọi điều dịu dàng sẽ đến.",
    "Chúc Noel ấm cúng bên gia đình.",
    "Noel vui vẻ, năm mới suôn sẻ nhé."
  ],
  giftNotes: [
    {
      title: "Giáng sinh an lành",
      body: "Chúc bạn một mùa Giáng sinh an lành, ấm áp nha\n So bring us some figgy pudding, and a cup of good cheer :3 \n"
    },
    {
      title: "Gửi chút ấm áp",
      body: "Ngoài trời đã bắt đầu se lạnh rồi.\nChúc bạn những ngày cuối năm thật bình yên,\nđược ở bên những người mình thương và cười thật nhiều."
    },
    {
      title: "Một mùa đông dịu dàng",
      body: "Khép lại những mỏi mệt của năm cũ nhé.\nChúc Giáng sinh ngập tràn niềm vui nhỏ bé\nvà một năm mới thật rực rỡ, hanh thông."
    },
    {
      title: "Chúc mừng Giáng sinh",
      body: "Không có món quà gì to lớn,\nchỉ gửi một chút ánh đèn ấm cùng lời chúc thật lòng:\nluôn khỏe mạnh, bình an và hạnh phúc."
    }
  ]
};

gsap.registerPlugin(
  MotionPathPlugin,
  DrawSVGPlugin,
  MorphSVGPlugin,
  Physics2DPlugin
);

MorphSVGPlugin.convertToPath("polygon");
var xmlns = "http://www.w3.org/2000/svg",
  xlinkns = "http://www.w3.org/1999/xlink",
  select = function (s) {
    return document.querySelector(s);
  },
  selectAll = function (s) {
    return document.querySelectorAll(s);
  },
  pContainer = select(".pContainer"),
  mainSVG = select(".mainSVG"),
  star = select("#star"),
  sparkle = select(".sparkle"),
  tree = select("#tree"),
  showParticle = true,
  particleColorArray = [
    "#FFFFFF",
    "#EEF8FF",
    "#C6E8FF",
    "#8ED2FF",
    "#EADFFF",
    "#B6E2FF",
    "#F5FAFF",
    "#74C2FF"
  ],
  starBurstColors = ["#FFFCF9", "#FEE8C7", "#E2B887", "#FFF3B0", "#FFD97D"],
  crystalStarColors = ["#FFFFFF", "#F2FAFF", "#CBEBFF", "#9AD8FF", "#F2E2FF"],
  particleTypeArray = ["#star", "#circ", "#star", "#heart"],
  particlePool = [],
  particleCount = 0,
  isLowPowerDevice =
    window.innerWidth <= 768 ||
    (typeof navigator !== "undefined" &&
      navigator.hardwareConcurrency > 0 &&
      navigator.hardwareConcurrency <= 4),
  numParticles = isLowPowerDevice ? 84 : 145;

// Tạo đường cong xoắn ốc 3D hình nón phát sáng đồng điệu với ngôi sao pha lê 10 cánh
function buildConicalSpiralPath(turns, phase, yBot, yTop, rBot, rTop, tilt, samples) {
  const cx = 408;
  const pts = [];
  for (let i = 0; i <= samples; i++) {
    const u = i / samples;
    const r = rTop + (rBot - rTop) * Math.pow(1 - u, 1.05);
    const theta = phase + u * turns * Math.PI * 2;
    pts.push({
      x: cx + r * Math.cos(theta),
      y: yBot - (yBot - yTop) * u + r * tilt * Math.sin(theta)
    });
  }
  let d = `M${pts[0].x.toFixed(1)},${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
  }
  return d;
}

const mainSpiralD = buildConicalSpiralPath(8.5, 0.55, 466, 98, 168, 4, 0.25, 86);
const subSpiralD = buildConicalSpiralPath(7.0, 3.65, 456, 103, 156, 5, 0.24, 72);
const fineSpiralD = buildConicalSpiralPath(5.25, 2.05, 474, 114, 178, 8, 0.27, 54);

select(".treePath")?.setAttribute("d", mainSpiralD);
select(".treeSpiralAura")?.setAttribute("d", mainSpiralD);
select(".treeSpiralSub")?.setAttribute("d", subSpiralD);
select(".treeSpiralFine")?.setAttribute("d", fineSpiralD);

gsap.set("svg", {
  visibility: "visible"
});

// Tự động phóng to khung nhìn cây thông trên màn hình mobile / chiều dọc
const compactViewportQuery = window.matchMedia(
  "(max-width: 768px), (orientation: portrait)"
);

function updateTreeViewBox() {
  if (compactViewportQuery.matches) {
    mainSVG.setAttribute("viewBox", "194 8 428 486");
  } else {
    mainSVG.setAttribute("viewBox", "168 6 480 486");
  }
}

updateTreeViewBox();
if (compactViewportQuery.addEventListener) {
  compactViewportQuery.addEventListener("change", updateTreeViewBox);
} else if (compactViewportQuery.addListener) {
  compactViewportQuery.addListener(updateTreeViewBox);
}

gsap.set(sparkle, {
  transformOrigin: "50% 50%",
  y: -100
});

let getSVGPoints = (path) => {
  let arr = [];
  var rawPath = MotionPathPlugin.getRawPath(path)[0];
  rawPath.forEach((el, value) => {
    let obj = {};
    obj.x = rawPath[value * 2];
    obj.y = rawPath[value * 2 + 1];
    if (value % 2) {
      arr.push(obj);
    }
  });

  return arr;
};

let treePath = getSVGPoints(".treePath");
var treeBottomPath = getSVGPoints(".treeBottomPath");

var mainTl = gsap.timeline({ delay: 0, repeat: 0 }),
  starTl;

function createParticles() {
  var i = numParticles,
    p;
  while (--i > -1) {
    p = select(particleTypeArray[i % particleTypeArray.length]).cloneNode(true);
    mainSVG.appendChild(p);
    p.setAttribute("fill", particleColorArray[i % particleColorArray.length]);
    p.setAttribute("class", "particle");
    p.setAttribute("pointer-events", "none");
    particlePool.push(p);
    gsap.set(p, {
      x: -100,
      y: -100,
      opacity: 0,
      transformOrigin: "50% 50%"
    });
  }
}

var getScale = gsap.utils.random(0.5, 2.6, 0.001, true);

function emitParticleAt(x, y, options = {}) {
  var p = particlePool[particleCount];
  gsap.killTweensOf(p);

  const palette = options.colors || particleColorArray;
  p.setAttribute("fill", palette[particleCount % palette.length]);

  gsap.set(p, {
    x: x,
    y: y,
    opacity: 0.95,
    scale: options.scale ? options.scale() : getScale()
  });

  gsap.to(p, {
    duration: gsap.utils.random(
      options.minDuration ?? (isLowPowerDevice ? 0.55 : 0.65),
      options.maxDuration ?? (isLowPowerDevice ? 2.4 : 3.8)
    ),
    physics2D: {
      velocity: gsap.utils.random(options.minVel ?? -22, options.maxVel ?? 22),
      angle: gsap.utils.random(-180, 180),
      gravity: gsap.utils.random(options.minGravity ?? -6, options.maxGravity ?? 48)
    },
    scale: 0,
    opacity: 0,
    rotation: gsap.utils.random(-120, 260),
    ease: "power1.out"
  });

  particleCount++;
  particleCount = particleCount >= numParticles ? 0 : particleCount;
}

let particleFrameTick = 0;

function playParticle() {
  if (!showParticle) {
    return;
  }
  particleFrameTick++;
  if (isLowPowerDevice && particleFrameTick % 2 !== 0) {
    return;
  }
  emitParticleAt(
    gsap.getProperty(".pContainer", "x"),
    gsap.getProperty(".pContainer", "y")
  );
}

function burstParticles(x, y, count = 20, colors = particleColorArray) {
  const burstScale = gsap.utils.random(0.9, 2.8, 0.01, true);
  for (let i = 0; i < count; i++) {
    emitParticleAt(x, y, {
      colors,
      scale: burstScale,
      minDuration: 0.9,
      maxDuration: 2.6,
      minVel: 35,
      maxVel: 130,
      minGravity: 20,
      maxGravity: 90
    });
  }
}

function clientToSVGPoint(clientX, clientY) {
  const ctm = mainSVG.getScreenCTM();
  if (!ctm) {
    return { x: 408, y: 310 };
  }
  const pt = mainSVG.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const svgPt = pt.matrixTransform(ctm.inverse());
  return { x: svgPt.x, y: svgPt.y };
}

function drawStar() {
  starTl = gsap.timeline({ onUpdate: playParticle });
  starTl
    .to(".pContainer, .sparkle", {
      duration: 5.8,
      motionPath: {
        path: ".treePath",
        autoRotate: false
      },
      ease: "power1.inOut"
    })
    .to(".pContainer, .sparkle", {
      duration: 0.7,
      onStart: function () {
        showParticle = false;
      },
      x: treeBottomPath[0].x,
      y: treeBottomPath[0].y
    })
    .to(
      ".pContainer, .sparkle",
      {
        duration: 1.8,
        onStart: function () {
          showParticle = true;
        },
        motionPath: {
          path: ".treeBottomPath",
          autoRotate: false
        },
        ease: "power1.out"
      },
      "-=0"
    );
}

createParticles();
drawStar();

mainTl
  .from([".treePath", ".treeSpiralAura"], {
    drawSVG: "0% 0%",
    duration: 5.8,
    ease: "power1.inOut"
  }, 0)
  .from(".treeSpiralSub", {
    drawSVG: "0% 0%",
    duration: 5.4,
    ease: "power1.inOut"
  }, 0.25)
  .from(".treeSpiralFine", {
    drawSVG: "0% 0%",
    duration: 5.1,
    ease: "power1.inOut"
  }, 0.45)
  .to(".treeConeAura", {
    opacity: 1,
    duration: 4.6,
    ease: "sine.inOut"
  }, 0.8)
  .from(".treeBottomPath", {
    drawSVG: "0% 0%",
    duration: 1.8,
    ease: "power1.out"
  }, 6.5)
  .from(
    ".treeStar",
    {
      duration: 2.6,
      scaleY: 0,
      scaleX: 0.15,
      transformOrigin: "50% 50%",
      ease: "elastic(1,0.5)"
    },
    3.6
  )
  .to(
    ".sparkle",
    {
      duration: 2.4,
      opacity: 0,
      ease:
        "rough({strength: 2, points: 80, template: linear, taper: both, randomize: true, clamp: false})"
    },
    7.8
  )
  .to(
    ".treeStarOutline",
    {
      duration: 1,
      opacity: 1,
      ease:
        "rough({strength: 2, points: 16, template: linear, taper: none, randomize: true, clamp: false})"
    },
    6.2
  );

mainTl.add(starTl, 0);
mainTl.timeScale(1.5);

// 2 đốm sáng tinh vân mềm lướt mượt dọc thân xoắn ốc thay cho nét đứt cứng
const treeOrbTimelines = [];
function startTreeLightOrbs() {
  const configs = [
    { sel: ".treeLightOrb--1", path: ".treePath", duration: 8.5, delay: 4.8 },
    { sel: ".treeLightOrb--2", path: ".treeSpiralSub", duration: 10.2, delay: 7.4 }
  ];
  configs.forEach((cfg) => {
    const orb = select(cfg.sel);
    if (!orb) return;
    const tl = gsap.timeline({ repeat: -1, delay: cfg.delay, repeatDelay: 0.6 });
    tl.to(
      orb,
      {
        duration: cfg.duration,
        motionPath: { path: cfg.path, autoRotate: false },
        ease: "none"
      },
      0
    )
      .fromTo(orb, { opacity: 0, scale: 0.45 }, { opacity: 0.95, scale: 1, duration: 1.1, ease: "power1.out" }, 0)
      .to(orb, { opacity: 0, scale: 0.35, duration: 1.1, ease: "power1.in" }, cfg.duration - 1.1);
    treeOrbTimelines.push(tl);
  });
}
startTreeLightOrbs();

// =========================================================================
// Bộ đếm ngược đồng hồ lật 3D pha lê băng tuyết (Ngày · Giờ · Phút · Giây)
// =========================================================================
const countdownEl = document.getElementById("countdownBar");
const countdownTextEl = document.getElementById("countdownText") || countdownEl;
const cdCards = {
  d: document.getElementById("cdDays"),
  h: document.getElementById("cdHours"),
  m: document.getElementById("cdMins"),
  s: document.getElementById("cdSecs")
};
let isChristmasNightMode = false;
const prevCountdownVals = { d: "", h: "", m: "", s: "" };
const cdFlipTimers = { d: null, h: null, m: null, s: null };

function pad2(n) {
  return String(n).padStart(2, "0");
}

function setFlipCardDigits(card, topVal, bottomVal, flapTopVal, flapBottomVal) {
  const topEl = card.querySelector(".cd-top .cd-digit");
  const bottomEl = card.querySelector(".cd-bottom .cd-digit");
  const flapTopEl = card.querySelector(".cd-flap-top .cd-digit");
  const flapBottomEl = card.querySelector(".cd-flap-bottom .cd-digit");
  if (topEl) topEl.textContent = topVal;
  if (bottomEl) bottomEl.textContent = bottomVal;
  if (flapTopEl) flapTopEl.textContent = flapTopVal;
  if (flapBottomEl) flapBottomEl.textContent = flapBottomVal;
}

function setCountdownDigit(key, nextVal) {
  const card = cdCards[key];
  if (!card) return;
  const oldVal = prevCountdownVals[key];
  if (oldVal === nextVal) return;

  prevCountdownVals[key] = nextVal;

  if (cdFlipTimers[key]) {
    clearTimeout(cdFlipTimers[key]);
    cdFlipTimers[key] = null;
  }

  const shouldAnimate =
    oldVal !== "" &&
    !document.documentElement.classList.contains("on-page-2") &&
    !document.hidden;

  if (!shouldAnimate) {
    card.classList.remove("is-flipping");
    setFlipCardDigits(card, nextVal, nextVal, nextVal, nextVal);
    return;
  }

  // Nửa trên nền hiện số mới; nửa dưới nền giữ số cũ; lá trên mang số cũ gập xuống; lá dưới mang số mới mở xuống
  card.classList.remove("is-flipping");
  setFlipCardDigits(card, nextVal, oldVal, oldVal, nextVal);
  void card.offsetWidth;
  card.classList.add("is-flipping");

  cdFlipTimers[key] = setTimeout(() => {
    setFlipCardDigits(card, nextVal, nextVal, nextVal, nextVal);
    card.classList.remove("is-flipping");
    cdFlipTimers[key] = null;
  }, 480);
}

function updateCountdown() {
  if (!countdownEl || !countdownTextEl) return;

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const day = now.getDate();
  const hour = now.getHours();

  const isEveEvening = month === 11 && day === 24 && hour >= 18;
  const isChristmasDay = month === 11 && day === 25;

  if (isEveEvening || isChristmasDay) {
    isChristmasNightMode = true;
    countdownEl.classList.add("is-christmas");
    if (countdownTextEl) {
      countdownTextEl.textContent = isChristmasDay
        ? "25 Tháng 12 · Giáng sinh an lành"
        : "Đêm Giáng sinh an lành";
      countdownTextEl.hidden = false;
    }
    return;
  }

  isChristmasNightMode = false;
  countdownEl.classList.remove("is-christmas");
  if (countdownTextEl) {
    countdownTextEl.hidden = true;
  }

  let target = new Date(year, 11, 25, 0, 0, 0);
  if (now >= target) {
    target = new Date(year + 1, 11, 25, 0, 0, 0);
  }

  const diffSec = Math.max(0, Math.floor((target - now) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;

  setCountdownDigit("d", pad2(days));
  setCountdownDigit("h", pad2(hours));
  setCountdownDigit("m", pad2(mins));
  setCountdownDigit("s", pad2(secs));
}

updateCountdown();
setInterval(updateCountdown, 1000);

// =========================================================================
// Lời chúc ngắn gọn, tự nhiên
// =========================================================================
const recipientEl = document.getElementById("greetingRecipient");
const englishEl = document.getElementById("greetingEnglish");
const wishEl = null; // Phần lời chúc dưới chữ Christmas đã được thay bằng bộ đếm băng tuyết
const senderEl = document.getElementById("greetingSender");

const urlParams = new URLSearchParams(window.location.search);
const recipientName = (urlParams.get("to") || GREETING_CONFIG.defaultRecipient)
  .trim()
  .slice(0, 60);
const senderName = (urlParams.get("from") || GREETING_CONFIG.defaultSender)
  .trim()
  .slice(0, 60);
const isPreviewMode =
  urlParams.get("preview") === "1" || urlParams.get("notrack") === "1";

// =========================================================================
// Theo dõi lượt mở link (?to=), mở hộp quà, thả reaction & gửi lời nhắn -> MongoDB
// =========================================================================
function createClientId(prefix) {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 14)
      : Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);
  return `${prefix}_${rand}`;
}

function getOrCreateStorageId(storage, key, prefix) {
  try {
    let val = storage.getItem(key);
    if (!val) {
      val = createClientId(prefix);
      storage.setItem(key, val);
    }
    return val;
  } catch {
    return createClientId(prefix);
  }
}

const cardVisitorId = getOrCreateStorageId(window.localStorage, "xmas_visitor_id", "u");
const cardSessionId = getOrCreateStorageId(window.sessionStorage, "xmas_session_id", "s");

async function trackCardEvent(eventName, extra = {}) {
  if (isPreviewMode || window.location.protocol === "file:") {
    return { ok: true, skipped: true };
  }

  const payload = {
    event: eventName,
    sessionId: cardSessionId,
    visitorId: cardVisitorId,
    to: recipientName,
    from: senderName,
    screen: `${window.innerWidth}x${window.innerHeight}`,
    referrer: document.referrer ? document.referrer.slice(0, 220) : "",
    url: window.location.href.slice(0, 300),
    ...extra
  };

  try {
    const res = await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && data.ok !== false, data, status: res.status };
  } catch (err) {
    return { ok: false, error: err && err.message ? err.message : "network_error" };
  }
}

// Ghi nhận ngay khoảnh khắc người nhận nhấp vào link (?to=...)
trackCardEvent("page_open");
window.xmasTrackEvent = trackCardEvent;
window.xmasRecipientName = recipientName;

// =========================================================================
// Hiệu ứng viết tay từng nét cho chữ "Christmas" giống ảnh mẫu
// =========================================================================
const CHRISTMAS_STROKES = [
  "M74.0,24.0C75.0,22.0 81.5,14.7 80.0,12.0C78.5,9.3 71.0,6.3 65.0,8.0C59.0,9.7 50.5,15.3 44.0,22.0C37.5,28.7 30.0,39.5 26.0,48.0C22.0,56.5 18.8,66.3 20.0,73.0C21.2,79.7 26.8,85.8 33.0,88.0C39.2,90.2 49.5,89.0 57.0,86.0C64.5,83.0 74.5,72.7 78.0,70.0",
  "M76.0,68.0C78.0,64.8 84.2,56.7 88.0,49.0C91.8,41.3 96.8,28.0 99.0,22.0C101.2,16.0 101.8,13.7 101.0,13.0C100.2,12.3 96.7,12.5 94.0,18.0C91.3,23.5 87.7,36.8 85.0,46.0C82.3,55.2 77.8,71.2 78.0,73.0C78.2,74.8 82.8,61.0 86.0,57.0C89.2,53.0 93.8,49.8 97.0,49.0C100.2,48.2 104.0,49.5 105.0,52.0C106.0,54.5 103.0,60.5 103.0,64.0C103.0,67.5 103.2,71.8 105.0,73.0C106.8,74.2 112.5,71.3 114.0,71.0",
  "M114.0,71.0C115.3,68.8 119.8,62.0 122.0,58.0C124.2,54.0 126.8,48.8 127.0,47.0C127.2,45.2 122.8,46.3 123.0,47.0C123.2,47.7 126.0,50.7 128.0,51.0C130.0,51.3 134.5,47.2 135.0,49.0C135.5,50.8 131.5,58.2 131.0,62.0C130.5,65.8 130.2,70.7 132.0,72.0C133.8,73.3 140.3,70.3 142.0,70.0",
  "M142.0,70.0C143.2,68.0 147.2,61.7 149.0,58.0C150.8,54.3 153.0,47.5 153.0,48.0C153.0,48.5 149.5,57.0 149.0,61.0C148.5,65.0 148.2,70.5 150.0,72.0C151.8,73.5 158.3,70.3 160.0,70.0",
  "M160.0,70.0C161.5,67.8 166.5,60.8 169.0,57.0C171.5,53.2 173.3,47.7 175.0,47.0C176.7,46.3 178.0,50.2 179.0,53.0C180.0,55.8 181.8,60.7 181.0,64.0C180.2,67.3 176.7,71.7 174.0,73.0C171.3,74.3 165.8,72.8 165.0,72.0C164.2,71.2 165.7,69.0 169.0,68.0C172.3,67.0 182.3,66.3 185.0,66.0",
  "M185.0,66.0C187.0,62.7 193.2,53.7 197.0,46.0C200.8,38.3 207.3,20.3 208.0,20.0C208.7,19.7 203.0,36.5 201.0,44.0C199.0,51.5 196.3,60.2 196.0,65.0C195.7,69.8 196.7,72.2 199.0,73.0C201.3,73.8 208.2,70.5 210.0,70.0",
  "M210.0,70.0C211.2,67.7 214.8,59.5 217.0,56.0C219.2,52.5 222.3,48.0 223.0,49.0C223.7,50.0 221.8,58.2 221.0,62.0C220.2,65.8 217.2,73.0 218.0,72.0C218.8,71.0 223.2,59.8 226.0,56.0C228.8,52.2 232.7,49.3 235.0,49.0C237.3,48.7 239.8,51.3 240.0,54.0C240.2,56.7 236.8,62.0 236.0,65.0C235.2,68.0 233.8,73.5 235.0,72.0C236.2,70.5 240.0,59.8 243.0,56.0C246.0,52.2 250.5,49.3 253.0,49.0C255.5,48.7 257.7,51.2 258.0,54.0C258.3,56.8 255.0,62.8 255.0,66.0C255.0,69.2 255.8,72.3 258.0,73.0C260.2,73.7 266.3,70.5 268.0,70.0",
  "M299.0,53.0C298.0,52.0 296.0,47.5 293.0,47.0C290.0,46.5 284.3,47.7 281.0,50.0C277.7,52.3 274.2,57.5 273.0,61.0C271.8,64.5 272.2,69.0 274.0,71.0C275.8,73.0 280.5,74.3 284.0,73.0C287.5,71.7 292.2,66.8 295.0,63.0C297.8,59.2 300.8,49.8 301.0,50.0C301.2,50.2 296.5,60.2 296.0,64.0C295.5,67.8 295.8,72.0 298.0,73.0C300.2,74.0 307.2,70.5 309.0,70.0",
  "M309.0,70.0C310.7,67.8 316.2,60.8 319.0,57.0C321.8,53.2 324.0,47.7 326.0,47.0C328.0,46.3 330.0,50.0 331.0,53.0C332.0,56.0 333.0,61.5 332.0,65.0C331.0,68.5 327.7,72.8 325.0,74.0C322.3,75.2 316.3,72.8 316.0,72.0C315.7,71.2 318.7,70.8 323.0,69.0C327.3,67.2 336.3,64.3 342.0,61.0C347.7,57.7 354.5,51.0 357.0,49.0",
  "M156.0,34.0C156.3,34.3 157.7,35.7 158.0,36.0",
  "M185.0,38.0C188.2,37.3 196.7,35.5 204.0,34.0C211.3,32.5 224.8,29.8 229.0,29.0"
];

const christmasHandwritingEl = document.getElementById("christmasHandwriting");
const christmasGlowLayer = document.getElementById("christmasGlowLayer");
const christmasInkLayer = document.getElementById("christmasInkLayer");
const christmasPenOrb = document.getElementById("christmasPenOrb");

const christmasStrokePairs = [];
let christmasWriteTl = null;

if (christmasGlowLayer && christmasInkLayer) {
  CHRISTMAS_STROKES.forEach((d) => {
    const gPath = document.createElementNS(xmlns, "path");
    gPath.setAttribute("d", d);
    christmasGlowLayer.appendChild(gPath);

    const iPath = document.createElementNS(xmlns, "path");
    iPath.setAttribute("d", d);
    christmasInkLayer.appendChild(iPath);

    christmasStrokePairs.push({ gPath, iPath, len: iPath.getTotalLength() });
  });
}

function playChristmasHandwriting(startDelay = 0) {
  if (!christmasStrokePairs.length) return;
  if (christmasWriteTl) christmasWriteTl.kill();

  christmasStrokePairs.forEach(({ gPath, iPath }) => {
    gsap.set([gPath, iPath], { drawSVG: "0% 0%", opacity: 0 });
  });
  if (christmasPenOrb) {
    gsap.set(christmasPenOrb, { opacity: 0, scale: 0.7 });
  }

  christmasWriteTl = gsap.timeline({ delay: startDelay });
  let cursor = 0;

  christmasStrokePairs.forEach(({ gPath, iPath, len }, idx) => {
    const isDot = idx === 9;
    const isBar = idx === 10;
    const dur = isDot ? 0.1 : isBar ? 0.22 : Math.max(0.14, Math.min(0.46, len * 0.0024));
    const pause = idx === 7 ? 0.05 : isDot ? 0.09 : isBar ? 0.06 : 0;
    cursor += pause;

    christmasWriteTl.set([gPath, iPath], { opacity: 1 }, cursor);
    christmasWriteTl.to(
      [gPath, iPath],
      { drawSVG: "0% 100%", duration: dur, ease: "power1.inOut" },
      cursor
    );

    if (christmasPenOrb) {
      christmasWriteTl.set(christmasPenOrb, { opacity: 1, scale: 1 }, cursor);
      christmasWriteTl.to(
        christmasPenOrb,
        {
          duration: dur,
          motionPath: { path: iPath, autoRotate: false },
          ease: "power1.inOut"
        },
        cursor
      );
    }

    cursor += dur;
  });

  if (christmasPenOrb) {
    christmasWriteTl.to(
      christmasPenOrb,
      { opacity: 0, scale: 0.4, duration: 0.35, ease: "power2.out" },
      cursor
    );
  }
}

if (christmasHandwritingEl) {
  christmasHandwritingEl.addEventListener("click", (event) => {
    if (suppressTreeClick) return;
    event.stopPropagation();
    playChristmasHandwriting(0);
  });
}

if (recipientName) {
  recipientEl.textContent = `Gửi ${recipientName},`;
  recipientEl.hidden = false;
}

if (senderName) {
  senderEl.textContent = `— ${senderName}`;
  senderEl.hidden = false;
}

const wishes =
  Array.isArray(GREETING_CONFIG.wishes) && GREETING_CONFIG.wishes.length > 0
    ? GREETING_CONFIG.wishes
    : [];

let currentWishIndex = 0;
let wishTimer = null;
let isAnimatingWish = false;

function animateWishText(text) {
  if (!wishEl) return;
  isAnimatingWish = true;
  gsap.killTweensOf(wishEl);
  gsap.to(wishEl, {
    opacity: 0,
    y: -5,
    duration: 0.3,
    ease: "power2.in",
    onComplete: () => {
      wishEl.textContent = text;
      gsap.fromTo(
        wishEl,
        { opacity: 0, y: 7 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          ease: "power2.out",
          onComplete: () => {
            isAnimatingWish = false;
          }
        }
      );
    }
  });
}

function showWish(nextIndex) {
  if (!wishEl || isAnimatingWish || nextIndex === currentWishIndex) return;
  currentWishIndex = nextIndex;
  animateWishText(wishes[currentWishIndex]);
}

function nextWish() {
  if (!wishEl || wishes.length <= 1) return;
  showWish((currentWishIndex + 1) % wishes.length);
}

function showTemporaryWish(text, pauseRotateMs = 9500) {
  if (!wishEl) return;
  animateWishText(text);
  if (wishTimer) {
    clearInterval(wishTimer);
    clearTimeout(wishTimer);
    wishTimer = null;
  }
  if (GREETING_CONFIG.autoRotateMs > 0 && wishes.length > 1) {
    wishTimer = setTimeout(() => {
      resetWishTimer();
    }, pauseRotateMs);
  }
}

function resetWishTimer() {
  if (wishTimer) {
    clearInterval(wishTimer);
    clearTimeout(wishTimer);
    wishTimer = null;
  }
  if (wishEl && GREETING_CONFIG.autoRotateMs > 0 && wishes.length > 1) {
    wishTimer = setInterval(() => {
      if (!document.hidden) {
        nextWish();
      }
    }, GREETING_CONFIG.autoRotateMs);
  }
}

if (wishEl && wishes.length > 0) {
  wishEl.textContent = wishes[0];
  resetWishTimer();
}

// =========================================================================
// Tương tác cây thông + Đường line lấp lánh
// =========================================================================
const music = document.getElementById("bgMusic");
const starHitbox = document.getElementById("starHitbox");
const treeHitbox = document.getElementById("treeHitbox");
const treeGlintsLayer = document.getElementById("treeGlintsLayer");
const musicNotesLayer = select(".musicNotesLayer");

let isPlaying = false;
let fadeInterval = null;
let starHaloTween = null;
let musicNoteInterval = null;
let suppressTreeClick = false;

// Hooks được gán sau khi khởi tạo skyCanvas & magicTrail
let launchShootingStar = () => {};
let launchFirework = () => {};
let launchHeartConstellation = () => {};
let launchGiftFountain = () => {};
let emitGiftAmbientEmber = () => {};
let emitSleighSpark = () => {};
let emitGiftDropEffect = () => {};
let triggerSnowGlobeShake = () => {};
let requestMobileSensorsIfNeeded = () => {};

function clearFade() {
  if (fadeInterval) {
    clearInterval(fadeInterval);
    fadeInterval = null;
  }
}

if (wishEl) {
  wishEl.addEventListener("click", () => {
    if (suppressTreeClick) return;
    nextWish();
    resetWishTimer();
  });
}

function spawnMusicNote() {
  if (document.hidden || !musicNotesLayer) return;

  const symbols = ["♪", "♫"];
  const note = document.createElementNS(xmlns, "text");
  note.setAttribute("class", "music-note");
  note.textContent = symbols[Math.floor(Math.random() * symbols.length)];

  const startX = 408 + gsap.utils.random(-22, 22);
  const startY = 58 + gsap.utils.random(-6, 8);
  note.setAttribute("x", startX);
  note.setAttribute("y", startY);
  musicNotesLayer.appendChild(note);

  gsap.fromTo(
    note,
    { opacity: 0, scale: 0.6, transformOrigin: "50% 50%" },
    {
      opacity: 0.88,
      scale: 1,
      x: gsap.utils.random(-26, 26),
      y: gsap.utils.random(-42, -24),
      rotation: gsap.utils.random(-18, 18),
      duration: 1.8,
      ease: "power1.out",
      onComplete: () => {
        gsap.to(note, {
          opacity: 0,
          y: "-=16",
          duration: 0.7,
          ease: "power1.in",
          onComplete: () => note.remove()
        });
      }
    }
  );
}

function startStarMusicVisuals() {
  mainSVG.classList.add("is-music-playing");

  if (starHaloTween) starHaloTween.kill();
  starHaloTween = gsap.fromTo(
    ".star-music-halo",
    { opacity: 0.35, scale: 0.85, transformOrigin: "50% 50%" },
    {
      opacity: 0.85,
      scale: 1.22,
      duration: 1.3,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true
    }
  );

  spawnMusicNote();
  if (musicNoteInterval) clearInterval(musicNoteInterval);
  musicNoteInterval = setInterval(spawnMusicNote, 1500);
}

function stopStarMusicVisuals() {
  mainSVG.classList.remove("is-music-playing");

  if (starHaloTween) {
    starHaloTween.kill();
    starHaloTween = null;
  }
  gsap.to(".star-music-halo", {
    opacity: 0,
    scale: 0.8,
    duration: 0.4,
    ease: "power2.out"
  });

  if (musicNoteInterval) {
    clearInterval(musicNoteInterval);
    musicNoteInterval = null;
  }
}

async function toggleMusicFromStar(event) {
  if (suppressTreeClick) return;
  if (event) event.stopPropagation();
  requestMobileSensorsIfNeeded();

  gsap.fromTo(
    ".treeStar",
    { scaleX: 1.18, scaleY: 1.18, transformOrigin: "50% 50%" },
    { scaleX: 1, scaleY: 1, duration: 0.75, ease: "elastic.out(1, 0.45)", overwrite: "auto" }
  );
  burstParticles(408, 66, 26, [
    "#FFFFFF",
    "#E6F6FF",
    "#B6E0FF",
    "#F5D0FF",
    "#FEE8C7"
  ]);

  try {
    clearFade();

    if (!isPlaying) {
      music.volume = 0;
      await music.play();

      fadeInterval = setInterval(() => {
        if (music.volume < 1) {
          music.volume = Math.min(music.volume + 0.05, 1);
        } else {
          clearFade();
        }
      }, 100);

      isPlaying = true;
      startTwinkle();
      startStarMusicVisuals();
    } else {
      fadeInterval = setInterval(() => {
        if (music.volume > 0) {
          music.volume = Math.max(music.volume - 0.05, 0);
        } else {
          clearFade();
          music.pause();
        }
      }, 100);

      isPlaying = false;
      stopTwinkle();
      stopStarMusicVisuals();
    }
  } catch (err) {
    console.error("Không thể phát nhạc:", err);
  }
}

function interactWithTree(event) {
  if (suppressTreeClick) return;
  requestMobileSensorsIfNeeded();

  let point = { x: 408, y: 310 };
  if (event && typeof event.clientX === "number" && (event.clientX || event.clientY)) {
    point = clientToSVGPoint(event.clientX, event.clientY);
  }

  burstParticles(point.x, point.y, 22, particleColorArray);

  gsap.fromTo(
    ".treeGlowGroup",
    { opacity: 0.82 },
    { opacity: 1, duration: 0.45, ease: "power2.out" }
  );

  nextWish();
  resetWishTimer();
}

function createTreeLineSparkles() {
  if (!treeGlintsLayer) return;

  const treePathEl = select(".treePath");
  const subPathEl = select(".treeSpiralSub");
  const finePathEl = select(".treeSpiralFine");
  const bottomPathEl = select(".treeBottomPath");
  if (!treePathEl || !bottomPathEl) return;

  const glintColors = ["#FFFFFF", "#F2FAFF", "#D2EEFF", "#A8DCFF", "#F0E4FF"];
  const samples = [];

  // Rải dày hợp lý trên desktop & gọn nhẹ cho mobile, chạy animation CSS thuần GPU (0 tween GSAP!)
  const mainLen = treePathEl.getTotalLength();
  const mainCount = isLowPowerDevice ? 22 : 38;
  for (let i = 0; i < mainCount; i++) {
    const raw = (i + 0.35) / mainCount;
    const t = Math.pow(raw, 1.32);
    const pt = treePathEl.getPointAtLength(t * mainLen);
    const jitter = (1 - t * 0.72) * 8;
    samples.push({
      x: pt.x + (((i * 37) % 17) - 8) * (jitter / 8),
      y: pt.y + (((i * 53) % 13) - 6) * (jitter / 8),
      r: (5.6 + (i % 5) * 2.15) * (1 - t * 0.3),
      eightPoint: i % 2 === 0,
      revealDelay: 0.25 + t * 3.55
    });
  }

  if (subPathEl) {
    const subLen = subPathEl.getTotalLength();
    const subCount = isLowPowerDevice ? 10 : 18;
    for (let i = 0; i < subCount; i++) {
      const t = Math.pow((i + 0.5) / subCount, 1.25);
      const pt = subPathEl.getPointAtLength(t * subLen);
      samples.push({
        x: pt.x,
        y: pt.y,
        r: (4.6 + (i % 4) * 1.9) * (1 - t * 0.26),
        eightPoint: i % 3 === 0,
        revealDelay: 0.45 + t * 3.45
      });
    }
  }

  if (finePathEl && !isLowPowerDevice) {
    const fineLen = finePathEl.getTotalLength();
    const fineCount = 8;
    for (let i = 0; i < fineCount; i++) {
      const t = (i + 0.4) / fineCount;
      const pt = finePathEl.getPointAtLength(t * fineLen);
      samples.push({
        x: pt.x,
        y: pt.y,
        r: 3.8 + (i % 3) * 1.4,
        eightPoint: false,
        revealDelay: 0.65 + t * 3.25
      });
    }
  }

  const bottomLen = bottomPathEl.getTotalLength();
  const bottomCount = isLowPowerDevice ? 6 : 10;
  for (let i = 0; i < bottomCount; i++) {
    const t = (i + 0.3) / bottomCount;
    const pt = bottomPathEl.getPointAtLength(t * bottomLen);
    samples.push({
      x: pt.x + (((i * 29) % 19) - 9),
      y: pt.y + (((i * 17) % 15) - 7),
      r: 3.6 + (i % 4) * 1.6,
      eightPoint: i % 3 === 0,
      revealDelay: 4.35 + t * 1.1
    });
  }

  const frag = document.createDocumentFragment();

  samples.forEach((sample, idx) => {
    const r = sample.r;
    const ctrl = (r * 0.085).toFixed(2);
    // Tia sao cong lõm mảnh kiểu lóe ống kính quang học (không bị thô như dấu +)
    const mainStarD = [
      `M 0 ${(-r).toFixed(2)}`,
      `Q ${ctrl} ${(-ctrl)} ${r.toFixed(2)} 0`,
      `Q ${ctrl} ${ctrl} 0 ${r.toFixed(2)}`,
      `Q ${(-ctrl)} ${ctrl} ${(-r).toFixed(2)} 0`,
      `Q ${(-ctrl)} ${(-ctrl)} 0 ${(-r).toFixed(2)} Z`
    ].join(" ");

    const holder = document.createElementNS(xmlns, "g");
    holder.setAttribute(
      "transform",
      `translate(${sample.x.toFixed(1)}, ${sample.y.toFixed(1)})`
    );

    const group = document.createElementNS(xmlns, "g");
    group.setAttribute("class", "tree-glint");
    const dur = (1.7 + ((idx * 19) % 15) * 0.14).toFixed(2);
    const reveal = sample.revealDelay.toFixed(2);
    const start = (sample.revealDelay + 0.55 + ((idx * 7) % 9) * 0.12).toFixed(2);
    group.style.setProperty("--glint-reveal", `${reveal}s`);
    group.style.setProperty("--glint-start", `${start}s`);
    group.style.setProperty("--glint-dur", `${dur}s`);

    // Vầng tỏa sáng blur mịn nhiều tầng bằng radialGradient (tỏa mềm tự nhiên, không viền cứng!)
    const halo = document.createElementNS(xmlns, "circle");
    halo.setAttribute("cx", "0");
    halo.setAttribute("cy", "0");
    halo.setAttribute("r", (r * 2.45).toFixed(1));
    halo.setAttribute("fill", "url(#glintGlowGrad)");
    halo.setAttribute("opacity", "0.92");
    group.appendChild(halo);

    if (sample.eightPoint) {
      const d2 = r * 0.58;
      const diag = (d2 * 0.7071).toFixed(2);
      const c2 = (d2 * 0.09).toFixed(2);
      const diagStarD = [
        `M ${(-diag)} ${(-diag)}`,
        `Q 0 ${(-c2)} ${diag} ${(-diag)}`,
        `Q ${c2} 0 ${diag} ${diag}`,
        `Q 0 ${c2} ${(-diag)} ${diag}`,
        `Q ${(-c2)} 0 ${(-diag)} ${(-diag)} Z`
      ].join(" ");
      const diagPath = document.createElementNS(xmlns, "path");
      diagPath.setAttribute("d", diagStarD);
      diagPath.setAttribute("fill", "#D6F2FF");
      diagPath.setAttribute("opacity", "0.72");
      group.appendChild(diagPath);
    }

    const starPath = document.createElementNS(xmlns, "path");
    starPath.setAttribute("d", mainStarD);
    starPath.setAttribute("fill", glintColors[idx % glintColors.length]);
    starPath.setAttribute("opacity", "0.92");
    group.appendChild(starPath);

    const coreDot = document.createElementNS(xmlns, "circle");
    coreDot.setAttribute("cx", "0");
    coreDot.setAttribute("cy", "0");
    coreDot.setAttribute("r", Math.max(1.1, r * 0.18).toFixed(1));
    coreDot.setAttribute("fill", "#FFFFFF");
    group.appendChild(coreDot);

    holder.appendChild(group);
    frag.appendChild(holder);
  });

  treeGlintsLayer.appendChild(frag);

  setTimeout(() => {
    setInterval(() => {
      if (document.hidden || currentPage !== 0) return;
      const useBottom = Math.random() < 0.16;
      const pt = useBottom
        ? bottomPathEl.getPointAtLength(Math.random() * bottomLen)
        : treePathEl.getPointAtLength(Math.random() * mainLen);

      emitParticleAt(pt.x, pt.y, {
        colors: crystalStarColors,
        scale: () => gsap.utils.random(0.45, 1.1),
        minDuration: 0.9,
        maxDuration: 1.9,
        minVel: -12,
        maxVel: 12,
        minGravity: 4,
        maxGravity: 20
      });
    }, isLowPowerDevice ? 1150 : 620);
  }, 5600);
}

function bindInteractiveTarget(el, handler, hoverClass) {
  if (!el) return;

  el.addEventListener("click", handler);
  el.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handler(event);
    }
  });

  if (hoverClass) {
    el.addEventListener("mouseenter", () => mainSVG.classList.add(hoverClass));
    el.addEventListener("mouseleave", () => mainSVG.classList.remove(hoverClass));
  }
}

bindInteractiveTarget(starHitbox, toggleMusicFromStar, "is-star-hover");
bindInteractiveTarget(treeHitbox, interactWithTree, "is-tree-hover");
createTreeLineSparkles();

// =========================================================================
// Điều hướng cuộn khóa cứng 2 trang (Trang 1: Cây thông | Trang 2: Hộp quà)
// =========================================================================
const treeSectionEl = document.getElementById("treeSection");
const giftSectionEl = document.getElementById("giftSection");
const scrollCueEl = document.getElementById("scrollCue");
const santaFlightLayerEl = document.getElementById("santaFlightLayer");
const santaSleighEl = document.getElementById("santaSleigh");
const sleighReindeerEl = document.getElementById("sleighReindeer");
const sleighBodyEl = document.getElementById("sleighBody");
const rigLimbs = {
  deerLegHb1: document.getElementById("deerLegHb1"),
  deerLegHn1: document.getElementById("deerLegHn1"),
  deerLegHb2: document.getElementById("deerLegHb2"),
  deerLegHn2: document.getElementById("deerLegHn2"),
  deerLegFb1: document.getElementById("deerLegFb1"),
  deerLegFn1: document.getElementById("deerLegFn1"),
  deerLegFb2: document.getElementById("deerLegFb2"),
  deerLegFn2: document.getElementById("deerLegFn2"),
  deerHeadNear: document.getElementById("deerHeadNear"),
  deerHeadRudolph: document.getElementById("deerHeadRudolph"),
  santaArmNear: document.getElementById("santaArmNear"),
  santaArmFar: document.getElementById("santaArmFar"),
  santaHead: document.getElementById("santaHead"),
  santaHatTail: document.getElementById("santaHatTail")
};
const reinPaths = {
  topA: document.getElementById("reinTopA"),
  topAShadow: document.getElementById("reinTopAShadow"),
  topB: document.getElementById("reinTopB"),
  topBShadow: document.getElementById("reinTopBShadow"),
  bridgeRudo: document.getElementById("reinBridgeRudo"),
  bridgeRudoShadow: document.getElementById("reinBridgeRudoShadow"),
  traceA: document.getElementById("traceLowerA"),
  traceAShadow: document.getElementById("traceLowerAShadow"),
  traceB: document.getElementById("traceLowerB"),
  traceBShadow: document.getElementById("traceLowerBShadow")
};
const droppingGiftEl = document.getElementById("droppingGift");

const giftBoxWrap = document.getElementById("giftBoxWrap");
const giftModel = document.getElementById("giftModel");
const giftLid = document.getElementById("giftLid");
const giftInnerLight = document.getElementById("giftInnerLight");
const giftLightRays = document.getElementById("giftLightRays");
const giftCard = document.getElementById("giftCard");
const giftCardTo = document.getElementById("giftCardTo");
const giftCardTitle = document.getElementById("giftCardTitle");
const giftCardBody = document.getElementById("giftCardBody");
const giftCardSign = document.getElementById("giftCardSign");
const giftCharms = selectAll(".gift-charm");

let giftDropCompleted = false;
let currentPage = 0;
let isPageTransitioning = false;
let pageUnlockTimer = null;
let scrollSnapDebounce = null;
let wheelLockedUntil = 0;
let wheelIdleTimer = null;

function getPageTop(pageIndex) {
  if (pageIndex <= 0) return 0;
  return giftSectionEl ? giftSectionEl.offsetTop : window.innerHeight;
}

function updateScrollCueVisibility() {
  const onPage2 = window.scrollY > window.innerHeight * 0.45;
  document.documentElement.classList.toggle("on-page-2", onPage2);
  treeOrbTimelines.forEach((tl) => {
    if (onPage2) tl.pause();
    else if (tl.paused()) tl.resume();
  });
  if (!scrollCueEl) return;
  const scrolledDown = window.scrollY > window.innerHeight * 0.22;
  const shouldHide = !giftDropCompleted || scrolledDown;
  scrollCueEl.classList.toggle("is-hidden", shouldHide);
}

function goToPage(pageIndex, instant = false) {
  // Chưa rớt hộp quà xong -> khóa cứng ở Trang 1
  const target = giftDropCompleted && pageIndex >= 1 ? 1 : 0;
  const targetY = getPageTop(target);
  currentPage = target;

  if (pageUnlockTimer) {
    clearTimeout(pageUnlockTimer);
    pageUnlockTimer = null;
  }

  if (instant) {
    isPageTransitioning = false;
    window.scrollTo({ top: targetY, left: 0, behavior: "instant" });
    updateScrollCueVisibility();
    return;
  }

  if (Math.abs(window.scrollY - targetY) <= 2) {
    window.scrollTo({ top: targetY, left: 0, behavior: "instant" });
    isPageTransitioning = false;
    updateScrollCueVisibility();
    return;
  }

  isPageTransitioning = true;
  window.scrollTo({ top: targetY, left: 0, behavior: "smooth" });
  updateScrollCueVisibility();

  pageUnlockTimer = setTimeout(() => {
    isPageTransitioning = false;
    if (Math.abs(window.scrollY - targetY) > 2) {
      window.scrollTo({ top: targetY, left: 0, behavior: "instant" });
    }
    updateScrollCueVisibility();
  }, 620);
}

function snapToNearestPageIfBetween() {
  if (!giftDropCompleted) {
    if (window.scrollY > 0) {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
    currentPage = 0;
    return;
  }

  if (isPageTransitioning) return;
  const page2Y = getPageTop(1);
  if (page2Y <= 0) return;

  const y = window.scrollY;
  if (y <= 2) {
    currentPage = 0;
    return;
  }
  if (Math.abs(y - page2Y) <= 2) {
    currentPage = 1;
    return;
  }

  // Đang nằm lơ lửng giữa Trang 1 và Trang 2 -> tự động kéo dứt khoát về 1 trong 2 trang
  const progress = y / page2Y;
  const target =
    currentPage === 0 ? (progress >= 0.16 ? 1 : 0) : progress <= 0.84 ? 0 : 1;
  goToPage(target);
}

function revealScrollCueAfterDrop() {
  giftDropCompleted = true;
  document.documentElement.classList.remove("is-scroll-locked");
  if (!scrollCueEl) return;

  updateScrollCueVisibility();
  if (window.scrollY <= window.innerHeight * 0.22) {
    gsap.fromTo(
      scrollCueEl,
      { opacity: 0, y: 12 },
      {
        opacity: 1,
        y: 0,
        duration: 0.75,
        ease: "power2.out",
        clearProps: "opacity,transform"
      }
    );
  }
}

if (scrollCueEl && giftSectionEl) {
  scrollCueEl.addEventListener("click", () => {
    if (!giftDropCompleted) return;
    goToPage(1);
  });

  // Khóa chuột lăn & trackpad: chưa rớt quà thì chặn hẳn, rớt rồi mới nhảy dứt khoát giữa 2 trang
  window.addEventListener(
    "wheel",
    (event) => {
      if (document.documentElement.classList.contains("is-decor-open")) return;
      if (event.ctrlKey) return;
      if (event.target && event.target.closest && event.target.closest(".gift-reply-input")) return;
      event.preventDefault();
      if (!giftDropCompleted) return;

      const dy = event.deltaY;
      if (Math.abs(dy) < 6) return;

      const now = performance.now();
      if (wheelIdleTimer) clearTimeout(wheelIdleTimer);
      wheelIdleTimer = setTimeout(() => {
        wheelLockedUntil = 0;
      }, 170);

      if (isPageTransitioning || now < wheelLockedUntil) return;

      const nextPage = dy > 0 ? 1 : 0;
      if (nextPage !== currentPage || Math.abs(window.scrollY - getPageTop(nextPage)) > 2) {
        wheelLockedUntil = now + 720;
        goToPage(nextPage);
      }
    },
    { passive: false }
  );

  // Phím mũi tên / PageUp / PageDown / Space: chỉ mở sau khi hộp quà đã rớt (bỏ qua khi đang gõ lời nhắn)
  window.addEventListener("keydown", (event) => {
    if (document.documentElement.classList.contains("is-decor-open")) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const tag = event.target && event.target.tagName;
    if (
      tag === "INPUT" ||
      tag === "TEXTAREA" ||
      tag === "SELECT" ||
      (event.target && event.target.isContentEditable)
    ) {
      return;
    }
    if (event.key === "ArrowDown" || event.key === "PageDown" || event.key === "End") {
      event.preventDefault();
      if (giftDropCompleted) goToPage(1);
    } else if (event.key === "ArrowUp" || event.key === "PageUp" || event.key === "Home") {
      event.preventDefault();
      if (giftDropCompleted) goToPage(0);
    } else if (
      event.key === " " &&
      !giftDropCompleted &&
      (event.target === document.body || event.target === document.documentElement)
    ) {
      event.preventDefault();
    }
  });

  // Hỗ trợ vuốt cảm ứng mobile: chỉ cho vuốt sang Trang 2 sau khi hộp quà đã rớt
  let touchStartY = 0;
  let touchStartPage = 0;
  let touchInsideInteract = false;
  window.addEventListener(
    "touchstart",
    (event) => {
      if (document.documentElement.classList.contains("is-decor-open")) return;
      touchInsideInteract = Boolean(
        event.target && event.target.closest && event.target.closest(".gift-card__interact")
      );
      if (event.touches.length === 1) {
        touchStartY = event.touches[0].clientY;
        touchStartPage = window.scrollY > getPageTop(1) * 0.5 ? 1 : 0;
        currentPage = touchStartPage;
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "touchend",
    (event) => {
      if (document.documentElement.classList.contains("is-decor-open")) return;
      if (!giftDropCompleted || touchInsideInteract) return;
      if (event.changedTouches.length !== 1) return;
      const deltaY = touchStartY - event.changedTouches[0].clientY;
      if (Math.abs(deltaY) >= 42) {
        goToPage(deltaY > 0 ? 1 : 0);
      } else {
        setTimeout(snapToNearestPageIfBetween, 90);
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "scroll",
    () => {
      if (document.documentElement.classList.contains("is-decor-open")) return;
      if (!giftDropCompleted) {
        if (window.scrollY > 0) {
          window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        }
        return;
      }
      updateScrollCueVisibility();
      if (scrollSnapDebounce) clearTimeout(scrollSnapDebounce);
      scrollSnapDebounce = setTimeout(snapToNearestPageIfBetween, 140);
    },
    { passive: true }
  );

  window.addEventListener("scrollend", () => {
    if (!giftDropCompleted) {
      if (window.scrollY > 0) {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      }
      return;
    }
    const page2Y = getPageTop(1);
    if (Math.abs(window.scrollY - getPageTop(currentPage)) <= 2) {
      isPageTransitioning = false;
      if (pageUnlockTimer) {
        clearTimeout(pageUnlockTimer);
        pageUnlockTimer = null;
      }
      return;
    }
    if (window.scrollY > 2 && window.scrollY < page2Y - 2) {
      isPageTransitioning = false;
      snapToNearestPageIfBetween();
    }
  });

  window.addEventListener("resize", () => {
    goToPage(currentPage, true);
  });

  updateScrollCueVisibility();
}

// =========================================================================
// Ông già Noel 3D đánh xe tuần lộc phi nước đại sống động:
// - Đàn tuần lộc nhảy phi theo chu kỳ 4 nhịp + xe trượt nhún trễ nhịp kiểu phuộc kéo thực tế
// - Dây cương vàng vung vẩy & giật nhịp mỗi khi ông già Noel thúc xe
// - Tỏa bụi sao từ vó tuần lộc & 2 thanh trượt, thả hộp quà cỡ lớn giàu hiệu ứng tại chính giữa
// =========================================================================
function launchSantaGiftDelivery() {
  if (!santaSleighEl || !droppingGiftEl) {
    revealScrollCueAfterDrop();
    return;
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const isMobile = vw <= 768;
  const sleighWidth = santaSleighEl.offsetWidth || (isMobile ? 255 : 360);
  const sleighHeight = santaSleighEl.offsetHeight || sleighWidth * (364 / 720);

  // Tọa độ chính xác miệng túi quà đỏ trên sprite 720x364 (u=0.147, v=0.251)
  const SACK_DU = 0.147 - 0.5;
  const SACK_DV = 0.251 - 0.5;

  // Đường cong Bezier từ góc trái dưới -> đánh võng gần màn hình ở giữa -> thu nhỏ biến mất trong góc phải trên
  const P0 = { x: -vw * 0.08, y: vh * 0.9 };
  const P1 = { x: vw * 0.26, y: vh * 0.44 };
  const P2 = { x: vw * 0.74, y: vh * 0.2 };
  const P3 = { x: vw * 0.87, y: vh * 0.085 };

  function cubicAt(a, b, c, d, t) {
    const u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  }

  // Biến đổi tọa độ local 720x364 theo khớp cha/con để dây cương vàng bám khít từng pixel vào 2 găng tay & cổ tuần lộc
  function transformPartPoint(px, py, ox, oy, tx, ty, rotDeg, sx = 1, sy = 1) {
    const rad = (rotDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const dx = (px - ox) * sx;
    const dy = (py - oy) * sy;
    return {
      x: ox + dx * cos - dy * sin + tx,
      y: oy + dx * sin + dy * cos + ty
    };
  }

  // Sóng sải chân phi nước đại thực tế (vươn nhanh + đạp mạnh về sau thay vì sin đơn điệu)
  function gallopWave(phase) {
    return (Math.sin(phase) + 0.24 * Math.sin(phase * 2 - 0.55)) * 0.88;
  }

  function updateDynamicReins(sState, dState, joints, whipWave, whipPhase) {
    // Pivot của nhóm xe trượt (34% x 72%) và nhóm đàn tuần lộc (68% x 60%) trên hệ tọa độ 720x364
    const sOx = 244.8, sOy = 262.1;
    const dOx = 489.6, dOy = 218.4;

    // 1. Tọa độ găng tay gần & xa sau khi xoay theo khớp vai -> sau đó biến đổi theo nhịp nhún xe trượt
    const nearMittenLocal = transformPartPoint(248, 134, 168, 106, 0, 0, joints.armNear);
    const farMittenLocal = transformPartPoint(304, 129, 244, 114, 0, 0, joints.armFar);
    const handNear = transformPartPoint(nearMittenLocal.x, nearMittenLocal.y, sOx, sOy, sState.x, sState.y, sState.rot);
    const handFar = transformPartPoint(farMittenLocal.x, farMittenLocal.y, sOx, sOy, sState.x, sState.y, sState.rot);

    // 2. Điểm móc dây kéo dưới từ mũi xe trượt
    const hookFar = transformPartPoint(382, 236, sOx, sOy, sState.x, sState.y, sState.rot);
    const hookNear = transformPartPoint(356, 254, sOx, sOy, sState.x, sState.y, sState.rot);

    // 3. Điểm buộc dây cương trên cổ tuần lộc gần & cổ Rudolph (xoay theo khớp gật đầu -> theo nhóm tuần lộc)
    const nearNeckALocal = transformPartPoint(536, 158, 554, 188, 0, 0, joints.headNear);
    const nearNeckBLocal = transformPartPoint(536, 164, 554, 188, 0, 0, joints.headNear);
    const nearThroatLocal = transformPartPoint(582, 156, 554, 188, 0, 0, joints.headNear);
    const rudoNeckLocal = transformPartPoint(628, 152, 648, 178, 0, 0, joints.headRudolph);

    const deerNeckA = transformPartPoint(nearNeckALocal.x, nearNeckALocal.y, dOx, dOy, dState.x, dState.y, dState.rot, dState.sx, dState.sy);
    const deerNeckB = transformPartPoint(nearNeckBLocal.x, nearNeckBLocal.y, dOx, dOy, dState.x, dState.y, dState.rot, dState.sx, dState.sy);
    const deerThroat = transformPartPoint(nearThroatLocal.x, nearThroatLocal.y, dOx, dOy, dState.x, dState.y, dState.rot, dState.sx, dState.sy);
    const deerRudoNeck = transformPartPoint(rudoNeckLocal.x, rudoNeckLocal.y, dOx, dOy, dState.x, dState.y, dState.rot, dState.sx, dState.sy);

    const deerRumpFar = transformPartPoint(406, 244, dOx, dOy, dState.x, dState.y, dState.rot, dState.sx, dState.sy);
    const deerFlankNear = transformPartPoint(404, 253, dOx, dOy, dState.x, dState.y, dState.rot, dState.sx, dState.sy);

    // Sóng quất dây cương chạy từ 2 tay ông già Noel ra đầu đàn tuần lộc
    const whipLift = whipWave * Math.sin(whipPhase * Math.PI);
    const sagTopA = 14 - whipLift * 24;
    const sagTopB = 18 - whipLift * 22;

    const midTopAx = (handFar.x + deerNeckA.x) * 0.5;
    const midTopAy = (handFar.y + deerNeckA.y) * 0.5 + sagTopA;
    const midTopBx = (handNear.x + deerNeckB.x) * 0.5;
    const midTopBy = (handNear.y + deerNeckB.y) * 0.5 + sagTopB;
    const midBridgeX = (deerThroat.x + deerRudoNeck.x) * 0.5;
    const midBridgeY = (deerThroat.y + deerRudoNeck.y) * 0.5 + sagTopA * 0.22;

    const dTopA = `M${handFar.x.toFixed(1)},${handFar.y.toFixed(1)} Q${midTopAx.toFixed(1)},${midTopAy.toFixed(1)} ${deerNeckA.x.toFixed(1)},${deerNeckA.y.toFixed(1)}`;
    const dTopB = `M${handNear.x.toFixed(1)},${handNear.y.toFixed(1)} Q${midTopBx.toFixed(1)},${midTopBy.toFixed(1)} ${deerNeckB.x.toFixed(1)},${deerNeckB.y.toFixed(1)}`;
    const dBridge = `M${deerThroat.x.toFixed(1)},${deerThroat.y.toFixed(1)} Q${midBridgeX.toFixed(1)},${midBridgeY.toFixed(1)} ${deerRudoNeck.x.toFixed(1)},${deerRudoNeck.y.toFixed(1)}`;

    const midTraceAx = (hookFar.x + deerRumpFar.x) * 0.5;
    const midTraceAy = (hookFar.y + deerRumpFar.y) * 0.5 + 3.5;
    const midTraceBx = (hookNear.x + deerFlankNear.x) * 0.5;
    const midTraceBy = (hookNear.y + deerFlankNear.y) * 0.5 + 4.5;

    const dTraceA = `M${hookFar.x.toFixed(1)},${hookFar.y.toFixed(1)} Q${midTraceAx.toFixed(1)},${midTraceAy.toFixed(1)} ${deerRumpFar.x.toFixed(1)},${deerRumpFar.y.toFixed(1)}`;
    const dTraceB = `M${hookNear.x.toFixed(1)},${hookNear.y.toFixed(1)} Q${midTraceBx.toFixed(1)},${midTraceBy.toFixed(1)} ${deerFlankNear.x.toFixed(1)},${deerFlankNear.y.toFixed(1)}`;

    if (reinPaths.topA) reinPaths.topA.setAttribute("d", dTopA);
    if (reinPaths.topAShadow) reinPaths.topAShadow.setAttribute("d", dTopA);
    if (reinPaths.topB) reinPaths.topB.setAttribute("d", dTopB);
    if (reinPaths.topBShadow) reinPaths.topBShadow.setAttribute("d", dTopB);
    if (reinPaths.bridgeRudo) reinPaths.bridgeRudo.setAttribute("d", dBridge);
    if (reinPaths.bridgeRudoShadow) reinPaths.bridgeRudoShadow.setAttribute("d", dBridge);
    if (reinPaths.traceA) reinPaths.traceA.setAttribute("d", dTraceA);
    if (reinPaths.traceAShadow) reinPaths.traceAShadow.setAttribute("d", dTraceA);
    if (reinPaths.traceB) reinPaths.traceB.setAttribute("d", dTraceB);
    if (reinPaths.traceBShadow) reinPaths.traceBShadow.setAttribute("d", dTraceB);
  }

  function sampleFlightPose(p) {
    const x = cubicAt(P0.x, P1.x, P2.x, P3.x, p);
    // Đánh võng sâu & uyển chuyển hơn kèm gợn nhịp phi nước đại thực tế trên không trung
    const swoopDip = Math.sin(p * Math.PI * 2) * (isMobile ? 16 : 24) * (1 - p * 0.6);
    const gallopHop = Math.sin(p * Math.PI * 15) * (isMobile ? 4.5 : 6.5) * (1 - p * 0.65);
    const y = cubicAt(P0.y, P1.y, P2.y, P3.y, p) + swoopDip + gallopHop;

    const peakScale = isMobile ? 1.15 : 1.36;
    let scale;
    let closeness;

    if (p <= 0.5) {
      const tIn = p / 0.5;
      closeness = Math.pow(Math.sin(tIn * Math.PI * 0.5), 1.35);
      scale = 0.24 + closeness * (peakScale - 0.24);
    } else {
      // Phối cảnh bay xa dần vào góc phải trên: thu nhỏ liên tục từ peakScale -> 0.035 rồi biến mất
      const tOut = (p - 0.5) / 0.5;
      scale = peakScale * Math.pow(0.035 / peakScale, Math.pow(tOut, 1.3));
      closeness = Math.max(0, 1 - Math.pow(tOut, 1.1));
    }

    // Nghiêng thân 3D theo góc đánh cua thực tế
    const rotateY = (p - 0.5) * 38;
    const rotateX = (0.5 - closeness) * 12 + Math.sin(p * Math.PI * 3) * 4;
    const inFront = p >= 0.22 && p <= 0.72;

    let opacity = 1;
    if (p < 0.06) {
      opacity = p / 0.06;
    } else if (p > 0.78) {
      opacity = Math.pow(Math.max(0, (1 - p) / 0.22), 1.3);
    }

    return { x, y, scale, closeness, rotateY, rotateX, inFront, opacity };
  }

  let giftDropped = false;
  let lastSparkTime = 0;
  let lastHoofSparkTime = 0;
  let prevPose = sampleFlightPose(0);

  if (santaFlightLayerEl) {
    santaFlightLayerEl.style.zIndex = "1";
  }

  const use3DSleigh = !isLowPowerDevice;

  gsap.set(santaSleighEl, {
    xPercent: -50,
    yPercent: -50,
    x: prevPose.x,
    y: prevPose.y,
    scale: prevPose.scale,
    rotation: -24,
    rotationY: use3DSleigh ? prevPose.rotateY : 0,
    rotationX: use3DSleigh ? prevPose.rotateX : 0,
    opacity: 0,
    force3D: true
  });

  const flightState = { progress: 0 };

  const flightTween = gsap.to(flightState, {
    progress: 1,
    duration: 7.4,
    ease: "sine.inOut",
    onUpdate: () => {
      const p = flightState.progress;
      const pose = sampleFlightPose(p);
      const now = performance.now();
      const elapsedSec = flightTween ? flightTween.time() : p * 7.4;

      const dx = pose.x - prevPose.x;
      const dy = pose.y - prevPose.y;
      const tangentDeg = Math.atan2(dy, Math.max(0.5, dx)) * (180 / Math.PI);
      const pitch = Math.max(-28, Math.min(10, tangentDeg * 0.68));

      // --- Hoạt họa khớp xương 16 bộ phận mượt mà 60fps: 8 chân tuần lộc phi 4 nhịp + đầu gật + ông già Noel vung tay đánh cương ---
      const gPhase = elapsedSec * 12.2;
      const gRudo = gPhase + 1.65; // Rudolph lệch nhịp tự nhiên so với chú tuần lộc phía gần
      const gSin = Math.sin(gPhase);
      const gCos = Math.cos(gPhase);
      const gDouble = Math.sin(gPhase * 2 - 0.5);

      // Nhịp ông già Noel giật dây cương thúc xe (mỗi 1.45s, mạnh hơn khi đánh võng sát màn hình)
      const whipCycle = (elapsedSec % 1.45) / 1.45;
      const whipWindow = whipCycle < 0.38 ? whipCycle / 0.38 : 0;
      const whipWave = whipWindow > 0 ? Math.sin(whipWindow * Math.PI) : 0;
      const whipSnap = whipWindow > 0 ? Math.sin(whipWindow * Math.PI * 2) : 0;
      const whipDrive = whipWave * (0.8 + 0.45 * pose.closeness);

      // 8 chân tuần lộc phi nước đại 4 nhịp (chân trước vươn âm -> đạp dương; chân sau đạp dương -> thu bụng âm)
      const fn1Rot = -31 * gallopWave(gPhase) - whipDrive * 4;
      const fb1Rot = -28 * gallopWave(gPhase - 0.64) - whipDrive * 3;
      const hb1Rot = 27 * gallopWave(gPhase - 0.34) + whipDrive * 4;
      const hn1Rot = 25 * gallopWave(gPhase - 0.96) + whipDrive * 3;

      const fn2Rot = -30 * gallopWave(gRudo) - whipDrive * 4;
      const fb2Rot = -27 * gallopWave(gRudo - 0.62) - whipDrive * 3;
      const hb2Rot = 26 * gallopWave(gRudo - 0.32) + whipDrive * 3;
      const hn2Rot = 24 * gallopWave(gRudo - 0.94) + whipDrive * 3;

      // Đầu 2 chú tuần lộc gật nhịp đối pha với sải chân trước + phản ứng khi giật dây cương
      const headNearRot = 8.2 * Math.sin(gPhase + 0.48) - whipDrive * 3.8;
      const headRudoRot = 8.4 * Math.sin(gRudo + 0.52) - whipDrive * 3.4;

      // Toàn thân đàn tuần lộc bật nhún đàn hồi (tính theo đơn vị hệ tọa độ 720x364 rồi đổi sang px thực tế)
      const deerState = {
        x: 6.2 * gCos + whipDrive * 7.2,
        y: -9.5 * gSin - 2.6 * gDouble - whipDrive * 3.8,
        rot: -5.4 * gSin - 2.0 * gCos - whipDrive * 2.6,
        sx: 1 + 0.028 * gCos + whipDrive * 0.015,
        sy: 1 - 0.022 * gCos - whipDrive * 0.01
      };

      // Xe trượt & ông già Noel nhún trễ pha ~120ms sau đàn tuần lộc + đánh tay, gật đầu, đuôi mũ bay trong gió
      const lagPhase = gPhase - 0.92;
      const lagSin = Math.sin(lagPhase);
      const lagCos = Math.cos(lagPhase);
      const sleighState = {
        x: 3.4 * lagCos - whipDrive * 2.8,
        y: -5.4 * lagSin + whipDrive * 4.4,
        rot: -3.2 * lagSin + whipDrive * 4.2
      };

      const armNearRot = -8.5 * Math.sin(lagPhase + 0.35) - whipDrive * 15.5 + whipSnap * 6.5;
      const armFarRot = -9.5 * Math.sin(lagPhase + 0.72) - whipDrive * 14.0 + whipSnap * 5.8;
      const santaHeadRot = 5.4 * Math.sin(lagPhase - 0.25) - whipDrive * 5.8;
      const hatTailRot = -11.5 * Math.sin(lagPhase - 0.85) + 6.5 * Math.sin(elapsedSec * 18.5) - whipDrive * 9.0;

      const svgToCss = sleighWidth / 720;
      if (sleighReindeerEl) {
        sleighReindeerEl.style.transform = `translate3d(${(deerState.x * svgToCss).toFixed(2)}px, ${(deerState.y * svgToCss).toFixed(2)}px, 0) rotate(${deerState.rot.toFixed(2)}deg) scale(${deerState.sx.toFixed(3)}, ${deerState.sy.toFixed(3)})`;
      }
      if (sleighBodyEl) {
        sleighBodyEl.style.transform = `translate3d(${(sleighState.x * svgToCss).toFixed(2)}px, ${(sleighState.y * svgToCss).toFixed(2)}px, 0) rotate(${sleighState.rot.toFixed(2)}deg)`;
      }

      // Áp góc xoay GPU cho toàn bộ 14 khớp động
      if (rigLimbs.deerLegFn1) rigLimbs.deerLegFn1.style.transform = `rotate(${fn1Rot.toFixed(2)}deg)`;
      if (rigLimbs.deerLegFb1) rigLimbs.deerLegFb1.style.transform = `rotate(${fb1Rot.toFixed(2)}deg)`;
      if (rigLimbs.deerLegHb1) rigLimbs.deerLegHb1.style.transform = `rotate(${hb1Rot.toFixed(2)}deg)`;
      if (rigLimbs.deerLegHn1) rigLimbs.deerLegHn1.style.transform = `rotate(${hn1Rot.toFixed(2)}deg)`;
      if (rigLimbs.deerLegFn2) rigLimbs.deerLegFn2.style.transform = `rotate(${fn2Rot.toFixed(2)}deg)`;
      if (rigLimbs.deerLegFb2) rigLimbs.deerLegFb2.style.transform = `rotate(${fb2Rot.toFixed(2)}deg)`;
      if (rigLimbs.deerLegHb2) rigLimbs.deerLegHb2.style.transform = `rotate(${hb2Rot.toFixed(2)}deg)`;
      if (rigLimbs.deerLegHn2) rigLimbs.deerLegHn2.style.transform = `rotate(${hn2Rot.toFixed(2)}deg)`;
      if (rigLimbs.deerHeadNear) rigLimbs.deerHeadNear.style.transform = `rotate(${headNearRot.toFixed(2)}deg)`;
      if (rigLimbs.deerHeadRudolph) rigLimbs.deerHeadRudolph.style.transform = `rotate(${headRudoRot.toFixed(2)}deg)`;
      if (rigLimbs.santaArmNear) rigLimbs.santaArmNear.style.transform = `rotate(${armNearRot.toFixed(2)}deg)`;
      if (rigLimbs.santaArmFar) rigLimbs.santaArmFar.style.transform = `rotate(${armFarRot.toFixed(2)}deg)`;
      if (rigLimbs.santaHead) rigLimbs.santaHead.style.transform = `rotate(${santaHeadRot.toFixed(2)}deg)`;
      if (rigLimbs.santaHatTail) rigLimbs.santaHatTail.style.transform = `rotate(${hatTailRot.toFixed(2)}deg)`;

      updateDynamicReins(
        sleighState,
        deerState,
        {
          armNear: armNearRot,
          armFar: armFarRot,
          headNear: headNearRot,
          headRudolph: headRudoRot
        },
        whipDrive,
        whipWindow
      );

      if (santaFlightLayerEl) {
        santaFlightLayerEl.style.zIndex = pose.inFront ? "6" : "1";
      }

      if (use3DSleigh) {
        gsap.set(santaSleighEl, {
          x: pose.x,
          y: pose.y,
          scale: pose.scale,
          rotation: pitch,
          rotationY: pose.rotateY,
          rotationX: pose.rotateX,
          opacity: pose.opacity
        });
      } else {
        gsap.set(santaSleighEl, {
          x: pose.x,
          y: pose.y,
          scale: pose.scale,
          rotation: pitch,
          opacity: pose.opacity
        });
      }

      const radZ = (pitch * Math.PI) / 180;
      const cosY = use3DSleigh ? Math.cos((pose.rotateY * Math.PI) / 180) : 1;

      // Vệt bụi sao vàng & sương băng lấp lánh tỏa ra từ 2 thanh trượt sau xe
      const sparkInterval = isLowPowerDevice
        ? 64
        : pose.closeness > 0.55
          ? 30
          : 48;
      if (now - lastSparkTime > sparkInterval && !document.hidden && pose.opacity > 0.12) {
        lastSparkTime = now;
        const localRx = -0.35 * sleighWidth * pose.scale * cosY;
        const localRy = 0.30 * sleighHeight * pose.scale;
        const sx = pose.x + localRx * Math.cos(radZ) - localRy * Math.sin(radZ);
        const sy = pose.y + localRx * Math.sin(radZ) + localRy * Math.cos(radZ);
        if (sx > -30 && sx < vw + 30 && sy > -30 && sy < vh + 30) {
          emitSleighSpark(sx, sy, pose.closeness > 0.65 && Math.random() < 0.34);
        }
      }

      // Bụi sao tuyết bật ra từ vó tuần lộc mỗi cú đạp chân phi nước đại
      if (
        gSin > 0.72 &&
        now - lastHoofSparkTime > (isLowPowerDevice ? 190 : 115) &&
        !document.hidden &&
        pose.opacity > 0.18
      ) {
        lastHoofSparkTime = now;
        const hoofRx = (0.14 + Math.random() * 0.24) * sleighWidth * pose.scale * cosY;
        const hoofRy = 0.36 * sleighHeight * pose.scale;
        const hx = pose.x + hoofRx * Math.cos(radZ) - hoofRy * Math.sin(radZ);
        const hy = pose.y + hoofRx * Math.sin(radZ) + hoofRy * Math.cos(radZ);
        if (hx > -20 && hx < vw + 20 && hy > -20 && hy < vh + 20) {
          emitSleighSpark(hx, hy, true);
        }
      }

      // Tính đúng tọa độ thế giới của miệng túi quà sau lưng ông già Noel
      if (!giftDropped && p >= 0.35) {
        const sackLocalX = SACK_DU * sleighWidth * pose.scale * cosY;
        const sackLocalY = SACK_DV * sleighHeight * pose.scale;
        const sackWorldX = pose.x + sackLocalX * Math.cos(radZ) - sackLocalY * Math.sin(radZ);
        const sackWorldY = pose.y + sackLocalX * Math.sin(radZ) + sackLocalY * Math.cos(radZ);

        // Đúng khoảnh khắc túi quà đi ngang chính giữa màn hình (vw * 0.5) -> thả quà rơi thẳng xuống!
        if (sackWorldX >= vw * 0.5 || p >= 0.64) {
          giftDropped = true;
          dropGiftFromSleigh(sackWorldX, sackWorldY);
        }
      }

      prevPose = pose;
    },
    onComplete: () => {
      gsap.set(santaSleighEl, { opacity: 0 });
      if (santaFlightLayerEl) {
        santaFlightLayerEl.style.zIndex = "1";
      }
      if (!giftDropped) {
        revealScrollCueAfterDrop();
      }
    }
  });
}

function dropGiftFromSleigh(startX, startY) {
  const targetX = window.innerWidth * 0.5;
  const targetY = window.innerHeight - 62;
  let lastFallSpark = 0;

  gsap.set(droppingGiftEl, {
    x: startX,
    y: startY,
    scale: 0.38,
    scaleX: 0.38,
    scaleY: 0.38,
    rotation: -16,
    opacity: 1
  });

  // Hiệu ứng bung nổ rực rỡ ngay miệng túi quà (vòng sóng sáng + sao vàng + bông tuyết pha lê + ruy băng)
  emitGiftDropEffect(startX, startY, "launch");

  const dropState = { t: 0 };

  gsap.to(dropState, {
    t: 1,
    duration: 1.62,
    ease: "none",
    onUpdate: () => {
      const t = dropState.t;
      // Rơi thẳng tâm xuống giữa dưới màn hình, lượn nhẹ mềm mại như vật 3D có trọng lượng
      const easeX = 1 - Math.pow(1 - t, 3);
      const gentleFlutter = Math.sin(t * Math.PI * 2.5) * 6 * (1 - t);
      const x = startX + (targetX - startX) * easeX + gentleFlutter;

      // Bật tung lên khỏi miệng túi quà rồi rơi gia tốc trọng lực xuống đáy màn hình
      const hopUp = Math.sin(Math.min(1, t / 0.3) * Math.PI) * -32 * (1 - t);
      const y = startY + (targetY - startY) * (t * t) + hopUp;

      // Phóng lớn dần rõ nét khi rơi gần xuống phía trước màn hình (tới ~115px trên desktop, ~92px mobile)
      const baseScale = 0.38 + Math.sin(Math.min(1, t * 1.32) * Math.PI * 0.5) * 0.80;
      const shimmerSquash = 1 + Math.sin(t * Math.PI * 6) * 0.035;
      const rotation = -16 + t * 376;

      gsap.set(droppingGiftEl, {
        x,
        y,
        scaleX: baseScale * shimmerSquash,
        scaleY: baseScale / shimmerSquash,
        rotation
      });

      // Vệt đuôi sao chổi dày đặc (bông tuyết trắng băng, sao vàng, tia chéo & dải kim tuyến)
      const now = performance.now();
      const emitGap = isLowPowerDevice ? 38 : 22;
      if (now - lastFallSpark > emitGap && !document.hidden) {
        lastFallSpark = now;
        emitGiftDropEffect(x, y, "fall");
      }
    },
    onComplete: () => {
      // Hộp quà chạm đáy chính giữa -> hiệu ứng nhún đàn hồi + sóng sáng kép + pháo bông Giáng sinh bùng nổ!
      emitGiftDropEffect(targetX, targetY, "land");

      const landTl = gsap.timeline({
        onComplete: () => {
          revealScrollCueAfterDrop();
        }
      });
      landTl
        .to(droppingGiftEl, {
          scaleX: 1.32,
          scaleY: 0.76,
          rotation: 0,
          duration: 0.13,
          ease: "power2.out"
        })
        .to(droppingGiftEl, {
          y: targetY - 14,
          scaleX: 0.94,
          scaleY: 1.12,
          duration: 0.16,
          ease: "power2.out"
        })
        .to(droppingGiftEl, {
          y: targetY + 56,
          scaleX: 0.45,
          scaleY: 0.45,
          opacity: 0,
          duration: 0.36,
          ease: "power2.in"
        });
    }
  });
}

// Giải mã sẵn ảnh theo từng giai đoạn sau khi Màn 1 đã ổn định để không tranh băng thông lúc tải trang
function warmImageElements(selector) {
  const imgs = document.querySelectorAll(selector);
  imgs.forEach((img) => {
    if (img.loading === "lazy") {
      img.loading = "eager";
    }
    if (typeof img.decode === "function") {
      img.decode().catch(() => {});
    }
  });
}

// Tải 3 GIF quanh lá thư theo cơ chế lười (chỉ tải sau khi Màn 1 ổn định hoặc ngay khi mở hộp quà)
let giftGifsLoaded = false;
function loadGiftGifOrbs() {
  if (giftGifsLoaded) return;
  giftGifsLoaded = true;
  document.querySelectorAll(".gift-gif-orb__img[data-src]").forEach((img) => {
    const src = img.getAttribute("data-src");
    if (!src) return;
    img.addEventListener(
      "error",
      () => {
        const orb = img.closest(".gift-gif-orb");
        if (orb) orb.style.display = "none";
      },
      { once: true }
    );
    img.src = src;
  });
}

function scheduleStagedAssetWarmup() {
  // Giai đoạn 1 (~1.5s): Giải mã trước 16 khớp Ông già Noel & hộp quà rơi để tới 4.5s bay mượt 0 khựng
  setTimeout(() => {
    warmImageElements("#santaFlightLayer img, .gift-drop-layer img");
  }, 1500);

  // Giai đoạn 2 (~4.2s): Tải & giải mã ngầm ảnh Màn 2 + 3 GIF quanh lá thư khi Màn 1 đã vẽ xong
  setTimeout(() => {
    const warmPage2 = () => {
      warmImageElements("#giftSection img");
      loadGiftGifOrbs();
    };
    if (typeof requestIdleCallback === "function") {
      requestIdleCallback(warmPage2, { timeout: 2000 });
    } else {
      warmPage2();
    }
  }, 4200);
}

scheduleStagedAssetWarmup();

// Khởi chạy ông già Noel bay ngang ngay sau khi cây thông vẽ xong (~4.5s)
function scheduleSantaDelivery() {
  setTimeout(() => {
    if (document.hidden) {
      const onVisible = () => {
        if (!document.hidden) {
          document.removeEventListener("visibilitychange", onVisible);
          setTimeout(launchSantaGiftDelivery, 900);
        }
      };
      document.addEventListener("visibilitychange", onVisible);
    } else {
      launchSantaGiftDelivery();
    }
  }, 4500);
}

scheduleSantaDelivery();

let giftState = "closed"; // closed | opening | open
let giftIdleTween = null;
let giftAmbientInterval = null;
let charmFloatTweens = [];

const giftWreathImg = document.getElementById("giftWreathImg");

function getClosedGiftOffsetY() {
  if (!giftBoxWrap || !giftSectionEl) {
    return window.innerWidth <= 768 ? -120 : -148;
  }
  const secRect = giftSectionEl.getBoundingClientRect();
  const wreathRect = giftWreathImg ? giftWreathImg.getBoundingClientRect() : null;
  // Tâm lòng vòng nguyệt quế nằm ở ~53% chiều cao ảnh vì chiếc nơ đỏ lớn ở phía trên đỉnh vòng
  const targetCenterY =
    wreathRect && wreathRect.height > 80
      ? wreathRect.top + wreathRect.height * 0.53
      : secRect.top + secRect.height * 0.49;

  const currentY = Number(gsap.getProperty(giftBoxWrap, "y")) || 0;
  const boxRect = giftBoxWrap.getBoundingClientRect();
  const naturalCenterY = boxRect.top - currentY + boxRect.height * 0.523;
  return Math.round(targetCenterY - naturalCenterY);
}

function syncClosedGiftPosition() {
  if (giftState === "closed" && giftBoxWrap) {
    gsap.set(giftBoxWrap, { y: getClosedGiftOffsetY() });
  }
}

window.addEventListener("resize", syncClosedGiftPosition);
window.addEventListener("load", syncClosedGiftPosition);
if (giftWreathImg) {
  giftWreathImg.addEventListener("load", syncClosedGiftPosition);
}

function populateGiftCard(index) {
  const notes = GREETING_CONFIG.giftNotes;
  const note = notes[index % notes.length];

  if (recipientName) {
    giftCardTo.textContent = `Gửi ${recipientName},`;
    giftCardTo.hidden = false;
  } else {
    giftCardTo.hidden = true;
  }

  giftCardTitle.textContent = note.title;
  giftCardBody.textContent = note.body;
  giftCardSign.textContent = senderName
    ? `— ${senderName} · Merry Christmas`
    : "— Merry Christmas";
}

populateGiftCard(0);

function startGiftIdleWiggle() {
  stopGiftIdleWiggle();
  if (!giftModel) return;
  giftIdleTween = gsap.timeline({ repeat: -1, repeatDelay: 2.8 });
  giftIdleTween
    .to(giftModel, { rotation: -2.2, duration: 0.14, ease: "sine.inOut", transformOrigin: "50% 88%" })
    .to(giftModel, { rotation: 2.2, duration: 0.14, ease: "sine.inOut" })
    .to(giftModel, { rotation: -1.2, duration: 0.12, ease: "sine.inOut" })
    .to(giftModel, { rotation: 0, duration: 0.14, ease: "sine.out" });
}

function stopGiftIdleWiggle() {
  if (giftIdleTween) {
    giftIdleTween.kill();
    giftIdleTween = null;
  }
  if (giftModel) {
    gsap.set(giftModel, { rotation: 0 });
  }
}

function clearCharmFloats() {
  charmFloatTweens.forEach((tw) => tw.kill());
  charmFloatTweens = [];
}

function startGiftAmbientSparkles() {
  if (giftAmbientInterval) return;
  giftAmbientInterval = setInterval(() => {
    if (document.hidden || !giftBoxWrap) return;
    const rect = giftBoxWrap.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > window.innerHeight) return;

    const mouthX = rect.left + rect.width * 0.5 + (Math.random() - 0.5) * rect.width * 0.34;
    const mouthY = rect.top + rect.height * 0.45;
    emitGiftAmbientEmber(mouthX, mouthY);
  }, 190);
}

function getGiftMouthCoords() {
  const rect = giftBoxWrap.getBoundingClientRect();
  return {
    x: rect.left + rect.width * 0.5,
    y: rect.top + rect.height * 0.45
  };
}

function openGiftBox() {
  if (suppressTreeClick) return;

  // Nếu hộp đã mở rồi, chạm thêm vào hộp sẽ tung thêm một đợt bụi sao & bông tuyết
  if (giftState === "open") {
    const pos = getGiftMouthCoords();
    launchGiftFountain(pos.x, pos.y, true);
    gsap.fromTo(
      giftModel,
      { scaleX: 0.9, scaleY: 0.8 },
      { scaleX: 0.84, scaleY: 0.84, duration: 0.5, ease: "elastic.out(1, 0.45)", overwrite: "auto" }
    );
    return;
  }

  if (giftState !== "closed") return;
  giftState = "opening";
  giftBoxWrap.classList.add("is-opened");
  stopGiftIdleWiggle();
  requestMobileSensorsIfNeeded();
  trackCardEvent("gift_open");

  populateGiftCard(0);
  loadGiftGifOrbs();

  const openTl = gsap.timeline({
    onComplete: () => {
      giftState = "open";
      giftCard.classList.add("is-visible");
      giftCard.setAttribute("aria-hidden", "false");
      startGiftAmbientSparkles();
    }
  });

  // 1. Nhún rung lấy đà & ánh vàng rực lên từ lòng hộp 3D
  openTl
    .to(giftModel, {
      scaleX: 1.07,
      scaleY: 0.91,
      rotation: -2.4,
      duration: 0.14,
      transformOrigin: "50% 88%",
      ease: "power2.in"
    }, 0)
    .to(giftModel, { rotation: 2.6, duration: 0.11, ease: "sine.inOut" })
    .to(giftModel, { rotation: -1.8, duration: 0.09, ease: "sine.inOut" })
    .to(giftModel, { rotation: 0, duration: 0.08, ease: "sine.out" })
    .to(giftInnerLight, { opacity: 1, scale: 1.2, duration: 0.32 }, 0.08)
    // 2. Bật tung nắp hộp 3D & phun trào hiệu ứng Giáng sinh đa tầng
    .to(giftModel, {
      scaleX: 0.95,
      scaleY: 1.06,
      duration: 0.18,
      ease: "power2.out",
      onStart: () => {
        const pos = getGiftMouthCoords();
        launchGiftFountain(pos.x, pos.y, false);

        const vw = window.innerWidth;
        const vh = window.innerHeight;
        setTimeout(() => launchFirework(vw * 0.22, vh * 0.22), 140);
        setTimeout(() => launchFirework(vw * 0.78, vh * 0.2), 340);
        setTimeout(() => launchFirework(vw * 0.5, vh * 0.16), 560);
        setTimeout(() => launchFirework(vw * 0.16, vh * 0.42), 780);
        setTimeout(() => launchFirework(vw * 0.84, vh * 0.4), 920);
        setTimeout(() => launchShootingStar(true), 160);
        setTimeout(() => launchShootingStar(false), 540);
        setTimeout(() => launchShootingStar(true), 940);
      }
    })
    .to(giftBoxWrap, {
      y: 6,
      duration: 0.7,
      ease: "power2.out"
    }, "<")
    .to(giftModel, {
      scaleX: 0.84,
      scaleY: 0.84,
      duration: 0.58,
      ease: "power2.out"
    }, "<0.05")
    .to(giftLid, {
      y: -150,
      x: 52,
      rotation: 26,
      scale: 0.9,
      opacity: 0,
      duration: 0.82,
      ease: "power3.out"
    }, "<")
    .fromTo(
      giftLightRays,
      { opacity: 0, scaleY: 0.15, transformOrigin: "50% 100%" },
      { opacity: 1, scaleY: 1, duration: 0.75, ease: "power2.out" },
      "<0.04"
    )
    // 3. Thiệp giấy Giáng sinh nổi lên trong chùm sáng vàng
    .to(giftCard, {
      opacity: 1,
      y: 0,
      scale: 1,
      rotation: -0.8,
      duration: 0.9,
      ease: "back.out(1.35)"
    }, "<0.18")
    .to(giftInnerLight, {
      opacity: 0.72,
      scale: 1.04,
      duration: 1.0,
      ease: "sine.inOut"
    }, ">-0.25")
    .to(giftLightRays, {
      opacity: 0.55,
      duration: 1.1,
      ease: "sine.inOut"
    }, "<");

  // 4. 6 họa tiết Giáng sinh (sao, tuyết pha lê, chuông, nhánh thông...) bung ra lơ lửng
  const spreadScale = Math.min(1, window.innerWidth / 440);
  const charmTargets = [
    { x: -134 * spreadScale, y: -178, rot: -16 },
    { x: 136 * spreadScale, y: -168, rot: 22 },
    { x: -124 * spreadScale, y: -64, rot: -14 },
    { x: 128 * spreadScale, y: -56, rot: 16 },
    { x: -72 * spreadScale, y: -232, rot: 18 },
    { x: 82 * spreadScale, y: -224, rot: -20 }
  ];

  clearCharmFloats();
  giftCharms.forEach((charm, i) => {
    const target = charmTargets[i % charmTargets.length];
    gsap.fromTo(
      charm,
      { x: 0, y: 0, scale: 0, opacity: 0, rotation: 0 },
      {
        x: target.x,
        y: target.y,
        scale: 1,
        opacity: 0.94,
        rotation: target.rot,
        duration: 1.05,
        delay: 0.4 + i * 0.07,
        ease: "back.out(1.7)",
        onComplete: () => {
          const floatTw = gsap.to(charm, {
            y: target.y - 11,
            rotation: target.rot + (i % 2 === 0 ? 10 : -10),
            duration: 2.2 + i * 0.32,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
          });
          charmFloatTweens.push(floatTw);
        }
      }
    );
  });

  // 5. 3 quả cầu GIF bo tròn mềm mại nổi lên quanh lá thư & bồng bềnh nhẹ
  const giftGifOrbEls = Array.from(document.querySelectorAll(".gift-gif-orb"));
  const orbBaseRots = [-6, 6, -4];
  giftGifOrbEls.forEach((orb, i) => {
    const baseRot = orbBaseRots[i % orbBaseRots.length];
    gsap.fromTo(
      orb,
      { opacity: 0, scale: 0.3, y: 24, rotation: baseRot - 10 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        rotation: baseRot,
        duration: 0.85,
        delay: 0.62 + i * 0.16,
        ease: "back.out(1.55)",
        onComplete: () => {
          const floatTw = gsap.to(orb, {
            y: i % 2 === 0 ? -8 : 8,
            rotation: baseRot + (i % 2 === 0 ? 3.5 : -3.5),
            duration: 2.8 + i * 0.4,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut"
          });
          charmFloatTweens.push(floatTw);
        }
      }
    );
  });
}

if (giftBoxWrap) {
  giftBoxWrap.addEventListener("click", openGiftBox);
  giftBoxWrap.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openGiftBox();
    }
  });
}

// =========================================================================
// Tương tác trực tiếp trên tấm thiệp: chạm mèo + thả reaction + gửi lời nhắn lại
// =========================================================================
const giftCardCatEl = document.getElementById("giftCardCat");
const giftReactionsEl = document.getElementById("giftReactions");
const giftReplyToggleWrapEl = document.getElementById("giftReplyToggleWrap");
const giftReplyToggleBtn = document.getElementById("giftReplyToggle");
const giftReplyToggleTextEl = document.getElementById("giftReplyToggleText");
const giftReplyFormEl = document.getElementById("giftReplyForm");
const giftReplyInputEl = document.getElementById("giftReplyInput");
const giftReplyCancelBtn = document.getElementById("giftReplyCancel");
const giftReplySubmitBtn = document.getElementById("giftReplySubmit");
const giftInteractStatusEl = document.getElementById("giftInteractStatus");

let interactStatusTimer = null;

function showInteractStatus(text, isError = false, autoHideMs = 4500) {
  if (!giftInteractStatusEl) return;
  if (interactStatusTimer) {
    clearTimeout(interactStatusTimer);
    interactStatusTimer = null;
  }
  giftInteractStatusEl.textContent = text;
  giftInteractStatusEl.classList.toggle("is-error", isError);
  giftInteractStatusEl.hidden = false;
  gsap.fromTo(
    giftInteractStatusEl,
    { opacity: 0, y: 4 },
    { opacity: 1, y: 0, duration: 0.25, ease: "power2.out" }
  );
  if (autoHideMs > 0) {
    interactStatusTimer = setTimeout(() => {
      if (giftInteractStatusEl) giftInteractStatusEl.hidden = true;
    }, autoHideMs);
  }
}

function spawnReactionFloat(originEl, emoji) {
  if (!originEl) return;
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.35;

  for (let i = 0; i < 3; i++) {
    const el = document.createElement("span");
    el.className = "react-float-pop";
    el.textContent = emoji;
    el.style.left = `${cx + (i - 1) * 14}px`;
    el.style.top = `${cy}px`;
    document.body.appendChild(el);

    gsap.fromTo(
      el,
      { xPercent: -50, yPercent: -50, scale: 0.45, opacity: 1, rotation: (i - 1) * 10 },
      {
        y: -(48 + i * 16 + Math.random() * 14),
        x: (i - 1) * (18 + Math.random() * 10),
        scale: 1.05 + Math.random() * 0.25,
        opacity: 0,
        rotation: (i - 1) * 24,
        duration: 0.85 + i * 0.12,
        ease: "power2.out",
        onComplete: () => el.remove()
      }
    );
  }
}

if (giftCardCatEl) {
  giftCardCatEl.addEventListener("click", () => {
    gsap.fromTo(
      giftCardCatEl,
      { scale: 0.9, rotation: -5 },
      { scale: 1, rotation: 0, duration: 0.65, ease: "elastic.out(1.2, 0.4)", overwrite: "auto" }
    );
    spawnReactionFloat(giftCardCatEl, "✦");
  });
}

if (giftReactionsEl) {
  giftReactionsEl.addEventListener("click", async (event) => {
    const btn = event.target.closest(".gift-react-btn");
    if (!btn) return;
    const code = btn.dataset.reactCode || "";
    const label = btn.dataset.reactLabel || "";

    const nextActive = !btn.classList.contains("is-selected");
    btn.classList.toggle("is-selected", nextActive);
    btn.setAttribute("aria-pressed", String(nextActive));

    if (nextActive) {
      // Hiệu ứng ấn con dấu mực nhẹ lên nền giấy cotton
      gsap.fromTo(
        btn,
        { scale: 1.12, rotation: -3 },
        { scale: 1, rotation: -1, duration: 0.32, ease: "power2.out", overwrite: "auto" }
      );
      spawnReactionFloat(btn, code === "warm" ? "♥" : "✦");
      showInteractStatus("Đã ghi nhận cảm xúc của bạn.", false, 3400);
    } else {
      gsap.set(btn, { rotation: 0 });
      showInteractStatus("Đã gỡ dấu cảm xúc.", false, 1800);
    }

    const res = await trackCardEvent("reaction", {
      reactionCode: code,
      reactionLabel: label,
      active: nextActive
    });
    if (!res.ok && !res.skipped) {
      showInteractStatus("Chưa lưu được lúc này, thử bấm lại nhé.", true, 3500);
    }
  });
}

function setReplyFormOpen(open) {
  if (!giftReplyFormEl || !giftReplyToggleBtn || !giftReplyToggleWrapEl) return;
  giftReplyFormEl.hidden = !open;
  giftReplyToggleWrapEl.hidden = open;
  giftReplyToggleBtn.setAttribute("aria-expanded", String(open));
  if (open && giftReplyInputEl) {
    gsap.fromTo(
      giftReplyFormEl,
      { opacity: 0, y: -4 },
      { opacity: 1, y: 0, duration: 0.24, ease: "power2.out" }
    );
    setTimeout(() => giftReplyInputEl.focus(), 40);
  }
}

if (giftReplyToggleBtn) {
  giftReplyToggleBtn.addEventListener("click", () => setReplyFormOpen(true));
}

if (giftReplyCancelBtn) {
  giftReplyCancelBtn.addEventListener("click", () => setReplyFormOpen(false));
}

if (giftReplyInputEl && giftReplyFormEl) {
  giftReplyInputEl.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      if (typeof giftReplyFormEl.requestSubmit === "function") {
        giftReplyFormEl.requestSubmit();
      }
    }
  });
}

if (giftReplyFormEl && giftReplyInputEl && giftReplySubmitBtn) {
  let isSubmittingReply = false;
  giftReplyFormEl.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmittingReply) return;

    const msg = giftReplyInputEl.value.trim();
    if (!msg) {
      showInteractStatus("Viết đôi chữ trước khi gửi nhé.", true, 2600);
      giftReplyInputEl.focus();
      return;
    }

    isSubmittingReply = true;
    giftReplySubmitBtn.disabled = true;
    giftReplySubmitBtn.textContent = "Đang gửi...";

    const res = await trackCardEvent("reply", { message: msg });

    isSubmittingReply = false;
    giftReplySubmitBtn.disabled = false;
    giftReplySubmitBtn.textContent = "Gửi thư";

    if (res.ok) {
      giftReplyInputEl.value = "";
      setReplyFormOpen(false);
      if (giftReplyToggleTextEl) {
        giftReplyToggleTextEl.textContent = "Viết thêm lời nhắn...";
      }
      spawnReactionFloat(giftCard, "✦");
      const pos = getGiftMouthCoords();
      launchGiftFountain(pos.x, pos.y, true);
      showInteractStatus("Đã gửi lời nhắn của bạn đi rồi.", false, 6000);
    } else {
      showInteractStatus("Chưa gửi được lúc này, thử lại nhé.", true, 4000);
    }
  });
}

// Hiệu ứng xuất hiện hộp quà 3D khi scroll xuống Màn 2
const initialClosedY = getClosedGiftOffsetY();
if (giftSectionEl && "IntersectionObserver" in window) {
  let giftRevealed = false;
  gsap.set(giftBoxWrap, { opacity: 0, y: initialClosedY + 30, scale: 0.92 });

  const giftObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !giftRevealed) {
          giftRevealed = true;
          const targetY = getClosedGiftOffsetY();
          gsap.to(giftBoxWrap, {
            opacity: 1,
            y: targetY,
            scale: 1,
            duration: 0.95,
            ease: "back.out(1.4)",
            onComplete: () => {
              if (giftState === "closed") startGiftIdleWiggle();
            }
          });
          giftObserver.disconnect();
        }
      });
    },
    { threshold: 0.35 }
  );

  giftObserver.observe(giftSectionEl);
} else {
  gsap.set(giftBoxWrap, { y: initialClosedY });
  startGiftIdleWiggle();
}

// =========================================================================
// Bầu trời sao + Tuyết rơi + Sao băng (nền cố định, không lắc theo chuột)
// =========================================================================
const skyCanvas = document.getElementById("skyCanvas");
const skyCtx = skyCanvas ? skyCanvas.getContext("2d") : null;

if (skyCanvas && skyCtx) {
  let skyW = window.innerWidth;
  let skyH = window.innerHeight;
  let lastSkyTime = performance.now();

  const bgStars = [];
  const snowFlakes = [];
  const shootingStars = [];
  const treeSparkleStars = [];
  const treeFallingStars = [];
  const treeConeBounds = { cx: skyW * 0.5, apexY: skyH * 0.16, height: skyH * 0.44, maxR: Math.min(skyW * 0.24, 180) };
  const pageStartTime = performance.now();

  function updateTreeConeScreenBounds() {
    if (!mainSVG) return;
    const ctm = mainSVG.getScreenCTM();
    if (!ctm) return;
    const toScreen = (x, y) => {
      const pt = mainSVG.createSVGPoint();
      pt.x = x;
      pt.y = y;
      return pt.matrixTransform(ctm);
    };
    const apex = toScreen(408, 92);
    const baseL = toScreen(224, 480);
    const baseR = toScreen(592, 480);
    if (baseR.x > baseL.x && baseL.y > apex.y) {
      treeConeBounds.cx = apex.x;
      treeConeBounds.apexY = apex.y;
      treeConeBounds.height = baseL.y - apex.y;
      treeConeBounds.maxR = (baseR.x - baseL.x) * 0.5;
    }
  }

  requestAnimationFrame(updateTreeConeScreenBounds);
  setTimeout(updateTreeConeScreenBounds, 650);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateTreeConeScreenBounds);
  }

  function createTreeFallingStar(randomProgress = false) {
    // 0: sao lóe 6 tia quang học | 1: đốm sáng bokeh tuyết mờ mịn | 2: sao pha lê 8 cánh mờ ảo | 3: bông tuyết băng tí hon phát sáng
    const roll = Math.random();
    const kind = roll < 0.36 ? 0 : roll < 0.72 ? 1 : roll < 0.88 ? 2 : 3;
    return {
      u: randomProgress ? Math.random() : Math.random() * 0.06,
      speed: 0.11 + Math.random() * 0.1,
      angle: Math.random() * Math.PI * 2,
      angSpeed: (Math.random() < 0.5 ? 1 : -1) * (0.4 + Math.random() * 0.8),
      radialSpread: 0.72 + Math.random() * 0.56,
      size: kind === 1 ? 3.2 + Math.random() * 4.8 : 4.2 + Math.random() * 5.8,
      kind,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() < 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.55),
      tintIdx: Math.floor(Math.random() * 3),
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleSpeed: 2.2 + Math.random() * 3.4
    };
  }

  // Tạo sprite sao quang học & bokeh mờ blur thực tế 1 lần duy nhất (0 tốn CPU/GPU blur mỗi frame!)
  function buildOpticalFlareSprite(rays, tintRGB, haloRGB) {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const mid = size * 0.5;

    // 1. Vầng hào quang Gaussian mờ rộng đa tầng (tỏa sáng mềm, không bao giờ có viền tròn cứng!)
    const outer = ctx.createRadialGradient(mid, mid, 0, mid, mid, 60);
    outer.addColorStop(0, "rgba(255, 255, 255, 0.92)");
    outer.addColorStop(0.14, `rgba(${tintRGB}, 0.52)`);
    outer.addColorStop(0.36, `rgba(${haloRGB}, 0.22)`);
    outer.addColorStop(0.64, `rgba(${haloRGB}, 0.07)`);
    outer.addColorStop(0.86, `rgba(${haloRGB}, 0.015)`);
    outer.addColorStop(1, `rgba(${haloRGB}, 0)`);
    ctx.fillStyle = outer;
    ctx.fillRect(0, 0, size, size);

    if (rays > 0) {
      const drawTaperedRays = (blurPx, rayAlpha, widthScale) => {
        ctx.save();
        ctx.translate(mid, mid);
        if (blurPx > 0 && "filter" in ctx) {
          ctx.filter = `blur(${blurPx}px)`;
        }
        for (let i = 0; i < rays; i++) {
          const isMain = rays === 6 ? i % 2 === 0 : i % 2 === 0;
          const ang = (i * Math.PI * 2) / rays + (rays === 6 ? Math.PI / 6 : 0);
          const len = (isMain ? 54 : 36) * (rays === 6 ? 0.94 : 1);
          const baseW = (isMain ? 2.1 : 1.35) * widthScale;

          ctx.save();
          ctx.rotate(ang);
          const rg = ctx.createLinearGradient(0, 0, len, 0);
          rg.addColorStop(0, `rgba(255, 255, 255, ${rayAlpha})`);
          rg.addColorStop(0.28, `rgba(${tintRGB}, ${(rayAlpha * 0.62).toFixed(3)})`);
          rg.addColorStop(0.68, `rgba(${haloRGB}, ${(rayAlpha * 0.16).toFixed(3)})`);
          rg.addColorStop(1, `rgba(${haloRGB}, 0)`);
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(0, -baseW);
          ctx.quadraticCurveTo(len * 0.22, -baseW * 0.26, len, 0);
          ctx.quadraticCurveTo(len * 0.22, baseW * 0.26, 0, baseW);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      };

      // Lớp tia blur tỏa quang học mềm + lớp tia mảnh sắc nét vót nhọn về 0px ở đầu
      drawTaperedRays(3.6, 0.58, 1.55);
      drawTaperedRays(0.8, 0.92, 0.92);
    }

    // Tâm điểm trắng chói tự nhiên hòa mượt vào quầng sáng
    const core = ctx.createRadialGradient(mid, mid, 0, mid, mid, 13);
    core.addColorStop(0, "rgba(255, 255, 255, 1)");
    core.addColorStop(0.35, "rgba(255, 255, 255, 0.78)");
    core.addColorStop(0.75, `rgba(${tintRGB}, 0.2)`);
    core.addColorStop(1, `rgba(${tintRGB}, 0)`);
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(mid, mid, 13, 0, Math.PI * 2);
    ctx.fill();

    return c;
  }

  const opticalStarSprites = [
    buildOpticalFlareSprite(6, "230, 248, 255", "126, 206, 255"),
    buildOpticalFlareSprite(6, "244, 236, 255", "182, 168, 255"),
    buildOpticalFlareSprite(8, "222, 246, 255", "110, 198, 255")
  ];
  const opticalBokehSprites = [
    buildOpticalFlareSprite(0, "232, 248, 255", "134, 210, 255"),
    buildOpticalFlareSprite(0, "248, 242, 255", "190, 182, 255"),
    buildOpticalFlareSprite(0, "255, 252, 244", "174, 224, 255")
  ];

  function drawCanvasCrystalStar(ctx, x, y, r, alpha, kind = 0, tintIdx = 0, rot = 0) {
    if (alpha <= 0.015 || r <= 0.6) return;
    let sprite;
    let drawSize;
    if (kind === 1) {
      sprite = opticalBokehSprites[tintIdx % opticalBokehSprites.length];
      drawSize = r * 4.4;
    } else if (kind === 3) {
      sprite = tintIdx % 2 === 0 ? crystalSnowSpriteSoft : crystalSnowSprite;
      drawSize = r * 3.8;
    } else {
      const idx = kind === 2 ? 2 : tintIdx % 2;
      sprite = opticalStarSprites[idx];
      drawSize = r * 5.1;
    }
    ctx.globalAlpha = Math.min(1, alpha);
    if (rot !== 0 && (kind === 3 || kind === 0)) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.drawImage(sprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      ctx.restore();
    } else {
      ctx.drawImage(sprite, x - drawSize * 0.5, y - drawSize * 0.5, drawSize, drawSize);
    }
  }

  let globeSwirlEnergy = 0;
  let lastShakeTime = 0;

  function initSkyEntities() {
    updateTreeConeScreenBounds();

    bgStars.length = 0;
    const starCount = isLowPowerDevice ? 22 : 52;
    for (let i = 0; i < starCount; i++) {
      bgStars.push({
        x: Math.random() * skyW,
        y: Math.random() * skyH * 0.68,
        r: 0.6 + Math.random() * 1.4,
        baseAlpha: 0.2 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 2.2,
        depth: 0.25 + Math.random() * 0.35
      });
    }

    snowFlakes.length = 0;
    const baseFlakeCount = isLowPowerDevice ? 36 : 70;
    const extraPage1Flakes = isLowPowerDevice ? 38 : 82; // Bông tuyết bổ sung riêng cho Màn 1 thêm dày dặn, thơ mộng
    for (let i = 0; i < baseFlakeCount + extraPage1Flakes; i++) {
      const flake = createFlake(true, false, i >= baseFlakeCount);
      snowFlakes.push(flake);
    }

    // Sao pha lê quang học & đốm bokeh lấp lánh mờ ảo trên tán cây thông (vẽ sprite blur dựng sẵn siêu mượt 60fps!)
    treeSparkleStars.length = 0;
    const sparkleCount = isLowPowerDevice ? 26 : 64;
    for (let i = 0; i < sparkleCount; i++) {
      const u = Math.pow(Math.random(), 1.32);
      const lateral = (Math.random() - 0.5) * 2.02;
      const roll = Math.random();
      const kind = roll < 0.42 ? 0 : roll < 0.78 ? 1 : 2;
      treeSparkleStars.push({
        u,
        lateral,
        size: (kind === 1 ? 3.8 + Math.random() * 5.8 : 4.2 + Math.random() * 6.8) * (1 - u * 0.2),
        kind,
        tintIdx: i % 3,
        rot: Math.random() * Math.PI,
        phase: Math.random() * Math.PI * 2,
        speed: 1.8 + Math.random() * 3.2
      });
    }

    // Mưa sao lấp lánh & tinh thể băng rơi bao quanh cây thông từ đỉnh xuống chân cây
    treeFallingStars.length = 0;
    const fallCount = isLowPowerDevice ? 20 : 48;
    for (let i = 0; i < fallCount; i++) {
      treeFallingStars.push(createTreeFallingStar(true));
    }
  }

  // Sprite tuyết độ phân giải cao (96x96 & 64x64) có hào quang blur quang học thực sự & nhánh băng mảnh trong suốt
  const softSnowSprite = document.createElement("canvas");
  softSnowSprite.width = 64;
  softSnowSprite.height = 64;
  {
    const sCtx = softSnowSprite.getContext("2d");
    const g = sCtx.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    g.addColorStop(0.18, "rgba(244, 251, 255, 0.82)");
    g.addColorStop(0.42, "rgba(208, 236, 255, 0.34)");
    g.addColorStop(0.7, "rgba(162, 214, 255, 0.09)");
    g.addColorStop(1, "rgba(140, 204, 255, 0)");
    sCtx.fillStyle = g;
    sCtx.fillRect(0, 0, 64, 64);
  }

  function buildFrostedSnowSprite(variant, extraBlurPx = 0) {
    const size = 96;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const mid = size * 0.5;

    // 1. Vầng sương tỏa sáng mờ rộng đa tầng (Gaussian falloff mềm mại)
    const aura = ctx.createRadialGradient(mid, mid, 0, mid, mid, 46);
    aura.addColorStop(0, "rgba(255, 255, 255, 0.42)");
    aura.addColorStop(0.24, "rgba(210, 240, 255, 0.22)");
    aura.addColorStop(0.54, "rgba(156, 214, 255, 0.08)");
    aura.addColorStop(0.82, "rgba(130, 198, 255, 0.02)");
    aura.addColorStop(1, "rgba(130, 198, 255, 0)");
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, size, size);

    const drawCrystalGeometry = (blurPx, alphaMul, strokeScale) => {
      ctx.save();
      ctx.translate(mid, mid);
      if (blurPx > 0 && "filter" in ctx) {
        ctx.filter = `blur(${blurPx}px)`;
      }

      // Gradient trong mờ từ tâm trắng băng ra đầu nhánh xanh sương dịu
      const iceGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, 34);
      iceGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.95 * alphaMul).toFixed(3)})`);
      iceGrad.addColorStop(0.45, `rgba(232, 247, 255, ${(0.82 * alphaMul).toFixed(3)})`);
      iceGrad.addColorStop(0.82, `rgba(196, 232, 255, ${(0.56 * alphaMul).toFixed(3)})`);
      iceGrad.addColorStop(1, `rgba(176, 224, 255, ${(0.18 * alphaMul).toFixed(3)})`);

      ctx.strokeStyle = iceGrad;
      ctx.fillStyle = iceGrad;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      if (variant === "dendrite") {
        // Bông tuyết tinh thể 6 nhánh dương xỉ mảnh tinh tế như tuyết chụp cận cảnh
        for (let a = 0; a < 6; a++) {
          ctx.save();
          ctx.rotate((a * Math.PI) / 3);

          // Trục chính vót mảnh dần ra đầu mút
          ctx.beginPath();
          ctx.moveTo(-1.05 * strokeScale, -2);
          ctx.lineTo(-0.32 * strokeScale, -33.5);
          ctx.lineTo(0, -35.5);
          ctx.lineTo(0.32 * strokeScale, -33.5);
          ctx.lineTo(1.05 * strokeScale, -2);
          ctx.closePath();
          ctx.fill();

          // 3 tầng nhánh sương mảnh nghiêng 60 độ tự nhiên
          const pairs = [
            { y: -11.5, len: 8.5, w: 1.05 },
            { y: -19.5, len: 10.5, w: 0.95 },
            { y: -27.2, len: 6.2, w: 0.8 }
          ];
          for (let j = 0; j < pairs.length; j++) {
            const p = pairs[j];
            ctx.lineWidth = p.w * strokeScale;
            ctx.beginPath();
            ctx.moveTo(0, p.y);
            ctx.lineTo(-p.len * 0.866, p.y - p.len * 0.5);
            ctx.moveTo(0, p.y);
            ctx.lineTo(p.len * 0.866, p.y - p.len * 0.5);
            ctx.stroke();

            // Nhánh phụ cấp 2 siêu mảnh ở tầng giữa
            if (j === 1) {
              ctx.lineWidth = 0.65 * strokeScale;
              ctx.beginPath();
              ctx.moveTo(-4.6, p.y - 2.6);
              ctx.lineTo(-4.6, p.y - 6.6);
              ctx.moveTo(4.6, p.y - 2.6);
              ctx.lineTo(4.6, p.y - 6.6);
              ctx.stroke();
            }
          }
          ctx.restore();
        }
        // Tâm lục giác băng trong suốt
        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3 - Math.PI / 2;
          const px = Math.cos(ang) * 4.8;
          const py = Math.sin(ang) * 4.8;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = `rgba(235, 249, 255, ${(0.34 * alphaMul).toFixed(3)})`;
        ctx.fill();
        ctx.lineWidth = 0.9 * strokeScale;
        ctx.stroke();
      } else {
        // Bông tuyết đĩa lục giác pha lê trong mờ kèm tia kim cương siêu mảnh
        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3 - Math.PI / 2;
          const px = Math.cos(ang) * 12.5;
          const py = Math.sin(ang) * 12.5;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = `rgba(218, 243, 255, ${(0.22 * alphaMul).toFixed(3)})`;
        ctx.fill();
        ctx.lineWidth = 1.05 * strokeScale;
        ctx.stroke();

        // Vòng lục giác bên trong
        ctx.beginPath();
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3 - Math.PI / 2;
          const px = Math.cos(ang) * 6.2;
          const py = Math.sin(ang) * 6.2;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.lineWidth = 0.8 * strokeScale;
        ctx.stroke();

        for (let a = 0; a < 6; a++) {
          ctx.save();
          ctx.rotate((a * Math.PI) / 3);
          ctx.lineWidth = 1.1 * strokeScale;
          ctx.beginPath();
          ctx.moveTo(0, -6.2);
          ctx.lineTo(0, -33);
          ctx.stroke();

          // Nụ pha lê mềm ở đầu mỗi cánh
          ctx.beginPath();
          ctx.moveTo(0, -25.5);
          ctx.lineTo(-4.8, -28.6);
          ctx.lineTo(0, -34.2);
          ctx.lineTo(4.8, -28.6);
          ctx.closePath();
          ctx.fillStyle = `rgba(232, 248, 255, ${(0.36 * alphaMul).toFixed(3)})`;
          ctx.fill();
          ctx.lineWidth = 0.85 * strokeScale;
          ctx.stroke();

          ctx.lineWidth = 0.85 * strokeScale;
          ctx.beginPath();
          ctx.moveTo(-5.8, -20.5);
          ctx.lineTo(0, -16.8);
          ctx.lineTo(5.8, -20.5);
          ctx.stroke();
          ctx.restore();
        }
      }
      ctx.restore();
    };

    // Lớp tỏa sáng blur thật dưới cánh tuyết + lớp tinh thể mịn ở trên (có độ sâu trường ảnh khi extraBlurPx > 0)
    drawCrystalGeometry(3.4 + extraBlurPx, 0.56, 1.45);
    drawCrystalGeometry(0.45 + extraBlurPx, 0.92, 0.98);

    // Điểm phản quang trắng dịu ở tâm tinh thể
    const core = ctx.createRadialGradient(mid, mid, 0, mid, mid, 7);
    core.addColorStop(0, "rgba(255, 255, 255, 0.88)");
    core.addColorStop(0.5, "rgba(220, 244, 255, 0.25)");
    core.addColorStop(1, "rgba(220, 244, 255, 0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(mid, mid, 7, 0, Math.PI * 2);
    ctx.fill();

    return c;
  }

  const crystalSnowSprite = buildFrostedSnowSprite("dendrite", 0);
  const crystalSnowSpriteAlt = buildFrostedSnowSprite("plate", 0);
  const crystalSnowSpriteSoft = buildFrostedSnowSprite("dendrite", 1.7);

  function createFlake(randomY = false, burst = false, page1Only = false) {
    const depth = 0.35 + Math.random() * 0.95;
    const crystalChance = page1Only
      ? isLowPowerDevice
        ? 0.36
        : 0.44
      : isLowPowerDevice
        ? 0.24
        : 0.28;
    const isCrystal = !burst && Math.random() < crystalChance;
    return {
      x: Math.random() * skyW,
      y: randomY ? Math.random() * skyH : -14 - Math.random() * 34,
      r: isCrystal
        ? (5.0 + Math.random() * 5.8) * (0.62 + depth * 0.48)
        : (1.5 + Math.random() * 3.1) * depth,
      isCrystal,
      altCrystal: Math.random() < 0.46,
      page1Only,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() < 0.5 ? 1 : -1) * (0.28 + Math.random() * 0.65),
      vy: (isCrystal ? 16 + Math.random() * 24 : 20 + Math.random() * 36) * depth,
      vx: (Math.random() - 0.5) * 14,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.75 + Math.random() * 1.35,
      swayAmp: (isCrystal ? 12 + Math.random() * 18 : 8 + Math.random() * 14) * depth,
      opacity: isCrystal
        ? Math.min(0.94, (0.48 + Math.random() * 0.46) * depth)
        : Math.min(0.95, (0.34 + Math.random() * 0.58) * depth),
      depth,
      extraVx: burst ? (Math.random() - 0.5) * 260 : 0,
      extraVy: burst ? -80 - Math.random() * 220 : 0,
      temporary: burst,
      life: burst ? 4.2 + Math.random() * 2 : Infinity
    };
  }

  function resizeSkyCanvas() {
    const dpr = isLowPowerDevice ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    skyW = window.innerWidth;
    skyH = window.innerHeight;
    skyCanvas.width = Math.floor(skyW * dpr);
    skyCanvas.height = Math.floor(skyH * dpr);
    skyCanvas.style.width = skyW + "px";
    skyCanvas.style.height = skyH + "px";
    skyCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initSkyEntities();
  }

  resizeSkyCanvas();
  window.addEventListener("resize", resizeSkyCanvas);

  launchShootingStar = function (fromLeftBias = false) {
    const startFromLeft = fromLeftBias ? Math.random() < 0.7 : Math.random() < 0.5;
    const x = startFromLeft
      ? skyW * (0.05 + Math.random() * 0.45)
      : skyW * (0.5 + Math.random() * 0.45);
    const y = skyH * (0.04 + Math.random() * 0.24);
    const speed = 560 + Math.random() * 340;
    const angle = startFromLeft
      ? 0.24 + Math.random() * 0.3
      : Math.PI - (0.24 + Math.random() * 0.3);

    shootingStars.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      length: 95 + Math.random() * 85,
      age: 0,
      maxAge: 0.95 + Math.random() * 0.45,
      color: Math.random() < 0.5 ? "#FEE8C7" : "#D6F1FF"
    });
  };

  triggerSnowGlobeShake = function () {
    const now = performance.now();
    if (now - lastShakeTime < 2000) return;
    lastShakeTime = now;
    globeSwirlEnergy = 1;

    for (let i = 0; i < snowFlakes.length; i++) {
      const f = snowFlakes[i];
      const dx = f.x - skyW * 0.5;
      const dy = f.y - skyH * 0.5;
      const angle = Math.atan2(dy, dx) + Math.PI * 0.45;
      const power = 140 + Math.random() * 200;
      f.extraVx += Math.cos(angle) * power;
      f.extraVy += Math.sin(angle) * power - 140;
    }

    const extraCount = skyW <= 768 ? 48 : 72;
    for (let i = 0; i < extraCount; i++) {
      const flake = createFlake(true, true);
      flake.x = skyW * (0.15 + Math.random() * 0.7);
      flake.y = skyH * (0.2 + Math.random() * 0.65);
      snowFlakes.push(flake);
    }

    gsap.fromTo(
      ".mainSVG",
      { rotation: -2.2, transformOrigin: "50% 85%" },
      {
        rotation: 0,
        duration: 0.85,
        ease: "elastic.out(1.2, 0.32)",
        overwrite: "auto"
      }
    );
  };

  setInterval(() => {
    if (document.hidden) return;
    const chance = isChristmasNightMode ? 0.65 : 0.22;
    if (Math.random() < chance) {
      launchShootingStar();
    }
  }, 5500);

  function renderSky(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastSkyTime) / 1000));
    lastSkyTime = now;

    if (!document.hidden) {
      globeSwirlEnergy = Math.max(0, globeSwirlEnergy - dt * 0.35);

      skyCtx.clearRect(0, 0, skyW, skyH);

      skyCtx.fillStyle = "#F8F3E8";
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i];
        const twinkle =
          0.45 + 0.55 * Math.sin(now * 0.001 * s.speed + s.phase);
        skyCtx.globalAlpha = s.baseAlpha * twinkle;
        skyCtx.beginPath();
        skyCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        skyCtx.fill();
      }
      skyCtx.globalAlpha = 1;

      if (currentPage === 0) {
        // Hiệu ứng sao lấp lánh trên thân cây & dòng sao rơi xoay nhẹ bao quanh cây từ đỉnh xuống chân
        const elapsedSec = (now - pageStartTime) * 0.001;
        const treeRevealAlpha = Math.max(0, Math.min(1, (elapsedSec - 1.1) / 3.0));
        if (treeRevealAlpha > 0.01) {
          const { cx, apexY, height, maxR } = treeConeBounds;

          skyCtx.save();
          skyCtx.globalCompositeOperation = "lighter";

          // 1. Các tia sao quang học & đốm sáng bokeh nhấp nháy mờ ảo dọc tán cây thông
          for (let i = 0; i < treeSparkleStars.length; i++) {
            const st = treeSparkleStars[i];
            const wave = 0.5 + 0.5 * Math.sin(now * 0.001 * st.speed + st.phase);
            const flash = Math.pow(wave, 2.2);
            const alpha = (0.12 + flash * 0.82) * treeRevealAlpha;
            const coneR = 10 + st.u * maxR;
            const sx = cx + st.lateral * coneR;
            const sy = apexY + st.u * height;
            const r = st.size * (0.66 + flash * 0.48);
            drawCanvasCrystalStar(skyCtx, sx, sy, r, alpha, st.kind, st.tintIdx, st.rot);
          }

          // 2. Dòng sao quang học, bokeh & tinh thể tuyết rơi mềm mại bao quanh cây thông từ đỉnh xuống chân
          const showerAlpha = Math.max(0, Math.min(1, (elapsedSec - 1.8) / 2.2));
          if (showerAlpha > 0.01) {
            for (let i = 0; i < treeFallingStars.length; i++) {
              const fs = treeFallingStars[i];
              fs.u += fs.speed * dt;
              fs.angle += fs.angSpeed * dt;
              fs.rot += fs.rotSpeed * dt;

              if (fs.u > 1.08) {
                fs.u = 0;
                fs.angle = Math.random() * Math.PI * 2;
                fs.radialSpread = 0.74 + Math.random() * 0.56;
              }

              const fadeIn = Math.min(1, fs.u / 0.16);
              const fadeOut = fs.u > 0.76 ? Math.max(0, (1.08 - fs.u) / 0.32) : 1;
              const depthShade = 0.52 + 0.48 * Math.sin(fs.angle);
              const twinkle = 0.42 + 0.58 * Math.abs(Math.sin(now * 0.001 * fs.twinkleSpeed + fs.twinklePhase));
              const alpha = fadeIn * fadeOut * depthShade * twinkle * showerAlpha * 0.88;

              const shellR = (14 + fs.u * maxR * 1.18) * fs.radialSpread;
              const fx = cx + Math.cos(fs.angle) * shellR;
              const fy = apexY + fs.u * (height * 1.06) + Math.sin(fs.angle) * shellR * 0.14;
              const fr = fs.size * (0.64 + 0.42 * depthShade);
              drawCanvasCrystalStar(skyCtx, fx, fy, fr, alpha, fs.kind, fs.tintIdx, fs.rot);
            }
          }

          skyCtx.restore();
        }
      }

      skyCtx.save();
      skyCtx.globalCompositeOperation = "lighter";
      skyCtx.lineCap = "round";
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.age += dt;
        if (st.age >= st.maxAge) {
          shootingStars.splice(i, 1);
          continue;
        }
        st.x += st.vx * dt;
        st.y += st.vy * dt;

        const life = 1 - st.age / st.maxAge;
        const fade = Math.min(1, st.age * 7) * life;
        const speed = Math.hypot(st.vx, st.vy) || 1;
        const tailX = st.x - (st.vx / speed) * st.length * life;
        const tailY = st.y - (st.vy / speed) * st.length * life;

        const grad = skyCtx.createLinearGradient(st.x, st.y, tailX, tailY);
        grad.addColorStop(0, `rgba(255, 255, 255, ${(fade * 0.95).toFixed(3)})`);
        grad.addColorStop(0.28, `rgba(254, 232, 199, ${(fade * 0.65).toFixed(3)})`);
        grad.addColorStop(1, "rgba(254, 232, 199, 0)");

        skyCtx.strokeStyle = grad;
        skyCtx.lineWidth = 2.4 * life + 0.6;
        skyCtx.beginPath();
        skyCtx.moveTo(st.x, st.y);
        skyCtx.lineTo(tailX, tailY);
        skyCtx.stroke();

        skyCtx.fillStyle = `rgba(255, 255, 255, ${fade.toFixed(3)})`;
        skyCtx.beginPath();
        skyCtx.arc(st.x, st.y, 2.2 * life + 0.6, 0, Math.PI * 2);
        skyCtx.fill();
      }
      skyCtx.restore();

      const swirlDrag = Math.pow(0.955, dt * 60);
      for (let i = snowFlakes.length - 1; i >= 0; i--) {
        const f = snowFlakes[i];
        if (f.page1Only && currentPage !== 0) continue;

        if (f.temporary) {
          f.life -= dt;
          if (f.life <= 0) {
            snowFlakes.splice(i, 1);
            continue;
          }
        }

        f.swayPhase += f.swaySpeed * dt;
        f.extraVx *= swirlDrag;
        f.extraVy *= swirlDrag;

        if (globeSwirlEnergy > 0.05) {
          const dx = f.x - skyW * 0.5;
          const dy = f.y - skyH * 0.5;
          const dist = Math.hypot(dx, dy) || 1;
          f.extraVx += (-dy / dist) * 140 * globeSwirlEnergy * dt;
          f.extraVy += (dx / dist) * 65 * globeSwirlEnergy * dt;
        }

        const sway = Math.sin(f.swayPhase) * f.swayAmp;
        f.x += (f.vx + sway + f.extraVx) * dt;
        f.y += (f.vy + f.extraVy) * dt;

        if (f.y > skyH + 18) {
          if (f.temporary) {
            snowFlakes.splice(i, 1);
            continue;
          }
          f.y = -16;
          f.x = Math.random() * skyW;
        }
        if (f.x < -20) f.x = skyW + 18;
        if (f.x > skyW + 20) f.x = -18;

        const drawX = f.x;
        const drawY = f.y;
        const alpha = f.temporary ? f.opacity * Math.min(1, f.life / 1.2) : f.opacity;

        skyCtx.globalAlpha = alpha;
        if (f.isCrystal) {
          f.rot += f.rotSpeed * dt;
          const size = f.r * 3.1;
          // Tạo chiều sâu trường ảnh tự nhiên: bông tuyết ở lớp quá gần hoặc quá xa dùng sprite mờ nhẹ
          const sprite =
            f.depth < 0.62 || f.depth > 1.14
              ? crystalSnowSpriteSoft
              : f.altCrystal
                ? crystalSnowSpriteAlt
                : crystalSnowSprite;
          skyCtx.save();
          skyCtx.translate(drawX, drawY);
          skyCtx.rotate(f.rot);
          skyCtx.drawImage(sprite, -size * 0.5, -size * 0.5, size, size);
          skyCtx.restore();
        } else {
          const size = f.r * 3.8;
          skyCtx.drawImage(softSnowSprite, drawX - size * 0.5, drawY - size * 0.5, size, size);
        }
      }
      skyCtx.globalAlpha = 1;
    }

    requestAnimationFrame(renderSky);
  }

  requestAnimationFrame(renderSky);

  let mobileSensorsBound = false;
  let lastAccel = null;

  function attachMobileSensorListeners() {
    if (mobileSensorsBound) return;
    mobileSensorsBound = true;

    window.addEventListener("devicemotion", (event) => {
      const acc = event.accelerationIncludingGravity || event.acceleration;
      if (!acc || typeof acc.x !== "number") return;

      if (lastAccel) {
        const delta =
          Math.abs(acc.x - lastAccel.x) +
          Math.abs(acc.y - lastAccel.y) +
          Math.abs(acc.z - lastAccel.z);
        if (delta > 23) {
          triggerSnowGlobeShake();
        }
      }
      lastAccel = { x: acc.x, y: acc.y, z: acc.z };
    });
  }

  requestMobileSensorsIfNeeded = function () {
    if (mobileSensorsBound) return;

    const needMotionPerm =
      typeof DeviceMotionEvent !== "undefined" &&
      typeof DeviceMotionEvent.requestPermission === "function";

    if (!needMotionPerm) {
      attachMobileSensorListeners();
      return;
    }

    DeviceMotionEvent.requestPermission()
      .catch(() => {})
      .finally(() => {
        attachMobileSensorListeners();
      });
  };

  if (
    typeof DeviceMotionEvent !== "undefined" &&
    typeof DeviceMotionEvent.requestPermission !== "function"
  ) {
    attachMobileSensorListeners();
  }

  window.addEventListener("keydown", (event) => {
    if (document.documentElement.classList.contains("is-decor-open")) return;
    const tag = event.target && event.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (
      (event.key === "s" || event.key === "S") &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      triggerSnowGlobeShake();
    }
  });
}

// =========================================================================
// Đường line sương băng & các loại bông tuyết pha lê trắng băng + Hiệu ứng mở quà
// =========================================================================
const trailCanvas = document.getElementById("magicTrail");
const trailCtx = trailCanvas ? trailCanvas.getContext("2d") : null;

if (trailCanvas && trailCtx) {
  const trailColors = [
    "#FFFFFF",
    "#F6FCFF",
    "#E6F7FF",
    "#D0F0FF",
    "#B6E6FF"
  ];
  const giftBurstColors = [
    "#FEE8C7",
    "#FFD97D",
    "#FFFFFF",
    "#E8F6F8",
    "#ACE8F8",
    "#D95362",
    "#5DBA72"
  ];

  // Tạo sẵn 5 sprite bông tuyết trắng băng sắc nét (64x64) đúng 1 lần -> vẽ 60fps siêu nhẹ & đa dạng!
  function createIcyFlakeSprite(variant) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");
    const cx = 32;
    const cy = 32;

    // Hào quang xanh băng lạnh bao quanh bông tuyết
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, 29);
    halo.addColorStop(0, "rgba(255, 255, 255, 0.55)");
    halo.addColorStop(0.32, "rgba(196, 238, 255, 0.24)");
    halo.addColorStop(0.72, "rgba(120, 204, 255, 0.08)");
    halo.addColorStop(1, "rgba(120, 204, 255, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 64, 64);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (variant === "flakeDendrite") {
      // Loại 1: Bông tuyết dương xỉ 6 nhánh cổ điển với 2 tầng rẽ nhánh sắc nét
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -24);
        ctx.stroke();

        ctx.strokeStyle = "#E8F8FF";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-6.2, -18.5);
        ctx.lineTo(0, -13.5);
        ctx.lineTo(6.2, -18.5);
        ctx.moveTo(-4.5, -11.5);
        ctx.lineTo(0, -7.8);
        ctx.lineTo(4.5, -11.5);
        ctx.moveTo(-2.6, -22.2);
        ctx.lineTo(0, -19.8);
        ctx.lineTo(2.6, -22.2);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === "flakeStellar") {
      // Loại 2: Bông tuyết lục giác pha lê có lõi băng mờ hình lục giác ở giữa
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 2;
        const px = Math.cos(a) * 9.5;
        const py = Math.sin(a) * 9.5;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(214, 244, 255, 0.36)";
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(0, -9.5);
        ctx.lineTo(0, -23.5);
        ctx.stroke();

        // Đầu mũi tên pha lê ở chóp nhánh
        ctx.fillStyle = "#F2FBFF";
        ctx.beginPath();
        ctx.moveTo(0, -25.5);
        ctx.lineTo(3.0, -20.5);
        ctx.lineTo(0, -17.5);
        ctx.lineTo(-3.0, -20.5);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = "#D4F2FF";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(-4.4, -15.5);
        ctx.lineTo(0, -12.5);
        ctx.lineTo(4.4, -15.5);
        ctx.stroke();
        ctx.restore();
      }
    } else if (variant === "flakeEightStar") {
      // Loại 3: Hoa băng 8 cánh Bắc Cực (4 tia chính dài + 4 tia chéo thanh mảnh)
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 4);
        const isMain = i % 2 === 0;
        const len = isMain ? 24 : 16.5;
        ctx.strokeStyle = isMain ? "#FFFFFF" : "#D6F2FF";
        ctx.lineWidth = isMain ? 2.0 : 1.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -len);
        ctx.stroke();

        if (isMain) {
          ctx.lineWidth = 1.45;
          ctx.beginPath();
          ctx.moveTo(-4.8, -17);
          ctx.lineTo(0, -13);
          ctx.lineTo(4.8, -17);
          ctx.stroke();
        } else {
          ctx.fillStyle = "#FFFFFF";
          ctx.beginPath();
          ctx.arc(0, -len, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (variant === "flakeLace") {
      // Loại 4: Bông tuyết cánh hoa ren 6 cánh đầu chẽ chữ Y & chấm băng giữa kẽ
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1.65;
        ctx.beginPath();
        ctx.moveTo(0, -3);
        ctx.lineTo(3.2, -10.5);
        ctx.lineTo(0, -18.5);
        ctx.lineTo(-3.2, -10.5);
        ctx.closePath();
        ctx.fillStyle = "rgba(230, 248, 255, 0.34)";
        ctx.fill();
        ctx.stroke();

        // Đầu chẽ chữ Y tinh tế
        ctx.beginPath();
        ctx.moveTo(0, -18.5);
        ctx.lineTo(-3.8, -23.5);
        ctx.moveTo(0, -18.5);
        ctx.lineTo(3.8, -23.5);
        ctx.moveTo(0, -18.5);
        ctx.lineTo(0, -24.5);
        ctx.stroke();

        // Hạt sương băng nhỏ giữa 2 cánh
        ctx.rotate(Math.PI / 6);
        ctx.fillStyle = "#D8F4FF";
        ctx.beginPath();
        ctx.arc(0, -11.5, 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    } else {
      // Loại 5: Tinh thể tuyết băng nhỏ lấp lánh (bụi kim cương băng)
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.8;
      for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -14.5);
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
    return c;
  }

  const icyFlakeSprites = {
    flakeDendrite: null,
    flakeStellar: null,
    flakeEightStar: null,
    flakeLace: null,
    flakeCrystalDot: null
  };

  function getIcyFlakeSprite(shape) {
    if (!(shape in icyFlakeSprites)) return null;
    if (!icyFlakeSprites[shape]) {
      icyFlakeSprites[shape] = createIcyFlakeSprite(shape);
    }
    return icyFlakeSprites[shape];
  }

  // Tạo dần 5 sprite bông tuyết lúc trình duyệt rảnh để giảm tải CPU ở giây đầu tiên mở trang
  const warmIcyFlakeSprites = () => {
    Object.keys(icyFlakeSprites).forEach((key) => {
      if (!icyFlakeSprites[key]) {
        icyFlakeSprites[key] = createIcyFlakeSprite(key);
      }
    });
  };
  if (typeof requestIdleCallback === "function") {
    requestIdleCallback(warmIcyFlakeSprites, { timeout: 2200 });
  } else {
    setTimeout(warmIcyFlakeSprites, 1200);
  }

  const MAX_TRAIL_PARTICLES = isLowPowerDevice ? 140 : 280;
  const strokes = [];
  const trailParticles = [];
  const shockwaves = [];

  let canvasWidth = window.innerWidth;
  let canvasHeight = window.innerHeight;
  let trailRafId = null;
  let lastFrameTime = performance.now();

  let currentStroke = null;
  let isPointerDown = false;
  let activePointerId = null;
  let dragDistance = 0;
  let suppressResetTimer = null;
  let holdEmitTimer = null;
  let lastPointerPos = null;
  let lastMoveTime = 0;

  const tipOrb = {
    x: 0,
    y: 0,
    radius: 20,
    alpha: 0,
    pressed: false,
    lastMoved: 0
  };

  function resizeTrailCanvas() {
    const dpr = isLowPowerDevice ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    canvasWidth = window.innerWidth;
    canvasHeight = window.innerHeight;
    trailCanvas.width = Math.floor(canvasWidth * dpr);
    trailCanvas.height = Math.floor(canvasHeight * dpr);
    trailCanvas.style.width = canvasWidth + "px";
    trailCanvas.style.height = canvasHeight + "px";
    trailCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeTrailCanvas();
  window.addEventListener("resize", resizeTrailCanvas);

  function pickTrailShape() {
    const r = Math.random();
    if (r < 0.28) return "flakeDendrite";
    if (r < 0.50) return "flakeStellar";
    if (r < 0.68) return "flakeEightStar";
    if (r < 0.84) return "flakeLace";
    return "flakeCrystalDot";
  }

  function spawnTrailParticle(x, y, pressed, dirX = 0, dirY = 0, custom = null) {
    if (trailParticles.length >= MAX_TRAIL_PARTICLES) {
      trailParticles.shift();
    }

    const shape = custom?.shape || pickTrailShape();
    const isIcyFlake = shape in icyFlakeSprites;
    const angle = custom?.angle ?? Math.random() * Math.PI * 2;
    const speed =
      custom?.speed ??
      (isIcyFlake
        ? pressed
          ? 12 + Math.random() * 40
          : 6 + Math.random() * 24
        : pressed
          ? 18 + Math.random() * 64
          : 10 + Math.random() * 38);
    const jitter = custom?.jitter ?? (pressed ? 8 : 5);
    const palette = custom?.colors || trailColors;

    trailParticles.push({
      x: x + (Math.random() - 0.5) * jitter,
      y: y + (Math.random() - 0.5) * jitter,
      vx: Math.cos(angle) * speed + dirX * (isIcyFlake ? 8 : 14),
      vy: Math.sin(angle) * speed + dirY * (isIcyFlake ? 8 : 14) - (custom?.lift ?? (isIcyFlake ? 4 : pressed ? 12 : 6)),
      gravity: custom?.gravity ?? (isIcyFlake ? 12 + Math.random() * 22 : 16 + Math.random() * 44),
      swayAmp: isIcyFlake ? 8 + Math.random() * 14 : 0,
      swaySpeed: isIcyFlake ? 2.2 + Math.random() * 2.4 : 0,
      size:
        custom?.size ??
        (isIcyFlake
          ? shape === "flakeCrystalDot"
            ? (pressed ? 5.5 : 4.2) + Math.random() * 4.5
            : (pressed ? 8.5 : 6.4) + Math.random() * (pressed ? 8.0 : 6.2)
          : (pressed ? 3.8 : 2.8) + Math.random() * (pressed ? 5.6 : 4.2)),
      rotation: Math.random() * Math.PI * 2,
      vr: isIcyFlake ? (Math.random() - 0.5) * 2.8 : (Math.random() - 0.5) * 6.5,
      color: palette[Math.floor(Math.random() * palette.length)],
      shape,
      age: 0,
      maxAge:
        custom?.maxAge ??
        (isIcyFlake
          ? (pressed ? 1.15 : 0.9) + Math.random() * (pressed ? 1.15 : 0.9)
          : (pressed ? 0.95 : 0.75) + Math.random() * (pressed ? 1.25 : 0.95)),
      flickerPhase: Math.random() * Math.PI * 2,
      flickerSpeed: isIcyFlake ? 5 + Math.random() * 7 : 14 + Math.random() * 18,
      flipSpeed: custom?.flipSpeed ?? 0,
      bokeh: Boolean(custom?.bokeh)
    });
  }

  emitSleighSpark = function (x, y, burst = false) {
    const isIcy = Math.random() < 0.28;
    spawnTrailParticle(x, y, burst, 0, 0, {
      speed: burst ? 38 + Math.random() * 105 : 10 + Math.random() * 32,
      jitter: burst ? 10 : 6,
      lift: burst ? 26 : 5,
      gravity: isIcy ? 24 : burst ? 70 : 22,
      size: isIcy
        ? 5.5 + Math.random() * 4.5
        : burst
          ? 4.2 + Math.random() * 4.4
          : 2.6 + Math.random() * 3.4,
      colors: burst ? giftBurstColors : starBurstColors,
      shape: isIcy ? pickTrailShape() : Math.random() < 0.7 ? "star" : "cross",
      maxAge: burst ? 0.95 + Math.random() * 0.7 : 0.7 + Math.random() * 0.55
    });
    ensureTrailLoop();
  };

  // Bộ hiệu ứng giàu chi tiết dành riêng cho hộp quà rơi (lúc phóng khỏi túi, trên đường rơi & lúc chạm đất)
  emitGiftDropEffect = function (x, y, phase) {
    if (phase === "launch") {
      addShockwave(x, y, 115, "#FFF4D6", 0.65);
      addShockwave(x, y, 75, "#CFEFFF", 0.5);
      const count = isLowPowerDevice ? 16 : 28;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const r = Math.random();
        const shape = r < 0.36 ? "star" : r < 0.68 ? pickTrailShape() : r < 0.86 ? "ribbon" : "circ";
        spawnTrailParticle(x, y, true, 0, 0, {
          angle,
          speed: 55 + Math.random() * 135,
          jitter: 10,
          lift: 20,
          gravity: shape in icyFlakeSprites ? 24 : shape === "ribbon" ? 85 : 68,
          size: shape in icyFlakeSprites ? 7 + Math.random() * 6 : shape === "ribbon" ? 6 + Math.random() * 4 : 4.2 + Math.random() * 4.8,
          colors: giftBurstColors,
          shape,
          flipSpeed: shape === "ribbon" ? 7 + Math.random() * 7 : 0,
          bokeh: shape === "circ",
          maxAge: 1.0 + Math.random() * 0.75
        });
      }
      ensureTrailLoop();
      return;
    }

    if (phase === "fall") {
      const burstCount = isLowPowerDevice ? 2 : 3;
      for (let i = 0; i < burstCount; i++) {
        const r = Math.random();
        const shape =
          r < 0.36
            ? pickTrailShape()
            : r < 0.66
              ? "star"
              : r < 0.84
                ? "ribbon"
                : r < 0.94
                  ? "cross"
                  : "circ";
        spawnTrailParticle(x + (Math.random() - 0.5) * 34, y - 12 + (Math.random() - 0.5) * 14, true, 0, 0, {
          angle: -Math.PI * 0.5 + (Math.random() - 0.5) * 1.15,
          speed: 22 + Math.random() * 72,
          jitter: 10,
          lift: 18,
          gravity: shape in icyFlakeSprites ? 16 : shape === "ribbon" ? 56 : 36,
          size:
            shape in icyFlakeSprites
              ? 6.2 + Math.random() * 5.8
              : shape === "ribbon"
                ? 5.2 + Math.random() * 3.8
                : 3.4 + Math.random() * 4.4,
          colors: r < 0.7 ? starBurstColors : giftBurstColors,
          shape,
          flipSpeed: shape === "ribbon" ? 6 + Math.random() * 8 : 0,
          bokeh: shape === "circ",
          maxAge: 0.85 + Math.random() * 0.75
        });
      }
      ensureTrailLoop();
      return;
    }

    if (phase === "land") {
      addShockwave(x, y, isLowPowerDevice ? 140 : 195, "#FFF3CC", 0.75);
      setTimeout(() => addShockwave(x, y, isLowPowerDevice ? 185 : 260, "#BCE8FF", 0.9), 90);

      const count = isLowPowerDevice ? 30 : 54;
      for (let i = 0; i < count; i++) {
        const spread = -Math.PI * 0.5 + (Math.random() - 0.5) * 2.15;
        const speed = 90 + Math.random() * 235;
        const r = Math.random();
        const shape =
          r < 0.34
            ? "star"
            : r < 0.64
              ? pickTrailShape()
              : r < 0.82
                ? "ribbon"
                : r < 0.92
                  ? "cross"
                  : "circ";
        spawnTrailParticle(x + (Math.random() - 0.5) * 30, y, true, 0, 0, {
          angle: spread,
          speed,
          jitter: 12,
          lift: 32,
          gravity: shape in icyFlakeSprites ? 38 : shape === "ribbon" ? 95 : 115,
          size:
            shape in icyFlakeSprites
              ? 7.5 + Math.random() * 6.5
              : shape === "ribbon"
                ? 6.2 + Math.random() * 4.5
                : 4.5 + Math.random() * 5.2,
          colors: giftBurstColors,
          shape,
          flipSpeed: shape === "ribbon" ? 7 + Math.random() * 8 : 0,
          bokeh: shape === "circ",
          maxAge: 1.25 + Math.random() * 0.95
        });
      }
      ensureTrailLoop();
    }
  };

  launchFirework = function (x, y) {
    const palettes = [
      ["#FFD97D", "#FEE8C7", "#FFF3B0", "#FFFFFF"],
      ["#7CE0F4", "#ACE8F8", "#E8F6F8", "#FFFFFF"],
      ["#FF6B81", "#FF9EB0", "#FEE8C7", "#FFD97D"],
      ["#6BE68E", "#A9F5BE", "#FEE8C7", "#FFFFFF"]
    ];
    const colors = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 42;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.16;
      const speed = 75 + Math.random() * 160;
      spawnTrailParticle(x, y, true, 0, 0, {
        angle,
        speed,
        jitter: 4,
        lift: 18,
        gravity: 62 + Math.random() * 38,
        size: 4 + Math.random() * 5,
        colors,
        shape: Math.random() < 0.65 ? "star" : "cross",
        maxAge: 1.25 + Math.random() * 0.9
      });
    }
    ensureTrailLoop();
  };

  function addShockwave(x, y, maxRadius, color = "#FEE8C7", maxAge = 0.85) {
    shockwaves.push({
      x,
      y,
      maxRadius,
      color,
      age: 0,
      maxAge
    });
    ensureTrailLoop();
  }

  emitGiftAmbientEmber = function (x, y) {
    const isSnow = Math.random() < 0.25;
    spawnTrailParticle(x, y, true, 0, 0, {
      angle: -Math.PI * 0.5 + (Math.random() - 0.5) * 0.65,
      speed: 26 + Math.random() * 44,
      jitter: 12,
      lift: 10,
      gravity: -14,
      size: isSnow ? 4.5 + Math.random() * 3.5 : 2.6 + Math.random() * 3.4,
      colors: isSnow ? ["#E8F6F8", "#CFEFFF", "#FFFFFF"] : starBurstColors,
      shape: isSnow ? "snowflake" : Math.random() < 0.65 ? "star" : "cross",
      maxAge: 1.5 + Math.random() * 1.1,
      bokeh: !isSnow && Math.random() < 0.3
    });
    ensureTrailLoop();
  };

  launchGiftFountain = function (x, y, gentle = false) {
    // Vòng sóng ánh sáng vàng lan tỏa từ miệng hộp quà
    addShockwave(x, y, gentle ? 130 : 210, "#FFF4D6", 0.78);
    if (!gentle) {
      setTimeout(() => addShockwave(x, y, 270, "#CFEFFF", 0.95), 110);
    }

    // Đợt 1: Phun trào sao lấp lánh, bông tuyết pha lê 6 cánh, ruy băng kim tuyến & đốm sáng bokeh
    const mainCount = isLowPowerDevice
      ? gentle
        ? 22
        : 52
      : gentle
        ? 38
        : 92;
    for (let i = 0; i < mainCount; i++) {
      const spread = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.75;
      const speed = (gentle ? 95 : 135) + Math.random() * (gentle ? 165 : 290);
      const r = Math.random();
      const shape =
        r < 0.42
          ? "star"
          : r < 0.62
            ? "snowflake"
            : r < 0.78
              ? "ribbon"
              : r < 0.9
                ? "cross"
                : "circ";

      spawnTrailParticle(x + (Math.random() - 0.5) * 52, y, true, 0, 0, {
        angle: spread,
        speed,
        jitter: 10,
        lift: 26,
        gravity: shape === "snowflake" ? 55 + Math.random() * 45 : shape === "ribbon" ? 95 + Math.random() * 55 : 135 + Math.random() * 90,
        size: shape === "snowflake" ? 5.5 + Math.random() * 5.2 : shape === "ribbon" ? 6 + Math.random() * 4.5 : 4 + Math.random() * 5.6,
        colors: shape === "snowflake" ? ["#FFFFFF", "#E8F6F8", "#BEEBFF", "#FEE8C7"] : giftBurstColors,
        shape,
        flipSpeed: shape === "ribbon" ? 6 + Math.random() * 8 : 0,
        bokeh: shape === "circ",
        maxAge: (shape === "snowflake" ? 2.1 : 1.55) + Math.random() * 1.25
      });
    }

    if (!gentle) {
      // Đợt 2 (220ms): Bụi vàng & đốm bokeh ấm bay bổng lên trên
      setTimeout(() => {
        const wave2Count = isLowPowerDevice ? 22 : 44;
        for (let i = 0; i < wave2Count; i++) {
          const spread = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.3;
          const speed = 70 + Math.random() * 185;
          const isBokeh = i % 3 === 0;
          spawnTrailParticle(x + (Math.random() - 0.5) * 44, y - 8, true, 0, 0, {
            angle: spread,
            speed,
            jitter: 8,
            lift: 22,
            gravity: isBokeh ? -18 : 70 + Math.random() * 45,
            size: isBokeh ? 6 + Math.random() * 7 : 3.6 + Math.random() * 4.6,
            colors: starBurstColors,
            shape: isBokeh ? "circ" : i % 4 === 0 ? "snowflake" : "star",
            bokeh: isBokeh,
            maxAge: 1.7 + Math.random() * 1.1
          });
        }
        ensureTrailLoop();
      }, 220);

      // Đợt 3 (500ms): Mưa tuyết pha lê & ruy băng kim tuyến tỏa rộng
      setTimeout(() => {
        const wave3Count = isLowPowerDevice ? 18 : 34;
        for (let i = 0; i < wave3Count; i++) {
          const spread = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
          const speed = 85 + Math.random() * 190;
          const isSnow = i % 2 === 0;
          spawnTrailParticle(x + (Math.random() - 0.5) * 56, y - 10, true, 0, 0, {
            angle: spread,
            speed,
            jitter: 10,
            lift: 18,
            gravity: isSnow ? 42 + Math.random() * 35 : 88 + Math.random() * 45,
            size: isSnow ? 5.2 + Math.random() * 4.8 : 5 + Math.random() * 4,
            colors: isSnow ? ["#FFFFFF", "#D8F2FF", "#FEE8C7"] : giftBurstColors,
            shape: isSnow ? "snowflake" : "ribbon",
            flipSpeed: isSnow ? 0 : 7 + Math.random() * 7,
            maxAge: 1.9 + Math.random() * 1.2
          });
        }
        ensureTrailLoop();
      }, 500);
    }

    ensureTrailLoop();
  };

  function startStroke(pressed, x, y, now) {
    const stroke = {
      pressed,
      maxAge: pressed ? 1050 : 780,
      points: [{ x, y, time: now }]
    };
    strokes.push(stroke);
    currentStroke = stroke;
    return stroke;
  }

  function ensureTrailLoop() {
    if (!trailRafId) {
      lastFrameTime = performance.now();
      trailRafId = requestAnimationFrame(renderTrail);
    }
  }

  function clearHoldEmitter() {
    if (holdEmitTimer) {
      clearInterval(holdEmitTimer);
      holdEmitTimer = null;
    }
  }

  function drawStarShape(ctx, outerR, innerR) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const radius = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function drawCrossShape(ctx, r) {
    const inner = r * 0.24;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(inner, -inner);
    ctx.lineTo(r, 0);
    ctx.lineTo(inner, inner);
    ctx.lineTo(0, r);
    ctx.lineTo(-inner, inner);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-inner, -inner);
    ctx.closePath();
    ctx.fill();
  }

  function drawHeartShape(ctx, r) {
    const s = r * 0.72;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s * 1.35, s * 0.1, -s * 1.15, -s * 1.15, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 1.15, -s * 1.15, s * 1.35, s * 0.1, 0, s * 0.85);
    ctx.closePath();
    ctx.fill();
  }

  function drawSnowflakeShape(ctx, r, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(0.85, r * 0.16);
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.58);
      ctx.lineTo(-r * 0.28, -r * 0.82);
      ctx.moveTo(0, -r * 0.58);
      ctx.lineTo(r * 0.28, -r * 0.82);
      ctx.stroke();
    }
  }

  function drawShockwaves(dt) {
    if (shockwaves.length === 0) return;
    trailCtx.save();
    trailCtx.globalCompositeOperation = "lighter";

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.age += dt;
      if (sw.age >= sw.maxAge) {
        shockwaves.splice(i, 1);
        continue;
      }

      const progress = sw.age / sw.maxAge;
      const eased = 1 - Math.pow(1 - progress, 3);
      const radius = 14 + eased * sw.maxRadius;
      const alpha = (1 - progress) * 0.65;

      trailCtx.strokeStyle = sw.color;
      trailCtx.globalAlpha = alpha;
      trailCtx.lineWidth = Math.max(0.6, 3.2 * (1 - progress));
      trailCtx.beginPath();
      trailCtx.arc(sw.x, sw.y, radius, 0, Math.PI * 2);
      trailCtx.stroke();
    }

    trailCtx.restore();
  }

  function drawTrailStrokes(now) {
    trailCtx.save();
    trailCtx.globalCompositeOperation = "lighter";
    trailCtx.lineCap = "round";
    trailCtx.lineJoin = "round";

    for (let s = strokes.length - 1; s >= 0; s--) {
      const stroke = strokes[s];
      const pts = stroke.points;

      while (pts.length > 0 && now - pts[0].time > stroke.maxAge) {
        pts.shift();
      }

      if (pts.length === 0) {
        if (stroke === currentStroke) currentStroke = null;
        strokes.splice(s, 1);
        continue;
      }

      if (pts.length < 2) continue;

      const outerMaxWidth = stroke.pressed ? 10 : 6.5;
      const innerMaxWidth = stroke.pressed ? 3 : 1.8;
      const outerAlphaBase = stroke.pressed ? 0.5 : 0.32;
      const innerAlphaBase = stroke.pressed ? 0.92 : 0.68;

      for (let i = 1; i < pts.length; i++) {
        const p0 = pts[i - 1];
        const p1 = pts[i];
        const life = Math.max(0, 1 - (now - p1.time) / stroke.maxAge);
        if (life <= 0.01) continue;

        const prevMidX = i === 1 ? p0.x : (pts[i - 2].x + p0.x) * 0.5;
        const prevMidY = i === 1 ? p0.y : (pts[i - 2].y + p0.y) * 0.5;
        const nextMidX = i === pts.length - 1 ? p1.x : (p0.x + p1.x) * 0.5;
        const nextMidY = i === pts.length - 1 ? p1.y : (p0.y + p1.y) * 0.5;

        trailCtx.beginPath();
        trailCtx.moveTo(prevMidX, prevMidY);
        trailCtx.quadraticCurveTo(p0.x, p0.y, nextMidX, nextMidY);
        trailCtx.strokeStyle = `rgba(126, 206, 255, ${(life * outerAlphaBase).toFixed(3)})`;
        trailCtx.lineWidth = Math.max(0.9, outerMaxWidth * life);
        trailCtx.stroke();

        trailCtx.beginPath();
        trailCtx.moveTo(prevMidX, prevMidY);
        trailCtx.quadraticCurveTo(p0.x, p0.y, nextMidX, nextMidY);
        trailCtx.strokeStyle = `rgba(242, 251, 255, ${(life * innerAlphaBase).toFixed(3)})`;
        trailCtx.lineWidth = Math.max(0.5, innerMaxWidth * life);
        trailCtx.stroke();
      }
    }

    trailCtx.restore();
  }

  function drawTipOrb(now) {
    const idleMs = now - tipOrb.lastMoved;
    const targetAlpha = isPointerDown ? 0.92 : Math.max(0, 1 - idleMs / 260) * 0.68;
    tipOrb.alpha += (targetAlpha - tipOrb.alpha) * 0.25;
    if (tipOrb.alpha <= 0.015) {
      tipOrb.alpha = 0;
      return;
    }

    const r = tipOrb.pressed ? 26 : 19;
    const grad = trailCtx.createRadialGradient(
      tipOrb.x,
      tipOrb.y,
      0,
      tipOrb.x,
      tipOrb.y,
      r
    );
    grad.addColorStop(0, `rgba(255, 255, 255, ${(tipOrb.alpha * 0.96).toFixed(3)})`);
    grad.addColorStop(0.26, `rgba(208, 242, 255, ${(tipOrb.alpha * 0.65).toFixed(3)})`);
    grad.addColorStop(0.6, `rgba(118, 198, 255, ${(tipOrb.alpha * 0.24).toFixed(3)})`);
    grad.addColorStop(1, "rgba(18, 36, 68, 0)");

    trailCtx.save();
    trailCtx.globalCompositeOperation = "lighter";
    trailCtx.fillStyle = grad;
    trailCtx.beginPath();
    trailCtx.arc(tipOrb.x, tipOrb.y, r, 0, Math.PI * 2);
    trailCtx.fill();
    trailCtx.restore();
  }

  function drawTrailParticles(dt) {
    trailCtx.save();
    trailCtx.globalCompositeOperation = "lighter";

    for (let i = trailParticles.length - 1; i >= 0; i--) {
      const p = trailParticles[i];
      p.age += dt;
      if (p.age >= p.maxAge) {
        trailParticles.splice(i, 1);
        continue;
      }

      const life = 1 - p.age / p.maxAge;
      const damping = Math.pow(0.985, dt * 60);
      p.vx *= damping;
      p.vy = p.vy * damping + p.gravity * dt;
      const swayVx = p.swayAmp ? Math.sin(p.age * p.swaySpeed + p.flickerPhase) * p.swayAmp : 0;
      p.x += (p.vx + swayVx) * dt;
      p.y += p.vy * dt;
      p.rotation += p.vr * dt;

      const flakeSprite = getIcyFlakeSprite(p.shape);
      const flicker = flakeSprite
        ? 0.72 + 0.28 * Math.sin(p.age * p.flickerSpeed + p.flickerPhase)
        : 0.45 + 0.55 * Math.abs(Math.sin(p.age * p.flickerSpeed + p.flickerPhase));
      const fadeIn = Math.min(1, p.age * 9);
      const alpha = Math.min(1, life * 1.25) * flicker * fadeIn;
      const size = p.size * (flakeSprite ? 0.55 + 0.45 * Math.pow(life, 0.5) : Math.pow(life, 0.65));
      if (size <= 0.35 || alpha <= 0.02) continue;

      trailCtx.save();
      trailCtx.translate(p.x, p.y);
      trailCtx.rotate(p.rotation);
      trailCtx.globalAlpha = alpha;

      if (flakeSprite) {
        const drawSize = size * 2.4;
        trailCtx.drawImage(flakeSprite, -drawSize * 0.5, -drawSize * 0.5, drawSize, drawSize);
      } else {
        trailCtx.fillStyle = p.color;
        if (p.shape === "star") {
          drawStarShape(trailCtx, size, size * 0.45);
        } else if (p.shape === "cross") {
          drawCrossShape(trailCtx, size * 1.05);
        } else if (p.shape === "snowflake") {
          drawSnowflakeShape(trailCtx, size, p.color);
        } else if (p.shape === "ribbon") {
          const flipY = 0.25 + 0.75 * Math.abs(Math.cos(p.age * (p.flipSpeed || 8)));
          trailCtx.fillRect(-size * 0.75, -size * 0.26 * flipY, size * 1.5, size * 0.52 * flipY);
        } else if (p.shape === "heart") {
          drawHeartShape(trailCtx, size * 0.85);
        } else if (p.bokeh) {
          const grad = trailCtx.createRadialGradient(0, 0, 0, 0, 0, size);
          grad.addColorStop(0, "rgba(255, 255, 255, 0.9)");
          grad.addColorStop(0.45, p.color);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");
          trailCtx.fillStyle = grad;
          trailCtx.beginPath();
          trailCtx.arc(0, 0, size, 0, Math.PI * 2);
          trailCtx.fill();
        } else {
          trailCtx.beginPath();
          trailCtx.arc(0, 0, size * 0.42, 0, Math.PI * 2);
          trailCtx.fill();
        }
      }

      trailCtx.restore();
    }

    trailCtx.restore();
  }

  function renderTrail(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
    lastFrameTime = now;

    trailCtx.clearRect(0, 0, canvasWidth, canvasHeight);
    drawTrailStrokes(now);
    drawShockwaves(dt);
    drawTipOrb(now);
    drawTrailParticles(dt);

    if (
      strokes.length > 0 ||
      trailParticles.length > 0 ||
      shockwaves.length > 0 ||
      tipOrb.alpha > 0.015 ||
      isPointerDown
    ) {
      trailRafId = requestAnimationFrame(renderTrail);
    } else {
      trailRafId = null;
    }
  }

  window.addEventListener("pointerdown", (event) => {
    if (document.documentElement.classList.contains("is-decor-open")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    requestMobileSensorsIfNeeded();

    const now = performance.now();
    isPointerDown = true;
    activePointerId = event.pointerId;
    dragDistance = 0;
    suppressTreeClick = false;
    if (suppressResetTimer) {
      clearTimeout(suppressResetTimer);
      suppressResetTimer = null;
    }

    const x = event.clientX;
    const y = event.clientY;
    lastPointerPos = { x, y };
    lastMoveTime = now;

    startStroke(true, x, y, now);
    tipOrb.x = x;
    tipOrb.y = y;
    tipOrb.pressed = true;
    tipOrb.lastMoved = now;

    for (let i = 0; i < 4; i++) {
      spawnTrailParticle(x, y, true);
    }

    clearHoldEmitter();
    holdEmitTimer = setInterval(() => {
      if (!isPointerDown || !lastPointerPos || document.hidden) return;
      spawnTrailParticle(lastPointerPos.x, lastPointerPos.y, true);
      if (Math.random() < 0.55) {
        spawnTrailParticle(lastPointerPos.x, lastPointerPos.y, true);
      }
      tipOrb.lastMoved = performance.now();
      ensureTrailLoop();
    }, 95);

    ensureTrailLoop();
  });

  window.addEventListener("pointermove", (event) => {
    if (document.documentElement.classList.contains("is-decor-open")) return;
    const isMouse = event.pointerType === "mouse";

    if (!isMouse && (!isPointerDown || event.pointerId !== activePointerId)) {
      return;
    }

    const now = performance.now();
    const x = event.clientX;
    const y = event.clientY;
    const pressed = isPointerDown && (isMouse || event.pointerId === activePointerId);

    const timeGap = now - lastMoveTime;
    const prev = lastPointerPos;
    const dist = prev ? Math.hypot(x - prev.x, y - prev.y) : 0;

    if (prev && dist < 2 && timeGap < 40) return;

    if (pressed) {
      dragDistance += dist;
      if (dragDistance > 12) {
        suppressTreeClick = true;
      }
    }

    const shouldStartNewStroke =
      !currentStroke ||
      currentStroke.pressed !== pressed ||
      timeGap > 150 ||
      dist > 140;

    if (shouldStartNewStroke) {
      startStroke(pressed, x, y, now);
    } else {
      currentStroke.points.push({ x, y, time: now });
      if (currentStroke.points.length > 90) {
        currentStroke.points.shift();
      }
    }

    if (!shouldStartNewStroke && prev && dist > 1 && dist < 260) {
      const spacing = pressed ? 10 : 18;
      const steps = Math.min(10, Math.max(1, Math.floor(dist / spacing)));
      const dirX = (x - prev.x) / dist;
      const dirY = (y - prev.y) / dist;

      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const px = prev.x + (x - prev.x) * t;
        const py = prev.y + (y - prev.y) * t;
        spawnTrailParticle(px, py, pressed, dirX, dirY);
        if (pressed && Math.random() < 0.45) {
          spawnTrailParticle(px, py, true, dirX, dirY);
        }
      }
    } else {
      spawnTrailParticle(x, y, pressed);
    }

    lastPointerPos = { x, y };
    lastMoveTime = now;
    tipOrb.x = x;
    tipOrb.y = y;
    tipOrb.pressed = pressed;
    tipOrb.lastMoved = now;

    ensureTrailLoop();
  });

  function endPointerInteraction(event) {
    if (event && activePointerId !== null && event.pointerId !== activePointerId) {
      return;
    }

    clearHoldEmitter();
    isPointerDown = false;
    activePointerId = null;
    currentStroke = null;
    tipOrb.pressed = false;

    if (suppressTreeClick) {
      suppressResetTimer = setTimeout(() => {
        suppressTreeClick = false;
      }, 60);
    }
  }

  window.addEventListener("pointerup", endPointerInteraction);
  window.addEventListener("pointercancel", endPointerInteraction);
  window.addEventListener("blur", () => {
    endPointerInteraction();
    lastPointerPos = null;
  });
  document.addEventListener("pointerleave", () => {
    if (!isPointerDown) {
      currentStroke = null;
      lastPointerPos = null;
    }
  });
}

// =========================================================================
// Hiệu ứng xuất hiện ban đầu
// =========================================================================
gsap.from(".greeting-merry, .greeting-recipient, .greeting-sender", {
  opacity: 0,
  y: 10,
  duration: 1.5,
  stagger: 0.15,
  ease: "power2.out",
  delay: 1.9
});

gsap.from(".countdown-bar", {
  opacity: 0,
  y: 10,
  duration: 1.3,
  ease: "power2.out",
  delay: 2.35
});

// Bắt đầu viết tay chữ "Christmas" mượt mà ngay sau khi chữ "MERRY" hiện lên
playChristmasHandwriting(2.25);

let twinkleTween = null;

function startTwinkle() {
  if (twinkleTween) return;

  twinkleTween = gsap.to(".greeting-merry", {
    textShadow: () =>
      `0 0 ${gsap.utils.random(12, 24)}px rgba(255, 255, 255, ${gsap.utils.random(0.7, 1)}), 0 0 ${gsap.utils.random(20, 34)}px rgba(120, 202, 255, 0.78)`,
    duration: gsap.utils.random(0.9, 1.5),
    ease: "sine.inOut",
    repeat: -1,
    yoyo: true
  });
}

function stopTwinkle() {
  if (twinkleTween) {
    twinkleTween.kill();
    twinkleTween = null;
    gsap.set(".greeting-merry", {
      textShadow:
        "0 0 10px rgba(255, 255, 255, 0.52), 0 0 22px rgba(120, 202, 255, 0.56)"
    });
  }
}
