// Allocate the larger fixtures only when Submit requests this problem's suite.
export function bankStressCases(number) {
  const test = (label, input, expected) => [{ label, input, expected }];
  switch (number) {
    case 3:
      return test('50,000 characters with a two-letter alphabet', ['ab'.repeat(25_000)], 2);
    case 11:
      return test('100,000 equal walls: only the farthest pair wins', [Array(100_000).fill(10_000)], 999_990_000);
    case 26:
      return test('Maximum array length, one duplicate run', [Array(30_000).fill(-17)], [-17]);
    case 41:
      return test('All 100,000 valid slots occupied in reverse order',
        [Array.from({length: 100_000}, (_, i) => 100_000-i)], 100_001);
    case 42: {
      const heights = Array(20_000).fill(0);
      heights[0] = 100_000;
      heights[heights.length-1] = heights[0];
      return test('Near two billion units between maximum-height walls', [heights], 1_999_800_000);
    }
    case 53:
      return test('All losses throughout a maximum-length array', [Array(100_000).fill(-7)], -7);
    case 76:
      return test('Only qualifying window is the entire 100,000-character source',
        ['A'+'x'.repeat(99_998)+'B', 'AB'], 'A'+'x'.repeat(99_998)+'B');
    case 84:
      return test('Maximum-width constant histogram', [Array(100_000).fill(10_000)], 1_000_000_000);
    case 121:
      return test('No sale improves a 100,000-day plateau', [Array(100_000).fill(300)], 0);
    case 1289: {
      const grid = Array.from({length: 200}, () => Array(200).fill(-7));
      return test('200 rows with equal minima across every column', [grid], -1400);
    }
    case 152:
      return test('An even number of unit negatives', [Array(20_000).fill(-1)], 1);
    case 198:
      return test('Equal-valued houses at the length boundary', [Array(100).fill(400)], 20_000);
    case 239:
      return test('The full-length window has exactly one output',
        [Array.from({length: 100_000}, (_, i) => i%10_001), 100_000], [10_000]);
    case 283: {
      const data = Array.from({length: 10_000}, (_, i) => i%2 ? i : 0);
      return test('Stable order under 5,000 zero removals', [data], [...data.filter(Boolean), ...Array(5000).fill(0)]);
    }
    case 300:
      return test('All 2,500 entries tie in a strictly increasing subsequence', [Array(2500).fill(5)], 1);
    case 392:
      return test('Required final character appears only after a long prefix', ['z', 'a'.repeat(9999)+'z'], true);
    case 416:
      return test('A large even number of identical maximum values', [Array(200).fill(100)], true);
    case 523:
      return test('Only zero values with a maximum divisor', [Array(100_000).fill(0), 2147483647], true);
    case 560:
      return test('Every range of 20,000 zeros hits the target', [Array(20_000).fill(0),0], 200_010_000);
    case 632: {
      // The sorted merge alternates among all lists. The first interval wins the width tie.
      const groups = 3500, start = -87_500;
      const rows = Array.from({length: groups}, (_, i) =>
        Array.from({length: 50}, (_, j) => start + i + groups * j));
      return test('175,000 interleaved values across all 3,500 lists', [rows], [start, start + groups - 1]);
    }
    case 647:
      return test('All substrings of the maximum uniform text are palindromes', ['x'.repeat(1000)], 500_500);
    case 704:
      return test('Upper endpoint in 10,000 sorted positions',
        [Array.from({length: 10_000}, (_, i) => i-5000),4999], 9999);
    case 875:
      return test('One hour per pile of one billion bananas', [Array(10_000).fill(1_000_000_000),10_000], 1_000_000_000);
    case 907: {
      const n = 30_000;
      return test('All tied minima require modular reduction', [Array(n).fill(n)], (n*n*(n+1)/2)%1_000_000_007);
    }
    case 930:
      return test('Every range of 30,000 zeros qualifies', [Array(30_000).fill(0),0], 450_015_000);
    case 978:
      return test('A 40,000-value turbulent run extends to both endpoints',
        [Array.from({length: 40_000}, (_, i) => i%2)], 40_000);
    case 1493:
      return test('Deletion remains mandatory across 100,000 ones', [Array(100_000).fill(1)], 99_999);
    case 1759: {
      const n = 100_000;
      return test('One complete run exceeds the modulus', ['a'.repeat(n)], (n*(n+1)/2)%1_000_000_007);
    }
    case 3101: {
      const n = 100_000;
      return test('Long alternating array has over 32-bit-many subarrays',
        [Array.from({length: n}, (_, i) => i%2)], n*(n+1)/2);
    }
    default:
      return [];
  }
}
