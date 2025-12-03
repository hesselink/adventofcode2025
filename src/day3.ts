import { readFile } from "fs/promises";
import { sum } from "./array.js";

type Bank = number[];

async function readInput(): Promise<Bank[]> {
  const f = await readFile("input/3");
  const str = f.toString();
  const ls = str.split(/\r?\n/).filter((s) => s.trim().length > 0);
  const bs = ls.map((l) => l.split("").map((c) => +c));
  return bs;
}

export async function part1() {
  const bs = await readInput();
  const maxs = bs.map(maxJoltage);
  return sum(maxs);
}

export async function part2() {
  const bs = await readInput();
  const maxs = bs.map(maxJoltage2);
  return sum(maxs);
}

function firstOccurrences(bank: Bank): number[] {
  const firstIndices: number[] = [];
  for (const [ix, v] of bank.entries()) {
    if (firstIndices[v] === undefined) {
      firstIndices[v] = ix;
    }
  }
  return firstIndices;
}

function maxJoltage(bank: Bank): number {
  const initialIndices = firstOccurrences(bank);
  for (let i = 9; i >= 0; i--) {
    const ix = initialIndices[i];
    if (ix !== undefined) {
      const secondIndices = firstOccurrences(bank.slice(ix + 1));
      for (let j = 9; j >= 0; j--) {
        const ix2 = secondIndices[j];
        if (ix2 !== undefined) {
          return +("" + i + j);
        }
      }
    }
  }
  throw new Error("Nothing found, impossible");
}

function maxJoltage2(bank: Bank): number {
  return maxJoltageSelecting(bank, 12)!;
}

function maxJoltageSelecting(bank: Bank, n: number): number | null {
  const initialIndices = firstOccurrences(bank);
  for (let i = 9; i >= 0; i--) {
    const ix = initialIndices[i];
    if (ix !== undefined) {
      if (n === 1) {
        return i;
      } else {
        const restMax = maxJoltageSelecting(bank.slice(ix + 1), n - 1);
        if (restMax !== null) {
          return +("" + i + restMax);
        }
      }
    }
  }
  return null;
}
