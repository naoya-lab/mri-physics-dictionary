function ghostValues(deg) {
  const h = (deg * Math.PI) / 360;
  const main = deg === 180 ? 0 : Math.cos(h),
    ghost = Math.sin(h);
  return [
    main,
    ghost,
    main ? ghost / main : null,
    main ? (ghost / main) ** 2 : null,
  ];
}
function studyTable(rows) {
  const table = el("table");
  rows.forEach((row, i) => {
    const tr = el("tr");
    row.forEach((value) => tr.append(el(i ? "td" : "th", String(value))));
    table.append(tr);
  });
  return table;
}
function ghostLab(basic) {
  const box = el("section"),
    slider = el("input"),
    cv = el("canvas"),
    out = el("p"),
    label = el("label", "奇数行の位相差 ");
  slider.type = "range";
  slider.min = 0;
  slider.max = 180;
  slider.value = 60;
  label.append(slider);
  cv.width = 560;
  cv.height = 420;
  out.setAttribute("aria-live", "polite");
  box.append(
    el("h3", "EPIの往復と半視野移動（模式図）"),
    label,
    out,
    cv,
    el(
      "p",
      "左の矢印は収集方向、円の針は各行の位相誤差です。右は同じ被写体から再構成した振幅の模式図です。縦が位相方向で、明るさは誤差のない像を白とした相対値です。",
    ),
  );
  const fmt = (x) => (x === null ? "未定義" : x.toFixed(3));
  if (!basic)
    box.append(
      studyTable([
        ["位相差", "原像", "偽像", "振幅比", "二乗比"],
        ...[0, 30, 60, 90, 180].map((v) => [
          v + "°",
          ...ghostValues(v).map(fmt),
        ]),
      ]),
    );
  function draw() {
    const deg = +slider.value,
      [main, ghost, ratio] = ghostValues(deg);
    out.textContent =
      deg +
      "° ｜ 原像 " +
      fmt(main) +
      " ／ 偽像 " +
      fmt(ghost) +
      " ／ 振幅比 " +
      fmt(ratio) +
      "。" +
      (deg === 180
        ? "偶奇が逆向きで原像は完全に消えます。"
        : deg
          ? "角度差が大きいほど共通成分が減り、交互成分が増えます。移動距離は変わりません。"
          : "全行が揃うため偽像は消えます。");
    const c = cv.getContext("2d");
    c.clearRect(0, 0, 560, 420);
    c.font = "25px sans-serif";
    c.fillStyle = "#15334a";
    c.fillText("k空間　 誤差", 18, 30);
    c.fillText("再構成像", 330, 30);
    c.fillRect(275, 52, 280, 352);
    for (let i = 0; i < 8; i++) {
      const y = 74 + i * 44,
        a = i % 2 ? (deg * Math.PI) / 180 : 0;
      c.fillStyle = c.strokeStyle = i % 2 ? "#ba5013" : "#116689";
      c.fillText(i + " " + (i % 2 ? "←−−−" : "−−−→"), 12, y + 8);
      c.lineWidth = 3;
      c.beginPath();
      c.arc(210, y, 18, 0, 2 * Math.PI);
      c.moveTo(210, y);
      c.lineTo(210 + 18 * Math.cos(a), y - 18 * Math.sin(a));
      c.stroke();
    }
    [main, ghost].forEach((v, i) => {
      const y = 140 + 176 * i;
      c.fillStyle = "white";
      c.fillText(i ? "偽像" : "原像", 294, y - 47);
      c.fillStyle =
        "rgb(" +
        Array(3)
          .fill(Math.round(v * 255))
          .join(",") +
        ")";
      c.beginPath();
      c.ellipse(420, y, 66, 53, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = "#15334a";
      c.beginPath();
      c.arc(441, y - 10, 15, 0, Math.PI * 2);
      c.fill();
    });
    cv.setAttribute("aria-label", out.textContent);
  }
  slider.oninput = draw;
  draw();
  return box;
}
function studyFigure(d) {
  if (!d.visual) return dedicatedFigure(d);
  const box = el("figure"),
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  if (d.visual === "math") {
    svg.setAttribute("viewBox", "0 0 120 100");
    const path = document.createElementNS(svg.namespaceURI, "path");
    path.setAttribute("d", d.path);
    path.setAttribute("stroke", "#12638c");
    path.setAttribute("stroke-width", 2);
    path.setAttribute("fill", "none");
    svg.append(path);
  } else {
    svg.setAttribute("viewBox", "0 0 280 190");
    svg.innerHTML =
      '<circle cx="130" cy="94" r="70" fill="none" stroke="#809bad" stroke-dasharray="4"/><path stroke="#146397" fill="none" stroke-width="3" d="M130 94H200l-10 -6m10 6l-10 6"/><path stroke="#bd5816" fill="none" stroke-width="3" d="M200 94V160l-6 -10m6 10l6 -10"/><circle cx="130" cy="94" r="9" fill="white" stroke="black"/><circle cx="130" cy="94" r="3"/><text x="68" y="79">静磁場</text><text x="151" y="78">横成分</text><text x="207" y="145">トルク</text><text x="207" y="99">+x</text><text x="100" y="185">−y</text>';
  }
  box.append(
    svg,
    el(
      "figcaption",
      d.caption ||
        "陽子を静磁場の正のz側から見た図。中央の点は手前向きの磁場です。磁気モーメントの横成分が右向きの瞬間、トルクは下向きです。先端は破線上を時計回りに進みます。",
    ),
  );
  return box;
}
