(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V11_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V11_BOOTED__=true;

function installChartV11(){
  if(window.__LJW_CHART_V11_PATCHED__)return;
  const doc=document;
  const dataTag=doc.getElementById('ljwTypedRecordData');
  const pageButtons=doc.getElementById('pageButtons');
  const saveButton=doc.getElementById('saveHtml');
  if(!dataTag||!pageButtons||!saveButton||typeof window.__LJW_INSERT_TODAY_DIRECT__!=='function'){
    setTimeout(installChartV11,100);return;
  }
  window.__LJW_CHART_V11_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV11Style';
  style.textContent=`
.ljw-v9-record-layer,.ljw-v10-record-layer,.ljw-typed-record-layer{display:none!important}
.ljw-v11-record-layer{position:absolute;left:0;right:0;top:9mm;bottom:0;z-index:46;pointer-events:none;overflow:hidden}
.ljw-v11-record-row{position:absolute;left:0;right:0;height:9mm;display:grid;grid-template-columns:12% 12% 52% 12% 12%;align-items:stretch;color:#172627;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:8.75pt;font-weight:800;line-height:1.08}
.ljw-v11-record-row>div{min-width:0;padding:0 .55mm;display:flex;align-items:center;justify-content:center;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ljw-v11-treatment{justify-content:flex-start!important;text-align:left!important;padding-left:1mm!important;white-space:normal!important;overflow:hidden!important;word-break:break-word!important}
.ljw-v11-location{position:relative!important;padding:0!important;display:grid!important;grid-template-columns:1fr 1fr!important;grid-template-rows:1fr 1fr!important;color:#087780;font-weight:900}
.ljw-v11-location::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:.18mm;background:#82b9bd;transform:translateX(-50%)}
.ljw-v11-location::after{content:"";position:absolute;top:50%;left:0;right:0;height:.18mm;background:#82b9bd;transform:translateY(-50%)}
.ljw-v11-q{position:relative;min-width:0;overflow:hidden}
.ljw-v11-tooth{position:absolute;top:50%;transform:translate(-50%,-50%);font-size:7.1pt;font-weight:900;line-height:1;color:#087780}
.ljw-v11-continuation .ljw-v11-date,.ljw-v11-continuation .ljw-v11-location{color:transparent}
@media print{.ljw-v11-record-layer{display:block!important}}
`;
  doc.head.appendChild(style);

  const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
  const clone=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function readState(){let parsed={};try{parsed=JSON.parse(dataTag.textContent||'{}')||{};}catch(_){}return {version:4,entries:Array.isArray(parsed.entries)?parsed.entries.map(entry=>({...entry,page:String(entry.page||'3'),row:Number(entry.row)||0})):[]};}
  function writeState(state){const saved={version:4,entries:state.entries};dataTag.textContent=JSON.stringify(saved).replace(/<\//g,'<\\/');window.__LJW_TYPED_RECORD_DATA__=clone(saved);}
  function extractTeeth(text){const out=[];for(const match of String(text||'').matchAll(/#\s*([1-4][1-8])/g))out.push(match[1]);return [...new Set(out)];}
  function stripTeeth(text){return clean(String(text||'').replace(/#\s*[1-4][1-8](?:\s*[,/·-]\s*#?\s*[1-4][1-8])*/g,' ').replace(/#\s*[1-4][1-8]/g,' '));}
  function material(text){if(/e\s*[-.]?\s*max|emax|이맥스/i.test(text))return 'E.max';if(/zirconia|지르코니아/i.test(text))return 'Zirconia';if(/all\s*[- ]?ceramic|올세라믹/i.test(text))return 'All-ceramic';if(/gold|골드/i.test(text))return 'Gold';if(/pfm/i.test(text))return 'PFM';if(/metal|메탈/i.test(text))return 'Metal';if(/hybrid|하이브리드/i.test(text))return 'Hybrid';if(/tescera|테세라/i.test(text))return 'Tescera';return '';}
  function kind(text){if(/root\s*coverage|루트\s*커버리지/i.test(text))return 'rootcoverage';if(/ctg|connective\s*tissue\s*graft|결합조직이식/i.test(text))return 'ctg';if(/curettage|소파술|치주소파/i.test(text))return 'curettage';if(/gingivectomy|치은절제/i.test(text))return 'gingivectomy';if(/endodontic|root\s*canal|endo|근관|신경치료/i.test(text))return 'endo';if(/implant|임플란트|fixture/i.test(text))return 'implant';if(/onlay|온레이/i.test(text))return 'onlay';if(/crown|크라운/i.test(text))return 'crown';if(/laminate|라미네이트/i.test(text))return 'laminate';if(/inlay|인레이/i.test(text))return 'inlay';if(/resin|레진/i.test(text))return 'resin';if(/extract|발치/i.test(text))return 'extraction';if(/bone graft|골이식|뼈이식/i.test(text))return 'bonegraft';if(/sinus|상악동/i.test(text))return 'sinus';if(/scaling|스케일링/i.test(text))return 'scaling';if(/whiten|미백/i.test(text))return 'whitening';if(/ortho|교정|clippy|damon|invisalign|인비절라인/i.test(text))return 'orthodontic';return 'generic';}
  function brand(text){if(/neo|네오/i.test(text))return 'NEO';return 'OSSTEM';}
  function anesthesiaZone(tooth){
    if(['13','12','11','21','22','23','33','32','31','41','42','43'].includes(tooth))return 'infiltration';
    if(['14','15','16','17','18','24','25','26','27','28'].includes(tooth))return 'superior';
    if(['34','35','36','37','38','44','45','46','47','48'].includes(tooth))return 'inferior';
    return 'none';
  }
  function needsAnesthesia(proc){return ['crown','onlay','implant','laminate','ctg','rootcoverage','curettage','gingivectomy','endo'].includes(proc);}
  function anesthesiaText(zone){if(zone==='infiltration')return 'Infiltration anesthesia with 1:100,000 lidocaine.';if(zone==='superior')return 'Superior alveolar nerve block anesthesia with 1:100,000 lidocaine.';if(zone==='inferior')return 'Inferior alveolar nerve block anesthesia with 1:100,000 lidocaine.';return '';}
  function procedureText(group){const teeth=group.teeth.map(tooth=>'#'+tooth).join(',');const prefix=teeth?teeth+' ':'';const mat=group.material?group.material+' ':'';let tx='';switch(group.kind){case 'crown':tx=`${prefix}${mat}crown prep and impression.`;break;case 'onlay':tx=`${prefix}${mat}onlay prep and impression.`;break;case 'implant':tx=`${prefix}implantation with ${group.brand} fixture.`;break;case 'laminate':tx=`${prefix}laminate prep and impression.`;break;case 'ctg':tx=`${prefix}connective tissue graft.`;break;case 'rootcoverage':tx=`${prefix}root coverage procedure.`;break;case 'curettage':tx=`${prefix}periodontal curettage.`;break;case 'gingivectomy':tx=`${prefix}gingivectomy.`;break;case 'endo':tx=`${prefix}endodontic treatment.`;break;case 'inlay':tx=`${prefix}${mat}inlay prep and impression.`;break;case 'resin':tx=`${prefix}resin restoration.`;break;case 'extraction':tx=`${prefix}extraction.`;break;case 'bonegraft':tx=`${prefix}bone graft with bone substitute.`;break;case 'sinus':tx=`${prefix}sinus elevation and bone graft.`;break;case 'scaling':tx='Scaling and oral hygiene instruction.';break;case 'whitening':tx='Professional tooth whitening.';break;case 'orthodontic':tx='Orthodontic treatment initiated.';break;default:tx=`${prefix}${group.label||'Treatment performed.'}`.trim();if(!/[.!?]$/.test(tx))tx+='.';}
    const anesthesia=needsAnesthesia(group.kind)?anesthesiaText(group.zone):'';return anesthesia?tx+' '+anesthesia:tx;
  }
  function buildGroups(items){const map=new Map();(items||[]).forEach(item=>{const raw=clean(item?.item||item?.label||item?.text||item||'');if(!raw)return;const proc=kind(raw),mat=material(raw),br=brand(raw),label=stripTeeth(raw),teeth=extractTeeth(raw);if(teeth.length){teeth.forEach(tooth=>{const zone=anesthesiaZone(tooth);const key=[proc,mat,br,zone,label.replace(/\d[\d,]*\s*(?:원|만원)?/g,'')].join('|').toLowerCase();if(!map.has(key))map.set(key,{kind:proc,material:mat,brand:br,zone,label,teeth:[]});map.get(key).teeth.push(tooth);});}else{const key=[proc,mat,br,'none',label].join('|').toLowerCase();if(!map.has(key))map.set(key,{kind:proc,material:mat,brand:br,zone:'none',label,teeth:[]});}});return [...map.values()].map(group=>({...group,teeth:[...new Set(group.teeth)],location:group.teeth.map(tooth=>'#'+tooth).join(','),treatment:procedureText(group)}));}

  function locationHtml(value){const selected=new Set(extractTeeth(value));const quadrant=(prefix,side)=>{const spans=[];for(let digit=1;digit<=8;digit++){const tooth=prefix+digit;if(!selected.has(tooth))continue;const x=side==='left'?((8-digit+.5)/8*100):((digit-.5)/8*100);spans.push(`<span class="ljw-v11-tooth" style="left:${x}%">${digit}</span>`);}return `<div class="ljw-v11-q">${spans.join('')}</div>`;};return quadrant('1','left')+quadrant('2','right')+quadrant('4','left')+quadrant('3','right');}
  const measureCanvas=doc.createElement('canvas'),measureCtx=measureCanvas.getContext('2d');
  function treatmentWidth(){const record=doc.querySelector('.page[data-page="3"] .record')||doc.querySelector('.record');return Math.max(250,(record?.getBoundingClientRect?.().width||760)*.52-12);}
  function wrapTreatment(text){const raw=clean(text);if(!raw)return [''];const maxWidth=treatmentWidth();if(measureCtx)measureCtx.font='800 11.67px "Malgun Gothic", Arial, sans-serif';const words=raw.split(/\s+/),lines=[];let current='';const fits=value=>measureCtx?measureCtx.measureText(value).width<=maxWidth:value.length<=49;words.forEach(word=>{const trial=current?current+' '+word:word;if(!current||fits(trial)){current=trial;return;}lines.push(current);current=word;});if(current)lines.push(current);return lines;}
  function packedRows(entries){const rows=[];let page=3,row=0;entries.forEach(entry=>{wrapTreatment(entry.treatment||'').forEach((line,index)=>{if(row>=29){page++;row=0;}rows.push({...entry,page:String(page),row,date:index===0?entry.date:'',location:index===0?entry.location:'',treatment:line,continuation:index>0});row++;});});return rows;}
  function renderPage(pageId,rows){const page=doc.querySelector(`.page[data-page="${pageId}"]`);if(!page)return;const record=page.querySelector('.record');if(!record)return;let layer=record.querySelector(':scope > .ljw-v11-record-layer');if(!layer){layer=doc.createElement('div');layer.className='ljw-v11-record-layer';record.appendChild(layer);}layer.innerHTML=rows.filter(entry=>String(entry.page)===String(pageId)).map(entry=>`<div class="ljw-v11-record-row ${entry.continuation?'ljw-v11-continuation':''}" style="top:${entry.row*9}mm"><div class="ljw-v11-date">${esc(entry.date||'')}</div><div class="ljw-v11-location">${entry.location?locationHtml(entry.location):''}</div><div class="ljw-v11-treatment">${esc(entry.treatment||'')}</div><div>${esc(entry.nextTx||'')}</div><div>${esc(entry.charge||'')}</div></div>`).join('');}
  function renderAll(){const state=readState(),rows=packedRows(state.entries);new Set(['3','4',...rows.map(row=>row.page)]).forEach(page=>renderPage(page,rows));writeState(state);return rows;}
  function today(){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}.${p(d.getMonth()+1)}.${p(d.getDate())}`;}

  const oldInsert=window.__LJW_INSERT_TODAY_DIRECT__;
  window.__LJW_INSERT_TODAY_DIRECT__=async function(items){
    const before=readState(),beforeIds=new Set(before.entries.map(entry=>entry.id));
    const legacyResult=await oldInsert(items);
    const after=readState();
    const untouched=after.entries.filter(entry=>beforeIds.has(entry.id));
    const groups=buildGroups(items);
    const selectionId='today-v11-'+Date.now();
    groups.forEach((group,index)=>untouched.push({id:selectionId+'-'+index,selectionId,page:'3',row:0,date:today(),location:group.location,treatment:group.treatment,nextTx:'',charge:'',createdAt:new Date().toISOString()}));
    writeState({version:4,entries:untouched});
    const rows=renderAll();
    const first=rows.find(row=>String(row.id||'').startsWith(selectionId));if(first)pageButtons.querySelector(`[data-page="${first.page}"]`)?.click();
    const status=doc.getElementById('status');if(status)status.textContent=`오늘 치료 ${groups.length}개 차팅 완료`;
    setTimeout(()=>saveButton.click(),400);
    return {...legacyResult,count:groups.length,page:first?.page||'3',message:'FDI 위치와 마취 방법을 적용해 오늘 치료를 진료기록에 입력했습니다.'};
  };
  window.addEventListener('message',event=>{if(event.data?.type==='LJW_APPLY_CHART_RETURN')setTimeout(renderAll,120);});
  renderAll();
}

function inject(frame){try{const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV11Runtime'))return;const script=doc.createElement('script');script.id='ljwChartV11Runtime';script.textContent=`(${installChartV11.toString()})();`;doc.documentElement.appendChild(script);}catch(error){console.warn('FDI 방향 및 마취 자동차팅 적용 실패',error);}}
function bind(){const frame=document.getElementById('chartFrame');if(frame&&!frame.__ljwV11Bound){frame.__ljwV11Bound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,820);
})();
