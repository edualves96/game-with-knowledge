// The animals of Mystery Footprint and what is true about each one.
// Nature is full of exceptions: some snakes lay eggs and others do not. So a clue says which animals it is true for (yes), and which
// ones it is better not to ask about (unsure). For all the others it is false. The game never uses a clue while an unsure animal is
// on the table.

const list = text => text.trim().split(/\s+/);

// The groups, in the order of the notebook.
export const GROUPS = {
  mammals: list('cow horse sheep pig dog cat rabbit lion elephant giraffe zebra dolphin bear fox hedgehog bat kangaroo tiger whale hippo koala platypus'),
  birds: list('hen duck owl penguin parrot eagle flamingo ostrich stork'),
  reptiles: list('snake turtle crocodile lizard chameleon frog salamander'), // with the two amphibians
  fish: list('shark clownfish seahorse salmon manta'),
  others: list('bee butterfly ladybird ant snail spider octopus crab scorpion jellyfish worm'),
};
const { mammals: M, birds: B, fish: F } = GROUPS, R = GROUPS.reptiles.slice(0, 5), A = GROUPS.reptiles.slice(5), I = GROUPS.others.slice(0, 4);
export const ANIMALS = Object.values(GROUPS).flat();
const KINDS = { mammal: M, bird: B, reptile: R, amphibian: A, fish: F, insect: I, mollusc: ['snail', 'octopus'], arachnid: ['spider', 'scorpion'], crustacean: ['crab'], cnidarian: ['jellyfish'], annelid: ['worm'] };
export const kindOf = id => Object.keys(KINDS).find(kind => KINDS[kind].includes(id));

// The best known ones come first. How many of these lists take part grows with what the player has found (js/footprint/engine.js).
export const LEVELS = [
  list('cow horse sheep pig dog cat rabbit lion elephant giraffe zebra dolphin hen duck owl penguin snake turtle crocodile frog shark bee butterfly snail'),
  list('bear fox hedgehog bat kangaroo tiger whale hippo parrot eagle flamingo ostrich lizard clownfish ladybird spider octopus crab ant'),
  list('koala platypus stork chameleon salamander seahorse salmon manta scorpion jellyfish worm'),
];

const clue = (level, yes, unsure = '') => ({ level, yes: [].concat(yes).flatMap(list), unsure: list(unsure || ' ').filter(Boolean) });
export const CLUES = {
  feathers: clue(1, B),
  fly: clue(1, 'owl duck parrot eagle flamingo stork bat bee butterfly ladybird', 'hen ant manta spider'),
  four: clue(1, 'cow horse sheep pig dog cat rabbit lion elephant giraffe zebra bear fox hedgehog tiger hippo koala platypus crocodile frog lizard chameleon salamander', 'kangaroo bat turtle'),
  legs: clue(1, ['cow horse sheep pig dog cat rabbit lion elephant giraffe zebra bear fox hedgehog bat kangaroo tiger hippo koala platypus crocodile lizard chameleon spider crab scorpion', ...B, ...A, ...I], 'snail octopus turtle'),
  six: clue(1, I),
  eggs: clue(1, ['turtle crocodile frog snail spider octopus clownfish salmon crab platypus', ...B, ...I], 'snake shark lizard chameleon salamander seahorse manta jellyfish worm'),
  milk: clue(1, M, 'flamingo penguin spider'),
  sea: clue(1, 'dolphin whale shark clownfish seahorse octopus manta turtle jellyfish', 'penguin salmon crab crocodile snake snail duck flamingo eagle worm spider bear'),
  farm: clue(1, 'cow horse sheep pig hen duck', 'rabbit dog cat bee ostrich salmon snail'),
  plants: clue(1, 'cow horse sheep rabbit elephant giraffe zebra kangaroo koala', 'hippo bee butterfly snail parrot ladybird bat ant lizard worm turtle frog'),
  heavy: clue(1, 'cow horse lion elephant giraffe zebra bear dolphin tiger hippo whale crocodile ostrich manta', 'sheep pig dog kangaroo snake shark turtle lizard octopus salamander jellyfish'),
  stripes: clue(1, 'zebra tiger bee clownfish', 'cat dog horse lion pig dolphin whale fox hen duck owl penguin parrot eagle stork snake turtle crocodile lizard chameleon frog salamander shark seahorse salmon manta butterfly ladybird snail spider octopus crab scorpion jellyfish worm'),
  shell: clue(1, 'turtle crab snail', 'ladybird scorpion octopus crocodile bee ant spider'),
  bones: clue(2, [...M, ...B, ...R, ...A, ...F]),
  mammal: clue(2, M),
  reptile: clue(2, R),
  insect: clue(2, I),
  fish: clue(2, F),
  gills: clue(2, [...F, 'octopus crab'], 'frog salamander snail jellyfish worm'),
  night: clue(2, 'owl bat hedgehog scorpion koala', 'cow horse sheep pig dog cat rabbit lion elephant giraffe zebra dolphin bear fox kangaroo tiger whale hippo platypus duck penguin flamingo snake turtle crocodile lizard frog salamander shark clownfish seahorse salmon manta ant snail spider octopus crab jellyfish worm'),
  morph: clue(2, [...A, ...I], [...F, 'octopus crab jellyfish snail'].join(' ')),
  hoof: clue(2, 'cow horse sheep pig giraffe zebra', 'elephant hippo'),
  eight: clue(2, 'spider scorpion', 'octopus'),
  felid: clue(2, 'cat lion tiger'),
  hunts: clue(2, 'lion tiger fox cat eagle owl crocodile shark dolphin snake spider octopus scorpion chameleon platypus penguin stork frog', 'pig dog bear hedgehog bat whale hippo hen duck parrot flamingo ostrich turtle lizard salamander clownfish seahorse salmon manta ladybird ant snail crab jellyfish worm'),
  australia: clue(2, 'kangaroo koala platypus', 'dog duck owl penguin parrot eagle stork snake turtle crocodile lizard frog bat shark clownfish seahorse manta dolphin whale bee butterfly ladybird ant snail spider octopus crab scorpion jellyfish worm'),
  arachnid: clue(3, 'spider scorpion'),
  mollusc: clue(3, 'snail octopus'),
  marsupial: clue(3, 'kangaroo koala'),
  amphibian: clue(3, A),
  canid: clue(3, 'dog fox'),
  warm: clue(3, [...M, ...B], 'turtle shark manta bee butterfly jellyfish'),
  venom: clue(3, 'bee spider scorpion jellyfish', 'snake octopus ant salamander frog lizard platypus ladybird butterfly worm snail crab seahorse manta shark clownfish salmon'),
  europe: clue(3, 'bear fox hedgehog bat owl eagle stork flamingo salmon frog snake lizard salamander rabbit duck', 'cow horse sheep pig dog cat hen dolphin whale parrot turtle chameleon shark clownfish seahorse manta bee butterfly ladybird ant snail spider octopus crab scorpion jellyfish worm'),
  echo: clue(3, 'bat dolphin', 'whale owl hedgehog'),
};

// Each animal also has a clue of its own (the words are in js/footprint/words). It is false for all the others, except perhaps these.
export const OWN_UNSURE = {
  sheep: ['rabbit'], pig: ['hippo', 'elephant', 'hedgehog'], cat: ['rabbit'], fox: ['dog'], dolphin: ['parrot'], bear: ['eagle'], eagle: ['owl'],
  stork: ['owl'], frog: ['salamander'], lizard: ['salamander'], clownfish: ['crab'], ant: ['bee'], scorpion: ['bee', 'manta'],
  penguin: ['duck'], worm: ['ant'], ladybird: ['ant'],
};
