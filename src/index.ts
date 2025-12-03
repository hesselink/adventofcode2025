import { glob } from "glob";
import Process, { exit } from "process";
import { comparing } from "./ordering.js";
import { sort } from "./array.js";
import path from "path";
import fs from "fs";

type Day = {
  part1: () => Promise<any>;
  part2?: () => Promise<any>;
};

const days = await importDays();

const dayArg = parseDayArg();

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

function parseDayArg(): number {
  const dayArg = +Process.argv[2];

  if (Number.isNaN(dayArg)) {
    console.log("Please specify the day as a numeric argument");
    exit(1);
  }
  if (dayArg < 1 || dayArg > days.length) {
    console.log("Days argument out of bounds");
    exit(1);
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
