import { readFile } from "fs/promises";
import { max, min, zip } from "./array.js";

type Pos = [number, number];

async function readInput(inFile: string = "input/9"): Promise<Pos[]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/).filter((l) => l.trim() !== "");
  const ps = ls.map((l) => l.split(",").map((x) => +x) as Pos);
  return ps;
}

export async function part1(inFile?: string) {
  const points = await readInput(inFile);
  const sizes = points.flatMap((p1) => points.filter((p2) => p1 !== p2).map((p2) => rectangleSize(p1, p2)));
  return max(sizes);
}

type Grid = ("#" | "X" | ".")[][];

export async function part2(inFile?: string) {
  const points = await readInput(inFile);
  console.log("Got points");
  const segments = zip(points, [...points.slice(1), points[0]]);
  console.log("Got segments");
  const [_, [maxX, maxY]] = boundingBox(points);
  console.log(`Bounding box: ${boundingBox(points)}`);

  // const grid: Grid = Array(maxY + 2)
  //   .fill(undefined)
  //   .map((_, y) =>
  //     Array(maxX + 2)
  //       .fill(undefined)
  //       .map((_, x) =>
  //         segments.some((seg) => onSegment([x, y], seg)) ||
  //         segments.filter((seg) => horizontalLineIntersectsSegment([x, y], seg)).length % 2 !== 0
  //           ? "X"
  //           : "."
  //       )
  //   );
  // points.map(([x, y]) => (grid[y][x] = "#"));
  console.log("Created grid");
  const sizes = points.flatMap((p1) =>
    points.filter((p2) => p1 !== p2 && noEdgesCrossSides(p1, p2, segments)).map((p2) => rectangleSize(p1, p2))
  );
  console.log("Got sizes");
  return max(sizes);
}

function rectangleSize([x1, y1]: Pos, [x2, y2]: Pos): number {
  return (Math.abs(x2 - x1) + 1) * (Math.abs(y2 - y1) + 1);
}

// Does a horizontal ray from [x,y] going to the right intersect the line segment?
function horizontalLineIntersectsSegment([x, y]: Pos, [[x1, y1], [x2, y2]]: [Pos, Pos]): boolean {
  // Offset to not deal with points on the edge
  const yOff = y + 0.01;
  if (x1 === x2) {
    // vertical segment
    return yOff > Math.min(y1, y2) && yOff < Math.max(y1, y2) && x <= x1;
  } else if (y1 === y2) {
    // Horizontal segment
    return false;
  } else {
    throw new Error(`Line segment is not straight: ${[x1, y1]}, ${[x2, y2]}`);
  }
}

function onSegment([x, y]: Pos, [[x1, y1], [x2, y2]]: [Pos, Pos]): boolean {
  return x1 === x2
    ? x === x1 && y > Math.min(y1, y2) && y < Math.max(y1, y2)
    : y === y1 && x > Math.min(x1, x2) && x < Math.max(x1, x2);
}

function allEdgesInside([x1, y1]: Pos, [x2, y2]: Pos, grid: Grid): boolean {
  const sides: [Pos, Pos][] = [
    [
      [x1, y1],
      [x1, y2],
    ],
    [
      [x1, y2],
      [x2, y2],
    ],
    [
      [x2, y2],
      [x2, y1],
    ],
    [
      [x2, y1],
      [x1, y2],
    ],
  ];
  return sides.every((ps) => edgeInside(ps, grid));
}

function edgeInside([[x1, y1], [x2, y2]]: [Pos, Pos], grid: Grid): boolean {
  for (let x = Math.min(x1, x2); x <= Math.max(x1, x2); x++) {
    for (let y = Math.min(y1, y2); y <= Math.max(y1, y2); y++) {
      if (grid[y][x] === ".") {
        return false;
      }
    }
  }
  return true;
}

function noEdgesCrossSides([x1, y1]: Pos, [x2, y2]: Pos, segments: [Pos, Pos][]): boolean {
  const sides: [Pos, Pos][] = [
    [
      [x1, y1],
      [x1, y2],
    ],
    [
      [x1, y2],
      [x2, y2],
    ],
    [
      [x2, y2],
      [x2, y1],
    ],
    [
      [x2, y1],
      [x1, y2],
    ],
  ];
  return !sides.some((side) => segments.some((seg) => lineSegmentsIntersect(side, seg)));
}

function lineSegmentsIntersect([[x1, y1], [x2, y2]]: [Pos, Pos], [[u1, v1], [u2, v2]]: [Pos, Pos]): boolean {
  // Parallel lines don't intersect. If they overlap we still don't consider them overlapping
  if ((x1 === x2 && u1 === u2) || (y1 === y2 && v1 === v2)) {
    return false;
  }
  if (x1 === x2) {
    // seg 1 is vertical, seg 2 is horizontal
    return v1 > Math.min(y1, y2) && v1 < Math.max(y1, y2) && x1 > Math.min(u1, u2) && x1 < Math.max(u1, u2);
  } else {
    // seg 1 is horizontal, seg 2 is vertical
    return u1 > Math.min(x1, x2) && u1 < Math.max(x1, x2) && y1 > Math.min(v1, v2) && y1 < Math.max(v1, v2);
  }
}

// Top left, bottom right
function boundingBox(ps: Pos[]): [Pos, Pos] {
  const xs = ps.map(([x, _]) => x);
  const maxX = max(xs);
  const minX = min(xs);
  const ys = ps.map(([y, _]) => y);
  const maxY = max(ys);
  const minY = min(ys);
  return [
    [minX, minY],
    [maxX, maxY],
  ];
}

function showGrid(grid: Grid): string {
  return grid.map((r) => r.join("")).join("\n");
}
