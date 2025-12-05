export type CompareFn<T> = (x: T, y: T) => number;

export function defaultCompare<T>(x: T, y: T): number {
  if (x > y) {
    return 1;
  } else if (x < y) {
    return -1;
  } else {
    return 0;
  }
}

export function comparing<T, U>(...projs: ((x: T) => U)[]): CompareFn<T> {
  return projs.map(comparing1).reduce(combineCompares);
}

function comparing1<T, U>(proj: (x: T) => U): CompareFn<T> {
  return (x: T, y: T) => {
    const u = proj(x);
    const v = proj(y);
    if (u > v) {
      return 1;
    } else if (u < v) {
      return -1;
    }
    return 0;
  };
}

function combineCompares<T>(cmp1: CompareFn<T>, cmp2: CompareFn<T>): CompareFn<T> {
  return (x: T, y: T) => {
    const res = cmp1(x, y);
    if (res === 0) {
      return cmp2(x, y);
    }
    return res;
  };
}
