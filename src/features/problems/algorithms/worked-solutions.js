export function* binarySearch(nums, target) {
  let left = 0, right = nums.length - 1;
  while (left <= right) {
    const middle = Math.floor((left + right) / 2);
    yield ['Check the midpoint', { nums, left, middle, right, target }];
    if (nums[middle] === target) return middle;
    if (nums[middle] < target) left = middle + 1;
    else right = middle - 1;
  }
  return -1;
}

export function* insertionIndex(nums, target) {
  let left = 0, right = nums.length;
  while (left < right) {
    const middle = Math.floor((left + right) / 2);
    yield ['Compare against the target', { nums, left, middle, right, target }];
    if (nums[middle] < target) left = middle + 1;
    else right = middle;
  }
  return left;
}

export function* moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
      yield ['Extend the nonzero prefix', { nums, read, write }];
    }
  }
  return nums;
}

export function* missingNumber(nums) {
  let remaining = nums.length * (nums.length + 1) / 2;
  for (const value of nums) {
    remaining -= value;
    yield ['Subtract an observed value', { nums, value, remaining }];
  }
  return remaining;
}

export function* runningSum(nums) {
  const output = [];
  let sum = 0;
  for (const value of nums) {
    sum += value;
    output.push(sum);
    yield ['Record the next prefix', { nums, output, value, sum }];
  }
  return output;
}

export function* pivotIndex(nums) {
  const total = nums.reduce((sum, n) => sum + n, 0);
  let left = 0;
  for (let index = 0; index < nums.length; index++) {
    const right = total - left - nums[index];
    yield ['Compare both sides', { nums, index, left, right }];
    if (left === right) return index;
    left += nums[index];
  }
  return -1;
}

export function* maxConsecutive(nums) {
  let run = 0, best = 0;
  for (const value of nums) {
    run = value === 1 ? run + 1 : 0;
    best = Math.max(best, run);
    yield ['Update the current and best runs', { nums, value, run, best }];
  }
  return best;
}

export function* thirdMax(nums) {
  const top = [];
  for (const value of nums) {
    if (!top.includes(value)) {
      top.push(value);
      top.sort((a, b) => b - a);
      if (top.length > 3) top.pop();
      yield ['Keep the largest distinct values', { top, value }];
    }
  }
  return top.length === 3 ? top[2] : top[0];
}

export function* palindrome(s) {
  let left = 0, right = s.length - 1;
  while (left < right) {
    if (!/[a-z0-9]/i.test(s[left])) { left++; continue; }
    if (!/[a-z0-9]/i.test(s[right])) { right--; continue; }
    const match = s[left].toLowerCase() === s[right].toLowerCase();
    yield ['Compare the outer characters', { left, right, first: s[left], last: s[right] }];
    if (!match) return false;
    left++;
    right--;
  }
  return true;
}

export function* anagram(s, t) {
  if (s.length !== t.length) return false;
  const counts = new Map();
  for (const char of s) {
    counts.set(char, (counts.get(char) ?? 0) + 1);
    yield ['Count a source character', { char, counts: [...counts] }];
  }
  for (const char of t) {
    if (!counts.get(char)) return false;
    counts.set(char, counts.get(char) - 1);
    yield ['Spend a character count', { char, counts: [...counts] }];
  }
  return true;
}

export function* subsequence(s, t) {
  let matched = 0;
  for (const char of t) {
    if (char === s[matched]) matched++;
    yield ['Read the next available character', { char, matched, wanted: s }];
    if (matched === s.length) break;
  }
  return matched === s.length;
}

export function* lastWord(s) {
  let index = s.length - 1;
  let length = 0;
  while (index >= 0 && s[index] === ' ') index--;
  while (index >= 0 && s[index] !== ' ') {
    length++;
    yield ['Count a letter in the final word', { index, character: s[index], length }];
    index--;
  }
  return length;
}

export function* jewels(s, t) {
  const gems = new Set(s);
  let count = 0;
  for (const stone of t) {
    if (gems.has(stone)) count++;
    yield ['Check whether the stone is a jewel', { stone, jewels: s, count }];
  }
  return count;
}

export function* fibonacci(n) {
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) {
    [a, b] = [b, a + b];
    yield ['Advance the Fibonacci pair', { index: i + 1, current: a, next: b }];
  }
  return a;
}

export function* stairsCost(cost) {
  let previous = 0, current = 0;
  for (let step = 2; step <= cost.length; step++) {
    const fromTwoBack = previous + cost[step - 2];
    const fromOneBack = current + cost[step - 1];
    [previous, current] = [current, Math.min(fromTwoBack, fromOneBack)];
    yield ['Choose the less expensive arrival', { cost, step, fromTwoBack, fromOneBack, current }];
  }
  return current;
}

export function* stockProfit(prices) {
  let profit = 0;
  for (let day = 1; day < prices.length; day++) {
    const change = prices[day] - prices[day - 1];
    if (change > 0) profit += change;
    yield ['Record any positive price change', { prices, day, change, profit }];
  }
  return profit;
}

export function* majority(nums) {
  let candidate, balance = 0;
  for (const value of nums) {
    if (balance === 0) candidate = value;
    balance += value === candidate ? 1 : -1;
    yield ['Cancel a pair or increase the balance', { nums, value, candidate, balance }];
  }
  return candidate;
}

export function* sortedSquares(nums) {
  const output = new Array(nums.length).fill(null);
  let left = 0, right = nums.length - 1;
  for (let write = right; write >= 0; write--) {
    const takeLeft = Math.abs(nums[left]) >= Math.abs(nums[right]);
    const value = takeLeft ? nums[left++] : nums[right--];
    output[write] = value * value;
    yield ['Place the largest remaining square', { nums, output, write, value }];
  }
  return output;
}

export function* bestAltitude(gain) {
  let altitude = 0, highest = 0;
  for (const change of gain) {
    altitude += change;
    highest = Math.max(highest, altitude);
    yield ['Update the altitude and maximum', { change, altitude, highest }];
  }
  return highest;
}

export function* dominantIndex(nums) {
  let largest = -1, second = -1, index = -1;
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] > largest) {
      second = largest;
      largest = nums[i];
      index = i;
    } else second = Math.max(second, nums[i]);
    yield ['Track the two largest values', { nums, i, largest, second, index }];
  }
  return largest >= 2 * second ? index : -1;
}

export function* repeatedCharacter(s) {
  const seen = new Set();
  for (const char of s) {
    const repeated = seen.has(char);
    yield ['Check whether this character already appeared', { char, seen: [...seen] }];
    if (repeated) return char;
    seen.add(char);
  }
  return '';
}

export function* firstUnique(s) {
  const counts = new Map();
  for (const char of s) {
    counts.set(char, (counts.get(char) ?? 0) + 1);
    yield ['Count this character', { counts: [...counts], char }];
  }
  for (let index = 0; index < s.length; index++) {
    const frequency = counts.get(s[index]);
    yield ['Check this position for uniqueness', { index, char: s[index], frequency }];
    if (frequency === 1) return index;
  }
  return -1;
}

export function* buildNote(note, magazine) {
  const available = new Map();
  for (const char of magazine) available.set(char, (available.get(char) ?? 0) + 1);
  for (const char of note) {
    const count = available.get(char) ?? 0;
    yield ['Check the supply of the next letter', { char, count, available: [...available] }];
    if (count === 0) return false;
    available.set(char, count - 1);
  }
  return true;
}

export function* intersection(a, b) {
  const available = new Set(a), output = new Set();
  for (const value of b) {
    if (available.has(value)) output.add(value);
    yield ['Look for this value in the first array', { b, value, shared: [...output] }];
  }
  return [...output];
}

export function* sortedParity(nums) {
  let left = 0, right = nums.length - 1;
  while (left < right) {
    if (nums[left] % 2 === 0) left++;
    else {
      [nums[left], nums[right]] = [nums[right], nums[left]];
      right--;
    }
    yield ['Extend a partition of known parity', { nums, left, right }];
  }
  return nums;
}

export function* digitSumDifference(nums) {
  let difference = 0;
  for (const value of nums) {
    difference += value;
    let remaining = value;
    while (remaining > 0) {
      difference -= remaining % 10;
      remaining = Math.floor(remaining / 10);
      yield ['Subtract the last remaining digit', { value, remaining, difference }];
    }
  }
  return Math.abs(difference);
}

export function* reverseWords(s) {
  const words = s.trim().split(/ +/);
  const output = [];
  for (let i = words.length - 1; i >= 0; i--) {
    output.push(words[i]);
    yield ['Append the next word in reverse order', { words, i, output }];
  }
  return output.join(' ');
}

export function* arraySign(nums) {
  let sign = 1;
  for (const value of nums) {
    sign *= Math.sign(value);
    yield ['Combine the signs without multiplying magnitudes', { nums, value, sign }];
    if (sign === 0) return 0;
  }
  return sign;
}

export function* commonPrefix(words) {
  for (let i = 0; i < words[0].length; i++) {
    const letter = words[0][i];
    const match = words.every(word => word[i] === letter);
    yield ['Compare the same column of every word', { words, column: i, letter }];
    if (!match) return words[0].slice(0, i);
  }
  return words[0];
}

export function* integerPalindrome(x) {
  if (x < 0 || (x !== 0 && x % 10 === 0)) return false;
  let reversed = 0;
  while (x > reversed) {
    reversed = reversed * 10 + x % 10;
    x = Math.floor(x / 10);
    yield ['Move one digit into the reversed half', { remaining: x, reversed }];
  }
  return x === reversed || x === Math.floor(reversed / 10);
}

export function* searchRange(nums, target) {
  function boundary(after) {
    let left = 0, right = nums.length;
    while (left < right) {
      const middle = Math.floor((left + right) / 2);
      if (nums[middle] < target || (after && nums[middle] === target)) left = middle + 1;
      else right = middle;
    }
    return left;
  }
  const first = boundary(false);
  yield ['Find the first position at or above the target', { nums, first, target }];
  if (nums[first] !== target) return [-1, -1];
  const last = boundary(true) - 1;
  yield ['Find the final position equal to the target', { nums, first, last, target }];
  return [first, last];
}

export function* houseRobberCircle(nums) {
  if (nums.length === 1) return nums[0];
  let best = 0;
  for (let start = 0; start < 2; start++) {
    let previous = 0, current = 0;
    const end = nums.length - 1 + start;
    for (let i = start; i < end; i++) {
      [previous, current] = [current, Math.max(current, previous + nums[i])];
      yield ['Compare taking this house with skipping it', { nums, start, end, index: i, bestInRange: current }];
    }
    best = Math.max(best, current);
  }
  return best;
}

export function* uniquePaths(m, n) {
  const counts = new Array(n).fill(1);
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      counts[c] += counts[c - 1];
      yield ['Add the paths from above and from the left', { row: r, column: c, counts }];
    }
  }
  return counts[n - 1];
}

export function* minPathSum(grid) {
  const sums = new Array(grid[0].length).fill(Infinity);
  sums[0] = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < sums.length; c++) {
      sums[c] = grid[r][c] + Math.min(sums[c], c ? sums[c - 1] : Infinity);
      yield ['Extend the cheaper path into this cell', { row: r, column: c, sums }];
    }
  }
  return sums.at(-1);
}

export function* maxProduct(nums) {
  let low = nums[0], high = nums[0], best = high;
  for (let i = 1; i < nums.length; i++) {
    const products = [nums[i], nums[i] * low, nums[i] * high];
    low = Math.min(...products);
    high = Math.max(...products);
    best = Math.max(best, high);
    yield ['Compare starting fresh with extending either extreme', { nums, index: i, low, high, best }];
  }
  return best;
}

export function* majorityThird(nums) {
  let a, b, countA = 0, countB = 0;
  for (const value of nums) {
    if (value === a) countA++;
    else if (value === b) countB++;
    else if (countA === 0) { a = value; countA = 1; }
    else if (countB === 0) { b = value; countB = 1; }
    else { countA--; countB--; }
    yield ['Update the two surviving candidates', { value, a: a ?? 'None', b: b ?? 'None', countA, countB }];
  }
  const output = [a, b].filter(candidate => nums.filter(value => value === candidate).length > nums.length / 3);
  return output;
}

export function* searchMatrix(matrix, target) {
  const width = matrix[0].length;
  let left = 0, right = matrix.length * width - 1;
  while (left <= right) {
    const middle = Math.floor((left + right) / 2);
    const r = Math.floor(middle / width), c = middle % width;
    const value = matrix[r][c];
    yield ['Map the midpoint back to the matrix', { row: r, column: c, value, target, left, right }];
    if (value === target) return true;
    if (value < target) left = middle + 1;
    else right = middle - 1;
  }
  return false;
}

export function* longestConsecutive(nums) {
  const unique = new Set(nums);
  let best = 0;
  for (const start of unique) {
    if (unique.has(start - 1)) continue;
    let next = start + 1;
    while (unique.has(next)) next++;
    best = Math.max(best, next - start);
    yield ['Measure a run from its smallest value', { start, end: next - 1, best }];
  }
  return best;
}

export function* rotateArray(nums, k) {
  if (nums.length === 0) return nums;
  k %= nums.length;
  const ranges = [[0, nums.length - 1], [0, k - 1], [k, nums.length - 1]];
  for (const [start, end] of ranges) {
    let left = start, right = end;
    while (left < right) {
      [nums[left], nums[right]] = [nums[right], nums[left]];
      yield ['Swap the endpoints of this reversal', { nums, left, right, start, end }];
      left++;
      right--;
    }
  }
  return nums;
}

export function* hIndex(citations) {
  const frequency = new Array(citations.length + 1).fill(0);
  for (const count of citations) frequency[Math.min(count, citations.length)]++;
  let papers = 0;
  for (let h = citations.length; h >= 0; h--) {
    papers += frequency[h];
    yield ['Count papers meeting this citation threshold', { frequency, h, papers }];
    if (papers >= h) return h;
  }
  return 0;
}
