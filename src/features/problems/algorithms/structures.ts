import { check, numbers, row, type Problem, type Step } from './model';

export const structures: Problem[] = [
  {
    id: 20, title: 'Valid Parentheses', difficulty: 'Easy', tags: ['Stack', 'String'],
    prompt: 'Decide whether the brackets in `s` close in the correct order and match by type. Every opening bracket needs a partner.',
    examples: [{ input: { s: '([]){}' }, output: true }, { input: { s: '([)]' }, output: false, explanation: 'The square bracket must close before the outer parenthesis.' }],
    constraints: '1–20 characters from ()[]{}.',
    hint: 'The most recent unmatched opener must close first.',
    approach: 'For each opener, push the closer you expect. Each actual closer must match the top of the stack. A mismatch or a leftover expectation means the string is invalid.',
    time: 'O(n)', space: 'O(n)', cost: 'Push or pop once per character. All characters may be openers.',
    code: `function isValid(s) {
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const stack = [];
  for (const c of s) {
    if (pairs[c]) stack.push(pairs[c]);
    else if (stack.pop() !== c) return false;
  }
  return stack.length === 0;
}`,
    trace({ s }) {
      if (typeof s !== 'string' || !s.length || s.length > 20 || [...s].some(c => !'()[]{}'.includes(c))) throw new Error('Use 1–20 brackets only.');
      const pairs: Record<string,string> = { '(': ')', '[': ']', '{': '}' };
      const stack: string[] = [], steps: Step[] = [];
      for (const [i, c] of [...s].entries()) {
        const opener = pairs[c];
        const expected = opener ? undefined : stack.pop();
        const mismatch = !opener && c !== expected;
        if (opener) stack.push(opener);
        steps.push({ line: opener ? 5 : 6, title: opener ? 'Push the expected closer' : mismatch ? 'Unexpected closer' : 'Close a pair',
          description: opener ? `The next closer must be ${opener} unless another pair opens.` : mismatch ? `Read ${c} but expected ${expected ?? 'no closing bracket'}.` : `${c} matches the top. Remove it from the stack.`,
          stats: { Index: i, Read: c, Depth: stack.length }, rows: [row('Brackets', [...s], [i]), row('Expected closers · top at right', stack, [stack.length - 1])] });
        if (mismatch) return { steps, result: false };
      }
      steps.push({ ...steps[steps.length - 1], line: 8, title: 'Check the stack', description: stack.length ? 'Some openings still need a closing bracket.' : 'The stack is empty. All pairs matched.' });
      return { steps, result: stack.length === 0 };
    },
  },
  {
    id: 739, title: 'Daily Temperatures', difficulty: 'Medium', tags: ['Monotonic Stack', 'Array'],
    prompt: 'For each day in `temperatures`, find the number of days until a strictly warmer day. Write 0 if no such day exists.',
    examples: [{ input: { temperatures: [73,74,75,71,69,72,76,73] }, output: [1,1,4,2,1,1,0,0] }, { input: { temperatures: [70,70,72] }, output: [2,1,0] }],
    constraints: '1–16 integers from −99 to 120.',
    hint: 'Store the indices of days still waiting for a warmer temperature.',
    approach: 'Keep unresolved days in nonincreasing temperature order. A warmer day resolves each cooler day at the top, and the distance between indices is the wait. A blocked top means every earlier entry is at least as warm, so stop popping.',
    time: 'O(n)', space: 'O(n)', cost: 'Every day is pushed once and popped at most once. All days can remain unresolved.',
    code: `function dailyTemperatures(temperatures) {
  const wait = temperatures.map(() => 0), stack = [];
  for (const [i, t] of temperatures.entries()) {
    while (stack.length && temperatures[stack.at(-1)] < t) {
      const j = stack.pop();
      wait[j] = i - j;
    }
    stack.push(i);
  }
  return wait;
}`,
    trace({ temperatures }) {
      const a = numbers(temperatures, -99, 120), stack: number[] = [], wait = a.map(() => 0), steps: Step[] = [];
      a.forEach((t, i) => {
        const resolved: number[] = [];
        while (stack.length && a[stack[stack.length - 1]] < t) {
          const j = stack.pop()!;
          wait[j] = i - j;
          resolved.push(j);
        }
        stack.push(i);
        steps.push({ line: 8, title: resolved.length ? 'Resolve cooler days' : 'Add an unresolved day',
          description: resolved.length ? `Day ${i} is the first warmer day for indices ${resolved.join(', ')}. Record each distance and push ${i}.` : `No waiting day is cooler than ${t}. Push index ${i}.`,
          stats: { Day: i, Temperature: t, Waiting: stack.length },
          rows: [row('Temperatures', a, [i]), row('Unresolved indices', stack), row('Days to wait', wait, resolved)] });
      });
      return { steps, result: wait };
    },
  },
  {
    id: 78, title: 'Subsets', difficulty: 'Medium', tags: ['Backtracking', 'Recursion'],
    prompt: 'Generate every subset of the distinct values in `nums`, including the empty set. A value may be used at most once in each subset.',
    examples: [{ input: { nums: [1,2,3] }, output: [[],[1],[1,2],[1,2,3],[1,3],[2],[2,3],[3]] }, { input: { nums: [0] }, output: [[],[0]] }],
    constraints: '1–5 distinct integers from −99 to 99.',
    hint: 'After choosing index i, only choose later indices.',
    approach: 'At each call, save a copy of the current path. Try each remaining number, recurse on the suffix, and undo the choice before the next branch. Each subset has exactly one increasing sequence of indices, so no duplicate path is possible.',
    time: 'O(n × 2ⁿ)', space: 'O(n)', cost: 'Copying the subsets takes exponential time. Excluding output, recursion and the current path need at most n entries.',
    code: `function subsets(nums) {
  const out = [], path = [];
  function visit(start) {
    out.push([...path]);
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]);
      visit(i + 1);
      path.pop();
    }
  }
  visit(0);
  return out;
}`,
    trace({ nums }) {
      const a = numbers(nums, -99, 99, 1, 5);
      check(new Set(a).size === a.length, 'Each number must be distinct.');
      const out: number[][] = [], path: number[] = [], steps: Step[] = [];
      function snapshot(back: boolean) {
        steps.push({ line: back ? 8 : 4, title: back ? 'Backtrack' : 'Record a subset',
          description: back ? 'Undo the last choice to try another branch.' : `Save [${path.join(', ')}]. Extend it using only later indices.`,
          stats: { Depth: path.length, Saved: out.length }, rows: [row('Choices', a, path.map(x => a.indexOf(x))), row('Current path', path), row('Latest subsets', out.slice(-4).map(set => '[' + set.join(', ') + ']'))] });
      }
      function visit(start: number) {
        out.push([...path]);
        snapshot(false);
        for (let i = start; i < a.length; i++) {
          path.push(a[i]);
          visit(i + 1);
          path.pop();
          snapshot(true);
        }
      }
      visit(0);
      return { steps, result: out };
    },
  },
  {
    id: 136, title: 'Single Number', difficulty: 'Easy', tags: ['Bit Manipulation', 'Array'],
    prompt: 'Exactly one value occurs once in `nums`. Every other value occurs twice. Find the unpaired value using constant extra space.',
    examples: [{ input: { nums: [4,1,2,1,2] }, output: 4 }, { input: { nums: [0,8,8] }, output: 0 }],
    constraints: '1–15 integers from 0 to 99, with one singleton and all other values paired.',
    hint: 'Which bitwise operation cancels equal values?',
    approach: 'XOR is associative and commutative. Equal numbers XOR to zero and zero leaves any number unchanged. XORing the entire array cancels every pair regardless of order.',
    time: 'O(n)', space: 'O(1)', cost: 'A single fixed-width accumulator visits every integer.',
    code: `function singleNumber(nums) {
  let value = 0;
  for (const x of nums) {
    value ^= x;
  }
  return value;
}`,
    trace({ nums }) {
      const a = numbers(nums, 0, 99, 1, 15), steps: Step[] = [];
      const counts = [...new Set(a)].map(x => a.filter(n => x === n).length);
      check(counts.filter(n => n === 1).length === 1 && counts.every(n => n <= 2), 'Use one singleton and pairs of other values.');
      const bits = (v: number) => [...v.toString(2).padStart(7, '0')];
      let result = 0;
      a.forEach((x, i) => {
        const before = result;
        result ^= x;
        steps.push({ line: 4, title: 'Apply bitwise XOR', description: `${before} XOR ${x} gives ${result}. Only positions with different bits become 1.`,
          stats: { Before: before, Value: x, Result: result },
          rows: [row('Numbers', a, [i]), row('Accumulator (binary)', bits(result), bits(x).flatMap((bit, j) => bit === '1' ? [j] : []))] });
      });
      return { steps, result };
    },
  },
];
