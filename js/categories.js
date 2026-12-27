const homeGroups = [
  ["基礎・数学", ["数学基礎", "基礎物理", "熱物理", "緩和"]],
  ["シーケンス", ["基本シーケンス", "RFパルス", "脂肪抑制", "画像コントラスト", "DWI", "MRA・灌流", "定量MRI", "パルスシーケンス・k-space"]],
  ["撮像・画像再構成", ["撮像条件", "k空間", "画像再構成", "アーチファクト"]],
  ["安全・造影剤", ["RF・安全", "MRI造影剤"]],
  ["臨床MRI", ["脳・頭頸部", "脊椎・末梢神経", "運動器", "腹部", "骨盤", "心臓", "乳房"]],
  ["シミュレーター", ["シミュレーター"]],
];
const groupKey = (name) => "group:" + name;
const navigationCategory = (d) => {
  if (d.category === "シーケンス") return "基本シーケンス";
  if (d.category === "位置情報・k空間") return "k空間";
  return d.category;
};
function navigationGroups() {
  const known = new Set(homeGroups.flatMap(([, children]) => children));
  const extra = [...new Set(data.map(navigationCategory))].filter(c => !known.has(c));
  return extra.length ? [...homeGroups, ["その他", extra]] : homeGroups;
}
function activeGroup() {
  return navigationGroups().find(([name]) => groupKey(name) === cat);
}
