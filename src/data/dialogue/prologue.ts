import type { Conversation } from './types';

/*
 * The Prologue (docs/STORY.md "Prologue: The Night of the Storm"): Morty steals the Glow
 * Stones, then next morning the boys meet at their treehouse and set off.
 */

/** Storm cutscene, part 1: Morty grabs the Glow Stones from the lighthouse lamp. */
export const PROLOGUE_STORM_GLOAT: Conversation = {
  lines: [
    { speaker: 'morty', text: 'Mwahaha! At last, the Glow Stones are MINE!' },
    { speaker: 'morty', text: 'No more glow shining in my window all night long!' },
    { speaker: 'morty', text: 'Now this whole valley will feel the true power of...' },
  ],
};

/** Part 2: thunder cuts him off, as it always does. */
export const PROLOGUE_STORM_INTERRUPTED: Conversation = {
  lines: [{ speaker: 'morty', text: "HEY! I wasn't finished!" }],
};

/** Part 3: he gets to the end of his speech, nearly. */
export const PROLOGUE_STORM_GLOOM: Conversation = {
  lines: [
    { speaker: 'morty', text: '...the true power of the GLOOM! Mwahaha... ah... ACHOO!' },
    { speaker: 'morty', text: 'Ugh. Fog right up my nose. Very evil. Very damp.' },
  ],
};

/** Next morning in the treehouse: the boys decide to go on an adventure. */
export const PROLOGUE_MORNING: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Tanner! Did you see the storm last night? A wizard on a CLOUD!' },
    { speaker: 'tanner', text: 'I saw it! I was so scared I ate my emergency cookie.' },
    {
      speaker: 'oliver',
      text: 'The lighthouse went dark. And now there is purple fog everywhere.',
    },
    {
      speaker: 'tanner',
      text: "The grown-ups are having an 'important meeting.' That means arguing.",
    },
    { speaker: 'oliver', text: 'So somebody has to get those Glow Stones back.' },
    { speaker: 'tanner', text: 'Somebody brave. And strong. And a little bit hungry.' },
    { speaker: 'oliver', text: 'And FAST! Race you to the adventure!' },
    { speaker: 'tanner', text: "That's not even a place, Oliver." },
    { speaker: 'oliver', text: 'Still counts. I win!' },
  ],
};

/** The treehouse window looks out over the valley to the dark lighthouse. */
export const TREEHOUSE_WINDOW: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'The lighthouse on the hill is dark. And that fog is PURPLE. Purple!',
        oliver: "No light in the lighthouse. That's just a house. A tall, sad house.",
      },
    },
  ],
};

/** The club rules poster on the treehouse wall. */
export const TREEHOUSE_RULES: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: "Club rules. 1: Snacks get shared. 2: Oliver can't count himself the winner.",
        oliver: "Club rules. Rule 2 says I can't count myself the winner. I crossed it out. I win!",
      },
    },
  ],
};

/** Tanner's snack box. It is always empty. */
export const TREEHOUSE_SNACKS: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'My emergency snack box! ...Empty. Who keeps eating all my emergency snacks?',
        oliver: "Tanner's emergency snack box. Empty again. Big surprise.",
      },
    },
  ],
};

/** The boulder on the path out of the yard: only Tanner can shift it. */
export const TREEHOUSE_BOULDER: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'A boulder? On OUR path? Stand back. I got this.',
        oliver: "Ugh, this rock won't budge! Tanner, you're the muscles. Your turn!",
      },
    },
  ],
};

/** The broken bridge over the creek: only Oliver can dash across. */
export const TREEHOUSE_CREEK: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: "The storm broke the bridge! I can't jump that far. Oliver can, though.",
        oliver: 'Broken bridge? Ha! Watch this, Tanner. Speed power!',
      },
    },
  ],
};
