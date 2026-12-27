import { catalogById } from '../catalog';
import { check, integer, numbers, pairs, row } from './model';
import type { Input, Problem, Step, Value } from './model';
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

const sortedArray = (input: Input) => [search({ ...input, target: 0 })[0] as number[]];
const arrayTarget = (input: Input) => [...array(input), integer(input.target)];
const arrayK = (input: Input) => [...array(input), integer(input.k, 0, 999)];
const digitArray = (input: Input) => [numbers(input.nums, 0, 9, 1, 24)];
const colors = (input: Input) => [numbers(input.nums, 0, 2, 1, 24)];
const arrayPair = (input: Input) => [numbers(input.a, -99, 99, 0, 24), numbers(input.b, -99, 99, 0, 24)];
const sortedPair = (input: Input) => [...sortedArray({ nums: input.a }), ...sortedArray({ nums: input.b })];
const indexValues = (input: Input) => {
  const [nums] = positive(input);
  check(nums.every(n => n >= 1 && n <= nums.length), 'Use values from one through the array length.');
  return [nums];
};
const windowInput = (input: Input) => {
  const nums = numbers(input.nums, -99, 99, 1, 24);
  return [nums, integer(input.k, 1, nums.length)];
};
const pointInput = (input: Input) => [pairs(input.points, -99, 99)];
const nonempty = (input: Input) => [numbers(input.nums, -99, 99, 1, 24)];
const unequalNeighbors = (input: Input) => {
  const [nums] = nonempty(input);
  check(nums.every((n, i) => i === 0 || n !== nums[i - 1]), 'Adjacent values must differ.');
  return [nums];
};
const rotatedArray = (input: Input) => {
  const [nums] = unequalNeighbors(input);
  check(nums.filter((n, i) => n > nums[(i + 1) % nums.length]).length <= 1 && new Set(nums).size === nums.length,
    'Use a rotated sorted sequence of distinct values.');
  return [nums];
};
const mountainArray = (input: Input) => {
  const [nums] = unequalNeighbors(input);
  const peak = nums.indexOf(Math.max(...nums));
  check(peak > 0 && peak < nums.length - 1 && nums.every((n, i) => i === 0 || (i <= peak ? n > nums[i - 1] : n < nums[i - 1])),
    'Use a sequence that rises strictly and then falls strictly.');
  return [nums];
};
const largeNatural = (input: Input) => [integer(input.n, 0, 2147483647)];
const guessInput = (input: Input) => {
  const n = integer(input.n, 1, 2147483647);
  return [n, integer(input.pick, 1, n)];
};
const versionInput = (input: Input) => guessInput({ ...input, pick: input.first });

function matchingText(value: unknown, pattern: RegExp, message: string) {
  const result = text(value) as string;
  check(pattern.test(result), message);
  return result;
}
const binaryStrings = (input: Input) => [input.a, input.b].map(s => matchingText(s, /^(0|1[01]*)$/, 'Enter binary strings without leading zeros.'));
const decimalStrings = (input: Input) => [input.a, input.b].map(s => matchingText(s, /^(0|[1-9][0-9]*)$/, 'Enter decimal strings without leading zeros.'));
const lowercaseInput = (input: Input) => [matchingText(input.s, /^[a-z]+$/, 'Use lowercase letters.')];
const charArray = (input: Input) => {
  check(Array.isArray(input.chars) && input.chars.length <= 30, 'Enter at most 30 characters.');
  return [(input.chars as unknown[]).map(c => matchingText(c, /^.$/, 'Each item must be one character.'))];
};
const stringK = (input: Input) => [text(input.s), integer(input.k, 1, 60)];
const stringRows = (input: Input) => stringK({ ...input, k: input.rows });
const patternInput = (input: Input) => [matchingText(input.pattern, /^[a-z]+$/, 'Use lowercase pattern letters.'), matchingText(input.s, /^[a-z]+( [a-z]+)*$/, 'Use space-separated lowercase words.')];
const wordArray = (input: Input) => {
  check(Array.isArray(input.words) && input.words.length >= 1 && input.words.length <= 16, 'Enter 1–16 words.');
  return [(input.words as unknown[]).map(s => matchingText(s, /^[a-z]*$/, 'Use lowercase letters.'))];
};
const versionsInput = (input: Input) => [input.a, input.b].map(s => matchingText(s, /^[0-9]{1,9}(\.[0-9]{1,9})*$/, 'Use dot-separated numeric revisions of up to nine digits.'));
const removeDigitsInput = (input: Input) => {
  const s = decimalStrings({ a: input.s, b: '0' })[0];
  return [s, integer(input.k, 1, s.length)];
};
const unsignedInput = (input: Input) => [integer(input.n, 0, 4294967295)];
const signedInput = (input: Input) => [integer(input.n, -2147483648, 2147483647)];
const smallNatural = (input: Input) => [integer(input.n, 0, 40)];
const positiveNatural = (input: Input) => [integer(input.n, 1, 2147483647)];

const matrixInput = (input: Input) => [grid(input.grid)];
const squareInput = (input: Input) => {
  const [matrix] = matrixInput(input);
  check(matrix.length === matrix[0].length, 'Use a square matrix.');
  return [matrix];
};
const binaryMatrixInput = (input: Input) => {
  const [matrix] = matrixInput(input);
  check(matrix.every(r => r.every(n => n === 0 || n === 1)), 'Use only zeroes and ones.');
  return [matrix];
};
const squareBinaryInput = (input: Input) => {
  const [matrix] = binaryMatrixInput(input);
  check(matrix.length === matrix[0].length, 'Use a square matrix.');
  return [matrix];
};
const orangeInput = (input: Input) => {
  const [matrix] = matrixInput(input);
  check(matrix.every(r => r.every(n => n <= 2)), 'Use 0 for empty, 1 for fresh, and 2 for rotten.');
  return [matrix];
};
const reshapeInput = (input: Input) => [...matrixInput(input), integer(input.rows, 1, 10), integer(input.cols, 1, 10)];
const fillInput = (input: Input) => {
  const [matrix] = matrixInput(input);
  return [matrix, integer(input.r, 0, matrix.length - 1), integer(input.c, 0, matrix[0].length - 1), integer(input.color, 0, 99)];
};
function edges(value: unknown, min: number, max: number) {
  if (!Array.isArray(value) || value.length > 24) throw new Error('Use at most 24 edges.');
  return value.map(edge => numbers(edge, min, max, 2, 2));
}
const graphSize = (input: Input) => integer(input.n, 1, 12);
const courseInput = (input: Input): [number, number[][]] => {
  const n = graphSize(input);
  return [n, edges(input.edges, 0, n - 1)];
};
const graphInput = (input: Input) => {
  const [n, list] = courseInput(input);
  return [n, list, integer(input.start, 0, n - 1), integer(input.end, 0, n - 1)];
};
const trustInput = (input: Input) => {
  const n = graphSize(input);
  const list = edges(input.edges, 1, n);
  check(list.every(([a, b]) => a !== b) && new Set(list.map(e => e.join(','))).size === list.length,
    'Trust pairs must be unique and cannot refer to the same person twice.');
  return [n, list];
};
const alternatingInput = (input: Input) => {
  const n = graphSize(input);
  return [n, edges(input.red, 0, n - 1), edges(input.blue, 0, n - 1)];
};
const roomsInput = (input: Input) => {
  if (!Array.isArray(input.rooms) || input.rooms.length < 1 || input.rooms.length > 12) throw new Error('Enter 1–12 adjacency lists.');
  const count = input.rooms.length;
  return [input.rooms.map(r => numbers(r, 0, count - 1, 0, count))];
};
const dagInput = (input: Input) => {
  const [graph] = roomsInput(input);
  check(graph.length <= 9 && graph.every((list, node) => new Set(list).size === list.length && list.every(next => next > node)),
    'Use at most nine nodes and unique edges to higher-numbered nodes.');
  return [graph];
};

const digitString = (input: Input) => [matchingText(input.s, /^[0-9]{1,30}$/, 'Use one to thirty decimal digits.')];
const dictionaryInput = (input: Input) => {
  const [words] = wordArray(input);
  check(words.every(w => w.length > 0), 'Dictionary words must be nonempty.');
  return [text(input.s), words];
};
const boundedAmount = (input: Input) => [integer(input.n, 1, 40)];
const coinInput = (input: Input) => {
  const coins = numbers(input.coins, 1, 40, 1, 12);
  check(new Set(coins).size === coins.length, 'Use distinct denominations.');
  return [coins, integer(input.amount, 0, 40)];
};
const partitionInput = (input: Input) => [numbers(input.nums, 1, 16, 1, 16)];
const nonnegativeTarget = (input: Input) => [numbers(input.nums, 0, 12, 1, 12), integer(input.target, -144, 144)];
const shortStrings = (input: Input) => [input.s, input.t].map(s => matchingText(s, /^.{0,15}$/, 'Use at most fifteen characters per string.'));
const triangleInput = (input: Input) => {
  if (!Array.isArray(input.grid) || !input.grid.length || input.grid.length > 10) throw new Error('Use one to ten rows.');
  return [input.grid.map((r, index) => numbers(r, -99, 99, index + 1, index + 1))];
};
const parenthesesInput = (input: Input) => [integer(input.n, 1, 5)];
const permutationInput = (input: Input) => {
  const nums = numbers(input.nums, -99, 99, 1, 5);
  check(new Set(nums).size === nums.length, 'Use distinct values.');
  return [nums];
};
const combinationInput = (input: Input) => {
  const n = integer(input.n, 1, 9);
  return [n, integer(input.k, 1, n)];
};
const sumChoices = (input: Input) => {
  const nums = numbers(input.nums, 2, 20, 1, 8);
  check(new Set(nums).size === nums.length, 'Use distinct candidates.');
  return [nums, integer(input.target, 1, 18)];
};
const phoneInput = (input: Input) => [matchingText(input.s, /^[2-9]{0,4}$/, 'Enter up to four digits from two through nine.')];
const nextGreaterInput = (input: Input) => {
  const [a, b] = arrayPair(input);
  check(new Set(a).size === a.length && new Set(b).size === b.length && a.every(n => b.includes(n)),
    'Both arrays must contain distinct values and every query must occur in the reference.');
  return [a, b];
};
const reachableJumps = (input: Input) => {
  const [nums] = positive(input);
  let reach = 0;
  for (let i = 0; i < nums.length && i <= reach; i++) reach = Math.max(reach, i + nums[i]);
  check(reach >= nums.length - 1, 'The final position must be reachable.');
  return [nums];
};
const stations = (input: Input) => {
  const gas = numbers(input.gas, 0, 99, 1, 24);
  return [gas, numbers(input.cost, 0, 99, gas.length, gas.length)];
};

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
  lesson(26, "removeDuplicates", "Compact a sorted array so each distinct value appears once in its returned prefix.",
    "Write a value only when it differs from the last value written. Because equal values are adjacent, every distinct value enters the prefix exactly once.",
    "O(n)", "O(1)", [[{"nums": [1, 1, 3, 3, 7]}, [1, 3, 7]], [{"nums": [2, 2]}, [2]]], sortedArray),
  lesson(27, "removeElement", "Remove every copy of a value and show the retained prefix in its original order.",
    "A read pointer sees every item while a write pointer advances only for values that should be retained.",
    "O(n)", "O(1)", [[{"nums": [3, 1, 3, 2], "target": 3}, [1, 2]], [{"nums": [1, 1], "target": 1}, []]], arrayTarget),
  lesson(66, "plusOne", "Increment the integer represented by a sequence of decimal digits.",
    "Carry from right to left. A digit below nine absorbs the increment and ends the carry chain.",
    "O(n)", "O(1)", [[{"nums": [1, 9, 9]}, [2, 0, 0]], [{"nums": [9, 9]}, [1, 0, 0]]], digitArray),
  lesson(75, "sortColors", "Sort a sequence whose values are zero, one, or two using in-place swaps.",
    "Grow a zero prefix and a two suffix. After swapping in an unclassified value from the right, inspect that same position again.",
    "O(n)", "O(1)", [[{"nums": [2, 0, 1, 2, 0]}, [0, 0, 1, 2, 2]], [{"nums": [1, 0]}, [0, 1]]], colors),
  lesson(80, "retainTwo", "Compact a sorted array so each value appears at most twice in the retained prefix.",
    "Compare the candidate to the element two positions behind the write pointer. If they match, the prefix already holds two copies.",
    "O(n)", "O(1)", [[{"nums": [1, 1, 1, 2, 2, 2]}, [1, 1, 2, 2]], [{"nums": [0, 0]}, [0, 0]]], sortedArray),
  lesson(88, "mergeSorted", "Merge two sorted sequences into one sorted sequence. The demo creates the combined buffer before filling it from the end.",
    "Compare the unread endpoints and place the larger at the final open slot. Writing backward preserves unread values in the combined buffer.",
    "O(n + m)", "O(n + m)", [[{"a": [1, 5, 8], "b": [2, 4]}, [1, 2, 4, 5, 8]], [{"a": [], "b": [1]}, [1]]], sortedPair),
  lesson(167, "twoSumSorted", "Find two values in a sorted sequence that add to the target. Return their one-based positions.",
    "If the sum is too small, advance the left pointer. If it is too large, retreat the right pointer.",
    "O(n)", "O(1)", [[{"nums": [1, 3, 6, 9], "target": 12}, [2, 4]], [{"nums": [-3, 0, 4], "target": 1}, [1, 3]]], search),
  lesson(219, "nearDuplicate", "Decide whether equal values occur at most k positions apart.",
    "Store the newest index for each value. Its distance is the smallest distance to any previous copy.",
    "O(n)", "O(n)", [[{"nums": [1, 2, 1], "k": 2}, true], [{"nums": [1, 2, 1], "k": 1}, false]], arrayK),
  lesson(350, "countedIntersection", "Return the values common to both arrays, retaining as many copies as both arrays contain.",
    "Count values in the first array. A match in the second consumes one available copy.",
    "O(n + m)", "O(n)", [[{"a": [3, 2, 2], "b": [2, 3, 2, 2]}, [2, 3, 2]], [{"a": [2], "b": [3]}, []]], arrayPair),
  lesson(448, "disappeared", "Find which integers from one through the array length never appear.",
    "Use the sign of the cell indexed by each value as its presence mark. Remaining positive cells identify missing values.",
    "O(n)", "O(1)", [[{"nums": [4, 3, 2, 2, 1, 5, 5, 4]}, [6, 7, 8]], [{"nums": [1, 1]}, [2]]], indexValues),
  lesson(643, "maxAverage", "Find the greatest average among all contiguous windows of fixed length.",
    "All windows have the same denominator. Slide the sum by subtracting the departing value and adding the incoming value.",
    "O(n)", "O(1)", [[{"nums": [1, 4, -2, 9], "k": 2}, 3.5], [{"nums": [-4, -1], "k": 1}, -1]], windowInput),
  lesson(1266, "visitPoints", "Find the minimum seconds needed to visit coordinates in order using horizontal, vertical, or diagonal steps.",
    "Each diagonal step reduces both remaining axis distances by one. The larger axis distance determines the leg length.",
    "O(n)", "O(1)", [[{"points": [[0, 0], [3, 2], [3, -1]]}, 6], [{"points": [[1, 1]]}, 0]], pointInput),
  lesson(153, "rotatedMin", "Find the minimum after a sorted distinct sequence has been rotated.",
    "If the middle value exceeds the right endpoint, the drop lies to its right. Otherwise the minimum is at the middle or to its left.",
    "O(log n)", "O(1)", [[{"nums": [4, 6, 8, 1, 2]}, 1], [{"nums": [1, 3]}, 1]], rotatedArray),
  lesson(162, "peakIndex", "Find any index greater than its neighbors, treating positions outside the sequence as lower.",
    "Compare the midpoint to its right neighbor. The rising side must lead to a peak before it reaches the boundary.",
    "O(log n)", "O(1)", [[{"nums": [1, 6, 3, 2]}, 1], [{"nums": [1, 2, 3]}, 2]], unequalNeighbors),
  lesson(852, "mountainPeak", "Find the summit of a sequence that strictly rises and then strictly falls.",
    "A rising midpoint leaves the summit to the right. A falling midpoint may already be the summit, so keep it in the interval.",
    "O(log n)", "O(1)", [[{"nums": [0, 3, 7, 4, 1]}, 2], [{"nums": [0, 2, 0]}, 1]], mountainArray),
  lesson(69, "floorSqrt", "Find the integer square root rounded down.",
    "Search for the largest integer whose square fits. Use division in the comparison so squaring cannot overflow in fixed-width implementations.",
    "O(log n)", "O(1)", [[{"n": 26}, 5], [{"n": 0}, 0]], largeNatural),
  lesson(367, "perfectSquare", "Decide whether an integer is a perfect square.",
    "Binary search the possible roots. A candidate square below the input eliminates all smaller roots.",
    "O(log n)", "O(1)", [[{"n": 49}, true], [{"n": 50}, false]], largeNatural),
  lesson(374, "guessNumber", "Find a hidden number using feedback that says a guess is too high or too low. The demo simulates the feedback from the chosen number.",
    "Guess the midpoint of the remaining interval. Each answer either confirms the number or halves the interval.",
    "O(log n)", "O(1)", [[{"n": 20, "pick": 17}, 17], [{"n": 1, "pick": 1}, 1]], guessInput),
  lesson(278, "firstBad", "Find the first bad version when every version after it is also bad. The demo simulates the version check.",
    "Search for the first true predicate. Keep a bad midpoint in the interval because it could be the first bad version.",
    "O(log n)", "O(1)", [[{"n": 12, "first": 7}, 7], [{"n": 2, "first": 1}, 1]], versionInput),
  lesson(441, "coinsRows", "Count how many complete rows of coins you can build when each row needs one more coin than the prior row.",
    "The first k rows require k times k plus one divided by two coins. Find the largest feasible k with binary search.",
    "O(log n)", "O(1)", [[{"n": 8}, 3], [{"n": 10}, 4]], largeNatural),
  lesson(67, "addBinary", "Add two binary strings and return the binary representation of their sum.",
    "Work from the least significant bits. Write the remainder modulo two and carry the quotient into the next column.",
    "O(n + m)", "O(n + m)", [[{"a": "101", "b": "11"}, "1000"], [{"a": "0", "b": "0"}, "0"]], binaryStrings),
  lesson(415, "addDecimal", "Add two nonnegative integers supplied as decimal strings.",
    "Add corresponding digits and the incoming carry. Build the answer from right to left so the input numbers never need to fit in a numeric type.",
    "O(n + m)", "O(n + m)", [[{"a": "99", "b": "7"}, "106"], [{"a": "1", "b": "20"}, "21"]], decimalStrings),
  lesson(344, "reverseCharacters", "Reverse a character array in place.",
    "Swap the outermost unprocessed characters, then move both pointers toward the center.",
    "O(n)", "O(1)", [[{"chars": ["a", "b", "c"]}, ["c", "b", "a"]], [{"chars": ["x"]}, ["x"]]], charArray),
  lesson(345, "reverseVowels", "Reverse the order of the vowels while leaving consonants where they were.",
    "Scan from both ends until each pointer identifies a vowel. Swap the pair and continue inward.",
    "O(n)", "O(n)", [[{"s": "hello"}, "holle"], [{"s": "rhythm"}, "rhythm"]], stringInput),
  lesson(557, "reverseEachWord", "Reverse each word individually while preserving the order of the words.",
    "Split at spaces, reverse the characters of each word, and join the transformed words in their original order.",
    "O(n)", "O(n)", [[{"s": "read this"}, "daer siht"], [{"s": "a dog"}, "a god"]], stringInput),
  lesson(541, "reverseBlocks", "Reverse the first k characters in every block of 2k characters.",
    "Visit block starts at a stride of 2k. Reverse from each start up to the smaller of its k-character endpoint and the end of the string.",
    "O(n)", "O(n)", [[{"s": "abcdefg", "k": 2}, "bacdfeg"], [{"s": "abc", "k": 5}, "cba"]], stringK),
  lesson(205, "isomorphic", "Decide whether a consistent one-to-one character substitution converts one string into the other.",
    "Store the mapping in both directions so two source characters cannot claim the same destination.",
    "O(n)", "O(k)", [[{"s": "paper", "t": "title"}, true], [{"s": "ab", "t": "cc"}, false]], twoStrings),
  lesson(290, "wordPattern", "Decide whether a pattern of characters corresponds one-to-one with the words in a sentence.",
    "Match each pattern character to a word and reject a mapping if either side has already been paired differently.",
    "O(n)", "O(n)", [[{"pattern": "abba", "s": "dog cat cat dog"}, true], [{"pattern": "ab", "s": "dog dog"}, false]], patternInput),
  lesson(49, "groupAnagrams", "Group words that are rearrangements of one another.",
    "Sort the characters of each word to get a canonical key. Words with the same key belong in the same group.",
    "O(n × m log m)", "O(n × m)", [[{"words": ["tea", "eat", "bat", "tab", "ate"]}, [["tea", "eat", "ate"], ["bat", "tab"]]], [{"words": ["", ""]}, [["", ""]]]], wordArray),
  lesson(165, "compareVersions", "Compare two dotted version numbers component by component.",
    "Ignore leading zeros in each component and treat missing components as zero. The first unequal component decides the order.",
    "O(n + m)", "O(n + m)", [[{"a": "1.02", "b": "1.2.0"}, 0], [{"a": "2.4", "b": "2.12"}, -1]], versionsInput),
  lesson(6, "zigzag", "Read a zigzag arrangement of a string row by row.",
    "Assign each character to its current row. Reverse the direction whenever you reach the first or last row.",
    "O(n + r)", "O(n + r)", [[{"s": "abcdefg", "rows": 3}, "aebdfcg"], [{"s": "abc", "rows": 1}, "abc"]], stringRows),
  lesson(316, "distinctLetters", "Choose the lexicographically smallest subsequence containing every distinct letter exactly once.",
    "Use a stack and future occurrence counts. Pop a larger final letter only if another copy remains available later.",
    "O(n)", "O(k)", [[{"s": "cbacdcbc"}, "acdb"], [{"s": "bcabc"}, "abc"]], lowercaseInput),
  lesson(402, "removeDigits", "Remove exactly k digits to form the smallest possible nonnegative number.",
    "Pop a larger preceding digit when a smaller digit arrives while removals remain. Any leftover removals come from the end.",
    "O(n)", "O(n)", [[{"s": "1432219", "k": 3}, "1219"], [{"s": "10200", "k": 1}, "200"]], removeDigitsInput),
  lesson(202, "happyNumber", "Repeatedly replace an integer by the sum of its squared decimal digits. Decide whether this process reaches one.",
    "Remember each value reached. A repeated value proves that the same sequence will cycle.",
    "O(log n)", "O(log n)", [[{"n": 19}, true], [{"n": 2}, false]], largeNatural),
  lesson(191, "countBitsOne", "Count the set bits in an unsigned 32-bit integer.",
    "The expression n and n minus one clears the lowest set bit. Repeat until all set bits have been removed.",
    "O(b)", "O(1)", [[{"n": 13}, 3], [{"n": 2147483648}, 1]], unsignedInput),
  lesson(338, "countBitsAll", "Return the number of set bits in every integer from zero through n.",
    "Shifting i right discards its lowest bit. Its count is the smaller integer’s count plus the discarded bit.",
    "O(n)", "O(1)", [[{"n": 5}, [0, 1, 1, 2, 1, 2]], [{"n": 0}, [0]]], smallNatural),
  lesson(231, "powerTwo", "Determine whether a signed integer is a positive power of two.",
    "A power of two has exactly one set bit. Removing that bit must leave zero.",
    "O(1)", "O(1)", [[{"n": 16}, true], [{"n": 18}, false]], signedInput),
  lesson(190, "reverseBits", "Reverse the positions of all 32 bits in an unsigned integer.",
    "Read the low bit of the input and append it to the result at each step. Keep both values unsigned after shifting.",
    "O(b)", "O(1)", [[{"n": 1}, 2147483648], [{"n": 2147483648}, 1]], unsignedInput),
  lesson(504, "baseSeven", "Convert an integer to its base-seven string representation.",
    "Divide the magnitude by seven repeatedly. Each remainder supplies the next digit in reverse order.",
    "O(log n)", "O(log n)", [[{"n": 100}, "202"], [{"n": -7}, "-10"]], signedInput),
  lesson(168, "columnTitle", "Convert a positive column number into an Excel column title.",
    "This alphabet starts at one. Subtract one before taking the remainder so each base-26 digit maps to A through Z.",
    "O(log n)", "O(log n)", [[{"n": 28}, "AB"], [{"n": 701}, "ZY"]], positiveNatural),
  lesson(48, "rotateImage", "Rotate a square matrix ninety degrees clockwise.",
    "Transpose across the main diagonal, then reverse every row. Those two reflections send each cell to its rotated position.",
    "O(n²)", "O(1)", [[{"grid": [[1, 2], [3, 4]]}, [[3, 1], [4, 2]]], [{"grid": [[5]]}, [[5]]]], squareInput),
  lesson(54, "spiral", "Read every cell of a matrix in clockwise spiral order.",
    "Read the four sides of the remaining rectangle, tightening a boundary after each side. Check for an empty rectangle before reading its bottom or left side.",
    "O(m × n)", "O(1)", [[{"grid": [[1, 2, 3], [4, 5, 6]]}, [1, 2, 3, 6, 5, 4]], [{"grid": [[1], [2], [3]]}, [1, 2, 3]]], matrixInput),
  lesson(73, "setMatrixZeroes", "Zero an entire row and column for each zero in the original matrix.",
    "Record the affected rows and columns before writing any zeros. A second pass applies the recorded changes.",
    "O(m × n)", "O(m + n)", [[{"grid": [[1, 0, 3], [4, 5, 6]]}, [[0, 0, 0], [4, 0, 6]]], [{"grid": [[1, 2]]}, [[1, 2]]]], matrixInput),
  lesson(861, "matrixScore", "Maximize the sum of the binary row values by flipping any rows and columns.",
    "A leading one is worth more than every later bit combined, so ensure every row begins with one. Then choose the majority bit in each remaining column.",
    "O(m × n)", "O(1)", [[{"grid": [[0, 0, 1, 1], [1, 0, 1, 0], [1, 1, 0, 0]]}, 39], [{"grid": [[0]]}, 1]], binaryMatrixInput),
  lesson(566, "reshape", "Reshape a matrix in row-major order if its cell count allows the requested dimensions.",
    "The flat index never changes. Divide that index by the new width to locate each row and column in the reshaped result.",
    "O(m × n)", "O(1)", [[{"grid": [[1, 2], [3, 4]], "rows": 1, "cols": 4}, [[1, 2, 3, 4]]], [{"grid": [[1, 2]], "rows": 2, "cols": 2}, [[1, 2]]]], reshapeInput),
  lesson(867, "transpose", "Swap the rows and columns of a matrix.",
    "Build each output row from one complete input column. Position r,c becomes position c,r.",
    "O(m × n)", "O(1)", [[{"grid": [[1, 2, 3], [4, 5, 6]]}, [[1, 4], [2, 5], [3, 6]]], [{"grid": [[9]]}, [[9]]]], matrixInput),
  lesson(463, "islandPerimeter", "Compute the exposed perimeter of land cells in a binary map.",
    "Each land cell contributes four sides. Remove two sides for every shared edge found above or to its left.",
    "O(m × n)", "O(1)", [[{"grid": [[0, 1, 0], [1, 1, 1]]}, 10], [{"grid": [[1, 1]]}, 6]], binaryMatrixInput),
  lesson(733, "floodFill", "Recolor a cell and the four-connected region that shares its original color.",
    "Recolor each cell when adding it to the queue. This records visitation immediately and prevents duplicate queue entries.",
    "O(m × n)", "O(m × n)", [[{"grid": [[1, 1, 0], [1, 0, 1]], "r": 0, "c": 0, "color": 2}, [[2, 2, 0], [2, 0, 1]]], [{"grid": [[0]], "r": 0, "c": 0, "color": 0}, [[0]]]], fillInput),
  lesson(695, "maxIsland", "Find the area of the largest four-connected group of land cells.",
    "Start a stack traversal at each unvisited land cell. Clear each visited cell to keep it out of later traversals.",
    "O(m × n)", "O(m × n)", [[{"grid": [[1, 1, 0], [0, 1, 0], [1, 0, 1]]}, 3], [{"grid": [[0, 0]]}, 0]], binaryMatrixInput),
  lesson(994, "rottingOranges", "Find the minutes required for every fresh orange to rot, or report that some remain unreachable.",
    "Start a breadth-first search from every initially rotten orange. Queue each newly rotten neighbor with a time one minute later.",
    "O(m × n)", "O(m × n)", [[{"grid": [[2, 1, 1], [1, 1, 0], [0, 1, 1]]}, 4], [{"grid": [[2, 0, 1]]}, -1]], orangeInput),
  lesson(1091, "binaryMatrixPath", "Find the length of a shortest open path across a binary square grid, allowing diagonal moves.",
    "Use breadth-first search so cells are reached in nondecreasing path length. Mark cells upon enqueueing to record their first and shortest discovery.",
    "O(n²)", "O(n²)", [[{"grid": [[0, 1], [1, 0]]}, 2], [{"grid": [[1]]}, -1]], squareBinaryInput),
  lesson(1971, "validPath", "Determine whether two vertices are connected in an undirected graph.",
    "Build adjacency lists and explore from the start vertex. If the traversal ends before finding the destination, it is outside the start component.",
    "O(V + E)", "O(V + E)", [[{"n": 4, "edges": [[0, 1], [1, 3]], "start": 0, "end": 3}, true], [{"n": 4, "edges": [[0, 1], [2, 3]], "start": 0, "end": 3}, false]], graphInput),
  lesson(547, "provinceCount", "Count the connected groups in a symmetric city adjacency matrix.",
    "Whenever a city is still unvisited, start a new group and traverse all cities reachable from it.",
    "O(n²)", "O(n)", [[{"grid": [[1, 1, 0], [1, 1, 0], [0, 0, 1]]}, 2], [{"grid": [[1, 1], [1, 1]]}, 1]], squareBinaryInput),
  lesson(841, "visitRooms", "Decide whether the keys in reachable rooms let you enter every room starting from room zero.",
    "Each key defines an outgoing edge. Explore only newly unlocked rooms and compare the visited count with the total number of rooms.",
    "O(V + E)", "O(V)", [[{"rooms": [[1], [2], []]}, true], [{"rooms": [[1], [], [0]]}, false]], roomsInput),
  lesson(997, "townJudge", "Find a person trusted by everyone else who trusts nobody, if one exists.",
    "Add one point for every incoming trust and subtract one per outgoing trust. Only a person with n minus one points meets both conditions.",
    "O(V + E)", "O(V)", [[{"n": 3, "edges": [[1, 3], [2, 3]]}, 3], [{"n": 3, "edges": [[1, 3], [2, 3], [3, 1]]}, -1]], trustInput),
  lesson(210, "courseOrder", "Build an order in which every course comes after its prerequisites, or return an empty list when no order exists.",
    "Start with courses that have zero unmet prerequisites. Each completed course may release its dependent courses.",
    "O(V + E)", "O(V + E)", [[{"n": 4, "edges": [[1, 0], [2, 0], [3, 1], [3, 2]]}, [0, 1, 2, 3]], [{"n": 2, "edges": [[1, 0], [0, 1]]}, []]], courseInput),
  lesson(785, "bipartite", "Determine if an undirected graph can be split into two sides so each edge crosses between them.",
    "Assign opposite colors to adjacent vertices. A conflict occurs if an edge connects two vertices with the same color.",
    "O(V + E)", "O(V)", [[{"rooms": [[1], [0, 2], [1]]}, true], [{"rooms": [[1, 2], [0, 2], [0, 1]]}, false]], roomsInput),
  lesson(1319, "connectNetwork", "Find how many cables must be moved to connect all computers. Return minus one if there are too few cables.",
    "At least n minus one cables are needed. Once that many exist, each move can join two components using a surplus cable from within a component.",
    "O(V + E)", "O(V + E)", [[{"n": 4, "edges": [[0, 1], [0, 2], [1, 2]]}, 1], [{"n": 4, "edges": [[0, 1]]}, -1]], courseInput),
  lesson(1129, "alternatingPaths", "Find shortest paths from vertex zero when consecutive edges must alternate colors.",
    "Record the vertex and last edge color together. Reaching the same vertex with a different last color can enable different next steps.",
    "O(V + E)", "O(V + E)", [[{"n": 3, "red": [[0, 1], [1, 2]], "blue": []}, [0, 1, -1]], [{"n": 3, "red": [[0, 1]], "blue": [[1, 2]]}, [0, 1, 2]]], alternatingInput),
  lesson(797, "allGraphPaths", "List every route from node zero to the final node of a directed acyclic graph.",
    "Extend the current route using outgoing edges, record it upon reaching the destination, and backtrack to explore other routes. P denotes the number of explored route prefixes.",
    "O(P × V + E)", "O(V³)", [[{"rooms": [[1, 2], [3], [3], []]}, [[0, 1, 3], [0, 2, 3]]], [{"rooms": [[1], []]}, [[0, 1]]]], dagInput),
  lesson(63, "obstaclePaths", "Count right-and-down paths across a grid containing obstacles.",
    "A blocked cell resets its path count to zero. An open cell adds the paths from above and from its left.",
    "O(m × n)", "O(n)", [[{"grid": [[0, 0, 0], [0, 1, 0], [0, 0, 0]]}, 2], [{"grid": [[1]]}, 0]], binaryMatrixInput),
  lesson(91, "decodeWays", "Count how many ways a digit string can represent letters numbered one through twenty-six.",
    "A nonzero last digit can extend every decoding of the previous prefix. A valid two-digit ending can extend every decoding two positions back.",
    "O(n)", "O(1)", [[{"s": "226"}, 3], [{"s": "06"}, 0]], digitString),
  lesson(139, "wordBreak", "Decide whether a string can be segmented into dictionary words.",
    "Mark each prefix that can be segmented. Extend only marked prefixes with dictionary words that match at that boundary.",
    "O(n × d × w)", "O(n)", [[{"s": "applepenapple", "words": ["apple", "pen"]}, true], [{"s": "catsandog", "words": ["cats", "dog", "sand", "and", "cat"]}, false]], dictionaryInput),
  lesson(279, "perfectSquares", "Find the fewest perfect square terms that add to n.",
    "Build the answer bottom-up. At each total, try a final square and reuse the best result for the remainder.",
    "O(n√n)", "O(n)", [[{"n": 12}, 3], [{"n": 13}, 2]], boundedAmount),
  lesson(518, "coinWays", "Count combinations of coin denominations that sum to the target, with unlimited coins of each kind.",
    "Process denominations one at a time and walk totals upward. This permits repeated use of the current coin while counting each combination in a fixed denomination order.",
    "O(n × A)", "O(A)", [[{"coins": [1, 2, 5], "amount": 5}, 4], [{"coins": [2], "amount": 3}, 0]], coinInput),
  lesson(416, "partitionEqual", "Decide whether an array can be split into two subsets with equal sum.",
    "Search for half the total. Process each element with a descending capacity loop so the current element cannot be counted twice.",
    "O(n × S)", "O(S)", [[{"nums": [1, 5, 11, 5]}, true], [{"nums": [1, 2, 3, 5]}, false]], partitionInput),
  lesson(494, "targetSum", "Count assignments of plus and minus signs whose total equals the target.",
    "Track a map from intermediate sums to their frequencies. Each new value extends every previous sum in two ways, even when the value is zero.",
    "O(n × S)", "O(S)", [[{"nums": [1, 1, 1, 1, 1], "target": 3}, 5], [{"nums": [0, 1], "target": 1}, 2]], nonnegativeTarget),
  lesson(221, "maximalSquare", "Find the area of the largest square of ones in a binary grid.",
    "At a one cell, extend the smallest square ending above, left, or upper-left. Preserve the diagonal value before overwriting the previous row.",
    "O(m × n)", "O(n)", [[{"grid": [[1, 1, 0], [1, 1, 1]]}, 4], [{"grid": [[0]]}, 0]], binaryMatrixInput),
  lesson(72, "editDistance", "Find the minimum insertions, deletions, and replacements needed to turn one string into another.",
    "The cell for two prefixes compares the three possible final edits. Matching final characters can instead reuse the diagonal cost without an edit.",
    "O(n × m)", "O(n × m)", [[{"s": "horse", "t": "ros"}, 3], [{"s": "", "t": "abc"}, 3]], shortStrings),
  lesson(120, "trianglePath", "Find the minimum downward path sum in a number triangle, moving to adjacent entries on the next row.",
    "Work bottom-up. Each entry adds the smaller of its two reachable child totals.",
    "O(n²)", "O(n)", [[{"grid": [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]]}, 11], [{"grid": [[-2]]}, -2]], triangleInput),
  lesson(22, "generateParentheses", "Generate all valid arrangements of n pairs of parentheses.",
    "An opening parenthesis is allowed until its quota is used. A closing parenthesis is allowed only when there is an unmatched opening parenthesis.",
    "O(n × Catalan(n))", "O(n²)", [[{"n": 3}, ["((()))", "(()())", "(())()", "()(())", "()()()"]], [{"n": 1}, ["()"]]], parenthesesInput),
  lesson(46, "permutations", "Generate all orderings of a list of distinct numbers.",
    "Extend each prefix with every unused value. A complete prefix is one permutation, and returning to an earlier prefix explores a different choice.",
    "O(n × n!)", "O(n³)", [[{"nums": [1, 2, 3]}, [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]], [{"nums": [6]}, [[6]]]], permutationInput),
  lesson(77, "combinations", "List all k-element selections from the integers one through n.",
    "Build each combination in increasing order so no set is repeated. Skip choices that leave too few larger numbers to finish.",
    "O(k × C(n,k))", "O(n × k²)", [[{"n": 4, "k": 2}, [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]], [{"n": 3, "k": 3}, [[1, 2, 3]]]], combinationInput),
  lesson(39, "combinationSum", "List combinations of positive candidates whose sum reaches the target, allowing repeated use.",
    "Extend a prefix only with the current candidate or later candidates, which prevents rearrangements of the same combination. Depth d is at most the target divided by the smallest candidate.",
    "O(n × d × (n + 1)^d)", "O(n × d²)", [[{"nums": [2, 3, 6, 7], "target": 7}, [[2, 2, 3], [7]]], [{"nums": [4, 6], "target": 5}, []]], sumChoices),
  lesson(17, "phoneLetters", "Generate the letter strings a phone keypad digit sequence can represent.",
    "Extend each partial string with every letter on the next digit. A partial string becomes an answer when all digits have been used.",
    "O(n × 4ⁿ)", "O(n²)", [[{"s": "23"}, ["ad", "ae", "af", "bd", "be", "bf", "cd", "ce", "cf"]], [{"s": ""}, []]], phoneInput),
  lesson(496, "nextGreater", "For each query value, find the first greater value to its right in the reference array.",
    "Keep a decreasing stack of values awaiting a greater neighbor. A newly scanned value answers every smaller value it pops.",
    "O(n + m)", "O(n)", [[{"a": [4, 1, 2], "b": [1, 3, 4, 2]}, [-1, 3, -1]], [{"a": [2], "b": [2, 5]}, [5]]], nextGreaterInput),
  lesson(503, "nextGreaterCircular", "Find the next greater value for each element, wrapping from the end to the beginning when needed.",
    "Scan the array twice to expose wraparound candidates. Store indices in the stack so duplicate values can receive independent answers.",
    "O(n)", "O(n)", [[{"nums": [1, 2, 1]}, [2, -1, 2]], [{"nums": [3, 2, 1]}, [-1, 3, 3]]], array),
  lesson(84, "largestRectangle", "Find the largest rectangle that can fit under consecutive histogram bars.",
    "Keep increasing bar heights on a stack. A shorter bar fixes the first right boundary for each taller bar it removes.",
    "O(n)", "O(n)", [[{"nums": [2, 1, 5, 6, 2, 3]}, 10], [{"nums": [2, 4]}, 4]], positive),
  lesson(45, "minJumps", "Find the minimum jumps needed to get from the first position to the last.",
    "Treat positions reachable in the same number of jumps as a layer. Scan that layer to find the furthest endpoint for the next jump.",
    "O(n)", "O(1)", [[{"nums": [2, 3, 1, 1, 4]}, 2], [{"nums": [0]}, 0]], reachableJumps),
  lesson(134, "gasStation", "Find a starting gas station from which you can complete a clockwise circuit.",
    "When the current start cannot reach the next station, no intermediate station can make that failed segment either. Total supply still must cover total cost.",
    "O(n)", "O(1)", [[{"gas": [1, 2, 3, 4, 5], "cost": [3, 4, 5, 1, 2]}, 3], [{"gas": [2, 3, 4], "cost": [3, 4, 3]}, -1]], stations),
];
