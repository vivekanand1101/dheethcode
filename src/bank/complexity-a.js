// Indexed by problem number. Time bounds describe the approach named in each entry.
export default {
  75: [
    "Partition 0s, 1s and 2s in place with three indices.",
    "O(n)",
    "There are n colors, with n ≤ 300. Each swap or advance shrinks the unknown region by one. Counting and rewriting the three runs also takes linear time.",
  ],
  26: [
    "Write each new value into the next free prefix slot.",
    "O(n)",
    "The n values are already sorted, so duplicates are adjacent. The pass uses constant extra space for up to 30,000 entries.",
  ],
  80: [
    "Compare each candidate with the value two slots behind the write position.",
    "O(n)",
    "Sorted runs make that comparison sufficient to keep at most two copies. Each of the n entries is read once.",
  ],
  443: [
    "Scan equal-character runs and write the character and count digits into the array.",
    "O(n)",
    "n is the original character count, at most 2,000. The encoding of a run occupies at most as many slots as the run itself.",
  ],
  88: [
    "Fill the reserved tail from right to left, taking the larger remaining value.",
    "O(m + n)",
    "m and n count the valid values in the first and second buffers. At most m + n placements are needed, with no additional merge buffer.",
  ],
  350: [
    "Count the shorter array and consume matching counts while scanning the other array.",
    "O(m + n) expected",
    "The two lengths m and n are each at most 1,000. The output has at most min(m, n) values. The expected bound assumes constant-time hash lookups.",
  ],
  121: [
    "Keep the lowest earlier buy price and update the best sale at each day.",
    "O(n)",
    "One earlier minimum summarizes every possible buy for each of the n days, up to 100,000.",
  ],
  53: [
    "Track the best sum ending at the current position and the best sum overall.",
    "O(n)",
    "Kadane’s recurrence either starts over or extends the previous sum. Initializing from an input value handles all-negative arrays of n entries.",
  ],
  122: [
    "Track the best cash balance while holding a share and while holding none.",
    "O(n)",
    "There are two states for each of n days. With unlimited fee-free trades, summing all positive adjacent price changes gives the same bound.",
  ],
  2016: [
    "Track the minimum earlier value and update the largest strictly positive difference.",
    "O(n)",
    "n is the array length, at most 1,000. A sale at the current position needs only the minimum of earlier positions.",
  ],
  238: [
    "Combine a product to the left of each position with a product to its right.",
    "O(n)",
    "The statement requires linear time without division. Two passes over n elements also handle zeros. The output can hold the prefix products during the first pass.",
  ],
  42: [
    "Use a decreasing stack of indices to measure newly closed basins.",
    "O(n)",
    "Each of the n bars enters the stack once and leaves at most once. A two-pointer scan maintaining left and right maxima also gives linear time.",
  ],
  135: [
    "Compute the required candy counts from each direction and take their pointwise maximum.",
    "O(n)",
    "A left pass meets one neighbor constraint and a right pass meets the other. Three scans cover n children, up to 50,000.",
  ],
  123: [
    "Track holding and cash balances for zero, one and two completed sales.",
    "O(n)",
    "The trade cap is fixed at two. Each of up to 100,000 prices updates a constant number of states.",
  ],
  "EPI-multiply": [
    "Multiply all pairs of decimal digits, normalize carries, then apply the sign.",
    "O(mn)",
    "m and n are the input digit counts, each at most 200. Their product has at most m + n digits. The exercise calls for digit arithmetic.",
  ],
  "EPI-advance": [
    "Scan reachable indices while maintaining the farthest reachable index.",
    "O(n)",
    "A nonnegative offset extends a single reachable interval. The scan can stop at a gap or once it can reach the end of the n offsets.",
  ],
  "EPI-alternating": [
    "Walk adjacent pairs and swap any pair that violates its required direction.",
    "O(n)",
    "The direction alternates at each index. One local swap fixes the next inequality while preserving the previous one for up to 100,000 entries.",
  ],
  167: [
    "Move two indices inward according to how their sum compares with the target.",
    "O(n)",
    "The n values are sorted and a unique pair exists. Each comparison rules out one endpoint, with constant auxiliary space.",
  ],
  125: [
    "Skip punctuation from both ends and compare the remaining letters or digits without case.",
    "O(n)",
    "n is the string length, up to 200,000 printable ASCII characters. Each pointer passes a character at most once.",
  ],
  11: [
    "Start at the widest pair and advance the shorter of the two walls.",
    "O(n)",
    "With the shorter endpoint fixed, shrinking the width cannot improve the area. At most n − 1 pairs are inspected.",
  ],
  15: [
    "Sort the array, fix each distinct first value and search the suffix with two pointers.",
    "O(n²)",
    "For n ≤ 3,000, there are at most n linear suffix scans. Skipping duplicate values yields each triple once, and the number of distinct outputs can itself be quadratic.",
  ],
  1480: [
    "Accumulate a running total and emit it after every input value.",
    "O(n)",
    "Producing n prefix sums requires n additions and n output positions, including when the values are generated lazily.",
  ],
  303: [
    "Store prefix sums, then subtract the two prefixes bounding a query.",
    "O(n) construction, O(1) per query",
    "n is the immutable array length. For q range queries the total is O(n + q), with n and q each at most 10,000.",
  ],
  560: [
    "Count previous prefix sums equal to the current sum minus k.",
    "O(n) expected",
    "Signed values permit repeated sums and invalidate a positive-only window rule. A frequency map makes one lookup and update per input element.",
  ],
  525: [
    "Map 0 to −1 and keep the earliest index for each cumulative balance.",
    "O(n) expected",
    "Equal balances bracket a segment with equal bit counts. Each of up to 100,000 positions requires one hash-table lookup.",
  ],
  974: [
    "Count occurrences of each prefix-sum remainder modulo k.",
    "O(n + k)",
    "The reference initializes k counters before scanning n entries. A sparse hash map instead gives expected O(n) time if initializing the full remainder range is undesirable.",
  ],
  523: [
    "Keep the earliest index at which each prefix-sum remainder occurs.",
    "O(n) expected",
    "Equal remainders identify a multiple of k. Their indices must differ by at least two. Sparse storage accommodates divisors up to 2³¹ − 1.",
  ],
  930: [
    "Subtract the counts of windows with sums at most goal and at most goal minus one.",
    "O(n)",
    "Binary values are nonnegative, so both boundaries move forward in each pass. For goal zero, count windows with sum at most zero directly.",
  ],
  643: [
    "Maintain the sum of the current k-element window and retain the largest sum.",
    "O(n)",
    "The first window costs O(k) and the remaining n − k windows each replace one outgoing value with one incoming value.",
  ],
  3: [
    "Keep a sliding window containing no repeated character.",
    "O(n)",
    "n is the string length, up to 100,000. Both boundaries move forward and counts or last positions can be indexed by the fixed character alphabet.",
  ],
  209: [
    "Expand the sum window and shorten it whenever it reaches the target.",
    "O(n)",
    "The positive values guarantee that removing the leftmost entry decreases the sum. Each of the n entries enters and leaves at most once.",
  ],
  76: [
    "Maintain target multiplicities and shrink the source window whenever it covers the target.",
    "O(m + n)",
    "m is the source length and n is the target length. Precount the target, move each window boundary forward, and copy only the best substring.",
  ],
  704: [
    "Compare the target with the midpoint and discard half of the sorted interval.",
    "O(log n)",
    "Logarithmic time is explicit. n is the number of distinct sorted elements, up to 10,000. Track interval indices to avoid copying slices.",
  ],
  278: [
    "Binary-search the first true response of isBadVersion.",
    "O(log n) API calls and time",
    "The API changes once from good to bad among versions 1 through n. At the 32-bit upper bound, at most 31 midpoint calls suffice.",
  ],
  33: [
    "At the midpoint, identify the sorted half and retain the half that can contain the target.",
    "O(log n)",
    "The statement explicitly requests logarithmic time. Distinct values let each comparison eliminate an entire half even when the array is rotated.",
  ],
  875: [
    "Binary-search the eating rate and sum the hours required for all piles at each rate.",
    "O(n log(P + 1))",
    "n is the number of piles and P is the largest pile, up to one billion. Feasibility uses ceiling division for each pile and is monotone in the rate.",
  ],
  153: [
    "Compare the midpoint with the right endpoint to locate the rotation minimum.",
    "O(log n)",
    "The statement explicitly requests logarithmic time. The n values are distinct, so the search never needs to scan through equal endpoints.",
  ],
  1011: [
    "Binary-search a capacity and greedily count the shipping days it would require.",
    "O(n log(S + 1))",
    "n is the parcel count and S is the total weight. Capacities between the largest parcel and S form a monotone search range.",
  ],
  56: [
    "Sort the intervals by starting point and merge into the current final interval.",
    "O(n log n)",
    "The input may arrive in arbitrary order. Sorting n intervals dominates the linear merge, which can return up to n intervals.",
  ],
  57: [
    "Copy intervals before the insertion, merge its overlapping neighbors, then copy the remainder.",
    "O(n)",
    "The n input intervals are sorted and disjoint. Only one consecutive run can overlap the inserted interval, and the output can contain n + 1 intervals.",
  ],
  435: [
    "Sort by finishing time and greedily retain every interval compatible with the last retained one.",
    "O(n log n)",
    "The earliest finish leaves the widest possible remaining range. Sorting dominates the scan across up to 100,000 intervals, with touching endpoints allowed.",
  ],
  986: [
    "Intersect the current intervals and advance whichever ends first.",
    "O(m + n)",
    "The lists are sorted and internally disjoint. Each comparison consumes at least one of the m + n intervals, including when the intersection is a single endpoint.",
  ],
  1482: [
    "Binary-search the first day on which a scan can form m disjoint bouquets of k adjacent flowers.",
    "O(n log(D + 1))",
    "n is the flower count and D is the inclusive span of bloom days. Days can reach one billion, while m × k greater than n makes the request impossible immediately.",
  ],
  1552: [
    "Sort basket positions and binary-search the greatest feasible minimum spacing.",
    "O(n log n + n log(D + 1))",
    "n is the basket count and D is the distance between the extreme positions. A greedy placement scan tests each candidate spacing.",
  ],
  410: [
    "Binary-search the maximum piece sum and count required pieces with a greedy scan.",
    "O(n log(S + 1))",
    "S is the total of n nonnegative values. A feasible partition using fewer than k pieces can be split further. The reference instead uses partition DP with O(k n²) worst-case time.",
  ],
  4: [
    "Binary-search a partition of the shorter sorted array and read the middle boundary values.",
    "O(log(min(m, n) + 2))",
    "m and n are the two lengths. The statement gives logarithmic time in their combined length as the target. An empty shorter array reduces to a direct lookup in the other array.",
  ],
  1074: [
    "Pair boundaries in the shorter dimension and count target-sum intervals along the longer one.",
    "O(min(r, c)² × max(r, c)) expected",
    "r and c are the row and column counts, each at most 100. Hash counts handle signed sums. The reference always pairs columns, giving expected O(c²r).",
  ],
  496: [
    "Resolve next-greater values with a decreasing stack, then look up each requested value.",
    "O(m + n) expected",
    "n is the length of the distinct-value source array and m is the query length. Every source value enters and leaves the stack at most once.",
  ],
  739: [
    "Keep unresolved day indices in a decreasing-temperature stack.",
    "O(n)",
    "Each of n days, up to 100,000, is pushed once. A strictly warmer day pops and resolves earlier indices, leaving equal-temperature days pending.",
  ],
  503: [
    "Scan the array twice using a stack of unresolved indices.",
    "O(n)",
    "The second pass supplies the wraparound portion. Processing at most 2n positions and resolving each waiting index once gives a linear bound.",
  ],
  901: [
    "Store decreasing prices together with their spans, merging smaller or equal entries.",
    "O(1) amortized per next call",
    "Across q calls, each price is pushed once and popped at most once, giving O(q) total time. An individual call can absorb all q − 1 earlier entries.",
  ],
  907: [
    "Find each value’s two ownership boundaries with a monotonic stack and sum its contribution.",
    "O(n)",
    "Use a strict boundary on one side and a non-strict boundary on the other to assign ties once. Each of up to 30,000 indices enters and leaves the stack once.",
  ],
  84: [
    "Keep indices of increasing bar heights and finalize widths when a shorter bar arrives.",
    "O(n)",
    "Even if one bar empties much of the stack, each of the n bars is pushed and popped only once over the complete scan.",
  ],
  85: [
    "Update column heights row by row and solve each resulting histogram with a monotonic stack.",
    "O(r × c)",
    "There are r rows and c columns, each at most 200. Each row takes one linear height update and one linear histogram scan.",
  ],
  402: [
    "Build a monotonic stack of digits, removing larger predecessors while the deletion budget remains.",
    "O(n)",
    "n is the digit count, up to 100,000. Each digit is pushed and popped at most once. Trimming remaining digits, leading zeros and producing the answer are also linear.",
  ],
  104: [
    "Traverse the tree and take one plus the greater child depth at each node.",
    "O(n)",
    "n counts actual nodes, up to 10,000. Even a one-sided tree has height n. An explicit stack can carry depths for tall inputs.",
  ],
  226: [
    "Visit each node and exchange its left and right children.",
    "O(n)",
    "n is the number of existing nodes. Each node requires one swap, and empty child links terminate traversal.",
  ],
  100: [
    "Traverse corresponding child pairs and check both shape and value.",
    "O(1 + min(m, n))",
    "m and n are the node counts. Traversal stops at the first mismatch and fully compares both trees when they are equal.",
  ],
  110: [
    "Compute subtree heights bottom-up and propagate an imbalance marker.",
    "O(n)",
    "Each of n nodes is checked once. The reference recomputes descendant heights at successive ancestors, adding repeated subtree visits.",
  ],
  94: [
    "Use a stack to visit left subtree, node, then right subtree.",
    "O(n)",
    "n is the number of nodes. Each is pushed, popped and written to the traversal exactly once.",
  ],
  102: [
    "Use breadth-first search, taking one queue layer for each output level.",
    "O(n)",
    "The total number of values across all output levels equals the tree’s n nodes. A deque supports constant-time front removal.",
  ],
  144: [
    "Visit the node first, then traverse its left and right subtrees.",
    "O(n)",
    "With a stack, push the right child before the left. Each of the tree’s n values appears once in the output.",
  ],
  145: [
    "Visit both children before emitting their parent.",
    "O(n)",
    "n is the number of nodes. A postorder traversal produces exactly n values in a single pass.",
  ],
  103: [
    "Traverse by level and alternate the value order within each level.",
    "O(n)",
    "The row lengths sum to n nodes. Appending then reversing alternate rows or writing directly at mirrored indices keeps the total linear.",
  ],
  107: [
    "Collect ordinary breadth-first levels and reverse the list of levels once.",
    "O(n)",
    "For n nodes, there are at most n levels. Reversing the outer list preserves the order within each level.",
  ],
  199: [
    "Traverse each level and retain its rightmost node.",
    "O(n)",
    "n is the number of nodes, up to 100. The rightmost visible node can belong to a left subtree when deeper right branches end.",
  ],
  637: [
    "Sum the values and count the nodes in each breadth-first level.",
    "O(n)",
    "The level sizes sum to n, up to 10,000. Each node contributes to exactly one numerator and denominator.",
  ],
  98: [
    "Carry strict lower and upper bounds to each descendant.",
    "O(n)",
    "n is the number of nodes. Every value must respect all ancestor bounds. A traversal checks each visited node once.",
  ],
  700: [
    "Follow the left or right child according to the search value.",
    "O(h)",
    "h is tree height. The result is a reference to the existing subtree. With no balancing guarantee, h can reach n for as many as 5,000 nodes.",
  ],
  701: [
    "Descend one search path and attach the new value at an empty child.",
    "O(h + 1)",
    "h is the original tree height, zero for an empty tree. An unbalanced BST can require linear time in its node count.",
  ],
  230: [
    "Traverse in ascending order with a stack, stopping after the kth node.",
    "O(h + k), capped by O(n)",
    "h is the BST height. At most k nodes are popped and one root-to-leaf path can remain on the stack. The reference repeatedly counts subtrees, which can take O(n²) on a chain.",
  ],
  450: [
    "Search for the key, then reconnect its child or replace it with its inorder predecessor or successor.",
    "O(h + 1)",
    "Each search and replacement follows a path bounded by the original height h. The plain BST can have height n.",
  ],
  108: [
    "Choose a midpoint as root and recursively build each half using index bounds.",
    "O(n)",
    "All n sorted values become nodes. Passing indices avoids copying a subarray for each recursive call.",
  ],
  236: [
    "Search both subtrees and return the first node combining the two target paths.",
    "O(n)",
    "This is a general binary tree with up to 100,000 nodes. Values give no direction for pruning. A target can itself be the ancestor.",
  ],
  235: [
    "Follow the BST path until the targets split or the current node equals a target.",
    "O(h)",
    "h is the BST height. At most one child is examined per level. A balanced tree gives logarithmic time, while a chain can require n comparisons.",
  ],
  112: [
    "Carry the remaining target down each root-to-leaf path.",
    "O(n)",
    "At most n nodes are visited. Only a leaf can complete a path, and signed values make overshooting the target insufficient for pruning.",
  ],
  257: [
    "Backtrack with one mutable path and join it into a string at each leaf.",
    "O(n + B)",
    "n is the node count and B is the total character count of the returned strings. Each bounded-size value is added to the working path once and can appear in multiple results.",
  ],
  113: [
    "Maintain one root-to-current path and copy it only when a matching leaf is reached.",
    "O(n + L)",
    "L counts the values across all returned paths. The reference copies prefixes while descending too, adding up to O(nh) work for tree height h.",
  ],
  437: [
    "Count target-sum paths ending at each node using prefix frequencies on the active ancestor path.",
    "O(n) expected",
    "n is the node count. Look up the current prefix minus the target, then undo the node’s frequency when leaving its subtree.",
  ],
  283: [
    "Compact nonzero values stably at the front and zero the remaining positions.",
    "O(n)",
    "n is the array length, at most 10,000. One pass collects or swaps nonzeros in place with constant auxiliary space.",
  ],
  543: [
    "Compute subtree heights in postorder and maximize the sum of the two child heights.",
    "O(n)",
    "Each of n nodes contributes one possible diameter measured in edges. No second traversal from each possible endpoint is needed.",
  ],
  124: [
    "Return the best one-branch gain and consider both positive branches for a path through each node.",
    "O(n)",
    "n is the number of nodes, up to 30,000. Paths must be nonempty, so the best actual node still matters when all values are negative.",
  ],
  337: [
    "For each subtree compute the best totals when taking and when skipping its root.",
    "O(n)",
    "A parent combines two results per child. A single postorder pass handles the n-node tree without revisiting subproblems.",
  ],
  687: [
    "Measure the longest equal-valued arm from each child and combine matching arms at their parent.",
    "O(n)",
    "n counts existing nodes. Each edge contributes to one arm calculation, and the result counts edges.",
  ],
  979: [
    "Return each subtree’s coin surplus and charge its absolute value to the edge to its parent.",
    "O(n)",
    "The n nodes contain exactly n coins in total. Each of the n − 1 edges contributes the number of coins that must cross it.",
  ],
  968: [
    "Combine postorder states for placing a camera, covering from below, or relying on the parent.",
    "O(n)",
    "Coverage only involves a node, its parent and its children. The number of states and combinations per node is constant.",
  ],
  105: [
    "Index each inorder value and use the preorder root to split subtree ranges.",
    "O(n) expected",
    "The two traversals contain the same n distinct values. A hash lookup identifies each split and every output node is created once.",
  ],
  106: [
    "Index inorder values, taking the last value of each postorder range as its root.",
    "O(n) expected",
    "Distinct keys identify the left subtree size in constant expected time. Pass bounds into the same two n-element arrays.",
  ],
  889: [
    "Index postorder positions and use the next preorder value to determine one child’s subtree size.",
    "O(n) expected",
    "The n labels are distinct, with n ≤ 30. Unary children permit multiple correct reconstructions, so either side may hold that child.",
  ],
  297: [
    "Serialize preorder values and null markers, then parse those tokens to rebuild the tree.",
    "O(n + B) per operation",
    "n counts nodes and B counts serialized characters. With node values between −1,000 and 1,000, the encoding has O(n + 1) characters.",
  ],
  958: [
    "Scan level order including empty child slots and reject a node appearing after the first gap.",
    "O(n)",
    "n counts the real nodes. Enqueuing two child slots per node keeps the number of dequeued slots linear.",
  ],
  662: [
    "Track complete-tree positions during a breadth-first traversal and normalize the offset per level.",
    "O(n)",
    "Only the n real nodes enter the queue. Their positions encode gaps, and per-level normalization keeps arithmetic bounded by the guaranteed width.",
  ],
  987: [
    "Record each node’s column, depth and value, then sort by those keys and group columns.",
    "O(n log n)",
    "n is the number of nodes, at most 1,000. Equal coordinates require ordering by value, so plain breadth-first encounter order is insufficient.",
  ],
  455: [
    "Sort appetites and cookie sizes and give each child the smallest remaining sufficient cookie.",
    "O(g log(g + 1) + s log(s + 1))",
    "g and s are the counts of children and cookies. A two-pointer scan through the sorted lists costs O(g + s). Either count can be much larger than the other.",
  ],
  860: [
    "Track counts of five- and ten-dollar bills, using a ten and a five for fifteen in change when possible.",
    "O(n)",
    "The n customers arrive in order and only three bill denominations occur. Making change needs a constant number of checks per customer.",
  ],
  55: [
    "Scan reachable indices, maintaining the farthest index reachable so far.",
    "O(n)",
    "Offsets allow every distance up to the stated jump. The reachable indices form an interval, so each of n positions needs at most one check.",
  ],
  45: [
    "Expand one interval of reachable positions per jump and track the next interval’s farthest endpoint.",
    "O(n)",
    "n is the array length. The last index is guaranteed reachable, and each index is scanned once while extending a breadth-first layer.",
  ],
  134: [
    "Track total fuel surplus and restart the candidate station whenever its running surplus goes negative.",
    "O(n)",
    "A failed stretch rules out every start in that stretch. Total gas and total cost decide feasibility after one traversal of n stations.",
  ],
  152: [
    "Keep both the greatest and least product ending at each position.",
    "O(n)",
    "A negative factor exchanges the roles of the extrema, and zero starts a fresh segment. All subarray products fit in a 32-bit integer.",
  ],
  206: [
    "Reverse each next pointer while retaining its original successor.",
    "O(n)",
    "There are n nodes, up to 5,000. The iterative reversal touches every node once and uses constant extra space.",
  ],
  92: [
    "Walk to the left boundary, reverse the selected links and reconnect the suffix.",
    "O(right)",
    "The list is singly linked and positions are one-based. The prefix and affected range together extend through position right, at most n.",
  ],
  25: [
    "Check that a full group of k nodes exists, reverse it, and reconnect adjacent groups.",
    "O(n)",
    "The group check and reversal take a constant number of visits per node across the list. An incomplete final group keeps its order.",
  ],
  876: [
    "Move a slow pointer once and a fast pointer twice until the fast pointer reaches the end.",
    "O(n)",
    "One traversal of n nodes finds the middle. The stopping condition selects the second middle when the length is even.",
  ],
  141: [
    "Move slow and fast pointers until they meet or the fast pointer reaches the end.",
    "O(n)",
    "n counts distinct nodes. In a cycle, the relative speed closes the remaining gap within one lap. Node values need no auxiliary set.",
  ],
  142: [
    "After fast and slow pointers meet, advance one from the head and one from the meeting point to the entry.",
    "O(n)",
    "n is the number of distinct nodes, up to 10,000. Both phases use constant extra space and compare node identity.",
  ],
  19: [
    "Advance a lead pointer by the removal rank, then move a trailing predecessor until the lead reaches the end.",
    "O(L)",
    "L is the list length and the rank n is between 1 and L. The fixed gap identifies the removal link in one pass.",
  ],
  21: [
    "Append the smaller current head repeatedly and attach the remaining tail.",
    "O(m + n)",
    "m and n are the input node counts. Relinking existing nodes preserves order and avoids repeatedly searching for a minimum.",
  ],
  23: [
    "Keep the smallest unmerged node of each nonempty list in a min-heap.",
    "O(k + N log(r + 1))",
    "k is the number of supplied lists, N their total nodes and r the number of nonempty lists. Inspecting even empty lists costs O(k), and the heap holds at most r heads.",
  ],
  86: [
    "Collect nodes into two stable chains according to the pivot and concatenate the chains.",
    "O(n)",
    "Each of n nodes is appended once to the appropriate tail. Maintaining tails preserves relative order without searching for an insertion point.",
  ],
  328: [
    "Separate nodes at odd and even positions into two chains and append the even chain to the odd one.",
    "O(n)",
    "The regrouping is by position. The two moving tails process each of up to 10,000 nodes once.",
  ],
  83: [
    "Walk sorted runs and unlink every node after the first in each run.",
    "O(n)",
    "Equal values are adjacent. Across the entire list, a total of n nodes are either retained or bypassed.",
  ],
  82: [
    "Use a predecessor pointer to bypass an entire run whenever it contains multiple nodes.",
    "O(n)",
    "Sorted order makes duplicate runs contiguous. A dummy head allows removing the first run with the same rule as interior runs.",
  ],
  2: [
    "Add corresponding reverse-order digits with a carry and append any final carry.",
    "O(max(m, n))",
    "m and n are the input digit counts, each at most 100. The answer contains at most max(m, n) + 1 nodes.",
  ],
  160: [
    "Switch each pointer to the other head at its end and stop at the first shared node or shared null.",
    "O(m + n)",
    "The two pointer walks cover equal combined lengths even if their private prefixes differ. Intersection is by node identity.",
  ],
  202: [
    "Use cycle detection while repeatedly summing the squares of the decimal digits.",
    "O(d)",
    "d is the input digit count, at most 10 here. The first reduction costs O(d) and produces at most 81d. Subsequent reductions shrink rapidly into a fixed small range.",
  ],
  287: [
    "Treat array values as next indices and find the cycle entry using fast and slow pointers.",
    "O(n)",
    "n + 1 entries point into indices 1 through n. The method takes constant auxiliary space and preserves the input, both explicit requirements.",
  ],
  143: [
    "Split at the middle, reverse the second half and weave the two lists together.",
    "O(n)",
    "The three passes relink the same n nodes. Values remain attached to their original nodes as the ordering changes.",
  ],
  234: [
    "Find the middle, reverse the second half and compare corresponding nodes.",
    "O(n)",
    "n can reach 100,000. This approach uses constant extra space. A final reversal can restore the list within the same time bound.",
  ],
  138: [
    "Weave clones between originals, set each clone’s random pointer, then detach both chains.",
    "O(n)",
    "Each of the n originals has one next and at most one random link. Three passes create n distinct copies and restore the input in constant auxiliary space.",
  ],
  733: [
    "Flood-fill the four-neighbor component sharing the starting color.",
    "O(A)",
    "A is the number of cells in that component, at most r × c for an r-by-c image. Marking visited cells prevents repeated work when the new color equals the old one.",
  ],
  200: [
    "Scan the grid and flood-fill each previously unseen land component once.",
    "O(r × c)",
    "The r-by-c grid can contain 90,000 cells. Each land cell is marked once and has four candidate neighbors.",
  ],
  695: [
    "Flood-fill each island and retain the greatest component size.",
    "O(r × c)",
    "Each land cell contributes to exactly one area. The grid scan still visits all r × c positions when there is no land.",
  ],
  130: [
    "Mark open cells reachable from the border, then capture the remaining open cells.",
    "O(r × c)",
    "Four-neighbor connectivity determines which cells escape. One border flood and one final board scan cover an r-by-c board.",
  ],
  417: [
    "Start reverse-flow searches from the two ocean borders and intersect their reachable cells.",
    "O(r × c)",
    "Each ocean visits at most r × c cells, moving to neighbors at least as high. The output can contain the whole grid.",
  ],
  1254: [
    "Remove border-connected land and count the remaining land components.",
    "O(r × c)",
    "Land is encoded as zero. Each of the r × c cells participates in a constant number of scans or four-neighbor flood operations.",
  ],
  994: [
    "Start breadth-first search from all rotten oranges and advance one layer per minute.",
    "O(r × c)",
    "Each fresh cell becomes rotten and is queued at most once. A scan detects any fresh cells left unreachable in the r-by-c grid.",
  ],
  542: [
    "Run multi-source breadth-first search outward from all zero cells.",
    "O(r × c)",
    "There is at least one zero and at most 10,000 cells. Each unit-distance edge is considered a constant number of times, producing one distance per cell.",
  ],
  934: [
    "Mark one island and expand its frontier by breadth-first search until reaching the other island.",
    "O(n²)",
    "The grid is n by n with exactly two islands. Collecting the first island and expanding through the water visit at most n² cells.",
  ],
  1162: [
    "Start breadth-first search at all land cells and record the final water layer reached.",
    "O(n²)",
    "The grid is n by n. Each water cell receives its nearest-land distance once. All-land and all-water inputs give the specified exceptional result.",
  ],
  547: [
    "Traverse each unseen city’s component, scanning its adjacency-matrix row for neighbors.",
    "O(n²)",
    "The input has n² connection entries for n ≤ 200 cities. The reference scans the upper triangle, using union-find calls for connected pairs, for an O(n² α(n)) amortized upper bound.",
  ],
  133: [
    "Allocate each reachable vertex once using a map from original to clone, then copy its adjacency links.",
    "O(V + E) expected",
    "V and E count reachable vertices and edges. Each undirected edge contributes two adjacency entries to the cloned graph.",
  ],
  841: [
    "Start at room zero, marking each newly unlocked room and reading its keys once.",
    "O(n + K)",
    "n is the number of rooms and K is the total number of keys, at most 3,000. Recording visited rooms prevents key cycles from causing repeated searches.",
  ],
  210: [
    "Produce a topological ordering by removing courses of indegree zero.",
    "O(V + E)",
    "V counts courses and E prerequisite pairs. Each pair updates an indegree once. If the order contains fewer than V courses, a cycle remains.",
  ],
  310: [
    "Peel all current leaves together until only the tree’s one or two centers remain.",
    "O(n)",
    "The connected tree has n vertices and n − 1 edges. Degrees and adjacency lists let each edge be removed once.",
  ],
  802: [
    "Reverse the graph and remove nodes whose remaining outgoing edges all lead to safe nodes.",
    "O(V + E)",
    "V counts vertices and E directed edges, including self-loops. Scanning vertex indices at the end emits the safe vertices in the required order.",
  ],
  684: [
    "Process edges in order with path-compressed union-find and report the edge whose endpoints already connect.",
    "O(n α(n)) amortized",
    "There are n edges on n vertices. Union by rank and path compression give inverse-Ackermann cost α(n) per operation over the sequence.",
  ],
  1559: [
    "Traverse equal-letter components while remembering each cell’s parent edge.",
    "O(r × c)",
    "Each of up to 500 × 500 cells has four neighbors. A visit to a seen neighbor other than the parent identifies a cycle.",
  ],
  1091: [
    "Use breadth-first search over open cells with eight possible moves per step.",
    "O(n²)",
    "The n-by-n grid has at most 10,000 cells. Marking each cell when queued makes the first arrival at the goal a shortest path.",
  ],
  752: [
    "Search the four-wheel lock by breadth-first layers, excluding deadends and visited combinations.",
    "O(D + S) expected",
    "D is the number of deadends and S the number of visited combinations, at most 10,000. With four fixed wheels there are eight constant-length neighbors per state.",
  ],
  1306: [
    "Traverse reachable indices using the two allowed jumps and a visited set or array.",
    "O(n)",
    "There are n indices and at most two outgoing jumps per index. A visited mark prevents cycles from expanding again.",
  ],
  127: [
    "Breadth-first search dictionary words, generating each one-letter substitution.",
    "O(W × A × L²) expected",
    "W counts dictionary words plus the start, L is word length and A ≤ 26 is the alphabet size. Each state tries A × L candidates, each costing O(L) to build and hash as a Python string.",
  ],
  815: [
    "Index routes by stop, then breadth-first search while expanding each route and each stop at most once.",
    "O(T) expected",
    "T is the total number of stop occurrences across all routes, up to 100,000. Marking each stop once avoids repeatedly inspecting its incident routes. The reference tracks routes alone and may revisit busy stops.",
  ],
  785: [
    "Assign alternating colors during a graph traversal and reject any edge between equal colors.",
    "O(V + E)",
    "V counts vertices and E counts undirected edges across all components. The union-find reference achieves O((V + E) α(V)) amortized time instead.",
  ],
  207: [
    "Visit prerequisite edges with a three-state DFS or remove courses in topological order.",
    "O(V + E)",
    "V is the course count, at most 2,000, and E the prerequisite count, at most 5,000. A directed cycle prevents completion.",
  ],
  886: [
    "Build an undirected dislike graph and two-color each component.",
    "O(V + E)",
    "V is the number of people and E the number of dislike pairs. Each person receives one color, and each pair is checked in both directions.",
  ],
  797: [
    "Enumerate paths in the directed acyclic graph by extending a working path one edge at a time.",
    "O(n × 2ⁿ) worst case",
    "With n ≤ 15 vertices, the complete forward DAG has 2ⁿ⁻² source-to-target paths. Writing each path costs its length, so the output itself can be exponential.",
  ],
  126: [
    "Build shortest-distance layers by BFS, store all shortest parents and backtrack from the end word.",
    "O(W × A × L² + P) expected",
    "W counts dictionary words plus the start, A ≤ 26, and L ≤ 5 is word length. P is the total number of word entries in the returned paths. Backtracking only through parents reachable from the end avoids exploring dead branches.",
  ],
  332: [
    "Sort outgoing tickets in reverse lexical order, traverse every edge with Hierholzer’s algorithm and reverse the path.",
    "O(E log(E + 1))",
    "E is the ticket count, up to 300. Three-letter airport codes have bounded comparison cost. Sorting dominates the linear traversal and the E + 1 output airports.",
  ],
  2097: [
    "Find a valid starting vertex from degree balances, then construct an Eulerian trail using each pair once.",
    "O(E) expected",
    "E is the number of input pairs, up to 100,000. The vertices are indexed by hash maps and the guaranteed valid trail has exactly E output edges.",
  ],
  753: [
    "Traverse an Eulerian circuit on length-(n − 1) prefixes and emit one digit for each n-digit edge.",
    "O(kⁿ + n)",
    "k digits yield kⁿ possible codes, at most 4,096. Integer vertex indices give constant-time transitions at these bounds, and the shortest output has kⁿ + n − 1 digits.",
  ],
};
