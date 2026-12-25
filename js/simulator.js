(function () {
  const models = [
    {
      n: "T1回復",
      p: [["T1 (ms)", 100, 4000, 50, 1000]],
      x: ["時間 (ms)", 0, 5000, 10, 1000],
      y: [0, 1],
      f: (x, p) => 1 - Math.exp(-x / p[0]),
      unit: "M_z/M₀",
      eq: "M_z/M_0=1-e^{-t/T_1}",
      desc: "90°励起直後の縦磁化が熱平衡へ回復。",
    },
    {
      n: "T2減衰",
      p: [["T2 (ms)", 10, 500, 5, 100]],
      x: ["時間 (ms)", 0, 500, 1, 100],
      y: [0, 1],
      f: (x, p) => Math.exp(-x / p[0]),
      unit: "Mxy/Mxy(0)",
      eq: "M_{xy}/M_{xy}(0)=e^{-t/T_2}",
      desc: "横磁化のコヒーレンスが減衰。",
    },
    {
      n: "T2*とT2の比較",
      p: [
        ["T2 (ms)", 10, 500, 5, 100],
        ["T2′ (ms)", 10, 500, 5, 100],
      ],
      x: ["時間 (ms)", 0, 500, 1, 50],
      y: [0, 1],
      f: (x, p) => Math.exp(-x * (1 / p[0] + 1 / p[1])),
      f2: (x, p) => Math.exp(-x / p[0]),
      unit: "相対信号",
      eq: "1/T_2^*=1/T_2+1/T_2'",
      desc: "青：T2*、橙：T2。独立指数減衰モデル。",
    },
    {
      n: "反転回復",
      p: [["T1 (ms)", 200, 4000, 50, 1000]],
      x: ["TI (ms)", 0, 5000, 10, 700],
      y: [-1, 1],
      f: (x, p) => 1 - 2 * Math.exp(-x / p[0]),
      unit: "Mz/M₀",
      eq: "M_z/M_0=1-2e^{-TI/T_1}",
      desc: "完全反転と十分な回復を仮定。Null点は T1×ln2。",
    },
    {
      n: "Ernst角・SPGR",
      p: [
        ["TR (ms)", 5, 500, 5, 20],
        ["T1 (ms)", 100, 4000, 50, 1000],
      ],
      x: ["フリップ角 (°)", 0, 180, 1, 12],
      y: [0, 1],
      f: (x, p) => {
        let e = Math.exp(-p[0] / p[1]),
          a = (x * Math.PI) / 180;
        return (
          ((1 - e) * Math.sin(a)) /
          (1 - e * Math.cos(a)) /
          Math.sqrt((1 - e) / (1 + e))
        );
      },
      unit: "最大値で規格化した信号",
      eq: "\\alpha_E=\\cos^{-1}(e^{-TR/T_1})",
      desc: "完全スポイル、一定TE。信号最大角とコントラスト最大角は異なる。",
    },
    {
      n: "Dixon・水脂肪位相差",
      p: [["B0 (T)", 0.5, 7, 0.1, 3]],
      x: ["TE (ms)", 0, 10, 0.01, 2.24],
      y: [-1, 1],
      f: (x, p) => Math.cos((2 * Math.PI * 42.577 * p[0] * 3.5 * x) / 1000),
      unit: "脂肪の同相成分",
      eq: "\\Delta\\phi=2\\pi\\Delta f\\,TE",
      desc: "水を基準にした脂肪位相。単一脂肪ピーク3.5 ppm近似。",
    },
    {
      n: "EPI歪み",
      p: [
        ["位相方向BW (Hz/pixel)", 5, 100, 1, 17],
        ["画素寸法 (mm)", 0.5, 5, 0.1, 2],
      ],
      x: ["周波数ずれ (Hz)", -200, 200, 1, 100],
      y: [-200, 200],
      f: (x, p) => (x / p[0]) * p[1],
      unit: "位置ずれ (mm)",
      eq: "\\Delta x=\\frac{\\Delta f}{BW_{PE}}\\Delta x_{pixel}",
      desc: "符号は位相エンコード方向の規約に依存。",
    },
    {
      n: "ADC・b値",
      p: [["ADC (10⁻³ mm²/s)", 0.1, 3, 0.05, 0.8]],
      x: ["b値 (s/mm²)", 0, 3000, 10, 1000],
      y: [0, 1],
      f: (x, p) => Math.exp((-x * p[0]) / 1000),
      unit: "S/S₀",
      eq: "S/S_0=e^{-b\\,ADC}",
      desc: "単一指数拡散モデル。T2やノイズの影響は含めない。",
    },
    {
      n: "RFフリップ角",
      p: [["B1+ (μT)", 1, 25, 0.1, 5.9]],
      x: ["RF時間 (ms)", 0, 5, 0.01, 1],
      y: [-1, 1],
      f: (x, p) => Math.cos((2 * Math.PI * 42.577 * p[0] * x) / 1000),
      f2: (x, p) => Math.sin((2 * Math.PI * 42.577 * p[0] * x) / 1000),
      unit: "相対磁化",
      eq: "\\alpha=\\gamma B_1^+\\tau",
      desc: "青：縦磁化、橙：横磁化（符号付き）。共鳴・矩形RF。",
    },
    {
      n: "パラレルイメージング",
      p: [["g-factor", 1, 3, 0.05, 1]],
      x: ["加速率 R", 1, 8, 1, 2],
      y: [0, 1],
      f: (x, p) => 1 / (p[0] * Math.sqrt(x)),
      unit: "SNR/SNR₀",
      eq: "\\mathrm{SNR}_R/\\mathrm{SNR}_0=1/(g\\sqrt R)",
      desc: "R≥1の理想化モデル。gは実際には位置とRに依存。",
    },
  ];
  const E = (t, s) => {
    let e = document.createElement(t);
    if (s != null) e.textContent = s;
    return e;
  };
  const root = document.getElementById("simlab");
  let timer = null,
    model,
    sliders = [],
    pos,
    canvas,
    out,
    eq,
    desc,
    params,
    play;
  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
    if (play) play.textContent = "▶ 再生";
  }
  function formula(node, tex) {
    node.textContent = tex;
    if (window.katex)
      try {
        katex.render(tex, node, {
          displayMode: true,
          throwOnError: true,
          trust: false,
        });
      } catch {}
  }
  function range(spec, host) {
    let label = E("label"),
      o = E("output"),
      s = E("input");
    s.type = "range";
    [s.min, s.max, s.step, s.value] = spec.slice(1);
    label.append(document.createTextNode(spec[0] + "："), o, s);
    host.append(label);
    s.oninput = draw;
    return { s, o };
  }
  function draw() {
    let p = sliders.map((z) => +z.s.value),
      x = +pos.s.value;
    sliders.forEach((z) => (z.o.value = z.s.value));
    pos.o.value = x;
    let m = model,
      c = canvas.getContext("2d"),
      w = canvas.width,
      h = canvas.height,
      L = 55,
      R = w - 18,
      T = 16,
      B = h - 42,
      lo = m.y[0],
      hi = m.y[1],
      X = (v) => L + ((R - L) * (v - m.x[1])) / (m.x[2] - m.x[1]),
      Y = (v) => B - ((B - T) * (v - lo)) / (hi - lo);
    c.clearRect(0, 0, w, h);
    c.font = "15px system-ui";
    c.lineWidth = 1;
    c.strokeStyle = "#b3c4d1";
    c.fillStyle = "#183147";
    for (let j = 0; j <= 4; j++) {
      let v = lo + ((hi - lo) * j) / 4;
      c.beginPath();
      c.moveTo(L, Y(v));
      c.lineTo(R, Y(v));
      c.stroke();
      c.fillText(Number(v.toFixed(2)), 4, Y(v) + 5);
    }
    for (let j = 0; j <= 4; j++) {
      let v = m.x[1] + ((m.x[2] - m.x[1]) * j) / 4;
      c.fillText(Number(v.toFixed(2)), X(v) - 12, B + 20);
    }
    c.save();
    c.beginPath();
    c.rect(L, T, R - L, B - T);
    c.clip();
    function curve(f, color) {
      c.strokeStyle = color;
      c.lineWidth = 3;
      c.beginPath();
      for (let i = 0; i <= 240; i++) {
        let v = m.x[1] + ((m.x[2] - m.x[1]) * i) / 240;
        i ? c.lineTo(X(v), Y(f(v, p))) : c.moveTo(X(v), Y(f(v, p)));
      }
      c.stroke();
    }
    curve(m.f, "#1766a0");
    if (m.f2) curve(m.f2, "#c25b16");
    c.strokeStyle = "#72859a";
    c.setLineDash([4, 4]);
    c.beginPath();
    c.moveTo(X(x), T);
    c.lineTo(X(x), B);
    c.stroke();
    c.setLineDash([]);
    c.fillStyle = "#1766a0";
    c.beginPath();
    c.arc(X(x), Y(m.f(x, p)), 6, 0, Math.PI * 2);
    c.fill();
    if (m.f2) {
      c.fillStyle = "#c25b16";
      c.beginPath();
      c.arc(X(x), Y(m.f2(x, p)), 6, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
    out.textContent =
      m.unit +
      "： " +
      m.f(x, p).toFixed(4) +
      (m.f2 ? " ／ 比較値 " + m.f2(x, p).toFixed(4) : "");
    const reasons = [
      "平衡との差が指数的に減り、現在の未回復分は" +
        (100 * (1 - m.f(x, p))).toFixed(1) +
        "%です。",
      "位相のばらつきで横磁化が減ります。経過はT2の" +
        (x / p[0]).toFixed(2) +
        "倍です。",
      "局所磁場差の寄与も加わるため、合成時定数は" +
        (1 / (1 / p[0] + 1 / p[1])).toFixed(1) +
        " msに短縮します。",
      x < p[0] * Math.log(2)
        ? "反転後の縦成分はまだ負です。"
        : "ゼロを通過し平衡に近づきます。",
      "角度を大きくすると横成分が増える一方、次の励起までの回復が追いつかなくなります。",
      "同相成分は相対位相の余弦なので、半周ごとに正負が入れ替わります。",
      "一画素の帯域幅で割ると" + (x / p[0]).toFixed(2) + "画素のずれです。",
      "拡散による位相のばらつきで減衰します。指数の大きさは" +
        ((x * p[0]) / 1000).toFixed(2) +
        "です。",
      "回転角は振幅と時間の積に比例し、現在は" +
        ((360 * 42.577 * p[0] * x) / 1000).toFixed(1) +
        "°です。",
      "測定数の減少と再構成の雑音増幅で、SNRを" +
        (p[0] * Math.sqrt(x)).toFixed(2) +
        "で割った値です。",
    ];
    out.textContent += " ／ " + reasons[models.indexOf(m)];
    if (m.n.startsWith("Ernst"))
      out.textContent +=
        " ／ Ernst角 " +
        ((Math.acos(Math.exp(-p[0] / p[1])) * 180) / Math.PI).toFixed(2) +
        "°";
    if (m.n === "反転回復")
      out.textContent +=
        " ／ Null点 " + (p[0] * Math.log(2)).toFixed(1) + " ms";
    if (m.n.startsWith("Dixon")) {
      let phase = (2 * Math.PI * 42.577 * p[0] * 3.5 * x) / 1000;
      out.textContent +=
        " ／ 位相差 " + ((phase * 180) / Math.PI).toFixed(1) + "°";
      vector(phase);
    } else if (m.n.startsWith("RF"))
      vector((2 * Math.PI * 42.577 * p[0] * x) / 1000);
    else document.getElementById("vectorlab").hidden = true;
  }
  function vector(a) {
    let v = document.getElementById("vectorlab");
    v.hidden = false;
    let c = v.getContext("2d");
    c.clearRect(0, 0, 300, 180);
    c.strokeStyle = "#b3c4d1";
    c.beginPath();
    c.moveTo(30, 90);
    c.lineTo(270, 90);
    c.moveTo(150, 10);
    c.lineTo(150, 170);
    c.stroke();
    function arrow(x, y, col) {
      c.strokeStyle = col;
      c.lineWidth = 4;
      c.beginPath();
      c.moveTo(150, 90);
      c.lineTo(x, y);
      c.stroke();
      c.fillStyle = col;
      c.beginPath();
      c.arc(x, y, 6, 0, Math.PI * 2);
      c.fill();
    }
    arrow(150, 20, "#c25b16");
    arrow(150 + 70 * Math.sin(a), 90 - 70 * Math.cos(a), "#1766a0");
    c.fillStyle = "#183147";
    c.font = "12px system-ui";
    c.fillText("橙：基準 ／ 青：回転ベクトル", 10, 175);
  }
  let sel = E("select");
  sel.setAttribute("aria-label", "シミュレーター選択");
  models.forEach((m, i) => {
    let o = E("option", m.n);
    o.value = i;
    sel.append(o);
  });
  root.append(sel);
  desc = E("p");
  eq = E("div");
  eq.className = "formula";
  params = E("div");
  let xhost = E("div");
  out = E("p");
  out.setAttribute("aria-live", "off");
  canvas = E("canvas");
  canvas.width = 680;
  canvas.height = 300;
  canvas.setAttribute("aria-label", "相対値グラフ");
  let v = E("canvas");
  v.id = "vectorlab";
  v.width = 300;
  v.height = 180;
  v.hidden = true;
  play = E("button", "▶ 再生");
  let reset = E("button", "最初に戻る");
  play.onclick = () => {
    if (timer) return stop();
    if (+pos.s.value >= +pos.s.max) pos.s.value = pos.s.min;
    play.textContent = "Ⅱ 停止";
    timer = setInterval(() => {
      let next =
        +pos.s.value + Math.max(+pos.s.step, (+pos.s.max - +pos.s.min) / 100);
      pos.s.value = Math.min(+pos.s.max, next);
      draw();
      if (+pos.s.value >= +pos.s.max) stop();
    }, 70);
  };
  reset.onclick = () => {
    stop();
    pos.s.value = pos.s.min;
    draw();
  };
  root.append(desc, eq, params, xhost, play, reset, out, canvas, v);
  function choose() {
    stop();
    model = models[+sel.value];
    desc.textContent =
      model.desc +
      " 教育用の理想モデルです。実測では磁場や組織の不均一性、装置の補正などで値が変わります。";
    formula(eq, model.eq);
    params.replaceChildren();
    xhost.replaceChildren();
    sliders = model.p.map((p) => range(p, params));
    pos = range(model.x, xhost);
    draw();
  }
  sel.onchange = choose;
  window.mriInitSim = () => {
    if (!model) choose();
  };
  window.mriChooseSim = (i) => {
    if (!models[i]) return;
    sel.value = String(i);
    choose();
  };
  window.addEventListener("load", () => {
    if (model) formula(eq, model.eq);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  root.closest("details").addEventListener("toggle", () => {
    if (!root.closest("details").open) stop();
  });
  window.mriStepPlayer = function (steps) {
    if (!Array.isArray(steps) || !steps.length)
      return E("p", "途中式は未登録です。");
    let box = E("section"),
      speed = E("select"),
      counter = E("small"),
      body = E("p"),
      math = E("div"),
      prev = E("button", "◀ 前へ"),
      next = E("button", "次へ ▶"),
      run = E("button", "▶ 自動再生"),
      i = 0,
      t = null;
    for (let v of [1000, 2500, 5000]) {
      let o = E("option", v / 1000 + " 秒/式");
      o.value = v;
      speed.append(o);
    }
    speed.value = "2500";
    speed.onchange = () => halt();
    math.className = "formula";
    function halt() {
      if (t) clearInterval(t);
      t = null;
      run.textContent = "▶ 自動再生";
    }
    function show() {
      counter.textContent =
        "STEP " +
        (i + 1) +
        " / " +
        steps.length +
        "　" +
        (steps[i].title || "");
      body.textContent = steps[i].text;
      formula(math, steps[i].latex);
      prev.disabled = i === 0;
      next.disabled = i === steps.length - 1;
    }
    prev.onclick = () => {
      halt();
      i = Math.max(0, i - 1);
      show();
    };
    next.onclick = () => {
      halt();
      i = Math.min(steps.length - 1, i + 1);
      show();
    };
    run.onclick = () => {
      if (t) return halt();
      if (i === steps.length - 1) i = 0;
      show();
      run.textContent = "Ⅱ 停止";
      t = setInterval(() => {
        if (
          !box.isConnected ||
          !box.closest("details")?.open ||
          document.hidden ||
          i === steps.length - 1
        )
          return halt();
        i++;
        show();
      }, +speed.value);
    };
    box.append(counter, body, math, prev, next, run, speed);
    show();
    return box;
  };
})();
