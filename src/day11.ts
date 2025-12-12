import { readFile } from "fs/promises";
import { Graph } from "./graph.js";
import { permutations, sum, zipWith } from "./array.js";

async function readInput(inFile: string = "input/11"): Promise<[string, string[]][]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/).filter((s) => s.trim().length !== 0);
  const connections = ls.map((l) => {
    const [label, rest] = l.split(": ");
    const outputs = rest.split(" ");
    return [label, outputs] as [string, string[]];
  });
  return connections;
}

export async function part1(inFile?: string) {
  const input = await readInput(inFile);
  const graph = makeGraph(input);
  const paths = countAllPaths(graph, "you", "out");
  return paths;
}

export async function part2(inFile?: string) {
  const input = await readInput(inFile);
  const graph = makeGraph(input);
  const counts = countAllPathsVia(graph, "svr", "out", ["fft", "dac"]);
  return counts;
}

function makeGraph(input: [string, string[]][]) {
  const ns = new Set(input.flatMap(([l, os]) => [l, ...os]));
  const es = input.flatMap(([l, cs]) => cs.map((c) => [l, c] as [string, string]));
  const graph = new Graph([...ns], es, { directed: true });
  return graph;
}

function countAllPaths<T>(graph: Graph<T>, start: T, end: T): number {
  const cs = buildPathCounts(graph, end);
  return cs.get(start)!;
}

function countAllPathsVia<T>(graph: Graph<T>, start: T, end: T, via: T[]): number {
  const endCs = buildPathCounts(graph, end);
  const viaCs = via.map((v) => buildPathCounts(graph, v));
  const countsMap = new Map();
  countsMap.set(end, endCs);
  via.forEach((via, ix) => countsMap.set(via, viaCs[ix]));

  const routes = permutations(via).map(makeRoute);
  const total = sum(routes.map(countRoute));
  return total;

  function makeRoute(vias: T[]): [T, T][] {
    return zipWith((x, y) => [x, y], [start, ...vias], [...vias, end]);
  }

  function countRoute(route: [T, T][]): number {
    let result = 1;
    for (const [f, t] of route) {
      const cs = countsMap.get(t).get(f);
      result *= cs;
    }
    return result;
  }
}

function buildPathCounts<T>(graph: Graph<T>, target: T, debug: boolean = false): Map<T, number> {
  let toVisit = [target];
  let memo = new Map([[target, 1]]);
  while (toVisit.length > 0) {
    const node = toVisit[0];
    if (memo.get(node) !== undefined && node !== target) {
      toVisit = [...toVisit.slice(1)];
      continue;
    }
    if (debug) {
      console.log(`buildPathCounts for node ${node}`);
    }

    const outNeighbors = [...graph.neighbors(node)].filter((n) => !toVisit.includes(n) && !memo.get(n));
    const inNeighbors = [...graph.inNeighbors(node)].filter((n) => !toVisit.includes(n));
    toVisit = [...outNeighbors, ...toVisit.slice(1), ...inNeighbors];

    if (!memo.has(node)) {
      const neighbors = graph.neighbors(node);
      const neighborCounts = [...neighbors].map((n) => memo.get(n));
      if (neighborCounts.every((c) => c !== undefined)) {
        if (debug) {
          console.log(`All neighbors calculated, setting own count to ${sum(neighborCounts)}`);
        }
        memo.set(node, sum(neighborCounts));
      } else {
        if (debug) {
          console.log("Not all neighbors calculated, revisiting later");
        }
        toVisit = [...toVisit, node];
      }
    }
  }
  return memo;
}
