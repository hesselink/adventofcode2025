import { glob } from "glob";
import { exit } from "process";
import { comparing } from "./ordering.js";
import { sort } from "./array.js";
import path from "path";
import fs from "fs";
import mustache from "mustache";
import readline from "readline/promises";
import { Argument, Command } from "@commander-js/extra-typings";
import dotenv from "dotenv";

dotenv.config({ quiet: true });

type Day = {
  part1: (inFile?: string) => Promise<any>;
  part2?: (inFile?: string) => Promise<any>;
};

const days = await importDays();

const program = new Command();

program.command("run", { isDefault: true }).addArgument(new Argument("<day>").argParser(parseInt)).action(doRun);

program.command("test").addArgument(new Argument("<day>").argParser(parseInt)).action(doTest);

program.parse();

// const program = new Command()
//   // .addArgument(new Argument("<day>").argParser(parseInt))
//   // .action(doRun)
//   .command("test <day>")
//   // .addArgument(new Argument("<day>").argParser(parseInt))
//   .action(doTest);
// console.log(argv);
// program.parse();
// const options = program.opts();

async function doRun(dayArg: number) {
  await createDayIfMissing(dayArg);
  await downloadInputIfNeeded(dayArg);
  run(days[dayArg - 1]);
}

async function doTest(dayArg: number) {
  await createDayIfMissing(dayArg);
  test(days[dayArg - 1], dayArg);
}

async function importDays(): Promise<Day[]> {
  const days = [];
  const dayFiles = await glob(import.meta.dirname + "/day*.ts");
  for (const dayFile of sort(
    dayFiles,
    comparing((f) => {
      const filename = path.basename(f);
      const n = filename.substring(3, filename.indexOf("."));
      return +n;
    })
  )) {
    const day = await import(dayFile);
    days.push(day);
  }
  return days;
}

async function createDayIfMissing(dayArg: number): Promise<number> {
  if (dayArg < 1 || dayArg > days.length) {
    const rl = readline.createInterface(process.stdin, process.stdout, undefined, true);
    while (true) {
      const answer = await rl.question(`Day ${dayArg} does not exist yet. Create? [y/n] `);
      if (answer === "y") {
        const template = fs.readFileSync(import.meta.dirname + "/../templates/day.ts");
        const rendered = mustache.render(template.toString(), { DAY: dayArg });
        const outPath = import.meta.dirname + "/day" + dayArg + ".ts";
        fs.writeFileSync(outPath, rendered);
        console.log(`Created solution file for day ${dayArg} at ${outPath}.`);
        exit(0);
      } else if (answer === "n") {
        exit(1);
      }
    }
  }

  return dayArg;
}

async function downloadInputIfNeeded(day: number): Promise<void> {
  const inputPath = import.meta.dirname + "/../input/" + day;
  if (!fs.existsSync(inputPath)) {
    console.log("Downloading input...");
    const sessionId = process.env["AOC_SESSION_ID"];
    if (!sessionId) {
      console.log("Please set the AOC_SESSION_ID environment variable to download inputs.");
      exit(1);
    }
    const resp = await fetch(`https://adventofcode.com/2025/day/${day}/input`, {
      headers: {
        Cookie: `session=${sessionId}`,
      },
    });
    const text = await resp.text();
    if (!resp.ok) {
      console.log(`Error downloading input: ${text}`);
      exit(1);
    }
    fs.writeFileSync(inputPath, text);
    console.log("Done");
  }
}

function run(day: Day) {
  day
    .part1()
    .then(console.log)
    .then((_) => day.part2?.())
    .then(console.log);
}

const testResourcesPath = "tests/resources";

function test(day: Day, dayArg: number) {
  const inPath = `${testResourcesPath}/${dayArg}.in`;
  day
    .part1(inPath)
    .then((out) => checkOutput(out, dayArg))
    .then((_) => day.part2?.(inPath))
    .then((out) => out !== undefined && checkOutput(out, dayArg, 2));
}

function checkOutput(out: string, dayArg: number, part?: number): void {
  out = out.toString().trim();
  const outPath = `${testResourcesPath}/${dayArg}${part ? "." + part : ""}.out`;
  const expected = fs.readFileSync(outPath).toString().trim();
  if (out !== expected) {
    console.error(`Part ${part ?? 1} failed, expected ${expected} but got ${out}.`);
    exit(1);
  } else {
    console.log(`Part ${part ?? 1} ok, got ${out}`);
  }
}
