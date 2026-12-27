import { check, integer, numbers, row, word, type Problem, type Step } from './model';

export const search: Problem[] = [
  {
    id: 28, title: 'Find the Index of the First Occurrence in a String', difficulty: 'Easy', tags: ['String', 'KMP'],
    prompt: 'Find the first index where `pattern` occurs in `text` as a contiguous substring. Return −1 if there is no match.',
    examples: [{ input: { text: 'abababca', pattern: 'ababc' }, output: 2 }, { input: { text: 'banana', pattern: 'apple' }, output: -1 }],
    constraints: '1–20 lowercase letters in the text and 1–10 in the pattern.',
    hint: 'After a mismatch, part of the matched suffix can still be a prefix of the pattern.',
    approach: 'Knuth–Morris–Pratt (KMP) first computes the longest proper prefix that is also a suffix at each pattern position. When a mismatch occurs after j matches, the table tells us how many letters we can reuse. Retry the current character with that shorter prefix. The text cursor never backs up.',
    time: 'O(n + m)', space: 'O(m)', cost: 'Every fallback reduces a match count that took earlier advances to build. Store one entry for each of m pattern letters.',
    code: `function find(text, pattern) {
  const prefix = Array(pattern.length).fill(0);
  for (let i = 1, j = 0; i < pattern.length; i++) {
    while (j && pattern[i] !== pattern[j]) j = prefix[j-1];
    if (pattern[i] === pattern[j]) j++;
    prefix[i] = j;
  }
  for (let i = 0, j = 0; i < text.length; i++) {
    while (j && text[i] !== pattern[j]) j = prefix[j-1];
    if (text[i] === pattern[j]) j++;
    if (j === pattern.length) return i - j + 1;
  }
  return -1;
}`,
    trace({ text, pattern }) {
      const s = word(text), p = word(pattern, 10), steps: Step[] = [];
      const prefix = Array<number>(p.length).fill(0);
      for (let i = 1, j = 0; i < p.length; i++) {
        while (j && p[i] !== p[j]) j = prefix[j - 1];
        if (p[i] === p[j]) j++;
        prefix[i] = j;
        steps.push({ line: 6, title: 'Build the prefix table', description: `The longest proper prefix of “${p.slice(0, i + 1)}” that is also a suffix has length ${j}.`,
          stats: { Index: i, Length: j }, rows: [row('Pattern', [...p], [i]), row('Prefix lengths', prefix.slice(0, i + 1), [i])] });
      }
      for (let i = 0, j = 0; i < s.length; i++) {
        const previous = j;
        while (j && s[i] !== p[j]) j = prefix[j - 1];
        const reused = j;
        if (s[i] === p[j]) j++;
        const hit = j === p.length;
        steps.push({ line: hit ? 11 : 10, title: hit ? 'Match found' : previous > reused ? 'Reuse a prefix' : 'Compare letters',
          description: `${previous > reused ? `Fall back from ${previous} to ${reused} matches. ` : ''}After reading “${s[i]}”, ${j} leading letters match.`,
          stats: { Index: i, Matched: j, Needed: p.length }, rows: [row('Text', [...s], [i], [i - j + 1, i]), row('Pattern', [...p], [], [0, j - 1]), row('Prefix lengths', prefix)] });
        if (hit) return { steps, result: i - j + 1 };
      }
      return { steps, result: -1 };
    },
  },
  {
    id: 215, title: 'Kth Largest Element in an Array', difficulty: 'Medium', tags: ['Quickselect', 'Partitioning'],
    prompt: 'Find the kth largest entry in `nums`, counting duplicates separately. Avoid fully sorting the array.',
    examples: [{ input: { nums: [3,2,1,5,6,4], k: 2 }, output: 5 }, { input: { nums: [2,2,1], k: 2 }, output: 2 }],
    constraints: '1–16 integers from −99 to 99. k ranges from 1 to the array length.',
    hint: 'After partitioning, the pivot is at its final sorted index. Which side can you ignore?',
    approach: 'The kth largest element has ascending index n − k. Partition around the rightmost pivot, moving smaller items to the left. If the pivot reaches the desired index, stop. Otherwise keep only the side containing the target index.',
    time: 'O(n) avg.', space: 'O(1)', cost: 'On randomly ordered distinct inputs partitions shrink geometrically on average. Repeated extreme pivots can cost O(n²). The iterative solution mutates its input.',
    code: `function kthLargest(nums, k) {
  const goal = nums.length - k;
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    let p = l;
    for (let i = l; i < r; i++) {
      if (nums[i] < nums[r]) {
        [nums[p], nums[i]] = [nums[i], nums[p]];
        p++;
      }
    }
    [nums[p], nums[r]] = [nums[r], nums[p]];
    if (p === goal) return nums[p];
    if (p < goal) l = p + 1;
    else r = p - 1;
  }
}`,
    trace({ nums, k }) {
      const a = numbers(nums), goal = a.length - integer(k, 1, a.length), steps: Step[] = [];
      let l = 0, r = a.length - 1;
      while (l <= r) {
        let p = l;
        for (let i = l; i < r; i++) {
          if (a[i] < a[r]) {
            [a[p], a[i]] = [a[i], a[p]];
            p++;
          }
        }
        [a[p], a[r]] = [a[r], a[p]];
        steps.push({ line: p === goal ? 13 : p < goal ? 14 : 15, title: 'Place the pivot',
          description: `${a[p]} belongs at index ${p}. ${p === goal ? 'This is the target index.' : 'Keep only the ' + (p < goal ? 'right' : 'left') + ' partition.'}`,
          stats: { Pivot: a[p], Position: p, Target: goal }, rows: [row('Partitioned array', a, [p], [l, r])] });
        if (p === goal) break;
        if (p < goal) l = p + 1;
        else r = p - 1;
      }
      return { steps, result: a[goal] };
    },
  },
  {
    id: 76, title: 'Minimum Window Substring', difficulty: 'Hard', tags: ['Sliding Window', 'String', 'Hash Table'],
    prompt: 'Return the shortest substring of `s` that contains every character of `t`, including duplicate occurrences. Prefer the first window in a tie. Return an empty string if none exists.',
    examples: [{ input: { s: 'adobecodebanc', t: 'abc' }, output: 'banc' }, { input: { s: 'a', t: 'aa' }, output: '' }],
    constraints: '1–20 lowercase letters in each string.',
    hint: 'Count missing letters, allowing extra copies to make the needed count negative.',
    approach: 'Grow the window until the missing count reaches zero. Shrink from the left as long as it stays valid. Each time a required occurrence leaves, the window must grow again. Update the shortest valid interval before each removal.',
    time: 'O(n + m)', space: 'O(k)', cost: 'Each cursor advances at most n times after counting m letters. Store k distinct character counts, excluding the returned string.',
    code: `function minWindow(s, t) {
  const need = new Map();
  for (const c of t) need.set(c, (need.get(c) ?? 0) + 1);
  let l = 0, missing = t.length, start = 0, size = Infinity;
  for (let r = 0; r < s.length; r++) {
    const c = s[r];
    if (need.get(c) > 0) missing--;
    need.set(c, (need.get(c) ?? 0) - 1);
    while (!missing) {
      if (r - l + 1 < size) {
        start = l;
        size = r - l + 1;
      }
      const x = s[l++];
      need.set(x, need.get(x) + 1);
      if (need.get(x) > 0) missing++;
    }
  }
  return size === Infinity ? '' : s.slice(start, start + size);
}`,
    trace({ s, t }) {
      const a = word(s), b = word(t), steps: Step[] = [], need = new Map<string, number>();
      for (const c of b) need.set(c, (need.get(c) ?? 0) + 1);
      let l = 0, missing = b.length, best = '';
      for (let r = 0; r < a.length; r++) {
        const c = a[r];
        if ((need.get(c) ?? 0) > 0) missing--;
        need.set(c, (need.get(c) ?? 0) - 1);
        while (l <= r) {
          if (!missing && (!best || r - l + 1 < best.length)) best = a.slice(l, r + 1);
          steps.push({ line: missing ? 9 : 14, title: missing ? 'Expand the window' : 'Try a shorter window',
            description: missing ? `Still missing ${missing} letters from “${b}”.` : `This range covers “${b}”. Best so far is “${best}”. Remove “${a[l]}” from the left.`,
            stats: { Left: l, Right: r, Missing: missing, Shortest: best.length || '–' }, rows: [row('Current window', [...a], [l,r], [l,r]), row('Required letters', [...b])] });
          if (missing) break;
          const x = a[l++];
          need.set(x, need.get(x)! + 1);
          if (need.get(x)! > 0) missing++;
        }
      }
      return { steps, result: best };
    },
  },
  {
    id: 104, title: 'Maximum Depth of Binary Tree', difficulty: 'Easy', tags: ['Binary Tree', 'DFS', 'Recursion'],
    prompt: 'Return the number of nodes on the longest path from the root to a leaf. In this array representation the children of index i are at 2i + 1 and 2i + 2. Use null for missing nodes.',
    examples: [{ input: { tree: [3,9,20,null,null,15,7] }, output: 3 }, { input: { tree: [1,null,2] }, output: 2 }],
    constraints: '1–15 entries. The root must exist. Use integers from −99 to 99 or null, with no children under missing parents.',
    hint: 'An empty subtree has depth zero. How much does its parent add?',
    approach: 'Use postorder recursion. Ask both children for their subtree depths. Every root-to-leaf path goes through one child, so the answer is one plus the larger child depth. The base case for a missing child is zero.',
    time: 'O(n)', space: 'O(h)', cost: 'Visit n nodes once. At most h calls are active along a path of height h.',
    code: `function maxDepth(tree, i = 0) {
  if (tree[i] == null) return 0;
  const left = maxDepth(tree, 2*i + 1);
  const right = maxDepth(tree, 2*i + 2);
  return 1 + Math.max(left, right);
}`,
    trace({ tree }) {
      if (!Array.isArray(tree) || !tree.length || tree.length > 15 || tree[0] == null) throw new Error('Use 1–15 nodes with a root.');
      const nodes = tree.map((v, i) => {
        if (v === null) return '·';
        check(!i || tree[Math.floor((i - 1) / 2)] !== null, 'A missing parent cannot have children.');
        return integer(v, -99, 99);
      });
      const steps: Step[] = [], levels = Math.floor(Math.log2(nodes.length)) + 1;
      function visit(i: number): number {
        if (i >= nodes.length || nodes[i] === '·') return 0;
        const left = visit(2*i + 1), right = visit(2*i + 2);
        const depth = 1 + Math.max(left, right);
        steps.push({ line: 5, title: `Return from node ${nodes[i]}`, description: `The child depths are ${left} and ${right}. Counting this node gives depth ${depth}.`,
          stats: { Left: left, Right: right, Depth: depth },
          rows: Array.from({ length: levels }, (_, level) => {
            const start = 2 ** level - 1;
            return row('Level ' + (level + 1), nodes.slice(start, start * 2 + 1), [i - start]);
          }) });
        return depth;
      }
      const result = visit(0);
      return { steps, result };
    },
  },
];
