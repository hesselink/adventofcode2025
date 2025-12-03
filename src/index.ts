import { glob } from "glob";
import Process, { exit } from "process";
import { comparing } from "./ordering.js";
import { sort } from "./array.js";
import path from "path";
import fs from "fs";
import mustache from "mustache";
import readline from "readline/promises";

type Day = {
  part1: () => Promise<any>;
  part2?: () => Promise<any>;
};

const days = await importDays();

const dayArg = await parseDayArg();

await downloadInputIfNeeded(dayArg);

run(days[dayArg - 1]);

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

async function parseDayArg(): Promise<number> {
  const dayArg = +Process.argv[2];

  if (Number.isNaN(dayArg)) {
    console.log("Please specify the day as a numeric argument");
    exit(1);
  }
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
  day.part1().then(console.log).then(day.part2).then(console.log);
}
