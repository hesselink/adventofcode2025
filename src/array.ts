import { defaultCompare } from "./ordering.js";

export function unzip<T, U>(xs: [T, U][]): [T[], U[]] {
  const ys: T[] = [];
  const zs: U[] = [];
  xs.forEach((x) => {
    ys.push(x[0]);
    zs.push(x[1]);
  });
  return [ys, zs];
}

export function zipWith<T, U, V>(f: (t: T, u: U) => V, ts: T[], us: U[]): V[] {
  const minLen = Math.min(ts.length, us.length);
  const vs = [];
  for (let i = 0; i < minLen; i++) {
    vs.push(f(ts[i], us[i]));
  }
  return vs;
}

export function zip<T, U>(ts: T[], us: U[]): [T, U][] {
  return zipWith((t, u) => [t, u], ts, us);
}

export function sort<T>(xs: T[], compareFn?: ((a: T, b: T) => number) | undefined): T[] {
  const copy = xs.slice();
  copy.sort(compareFn);
  return copy;
}

export function sum(xs: number[]): number {
  return xs.reduce((x, y) => x + y, 0);
}

export function product(xs: number[]): number {
  return xs.reduce((x, y) => x * y, 1);
}

export function tail<T>(xs: T[]): T[] | undefined {
  if (xs.length === 0) {
    return undefined;
  }
  const copy = xs.slice();
  copy.shift();
  return copy;
}
export function deleteAt<T>(n: number, xs: T[]): T[] {
  if (n < 0 || n >= xs.length) {
    return xs;
  }
  const res = xs.slice();
  res.splice(n, 1);
  return res;
}

export function reverse<T>(xs: T[]): T[] {
  const copy = xs.slice();
  copy.reverse();
  return copy;
}

export function scanl<T, U>(f: (prev: U, cur: T) => U, init: U, xs: T[]): U[] {
  return xs.reduce(
    (prev: U[], cur) => {
      const prevEl = prev[prev.length - 1];
      return [...prev, f(prevEl, cur)];
    },
    [init]
  );
}

export function binarySearch<T>(xs: T[], x: T): number | null;
export function binarySearch<T, U>(xs: T[], x: U, compareFn: (x: T, y: U) => number): number | null;
export function binarySearch<T, U>(xs: T[], x: U, compareFn?: (x: T, y: U) => number): number | null {
  if (!compareFn) {
    compareFn = defaultCompare as (x: T, y: U) => number;
  }
  let lower = 0;
  let upper = xs.length - 1;
  while (lower <= upper) {
    const mid = lower + Math.floor((upper - lower) / 2);
    const compareRes = compareFn(xs[mid], x);
    if (compareRes > 0) {
      upper = mid - 1;
    } else if (compareRes < 0) {
      lower = mid + 1;
    } else {
      return mid;
    }
  }
  return null;
}

export function replicate<T>(n: number, x: T): T[] {
  const res = [];
  for (let i = 0; i < n; i++) {
    res.push(x);
  }
  return res;
}

export function unique<T>(xs: T[]): T[] {
  const res: Set<T> = new Set(xs);
  return [...res];
}

export function transpose<T>(xss: T[][]): T[][] {
  const maxLen = Math.max(...xss.map((xs) => xs.length));
  const res = Array(maxLen)
    .fill(undefined)
    .map((_) => Array(xss.length).fill(undefined));
  for (const [yIx, xs] of xss.entries()) {
    for (const [xIx, x] of xs.entries()) {
      res[xIx][yIx] = x;
    }
  }
  return res;
}

export function splitWhen<T>(xs: T[], cond: (x: T) => boolean): T[][] {
  const res: T[][] = [];
  let block: T[] | undefined;
  for (const x of xs) {
    if (cond(x)) {
      if (block !== undefined) {
        res.push(block);
        block = undefined;
      }
    } else {
      if (block === undefined) {
        block = [];
      }
      block.push(x);
    }
  }
  if (block !== undefined) {
    res.push(block);
  }
  return res;
}

export function only<T>(xs: T[]): T {
  if (xs.length !== 1) {
    throw new Error(`Expected singleton array, got one of length ${xs.length}`);
  }
  return xs[0];
}

export function remove<T>(x: T, xs: T[]): T[] {
  return xs.filter((y) => x !== y);
}

export function max(xs: number[]): number {
  return xs.reduce((x, y) => Math.max(x, y));
}

export function min(xs: number[]): number {
  return xs.reduce((x, y) => Math.min(x, y));
}

export function eq<T>(xs: T[], ys: T[], elEq: (x: T, y: T) => boolean = (x, y) => x === y): boolean {
  if (xs.length !== ys.length) {
    return false;
  }
  for (let i = 0; i < xs.length; i++) {
    if (!elEq(xs[i], ys[i])) {
      return false;
    }
  }
  return true;
}

export function permutations<T>(xs: T[]): T[][] {
  if (xs.length === 0) {
    return [[]];
  }
  const hd = xs[0];
  const tl = xs.slice(1);
  const restPermutations = permutations(tl);
  return restPermutations.flatMap((perm) => insertions(hd, perm));

  function insertions(x: T, xs: T[]): T[][] {
    const results = [];
    for (let i = 0; i <= xs.length; i++) {
      const copy = xs.slice();
      copy.splice(i, 0, x);
      results.push(copy);
    }
    return results;
  }
}
