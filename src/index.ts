import { glob } from "glob";
import Process, { exit } from "process";
import { comparing } from "./ordering.js";
import { sort } from "./array.js";
import path from "path";

const dayArg = +Process.argv[2];
type Day = {
  part1: () => Promise<any>;
  part2?: () => Promise<any>;
};

const days = await importDays();

if (Number.isNaN(dayArg)) {
  console.log("Please specify the day as a numeric argument");
  exit(1);
}
if (dayArg < 1 || dayArg > days.length) {
  console.log("Days argument out of bounds");
  exit(1);
}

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

function run(day: Day) {
  day.part1().then(console.log).then(day.part2).then(console.log);
}
