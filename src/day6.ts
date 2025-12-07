import { readFile } from "fs/promises";
import { product, sum, transpose } from "./array.js";

type Op = string;

async function readInput(inFile: string = "input/6"): Promise<[Op, number[]][]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/).filter((l) => l.trim() !== "");
  const items = ls.map((l) => l.trim().split(/ +/));
  const exprStrs = transpose(items);
  const exprs = exprStrs.map(
    (sumStr) => [sumStr[sumStr.length - 1], sumStr.slice(0, -1).map((s) => +s)] as [Op, number[]]
  );
  return exprs;
}

export async function part1(inFile?: string) {
  const input = await readInput(inFile);
  const results = input.map(evaluate);
  return sum(results);
}

export async function part2(inFile?: string) {
  const input = await readInput(inFile);
  // TODO solution part 2
}

function evaluate([op, ns]: [Op, number[]]): number {
  if (op === "+") {
    return sum(ns);
  } else if (op === "*") {
    return product(ns);
  }
  throw new Error(`Unknown operation: ${op}`);
}
