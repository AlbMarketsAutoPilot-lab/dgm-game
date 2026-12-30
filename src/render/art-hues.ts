// The colors of bars with names (bar graphs, strip diagrams): a bar named after a color has that color, so that "Yellow"
// is never a red bar. [the bar, its edge]
export const NAMED: Record<string, [string, string]> = {
  red: ["#e8a0a0", "#b0453a"], blue: ["#9cc0ea", "#3d6db3"], green: ["#a8d49a", "#4e8c38"], yellow: ["#f7dd6a", "#c99a1c"],
  orange: ["#f5b87a", "#b9621b"], purple: ["#c7aee6", "#6f4aa8"], pink: ["#f5b8d0", "#b4527f"], white: ["#ffffff", "#8a7f95"],
  black: ["#6b6472", "#2b1248"], brown: ["#c9a07a", "#7a4f28"], gray: ["#cfcad6", "#77707f"],
};
const TURN = ["red", "blue", "green", "yellow"];
/** The colors of bar number `i` with the name `l`. */
export const barHue = (l: string, i: number): [string, string] => NAMED[l.toLowerCase()] ?? NAMED[TURN[i % 4]];
