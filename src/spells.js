'use strict';

function learnSpell(spell) {
  //debug(`learning ${spell} ${spelcode.indexOf(spell)}`)
  var spellIndex = spelcode.indexOf(spell);
  player.knownSpells[spellIndex] = spell;
  return spellIndex;
}



function forgetSpell(spellnum) {
  player.knownSpells[spellnum] = false;
}



var newSpellCode = null;
var lastSpellCast = null;



function checkHasSpells() {
  const hasSpells = player.SPELLS > 0;
  if (!hasSpells) {
    updateLog(`You don't have any spells!`);
  }
  return hasSpells;
}



function pre_cast() {
  nomove = NOMOVE;
  if (checkHasSpells()) {
    updateLog(`Enter your spell: `);
    setCharCallback(castCallback);
  }
}



function matchesSpell(spell) {
  for (var i = 0; i < spelcode.length; i++) {
    if (spelcode[i] === spell) return true;
  }
  return false;
}



function getSpellCode(key, showAllSpells) {
  if (key == 'I' || key == ` `) {
    seemagic(true, showAllSpells);
    setCharCallback(parse_see_spells);
    return 0;
  }
  if (key == DEL && newSpellCode && newSpellCode.length >= 1) {
    newSpellCode = newSpellCode.substring(0, newSpellCode.length - 1);
    var line = deleteLog();
    updateLog(line.substring(0, line.length - 1));
    return 0;
  }
  if (key == ESC) {
    appendLog(`  cancelled${period}`);
    newSpellCode = null;
    return 1;
  }
  if (!(isalpha(key) || matchesSpell(key))) {
    return 0;
  }
  if (!newSpellCode) newSpellCode = ``;
  newSpellCode += key;
  appendLog(key);
  if (newSpellCode.length < 3) {
    return 0;
  } else {
    return newSpellCode;
  }
}


function castCallback(key) {
  nomove = NOMOVE;

  // keep adding to newSpellCode until it's 3 letters
  // this part is the same as wish(key) in action.js
  var codeCheck = getSpellCode(key, false);
  if (codeCheck !== newSpellCode) {
    return codeCheck;
  }
  cast(newSpellCode);
  lastSpellCast = newSpellCode.toLowerCase();
  newSpellCode = null;
  return 1;
}



function cast(code) {
  player.setSpells(player.SPELLS - 1);
  player.SPELLSCAST++;
  var spellnum = player.knownSpells.indexOf(code.toLowerCase());
  if (spellnum >= 0) {
    speldamage(spellnum);
  } else {
    nomove = MOVED;
    updateLog(`  Nothing Happened${period}`);
  }
}



function castLastSpell() {
  nomove = NOMOVE;
  if (!lastSpellCast) {
    updateLog(`You haven't cast any spells yet!`);
    return;
  }
  if (checkHasSpells()) {
    updateLog(`Casting last spell: ${lastSpellCast}`);
    cast(lastSpellCast);
  }
}



/*
 *  speldamage(x)       Function to perform spell functions cast by the player
 *      int x;
 *
 *  Enter with the spell number, returns no value.
 *  Please insure that there are 2 spaces before all messages here
 */
function speldamage(x) {
  /* no such spell */
  //if (x >= SPNUM) return;

  /* not if time stopped */
  if (player.TIMESTOP) {
    updateLog(`  It didn't seem to work${period}`);
    return;
  }

  var playerLev = player.LEVEL;
  if ((rnd(23) == 7) || (rnd(18) > player.INTELLIGENCE)) {
    nomove = MOVED;
    updateLog(`  It didn't work!`);
    return;
  }
  if (playerLev * 3 + 2 < x) {
    nomove = MOVED;
    updateLog(`  Nothing happens.  You seem inexperienced at this${period}`);
    return;
  }

  nomove = MOVED;

  switch (x) {
    /* ----- LEVEL 1 SPELLS ----- */

    case PRO:
      /* protection field +2 */
      player.updateProtectionTime(250);
      return;

    case MLE:
      /* magic missile */
      prepare_direction_event(spell_magic_missile);
      return;

    case DEX:
      /* dexterity   */
      player.updateDexCount(400);
      return;

    case SLE:
      /* sleep */
      prepare_direction_event(spell_sleep);
      return;

    case CHM:
      /* charm monster */
      player.updateCharmCount(player.CHARISMA << 1);
      return;

    case SSP:
      /* sonic spear */
      prepare_direction_event(spell_sonic_spear);
      return;

      /* ----- LEVEL 2 SPELLS ----- */

    case WEB:
      /* web */
      prepare_direction_event(spell_web);
      return;

    case STR:
      /* strength */
      player.updateStrCount(150 + rnd(100));
      return;

    case ENL: {
      /* enlightenment */
      let yl = Math.max(0, player.y - 5);
      let yh = Math.min(MAXY, player.y + 6);
      let xl = Math.max(0, player.x - 15);
      let xh = Math.min(MAXX, player.x + 16);
      for (let i = xl; i < xh; i++)
        for (let j = yl; j < yh; j++)
          setKnow(i, j, KNOWALL);
      return;
    }

    case HEL:
      /* healing */
      player.raisehp(20 + (playerLev << 1));
      return;

    case CBL:
      /* cure blindness */
      if (player.BLINDCOUNT)
        player.BLINDCOUNT = 1;
      return;

    case CRE:
      /* create monster */
      createmonster(makemonst(level + 1) + 8);
      return;

    case PHA:
      /* phantasmal forces */
      prepare_direction_event(spell_phantasmal);
      return;

    case INV:
      /* invisibility */
      var amuletmodifier = 0;
      var amulet = isCarrying(OAMULET);
      /* if he has the amulet of invisibility then add more time */
      if (amulet) {
        amuletmodifier += 1 + amulet.arg;
      }
      player.updateInvisibility((amuletmodifier << 7) + 12);
      return;

      /* ----- LEVEL 3 SPELLS ----- */

    case BAL:
      /* fireball */
      prepare_direction_event(spell_fireball);
      return;

    case CLD:
      /* cold */
      prepare_direction_event(spell_cold);
      return;

    case PLY:
      /* polymorph */
      prepare_direction_event(spell_polymorph);
      return;

    case CAN:
      /* cancellation */
      player.updateCancellation(5 + playerLev);
      return;

    case HAS:
      /* haste self */
      player.updateHasteSelf(7 + playerLev);
      return;

    case CKL:
      /* cloud kill */
      omnidirect(x, 30 + rnd(10), `gasps for air`);
      return;

    case VPR: {
      /* vaporize rock */
      let xh = Math.min(player.x + 1, MAXX - 2);
      let yh = Math.min(player.y + 1, MAXY - 2);
      for (let i = Math.max(player.x - 1, 1); i <= xh; i++) {
        for (let j = Math.max(player.y - 1, 1); j <= yh; j++) {
          let item = itemAt(i, j);
          if (item.matches(OWALL)) {
            /* can't vpr below V2 */
            if (level < VBOTTOM - (ULARN ? 2 : 0)) {
              setItem(i, j, OEMPTY);
            }
          } else if (item.matches(OSTATUE)) {
            let doCrumble = getDifficulty() < 3;
            if (ULARN) doCrumble = getDifficulty() <= 3 && rnd(60) < 30;
            if (doCrumble) {
              setItem(i, j, createObject(OBOOK, level));
            }
          } else if (item.matches(OTHRONE)) {
            if (item.arg == 0) {
              create_guardian(GNOMEKING, i, j);
              item.arg = 1; // nullify the throne
            }
          } else if (item.matches(OALTAR)) {
            create_guardian(DEMONPRINCE, i, j);
            if (ULARN) {
              createmonster(DEMONPRINCE);
              createmonster(DEMONPRINCE);
              createmonster(DEMONPRINCE);
            }
          } else if (!ULARN && item.matches(OFOUNTAIN)) {
            create_guardian(WATERLORD, i, j);
          }

          // kill Xorns and Trolls
          if (monsterAt(i, j) && monsterAt(i, j).matches(XORN)) {
            ifblind(i, j);
            hitm(i, j, 200);
          } else if (ULARN && monsterAt(i, j) && monsterAt(i, j).matches(TROLL)) {
            ifblind(i, j);
            hitm(i, j, 200);
          }

          setKnow(i, j, KNOWALL);
        }
      }

      updateWalls(player.x, player.y, 2);

      return;
    }

    /* ----- LEVEL 4 SPELLS ----- */

    case DRY:
      /* dehydration */
      prepare_direction_event(spell_dry);
      return;

    case LIT:
      /* lightning */
      prepare_direction_event(spell_lightning);
      return;

    case DRL:
      /* drain life */
      prepare_direction_event(spell_drain);
      return;

    case GLO:
      /* globe of invulnerability */
      if (player.GLOBE == 0) player.setMoreDefenses(player.MOREDEFENSES + 10);
      player.GLOBE += 200;
      loseint();
      return;

    case FLO:
      /* flood */
      omnidirect(x, 32 + playerLev, `struggles for air in your flood!`);
      return;

    case FGR:
      /* finger of death */
      if (rnd(151) != 63) {
        prepare_direction_event(spell_finger);
      } else {
        beep();
        updateLog(`  Your heart stopped!`);
        //nap(4000);
        died(DIED_WAYWARD_FINGER, false); /* erased by a wayward finger */
      }
      return;

      /* ----- LEVEL 5 SPELLS ----- */

    case SCA:
      /* scare monster */
      player.updateScareMonst(rnd(10) + playerLev);
      if (isCarrying(OHANDofFEAR)) {
        player.SCAREMONST *= 3;
      }
      return;

    case HLD:
      /* hold monster */
      player.updateHoldMonst(rnd(10) + playerLev);
      return;

    case STP:
      /* time stop */
      player.updateTimeStop(rnd(20) + (playerLev << 1));
      return;

    case TEL:
      /* teleport away */
      prepare_direction_event(spell_teleport);
      return;

    case MFI:
      /* magic fire */
      omnidirect(x, 35 + rnd(10) + playerLev, `cringes from the flame`);
      return;

      /* ----- LEVEL 6 SPELLS ----- */

    case MKW:
      /* make wall */
      prepare_direction_event(spell_makewall);
      return;

    case SPH:
      /* sphere of annihilation */
      if (!isCarrying(OSPHTALISMAN) && (rnd(23) == 5)) {
        beep();
        updateLog(`You have been enveloped by the zone of nothingness!`);
        //nap(4000);
        died(DIED_ANNIHILATED_SELF, false); /* self - annihilated */
        return;
      }
      loseint();
      prepare_direction_event(spell_sphere);
      return;
      //
    case GEN:
      /* genocide */
      updateLog(`Genocide what monster? `);
      setCharCallback(genmonst);
      if (!wizard)
        forgetSpell(GEN); /* forget */
      loseint();
      return;

    case SUM: {
      /* summon demon */
      if (rnd(100) > 30) {
        prepare_direction_event(spell_summon);
      } else if (rnd(100) > 15) {
        updateLog(`  Nothing seems to have happened${period}`);
      } else {
        updateLog(`  The demon turned on you and vanished!`);
        beep();
        let i = rnd(40) + 30;
        lastnum = DIED_DEMON; /* attacked by a revolting demon */
        player.losehp(i);
      }
      return;
    }

    case WTW:
      /* walk through walls */
      player.updateWTW(rnd(10) + 5);
      return;

    case ALT: {
      /* alter reality */
      var savemon = [];
      var saveitm = [];
      let i, j;
      for (j = 0; j < MAXY; j++) {
        for (i = 0; i < MAXX; i++) /* save all items and monsters */ {
          let item = itemAt(i, j);
          let monster = monsterAt(i, j);
          if (!item.matches(OEMPTY) && !item.matches(OWALL) &&
            !item.matches(OANNIHILATION) && !item.matches(OHOMEENTRANCE)) {
            saveitm.push(item);
          }
          if (monster) {
            savemon.push(monster);
          }
          if (level != 0) {
            setItem(i, j, OWALL);
          } else {
            setItem(i, j, OEMPTY);
          }
          setMonster(i, j, null);
          if (wizard)
            setKnow(i, j, KNOWALL);
          else
            setKnow(i, j, KNOWNOT);
        }
      }
      if (level != 0) eat(1, 1);
      if (level == 1)
        setItem(33, MAXY - 1, OHOMEENTRANCE);
      for (j = rnd(MAXY - 2), i = 1; i < MAXX - 1; i++) {
        setItem(i, j, OEMPTY);
      }
      /* put objects back in level */
      while (saveitm.length > 0) {
        let item = saveitm.pop();
        fillroom(item, item.arg);
      }
      /* put monsters back in */
      while (savemon.length > 0) {
        let monster = savemon.pop();
        fillmonst(monster.arg);
      }
      loseint();
      if (!wizard)
        forgetSpell(ALT); /* forget */
      positionplayer();
      /* 12.4.5
      the last hit monster is probably somewhere else now
      */
      lasthx = 0;
      lasthy = 0;

      updateWalls();

      return;
    }

    case PER:
      /* permanence */
      adjtime(-99999);
      if (!wizard)
        forgetSpell(PER); /* forget */
      loseint();
      return;

    default:
      nomove = MOVED;
      appendLog(`  spell ${x} not available!`);
      beep();
      return;
  }
}



/* it would be nice to have these methods closer to the
spells they are for, but they need to be at the top level
for firefox compatibility */

function spell_magic_missile(direction) {
  var damage = rnd(((player.LEVEL + 1) << 1)) + player.LEVEL + 3;
  setup_godirect(100, MLE, direction, damage, '+');
}

function spell_sleep(direction) {
  var hits = rnd(3) + 1;
  direct(SLE, direction, fullhit(hits), hits);
}

function spell_sonic_spear(direction) {
  var damage = rnd(10) + 15 + player.LEVEL;
  setup_godirect(70, SSP, direction, damage, '@');
}

function spell_web(direction) {
  var hits = rnd(3) + 2;
  direct(WEB, direction, fullhit(hits), hits);
}

function spell_phantasmal(direction) {
  if (rnd(11) + 7 <= player.WISDOM) {
    direct(PHA, direction, rnd(20) + 20 + player.LEVEL, 0)
  } else {
    updateLog(`  It didn't believe the illusions!`);
  }
}

function spell_fireball(direction) {
  var damage = rnd(25 + player.LEVEL) + 25 + player.LEVEL;
  setup_godirect(40, BAL, direction, damage, '*');
}

function spell_cold(direction) {
  var damage = rnd(25) + 20 + player.LEVEL;
  setup_godirect(60, CLD, direction, damage, 'O');
}

function spell_dry(direction) {
  direct(DRY, direction, 100 + player.LEVEL, 0);
}

function spell_lightning(direction) {
  var damage = rnd(25) + 20 + (player.LEVEL << 1);
  setup_godirect(10, LIT, direction, damage, '~');
}

function spell_drain(direction) {
  var damage = Math.min(player.HP - 1, player.HPMAX / 2);
  direct(DRL, direction, damage + damage, 0);
  player.losehp(Math.round(damage));
}

function spell_finger(direction) {
  if (player.WISDOM > rnd(10) + 10) {
    direct(FGR, direction, 2000, 0);
  } else {
    updateLog(`  It didn't work${period}`);
  }
}

function spell_makewall(direction) {
  makewall(direction);
}

function spell_sphere(direction) {
  var x = player.x + diroffx[direction];
  var y = player.y + diroffy[direction];
  newsphere(x, y, direction, rnd(20) + 11, level); /* make a sphere */
  newsphereflag = true;
}

function spell_summon(direction) {
  direct(SUM, direction, 150, 0);
}



/*
 *  dirpoly(spnum)      Routine to ask for a direction and polymorph a monst
 *      int spnum;
 *
 *  Subroutine to polymorph a monster and ask for the direction its in
 *  Enter with the spell number in spmun.
 *  Returns no value.
 */
function spell_polymorph(direction) {
  //if (spnum < 0 || spnum >= SPNUM) return; /* bad args */

  if (isconfuse())
    return; /* if he is confused, he can't aim his magic */

  const x = player.x + diroffx[direction];
  const y = player.y + diroffy[direction];

  const monster = monsterAt(x, y);
  if (!monster) {
    updateLog(`  There wasn't anything there!`);
    return;
  }

  ifblind(x, y);

  if (nospell(PLY, monster) == 0) {
    setMonster(x, y, null);
    setMonster(x, y, rnd(monsterlist.length - 1));
    show1cell(x, y); /* show the new monster */
  } else {
    lasthx = x;
    lasthy = y;
  }
}



/*
 *  tdirect(spnum)      Routine to teleport away a monster
 *      int spnum;
 *
 *  Routine to ask for a direction to a spell and then teleport away monster
 *  Enter with the spell number that wants to teleport away
 *  Returns no value.
 */
function spell_teleport(direction) {
  //if (spnum < 0 || spnum >= SPNUM) return; /* bad args */
  if (isconfuse()) return;

  const x = player.x + diroffx[direction];
  const y = player.y + diroffy[direction];

  const monster = monsterAt(x, y);
  if (!monster) {
    updateLog(`  There wasn't anything there!`);
    return;
  }
  ifblind(x, y);
  if (nospell(TEL, monster) == 0) {
    fillmonst(monster.arg);
    setMonster(x, y, null);
    setKnow(x, y, getKnow(x, y) & ~KNOWHERE);

    /* 12.4.5
    fix for last hit monster chasing the player from across the maze
    caused by hitting monster, teleporting it away, then a new monster
    appears in the same spot
    */
    lasthx = 0;
    lasthy = 0;

  } else {
    lasthx = x;
    lasthy = y;
    return;
  }
}



/*
    Create a guardian for a throne/altar/fountain, as a result of the player
    using a VPR spell or pulverization scroll on it.
*/
function create_guardian(monst, x, y) {
  let placement = EXACT_OR_SCATTER;
  /* prevent the guardian from being created on top of the player */
  if (x == player.x && y == player.y) {
    placement = SCATTER;
  }
  setKnow(x, y, KNOWNOT);
  if (!isGenocided(monst)) {
    setMonster(x, y, monst, placement);
  }
}



/*
 *  Routine to subtract 1 from your int (intelligence) if > 3
 *
 *  No arguments and no return value
 */
function loseint() {
  player.setIntelligence(player.INTELLIGENCE - 1);
}



/*
 *  isconfuse()         Routine to check to see if player is confused
 *
 *  This routine prints out a message saying `You can't aim your magic!`
 *  returns 0 if not confused, non-zero (time remaining confused) if confused
 */
function isconfuse() {
  if (player.CONFUSE) {
    updateLog(`  You can't aim your magic!`);
    beep();
  }
  return (player.CONFUSE > 0);
}



/*
 *  nospell(x,monst)    Routine to return 1 if a spell doesn't affect a monster
 *      int x,monst;
 *
 *  Subroutine to return 1 if the spell can't affect the monster
 *    otherwise returns 0
 *  Enter with the spell number in x, and the monster number in monst.
 */
function nospell(x, monst) {
  var tmp = spelweird[monst.arg - 1][x];
  if (tmp == 0) {
    return (0);
  }
  updateLog(spelmes[tmp](monst));
  return (1);
}



/*
 *  fullhit(xx)     Function to return full damage against a monster (aka web)
 *      int xx;
 *
 *  Function to return hp damage to monster due to a number of full hits
 *  Enter with the number of full hits being done
 */
function fullhit(xx) {
  if (xx < 0 || xx > 20) return (0); /* fullhits are out of range */
  if (player.WIELD && player.WIELD.matches(OLANCE)) return (10000); /* lance of death */
  var i = xx * ((player.WCLASS >> 1) + player.STRENGTH + player.STREXTRA - getDifficulty() - 12 + player.MOREDAM);
  return ((i >= 1) ? i : xx);
}



/*
 *  direct(spnum,dam,str,arg)   Routine to direct spell damage 1 square in 1 dir
 *      int spnum,dam,arg;
 *      char *str;
 *
 *  Routine to ask for a direction to a spell and then hit the monster
 *  Enter with the spell number in spnum, the damage to be done in dam,
 *    lprintf format string in str, and lprintf's argument in arg.
 *  Returns no value.
 */
function direct(spnum, direction, dam, arg) {
  //if (spnum < 0 || spnum >= SPNUM || str == 0) return; /* bad arguments */
  if (isconfuse()) {
    return;
  }
  const x = player.x + diroffx[direction];
  const y = player.y + diroffy[direction];

  const monster = monsterAt(x, y);
  const item = itemAt(x, y);

  if (!monster && !item?.matches(OMIRROR)) {
    updateLog(`  There wasn't anything there!`);
    return;
  }

  var str = attackmessage[spnum];

  if (item.matches(OMIRROR) && !monster) {
    if (spnum == SLE) /* sleep */ {
      updateLog(`  You fall asleep! `);
      beep();
      arg += 2;
      while (arg-- > 0) {
        moveworld();
        //nap(1000);
      }
      return;
    } else if (spnum == WEB) /* web */ {
      updateLog(`  You get stuck in your own web!`);
      beep();
      arg += 2;
      while (arg-- > 0) {
        moveworld();
        //nap(1000);
      }
      return;
    } else {
      lastnum = DIED_OWN_MAGIC; /* hit by own magic */
      updateLog(str(`spell caster (that's you)`));
      beep();
      player.losehp(dam);
      return;
    }
  }
  ifblind(x, y);
  if (nospell(spnum, monster) == 0) {
    updateLog(str(monster, arg));
    hitm(x, y, dam);
  } else {
    lasthx = x;
    lasthy = y;
    return;
  }
}



function setup_godirect(delay, spnum, direction, damage, cshow, stroverride) {
  napping = true;
  nomove = NOMOVE;
  setTimeout(godirect, delay, spnum, player.x, player.y, diroffx[direction], diroffy[direction], damage, delay, cshow, stroverride);
}



/*
 *  Function to perform missile attacks
 *
 *  Function to hit in a direction from a missile weapon and have it keep
 *  on going in that direction until its power is exhausted
 *  Enter with the spell number in spnum, the power of the weapon in hp,
 *    lprintf format string in str, the # of milliseconds to delay between
 *    locations in delay, and the character to represent the weapon in cshow.
 *  Returns no value.
 */
function godirect(spnum, x, y, dx, dy, dam, delay, cshow, stroverride) {

  if (isconfuse()) {
    exitspell();
    return;
  }

  //debug(`${x}, ${y}: ${dam}`);

  clearCell(x, y); // clear cshow from previous square

  x += dx;
  y += dy;
  if (!inBounds(x, y)) {
    dam = 0;
    exitspell();
    return;
  } /* out of bounds */

  /* if energy hits player */
  if (x == player.x && y == player.y) {
    updateLog(`  You are hit by your own magic!`);

    lastnum = DIED_OWN_MAGIC;
    player.losehp(dam);
    exitspell();
    return;
  }

  /* if not blind show effect */
  if (player.BLINDCOUNT == 0) {
    cursor(x + 1, y + 1);
    lprc(cshow);
    //nap(delay);
    show1cell(x, y);
  }

  var monster = monsterAt(x, y);
  var item = itemAt(x, y);
  var str = stroverride || attackmessage[spnum];

  /* is there a monster there? */
  if (monster) {
    ifblind(x, y);
    clearCell(x, y); // clear cshow from monster square

    /* cannot cast a missile spell at lucifer!! */
    if (ULARN && (monster.matches(LUCIFER) || (monster.isDemon() && rnd(100) < 10))) {
      dx *= -1;
      dy *= -1;

      // /* 12.5.3 - idea: wake the demon: not in the original but seems apropriate since
      //             monsters will respond when hit by a spell that they resist and this is similar
      //           - i'm not enabling this though, because it means you can wake lucifer from
      //             a distance without risk. you can still use dry/web/etc like normal but at
      //             least you have to be able to survive a hit
      // */
      // lasthx = x;
      // lasthy = y;

      updateLog(`  the ${monster} returns your puny missile!`);
    } else {
      if (nospell(spnum, monster)) {
        lasthx = x;
        lasthy = y;
        exitspell();
        return;
      }

      updateLog(str(monster));
      dam -= hitm(x, y, dam);
      show1cell(x, y);
      //nap(1000);

      x -= dx;
      y -= dy;
    }
  } else if (item.matches(OWALL)) {
    updateLog(str(`wall`));
    if ( /* enough damage? */
      dam >= 50 + getDifficulty() &&
      /* not on V3,V4,V5 */
      level < VBOTTOM - (ULARN ? 2 : 0) &&
      x < MAXX - 1 && y < MAXY - 1 &&
      x != 0 && y != 0) {
      updateLog(`  The wall crumbles${period}`);
      setItem(x, y, OEMPTY);

      updateWalls(x, y, 1);

    }
    dam = 0;
  } else if (item.matches(OCLOSEDDOOR)) {
    updateLog(str(`door`));
    if (dam >= 40) {
      updateLog(`  The door is blasted apart${period}`);
      setItem(x, y, OEMPTY);
    }
    dam = 0;
  } else if (item.matches(OSTATUE)) {
    updateLog(str(`statue`));
    if (dam > 44) {
      var doCrumble = getDifficulty() < 3;
      if (ULARN) doCrumble = getDifficulty() <= 3 && rnd(60) < 30;
      if (doCrumble) {
        updateLog(`  The statue crumbles${period}`);
        setItem(x, y, createObject(OBOOK, level));
      }
    }
    dam = 0;
  } else if (item.matches(OTHRONE)) {
    updateLog(str(`throne`));
    var throneStrength = ULARN ? 39 : 33;
    if (dam > throneStrength && item.arg == 0) {
      create_guardian(GNOMEKING, x, y);
      item.arg = 1; // nullify the throne
      show1cell(x, y);
    }
    dam = 0;
  } else if (!ULARN && item.matches(OALTAR)) {
    updateLog(str(`altar`));
    if (dam > 75 - (getDifficulty() >> 2)) {
      create_guardian(DEMONPRINCE, x, y);
      show1cell(x, y);
    }
    dam = 0;
  } else if (!ULARN && item.matches(OFOUNTAIN)) {
    updateLog(str(`fountain`));
    if (dam > 55) {
      create_guardian(WATERLORD, x, y);
      show1cell(x, y);
    }
    dam = 0;
  } else if (item.matches(OMIRROR)) {
    var bounce = 0;
    var odx = dx;
    var ody = dy;

    /* spells may bounce directly back or off at an angle */
    if (rnd(100) < 50) {
      bounce = 1;
      dx *= -1;
    }
    if (rnd(100) < 50) {
      bounce = 1;
      dy *= -1;
    }
    /* guarantee a bounce */
    if (!bounce || (odx == dx && ody == dy)) {
      dx = -odx;
      dy = -ody;
    }
  }

  dam -= 3 + (getDifficulty() >> 1);

  if (dam > 0) {
    nomove = NOMOVE;
    blt(); // don't use paint() because it doesn't show missile trail
    setTimeout(godirect, delay, spnum, x, y, dx, dy, dam, delay, cshow, stroverride);
  } else {
    clearCell(x, y);  // clear final cell
    exitspell();
    return;
  }

}



function clearCell(x, y, skipPlayer = true) {
  if (skipPlayer && x === player.x && y === player.y) return;
  cursor(x + 1, y + 1);
  if (amiga_mode) {
    lprc(``);
  } else {
    lprc(itemAt(x, y).getChar());
  }
  show1cell(x, y);
}



function exitspell() {
  napping = false;
  nomove = MOVED;
  moveworld(); // monsters need a chance to attack
  paint();
}



/*
 *  omnidirect(sp,dam,str)   Routine to damage all monsters 1 square from player
 *      int sp,dam;
 *      char *str;
 *
 *  Routine to cast a spell and then hit the monster in all directions
 *  Enter with the spell number in sp, the damage done to wach square in dam,
 *    and the lprintf string to identify the spell in str.
 *  Returns no value.
 */
function omnidirect(spnum, dam, str) {
  //if (spnum < 0 || spnum >= SPNUM || str == 0) return; /* bad args */
  for (var x = player.x - 1; x <= player.x + 1; x++) {
    for (var y = player.y - 1; y <= player.y + 1; y++) {
      var monster = monsterAt(x, y);
      if (monster) {
        if (nospell(spnum, monster) == 0) {
          ifblind(x, y);
          updateLog(`  The ${monster} ${str}`);
          hitm(x, y, dam);
          //setKnow(x, y, KNOWALL); // HACK FIX FOR BLACK TILE IF KNOW = 0 in HITM()
          //nap(800);
        } else {
          lasthx = x;
          lasthy = y;
        }
      }
    }
  }
}



function makewall(direction) {
  //if (spnum < 0 || spnum >= SPNUM || str == 0) return; /* bad args */

  if (isconfuse()) return;

  var x = player.x + diroffx[direction];
  var y = player.y + diroffy[direction];
  var item = itemAt(x, y);
  var monster = monsterAt(x, y);

  if (!item || item.matches(OHOMEENTRANCE)) { // not dungeon entrance
    updateLog(`  you can't make a wall there!`);
    return;
  }

  if (inBounds(x, y)) { // within bounds
    if (!item.matches(OWALL)) { // not a wall
      if (item.matches(OEMPTY)) { // no other items there
        if (!monster) { // no monsters
          setItem(x, y, OWALL);
          updateWalls(player.x, player.y, 2);
        } else {
          updateLog(`  there's a monster there!`);
        }
      } else {
        updateLog(`  there's something there already!`);
      }
    } else {
      updateLog(`  there's a wall there already!`);
    }
  }
}



/*
 *  annihilate()    Routine to annihilate all monsters around player (player.x,player.y)
 *
 *  Gives player experience, but no dropped objects
 *  Returns the experience gained from all monsters killed
 */
function annihilate() {
  var k = 0;
  for (var i = player.x - 1; i <= player.x + 1; i++) {
    for (var j = player.y - 1; j <= player.y + 1; j++) {
      var monster = monsterAt(i, j);
      if (monster) {
        /* if a monster there */
        if (!monster.isDemon()) {
          // JRP: Everyone gets an easter egg. This one is mine.
          if (monster.desc === `lawless`) {
            updateLog(`  Lawless resists!`);
          } else {
            k += monster.experience;
            killMonster(i, j);
          }
        } else {
          updateLog(`  The ${monster} barely escapes being annihilated!`);
          monster.hitpoints = (monster.hitpoints >> 1) + 1; /* lose half hit points*/
        }
      }
    }
  }
  if (k > 0) {
    updateLog(`  You hear loud screams of agony!`);
    player.raiseexperience(k);
  }
  return k;
}



function isGenocided(monsterId) {
  return genocide.indexOf(monsterId) >= 0;
}



/* Function to ask for monster and genocide from game */
function genmonst(key) {

  if (!isalpha(key)) {
    return 0;
  }

  //bell();

  appendLog(key);

  for (var j = 0; j < monsterlist.length; j++) {
    if (monsterlist[j].char == key && !isGenocided(j)) {
      var monstname;
      switch (j) {
        case JACULI:
          monstname = `jaculi`;
          break;
        case YETI:
          monstname = `yeti`;
          break;
        case ELF:
          monstname = `elves`;
          break;
        case VORTEX:
          monstname = `vortexes`;
          break;
        case VIOLETFUNGI:
          monstname = `violet fungi`;
          break;
        case DISENCHANTRESS:
          monstname = `disenchantresses`;
          break;
        case LAWLESS:
          // JRP: Everyone gets an easter egg. This one is mine.
          if (monsterlist[j].desc === `lawless`) {
            updateLog(`  Lawless resists!`);
            return 1;
          }
        // lama nobe falls through
        // eslint-disable-next-line no-fallthrough
        default:
          monstname = `${monsterlist[j].desc}s`;
          break;
      }

      updateLog(`  There will be no more ${monstname}${period}`);
      genocide.push(j);

      newcavelevel(level); /* now wipe out monsters on this level */
      paint();
      return 1;
    }
  }
  updateLog(`  You sense failure!`);
  return 1;
}
