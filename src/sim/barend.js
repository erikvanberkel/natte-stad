// What Barend says when he performs, and what he remarks on in passing.

// An act has five steps, from charming to alarming. Of each step he says one of these, so every line has to stand by itself.
export const ACT = [
  [
    'Hello. You look wonderful. All of you. I counted, and it is all of you.',
    'What a beautiful city. Wet, yes. But so is a newborn, and we keep those.',
    'Come closer. Closer. Good. That is exactly how close my mother stood.',
    'Thank you for coming. I know you were only walking past. That is how it starts.',
    'I love people. I have a drawing of one at home.',
    'Do not be nervous. I was nervous once. It was a Tuesday, and that Tuesday is no longer with us.',
  ], [
    'This song is about my father. He was a ferry. People walked over him, and he came back every twenty minutes.',
    'I went to the doctor. He said, breathe in. That was in April. Nobody has said anything since.',
    'I share my house with a pigeon. He pays half the rent. I have never asked where he gets it.',
    'I bought a chair last week. We do not speak. The chair started that.',
    'I once held a door open for a man. He is still coming. At night I can hear his shoes.',
    'There is somebody who waves at me every morning. Today I went over to say hello. It was a curtain. We are engaged.',
  ], [
    'Lovely umbrella. Did you choose it yourself? Lovely. GIVE IT BACK TO THE SEA.',
    'Somebody here smells of soup. Do not look round. The soup knows.',
    'You, in the coat. One step to the left. Good. Now the one behind you can stop pretending.',
    'I have written down all your names. Not because I know them. BECAUSE I CHOSE THEM.',
    'Look at my hands. They are very calm today. They have agreed on something without me.',
    'At night I say the word spoon until it goes away. AND IT ALWAYS TAKES SOMETHING WITH IT.',
  ], [
    'There is a horse in the canal. He is not drowning. HE IS WAITING FOR ME TO FINISH.',
    'I was in your house this morning. Lovely house. The stairs say you never listen.',
    'Shall we all be quiet together for a moment? No. NOT YOU. You do it wrong.',
    'In my pocket I have everything you were going to say tomorrow. It is mostly about cheese.',
    'When I clap, you will all wake up. That is not a trick. I AM JUST TIRED OF CARRYING YOU.',
    'They told me, Barend, the moon cannot hear you. THEN WHY DOES IT KEEP BACKING AWAY?',
  ], [
    'And now we eat the pavement! YOU START ON THAT SIDE! I HAVE BEEN EATING SINCE MONDAY!',
    'I AM THE BRIDGE NOW! WALK OVER ME! WIPE YOUR FEET, AND WALK OVER ME!',
    'LIE DOWN! ALL OF YOU! The geese are coming, and they have asked for somebody tall!',
    'I can see your future! It is small, and it is warm, and IT IS IN MY OTHER COAT!',
    'You all have a button at the back of your head! SO WHO HAS BEEN PRESSING MINE?',
    'Let go of my hand! NOBODY IS HOLDING MY HAND! THAT IS WHAT I AM SHOUTING ABOUT!',
  ],
];

// In the street, on taking a car, bumping into somebody, meeting an officer, landing hard and opening his umbrella.
export const REMARKS = {
  car: ['I need this car. It has told me things about you.', 'Thank you. It can come home as soon as it asks for you.', 'Do not worry. I can drive. I have seen the pictures.', 'This is not stealing. This is adopting, at speed.'],
  bump: ['Careful. I am full.', 'You just walked through my idea. It was nearly finished.', 'We have met now. That cannot be undone.', 'Sorry. I thought you were further away. Be further away.'],
  officer: ['Hello, officer. I have done nothing, and I can go on doing it for hours.', 'What a lovely hat. Does it know you are under it?', 'I confess. Not to this. But it feels good to start.', 'You have kind eyes, officer. Whose are they?'],
  land: ['The ground was closer than it said.', 'Nobody saw that. You did not see that. THAT WAS A HOBBY.', 'My knees have left. They send their regards.', 'I meant to do that. The pavement did not.'],
  brolly: ['Open up. He is shy, but he means well.', 'This is my roof. The house was too heavy to carry.', 'There. Now the rain has to talk to my lawyer.', 'Stay close, little one. The sky is looking at us again.'],
};

// Goes round a list in an order of its own, so that nothing comes back before all the rest has been.
export function turns(list) {
  const order = [...list]; for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  let n = 0; return () => order[n++ % order.length];
}

// He says something about what just happened, unless there is something else to listen to or he has only just done so.
export function remark(game, kind, chance = 1) {
  const p = game.player; if (game.who !== 'B' || game.cutscene || game.story.line || game.show || p.out || p.item === 4 || game.time < (game.quiet ?? 0) || Math.random() >= chance) return false;
  game.quiet = game.time + 30 + Math.random() * 30; game.remarks ??= {}; game.fx.say(p, (game.remarks[kind] ??= turns(REMARKS[kind]))()); return true;
}
