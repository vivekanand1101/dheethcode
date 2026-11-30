"""Operation-scale families checked against simple lists and direct counts."""
from itertools import product, groupby
from collections import Counter

for n in (3,5,8):
    values=list(range(1,n+1))
    word='a'*n
    trace(146,'LRUCache',[n],*[('put',[i,2*i],None) for i in values],('get',[1],2),('put',[n+1,99],None),('get',[2],-1),('get',[1],2),label=f'Read changes next eviction in cache of size {n}')
    trace(155,'MinStack',[],*[('push',[i],None) for i in reversed(values)],*[op for i in values for op in [('getMin',[],i),('top',[],i),('pop',[],None)]],label=f'Descending pushes followed by {n} minimum restorations')
    trace(208,'Trie',[],('insert',[word],None),('search',[word[:-1]],False),('insert',[word[:-1]],None),('search',[word],True),('search',[word[:-1]],True),('startsWith',['b'],False),label=f'Insert terminal before internal prefix at depth {n}')
    trace(211,'WordDictionary',[],('addWord',[word],None),('search',['.'*n],True),('search',['.'*(n-1)],False),('search',['.'*(n-1)+'b'],False),label=f'Wildcard traversal respects exact depth {n}')
    trace(225,'MyStack',[],*[('push',[i],None) for i in values],*[('pop',[],i) for i in reversed(values)],('empty',[],True),label=f'LIFO order over {n} distinct pushes')
    trace(232,'MyQueue',[],*[('push',[i],None) for i in values],*[('pop',[],i) for i in values],('empty',[],True),label=f'FIFO order over {n} distinct pushes')
    trace(284,'PeekingIterator',[values],*[op for i in values for op in [('hasNext',[],True),('peek',[],i),('next',[],i)]],('hasNext',[],False),label=f'Peek before consuming every one of {n} elements')
    trace(295,'MedianFinder',[],*[op for i in values for op in [('addNum',[i],None),('findMedian',[],(1+i)/2)]],label=f'Consecutive stream alternates odd and even median {n} times')
    trace(303,'NumArray',[values],*[('sumRange',[i,n-1],sum(values[i:])) for i in range(n)],label=f'All suffix sums of length-{n} input')
    trace(341,'NestedIterator',[[[] if i%2==0 else [[i],[]] for i in values]],*[op for i in values[::2] for op in [('hasNext',[],True),('next',[],i)]],('hasNext',[],False),label=f'Empty and populated branches alternate {n} times')
    trace(355,'Twitter',[],*[('postTweet',[i,2*i],None) for i in values],*[('follow',[1,i],None) for i in values[1:]],('getNewsFeed',[1],[2*i for i in reversed(values)]),label=f'Read chronology across {n} independent accounts')
    trace(380,'RandomizedSet',[],*[('insert',[i],True) for i in values],*[('remove',[i],True) for i in values[1:]],('getRandom',[],1),label=f'Remove {n-1} elements around a singleton survivor')
    trace(381,'RandomizedCollection',[],*[('insert',[n],i==1) for i in values],*[('remove',[n],True) for i in values[:-1]],('getRandom',[],n),('remove',[n],True),('remove',[n],False),label=f'One value with multiplicity {n}')
    trace(382,'Solution',[values],*[('getRandom',[],1) for _ in values],label=f'Random selection from {n} linked nodes')
    trace(384,'Solution',[values],('shuffle',[],values[::-1]),('reset',[],values),('reset',[],values),label=f'Double reset restores all {n} distinct elements')
    trace(398,'Solution',[[n,1,n,2,n]],('pick',[n],4),('pick',[1],1),('pick',[2],3),label=f'Duplicate target {n} at three nonconsecutive indices')
    trace(432,'AllOne',[],*[('inc',['x'],None) for _ in values],('inc',['y'],None),('getMaxKey',[],'x'),*[('dec',['x'],None) for _ in values],('getMaxKey',[],'y'),('getMinKey',[],'y'),label=f'Remove all {n} copies of maximum key')
    trace(460,'LFUCache',[2],('put',[1,1],None),('put',[2,2],None),*[('get',[1],1) for _ in values],('put',[n,n],None),('get',[2],-1),('get',[1],1),label=f'Frequency outweighs recent insertion after {n} reads')
    v(470,'Requested sample length '+str(n),[n],[1]*n)
    trace(478,'Solution',[n,0,-n],*[('randPoint',[],[0,-n]) for _ in values],label=f'Samples stay in a translated disk of radius {n}')
    trace(497,'Solution',[[[n,-n,n,-n],[n+2,n+2,n+2,n+2]]],*[('pick',[],[n,-n]) for _ in values],label=f'Two disjoint lattice points at distance proportional to {n}')
    trace(519,'Solution',[n,1],*[('flip',[],[i,0]) for i in range(n)],('reset',[],None),('flip',[],[0,0]),label=f'Each of {n} rows must appear before reset')
    trace(528,'Solution',[[n,1,n]],*[('pickIndex',[],0) for _ in values],label=f'Positive center weight surrounded by weight-{n} ends')
    trace(622,'MyCircularQueue',[n],*[('enQueue',[i],True) for i in values],('isFull',[],True),('deQueue',[],True),('enQueue',[n+1],True),('Front',[],2),('Rear',[],n+1),label=f'Wrap both tail and capacity state at size {n}')
    trace(641,'MyCircularDeque',[n],*[('insertFront',[i],True) for i in values],('getRear',[],1),('getFront',[],n),('insertLast',[99],False),('isFull',[],True),label=f'Fill length-{n} deque by prepending')
    trace(677,'MapSum',[],*[('insert',['a'*i,i],None) for i in values],('sum',['a'],sum(values)),('sum',[word],n),('insert',[word,9],None),('sum',['a'],sum(values)-n+9),label=f'Overwrite the deepest of {n} prefix keys')
    trace(710,'Solution',[n,list(range(1,n))],('pick',[],0),('pick',[],0),label=f'Exclude every nonzero index below {n}')
    trace(895,'FreqStack',[],*[('push',[i],None) for i in values],*[('pop',[],i) for i in reversed(values)],label=f'All {n} frequencies tie and recency decides each pop')
    trace(901,'StockSpanner',[],*[('next',[i],i) for i in values],label=f'New high includes all {n} earlier day prefixes')
    trace(933,'RecentCounter',[],*[('ping',[i*3000],min(i,2)) for i in values],label=f'{n} pings spaced at inclusive cutoff')
    trace(981,'TimeMap',[],*[('set',['key','a'*i,2*i],None) for i in values],*[('get',['key',2*i+1],'a'*i) for i in values],label=f'Query between every pair of {n} timestamps')
    trace(1032,'StreamChecker',[[word]],*[('query',['a'],i==n) for i in values],('query',['b'],False),label=f'Only full length-{n} suffix matches')
    trace(1146,'SnapshotArray',[n],*[op for i in range(n) for op in [('set',[i,i+1],None),('snap',[],i)]],('get',[n-1,0],0),('get',[n-1,n-1],n),label=f'Independent positions first written at {n} distinct snapshots')
    trace(1352,'ProductOfNumbers',[],*[('add',[2],None) for i in values],*[('getProduct',[i],2**i) for i in values],label=f'All suffix products over {n} equal factors')
    trace(1396,'UndergroundSystem',[],*[op for i in values for op in [('checkIn',[i,'A',20*i],None),('checkOut',[i,'B',20*i+i],None)]],('getAverageTime',['A','B'],(n+1)/2),label=f'Average {n} journey lengths with known arithmetic mean')
    trace(1472,'BrowserHistory',['home'],*[('visit',['a'*i],None) for i in values],('back',[n],'home'),('forward',[n],word),label=f'Traverse entire history of {n} pages in both directions')
    trace(1670,'FrontMiddleBackQueue',[],*[('pushBack',[i],None) for i in values],('popMiddle',[],values[(n-1)//2]),('popBack',[],n),label=f'Middle of ascending length-{n} queue')
    trace(1797,'AuthenticationManager',[n],('generate',['x',1],None),('renew',['x',n],None),('countUnexpiredTokens',[n+1],1),('countUnexpiredTokens',[2*n],0),label=f'Renew one tick before expiry with TTL {n}')
    trace(2013,'DetectSquares',[],*[('add',[[0,0]],None) for i in values],('add',[[0,n]],None),('add',[[n,0]],None),('count',[[n,n]],n),label=f'{n} copies of diagonal corner yield {n} squares')

for n in (3,4,5):
    good=[]
    for chars in product('()',repeat=2*n):
        balance=0
        for c in chars:
            balance+= 1 if c=='(' else -1
            if balance<0:break
        else:
            if balance==0:good.append(''.join(chars))
    v(22,'Enumerate balanced sequences of '+str(n)+' pairs',[n],good)
    s='1'
    for _ in range(n-1):s=''.join(str(len(list(items)))+digit for digit,items in groupby(s))
    v(38,'Run-length description generation '+str(n),[n],s)
    sq=[[0]*n for _ in range(n)]; r,c=0,0; dr,dc=0,1
    for k in range(n*n):
        sq[r][c]=k+1
        if not (0<=r+dr<n and 0<=c+dc<n and sq[r+dr][c+dc]==0):dr,dc=dc,-dr
        r+=dr;c+=dc
    v(59,'Spiral of width '+str(n),[n],sq)
    v(934,'One gap between opposite parallel edges',[[[int(c in (0,n-1)) for c in range(n)] for _ in range(n)]],n-2)
