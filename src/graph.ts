import { remove } from "./array.js";
import { MultiMap } from "./multimap.js";

export interface Options {
  directed: boolean;
}

const defaultOptions: Options = {
  directed: false,
};

export class Graph<N> {
  nodes: Set<N>;
  edges: MultiMap<N, N>;
  revEdges: MultiMap<N, N>;
  options: Options;

  constructor(nodes: N[], edges: [N, N][], options: Options = defaultOptions) {
    this.options = options;
    this.nodes = new Set(nodes);
    this.edges = new MultiMap(edges);
    this.revEdges = new MultiMap(edges.map(([n1, n2]) => [n2, n1]));
  }

  hasNode(n: N): boolean {
    return this.nodes.has(n);
  }

  addNode(n: N): this {
    this.nodes.add(n);
    return this;
  }

  addEdge([n1, n2]: [N, N]): this {
    this.edges.add(n1, n2);
    this.revEdges.add(n2, n1);
    return this;
  }

  getNodes(): N[] {
    return [...this.nodes];
  }

  getEdges(): [N, N][] {
    return this.edges.toArray();
  }

  neighbors(n: N): Set<N> {
    if (this.options.directed) {
      return this.edges.get(n);
    } else {
      return this.edges.get(n).union(this.revEdges.get(n));
    }
  }

  inNeighbors(n: N): Set<N> {
    if (this.options.directed) {
      return this.revEdges.get(n);
    } else {
      return this.neighbors(n);
    }
  }

  order(): number {
    return this.nodes.size;
  }

  connectedComponents(): Graph<N>[] {
    const visited = new Set();
    let components: Graph<N>[] = [];
    for (const node of this.nodes) {
      if (visited.has(node)) {
        continue;
      }
      const connected: [Graph<N>, N][] = [];
      for (const neighbor of this.neighbors(node)) {
        const component = components.find((g) => g.hasNode(neighbor));
        if (component) {
          connected.push([component, neighbor]);
          // component.addNode(node);
          // component.addEdge([node, neighbor]);
        }
      }
      if (connected.length === 0) {
        components.push(new Graph([node], []));
      } else if (connected.length === 1) {
        connected[0][0].addNode(node);
      } else {
        for (const [c, _] of connected) {
          components = remove(c, components);
        }
        components.push(merge(...connected.map(([c, n]) => c.addNode(node).addEdge([node, n]))));
      }
      visited.add(node);
    }
    return components;
  }

  isConnected(): boolean {
    const visited = new Set();
    if (this.nodes.size === 0) {
      return true;
    }
    let toVisit = [this.getNodes()[0]];
    while (toVisit.length > 0) {
      const cur = toVisit.pop()!;
      visited.add(cur);
      const neighbors = this.neighbors(cur);
      const notVisited = neighbors.difference(visited);
      toVisit = [...toVisit, ...notVisited];
    }
    return visited.size === this.order();
  }
}

export function merge<N>(...gs: Graph<N>[]): Graph<N> {
  return gs.reduce(merge1, new Graph([], []));
}

function merge1<N>(g1: Graph<N>, g2: Graph<N>): Graph<N> {
  return new Graph([...g1.getNodes(), ...g2.getNodes()], [...g1.getEdges(), ...g2.getEdges()]);
}
