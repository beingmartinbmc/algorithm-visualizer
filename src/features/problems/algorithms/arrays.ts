import { check, integer, numbers, pairs, row, type Problem, type Step } from './model';

export const arrays: Problem[] = [
  {
    id: 1, title: 'Two Sum', difficulty: 'Easy', tags: ['Array', 'Hash Table'],
    prompt: 'Given `nums` and a `target`, return two distinct indices whose values add up to the target. Return the first pair found scanning left to right, or an empty array if there is no pair.',
    examples: [{ input: { nums: [2,11,15,7], target: 9 }, output: [0,3], explanation: 'The values at indices 0 and 3 add up to 2 + 7 = 9.' }, { input: { nums: [3,3], target: 6 }, output: [0,1] }],
    constraints: '2–16 integers from −99 to 99. Target from −999 to 999.',
    hint: 'If you know one value, subtract it from the target. Have you seen the difference?',
    approach: 'Keep a map from each value to its latest index. Before storing a number, check whether its complement is in the map. This order prevents using one element twice and still finds pairs with equal values.',
    time: 'O(n)', space: 'O(n)', cost: 'Hash lookups take constant time on average. At most n keys are stored.',
    code: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need), i];
    seen.set(nums[i], i);
  }
  return [];
}`,
    trace({ nums, target }) {
      const a = numbers(nums, -99, 99, 2), t = integer(target);
      const seen = new Map<number, number>(), steps: Step[] = [];
      for (let i = 0; i < a.length; i++) {
        const need = t - a[i], j = seen.get(need);
        if (j === undefined) seen.set(a[i], i);
        steps.push({ line: j === undefined ? 6 : 5, title: j === undefined ? 'Store this index' : 'Found the complement',
          description: j === undefined ? `${t} − ${a[i]} = ${need}. No match yet, so remember ${a[i]} at index ${i}.` : `We saw ${need} at index ${j}. Together, ${need} + ${a[i]} = ${t}.`,
          stats: { Index: i, Value: a[i], Need: need, Target: t },
          rows: [row('Numbers', a, j === undefined ? [i] : [j, i]), row('Map · value → index', [...seen].map(([n, pos]) => n + ' → ' + pos))] });
        if (j !== undefined) return { steps, result: [j, i] };
      }
      return { steps, result: [] };
    },
  },
  {
    id: 217, title: 'Contains Duplicate', difficulty: 'Easy', tags: ['Hash Table', 'Array'],
    prompt: 'Does any integer appear at least twice in `nums`?',
    examples: [{ input: { nums: [4,2,1,2] }, output: true }, { input: { nums: [1,2,3] }, output: false }],
    constraints: '1–16 integers from −99 to 99.',
    hint: 'You only need to remember whether a number has appeared.',
    approach: 'Maintain a set of the distinct values processed so far. A successful membership check proves a repeat immediately. Reaching the end without a hit proves all values are distinct.',
    time: 'O(n)', space: 'O(n)', cost: 'Each value needs one average constant-time membership test and at most one insertion.',
    code: `function containsDuplicate(nums) {
  const seen = new Set();
  for (const x of nums) {
    if (seen.has(x)) return true;
    seen.add(x);
  }
  return false;
}`,
    trace({ nums }) {
      const a = numbers(nums), steps: Step[] = [], seen = new Set<number>();
      for (const [i, x] of a.entries()) {
        const hit = seen.has(x);
        seen.add(x);
        steps.push({ line: hit ? 4 : 5, title: hit ? 'Repeat found' : 'Remember a new value',
          description: hit ? `${x} is already in the set. Stop here.` : `This is the first ${x}. Add it to the set.`,
          rows: [row('Numbers', a, [i]), row('Seen', [...seen], [[...seen].indexOf(x)])], stats: { Index: i, Value: x, Distinct: seen.size } });
        if (hit) return { steps, result: true };
      }
      return { steps, result: false };
    },
  },
  {
    id: 121, title: 'Best Time to Buy and Sell Stock', difficulty: 'Easy', tags: ['Greedy', 'Array'],
    prompt: 'Each entry of `prices` is the price on one day. Buy once and sell on a later day. What is the largest profit? Return 0 if trading would lose money.',
    examples: [{ input: { prices: [7,1,5,3,6,4] }, output: 5, explanation: 'Buy for 1 and sell for 6.' }, { input: { prices: [6,4,3,2] }, output: 0 }],
    constraints: '1–16 prices from 0 to 99.',
    hint: 'For each possible sale day, which earlier purchase would be best?',
    approach: 'The cheapest price seen so far dominates every more expensive purchase. Compare today’s price to that minimum and keep the best difference. Starting at zero allows skipping the trade entirely.',
    time: 'O(n)', space: 'O(1)', cost: 'A single scan tracks the minimum and the best profit.',
    code: `function maxProfit(prices) {
  let low = Infinity, best = 0;
  for (const p of prices) {
    low = Math.min(low, p);
    best = Math.max(best, p - low);
  }
  return best;
}`,
    trace({ prices }) {
      const a = numbers(prices, 0), steps: Step[] = [];
      let buy = 0, best = 0;
      a.forEach((p, i) => {
        if (p < a[buy]) buy = i;
        const profit = p - a[buy];
        best = Math.max(best, profit);
        steps.push({ line: buy === i ? 4 : 5, title: buy === i ? 'Track the lowest price' : 'Consider selling today',
          description: buy === i ? `${p} is the lowest price so far. Look for a later sale.` : `Buying at ${a[buy]} and selling at ${p} would earn ${profit}.`,
          stats: { Minimum: a[buy], Today: p, Profit: profit, Best: best }, rows: [row('Daily prices', a, [buy, i], [buy, i])] });
      });
      return { steps, result: best };
    },
  },
  {
    id: 238, title: 'Product of Array Except Self', difficulty: 'Medium', tags: ['Prefix Sum', 'Array'],
    prompt: 'Return an array where entry `i` is the product of every number in `nums` except the one at index `i`. Do this without division.',
    examples: [{ input: { nums: [1,2,3,4] }, output: [24,12,8,6] }, { input: { nums: [-1,1,0,-3,3] }, output: [0,0,9,0,0] }],
    constraints: '2–9 integers from −5 to 5.',
    hint: 'Split the product into everything before the index and everything after it.',
    approach: 'Write the product strictly to the left of each index on the forward pass. Walk backward with a running product of values to the right. Multiplying the two excludes exactly the current element, even when the array contains zeros.',
    time: 'O(n)', space: 'O(1)', cost: 'Two linear passes reuse the output array. Only a running product is extra.',
    code: `function productExceptSelf(nums) {
  const out = [];
  let product = 1;
  for (const x of nums) {
    out.push(product);
    product *= x;
  }
  product = 1;
  for (let i = nums.length - 1; i >= 0; i--) {
    out[i] = (out[i] * product) || 0;
    product *= nums[i];
  }
  return out;
}`,
    trace({ nums }) {
      const a = numbers(nums, -5, 5, 2, 9), out: number[] = [], steps: Step[] = [];
      for (const forward of [true, false]) {
        let product = 1;
        for (let k = 0; k < a.length; k++) {
          const i = forward ? k : a.length - k - 1;
          if (forward) out.push(product);
          else out[i] = (out[i] * product) || 0;
          steps.push({ line: forward ? 5 : 10, title: forward ? 'Store the prefix' : 'Multiply by the suffix',
            description: forward ? `The values before ${i} multiply to ${product}. Store it before including ${a[i]}.` : `Multiply by ${product}, the product to the right of index ${i}.`,
            stats: { Index: i, Product: product, Entry: out[i] }, rows: [row('Numbers', a, [i]), row('Output', out, [i])] });
          product *= a[i];
        }
      }
      return { steps, result: out };
    },
  },
  {
    id: 560, title: 'Subarray Sum Equals K', difficulty: 'Medium', tags: ['Prefix Sum', 'Hash Table'],
    prompt: 'Count nonempty contiguous ranges of `nums` that sum to `k`. Values may be negative.',
    examples: [{ input: { nums: [1,1,1], k: 2 }, output: 2 }, { input: { nums: [1,-1,0], k: 0 }, output: 3 }],
    constraints: '1–16 integers from −99 to 99. k from −999 to 999.',
    hint: 'Two prefix sums that differ by k identify one matching subarray.',
    approach: 'Seed the map with one empty prefix of sum zero. For each running total, count earlier prefixes equal to total minus k. Add their frequency before recording this prefix so a zero target never counts an empty range.',
    time: 'O(n)', space: 'O(n)', cost: 'One average constant-time lookup per item and at most n + 1 different totals.',
    code: `function subarraySum(nums, k) {
  const freq = new Map([[0, 1]]);
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x;
    count += freq.get(sum - k) ?? 0;
    freq.set(sum, (freq.get(sum) ?? 0) + 1);
  }
  return count;
}`,
    trace({ nums, k }) {
      const a = numbers(nums), target = integer(k), steps: Step[] = [], freq = new Map([[0, 1]]);
      let sum = 0, count = 0;
      a.forEach((x, i) => {
        sum += x;
        const found = freq.get(sum - target) ?? 0;
        count += found;
        freq.set(sum, (freq.get(sum) ?? 0) + 1);
        steps.push({ line: 7, title: 'Count matching prefixes', description: `There were ${found} earlier prefixes with sum ${sum - target}. Add ${found} matches, then record ${sum}.`,
          stats: { Sum: sum, Need: sum - target, Matches: found, Count: count },
          rows: [row('Prefix', a, [i], [0, i]), row('Sum → frequency', [...freq].map(([s, f]) => s + ' → ' + f))] });
      });
      return { steps, result: count };
    },
  },
  {
    id: 55, title: 'Jump Game', difficulty: 'Medium', tags: ['Greedy', 'Array'],
    prompt: 'Starting at index 0, each value in `nums` gives the farthest you may jump forward from that position. Can you reach the final index?',
    examples: [{ input: { nums: [2,3,1,1,4] }, output: true }, { input: { nums: [3,2,1,0,4] }, output: false }],
    constraints: '1–16 jump lengths from 0 to 99.',
    hint: 'Keep just the farthest reachable index.',
    approach: 'Every index up to the current frontier is reachable because jumps may be shorter than the maximum. Each reachable position can extend the frontier. If the next position lies beyond it, nothing earlier can bridge the gap.',
    time: 'O(n)', space: 'O(1)', cost: 'Track one frontier and visit each position at most once.',
    code: `function canJump(nums) {
  let reach = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false;
    reach = Math.max(reach, i + nums[i]);
    if (reach >= nums.length - 1) return true;
  }
}`,
    trace({ nums }) {
      const a = numbers(nums, 0), steps: Step[] = [];
      let reach = 0;
      for (const [i, n] of a.entries()) {
        const gap = i > reach;
        if (!gap) reach = Math.max(reach, i + n);
        steps.push({ line: gap ? 4 : 5, title: gap ? 'Unreachable index' : 'Update the frontier',
          description: gap ? `No previous jump reaches index ${i}.` : `From ${i} you can jump up to ${n} places. The farthest reach is now ${reach}.`,
          stats: { Index: i, Jump: n, Reach: reach }, rows: [row('Reachable range', a, [i], [0, reach])] });
        if (gap || reach >= a.length - 1) break;
      }
      return { steps, result: reach >= a.length - 1 };
    },
  },
  {
    id: 56, title: 'Merge Intervals', difficulty: 'Medium', tags: ['Intervals', 'Sorting'],
    prompt: 'Combine all overlapping closed intervals. Return the disjoint intervals in increasing order. Touching endpoints count as an overlap.',
    examples: [{ input: { intervals: [[1,3],[2,6],[8,10],[15,18]] }, output: [[1,6],[8,10],[15,18]] }, { input: { intervals: [[4,5],[1,4]] }, output: [[1,5]] }],
    constraints: '1–12 pairs of integers from −99 to 99, with start ≤ end.',
    hint: 'Sort by start. Which existing interval can the next one still overlap?',
    approach: 'After sorting, only the last merged range might touch the incoming one. Extend its end if they intersect. Otherwise all future ranges also start after this gap, so start a new group.',
    time: 'O(n log n)', space: 'O(n)', cost: 'Sorting a copy dominates the time. The sorted list and merged ranges each take linear space.',
    code: `function merge(intervals) {
  const out = [];
  for (const [start, end] of [...intervals].sort((a,b) => a[0]-b[0])) {
    const last = out.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else out.push([start, end]);
  }
  return out;
}`,
    trace({ intervals }) {
      const sorted = pairs(intervals, -99, 99).sort((a, b) => a[0] - b[0]);
      const steps: Step[] = [], out: number[][] = [];
      const format = (pair: number[]) => '[' + pair.join(', ') + ']';
      sorted.forEach(([start, end], i) => {
        check(start <= end, 'Each start must be at most its end.');
        const last = out.at(-1), overlap = last && start <= last[1];
        if (overlap) last[1] = Math.max(last[1], end);
        else out.push([start, end]);
        steps.push({ line: overlap ? 5 : 6, title: overlap ? 'Merge overlapping intervals' : 'Start a new interval',
          description: overlap ? `The ranges touch or overlap. Keep the larger end, ${last[1]}.` : `No previous range contains ${start}. Append [${start}, ${end}].`,
          stats: { Start: start, End: end, Groups: out.length },
          rows: [row('Sorted intervals', sorted.map(format), [i]), row('Merged', out.map(format), [out.length - 1])] });
      });
      return { steps, result: out };
    },
  },
];
