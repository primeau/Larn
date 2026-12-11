'use strict';

/* if (ULARN) This game is bad for you. It is evil. It will rot your brain. */

/* create new game */
function welcome() {
  
  lprcat(helppages[0]);

  const nameString = `Welcome to ${GAMENAME}. Please enter your name [<b>${logname}</b>]: `;
  const chastize = `* Please use only one name to leave room on the scoreboard for others`;
  setDiv(`FOOTER`, chastize);
  
  cursors();
  lprcat(nameString);
  blinken(nameString.length - 6, 24);

  player = new Player(); // gender and character class are set later on

  initKeyBindings(); // wait until last moment to set key bindings

  if (getPref('no_intro')) {
    debug(`no_intro`);
    setname(logname);
  } else {
    setTextCallback(setname, 24);
  }

  onResize(); // for mobile
  paint();
}



function setname(name) {
  debug(`setname(): ${name}`);

  setDiv(`FOOTER`, ``);

  // Our Hero could have no name, but this is not Braavos
  name = name.trim();

  if (name == ESC || name == '') {
    name = logname;
  }

  if (name) {
    logname = name.substring(0, 24);
    localStorageSetObject('logname', logname);
  }

  cursors();
  cltoeoln();

  var saveddata = GOTW ? null : localStorageGetObject(logname);
  var checkpoint;

  var winner = false;
  var savegame = false;

  /* if saveddata.winner == true or saveddata == 'winner', player won last time around */
  /* otherwise if saveddata exits, it's the save game file */
  if (saveddata != null) {
    winner = saveddata.winner;
    if (winner == null) winner = (saveddata == `winner`); /* backwards compatibility */
    savegame = !winner;
  }
  /* check for a checkpoint file */
  else {
    checkpoint = GOTW ? null : localStorageGetObject('checkpoint');
  }

  // console.log(`winner == ` + winner);
  // console.log(`savegame == ` + savegame);
  // console.log(`checkpoint == ` + (checkpoint != null));

  var diff = Number(localStorageGetObject('difficulty') || 0);
  setDifficulty(diff);

  if (getPref('no_intro') && !saveddata) {
    setclass(localStorageGetObject('character_class', `Adventurer`));
    setGameDifficulty(getDifficulty());
    return 1;
  }

  if (winner) {
    clearBlinkingCursor();
    readmail();
    localStorageRemoveItem(logname); /* clear the mail flag */
    return 1;
  } else if (savegame || checkpoint) {
    if (savegame) {
      loadSavedGame(saveddata, false);
    } else {
      loadSavedGame(checkpoint, true);
    }
    clearBlinkingCursor(); // clear after setting name and loading savegame
    setGameDifficulty(getDifficulty());

    return 1;
  } else {
    var difficultyString = `What difficulty would you like to play? [<b>${getDifficulty()}</b>]: `;
    lprcat(difficultyString);
    blinken(difficultyString.length - 6, 24);

    setNumberCallback(setdiff, false, 3);
  }
  return 0;
}



function setGameDifficulty(hard) {
  if (hard == null || hard == `` || isNaN(Number(hard))) {
    // console.log(`hard == ${hard}, setting to ${getDifficulty()}`);
    hard = getDifficulty(); // use the default we set in setname
  }

  sethard(hard); /* set up the desired difficulty */

  localStorageSetObject('difficulty', getDifficulty());
}



/*
    function to set the desired hardness
    enter with hard= -1 for default hardness, else any desired hardness
 */
function sethard(hard) {

  hard = Number(hard);
  if (isNaN(hard)) {
    console.log(`error setting difficulty, defaulting to 0`);
    hard = 0;
  }
  setDifficulty(Math.max(0, hard));
  setDifficulty(Math.min(128, hard));

  // console.log(`setting difficulty: ` + getDifficulty());

  let stat;
  const gamediff = getDifficulty();
  if (gamediff > 0) {
    for (let monster of monsterlist) {
      /* JRP we don't need to worry about blowing int boundaries
         so we can keep making things harder as difficulty goes up */
      stat = ((6 + gamediff) * monster.hitpoints + 1) / 6;
      monster.hitpoints = Math.round(stat);

      stat = ((6 + gamediff) * monster.damage + 1) / 5;
      monster.damage = Math.round(stat);

      stat = (10 * monster.gold) / (10 + gamediff);
      monster.gold = Math.round(stat);

      stat = monster.armorclass - gamediff;
      monster.armorclass = Math.round(stat);

      stat = (7 * monster.experience) / (7 + gamediff) + 1;
      monster.experience = Math.round(stat);

      //console.log(`${monster.char}: hp:${monster.hitpoints}, d:${monster.damage}, g:${monster.gold}, ac:${monster.armorclass}, x:${monster.experience}`);
    }
}
}



/*
makeplayer()

subroutine to create the player and the players attributes
this is called at the beginning of a game and at no other time
*/
function makeplayer(x, y) {

  /* much of this work has been moved elsewhere */
  // player = new Player();

  /* always know cure dianthroritis */
  learnPotion(createObject(OPOTION, 21));

  player.x = x || rnd(MAXX - 2);
  player.y = y || rnd(MAXY - 2);

  recalc();
  changedWC = 0; // don't highlight AC & WC on game start
  changedAC = 0;
}



function initFS() {
  try {
    const gameNum = localStorageGetObject('gameNum', 0) + 1;
    localStorageSetObject('gameNum', gameNum);
    if (gameNum <= 5 || GOTW || isMobile() || rnd(100) < 3) {
      dofs = true;
      fsfunc();
      var userVars = {
        'displayName': logname,
        'playerID_str': playerID,
        'gameID_str': gameID,
        'gameNum_int': gameNum,
      };
      console.log(`fs`, userVars);
      FS.identify(playerID, userVars);
    }
  } catch (e) {
    console.error(`caught: ${e}`);
  }
}



function initRB() {
  try {
    if (Rollbar) Rollbar.configure({
      enabled: !isLocal() && !isFile(),
      payload: {
        code_version: `${BUILD}`,
        client: {
          javascript: {
            code_version: `${BUILD}`,
          }
        }
      }
    });
  } catch (error) {
    console.error(`initRB caught: ${error}`);
  }
}



function updateRB() {
  try {
    if (Rollbar) Rollbar.configure({
      payload: {
        person: {
          id: logname
        },
        custom: {
          playerID: playerID,
          gameID: gameID
        }
      }
    });
  } catch (error) {
    console.error(`updateRB caught: ${error}`);
  }
}


let gotIP = false;
function setIP(ip) {
  if (gotIP) return;
  // console.log(`ip:`, ip);
  playerIP = ip;
  gotIP = true;
}



function setdiff(hard) {
  debug(`setdiff(): ${hard}`);

  // clear the blinking cursor after setting difficulty
  clearBlinkingCursor();

  /* force difficulty to be one harder */
  if (winnerHardlev) {
    /* these are very ambiguous method names -- sorry. */
    setDifficulty(winnerHardlev);
    setGameDifficulty(getDifficulty());
  } else {
    setGameDifficulty(hard);
  }

  if (ULARN && !getPref('no_intro')) {
    clear();
    lprcat(`The Addiction of Ularn\n\n`);
    lprcat(`     Pick a character class...\n\n`);
    lprcat(`     a)  Ogre          Exceptional strength, but thick as a brick\n`);
    lprcat(`     b)  Wizard        Smart, good at magic, but very weak\n`);
    lprcat(`     c)  Klingon       Strong and average IQ, but unwise & very ugly\n`);
    lprcat(`     d)  Elf           OK at magic, but a mediocre fighter\n`);
    lprcat(`     e)  Rogue         Nimble and smart, but only average strength\n`);
    lprcat(`     f)  Adventurer    Jack of all trades, master of none\n`);
    lprcat(`     g)  Dwarf         Strong and healthy, but not good at magic\n`);
    lprcat(`     h)  Rambo         Bad at everything, but has a Lance of Death\n`);
    cursors();

    player.char_picked = localStorageGetObject('character_class') || 'Adventurer';

    lprcat(`So, what are ya? [<b>${player.char_picked}</b>]:`);
    blinken(player.char_picked.length + 22, 24);
    setCharCallback(setclass);
  } else {
    setclass(`Adventurer`); /* default to Adventurer for regular Larn */
    return true;
  }

}



function setclass(classpick) {
  debug(`setclass(): ${classpick}`);

  let characterClass;

  if (classpick === `a` || classpick === `Ogre`) {
    characterClass = `Ogre`;
  } else if (classpick === `b` || classpick === `Wizard`) {
    characterClass = `Wizard`;
  } else if (classpick === `c` || classpick === `Klingon`) {
    characterClass = `Klingon`;
  } else if (classpick === `d` || classpick === `Elf`) {
    characterClass = `Elf`;
  } else if (classpick === `e` || classpick === `Rogue`) {
    characterClass = `Rogue`;
  } else if (classpick === `f` || classpick === `Adventurer`) {
    characterClass = `Adventurer`;
  } else if (classpick === `g` || classpick === `Dwarf`) {
    characterClass = `Dwarf`;
  } else if (classpick === `h` || classpick === `Rambo`) {
    characterClass = `Rambo`;
  } else if (classpick === ENTER) {
    characterClass = player.char_picked; /* default to the one set from local storage */
  }

  if (characterClass) {
    player.setCharacterClass(characterClass);
    recalc();
    changedWC = 0; // don't highlight AC & WC on game start
    changedAC = 0;

    if (ULARN && !getPref('no_intro')) {
      localStorageSetObject('character_class', characterClass);
      clear();
      lprcat(`The Addiction of Ularn\n\n`);
      lprcat(`     Pick a gender...\n\n`);
      lprcat(`     a)  Male\n`);
      lprcat(`     b)  Female\n`);
      lprcat(`     c)  I prefer to not be defined by traditional gender norms\n`);
      cursors();

      player.gender = localStorageGetObject('gender') || 'Male';

      lprcat(`So, what are ya? [<b>${player.gender}</b>]:`);
      blinken(player.gender.length + 22, 24);
      setCharCallback(setgender);
    } else {
      setgender(localStorageGetObject('gender', `Male`));
      return true;
    }
  } else {
    return false;
  }
}



function setgender(genderpick) {
  debug(`setgender(): ${genderpick}`);

  let gender;

  if (genderpick === `a` || genderpick === `Male`) {
    gender = `Male`;
  } else if (genderpick === `b` || genderpick === `Female`) {
    gender = `Female`;
  } else if (genderpick === `c` || genderpick === `Other`) {
    gender = `Other`;
  } else if (genderpick === ENTER) {
    gender = player.gender; /* default to the one set from local storage */
  }

  if (gender) {
    player.setGender(gender);
    if (ULARN) {
      localStorageSetObject('gender', gender);
    }
    startgame();
    clearBlinkingCursor();
    return true;
  } else {
    return false;
  }

}



async function startgame() {
  let startx, starty, extraMessage;
  if (GOTW) {

    // uncomment to create new GOTW levels (see gotw.json)
    // a special password is required to do this
    // uploadGOTW(); return;

    let gotwData = await downloadGOTW();
    if (gotwData.status === 200) {
      console.log(`startgame(): initializing gotw:`, gotwData.LEVELS.length);
      loadLevels(gotwData.LEVELS);
      startx = gotwData.player.x;
      starty = gotwData.player.y;

      player.LAMP = gotwData.player.LAMP;
      player.WAND = gotwData.player.WAND;
      player.SLAYING = gotwData.player.SLAYING;
      player.NEGATESPIRIT = gotwData.player.NEGATESPIRIT;
      player.CUBEofUNDEAD = gotwData.player.CUBEofUNDEAD;
      player.NOTHEFT = gotwData.player.NOTHEFT;
      player.TALISMAN = gotwData.player.TALISMAN;
      player.HAND = gotwData.player.HAND;
      player.ORB = gotwData.player.ORB;
      player.ELVEN = gotwData.player.ELVEN;
      player.SLASH = gotwData.player.SLASH;
      player.BESSMANN = gotwData.player.BESSMANN;
      player.SLAY = gotwData.player.SLAY;
      player.VORPAL = gotwData.player.VORPAL;
      player.STAFF = gotwData.player.STAFF;
      player.PRESERVER = gotwData.player.PRESERVER;
      player.PAD = gotwData.player.PAD;
      player.ELEVUP = gotwData.player.ELEVUP;
      player.ELEVDOWN = gotwData.player.ELEVDOWN;

      extraMessage = `You have ${GOTWtimeLeft()} to finish this game`;
    } else {    
      GOTW = false;
      if (gotwData.status === 451) {
        extraMessage = `Count Endelford insists on only one attempt per week: switching to a normal game`;
      } else if (gotwData.status === 404) {
        extraMessage = `Count Endelford is still preparing this week's game: switching to a normal game`;
      } else {
        extraMessage = `Error fetching this week's game: switching to a normal game`;
      }
      const url = new URL(window.location.href);
      url.searchParams.delete('gotw');
      window.history.replaceState({}, document.title, url.toString());
    }
  }

  initFS();

  makeplayer(startx, starty); /*  make the character that will play  */

  newcavelevel(0); /*  make the dungeon */

  var introMessage = `Welcome to ${GAMENAME}, ${logname}`;
  if (!isMobile()) introMessage += ` -- Press <b>O</b> for options <b>?</b> for help`;
  updateLog(introMessage);

  if (extraMessage) updateLog(extraMessage);

  if (!GOTW && !navigator.cookieEnabled) {
    updateLog(`Are cookies disabled? You may not be able to save your game!`);
  }

  showcell(player.x, player.y);

  GAMEOVER = false;
  setMazeMode(true);
  game_started = true;

  if (ENABLE_DEVMODE) {
    enableDevmode();
  }

  onResize();
  paint();

  return 1;
}

function GOTWtimeLeft() {
  const now = new Date();
  const nextSunday = new Date();
  
  // Set to next Sunday at midnight UTC
  nextSunday.setUTCDate(now.getUTCDate() + (7 - now.getUTCDay()) % 7);
  nextSunday.setUTCHours(23, 59, 59, 0);
  const timeDiff = nextSunday.getTime() - now.getTime();
  const days = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeDiff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
  const dayLabel = days === 1 ? `day` : `days`;
  const hourLabel = hours === 1 ? `hour` : `hours`;
  const minuteLabel = minutes === 1 ? `minute` : `minutes`;
  return `${days} ${dayLabel}, ${hours} ${hourLabel}, and ${minutes} ${minuteLabel}`;
}

/*****************************************************************************/
/*****************************************************************************/
/*****************************************************************************/



let GLOBAL_TIMEOUT; // used for setTimeouts that can be interrupted by the main loop
let MOVED_WORLD = false; // prevent multiple moveworld calls in a single turn

function doGlobalTimeout(callback, duration, ...args) {
  if (isMobile()) duration = Math.min(duration, 200);
  GLOBAL_TIMEOUT = setTimeout(callback, duration, ...args);
}



/*
  JRP
  since we're running in a event-driven system we need to
  turn the original main loop a little bit inside-out
*/
function mainloop(e, key) {

  if (STARTED_LEVEL_CREATION) {
    doRollbar(ROLLBAR_DEBUG, `mainloop: started level creation`, `e=${e} key=${key} (${player.x},${player.y}), ${GAMEOVER}, ${game_started}, ${mazeMode}, ${napping}, ${level}, ${gtime}`);
    // we should return here, but just gather info for now
  };

  if (napping) {
    debug(`napping`);
    if (GLOBAL_TIMEOUT) {
      clearTimeout(GLOBAL_TIMEOUT);
      GLOBAL_TIMEOUT = null;
      napping = false;
    } else {
      return;
    }
  }

  nomove = MOVED;
  MOVED_WORLD = false;
  exploreHitflag |= hitflag; // keep the stale hit (e.g. from exitspell) for explore code
  hitflag = 0;

  parse(e, key);

  // if (isMobile()) setButtons(); // TODO: do this here?

  if (nomove == NOMOVE) {
    paint();
    return;
  }

  if (!game_started) {
    debug(`mainloop: game not started`);
    return;
  }

  if (!player) {
    doRollbar(ROLLBAR_DEBUG, `mainloop !player`, `gtime=${gtime} e=${e} key=${key}`);
    return;
  }

  /* see if there is an object here. */
  if (dropflag == 0) {
    lookforobject(true, getPref('auto_pickup'));
  } else {
    dropflag = 0; /* don't show it just dropped an item */
  }

  if (!MOVED_WORLD) moveworld();

  /* show stuff around the player */
    showcell(player.x, player.y);

  exploreHitflag |= hitflag; // not cleared here; run()/rest need it cleared at next mainloop start

  if (gtime >= 400 && gtime % 400 == 0) {
    saveGame(true);
  }

  recalc();

  paint();
}



/*****************************************************************************/
/*****************************************************************************/
/*****************************************************************************/



/*
  moveworld() - handle global activity
                update game time, move spheres, move walls, move monsters
                all the stuff affected by TIMESTOP and HASTESELF
*/
/*
  12.5.3 - many interaction between HASTESELF, HASTEMONST, and half-speed monsters
           were buggy and inconsistent. we are now using an 8-state monster movement model 
           using toggle flags instead of modulo.

           Monster speed is determined by two independent axes:
             - Player speed:   regular (HASTESELF==0) or fast (HASTESELF!=0)
             - Monster speed:  slow (isSlow()), normal, or hasted (HASTEMONST!=0)

           "hasted monster" means HASTEMONST is active
           "slow monster"   means the individual monster isSlow()
          
           State table (T1–T4 = player turns 1–4; each entry is net moves for a given monster):
             Player regular + monsters normal:        MOVE, MOVE, MOVE, MOVE   (1/turn)
             Player regular + monsters slow:          MOVE, SKIP, MOVE, SKIP   (1/2 turns)
             Player regular + monsters hasted:        2×MOVE every turn        (2/turn)
             Player regular + monsters hasted+slow:   MOVE, MOVE, MOVE, MOVE   (1/turn)
             Player fast    + monsters normal:        MOVE, SKIP, MOVE, SKIP   (1/2 turns)
             Player fast    + monsters slow:          MOVE, SKIP, SKIP, SKIP   (1/4 turns)
             Player fast    + monsters hasted:        MOVE, MOVE, MOVE, MOVE   (1/turn)
             Player fast    + monsters hasted+slow:   MOVE, SKIP, MOVE, SKIP   (1/2 turns)

           Toggles
             player.monsterTurnToggle — flipped each moveworld call when player is fast;
                                        baseMove fires only when this is true (every other turn).
             player.slowMonsterToggle — flipped each time any movemonst call is dispatched
                                        (base or extra); isHalfTime() returns !slowMonsterToggle,
                                        so slow monsters strictly alternate move/skip across
                                        successive movemonst calls regardless of which path fired.
 */
function moveworld(passtime = true) {

  /* 
    we are in an event-driven system, and every key press triggers mainloop() which
    calls moveworld(). this is usually ok, but not after run(), player sleep, and
    a couple of hitbymagic cases
  */
  MOVED_WORLD = true;

  /* regenerate hp and spells every move; if time is stopped, it wears off by one turn */
  regen();

  if (player.TIMESTOP === 0) {
    const playerFast = player.HASTESELF !== 0;
    const monstFast  = player.HASTEMONST !== 0;

    let baseMove = true; /* true on every turn for a regular player, alternates true/false for a fast player */
    if (playerFast) {
      player.monsterTurnToggle = !player.monsterTurnToggle;
      baseMove = player.monsterTurnToggle;
    }

    // console.log(`baseMove=${baseMove}`, `playerFast=${playerFast} monstFast=${monstFast} slowMonsterToggle=${player.slowMonsterToggle}`);

    if (baseMove) {
      /* Flip the slow-monster toggle BEFORE calling movemonst so that
         isHalfTime() sees the updated value for this round. */
      player.slowMonsterToggle = !player.slowMonsterToggle;
      if (passtime) gtime++;
      /* JRP: larn12.4 start spheres 1 extra space away,
              uncomment the code below to prevent that */
      // if (!newsphereflag) {
      movsphere();
      // } else {
      //   newsphereflag = false;
      // }
      movemonst();
    }

    /* Extra movemonst for hasted monsters (HASTEMONST):
         Regular player: base already fired this turn, extra fires too       → 2 calls/turn
         Fast player:    base fires on odd turns, extra fires on even turns  → 1 call/turn (cancels haste)
       slowMonsterToggle is flipped before every movemonst call (base and extra) so that
       isHalfTime() strictly alternates, giving the correct slow-monster rate in all 8 states. */
    if (monstFast && (!playerFast || !baseMove)) {
      player.slowMonsterToggle = !player.slowMonsterToggle;
      movemonst();
    }

    randmonst();

  }
}



function run(dir) {
  let oldgtime = gtime;

  let keepMoving = true;
  let moveNum = 0;

  /* note: a future fix is required to make it possible to trigger traps when running.
           this bug also exists in the original game.
  */

  while (keepMoving && !GAMEOVER) {
    keepMoving = moveplayer(dir);
    if (nomove === MOVED) {
      moveNum++;
      // let passtime = true;             /* for @friedev: advance time every move */
      // let passtime = moveNum % 3 == 0; /* for @rtwod: only advance time every N moves */
      let passtime = false;               /* for @jay: don't advance time when running */
      moveworld(passtime);
    }
    if (hitflag == 1) {
      keepMoving = false;
    }
      showcell(player.x, player.y);
    }

  if (moveNum > 0) {
    nomove = MOVED;
    if (gtime === oldgtime && player.TIMESTOP == 0) gtime++; // add at least one tick
  }

  // debug(`oldgtime: ${oldgtime}, gtime: ${gtime}, diff: ${gtime - oldgtime}, moves: ${moveNum}`);
}



function canSeeMonster(monster) {
  return monster.isVisible() && player.BLINDCOUNT == 0;
}



function waitUntilRecovered() {
  let turns_waited = 0;
  let recovering_hp = player.HP < player.HPMAX;
  let recovering_spells = player.SPELLS < player.SPELLMAX;
  let recovered_hp = !recovering_hp;
  let recovered_spells = !recovering_spells;

  const item = itemAt(player.x, player.y);
  if (item.isTrap()) {
    updateLog(`You can't rest on a trap!`);
    return;
  }

  // Don't wait if already fully recovered
  while (recovering_hp || recovering_spells) {
    // Stop waiting if there is a nearby awake monster the player can see
    // (allows risky rest near monsters during stealth, hld)
    let stop_for_monster = false;
    for (const monster of nearbymonsters()) {
      if (monster.awake && canSeeMonster(monster)) {
        stop_for_monster = true;
        break;
      }
    }
    if (stop_for_monster) break;

    // Wait one turn
    turns_waited++;
    moveworld();

    // Stop waiting when health or spells are fully recovered
    recovered_hp = player.HP == player.HPMAX;
    recovered_spells = player.SPELLS == player.SPELLMAX;
    if (recovering_hp && recovered_hp) break;
    if (recovering_spells && recovered_spells) break;

    // Stop waiting when hit (probably possible with haste monsters)
    if (hitflag == 1) break;

    // Stop waiting on game over and show no message (sanity check)
    if (GAMEOVER) return;
  }

  let stop_reason;
  if (recovered_hp && recovered_spells) {
    stop_reason = `You are fully recovered${period}`;
  } else if (recovering_hp && recovered_hp) {
    stop_reason = `Your health is recovered${period}`;
  } else if (recovering_spells && recovered_spells) {
    stop_reason = `Your spells are recovered${period}`;
  } else {
    stop_reason = `Your rest was interrupted!`;
  }
  const s = turns_waited == 1 ? '' : 's';
  updateLog(`Rested for ${turns_waited} turn${s}${period}`);
  updateLog(`  ${stop_reason}`);
}



function wizardmode(password) {

  if (password === ESC) {
    appendLog(` cancelled${period}`);
    return 1;
  }

  if (GOTW) {
    updateLog(`Surprise! You're dead!`);
    died(DIED_CHEATER, false);
    return 1;
  }

  if (password === 'checkpoint') {
    doRollbar(ROLLBAR_INFO, `checkpoint`, `who=${logname} playerID=${playerID} diff=${getDifficulty()} gameID=${gameID}`);

    var checkpoint = localStorageGetObject('checkpointbackup');
    let error = localStorageSetObject('checkpoint', checkpoint);
    if (!error) {
      updateLog(`Reload to restart from backup checkpoint. High scores will not be recorded.`);
    } else {
      updateLog(`Sorry, no checkpoint found (or cookies are disabled)`);
      updateLog(`${error}`);
    }
    return 1;
  }

  if (password === 'savegame') {
    doRollbar(ROLLBAR_INFO, `savegame`, `who=${logname} playerID=${playerID} diff=${getDifficulty()} gameID=${gameID}`);

    var savegame = localStorageGetObject(logname + 'backup');
    let error = localStorageSetObject(logname, savegame);
    if (!error) {
      updateLog(`Reload to restart from backup save game. High scores will not be recorded.`);
    } else {
      updateLog(`Sorry, no backup save game found (or cookies are disabled)`);
      updateLog(`${error}`);
    }
    return 1;
  }

  if (password === 'debug') {
    doRollbar(ROLLBAR_INFO, `debug who=${logname}`, `playerID=${playerID} diff=${getDifficulty()} gameID=${gameID}`);

    updateLog(`debugging shortcuts enabled`);
    enableDebug();
    return 1;
  }

  if (password.length == 10 || password.length == 11) {
    updateLog(`trying to load game ` + password);
    dbQueryLoadGame(password);
    return 1;
  }

  // there have been many wizard passwords over the years
  let wizardPasswords = [`pvnert(x)`, `frobozz`, `fizban`, `main(){}`, `amiga`];

  if (wizardPasswords.includes(password)) {
    //updateLog(`disabling wizard mode`);
    wizard = 1;

    player.TELEFLAG = 0;

    player.setStrength(70);
    player.setIntelligence(70);
    player.setWisdom(70);
    player.setConstitution(70);
    player.setDexterity(70);
    player.setCharisma(70);

    player.inventory[0] = null;
    player.inventory[1] = null;
    var startLance = createObject(OLANCE, 25);
    var startRing = createObject(OPROTRING, 50);
    take(startLance);
    take(startRing);
    if (ULARN) take(createObject(OSLAYER));
    player.WEAR = null;
    player.WIELD = startLance;

    player.raiseexperience(6000000);
    player.AWARENESS = 100000;

    for (let i = 0; i < spelcode.length; i++) {
      learnSpell(spelcode[i]);
    }

    player.setGold(250000);

    for (let i = 0; i < MAXY; i++)
      for (let j = 0; j < MAXX; j++)
        setKnow(j, i, KNOWALL);

    for (var scrolli = 0; scrolli < SCROLL_NAMES.length; scrolli++) {
      var scroll = createObject(OSCROLL, scrolli);
      learnScroll(scroll);
      setItem(scrolli, 0, scroll);
    }

    for (var potioni = MAXX - 1; potioni > MAXX - 1 - POTION_NAMES.length; potioni--) {
      var potion = createObject(OPOTION, MAXX - 1 - potioni);
      learnPotion(potion);
      setItem(potioni, 0, potion);
    }

    var ix = 0;
    var iy = 1;
    var wizi = 0;
    while (iy < MAXY) {
      if (itemlist[++wizi]) {
        setItem(ix, iy++, itemlist[wizi]);
        if (!ULARN) {
          if (wizi == OORB.id) --iy;
          if (wizi == OELEVATORUP.id) --iy;
          if (wizi == OELEVATORDOWN.id) --iy;
        }
      }
    }
    while (++ix < MAXX - 1) {
      if (itemlist[++wizi]) {
        setItem(ix, iy - 1, itemlist[wizi]);
        if (!ULARN && wizi >= OCOOKIE.id) break;
      } else --ix;
    }

    if (ULARN) {
      // 101 items now
      while (wizi < OLIFEPRESERVER.id) {
        var wizitem = itemlist[++wizi];
        if (wizitem && wizitem != OHOMEENTRANCE && wizitem != OUNKNOWN)
          setItem(ix, --iy, wizitem);
      }
    }
    
  } else {
    updateLog(`Sorry${period}`);
    return 1;
  }


  return 1;
}
