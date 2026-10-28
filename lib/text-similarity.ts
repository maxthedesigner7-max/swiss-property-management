/**
 * True when two texts are the same apart from case/whitespace, or their edit
 * distance is at most `maxDistanceRatio` of the longer text's length.
 */
export function isNearIdenticalText(a: string, b: string, maxDistanceRatio = 0.2) {
  const left = a.trim().toLowerCase().replace(/\s+/g, " ");
  const right = b.trim().toLowerCase().replace(/\s+/g, " ");
  if (left === right) {
    return true;
  }
  if (left === "" || right === "") {
    return false;
  }
  const longerLength = Math.max(left.length, right.length);
  return levenshteinDistance(left, right) / longerLength <= maxDistanceRatio;
}

function levenshteinDistance(a: string, b: string): number {
  const aLength = a.length;
  const bLength = b.length;
  if (aLength === 0) {
    return bLength;
  }
  if (bLength === 0) {
    return aLength;
  }
  let previousRow = Array.from({ length: bLength + 1 }, (_, index) => index);
  let currentRow = Array(bLength + 1).fill(0);
  for (let i = 1; i <= aLength; i++) {
    currentRow[0] = i;
    for (let j = 1; j <= bLength; j++) {
      currentRow[j] =
        a[i - 1] === b[j - 1]
          ? previousRow[j - 1]
          : 1 + Math.min(previousRow[j - 1], previousRow[j], currentRow[j - 1]);
    }
    [previousRow, currentRow] = [currentRow, previousRow];
  }
  return previousRow[bLength];
}
