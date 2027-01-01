// Run with node puzzle.test.cjs. No browser or external packages required.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(__dirname + '/puzzle.js','utf8');
const { sizes, puzzleFor, solveEasy } = vm.runInNewContext(source + '\n({sizes,puzzleFor,solveEasy})');

function verify(puzzle, size) {
  const {areas, clues, props, cookie} = puzzle;
  assert.equal(areas.length,size*size);
  assert.equal(new Set(areas).size,size);
  assert.equal(clues.length,size);
  assert.equal(Object.keys(props).length,size+1);
  assert.equal(props[cookie][0],'cookie');
  const squares = Array.from({length:size*size},(_,i) => i);
  const x = i => i%size, y = i => Math.floor(i/size);
  for (const area of new Set(areas)) {
    const region = squares.filter(i => areas[i] === area);
    const connected = new Set([region[0]]);
    for (const i of connected) {
      for (const j of region) {
        if (Math.abs(x(i)-x(j))+Math.abs(y(i)-y(j)) === 1) connected.add(j);
      }
    }
    assert.equal(connected.size,region.length);
  }

  // Check uniqueness independently of the generator's forced-move solver.
  const options = clues.map(([,match]) => squares.filter(i => !props[i] && match(i)));
  const solutions = [];
  function search(remaining, placed) {
    if (!remaining.length) return solutions.push(placed);
    const [next,...rest] = remaining.sort((a,b) => a.cells.length-b.cells.length);
    for (const i of next.cells) {
      search(rest.map(({n,cells}) => ({
        n, cells:cells.filter(j => x(i)!==x(j) && y(i)!==y(j) && areas[i]!==areas[j])
      })), {...placed,[next.n]:i});
      if (solutions.length > 1) break;
    }
  }
  search(options.map((cells,n) => ({n,cells})), {});
  assert.equal(solutions.length,1);
  assert.deepEqual([...solveEasy(puzzle)], Object.values(solutions[0]));
}
for (const size of sizes) {
  for (let seed=0; seed<100; seed++) {
    const puzzle = puzzleFor(seed,size);
    verify(puzzle,size);
    assert.equal(JSON.stringify(puzzle),JSON.stringify(puzzleFor(seed,size)));
  }
  console.log(size+'×'+size+': 100 puzzles passed');
}
