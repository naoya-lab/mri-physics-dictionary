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
