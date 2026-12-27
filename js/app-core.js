function normalizeSearch(s) {
  return String(s)
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s・･\-‐‑–—_]/g, "");
}

const $ = (id) => document.getElementById(id);
let data = [],
  byId = new Map(),
  searchIndex = new Map(),
  cat = "",
  only = false,
  stars = [];
try {
  stars = JSON.parse(localStorage.getItem("mri-stars") || "[]");
} catch {}
function el(tag, txt, cls) {
  let n = document.createElement(tag);
  if (txt) n.textContent = txt;
  if (cls) n.className = cls;
  return n;
}
// Home navigation is a presentation layer; dictionary IDs and categories remain stable.
function openCategory(key) {
  cat = key;
  only = false;
  $("q").value = "";
  render();
  window.scrollTo(0, 0);
}
const parentButton = el("button", "‹ 大分類に戻る");
parentButton.id = "backcategory";
parentButton.hidden = true;
$("backhome").after(parentButton);
parentButton.onclick = () => {
  const parent = navigationGroups().find(([name, children]) => children.length > 1 && (children.includes(cat) || cat === "all:" + name));
  if (parent) openCategory(groupKey(parent[0]));
};

function render() {
  const searching = !!$("q").value.trim(),
    sim = cat === "シミュレーター",
    ks = cat === "パルスシーケンス・k-space",
    home = !cat && !only && !searching,
    group = activeGroup();
  parentButton.hidden = home || !!group || !navigationGroups().some(([name, children]) => children.length > 1 && (children.includes(cat) || cat === "all:" + name));
  $("homepanel").hidden = !home;
  $("pagebar").hidden = home;
  $("pagetitle").textContent = sim
    ? "シミュレーター・動画風図解"
    : only
      ? "お気に入り"
      : group ? group[0] : cat || "検索結果";
  $("homecount").textContent = data.length + " 項目";
  $("simdetails").hidden = !sim;
  if (!sim) $("simdetails").open = false;
  $("kspacelab").hidden = !ks;
  if (!ks) window.mriStopKspace?.();
  $("list").hidden = home || sim || ks;
  $("count").hidden = sim || ks;
  if (ks) {
    $("list").replaceChildren();
    window.mriInitKspace?.();
    return;
  }
  if (sim) {
    $("list").replaceChildren();
    $("simdetails").open = true;
    window.mriInitSim?.();
    return;
  }
  if (group && !searching) {
    $("list").replaceChildren();
    const nav = el("nav");
    nav.setAttribute("aria-label", group[0] + "の中分類");
    const all = el("button", group[0] + "の全項目");
    all.onclick = () => openCategory("all:" + group[0]);
    nav.append(all);
    for (const c of group[1]) {
      const n = data.filter(d => navigationCategory(d) === c).length;
      if (!n && c !== "パルスシーケンス・k-space") continue;
      const b = el("button", c + (n ? "（" + n + "）" : ""));
      b.onclick = () => openCategory(c);
      nav.append(b);
    }
    $("list").append(nav);
    $("count").textContent = data.filter(d => group[1].includes(navigationCategory(d))).length + " 項目";
    return;
  }
  const allGroup = navigationGroups().find(([name]) => cat === "all:" + name);
  if (allGroup) $("pagetitle").textContent = allGroup[0] + "の全項目";
  let q = $("q").value.normalize("NFKC").toLowerCase().trim().split(/\s+/);
  let found = data.filter(
    (d) =>
      (cat === "" || cat === "すべて" || cat === navigationCategory(d) ||
        (group || allGroup)?.[1].includes(navigationCategory(d))) &&
      (!only || stars.includes(d.id)) &&
      q.every((w) => searchIndex.get(d.id).includes(normalizeSearch(w))),
  );
  $("count").textContent = found.length + " / " + data.length + " 件";
  $("list").replaceChildren();
  if (!cat && !only && !$("q").value.trim()) {
    $("count").textContent = data.length + " 項目";
    return;
  }
  for (let d of found) {
    let a = el("article"),
      det = el("details"),
      s = el("summary", d.title);
    det.append(s, el("small", d.category + " ｜ " + d.updated));
    let b = el("button", stars.includes(d.id) ? "★ 登録済み" : "☆ お気に入り");
    b.onclick = () => {
      stars = stars.includes(d.id)
        ? stars.filter((x) => x !== d.id)
        : [...stars, d.id];
      try {
        localStorage.setItem("mri-stars", JSON.stringify(stars));
      } catch {}
      if (only && !stars.includes(d.id)) render();
      else b.textContent = stars.includes(d.id) ? "★ 登録済み" : "☆ お気に入り";
    };
    det.append(b);
    a.id = d.id;
    let built = false;
    det.addEventListener("toggle", () => {
      if (det.open && !built) {
        built = true;
        buildLesson(det, d);
      }
    });
    a.append(det);
    $("list").append(a);
  }
  if (!found.length) $("list").append(el("p", "該当項目がありません。"));
}
const historyStack = [];
let completed = [];
try {
  completed = JSON.parse(localStorage.getItem("mri-completed") || "[]");
  if (!Array.isArray(completed)) completed = [];
} catch {}
if (!Array.isArray(stars)) stars = [];
function rememberLesson() {
  historyStack.push({
    cat,
    only,
    q: $("q").value,
    y: window.scrollY,
    nodes: Array.from($("list").children),
  });
}
function jump(id) {
  rememberLesson();
  cat = "すべて";
  only = false;
  $("q").value = "";
  render();
  let a = $(id);
  if (a) {
    a.querySelector("details").open = true;
    a.scrollIntoView();
  }
  $("returnlesson").hidden = false;
}
function returnLesson() {
  let s = historyStack.pop();
  if (!s) return;
  if (s.cat === "学習ロードマップ") {
    roadmap();
    $("returnlesson").hidden = !historyStack.length;
    requestAnimationFrame(() => window.scrollTo(0, s.y));
    return;
  }
  cat = s.cat;
  only = s.only;
  $("q").value = s.q;
  render();
  $("list").replaceChildren(...s.nodes);
  for (const article of s.nodes) {
    const b = article.querySelector("details>button");
    if (b)
      b.textContent = stars.includes(article.id)
        ? "★ 登録済み"
        : "☆ お気に入り";
  }
  requestAnimationFrame(() => window.scrollTo(0, s.y));
  $("returnlesson").hidden = !historyStack.length;
}
function related(host, d, ids) {
  for (let id of new Set(ids || [])) {
    let target = byId.get(id);
    if (!target || id === d.id) continue;
    let b = el("button", target.title);
    b.onclick = () => jump(id);
    host.append(b);
  }
}
function roadmap() {
  cat = "学習ロードマップ";
  only = false;
  $("q").value = "";
  render();
  $("list").replaceChildren();
  $("count").textContent = completed.length + " / " + data.length + " 学習済み";
  for (const [name, ids] of stages) {
    let a = el("article");
    a.append(el("h3", name));
    for (let n of ids) {
      let d = byId.get("mri-" + n);
      if (d) {
        let b = el("button", (completed.includes(d.id) ? "✓ " : "") + d.title);
        b.onclick = () => jump(d.id);
        a.append(b);
      }
    }
    $("list").append(a);
  }
}
$("roadmap").onclick = roadmap;
$("returnlesson").onclick = returnLesson;
function mathBox(d) {
  const box = el("div", "", "formula");
  if (!d.latex?.length) {
    box.textContent = d.formula;
    return box;
  }
  for (const tex of d.latex) {
    const line = el("div", tex, "mathline");
    box.append(line);
    if (window.katex) {
      try {
        katex.render(tex, line, {
          displayMode: true,
          throwOnError: true,
          trust: false,
        });
      } catch {
        line.textContent = tex;
      }
    } else {
      line.textContent = tex;
    }
  }
  return box;
}
function categories() {
  $("cats").replaceChildren();
  const all = el("button", "すべての項目");
  all.onclick = () => openCategory("すべて");
  $("cats").append(all);
  for (const [name, children] of navigationGroups()) {
    const n = data.filter(d => children.includes(navigationCategory(d))).length;
    const b = el("button", name + (n ? "（" + n + "）" : ""));
    b.onclick = () => openCategory(children.length === 1 ? children[0] : groupKey(name));
    $("cats").append(b);
  }
}
$("backhome").onclick = () => {
  historyStack.length = 0;
  $("returnlesson").hidden = true;
  cat = "";
  only = false;
  $("q").value = "";
  $("fav").setAttribute("aria-pressed", "false");
  for (let x of $("cats").children) x.setAttribute("aria-pressed", "false");
  render();
  window.scrollTo(0, 0);
};
$("q").oninput = () => {
  if (
    cat === "シミュレーター" ||
    cat === "パルスシーケンス・k-space" ||
    cat === "学習ロードマップ"
  )
    cat = "";
  render();
};
$("fav").onclick = () => {
  cat = "";
  only = true;
  $("q").value = "";
  render();
  window.scrollTo(0, 0);
};
fetch("./dictionary.json", { cache: "no-cache" })
  .then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.json();
  })
  .then((d) => {
    if (
      !Array.isArray(d) ||
      d.some((x) => !x.id || !x.title) ||
      new Set(d.map((x) => x.id)).size !== d.length
    )
      throw Error("Invalid dictionary");
    data = d;
    byId = new Map(d.map((x) => [x.id, x]));
    searchIndex = new Map(
      d.map((x) => [x.id, normalizeSearch(JSON.stringify(x))]),
    );
    categories();
    render();
  })
  .catch((e) => {
    $("homecount").textContent = $("count").textContent =
      "データを読み込めません。GitHub Pagesの公開状態を確認してください。";
  });
