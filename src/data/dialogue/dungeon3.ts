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

/** Room 11: the storm machine, and a bit of everything in the way. */
export const TOWER_WORKS: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'So THIS is where the storms come from. He makes them in a jar!' },
    { speaker: 'tanner', text: 'A boulder, a block, a lever, clouds AND a statue? All in one go?' },
    { speaker: 'oliver', text: "He's run out of ideas, so he used all of them." },
    { speaker: 'tanner', text: 'Good. We know all of them.' },
  ],
};

/** Room 11: a closer look at the machine. */
export const TOWER_MACHINE: Conversation = {
  lines: [
    {
      speaker: 'oliver',
      text: 'The dial says "Drizzle", "Grumpy", "Very Grumpy" and "Festival Day".',
    },
    {
      byBoy: {
        tanner: "It's set to Festival Day. That's the biggest one. Huh.",
        oliver: 'He saved his biggest storm for Festival Day. Somebody is upset.',
      },
    },
  ],
};

/** Room 12: hats, hats, hats. */
export const TOWER_ATTIC: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'How many heads has he GOT?' },
    { speaker: 'oliver', text: "Shh! Something's guarding them. Lots of somethings." },
    { speaker: 'tanner', text: 'Then the key must be in here. Mind the hats!' },
  ],
};

/** Room 12: the hats on the wall, each with its label. */
export const TOWER_HATS: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'They have labels. "For looming." "For glooming." "For Tuesdays."' },
    { speaker: 'tanner', text: 'This one says "For the festival". It still has the tag on.' },
    { speaker: 'oliver', text: 'So he bought a hat for it... and never wore it.' },
  ],
};

/** Room 13: where Morty lives. Nobody wants to fight in here. */
export const TOWER_BEDROOM: Conversation = {
  lines: [
    { speaker: 'tanner', text: "It's just... a bedroom." },
    { speaker: 'oliver', text: "It's really quiet. I thought it would have more skulls." },
    { speaker: 'tanner', text: "Let's look around. But politely." },
  ],
};

/** Room 13: the festival poster, with someone added. */
export const TOWER_POSTER: Conversation = {
  lines: [
    { speaker: 'oliver', text: '"Pinebrook Harvest Festival. Everyone welcome!"' },
    {
      speaker: 'tanner',
      text: 'Someone drew an extra person on it, in crayon. With a pointy hat.',
    },
    { speaker: 'oliver', text: "That's Morty. He drew himself in." },
    { speaker: 'tanner', text: 'He could have just come. It says everyone.' },
    { speaker: 'oliver', text: 'Maybe nobody ever told him he was part of everyone.' },
  ],
};

/** Room 13: curtains against the lighthouse. */
export const TOWER_CURTAINS: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'Three curtains thick! What is he keeping out?' },
    { speaker: 'oliver', text: 'You can see the lighthouse from here. Right at his pillow.' },
    {
      byBoy: {
        tanner: 'All that glowing, all night long. I would be grumpy too.',
        oliver: 'It must have kept him awake every night. He could have asked us to turn it.',
      },
    },
  ],
};

/** Room 13: the bed. */
export const TOWER_BED: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'There are earplugs, an eye mask and a second eye mask.' },
    { speaker: 'tanner', text: 'And a teddy bear in a tiny pointy hat. We saw nothing.' },
  ],
};

/** Room 13: one chair, one cup. */
export const TOWER_TABLE: Conversation = {
  lines: [
    { speaker: 'tanner', text: 'One chair. One cup.' },
    { speaker: 'oliver', text: 'The cup says "World\'s Best Wizard". He painted it himself.' },
    { speaker: 'tanner', text: "I don't think he gets many visitors." },
  ],
};

/** Room 14: up on the roof, where he has been waiting with a speech. */
export const TOWER_ROOF: Conversation = {
  lines: [
    { speaker: 'morty', text: 'So! You have climbed my tower! Trembled at my traps! And now...' },
    { speaker: 'tanner', text: 'We found your snacks. They were really good.' },
    { speaker: 'morty', text: 'Not my crackers! I mean... SILENCE! And now you shall face...' },
    { speaker: 'oliver', text: 'Your hats are great too.' },
    { speaker: 'morty', text: 'Thank y... NO! I had a whole speech! That does it. BOLTS!' },
  ],
};

/** Morty's fight: a third of the way through, he tries his copies. */
export const MORTY_COPIES: Conversation = {
  lines: [
    { speaker: 'morty', text: 'OW! That was MY bolt! You cannot throw a wizard his own bolt!' },
    { speaker: 'morty', text: "Let's see how you like FOUR of me. Four times the terror! Four..." },
    { speaker: 'tanner', text: 'Four times the hats!' },
    { speaker: 'oliver', text: 'Only one of them is real. Try the boomerang!' },
  ],
};

/** ...and if nobody finds the real one for a while. */
export const MORTY_SHADOW: Conversation = {
  lines: [
    { speaker: 'oliver', text: 'Look at the floor! Only one of them has a shadow!' },
    { speaker: 'morty', text: 'No I have not! I mean... they all do! Stop looking!' },
  ],
};

/** ...and then the Gloom. */
export const MORTY_GLOOM: Conversation = {
  lines: [
    { speaker: 'morty', text: 'Enough! No more light! No more glow! Just lovely, quiet GLOOM!' },
    { speaker: 'tanner', text: "He's going to blow the torches out!" },
    { speaker: 'oliver', text: "Then we light them all again. He can't stand the light!" },
  ],
};

/** Beaten, he tells the boys why, and hands the last Glow Stone over himself. */
export const MORTY_DEFEATED: Conversation = {
  lines: [
    { speaker: 'morty', text: 'Fine. FINE. You win. Go on, laugh. Everybody else is down there.' },
    { speaker: 'oliver', text: 'Down where?' },
    { speaker: 'morty', text: 'At the festival! Every year! Music, and pie, and nobody asks ME.' },
    {
      speaker: 'morty',
      text: 'And then that light shines in my window ALL night, and I lie there.',
    },
    { speaker: 'tanner', text: 'You could have just... come.' },
    { speaker: 'morty', text: '...I could?' },
    { speaker: 'oliver', text: "It says everyone's welcome. It's on your poster." },
    { speaker: 'morty', text: 'Oh. Then I shall need a better hat. A PARTY hat!' },
    { speaker: 'morty', text: 'Here. Your last Glow Stone. I dusted it. Do not tell anyone.' },
    { speaker: 'morty', text: 'And take my cloud down. It knows the way. Wipe your feet!' },
  ],
  setsFlag: 'd3_cleared',
  givesItem: 'glow_stone_3',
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

/** Grandpa, once Morty is beaten. */
export const GRANDPA_AFTER_D3: Conversation = {
  lines: [
    { speaker: 'grandpa-bramble', text: 'All three Glow Stones! I knew it. I told the hens so.' },
    { speaker: 'oliver', text: "Morty isn't even that bad, Grandpa. He was just left out." },
    {
      speaker: 'grandpa-bramble',
      text: 'Was he, now? Then we had better save him a slice of pie.',
    },
    {
      speaker: 'grandpa-bramble',
      text: 'Take the stones up to Pip at the lighthouse. That lamp has been dark too long.',
    },
    { speaker: 'tanner', text: 'Can we have OUR pie first?' },
  ],
};

/** Pip, once the boys have all three stones (the lamp itself is lit in the ending, step 20). */
export const PIP_AFTER_D3: Conversation = {
  lines: [
    { speaker: 'pip', text: 'Is that... all THREE? Oh my. Oh my goodness. I need to sit down.' },
    { speaker: 'tanner', text: 'You are sitting down in your voice.' },
    { speaker: 'pip', text: 'The lamp must be perfect first. I am polishing it as fast as I can!' },
    { speaker: 'oliver', text: "Could it shine a bit away from Morty's window? He can't sleep." },
    { speaker: 'pip', text: 'Was THAT all it was? Of course! I only had to turn it a little.' },
  ],
};
