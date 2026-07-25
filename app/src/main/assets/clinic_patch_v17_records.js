(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V17_RECORDS_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V17_RECORDS_BOOTED__=true;

function installChartV17Records(){
  if(window.__LJW_CHART_V17_RECORDS_PATCHED__)return;
  const doc=document;
  const workspace=doc.querySelector('.workspace');
  const typedTag=doc.getElementById('ljwTypedRecordData');
  if(!workspace||!typedTag){setTimeout(installChartV17Records,120);return;}
  window.__LJW_CHART_V17_RECORDS_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV17RecordsStyle';
  style.textContent=`
.ljw-v9-record-layer,.ljw-v10-record-layer,.ljw-v11-record-layer,.ljw-typed-record-layer{display:none!important}
.ljw-v17-record-layer{position:absolute;left:0;right:0;top:9mm;bottom:0;z-index:58;pointer-events:none;overflow:hidden}
.ljw-v17-record-row{position:absolute;left:0;right:0;height:9mm;display:grid;grid-template-columns:12% 12% 52% 12% 12%;align-items:stretch;color:#172627;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:8.75pt;font-weight:800;line-height:1.08}
.ljw-v17-record-row>div{min-width:0;padding:0 .55mm;display:flex;align-items:center;justify-content:center;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ljw-v17-treatment{justify-content:flex-start!important;text-align:left!important;padding-left:1mm!important;white-space:normal!important;overflow:hidden!important;word-break:break-word!important}
.ljw-v17-location{position:relative!important;padding:0!important;display:grid!important;grid-template-columns:1fr 1fr!important;grid-template-rows:1fr 1fr!important;color:#087780;font-weight:900;overflow:visible!important}
.ljw-v17-location::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:.2mm;background:#72aeb3;transform:translateX(-50%);z-index:1}
.ljw-v17-location::after{content:"";position:absolute;top:50%;left:0;right:0;height:.2mm;background:#72aeb3;transform:translateY(-50%);z-index:1}
.ljw-v17-quadrant{position:relative;min-width:0;overflow:visible;z-index:2}
.ljw-v17-tooth{position:absolute;top:50%;transform:translate(-50%,-50%);font-size:7.8pt;font-weight:900;line-height:1;color:#087780;text-shadow:0 0 .25mm #fff,0 0 .25mm #fff}
.ljw-v17-fullarch{position:absolute;left:6%;right:6%;top:13%;bottom:13%;border:.48mm solid #087780;border-radius:50%;box-sizing:border-box;z-index:3;background:transparent}
@media print{.ljw-v17-record-layer{display:block!important}}
`;
  doc.head.appendChild(style);

  const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function readState(){
    try{
      const state=JSON.parse(typedTag.textContent||'{}')||{};
      return {version:Number(state.version)||4,entries:Array.isArray(state.entries)?state.entries:[]};
    }catch(_){return {version:4,entries:[]};}
  }
  function expandRange(start,end){
    if(!start||!end||start[0]!==end[0])return [start,end].filter(Boolean);
    const q=start[0],a=Number(start[1]),b=Number(end[1]),step=a<=b?1:-1,out=[];
    for(let n=a;;n+=step){out.push(q+String(n));if(n===b)break;}
    return out;
  }
  function extractTeeth(value){
    const text=String(value||'');
    const out=[];
    const token=/#?\s*([1-4][1-8])(?:\s*[-–~]\s*#?\s*([1-4][1-8]))?/g;
    let match;
    while((match=token.exec(text))){
      if(match[2])out.push(...expandRange(match[1],match[2]));else out.push(match[1]);
    }
    return [...new Set(out.filter(tooth=>/^[1-4][1-8]$/.test(tooth)))];
  }
  function isFullArch(entry,treatment){
    return entry?.fullArch===true||String(entry?.location||'').toUpperCase()==='FULL_ARCH'||/panorama|파노라마|full\s*mouth|전악|full\s*arch/i.test(treatment||'');
  }
  function stripLeadingTeeth(text){
    let value=clean(text);
    value=value.replace(/^(?:(?:#?\s*[1-4][1-8])(?:\s*[-–~,/·]\s*#?\s*[1-4][1-8])*)\s*[:;,.·-]*\s*/,'');
    return clean(value);
  }
  function normalizedEntry(entry){
    const rawTreatment=clean(entry?.treatment||'');
    const fullArch=isFullArch(entry,rawTreatment);
    const locationSource=entry?.location||(/#\s*[1-4][1-8]/.test(rawTreatment)?rawTreatment:'');
    const teeth=fullArch?[]:extractTeeth(locationSource);
    return {...entry,fullArch,teeth,treatment:stripLeadingTeeth(rawTreatment)};
  }
  function locationHtml(entry){
    if(entry.fullArch)return '<div class="ljw-v17-fullarch"></div>';
    const selected=new Set(entry.teeth||[]);
    const quadrant=(prefix,side)=>{
      const spans=[];
      for(let digit=1;digit<=8;digit++){
        const tooth=prefix+digit;
        if(!selected.has(tooth))continue;
        const x=side==='left'?((8-digit+.5)/8*100):((digit-.5)/8*100);
        spans.push(`<span class="ljw-v17-tooth" style="left:${x}%">${digit}</span>`);
      }
      return `<div class="ljw-v17-quadrant">${spans.join('')}</div>`;
    };
    return quadrant('1','left')+quadrant('2','right')+quadrant('4','left')+quadrant('3','right');
  }

  const measureCanvas=doc.createElement('canvas');
  const measureCtx=measureCanvas.getContext('2d');
  function treatmentWidth(){
    const record=doc.querySelector('.page[data-page="3"] .record')||doc.querySelector('.record');
    return Math.max(250,(record?.getBoundingClientRect?.().width||760)*.52-12);
  }
  function wrapTreatment(text){
    const raw=clean(text);if(!raw)return [''];
    const maxWidth=treatmentWidth();
    if(measureCtx)measureCtx.font='800 11.67px "Malgun Gothic", "Noto Sans KR", Arial, sans-serif';
    const words=raw.split(/\s+/),lines=[];let current='';
    const fits=value=>measureCtx?measureCtx.measureText(value).width<=maxWidth:value.length<=49;
    words.forEach(word=>{
      const trial=current?current+' '+word:word;
      if(!current||fits(trial)){current=trial;return;}
      lines.push(current);current=word;
      while(!fits(current)&&current.length>1){
        let cut=current.length-1;
        while(cut>1&&!fits(current.slice(0,cut)))cut--;
        lines.push(current.slice(0,cut));current=current.slice(cut);
      }
    });
    if(current)lines.push(current);
    return lines.length?lines:[''];
  }
  function packedRows(entries){
    const rows=[];let page=3,row=0,lastDate='';
    entries.map(normalizedEntry).forEach(entry=>{
      const entryDate=clean(entry.date||'');
      const showDate=entryDate&&entryDate!==lastDate?entryDate:'';
      if(entryDate)lastDate=entryDate;
      const lines=wrapTreatment(entry.treatment||'');
      lines.forEach((line,index)=>{
        if(row>=29){page++;row=0;}
        rows.push({...entry,page:String(page),row,date:index===0?showDate:'',teeth:index===0?entry.teeth:[],fullArch:index===0?entry.fullArch:false,treatment:line,nextTx:index===0?(entry.nextTx||''):'',charge:index===0?(entry.charge||''):'',continuation:index>0});
        row++;
      });
    });
    return rows;
  }
  function renderPage(pageId,rows){
    const page=doc.querySelector(`.page[data-page="${pageId}"]`);if(!page)return;
    const record=page.querySelector('.record');if(!record)return;
    let layer=record.querySelector(':scope > .ljw-v17-record-layer');
    if(!layer){layer=doc.createElement('div');layer.className='ljw-v17-record-layer';record.appendChild(layer);}
    layer.innerHTML=rows.filter(row=>String(row.page)===String(pageId)).map(row=>`<div class="ljw-v17-record-row" style="top:${row.row*9}mm"><div>${esc(row.date||'')}</div><div class="ljw-v17-location">${locationHtml(row)}</div><div class="ljw-v17-treatment">${esc(row.treatment||'')}</div><div>${esc(row.nextTx||'')}</div><div>${esc(row.charge||'')}</div></div>`).join('');
  }
  let lastSignature='';
  function renderAll(force=false){
    const state=readState();
    const signature=JSON.stringify(state.entries);
    if(!force&&signature===lastSignature)return;
    lastSignature=signature;
    const rows=packedRows(state.entries);
    const pages=new Set(['3','4',...rows.map(row=>String(row.page))]);
    pages.forEach(page=>renderPage(page,rows));
  }
  window.__LJW_RENDER_RECORDS_V17__=()=>renderAll(true);
  window.addEventListener('message',event=>{if(event.data?.type==='LJW_APPLY_CHART_RETURN')setTimeout(()=>renderAll(true),30);});
  new MutationObserver(()=>setTimeout(()=>renderAll(true),25)).observe(typedTag,{childList:true,subtree:true,characterData:true});
  new MutationObserver(records=>{if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches?.('.page')||node.querySelector?.('.page')))))setTimeout(()=>renderAll(true),50);}).observe(workspace,{childList:true,subtree:true});
  setInterval(()=>renderAll(false),650);
  renderAll(true);
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV17RecordsRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV17RecordsRuntime';
    script.textContent=`(${installChartV17Records.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('FDI 진료기록 표시 보정 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV17RecordsBound){
    frame.__ljwV17RecordsBound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,2250);
})();
