import { readFile } from "fs/promises";

type Grid = Char[][];
async function readInput(inFile: string = "input/4"): Promise<Grid> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/);
  return ls.map((l) => [...l]);
}

export async function part1(inFile?: string) {
  const input = await readInput(inFile);
  const accessible = input.flatMap((r, y) => [...r].filter((c, x) => c === "@" && isAccessible([x, y], input)));
  return accessible.length;
}

export async function part2(inFile?: string) {
  let input = await readInput(inFile);
  let accessible = getAccessible(input);
  let removed = 0;
  while (accessible.length) {
    input = removeAll(input, accessible);
    removed += accessible.length;
    accessible = getAccessible(input);
  }
  return removed;
}

function isAccessible(pos: [number, number], input: Grid): boolean {
  const filledNeighbors = neighbors(pos, input).filter(([c, _]) => c === "@");
  return filledNeighbors.length < 4;
}

function getAccessible(input: Grid): Pos[] {
  return input.flatMap((r, y) =>
    [...r].map((c, x) => (c === "@" && isAccessible([x, y], input) ? ([x, y] as Pos) : null)).filter((x) => !!x)
  );
}

function removeAll(input: Grid, poss: Pos[]): Grid {
  for (const [x, y] of poss) {
    if (input[y] && input[y][x]) {
      input[y][x] = ".";
    }
  }
  return input;
}

type Char = string;
type Pos = [number, number];
function neighbors([cx, cy]: Pos, input: Grid): [Char, Pos][] {
  const ret: [Char, Pos][] = [];
  for (const x of [cx - 1, cx, cx + 1]) {
    for (const y of [cy - 1, cy, cy + 1]) {
      if (x === cx && y === cy) {
        continue;
      }
      const c = input[y]?.[x];
      if (c !== undefined) {
        ret.push([c, [x, y]]);
      }
    }
  }
  return ret;
}
