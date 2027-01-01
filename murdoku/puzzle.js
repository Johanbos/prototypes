// The first puzzle is also a fallback if the search runs out of attempts.
const original = 'AABBAADBCCDBCCDD';
const row = i => Math.floor(i / 4);
const col = i => i % 4;
const cells = Array.from({length: 16}, (_, i) => i);

function makePuzzle(areas, [tree, pond, flowers, rock, cookie], right, below) {
  const props = {
    [tree]: ['tree','boom'], [pond]: ['water','vijver'],
    [flowers]: ['flowers','bloemen'], [rock]: ['stone','rots'], [cookie]: ['cookie','koekje']
  };
  const clues = [
    ['Ik sta direct '+(right ? 'rechts' : 'links')+' van de boom.',
      i => row(i) === row(tree) && col(i) === col(tree) + (right ? 1 : -1)],
    ['Ik sta in dezelfde kolom als de vijver.', i => col(i) === col(pond)],
    ['Ik sta in dezelfde rij als de bloemen.', i => row(i) === row(flowers)],
    ['Ik sta '+(below ? 'onder' : 'boven')+' de rots, in dezelfde kolom.',
      i => col(i) === col(rock) && (below ? i > rock : i < rock)]
  ];
  return {areas, props, clues, cookie};
}

// Match the opening puzzle: 1, 2, 3 and 3 possible squares before elimination.
// Every further placement must be forced by a clue or by a row, column or area.
function solveEasy({areas, props, clues}) {
  const groups = [row, col, i => areas[i]];
  const options = clues.map(([,matches]) => cells.filter(i => !props[i] && matches(i)));
  if (options.map(list => list.length).sort().join() !== '1,2,3,3') return null;

  const solution = [];
  for (let step = 0; step < 4; step++) {
    const moves = options.flatMap((list,n) => list.map(i => ({n,i})));
    const forced = moves.find(({n,i}) => options[n].length === 1 ||
      groups.some(group => moves.filter(move => group(move.i) === group(i)).length === 1));
    if (!forced) return null;
    const {n,i} = forced;
    solution[n] = i;
    for (const [k, list] of options.entries()) {
      options[k] = list.filter(j => k !== n && groups.every(group => group(i) !== group(j)));
    }
  }
  return solution;
}

function puzzleFor(seed) {
  const first = makePuzzle(original, [0,3,9,6,13], true, true);
  if (!seed) return first;

  // A shared link recreates the same puzzle without sending moves or answers.
  let state = seed;
  function random(limit) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return Math.floor(state / 4294967296 * limit);
  }
  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i--) {
      const j = random(i + 1);
      [items[i],items[j]] = [items[j],items[i]];
    }
    return items;
  }
  const flipX = random(2), flipY = random(2), transpose = random(2);
  const areas = cells.map(i => {
    const x = flipX ? 3 - col(i) : col(i);
    const y = flipY ? 3 - row(i) : row(i);
    return original[transpose ? 4*x + y : 4*y + x];
  }).join('');
  for (let attempt = 0; attempt < 2000; attempt++) {
    const positions = shuffle([...cells]).slice(0,5);
    const [tree,,,rock] = positions;
    const right = col(tree) === 0 || (col(tree) !== 3 && random(2));
    const puzzle = makePuzzle(areas, positions, right, row(rock) < 2);
    if (solveEasy(puzzle)) {
      shuffle(puzzle.clues);
      return puzzle;
    }
  }
  return first;
}
