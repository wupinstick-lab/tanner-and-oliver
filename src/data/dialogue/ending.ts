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
    {
      speaker: 'pip',
      text: "The lamp is polished. I did it nine times. It'll be festival night next!",
    },
    { speaker: 'pip', text: 'Ready? Come on, come on!' },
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

/** Pip, with the lamp lit and the festival still to come: he takes the boys there. */
export const PIP_FESTIVAL: Conversation = {
  lines: [
    { speaker: 'pip', text: "Look at it shine! And it skips Morty's window every single time." },
    {
      speaker: 'pip',
      text: "It's the Harvest Festival! I said I would bring the lanterns. All of them.",
    },
    { speaker: 'tanner', text: 'And there will be pie. Tell me there will be pie.' },
    { speaker: 'pip', text: 'There will be SO much pie. Come on, come on!' },
  ],
  startsCutscene: 'one_week_later',
};

/** Pip, once the festival is over. */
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
    { speaker: 'grandpa-bramble', text: 'Now, the Harvest Festival! Ask Pip when it starts.' },
    {
      byBoy: {
        tanner: 'So... is NOW a good time to talk about pie?',
        oliver: 'And we did it fast. Write that part down, Grandpa.',
      },
    },
  ],
};

/** The Harvest Festival: the boys walk into the square. */
export const FESTIVAL_ARRIVE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Whoa. Look at all the lanterns! They even put some in the SEA.' },
    { speaker: 'tanner', text: 'Oliver. Oliver. That table is made of pie.' },
    { speaker: 'oliver', text: "Let's say hello to everybody first. Fast. Then pie." },
  ],
};

/** He nearly gets to Old Squall (docs/TRILOGY.md), and doesn't. */
export const FESTIVAL_GRANDPA: Conversation = {
  lines: [
    {
      speaker: 'grandpa-bramble',
      text: 'Pumpkin pie! It reminds me of when I was young, out at sea...',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'There was me, and my best friend, and one pie. And a storm!',
    },
    { speaker: 'oliver', text: 'You had a best friend with a BOAT? Who?' },
    {
      speaker: 'grandpa-bramble',
      text: 'Oh, old Squ... Squash! Squash pie. Much better than pumpkin.',
    },
    { speaker: 'tanner', text: 'He changed the subject to pie. I respect that.' },
  ],
};

export const FESTIVAL_BAKER: Conversation = {
  lines: [
    { speaker: 'baker', text: 'I promised you a whole loaf, so I made you a whole TABLE.' },
    {
      byBoy: {
        tanner: 'This is the best day of my life. I am not even joking.',
        oliver: "Which one is fastest to eat? I'm asking for a race.",
      },
    },
    { speaker: 'baker', text: 'One slice each first! Then we shall see. ...Tanner. ONE.' },
  ],
};

export const FESTIVAL_FARMER: Conversation = {
  lines: [
    { speaker: 'farmer', text: 'Have you seen my chicken? White feathers, very fast, no manners.' },
    { speaker: 'oliver', text: 'Again? Did she swallow another key?' },
    { speaker: 'farmer', text: 'I hope not. I keep everything on hooks now.' },
  ],
};

export const FESTIVAL_SHOPKEEPER: Conversation = {
  lines: [
    {
      speaker: 'shopkeeper',
      text: 'My hats came! I sold one to a fellow with a very pointy nose.',
    },
    { speaker: 'shopkeeper', text: 'He said it was "for a friend". Then he put it on and hid.' },
    {
      byBoy: {
        tanner: 'Where did he go? Has he had any pie?',
        oliver: 'I bet I know who THAT is. Which way did he go?',
      },
    },
    { speaker: 'shopkeeper', text: 'Down the road, to the east. As far away as the lanterns go.' },
  ],
};

export const FESTIVAL_PIP: Conversation = {
  lines: [
    { speaker: 'pip', text: 'I hung every lantern myself. Two hundred knots. I checked each one.' },
    { speaker: 'tanner', text: 'They look great, Pip!' },
    { speaker: 'pip', text: 'Thank you. I shall now go and check them again.' },
  ],
};

/** The runaway chicken, by the end of the supper table. */
export const FESTIVAL_CHICKEN: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'She has crumbs on her beak. She got to the pie BEFORE me.',
        oliver: "She's not even running. She must be really, really full.",
      },
    },
  ],
};

export const FESTIVAL_HEN: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: '"Bawk." She says the music is a bit loud, but she likes the lights.',
        oliver: "She's dancing. Or walking. It's hard to tell with hens.",
      },
    },
  ],
};

export const FESTIVAL_TABLE: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'Pumpkin pie. Apple pie. Carrot pie? I will be brave. I will try them all.',
        oliver: 'Tanner has gone very quiet. I think he is choosing.',
      },
    },
  ],
};

/** The race flag by the stage. */
export const FESTIVAL_RACE: Conversation = {
  lines: [
    { speaker: 'oliver', text: '"Harvest Race. Once round the fountain. Ready, steady..."' },
    { speaker: 'oliver', text: 'Done! I won. Nobody else was racing, but I still won.' },
  ],
};

/** The same poster as in Morty's bedroom, where he had drawn himself in. */
export const FESTIVAL_POSTER: Conversation = {
  lines: [
    { speaker: 'oliver', text: '"Pinebrook Harvest Festival. Everyone welcome!"' },
    { speaker: 'tanner', text: "And there's Morty, right in the middle. Properly, in real ink!" },
    { speaker: 'oliver', text: 'Somebody wrote "AND MORTY" under "everyone". Twice.' },
  ],
};

export const FESTIVAL_STAGE: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'A stage! With nobody on it. Who is doing the show?' },
    { speaker: 'oliver', text: 'The sign says "Fireworks by M.M." So where IS he?' },
  ],
};

/** At the very edge of the square, in the hat from his attic. He comes in, and the show starts. */
export const FESTIVAL_MORTY: Conversation = {
  lines: [
    { speaker: 'morty-festival', text: "I'm not here. I was passing. In a hat. By accident." },
    { speaker: 'tanner', text: 'You came! Why are you standing all the way over here?' },
    { speaker: 'morty-festival', text: "I'll be in the way. I'm usually in the way. It's fine." },
    { speaker: 'oliver', text: "You're not in the way, you're LATE! You're on the poster!" },
    {
      speaker: 'morty-festival',
      text: '...They drew my nose right. Nobody ever draws my nose right.',
    },
    { speaker: 'tanner', text: 'Come on. Everybody is waiting. And I saved you some pie.' },
  ],
  startsCutscene: 'fireworks',
};

/** Morty on the stage, before his fireworks. */
export const FESTIVAL_SHOW: Conversation = {
  lines: [
    { speaker: 'baker', text: "It's Morty! Everybody, Morty is here!" },
    {
      speaker: 'morty-festival',
      text: 'Why are you all smiling? Stop it. ...No. You can carry on.',
    },
    { speaker: 'morty-festival', text: 'Now stand back. This is the only thing I am good at.' },
  ],
};

/** The first rocket goes pfft. */
export const FESTIVAL_FIZZLE: Conversation = {
  lines: [
    { speaker: 'morty-festival', text: '...That one was shy.' },
    { speaker: 'tanner', text: 'It went PFFT! Do that one again!' },
    { speaker: 'morty-festival', text: 'It is not SUPPOSED to go pfft. Right. Everybody look up.' },
  ],
};

/** After the grand finale. */
export const FESTIVAL_CHICKEN_SKY: Conversation = {
  lines: [
    { speaker: 'morty-festival', text: 'That was meant to be a DRAGON.' },
    { speaker: 'farmer', text: "It's my CHICKEN! In the SKY! I have never been so proud." },
    { speaker: 'baker', text: 'Three cheers for Morty!' },
    { speaker: 'morty-festival', text: 'They are all clapping. What do I do with my HANDS?' },
    { speaker: 'pip', text: 'You wave them about. I think. I have never been sure either.' },
  ],
};

/** The last words of the story: who did the most saving? */
export const FESTIVAL_ARGUMENT: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Well, we saved the whole valley. Mostly me.' },
    {
      speaker: 'tanner',
      text: 'Mostly YOU? I pushed every single block! Do you know how HEAVY they are?',
    },
    {
      speaker: 'oliver',
      text: 'And I dashed over every single hole. It took me four seconds. I counted.',
    },
    { speaker: 'tanner', text: 'I carried pots on my HEAD, Oliver.' },
    { speaker: 'oliver', text: 'Morty! You were there. Who did the most saving?' },
    { speaker: 'morty-festival', text: 'ME. I did the most surrendering.' },
    { speaker: 'tanner', text: "...That's actually fair." },
    { speaker: 'oliver', text: 'Race you to the pie?' },
    { speaker: 'tanner', text: "For PIE? You've already lost." },
  ],
};

/** Grandpa Bramble, once the festival is over. */
export const GRANDPA_AFTER_FESTIVAL: Conversation = {
  lines: [
    {
      speaker: 'grandpa-bramble',
      text: 'What a night! A chicken the size of a house. In the sky!',
    },
    {
      byBoy: {
        tanner: 'Is there any pie left? I only had six slices.',
        oliver: 'I won the race to the pie. Tanner says it was a draw.',
      },
    },
  ],
};
