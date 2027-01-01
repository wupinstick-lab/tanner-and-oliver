import type { Conversation } from './types';

/**
 * Morty's Cloud Tower (Dungeon 3, docs/plans/dungeon-3.md): lines for its rooms so far. The rest
 * of the dungeon's lines join these as its rooms are built.
 */

/** Room 1: in through the front door, past the sign on it. */
export const TOWER_GATE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'The sign said "NO VISITORS. ESPECIALLY KIDS."' },
    { speaker: 'tanner', text: "It wasn't even locked. I said please and it opened." },
    { speaker: 'oliver', text: 'Shh. Morty has the last Glow Stone up there somewhere.' },
    { speaker: 'tanner', text: "Then up we go. Wow, that's a LOT of Morty on that wall." },
  ],
};

/** Room 1: the huge portrait over the great hall. */
export const TOWER_PORTRAIT: Conversation = {
  lines: [
    { speaker: 'oliver', text: '"MORTY MUKS, THE GREAT AND TERRIBLE. Painted by Morty Muks."' },
    {
      byBoy: {
        tanner: 'He gave himself extra lightning. I would too.',
        oliver: "He's smiling in it. I didn't know his face could do that.",
      },
    },
  ],
};

/** The great hall's back stairs, full of Gloom fog until the knight is beaten. */
export const TOWER_FOG_STAIRS: Conversation = {
  lines: [
    {
      byBoy: {
        tanner: 'Stairs, but full of fog. I pushed it. It went squish.',
        oliver: "Stairs, but full of fog. I can't run through that. I'd run into a wall. Again.",
      },
    },
  ],
};

/** Room 2: the first bolt statue, and what shields are for. */
export const TOWER_GALLERY: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'That statue just spat a spark at us! Rude.' },
    { speaker: 'oliver', text: "We've got shields, remember? Face the spark and it bounces off." },
    { speaker: 'tanner', text: 'So if I look right at it, it gets its own spark back? Ha!' },
    { speaker: 'oliver', text: 'And it flies the way we face. I bet we can aim it.' },
  ],
};

/** Room 3: the first storm puffs. */
export const TOWER_PUFFS: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Aww, little clouds! They look cross.' },
    { speaker: 'tanner', text: "They're over the hole. My sword can't reach." },
    { speaker: 'oliver', text: 'When one puffs up and glows, get your shield ready.' },
  ],
};

/** Room 4: outside, over the clouds. */
export const TOWER_TERRACE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Whoa. We are really, REALLY high up.' },
    { speaker: 'tanner', text: 'Is that cloud... marshmallow?' },
    { speaker: 'oliver', text: "It's cloud, Tanner. It won't hold you. I'd have to dash." },
    { speaker: 'tanner', text: 'I could still lick it.' },
  ],
};

/** Room 5: islands in the sky. */
export const TOWER_CLOUDWALK: Conversation = {
  lines: [
    { speaker: 'tanner', text: "Nope. My feet don't trust any of that." },
    { speaker: 'oliver', text: 'Stone is for standing. Cloud is for zooming. Easy!' },
    { speaker: 'tanner', text: "There's an orb out there too. Good thing we've got a boomerang." },
  ],
};

/** Room 6: two statues and a block in the way. */
export const TOWER_CROSSFIRE: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Two statues! Sparks from the top AND from the side.' },
    { speaker: 'tanner', text: 'See that block? I push it, we hide behind it. Teamwork.' },
    { speaker: 'oliver', text: 'And then I do the fast part. Also teamwork.' },
  ],
};

/** Room 15: Morty's secret snacks. */
export const TOWER_PANTRY: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'Oliver. OLIVER. This is the best room in the whole world.' },
    {
      speaker: 'oliver',
      text: 'A secret snack room! Morty hides his snacks. From who? He lives alone.',
    },
    { speaker: 'tanner', text: 'We could leave him a thank-you note. After one drumstick.' },
  ],
};

/** Room 7: up the stairs into the dark. */
export const TOWER_DARK: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Morty turned all the lights off. Who lives like this?' },
    { speaker: 'tanner', text: 'Maybe he walks into things and THAT is why he is grumpy.' },
    { speaker: 'oliver', text: "I see two torches. Let's light them both. And mind the hole." },
  ],
};

/** Room 8: Morty's library, and a bookcase that has been moved before. */
export const TOWER_LIBRARY: Conversation = {
  lines: [
    { speaker: 'oliver', text: '"How To Be Scary." "How To Be Scarier." "Making Friends."' },
    { speaker: 'tanner', text: 'That last one still has the price on it.' },
    { speaker: 'oliver', text: 'There are scrape marks on the floor by one of the bookcases.' },
    { speaker: 'tanner', text: 'Somebody pulled it out. Somebody strong. Like me!' },
  ],
};

/** Room 9: the armour in the hall turns its head. */
export const TOWER_KNIGHT: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'Cool armour! Do you think anybody is in it?' },
    { speaker: 'gloom-knight', text: 'NOBODY... IS... IN... HERE.' },
    { speaker: 'oliver', text: 'That is exactly what somebody would say!' },
    { speaker: 'tanner', text: "That's a big sword. I bet it gets stuck if he misses." },
  ],
};

/** Room 10: a light room at last, and the door to the roof. */
export const TOWER_LANDING: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Light! Lovely, lovely light.' },
    { speaker: 'tanner', text: 'And more stairs going down. I bet they go to the big hall.' },
    { speaker: 'oliver', text: "So we don't have to do all that again? Best stairs ever." },
  ],
};

/** Room 10: the big door, without the Hat Key. */
export const TOWER_BIG_DOOR_LOCKED: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'The biggest door yet, and the keyhole is shaped like a hat.' },
    {
      byBoy: {
        tanner: 'I tried my head. It does not fit.',
        oliver: 'So somewhere there is a key wearing a hat. Of course there is.',
      },
    },
  ],
};

/** Room 9: the Gloom Knight falls to bits and his helmet says sorry. */
export const GLOOM_KNIGHT_DEFEATED: Conversation = {
  lines: [
    { speaker: 'gloom-knight', text: "Ow. Sorry. Sorry! The fog got in and I couldn't stop it." },
    { speaker: 'oliver', text: "It's just a helmet! There was nobody in there at all!" },
    { speaker: 'gloom-knight', text: 'I used to hold coats in the hall. I was very good at it.' },
    { speaker: 'tanner', text: "Don't worry. Once we beat Morty, you can hold my coat." },
  ],
};
