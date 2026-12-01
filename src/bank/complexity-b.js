// Each entry gives one accepted approach, its running time, and the meaning of its variables.
export default {
  743: [
    "Run Dijkstra from the signal source with a minimum heap.",
    "O((V + E) log(V + 1))",
    "V counts nodes and E counts directed edges. Nonnegative travel times permit finalizing each shortest arrival.",
  ],
  1631: [
    "Run Dijkstra on the grid, tracking the largest height change on each path.",
    "O(RC log(RC + 1))",
    "An R by C grid has at most four outgoing moves per cell. Extending a path cannot decrease its maximum step cost.",
  ],
  1514: [
    "Explore paths in decreasing probability with a maximum heap.",
    "O((V + E) log(V + 1))",
    "V counts vertices and E undirected edges. Multiplying by an edge probability in [0, 1] cannot improve a path's probability.",
  ],
  778: [
    "Use a priority queue ordered by the highest elevation encountered.",
    "O(n² log(n + 1))",
    "The n by n grid contributes n² positions. The minimum feasible water level of an extension is the larger of the path level and the next elevation.",
  ],
  787: [
    "Relax every flight for each allowed leg using the previous round's distances.",
    "O((k + 1)(V + E))",
    "V counts cities and E counts flights. A limit of k intermediate stops permits at most k + 1 legs. A layered shortest-path search is another valid approach.",
  ],
  1368: [
    "Run 0–1 BFS, prioritizing moves that follow the existing arrow.",
    "O(RC)",
    "Each of the R by C cells has at most four edges with cost zero or one.",
  ],
  1334: [
    "Compute all-pairs distances with Floyd–Warshall, then count reachable cities per row.",
    "O(V³)",
    "At most 100 cities make a cubic distance table practical. On equal counts, keep the larger city index.",
  ],
  1928: [
    "Use dynamic programming by elapsed time and destination, relaxing roads in both directions.",
    "O(T(V + E))",
    "T is maxTime, V counts cities, and E counts roads. Positive road times make earlier time budgets available, and T and E are each at most 1,000.",
  ],
  2290: [
    "Run 0–1 BFS, charging one for entering a blocked cell.",
    "O(RC)",
    "The R by C grid has at most 100,000 cells. Heap-based shortest paths also handle this input in O(RC log(RC + 1)).",
  ],
  1319: [
    "Count connected components with DFS after checking whether there are enough cables.",
    "O(V + E)",
    "V counts computers and E counts cables. Each merge needs one spare cable and reduces the component count by one.",
  ],
  721: [
    "Traverse accounts and their email owners, then sort each component's unique addresses.",
    "O(M + U log(U + 1))",
    "M counts email occurrences and U distinct emails. Email length is capped at 30. Each address must appear in sorted order within its output group.",
  ],
  947: [
    "Treat rows and columns as disjoint vertex sets and traverse the components linked by stones.",
    "O(n) expected",
    "The n stones create n edges and at most 2n vertices in hash-based adjacency lists. One stone survives per connected component.",
  ],
  990: [
    "Union letters from equality constraints, then test each inequality against the resulting groups.",
    "O(m)",
    "There are m four-character equations and only 26 lowercase variables.",
  ],
  1202: [
    "Find swap-connected components, sort their characters, and assign them to increasing indices.",
    "O(n log(n + 1) + p)",
    "The string has n positions and p allowed swaps. A graph traversal finds components and sorting all component characters costs at most one full sort.",
  ],
  399: [
    "Build a weighted bidirectional graph and traverse it for each quotient.",
    "O(E + Q(V + E))",
    "V counts variables, E equations, and Q queries. There are at most 20 equations and 20 queries.",
  ],
  1584: [
    "Use dense Prim on implicit Manhattan edges, updating each unselected point's cheapest connection.",
    "O(n²)",
    "There are n points, at most 1,000. Kruskal with sorted explicit edges is also feasible in O(n² log(n + 1)).",
  ],
  1192: [
    "Track discovery times and low-link values in a depth-first traversal.",
    "O(V + E)",
    "V counts computers and E connections. Each undirected edge is examined twice, and an explicit stack handles deep networks.",
  ],
  215: [
    "Partition around random pivots until the kth rank lies in the equal block.",
    "O(n) expected, O(n²) worst case",
    "There are n values. A size-k heap also works in O(n log(k + 1)), and counting frequencies can exploit the bounded value range.",
  ],
  347: [
    "Count frequencies and bucket distinct values by occurrence count.",
    "O(n) expected",
    "There are n values and at most n frequency levels. Reading buckets from high to low also meets the faster-than-sorting follow-up.",
  ],
  973: [
    "Partition points by squared distance and keep the first k.",
    "O(n) expected, O(n²) worst case",
    "There are n points and the output contains k of them. A size-k heap offers O(n log(k + 1)) worst-case time.",
  ],
  1046: [
    "Maintain a max-heap of remaining weights and reinsert each nonzero difference.",
    "O(n log(n + 1))",
    "Each smash reduces the number of stones, and there are initially n stones.",
  ],
  373: [
    "Merge the sorted pair-sum rows with one heap entry per active row.",
    "O(k log(min(m, k) + 1))",
    "m is the first array's length. Advancing one column after a pop produces each of the k requested pairs without listing the Cartesian product.",
  ],
  378: [
    "Merge the first min(n, k) sorted rows with a heap until reaching rank k.",
    "O(k log(min(n, k) + 1))",
    "n is the matrix side. A staircase count with a binary search over the value range is also valid and uses constant auxiliary space.",
  ],
  295: [
    "Balance a max-heap for the lower half and a min-heap for the upper half.",
    "O(log(n + 1)) per insertion, O(1) per median",
    "n is the number of values stored. The middle values are available at the heap roots for both odd and even counts.",
  ],
  692: [
    "Count words and retain the best k in a heap, breaking frequency ties by lexical order.",
    "O(C + U L log(k + 1)) expected",
    "C is the total input characters, U distinct words, and L the maximum word length of 10. Extracting k entries in rank order is included.",
  ],
  621: [
    "Count task letters and compute the schedule length forced by the most frequent letters.",
    "O(m)",
    "m is the number of tasks and the alphabet has 26 letters. The cooldown affects the numeric answer without requiring idle slots to be simulated.",
  ],
  767: [
    "Pick the most frequent available letter while withholding the previously used letter.",
    "O(n log(A + 1)), O(n) here",
    "n is the string length and A is the number of distinct letters, at most 26. The heap emits one character per step.",
  ],
  871: [
    "Keep fuel from reachable stations in a max-heap and refuel greedily when needed.",
    "O(n log(n + 1))",
    "The n stations arrive sorted by position. Each station enters the heap once and can supply fuel once.",
  ],
  502: [
    "Sort projects by capital and choose the highest-profit affordable project from a heap.",
    "O(n log(n + 1) + min(k, n) log(n + 1))",
    "n is the number of projects. Each project becomes eligible once and at most k projects are selected.",
  ],
  632: [
    "Merge the sorted lists with a min-heap and maintain the greatest current head.",
    "O(N log(k + 1))",
    "N is the total number of values across k lists. Reading the heap root gives the current minimum in constant time after each advance.",
  ],
  480: [
    "Maintain two balanced multisets with insertion, deletion, and access to the middle elements.",
    "O(n log(k + 1))",
    "n is the array length and k the window size. A pair of heaps with unbounded lazy deletion may retain stale entries and take O(n log(n + 1)) total.",
  ],
  20: [
    "Push opening brackets and match each closing bracket against the stack top.",
    "O(n)",
    "n is the number of brackets. Each bracket enters or leaves the stack at most once.",
  ],
  150: [
    "Evaluate postfix tokens with an operand stack.",
    "O(t)",
    "t counts tokens. Each operator consumes two operands and produces one result, with arithmetic bounded by the problem's integer limits.",
  ],
  155: [
    "Store the current minimum alongside each newly pushed value.",
    "O(1) per operation",
    "The statement requires constant-time push, pop, top, and getMin. A linked stack provides this worst-case bound, including for duplicate minima.",
  ],
  232: [
    "Use an input stack and an output stack, transferring only when the output stack is empty.",
    "O(1) amortized per operation",
    "A transfer can take O(n) for n queued items. Every item moves between stacks once, giving O(q) total for q operations.",
  ],
  735: [
    "Use a stack of survivors and resolve collisions against its top.",
    "O(n)",
    "There are n asteroids. Each unresolved comparison ends a collision or removes a previously pushed asteroid.",
  ],
  239: [
    "Keep candidate indices in a decreasing deque and discard expired indices at its front.",
    "O(n)",
    "Each of n indices enters and leaves the deque once. The result has n − k + 1 window maxima.",
  ],
  921: [
    "Count unmatched opening brackets and the closing brackets that need insertions.",
    "O(n)",
    "A single pass over n characters suffices, using two counters.",
  ],
  946: [
    "Simulate the pushes, popping whenever the stack top matches the next requested value.",
    "O(n)",
    "Both sequences contain n values. Each value is pushed once and popped at most once.",
  ],
  71: [
    "Split the path into components and resolve ordinary names, dots, and parent components with a stack.",
    "O(n)",
    "n counts input characters. Joining the surviving components writes at most n output characters.",
  ],
  394: [
    "Decode nested groups with a stack of fragments and join a group when its closing bracket arrives.",
    "O(n + hD)",
    "n is the encoded length, D the decoded length, and h the maximum nesting depth (at least one in this bound). A decoded character may be copied once per enclosing group.",
  ],
  636: [
    "Use a call stack and assign each elapsed interval to the function then running.",
    "O(n + C)",
    "n is the number of functions in the returned array and C is the total number of characters in the logs. End timestamps include their final time unit.",
  ],
  227: [
    "Parse numbers once and accumulate multiplication or division before adding signed terms.",
    "O(n)",
    "n counts expression characters. Each digit and operator is consumed once, with bounded intermediate arithmetic.",
  ],
  225: [
    "Push onto a queue and rotate the older items behind the new top.",
    "O(n) push, O(1) pop, top, and empty",
    "n is the previous stack size. An implementation with cheap push can pay the linear cost on pop.",
  ],
  933: [
    "Append each ping to a deque and remove timestamps outside the inclusive time window.",
    "O(1) amortized per ping",
    "Each timestamp is inserted and removed once. Strictly increasing integer times bound the live window to 3,001 timestamps.",
  ],
  32: [
    "Track unmatched opening indices and the index just before the current valid segment.",
    "O(n)",
    "n counts parentheses. Each position contributes one stack operation and a constant number of length checks.",
  ],
  224: [
    "Parse signs and numbers in one pass, saving partial sums when entering parentheses.",
    "O(n)",
    "n counts expression characters. Each group is opened and closed once.",
  ],
  862: [
    "Maintain increasing prefix sums in a deque of candidate start indices.",
    "O(n)",
    "For n values, each prefix index is appended and removed at most once, including when values can be negative.",
  ],
  1438: [
    "Maintain the window minimum and maximum in two monotone deques.",
    "O(n)",
    "The endpoints only move forward and each of the n indices is removed at most once from each deque.",
  ],
  1696: [
    "Compute the best score per index using a decreasing deque of the last k scores.",
    "O(n)",
    "n is the array length. Each earlier score is considered once as a candidate and removed once.",
  ],
  1425: [
    "Use a decreasing deque to obtain the best positive prior subsequence score within k positions.",
    "O(n)",
    "Each of n indices is inserted and removed at most once. Starting a new subsequence handles all-negative inputs.",
  ],
  2398: [
    "Slide a window while maintaining total running cost and a deque of maximum charge times.",
    "O(n)",
    "All n robot costs are positive, so shrinking a window reduces its cost. Each boundary advances at most n times.",
  ],
  649: [
    "Store turn indices in two party queues, requeuing the surviving senator for the next round.",
    "O(n)",
    "Each duel removes one of the n senators permanently, giving at most n − 1 duels.",
  ],
  50: [
    "Use exponentiation by squaring and invert for a negative exponent.",
    "O(log(2 + abs(n)))",
    "n is the signed exponent. Each binary digit requires a constant number of floating-point multiplications.",
  ],
  779: [
    "Return the parity of the set bits in k − 1.",
    "O(log(k + 1)) bit operations",
    "k is the one-based position. Its bits fit in one machine word at the stated row limit of 30.",
  ],
  912: [
    "Use merge sort or heap sort without calling the built-in sorter.",
    "O(n log(n + 1))",
    "The statement explicitly asks for this sorting bound on n values. Heap sort also uses constant auxiliary storage.",
  ],
  241: [
    "Tokenize once and memoize the result list for each operand interval, combining both sides of every split.",
    "O(L + m³ + Y)",
    "L is expression length, m the number of operands, and Y the total count of results across memoized intervals. The final interval alone returns Catalan(m − 1) values including duplicates.",
  ],
  24: [
    "Relink adjacent nodes in pairs using a dummy head and a pointer to the previous pair.",
    "O(n)",
    "n is the number of nodes. Each node participates in at most one swap, using constant auxiliary storage.",
  ],
  78: [
    "Generate subsets by backtracking or by enumerating all bitmasks.",
    "Θ(n · 2ⁿ)",
    "There are 2ⁿ subsets of n distinct values. Writing all their elements already takes this much time.",
  ],
  139: [
    "Build a dictionary trie and walk it from each reachable starting index in the string.",
    "O(D + nL)",
    "D is the total dictionary characters, n the string length, and L the longest dictionary word, at most 20. Repeated Python substring copies can make a set-based DP slower.",
  ],
  90: [
    "Sort the input and skip equal choices at the same backtracking depth.",
    "O(n log(n + 1) + nU)",
    "n is the input length and U the number of distinct subsets. Every generated prefix is itself one output subset and scanning or copying it costs at most O(n).",
  ],
  46: [
    "Backtrack over unused values and copy each completed permutation.",
    "Θ(n · n!)",
    "The n input values are distinct. Each of the n! returned permutations has length n.",
  ],
  47: [
    "Sort the values, then generate successive distinct lexicographic permutations.",
    "O(n log(n + 1) + nP)",
    "P = n! divided by the product of the multiplicity factorials. Each of the P result lists contains n values. Duplicate-skipping backtracking also works.",
  ],
  77: [
    "Build increasing choices and stop branches that cannot reach length k.",
    "O(k · C(n, k))",
    "There are C(n, k) selections and k entries to copy per selection. The bound assumes pruning when too few numbers remain.",
  ],
  39: [
    "Sort the candidates and backtrack in nondecreasing order, allowing reuse at the same index.",
    "O(n log(n + 1) + nP + Z)",
    "n counts candidates, P the prefixes visited, and Z the total number of returned entries. Positive values bound depth by target divided by the smallest candidate, but the search can be exponential.",
  ],
  40: [
    "Sort and backtrack over increasing positions, skipping equal choices at each level.",
    "O(n log(n + 1) + nP + Z)",
    "P counts visited prefixes from n candidates and Z counts output entries. Each position can be used once and the positive target is at most 30.",
  ],
  22: [
    "Generate only prefixes with enough remaining opens and no excess closes.",
    "Θ(n · Catalan(n))",
    "There are Catalan(n) valid strings and each contains 2n parentheses.",
  ],
  17: [
    "Extend each prefix with one letter from the next keypad digit.",
    "Θ(dP)",
    "d is the number of digits and P is the product of their mapping sizes, three or four per digit. Every returned word has d characters.",
  ],
  131: [
    "Precompute which intervals are palindromes, then enumerate partitions using those intervals.",
    "O(n² + n · 2ⁿ) worst case",
    "n is the string length, at most 16. An all-equal string admits all 2ⁿ⁻¹ choices of cuts and each partition can require O(n) characters to copy.",
  ],
  79: [
    "Backtrack from each cell, marking cells already used on the current path.",
    "O(RC · 3ᴸ) worst case",
    "R and C are the board dimensions and L the word length. After the first of up to four moves, immediate reversal is excluded, leaving at most three choices.",
  ],
  51: [
    "Place one queen per row, keeping bitmasks of available columns and diagonals.",
    "O(n! + Bn²) upper bound",
    "n is at most nine. In a word-sized mask, iterating available bits bounds the search by column permutations. Rendering B boards writes Bn² characters.",
  ],
  52: [
    "Count placements row by row using bitmasks and iterating available columns.",
    "O(n!) upper bound",
    "Column uniqueness bounds the search by partial permutations of n columns. Diagonal pruning reduces the visited states and the result is a count.",
  ],
  37: [
    "Backtrack over empty cells and track the digits already used in each row, column, and box.",
    "O(9ᴱ) worst case",
    "E is the number of empty cells on the fixed 9 by 9 board. Branching is usually smaller after constraints are applied.",
  ],
  93: [
    "Try segments of one to three digits and prune invalid values and leading zeros.",
    "O(3⁴) = O(1)",
    "Exactly four segments are required. Lengths outside 4 through 12 can be rejected immediately.",
  ],
  140: [
    "Build a trie and a graph of viable word endings, then enumerate complete sentences.",
    "O(D + nL + Z)",
    "D is total dictionary length, n is input length, L is maximum word length, and Z is the total output characters. Precomputing viable suffixes avoids expanding dead paths.",
  ],
  282: [
    "Backtrack over concatenation and three operators while carrying the total and last multiplicative term.",
    "O(n · 4ⁿ) worst case",
    "There are n digits and at most four choices per gap. Up to O(n) work per candidate includes spelling an expression. Leading-zero pruning can reduce branching.",
  ],
  136: [
    "XOR all values to cancel each matching pair.",
    "O(n)",
    "For n values the statement requires linear time and constant auxiliary space.",
  ],
  191: [
    "Count set bits by clearing the least significant one until the word is zero.",
    "O(b + 1), O(1) for 32 bits",
    "b is the number of set bits. Scanning all 32 positions or using a word popcount also meets the fixed-width bound.",
  ],
  338: [
    "Use the previous bit count at floor(i / 2) to fill the next output entry.",
    "Θ(n + 1)",
    "The result contains a count for every integer from zero through n, with constant work per entry.",
  ],
  268: [
    "XOR each index and each input value together with n.",
    "O(n)",
    "n is the number of input values. XOR computes the missing value with constant auxiliary space.",
  ],
  389: [
    "XOR the character codes of both strings.",
    "O(n)",
    "The two lengths are n and n + 1. Duplicate occurrences cancel, leaving the code of the extra letter.",
  ],
  461: [
    "XOR the two integers and count the set bits.",
    "O(b + 1), O(1) for 32 bits",
    "b is the number of differing positions. Clearing one set bit per iteration counts the differing positions.",
  ],
  190: [
    "Shift one input bit into the answer for each of the 32 positions.",
    "Θ(32) = O(1)",
    "All positions, including leading zeros, belong to the fixed-width input word.",
  ],
  137: [
    "Count each bit modulo three and interpret the final pattern as a signed word.",
    "O(nw), O(n) here",
    "n is the input length and w = 32. Fixed-width counters meet the required constant auxiliary space.",
  ],
  231: [
    "Check that the number is positive and clearing its lowest set bit leaves zero.",
    "O(1)",
    "The input is a signed 32-bit integer and only a fixed number of word operations is needed.",
  ],
  201: [
    "Shift the endpoints to find their common prefix, then restore zero bits below it.",
    "O(w), O(1) for the given integers",
    "w is the bit width, at most 31. The answer can be obtained without visiting each integer in the interval.",
  ],
  260: [
    "XOR all values, then partition by a distinguishing bit and XOR each group.",
    "O(n)",
    "The two passes use constant auxiliary space. Duplicate pairs always enter the same group.",
  ],
  318: [
    "Encode each word as a letter mask and test every pair of masks.",
    "O(C + n²)",
    "C is the total character count of n words. Each disjointness test uses a 26-bit mask.",
  ],
  1239: [
    "Encode eligible strings as masks and enumerate disjoint subsets.",
    "O(C + 2ⁿ)",
    "C counts input characters and n is the number of words, at most 16. A 26-bit mask checks compatibility in constant time.",
  ],
  371: [
    "Combine XOR sums with shifted carry bits using a fixed-width mask.",
    "O(w), O(1) for 32 bits",
    "w is the word width. Carry propagation can advance through every bit before it stops.",
  ],
  5: [
    "Expand around every odd and even palindrome center and retain the longest interval.",
    "O(n²) worst case",
    "n is the string length, at most 1,000. Repeated characters can extend every center. Manacher's algorithm also solves this in O(n).",
  ],
  647: [
    "Expand around odd and even centers, counting each palindrome reached.",
    "O(n²) worst case",
    "An n-character uniform string has n(n + 1)/2 palindromic occurrences. Summing Manacher radii can compute the count in O(n).",
  ],
  242: [
    "Compare the two strings' letter-frequency counts.",
    "O(m + n)",
    "m and n are the string lengths. The 26-letter alphabet permits constant auxiliary storage.",
  ],
  49: [
    "Group strings by their tuple of lowercase-letter counts.",
    "O(C + 26n) expected",
    "C counts characters across n strings. Building and hashing each fixed-length key also handles empty strings.",
  ],
  438: [
    "Track the pattern's letter counts in a fixed-size window and append matching starts.",
    "O(n + m)",
    "n is the text length and m the pattern length. Each incoming and outgoing letter updates a constant-sized frequency state.",
  ],
  567: [
    "Slide a window of the first string's length through the second and compare letter counts.",
    "O(m + n)",
    "m and n are the two lengths. Comparing 26 counts or updating a mismatch counter takes constant time per shift.",
  ],
  28: [
    "Build a prefix-function table for the needle and run KMP on the haystack.",
    "O(n + m)",
    "The haystack has n characters and the needle m. KMP can return the first match while guaranteeing this bound on repetitive input.",
  ],
  459: [
    "Compute the longest proper prefix that is also a suffix and test the resulting period.",
    "O(n)",
    "n is the string length. The period must divide n and be shorter than n.",
  ],
  8: [
    "Scan the sign and decimal digits, checking the 32-bit threshold before multiplying.",
    "O(n)",
    "n is the string length. Clamping bounds the arithmetic even on a long sequence of digits.",
  ],
  415: [
    "Add right-to-left by decimal digit, recording the carry and reversing the resulting digits once.",
    "Θ(max(m, n))",
    "m and n are the operand lengths. The sum has at most one additional digit.",
  ],
  43: [
    "Accumulate every digit product into adjacent base-ten positions and propagate the carries.",
    "O(mn)",
    "The m-digit and n-digit operands are each at most 200 digits long. The method operates on individual digits as requested.",
  ],
  6: [
    "Append characters to row buffers while reversing direction at the ends, then join the buffers.",
    "O(n) with at most n row buffers",
    "n is the text length. Handling numRows ≥ n directly avoids allocating empty rows beyond the output length.",
  ],
  38: [
    "Run-length encode each preceding term until the requested term is produced.",
    "Θ(L₁ + … + Lₙ)",
    "Lᵢ is the length of term i. Reading and writing the expanded terms accounts for the sum.",
  ],
  1392: [
    "Compute the prefix-function table and take its final length.",
    "O(n)",
    "n is the input length. The table allows overlap, and copying the returned prefix costs at most n characters.",
  ],
  451: [
    "Count characters, place them in frequency buckets, and emit buckets from highest to lowest.",
    "Θ(n)",
    "n is the text length. The output contains all n characters, and ties may appear in any order.",
  ],
  179: [
    "Sort decimal strings by comparing the two possible concatenation orders and join the result.",
    "O(n L log(n + 1))",
    "n counts numbers and L is the maximum decimal length, at most ten. Each comparison may inspect O(L) characters.",
  ],
  448: [
    "Mark the index associated with each encountered value, then collect unmarked indices.",
    "O(n)",
    "All n input values lie in 1 through n. Reusing the array also meets the constant-extra-space follow-up when the output is excluded.",
  ],
  41: [
    "Swap each eligible value into its designated array slot and scan for the first mismatch.",
    "O(n)",
    "Each successful placement fixes one of n slots. The statement requires linear time and constant auxiliary space.",
  ],
  148: [
    "Sort linked-list runs with merge sort.",
    "O(n log(n + 1))",
    "n counts nodes. Bottom-up merging meets the optional constant auxiliary space target. Recursive merging typically uses O(log n) stack space.",
  ],
  324: [
    "Sort the values and interleave the two halves in reverse order, writing the result into nums.",
    "O(n log(n + 1))",
    "n is the number of values. The linear-time, constant-space follow-up can use median selection and three-way partitioning through virtual indices.",
  ],
  315: [
    "Merge sorted index ranges while tracking how many smaller right values have moved first.",
    "O(n log(n + 1))",
    "n is the array length. Strict comparison handles equal values, and every merge level processes n entries.",
  ],
  493: [
    "Count qualifying cross-half pairs with two advancing pointers before merging the sorted halves.",
    "O(n log(n + 1))",
    "n counts values. Monotonicity in each sorted half makes the cross count linear per merge level.",
  ],
  327: [
    "Sort prefix-sum halves by merging and move two pointers for the inclusive sum interval.",
    "O(n log(n + 1))",
    "An input of length n yields n + 1 prefix sums. Both range endpoints advance in sorted order at each merge.",
  ],
  1044: [
    "Construct a suffix array by doubling ranks, then scan adjacent longest common prefixes.",
    "O(n log²(n + 1))",
    "n is the input length. Sorting integer rank pairs by comparison gives a deterministic bound. Rolling hashes with collision checks are another common approach.",
  ],
  1316: [
    "Order the suffixes, then scan matching character runs for each half-length and count each new echo prefix once.",
    "O(n²)",
    "n is at most 2,000. An echo is new at a suffix when the echo's full length exceeds the common prefix with the preceding suffix. The scan for each half-length takes O(n).",
  ],
  214: [
    "Find the longest palindromic prefix using a prefix-function scan on the text and its reversal.",
    "O(n)",
    "n is the text length. A separator outside the alphabet keeps the two halves distinct, and the returned string has fewer than 2n characters for n > 0.",
  ],
  686: [
    "Use KMP to match b while reading cyclic characters of a.",
    "O(m + n)",
    "m is the length of a and n the length of b. A match starts in the first m positions or never occurs, so m + n − 1 cyclic characters suffice.",
  ],
  208: [
    "Follow or create one trie edge per character for insert, search, and prefix search.",
    "O(L) per operation",
    "L is that operation's word or prefix length. Fixed lowercase letters permit constant-time child lookup.",
  ],
  211: [
    "Follow trie edges for letters and try available children for each wildcard.",
    "O(L) add, O(min(T, L · 26ᵈ) + 1) search",
    "L is the pattern or word length, d the number of dots, and T the number of trie nodes. Literal queries follow one path and dots may branch.",
  ],
  14: [
    "Compare each column across the strings and stop at the first mismatch.",
    "O(k(m + 1))",
    "k is the number of strings and m the shortest length. At most one additional column is inspected to detect an exhausted string.",
  ],
  212: [
    "Build a dictionary trie and backtrack on the board only while a matching prefix remains.",
    "O(D + RC · 3ᴸ + Z) worst case",
    "D counts dictionary characters, R and C are board dimensions, L the longest usable word, and Z the returned characters. Reusing a cell is forbidden.",
  ],
  1268: [
    "Insert lexicographically sorted products into a trie, keeping three suggestions per prefix, then walk the query once.",
    "O(pL log(p + 1) + D + q)",
    "p products contain D characters and have maximum length L. q is the search-word length. The bound returns up to three string references per prefix. Copying their text adds the emitted character count.",
  ],
  648: [
    "Build a trie of roots and scan each word until its first terminal node.",
    "O(D + S)",
    "D counts dictionary characters and S counts sentence characters. Replacing a word with its shortest root never lengthens the sentence.",
  ],
  677: [
    "Store prefix sums in a trie and apply the difference from a key's previous value on insertion.",
    "O(L) per insert or sum",
    "L is the length of the supplied key or query prefix. Tracking the previous value handles overwrites.",
  ],
  421: [
    "Insert integers into a bitwise trie and prefer the opposite bit when querying a partner.",
    "O(nw)",
    "n counts integers and w is the maximum bit width, at most 31 here.",
  ],
  2416: [
    "Count visits at each trie prefix during insertion and sum those counts for each word.",
    "O(D)",
    "D counts characters across all words. Inserting every occurrence handles duplicate words' prefix contributions.",
  ],
  1032: [
    "Build a reversed-word trie and inspect only a bounded suffix after each new letter.",
    "O(D) construction, O(L) per query",
    "D is total dictionary length and L the longest word, at most 200. An Aho–Corasick automaton can also answer streamed letters in amortized constant time after preprocessing.",
  ],
  1707: [
    "Sort values and queries by their limit, inserting eligible values into a binary trie before each query.",
    "O(n log(n + 1) + q log(q + 1) + (n + q)w)",
    "There are n values and q queries. w is the bit width of values and query operands. Store query indices to restore output order.",
  ],
  472: [
    "Build a trie and for each word compute which suffixes can be segmented into at least two parts.",
    "O(D + Σ Lᵢ²)",
    "Word i has length Lᵢ and D is their total length. Scanning outgoing trie paths from each position avoids enumerating all segmentations.",
  ],
  1803: [
    "Maintain a trie of earlier values and count XOR results below each of two exclusive bounds.",
    "O(nw)",
    "n counts input values. w covers both the values and high + 1. Query before insertion so each pair uses two different indices.",
  ],
  1938: [
    "Traverse the tree while adding and removing ancestor IDs in a counted binary trie.",
    "O((n + q)w)",
    "n counts tree nodes, q counts queries, and w covers both node IDs and query values. Grouping queries by their node permits a single traversal.",
  ],
  1829: [
    "Maintain the XOR of the remaining values and complement it within maximumBit bits for each answer.",
    "Θ(n)",
    "n is the length of nums. Each removal and its corresponding answer use a fixed-width word operation.",
  ],
  54: [
    "Emit the outer boundary and shrink the four sides until no cells remain.",
    "Θ(RC)",
    "The output visits each of the R by C cells once, including a single remaining row or column.",
  ],
  59: [
    "Fill successive boundaries of the square with increasing values.",
    "Θ(n²)",
    "The constructed n by n matrix requires exactly n² writes.",
  ],
  73: [
    "Use the first row and column to mark which rows and columns must become zero.",
    "O(RC)",
    "The R by C matrix must be modified in place. Preserving the original first-row and first-column status permits O(1) auxiliary space.",
  ],
  289: [
    "Encode the original and next states in each cell and finalize them in a second pass.",
    "O(RC)",
    "Each of the R by C cells has at most eight neighbors. Preserving the old state in one bit makes updates simultaneous.",
  ],
  7: [
    "Remove one decimal digit at a time and check the 32-bit bound before each multiply-and-add.",
    "O(d)",
    "d is the decimal digit count of the signed input, at most ten. This permits overflow detection with only 32-bit arithmetic.",
  ],
  171: [
    "Accumulate the one-based column number in base 26 from left to right.",
    "O(L)",
    "L is the number of input letters, at most seven.",
  ],
  168: [
    "Repeatedly decrement the one-based number and extract its base-26 remainder.",
    "Θ(L)",
    "The returned label has L = Θ(log₂₆(n + 1)) letters for column number n. Collect the letters backwards and reverse them once.",
  ],
  204: [
    "Sieve multiples of each prime beginning at its square and count unmarked integers below n.",
    "O(n log log n)",
    "n can reach five million. Skipping composite marking bases gives the standard sieve bound.",
  ],
  2523: [
    "Sieve primes up to right and compare consecutive primes in the requested interval.",
    "O(R log log R)",
    "R is the right endpoint, at most one million. Only adjacent primes can attain the minimum gap.",
  ],
  1071: [
    "Check whether concatenating in both orders agrees, then return the prefix of the gcd of the lengths.",
    "O(m + n)",
    "m and n are the string lengths. The concatenation check and copying the answer dominate Euclid's length calculation.",
  ],
  365: [
    "Apply the capacity bound and check divisibility by the capacities' gcd.",
    "O(log(min(x, y) + 1))",
    "x and y are positive jug capacities. Euclid's algorithm determines the reachable multiples of their gcd.",
  ],
  1250: [
    "Fold the gcd across the input and test whether the result is one.",
    "O(n log(M + 1)) upper bound",
    "n counts values and M is the largest value. Bézout's identity equates a combination summing to one with a gcd of one.",
  ],
  48: [
    "Transpose the square matrix in place and reverse every row.",
    "Θ(n²)",
    "Transposing and reversing rows of an n by n matrix uses constant auxiliary space and meets the in-place requirement.",
  ],
  172: [
    "Sum floor(n/5), floor(n/25), and each subsequent power-of-five contribution.",
    "O(log₅(n + 1))",
    "Each trailing zero needs a factor of five paired with an available two. Higher powers contribute their extra factors.",
  ],
  263: [
    "Divide repeatedly by two, three, and five and check the remaining factor.",
    "O(log(n + 1)) for positive n",
    "Reject nonpositive inputs immediately. Each successful division reduces n by at least half.",
  ],
  829: [
    "Try each length whose smallest positive run fits and test the starting value by divisibility.",
    "O(√n)",
    "For length k, the smallest sum is k(k + 1)/2. There are only O(√n) candidate lengths.",
  ],
  441: [
    "Binary-search for the largest k whose triangular number fits within n coins.",
    "O(log(n + 1))",
    "Each candidate is tested with one integer multiplication and comparison. Avoid fixed-width overflow in the triangular-number calculation.",
  ],
  1232: [
    "Compare each point's direction with the first two using an integer cross product.",
    "O(n)",
    "n counts points. Cross products handle vertical lines without division.",
  ],
};
