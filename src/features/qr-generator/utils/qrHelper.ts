/**
 * Deterministically generates a mock binary matrix representing a QR code
 * based on a string seed value.
 */
export function generateMockQRMatrix(seed: string, size = 15): boolean[][] {
  const matrix: boolean[][] = [];
  let seedHash = 0;
  for (let i = 0; i < seed.length; i++) {
    seedHash = seed.charCodeAt(i) + ((seedHash << 5) - seedHash);
  }

  for (let r = 0; r < size; r++) {
    const row: boolean[] = [];
    for (let c = 0; c < size; c++) {
      // Create classic QR positioning squares at corners
      const isTopLeftCorner = r < 5 && c < 5;
      const isTopRightCorner = r < 5 && c >= size - 5;
      const isBottomLeftCorner = r >= size - 5 && c < 5;

      if (isTopLeftCorner || isTopRightCorner || isBottomLeftCorner) {
        // Draw the outline square and central dot
        const border = (r === 0 || r === 4 || c === 0 || c === 4) && isTopLeftCorner ||
                       (r === 0 || r === 4 || c === size - 5 || c === size - 1) && isTopRightCorner ||
                       (r === size - 5 || r === size - 1 || c === 0 || c === 4) && isBottomLeftCorner;

        const center = (r === 2 && c === 2) || 
                       (r === 2 && c === size - 3) || 
                       (r === size - 3 && c === 2);

        row.push(border || center);
      } else {
        // Deterministic noise based on coordinates and input string
        const hash = Math.sin(seedHash + r * 11 + c * 31) * 10000;
        row.push((hash - Math.floor(hash)) > 0.45);
      }
    }
    matrix.push(row);
  }
  return matrix;
}