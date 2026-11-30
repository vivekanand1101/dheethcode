"""Small structural, combinatorial, and numeric fixtures with independent expectations."""
from itertools import product, combinations, permutations
from math import comb, isqrt, prod

for n in range(2,7):
    # Increasing right spine: level-order descriptions use null left child markers.
    vals=list(range(1,n+1))
    right=[x for value in vals for x in (value,None)][:-1]
    left=[1]+[x for value in vals[1:] for x in (value,None)][:-1]
    levels=[[value] for value in vals]
    label='Right spine with '+str(n)+' levels'
    for i in (94,144):v(i,label,[right],vals)
    v(145,label,[right],vals[::-1])
    for i in (102,103,987): v(i,label,[right],levels)
    v(107,label,[right],levels[::-1])
    v(637,label,[right],vals); v(199,label,[right],vals)
    v(662,label,[right],1); v(104,label,[right],n); v(543,label,[right],n-1)
    v(958,label,[right],False);v(110,label,[right],n<=2)
    v(98,label,[right],True);v(297,label,[right],right)
    v(226,label,[right],left);v(100,label,[left,right],False)
    v(124,label,[right],sum(vals))
    v(337,label,[right],sum(vals[::-2]))
    v(968,label,[[None if x is None else 0 for x in right]],(n+2)//3)
    v(687,label,[[None if x is None else 7 for x in right]],n-1)
    v(257,label,[right],['->'.join(map(str,vals))])
    v(112,label,[right,sum(vals)],True); v(113,label,[right,sum(vals)],[vals])
    v(437,label,[right,n],sum(sum(vals[i:j])==n for i in range(n) for j in range(i+1,n+1)))
    v(230,label,[right,n],n); v(700,label,[right,n],[n])
    v(235,label,[right,1,n],1);v(236,label,[right,1,n],1)
    v(450,label,[right,1],right[2:])
    v(701,label,[right,n+1],right+[None,n+1])
    v(105,label,[vals,vals],right);v(106,label,[vals,vals[::-1]],right)
    v(889,label,[vals,vals[::-1]],right)
    v(979,label,[[None if x is None else 1 for x in right]],0)
    v(86,'Values already sorted and equal to pivot',[vals,n//2],vals)
    v(160,'Shared final node', [vals,[99,n],n-1,1],n)
    v(234,'Repeated value around middle',[[4]*n],True)
    v(138,'Random links in one directed cycle',[[[1,(i+1)%n] for i in range(n)]],[[1,(i+1)%n] for i in range(n)])
    v(21,'Alternating sorted heads',[vals[::2],vals[1::2]],vals)
    v(23,'Several sorted prefixes',[[vals[::3],vals[1::3],vals[2::3]]],vals)
    v(88,'Interleaved sorted inputs',[vals[::2]+[0]*(n//2),len(vals[::2]),vals[1::2],n//2],vals)
    v(268,'Missing interior value',[[i for i in range(n+1) if i!=n//2]],n//2)
    for step in (0,1):
        k=vals[n//2]+step
        v(704,'Present and absent key in spaced list',[[i*2 for i in vals],k],k//2-1 if k%2==0 else -1)
    rotated=vals[n//2:]+vals[:n//2]
    v(33,'Search just after wrap',[rotated,1],rotated.index(1))
    v(153,'Rotated monotone input',[rotated],1)
    v(167,'First two distinct values make only pair',[vals,3],[1,2])
    v(278,'Only last version bad',[n,n],n);v(278,'Every version bad',[n,1],1)
    v(4,'Interleaved sorted partitions',[vals[::2],vals[1::2]],(n+1)/2)
    v(287,'Permitted upper bound repeated',[vals+[n]],n)
    v(234,'Single mismatched end',[[0]*(n-1)+[1]],False)
    v(373,'Multiple equal sums with unique minimum',[[1,2,3],vals,1],[[1,1]])
    v(632,'Three disjoint singleton lists',[[[1],[n],[2*n]]],[1,2*n])
    v(347,'One repeated leader and one runner-up',[vals+[n,n],1],[n])
    v(179,'Same positive repeated digit',[[n]*n],str(n)*n)
    v(324,'Duplicate valleys one greater peak per alternation',[[1]*((n+1)//2)+[2]*(n//2)],[1 if j%2==0 else 2 for j in range(n)])
    v('EPI-alternating','Monotone input of length '+str(n),[vals],[vals[0]]+sum((vals[i:i+2][::-1] for i in range(1,n,2)),[]))
    for good in (True,False):
        steps=[1]*(n-1)+[0] if good else [0]*n
        v(55,'Reachability at minimum strides',[steps],good)
        v('EPI-advance','Reachability at minimum strides',[steps],good)
    v(45,'Forced one-index jumps',[[1]*n],n-1)
    v(1306,'Jump one position toward final zero',[[1]*(n-1)+[0],0],True)
    v(238,'Zero occurs only at last position',[vals[:-1]+[0]],[0]*(n-1)+[prod(vals[:-1])])
    v(860,'Tender only exact change',[[5]*n],True)
    v(134,'Only final gas station covers the initial deficit',[[0]*(n-1)+[n],[1]*n],n-1)
    v(1046,'Equal stones cancel in pairs',[[3]*n],3 if n%2 else 0)
    v(2,'Carry through n decimal places',[[9]*n,[1]],[0]*n+[1])

def digits(value):
    out=list(map(int,str(abs(value))));out[0]*=-1 if value<0 else 1
    return out

for x in (2,5,11,26,52,101,65536,99999):
    label='Numeric boundary '+str(x)
    v(190,label,[2*x],int(format(2*x,'032b')[::-1],2))
    v(191,label,[x],bin(x).count('1'))
    v(461,label,[x,x-1],bin(x^(x-1)).count('1'))
    v(371,label,[x%1000,-(x%1000)+1],1)
    v(7,label,[-x],-int(str(x)[::-1]))
    v(231,label,[x],(x & (x-1))==0)
    rem=x
    for p in (2,3,5):
        while rem%p==0:rem//=p
    v(263,label,[x],rem==1)
    v(441,label,[x],(isqrt(8*x+1)-1)//2)
    if x<=10000:v(172,label,[x],sum(x//(5**i) for i in range(1,10)))
    v(201,label,[x,x+2],x & (x+1) & (x+2))
    if x<=100:
        v(338,label,[x],[bin(i).count('1') for i in range(x+1)])
    if x<=101:
        v(204,label,[x],sum(all(z%p for p in range(2,isqrt(z)+1)) for z in range(2,x)))
        v(2376,label,[x],sum(len(set(str(i)))==len(str(i)) for i in range(1,x+1)))
        v(1012,label,[x],sum(len(set(str(i)))<len(str(i)) for i in range(1,x+1)))
        v(600,label,[x],sum('11' not in bin(i) for i in range(x+1)))
        v(829,label,[x],sum(x%k==0 for k in range(1,x+1,2)))
        v(168,label,[x],('' if x<=26 else chr(64+(x-1)//26)) + chr(65+(x-1)%26))
        title=('' if x<=26 else chr(64+(x-1)//26)) + chr(65+(x-1)%26)
        v(171,label,[title],x)
    v(43,label,[str(x),str(x-1)],str(x*(x-1)))
    v(415,label,[str(x),str(x-1)],str(2*x-1))
    v('EPI-multiply',label,[digits(x),digits(1-x)],digits(x*(1-x)))
    v(8,label,['   +'+str(x)+'extra'],x)

for n in range(1,6):
    # All candidate sample spaces are small enough to tally directly.
    nlabel='Exhaustive count at size '+str(n)
    v(552,nlabel,[n],sum(t.count('A')<2 and 'LLL' not in t for t in map(''.join,product('PAL',repeat=n))))
    v(1220,nlabel,[n],sum(all(t[i+1] in {'a':'e','e':'ai','i':'aeou','o':'iu','u':'a'}[t[i]] for i in range(n-1)) for t in product('aeiou',repeat=n)))
    for target in (n,n+2,3*n):
        v(1155,nlabel+' with bounded dice',[n,3,target],sum(sum(x)==target for x in product(range(1,4),repeat=n)))
    for s in range(1,n+1):
        v(779,nlabel,[n,s],bin(s-1).count('1')%2)
    v(902,nlabel,[['1','3'],10*n],sum(all(c in '13' for c in str(i)) for i in range(1,10*n+1)))
    v(1269,nlabel,[n,2],sum(all(0<=sum(t[:i])<2 for i in range(1,n+1)) and not sum(t) for t in product((-1,0,1),repeat=n)))
    v(1269,nlabel+' single permitted location',[n,1],1)
    v(576,'One-row boundary exits with one step',[1,n,1,0,0],4 if n==1 else 3)
    v(688,'Single move from a corner',[n,1,0,0],sum(0<=r<n and 0<=c<n for r,c in [(1,2),(2,1)])/8)
    v(837,'Single draw stops immediately',[n,1,6],n/6)
    v(1344,'Minute hand advances, hour barely moves',[12,n],5.5*n)
    v(518,'Count selections of coins of size one and two',[n,[1,2]],n//2+1)
    v(322,'Prefer pairs with value two',[[1,2],n],(n+1)//2)
    ways=lambda k: sum(comb(k-j,j) for j in range(k//2+1))
    v(70,'Enumerate positions of two-steps',[n],ways(n))
    v(91,'Independent positions for two-digit decodings',['1'*n],ways(n))
    v(377,'Enumerate orderings of one and two',[[1,2],n],ways(n))
    v(115,'Repeated identical characters choose positions',['a'*(n+1),'a'*n],n+1)
    v(72,'Delete the whole unmatched suffix',['x'*n,''],n)
    v(583,'Both words disjoint',['a'*n,'b'*n],2*n)
    v(1143,'Repeated letter only',['a'*n,'a'*(n+1)],n)
    v(1035,'Repeated value only',[[2]*n,[2]*(n+1)],n)
    v(494,'Every zero doubles the number of assignments',[[0]*n,0],2**n)
    v(392,'Repeated required subsequence',['a'*n,'ba'*n],True)
    v(97,'Alternating interleave',['a'*n,'b'*n,'ab'*n],True)
    v(132,'One long palindrome',['a'*n],0)
    v(516,'Entire input is palindromic',['b'*n],n)
    v(664,'One print operation per color run',['a'*n],1)
    v(1278,'Whole string cut to singletons',['a'*n,n],0)
    v(131,'Every boundary may be a cut',['a'*n],[[('a'*n)[a:b] for a,b in zip((0,)+cuts,cuts+(n,))] for k in range(n) for cuts in combinations(range(1,n),k)])
    v(241,'Every grouping yields same sum',['+'.join('2' for _ in range(n))],[2*n]*(comb(2*n-2,n-1)//n))
    v(10,'Repetition with explicit suffix',['a'*n+'b','a*b'],True)
    v(44,'Star must bridge fixed endpoints',['a'*n+'b','a*b'],True)
    v(282,'No leading-zero multi-digit operands',['0'*n,0],['0'+''.join(op+'0' for op in ops) for ops in product('+-*',repeat=n-1)])
    v(51,'Brute-force queens over column permutations',[n],[['.'*j+'Q'+'.'*(n-j-1) for j in perm] for perm in permutations(range(n)) if len({i+j for i,j in enumerate(perm)})==n and len({i-j for i,j in enumerate(perm)})==n])
    v(52,'Known small-board queen count',[n],[0,1,0,0,2,10][n])
    v(77,'Choose all but one index',[n,max(1,n-1)],list(map(list,combinations(range(1,n+1),max(1,n-1)))))
    vals=list(range(1,n+1))
    v(78,'Enumerate subsets by size',[vals],[list(t) for k in range(n+1) for t in combinations(vals,k)])
    v(90,'Multiplicity alone determines distinct subsets',[[2]*n],[[2]*k for k in range(n+1)])
    v(464,'Target is directly available',[n,n],True)
    v(474,'Choose between identical zero-only strings',[['0']*n,1,1],1)
    v(312,'Every burst scores one',[[1]*n],n)
    if n>=2:
        v(1130,'Each nonleaf product is four',[[2]*n],4*(n-1))
        v(1690,'Unit stones leave alternating length',[[1]*n],n//2)
        v(1000,'Binary merges of equal piles',[[1]*n,2],sum((n-1).bit_length()-(i<2**(n-1).bit_length()-n) for i in range(n)))
    v(1043,'All partitions have equal scores',[[7]*n,n],7*n)
    v(1406,'Take up to three zero stones',[[0]*n],'Tie')
    v(1547,'Only cut near one edge',[n+2,[1]],n+2)
    v(365,'Even jug sizes cannot form one',[2*n,2*n+2,1],False)
    v(943,'One word is its own shortest superstring',[['z'*n]],'z'*n)
    v(647,'Uniform palindrome count',['z'*n],n*(n+1)//2)
