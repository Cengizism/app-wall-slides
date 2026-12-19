export const columns = 30;
export const rows = 8;

function wrap(text: string) {
  const lines = [];
  let line = "";
  for (let word of text.trim().toUpperCase().split(/\s+/)) {
    if (line && line.length + word.length + 1 > columns) {
      lines.push(line);
      line = "";
    }
    while (word.length > columns) {
      lines.push(word.slice(0, columns));
      word = word.slice(columns);
    }
    line = line ? line + " " + word : word;
  }
  return [...lines, line];
}

interface Slide {
  lines: string[];
  cite?: string;
  symbol?: string;
}

export function paginate({ lines, cite, symbol }: Slide) {
  const groups = lines.map(wrap);
  if (cite) {
    const credit = wrap(cite);
    const last = groups.at(-1);
    if (last && last.length + credit.length < rows)
      last.push(symbol ?? "", ...credit);
    else groups.push(credit);
  }
  const pages: string[][] = [[]];
  for (const group of groups) {
    if (group.length <= rows && pages.at(-1)!.length + group.length > rows) {
      pages.push([]);
    }
    for (const line of group) {
      if (pages.at(-1)!.length === rows) pages.push([]);
      pages.at(-1)!.push(line);
    }
  }
  return pages;
}

export function tiles(lines: string[]) {
  const top = Math.floor((rows - lines.length) / 2);
  return Array.from({ length: rows }, (_, row) => {
    const line = lines[row - top] || "";
    const left = Math.floor((columns - line.length) / 2);
    return " ".repeat(left) + line.padEnd(columns - left);
  }).join("");
}
