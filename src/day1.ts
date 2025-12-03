import { readFile } from "fs/promises";
import { scanl } from "./array.js";

async function readInput(): Promise<number[]> {
  const f = await readFile("input/1");
  const str = f.toString();
  const ls = str.split(/\r?\n/);
  const ns: number[] = ls.map((l) => parseMove(l));
  return ns;
}

export async function part1() {
  let moves = await readInput();
  let positions = scanl(rotate, 50, moves);
  let zeroCount = positions.filter((p) => p === 0).length;
  return zeroCount;
}

export async function part2() {
  let moves = await readInput();
  let [_, zeroesPassed] = moves.reduce(rotate2, [50, 0]);
  return zeroesPassed;
}

function parseMove(l: string): number {
  const n = +l.slice(1);
  if (l.charAt(0) === "L") {
    return -n;
  }
  return n;
}

function rotate(pos: number, move: number): number {
  const newPos = (pos + move) % 100;

  if (newPos < 0) {
    return newPos + 100;
  }
  return newPos;
}

function rotate2([pos, prevZeroes]: [number, number], move: number): [number, number] {
  let newPos = (pos + move) % 100;
  if (newPos < 0) {
    newPos += 100;
  }
  let zeroesPassed = Math.abs(Math.floor((pos + move) / 100));
  if (move < 0) {
    if (pos === 0) {
      zeroesPassed -= 1;
    } else if (newPos === 0) {
      zeroesPassed += 1;
    }
  }

  return [newPos, prevZeroes + zeroesPassed];
}
