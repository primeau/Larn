'use strict';

function setGameConfig() {

    // GAME NAME
    GAMENAME = ULARN ? `Ularn` : `Larn`;

    // TIME
    TIMELIMIT = ULARN ? 40000 : 30000;

    // DUNGEON AND VOLCANO LEVELS
    MAXLEVEL = ULARN ? 16 : 11;
    MAXVLEVEL = ULARN ? 5 : 3;
    DBOTTOM = (MAXLEVEL - 1);
    VBOTTOM = (MAXLEVEL + MAXVLEVEL - 1);

    createLevelNames();

    // MAZES
    LEVELS = new Array(MAXLEVEL + MAXVLEVEL);
    EXPLORED_LEVELS = new Array(MAXLEVEL + MAXVLEVEL).fill(false); // cache needed for GOTW games

    MAZES = COMMON_MAZES.concat(ULARN ? ULARN_MAZES : LARN_MAZES);

    // MONSTERS: a working copy, so per-game changes (difficulty, names) leave the source table intact
    monsterlist = (ULARN ? ULARN_monsterlist : LARN_monsterlist).map((monster) => Object.setPrototypeOf(deepClone(monster), Monster.prototype));

    // SPELLS
    splev = ULARN ? ULARN_splev : LARN_splev;
    spelweird = ULARN ? ULARN_spelweird : LARN_spelweird;

    MAX_BANK_BALANCE = ULARN ? 1000000 : 500000;
    OBANK.desc = `the bank of ${GAMENAME}`;
    OBANK2.desc = `the ${ULARN ? 8 : 5}th branch of the Bank of ${GAMENAME}`;

    OSCHOOL.desc = `the College of ${GAMENAME}`;

    OLRS.desc = `the ${GAMENAME} Revenue Service`;

    if (ULARN) OTRADEPOST.desc = `the Ularn trading Post`;

    // ITEMS
    FORTUNES = COMMON_FORTUNES.concat(ULARN ? ULARN_FORTUNES : LARN_FORTUNES);

    if (ULARN) {
        DEATH_REASONS.set(DIED_BOTTOMLESS_TRAPDOOR, `fell through a trap door to HELL`);
        DEATH_REASONS.set(DIED_BOTTOMLESS_PIT, `fell into a pit to HELL`);
    }

    // MISC NIT-PICKING FOR MESSAGES
    youFound = ULARN ? `You find` : `You have found`;
    period = ULARN ? `.` : ``;

    lt = amiga_mode ? `<` : `&lt`;
    gt = amiga_mode ? `>` : `&gt`;

}



function createLevelNames() {
  LEVELNAMES.push(`H`);
  for (let i = 1; i < MAXLEVEL; i++) {
    LEVELNAMES.push(`${i}`);
  }
  for (let i = 0; i < MAXVLEVEL; i++) {
    LEVELNAMES.push(`V${i + 1}`);
  }
}
