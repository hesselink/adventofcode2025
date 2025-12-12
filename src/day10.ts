import { readFile } from "fs/promises";
import { eq, min, sum } from "./array.js";
import { MultiMap } from "./multimap.js";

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
  const results = input.map((machine) => findJoltagePresses2(machine.toggles, machine.joltages));
  return sum(results);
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

function findJoltagePresses(toggles: Toggle[], targetJoltages: number[]): number {
  const joltages = targetJoltages.map((_) => 0);
  let joltageReachableInSteps: Map<string, [number[], number]> = new Map([[joltages.toString(), [joltages, 0]]]);
  while (true) {
    const reachableValues = [...joltageReachableInSteps.values()];
    joltageReachableInSteps = new Map();
    console.log(reachableValues.length);
    for (const [joltages, numPresses] of reachableValues) {
      const newJoltages = increaseJoltages(joltages, toggles).filter((js) => !isTooLarge(js, targetJoltages));
      for (const newJoltage of newJoltages) {
        if (eq(newJoltage, targetJoltages)) {
          return numPresses + 1;
        }
        joltageReachableInSteps.set(newJoltage.toString(), [newJoltage, numPresses + 1]);
      }
    }
  }
}

function findJoltagePresses2(toggles: Toggle[], targetJoltages: number[]): number {
  console.log("Start");
  const togglesByLength = Map.groupBy(toggles, (t) => t.length);
  return findJoltagePressesFrom(
    [...togglesByLength.values().flatMap((vs) => vs)],
    targetJoltages,
    targetJoltages.map((_) => 0),
    0,
    { v: Infinity },
    []
  );
}

function findJoltagePressesFrom(
  toggles: Toggle[],
  targetJoltages: number[],
  currentJoltages: number[],
  steps: number,
  bestStepsRef: { v: number },
  usedToggles: Toggle[]
): number {
  for (const [ix, toggle] of toggles.entries()) {
    if (steps >= bestStepsRef.v) {
      return bestStepsRef.v;
    }
    const newJoltages = increaseJoltage(currentJoltages, toggle);
    if (isTooLarge(newJoltages, targetJoltages)) {
      continue;
    }
    const usedTogglesNew = [toggle, ...usedToggles];
    if (eq(newJoltages, targetJoltages)) {
      console.log(`best steps: ${steps + 1}, used toggles ${JSON.stringify(usedTogglesNew)}`);
      return steps + 1;
    }
    const totalSteps = findJoltagePressesFrom(
      toggles.slice(ix),
      targetJoltages,
      newJoltages,
      steps + 1,
      bestStepsRef,
      usedTogglesNew
    );
    if (totalSteps < bestStepsRef.v) {
      console.log(`best steps (r): ${bestStepsRef.v}, used toggles ${JSON.stringify(usedTogglesNew)}`);
    }
    bestStepsRef.v = totalSteps;
  }
  return bestStepsRef.v;
}

function findJoltagePresses3(toggles: Toggle[], targetJoltages: number[]): number {
  const togglesByIndex: MultiMap<number, Toggle> = new MultiMap();
  for (const toggle of toggles) {
    for (const ix of toggle) {
      togglesByIndex.add(ix, toggle);
    }
  }
  for (const [ix, joltage] of targetJoltages.entries()) {
    const applicableToggles = togglesByIndex.get(ix);
    // saturate ix by all variations of applying these toggles
    // filter out applications that are invalid
    // continue to the next index
  }
}

function increaseJoltages(joltages: number[], toggles: Toggle[]): number[][] {
  const results = [];
  for (const toggle of toggles) {
    results.push(increaseJoltage(joltages, toggle));
  }
  return results;
}

function increaseJoltage(joltages: number[], toggle: Toggle) {
  const newJoltages = joltages.slice();
  for (const i of toggle) {
    newJoltages[i]++;
  }
  return newJoltages;
}

function isTooLarge(joltages: number[], target: number[]): boolean {
  return joltages.some((j, ix) => j > target[ix]);
}
