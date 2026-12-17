export const accents: Record<string, string> = {
  Lime: "#A4C400",
  Green: "#60A917",
  Emerald: "#008A00",
  Teal: "#00ABA9",
  Cyan: "#1BA1E2",
  Cobalt: "#0050EF",
  Indigo: "#6A00FF",
  Violet: "#AA00FF",
  Pink: "#F472D0",
  Magenta: "#D80073",
  Crimson: "#A20025",
  Red: "#E51400",
  Orange: "#FA6800",
  Amber: "#F0A30A",
  Yellow: "#E3C800",
  Brown: "#825A2C",
  Olive: "#6D8764",
  Steel: "#647687",
  Mauve: "#76608A",
  Taupe: "#87794E",
};
export function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
