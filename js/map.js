/* ============================================================
   知识地图页 · 树形浏览 / 节点详情 / 关联卡片
   ============================================================ */

(function () {
  const treeEl = document.getElementById("tree");
  const detailEl = document.getElementById("node-detail");
  if (!treeEl || !detailEl) return;

  /* 扁平索引：id → { node, path: [根…父], depth } */
  const FLAT = {};
  (function walk(nodes, path) {
    for (const n of nodes) {
      FLAT[n.id] = { node: n, path: path.slice(), depth: path.length };
      if (n.children) walk(n.children, path.concat(n.label));
    }
  })(MAP.roots, []);

  const open = new Set(["insight", "business", "action"]); // 默认展开三大根
  let selectedId = null;

  function subtreeCards(n) {
    let ids = (n.cards || []).slice();
    if (n.children) {
      for (const c of n.children) ids = ids.concat(subtreeCards(c));
    }
    // 去重：同一张卡可能挂在多条路径下
    return Array.from(new Set(ids));
  }

  function cardById(id) {
    return CARDS.find(function (c) { return c.id === id; });
  }

  /* ---------- 渲染树 ---------- */

  function rowHTML(n) {
    const hasChildren = n.children && n.children.length;
    const cards = subtreeCards(n);
    const isOpen = open.has(n.id);
    const isActive = selectedId === n.id;
    return (
      '<li data-id="' + esc(n.id) + '">' +
      '<button type="button" class="tree-row' +
      (isOpen ? " open" : "") +
      (hasChildren ? "" : " leaf") +
      (isActive ? " active" : "") +
      '" role="treeitem" aria-expanded="' + (hasChildren ? String(isOpen) : "false") + '">' +
      (hasChildren
        ? '<span class="caret">▶</span>'
        : '<span class="caret" style="visibility:hidden">▶</span>') +
      "<span>" + esc(n.label) + "</span>" +
      (cards.length
        ? '<span class="cnt">' + cards.length + "</span>"
        : "") +
      "</button>" +
      (hasChildren && isOpen
        ? "<ul role=\"group\">" +
          n.children.map(rowHTML).join("") +
          "</ul>"
        : "") +
      "</li>"
    );
  }

  function renderTree() {
    treeEl.innerHTML =
      '<ul class="tree" role="tree">' +
      MAP.roots.map(rowHTML).join("") +
      "</ul>";
  }

  /* ---------- 节点详情 ---------- */

  function renderDetail(n) {
    const info = FLAT[n.id];
    const cards = subtreeCards(n);
    const children = n.children || [];
    const own = n.cards || [];

    let relHtml = "";
    if (cards.length) {
      relHtml =
        cards
          .map(function (id) {
            const c = cardById(id);
            if (!c) return "";
            const t = typeOf(c.type);
            return (
              '<a class="rel-card" href="cards.html#' + esc(c.id) + '">' +
              '<span class="dot t-' + t.key + '" aria-hidden="true"></span>' +
              '<span class="t">' + esc(c.title) + "</span>" +
              '<span class="d">' + esc(c.date) + " · " + esc(c.week) + "</span>" +
              "</a>"
            );
          })
          .join("");
    }

    const childChips = children
      .map(function (ch) {
        return (
          '<button type="button" class="node-child" data-go="' + esc(ch.id) + '">' +
          esc(ch.label) + " · " + subtreeCards(ch).length +
          "</button>"
        );
      })
      .join("");

    detailEl.innerHTML =
      '<p class="breadcrumb">' +
      info.path
        .map(function (p) { return esc(p); })
        .concat([esc(n.label)])
        .join('<span class="sep">/</span>') +
      "</p>" +
      "<h2>" + esc(n.label) + "</h2>" +
      '<p class="node-count">' +
      (own.length ? "本节点 " + own.length + " 张 · " : "") +
      "子树合计 " + cards.length + " 张卡片" +
      "</p>" +
      (childChips
        ? '<div class="node-children">' + childChips + "</div>"
        : "") +
      (relHtml ? '<div class="rel-list">' + relHtml + "</div>" : "");
  }

  /* ---------- 选择 / 展开 ---------- */

  function select(id, opts) {
    const info = FLAT[id];
    if (!info) return;
    selectedId = id;
    if (opts && opts.expandAncestors) {
      // 向上展开：沿 label 路径从根走到该节点，逐个加入 open
      MAP.roots.forEach(function (root) {
        const pathLabels = info.path; // [根label, 父label, ...]
        if (pathLabels.length && root.label !== pathLabels[0]) return;
        let cursor = root;
        for (let i = 0; i < pathLabels.length; i++) {
          open.add(cursor.id);
          if (i + 1 < pathLabels.length) {
            cursor = (cursor.children || []).find(function (ch) {
              return ch.label === pathLabels[i + 1];
            });
            if (!cursor) break;
          }
        }
        open.add(id);
      });
    }
    if (opts && opts.toggle && info.node.children && info.node.children.length) {
      if (open.has(id)) open.delete(id);
      else open.add(id);
    }
    renderTree();
    renderDetail(info.node);
  }

  /* ---------- 事件 ---------- */

  treeEl.addEventListener("click", function (e) {
    const row = e.target.closest(".tree-row");
    if (!row) return;
    const li = row.closest("li");
    select(li.dataset.id, { toggle: true });
  });

  detailEl.addEventListener("click", function (e) {
    const chip = e.target.closest(".node-child");
    if (!chip) return;
    select(chip.dataset.go, { expandAncestors: true });
  });

  document.getElementById("expand-all").addEventListener("click", function () {
    for (const id in FLAT) {
      if (FLAT[id].node.children) open.add(id);
    }
    renderTree();
  });

  document.getElementById("collapse-all").addEventListener("click", function () {
    MAP.roots.forEach(function (r) {
      open.add(r.id);
    });
    for (const id in FLAT) {
      if (FLAT[id].node.children && !MAP.roots.some(function (r) { return r.id === id; })) {
        open.delete(id);
      }
    }
    renderTree();
  });

  /* ---------- 初始状态 ---------- */

  const initial = location.hash.replace("#", "");
  if (initial && FLAT[initial]) {
    select(initial, { expandAncestors: true });
  } else {
    select("insight", {});
  }

  window.addEventListener("hashchange", function () {
    const id = location.hash.replace("#", "");
    if (id && FLAT[id]) select(id, { expandAncestors: true });
  });
})();
