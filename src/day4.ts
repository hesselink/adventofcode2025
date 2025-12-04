import { readFile } from "fs/promises";

async function readInput(inFile: string = "input/4"): Promise<string[]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/);
  return ls;
}

export async function part1(inFile?: string) {
  const input = await readInput(inFile);
  const accessible = input.flatMap((r, y) => [...r].filter((c, x) => c === "@" && isAccessible([x, y], input)));
  return accessible.length;
}

export async function part2() {
  const input = await readInput();
  // TODO solution part 2
}
function isAccessible(pos: [number, number], input: string[]): boolean {
  const filledNeighbors = neighbors(pos, input).filter((c) => c === "@");
  return filledNeighbors.length < 4;
}

type Char = string;
function neighbors([cx, cy]: [number, number], input: string[]): Char[] {
  const ret = [];
  for (const x of [cx - 1, cx, cx + 1]) {
    for (const y of [cy - 1, cy, cy + 1]) {
      if (x === cx && y === cy) {
        continue;
      }
      const c = input[y]?.[x];
      if (c !== undefined) {
        ret.push(c);
      }
    }
  }
  return ret;
}
