// Gera o L "desenhado à mão": traço com largura que varia (pena), leve tremido e pontas afinando.
const D='M60 26 C60 14 46 13 43 24 C41 32 41 50 39 62 C38 72 32 78 27 75 C22 72 27 64 37 66 C46 68 50 77 58 74 C64 72 67 66 73 66 C78 66 80 70 80 70';
const seed=+process.argv[2]||7;let s=seed;const rnd=()=>{s=(s*9301+49297)%233280;return s/233280};
const nums=D.match(/-?[\d.]+/g).map(Number);let p=[nums[0],nums[1]],segs=[];
for(let i=2;i<nums.length;i+=6){segs.push([p,[nums[i],nums[i+1]],[nums[i+2],nums[i+3]],[nums[i+4],nums[i+5]]]);p=[nums[i+4],nums[i+5]]}
const pts=[];for(const [a,b,c,d] of segs)for(let k=0;k<40;k++){const t=k/40,u=1-t;pts.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}
pts.push(segs.at(-1)[3]);
// ruído suave (soma de senos com fase aleatória)
const f=[rnd()*6,rnd()*6,rnd()*6,rnd()*6];const n=pts.length;
const noise=(i,a)=>Math.sin(i/n*7+f[a])*.6+Math.sin(i/n*17+f[a+1])*.4;
const L=[],R=[];const nib=-0.9; // ângulo da pena
for(let i=0;i<n;i++){const [x,y]=pts[i],q=pts[Math.min(n-1,i+1)],o=pts[Math.max(0,i-1)];
 let dx=q[0]-o[0],dy=q[1]-o[1],m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;const th=Math.atan2(dy,dx);
 const t=i/(n-1);const taper=Math.min(1,t/0.06)**.6*Math.min(1,(1-t)/0.12)**.7;
 const w=(2.9+4.6*Math.abs(Math.sin(th-nib))+0.5*noise(i,0))*(0.35+0.65*taper);
 const jx=x+0.35*noise(i,1),jy=y+0.35*noise(i,2);
 L.push([jx-dy*w/2,jy+dx*w/2]);R.push([jx+dy*w/2,jy-dx*w/2])}
const r=v=>v.toFixed(2);
let d='M'+L.map(([x,y])=>r(x)+' '+r(y)).join(' L');
// ponta final redonda
const e=pts[n-1];d+=' L'+R.slice().reverse().map(([x,y])=>r(x)+' '+r(y)).join(' L')+' Z';
process.stdout.write(d);
