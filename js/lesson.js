function inlineStudySim(d) {
  const configs = {
    "mri-118": {
      fields: [
        ["RF振幅 (μT)", 12, 0, 30, 0.1],
        ["パルス幅 (ms)", 1, 0.1, 10, 0.1],
        ["周期 (ms)", 9, 0.1, 100, 0.1],
      ],
      calc: ([b, w, p]) =>
        w > p
          ? "パルス幅は周期以下にしてください。"
          : "Duty比 " +
            ((100 * w) / p).toFixed(2) +
            "% ／ B1+rms " +
            (b * Math.sqrt(w / p)).toFixed(3) +
            " μT ／ 平均振幅 " +
            ((b * w) / p).toFixed(3) +
            " μT",
      note: "矩形パルス・周期一定の理想モデル。装置の安全判定には使用しない。",
    },
    "mri-119": {
      fields: [
        ["TE1 (ms)", 20, 0, 200, 1],
        ["TE2 (ms)", 60, 1, 300, 1],
        ["信号1", 100, 1, 1000, 1],
        ["信号2", 50, 1, 1000, 1],
      ],
      calc: ([t, u, a, b]) =>
        u <= t || a <= b
          ? "TE2 > TE1、信号1 > 信号2 が必要です。"
          : (() => {
              const T = (u - t) / Math.log(a / b);
              return (
                "T2 " +
                T.toFixed(2) +
                " ms ／ S0 " +
                (a * Math.exp(t / T)).toFixed(2)
              );
            })(),
      note: "二点単一指数モデル。実測では多点フィット、刺激エコー・雑音等の補正が必要。",
    },
    "mri-87": {
      fields: [
        ["造影前T1 (ms)", 800, 100, 3000, 10],
        ["縦緩和能 (L/mmol/s)", 6, 0, 15, 0.1],
        ["濃度 (mmol/L)", 0.2, 0, 2, 0.01],
      ],
      calc: ([t, r, c]) =>
        "造影後T1 " + (1000 / (1000 / t + r * c)).toFixed(2) + " ms",
      note: "緩和能一定の線形モデル。投与量の計算には使用しない。",
    },
  };
  const c = configs[d.id === "mri-84" ? "mri-87" : d.id];
  if (!c) return null;
  const section = el("section");
  section.append(el("h3", "操作型計算シミュレーター"));
  const inputs = [],
    outputs = [];
  for (const [name, v, min, max, step] of c.fields) {
    const label = el("label", name + " "),
      input = el("input"),
      out = el("span", String(v));
    input.type = "range";
    input.min = min;
    input.max = max;
    input.step = step;
    input.value = v;
    label.append(input, out);
    section.append(label, el("p"));
    inputs.push(input);
    outputs.push(out);
  }
  const result = el("p");
  result.setAttribute("aria-live", "polite");
  const refresh = () => {
    const vals = inputs.map((i) => Number(i.value));
    outputs.forEach((o, i) => (o.textContent = String(vals[i])));
    result.textContent = c.calc(vals);
  };
  inputs.forEach((i) => i.addEventListener("input", refresh));
  section.append(result, el("p", c.note, "hint"));
  refresh();
  return section;
}
function clinicalGuideView(d) {
  const g = d.clinicalGuide;
  if (!g) return null;
  const s = el("section");
  s.append(el("h3", "臨床MRI：撮像と画像評価"));
  const images =
    d.id === "mri-103"
      ? [
          [
            "専用解剖図・対応する矢状断PD脂肪抑制MRI",
            "Posterior medial meniscus anatomy, with its corresponding structures.webp",
            "Taneja AK et al., Insights Imaging 12, 134 (2021)",
            "CC BY 4.0",
            "https://creativecommons.org/licenses/by/4.0/",
            "内側半月板後角、半月板関節包靱帯、半月板脛骨靱帯の位置関係。",
          ],
          [
            "半月板断裂の実MRI",
            "MRI meniscus tear.jpg",
            "Ciernik M",
            "CC BY-SA 4.0",
            "https://creativecommons.org/licenses/by-sa/4.0/",
            "半月板断裂の症例画像。",
          ],
        ]
      : [];
  for (const [title, file, author, license, licenseUrl, caption] of images) {
    const f = el("figure");
    f.style.margin = "12px 0";
    const a = el("a");
    a.href =
      "https://commons.wikimedia.org/wiki/File:" +
      encodeURIComponent(file.replaceAll(" ", "_"));
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    const img = el("img");
    img.src =
      "https://commons.wikimedia.org/wiki/Special:FilePath/" +
      encodeURIComponent(file.replaceAll(" ", "_"));
    img.alt = title;
    img.loading = "lazy";
    img.referrerPolicy = "no-referrer";
    img.style.cssText =
      "display:block;width:100%;height:auto;object-fit:contain";
    img.onerror = () => {
      img.hidden = true;
      a.append(el("span", "画像を原典で開く"));
    };
    a.append(img);
    const c = el("figcaption", caption + " ／ " + author + " ／ 原図未改変・");
    const l = el("a", license);
    l.href = licenseUrl;
    l.target = "_blank";
    l.rel = "noopener noreferrer";
    c.append(l);
    f.append(el("h4", title), a, c);
    s.append(f);
  }
  const clinicalSources = {
    "mri-104": [
      [
        "正常腱：図1・3断面",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC8039565/",
      ],
      [
        "部分断裂・完全断裂の症例図",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC8039832/",
      ],
    ],
    "mri-108": [
      [
        "TFCC解剖・断裂・撮像体位（図2）",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC5594018/",
      ],
    ],
    "mri-109": [
      [
        "血管腫：T2と経時的造影（図1）",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC4528273/",
      ],
    ],
    "mri-114": [
      [
        "直腸癌の実MRI・筋層外進展（図6）",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC5703668/",
      ],
    ],
  };
  const links = [
    ...(clinicalSources[d.id] || []),
    ...(d.clinicalGuide?.imageReferences || []).map((x) => [x.label, x.url]),
  ];
  if (links.length) {
    s.append(el("h4", "実画像・解剖の原典"));
    for (const [label, url] of links) {
      const a = el("a", label);
      a.href = url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      const p = el("p");
      p.append(a);
      s.append(p);
    }
  }
  if (!images.length)
    s.append(
      el(
        "p",
        "アプリ内の専用画像は未登録です。原典リンクで画像・資料を確認してください（転載ではありません）。",
        "hint",
      ),
    );
  for (const [k, t] of [
    ["anatomy", "解剖"],
    ["planning", "位置決め・撮像範囲"],
    ["protocol", "推奨シーケンスと目的"],
    ["findings", "画像所見"],
    ["pitfalls", "注意点・鑑別"],
  ]) {
    if (g[k]) s.append(el("h3", t), el("p", g[k]));
  }
  if (g.reference && /^https:\/\//.test(g.reference)) {
    const link = el("a", "参考文献・原典を開く");
    link.href = g.reference;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    s.append(link);
  }
  return s;
}
function buildLesson(det, d) {
  let l = d.learning || {},
    body = el("section"),
    nav = el("div", "", "levels");
  det.append(nav, body);
  function show(level) {
    body.replaceChildren();
    for (let b of nav.children)
      b.setAttribute("aria-pressed", b.dataset.level === level);
    function section(t, v) {
      if (v) {
        body.append(el("h3", t), el("p", v));
      }
    }
    body.append(
      el(
        "h3",
        {
          basic: "初級：直感で理解",
          middle: "中級：公式と臨床",
          advanced: "上級：数学的導出",
        }[level],
      ),
    );
    if (level === "basic") section("一言でいうと", l.intro || d.explanation);
    section("学ぶ目的", l.goal || d.title);
    if (level === "basic") {
      section("前提知識", l.prior);
      section("用語", l.terms);
      section("何が起きるか・その理由", l.cause);
    }
    if (level === "middle")
      section("物理モデルと実用", l.middle || d.explanation);
    let fig =
      level === "basic"
        ? d.visual === "ghost"
          ? ghostLab(true)
          : studyFigure(d)
        : null;
    if (fig) body.append(el("h3", "物理模式図"), fig);
    if (level === "basic" && d.diagram?.length) {
      body.append(el("h3", "原理の流れ"));
      let f = el("ol");
      for (let x of d.diagram) f.append(el("li", x));
      body.append(f);
    }
    if (level === "basic" || d.category !== "数学基礎")
      section("MRIで必要な理由", l.why);
    if (level !== "advanced") {
      const clinical = clinicalGuideView(d);
      if (clinical) body.append(clinical);
    }
    body.append(el("h3", "前提知識・関連項目"));
    related(body, d, [...(l.prerequisites || []), ...(l.related || [])]);
    if (level !== "basic") {
      body.append(el("h3", d.title + " ・公式と定義"), mathBox(d));
      if (d.symbols && Object.keys(d.symbols).length)
        body.append(
          studyTable([["記号", "意味・単位"], ...Object.entries(d.symbols)]),
        );
      const terms = [
        d.explanation,
        l.middle,
        ...(d.steps?.map((s) => s.text) || []),
      ].join(" ");
      const matches = data
        .filter(
          (x) =>
            x.category === "数学基礎" &&
            x.id !== d.id &&
            x.title.split("・").some((t) => terms.includes(t)),
        )
        .map((x) => x.id);
      if (/DFT/.test(terms)) matches.push("mri-138");
      if (d.visual === "ghost") matches.push("mri-133", "mri-135", "mri-139");
      if (matches.length) {
        body.append(el("h3", "導出で使う数学"));
        related(body, d, matches);
      }
      section("成立条件", l.conditions);
    }
    if (level === "middle") {
      if (d.worked) {
        body.append(el("h3", "数値代入と途中計算"));
        d.worked.forEach((tex, i) => {
          const box = mathBox({ latex: [tex] });
          if (i === d.worked.length - 1) box.classList.add("final");
          body.append(box);
        });
      }
      section("単位と結果の読み方", l.dimension);
      if (d.category !== "数学基礎") section("計算例", d.example);
      section("臨床応用", l.clinical);
      section("GE装置との関係", l.ge);
    }
    if (level === "advanced") {
      if (d.category !== "数学基礎") section("詳細な原理", d.explanation);

      body.append(el("h3", "導出の途中式"));
      for (let [i, s] of (d.steps || []).entries())
        body.append(
          el("h3", "STEP " + (i + 1) + "　" + (s.title || s.text)),
          ...(s.title ? [el("p", s.text)] : []),
          mathBox({ latex: [s.latex], formula: s.latex }),
        );
      if (d.steps?.length) {
        let p = el("details");
        p.append(el("summary", "途中式の再生"), window.mriStepPlayer(d.steps));
        body.append(p);
      }
    }
    if (level !== "advanced") {
      const inlineSim = inlineStudySim(d);
      if (inlineSim) body.append(inlineSim);
    }
    if (level !== "basic" && d.visual === "ghost") body.append(ghostLab(false));
    if (stages[0][1].includes(Number(d.id.slice(4))))
      section(
        "安全上の注意",
        "教育用の理想モデルです。計算結果から実際の検査実施可否を判断できません。",
      );
    if (Number.isInteger(l.sim)) {
      let b = el("button", "対応シミュレーターを開く");
      b.onclick = () => {
        rememberLesson();
        cat = "シミュレーター";
        only = false;
        $("q").value = "";
        render();
        window.mriChooseSim(l.sim);
        $("returnlesson").hidden = false;
      };
      body.append(b);
    }
    if (level !== "advanced") section("よくある誤解", l.misconception);
    if (level === "basic" && l.quiz) {
      body.append(el("h3", "理解度確認"), el("p", l.quiz.q));
      let a = el("details");
      a.append(el("summary", "解答を見る"), el("p", l.quiz.a));
      body.append(a);
    }
    let done = el(
      "button",
      completed.includes(d.id) ? "✓ 学習済み" : "学習済みにする",
    );
    done.onclick = () => {
      completed = completed.includes(d.id)
        ? completed.filter((x) => x !== d.id)
        : [...completed, d.id];
      try {
        localStorage.setItem("mri-completed", JSON.stringify(completed));
      } catch {}
      done.textContent = completed.includes(d.id)
        ? "✓ 学習済み"
        : "学習済みにする";
    };
    body.append(done, el("h3", "参考資料"));
    for (const source of (d.source || "").split(/\s*;\s*/).filter(Boolean)) {
      const p = el("p");
      const match = source.match(/https?:\/\/[^\s]+/);
      if (match) {
        const link = el("a", source);
        link.href = match[0];
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        p.append(link);
      } else p.textContent = source;
      body.append(p);
    }
    body.append(el("p", d.status));
    if (!l.intro)
      body.append(el("p", "初学者向け個別解説は順次整備中です。", "hint"));
  }
  for (let [key, name] of [
    ["basic", "初級"],
    ["middle", "中級"],
    ["advanced", "上級"],
  ]) {
    let b = el("button", name);
    b.dataset.level = key;
    b.onclick = () => show(key);
    nav.append(b);
  }
  show("basic");
}
