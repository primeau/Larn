'use strict';

async function uploadGOTW() {
  clear();
  blt();

  const startYear = 2027;
  const startWeek = 24;
  const numWeeks = 1;
  let date = new Date(startYear, 0, 1 + (startWeek - 1) * 7);
  for (let i = 0; i < numWeeks; i++) {
    lprint(`Uploading GOTW for week ${getGotwLabel(date)}...\n`);
    await uploadGOTWforDate(date);
    date.setDate(date.getDate() + 7);
  }
}

//
//
//
// UPLOAD_GOTW
//
//
//
async function uploadGOTWforDate(dateIn) {
  // clear out old game state
  player = new Player();
  LEVELS = new Array(MAXLEVEL + MAXVLEVEL);
  EXPLORED_LEVELS = new Array(MAXLEVEL + MAXVLEVEL).fill(false); // cache needed for GOTW games
  USED_MAZES = [];

  // generate levels
  for (let level = 0; level < LEVELS.length; level++) {
    newcavelevel(level);
  }

  // clear out unneeded data before upload
  gameID = 'GOTW';
  logname = 'GOTW';
  player = {
    x: rnd(MAXX - 2),
    y: rnd(MAXY - 2),
    LAMP: player.LAMP,
    WAND: player.WAND,
    SLAYING: player.SLAYING,
    NEGATESPIRIT: player.NEGATESPIRIT,
    CUBEofUNDEAD: player.CUBEofUNDEAD,
    NOTHEFT: player.NOTHEFT,
    TALISMAN: player.TALISMAN,
    HAND: player.HAND,
    ORB: player.ORB,
    ELVEN: player.ELVEN,
    SLASH: player.SLASH,
    BESSMANN: player.BESSMANN,
    SLAY: player.SLAY,
    VORPAL: player.VORPAL,
    STAFF: player.STAFF,
    PRESERVER: player.PRESERVER,
    PAD: player.PAD,
    ELEVUP: player.ELEVUP,
    ELEVDOWN: player.ELEVDOWN,
  };

  let state = JSON.stringify(new GameState(true));

  const filename = getGotwFilename(dateIn);
  const response = await fetch(`${CF_BROADCAST_PROTOCOL}${CF_BROADCAST_HOST}/admin/CLOUDFLARE_ADMIN_PASSWORD/gotw`, {
    method: 'PUT',
    body: JSON.stringify({
      filename: encodeURIComponent(filename),
      state: state,
    }),
    headers: {
      'Content-Type': 'application/json',
    },
  }).catch((err) => console.error('Error uploading GOTW:', err));
  console.log(`uploadGOTW():`, response);

  let playerstring = '';
  for (const key in player) playerstring += `${key}:${player[key]} `;
  console.log(`uploadGOTW(): ${playerstring}`);

  lprint(`upload ${filename} (${state.length}) ${response.status}\n`);

  if (cursory >= 23) clear();
}

//
//
//
// DOWNLOAD_GOTW
//
//
//
async function requestGOTW(version = `V1`) {
  let returnData = { status: 555, message: `Unexpected error fetching this week's game: switching to a normal game` };

  try {
    // no filename given - the server decides what gotw file you are going to get
    const response = await fetch(`${CF_BROADCAST_PROTOCOL}${CF_BROADCAST_HOST}/api/gotw/${GAMENAME.toLocaleLowerCase()},${encodeURIComponent(logname)},${playerID},${version}`);

    if (version === `V1`) {
      returnData = await response.json();
      returnData.status = response.status;
    }
    if (version === `V2`) {
      returnData = { status: response.status };
    }

    debug(`requestGOTW(): ${version} response:`, response.status);

    if (response.status === 200) {
      returnData.message = `  You have ${GOTWtimeLeft()} to finish this game`;
    } else if (response.status === 451) {
      returnData.message = `Count Endelford insists on only one attempt per week: switching to a normal game`;
    } else if (response.status === 404) {
      returnData.message = `Count Endelford is still preparing this week's game: switching to a normal game`;
    } else {
      returnData.message = `${response.status} error fetching this week's game: switching to a normal game`;
    }
  } catch (error) {
    console.error(`requestGOTW(): Error downloading GOTW:`, error);
  }
  return returnData;
}


//
//
//
// SET UP GOTW
//
//
//
async function setupGOTW() {

    // uncomment to create new GOTW levels
    // a special password is required to do this
    // uploadGOTW(); return;

    let gotwData = await requestGOTW(`V1`);

    // pre ~2027: levels need to be download from the server
    if (gotwData.status === 200) {
      console.log(`downloaded game of the week with ${gotwData.LEVELS.length} levels`);
      loadLevels(gotwData.LEVELS);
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

    // now if the file isn't found we should use the v2 protocol
  } else if (gotwData.status === 404) {

      // we still need to register the game to see if we can play this week
      gotwData = await requestGOTW(`V2`);

      // generate levels
      if (gotwData.status === 200) {
        console.log(`setting up game of the week`);

        // probably not needed, but belt-and-suspenders
        // player = new Player();
        LEVELS = new Array(MAXLEVEL + MAXVLEVEL);
        EXPLORED_LEVELS = new Array(MAXLEVEL + MAXVLEVEL).fill(false); // cache needed for GOTW games
        USED_MAZES = [];

        for (let level = 0; level < MAXLEVEL + MAXVLEVEL; level++) {
          newcavelevel(level);
        }
      }
    }

    if (gotwData.status !== 200) {
      // gotwData.message is included from server
      GOTW = false;
      const url = new URL(window.location.href);
      url.searchParams.delete('gotw');
      window.history.replaceState({}, document.title, url.toString());
    }

    return gotwData;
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



// totally duplicated in cf_tools.mjs
function getGotwFilename(dateIn) {
  let date = dateIn || new Date();
  const year = getISOYear(date);
  return `${year}/${GAMENAME}_${getGotwLabel(date)}.json`.toLocaleLowerCase();
}



// totally duplicated in cf_tools.mjs
function getGotwLabel(date) {
  const weekNumber = getISOWeek(date);
  const year = getISOYear(date);
  return `${year}_${weekNumber}`;
}
