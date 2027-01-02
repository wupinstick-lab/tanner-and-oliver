import type { Conversation } from './types';

/**
 * The ending (docs/STORY.md "Ending", docs/plans/ending.md): the Glow Stones go back into the
 * lighthouse lamp.
 */

/** Pip, once Morty is beaten and the boys have all three stones: the lamp scene follows. */
export const PIP_ALL_STONES: Conversation = {
  lines: [
    { speaker: 'pip', text: 'Is that... all THREE? Oh my. Oh my goodness. I need to sit down.' },
    { speaker: 'tanner', text: 'You are sitting down in your voice.' },
    { speaker: 'pip', text: 'The lamp is polished. I did it nine times. Come on, come on!' },
  ],
  startsCutscene: 'lamp_lit',
};

/** The green stone still lies on the grass in King Croakwart's pond room. */
export const PIP_NEEDS_STONE_1: Conversation = {
  lines: [
    { speaker: 'pip', text: 'One, two... Oh no. The green one! Where is the green one?' },
    {
      speaker: 'oliver',
      text: 'We left it with King Croakwart! In Thornroot Hollow, by his pond.',
    },
    { speaker: 'pip', text: 'Please fetch it. The lamp needs all three, or it just sort of hums.' },
  ],
};

/** The cyan stone still lies in Rocktopus's cave. */
export const PIP_NEEDS_STONE_2: Conversation = {
  lines: [
    { speaker: 'pip', text: 'One, two... Oh no. The blue one! Where is the blue one?' },
    { speaker: 'tanner', text: 'Whoops. We left it with Rocktopus, deep in the Gloomstone Mines.' },
    { speaker: 'pip', text: 'Please fetch it. The lamp needs all three, or it just sort of hums.' },
  ],
};

export const PIP_NEEDS_BOTH_STONES: Conversation = {
  lines: [
    { speaker: 'pip', text: 'A Glow Stone! And... only one? Oh dear. There should be three.' },
    { speaker: 'oliver', text: 'The green one is by the pond in Thornroot Hollow.' },
    { speaker: 'tanner', text: 'And the blue one is in the Gloomstone Mines. We got distracted.' },
  ],
};

/** The lamp scene: before the stones go in. */
export const LAMP_READY: Conversation = {
  lines: [
    { speaker: 'pip', text: 'Right. Gently now. They go in at the very top.' },
    { speaker: 'tanner', text: 'Is there a special order?' },
    { speaker: 'pip', text: 'Nobody has ever asked me that. Oh no. IS there?' },
  ],
};

/** They're all in, and the lamp stays dark. */
export const LAMP_NOTHING: Conversation = {
  lines: [
    { speaker: 'pip', text: "It's not working. I broke it. I broke the whole LIGHTHOUSE." },
    { speaker: 'tanner', text: 'Did you try turning it on?' },
    { speaker: 'pip', text: '...There IS a switch. Yes. One moment.' },
  ],
};

/** The beam lands on the Cloud Tower, far away. */
export const LAMP_MORTY: Conversation = {
  lines: [
    { speaker: 'morty', text: 'MY WINDOW! I had JUST got to sleep!' },
    { speaker: 'pip', text: 'Sorry! So sorry! I can make it skip you!' },
    { speaker: 'oliver', text: 'How loud does he have to shout for us to hear him from HERE?' },
  ],
};

/** Pip, with the lamp lit. */
export const PIP_AFTER_LAMP: Conversation = {
  lines: [
    { speaker: 'pip', text: "Look at it shine! And it skips Morty's window every single time." },
    { speaker: 'pip', text: 'I have not been nervous for ten whole minutes. Is that normal?' },
  ],
};

/** Grandpa Bramble, with the lamp lit. */
export const GRANDPA_AFTER_LAMP: Conversation = {
  lines: [
    { speaker: 'grandpa-bramble', text: 'There she is. I can see my own feet again! Hello, feet.' },
    { speaker: 'grandpa-bramble', text: 'You did it, you two. The whole valley is bright again.' },
    {
      byBoy: {
        tanner: 'So... is NOW a good time to talk about pie?',
        oliver: 'And we did it fast. Write that part down, Grandpa.',
      },
    },
  ],
};
