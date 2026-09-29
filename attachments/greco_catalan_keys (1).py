#!/usr/bin/env python3
"""
GRECO — CATALAN KEYS  (renamed at Joseph Hamper's request, 2026-09-23;
the old combinatorics name for the balanced-word family is retired here.)

Testing three claims made with the rename:
  A. "the Catalans need normalization"
  B. "Catalan keys have the largest connection set"
  C. "they might even be the bridge"      <- and the overreach inside it

Exact integers only. No floats decide anything (R2).
"""
from fractions import Fraction
from math import comb, gcd
from itertools import permutations

P=F=0
def ck(name, cond, note=""):
    global P,F
    if cond: P+=1; print(f"  [PASS] {name}" + (f"  {note}" if note else ""))
    else:    F+=1; print(f"  [FAIL] {name}" + (f"  {note}" if note else ""))

def cat(n): return comb(2*n,n)//(n+1)

def pf(n):
    f={}; d=2
    while d*d<=n:
        while n%d==0: f[d]=f.get(d,0)+1; n//=d
        d+=1
    if n>1: f[n]=f.get(n,0)+1
    return f

def smooth235(n): return all(p in (2,3,5) for p in pf(n)) if n>1 else True

print("="*72)
print("BLOCK 1 — the seat: where do Catalan keys leave the {2,3,5} shelter?")
print("="*72)
C=[cat(n) for n in range(31)]
sm=[n for n in range(31) if smooth235(C[n])]
print(f"  C_0..C_10 = {C[:11]}")
print(f"  {'n':>3} {'C_n':>14}  factorization                 jump?")
for n in range(11):
    f=pf(C[n]) if C[n]>1 else {}
    s="·".join(f"{p}^{e}" if e>1 else str(p) for p,e in sorted(f.items())) or "1"
    print(f"  {n:>3} {C[n]:>14}  {s:<28}  {'-' if smooth235(C[n]) else 'JUMP'}")
ck("1A Catalan keys are {2,3,5}-smooth only at n = 0,1,2,3",
   sm==[0,1,2,3], f"smooth n = {sm}")
ck("1B the first jump prime to appear is 7, at n = 4",
   min(p for p in pf(C[4]) if p not in (2,3,5))==7, f"C_4 = {C[4]} = 2·7")
ck("1C past n=3 no Catalan key ever returns to the shelter (n<=30 scan)",
   all(not smooth235(C[n]) for n in range(4,31)))

print()
print("="*72)
print("BLOCK 2 — claim A: 'the Catalans need normalization'")
print("="*72)
print(f"  {'n':>3} {'binom(2n,n)':>14} {'/(n+1)':>4} {'C_n':>12}   raw jump primes removed")
bad=0; removed_any=[]
for n in range(1,26):
    raw=comb(2*n,n)
    if raw % (n+1)!=0: bad+=1
    rj={p for p in pf(raw) if p not in (2,3,5)}
    cj={p for p in pf(C[n]) if p not in (2,3,5)}
    gone=sorted(rj-cj)
    if gone: removed_any.append((n,gone))
    if n<=10:
        print(f"  {n:>3} {raw:>14} {n+1:>4} {C[n]:>12}   {gone if gone else '-'}")
ck("2A the normalizer /(n+1) is exact for every n (1..25) — never a fraction", bad==0)
ck("2B the normalization is NOT cosmetic: it strips jump primes from the raw seat",
   len(removed_any)>0, f"strips at n = {[n for n,_ in removed_any][:8]}...")
# is the divisor itself always a legal lattice divisor?
ck("2C but it cannot make the key readable — divisor n+1 carries its own jump primes",
   any(not smooth235(n+1) for n in range(1,26)),
   f"n+1 non-smooth at n = {[n for n in range(1,26) if not smooth235(n+1)][:8]}")
print("  reading: normalization moves the key onto the integers, not onto the base-10 lattice.")

print()
print("="*72)
print("BLOCK 3 — claim B: 'largest connection set' — five independent counts")
print("="*72)
# 1 balanced words length 2n
def balanced(n):
    out=0
    def go(s,o,c):
        nonlocal out
        if len(s)==2*n: out+=1; return
        if o<n: go(s+"(",o+1,c)
        if c<o: go(s+")",o,c+1)
    go("",0,0); return out
# 2 binary trees with n nodes
from functools import lru_cache
@lru_cache(None)
def btree(n): return 1 if n==0 else sum(btree(i)*btree(n-1-i) for i in range(n))
# 3 triangulations of a convex (n+2)-gon
@lru_cache(None)
def tri(k):  # k = number of polygon sides
    if k<3: return 1
    return sum(tri(i+1)*tri(k-i) for i in range(1,k-1)) if k>3 else 1
# 4 non-crossing partitions of [n]
def noncross(n):
    if n==0: return 1
    tot=0
    def parts(items):
        if not items: yield []; return
        first=items[0]; rest=items[1:]
        for r in range(len(rest)+1):
            from itertools import combinations
            for comb_ in combinations(rest,r):
                blk=[first]+list(comb_)
                remain=[x for x in rest if x not in comb_]
                for tail in parts(remain): yield [blk]+tail
    def crossing(bs):
        for A in bs:
            for B in bs:
                if A is B: continue
                for a1 in A:
                    for a2 in A:
                        for b1 in B:
                            for b2 in B:
                                if a1<b1<a2<b2: return True
        return False
    for p in parts(list(range(n))):
        if not crossing(p): tot+=1
    return tot
# 5 231-avoiding permutations
def avoid231(n):
    t=0
    for p in permutations(range(n)):
        ok=True
        for i in range(n):
            for j in range(i+1,n):
                for k in range(j+1,n):
                    if p[k]<p[i]<p[j]: ok=False; break
                if not ok: break
            if not ok: break
        if ok: t+=1
    return t
print(f"  {'n':>3} {'C_n':>6} {'balanced':>9} {'btrees':>7} {'triang':>7} {'noncross':>9} {'av231':>6}")
agree=True
for n in range(0,7):
    row=(C[n],balanced(n),btree(n),tri(n+2),noncross(n),avoid231(n))
    print(f"  {n:>3} " + " ".join(f"{v:>{w}}" for v,w in zip(row,(6,9,7,7,9,6))))
    if len(set(row))!=1: agree=False
ck("3A five structurally unrelated enumerations land on the same key, n=0..6", agree)

print()
print("="*72)
print("BLOCK 4 — claim C, the overreach: 'involved in every single combination'")
print("="*72)
def bell(n):
    B=[[0]*(n+1) for _ in range(n+1)]; B[0][0]=1
    for i in range(1,n+1):
        B[i][0]=B[i-1][i-1]
        for j in range(1,i+1): B[i][j]=B[i][j-1]+B[i-1][j-1]
    return B[n][0]
def motz(n):
    M=[1,1]
    for k in range(2,n+1):
        M.append(M[k-1]+sum(M[i]*M[k-2-i] for i in range(k-1)))
    return M[n]
def derange(n):
    d=[1,0]
    for k in range(2,n+1): d.append((k-1)*(d[k-1]+d[k-2]))
    return d[n]
def ipart(n):
    p=[1]+[0]*n
    for k in range(1,n+1):
        for j in range(k,n+1): p[j]+=p[j-k]
    return p[n]
print(f"  {'n':>3} {'C_n':>6} {'Bell':>6} {'Motzkin':>8} {'derange':>8} {'intpart':>8}")
for n in range(1,8):
    print(f"  {n:>3} {C[n]:>6} {bell(n):>6} {motz(n):>8} {derange(n):>8} {ipart(n):>8}")
ck("4A Bell (all set partitions) is NOT Catalan — the crossing ones are the gap",
   bell(4)!=C[4], f"Bell(4)={bell(4)} vs C_4={C[4]}, exactly 1 crossing partition")
ck("4B Motzkin, derangements, integer partitions are all separate families",
   motz(5)!=C[5] and derange(5)!=C[5] and ipart(5)!=C[5])
print("  verdict: 'largest connection set' survives. 'in every single combination' does not.")

print()
print("="*72)
print("BLOCK 5 — claim C proper: is the Catalan key a BRIDGE to the 2-family?")
print("="*72)
odd=[n for n in range(64) if C[n]%2==1] if len(C)>63 else [n for n in range(0,31) if cat(n)%2==1]
pow2m1=[n for n in range(0,31) if (n+1)&n==0]
print(f"  n where C_n is odd (n<=30):      {odd}")
print(f"  n of the form 2^k - 1 (n<=30):   {pow2m1}")
ck("5A a Catalan key is odd EXACTLY at n = 2^k - 1 — the 2-family addresses it", odd==pow2m1)
# mod 3 / the 3-family
div3=[n for n in range(31) if cat(n)%3==0]
ck("5B and the 3-family reads a DISJOINT schedule from the 2-family",
   set(div3)&set(odd)==set(),
   f"overlap at n = {sorted(set(div3)&set(odd))} — C_7=429=3·11·13 is odd AND divisible by 3")
# the bridge statement: C_n = binom(2n,n) - binom(2n,n+1)
brg=all(cat(n)==comb(2*n,n)-comb(2*n,n+1) for n in range(1,31))
ck("5C the key is literally a DIFFERENCE of two seats on the same rung", brg,
   "C_n = binom(2n,n) - binom(2n,n+1)")
# 5D: a real test, not a restatement. If the key is a MARGIN between two adjacent
# seats, the margin should be the gcd-neighbour relation from The Twenty, point 18.
nb=[n for n in range(1,31) if gcd(comb(2*n,n),comb(2*n,n+1))==comb(2*n,n)-comb(2*n,n+1)]
ck("5D margin test: is C_n the gcd of the two seats it sits between?",
   nb==list(range(1,31)), f"holds at n = {nb[:12]}{'...' if len(nb)>12 else ''}  ({len(nb)}/30)")

print()
print("="*72)
print(f"RESULT: {P} PASS / {F} FAIL")
print("="*72)
