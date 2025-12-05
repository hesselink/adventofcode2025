import { readFile } from "fs/promises";
import { sort, sum } from "./array.js";
import { comparing } from "./ordering.js";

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
  const [rngs, _] = await readInput(inFile);
  const mergedRngs = mergeRanges(rngs);
  const items = sum(mergedRngs.map(rangeSize));
  return items;
}

function isFresh(item: number, rngs: [number, number][]): boolean {
  return rngs.some(([start, end]) => item >= start && item <= end);
}

function mergeRanges(rngs: [number, number][]): [number, number][] {
  const sortedRngs = sort(
    rngs,
    comparing(
      (rng) => rng[0],
      (rng) => rng[1]
    )
  );
  const mergedRanges = [];
  for (const rng of sortedRngs) {
    const prevRng = mergedRanges[mergedRanges.length - 1];
    if (!prevRng) {
      mergedRanges.push(rng);
    } else {
      if (rng[0] <= prevRng[1]) {
        prevRng[1] = Math.max(prevRng[1], rng[1]);
      } else {
        mergedRanges.push(rng);
      }
    }
  }
  return mergedRanges;
}

function rangeSize([start, end]: [number, number]): number {
  return end - start + 1;
}
