/* ============================================================
   索引卡页 · 过滤 / 搜索 / 计数 / 锚点高亮
   ============================================================ */

(function () {
  const grid = document.getElementById("card-grid");
  if (!grid) return;

  const searchEl = document.getElementById("search");
  const catFilters = document.getElementById("cat-filters");
  const typeFilters = document.getElementById("type-filters");
  const tagFilters = document.getElementById("tag-filters");
  const countLine = document.getElementById("count-line");

  const state = { q: "", cat: "all", type: "all", tag: "all" };

  function catOf(c) {
    if (c.category.indexOf("insight") === 0) return "insight";
    if (c.category.indexOf("business") === 0) return "business";
    return "action";
  }

  function matches(c) {
    if (state.cat !== "all" && catOf(c) !== state.cat) return false;
    if (state.type !== "all" && c.type !== state.type) return false;
    if (state.tag !== "all" && c.tags.indexOf(state.tag) === -1) return false;
    if (state.q) {
      const hay = (c.title + " " + c.body + " " + c.tags.join(" ")).toLowerCase();
      if (hay.indexOf(state.q.toLowerCase()) === -1) return false;
    }
    return true;
  }

  function buildTagFilters() {
    const counts = new Map();
    CARDS.forEach(function (c) {
      c.tags.forEach(function (t) {
        counts.set(t, (counts.get(t) || 0) + 1);
      });
    });
    const tags = Array.from(counts.keys()).sort(function (a, b) {
      return counts.get(b) - counts.get(a) || a.localeCompare(b, "zh");
    });
    tagFilters.innerHTML =
      '<button class="fbtn active" data-tag="all">全部标签</button>' +
      tags.map(function (t) {
        return '<button class="fbtn" data-tag="' + esc(t) + '">#' + esc(t) + "</button>";
      }).join("");
  }

  function render() {
    const list = CARDS
      .filter(matches)
      .sort(function (a, b) { return b.date.localeCompare(a.date); });

    countLine.textContent = "共 " + list.length + " 张卡 · 总计 " + CARDS.length +
      " · 过滤条件实时生效";

    if (!list.length) {
      grid.innerHTML = '<p class="empty">NO DATA · 没有匹配的卡片</p>';
      return;
    }
    grid.innerHTML = list.map(cardHTML).join("");
    applyHash();
  }

  function applyHash() {
    const id = location.hash.replace("#", "");
    document.querySelectorAll(".card-panel").forEach(function (el) {
      el.classList.remove("hit");
    });
    if (id) {
      const target = document.getElementById("card-" + id);
      if (target) {
        target.classList.add("hit");
        target.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }

  function bindGroup(group, key) {
    group.addEventListener("click", function (e) {
      const btn = e.target.closest(".fbtn");
      if (!btn) return;
      state[key] = btn.dataset[key];
      group.querySelectorAll(".fbtn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      render();
    });
  }

  bindGroup(catFilters, "cat");
  bindGroup(typeFilters, "type");
  buildTagFilters();
  bindGroup(tagFilters, "tag");

  searchEl.addEventListener("input", function () {
    state.q = searchEl.value.trim();
    render();
  });

  window.addEventListener("hashchange", applyHash);

  render();
})();
