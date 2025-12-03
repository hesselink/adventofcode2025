import { readFile } from "fs/promises";

async function readInput(): Promise<string[]> {
  const f = await readFile("input/{{DAY}}");
  const str = f.toString();
  const ls = str.split(/\r?\n/);
  // TODO input parsing
  return ls;
}

export async function part1() {
  const input = await readInput();
  // TODO solution part 1
}

export async function part2() {
  const input = await readInput();
  // TODO solution part 2
}
