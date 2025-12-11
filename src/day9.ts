import { readFile } from "fs/promises";
import { max } from "./array.js";

type Pos = [number, number];

async function readInput(inFile: string = "input/9"): Promise<Pos[]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/).filter((l) => l.trim() !== "");
  const ps = ls.map((l) => l.split(",").map((x) => +x) as Pos);
  return ps;
}

export async function part1(inFile?: string) {
  const points = await readInput(inFile);
  const sizes = points.flatMap((p1) => points.filter((p2) => p1 !== p2).map((p2) => rectangleSize(p1, p2)));
  return max(sizes);
}

export async function part2(inFile?: string) {
  const points = await readInput(inFile);
  // TODO part 2
}

function rectangleSize([x1, y1]: Pos, [x2, y2]: Pos): number {
  return (Math.abs(x2 - x1) + 1) * (Math.abs(y2 - y1) + 1);
}
