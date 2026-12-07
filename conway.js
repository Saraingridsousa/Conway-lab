(function (root) {
  "use strict";

  function next(board, w, h, wrap = false) {
    if (board.length !== w * h) {
      throw new RangeError("Grade incompatível");
    }

    const result = new Uint8Array(board.length);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let n = 0;

        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) {
              continue;
            }

            let nx = x + dx;
            let ny = y + dy;

            if (wrap) {
              nx = (nx + w) % w;
              ny = (ny + h) % h;
            } else if (nx < 0 || nx >= w || ny < 0 || ny >= h) {
              continue;
            }

            n += board[ny * w + nx];
          }
        }

        const index = y * w + x;
        result[index] =
          n === 3 || (board[index] === 1 && n === 2) ? 1 : 0;
      }
    }

    return result;
  }

  if (typeof module === "object") {
    module.exports = { next };
  } else {
    root.Conway = { next };
  }
})(globalThis);
