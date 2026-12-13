'use strict';

const ENCHANT_ARMOR = 0;
const ENCHANT_WEAPON = 1;
const ENLIGHTENMENT = 2;
const BLANK_PAPER = 3;
const CREATE_MONSTER = 4;
const CREATE_ARTIFACT = 5;
const AGGRAVATE_MONSTERS = 6;
const TIME_WARP = 7;
const TELEPORTATION = 8;
const EXPANDED_AWARENESS = 9;
const HASTE_MONSTERS = 10;
const MONSTER_HEALING = 11;
const SPIRIT_PROTECTION = 12;
const UNDEAD_PROTECTION = 13;
const STEALTH = 14;
const MAGIC_MAPPING = 15;
const HOLD_MONSTERS = 16;
const GEM_PERFECTION = 17;
const SPELL_EXTENSION = 18;
const IDENTIFY = 19;
const REMOVE_CURSE = 20;
const ANNIHILATION = 21;
const PULVERIZATION = 22;
const LIFE_PROTECTION = 23;



function isKnownScroll(item, tempPlayer) {
  if (!tempPlayer) tempPlayer = player;
  if (item.matches(OSCROLL)) {
    if (tempPlayer.knownScrolls[item.arg]) {
      return true;
    }
  }
  return false;
}



function learnScroll(item) {
  if (item.matches(OSCROLL)) {
    player.knownScrolls[item.arg] = item;
  }
}



function readSomething(item) {
  destroyInventory(item);
  if (item.matches(OSCROLL)) read_scroll(item);
  else readbook(item);

  if (keyboard_input_callback) return NOMOVE; // handle pulverize direction event

  return MOVED;
}

function act_read(key) {
  return handleInventoryAction(key, act_read, canRead, canRead, readSomething,`  You can't read that!`);
}



function isBadScroll(scroll) {
  if (!scroll) return false;
  if (scroll.matches(OSCROLL)) {
    if (!isKnownScroll(scroll)) return false; // only bad if known
    if (scroll.arg === BLANK_PAPER
      || scroll.arg === CREATE_MONSTER
      || scroll.arg === AGGRAVATE_MONSTERS
      || scroll.arg === HASTE_MONSTERS
      || scroll.arg === MONSTER_HEALING
    ) {
      return true;
    }
  }
  return false;
}



/*
 * function to read a scroll
 */
function read_scroll(scroll) {
  if (!scroll) {
    return; /* be sure we are within bounds */
  }
  learnScroll(scroll);

  if (ULARN) updateLog(`You read a scroll of ${SCROLL_NAMES[scroll.arg]}${period}`);
  var printMessage = !ULARN;

  switch (scroll.arg) {
    case ENCHANT_ARMOR:
      enchantarmor(ENCH_SCROLL);
      break;

    case ENCHANT_WEAPON:
      enchweapon(ENCH_SCROLL);
      break;

    case ENLIGHTENMENT:
      if (printMessage) updateLog(`  You have been granted enlightenment!`);
      var yh = Math.min(player.y + 7, MAXY);
      var xh = Math.min(player.x + 25, MAXX);
      var yl = Math.max(player.y - 7, 0);
      var xl = Math.max(player.x - 25, 0);
      for (let i = xl; i < xh; i++)
        for (let j = yl; j < yh; j++)
          setKnow(i, j, KNOWALL);
      //draws(xl, xh, yl, yh);
      break;

    case BLANK_PAPER:
      if (printMessage) updateLog(`  This scroll seems to be blank${period}`);
      break;

    case CREATE_MONSTER:
      createmonster(makemonst(level + 1));
      break;

    case CREATE_ARTIFACT:
      dropItemNearPlayer(createRandomItem(level), SCATTER);
      if (rnd(101) < 8) dropItemNearPlayer(createRandomItem(level), SCATTER); // chance for 2 items
      break;

    case AGGRAVATE_MONSTERS:
      if (printMessage) updateLog(`  Something isn't right...`);
      player.AGGRAVATE += 800;
      break;

    case TIME_WARP:
      var warpTime = (rnd(1000) - 850);
      gtime += warpTime;
      if (ULARN && gtime < 0) gtime = 0;
      var mobuls = Math.abs(Math.round(warpTime / 100));
      debug(`timewarp: ${warpTime} ${mobuls}`);
      if (warpTime >= 0) {
        updateLog(`  You went forward in time by ${mobuls} mobul${mobuls==1?``:`s`}${period}`);
      } else {
        updateLog(`  You went backward in time by ${mobuls} mobul${mobuls==1?``:`s`}${period}`);
      }
      adjtime(warpTime); /* adjust time for time warping */
      break;

    case TELEPORTATION:
      oteleport(0, printMessage ? `  Your surroundings change${period}` : null);
      break;

    case EXPANDED_AWARENESS:
      if (printMessage) updateLog(`  You feel extra alert${period}`);
      player.AWARENESS += 1800;
      break;

    case HASTE_MONSTERS:
      if (ULARN) updateLog(`  You feel nervous${period}`);
      else updateLog(`  Something isn't right...`);
      player.HASTEMONST += rnd(55) + 12;
      break;

    case MONSTER_HEALING:
      if (ULARN) updateLog(`  You feel uneasy${period}`);
      else updateLog(`  Something isn't right...`);
      for (let j = 0; j < MAXY; j++) {
        for (let i = 0; i < MAXX; i++) {
          let monster = monsterAt(i, j);
          if (monster) {
            monster.hitpoints = monsterlist[monster.arg].hitpoints;
          }
        }
      }
      break;

    case SPIRIT_PROTECTION:
      player.updateSpiritPro(300 + rnd(200));
      break;

    case UNDEAD_PROTECTION:
      player.updateUndeadPro(300 + rnd(200));
      break;

    case STEALTH:
      player.updateStealth(250 + rnd(250));
      break;

    case MAGIC_MAPPING:
      if (printMessage) updateLog(`  You have been granted enlightenment!`);
      revealLevel();
      break;

    case HOLD_MONSTERS:
      player.updateHoldMonst(30);
      break;

    case GEM_PERFECTION:
      if (printMessage) updateLog(`  You feel someone eyeing your belongings${period}`);
      for (let i = 0; i < 26; i++) {
        let item = player.inventory[i];
        if (item && item.isGem()) {
          item.arg *= 2;
          item.arg = Math.min(255, item.arg);
        }
      }
      break;

    case SPELL_EXTENSION:
      if (printMessage) updateLog(`  You feel a twitch at the base of your skull${period}`);
      player.updateCharmCount(player.CHARMCOUNT);
      player.updateTimeStop(player.TIMESTOP);
      player.updateHoldMonst(player.HOLDMONST);
      player.updateDexCount(player.DEXCOUNT);
      player.updateStrCount(player.STRCOUNT);
      player.updateScareMonst(player.SCAREMONST);
      player.updateHasteSelf(player.HASTESELF);
      player.updateCancellation(player.CANCELLATION);
      player.updateInvisibility(player.INVISIBILITY);
      player.updateProtectionTime(player.PROTECTIONTIME);
      player.updateWTW(player.WTW); // BUGFIX in v12.4.5
      player.GLOBE <<= 1;
      break;

    case IDENTIFY:
      if (printMessage) updateLog(`  You feel someone eyeing your belongings${period}`);
      for (let i = 0; i < player.inventory.length; i++) {
        let item = player.inventory[i];
        if (item) {
          if (item.matches(OPOTION))
            learnPotion(item);
          if (item.matches(OSCROLL))
            learnScroll(item);
        }
      }
      break;

    case REMOVE_CURSE:
      removecurse(printMessage);
      break;

    case ANNIHILATION:
      annihilate();
      break;

    case PULVERIZATION:
      var pulverize_message = function (monster) {
        return `  The ray hits the ${monster}${period}`;
      }
      var scroll_pulverize = function (direction) {
        setup_godirect(10, LIT /* same as LIT */ , direction, 150, ' ', pulverize_message);
      }
      prepare_direction_event(scroll_pulverize);
      break;

    case LIFE_PROTECTION:
      if (printMessage) updateLog(`  You sense a benign presence${period}`);
      player.LIFEPROT++;
      break;
  }
}



function removecurse(printMessage) {
  if (printMessage) updateLog(`  You sense a benign presence${period}`);
  if (player.BLINDCOUNT > 0) player.BLINDCOUNT = 1;
  if (player.CONFUSE > 0) player.CONFUSE = 1;
  if (player.AGGRAVATE > 0) player.AGGRAVATE = 1;
  if (player.HASTEMONST > 0) player.HASTEMONST = 1;
  if (player.ITCHING > 0) player.ITCHING = 1;
  if (player.LAUGHING > 0) player.LAUGHING = 1;
  if (player.DRAINSTRENGTH > 0) player.DRAINSTRENGTH = 1;
  if (player.CLUMSINESS > 0) player.CLUMSINESS = 1;
  if (player.INFEEBLEMENT > 0) player.INFEEBLEMENT = 1;
  if (player.HALFDAM > 0) player.HALFDAM = 1;
}
