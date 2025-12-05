import { readFile } from "fs/promises";

async function readInput(inFile: string = "input/5"): Promise<[[number, number][], number[]]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/);
  const splitIx = ls.indexOf("");
  const rngPart = ls.slice(0, splitIx);
  const itemPart = ls.slice(splitIx + 1);
  const rngs = rngPart.map((rngStr) => rngStr.split("-").map((s) => +s) as [number, number]);
  const items = itemPart.map((s) => +s);
  return [rngs, items];
}

export async function part1(inFile?: string) {
  const [rngs, items] = await readInput(inFile);
  const freshItems = items.filter((item) => isFresh(item, rngs));
  return freshItems.length;
}

export async function part2(inFile?: string) {
  const input = await readInput(inFile);
  // TODO solution part 2
}

function isFresh(item: number, rngs: [number, number][]): boolean {
  return rngs.some(([start, end]) => item >= start && item <= end);
}
