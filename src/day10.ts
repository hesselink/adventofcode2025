import { readFile } from "fs/promises";
import { min, sum } from "./array.js";

type Toggle = number[];
interface Machine {
  lights: boolean[];
  toggles: Toggle[];
  joltages: number[];
}
async function readInput(inFile: string = "input/10"): Promise<Machine[]> {
  const f = await readFile(inFile);
  const str = f.toString();
  const ls = str.split(/\r?\n/).filter((s) => s.trim() !== "");
  const machines = ls.map(parseMachine);
  return machines;
}

export async function part1(inFile?: string) {
  const input = await readInput(inFile);
  const results = input.map((machine) => {
    const options = allToggleOptions(machine.toggles);
    const results = options.map((option) => [runToggles(machine.lights, option), option] as const);
    const validResults = results.filter(([result, _]) => result.every((x) => !x));
    const shortest = min(validResults.map(([_, option]) => option.length));
    return shortest;
  });

  return sum(results);
}

export async function part2(inFile?: string) {
  const input = await readInput(inFile);
  // TODO part 2
}

function parseMachine(str: string): Machine {
  const parts = str.split(" ");
  const lights = parseLights(parts[0]);
  const toggles = parts.slice(1, -1).map(parseToggle);
  const joltages = parseJoltages(parts[parts.length - 1]);
  return { lights, toggles, joltages };
}

function parseLights(str: string): boolean[] {
  return [...str.slice(1, -1)].map((c) => c === "#");
}

function parseToggle(str: string): Toggle {
  return str
    .slice(1, -1)
    .split(",")
    .map((x) => +x);
}

function parseJoltages(str: string): number[] {
  return str
    .slice(1, -1)
    .split(",")
    .map((x) => +x);
}

function allToggleOptions(toggles: Toggle[]): Toggle[][] {
  if (toggles.length === 0) {
    return [[]];
  }
  const restOptions = allToggleOptions(toggles.slice(1));
  return restOptions.map((o) => [toggles[0], ...o]).concat(restOptions);
}

function runToggles(lights: boolean[], toggles: Toggle[]): boolean[] {
  if (toggles.length === 0) {
    return lights;
  }
  const newLights = lights.slice();
  for (const i of toggles[0]) {
    newLights[i] = !newLights[i];
  }
  return runToggles(newLights, toggles.slice(1));
}
