// normalises each cut-out: same man's height, feet on the floor line, turning axis in the middle
const sharp=require('sharp');const fs=require('fs');
const P=[ // file, head top, shoe bottom, axis x, man's height (world units), mirrored, lift
 {f:1,top:268,bot:1112,ax:590,h:2.02,flip:false,lift:0,tint:[1.0,.905,.915]},
 {f:4,top:150,bot:1145,ax:648,h:2.02,flip:false,lift:0,tint:[1,1,1]},
 {f:2,top:150,bot:760,ax:925,h:1.84,flip:true,lift:.05,tint:[1.02,.96,.95]},
 {f:3,top:272,bot:1066,ax:560,h:1.70,flip:false,lift:.07,tint:[1.0,.97,.96]}];
const N=1280,W=3.2; // square texture covering x -1.6..1.6, y -0.4..2.8
(async()=>{const meta=[];for(const [i,p] of P.entries()){
 const src=`../photo/cutout/${p.f}.png`;const m=await sharp(src).metadata();const s=p.h/(p.bot-p.top)*N/W; // px per src px
 const w=Math.round(m.width*s),h=Math.round(m.height*s);
 let img=await sharp(src).resize(w,h,{kernel:'lanczos3'}).raw().toBuffer({resolveWithObject:true});
 const out=Buffer.alloc(N*N*4);const ox=N/2-p.ax*s,floor=N*(2.8/3.2);const oy=floor-(p.bot*s)-p.lift*N/W;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){let sx=x;if(p.flip)sx=N-1-x;const u=Math.round(sx-ox),v=Math.round(y-oy);if(u<0||v<0||u>=w||v>=h)continue;const a=(v*w+u)*4,b=(y*N+x)*4;
  for(let k=0;k<3;k++)out[b+k]=Math.min(255,img.data[a+k]*p.tint[k]);out[b+3]=img.data[a+3];}
 // half-width of the turning body, row by row
 const R=new Float32Array(256);for(let r=0;r<256;r++){let mx=0;for(let y=r*5;y<r*5+5;y++)for(let x=0;x<N;x++)if(out[(y*N+x)*4+3]>90)mx=Math.max(mx,Math.abs(x-N/2)/N*W);R[r]=mx;}
 const first=R.findIndex(v=>v>0);let last=255;while(last>0&&!R[last])last--;for(let r=0;r<256;r++){if(r<first)R[r]=R[first];if(r>last)R[r]=R[last];}
 const E=new Float32Array(256);for(let r=0;r<256;r++){let e=0;for(let k=-14;k<=14;k++)e=Math.max(e,R[Math.min(255,Math.max(0,r+k))]*(1-.0009*k*k));E[r]=e;}
 const G=[];for(let r=0;r<256;r++){let a=0,b=0;for(let k=-10;k<=10;k++){const g=Math.exp(-k*k/40);a+=g*E[Math.min(255,Math.max(0,r+k))];b+=g;}G.push(+(a/b*1.03+.02).toFixed(4));}
 meta.push(G);await sharp(out,{raw:{width:N,height:N,channels:4}}).png().toFile(`p${i}.png`);}
 fs.writeFileSync('radii.json',JSON.stringify(meta));})();
