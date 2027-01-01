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
  const size = clues.length;
  const groups = [i => Math.floor(i / size), i => i % size, i => areas[i]];
  const squares = Array.from({length: size * size}, (_, i) => i);
  const options = clues.map(([,matches]) => squares.filter(i => !props[i] && matches(i)));
  if (size === 4 && options.map(list => list.length).sort().join() !== '1,2,3,3') return null;

  const solution = [];
  for (let step = 0; step < size; step++) {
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

const sizes = [4, 6, 8, 10, 12];

function puzzleFor(seed, size = 4) {
  const first = makePuzzle(original, [0,3,9,6,13], true, true);
  if (!seed && size === 4) return first;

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
  if (size > 4) return largePuzzle(size, random, shuffle);

  // Keep the original sequence for existing 4×4 links.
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

const landmarks = [
  ['tree','boom'], ['water','vijver'], ['flowers','bloemen'], ['stone','rots'],
  ['tent','tent'], ['ball','bal'], ['umbrella','parasol'], ['cactus','cactus'],
  ['kite','vlieger'], ['banana','banaan'], ['gift','cadeau'], ['apple','appel']
];

// Grow connected patches from a permutation of the columns, one zebra per patch.
// Favor compact patches by expanding in waves, visiting smaller patches first.
function growAreas(size, targets, shuffle) {
  const areas = Array(size * size);
  const patches = targets.map((i, n) => {
    const name = String.fromCharCode(65+n);
    areas[i] = name;
    return {name, edge:[i], count:1};
  });
  while (patches.some(p => p.edge.length)) {
    shuffle(patches).sort((a,b) => a.count - b.count);
    for (const patch of patches) {
      const next = [];
      for (const i of patch.edge) {
        const neighbors = [i-size,i+size];
        if (i % size) neighbors.push(i-1);
        if (i % size !== size-1) neighbors.push(i+1);
        for (const j of neighbors) {
          if (j < 0 || j >= areas.length || areas[j]) continue;
          areas[j] = patch.name;
          patch.count++;
          next.push(j);
        }
      }
      patch.edge = next;
    }
  }
  return {layout:areas.join(''), minimum:Math.min(...patches.map(p => p.count))};
}

function largePuzzle(size, random, shuffle) {
  const squares = Array.from({length:size*size}, (_,i) => i);
  const x = i => i % size, y = i => Math.floor(i / size);
  // Keep the most balanced layout if the first one contains very small regions.
  let targets, areas, bestMinimum = 0;
  for (let attempt = 0; attempt < 12 && bestMinimum < size/2; attempt++) {
    const columns = shuffle(squares.slice(0,size));
    const places = shuffle(columns.map((c,r) => r*size+c));
    const {layout, minimum} = growAreas(size, places, shuffle);
    if (minimum > bestMinimum) {
      bestMinimum = minimum;
      targets = places;
      areas = layout;
    }
  }
  const props = {};
  const clues = [];
  const objects = shuffle([...landmarks]);
  const free = new Set(squares);
  // Reserve one neighboring landmark per row so even the last clue has a fit.
  const reserved = new Set(targets.map(i => i + (x(i) === size-1 ? -1 : 1)));
  for (const [n, target] of targets.entries()) {
    reserved.delete(target + (x(target) === size-1 ? -1 : 1));
    const object = objects[n];
    const label = (object[0] === 'gift' ? 'het ' : 'de ') + object[1];
    const candidates = [];
    for (const p of squares) {
      if (props[p] || reserved.has(p) || targets.includes(p)) continue;
      const vertical = x(p) === x(target);
      if (!vertical && y(p) !== y(target)) continue;
      const axis = vertical ? x : y;
      const along = vertical ? y : x;
      const line = i => axis(i) === axis(p);
      const distance = Math.abs(along(target) - along(p));
      const sign = Math.sign(target-p);
      const direction = vertical ? (sign > 0 ? 'onder' : 'boven') : (sign > 0 ? 'rechts van' : 'links van');
      const steps = i => (along(i)-along(p))*sign;
      const between = i => line(i) && steps(i) > 0;
      const options = [
        ['in dezelfde '+(vertical ? 'kolom' : 'rij')+' als', line],
        ['ergens '+direction, between],
        ['1 of 2 vakjes '+direction, i => between(i) && steps(i) <= 2],
        ['1 vakje '+direction, i => line(i) && steps(i) === 1]
      ];
      for (const [description, matches] of options) {
        if (!matches(target)) continue;
        // All alternatives must already be excluded by previous placements.
        const possible = squares.filter(i => i !== p && !props[i] && matches(i));
        if (possible.some(i => i !== target && free.has(i))) continue;
        const score = Math.min(3, possible.length) + random(100)/100 - distance*0.04;
        candidates.push({p, score, clue:['Ik sta '+description+' '+label+'.', matches, object[0]]});
        break;
      }
    }
    const best = candidates.sort((a,b) => b.score-a.score)[0];
    props[best.p] = object;
    clues.push(best.clue);
    for (const i of free) {
      if (x(i) === x(target) || y(i) === y(target) || areas[i] === areas[target]) free.delete(i);
    }
  }
  const remaining = squares.filter(i => !props[i] && !targets.includes(i));
  const cookie = remaining[random(remaining.length)];
  props[cookie] = ['cookie','koekje'];
  return {areas, props, clues:shuffle(clues), cookie};
}
