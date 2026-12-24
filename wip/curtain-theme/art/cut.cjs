const sharp=require('sharp');
const CUT={5:[559,493],6:[554,498],7:[642,577],8:[562,505]},N=['shiv','krishna','mandir','ram'];
(async()=>{const tiles=[];for(const f of [5,6,7,8]){const src=`art/in/${f}.webp`,m=await sharp(src).metadata(),[bx,by]=CUT[f];
 for(let q=0;q<4;q++){const l=q%2?bx:0,t=q>1?by:0,w=q%2?m.width-bx:bx,h=q>1?m.height-by:by;
  const {data,info}=await sharp(src).ensureAlpha().extract({left:l,top:t,width:w,height:h}).raw().toBuffer({resolveWithObject:true});
  // drop everything not joined to the main drawing (slivers of the neighbour) and trim
  const W=info.width,H=info.height,lab=new Int32Array(W*H),sizes=[0];let n=0;for(let i=0;i<W*H;i++){if(lab[i]||data[i*4+3]<24)continue;n++;let s=0;const st=[i];lab[i]=n;while(st.length){const p=st.pop();s++;const x=p%W,y=(p/W)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const k=Y*W+X;if(!lab[k]&&data[k*4+3]>=24){lab[k]=n;st.push(k)}}}sizes.push(s);}
  // edge slivers: small pieces that touch the cut side
  const touch=new Set();for(let y=0;y<H;y++)touch.add(lab[y*W+(q%2?0:W-1)]);for(let x=0;x<W;x++)touch.add(lab[(q>1?0:H-1)*W+x]);const big=Math.max(...sizes);
  for(let i=0;i<W*H;i++){const s=sizes[lab[i]];if(!lab[i]||(touch.has(lab[i])&&s<big*.05)||s<14)data[i*4+3]=lab[i]?0:(data[i*4+3]<10?0:data[i*4+3]);}
  let x0=W,x1=0,y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(data[(y*W+x)*4+3]>20){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}
  const out=`art/out/${N[q]}_${f}.png`;await sharp(data,{raw:{width:W,height:H,channels:4}}).extract({left:x0,top:y0,width:x1-x0+1,height:y1-y0+1}).png().toFile(out);tiles.push([out,q,f]);}}
 for(const [bg,name] of [['#14233d','dark'],['#f3dccb','light']]){const comp=[];for(const [o,q,f] of tiles)comp.push({input:await sharp(o).resize(360,340,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).toBuffer(),left:q*370+5,top:(f-5)*350+5});
  await sharp({create:{width:1490,height:1405,channels:3,background:bg}}).composite(comp).png().toFile(`art/sheet_${name}.png`);}
})();
