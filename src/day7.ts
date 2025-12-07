import { readFile } from "fs/promises";
import { addCount, count, getCount, keys, setCount, values } from "./count.js";
import { sum } from "./array.js";

async function readInput(inFile: string = "input/7"): Promise<string[]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/);
  return ls;
}

export async function part1(inFile?: string) {
  const input = await readInput(inFile);
  let beams = new Set([input[0].indexOf("S")]);
  let splits = 0;
  for (const l of input) {
    for (const beam of beams) {
      if (l[beam] === "^") {
        splits++;
        beams.delete(beam);
        beams.add(beam - 1);
        beams.add(beam + 1);
      }
    }
  }
  return splits;
}

export async function part2(inFile?: string) {
  const input = await readInput(inFile);
  let beams = count([input[0].indexOf("S")]);
  for (const l of input) {
    for (const beam of keys(beams)) {
      if (l[beam] === "^") {
        const numBeams = getCount(beam, beams);
        setCount(beam, 0, beams);
        addCount(beam - 1, numBeams, beams);
        addCount(beam + 1, numBeams, beams);
      }
    }
  }
  return sum(values(beams));
}
