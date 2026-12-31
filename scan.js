// Local PDF text, layout and OCR extraction. Review all extracted measurements.
const SCAN_FIELDS=[
 {k:'kg',label:'Body weight',unit:'kg',min:1,max:600,places:1,patterns:['(?:body\\s*)?weight(?:\\s*\\(kg\\)|\\s*kg)?','body mass(?:\\s*\\(kg\\))?']},
 {k:'fat',label:'Body fat',unit:'%',min:0,max:100,places:1,patterns:['(?:percent(?:age)? body fat|body fat percentage|percent body fat|PBF|body fat\\s*%|body fat\\s*\\(\\s*%\\s*\\))']},
 {k:'fatMass',label:'Fat mass',unit:'kg',min:0,max:600,places:1,patterns:['(?:body\\s*)?fat mass(?:\\s*\\(kg\\))?']},
 {k:'lean',label:'Lean mass',unit:'kg',min:0,max:600,places:1,patterns:['(?:fat[- ]free mass|lean body mass|lean mass|FFM)(?:\\s*\\(kg\\))?']},
 {k:'muscle',label:'Skeletal muscle mass',unit:'kg',min:0,max:600,places:1,patterns:['(?:skeletal muscle mass|skeletal muscle|SMM)(?:\\s*\\(kg\\))?']},
 {k:'water',label:'Total body water',unit:'kg/L as reported',min:0,max:300,places:1,patterns:['(?:total body water|TBW)(?:\\s*\\(L\\))?']},
 {k:'bmi',label:'BMI',unit:'kg/m²',min:1,max:150,places:1,patterns:['(?:body mass index|BMI)(?:\\s*\\(kg/m[²2]\\))?']},
 {k:'bmr',label:'Basal metabolic rate (reported)',unit:'kcal/day',min:100,max:10000,places:0,patterns:['BMR','basal metabolic rate']},
 {k:'tee',label:'Total energy expenditure (reported)',unit:'kcal/day',min:100,max:20000,places:0,patterns:['TEE','total energy expenditure']},
 {k:'visceral',label:'Visceral fat level',unit:'level',min:0,max:100,places:0,patterns:['visceral fat (?:level|rating)']}
];
function extractScan(text){
 const out={};let lines=String(text).replace(/\r/g,'').replace(/\u00a0/g,' ').replace(/(?<=\d),(?=\d{1,2}\b)/g,'.').split('\n');
 // Match same-line label → value and label alone → next line.
 for(const f of SCAN_FIELDS){
  for(let i=0;i<lines.length;i++){
   for(const pattern of f.patterns){
    const re=new RegExp('(?:^|\\b)'+pattern+'(?![A-Za-z])\\s*[:=–—-]?\\s*(?:\\(\\s*(?:kg|%|L|kg/m²)\\s*\\)\\s*)?([0-9]+(?:\\.[0-9]+)?)?','i');
    const m=lines[i].match(re);
    if(!m)continue;
    if(f.k==='kg'&&/fat|lean|muscle|control|target|ideal|change/i.test(lines[i]))continue;
    if(f.k==='fat'&&/fat mass/i.test(lines[i]))continue;
    if(f.k!=='bmi'&&/\blbs?\b/i.test(lines[i]))continue;
    if(f.k==='water'&&/%/.test(lines[i]))continue;
    if(f.k==='visceral'&&/cm[²2]/i.test(lines[i]))continue;
    let raw=m[1];if(!raw&&lines[i].slice(m.index+m[0].length).trim()==='')raw=lines[i+1]?.trim().match(/^([0-9]+(?:\.[0-9]+)?)(?:\s*(?:kg|%|L|level|kg\/m²))?\s*$/i)?.[1];
    if(!raw)continue;
    let value=Number(raw);if(Number.isFinite(value)&&value>=f.min&&value<=f.max){out[f.k]={value,source:lines[i].trim().slice(0,130)};break;}
   }
   if(out[f.k])break;
  }
 }
 return out;
}
function textLines(items){let lines=[],current='',lastY=null;for(const item of items){if(typeof item.str!=='string')continue;let y=item.transform?.[5];if(lastY!==null&&Number.isFinite(y)&&Math.abs(y-lastY)>3&&current.trim()){lines.push(current.trim());current='';}current+=(current?' ':'')+item.str;if(Number.isFinite(y))lastY=y;if(item.hasEOL&&current.trim()){lines.push(current.trim());current='';lastY=null;}}if(current.trim())lines.push(current.trim());return lines.join('\n');}
// Match measurements using their actual locations, rather than PDF reading order.
function validDate(year,month,date){let d=new Date(Date.UTC(+year,+month-1,+date));return d.getUTCFullYear()===+year&&d.getUTCMonth()+1===+month&&d.getUTCDate()===+date?d.toISOString().slice(0,10):'';}
function setField(fields,k,value,source){let f=SCAN_FIELDS.find(x=>x.k===k);if(f&&Number.isFinite(value)&&value>=f.min&&value<=f.max)fields[k]={value,source};}
function evoltLayout(items){
 let rows=items.filter(i=>i.str?.trim()).map(i=>({t:i.str.trim(),x:i.transform[4],y:i.transform[5]}));
 if(!rows.some(i=>/YOUR BODY COMPOSITION/i.test(i.t))||!rows.some(i=>/VOLT 360 BODY SCAN|EVOLT ACTIVE/i.test(i.t)))return null;
 function below(label,delta=18){let a=rows.find(r=>label.test(r.t));if(!a)return null;return rows.filter(r=>r.y<a.y&&a.y-r.y<delta+7&&a.y-r.y>delta-7&&r.x>=a.x-2&&r.x<=a.x+18&&/^\d/.test(r.t)).sort((i,j)=>Math.abs(i.x-a.x)-Math.abs(j.x-a.x))[0]||null;}
 const fields={};
 const labels={kg:/^WEIGHT$/i,lean:/^1\. LEAN BODY MASS/i,muscle:/^2\. SKELETAL MUSCLE MASS/i,water:/^5\. TOTAL BODY WATER/i,fatMass:/^6\. BODY FAT MASS/i,fat:/^10\. TOTAL BODY FAT PERCENTAGE/i,visceral:/^11\. VISCERAL FAT LEVEL/i,bmr:/^14\. BMR/i,tee:/^15\. TEE/i};
 for(let [k,label] of Object.entries(labels)){let v=below(label);if(v){let m=v.t.match(/^\d+(?:\.\d+)?/);if(m)setField(fields,k,+m[0],'Evolt report');}}
 let dt=below(/^DATE$/i)?.t.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
 return Object.keys(fields).length>=3?{date:dt?validDate(dt[3],dt[2],dt[1]):'',device:'Evolt 360',fields}:null;
}
function parseOCRtsv(tsv){return String(tsv||'').split('\n').slice(1).map(line=>line.split('\t')).filter(r=>r[0]==='5'&&r[11]?.trim()).map(r=>({x:+r[6],y:+r[7],w:+r[8],h:+r[9],t:r.slice(11).join('\t').trim()}));}
function okokRows(words){
 if(!words.some(w=>/^OKOK$/i.test(w.t))||!words.some(w=>/^Weight\s*\(Kg\)$/i.test(w.t))||!words.some(w=>/^Fat\s*\(%\)$/i.test(w.t)))return [];
 const dates=words.map(w=>w.t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)).filter(Boolean);
 let ym=words.find(w=>/^\d{1,2}\/\d{4}$/.test(w.t))?.t.split('/');
 const result=[];
 const header=words.find(w=>/^Date$/i.test(w.t));if(!header)return [];
 const headWeight=words.find(w=>/^Weight\s*\(Kg\)$/i.test(w.t)),headBMI=words.find(w=>/^BMI$/i.test(w.t)&&Math.abs(w.y-header.y)<header.h*2),headFat=words.find(w=>/^Fat\s*\(%\)$/i.test(w.t)&&Math.abs(w.y-header.y)<header.h*2);
 if(!headBMI||!headFat)return [];
 let spacing=(headFat.x+headFat.w/2-(headWeight.x+headWeight.w/2))/2;
 if(spacing<=0)return [];
 for(let d of words.filter(w=>w.y>header.y+header.h&&Math.abs(w.x-header.x)<spacing&&/^\d{1,2}\/\d{1,2}$/.test(w.t))){
  const [mo,da]=d.t.split('/');
  let yr=(ym&&+ym[0]===+mo?ym[1]:null)||dates.find(a=>+a[1]===+mo)?.[3];if(!yr&&new Set(dates.map(a=>a[3])).size===1)yr=dates[0]?.[3];
  let date=yr?validDate(yr,mo,da):'';if(!date)continue;
  let aligned=words.filter(w=>Math.abs(w.y+w.h/2-d.y-d.h/2)<Math.max(d.h,header.h)*.75);
  if(!aligned.some(w=>/^\d{1,2}:\d{2}$/.test(w.t)))continue;
  let centers=Array.from({length:6},(_,i)=>headWeight.x+headWeight.w/2+i*spacing);
  let values=centers.map(cx=>{let a=aligned.filter(w=>/^\d+(?:[.,]\d+)?$/.test(w.t)&&Math.abs(w.x+w.w/2-cx)<spacing*.41).sort((a,b)=>Math.abs(a.x+a.w/2-cx)-Math.abs(b.x+b.w/2-cx));return a.length===1?+a[0].t.replace(',','.'):null;});
  let [kg,bmi,fat,fatMass,musclePct,muscle]=values;
  if(!kg||!bmi||fat==null||fatMass==null||Math.abs(kg*fat/100-fatMass)>1||muscle==null||musclePct==null||Math.abs(kg*musclePct/100-muscle)>1)continue;
  const fields={};for(let [k,v] of Object.entries({kg,bmi,fat,fatMass,muscle}))setField(fields,k,v,'OKOK table · OCR');
  if(Object.keys(fields).length===5)result.push({date,device:'OKOK',fields});
 }
 return result.sort((a,b)=>b.date.localeCompare(a.date));
}
let ocrPromise;
function loadOCR(){if(globalThis.Tesseract)return Promise.resolve(globalThis.Tesseract);if(!ocrPromise)ocrPromise=new Promise((resolve,reject)=>{let script=document.createElement('script');script.src=new URL('./vendor/ocr/tesseract.min.js',location.href).href;script.onload=()=>resolve(globalThis.Tesseract);script.onerror=()=>{ocrPromise=null;reject(Error('OCR could not load. Connect to the internet for first use.'));};document.head.append(script)});return ocrPromise;}
async function readBodyPdf(file,onProgress=()=>{}){
 if(!file||!file.name.toLowerCase().endsWith('.pdf'))throw Error('Select a PDF file.');
 if(file.size>15*1024*1024)throw Error('Please select a PDF under 15 MB.');
 onProgress('Opening PDF on your device…');
 let pdfjs=await import('./vendor/pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',location.href).href;
 let doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,stopAtErrors:false}).promise,worker;
 try{
  let text=[],records=[],images=[],count=Math.min(doc.numPages,15),method='PDF text';
  for(let i=1;i<=count;i++){onProgress('Reading page '+i+' of '+count+'…');let p=await doc.getPage(i),content=await p.getTextContent(),t=textLines(content.items);text.push(t);let r=evoltLayout(content.items);if(r)records.push(r);if(t.trim().length<90)images.push(i);p.cleanup();}
  if(!records.length&&!Object.keys(extractScan(text.join('\n'))).length&&images.length){
   method='On-device OCR';onProgress('Loading on-device OCR for image reports. First use needs internet…');
   let tess=await loadOCR(),base=new URL('./vendor/ocr/',location.href);
   worker=await tess.createWorker('eng',1,{workerPath:new URL('worker.min.js',base).href,corePath:new URL('tesseract-core-lstm.js',base).href,langPath:base.href,gzip:true,workerBlobURL:false,cacheMethod:'none',logger:m=>onProgress('OCR: '+m.status+' '+Math.round((m.progress||0)*100)+'%')});
   await worker.setParameters({tessedit_pageseg_mode:'3'});
   for(let i of images.slice(0,5)){onProgress('Recognising image page '+i+'…');let p=await doc.getPage(i),v=p.getViewport({scale:1}),scale=Math.min(3,2400/Math.max(v.width,v.height)),viewport=p.getViewport({scale}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);try{await p.render({canvasContext:canvas.getContext('2d'),canvas,viewport}).promise;let {data}=await worker.recognize(canvas,{}, {text:true,tsv:true});text.push(data.text||'');records.push(...okokRows(parseOCRtsv(data.tsv)));}finally{canvas.width=canvas.height=1;p.cleanup();}}
  }
  return {text:text.join('\n'),pages:count,total:doc.numPages,records,method,limitedImages:images.length>5};
 }finally{if(worker)await worker.terminate().catch(()=>{});await doc.destroy();}
}
if(typeof module!=='undefined')module.exports={extractScan,textLines,SCAN_FIELDS,evoltLayout,okokRows,parseOCRtsv,validDate};
