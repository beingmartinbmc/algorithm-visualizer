import { integer, numbers, row, word, type Problem, type Step } from './model';

export const dynamic: Problem[] = [
  {
    id: 53, title: 'Maximum Subarray', difficulty: 'Medium', tags: ['Dynamic Programming', 'Kadane’s Algorithm'],
    prompt: 'Find the largest sum of any nonempty contiguous section of `nums`.',
    examples: [{ input: { nums: [-2,1,-3,4,-1,2,1,-5,4] }, output: 6, explanation: 'The winning section is [4, −1, 2, 1].' }, { input: { nums: [-4,-2,-5] }, output: -2 }],
    constraints: '1–16 integers from −99 to 99.',
    hint: 'Does extending a negative running sum ever help?',
    approach: 'Kadane’s algorithm keeps the best sum ending exactly at the current index. Either extend the previous section or start over here. Taking the largest of these ending sums finds the global optimum. Start the best at negative infinity to handle all-negative arrays.',
    time: 'O(n)', space: 'O(1)', cost: 'One recurrence per value and two running totals.',
    code: `function maxSubArray(nums) {
  let sum = 0, best = -Infinity;
  for (const x of nums) {
    sum = Math.max(x, sum + x);
    best = Math.max(best, sum);
  }
  return best;
}`,
    trace({ nums }) {
      const a = numbers(nums), steps: Step[] = [];
      let start = 0, sum = 0, best = -Infinity;
      a.forEach((x, i) => {
        if (sum < 0) start = i;
        sum = Math.max(x, sum + x);
        best = Math.max(best, sum);
        steps.push({ line: 5, title: i === start ? 'Start a new section' : 'Extend the section',
          description: `The best sum ending at index ${i} is ${sum}. The largest sum anywhere so far is ${best}.`,
          stats: { Start: start, End: i, Sum: sum, Best: best }, rows: [row('Current section', a, [i], [start, i])] });
      });
      return { steps, result: best };
    },
  },
  {
    id: 70, title: 'Climbing Stairs', difficulty: 'Easy', tags: ['Dynamic Programming', 'Fibonacci'],
    prompt: 'You can take one or two stairs at a time. How many different sequences of moves reach stair `n` from the ground?',
    examples: [{ input: { n: 6 }, output: 13 }, { input: { n: 3 }, output: 3, explanation: 'Take 1 + 1 + 1, 1 + 2 or 2 + 1.' }],
    constraints: 'An integer from 1 to 16.',
    hint: 'Look at the last move. There are two possible starting points for it.',
    approach: 'There is one way to stay on the ground and one way to reach stair 1. Every path to stair i ends with a move from i − 1 or i − 2. These cases do not overlap, so add their counts.',
    time: 'O(n)', space: 'O(1)', cost: 'Store just the two previous counts. The chart retains earlier counts for illustration.',
    code: `function climbStairs(n) {
  let a = 1, b = 1;
  for (let i = 2; i <= n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
}`,
    trace({ n }) {
      const goal = integer(n, 1, 16), ways = [1, 1];
      const steps: Step[] = [{ line: 2, title: 'Set the base cases', description: 'Count one empty path to stair 0 and one single step to stair 1.',
        stats: { Stair: 1, Ways: 1 }, rows: [row('Ways to each stair', ways, [0,1])] }];
      for (let i = 2; i <= goal; i++) {
        ways.push(ways[i - 1] + ways[i - 2]);
        steps.push({ line: 4, title: `Reach stair ${i}`, description: `Combine ${ways[i - 1]} paths from stair ${i - 1} with ${ways[i - 2]} from stair ${i - 2}.`,
          stats: { Stair: i, Ways: ways[i] }, rows: [row('Ways to each stair', ways, [i], [i - 2, i - 1])] });
      }
      return { steps, result: ways[goal] };
    },
  },
  {
    id: 198, title: 'House Robber', difficulty: 'Medium', tags: ['Dynamic Programming', 'Array'],
    prompt: 'Each value in `nums` is the money in one house on a street. Find the largest total you can collect without choosing neighboring houses.',
    examples: [{ input: { nums: [2,7,9,3,1] }, output: 12, explanation: 'Choosing indices 0, 2 and 4 gives 2 + 9 + 1.' }, { input: { nums: [2,1,1,2] }, output: 4 }],
    constraints: '1–16 integers from 0 to 99.',
    hint: 'Choosing the current house rules out just its immediate neighbor on the left.',
    approach: 'Compare skipping this house with choosing it plus the best total ending at least two positions earlier. Both choices are legal and cover all possibilities. Roll the best two prefix totals forward.',
    time: 'O(n)', space: 'O(1)', cost: 'Each house needs one comparison and two stored prefix totals.',
    code: `function rob(nums) {
  let older = 0, best = 0;
  for (const x of nums) {
    [older, best] = [best, Math.max(best, older + x)];
  }
  return best;
}`,
    trace({ nums }) {
      const a = numbers(nums, 0), steps: Step[] = [], totals: number[] = [];
      let older = 0, best = 0;
      a.forEach((x, i) => {
        const take = older + x, skip = best;
        [older, best] = [best, Math.max(best, take)];
        totals.push(best);
        steps.push({ line: 4, title: `Compare choices at house ${i}`, description: `Taking this house gives ${take}. Skipping it preserves ${skip}. Keep the larger total.`,
          stats: { Take: take, Skip: skip, Best: best }, rows: [row('Money', a, [i]), row('Best through each house', totals, [i])] });
      });
      return { steps, result: best };
    },
  },
  {
    id: 322, title: 'Coin Change', difficulty: 'Medium', tags: ['Dynamic Programming', 'Knapsack'],
    prompt: 'Use as many copies of each denomination in `coins` as needed to make `amount`. Return the fewest coins required, or −1 if it is impossible.',
    examples: [{ input: { coins: [1,2,5], amount: 11 }, output: 3, explanation: 'Two 5s and one 1 make 11.' }, { input: { coins: [2], amount: 3 }, output: -1 }],
    constraints: '1–8 coin values from 1 to 99. Amount from 0 to 24.',
    hint: 'If the last coin is worth c, what smaller amount must you already know how to make?',
    approach: 'Build a table of minimum counts, starting with zero coins for amount zero. For every total, try every possible last coin and add one to the answer for the remainder. An infinite minimum means no last coin worked.',
    time: 'O(a × c)', space: 'O(a)', cost: 'For amount a, check c coin choices per entry and store a + 1 counts.',
    code: `function coinChange(coins, amount) {
  const dp = Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let i = 1; i <= amount; i++) {
    for (const c of coins) {
      if (i >= c) dp[i] = Math.min(dp[i], 1 + dp[i-c]);
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}`,
    trace({ coins, amount }) {
      const a = numbers(coins, 1, 99, 1, 8), goal = integer(amount, 0, 24);
      const dp = [0], steps: Step[] = [];
      for (let i = 0; i <= goal; i++) {
        let choice = -1;
        if (i) dp[i] = Infinity;
        a.forEach((coin, j) => {
          if (i >= coin && dp[i - coin] + 1 < dp[i]) {
            dp[i] = dp[i - coin] + 1;
            choice = j;
          }
        });
        steps.push({ line: i ? 6 : 3, title: `Make amount ${i}`,
          description: !i ? 'Zero coins make zero. Use this as the base case.' : choice < 0 ? 'No coin leaves a reachable remainder. Mark this total unreachable.' :
            `A coin of ${a[choice]} leaves ${i - a[choice]}. The best count is 1 + ${dp[i] - 1} = ${dp[i]}.`,
          stats: { Amount: i, Target: goal, Minimum: dp[i] === Infinity ? '∞' : dp[i] },
          rows: [row('Coins', a, [choice]), row('Minimum count by amount', dp.map(n => n === Infinity ? '∞' : n), [i])] });
      }
      return { steps, result: dp[goal] === Infinity ? -1 : dp[goal] };
    },
  },
  {
    id: 300, title: 'Longest Increasing Subsequence', difficulty: 'Medium', tags: ['Binary Search', 'Dynamic Programming'],
    prompt: 'Find the length of the longest strictly increasing subsequence of `nums`. You can skip values but must keep their original order.',
    examples: [{ input: { nums: [10,9,2,5,3,7,91,18] }, output: 4, explanation: 'One such subsequence is [2, 3, 7, 18].' }, { input: { nums: [7,7,7] }, output: 1 }],
    constraints: '1–16 integers from −99 to 99.',
    hint: 'Of two increasing subsequences with the same length, the one with the smaller last value is easier to extend.',
    approach: 'For each length keep the smallest possible tail. Binary search for the first tail at least as large as the next value. Replace it to improve future options, or append if all tails are smaller. The table represents separate best endings, so its entries need not form a subsequence together.',
    time: 'O(n log n)', space: 'O(n)', cost: 'Each number requires a binary search through up to n sorted tails.',
    code: `function lengthOfLIS(nums) {
  const tails = [];
  for (const x of nums) {
    let l = 0, r = tails.length;
    while (l < r) {
      const m = Math.floor((l + r) / 2);
      if (tails[m] < x) l = m + 1;
      else r = m;
    }
    tails[l] = x;
  }
  return tails.length;
}`,
    trace({ nums }) {
      const a = numbers(nums), tails: number[] = [], steps: Step[] = [];
      a.forEach((x, i) => {
        let l = 0, r = tails.length;
        while (l < r) {
          const m = Math.floor((l + r) / 2);
          if (tails[m] < x) l = m + 1;
          else r = m;
        }
        const extend = l === tails.length;
        tails[l] = x;
        steps.push({ line: 10, title: extend ? 'Extend the longest length' : 'Replace a tail',
          description: `Binary search places ${x} at index ${l}. It is the smallest ending seen for length ${l + 1}.`,
          stats: { Value: x, Position: l, Length: tails.length }, rows: [row('Numbers', a, [i]), row('Smallest tails', tails, [l])] });
      });
      return { steps, result: tails.length };
    },
  },
  {
    id: 1143, title: 'Longest Common Subsequence', difficulty: 'Medium', tags: ['Dynamic Programming', 'String'],
    prompt: 'Find the length of the longest sequence of characters that appears in order in both strings. Characters may be skipped.',
    examples: [{ input: { a: 'abcde', b: 'ace' }, output: 3 }, { input: { a: 'ab', b: 'cd' }, output: 0 }],
    constraints: 'Two strings of 1–8 lowercase English letters each.',
    hint: 'Compare the last letters of two prefixes. If they match, what smaller problem remains?',
    approach: 'Let each cell be the best length for two prefixes. A match extends the diagonal cell by one. Otherwise drop one final letter and take the larger of the cell above and the cell to the left. Empty prefixes have length zero.',
    time: 'O(m × n)', space: 'O(m × n)', cost: 'The table has one cell per pair of prefixes and each cell uses at most two previous results.',
    code: `function lcs(a, b) {
  const dp = Array.from({length: a.length + 1},
    () => Array(b.length + 1).fill(0));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i-1] === b[j-1]
        ? dp[i-1][j-1] + 1
        : Math.max(dp[i-1][j], dp[i][j-1]);
    }
  }
  return dp[a.length][b.length];
}`,
    trace({ a, b }) {
      const x = word(a, 8), y = word(b, 8), steps: Step[] = [];
      const dp = Array.from({ length: x.length + 1 }, () => Array<number>(y.length + 1).fill(0));
      for (let i = 1; i <= x.length; i++) {
        for (let j = 1; j <= y.length; j++) {
          const match = x[i - 1] === y[j - 1];
          dp[i][j] = match ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
          steps.push({ line: match ? 7 : 8, title: match ? 'Extend a match' : 'Skip a character',
            description: match ? `Both prefixes end in “${x[i - 1]}”. Add 1 to the diagonal value.` :
              `“${x[i - 1]}” and “${y[j - 1]}” differ. Keep the larger of ${dp[i - 1][j]} above and ${dp[i][j - 1]} to the left.`,
            stats: { Row: i, Column: j, Length: dp[i][j] },
            matrix: { values: [['', '∅', ...y], ...dp.map((r, k) => [x[k - 1] ?? '∅', ...r.map((n, l) => !l || k < i || (k === i && l <= j) ? n : '·')])], at: [i + 1, j + 1] } });
        }
      }
      return { steps, result: dp[x.length][y.length] };
    },
  },
];
