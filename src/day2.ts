import { readFile } from "fs/promises";
import { binarySearch, replicate, sort, sum, unique } from "./array.js";
import { comparing } from "./ordering.js";

async function readInput(): Promise<[number, number][]> {
  const f = await readFile("input/2");
  const str = f.toString();
  const ls = str.split(/\r?\n/);
  const l = ls[0];
  const rngs: [number, number][] = l.split(",").map((r) => {
    const rng = r.split("-");
    return [+rng[0], +rng[1]];
  });
  return rngs;
}

export async function part1() {
  let rngs = await readInput();
  const sortedRngs = sort(
    rngs,
    comparing((r) => r[0])
  );
  const ns = sillyNumbers();
  const matches = ns.filter((n) => isInRange(n, sortedRngs));
  return sum(matches);
}

export async function part2() {
  let rngs = await readInput();
  const sortedRngs = sort(
    rngs,
    comparing((r) => r[0])
  );
  const ns = sillyNumbers2();
  const matches = ns.filter((n) => isInRange(n, sortedRngs));
  return sum(matches);
}

function sillyNumbers(): number[] {
  const ns = [];
  for (let i = 0; i < 100000; i++) {
    ns.push(+("" + i + i));
  }
  return ns;
}

function isInRange(x: number, xs: [number, number][]): boolean {
  const ix = binarySearch(xs, x, (rng, v) => {
    if (v < rng[0]) {
      return 1;
    } else if (v > rng[1]) {
      return -1;
    } else {
      return 0;
    }
  });
  return ix !== null;
}

function sillyNumbers2(): number[] {
  const ns = [];
  for (let i = 0; i < 100000; i++) {
    const iStr = "" + i;
    for (let j = 2; j <= Math.floor(10 / iStr.length); j++) {
      ns.push(+replicate(j, iStr).join(""));
    }
  }
  return unique(ns);
}
