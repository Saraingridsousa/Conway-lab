const { test } = require("node:test");
const assert = require("node:assert/strict");
const { next } = require("./conway.js");

const w = 8;
const h = 8;

const board = (...points) => {
  const cells = new Uint8Array(w * h);

  for (const [x, y] of points) {
    cells[y * w + x] = 1;
  }

  return cells;
};

test("célula isolada morre sem mutar a geração anterior", () => {
  const cells = board([2, 2]);

  assert.deepEqual(next(cells, w, h), board());
  assert.equal(cells[2 * w + 2], 1);
});

test("bloco permanece estável", () => {
  const cells = board([3, 3], [4, 3], [3, 4], [4, 4]);

  assert.deepEqual(next(cells, w, h), cells);
});

test("pisca-pisca alterna e retorna após duas gerações", () => {
  const cells = board([2, 3], [3, 3], [4, 3]);
  const nextGeneration = next(cells, w, h);

  assert.deepEqual(nextGeneration, board([3, 2], [3, 3], [3, 4]));
  assert.deepEqual(next(nextGeneration, w, h), cells);
});

test("planador anda na diagonal em quatro gerações", () => {
  let cells = board([2, 1], [3, 2], [1, 3], [2, 3], [3, 3]);

  for (let i = 0; i < 4; i++) {
    cells = next(cells, w, h);
  }

  assert.deepEqual(cells, board([3, 2], [4, 3], [2, 4], [3, 4], [4, 4]));
});

test("as bordas só se conectam no modo toroidal", () => {
  const cells = board([7, 0], [0, 0], [1, 0]);

  assert.deepEqual(next(cells, w, h, false), board());
  assert.deepEqual(next(cells, w, h, true), board([0, 7], [0, 0], [0, 1]));
});
