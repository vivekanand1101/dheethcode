import {familyCases, series, shuffled} from './family.js';

function uniqueRows(rows) {
  return [...new Map(rows.map(row => [JSON.stringify(row), row])).values()];
}
function subsets(nums) {
  let sets = [[]];
  for (const x of nums) sets = sets.concat(sets.map(row => [...row, x]));
  return sets;
}
function permutations(nums) {
  let rows = [[]];
  for (const x of nums) {
    rows = uniqueRows(rows.flatMap(row => series(row.length+1, i => [...row.slice(0,i), x, ...row.slice(i)])));
  }
  return rows;
}
function coins(nums, target, repeat) {
  let ways = Array.from({length: target + 1}, () => []);
  ways[0] = [[]];
  const counts = new Map();
  for (const x of nums) counts.set(x, (counts.get(x) ?? 0) + 1);
  for (const [x, count] of [...counts].sort((a,b) => a[0]-b[0])) {
    const before = ways;
    ways = before.map(rows => [...rows]);
    for (let copies = 1; copies*x <= target && (repeat || copies <= count); copies++) {
      const extra = Array(copies).fill(x);
      for (let sum = copies*x; sum <= target; sum++) {
        for (const row of before[sum-copies*x]) ways[sum].push([...row, ...extra]);
      }
    }
  }
  return ways[target];
}

function cuts(s, allow, render) {
  const endings = Array.from({length: s.length+1}, () => []);
  endings[0].push([]);
  for (let end = 1; end <= s.length; end++) {
    for (let start = 0; start < end; start++) {
      const piece = s.slice(start,end);
      if (allow(piece)) for (const prior of endings[start]) endings[end].push([...prior, piece]);
    }
  }
  return render(endings.at(-1));
}

const queensCount = [1,1,0,0,2,10,4,40,92,352];
function queens(n) {
  const solutions = [];
  function place(cols, used, uphill, downhill) {
    if (cols.length === n) {
      solutions.push(cols.map(col => '.'.repeat(col) + 'Q' + '.'.repeat(n-col-1)));
      return;
    }
    for (let col = 0; col < n; col++) {
      const bit = 1 << col;
      if (bit & (used | uphill | downhill)) continue;
      place([...cols,col], used | bit, (uphill | bit) << 1, (downhill | bit) >> 1);
    }
  }
  place([], 0, 0, 0);
  return solutions;
}
function sudoku(seed) {
  const puzzle = ['53..7....','6..195...','.98....6.','8...6...3','4..8.3..1','7...2...6','.6....28.','...419..5','....8..79'];
  const solved = ['534678912','672195348','198342567','859761423','426853791','713924856','961537284','287419635','345286179'];
  const digits = shuffled([1,2,3,4,5,6,7,8,9],seed);
  const order = s => shuffled([0,1,2],s).flatMap(b => shuffled([0,1,2],s+b+1).map(i => b*3+i));
  const rows = order(seed+11), cols = order(seed+73);
  const transform = grid => rows.map(r => cols.map(c => {
    const v = seed%2 ? grid[r][c] : grid[c][r];
    return v === '.' ? '.' : String(digits[Number(v)-1]);
  }));
  return [[transform(puzzle)], transform(solved)];
}
function parenthesizations(numbers, ops) {
  if (numbers.length === 1) return numbers;
  const values = [];
  for (const [i, op] of ops.entries()) {
    const left = parenthesizations(numbers.slice(0,i+1), ops.slice(0,i));
    const right = parenthesizations(numbers.slice(i+1), ops.slice(i+1));
    for (const a of left) for (const b of right) values.push(op === '+' ? a+b : op === '-' ? a-b : a*b);
  }
  return values;
}
function operators(digits, target) {
  const result = [];
  function extend(index, expression, sum, term) {
    if (index === digits.length) { if (sum + term === target) result.push(expression); return; }
    for (let end = index+1; end <= digits.length; end++) {
      if (end > index+1 && digits[index] === '0') break;
      const s = digits.slice(index,end), n = Number(s);
      if (index === 0) extend(end,s,0,n);
      else {
        extend(end,expression+'+'+s,sum+term,n);
        extend(end,expression+'-'+s,sum+term,-n);
        extend(end,expression+'*'+s,sum,term*n);
      }
    }
  }
  extend(0,'',0,0);
  return result;
}

const distinct = (n,seed) => shuffled(series(21,i => i-10),seed).slice(0,n);
const dial = ['abc','def','ghi','jkl','mno','pqrs','tuv','wxyz'];
const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJ';
const rules = {
  17: ['Keypad products with mixed alphabet sizes',4,(n,a,seed) => {
    const digits = series(n,i => 2 + (a+i*seed)%8);
    let words = [''];
    for (const d of digits) words = words.flatMap(w => [...dial[d-2]].map(c => w+c));
    return [[digits.join('')], words];
  }],
  37: ['Digit relabeling and band symmetries of a unique puzzle', 9, (n,a,seed) => sudoku(seed)],
  39: ['Repeated candidate, gaps and unreachable targets',30,(n,a,seed) => {
    const nums = shuffled(series(39,i=>i+2),seed).slice(0,n);
    const target = n === 30 ? 18 : 5+a;
    return [[nums,target], coins(nums,target,true)];
  }],
  40: ['Bounded multiplicities across unsorted candidates',100,(n,a,seed) => {
    const nums = series(n,i=>1+(i*seed+a)%15), target=10+a;
    return [[nums,target], coins(nums,target,false)];
  }],
  46: ['Permuted signed distinct values',6,(n,a,seed) => {
    const nums = distinct(n,seed); return [[nums], permutations(nums)];
  }],
  47: ['Multiple equal groups separated in the input',8,(n,a,seed) => {
    const nums = shuffled(series(n,i => i%4-a%10),seed);
    return [[nums], permutations(nums)];
  }],
  77: ['Combinations near both ends of the size range',20,(n,a,seed) => {
    const k = seed%2 ? Math.min(n,1+a%3) : Math.max(1,n-a%3);
    const result = [];
    function choose(next,row) {
      if (row.length === k) { result.push(row); return; }
      for (let i=next; i<=n-(k-row.length)+1; i++) choose(i+1,[...row,i]);
    }
    choose(1,[]);
    return [[n,k],result];
  }],
  78: ['Subsets of shuffled signed integers',10,(n,a,seed) => {
    const nums = distinct(n,seed); return [[nums],subsets(nums)];
  }],
  90: ['Powersets with repeated signed values',10,(n,a,seed) => {
    const nums = shuffled(series(n,i => i%4-a%7),seed);
    return [[nums],uniqueRows(subsets(nums).map(row => row.sort((a,b)=>a-b)))];
  }],
  79: ['Snake paths, row turns and prohibited cell reuse',6,(n,a,seed) => {
    const letters = shuffled([...alphabet],seed);
    const board = series(n,r => series(n,c => letters[r*n+(r%2 ? n-1-c : c)]));
    const length = Math.min(15,n*n,2+a);
    const path = letters.slice(0,length);
    if (seed%2) path[path.length-1] = path[0];
    return [[board,path.join('')],seed%2 === 0];
  }],
  93: ['Address components around numeric and leading-zero boundaries',20,(n,a,seed) => {
    const pieces = ['0','00','10','99','255','256','1','101'];
    const s = n === 20 ? '2'.repeat(20) : series(4,i => pieces[(a+seed*i)%8]).join('');
    const addresses=[];
    for (let i=1;i<=3;i++) for(let j=i+1;j<=i+3;j++) for(let k=j+1;k<=j+3;k++){
      const parts = [s.slice(0,i),s.slice(i,j),s.slice(j,k),s.slice(k)];
      if(parts.every(part => /^(0|[1-9]\d{0,2})$/.test(part) && Number(part)<=255)) addresses.push(parts.join('.'));
    }
    return [[s],addresses];
  }],
  131: ['Overlapping palindromes and isolated letters',16,(n,a,seed) => {
    const s = series(n,i=>'abacbc'[(i*i+a*i+seed)%6]).join('');
    return [[s],cuts(s,p=>p===[...p].reverse().join(''),rows=>rows)];
  }],
  140: ['Ambiguous word boundaries and unmatched suffixes',20,(n,a,seed) => {
    // A forced suffix keeps the total length of every returned sentence within the output bound.
    const prefixLength = Math.min(12,n);
    const s = 'ab'.repeat(n).slice(0,prefixLength-1)+(seed%3 ? 'a' : 'z')+'x'.repeat(n-prefixLength);
    const dict = [...shuffled(['a','b','ab','ba','aba','bab','abba','baba'],seed).slice(0,3+a%4),'x'];
    return [[s,dict],cuts(s,w=>dict.includes(w),rows=>rows.map(r=>r.join(' ')))];
  }],
  241: ['Different operator orders, preserving duplicate answers',10,(n,a,seed) => {
    const terms = series(n,i=>(i+a)%4); if(n===10) terms[0]=10;
    const ops = series(n-1,i=>'+-*'[(i+seed)%3]);
    return [[terms.map((v,i)=>v+(ops[i]??'')).join('')],parenthesizations(terms,ops)];
  }],
  282: ['Concatenation, leading zero and multiplication precedence',10,(n,a,seed) => {
    if(n===10) return [['0000000000',-2147483648],[]];
    const s=series(Math.min(n,6),i=>(a+i*seed)%7).join('');
    return [[s,a-4],operators(s,a-4)];
  }],
  779: ['Grammar positions on both sides of a row midpoint',30,(n,a,seed) => {
    const length=2**(n-1);
    const k = [length,Math.max(1,length/2),1+Math.floor(length/2),1+(seed*977)%length][seed%4];
    return [[n,k],(k-1).toString(2).replaceAll('0','').length%2];
  }],
};

export function backtrackCases(number) {
  if (number === 22) {
    const levels = [['']];
    for (let n=1;n<=8;n++) {
      levels.push(series(n,i=>levels[i].flatMap(l=>levels[n-1-i].map(r=>'('+l+')'+r))).flat());
    }
    return levels.slice(1).map((expected,i)=>({label: 'All balanced strings for '+(i+1)+' pairs',input:[i+1],expected}));
  }
  if (number === 51 || number === 52) {
    return series(9,i=>({label: 'Complete board of size '+(i+1), input:[i+1], expected:number===51 ? queens(i+1) : queensCount[i+1]}));
  }
  return familyCases(rules[number]);
}
