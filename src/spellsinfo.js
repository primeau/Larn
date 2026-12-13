'use strict';

/************************************************/
/* never, ever, never use a code formatter here */
/************************************************/

const PRO = 0;
const MLE = 1;
const DEX = 2;
const SLE = 3;
const CHM = 4;
const SSP = 5;
const WEB = 6;
const STR = 7;
const ENL = 8;
const HEL = 9;
const CBL = 10;
const CRE = 11;
const PHA = 12;
const INV = 13;
const BAL = 14;
const CLD = 15;
const PLY = 16;
const CAN = 17;
const HAS = 18;
const CKL = 19;
const VPR = 20;
const DRY = 21;
const LIT = 22;
const DRL = 23;
const GLO = 24;
const FLO = 25;
const FGR = 26;
const SCA = 27;
const HLD = 28;
const STP = 29;
const TEL = 30;
const MFI = 31;
const MKW = 32;
const SPH = 33;
const GEN = 34;
const SUM = 35;
const WTW = 36;
const ALT = 37;
const PER = 38;



/* The maximum spell num to be learnt from a book found on each dungeon level */
var splev;
const LARN_splev = [1, 4, 9, 14, 18, 22, 26, 29, 33, 36, 38, 38, 38, 38, 38];
const ULARN_splev = [1, 4, 7, 11, 15, 20, 24, 28, 30, 32, 33, 34, 35, 36, 37, 38, 38, 38, 38, 38, 38, 38];



const spelcode = [
  `pro`, `mle`, `dex`, // 0-2
  `sle`, `chm`, `ssp`, // 3-5
  `web`, `str`, `enl`, // 6-8
  `hel`, `cbl`, `cre`, // 9-11
  `pha`, `inv`, `bal`, // 12-14
  `cld`, `ply`, `can`, // 15-17
  `has`, `ckl`, `vpr`, // 18-20
  `dry`, `lit`, `drl`, // 21-23
  `glo`, `flo`, `fgr`, // 24-26
  `sca`, `hld`, `stp`, // 27-29
  `tel`, `mfi`, `mkw`, // 30-32
  `sph`, `gen`, `sum`, // 33-35
  `wtw`, `alt`, `per`  // 36-38
];



const spelname = [
  `protection`,             `magic missile`,    `dexterity`,
  `sleep`,                  `charm monster`,    `sonic spear`,
  `web`,                    `strength`,         `enlightenment`,
  `healing`,                `cure blindness`,   `create monster`,
  `phantasmal forces`,      `invisibility`,     `fireball`,
  `cold`,                   `polymorph`,        `cancellation`,
  `haste self`,             `cloud kill`,       `vaporize rock`,
  `dehydration`,            `lightning`,        `drain life`,
  `invulnerability`,        `flood`,            `finger of death`,
  `scare monster`,          `hold monster`,     `time stop`,
  `teleport away`,          `magic fire`,       `make wall`,
  `sphere of annihilation`, `genocide`,         `summon demon`,
  `walk through walls`,     `alter reality`,    `permanence`,
];

const spelname_short = [
  `protection`,     `magic missile`,    `dexterity`,
  `sleep`,          `charm`,            `sonic spear`,
  `web`,            `strength`,         `enlightenment`,
  `healing`,        `cure blind`,       `create monst`,
  `phant forces`,   `invisibility`,     `fireball`,
  `cold`,           `polymorph`,        `cancellation`,
  `haste self`,     `cloud kill`,       `vpr rock`,
  `dehydration`,    `lightning`,        `drain life`,
  `invulnerable`,   `flood`,            `fgr of death`,
  `scare monst`,    `hold monster`,     `time stop`,
  `tel away`,       `magic fire`,       `make wall`,
  `annihilation`,   `genocide`,         `summon demon`,
  `wall walk`,      `alt reality`,      `permanence`,
];



const speldescript = [
  /* 1 */
  `Generates a +2 protection field`,
  `Creates and hurls a magic missile equivalent to a +1 magic arrow`,
  `Adds +2 to the caster's dexterity`,
  `Causes some monsters to go to sleep`,
  `Some monsters may be awed at your magnificence`,
  `Causes the caster's hands to emit a screeching sound`,
  /* 7 */
  `Causes strands of sticky thread to entangle an enemy`,
  `Adds +2 to the caster's strength for a short term`,
  `The caster becomes aware of things in the vicinity`,
  `Restores some of the caster's health`,
  `Restores sight to one so unfortunate as to be blinded`,
  `Creates a monster near the caster`,
  `Creates illusions which, if believed, cause monsters to die`,
  `The caster becomes invisible`,
  /* 15 */
  `Makes a ball of fire that burns what it hits`,
  `Sends forth a cone of cold which freezes whatever it touches`,
  `You can find out what this does for yourself`,
  `Negates the ability of a monster to use its special abilities`,
  `Speeds up the caster's movements`,
  `Creates a fog of poisonous gas which kills all that is within it`,
  `Changes rock to air`,
  /* 22 */
  `Dries up water in the immediate vicinity`,
  `Causes the caster's fingers to emit lightning bolts`,
  `Subtracts hit points from both the caster and monster`,
  `This globe helps to protect the player from physical attack`,
  `Creates a deluge of water, flooding the immediate chamber`,
  `A holy spell calling on your god to back you up`,
  /* 28 */
  `Terrifies the monster so that it may not hit the caster`,
  `Freezes monsters in their tracks`,
  `All movement in the caverns ceases for a limited duration`,
  `Moves a particular monster around in the dungeon (hopefully away from you)`,
  `Creates a curtain of fire around the caster`,
  /* 33 */
  `Makes a wall in the specified place`,
  `Anything caught in this sphere is instantly killed. Warning: dangerous`,
  `Eliminates a species of monster from the game -- use sparingly`,
  `Summons a demon who may help you out`,
  `Allows the player to walk through walls for a short period of time`,
  `God only knows what this will do`,
  `Makes a character's spell permanent, i.e. protection, strength, etc.`,
];


var spelweird;

const LARN_spelweird = [
/*                      p m d s c s    w s e h c c p i    b c p c h c v    d l d g f f    s h s t m m    s g s w a p */
/*                      r l e l h s    e t n e b r h n    a l l a a k p    r i r l l g    c l t e f k    p e u t l e */
/*                      o e x e m p    b r l l l e a v    l d y n s l r    y t l o o r    a d p l i w    h n m w t r */

/*            bat */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*          gnome */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*      hobgoblin */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*         jackal */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*         kobold */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*            orc */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   4,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*          snake */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*giant centipede */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*         jaculi */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*     troglodyte */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*      giant ant */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*   floating eye */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*     leprechaun */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*          nymph */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*         quasit */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*   rust monster */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   4,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*         zombie */ [  0,0,0,8,0,4,   0,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   4,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*   assassin bug */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*        bugbear */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*     hell hound */ [  0,6,0,0,0,0,   12,0,0,0,0,0,0,0,  0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*     ice lizard */ [  0,0,0,0,0,0,   11,0,0,0,0,0,0,0,  0,15,0,0,0,0,0,  0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*        centaur */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*          troll */ [  0,7,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   4,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*           yeti */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,15,0,0,0,0,0,  0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*   white dragon */ [  0,0,0,0,0,0,   0,0,0,0,0,0,14,0,  0,15,0,0,0,0,0,  4,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*            elf */ [  0,0,0,0,0,0,   0,0,0,0,0,0,14,5,  0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*gelatinous cube */ [  0,0,0,0,0,0,   2,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   0,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*      metamorph */ [  0,13,0,0,0,0,  2,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   4,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*         vortex */ [  0,13,0,0,0,10, 1,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   4,0,0,0,4,4,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*         ziller */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*   violet fungi */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*         wraith */ [  0,0,0,8,0,4,   0,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   4,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*      forvalaka */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*      lama nobe */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*        osequip */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*          rothe */ [  0,7,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*           xorn */ [  0,7,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   4,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*        vampire */ [  0,0,0,8,0,4,   0,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   0,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*invisiblestalker*/ [  0,0,0,0,0,0,   1,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*    poltergeist */ [  0,13,0,8,0,4,  1,0,0,0,0,0,0,0,   0,4,0,0,0,4,0,   4,0,0,0,4,4,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/* disenchantress */ [  0,0,0,8,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*shambling mound */ [  0,0,0,0,0,10,  0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*    yellow mold */ [  0,0,0,8,0,0,   1,0,0,0,0,0,4,0,   0,0,0,0,0,4,0,   0,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*     umber hulk */ [  0,7,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*     gnome king */ [  0,7,0,0,3,0,   0,0,0,0,0,0,0,5,   0,0,9,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*          mimic */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*     water lord */ [  0,13,0,8,3,4,  1,0,0,0,0,0,0,0,   0,0,9,0,0,4,0,   0,0,0,0,16,4,  0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*  bronze dragon */ [  0,7,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*   green dragon */ [  0,7,0,0,0,0,   11,0,0,0,0,0,0,0,  0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*    purple worm */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*          xvart */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*    spirit naga */ [  0,13,0,8,3,4,  1,0,0,0,0,0,0,5,   0,4,9,0,0,4,0,   4,0,0,0,4,4,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*  silver dragon */ [  0,6,0,9,0,0,   12,0,0,0,0,0,0,0,  0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*platinum dragon */ [  0,7,0,9,0,0,   11,0,0,0,0,0,14,0, 0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*   green urchin */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],
/*     red dragon */ [  0,6,0,0,0,0,   12,0,0,0,0,0,0,0,  0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 ],

/*                      p m d s c s    w s e h c c p i    b c p c h c v    d l d g f f    s h s t m m    s g s w a p */
/*                      r l e l h s    e t n e b r h n    a l l a a k p    r i r l l g    c l t e f k    p e u t l e */
/*                      o e x e m p    b r l l l e a v    l d y n s l r    y t l o o r    a d p l i w    h n m w t r */

/*     demon lord */ [  0,7,0,4,3,0,   1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   0,0,0,9,4,0,   9,0,0,0,0,0 ],
/*     demon lord */ [  0,7,0,4,3,0,   1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   0,0,0,9,4,0,   9,0,0,0,0,0 ],
/*     demon lord */ [  0,7,0,4,3,0,   1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   0,0,0,9,4,0,   9,0,0,0,0,0 ],
/*     demon lord */ [  0,7,0,4,3,0,   1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   0,0,0,9,4,0,   9,0,0,0,0,0 ],
/*     demon lord */ [  0,7,0,4,3,0,   1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   0,0,0,9,4,0,   9,0,0,0,0,0 ],
/*     demon lord */ [  0,7,0,4,3,0,   1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   0,0,0,9,4,0,   9,0,0,0,0,0 ],
/*     demon lord */ [  0,7,0,4,3,0,   1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   0,0,0,9,4,0,   9,0,0,0,0,0 ],
/*   demon prince */ [  0,7,0,4,3,9,   1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   3,0,0,9,4,0,   9,0,17,0,0,0 ]
 ];



 const ULARN_spelweird = [

/*                      p m d s c s    w s e h c c p i    b c p c h c v    d l d g f f    s h s t m m    s g s w a p */
/*                      r l e l h s    e t n e b r h n    a l l a a k p    r i r l l g    c l t e f k    p e u t l e */
/*                      o e x e m p    b r l l l e a v    l d y n s l r    y t l o o r    a d p l i w    h n m w t r */

/*        lemming */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*          gnome */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*      hobgoblin */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*         jackal */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*         kobold */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*            orc */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*          snake */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*giant centipede */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*         jaculi */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*     troglodyte */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*      giant ant */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*   floating eye */ [  0,0,0,8,0,10,  0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*     leprechaun */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*          nymph */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*         quasit */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*   rust monster */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*         zombie */ [  0,0,0,8,0,4,   0,0,0,0,0,0,4,0,   0,0,0,0,0,4,0,   4,0,4,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*   assassin bug */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*        bugbear */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*     hell hound */ [  0,6,0,0,0,0,   12,0,0,0,0,0,0,0,  0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*     ice lizard */ [  0,0,0,0,0,0,   11,0,0,0,0,0,0,0,  0,15,0,0,0,0,0,  0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*        centaur */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*          troll */ [  0,7,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   4,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*           yeti */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,15,0,0,0,0,0,  0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*   white dragon */ [  0,0,0,0,0,0,   0,0,0,0,0,0,14,0,  0,15,0,0,0,0,0,  4,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*            elf */ [  0,0,0,0,0,0,   0,0,0,0,0,0,14,5,  0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*gelatinous cube */ [  0,13,0,8,0,10, 2,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   0,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*      metamorph */ [  0,13,0,0,0,0,  2,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   4,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*         vortex */ [  0,13,0,0,0,10, 1,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   4,0,0,0,4,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*         ziller */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*   violet fungi */ [  0,0,0,8,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*         wraith */ [  0,13,0,8,0,4,  0,0,0,0,0,0,14,0,  0,0,0,0,0,4,0,   4,0,4,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*      forvalaka */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*      lama nobe */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*        osequip */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*          rothe */ [  0,7,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*           xorn */ [  0,7,0,8,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   4,0,0,0,4,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*        vampire */ [  0,0,0,0,0,4,   2,0,0,0,0,0,14,0,  0,0,0,0,0,4,0,   0,0,4,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*invisiblestalker*/ [  0,0,0,0,0,0,   1,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*    poltergeist */ [  0,13,0,8,0,4,  1,0,0,0,0,0,0,0,   0,4,0,0,0,4,0,   4,0,4,0,4,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/* disenchantress */ [  0,0,0,8,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*shambling mound */ [  0,0,0,0,0,10,  0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*    yellow mold */ [  0,0,0,8,0,10,  1,0,0,0,0,0,0,0,   0,0,0,0,0,4,0,   0,0,0,0,0,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*     umber hulk */ [  0,7,0,0,0,0,   0,0,0,0,0,0,0,5,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*     gnome king */ [  0,7,0,0,3,0,   0,0,0,0,0,0,0,5,   0,0,9,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*          mimic */ [  0,0,0,0,0,0,   2,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*     water lord */ [  0,13,0,8,3,4,  1,0,0,0,0,0,0,0,   0,0,9,0,0,4,0,   0,0,0,0,16,4,  0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*  bronze dragon */ [  0,7,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*   green dragon */ [  0,7,0,0,0,0,   11,0,0,0,0,0,0,0,  0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*    purple worm */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*          xvart */ [  0,13,0,0,0,0,  0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,4,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*    spirit naga */ [  0,13,0,8,3,4,  1,0,0,0,0,0,14,5,  0,4,9,0,0,4,0,   4,0,4,0,4,4,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*  silver dragon */ [  0,6,0,9,0,0,   12,0,0,0,0,0,0,0,  0,0,9,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*platinum dragon */ [  0,7,0,9,0,0,   11,0,0,0,0,0,14,0, 0,0,9,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*   green urchin */ [  0,0,0,0,0,0,   0,0,0,0,0,0,0,0,   0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],
/*     red dragon */ [  0,6,0,0,0,0,   12,0,0,0,0,0,0,0,  0,0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0,   0,0,0,0,0,0 	],

/*                      p m d s c s    w s e h c c p i    b c p c h c v    d l d g f f    s h s t m m    s g s w a p */
/*                      r l e l h s    e t n e b r h n    a l l a a k p    r i r l l g    c l t e f k    p e u t l e */
/*                      o e x e m p    b r l l l e a v    l d y n s l r    y t l o o r    a d p l i w    h n m w t r */

/*     demon lord */ [  0,13,0,8,3,10, 1,0,0,0,0,0,14,5,  0,0,9,0,0,4,0,   4,0,9,0,4,4,   3,0,0,9,4,0,   9,0,0,0,0,0 	],
/*     demon lord */ [  0,13,0,8,3,10, 1,0,0,0,0,0,14,5,  0,0,9,0,0,4,0,   4,0,9,0,4,4,   3,0,0,9,4,0,   9,0,0,0,0,0 	],
/*     demon lord */ [  0,13,0,8,3,10, 1,0,0,0,0,0,14,5,  0,0,9,0,0,4,0,   4,0,9,0,4,4,   3,0,0,9,4,0,   9,0,0,0,0,0 	],
/*     demon lord */ [  0,13,0,8,3,10, 1,0,0,0,0,0,14,5,  0,0,9,0,0,4,0,   4,0,9,0,4,4,   3,0,0,9,4,0,   9,0,0,0,0,0 	],
/*     demon lord */ [  0,13,0,8,3,10, 1,0,0,0,0,0,14,5,  0,0,9,0,0,4,0,   4,0,9,0,4,4,   3,0,0,9,4,0,   9,0,0,0,0,0 	],
/*     demon lord */ [  0,13,0,8,3,10, 1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   3,0,0,9,4,0,   9,0,0,0,0,0 	],
/*     demon lord */ [  0,13,0,8,3,10, 1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,0,0,4,4,   3,0,0,9,4,0,   9,0,0,0,0,0 	],
/*   demon prince */ [  0,13,0,8,3,10, 1,0,0,0,0,0,14,5,  0,0,4,0,0,4,0,   4,0,4,0,4,4,   3,0,0,9,4,0,   9,0,0,0,0,0 	],
/*God of Hellfire */ [  0,13,0,8,3,10, 1,0,0,0,0,0,14,5,  18,0,9,0,0,4,0,  4,18,4,0,4,4,  3,0,0,9,4,0,   9,0,17,0,0,0 ]
];




 // JRP i would love to use arrow functions here, but it's way too new of a feature
var spelmes = [
/*  0 */ ``, /* spell has no effect on the monster */
/*  1 */ function(monster) { return `the web had no effect on the ${monster}${period}`; },
/*  2 */ function(monster) { return `the ${monster} changed shape to avoid the web${period}`; },
/*  3 */ function(monster) { return `the ${monster} isn't afraid of you${period}`; },
/*  4 */ function(monster) { return `the ${monster} isn't affected${period}`; },
/*  5 */ function(monster) { return `the ${monster} can see you with its infravision${period}`; },
/*  6 */ function(monster) { return `the ${monster} vaporizes your missile${period}`; },
/*  7 */ function(monster) { return `your missile bounces off the ${monster}${period}`; },
/*  8 */ function(monster) { return `the ${monster} doesn't sleep${period}`; },
/*  9 */ function(monster) { return `the ${monster} resists${period}`; },
/* 10 */ function(monster) { return `the ${monster} can't hear the noise${period}`; },
/* 11 */ function(monster) { return `the ${monster}'s tail cuts it free of the web${period}`; },
/* 12 */ function(monster) { return `the ${monster} burns through the web${period}`; },
/* 13 */ function(monster) { return `your missiles pass right through the ${monster}${period}`; },
/* 14 */ function(monster) { return `the ${monster} sees through your illusions${period}`; },
/* 15 */ function(monster) { return `the ${monster} loves the cold!`; },
/* 16 */ function(monster) { return `the ${monster} loves the water!`; },
/* 17 */ function(monster) { return `the demon is terrified of the ${monster}!`; },
/* 18 */ function(monster) { return `the ${monster} loves fire and lightning!`; },
 ];



const attackmessage = [];
attackmessage[MLE] = function(monster, i) { return `  Your missile${(player.LEVEL >= 2) ? `s` : ``} hit the ${monster}${period}`; };
attackmessage[SLE] = function(monster, i) { return `  While the ${monster} slept, you smashed it ${i} times${period}`; };
attackmessage[SSP] = function(monster, i) { return `  The sound damages the ${monster}${period}`; };
attackmessage[WEB] = function(monster, i) { return `  While the ${monster} is entangled, you hit ${i} times${period}`; };
attackmessage[PHA] = function(monster, i) { return `  The ${monster} believed!`; };
attackmessage[BAL] = function(monster, i) { return `  The fireball hits the ${monster}${period}`; };
attackmessage[CLD] = function(monster, i) { return `  Your cone of cold strikes the ${monster}${period}`; };
attackmessage[DRY] = function(monster, i) { return `  The ${monster} shrivels up${period}`; };
attackmessage[LIT] = function(monster, i) { return `  A lightning bolt hits the ${monster}${period}`; };
attackmessage[DRL] = function(monster, i) { return ``;  };
attackmessage[FGR] = function(monster, i) { return `  The ${monster}'s heart stopped${period}`; };
attackmessage[SUM] = function(monster, i) { return `  The demon strikes at the ${monster}${period}`; };
