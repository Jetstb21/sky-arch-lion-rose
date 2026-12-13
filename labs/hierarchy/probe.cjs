// Hierarchy Lab probes. Report-only: prints and stores what the numbers do.
const E=require('./engine.cjs');const fs=require('fs');const R={};

// 1. Ladder
R.ladder=E.WHEELS.map((W,i)=>{const s=E.spokes(W),g=E.gaps(W),set=new Set(s);
  const parent=i?E.WHEELS[i-1]:null,pset=parent?new Set(E.spokes(parent)):null,p=parent?W/parent:null;
  const hist={};g.forEach(x=>hist[x]=(hist[x]||0)+1);
  // independent brute force: copy the parent wheel p times, strike multiples of p
  let lifted=null;if(parent){lifted=0;for(let k=0;k<p;k++)for(const r of pset){if((r+k*parent)%p!==0)lifted++;}}
  return {wheel:W,spokes:s.length,step:p,lifted,parentHolds:parent?s.every(r=>pset.has(r%parent)):null,
    mirror:s.every(r=>set.has(W-r)),selfMirror:s.filter(r=>2*r===W).length,
    gapsPalindrome:g.slice(0,-1).join()===g.slice(0,-1).reverse().join(),maxGap:Math.max(...g),gapHist:hist};});

// 2. Fixed seats under each mirror, n = 1..40
R.fixed=[];let fixedRule=true;
for(let n=1;n<=40;n++){const c={V:0,H:0,D:0,A:0,all:0};
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let k=0;for(const m of 'VHDA')if(E.fixedBy(n,m,x,y)){c[m]++;k++;}if(k===4)c.all++;}
  const odd=n%2;if(c.V!==(odd?n:0)||c.H!==(odd?n:0)||c.D!==n||c.A!==n||c.all!==odd)fixedRule=false;
  if([1,2,3,8,9,12,15,40].includes(n))R.fixed.push({n,...c});}
R.fixedRule=fixedRule; // V,H fix n seats when n odd else 0; each diagonal fixes n; all four fix 1 seat iff n odd
// seats on a mirror line that touch the margin (the outer ring)
R.margin=[9,12,15].map(n=>{let on=0;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const edge=x===0||y===0||x===n-1||y===n-1;
  if(edge&&'VHDA'.split('').some(m=>E.fixedBy(n,m,x,y)))on++;}return {n,ring:4*n-4,onAxis:on};});

// 3. Spiral: where its turning corners sit, and where it meets its mirrored twin
R.spiral=[9,15,41].map(n=>{const {path,turns}=E.spiral(n);const c=(n-1)/2;let onD=0,onA=0,off=0,offBy=new Set();
  for(const t of turns){const [x,y]=path[t];if(x===y)onD++;else if(x+y===n-1)onA++;else{off++;offBy.add(Math.min(Math.abs(x-y),Math.abs(x+y-(n-1))));}}
  const meetD=[];path.forEach(([x,y],t)=>{if(x===y)meetD.push(t+1);});
  const gapsD=meetD.slice(1).map((v,i)=>v-meetD[i]);
  return {n,turns:turns.length,onDiagonals:onD+onA,off,offBy:[...offBy],meetSteps:meetD.slice(0,12),meetGaps:gapsD.slice(0,12)};});

// 4. Distance ties from a corner
R.ties=[9,12,20,40].map(n=>{const by={};for(let y=0;y<n;y++)for(let x=0;x<n;x++){const q=E.d2(n,0,x,y);(by[q]=by[q]||[]).push([x,y]);}
  let groups=0,mirrorOnly=0,other=0,first=null;
  for(const q of Object.keys(by).map(Number).sort((a,b)=>a-b)){const g=by[q];if(g.length<2)continue;groups++;
    const keys=new Set(g.map(([x,y])=>Math.min(x,y)+','+Math.max(x,y)));
    if(keys.size===1)mirrorOnly++;else{other++;if(!first)first={q4:q,seats:g};}}
  return {n,seats:n*n,distinct:Object.keys(by).length,tieGroups:groups,mirrorOnly,other,firstOther:first};});

// 5. Two walkers
const F=E.fr,S=E.fstr;
function walkRow(a,b,c){const w=E.walkers(F(a),F(b),F(c));return {tri:[a,b,c].join('-'),r:S(w.r),s:S(w.s),touch:w.touch.map(p=>'('+S(p[0])+', '+S(p[1])+')'),
  dots:w.dots.map(S),cuts:[S(w.cuts.right),S(w.cuts.xEnd),S(w.cuts.yEnd)],perimeter:S(w.perimeter),area:S(w.area),ratio:S(w.ratio)};}
R.walkers=[walkRow(12,9,15),walkRow(16,12,20),walkRow(4,3,5),walkRow(12,5,13),walkRow(15,8,17),walkRow(24,7,25)];
// way down x2/3: running totals against the closed-form limits (3x the first term)
{let k=F(1),tot={step:F(0),r:F(0),per:F(0),diag:F(0)};const rows=[];
 for(let i=0;i<40;i++){tot.step=E.fadd(tot.step,k);tot.r=E.fadd(tot.r,E.fmul(k,F(3)));tot.per=E.fadd(tot.per,E.fmul(k,F(36)));tot.diag=E.fadd(tot.diag,E.fmul(k,F(15)));
  if([0,1,2,5,39].includes(i))rows.push({level:i,scale:S(k),short:{step:S(E.fsub(F(3),tot.step)),r:S(E.fsub(F(9),tot.r)),per:S(E.fsub(F(108),tot.per)),diag:S(E.fsub(F(45),tot.diag))}});
  k=E.fmul(k,F(2,3));}
 R.wayDown={limits:{step:3,radii:9,perimeters:108,diagonals:45},rows,note:'shortfall after level i is limit x (2/3)^(i+1); never reaches 0 in finitely many levels'};}
// the flip: turn between slope 3/4 and slope 4/3, tan = (m2-m1)/(1+m1*m2)
{const m1=F(3,4),m2=F(4,3);R.flipTan=S(E.fdiv(E.fsub(m2,m1),E.fadd(F(1),E.fmul(m1,m2))));R.flipCheck=(7*7+24*24===25*25);}
// step out: 9-12-15 -> 12-16-20 is x4/3; inradius 3 -> 4
R.stepOut={scale:S(E.fdiv(F(4),F(3))),r:[R.walkers[0].r,R.walkers[1].r]};

// 6. Root rungs
function rungRow(N,side){const g=E.rungs(N,5,side);return {N:String(N),side,a:String(g.a),r:String(g.r),twoA:String(g.twoA),
  rungs:g.rungs.map(x=>({i:x.i,x:S(x.x),miss:S(x.miss),word:E.sbWord(x.x),bin:E.binRead(x.x,16)}))};}
R.roots=[rungRow(88,'below'),rungRow(88,'above'),rungRow(2,'below'),rungRow(7,'below')];
// first-rung law, checked for every N to 10000: miss = r^2/(4a^2), always >= 0; and which square wins
{let law=true,belowWins=0,aboveWins=0,tie=0,nonSq=0,alt=true;
 for(let N=2;N<=10000;N++){const b=E.rungs(N,3,'below');if(b.r===0n)continue;nonSq++;
  const m=b.rungs[0].miss,exp=E.fr(b.r*b.r,4n*b.a*b.a);if(m.n!==exp.n||m.d!==exp.d||m.n<0n)law=false;
  if(!(b.rungs[0].miss.n>0n&&b.rungs[1].miss.n<0n&&b.rungs[2].miss.n>0n))alt=false;
  const u=E.rungs(N,1,'above').rungs[0].miss; // compare misses as fractions
  const cmp=m.n*u.d-u.n*m.d;if(cmp<0n)belowWins++;else if(cmp>0n)aboveWins++;else tie++;}
 R.rootLaw={checkedTo:10000,nonSquares:nonSq,firstRungMissIsRsqOver4Asq:law,alternatesHighLowHigh:alt,belowWins,aboveWins,tie};}
// fraction rule: sqrt(p/q) = sqrt(p*q)/q
{const p=88n,q=7n,g=E.rungs(p*q,1,'below');const x=E.fdiv(g.rungs[0].x,E.fr(q));
 R.fracRoot={of:'88/7',via:'sqrt(616)/7',a:String(g.a),r:String(g.r),rung:S(x),miss:S(E.fsub(E.fmul(x,x),E.fr(p,q)))};}

fs.writeFileSync(__dirname+'/probe_results.json',JSON.stringify(R,null,1));
console.log(JSON.stringify(R,null,1));
