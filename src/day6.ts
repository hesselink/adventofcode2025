import { readFile } from "fs/promises";
import { product, splitWhen, sum, transpose } from "./array.js";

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

async function readInput2(inFile: string = "input/6"): Promise<string[][]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/).filter((l) => l.trim() !== "");
  const chars = ls.map((l) => [...l]);
  const cols = transpose(chars);
  return cols;
}

export async function part1(inFile?: string) {
  const input = await readInput(inFile);
  const results = input.map(evaluate);
  return sum(results);
}

export async function part2(inFile?: string) {
  const input = await readInput2(inFile);
  const blocks = splitWhen(input, (r) => r.every((x) => !x || x.trim().length === 0));
  const sums = blocks.map(parseSum);
  const results = sums.map(evaluate);
  return sum(results);
}

function evaluate([op, ns]: [Op, number[]]): number {
  if (op === "+") {
    return sum(ns);
  } else if (op === "*") {
    return product(ns);
  }
  throw new Error(`Unknown operation: ${op}`);
}

function parseSum(block: string[][]): [Op, number[]] {
  const op = block[0][block[0].length - 1];
  const ns = block.map(
    (l) =>
      +l
        .slice(0, -1)
        .map((c) => (c === undefined ? "" : c))
        .reduce((x, y) => x + y, "")
  );
  return [op, ns];
}
