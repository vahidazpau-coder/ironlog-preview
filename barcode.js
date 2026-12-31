/* Original on-device EAN-13/EAN-8/UPC-A reader. Guard, parity, checksum,
   quiet-zone and multi-line agreement are checked before returning a code. */
const BAR_L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'];
const BAR_PARITY=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
function barcodeChecksum(code){if(!/^\d{8}$|^\d{12}$|^\d{13}$|^\d{14}$/.test(code))return false;let sum=0;for(let i=code.length-2,k=0;i>=0;i--,k++)sum+=Number(code[i])*(k%2===0?3:1);return (10-sum%10)%10===Number(code.at(-1));}
function barWidths(bits){let r=[],last=bits[0],n=0;for(let b of bits){if(b===last)n++;else{r.push(n);last=b;n=1;}}r.push(n);return r;}
const BAR_TABLE={L:BAR_L.map(barWidths),G:BAR_L.map(x=>barWidths(x.split('').reverse().join(''))),R:BAR_L.map(barWidths)};
function barcodeDigit(r,types){let sum=r.reduce((a,b)=>a+b,0),k=sum/7,best=null;if(k<.65)return null;for(let type of types)for(let d=0;d<10;d++){let error=r.reduce((a,x,i)=>a+Math.abs(x/k-BAR_TABLE[type][d][i]),0);if(!best||error<best.error)best={type,d,error,k};}return best&&best.error<=1.65?best:null;}
function barcodeLineRuns(line,threshold){let runs=[],start=0,black=line[0]<threshold;for(let i=1;i<=line.length;i++){let next=i<line.length?line[i]<threshold:!black;if(next!==black){runs.push({black,n:i-start});start=i;black=next;}}return runs;}
function decodeBarcodeRuns(runs){
 let results=[];
 for(let i=1;i<runs.length;i++){
  if(!runs[i].black||runs[i-1].black)continue;
  for(let digits of [6,4]){
   let count=3+4*digits+5+4*digits+3,end=i+count,mid=i+3+4*digits;if(end>=runs.length)continue;
   let widths=runs.slice(i,end).map(r=>r.n),modules=digits*14+11,unit=widths.reduce((a,b)=>a+b,0)/modules;
   if(unit<.9||runs[i-1].n<unit*3||runs[end].n<unit*3)continue;
   const guards=[...widths.slice(0,3),...widths.slice(mid-i,mid-i+5),...widths.slice(-3)];
   if(guards.some(w=>w/unit<.43||w/unit>1.8)||guards.reduce((a,w)=>a+Math.abs(w/unit-1),0)>6)continue;
   let left=[],right=[],valid=true;
   for(let d=0;d<digits;d++){
    let a=barcodeDigit(widths.slice(3+4*d,7+4*d),digits===6?['L','G']:['L']),b=barcodeDigit(widths.slice(3+digits*4+5+4*d,7+digits*4+5+4*d),['R']);
    if(!a||!b||[a,b].some(x=>x.k/unit<.74||x.k/unit>1.30)){valid=false;break;}left.push(a);right.push(b);
   }
   if(!valid)continue;
   let prefix=digits===6?BAR_PARITY.indexOf(left.map(x=>x.type).join('')):'';
   if(prefix===-1)continue;
   let code=String(prefix)+left.map(x=>x.d).join('')+right.map(x=>x.d).join(''),error=[...left,...right].reduce((s,x)=>s+x.error,0)/(digits*2);
   if(error<.85&&barcodeChecksum(code))results.push({code,error});
  }
 }
 return results;
}
function barOtsu(line){let h=new Uint32Array(256),sum=0;for(let x of line){h[x]++;sum+=x;}let w=0,b=0,best=-1,th=128;for(let i=0;i<255;i++){w+=h[i];if(!w||w===line.length)continue;b+=i*h[i];let v=w*(line.length-w)*(b/w-(sum-b)/(line.length-w))**2;if(v>best){best=v;th=i+1;}}return th;}
function decodeBarcodePixels(data,width,height){
 let scores=new Map(),max=Math.max(width,height);
 if(!width||!height||data.length<width*height*4)return '';
 function intensity(x,y){let i=(Math.round(y)*width+Math.round(x))*4;return (data[i]*77+data[i+1]*150+data[i+2]*29)>>8;}
 for(let vertical of [false,true]){
  let len=vertical?height:width,other=vertical?width:height,step=Math.max(3,Math.floor(other/120));
  for(let sl of [0,-.07,.07,-.14,.14,-.23,.23]){
   for(let pos=step;pos<other-step;pos+=step){
    let line=[];for(let p=0;p<len;p++){let q=pos+(p-len/2)*sl;if(q<0||q>other-1)continue;line.push(vertical?intensity(q,p):intensity(p,q));}
    if(line.length<100)continue;let t=barOtsu(line),seen=new Map();
    for(let threshold of [t,Math.max(25,t-24),Math.min(230,t+24)]){
     let r=barcodeLineRuns(line,threshold);
     for(let result of [...decodeBarcodeRuns(r),...decodeBarcodeRuns(r.slice().reverse())]){let prev=seen.get(result.code);if(prev==null||result.error<prev)seen.set(result.code,result.error);}
    }
    for(let [code,error] of seen){let s=scores.get(code)||{count:0,error:0};s.count++;s.error+=error;scores.set(code,s);}
    if([...scores.values()].some(s=>s.count>=8&&s.error/s.count<.56)){let sorted=[...scores.entries()].sort((a,b)=>b[1].count-a[1].count||a[1].error/a[1].count-b[1].error/b[1].count);if(sorted[0][1].count>=8&&(!sorted[1]||sorted[0][1].count>=sorted[1][1].count+3))return sorted[0][0];}
   }
  }
 }
 let sorted=[...scores.entries()].sort((a,b)=>b[1].count-a[1].count||a[1].error/a[1].count-b[1].error/b[1].count);
 return sorted[0]&&sorted[0][1].count>=3&&(!sorted[1]||sorted[0][1].count>=sorted[1][1].count+2)?sorted[0][0]:'';
}
async function scanBarcodePhoto(file){
 if(!file||file.size>25*1024*1024)throw Error('Choose a barcode photo under 25 MB.');
 let url=URL.createObjectURL(file),canvas=document.createElement('canvas');
 try{let img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Could not open this photo. Use JPEG or PNG.'));img.src=url;});
  if(!img.naturalWidth||!img.naturalHeight)throw Error('Invalid image.');
  let scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
  let ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0,canvas.width,canvas.height);
  if(typeof window.BarcodeDetector==='function')try{let det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});let results=await det.detect(canvas),code=results.find(x=>barcodeChecksum(x.rawValue))?.rawValue;if(code)return code;}catch{}
  // Let the status message paint before the CPU-based fallback.
  await new Promise(resolve=>setTimeout(resolve,30));
  let code=decodeBarcodePixels(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
  if(!code)throw Error('No valid barcode found. Retake the photo close to the bars in good light, or type the digits.');
  return code;
 }finally{URL.revokeObjectURL(url);canvas.width=canvas.height=1;}
}
if(typeof module!=='undefined')module.exports={barcodeChecksum,decodeBarcodePixels,decodeBarcodeRuns,barcodeLineRuns,BAR_L,BAR_PARITY};

// This food is identified from its readable retail packaging. Nutrients are
// generic estimates for raw blackberries, not the manufacturer's analysis.
const LOCAL_BARCODE_PRODUCTS={
 '9320800000668':{name:'Fresh Berry Co Blackberries',qty:125,basis:'g',values:{kcal:43,protein:1.4,carbs:9.6,fat:.5,fiber:5.3},source:'Generic raw blackberry estimate · packaging identified'}
};
function parseOffProduct(payload){
 if(payload?.status!==1||!payload.product)return null;let p=payload.product,name=String(p.product_name||p.product_name_en||p.generic_name||'').trim().slice(0,100);if(!name)return null;
 let nutr=p.nutriments||{},values={};
 for(let [key,from] of Object.entries({protein:'proteins_100g',carbs:'carbohydrates_100g',fat:'fat_100g',fiber:'fiber_100g',kcal:'energy-kcal_100g'})){let v=nutr[from];if((typeof v==='number'||typeof v==='string'&&v.trim())&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=10000)values[key]=Number(v);}
 if(values.kcal==null&&nutr['energy-kj_100g']!=null&&nutr['energy-kj_100g']!==''&&Number.isFinite(+nutr['energy-kj_100g'])&&+nutr['energy-kj_100g']>=0)values.kcal=Math.round(+nutr['energy-kj_100g']/4.184*10)/10;
 let qtyMatch=String(p.quantity||'').trim().match(/^(\d+(?:[.,]\d+)?)\s*(g|kg|ml|l)\s*$/i),qty='',basis='g';
 // OFF generally provides per-100g data; do not silently treat volume as mass.
 if(/^(ml|l)$/i.test(p.product_quantity_unit||'')||qtyMatch&&/^(ml|l)$/i.test(qtyMatch[2]))basis='ml';
 if(qtyMatch){qty=+qtyMatch[1].replace(',','.');if(/^(kg|l)$/i.test(qtyMatch[2]))qty*=1000;if(qty>10000||qty<=0)qty='';}
 return {name,qty,basis,values,source:'Open Food Facts · community product data (verify label)'};
}
async function barcodeProduct(code,fetcher=globalThis.fetch){
 if(!barcodeChecksum(code))throw Error('Barcode checksum does not match. Check the printed digits.');
 if(LOCAL_BARCODE_PRODUCTS[code])return {...LOCAL_BARCODE_PRODUCTS[code]};
 let ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),8000);
 try{let res=await fetcher('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json?fields=product_name,product_name_en,generic_name,quantity,product_quantity_unit,nutriments',{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error('The product database could not be reached. Try again or scan the nutrition panel.');
  let product=parseOffProduct(await res.json());if(!product)throw Error('This barcode is not listed in Open Food Facts. Search the food name or scan its nutrition panel instead.');return product;
 }catch(e){if(e.name==='AbortError'||e instanceof TypeError)throw Error('Product database unavailable. Check the connection, or scan the nutrition label.');throw e;}finally{clearTimeout(timeout);}
}
if(typeof module!=='undefined')Object.assign(module.exports,{parseOffProduct,barcodeProduct,LOCAL_BARCODE_PRODUCTS});
