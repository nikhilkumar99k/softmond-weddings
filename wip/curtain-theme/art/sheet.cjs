const sharp=require('sharp');
(async()=>{ // 5 and 6 photos side by side
 const a=await sharp('photo/in/5.png').resize({height:1000}).toBuffer(),b=await sharp('photo/in/6.png').resize({height:1000}).toBuffer();const ma=await sharp(a).metadata(),mb=await sharp(b).metadata();
 await sharp({create:{width:ma.width+mb.width,height:1000,channels:3,background:'#000'}}).composite([{input:a,left:0,top:0},{input:b,left:ma.width,top:0}]).png().toFile('art/photos.png');
 // cut each 2x2 sheet into its four drawings: find the empty gutter nearest the middle
 const names=['shiv','krishna','mandir','ram'];
 for(const f of [5,6,7,8]){const {data,info:{width:W,height:H}}=await sharp(`art/in/${f}.webp`).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const al=(x,y)=>data[(y*W+x)*4+3];let zero=0,tot=W*H,semi=0;for(let i=3;i<data.length;i+=4){if(data[i]<8)zero++;else if(data[i]<248)semi++;}
  const col=new Float64Array(W),row=new Float64Array(H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=al(x,y);col[x]+=v;row[y]+=v;}
  let bx=W>>1,by=H>>1;for(let x=(W*.42)|0;x<W*.58;x++)if(col[x]<col[bx])bx=x;for(let y=(H*.42)|0;y<H*.58;y++)if(row[y]<row[by])by=y;
  console.log(f,W,H,'clear',(zero/tot).toFixed(2),'semi',(semi/tot).toFixed(2),'cut',bx,(col[bx]/255).toFixed(1),by,(row[by]/255).toFixed(1));}
})();
