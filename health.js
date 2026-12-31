// Apple Health XML/ZIP import. Only daily sleep totals are retained. No network I/O.
const HEALTH_XML_LIMIT=250*1024*1024;
const HEALTH_ASLEEP=new Set(['HKCategoryValueSleepAnalysisAsleep','HKCategoryValueSleepAnalysisAsleepUnspecified','HKCategoryValueSleepAnalysisAsleepCore','HKCategoryValueSleepAnalysisAsleepDeep','HKCategoryValueSleepAnalysisAsleepREM','1','3','4','5']);
function healthTimestamp(value){
 const m=String(value||'').match(/^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d:\d\d)(?:\.\d+)?\s*([+-]\d\d):?(\d\d)$/);
 if(!m)return null;let ms=Date.parse(m[1]+'T'+m[2]+m[3]+':'+m[4]);return Number.isFinite(ms)?{ms,date:m[1]}:null;
}
function healthSample(tag,from,to){
 if(!tag.includes('HKCategoryTypeIdentifierSleepAnalysis'))return null;
 let a={};for(let m of tag.matchAll(/\b(type|value|startDate|endDate)\s*=\s*"([^"]*)"/g))a[m[1]]=m[2];
 if(a.type!=='HKCategoryTypeIdentifierSleepAnalysis'||!HEALTH_ASLEEP.has(a.value))return null;
 let start=healthTimestamp(a.startDate),end=healthTimestamp(a.endDate);
 if(!start||!end||end.ms<=start.ms||end.ms<from||end.ms>to||end.ms-start.ms>24*3600000)return null;
 return {start:start.ms,end:end.ms,date:end.date};
}
function dailyHealthSleep(samples){
 let rows=samples.slice().sort((a,b)=>a.start-b.start||a.end-b.end),episodes=[];
 // Union overlapping asleep records, including duplicate stages/apps. Awake and in-bed were excluded.
 for(let s of rows){let p=episodes.at(-1);if(p&&s.start<=p.end){if(s.end>p.end){p.total+=s.end-p.end;p.end=s.end;p.date=s.date;}}else episodes.push({...s,total:s.end-s.start});}
 // Related stage segments may be separated by brief awake periods. Attribute the episode to the waking day.
 let groups=[];for(let s of episodes){let p=groups.at(-1);if(p&&s.start-p.end<=90*60000&&s.end-p.start<=24*3600000){p.end=s.end;p.date=s.date;p.total+=s.total;}else groups.push({...s});}
 let totals=new Map();for(let g of groups)totals.set(g.date,(totals.get(g.date)||0)+g.total);
 return [...totals].filter(([,ms])=>ms>0&&ms<=24*3600000).map(([date,ms])=>({date,sleep:Math.round(ms/36000)/100,source:'Apple Health export'})).sort((a,b)=>b.date.localeCompare(a.date));
}
async function healthXMLStream(file){
 if(/\.xml$/i.test(file.name)){if(file.size>HEALTH_XML_LIMIT)throw Error('The XML exceeds the 250 MB preview limit.');return file.stream();}
 if(!/\.zip$/i.test(file.name))throw Error('Choose the Apple Health export.zip or export.xml file.');
 // Read the ZIP central directory and only the export.xml entry; skip routes, ECGs, other data.
 let tail=new Uint8Array(await file.slice(Math.max(0,file.size-65557)).arrayBuffer()),td=new DataView(tail.buffer),e=-1;
 for(let i=tail.length-22;i>=0;i--)if(td.getUint32(i,true)===0x06054b50&&i+22+td.getUint16(i+20,true)===tail.length){e=i;break;}
 if(e<0)throw Error('This ZIP format is not supported. Unzip with Files and choose export.xml.');
 let total=td.getUint16(e+10,true),size=td.getUint32(e+12,true),offset=td.getUint32(e+16,true);
 if(td.getUint16(e+4,true)||td.getUint16(e+6,true)||total===65535||size>16*1024*1024||offset+size>file.size)throw Error('Large or split ZIP not supported. Unzip with Files and choose export.xml.');
 let directory=new Uint8Array(await file.slice(offset,offset+size).arrayBuffer()),dv=new DataView(directory.buffer),idx=0,entry=null;
 for(let i=0;i<total&&idx+46<=directory.length;i++){
  if(dv.getUint32(idx,true)!==0x02014b50)throw Error('Invalid ZIP directory.');
  let nameLen=dv.getUint16(idx+28,true),extraLen=dv.getUint16(idx+30,true),commentLen=dv.getUint16(idx+32,true),next=idx+46+nameLen+extraLen+commentLen;
  if(next>directory.length)throw Error('Invalid ZIP directory.');
  let name=new TextDecoder().decode(directory.subarray(idx+46,idx+46+nameLen));
  if(/(?:^|\/)export\.xml$/i.test(name)) {entry={flags:dv.getUint16(idx+8,true),method:dv.getUint16(idx+10,true),packed:dv.getUint32(idx+20,true),unpacked:dv.getUint32(idx+24,true),local:dv.getUint32(idx+42,true)};break;}idx=next;
 }
 if(!entry)throw Error('No export.xml was found in this ZIP.');
 if((entry.flags&1)||entry.unpacked>HEALTH_XML_LIMIT||entry.local+30>file.size||entry.packed===0xffffffff)throw Error('Encrypted or large XML is unsupported. Preview limit: 250 MB XML.');
 let ld=new DataView(await file.slice(entry.local,entry.local+30).arrayBuffer());
 if(ld.getUint32(0,true)!==0x04034b50)throw Error('Invalid ZIP entry.');
 let pos=entry.local+30+ld.getUint16(26,true)+ld.getUint16(28,true);
 if(pos+entry.packed>file.size)throw Error('Incomplete ZIP entry.');
 let stream=file.slice(pos,pos+entry.packed).stream();if(entry.method===0)return stream;
 if(entry.method!==8)throw Error('Unzip the file in Files and choose export.xml.');
 try{return stream.pipeThrough(new DecompressionStream('deflate-raw'));}catch{throw Error('This browser cannot unzip export.zip. Unzip it in Files and select export.xml instead.');}
}
async function readAppleSleep(file,days=90,progress=()=>{},now=Date.now()){
 let stream=await healthXMLStream(file),reader=stream.getReader(),decoder=new TextDecoder(),carry='',bytes=0,samples=[],from=now-(days+2)*86400000,seenRoot=false,last=0;
 function consume(txt,final=false){
  let text=carry+txt;if(!seenRoot&&text.includes('<HealthData'))seenRoot=true;
  const regex=/<Record\b[^>]*>/g;let m;
  while((m=regex.exec(text))){let s=healthSample(m[0],from,now+5*60000);if(s)samples.push(s);}
  if(samples.length>1000000)throw Error('Too many sleep samples. Try a smaller export.');
  let start=text.lastIndexOf('<');carry=!final&&start>=0&&text.indexOf('>',start)<0?text.slice(start):text.slice(-8);
  if(carry.length>65536)throw Error('Unexpected XML record.');
 }
 try{for(;;){let {value,done}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>HEALTH_XML_LIMIT)throw Error('The XML exceeds the 250 MB preview limit.');consume(decoder.decode(value,{stream:true}));if(bytes-last>4*1024*1024){last=bytes;progress('Reading Health export · '+Math.round(bytes/1024/1024)+' MB processed…');}}consume(decoder.decode(),true);}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
 if(!seenRoot)throw Error('This does not look like an Apple Health export.');
 const cutoff=new Date(now);cutoff.setDate(cutoff.getDate()-days+1);const date=(d)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
 return dailyHealthSleep(samples).filter(r=>r.date>=date(cutoff)&&r.date<=date(new Date(now)));
}
if(typeof module!=='undefined')module.exports={healthTimestamp,healthSample,dailyHealthSleep,readAppleSleep};
