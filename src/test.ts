import { comparing } from "./ordering.js";
import { sort } from "./array.js";

const l = [
  [1, 3],
  [2, 10],
  [2, 3],
  [0, 5],
];
const s = sort(
  l,
  comparing(
    (i) => {
      console.log("0");
      return i[0];
    },
    (i) => {
      console.log("1");
      return i[1];
    }
  )
);
console.log(s);
