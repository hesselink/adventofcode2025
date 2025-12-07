type Count<T> = {
  v: Map<T, number>;
  readonly __tag: unique symbol;
};

export function count<T>(xs: T[]): Count<T> {
  const c = empty<T>();
  xs.forEach((x) => incCount(x, c));
  return c;
}

export function empty<T>(): Count<T> {
  return { v: new Map() } as Count<T>;
}

export function incCount<T>(x: T, c: Count<T>): void {
  addCount(x, 1, c);
}

export function decCount<T>(x: T, c: Count<T>): void {
  addCount(x, -1, c);
}

export function getCount<T>(x: T, c: Count<T>): number {
  return c.v.get(x) || 0;
}

export function setCount<T>(x: T, v: number, c: Count<T>): void {
  const m = c.v;
  m.set(x, v);
}

export function addCount<T>(x: T, v: number, c: Count<T>): void {
  const m = c.v;
  const curV = m.get(x) || 0;
  m.set(x, curV + v);
}

export function keys<T>(c: Count<T>): T[] {
  return [...c.v.keys()];
}

export function values<T>(c: Count<T>): number[] {
  return [...c.v.values()];
}
