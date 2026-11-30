"""Small bounded families with expected values derived by enumeration or closed forms."""
import itertools as it
import math
from collections import Counter


# Every length-three binary input. A quadratic enumeration covers complete windows,
# and a power-set search covers selected subsequences, independently of fast solvers.
for raw in it.product((0,1),repeat=3):
    bits=list(raw)
    label='Three-bit exhaustive input '+''.join(map(str,bits))
    slices=[bits[i:j] for i in range(3) for j in range(i+1,4)]
    alternating=lambda w: all(a!=b for a,b in zip(w,w[1:]))
    v(3101,label,[bits],sum(alternating(w) for w in slices))
    v(525,label,[bits],max([0]+[len(w) for w in slices if w.count(0)==w.count(1)]))
    after_deletion = [''.join(map(str,bits[:i]+bits[i+1:])) for i in range(3)]
    v(1493,label,[bits],max(len(run) for text in after_deletion for run in text.split('0')))
    for target in (0,1,2):
        v(930,label+' goal '+str(target),[bits,target],sum(sum(w)==target for w in slices))
    v(283,label,[bits],sorted(bits,reverse=True))
    v(75,label,[bits],sorted(bits))
    v(42,label,[bits],sum(min(max(bits[:i+1]),max(bits[i:]))-x for i,x in enumerate(bits)))
    v(84,label,[bits],max(min(w)*len(w) for w in slices))
    for radius in (0,1):
        v(1438,label+' tolerance '+str(radius),[[b+1 for b in bits],radius],max(len(w) for w in slices if max(w)-min(w)<=radius))
    text=''.join('ab'[x] for x in bits)
    words=[text[i:j] for i in range(3) for j in range(i+1,4)]
    pals=[w for w in words if w==w[::-1]]
    v(647,label,[text],len(pals))
    v(1759,label,[text],sum(len(set(w))==1 for w in words))
    v(3,label,[text],max(len(w) for w in words if len(set(w))==len(w)))
    v(459,label,[text],len(set(text))==1)
    v(1392,label,[text],max(['']+[text[:i] for i in (1,2) if text[:i]==text[-i:]],key=len))
    v(1316,label,[text],len({w for w in words if len(w)%2==0 and w[:len(w)//2]==w[len(w)//2:]}))
    v(438,label,[text,'ab'],[i for i in (0,1) if sorted(text[i:i+2])==list('ab')])
    v(567,label,['aa',text],'aa' in text)

# Signed values break many all-positive simplifications. Eight tiny arrays suffice
# to cover every sign pattern; compare subarrays, index pairs, and masks directly.
for raw in it.product((-2,3),repeat=3):
    a=list(raw); label='Signed triple '+str(a)
    slices=[a[i:j] for i in range(3) for j in range(i+1,4)]
    subseqs=[list(c) for k in range(1,4) for c in it.combinations(a,k)]
    v(53,label,[a],max(map(sum,slices)))
    v(1749,label,[a],max(abs(sum(w)) for w in slices))
    v(152,label,[a],max(map(math.prod,slices)))
    v(1567,label,[a],max([0]+[len(w) for w in slices if math.prod(w)>0]))
    v(1186,label,[a],max(sum(w) if len(w)==1 else max(sum(w),sum(w)-min(w)) for w in slices))
    v(300,label,[a],max(len(w) for w in subseqs if all(x<y for x,y in zip(w,w[1:]))))
    v(673,label,[a],sum(len(w)==max(len(t) for t in subseqs if all(x<y for x,y in zip(t,t[1:]))) and all(x<y for x,y in zip(w,w[1:])) for w in subseqs))
    v(413,label,[a],int(a[2]-a[1]==a[1]-a[0]))
    v(376,'Wiggle pattern after translating values',[[x+2 for x in a]],max(len(w) for w in subseqs if len(w)==1 or (w[0]!=w[1] and all((y-x)*(z-y)<0 for x,y,z in zip(w,w[1:],w[2:])))))
    for t in (-2,1):
        v(560,label+' target '+str(t),[a,t],sum(sum(w)==t for w in slices))
    v(327,label,[a,-1,3],sum(-1<=sum(w)<=3 for w in slices))
    v(974,label,[a,2],sum(sum(w)%2==0 for w in slices))
    v(862,label,[a,2],min([len(w) for w in slices if sum(w)>=2],default=-1))
    v(493,label,[a],sum(a[i]>2*a[j] for i,j in it.combinations(range(3),2)))
    v(315,label,[a],[sum(y<x for y in a[i+1:]) for i,x in enumerate(a)])
    v(912,label,[a],sorted(a)); v(148,label,[a],sorted(a))
    v(238,label,[a],[math.prod(a[:i]+a[i+1:]) for i in range(3)])
    v(1480,label,[a],list(it.accumulate(a)))
    v(503,label,[a],[next((a[(i+k)%3] for k in (1,2) if a[(i+k)%3]>x),-1) for i,x in enumerate(a)])
    v(239,label,[a,2],[max(a[:2]),max(a[1:])])
    v(480,label,[a,2],[sum(a[:2])/2,sum(a[1:])/2])
    v(643,label,[a,2],max(sum(a[:2]),sum(a[1:]))/2)
    v(215,label,[a,2],sorted(a)[1])
    v(1696,label,[a,2],a[0]+max(a[1],0)+a[2])
    v(1425,label,[a,2],max(map(sum,subseqs)))
    v(41,label,[a],next(x for x in range(1,5) if x not in a))
    v(350,label,[a,[-2,3]],[x for x in [-2,3] if x in a])
    v(15,label,[a],[])  # No triple of -2 and 3 can sum to zero.

for raw in it.product((2,5),repeat=3):
    a=list(raw); label='Two-value price pattern '+str(a)
    gain=lambda i,j:max(0,a[j]-a[i])
    for n in (121,309): v(n,label,[a],max(gain(i,j) for i,j in it.combinations(range(3),2)))
    for n in (122,123): v(n,label,[a],sum(gain(i,i+1) for i in range(2)))
    v(714,label,[a,1],max(0,max(gain(i,j) for i,j in it.combinations(range(3),2))-1))
    v(188,label,[2,a],sum(gain(i,i+1) for i in range(2)))
    v(198,label,[a],max(a[0]+a[2],a[1]))
    v(213,label,[a],max(a))
    v(740,label,[a],sum(a))
    v(416,label,[a],any(sum(c)*2==sum(a) for k in (1,2) for c in it.combinations(a,k)))
    v(1049,label,[a],min(abs(sum(a)-2*sum(c)) for k in range(4) for c in it.combinations(a,k)))
    v(1911,label,[a],max(max(a),a[0]-a[1]+a[2]))
    v(486,label,[a],max(a[0]-abs(a[1]-a[2]),a[2]-abs(a[0]-a[1]))>=0)
    v(11,label,[a],max(min(a[i],a[j])*(j-i) for i,j in it.combinations(range(3),2)))
    v(2016,label,[a],max([a[j]-a[i] for i,j in it.combinations(range(3),2) if a[j]>a[i]],default=-1))
    v(1014,label,[a],max(a[i]+a[j]+i-j for i,j in it.combinations(range(3),2)))
    v(2874,label,[a],max(0,(a[0]-a[1])*a[2]))
    v(907,label,[a],sum(min(a[i:j]) for i in range(3) for j in range(i+1,4)))
    v(209,label,[5,a],min((j-i for i in range(3) for j in range(i+1,4) if sum(a[i:j])>=5),default=0))
    v(410,label,[a,2],min(max(sum(a[:i]),sum(a[i:])) for i in [1,2]))
    v(1011,label,[a,2],min(max(sum(a[:i]),sum(a[i:])) for i in [1,2]))
    v(875,label,[a,5],next(k for k in range(1,6) if sum((x+k-1)//k for x in a)<=5))
    v(2398,label,[a,[1,3,2],10],max([0]+[j-i for i in range(3) for j in range(i+1,4) if max(a[i:j])+(j-i)*sum([1,3,2][i:j])<=10]))
    v(135,label,[a],min(sum(c) for c in it.product(range(1,4),repeat=3) if all(a[i]==a[i+1] or (a[i]-a[i+1])*(c[i]-c[i+1])>0 for i in (0,1))))
    v(739,label,[[v+30 for v in a]],[next((j-i for j in range(i+1,3) if a[j]>a[i]),0) for i in range(3)])

for n in [2,3,4,5]:
    for p in (-1,0,n//2,n-1):
        values=list(range(n))
        v(141,'Cycle entry '+str(p)+' over '+str(n)+' nodes',[values,p],p!=-1)
        v(142,'Find identity of repeated node',[values,p],p if p!=-1 else None)
    for k in range(1,n+1):
        v(19,'Removal rank '+str(k)+' of '+str(n),[values,k],values[:n-k]+values[n-k+1:])
        v(25,'Group width '+str(k)+' at length '+str(n),[values,k],sum([values[i:i+k][::-1] if i+k<=n else values[i:] for i in range(0,n,k)],[]))
    v(876,'Middle of length '+str(n),[values],values[n//2:])
    v(328,'Odd positions then even positions',[values],values[::2]+values[1::2])
    v(206,'Reverse length '+str(n),[values],values[::-1])
    v(24,'Swap adjacent heads at length '+str(n),[values],sum([values[i:i+2][::-1] for i in range(0,n,2)],[]))
    expanded=[x for x in values for _ in range(2 if x%2==0 else 1)]
    v(26,'Sorted alternating run lengths',[expanded],values)
    v(83,'Sorted alternating run lengths',[expanded],values)
    v(82,'Remove all even-valued duplicate runs',[expanded],values[1::2])
    v(80,'Clip every third copy',[[x for x in values for _ in range(3)]],[x for x in values for _ in range(2)])
    v(92,'Reverse internal range',[values,2,n],values[:1]+values[1:][::-1])
    interleaved=[]
    for i in range((n+1)//2):
        interleaved.append(i)
        if n-i-1!=i:interleaved.append(n-i-1)
    v(143,'Interleave both ends',[values],interleaved)

for dim in range(1,5):
    path=[list(range(i*dim,i*dim+dim)) for i in range(dim)]
    rotated=[list(row) for row in zip(*path[::-1])]
    v(48,'Clockwise source-index mapping for size '+str(dim),[path],rotated)
    for val in (-3,0,5):
        grid=[[val]*dim for _ in range(dim)]; one=dim*val
        v(931,'Uniform signed grid, one entry per row',[grid],one)
        v(1289,'Uniform grid permits changing columns',[grid],one)
        if val>=1: v(1631,'Uniform positive plateau',[grid],0)
        if val>=0: v(329,'Strict comparisons across a plateau',[grid],1)
    for val in (0,1):
        grid=[[val]*dim for _ in range(dim)]; chars=[[str(x) for x in r] for r in grid]
        v(85,'Uniform matrix '+str(dim)+' by '+str(dim),[chars],dim*dim*val)
        v(221,'Uniform square of digit '+str(val),[chars],dim*dim*val)
        v(200,'Uniform ocean or land',[chars],val)
        v(695,'One full component or none',[grid],dim*dim*val)
        v(1162,'One terrain type only',[grid],-1)
        v(1091,'Clear diagonal or blocked endpoints',[grid],dim if val==0 else -1)
        v(63,'Combinatorial routes or blocked start',[grid],math.comb(2*dim-2,dim-1) if not val else 0)
        v(741,'Two boundary routes collect all outer cherries',[grid],max(1,4*dim-4)*val)
        v(64,'Fixed path length through constant costs',[grid],(2*dim-1)*val)
        if dim>=2:v(1463,'Both robots can stay in different columns',[grid],2*dim*val)
        if val==0:v(542,'Every cell already a source',[grid],grid)
        v(417,'Plateau drains into both oceans',[grid],[[r,c] for r in range(dim) for c in range(dim)])
    v(62,'Closed form for square grid',[dim,dim],math.comb(2*dim-2,dim-1))

for n in range(2,7):
    chain=[[i,i+1] for i in range(n-1)]
    adj=[[j for j in (i-1,i+1) if 0<=j<n] for i in range(n)]
    v(785,'Path graph with '+str(n)+' vertices',[adj],True)
    v(847,'Visit all nodes of one path',[adj],n-1)
    v(797,'Single directed chain',[[[i+1] if i<n-1 else [] for i in range(n)]],[list(range(n))])
    v(802,'Every vertex eventually reaches terminal',[[[i+1] if i<n-1 else [] for i in range(n)]],list(range(n)))
    v(841,'One key unlocks the next room',[[[i+1] if i<n-1 else [] for i in range(n)]],True)
    v(834,'Absolute-distance oracle on path',[n,chain],[sum(abs(i-j) for j in range(n)) for i in range(n)])
    v(2858,'Moving root along directed path',[n,chain],list(range(n)))
    v(2581,'Exactly one invalid guess allowed',[chain,chain,max(0,n-2)],2)
    v(310,'Middle vertices minimize eccentricity',[n,chain],[j for j in range(n) if max(j,n-1-j)==n//2])
    v(1319,'A spanning path is already connected',[n,chain],0)
    v(210,'Unique prerequisite ordering',[n,[[i+1,i] for i in range(n-1)]],list(range(n)))
    v(207,'No cycle in path',[n,chain],True)
    v(886,'Path is bipartite',[n,[[i+1,j+1] for i,j in chain]],True)
    v(743,'Unit-delay path from one end',[[[i+1,i+2,1] for i in range(n-1)],n,1],n-1)
    v(1514,'Multiply path edge probabilities',[n,chain,[0.5]*(n-1),0,n-1],0.5**(n-1))
    v(1584,'Collinear equally spaced points',[[[i*2,0] for i in range(n)]],2*(n-1))
    v(947,'Stones in a single shared column',[[[i,1] for i in range(n)]],n-1)
    v(133,'Clone path graph with 1-based labels',[[[j+1 for j in ns] for ns in adj]],[[j+1 for j in ns] for ns in adj])
    v(1928,'Exact time required for all edges',[n-1,[[i,j,1] for i,j in chain],[2]*n],2*n)
    v(1857,'Every vertex contributes same color',['b'*n,chain],n)
    v(1631,'One row forces largest adjacent change',[[[i*i+1 for i in range(n)]]],2*n-3)
    v(1074,'All-zero row has triangularly many zero sums',[[[0]*n],0],n*(n+1)//2)
