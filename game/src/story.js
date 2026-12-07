// The story of The Night Ferry: Old Tam's dialogue (he remembers what Wren has done),
// and what happens when inventory items meet hotspots. Puzzles follow the story, never
// "combine everything with everything".

import { FLAG, has, carries } from './state.js';

/** Talk to Old Tam. His lines and choices change with everything Wren has done. */
export function talkToTam(api, state) {
  const f = state.flags;
  state.talkedCount += 1;

  if (!f.metTam) {
    api.flag(FLAG.metTam);
    api.flag(FLAG.knowsLantern);
    api.say([
      { speaker: 'narration', text: 'Old Tam is asleep in his chair, spectacles nowhere to be seen.' },
      'Tam. Tam! The lantern’s out and the mist is coming in.',
      { speaker: 'tam', text: 'Eh? Wren? …Lantern’s out, you say. Aye. Oil’s run dry and the wick’s soaked through with mist.' },
      { speaker: 'tam', text: 'I’d see to it myself, but I’ve lost my spectacles, and the world’s gone to soup.' },
      'Where did you leave them?',
      { speaker: 'tam', text: 'Boathouse, I think. High shelf, maybe. Everything’s high when you’re my age.' },
      { speaker: 'tam', text: 'Find my spectacles, Wren, and I’ll find the cabinet key. Oil’s locked in there. And take the matches off the mantel — mind, there’s only three.' },
    ], () => tamChoices(api, state));
    return;
  }

  if (carries(state, 'tea')) {
    api.take('tea');
    api.sound('pickup');
    api.say([
      'Tea, Tam. Strong enough to stand a spoon in.',
      { speaker: 'tam', text: 'Ahh. You’re a good lass, Wren. Your mother made it just so.' },
      { speaker: 'tam', text: 'Now then. Where were we? Lantern, spectacles, and a river full of mist.' },
    ], () => tamChoices(api, state));
    return;
  }

  if (carries(state, 'spectacles') && !f.tamCanSee) {
    giveSpectacles(api, state, () => tamChoices(api, state));
    return;
  }

  const greeting = f.tamCanSee
    ? 'Wren. How goes the lantern?'
    : 'That you, Wren? Everything’s soup without my spectacles.';
  api.say([{ speaker: 'tam', text: greeting }], () => tamChoices(api, state));
}

function tamChoices(api, state) {
  const f = state.flags;
  const choices = [];

  if (!f.tamCanSee) {
    choices.push({
      label: '“Where exactly are your spectacles?”',
      run() {
        api.say([
          { speaker: 'tam', text: 'Boathouse. I was mending the little lantern and set them up high, out of the cat’s reach.' },
          { speaker: 'tam', text: 'Take the boat hook off the dock. Long reach, that hook. Mind the jars.' },
        ], () => tamChoices(api, state));
      },
    });
  }

  if (f.tamCanSee && !f.gotKey) {
    choices.push({
      label: '“The cabinet key, Tam?”',
      run() { giveKey(api, state, () => tamChoices(api, state)); },
    });
  }

  choices.push({
    label: '“Tell me about the lantern.”',
    run() {
      const lines = [
        { speaker: 'tam', text: 'Fill her reservoir, fit a dry wick, light her, then crank her up high.' },
        { speaker: 'tam', text: 'The crank sticks, mind. Give it a thump first — a proper thump, like you mean it.' },
      ];
      if (!f.wickDry && !f.wickFitted) {
        lines.push({ speaker: 'tam', text: 'And dry that wick by the stove. A soaked wick just hisses and sulks.' });
      }
      if (f.lanternLit && !f.lanternRaised) {
        lines.push({ speaker: 'tam', text: 'She’s lit, is she? Then up she goes. Thump, then crank.' });
      }
      api.say(lines, () => tamChoices(api, state));
    },
  });

  if (f.teaMade) {
    choices.push({
      label: '“How was the tea?”',
      run() {
        api.say([
          { speaker: 'tam', text: 'Stood the spoon up, it did. I’ll remember that kindness, Wren.' },
        ], () => tamChoices(api, state));
      },
    });
  }

  choices.push({
    label: '“I’d best get on.”',
    run() {
      api.say([
        {
          speaker: 'tam',
          text: f.lanternRaised
            ? 'Ring that bell, lass. Wake the whole river.'
            : 'Aye. Mind the mist, and mind the gull. He’s a critic.',
        },
      ]);
    },
  });

  api.ask(choices);
}

function giveSpectacles(api, state, done) {
  api.take('spectacles');
  api.flag(FLAG.tamCanSee);
  api.sound('success');
  api.say([
    'Your spectacles, Tam. High shelf, just like you said.',
    { speaker: 'tam', text: 'Ha! There’s the world again. There’s my Wren. Knew you’d find them.' },
    { speaker: 'tam', text: 'Now — cabinet key. On my belt, where it always… ah. Here we are.' },
  ], () => giveKey(api, state, done));
}

function giveKey(api, state, done) {
  if (!has(state, FLAG.gotKey)) {
    api.flag(FLAG.gotKey);
    api.give('key');
    api.sound('pickup');
  }
  api.say([
    { speaker: 'tam', text: 'Brass key, boathouse cabinet. Oil can’s inside. Fill her up, fit a dry wick, light her, crank her high — thump first, mind.' },
    { speaker: 'tam', text: 'Then ring the bell, and the Nightingale does the rest.' },
  ], done);
}

/**
 * Using an inventory item on a hotspot. Returns true when the combination means something;
 * false lets the engine answer with a gentle generic line.
 */
export function useItemOn(api, state, itemId, hotspotId) {
  const f = state.flags;
  const combo = itemId + '>' + hotspotId;

  switch (combo) {
    case 'hook>shelf': {
      if (f.gotSpectacles) return false;
      api.pose('reach', 1.1);
      api.sound('click');
      api.flag(FLAG.sawSpectacles);
      api.flag(FLAG.gotSpectacles);
      api.give('spectacles');
      api.say([
        { speaker: 'narration', text: 'The hook slides under the spectacles and lifts them down, gentle as you like.' },
        'Got them! One lens smudged, but whole. Tam will be himself again.',
      ], () => api.sound('pickup'));
      return true;
    }
    case 'spectacles>tam': {
      if (f.tamCanSee) return false;
      giveSpectacles(api, state, null);
      return true;
    }
    case 'tea>tam': {
      api.take('tea');
      api.sound('pickup');
      api.say([
        'Tea, Tam.',
        { speaker: 'tam', text: 'Ahh. Stood the spoon up. I’ll remember that, Wren.' },
      ]);
      return true;
    }
    case 'key>cabinet': {
      if (f.cabinetOpen) {
        api.say(['Already open. The oil can is waiting inside.']);
        return true;
      }
      api.flag(FLAG.cabinetOpen);
      api.sound('unlock');
      api.pose('reach', 0.8);
      api.say([
        { speaker: 'narration', text: 'The brass key turns with a clunk like a kettle coming off the boil.' },
        'Open! Bottles, tins… and the oil can, full to the brim.',
      ]);
      return true;
    }
    case 'oil>reservoir':
    case 'oil>lanternGlass': {
      if (f.oilFilled) {
        api.say(['She is full already. No sense gilding the lantern.']);
        return true;
      }
      api.flag(FLAG.oilFilled);
      api.take('oil');
      api.sound('pour');
      api.pose('carry', 1.2);
      api.say([
        { speaker: 'narration', text: 'Oil glugs into the reservoir, and the sight-glass blooms amber.' },
        f.wickFitted
          ? 'Full. Now a match, and up she goes.'
          : 'Full. Now she wants a dry wick.',
      ]);
      return true;
    }
    case 'wetWick>stove': {
      if (f.wickDry) return false;
      state.wickOnStove = true;
      api.pose('reach', 0.8);
      api.sound('crackle');
      api.say([
        { speaker: 'narration', text: 'Wren drapes the wick over the stove rail. Steam curls up, smelling of river.' },
        'Dry, dry… there. Crisp as toast, and not scorched. Tam would approve.',
      ], () => {
        state.wickOnStove = false;
        api.take('wetWick');
        api.flag(FLAG.wickDry);
        api.give('dryWick');
        api.sound('pickup');
      });
      return true;
    }
    case 'dryWick>wickHolder':
    case 'dryWick>lanternGlass': {
      if (f.wickFitted) return false;
      api.flag(FLAG.wickFitted);
      api.take('dryWick');
      api.pose('reach', 0.9);
      api.sound('click');
      api.say([
        'The dry wick slides into the holder, proud and ready.',
        f.oilFilled ? 'Oil, wick… now a match.' : 'Now she wants oil in her belly.',
      ]);
      return true;
    }
    case 'wetWick>wickHolder':
    case 'wetWick>lanternGlass': {
      api.say([
        'No — a soaked wick will only hiss and sulk. Dry it by the stove first.',
      ]);
      return true;
    }
    case 'matches>lanternGlass':
    case 'matches>wickHolder': {
      return lightLantern(api, state);
    }
    case 'hook>crank': {
      api.say(['The crank wants a thump, not a hook. Tam was very clear.']);
      return true;
    }
    case 'hook>gull': {
      api.sound('gullCry');
      api.say(['The Admiral does not care for hooks. Noted, Admiral.']);
      return true;
    }
    case 'oil>stove': {
      api.say(['Absolutely not. Tam would have my ears, and quite right too.']);
      return true;
    }
    default:
      return false;
  }
}

function lightLantern(api, state) {
  const f = state.flags;
  if (f.lanternLit) {
    api.say(['She is already burning. Save the matches.']);
    return true;
  }
  if (!f.wickFitted) {
    api.sound('fizzle');
    api.say([
      { speaker: 'narration', text: 'The match flares, finds no dry wick to kiss, and dies.' },
      'Fit a dry wick first, Wren. Think.',
    ]);
    return true;
  }
  if (!f.oilFilled) {
    api.sound('fizzle');
    api.say([
      { speaker: 'narration', text: 'The wick catches, sputters on an empty belly, and goes out.' },
      'Oil first. A lantern cannot burn good intentions.',
    ]);
    return true;
  }
  api.flag(FLAG.lanternLit);
  api.sound('matchStrike');
  api.pose('reach', 1.1);
  api.say([
    { speaker: 'narration', text: 'The match flares — and the great lantern blooms into light.' },
    'She burns! Now crank her up into the mist. Thump first, like Tam said.',
  ], () => api.sound('success'));
  return true;
}

/** Gentle refusals when a combination means nothing, in Wren's voice. */
export function genericRefusal(itemName, hotspotName) {
  const lines = [
    `The ${itemName} and the ${hotspotName} have nothing to say to each other.`,
    `No. Tam would ask what I was thinking, and I would have no answer.`,
    `That is not how ferrymen do it, Wren.`,
    `Hmm. The ${hotspotName} remains unimpressed by the ${itemName}.`,
  ];
  return lines[Math.floor(Math.random() * lines.length)];
}
