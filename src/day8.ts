import { readFile } from "fs/promises";
import { product, sort } from "./array.js";
import { comparing } from "./ordering.js";
import { Graph } from "./graph.js";

type Pos3 = [number, number, number];
async function readInput(inFile: string = "input/8"): Promise<Pos3[]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/).filter((l) => l.trim() !== "");
  const coords = ls.map((l) => l.split(",").map((n) => +n) as Pos3);
  return coords;
}

export async function part1(inFile?: string) {
  const points = await readInput(inFile);
  const distances: [number, [Pos3, Pos3]][] = [];
  for (const [ix, p1] of points.entries()) {
    for (let i = ix + 1; i < points.length; i++) {
      const p2 = points[i];
      const d = distance(p1, p2);
      distances.push([d, [p1, p2]]);
    }
  }
  const orderedDistances = sort(
    distances,
    comparing((d) => d[0])
  );
  let graph = new Graph(points, []);
  for (const [_, edge] of orderedDistances.slice(0, inFile ? 10 : 1000)) {
    graph.addEdge(edge);
  }
  const components = graph.connectedComponents();
  const componentsBySize = sort(
    components,
    comparing((g) => -g.order())
  );
  return product(componentsBySize.slice(0, 3).map((c) => c.order()));
}

export async function part2(inFile?: string) {
  const points = await readInput(inFile);
  const distances: [number, [Pos3, Pos3]][] = [];
  for (const [ix, p1] of points.entries()) {
    for (let i = ix + 1; i < points.length; i++) {
      const p2 = points[i];
      const d = distance(p1, p2);
      distances.push([d, [p1, p2]]);
    }
  }
  const orderedDistances = sort(
    distances,
    comparing((d) => d[0])
  );
  let graph = new Graph(points, []);
  let added = 0;
  while (!graph.isConnected()) {
    graph.addEdge(orderedDistances[added][1]);
    added += 1;
  }
  const lastEdge = orderedDistances[added - 1][1];
  return lastEdge[0][0] * lastEdge[1][0];
}

function distance([x1, y1, z1]: Pos3, [x2, y2, z2]: Pos3): number {
  return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2) + Math.pow(z2 - z1, 2));
}
