'use strict';

const SLEEP = 0;
const HEALING = 1;
const RAISE_LEVEL = 2;
const INCREASE_ABILITY = 3;
const WISDOM = 4;
const STRENGTH = 5;
const CHARISMA = 6;
const DIZZINESS = 7;
const INTELLIGENCE = 8;
const OBJECT_DETECTION = 9;
const MONSTER_DETECTION = 10;
const FORGETFULNESS = 11;
const WATER = 12;
const BLINDNESS = 13;
const CONFUSION = 14;
const HEROISM = 15;
const STURDINESS = 16;
const GIANT_STRENGTH = 17;
const FIRE_RESISTANCE = 18;
const TREASURE_FINDING = 19;
const INSTANT_HEALING = 20;
const CURE_DIANTHRORITIS = 21;
const POISON = 22;
const SEE_INVISIBLE = 23;



function isKnownPotion(item, tempPlayer) {
  if (!tempPlayer) tempPlayer = player;
  if (item.matches(OPOTION)) {
    if (tempPlayer.knownPotions[item.arg]) {
      return true;
    }
  }
  return false;
}



function learnPotion(item) {
  if (item.matches(OPOTION)) {
    player.knownPotions[item.arg] = item;
  }
}



function isBadPotion(potion) {
  if (!potion) return false;
  if (potion.matches(OPOTION)) {
    if (!isKnownPotion(potion)) return false; // only bad if known
    if (potion.arg === SLEEP
      || potion.arg === DIZZINESS
      || potion.arg === FORGETFULNESS
      || potion.arg === WATER
      || potion.arg === BLINDNESS
      || potion.arg === CONFUSION
      || potion.arg === POISON
    ) {
      return true;
    }
  }
  return false;
}



function quaffPotion(item) {
  destroyInventory(item);
  quaffpotion(item, true);
  return MOVED;
}

function act_quaff(key) {
  return handleInventoryAction(key, act_quaff, canQuaff, canQuaff, quaffPotion,`  You can't quaff that!`);
}



/*
 * function to drink a potion
 *
 * Also used to perform the action of a potion without quaffing a potion (see
 * invisible capability when drinking from a fountain).
 */
function quaffpotion(potion, set_known) {
  /* check for within bounds */
  if (!potion)
    return;

  /*
   * if player is to know this potion (really quaffing one), make it
   * known
   */
  if (set_known) {
    learnPotion(potion);
  }

  if (ULARN) updateLog(`You drink a potion of ${POTION_NAMES[potion.arg]}${period}`);
  var printMessage = !ULARN;

  switch (potion.arg) {
    case SLEEP:
      updateLog(`  You fall asleep. . .`);
      var sleeplen = rnd(11) - (player.CONSTITUTION >> 2) + 2;
      while (--sleeplen > 0) {
        moveworld();
        //nap(1000);
      }
      updateLog(`  You woke up!`);
      break;

    case HEALING:
      if (player.HP == player.HPMAX) {
        player.raisemhp(1);
      } else {
        player.raisehp(rnd(20) + 20 + player.LEVEL);
      }
      updateLog(`  You feel better${period}`);
      break;

    case RAISE_LEVEL:
      updateLog(`  Suddenly, you feel much more skillful!`);
      player.raiselevel();
      player.raisemhp(1);
      break;

    case INCREASE_ABILITY:
      switch (rund(6)) {
        case 0:
          player.setStrength(player.STRENGTH + 1);
          break;
        case 1:
          player.setIntelligence(player.INTELLIGENCE + 1);
          break;
        case 2:
          player.setWisdom(player.WISDOM + 1);
          break;
        case 3:
          player.setConstitution(player.CONSTITUTION + 1);
          break;
        case 4:
          player.setDexterity(player.DEXTERITY + 1);
          break;
        case 5:
          player.setCharisma(player.CHARISMA + 1);
          break;
      }
      updateLog(`  You feel strange for a moment${period}`);
      break;

    case WISDOM:
      player.setWisdom(player.WISDOM + rnd(2));
      updateLog(`  You feel more self confident!`);
      break;

    case STRENGTH:
      /*
      v12.4.5 - HERO fix part 1 of 2
                a strength potion should always restore back to the base strength
                for a character class. for example, an adventurer (base 12 strength)
                with 5 strength:
                - quaff HERO:     STR = 16 (5 + 11)
                - quaff STRENGTH: STR = 23 (12 + 11)
                - HERO wears off: STR = 13 (23 - 10)
      */
      if (player.HERO) {
        player.setStrength(player.STRENGTH - 11);
      }

      /* 12.5.0 - don't bump to 12 for ularn, use default starting strength
                  for the character class
      */
      player.setStrength(Math.max(player.START_STRENGTH, player.STRENGTH + 1));

      /* v12.4.5 - HERO fix part 2 of 2 */
      if (player.HERO) {
        player.setStrength(player.STRENGTH + 11);
      }
      updateLog(`  Wow! You feel great!`);
      break;

    case CHARISMA:
      player.setCharisma(player.CHARISMA + 1);
      if (ULARN) updateLog(`  You feel charismatic!`);
      else updateLog(`  Your charm went up by one!`);
      break;

    case DIZZINESS:
      player.setStrength(player.STRENGTH - 1);
      updateLog(`  You become dizzy!`);
      break;

    case INTELLIGENCE:
      player.setIntelligence(player.INTELLIGENCE + 1);
      if (ULARN) updateLog(`  You feel clever!`);
      else updateLog(`  Your intelligence went up by one!`);
      break;

    case OBJECT_DETECTION:
      updateLog(`  You sense the presence of objects!`);
      //nap(1000);
      if (player.BLINDCOUNT > 0)
        return;
      for (let i = 0; i < MAXX; i++)
        for (let j = 0; j < MAXY; j++) {
          let item = itemAt(i, j);
          if (canTake(item) &&
            !item.isGem() &&
            !item.matches(OLARNEYE) &&
            !item.matches(OGOLDPILE)) {
            setKnow(i, j, HAVESEEN);
            show1cell(i, j);
          }
        }
      break;

    case MONSTER_DETECTION:
      if (printMessage) updateLog(`  You detect the presence of monsters!`);
      //nap(1000);
      if (player.BLINDCOUNT > 0)
        return;
      for (let i = 0; i < MAXX; i++)
        for (let j = 0; j < MAXY; j++) {
          var monster = monsterAt(i, j);
          if (monster && monster.isVisible()) {
            setKnow(i, j, HAVESEEN);
            show1cell(i, j);
          }
        }
      break;

    case FORGETFULNESS:
      updateLog(`  You stagger for a moment...`);
      for (let i = 0; i < MAXX; i++)
        for (let j = 0; j < MAXY; j++) {
          setKnow(i, j, KNOWNOT);
          //nap(1000);
        }
      break;

    case WATER:
      if (printMessage) updateLog(`  This potion has no taste to it${period}`);
      break;

    case BLINDNESS:
      player.BLINDCOUNT += 500;
      updateLog(`  You can't see anything!`);
      break;

    case CONFUSION:
      player.CONFUSE += 20 + rnd(9);
      updateLog(`  You feel confused${period}`);
      break;

    case HEROISM:
      if (player.HERO == 0) {
        player.setStrength(player.STRENGTH + 11);
        player.setIntelligence(player.INTELLIGENCE + 11);
        player.setWisdom(player.WISDOM + 11);
        player.setConstitution(player.CONSTITUTION + 11);
        player.setDexterity(player.DEXTERITY + 11);
        player.setCharisma(player.CHARISMA + 11);
      }
      player.HERO += 250;
      updateLog(`  WOW!!! You feel Super-fantastic!!!`);
      break;

    case STURDINESS:
      player.setConstitution(player.CONSTITUTION + 1);
      if (ULARN) updateLog(`  You feel healthier!`);
      else updateLog(`  You have a greater intestinal constitude!`);
      break;

    case GIANT_STRENGTH:
      if (player.GIANTSTR == 0) {
        changedSTR = millis();
      }
      player.updateGiantStr(700);
      updateLog(`  You now have incredibly bulging muscles!!!`);
      break;

    case FIRE_RESISTANCE:
      player.updateFireResistance(1000);
      updateLog(`  You feel a chill run up your spine!`);
      break;

    case TREASURE_FINDING:
      updateLog(`  You feel greedy . . .`);
      //nap(1000);
      if (player.BLINDCOUNT > 0)
        return;
      for (let i = 0; i < MAXX; i++)
        for (let j = 0; j < MAXY; j++) {
          let item = itemAt(i, j);
          if (item.isGem() || item.matches(OLARNEYE) || item.matches(OGOLDPILE)) {
            setKnow(i, j, HAVESEEN);
            show1cell(i, j);
          }
        }
      break;

    case INSTANT_HEALING:
      player.raisehp(player.HPMAX - player.HP);
      if (ULARN) removecurse(false);
      updateLog(`  You feel all better now!`);
      break;

    case CURE_DIANTHRORITIS:
      updateLog(`  You don't seem to be affected${period}`);
      break;

    case POISON:
      player.HALFDAM += 200 + rnd(200);
      updateLog(`  You feel a sickness engulf you${period}`);
      break;

    case SEE_INVISIBLE:
      player.SEEINVISIBLE += rnd(1000) + 400;
      updateLog(`  You feel your vision sharpen${period}`);
      break;
  }
}
