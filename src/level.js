'use strict';

const OVERWRITE = "OVERWRITE";               // place at x,y and overwrite whatever is there
const EXACT_OR_SCATTER = "EXACT_OR_SCATTER"; // place at x,y if possible, otherwise scatter
const SCATTER = "SCATTER";                   // place somewhere around x,y, but not at x,y

let Level = {
  items: [],
  monsters: [],
  know: [],
}; // Level
