/* ============================================================
   共享脚本 · 头部时钟 / 跑马灯 / 卡片渲染工具
   首页的指标、名片、精选、本周整理也在这里（按元素是否存在自动启用）
   ============================================================ */

/* ---------- 工具 ---------- */

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* 由知识地图树构建 id → label 的索引 */
const NODE_INDEX = (function () {
  const idx = {};
  (function walk(nodes) {
    for (const n of nodes) {
      idx[n.id] = n.label;
      if (n.children) walk(n.children);
    }
  })(MAP.roots);
  return idx;
})();

function typeOf(key) {
  return CARD_TYPES[key] || CARD_TYPES.obs;
}

function nodeLabel(id) {
  return NODE_INDEX[id] || "";
}

/* 卡片 HTML（索引卡页与首页共用） */
function cardHTML(c) {
  const t = typeOf(c.type);
  return (
    '<article class="card-panel t-' + t.key + '" id="card-' + esc(c.id) + '">' +
    '<div class="card-top">' +
    '<span class="card-id">' + esc(c.id) + '</span>' +
    '<span class="badge ' + t.key + '">' + esc(t.label) + '</span>' +
    "</div>" +
    '<h3 class="card-title">' + esc(c.title) + "</h3>" +
    '<p class="card-body">' + esc(c.body) + "</p>" +
    '<div class="tags">' +
    c.tags.map(function (tag) {
      return '<span class="tag">#' + esc(tag) + "</span>";
    }).join("") +
    "</div>" +
    '<div class="card-meta">' +
    "<span>" + esc(c.date) + "</span>" +
    "<span>" + esc(c.week) + "</span>" +
    "<span>flomo</span>" +
    '<span class="node">' + esc(nodeLabel(c.node)) + "</span>" +
    "</div>" +
    "</article>"
  );
}

/* ---------- 头部时钟 ---------- */

function pad2(n) {
  return String(n).padStart(2, "0");
}

function isoWeek(d) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  return (
    "W" + Math.ceil(((date - yearStart) / 86400000 + 1) / 7) +
    " · " + date.getUTCFullYear()
  );
}

function renderClock() {
  const el = document.getElementById("clock");
  if (!el) return;
  const now = new Date();
  el.innerHTML =
    '<span class="status-dot" aria-hidden="true"></span>运行中<br />' +
    '<span class="clock-time">' +
    pad2(now.getHours()) + ":" + pad2(now.getMinutes()) + ":" + pad2(now.getSeconds()) +
    "</span> · " + isoWeek(now);
}
setInterval(renderClock, 1000);
renderClock();

/* ---------- 跑马灯 ---------- */

(function renderTicker() {
  const el = document.getElementById("ticker");
  if (!el) return;
  const items = SITE.ticker.map(function (t) {
    return "<span>" + esc(t) + "</span>";
  }).join("");
  el.innerHTML = items + items; // 两份内容实现无缝循环
})();

/* ---------- 页脚年份 ---------- */

(function renderYear() {
  const el = document.getElementById("year");
  if (el) el.textContent = new Date().getFullYear();
})();

/* ---------- 首页：名片 ---------- */

(function renderIdCard() {
  const el = document.getElementById("id-body");
  if (!el) return;
  const me = SITE.identity;
  el.innerHTML =
    '<div class="id-name">' + esc(me.name) + "</div>" +
    '<div class="id-role">' + esc(me.role) + "</div>" +
    '<div class="id-row"><span class="k">NAME</span><span>' + esc(me.nameEn) + "</span></div>" +
    '<div class="id-row"><span class="k">CITY</span><span>' + esc(me.city) + "</span></div>" +
    '<div class="id-row"><span class="k">MAIL</span><span>' + esc(me.email) + "</span></div>" +
    '<div class="id-row"><span class="k">WECHAT</span><span>' + esc(me.wechat) + "</span></div>" +
    '<div class="chips">' +
    me.chips.map(function (c) {
      return '<span class="chip' + (c === "零售" ? " hot" : "") + '">' + esc(c) + "</span>";
    }).join("") +
    "</div>" +
    '<div class="id-cta"><span class="status-dot" aria-hidden="true"></span>' +
    esc(me.status) + "</div>";
})();

/* ---------- 首页：指标读数 ---------- */

(function renderMetrics() {
  const el = document.getElementById("metrics");
  if (!el) return;
  const weeks = CARDS.map(function (c) { return c.week; });
  const latest = weeks.sort().pop();
  const newThisWeek = CARDS.filter(function (c) { return c.week === latest; }).length;
  const items = [
    { num: CARDS.length, unit: "张", label: "已原子化卡片" },
    { num: newThisWeek, unit: "张", label: "本周新增" },
    { num: 10, unit: "家", label: "覆盖重点客户" },
    { num: 12, unit: "周", label: "系统持续运行" },
  ];
  el.innerHTML = items.map(function (m) {
    return (
      '<div class="metric"><div class="num">' + m.num +
      '<span class="unit">' + m.unit + "</span></div>" +
      '<div class="label">' + m.label + "</div></div>"
    );
  }).join("");
})();

/* ---------- 首页：精选卡片 ---------- */

(function renderFeatured() {
  const el = document.getElementById("featured-grid");
  if (!el) return;
  const featured = CARDS.filter(function (c) { return c.featured; });
  el.innerHTML = featured.map(cardHTML).join("");
})();

/* ---------- 首页：本周整理 · 下一步 ---------- */

(function renderWeeklyNext() {
  const el = document.getElementById("weekly-next");
  if (!el) return;
  const acts = CARDS
    .filter(function (c) { return c.type === "act"; })
    .sort(function (a, b) { return b.date.localeCompare(a.date); });
  if (!acts.length) return;
  // 优先展示「精选」的行动卡作为下一步；没有则取最新一张
  const c = acts.find(function (x) { return x.featured; }) || acts[0];
  el.innerHTML =
    '<p class="weekly-label">NEXT STEP · 下一步</p>' +
    '<h3 class="card-title">' + esc(c.title) + "</h3>" +
    '<p class="card-body">' + esc(c.body) + "</p>" +
    '<div class="card-meta">' +
    "<span>" + esc(c.date) + "</span><span>" + esc(c.week) + "</span>" +
    '<span class="node">' + esc(nodeLabel(c.node)) + "</span>" +
    "</div>";
})();

/* ---------- 首页：订阅与社群 ---------- */

(function renderCommunity() {
  const subBtn = document.getElementById("sub-btn");
  if (!subBtn) return;
  const me = SITE.identity;
  subBtn.href = "mailto:" + me.email + "?subject=" + encodeURIComponent("订阅每周整理");
  const subMail = document.getElementById("sub-mail");
  subMail.href = "mailto:" + me.email;
  subMail.textContent = me.email;
  document.getElementById("community-wechat").textContent = me.wechat;
  document.getElementById("community-group").textContent = me.wechatGroup || "待开通";
  document.getElementById("community-mail").textContent = me.email;
})();
