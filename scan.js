// Text PDFs only. No document is sent to a service; returned values must be reviewed.
const SCAN_FIELDS=[
 {k:'kg',label:'Body weight',unit:'kg',min:1,max:600,places:1,patterns:['(?:body\\s*)?weight(?:\\s*\\(kg\\)|\\s*kg)?','body mass(?:\\s*\\(kg\\))?']},
 {k:'fat',label:'Body fat',unit:'%',min:0,max:100,places:1,patterns:['(?:percent(?:age)? body fat|body fat percentage|percent body fat|PBF|body fat\\s*%|body fat\\s*\\(\\s*%\\s*\\))']},
 {k:'fatMass',label:'Fat mass',unit:'kg',min:0,max:600,places:1,patterns:['(?:body\\s*)?fat mass(?:\\s*\\(kg\\))?']},
 {k:'lean',label:'Lean mass',unit:'kg',min:0,max:600,places:1,patterns:['(?:fat[- ]free mass|lean body mass|lean mass|FFM)(?:\\s*\\(kg\\))?']},
 {k:'muscle',label:'Skeletal muscle mass',unit:'kg',min:0,max:600,places:1,patterns:['(?:skeletal muscle mass|skeletal muscle|SMM)(?:\\s*\\(kg\\))?']},
 {k:'water',label:'Total body water',unit:'L',min:0,max:300,places:1,patterns:['(?:total body water|TBW)(?:\\s*\\(L\\))?']},
 {k:'bmi',label:'BMI',unit:'kg/m²',min:1,max:150,places:1,patterns:['(?:body mass index|BMI)(?:\\s*\\(kg/m[²2]\\))?']},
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
async function readBodyPdf(file,onProgress=()=>{}){
 if(!file||!file.name.toLowerCase().endsWith('.pdf'))throw new Error('Select a PDF file.');
 if(file.size>15*1024*1024)throw new Error('Please select a PDF under 15 MB.');
 onProgress('Opening PDF on your device…');
 let pdfjs=await import('./vendor/pdf.min.mjs');
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',location.href).href;
 let doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,disableFontFace:true,stopAtErrors:false}).promise;
 try{
  let text=[];let count=Math.min(doc.numPages,15);
  for(let i=1;i<=count;i++){onProgress('Reading page '+i+' of '+count+'…');let p=await doc.getPage(i);let content=await p.getTextContent();text.push(textLines(content.items));p.cleanup();}
  return {text:text.join('\n'),pages:count,total:doc.numPages};
 }finally{await doc.destroy();}
}
if(typeof module!=='undefined')module.exports={extractScan,textLines,SCAN_FIELDS};
