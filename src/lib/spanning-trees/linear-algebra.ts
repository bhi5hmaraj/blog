/** A dense square matrix, as an array of rows. */
export type Matrix = number[][];

const PIVOT_TOLERANCE = 1e-12;

export function identityMatrix(size: number): Matrix {
  return Array.from({ length: size }, (_, row) => Array.from({ length: size }, (_, column) => (row === column ? 1 : 0)));
}

/** The matrix without one row and the column with the same index. */
export function withoutRowAndColumn(matrix: Matrix, index: number): Matrix {
  return matrix.filter((_, row) => row !== index).map((cells) => cells.filter((_, column) => column !== index));
}

/** The determinant, by Gaussian elimination with partial pivoting. */
export function determinant(matrix: Matrix): number {
  const rows = matrix.map((row) => row.slice());
  const size = rows.length;
  let result = 1;
  for (let column = 0; column < size; column++) {
    const pivotRow = largestPivotRow(rows, column);
    if (Math.abs(rows[pivotRow][column]) < PIVOT_TOLERANCE) return 0;
    if (pivotRow !== column) {
      [rows[pivotRow], rows[column]] = [rows[column], rows[pivotRow]];
      result = -result;
    }
    result *= rows[column][column];
    for (let row = column + 1; row < size; row++) {
      const factor = rows[row][column] / rows[column][column];
      for (let k = column; k < size; k++) rows[row][k] -= factor * rows[column][k];
    }
  }
  return result;
}

/** The inverse, by Gauss–Jordan elimination. Throws if the matrix is singular. */
export function inverse(matrix: Matrix): Matrix {
  const size = matrix.length;
  const identity = identityMatrix(size);
  const rows = matrix.map((row, index) => [...row, ...identity[index]]);
  for (let column = 0; column < size; column++) {
    const pivotRow = largestPivotRow(rows, column);
    if (Math.abs(rows[pivotRow][column]) < PIVOT_TOLERANCE) throw new Error("Matrix is singular");
    [rows[pivotRow], rows[column]] = [rows[column], rows[pivotRow]];
    const pivot = rows[column][column];
    for (let k = 0; k < 2 * size; k++) rows[column][k] /= pivot;
    for (let row = 0; row < size; row++) {
      if (row === column) continue;
      const factor = rows[row][column];
      for (let k = 0; k < 2 * size; k++) rows[row][k] -= factor * rows[column][k];
    }
  }
  return rows.map((row) => row.slice(size));
}

function largestPivotRow(rows: Matrix, column: number): number {
  let best = column;
  for (let row = column + 1; row < rows.length; row++)
    if (Math.abs(rows[row][column]) > Math.abs(rows[best][column])) best = row;
  return best;
}
