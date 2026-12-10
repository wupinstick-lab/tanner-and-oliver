import type { Conversation } from './types';

/*
 * Quest 1: The Hero's Gear (docs/STORY.md). Grandpa Bramble's sword and shield are sealed
 * in the Hero's Shrine; the Shrine Key is "somewhere in the village" (a chicken ate it).
 */

/** Walking into the village for the first time. */
export const PINEBROOK_ARRIVE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Grandpa Bramble was an adventurer. He will know what to do!' },
    { speaker: 'tanner', text: 'And he always has butterscotch candies. Just saying.' },
  ],
};

/** Grandpa sends the boys after the Shrine Key. Sets quest1_started. */
export const GRANDPA_QUEST: Conversation = {
  lines: [
    { speaker: 'grandpa-bramble', text: 'Boys! That storm! That wizard! That FOG!' },
    { speaker: 'tanner', text: 'We want to get the Glow Stones back. Can you help?' },
    {
      speaker: 'grandpa-bramble',
      text: "Ha! Not without a sword, you won't. Lucky for you, I have one.",
    },
    {
      speaker: 'grandpa-bramble',
      text: "My old Sword and Shield are sealed in the Hero's Shrine, in Whispering Woods.",
    },
    { speaker: 'oliver', text: 'Sealed? With what?' },
    {
      speaker: 'grandpa-bramble',
      text: 'A key! The Shrine Key. I hid it somewhere in the village, years ago.',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'Somewhere safe. Somewhere clever. Somewhere... hmm. I forget.',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'Old Squall would remember. He never forgot a thing. Except his boots.',
    },
    {
      byBoy: {
        tanner: "We'll find it! Then maybe we can find lunch. Adventure first. Then lunch.",
        oliver: 'A key hunt! Race you to it. Starting... NOW!',
      },
    },
  ],
  setsFlag: 'quest1_started',
};

/** Still looking for the key. */
export const GRANDPA_WAITING: Conversation = {
  lines: [
    {
      speaker: 'grandpa-bramble',
      text: 'Found the key yet? Try asking around. Somebody must have seen something shiny.',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'Ooh, shiny. Like my old shield. I could see my nose in it. Big nose.',
    },
  ],
};

/** The boys show him the key. */
export const GRANDPA_GOT_KEY: Conversation = {
  lines: [
    { speaker: 'grandpa-bramble', text: 'The Shrine Key! Where on earth was it?' },
    { speaker: 'oliver', text: 'In a chicken.' },
    {
      speaker: 'grandpa-bramble',
      text: '...Clever hiding spot. Very clever. I meant to do that.',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'The shrine is north, in Whispering Woods. Watch out for the big stone.',
    },
  ],
};

/** Once the boys have the Hero's Gear. */
export const GRANDPA_AFTER_GEAR: Conversation = {
  lines: [
    {
      speaker: 'grandpa-bramble',
      text: 'My old sword! You two look like real heroes. Short ones, but real.',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'Thornroot Hollow is deep in the woods. Morty hid a Glow Stone there, I bet.',
    },
  ],
};

/** The farmer's clue: her chicken swallowed something shiny. */
export const FARMER: Conversation = {
  lines: [
    { speaker: 'farmer', text: 'Oh, boys! Have you seen my chicken? She got out AGAIN.' },
    {
      speaker: 'farmer',
      text: "She swallowed something shiny this morning, and now she won't stop running.",
    },
    { speaker: 'tanner', text: 'Something shiny... like a KEY?' },
    {
      speaker: 'farmer',
      text: "Could be! She ran up the north road to the farm fields. And she's FAST.",
    },
    { speaker: 'farmer', text: "You'd have to be really, really fast to catch her." },
    { speaker: 'oliver', text: "Really, really fast? That's my favorite kind of fast." },
  ],
};

/** After the chicken coughed up the key. */
export const FARMER_THANKS: Conversation = {
  lines: [
    { speaker: 'farmer', text: "Thank you, boys! She's much calmer now. Lighter, too." },
    { speaker: 'tanner', text: 'Do you have any eggs? For a hero? A hungry hero?' },
    { speaker: 'farmer', text: "Ha! Come back after your adventure. I'll make you an omelette." },
  ],
};

/** The chicken coughs up the Shrine Key into Oliver's hands. */
export const CHICKEN_CAUGHT: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Gotcha! Fastest chicken catcher in Pinebrook!' },
    { speaker: 'tanner', text: "Ew. It's a bit... chickeny." },
    { speaker: 'oliver', text: "A key is a key. Let's take it to the shrine!" },
  ],
};

export const BAKER: Conversation = {
  lines: [
    { speaker: 'baker', text: 'Morning, boys! The fog made my bread rise all wobbly.' },
    {
      byBoy: {
        tanner: 'Wobbly bread is still bread. I could test it for you. For science.',
        oliver: 'Wobbly bread? I bet I could eat it faster than Tanner.',
      },
    },
    {
      speaker: 'baker',
      text: 'Nice try! Bring back the Glow Stones and you can have a whole loaf.',
    },
  ],
};

export const SHOPKEEPER: Conversation = {
  lines: [
    {
      speaker: 'shopkeeper',
      text: 'Welcome, welcome! The shop is not quite open. My hats are still on the boat.',
    },
    { speaker: 'shopkeeper', text: 'Silly hats! Very silly. Come back soon.' },
    { speaker: 'tanner', text: 'Do you sell snack hats? A hat full of snacks?' },
    { speaker: 'shopkeeper', text: '...I do now. What a brilliant idea.' },
  ],
};

/** A calm brown hen in the coop. */
export const HEN: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Bawk." ...I think she said she\'s not the one with the key.',
        oliver: "This one is slow. I like a chicken that doesn't run off.",
      },
    },
  ],
};

export const SIGN_VILLAGE: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Pinebrook Village. Please don\'t feed the chickens." Too late.',
        oliver: '"Pinebrook Village." Home! I\'ve run around every bit of it.',
      },
    },
  ],
};

export const SIGN_WOODS: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Whispering Woods, this way." Why are they whispering? Did they forget lunch?',
        oliver: '"Whispering Woods, this way." I race faster in the woods. Trees cheer me on.',
      },
    },
  ],
};

export const SIGN_FARM: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Farm fields, this way." Fields of food. My favourite kind of field.',
        oliver: '"Farm fields, this way." Lots of room to run. Perfect.',
      },
    },
  ],
};

/** The crop sign in the farm fields. */
export const SIGN_CROPS: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: `"Please don't eat the pumpkins." Not even a little bit? Not even one?`,
        oliver: `"Please don't eat the pumpkins." Easy. I'm too fast to stop and eat.`,
      },
    },
  ],
};

export const SIGN_LIGHTHOUSE_HILL: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Lighthouse Hill. Path closed: too foggy." Fine. I didn\'t want to go anyway.',
        oliver: '"Lighthouse Hill. Path closed: too foggy." We\'ll come back for you, lighthouse!',
      },
    },
  ],
};

export const FOUNTAIN: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'I wish for a pie. A big one. ...Nothing. Maybe it needs a coin.',
        oliver: 'I wish to win every race forever. ...Oh, wait. I already do.',
      },
    },
  ],
};

export const BAKERY_DOOR: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'The bakery smells AMAZING. The door is locked. This is the worst day.',
        oliver: "Locked. The baker's outside. Maybe she's racing the bread.",
      },
    },
  ],
};

export const SHOP_HOUSE_DOOR: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Back in five minutes." It doesn\'t say five minutes from WHEN.',
        oliver: '"Back in five minutes." I could run round the village twenty times by then.',
      },
    },
  ],
};

/** Following the hints at the farm gate (after Grandpa's quest has started). */
export const PINEBROOK_FARM_GATE: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'Look! A chicken, zooming around the field!' },
    { speaker: 'oliver', text: 'Zooming? Nobody out-zooms me. Let me lead!' },
  ],
};

export const SIGN_SHRINE: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Hero\'s Shrine. Heroes only." That\'s us! Probably. Mostly.',
        oliver: '"Hero\'s Shrine. Heroes only." Race you to being a hero!',
      },
    },
  ],
};

export const SIGN_HOLLOW: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Thornroot Hollow." Thorns? We need that sword before we go poking around.',
        oliver: '"Thornroot Hollow." Too many thorns to run through. Sword first!',
      },
    },
  ],
};

export const SIGN_WOODS_INSIDE: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Shh. You are in Whispering Woods." ...Sorry, woods.',
        oliver: '"Shh. You are in Whispering Woods." I run quietly. Mostly.',
      },
    },
  ],
};

/** The first look at the huge stone in front of the shrine door. */
export const WOODS_HUGE_STONE: Conversation = {
  lines: [
    { speaker: 'oliver', text: "There's the shrine! But a giant rock is sitting on the doorstep." },
    { speaker: 'tanner', text: "Leave it to me. I've been practising on boulders." },
  ],
};

/** Trying the shrine door without the key. */
export const SHRINE_LOCKED: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'Locked tight. Grandpa said the key is somewhere in the village.',
        oliver: 'Locked! We need the Shrine Key. Back to the village, quick!',
      },
    },
  ],
};

/** The key turns and the shrine doors swing open. */
export const SHRINE_OPENED: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'It fits! Chicken key for the win!' },
    { speaker: 'oliver', text: "Hero's Shrine, here we come!" },
  ],
};

/** The trial room: a pit and a block puzzle. */
export const SHRINE_TRIAL: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'A big pit. And a gate on the far side.' },
    {
      speaker: 'tanner',
      text: 'You jump, I push. Like at the treehouse. Teamwork makes the... dream... thing.',
    },
  ],
};

/** The pedestal comes into view. */
export const SHRINE_ALTAR: Conversation = {
  lines: [
    { speaker: 'tanner', text: "Whoa. There it is. Grandpa's Sword and Shield!" },
    { speaker: 'oliver', text: "They're glowing a little. That's how you know they're cool." },
  ],
};

/** Holding up the Hero's Gear. */
export const SHRINE_GEAR: Conversation = {
  lines: [
    { speaker: 'tanner', text: "A real sword! I'm going to name it... Sir Snackalot." },
    { speaker: 'oliver', text: "You can't name a sword after snacks." },
    { speaker: 'tanner', text: 'I just did. I win.' },
    { speaker: 'oliver', text: "Hey, that's MY line!" },
  ],
};

/** Slimes have crept into the trial room while the boys were at the altar. */
export const SHRINE_SLIMES: Conversation = {
  lines: [
    { speaker: 'oliver', text: "Slimes! They're blocking the way out!" },
    { speaker: 'tanner', text: 'Good thing we have a sword now. Sir Snackalot, ATTACK!' },
  ],
};
