import { catalogById } from '../catalog';
import { check, integer, numbers, row } from './model';
import type { Problem, Step, Value } from './model';
import * as solutions from './worked-solutions.js';
import source from './worked-solutions.js?raw';

type Example = [Record<string, unknown>, unknown];
type Frame = [string, Record<string, unknown>];
type Solver = (...args: never[]) => Generator<Frame, unknown>;

function lesson(
  id: number, solution: keyof typeof solutions, prompt: string, approach: string,
  time: string, space: string, examples: [Example, Example],
  validate: (input: Record<string, unknown>) => unknown[],
): Problem {
  const meta = catalogById.get(id)!;
  const solve: Solver = solutions[solution];
  const start = source.indexOf(`export function* ${solution}(`);
  const lines = source.slice(start, source.indexOf('\n}', start) + 2).split('\n');
  const codeLines: string[] = [];
  const byTitle = new Map<string, number>();
  for (const line of lines) {
    const marker = line.match(/^\s*yield \['([^']+)'/);
    if (marker) byTitle.set(marker[1], codeLines.length);
    else codeLines.push(line.replace(/^export function\*/, 'function'));
  }
  const code = codeLines.join('\n');
  return {
    ...meta, prompt, approach, time, space, code,
    examples: examples.map(([input, output]) => ({ input, output })),
    constraints: 'This walkthrough uses small inputs so you can inspect every step. See LeetCode for the original limits.',
    hint: approach.split('. ')[0] + '.',
    cost: 'Space measures extra working memory, excluding the returned result.',
    trace(input) {
      const iterator = solve(...validate(input) as never[]);
      const steps: Step[] = [];
      for (let next = iterator.next(); ; next = iterator.next()) {
        if (next.done) {
          steps.push({ line: codeLines.length - 1, title: 'Result', description: 'The algorithm has finished.',
            stats: {}, rows: [row('Result', [JSON.stringify(next.value) ?? 'undefined'])] });
          return { steps, result: next.value };
        }
        const [title, state] = next.value;
        const stats: Record<string, Value> = {};
        const rows = [];
        for (const [name, value] of Object.entries(state)) {
          if (Array.isArray(value)) rows.push(row(name, value.map(item => typeof item === 'number' || typeof item === 'string' ? item : JSON.stringify(item))));
          else stats[name] = typeof value === 'number' || typeof value === 'string' ? value : JSON.stringify(value);
        }
        steps.push({ line: byTitle.get(title) ?? 1, title, description: approach, stats,
          rows: rows.length ? rows : [row('State', Object.values(stats))] });
      }
    },
  };
}

const array = (input: Record<string, unknown>) => [numbers(input.nums, -99, 99, 0, 24)];
const positive = (input: Record<string, unknown>) => [numbers(input.nums, 0, 99, 1, 24)];
const search = (input: Record<string, unknown>) => {
  const nums = numbers(input.nums, -99, 99, 0, 24);
  check(nums.every((n, i) => i === 0 || n >= nums[i - 1]), 'Enter a sorted array.');
  return [nums, integer(input.target)];
};
const text = (value: unknown) => {
  check(typeof value === 'string' && /^[\x20-\x7e]{0,60}$/.test(value), 'Enter at most 60 printable ASCII characters.');
  return value;
};
const stringInput = (input: Record<string, unknown>) => [text(input.s)];
const twoStrings = (input: Record<string, unknown>) => [text(input.s), text(input.t)];

function grid(value: unknown) {
  check(Array.isArray(value) && value.length >= 1 && value.length <= 10, 'Enter 1–10 rows.');
  const matrix = (value as unknown[]).map(r => numbers(r, 0, 99, 1, 10));
  check(matrix.every(r => r.length === matrix[0].length), 'Rows must all have the same length.');
  return matrix;
}

export const walkthroughs = [
  lesson(704, 'binarySearch', 'Find the index of a target in a sorted array, or return −1.',
    'Use the middle value to discard the half that cannot contain the target. The remaining interval always contains every position still worth checking.',
    'O(log n)', 'O(1)', [[{ nums: [-4, 0, 3, 5, 9], target: 5 }, 3], [{ nums: [1, 3], target: 2 }, -1]], search),
  lesson(35, 'insertionIndex', 'Find where a target belongs in a sorted array.',
    'Keep the first position with a value at least as large as the target inside the search interval. A value smaller than the target rules out that position and everything before it.',
    'O(log n)', 'O(1)', [[{ nums: [1, 3, 6], target: 3 }, 1], [{ nums: [1, 3, 6], target: 7 }, 3]], search),
  lesson(283, 'moveZeroes', 'Move the zeroes to the end while preserving the order of all other values.',
    'The write pointer marks the next position for a nonzero element. Swap each nonzero value into that position to keep the completed prefix in arrival order.',
    'O(n)', 'O(1)', [[{ nums: [0, 4, 0, -1, 5] }, [4, -1, 5, 0, 0]], [{ nums: [0, 0] }, [0, 0]]], array),
  lesson(268, 'missingNumber', 'A list contains distinct values from zero through its length, with one value missing. Find it.',
    'Start with the sum of the complete range. Subtract each observed value so only the missing value remains.',
    'O(n)', 'O(1)', [[{ nums: [2, 0, 3] }, 1], [{ nums: [0, 1] }, 2]], input => {
      const [nums] = array(input);
      check(new Set(nums).size === nums.length && nums.every(n => n >= 0 && n <= nums.length), 'Use distinct values from zero through the array length.');
      return [nums];
    }),
  lesson(1480, 'runningSum', 'At each position, return the sum from the start of the array through that position.',
    'Carry the previous prefix sum forward. Adding the next value extends the prefix by one element.',
    'O(n)', 'O(1)', [[{ nums: [3, -2, 4] }, [3, 1, 5]], [{ nums: [0, 0, -4] }, [0, 0, -4]]], array),
  lesson(724, 'pivotIndex', 'Find the leftmost index whose left and right sides have equal sums.',
    'Track the left sum and subtract the current value and left sum from the total to obtain the right sum. Advance only after comparing both sides.',
    'O(n)', 'O(1)', [[{ nums: [2, 9, 2] }, 1], [{ nums: [3, 1, 2] }, -1]], array),
  lesson(485, 'maxConsecutive', 'Find the longest uninterrupted run of ones in a binary array.',
    'Extend the current run on a one and reset it on a zero. Save the maximum before a later zero erases the current run.',
    'O(n)', 'O(1)', [[{ nums: [1, 0, 1, 1] }, 2], [{ nums: [0] }, 0]], input => [numbers(input.nums, 0, 1, 0, 24)]),
  lesson(414, 'thirdMax', 'Return the third distinct maximum, or the maximum when fewer than three distinct values exist.',
    'Keep only the three largest distinct values seen so far. A discarded value can never enter the top three after more values arrive.',
    'O(n)', 'O(1)', [[{ nums: [4, 4, 2, 3] }, 2], [{ nums: [-2, -1] }, -1]], input => [numbers(input.nums)]),
  lesson(125, 'palindrome', 'Check whether the letters and digits read the same in both directions, ignoring case.',
    'Skip punctuation from either end. Each pair of remaining characters must match before moving inward.',
    'O(n)', 'O(1)', [[{ s: 'No lemon, no melon' }, true], [{ s: 'almost' }, false]], stringInput),
  lesson(242, 'anagram', 'Check whether two strings contain the same characters with the same multiplicities.',
    'Count characters from the first string, then spend one count for each character in the second. A missing count proves that a rearrangement is impossible.',
    'O(n + m)', 'O(k)', [[{ s: 'stare', t: 'tears' }, true], [{ s: 'aab', t: 'abb' }, false]], twoStrings),
  lesson(392, 'subsequence', 'Check whether the first string can be obtained by deleting characters from the second.',
    'Match each required character at its earliest available position. This leaves the largest possible suffix for later matches.',
    'O(n + m)', 'O(1)', [[{ s: 'ace', t: 'abccdfe' }, true], [{ s: 'ea', t: 'abcde' }, false]], twoStrings),
  lesson(58, 'lastWord', 'Measure the final word in a space-separated string.',
    'Skip trailing spaces before counting the final word. Stop counting at the next space or the beginning of the string.',
    'O(n)', 'O(1)', [[{ s: 'trace each loop   ' }, 4], [{ s: ' x' }, 1]], stringInput),
  lesson(771, 'jewels', 'Count how many characters in the stones string also occur in the jewels string.',
    'Put jewel characters in a set so each stone needs one membership check. Repeated stones count each time they occur.',
    'O(n + m)', 'O(k)', [[{ s: 'aB', t: 'BBca' }, 3], [{ s: 'x', t: 'abc' }, 0]], twoStrings),
  lesson(509, 'fibonacci', 'Return Fibonacci number n, where the first two values are zero and one.',
    'Carry two adjacent Fibonacci values. One update promotes the second value and computes their sum for the next iteration.',
    'O(n)', 'O(1)', [[{ n: 7 }, 13], [{ n: 0 }, 0]], input => [integer(input.n, 0, 30)]),
  lesson(746, 'stairsCost', 'Find the least cost to reach the top when each move climbs one or two stairs.',
    'For each landing, compare the total costs of arriving from the two previous stairs. Only those two previous totals are needed.',
    'O(n)', 'O(1)', [[{ nums: [8, 2, 7, 1] }, 3], [{ nums: [4, 5] }, 4]], input => [numbers(input.nums, 0, 99, 2, 24)]),
  lesson(122, 'stockProfit', 'Maximize profit when you can trade a stock multiple times without holding more than one share.',
    'Add each positive day-to-day price change. Their sum captures each rising stretch without charging for any falling stretch.',
    'O(n)', 'O(1)', [[{ nums: [5, 1, 4, 2, 6] }, 7], [{ nums: [4, 3, 1] }, 0]], positive),
  lesson(169, 'majority', 'Find the value that occurs in more than half of the array.',
    'Cancel pairs of different values. The majority survives cancellation because there are more copies of it than all other values combined.',
    'O(n)', 'O(1)', [[{ nums: [4, 2, 4, 1, 4] }, 4], [{ nums: [7] }, 7]], input => {
      const [nums] = array(input);
      const counts = new Map<number, number>();
      for (const n of nums) counts.set(n, (counts.get(n) ?? 0) + 1);
      check([...counts.values()].some(count => count > nums.length / 2), 'One value must occur more than half the time.');
      return [nums];
    }),
  lesson(977, 'sortedSquares', 'Square the values of a sorted array and return the squares in ascending order.',
    'The largest absolute value is always at an endpoint. Place its square at the last open output position and move that endpoint inward.',
    'O(n)', 'O(1)', [[{ nums: [-5, -2, 0, 3] }, [0, 4, 9, 25]], [{ nums: [-4, -1] }, [1, 16]]],
    input => search({ ...input, target: 0 }).slice(0, 1)),
  lesson(1732, 'bestAltitude', 'Find the highest altitude reached along a sequence of altitude changes, starting at zero.',
    'Add each change to the running altitude. Compare every new altitude with the highest point seen so far.',
    'O(n)', 'O(1)', [[{ nums: [-3, 6, 2, -4] }, 5], [{ nums: [-2, -1] }, 0]], array),
  lesson(747, 'dominantIndex', 'Return the index of the largest element if it is at least twice every other element.',
    'Track the largest and second-largest values. If the largest is at least twice the second, the same comparison holds for all smaller values.',
    'O(n)', 'O(1)', [[{ nums: [3, 9, 1] }, 1], [{ nums: [4, 7, 2] }, -1]], input => {
      const [nums] = positive(input);
      check(nums.filter(n => n === Math.max(...nums)).length === 1, 'Enter an array with a unique maximum.');
      return [nums];
    }),
  lesson(2351, 'repeatedCharacter', 'Find the character whose second occurrence comes earliest.',
    'Scan left to right and remember characters in a set. The first character already in the set is the answer.',
    'O(n)', 'O(k)', [[{ s: 'axxbab' }, 'x'], [{ s: 'xyyzx' }, 'y']], stringInput),
  lesson(387, 'firstUnique', 'Find the index of the first character that occurs only once, or return −1.',
    'Use one pass to count characters, then another in original order to locate the earliest count of one.',
    'O(n)', 'O(k)', [[{ s: 'aaxbcc' }, 2], [{ s: 'dd' }, -1]], stringInput),
  lesson(383, 'buildNote', 'Decide whether you can build the first string using individual letters from the second.',
    'Each available letter can be used once. Count the available letters, then subtract one each time the note uses a letter.',
    'O(n + m)', 'O(k)', [[{ s: 'bee', t: 'ebde' }, true], [{ s: 'ee', t: 'ed' }, false]], twoStrings),
  lesson(349, 'intersection', 'Return the distinct values shared by both arrays in any order.',
    'Index the first array in a set. Scan the second array and add matches to another set so duplicates appear only once.',
    'O(n + m)', 'O(n)', [[{ a: [3, 4, 3], b: [4, 5, 4] }, [4]], [{ a: [2], b: [3] }, []]],
    input => [numbers(input.a), numbers(input.b)]),
  lesson(905, 'sortedParity', 'Rearrange an array so its even values are before its odd values.',
    'Move inward from both ends. Extend the even prefix when the left value is even, or move an odd value into the suffix.',
    'O(n)', 'O(1)', [[{ nums: [3, 2, 1, 4] }, [4, 2, 1, 3]], [{ nums: [2, 4, 1] }, [2, 4, 1]]], array),
  lesson(2535, 'digitSumDifference', 'Return the absolute difference between the sum of the values and the sum of all their decimal digits.',
    'Add each original value and subtract each of its digits. Remainder by ten yields the last digit and division removes it.',
    'O(total digits)', 'O(1)', [[{ nums: [14, 2, 22] }, 27], [{ nums: [3, 4] }, 0]], positive),
  lesson(151, 'reverseWords', 'Reverse the order of the words, with exactly one space separating each pair in the output.',
    'Split the trimmed input at stretches of spaces. Read the resulting words from the last back to the first.',
    'O(n)', 'O(n)', [[{ s: '  first   second  third ' }, 'third second first'], [{ s: 'only' }, 'only']], stringInput),
  lesson(1822, 'arraySign', 'Find the sign of the product of the array.',
    'The magnitude of each element is irrelevant. Multiply just the signs, returning zero as soon as a zero factor is found.',
    'O(n)', 'O(1)', [[{ nums: [-2, 5, -3] }, 1], [{ nums: [-1, 0] }, 0]], array),
  lesson(14, 'commonPrefix', 'Find the longest prefix shared by every string.',
    'Compare the strings column by column. The first mismatch or missing character ends the shared prefix.',
    'O(n × p)', 'O(1)', [[{ words: ['flap', 'flat', 'flare'] }, 'fla'], [{ words: ['do', 'go'] }, '']], input => {
      const words = input.words;
      if (!Array.isArray(words) || words.length === 0 || words.length > 16) throw new Error('Enter 1–16 strings.');
      return [words.map(text)];
    }),
  lesson(9, 'integerPalindrome', 'Check whether the decimal digits of an integer form a palindrome.',
    'Reverse the final digits until the reversed half meets or exceeds the remaining half. Compare the halves, dropping the middle digit for odd lengths.',
    'O(log n)', 'O(1)', [[{ n: 12321 }, true], [{ n: 120 }, false]], input => [integer(input.n, -2147483648, 2147483647)]),
  lesson(34, 'searchRange', 'Return the first and last positions of a value in a sorted array, or two copies of −1 if it is absent.',
    'Binary-search for the first position at or above the target. A second boundary search finds the first position strictly above it.',
    'O(log n)', 'O(1)', [[{ nums: [1, 4, 4, 4, 6], target: 4 }, [1, 3]], [{ nums: [1, 5], target: 2 }, [-1, -1]]], search),
  lesson(213, 'houseRobberCircle', 'Maximize the amount collected from a ring of houses without choosing adjacent houses.',
    'Any valid selection leaves out the first house or the last house. Run the linear house-robber recurrence on each of those ranges.',
    'O(n)', 'O(1)', [[{ nums: [6, 1, 2, 5] }, 8], [{ nums: [3, 6, 3] }, 6]], positive),
  lesson(62, 'uniquePaths', 'Count the ways to cross a grid from top left to bottom right using right and down moves.',
    'Each interior cell receives paths from its upper and left neighbors. Reuse one row because future cells only need the current and previous row.',
    'O(m × n)', 'O(n)', [[{ m: 3, n: 4 }, 10], [{ m: 1, n: 5 }, 1]], input => [integer(input.m, 1, 12), integer(input.n, 1, 12)]),
  lesson(64, 'minPathSum', 'Find the cheapest right-and-down path through a grid of nonnegative costs.',
    'Enter each cell from the cheaper of its upper and left neighbors. Keep one row of totals and overwrite the entry from above once it has been used.',
    'O(m × n)', 'O(n)', [[{ grid: [[2, 4, 1], [1, 3, 1]] }, 7], [{ grid: [[4], [2]] }, 6]], input => [grid(input.grid)]),
  lesson(152, 'maxProduct', 'Find the largest product of a nonempty contiguous subarray.',
    'Keep both the smallest and largest product ending at the previous position. A negative multiplier can turn yesterday’s minimum into today’s maximum.',
    'O(n)', 'O(1)', [[{ nums: [-2, 3, -4] }, 24], [{ nums: [-2, 0, -1] }, 0]], input => [numbers(input.nums, -9, 9, 1, 16)]),
  lesson(229, 'majorityThird', 'Find all values occurring more than one third of the time.',
    'Cancel triples of distinct values so any true majority candidate survives. Check the two surviving candidates against the original array to discard false positives.',
    'O(n)', 'O(1)', [[{ nums: [3, 4, 3, 4, 1, 3, 4] }, [3, 4]], [{ nums: [1, 2, 3] }, []]], array),
  lesson(74, 'searchMatrix', 'Find whether a target belongs to a matrix whose rows form one sorted sequence.',
    'Binary search over virtual flat indices. Divide the midpoint by the number of columns to get the row and take the remainder for the column.',
    'O(log(m × n))', 'O(1)', [[{ matrix: [[1, 4], [8, 10]], target: 8 }, true], [{ matrix: [[1, 4], [8, 10]], target: 6 }, false]], input => {
      const matrix = grid(input.matrix);
      const values = matrix.flat();
      check(values.every((n, i) => i === 0 || n >= values[i - 1]), 'Enter rows that form a sorted sequence.');
      return [matrix, integer(input.target)];
    }),
  lesson(128, 'longestConsecutive', 'Find the length of the longest run of consecutive integers without relying on input order.',
    'Use a set to find run starts. Only count upward from values with no predecessor, so each consecutive value belongs to a single scan.',
    'O(n) expected', 'O(n)', [[{ nums: [12, 2, 9, 4, 3, 2] }, 3], [{ nums: [] }, 0]], array),
  lesson(189, 'rotateArray', 'Rotate the array to the right by k positions.',
    'Reverse the whole array to bring the last k values to the front. Reverse each of the two groups to restore their original internal order.',
    'O(n)', 'O(1)', [[{ nums: [2, 4, 6, 8, 10], k: 2 }, [8, 10, 2, 4, 6]], [{ nums: [1, 2], k: 4 }, [1, 2]]], input => [...array(input), integer(input.k, 0, 999)]),
  lesson(274, 'hIndex', 'Find the largest h for which at least h papers each have at least h citations.',
    'Count papers in buckets by citation count, capping each count at the number of papers. Scan the buckets downward until the accumulated paper count reaches the current threshold.',
    'O(n)', 'O(n)', [[{ nums: [0, 2, 4, 5, 9] }, 3], [{ nums: [0, 0] }, 0]], positive),
];
