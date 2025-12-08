export class MultiMap<K, V> {
  private map: Map<K, Set<V>> = new Map();

  constructor(from: [K, V][] = []) {
    for (const [k, v] of from) {
      this.add(k, v);
    }
  }

  add(key: K, value: V): this {
    const vs = this.map.get(key) ?? new Set();
    vs.add(value);
    this.map.set(key, vs);
    // console.log(this);
    return this;
  }

  get(key: K): Set<V> {
    return this.map.get(key) ?? new Set();
  }

  toArray(): [K, V][] {
    return [...this.map.entries().flatMap(([k, vs]) => vs.values().map((v) => [k, v] as [K, V]))];
  }
}
