// Hierarchy Lab engine. Exact integers and fractions only; no floats in any result.
// Semantics marked UNVERIFIED are this lab's reading of Joseph's description, not his ruling.

// ---------- fractions (BigInt) ----------
function bgcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a;}
function fr(n,d){n=BigInt(n);d=BigInt(d===undefined?1:d);if(d<0n){n=-n;d=-d;}const g=bgcd(n,d)||1n;return {n:n/g,d:d/g};}
const fadd=(a,b)=>fr(a.n*b.d+b.n*a.d,a.d*b.d), fsub=(a,b)=>fr(a.n*b.d-b.n*a.d,a.d*b.d);
const fmul=(a,b)=>fr(a.n*b.n,a.d*b.d), fdiv=(a,b)=>fr(a.n*b.d,a.d*b.n);
const fstr=f=>f.d===1n?String(f.n):f.n+'/'+f.d;
function isqrt(n){n=BigInt(n);if(n<2n)return n;let x=n,y=(x+1n)/2n;while(y<x){x=y;y=(x+n/x)/2n;}return x;}
// Stern-Brocot word of a positive fraction, run-length coded: R9 L2 R1 ...
function sbWord(f){let p=f.n,q=f.d,out=[],side='R';const cf=[];while(q){cf.push(p/q);[p,q]=[q,p%q];}
  cf[cf.length-1]-=1n;for(const a of cf){if(a>0n)out.push(side+a);side=side==='R'?'L':'R';}return out.join(' ')||'root';}
// binary read-out (dust only, never arithmetic): integer part, then `bits` fractional bits
function binRead(f,bits){bits=bits||16;let neg=f.n<0n,n=neg?-f.n:f.n,ip=n/f.d,rem=n%f.d,s='';
  for(let i=0;i<bits;i++){rem*=2n;s+=rem>=f.d?'1':'0';if(rem>=f.d)rem-=f.d;}return (neg?'-':'')+ip.toString(2)+'.'+s+(rem?'…':'');}

// ---------- wheel ladder ----------
const WHEELS=[2,6,30,210,2310];
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b];}return a;};
const spokes=W=>{const s=[];for(let r=1;r<W;r++)if(gcd(r,W)===1)s.push(r);return s;};
const gaps=W=>{const s=spokes(W);return s.map((r,i)=>i+1<s.length?s[i+1]-r:W-r+s[0]);};
// chain of a spoke down the ladder: the unit that built it, and the one below that
const chain=(r,W)=>WHEELS.filter(w=>w<=W).reverse().map(w=>({wheel:w,spoke:r%w}));

// ---------- canvas, corners, mirrors ----------
// seat (x,y), 0..n-1. Distances are measured seat-centre to canvas corner, squared, in quarter units.
const CORNERS=['top left','top right','bottom right','bottom left'];
function d2(n,c,x,y){const X=(c===1||c===2)?n-1-x:x,Y=(c===2||c===3)?n-1-y:y;return (2*X+1)**2+(2*Y+1)**2;}
const MIRRORS={V:(n,x,y)=>[n-1-x,y],H:(n,x,y)=>[x,n-1-y],D:(n,x,y)=>[y,x],A:(n,x,y)=>[n-1-y,n-1-x]};
const MIRROR_NAME={V:'mid-lateral, upright',H:'mid-lateral, level',D:'diagonal ╲',A:'diagonal ╱'};
const fixedBy=(n,m,x,y)=>{const [a,b]=MIRRORS[m](n,x,y);return a===x&&b===y;};
// rank buckets from a corner: closest first; equal distance = same rank (a tie)
function rank(n,c,buckets){const b=buckets.map(([x,y])=>({x,y,q:d2(n,c,x,y)})).sort((p,r)=>p.q-r.q||p.y-r.y||p.x-r.x);
  let rk=-1,last=null;for(const s of b){if(s.q!==last){rk++;last=s.q;}s.rank=rk;}return b;}

// ---------- square search spiral (centre out, odd n) ----------
// UNVERIFIED: starts at the centre, first step right, turns counter-clockwise.
function spiral(n){const c=(n-1)/2;let x=c,y=c,dx=1,dy=0,len=1,out=[[x,y]],turns=[];
  while(out.length<n*n){for(let rep=0;rep<2;rep++){for(let i=0;i<len&&out.length<n*n;i++){x+=dx;y+=dy;out.push([x,y]);}
    if(out.length<n*n)turns.push(out.length-1);[dx,dy]=[dy,-dx];}len++;}
  return {path:out,turns};}

// ---------- two walkers on a right triangle (legs a along x, b along y) ----------
function walkers(a,b,c){ // all fractions; right angle at origin
  const two=fr(2),s=fdiv(fadd(fadd(a,b),c),two),r=fdiv(fsub(fadd(a,b),c),two);
  const cuts={right:r,xEnd:fsub(a,r),yEnd:fsub(b,r)}; // tangent lengths from each corner
  // touch on hypotenuse: from (a,0) go cuts.xEnd along the hypotenuse toward (0,b)
  const t=fdiv(cuts.xEnd,c),hx=fsub(a,fmul(a,t)),hy=fmul(b,t);
  const touch=[[r,fr(0)],[fr(0),r],[hx,hy]];
  // 90 degree checks: (touch - centre) . side direction
  const dots=[fmul(fsub(touch[0][0],r),fr(1)),fmul(fsub(touch[1][1],r),fr(1)),
    fadd(fmul(fsub(hx,r),fsub(fr(0),a)),fmul(fsub(hy,r),b))];
  return {s,r,cuts,touch,dots,perimeter:fmul(s,two),area:fmul(r,s),ratio:fdiv(s,r)};}

// ---------- root rungs: N = a^2 + r, sqrt N = a + r/(2a + r/(2a + ...)) ----------
function rootSplit(N,side){N=BigInt(N);let a=isqrt(N);if(side==='above'&&a*a!==N)a+=1n;
  if(side==='nearest'&&a*a!==N){const up=a+1n;if(up*up-N<N-a*a)a=up;}return {a,r:N-a*a};}
function rungs(N,k,side){const {a,r}=rootSplit(N,side);const A=fr(a),R=fr(r),out=[];let x=A;
  for(let i=1;i<=k;i++){if(r===0n){out.push({i,x:A,miss:fr(0)});continue;}
    x=fadd(A,fdiv(R,fadd(A,x)));out.push({i,x,miss:fsub(fmul(x,x),fr(N))});}
  return {a,r,twoA:2n*a,rungs:out};}

module.exports={fr,fadd,fsub,fmul,fdiv,fstr,isqrt,sbWord,binRead,WHEELS,gcd,spokes,gaps,chain,CORNERS,d2,MIRRORS,MIRROR_NAME,fixedBy,rank,spiral,walkers,rootSplit,rungs};
