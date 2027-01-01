// Reading fonts. Inter is served by this site. The others are used only if the device has them:
// most are the reading fonts that Apple ships and also offers in Apple Books.
const named = (name, fallback = "serif") => ({ stack: `"${name}", ${fallback}`, probe: name });

export const FONTS = [
  { id: "inter", name: "Inter", stack: '"Inter", system-ui, sans-serif' },
  { id: "sf", name: "San Francisco", stack: "system-ui, -apple-system, sans-serif", apple: true },
  { id: "newyork", name: "New York", stack: 'ui-serif, "New York", serif', apple: true },
  { id: "georgia", name: "Georgia", ...named("Georgia") },
  { id: "palatino", name: "Palatino", ...named("Palatino") },
  { id: "charter", name: "Charter", ...named("Charter") },
  { id: "iowan", name: "Iowan", ...named("Iowan Old Style") },
  { id: "athelas", name: "Athelas", ...named("Athelas") },
  { id: "seravek", name: "Seravek", ...named("Seravek", "sans-serif") },
  { id: "times", name: "Times New Roman", ...named("Times New Roman") },
];

// A missing font falls back, so its width equals the fallback's width.
export function available(font) {
  if (font.apple) return /Mac|iPhone|iPad/.test(navigator.userAgent);
  if (!font.probe) return true;
  const g = document.createElement("canvas").getContext("2d");
  const width = (family) => { g.font = `72px ${family}`; return g.measureText("Little Leaves 0123456789 mmmwwwiii").width; };
  return ["monospace", "serif", "sans-serif"].some((base) => width(`"${font.probe}", ${base}`) !== width(base));
}

export function applyFont(id) {
  const { stack } = FONTS.find((f) => f.id === id) ?? FONTS[0];
  for (const name of ["--font-body", "--font-display"]) document.documentElement.style.setProperty(name, stack);
}
