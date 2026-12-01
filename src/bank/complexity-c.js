// Times describe the named algorithm. Hash-table operations use expected constant time.
export default {
  593: [
    "Sort the six squared pairwise distances and check side and diagonal multiplicities.",
    "O(1)",
    "Four input points always give six distances. A zero side rules out coincident corners.",
  ],
  149: [
    "Count normalized integer directions from each anchor point.",
    "O(n² log C) expected",
    "n ≤ 300 points. Reducing a direction by its GCD takes O(log C) for coordinate span C, bounded here by 20,000.",
  ],
  836: [
    "Test strict interval overlap independently on both axes.",
    "O(1)",
    "Two axis-aligned rectangles have eight coordinates. Touching edges have zero intersection area.",
  ],
  223: [
    "Sum both rectangle areas and subtract the clipped overlap.",
    "O(1)",
    "The overlap width and height each take a fixed number of comparisons.",
  ],
  939: [
    "Sweep sorted columns and remember the last x-coordinate for each pair of y-coordinates.",
    "O(n²) expected",
    "For n ≤ 500 points, the number of vertical pairs over all columns is at most n(n−1)/2.",
  ],
  1041: [
    "Simulate one instruction cycle and check the final position and heading.",
    "O(n)",
    "n is the instruction count. A changed heading repeats with period at most four cycles.",
  ],
  2013: [
    "Store point multiplicities and enumerate vertical neighbors of the queried corner.",
    "add O(1) expected, count O(1 + h) expected",
    "h is the number of distinct y-coordinates in the query column, at most 1,001. Each gives two possible opposite columns.",
  ],
  1610: [
    "Sort polar angles, duplicate them one revolution later, and slide an angular window.",
    "O(n log n)",
    "n ≤ 100,000 points. Coincident points always count. Each other point enters and leaves the doubled window at most twice.",
  ],
  1344: [
    "Compute the positions of both hands and take the smaller angular separation.",
    "O(1)",
    "The hour and minute are two scalar inputs, including the fractional hour-hand advance.",
  ],
  398: [
    "Index occurrence positions by value and sample uniformly from the requested list.",
    "Setup O(n) expected, pick O(1) expected",
    "n is the array length. Stored indices support up to 10,000 picks. A reservoir scan trades O(n) time per pick for constant extra space.",
  ],
  382: [
    "Keep the head and use one-pass reservoir sampling per draw.",
    "Setup O(1), getRandom O(n) expected",
    "n is the node count. Replacing the sample with probability 1/i at node i gives equal probability to each node. Copying values once also permits O(1) expected draws.",
  ],
  528: [
    "Build cumulative weights and binary-search a uniform integer ticket.",
    "Setup O(n), pickIndex O(log n) expected",
    "n is the number of positive weights. Each prefix interval has exactly the weight of its index.",
  ],
  497: [
    "Build prefix sums of inclusive lattice-point counts, choose a rectangle by ticket, then sample its coordinates.",
    "Setup O(r), pick O(log r) expected",
    "r ≤ 100 nonoverlapping rectangles. Counting both boundaries avoids materializing all their lattice points.",
  ],
  198: [
    "Track the best prefix total with the current house skipped or taken.",
    "O(n)",
    "There are n houses. Taking a house uses the optimum two positions back.",
  ],
  70: [
    "Add the ways to reach the previous two steps.",
    "O(n)",
    "n ≤ 45 stairs. Only the last two counts are needed.",
  ],
  384: [
    "Keep the original array and shuffle with uniform Fisher–Yates swaps.",
    "Setup O(n), reset O(n), shuffle O(n) expected",
    "n is the number of distinct elements. Reset copies n elements, and shuffle makes n−1 bounded random choices.",
  ],
  519: [
    "Sample from the unflipped index range and remap the chosen slot to its last available index.",
    "Setup O(1), flip O(1) expected, reset O(f)",
    "f counts stored remappings since reset. Clearing them costs at most O(f), amortized over the flips, even if the board has 100 million cells.",
  ],
  470: [
    "Use two rand7 calls to make 49 equally likely outcomes and reject the last nine.",
    "O(1) expected per draw, O(q) expected for q draws",
    "Each attempt succeeds with probability 40/49. Rejection sampling has no finite worst-case number of attempts.",
  ],
  710: [
    "Remap forbidden low indices to allowed high indices and sample directly from the compact range.",
    "Setup O(b) expected, pick O(1) expected",
    "b is the blacklist length. Setup examines at most b tail positions even when the universe contains a billion integers.",
  ],
  478: [
    "Draw a uniform angle and use radius times the square root of a uniform draw.",
    "Setup O(1), randPoint O(1)",
    "Two uniform draws per point give uniform area density at every radius.",
  ],
  "Journal-reservoir": [
    "Keep the k best weighted priorities in a min-heap, then return selected items in stream order.",
    "O(n log(k + 2))",
    "n items each require a priority calculation. Ordering the k retained indices costs O(k log k), covered by the bound even when k = 0.",
  ],
  213: [
    "Solve the two linear robbery problems excluding either endpoint of the circle.",
    "O(n)",
    "n houses produce two overlapping paths of length n−1. Each path uses a linear take-or-skip recurrence.",
  ],
  2874: [
    "Maintain the largest prefix value and ordered difference before each possible third element.",
    "O(n)",
    "n ≤ 100,000 positive values. Positivity makes the largest previous difference optimal for a fixed third value.",
  ],
  1014: [
    "Maintain the best earlier value plus its index while scanning the second index.",
    "O(n)",
    "The pair score separates into values[i] + i and values[j] − j, with the left endpoint processed first.",
  ],
  413: [
    "Count arithmetic slices ending at each index by extending the previous equal difference.",
    "O(n)",
    "Every new number adds either zero slices or one more than ended at its predecessor.",
  ],
  983: [
    "Memoize the minimum cost at each travel date and advance past each of the three possible passes.",
    "O(n)",
    "n sorted, distinct travel days. A pass skips at most 30 entries because it covers at most 30 calendar days.",
  ],
  91: [
    "Count decodings from each index via the valid one- and two-digit choices.",
    "O(n)",
    "n is the number of digits. At most two constant-length token checks leave each index.",
  ],
  978: [
    "Track the length of the current suffix with alternating comparison signs.",
    "O(n)",
    "n is the array length. Equal neighbors end a turbulent run.",
  ],
  3101: [
    "Add the length of the current alternating suffix at every position.",
    "O(n)",
    "Each alternating subarray has exactly one right endpoint in the n-element binary array.",
  ],
  1759: [
    "Accumulate the lengths of identical-character suffixes modulo the requested modulus.",
    "O(n)",
    "Every character in the string extends the current run or starts a new run.",
  ],
  1186: [
    "Maintain the best subarray sum ending here with zero or one deletion.",
    "O(n)",
    "Two states per position preserve the nonempty condition, including for all-negative arrays.",
  ],
  1567: [
    "Track the positive- and negative-product suffix lengths, resetting at zeros.",
    "O(n)",
    "Only sign changes matter. The array may contain 100,000 values whose full product would be enormous.",
  ],
  221: [
    "For each one cell, extend the shortest of the three adjacent square side lengths.",
    "O(r c)",
    "An r-by-c matrix has one constant-time state per possible bottom-right corner.",
  ],
  120: [
    "Compute each triangle cell’s least path sum using its two parents.",
    "O(r²)",
    "A triangle of r rows contains r(r+1)/2 cells.",
  ],
  64: [
    "Add each cell to the smaller path sum arriving from above or the left.",
    "O(r c)",
    "An r-by-c grid has two possible predecessors per cell.",
  ],
  63: [
    "Sum the incoming path counts and set the count at obstacles to zero.",
    "O(r c)",
    "Every position in the r-by-c obstacle grid has at most two incoming paths to consider as groups.",
  ],
  62: [
    "Add the counts from the left and upper cells of an empty grid.",
    "O(m n)",
    "m and n are the grid dimensions. A binomial coefficient also counts the choices of positions for downward steps.",
  ],
  376: [
    "Keep the best subsequence lengths ending on an upward or downward step.",
    "O(n)",
    "Only the sign of the current change affects the two running lengths for n values.",
  ],
  714: [
    "Track the best holding and nonholding profits and charge the fee on a sale.",
    "O(n)",
    "Each of the n daily prices gives two state updates.",
  ],
  1911: [
    "Track the best alternating sums after odd and even numbers of selections.",
    "O(n)",
    "Each item can be skipped or used with the sign determined by the previous parity.",
  ],
  1749: [
    "Track both the greatest and least subarray sums ending at each position.",
    "O(n)",
    "Either a positive or a negative extremum can give the largest absolute sum over n entries.",
  ],
  1493: [
    "Slide a window containing at most one zero and subtract the required deletion.",
    "O(n)",
    "Each pointer advances at most n times. All-one windows still lose one element.",
  ],
  416: [
    "Use subset-sum DP to find a subset totaling half the overall sum.",
    "O(n S)",
    "n is the item count and S is half the sum, at most 10,000. An odd total immediately rules out a partition.",
  ],
  518: [
    "Extend denomination-indexed coin combinations for each reachable amount.",
    "O(c (A + 1))",
    "c is the denomination count and A is the requested amount. Processing denominations distinctly counts each combination once.",
  ],
  322: [
    "Minimize the coin count for each amount by trying every possible last coin.",
    "O(c (A + 1))",
    "There are c ≤ 12 denominations and A ≤ 10,000 possible units of value.",
  ],
  174: [
    "Work backward from the exit, recording the least positive health needed at each cell.",
    "O(r c)",
    "Each of the r × c cells considers the two possible outgoing moves.",
  ],
  879: [
    "Count take-or-skip decisions by job index, remaining workers, and profit capped at the target.",
    "O(j (w + 1)(p + 1))",
    "j jobs, at most w workers, and required profit p are all at most 100. Larger profits have the same future feasibility.",
  ],
  474: [
    "Count zeros and ones per string and update a two-budget knapsack in reverse.",
    "O(T + s m n)",
    "T is the total input text length, s the string count, and m and n the zero and one budgets. Reverse updates use each string once.",
  ],
  377: [
    "Build counts in increasing total order, summing over every possible final number.",
    "O(n T)",
    "n positive numbers can precede each of T target sums. Different final steps count different ordered sequences.",
  ],
  1049: [
    "Find the achievable subset sum closest to half the total stone weight.",
    "O(n S)",
    "n ≤ 30 stones and half-sum S ≤ 1,500. The final weight is the difference between the two partition sums.",
  ],
  494: [
    "Memoize the number of ways to reach each signed sum after choosing signs for a prefix.",
    "O(n (S + 1))",
    "n ≤ 20 and total sum S ≤ 1,000. There are at most 2S+1 signed sums per layer, including when every value is zero.",
  ],
  1043: [
    "For each prefix, extend its last block backward while tracking the block maximum.",
    "O(n k)",
    "n is the array length. At most k choices of final block length are legal.",
  ],
  1335: [
    "Compute the best prefix schedule for each day count by trying every final-day boundary.",
    "O(d n²)",
    "At most d = 10 days and n = 300 jobs give a bounded number of boundary checks.",
  ],
  1105: [
    "Try successive suffixes of each prefix as the last shelf until their width is exhausted.",
    "O(n min(n, W))",
    "n is the book count and W the shelf width. Each book consumes at least one unit, so at most W books fit.",
  ],
  300: [
    "Binary-search the smallest possible tail of each increasing subsequence length.",
    "O(n log n)",
    "n ≤ 2,500. The customary O(n²) predecessor DP also fits this bound and passes the local maximum. The faster approach is a follow-up.",
  ],
  1278: [
    "Precompute mismatch counts for substrings, then try each final palindrome boundary per partition count.",
    "O(k n²)",
    "For a string of n ≤ 100 characters, every interval cost is available in constant time after O(n²) preprocessing.",
  ],
  1143: [
    "Extend or skip the last character in the longest common subsequence of each pair of prefixes.",
    "O(m n)",
    "m and n are the two string lengths, each at most 1,000.",
  ],
  354: [
    "Sort by ascending width and descending tied height, then find a strictly increasing height subsequence.",
    "O(n log n)",
    "n ≤ 100,000 envelopes. The tie order prevents nesting envelopes of the same width.",
  ],
  1035: [
    "Compute a longest common subsequence of the two lists.",
    "O(m n)",
    "Matching endpoints must preserve order, giving one state per pair of prefix lengths m and n.",
  ],
  115: [
    "Count target subsequences in each source suffix by skipping or matching the current character.",
    "O(m n) count updates",
    "m and n are source and target lengths, at most 1,000 each. Python integer addition cost also depends on the size of intermediate counts.",
  ],
  1218: [
    "Map each value to the best subsequence length ending there after the current prefix.",
    "O(n) expected",
    "For a fixed difference, a new value has exactly one possible predecessor value, including when the difference is zero.",
  ],
  1048: [
    "Memoize the best chain for each word by deleting one character and looking up its predecessors.",
    "O(n L²) expected",
    "n is the number of words and L ≤ 16 their maximum length. Each of L candidate deletions costs O(L) to build and hash.",
  ],
  1027: [
    "For each ordered index pair, extend the best chain at the earlier index with the same difference.",
    "O(n²) expected",
    "n ≤ 1,500. Indexing the best chain by its final index and difference gives one table update per pair.",
  ],
  873: [
    "Index values by position and extend the best Fibonacci-like subsequence for each final pair.",
    "O(n²) expected",
    "Strictly increasing distinct values give each pair at most one earlier predecessor by subtraction. n ≤ 1,000.",
  ],
  673: [
    "Track both best length and number of ways per endpoint by scanning smaller predecessors.",
    "O(n²)",
    "n ≤ 2,000. Equal-length transitions add counts from distinct previous positions. A ranked range tree can also aggregate these in O(n log n).",
  ],
  72: [
    "Compute edit distances for all prefix pairs using insertion, deletion and replacement.",
    "O((m + 1)(n + 1))",
    "m and n are the two word lengths. Initial prefix states cover empty inputs.",
  ],
  583: [
    "Find the minimum deletion count for each pair of prefixes.",
    "O(m n)",
    "A mismatch permits deleting the last character from either word. Each word has at most 500 characters.",
  ],
  97: [
    "Match prefixes of the two sources to the corresponding combined prefix.",
    "O((m + 1)(n + 1))",
    "m and n are the source lengths. Their sum fixes the consumed length in the third string, including empty inputs.",
  ],
  392: [
    "Advance a pointer in the requested subsequence while scanning the target.",
    "O(n)",
    "n is the target length. For many queries against one target, indexing character positions once also supports binary searches per query character.",
  ],
  646: [
    "Sort by ending coordinate and select the earliest-finishing compatible pair.",
    "O(n log n)",
    "Sorting the n pairs dominates one pass. A compatible next pair must start strictly after the previous end.",
  ],
  2501: [
    "Sort values and propagate the longest known streak to each present square.",
    "O(n log n) expected",
    "n values are at least two, so squaring always moves forward in value order. A hash set tests presence.",
  ],
  368: [
    "Sort values and extend the longest divisible chain ending at each value, keeping predecessor indices.",
    "O(n²)",
    "There are at most n(n−1)/2 divisibility checks for n ≤ 1,000. Transitivity makes adjacent chain checks sufficient.",
  ],
  2367: [
    "Check for both required predecessor values in a set for every possible last value.",
    "O(n) expected",
    "The n values are strictly increasing and diff is positive, so value membership also establishes index order.",
  ],
  44: [
    "Match text and pattern prefixes, letting a star consume zero characters or extend itself.",
    "O((m + 1)(n + 1))",
    "m is the text length and n is the pattern length. Empty prefixes matter because stars may match no characters.",
  ],
  10: [
    "Memoize full-match states over text and pattern positions, branching on starred tokens.",
    "O(m n)",
    "m and n are the nonempty text and pattern lengths. A starred token is skipped or consumes one matching character.",
  ],
  132: [
    "Precompute palindromic intervals or expand their centers, and minimize cuts for each prefix.",
    "O(n²)",
    "n ≤ 2,000. A prefix needs one transition for each palindromic final piece.",
  ],
  516: [
    "Fill an interval table from shorter to longer substrings, comparing both endpoints.",
    "O(n²)",
    "An n-character string has O(n²) intervals with a constant number of shorter dependencies per interval.",
  ],
  "GFG-mcm": [
    "Try every possible final matrix multiplication for each contiguous product.",
    "O(n³)",
    "n is the number of matrices, one fewer than the dimension count. Each of O(n²) intervals has at most n split points.",
  ],
  1039: [
    "For each polygon interval, try every interior vertex of the triangle containing its boundary edge.",
    "O(n³)",
    "n ≤ 50 vertices. Choosing the third vertex leaves two smaller polygon intervals.",
  ],
  1547: [
    "Sort the cut positions and minimize the cost over possible first cuts in each segment.",
    "O(c³)",
    "c ≤ 100 cuts. States depend on cut positions rather than iterating to the stick length, which can reach one million.",
  ],
  312: [
    "Choose the last balloon to burst within each open interval.",
    "O(n³)",
    "At most n = 300 possible positions per O(n²) intervals. The last burst has both boundary values fixed.",
  ],
  1130: [
    "Precompute subarray maxima and try every split of each leaf interval.",
    "O(n³)",
    "n ≤ 40 makes interval DP practical. A monotonic decreasing stack can greedily pair local minima in O(n).",
  ],
  375: [
    "Minimize over first guesses in each interval, charging the worse remaining branch.",
    "O(n³)",
    "The secret ranges from 1 to n ≤ 200. Each of O(n²) intervals has up to n possible first guesses.",
  ],
  664: [
    "Memoize interval costs and try merging a print of the first character with each later equal character.",
    "O(n³)",
    "n ≤ 100. Each of O(n²) intervals scans at most n merge positions.",
  ],
  1000: [
    "Track the cost of reducing each interval to a specified number of piles and try its split points.",
    "O(k n³)",
    "n ≤ 30 piles. The 3D DP keeps up to k pile counts per interval. Infeasible total pile counts can be rejected immediately.",
  ],
  188: [
    "Track holding and cash balances by completed transaction count.",
    "O(n k), or O(n) when k ≥ ⌊n/2⌋",
    "n is the number of days and k the trade limit. When the limit cannot bind, all positive daily changes can be collected.",
  ],
  309: [
    "Track holding and cash profits, using the cash balance from two days earlier when buying.",
    "O(n)",
    "n daily prices have constant-size transitions accounting for the cooldown after every sale.",
  ],
  546: [
    "Memoize each interval together with the number of same-color boxes carried into its boundary.",
    "O(n⁴)",
    "The carry count gives O(n³) states. Each scans up to n matching positions to join equal-color groups. n ≤ 100.",
  ],
  740: [
    "Count points by value and run a take-or-skip recurrence over the value range.",
    "O(n + R) expected",
    "n counts inputs and R is the width of the occupied integer range, at most 10,000. Only neighboring values conflict.",
  ],
  2008: [
    "Sort rides by start, then compare skipping a ride with taking it and binary-searching the next compatible start.",
    "O(r log r)",
    "r is the number of rides, at most 30,000. Coordinates can be sparse, and drop-off and pickup may coincide.",
  ],
  1235: [
    "Sort jobs by start time and binary-search the next compatible job for a suffix-profit DP.",
    "O(n log n)",
    "n ≤ 50,000 jobs. Equality between a job’s end and the next start is permitted.",
  ],
  552: [
    "Count attendance records by absence count and trailing late streak, one day at a time.",
    "O(n)",
    "Two absence counts and three streak lengths give six states per day. Matrix exponentiation is an optional O(log n) alternative.",
  ],
  790: [
    "Advance the four boundary occupancy masks across a two-row board.",
    "O(n)",
    "Each of the n columns has four masks and a fixed set of legal tile transitions.",
  ],
  2054: [
    "Sort events and binary-search the first later start strictly greater than each end.",
    "O(n log n)",
    "n ≤ 100,000 inclusive intervals. Only two events may be taken, so the event-count DP has constant width.",
  ],
  943: [
    "Remove contained words, compute suffix-prefix overlaps, and run subset DP tracking the last word.",
    "O(n² L² + 2ⁿ n²)",
    "n ≤ 12 words of length at most L = 20. The DP tries each unused next word and can reconstruct one minimum string through predecessor links.",
  ],
  698: [
    "Track each reachable subset mask and the filled amount of its current group.",
    "O(n 2ⁿ)",
    "n ≤ 16. The sum of a selected subset fixes its remainder modulo the required group sum, so group order needs no extra state.",
  ],
  1155: [
    "Compute counts by dice used and total, maintaining a sliding sum over the previous row.",
    "O(n T)",
    "n is the dice count and T the target. Each update adds and removes one boundary of the k-face window. O(n k T) direct summation is also feasible for n, k ≤ 30.",
  ],
  1289: [
    "Keep the two smallest sums and their column identities from the preceding row.",
    "O(n²)",
    "Every cell in the n-by-n grid can choose the smallest compatible predecessor in constant time, including tied minima.",
  ],
  464: [
    "Memoize whether the player to move wins for each mask of used choices.",
    "O(m 2ᵐ)",
    "m ≤ 20 available integers. The mask determines the total already chosen, so each position needs at most m move checks.",
  ],
  473: [
    "Track a mask of used sticks and fill the current side up to its target length.",
    "O(n 2ⁿ)",
    "n ≤ 15 sticks. The chosen subset determines the current side fill modulo the target, eliminating a separate side-length dimension.",
  ],
  847: [
    "Run a multi-source BFS over current vertex and visited-vertex mask.",
    "O((v + e) 2ᵛ)",
    "The connected graph has v ≤ 12 vertices and e edges. Each mask can lead to at most one adjacency-list scan per vertex.",
  ],
  1125: [
    "Search or update skill-coverage masks, adding one person at a time and recording how to recover the team.",
    "O(p 2ˢ + p s)",
    "There are s ≤ 16 skills and p ≤ 60 people. Precomputed person masks make each coverage update a bitwise OR.",
  ],
  1140: [
    "Track the optimal current-player score for each remaining suffix and allowed move bound M.",
    "O(n³)",
    "n ≤ 100 piles. O(n²) suffix and bound pairs each consider up to n choices. Suffix sums give the remaining total directly.",
  ],
  486: [
    "Compute the best score difference achievable from each interval by taking either endpoint.",
    "O(n²)",
    "With n ≤ 20, equal scores are enough for the first player. Each interval depends on its two neighbors of length one less.",
  ],
  877: [
    "Use the parity strategy for an even number of piles with an odd total.",
    "O(1)",
    "The first player can force all original even or all original odd positions. One parity has the greater sum. The general O(n²) interval DP also solves the stated n ≤ 500 case.",
  ],
  741: [
    "Move two synchronized walkers forward and maximize their combined reward, counting a shared cell once.",
    "O(n³)",
    "In an n-by-n grid the step number determines each walker’s column from its row, leaving O(n²) row pairs per step.",
  ],
  931: [
    "Take the minimum of up to three predecessor sums per cell.",
    "O(n²)",
    "Reading the n-by-n matrix already visits n² cells.",
  ],
  1690: [
    "Use prefix sums and interval DP to maximize the score advantage after removing one end.",
    "O(n²)",
    "Each of the n(n+1)/2 remaining intervals has two constant-time choices, including the sum left behind.",
  ],
  1406: [
    "Maximize the current player’s net gain over the next one to three stones.",
    "O(n)",
    "n ≤ 50,000. The next three suffix advantages suffice even for negative stone values.",
  ],
  329: [
    "Memoize each cell’s longest increasing path or process the cells in topological layers.",
    "O(r c)",
    "Strict increases form a DAG on the r-by-c grid. Each cell has at most four neighbors.",
  ],
  1463: [
    "Track the pair of robot columns at each row and test their possible moves.",
    "O(r c²)",
    "r rows and c columns give at most c² column pairs per row. Each has nine move combinations.",
  ],
  1857: [
    "Detect directed cycles and propagate maximum counts for all colors in topological order.",
    "O(26 (v + e))",
    "The graph has v ≤ 100,000 vertices and e ≤ 100,000 edges. The alphabet contains 26 lowercase letters.",
  ],
  2581: [
    "Count correct directed guesses for one root, then reroot along each edge using a set of guesses.",
    "O(n + g) expected",
    "n nodes and g directed guesses need one tree traversal in each direction. Only guesses on the crossed edge change truth value.",
  ],
  2858: [
    "Compute the reversal cost for one root and adjust by one when rerooting across each directed edge.",
    "O(n)",
    "A tree of n nodes has n−1 edges. Rerooting changes the required orientation only for the crossed edge.",
  ],
  834: [
    "Accumulate subtree sizes and distance sums, then propagate the distance total to every possible root.",
    "O(n)",
    "Crossing an edge makes one subtree’s vertices one step nearer and all remaining vertices one step farther.",
  ],
  600: [
    "Count binary prefixes using the previous bit and whether the prefix still matches the upper bound.",
    "O(b)",
    "b is the bit length of n, at most 30. There are two possible next bits and a constant number of states per position.",
  ],
  1269: [
    "Advance stay, left and right path counts through the reachable prefix of the array.",
    "O(s min(a, s + 1))",
    "s is the move count and a the array length. After s moves only the first s+1 positions could have been reached.",
  ],
  1220: [
    "Track the five vowel-ending counts one position at a time.",
    "O(n)",
    "The transition graph has five vertices and a fixed number of edges. Counts are reduced modulo the given modulus.",
  ],
  576: [
    "Count boundary exits per cell and remaining move count.",
    "O(r c (k + 1))",
    "The grid has r rows and c columns and permits at most k moves. Each state has four possible next steps.",
  ],
  935: [
    "Propagate counts over the ten keypad digits along the legal knight jumps.",
    "O(n)",
    "A length-n dial sequence has n−1 transitions on a fixed-size graph.",
  ],
  3241: [
    "Keep the two longest weighted child paths and propagate the best outside path when rerooting.",
    "O(n)",
    "n nodes have n−1 edges. The cost across an edge depends on which endpoint is entered.",
  ],
  688: [
    "Average surviving outcomes over the eight possible knight moves per cell and step.",
    "O(n² (k + 1))",
    "An n-by-n board has n² possible positions for each of k moves. Off-board moves contribute zero.",
  ],
  808: [
    "Memoize serving probabilities in 25 ml units, and use the limiting probability above the tolerance cutoff.",
    "O(u²) through the cutoff, O(1) above it",
    "u = ⌈n/25⌉. The reference uses 200 units as its cutoff for the accepted numerical tolerance. Each state has four successors.",
  ],
  837: [
    "Compute win probabilities backward with a sliding sum of the next drawing-range probabilities.",
    "O(k + w)",
    "k is the stopping threshold and w the maximum draw. The highest reachable final score is k−1+w when k > 0.",
  ],
  2376: [
    "Count decimal prefixes by used-digit mask, tightness and whether a nonzero digit has started the number.",
    "O(d · 2¹⁰ · 10)",
    "d is the digit count of n, at most ten. Each position tries at most ten digits without reusing a set bit.",
  ],
  1012: [
    "Subtract the count of positive numbers with distinct digits from n using digit DP.",
    "O(d · 2¹⁰ · 10)",
    "d ≤ 10 decimal positions. Precompute the bound digits once and track used digits with a ten-bit mask.",
  ],
  902: [
    "Count prefixes by position, tightness and whether the number has started, using only allowed digits.",
    "O(d k)",
    "d is the number of decimal positions of n and k ≤ 9 the number of available digits. Skipped leading positions allow shorter numbers.",
  ],
  146: [
    "Map keys to doubly linked recency-list nodes and move accessed nodes to the front.",
    "Setup O(1), get and put O(1) average",
    "Both operations explicitly require average constant time. The least-recent node is available directly for eviction.",
  ],
  355: [
    "Keep ten recent tweets per author, then collect and sort eligible tweets for the feed.",
    "post, follow, unfollow O(1) average, feed O(u + t log(t + 1))",
    "u counts authors with tweets and t is the number collected, at most ten per eligible author and at most 500 authors. A bounded heap or merge of author timelines is also valid.",
  ],
  895: [
    "Group pushed values by the frequency they reached and pop the newest item at the maximum frequency.",
    "Setup O(1), push and pop O(1) amortized expected",
    "Frequency buckets supply the most recent tied value directly, and emptying the top bucket lowers the maximum by one.",
  ],
  381: [
    "Store occurrences in an array and map each value to a set of its positions, swapping the last occurrence into a removed slot.",
    "Setup O(1), insert, remove and getRandom O(1) average",
    "The stated average bound applies per operation. Sampling array positions gives duplicates their required multiplicity.",
  ],
  460: [
    "Keep an LRU list for each frequency, index nodes by key, and track the minimum frequency.",
    "Setup O(1), get and put O(1) average",
    "A hit moves a node by one frequency. Eviction takes the least-recent member of the minimum-frequency bucket.",
  ],
  432: [
    "Keep frequency buckets in sorted linked order with direct links to keys and a representative in each bucket.",
    "Setup O(1), inc, dec, getMinKey and getMaxKey O(1) average",
    "Counts change by one, so moving a key needs only a neighboring bucket. The end buckets supply the required extreme keys.",
  ],
  622: [
    "Use a fixed-size circular buffer with endpoint indices and an occupancy count.",
    "Setup O(k), all queue operations O(1)",
    "k is the capacity. Advancing an index modulo k avoids shifting stored items.",
  ],
  641: [
    "Keep a bounded ring buffer with two endpoint indices and a size.",
    "Setup O(k), all deque operations O(1)",
    "k is the capacity. Every insert, delete or query touches at most one slot at an end.",
  ],
  1472: [
    "Use an indexed history array with current and last-valid positions.",
    "Setup O(1), visit O(1) amortized, back and forward O(1)",
    "A visit overwrites or appends one slot and resets the valid end, discarding any forward branch logically. Navigation clamps its destination index.",
  ],
  1396: [
    "Map active passengers to check-ins and route pairs to total duration and trip count.",
    "Setup O(1), checkIn, checkOut and getAverageTime O(1) average",
    "A completed trip updates one directed route. Station names are bounded to ten characters.",
  ],
  380: [
    "Index distinct elements in an array, swap-delete in constant time, and sample a uniform array position.",
    "Setup O(1), insert, remove and getRandom O(1) average",
    "The contract asks for average constant time on all three operations, including removal from an arbitrary position.",
  ],
  981: [
    "Append timestamped versions per key and binary-search for the latest eligible version.",
    "Setup O(1), set O(1) amortized expected, get O(log(h + 1)) expected",
    "h is the number of stored versions of the queried key. Set timestamps increase strictly, so histories stay sorted.",
  ],
  1146: [
    "Keep per-index change histories keyed by snapshot ID, and increment a counter on snap.",
    "Setup O(n), set O(1) amortized, snap O(1), get O(log(h + 1))",
    "n is the array length. h counts records at the requested index. Unchanged positions need no copying when a snapshot is taken.",
  ],
  1352: [
    "Keep prefix products since the last zero and divide the two prefix values for a suffix query.",
    "Setup O(1), add O(1) amortized, getProduct O(1)",
    "A query spanning a zero returns zero. The stated product bound permits constant-size arithmetic. A zero can release many prior prefixes, once each.",
  ],
  1797: [
    "Keep each token’s current expiry and queue expiry events in chronological order for lazy removal.",
    "Setup O(1), generate and renew O(1) average, count O(1) amortized expected",
    "With fixed lifetime and increasing times, every generated or renewed expiry is queued once. One count may drain O(q) expired events after q updates.",
  ],
  284: [
    "Buffer at most one integer ahead of the wrapped iterator.",
    "Setup O(1), peek, next and hasNext O(1)",
    "Repeated peeks reuse the cached value. Each wrapper operation makes only a constant number of underlying iterator calls.",
  ],
  341: [
    "Unroll sublists lazily on a stack while preserving left-to-right traversal.",
    "Setup O(r), full traversal O(N + q)",
    "r counts top-level entries, N counts all nested containers and integers, and q counts method calls. A single lookahead can traverse many empty sublists.",
  ],
  1670: [
    "Maintain two balanced deques, keeping the front half equally long or one element longer.",
    "Setup O(1), all six operations O(1)",
    "The frontmost middle sits at the boundary between the halves, and one transfer suffices to rebalance each operation.",
  ],
  1: [
    "Scan once and look up each element’s complement among earlier indices.",
    "O(n) expected",
    "n ≤ 10,000 values. Sorting indexed elements and scanning from both ends is also valid in O(n log n).",
  ],
};
