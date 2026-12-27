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

export function* removeDuplicates(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (write === 0 || nums[read] !== nums[write - 1]) nums[write++] = nums[read];
    yield ['Extend the distinct prefix', { nums, read, write }];
  }
  nums.length = write;
  return nums;
}

export function* removeElement(nums, target) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== target) nums[write++] = nums[read];
    yield ['Retain the current value if it differs from the target', { nums, read, write, target }];
  }
  nums.length = write;
  return nums;
}

export function* plusOne(digits) {
  for (let i = digits.length - 1; i >= 0; i--) {
    digits[i] = (digits[i] + 1) % 10;
    yield ['Apply the carry to this digit', { digits, index: i }];
    if (digits[i] !== 0) return digits;
  }
  digits.unshift(1);
  return digits;
}

export function* sortColors(nums) {
  let low = 0, read = 0, high = nums.length - 1;
  while (read <= high) {
    if (nums[read] === 0) {
      [nums[low], nums[read]] = [nums[read], nums[low]];
      low++;
      read++;
    } else if (nums[read] === 2) {
      [nums[read], nums[high]] = [nums[high], nums[read]];
      high--;
    } else read++;
    yield ['Grow the classified regions', { nums, low, read, high }];
  }
  return nums;
}

export function* retainTwo(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (write < 2 || nums[read] !== nums[write - 2]) nums[write++] = nums[read];
    yield ['Keep at most two copies', { nums, read, write }];
  }
  nums.length = write;
  return nums;
}

export function* mergeSorted(left, right) {
  const result = [...left, ...right];
  let i = left.length - 1, j = right.length - 1;
  for (let write = result.length - 1; j >= 0; write--) {
    result[write] = i >= 0 && left[i] > right[j] ? left[i--] : right[j--];
    yield ['Place the larger unread endpoint', { result, i, j, write }];
  }
  return result;
}

export function* twoSumSorted(nums, target) {
  let left = 0, right = nums.length - 1;
  while (left < right) {
    const sum = nums[left] + nums[right];
    yield ['Compare the endpoint sum with the target', { nums, left, right, sum, target }];
    if (sum === target) return [left + 1, right + 1];
    if (sum < target) left++;
    else right--;
  }
  return [];
}

export function* nearDuplicate(nums, k) {
  const last = new Map();
  for (let i = 0; i < nums.length; i++) {
    const previous = last.get(nums[i]);
    yield ['Compare with the most recent copy', { nums, index: i, previous: previous ?? 'None' }];
    if (previous !== undefined && i - previous <= k) return true;
    last.set(nums[i], i);
  }
  return false;
}

export function* countedIntersection(a, b) {
  const counts = new Map(), output = [];
  for (const value of a) counts.set(value, (counts.get(value) ?? 0) + 1);
  for (const value of b) {
    if (counts.get(value) > 0) {
      output.push(value);
      counts.set(value, counts.get(value) - 1);
    }
    yield ['Consume one matching copy if available', { value, output, counts: [...counts] }];
  }
  return output;
}

export function* disappeared(nums) {
  for (const value of nums) {
    const index = Math.abs(value) - 1;
    nums[index] = -Math.abs(nums[index]);
    yield ['Mark the value as present', { nums, index }];
  }
  const missing = [];
  for (let i = 0; i < nums.length; i++) if (nums[i] > 0) missing.push(i + 1);
  return missing;
}

export function* maxAverage(nums, k) {
  let sum = 0, best = -Infinity;
  for (let i = 0; i < nums.length; i++) {
    sum += nums[i];
    if (i >= k) sum -= nums[i - k];
    if (i + 1 >= k) best = Math.max(best, sum);
    yield ['Update the rolling sum', { nums, right: i, sum, best }];
  }
  return best / k;
}

export function* visitPoints(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = Math.abs(points[i][0] - points[i - 1][0]);
    const dy = Math.abs(points[i][1] - points[i - 1][1]);
    total += Math.max(dx, dy);
    yield ['Add the length of this leg', { points, i, dx, dy, total }];
  }
  return total;
}

export function* rotatedMin(nums) {
  let low = 0, high = nums.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    yield ['Locate the half containing the drop', { nums, low, middle, high }];
    if (nums[middle] > nums[high]) low = middle + 1;
    else high = middle;
  }
  return nums[low];
}

export function* peakIndex(nums) {
  let low = 0, high = nums.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    yield ['Follow the slope toward a peak', { nums, low, middle, high }];
    if (nums[middle] < nums[middle + 1]) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function* mountainPeak(nums) {
  let low = 1, high = nums.length - 2;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    yield ['Check whether the slope still rises', { nums, low, middle, high }];
    if (nums[middle] < nums[middle + 1]) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function* floorSqrt(n) {
  let low = 0, high = n;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    yield ['Test whether the candidate square fits', { low, middle, high, n }];
    if (middle <= n / middle) low = middle;
    else high = middle - 1;
  }
  return low;
}

export function* perfectSquare(n) {
  let low = 0, high = Math.min(n, 46341);
  while (low <= high) {
    const middle = Math.floor((low + high) / 2), square = middle * middle;
    yield ['Compare the square with the requested value', { low, middle, high, square, n }];
    if (square === n) return true;
    if (square < n) low = middle + 1;
    else high = middle - 1;
  }
  return false;
}

export function* guessNumber(n, pick) {
  let low = 1, high = n;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2), feedback = Math.sign(pick - middle);
    yield ['Ask for feedback about the midpoint', { low, middle, high, feedback }];
    if (feedback === 0) return middle;
    if (feedback > 0) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}

export function* firstBad(n, first) {
  let low = 1, high = n;
  while (low < high) {
    const middle = Math.floor((low + high) / 2), bad = middle >= first;
    yield ['Check this version', { low, middle, high, bad }];
    if (bad) high = middle;
    else low = middle + 1;
  }
  return low;
}

export function* coinsRows(n) {
  let low = 0, high = Math.min(n, 65536);
  while (low < high) {
    const middle = Math.ceil((low + high) / 2), required = middle * (middle + 1) / 2;
    yield ['Check whether this many rows fit', { low, middle, high, required, n }];
    if (required <= n) low = middle;
    else high = middle - 1;
  }
  return low;
}

export function* addBinary(a, b) {
  let i = a.length - 1, j = b.length - 1, carry = 0;
  const digits = [];
  while (i >= 0 || j >= 0 || carry) {
    const sum = Number(a[i--] ?? 0) + Number(b[j--] ?? 0) + carry;
    digits.push(sum % 2);
    carry = Math.floor(sum / 2);
    yield ['Write one binary column', { digits, carry, sum }];
  }
  return digits.reverse().join('');
}

export function* addDecimal(a, b) {
  let i = a.length - 1, j = b.length - 1, carry = 0;
  const digits = [];
  while (i >= 0 || j >= 0 || carry) {
    const sum = Number(a[i--] ?? 0) + Number(b[j--] ?? 0) + carry;
    digits.push(sum % 10);
    carry = Math.floor(sum / 10);
    yield ['Write one decimal column', { digits, carry, sum }];
  }
  return digits.reverse().join('');
}

export function* reverseCharacters(chars) {
  let left = 0, right = chars.length - 1;
  while (left < right) {
    [chars[left], chars[right]] = [chars[right], chars[left]];
    yield ['Swap the outside pair', { chars, left, right }];
    left++;
    right--;
  }
  return chars;
}

export function* reverseVowels(s) {
  const chars = [...s];
  let left = 0, right = chars.length - 1;
  while (left < right) {
    if (!/[aeiou]/i.test(chars[left])) left++;
    else if (!/[aeiou]/i.test(chars[right])) right--;
    else {
      [chars[left], chars[right]] = [chars[right], chars[left]];
      yield ['Swap the outermost remaining vowels', { chars, left, right }];
      left++;
      right--;
    }
  }
  return chars.join('');
}

export function* reverseEachWord(s) {
  const words = s.split(' ');
  for (let i = 0; i < words.length; i++) {
    words[i] = [...words[i]].reverse().join('');
    yield ['Reverse the current word', { words, index: i }];
  }
  return words.join(' ');
}

export function* reverseBlocks(s, k) {
  const chars = [...s];
  for (let start = 0; start < chars.length; start += 2 * k) {
    let left = start, right = Math.min(start + k, chars.length) - 1;
    while (left < right) {
      [chars[left], chars[right]] = [chars[right], chars[left]];
      yield ['Swap a pair in the first half of the block', { chars, start, left, right }];
      left++;
      right--;
    }
  }
  return chars.join('');
}

export function* isomorphic(s, t) {
  if (s.length !== t.length) return false;
  const forward = new Map(), backward = new Map();
  for (let i = 0; i < s.length; i++) {
    const a = s[i], b = t[i];
    const conflict = (forward.has(a) && forward.get(a) !== b) || (backward.has(b) && backward.get(b) !== a);
    yield ['Check the pair in both directions', { a, b, mappings: [...forward], conflict }];
    if (conflict) return false;
    forward.set(a, b);
    backward.set(b, a);
  }
  return true;
}

export function* wordPattern(pattern, s) {
  const words = s.split(' ');
  if (words.length !== pattern.length) return false;
  const mapping = new Map(), used = new Set();
  for (let i = 0; i < words.length; i++) {
    const symbol = pattern[i], word = words[i];
    yield ['Check the next symbol and word', { symbol, word, mappings: [...mapping] }];
    if (mapping.has(symbol)) {
      if (mapping.get(symbol) !== word) return false;
    } else {
      if (used.has(word)) return false;
      mapping.set(symbol, word);
      used.add(word);
    }
  }
  return true;
}

export function* groupAnagrams(words) {
  const groups = new Map();
  for (const word of words) {
    const key = [...word].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
    yield ['Put the word in its canonical group', { word, key, groups: [...groups.values()] }];
  }
  return [...groups.values()];
}

export function* compareVersions(a, b) {
  const left = a.split('.'), right = b.split('.');
  for (let i = 0; i < Math.max(left.length, right.length); i++) {
    const x = Number(left[i] ?? 0), y = Number(right[i] ?? 0);
    yield ['Compare the corresponding revisions', { index: i, left: x, right: y }];
    if (x !== y) return x < y ? -1 : 1;
  }
  return 0;
}

export function* zigzag(s, rows) {
  if (rows === 1) return s;
  const lines = Array.from({ length: rows }, () => []);
  let current = 0, direction = 1;
  for (const char of s) {
    lines[current].push(char);
    yield ['Append a character to its zigzag row', { char, current, lines }];
    if (current === 0) direction = 1;
    if (current === rows - 1) direction = -1;
    current += direction;
  }
  return lines.flat().join('');
}

export function* distinctLetters(s) {
  const remaining = new Map(), included = new Set(), stack = [];
  for (const c of s) remaining.set(c, (remaining.get(c) ?? 0) + 1);
  for (const c of s) {
    remaining.set(c, remaining.get(c) - 1);
    if (!included.has(c)) {
      while (stack.length && stack.at(-1) > c && remaining.get(stack.at(-1)) > 0) included.delete(stack.pop());
      stack.push(c);
      included.add(c);
    }
    yield ['Maintain the smallest feasible prefix', { current: c, stack, remaining: [...remaining] }];
  }
  return stack.join('');
}

export function* removeDigits(s, k) {
  const stack = [];
  for (const digit of s) {
    while (k > 0 && stack.length && stack.at(-1) > digit) {
      stack.pop();
      k--;
    }
    stack.push(digit);
    yield ['Keep the smallest possible leading digits', { digit, stack, removals: k }];
  }
  if (k > 0) stack.length -= k;
  return stack.join('').replace(/^0+/, '') || '0';
}

export function* happyNumber(n) {
  const seen = new Set();
  while (n !== 1 && !seen.has(n)) {
    seen.add(n);
    let next = 0;
    for (let x = n; x > 0; x = Math.floor(x / 10)) next += (x % 10) ** 2;
    yield ['Compute the next digit-square sum', { current: n, next, seen: [...seen] }];
    n = next;
  }
  return n === 1;
}

export function* countBitsOne(n) {
  let count = 0;
  while (n !== 0) {
    n = (n & (n - 1)) >>> 0;
    count++;
    yield ['Clear the lowest set bit', { remaining: n.toString(2), count }];
  }
  return count;
}

export function* countBitsAll(n) {
  const counts = [0];
  for (let i = 1; i <= n; i++) {
    counts.push(counts[i >> 1] + (i & 1));
    yield ['Reuse the count after removing the last bit', { number: i, counts }];
  }
  return counts;
}

export function* powerTwo(n) {
  const remaining = n & (n - 1);
  yield ['Check the bits left after removing the lowest one', { n, binary: (n >>> 0).toString(2), remaining }];
  return n > 0 && remaining === 0;
}

export function* reverseBits(n) {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    const bit = n & 1;
    result = ((result << 1) | bit) >>> 0;
    n >>>= 1;
    yield ['Transfer a bit into the reversed value', { index: i, bit, result: result.toString(2), remaining: n.toString(2) }];
  }
  return result;
}

export function* baseSeven(n) {
  if (n === 0) return '0';
  let remaining = Math.abs(n);
  const digits = [];
  while (remaining > 0) {
    digits.push(remaining % 7);
    remaining = Math.floor(remaining / 7);
    yield ['Extract the next base-seven digit', { remaining, digits }];
  }
  return (n < 0 ? '-' : '') + digits.reverse().join('');
}

export function* columnTitle(n) {
  const chars = [];
  while (n > 0) {
    n--;
    chars.push(String.fromCharCode(65 + (n % 26)));
    n = Math.floor(n / 26);
    yield ['Extract the next one-based base-26 digit', { chars, remaining: n }];
  }
  return chars.reverse().join('');
}

export function* rotateImage(matrix) {
  for (let r = 0; r < matrix.length; r++) {
    for (let c = r + 1; c < matrix.length; c++) {
      [matrix[r][c], matrix[c][r]] = [matrix[c][r], matrix[r][c]];
      yield ['Swap across the main diagonal', { matrix, r, c }];
    }
  }
  for (let r = 0; r < matrix.length; r++) {
    matrix[r].reverse();
    yield ['Reflect this row horizontally', { matrix, r }];
  }
  return matrix;
}

export function* spiral(matrix) {
  const output = [];
  let top = 0, bottom = matrix.length - 1, left = 0, right = matrix[0].length - 1;
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) output.push(matrix[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) output.push(matrix[r][right]);
    right--;
    if (top <= bottom) {
      for (let c = right; c >= left; c--) output.push(matrix[bottom][c]);
      bottom--;
    }
    if (left <= right) {
      for (let r = bottom; r >= top; r--) output.push(matrix[r][left]);
      left++;
    }
    yield ['Finish one perimeter and shrink the rectangle', { output, top, bottom, left, right }];
  }
  return output;
}

export function* setMatrixZeroes(matrix) {
  const rows = new Set(), columns = new Set();
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[0].length; c++) {
      if (matrix[r][c] === 0) {
        rows.add(r);
        columns.add(c);
        yield ['Remember an original zero', { r, c, rows: [...rows], columns: [...columns] }];
      }
    }
  }
  for (let r = 0; r < matrix.length; r++) {
    for (let c = 0; c < matrix[0].length; c++) if (rows.has(r) || columns.has(c)) matrix[r][c] = 0;
    yield ['Apply the recorded changes to this row', { matrix, r }];
  }
  return matrix;
}

export function* matrixScore(matrix) {
  let score = 0;
  for (let c = 0; c < matrix[0].length; c++) {
    let ones = 0;
    for (const row of matrix) if (row[c] === row[0]) ones++;
    const usedOnes = Math.max(ones, matrix.length - ones);
    score = score * 2 + usedOnes;
    yield ['Choose the better orientation for this column', { column: c, ones, usedOnes, score }];
  }
  return score;
}

export function* reshape(matrix, rows, cols) {
  const width = matrix[0].length;
  if (matrix.length * width !== rows * cols) return matrix;
  const result = [];
  for (let r = 0; r < rows; r++) {
    const next = [];
    for (let c = 0; c < cols; c++) {
      const index = r * cols + c;
      next.push(matrix[Math.floor(index / width)][index % width]);
    }
    result.push(next);
    yield ['Write a row in the new shape', { result, r }];
  }
  return result;
}

export function* transpose(matrix) {
  const output = [];
  for (let c = 0; c < matrix[0].length; c++) {
    output.push(matrix.map(row => row[c]));
    yield ['Read this column into an output row', { matrix, output, column: c }];
  }
  return output;
}

export function* islandPerimeter(grid) {
  let perimeter = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] !== 1) continue;
      perimeter += 4 - 2 * (grid[r - 1]?.[c] ?? 0) - 2 * (grid[r][c - 1] ?? 0);
      yield ['Account for this cell and previously seen shared edges', { grid, r, c, perimeter }];
    }
  }
  return perimeter;
}

export function* floodFill(grid, r, c, color) {
  const old = grid[r][c];
  if (old === color) return grid;
  const queue = [[r, c]];
  grid[r][c] = color;
  for (let head = 0; head < queue.length; head++) {
    const [x, y] = queue[head];
    for (const [a, b] of [[x - 1,y],[x + 1,y],[x,y - 1],[x,y + 1]]) {
      if (grid[a]?.[b] === old) {
        grid[a][b] = color;
        queue.push([a, b]);
      }
    }
    yield ['Recolor matching neighbors and enqueue them', { grid, current: [x, y], pending: queue.slice(head + 1) }];
  }
  return grid;
}

export function* maxIsland(grid) {
  let best = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 0) continue;
      const stack = [[r,c]];
      grid[r][c] = 0;
      let area = 0;
      while (stack.length) {
        const [x,y] = stack.pop();
        area++;
        for (const [a,b] of [[x - 1,y],[x + 1,y],[x,y - 1],[x,y + 1]]) {
          if (grid[a]?.[b] === 1) {
            grid[a][b] = 0;
            stack.push([a,b]);
          }
        }
        best = Math.max(best, area);
        yield ['Visit another cell of the current island', { grid, area, best, stack }];
      }
    }
  }
  return best;
}

export function* rottingOranges(grid) {
  let fresh = 0, minutes = 0;
  const queue = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c] === 1) fresh++;
      if (grid[r][c] === 2) queue.push([r,c,0]);
    }
  }
  for (let head = 0; head < queue.length; head++) {
    const [r,c,time] = queue[head];
    minutes = time;
    for (const [a,b] of [[r - 1,c],[r + 1,c],[r,c - 1],[r,c + 1]]) {
      if (grid[a]?.[b] === 1) {
        grid[a][b] = 2;
        queue.push([a,b,time + 1]);
        fresh--;
      }
    }
    yield ['Spread rot from this cell', { grid, current: [r,c], minute: time, fresh }];
  }
  return fresh === 0 ? minutes : -1;
}

export function* binaryMatrixPath(grid) {
  const end = grid.length - 1;
  if (grid[0][0] || grid[end][end]) return -1;
  const queue = [[0,0,1]];
  grid[0][0] = 1;
  for (let head = 0; head < queue.length; head++) {
    const [r,c,distance] = queue[head];
    if (r === end && c === end) return distance;
    for (let a = r - 1; a <= r + 1; a++) {
      for (let b = c - 1; b <= c + 1; b++) {
        if (grid[a]?.[b] === 0) {
          grid[a][b] = 1;
          queue.push([a,b,distance + 1]);
        }
      }
    }
    yield ['Discover the next reachable neighbors', { current: [r,c], distance, frontier: queue.slice(head + 1) }];
  }
  return -1;
}

export function* validPath(n, edges, start, end) {
  const graph = Array.from({ length: n }, () => []);
  for (const [a,b] of edges) {
    graph[a].push(b);
    graph[b].push(a);
  }
  const queue = [start], seen = new Set(queue);
  for (let head = 0; head < queue.length; head++) {
    const vertex = queue[head];
    if (vertex === end) return true;
    for (const next of graph[vertex]) {
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
    yield ['Visit the neighbors of this vertex', { vertex, visited: [...seen], pending: queue.slice(head + 1) }];
  }
  return false;
}

export function* provinceCount(matrix) {
  const seen = new Set();
  let groups = 0;
  for (let start = 0; start < matrix.length; start++) {
    if (seen.has(start)) continue;
    const stack = [start];
    seen.add(start);
    groups++;
    while (stack.length) {
      const city = stack.pop();
      for (let next = 0; next < matrix.length; next++) {
        if (matrix[city][next] && !seen.has(next)) {
          seen.add(next);
          stack.push(next);
        }
      }
      yield ['Explore the current province', { city, groups, seen: [...seen], stack }];
    }
  }
  return groups;
}

export function* visitRooms(rooms) {
  const seen = new Set([0]), stack = [0];
  while (stack.length) {
    const room = stack.pop();
    for (const key of rooms[room]) {
      if (!seen.has(key)) {
        seen.add(key);
        stack.push(key);
      }
    }
    yield ['Unlock the rooms reachable with these keys', { room, keys: rooms[room], seen: [...seen], stack }];
  }
  return seen.size === rooms.length;
}

export function* townJudge(n, trust) {
  const score = new Array(n + 1).fill(0);
  for (const [a,b] of trust) {
    score[a]--;
    score[b]++;
    yield ['Apply one directed trust relationship', { from: a, to: b, scores: score.slice(1) }];
  }
  for (let i = 1; i <= n; i++) if (score[i] === n - 1) return i;
  return -1;
}

export function* courseOrder(n, prerequisites) {
  const outgoing = Array.from({ length: n }, () => []), needed = new Array(n).fill(0);
  for (const [course, requirement] of prerequisites) {
    outgoing[requirement].push(course);
    needed[course]++;
  }
  const order = [];
  for (let i = 0; i < n; i++) if (needed[i] === 0) order.push(i);
  for (let head = 0; head < order.length; head++) {
    const completed = order[head];
    for (const next of outgoing[completed]) if (--needed[next] === 0) order.push(next);
    yield ['Complete a ready course and release its dependents', { completed, needed, order }];
  }
  return order.length === n ? order : [];
}

export function* bipartite(graph) {
  const color = new Array(graph.length).fill(0);
  for (let start = 0; start < graph.length; start++) {
    if (color[start]) continue;
    const queue = [start];
    color[start] = 1;
    for (let head = 0; head < queue.length; head++) {
      const vertex = queue[head];
      for (const next of graph[vertex]) {
        if (color[next] === color[vertex]) return false;
        if (color[next] === 0) {
          color[next] = -color[vertex];
          queue.push(next);
        }
      }
      yield ['Assign the opposite color to each new neighbor', { vertex, color, pending: queue.slice(head + 1) }];
    }
  }
  return true;
}

export function* connectNetwork(n, edges) {
  if (edges.length < n - 1) return -1;
  const graph = Array.from({ length: n }, () => []);
  for (const [a,b] of edges) {
    graph[a].push(b);
    graph[b].push(a);
  }
  const visited = new Set();
  let groups = 0;
  for (let start = 0; start < n; start++) {
    if (visited.has(start)) continue;
    groups++;
    const stack = [start];
    visited.add(start);
    while (stack.length) {
      const node = stack.pop();
      for (const next of graph[node]) {
        if (!visited.has(next)) {
          visited.add(next);
          stack.push(next);
        }
      }
      yield ['Map another vertex in this component', { node, groups, visited: [...visited] }];
    }
  }
  return groups - 1;
}

export function* alternatingPaths(n, red, blue) {
  const adjacency = [red,blue].map(edges => {
    const graph = Array.from({ length: n }, () => []);
    for (const [a,b] of edges) graph[a].push(b);
    return graph;
  });
  const distance = new Array(n).fill(-1), seen = [new Set([0]), new Set([0])];
  const queue = [[0,0,0],[0,1,0]];
  for (let head = 0; head < queue.length; head++) {
    const [node, color, steps] = queue[head];
    if (distance[node] < 0) distance[node] = steps;
    for (const next of adjacency[color][node]) {
      if (!seen[1 - color].has(next)) {
        seen[1 - color].add(next);
        queue.push([next,1 - color,steps + 1]);
      }
    }
    yield ['Expand paths using the required next color', { node, nextColor: color === 0 ? 'Red' : 'Blue', distance }];
  }
  return distance;
}

export function* allGraphPaths(graph) {
  const output = [], stack = [[0]];
  while (stack.length) {
    const path = stack.pop(), node = path.at(-1);
    if (node === graph.length - 1) output.push(path);
    else {
      for (let i = graph[node].length - 1; i >= 0; i--) stack.push([...path, graph[node][i]]);
    }
    yield ['Explore this route prefix', { path, found: output.length, pending: stack.length }];
  }
  return output;
}

export function* obstaclePaths(grid) {
  const ways = new Array(grid[0].length).fill(0);
  ways[0] = 1;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < ways.length; c++) {
      ways[c] = grid[r][c] ? 0 : ways[c] + (ways[c - 1] ?? 0);
      yield ['Update paths into the current cell', { r, c, ways }];
    }
  }
  return ways.at(-1);
}

export function* decodeWays(s) {
  let previous = 1, current = s[0] === '0' ? 0 : 1;
  for (let i = 1; i < s.length; i++) {
    const pair = Number(s.slice(i - 1, i + 1));
    const next = (s[i] === '0' ? 0 : current) + (pair >= 10 && pair <= 26 ? previous : 0);
    [previous, current] = [current, next];
    yield ['Count decodings ending at this digit', { index: i, pair, ways: current }];
  }
  return current;
}

export function* wordBreak(s, words) {
  const reachable = new Array(s.length + 1).fill(false);
  reachable[0] = true;
  for (let i = 0; i < s.length; i++) {
    if (!reachable[i]) continue;
    for (const word of words) if (s.startsWith(word, i)) reachable[i + word.length] = true;
    yield ['Extend a reachable boundary', { index: i, reachable }];
  }
  return reachable[s.length];
}

export function* perfectSquares(n) {
  const best = new Array(n + 1).fill(Infinity);
  best[0] = 0;
  for (let total = 1; total <= n; total++) {
    for (let root = 1; root * root <= total; root++) {
      best[total] = Math.min(best[total], 1 + best[total - root * root]);
    }
    yield ['Choose the best final square for this total', { total, best: best.slice(0,total + 1) }];
  }
  return best[n];
}

export function* coinWays(coins, amount) {
  const ways = new Array(amount + 1).fill(0);
  ways[0] = 1;
  for (const coin of coins) {
    for (let total = coin; total <= amount; total++) {
      ways[total] += ways[total - coin];
      yield ['Count combinations that end with this denomination', { coin, total, ways }];
    }
  }
  return ways[amount];
}

export function* partitionEqual(nums) {
  const total = nums.reduce((sum,n) => sum + n,0);
  if (total % 2) return false;
  const target = total / 2, possible = new Array(target + 1).fill(false);
  possible[0] = true;
  for (const n of nums) {
    for (let sum = target; sum >= n; sum--) possible[sum] ||= possible[sum - n];
    yield ['Add subset sums that use this item once', { item: n, reachable: possible.flatMap((ok,i) => ok ? [i] : []) }];
  }
  return possible[target];
}

export function* targetSum(nums, target) {
  let counts = new Map([[0,1]]);
  for (const value of nums) {
    const next = new Map();
    for (const [sum,count] of counts) {
      for (const extended of [sum + value, sum - value]) next.set(extended, (next.get(extended) ?? 0) + count);
    }
    counts = next;
    yield ['Extend every sum with a plus and a minus choice', { value, counts: [...counts] }];
  }
  return counts.get(target) ?? 0;
}

export function* maximalSquare(grid) {
  const side = new Array(grid[0].length + 1).fill(0);
  let best = 0;
  for (let r = 0; r < grid.length; r++) {
    let diagonal = 0;
    for (let c = 1; c < side.length; c++) {
      const above = side[c];
      side[c] = grid[r][c - 1] ? 1 + Math.min(above, side[c - 1], diagonal) : 0;
      diagonal = above;
      best = Math.max(best, side[c]);
      yield ['Compute the square ending at this cell', { row: r, column: c - 1, side, best }];
    }
  }
  return best * best;
}

export function* editDistance(s, t) {
  const table = Array.from({ length: s.length + 1 }, (_,i) => Array.from({ length: t.length + 1 }, (_,j) => i === 0 ? j : j === 0 ? i : 0));
  for (let i = 1; i <= s.length; i++) {
    for (let j = 1; j <= t.length; j++) {
      table[i][j] = s[i - 1] === t[j - 1] ? table[i - 1][j - 1] : 1 + Math.min(table[i - 1][j],table[i][j - 1],table[i - 1][j - 1]);
      yield ['Choose the cheapest way to transform these prefixes', { i, j, currentRow: table[i], previousRow: table[i - 1] }];
    }
  }
  return table[s.length][t.length];
}

export function* trianglePath(triangle) {
  const totals = [...triangle.at(-1)];
  for (let r = triangle.length - 2; r >= 0; r--) {
    for (let c = 0; c <= r; c++) {
      totals[c] = triangle[r][c] + Math.min(totals[c], totals[c + 1]);
      yield ['Choose the less expensive child path', { row: r, column: c, totals }];
    }
  }
  return totals[0];
}

export function* generateParentheses(n) {
  const output = [], stack = [['',0,0]];
  while (stack.length) {
    const [prefix,opened,closed] = stack.pop();
    if (closed === n) output.push(prefix);
    else {
      if (closed < opened) stack.push([prefix + ')',opened,closed + 1]);
      if (opened < n) stack.push([prefix + '(',opened + 1,closed]);
    }
    yield ['Explore a valid parenthesis prefix', { prefix, opened, closed, found: output.length }];
  }
  return output;
}

export function* permutations(nums) {
  const output = [], stack = [[[],nums]];
  while (stack.length) {
    const [path, remaining] = stack.pop();
    if (remaining.length === 0) output.push(path);
    for (let i = remaining.length - 1; i >= 0; i--) {
      stack.push([[...path,remaining[i]],remaining.filter((_,index) => index !== i)]);
    }
    yield ['Expand a prefix with the unused values', { path, remaining, found: output.length }];
  }
  return output;
}

export function* combinations(n, k) {
  const output = [], stack = [[]];
  while (stack.length) {
    const path = stack.pop();
    if (path.length === k) output.push(path);
    else {
      const first = (path.at(-1) ?? 0) + 1, last = n - (k - path.length) + 1;
      for (let next = last; next >= first; next--) stack.push([...path,next]);
    }
    yield ['Explore one increasing combination prefix', { path, found: output.length }];
  }
  return output;
}

export function* combinationSum(nums, target) {
  const output = [], stack = [[[],0,target]];
  const values = [...nums].sort((a,b) => a - b);
  while (stack.length) {
    const [path, first, remaining] = stack.pop();
    if (remaining === 0) output.push(path);
    else {
      for (let i = values.length - 1; i >= first; i--) {
        if (values[i] <= remaining) stack.push([[...path,values[i]],i,remaining - values[i]]);
      }
    }
    yield ['Explore one nondecreasing choice prefix', { path, remaining, found: output.length }];
  }
  return output;
}

export function* phoneLetters(digits) {
  if (!digits.length) return [];
  const keypad = ['','','abc','def','ghi','jkl','mno','pqrs','tuv','wxyz'];
  const stack = [''], output = [];
  while (stack.length) {
    const prefix = stack.pop();
    if (prefix.length === digits.length) output.push(prefix);
    else {
      const letters = keypad[Number(digits[prefix.length])];
      for (let i = letters.length - 1; i >= 0; i--) stack.push(prefix + letters[i]);
    }
    yield ['Choose a letter for the next digit', { prefix, completed: output.length, pending: stack.length }];
  }
  return output;
}

export function* nextGreater(query, nums) {
  const next = new Map(), stack = [];
  for (const value of nums) {
    while (stack.length && stack.at(-1) < value) next.set(stack.pop(),value);
    stack.push(value);
    yield ['Resolve smaller waiting values', { value, stack, nextGreater: [...next] }];
  }
  return query.map(value => next.get(value) ?? -1);
}

export function* nextGreaterCircular(nums) {
  const output = new Array(nums.length).fill(-1), stack = [];
  for (let i = 0; i < 2 * nums.length; i++) {
    const index = i % nums.length, value = nums[index];
    while (stack.length && nums[stack.at(-1)] < value) output[stack.pop()] = value;
    if (i < nums.length) stack.push(index);
    yield ['Resolve smaller values, including across the wrap', { index, value, stack, output }];
  }
  return output;
}

export function* largestRectangle(heights) {
  const stack = [];
  let best = 0;
  for (let right = 0; right <= heights.length; right++) {
    const height = heights[right] ?? 0;
    while (stack.length && heights[stack.at(-1)] > height) {
      const index = stack.pop(), left = stack.at(-1) ?? -1;
      const area = heights[index] * (right - left - 1);
      best = Math.max(best,area);
      yield ['Compute the rectangle whose right boundary just closed', { heights, index, left, right, area, best }];
    }
    stack.push(right);
  }
  return best;
}

export function* minJumps(nums) {
  let jumps = 0, boundary = 0, furthest = 0;
  for (let i = 0; i < nums.length - 1; i++) {
    furthest = Math.max(furthest,i + nums[i]);
    if (i === boundary) {
      boundary = furthest;
      jumps++;
    }
    yield ['Extend or finish the current jump layer', { nums, index: i, boundary, furthest, jumps }];
  }
  return jumps;
}

export function* gasStation(gas, cost) {
  let start = 0, fuel = 0, total = 0;
  for (let i = 0; i < gas.length; i++) {
    const net = gas[i] - cost[i];
    total += net;
    fuel += net;
    if (fuel < 0) {
      start = i + 1;
      fuel = 0;
    }
    yield ['Check whether this starting point remains feasible', { station: i, net, fuel, total, start }];
  }
  return total >= 0 ? start : -1;
}
