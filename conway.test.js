const {test} = require('node:test');
const assert = require('node:assert/strict');
const {next} = require('./conway.js');
const w=8,h=8;
const board = (...points) => {
  const b = new Uint8Array(w*h);
  for (const [x,y] of points) b[y*w+x] = 1;
  return b;
};
test('célula isolada morre sem mutar a geração anterior', () => {
  const b = board([2,2]);
  assert.deepEqual(next(b,w,h),board());
  assert.equal(b[2*w+2],1);
});
test('bloco permanece estável', () => {
  const b=board([3,3],[4,3],[3,4],[4,4]);
  assert.deepEqual(next(b,w,h),b);
});
test('pisca-pisca alterna e retorna após duas gerações', () => {
  const b=board([2,3],[3,3],[4,3]);
  const one=next(b,w,h);
  assert.deepEqual(one,board([3,2],[3,3],[3,4]));
  assert.deepEqual(next(one,w,h),b);
});
test('planador anda na diagonal em quatro gerações', () => {
  let b=board([2,1],[3,2],[1,3],[2,3],[3,3]);
  for(let i=0;i<4;i++) b=next(b,w,h);
  assert.deepEqual(b,board([3,2],[4,3],[2,4],[3,4],[4,4]));
});
test('as bordas só se conectam no modo toroidal', () => {
  const b=board([7,0],[0,0],[1,0]);
  assert.deepEqual(next(b,w,h,false),board());
  assert.deepEqual(next(b,w,h,true),board([0,7],[0,0],[0,1]));
});
