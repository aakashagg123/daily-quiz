// Bar, line and donut charts for DILR, drawn as vectors. Every value is written on the chart,
// so no answer depends on judging a length by eye. Text is set with textContent only.
const NS = "http://www.w3.org/2000/svg";
const W = 360;

function el(name, attrs = {}, text) {
  const node = document.createElementNS(NS, name);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  if (text !== undefined) node.textContent = text;
  return node;
}

const words = (chart) => chart.series.map((s) => `${s.name}: ${chart.labels.map((l, i) => `${l} ${s.values[i]}`).join(", ")}`).join(". ");

function axes(svg, chart) {
  const H = 230, left = 8, right = W - 8, base = H - 26, top = 26;
  const values = chart.series.flatMap((s) => s.values);
  // Bars start at zero. Lines may start higher, which is safe because each point is labelled.
  const low = chart.type === "line" ? Math.min(...values) * 0.7 : 0;
  const high = Math.max(...values);
  const y = (v) => base - ((v - low) / (high - low || 1)) * (base - top);
  const slot = (right - left) / chart.labels.length;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.append(el("line", { x1: left, x2: right, y1: base, y2: base, class: "chart__axis" }));
  chart.labels.forEach((label, i) => svg.append(el("text", { x: left + slot * (i + 0.5), y: H - 8, class: "chart__label" }, label)));
  return { y, base, slot, x: (i) => left + slot * (i + 0.5) };
}

function bar(svg, chart) {
  const { y, base, slot, x } = axes(svg, chart);
  const n = chart.series.length, width = Math.min(36, (slot * 0.8) / n);
  chart.series.forEach((s, k) => s.values.forEach((v, i) => {
    const at = x(i) + (k - (n - 1) / 2) * width;
    svg.append(el("rect", { x: at - width / 2 + 1, y: y(v), width: width - 2, height: base - y(v), rx: 3, class: `chart__fill--${k}` }),
      el("text", { x: at, y: y(v) - 5, class: "chart__value" }, v));
  }));
}

function line(svg, chart) {
  const { y, x } = axes(svg, chart);
  const two = chart.series.length > 1;
  chart.series.forEach((s, k) => {
    svg.append(el("polyline", { points: s.values.map((v, i) => `${x(i)},${y(v)}`).join(" "), class: `chart__line chart__line--${k}` }));
    s.values.forEach((v, i) => {
      // With two lines, the higher value is written above and the lower one below.
      const other = chart.series[1 - k]?.values[i];
      const above = !two || v > other || (v === other && k === 0);
      svg.append(el("circle", { cx: x(i), cy: y(v), r: 4, class: `chart__fill--${k}` }),
        el("text", { x: x(i), y: y(v) + (above ? -9 : 17), class: "chart__value" }, v));
    });
  });
}

function donut(svg, chart) {
  const R = 78, C = 2 * Math.PI * R, cx = 96, cy = 100;
  svg.setAttribute("viewBox", `0 0 ${W} 200`);
  let done = 0;
  chart.series[0].values.forEach((v, i) => {
    svg.append(el("circle", { cx, cy, r: R, class: `chart__ring chart__line--${i}`, "stroke-dasharray": `${(v / 100) * C - 2} ${C}`,
      "stroke-dashoffset": -done * C, transform: `rotate(-90 ${cx} ${cy})` }));
    done += v / 100;
    const row = 40 + i * 30;
    svg.append(el("rect", { x: 200, y: row - 11, width: 14, height: 14, rx: 3, class: `chart__fill--${i}` }),
      el("text", { x: 222, y: row + 1, class: "chart__key" }, `${chart.labels[i]} ${v}%`));
  });
}

export function drawChart(chart) {
  const figure = document.createElement("figure");
  figure.className = "card chart";
  const title = document.createElement("figcaption");
  title.textContent = chart.type === "donut" ? `${chart.title}. ${chart.total}` : chart.title.toLowerCase().includes(chart.unit.toLowerCase()) ? chart.title : `${chart.title} (${chart.unit})`;
  const svg = el("svg", { role: "img", "aria-label": `${title.textContent}. ${words(chart)}` });
  ({ bar, line, donut })[chart.type](svg, chart);
  figure.append(title, svg);
  if (chart.type !== "donut" && chart.series.length > 1) {
    const key = document.createElement("p");
    key.className = "chart__legend small";
    chart.series.forEach((s, k) => {
      const item = document.createElement("span");
      const dot = el("svg", { viewBox: "0 0 10 10", class: "chart__dot", "aria-hidden": "true" });
      dot.append(el("circle", { cx: 5, cy: 5, r: 5, class: `chart__fill--${k}` }));
      item.append(dot, s.name);
      key.append(item);
    });
    figure.append(key);
  }
  return figure;
}
