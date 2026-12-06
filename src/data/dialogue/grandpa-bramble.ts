import type { Conversation } from './types';

/** Grandpa's hello: a story that wanders off-topic, then the leading boy chimes in. */
export const GRANDPA_INTRO: Conversation = {
  lines: [
    {
      speaker: 'grandpa-bramble',
      text: 'Ah, boys! Did I ever tell you about my great battle in the Whispering Woods?',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'There I was, sword in hand, facing a beast as big as a barn!',
    },
    {
      speaker: 'grandpa-bramble',
      text: "Or was it a goat? It had horns. Goats have horns. Barns usually don't.",
    },
    {
      speaker: 'grandpa-bramble',
      text: 'Speaking of horns, my left sock has a hole shaped exactly like a duck.',
    },
    {
      speaker: 'grandpa-bramble',
      text: '...Where was I? Ah yes. Never trust a goat. Remember that, boys.',
    },
    {
      byBoy: {
        tanner: "I'd trust a goat if it had snacks. Do goats have snacks?",
        oliver: "Race you to the goat! ...There's no goat. Still counts. I win!",
      },
    },
  ],
};
