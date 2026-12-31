/**
 * Paragraph/line-level diff used by the polish preview.
 * Lines are split on "\n" and joined back with "\n", so an accepted diff
 * round-trips every untouched character exactly.
 */

/**
 * @param {string[]} a
 * @param {string[]} b
 * @returns {Array<{type: 'equal'|'delete'|'insert', value: string}>}
 */
export function myersDiff(a, b) {
  const n = a.length;
  const m = b.length;
  if (n === 0) return b.map(value => ({ type: 'insert', value }));
  if (m === 0) return a.map(value => ({ type: 'delete', value }));

  const max = n + m;
  const v = new Map([[1, 0]]);
  const trace = [];
  let found = false;

  for (let d = 0; d <= max; d++) {
    trace.push(new Map(v));
    for (let k = -d; k <= d; k += 2) {
      let x;
      if (k === -d || (k !== d && (v.get(k - 1) ?? -Infinity) < (v.get(k + 1) ?? -Infinity))) {
        x = v.get(k + 1) ?? 0;
      } else {
        x = (v.get(k - 1) ?? 0) + 1;
      }
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x++;
        y++;
      }
      v.set(k, x);
      if (x >= n && y >= m) {
        found = true;
        break;
      }
    }
    if (found) break;
  }

  const ops = [];
  let x = n;
  let y = m;
  for (let d = trace.length - 1; d >= 0; d--) {
    const previous = trace[d];
    const k = x - y;
    let previousK;
    if (k === -d || (k !== d && (previous.get(k - 1) ?? -Infinity) < (previous.get(k + 1) ?? -Infinity))) {
      previousK = k + 1;
    } else {
      previousK = k - 1;
    }
    const previousX = previous.get(previousK) ?? 0;
    const previousY = previousX - previousK;

    while (x > previousX && y > previousY) {
      ops.push({ type: 'equal', value: a[x - 1] });
      x--;
      y--;
    }
    if (d === 0) break;
    if (x === previousX) {
      ops.push({ type: 'insert', value: b[y - 1] });
      y--;
    } else {
      ops.push({ type: 'delete', value: a[x - 1] });
      x--;
    }
  }
  return ops.reverse();
}

/**
 * Split a selection into display/acceptance segments. An unchanged run is one
 * equal segment. Every run of changes between equal runs becomes one hunk,
 * typed as insert, delete, or modify.
 *
 * @param {string} original
 * @param {string} revised
 */
export function buildDiffSegments(original, revised) {
  const ops = myersDiff(original.split('\n'), revised.split('\n'));
  const segments = [];
  let hunk = null;
  let hunkIndex = 0;

  const flushHunk = () => {
    if (!hunk) return;
    const originalLines = hunk.originalLines;
    const revisedLines = hunk.revisedLines;
    const type = originalLines.length === 0 ? 'insert' : revisedLines.length === 0 ? 'delete' : 'modify';
    segments.push({
      type,
      id: `h${hunkIndex++}`,
      originalLines,
      revisedLines,
    });
    hunk = null;
  };

  for (const op of ops) {
    if (op.type === 'equal') {
      flushHunk();
      const last = segments[segments.length - 1];
      if (last && last.type === 'equal') last.lines.push(op.value);
      else segments.push({ type: 'equal', lines: [op.value] });
    } else {
      if (!hunk) hunk = { originalLines: [], revisedLines: [] };
      if (op.type === 'delete') hunk.originalLines.push(op.value);
      else hunk.revisedLines.push(op.value);
    }
  }
  flushHunk();
  return segments;
}

export function hunksOf(segments) {
  return segments.filter(segment => segment.type !== 'equal');
}

/**
 * Rebuild the selected range from the original and a decision map.
 * Undecided hunks keep the original wording.
 *
 * @param {ReturnType<typeof buildDiffSegments>} segments
 * @param {Record<string, 'accept'|'reject'>} decisions
 */
export function composeSelection(segments, decisions) {
  const lines = [];
  for (const segment of segments) {
    if (segment.type === 'equal') {
      lines.push(...segment.lines);
      continue;
    }
    const accepted = decisions[segment.id] === 'accept';
    if (segment.type === 'insert') {
      if (accepted) lines.push(...segment.revisedLines);
    } else if (segment.type === 'delete') {
      if (!accepted) lines.push(...segment.originalLines);
    } else if (accepted) {
      lines.push(...segment.revisedLines);
    } else {
      lines.push(...segment.originalLines);
    }
  }
  return lines.join('\n');
}

/**
 * Guard against a polish result that expands far beyond the selected wording.
 * Polish may add sensory/action/psychological/environment details, so the
 * threshold is deliberately generous; it only rejects an obvious runaway
 * rewrite before the user sees it.
 */
export function polishLooksFaithful(original, revised) {
  const normalizedOriginal = original.replace(/\s+/g, '');
  const normalizedRevised = revised.replace(/\s+/g, '');
  if (!normalizedOriginal) return false;
  if (!normalizedRevised) return false;
  if (normalizedRevised.length > normalizedOriginal.length * 3 + 300) return false;
  return true;
}
