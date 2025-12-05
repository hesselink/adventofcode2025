import { readFile } from "fs/promises";

async function readInput(inFile: string = "input/{{DAY}}"): Promise<string[]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/);
  // TODO input parsing
  return ls;
}

export async function part1(inFile?: string) {
  const input = await readInput(inFile);
  // TODO solution part 1
}

export async function part2(inFile?: string) {
  const input = await readInput(inFile);
  // TODO solution part 2
}
