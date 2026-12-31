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
// Read date/time and eight data columns from the OKOK table. The headings
// sometimes OCR as "EID" or "Fat(26)"; validate each complete row instead.
function okokRows(words,text=''){
 const all=words.map(w=>w.t).join(' ')+' '+text;
 if(!/\bOKOK\b/i.test(all)||!/weight/i.test(all)||!/skeletal/i.test(all))return [];
 const dates=[...all.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/g)].map(m=>({mo:+m[1],day:+m[2],year:+m[3]}));
 const months=[...all.matchAll(/(?:^|\s)(\d{1,2})\/(20\d{2})(?=\s|$)/g)].map(m=>({mo:+m[1],year:+m[2]}));
 const result=new Map();
 function add(dateToken,timeToken,nums){
  let dt=dateToken.match(/^(\d{1,2})[/-](\d{1,2})(?:[/-](20\d{2}))?$/);
  if(!dt||!/^\d{1,2}:\d{2}$/.test(timeToken)||nums.length!==8||nums.some(x=>!/^\d+(?:[.,]\d+)?$/.test(x)))return;
  let mo=+dt[1],da=+dt[2],years=[...new Set([...months,...dates].filter(d=>d.mo===mo).map(d=>d.year))];
  if(!years.length)years=[...new Set(dates.map(d=>d.year))];
  let yr=dt[3]?+dt[3]:years.length===1?years[0]:null,date=yr?validDate(yr,mo,da):'';if(!date)return;
  let [kg,bmi,fat,fatMass,musclePct,muscle,totalMusclePct,totalMuscle]=nums.map(x=>+x.replace(',','.'));
  if(kg<15||kg>400||bmi<8||bmi>100||fat>80||musclePct>100||totalMusclePct>100||Math.abs(kg*fat/100-fatMass)>1||Math.abs(kg*musclePct/100-muscle)>1||Math.abs(kg*totalMusclePct/100-totalMuscle)>1)return;
  const fields={};for(let [k,v] of Object.entries({kg,bmi,fat,fatMass,muscle}))setField(fields,k,v,'OKOK table · verified row layout');
  if(Object.keys(fields).length===5)result.set(date,{date,device:'OKOK',fields});
 }
 for(let d of words.filter(w=>/^\d{1,2}\/\d{1,2}(?:\/20\d{2})?$/.test(w.t))){
  const aligned=words.filter(w=>w.x>=d.x-2&&Math.abs(w.y+w.h/2-d.y-d.h/2)<Math.max(w.h,d.h)*.7).sort((a,b)=>a.x-b.x);
  const time=aligned.findIndex(w=>/^\d{1,2}:\d{2}$/.test(w.t));if(time<0)continue;
  let values=aligned.slice(time+1).map(w=>w.t);
  add(d.t,aligned[time].t,values);
 }
 // OCR reading order differs between engines; try complete text lines too.
 for(let l of String(text).split(/\r?\n/)){let m=l.trim().split(/\s+/);if(m.length===10)add(m[0],m[1],m.slice(2));}
 return [...result.values()].sort((a,b)=>b.date.localeCompare(a.date));
}
let ocrPromise;
function loadOCR(){if(globalThis.Tesseract)return Promise.resolve(globalThis.Tesseract);if(!ocrPromise)ocrPromise=new Promise((resolve,reject)=>{let script=document.createElement('script');script.src=new URL('./vendor/ocr/tesseract.min.js',location.href).href;script.onload=()=>resolve(globalThis.Tesseract);script.onerror=()=>{ocrPromise=null;reject(Error('OCR could not load. Connect to the internet for first use.'));};document.head.append(script)});return ocrPromise;}
async function readBodyPdf(file,onProgress=()=>{}){
 if(!file||!(file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf')))throw Error('Select a PDF file.');
 if(file.size>15*1024*1024)throw Error('Please select a PDF under 15 MB.');
 onProgress('Opening PDF on your device…');
 let pdfjs=await import('./vendor/pdf-legacy.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf-legacy.worker.min.mjs',location.href).href;
 let doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,stopAtErrors:false,useWasm:false,isOffscreenCanvasSupported:false,isImageDecoderSupported:false}).promise,worker;
 try{
  let text=[],records=[],images=[],count=Math.min(doc.numPages,15),method='PDF text';
  for(let i=1;i<=count;i++){onProgress('Reading page '+i+' of '+count+'…');let p=await doc.getPage(i),content=await p.getTextContent(),t=textLines(content.items);text.push(t);let r=evoltLayout(content.items);if(r)records.push(r);if(t.trim().length<90)images.push(i);else records.push(...okokRows([],t));p.cleanup();}
  if(images.length&&!records.length){
   method='On-device OCR';onProgress('Loading on-device OCR for image reports. First use needs internet…');
   let tess=await loadOCR(),base=new URL('./vendor/ocr/',location.href);
   worker=await tess.createWorker('eng',1,{workerPath:new URL('worker.min.js',base).href,corePath:new URL('tesseract-core-lstm.js',base).href,langPath:base.href,gzip:true,workerBlobURL:false,cacheMethod:'none',logger:m=>onProgress('OCR: '+m.status+' '+Math.round((m.progress||0)*100)+'%')});
   await worker.setParameters({tessedit_pageseg_mode:'3'});
   for(let i of images.slice(0,5)){onProgress('Recognising image page '+i+'…');let p=await doc.getPage(i),v=p.getViewport({scale:1}),scale=Math.min(3.5,2500/Math.max(v.width,v.height)),viewport=p.getViewport({scale}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);try{await p.render({canvasContext:canvas.getContext('2d'),canvas,viewport}).promise;let {data}=await worker.recognize(canvas,{}, {text:true,tsv:true});text.push(data.text||'');records.push(...okokRows(parseOCRtsv(data.tsv),data.text));}finally{canvas.width=canvas.height=1;p.cleanup();}}
  }
  return {text:text.join('\n'),pages:count,total:doc.numPages,records:[...new Map(records.map(r=>[r.device+'|'+r.date,r])).values()].sort((a,b)=>b.date.localeCompare(a.date)),method,limitedImages:images.length>5};
 }finally{if(worker)await worker.terminate().catch(()=>{});await doc.destroy();}
}
if(typeof module!=='undefined')module.exports={extractScan,textLines,SCAN_FIELDS,evoltLayout,okokRows,parseOCRtsv,validDate};

// Small, standards-compatible PDF report generator. All content is built locally
// from confirmed readings; no external service or original report is uploaded.
function bodyReportPDF(scans,generated){
 const rows=[...scans].sort((a,b)=>String(b.date).localeCompare(String(a.date)));
 const ascii=v=>String(v??'').replace(/²/g,'2').replace(/·/g,'-').normalize('NFKD').replace(/[^\x20-\x7e]/g,'?');
 const pdfText=v=>'('+ascii(v).replace(/([\\()])/g,'\\$1')+')';
 const text=(x,y,size,v,bold=false,color='0.13 0.17 0.21')=>color+' rg BT /'+(bold?'F2':'F1')+' '+size+' Tf 1 0 0 1 '+x+' '+y+' Tm '+pdfText(v)+' Tj ET\n';
 let pages=[];for(let i=0;i<Math.max(1,rows.length);i+=5)pages.push(rows.slice(i,i+5));
 const total=pages.length,objects=['','<< /Type /Catalog /Pages 2 0 R >>','','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
 let ids=[];
 pages.forEach((part,pi)=>{
  let pageId=objects.length,streamId=pageId+1;ids.push(pageId);
  let c='0.06 0.12 0.16 rg 0 743 595 99 re f\n'+text(40,795,25,'IRONLOG',true,'1 1 1')+text(40,768,13,'Body composition report',false,'0.83 0.90 0.92')+text(40,717,10,'Generated '+generated+' | '+rows.length+' confirmed reading'+(rows.length===1?'':'s'),false);
  if(!part.length)c+=text(40,680,12,'No confirmed measurements have been saved.');
  for(let [i,r] of part.entries()){let y=690-i*124;
   c+='0.94 0.96 0.97 rg 40 '+(y-106)+' 515 115 re f\n'+text(52,y-8,12,String(r.date||'Unknown date')+' | '+String(r.device||'Unspecified scanner').slice(0,65),true);
   SCAN_FIELDS.forEach((f,j)=>{let x=52+(j%3)*171,yy=y-32-Math.floor(j/3)*20,val=r[f.k];let label=({kg:'Weight',fat:'Body fat',fatMass:'Fat mass',lean:'Lean mass',muscle:'Skeletal muscle',water:'Body water',bmi:'BMI',bmr:'BMR',tee:'TEE',visceral:'Visceral fat'})[f.k]||f.label;
    c+=text(x,yy,7.5,label+': '+(val==null?'Not recorded':String(Number(val.toFixed?val.toFixed(2):val))+' '+f.unit));
   });
  }
  c+=text(40,38,8,'Scanner measurements are estimates. Compare readings from the same device.')+text(485,38,8,'Page '+(pi+1)+' / '+total);
  objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+streamId+' 0 R >>','<< /Length '+c.length+' >>\nstream\n'+c+'endstream');
 });
 objects[2]='<< /Type /Pages /Count '+ids.length+' /Kids ['+ids.map(i=>i+' 0 R').join(' ')+'] >>';
 let out='%PDF-1.4\n',offsets=[0];for(let i=1;i<objects.length;i++){offsets.push(out.length);out+=i+' 0 obj\n'+objects[i]+'\nendobj\n';}let xref=out.length;out+='xref\n0 '+objects.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n';return out;
}
if(typeof module!=='undefined')module.exports.bodyReportPDF=bodyReportPDF;
