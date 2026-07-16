(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V10_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V10_BOOTED__=true;

function installChartV10(){
  if(window.__LJW_CHART_V10_PATCHED__)return;
  const doc=document;
  const pageButtons=doc.getElementById('pageButtons');
  const saveButton=doc.getElementById('saveHtml');
  const workspace=doc.querySelector('.workspace');
  const dataTag=doc.getElementById('ljwTypedRecordData');
  if(!pageButtons||!saveButton||!workspace||!dataTag||typeof window.__LJW_INSERT_TODAY_DIRECT__!=='function'){
    setTimeout(installChartV10,90);return;
  }
  window.__LJW_CHART_V10_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV10Style';
  style.textContent=`
.ljw-v9-record-layer,.ljw-typed-record-layer{display:none!important}
.ljw-v10-record-layer{position:absolute;left:0;right:0;top:9mm;bottom:0;z-index:44;pointer-events:none;overflow:hidden}
.ljw-v10-record-row{position:absolute;left:0;right:0;height:9mm;display:grid;grid-template-columns:12% 12% 52% 12% 12%;align-items:stretch;color:#172627;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:8.75pt;font-weight:800;line-height:1.08}
.ljw-v10-record-row>div{min-width:0;padding:0 .55mm;display:flex;align-items:center;justify-content:center;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ljw-v10-record-row .ljw-v10-treatment{justify-content:flex-start;text-align:left;padding-left:1mm;white-space:normal;overflow:hidden;word-break:break-word}
.ljw-v10-location{padding:0!important;display:grid!important;grid-template-columns:1fr 1fr!important;grid-template-rows:1fr 1fr!important;position:relative;font-size:9.4pt;font-weight:900;color:#087780;line-height:1}
.ljw-v10-location::before{content:"";position:absolute;left:50%;top:0;bottom:0;width:.18mm;background:#82b9bd;transform:translateX(-50%)}
.ljw-v10-location::after{content:"";position:absolute;top:50%;left:0;right:0;height:.18mm;background:#82b9bd;transform:translateY(-50%)}
.ljw-v10-q{display:flex;align-items:center;justify-content:center;min-width:0;overflow:hidden;white-space:nowrap;letter-spacing:-.2px}
.ljw-v10-continuation .ljw-v10-date,.ljw-v10-continuation .ljw-v10-location{color:transparent}
@media print{.ljw-v10-record-layer{display:block!important}}
`;
  doc.head.appendChild(style);

  const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
  const clone=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function readState(){
    let parsed={};try{parsed=JSON.parse(dataTag.textContent||'{}')||{};}catch(_){}
    return {version:3,entries:Array.isArray(parsed.entries)?parsed.entries.map(entry=>({...entry,page:String(entry.page||'3'),row:Number(entry.row)||0})):[]};
  }
  function writeState(state){
    const cleanState={version:3,entries:state.entries.map(entry=>({...entry,page:String(entry.page||'3'),row:Number(entry.row)||0}))};
    dataTag.textContent=JSON.stringify(cleanState).replace(/<\//g,'<\\/');
    window.__LJW_TYPED_RECORD_DATA__=clone(cleanState);
  }
  function toothNumbers(value){
    const found=[];
    for(const match of String(value||'').matchAll(/#\s*([1-4][1-8])/g))found.push(match[1]);
    if(!found.length){
      const grouped=String(value||'').match(/(?:^|\s)([1-4][1-8](?:\s*[,/·-]\s*[1-4][1-8])+)/g)||[];
      grouped.forEach(group=>{for(const m of group.matchAll(/[1-4][1-8]/g))found.push(m[0]);});
    }
    return [...new Set(found)];
  }
  function quadrantData(value){
    const q={q1:[],q2:[],q3:[],q4:[]};
    toothNumbers(value).forEach(tooth=>{
      const quadrant=tooth[0],digit=tooth[1];
      if(quadrant==='1')q.q1.push(digit);
      else if(quadrant==='2')q.q2.push(digit);
      else if(quadrant==='3')q.q3.push(digit);
      else if(quadrant==='4')q.q4.push(digit);
    });
    Object.keys(q).forEach(key=>q[key]=[...new Set(q[key])].sort((a,b)=>Number(a)-Number(b)));
    return q;
  }
  function locationHtml(value){
    const q=quadrantData(value);
    return `<div class="ljw-v10-q">${esc(q.q1.join(','))}</div><div class="ljw-v10-q">${esc(q.q2.join(','))}</div><div class="ljw-v10-q">${esc(q.q4.join(','))}</div><div class="ljw-v10-q">${esc(q.q3.join(','))}</div>`;
  }
  function treatmentWidth(){
    const record=doc.querySelector('.page[data-page="3"] .record')||doc.querySelector('.record');
    const width=record?.getBoundingClientRect?.().width||760;
    return Math.max(250,width*.52-12);
  }
  const measureCanvas=doc.createElement('canvas');
  const measureCtx=measureCanvas.getContext('2d');
  function wrapTreatment(text){
    const raw=clean(text);if(!raw)return [''];
    const maxWidth=treatmentWidth();
    if(measureCtx)measureCtx.font='800 11.67px "Malgun Gothic", "Noto Sans KR", Arial, sans-serif';
    const tokens=raw.split(/\s+/);
    const lines=[];let current='';
    const fits=value=>measureCtx?measureCtx.measureText(value).width<=maxWidth:value.length<=49;
    tokens.forEach(token=>{
      const trial=current?current+' '+token:token;
      if(!current||fits(trial)){current=trial;return;}
      lines.push(current);current=token;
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
    const procedures=[];
    entries.forEach((entry,index)=>{
      const treatment=clean(entry.treatment||'');
      const lines=wrapTreatment(treatment);
      procedures.push({entry,index,lines});
    });
    const rows=[];let page=3,row=0;
    procedures.forEach(({entry,lines})=>{
      lines.forEach((line,lineIndex)=>{
        if(row>=29){page++;row=0;}
        rows.push({
          ...entry,
          page:String(page),row,
          date:lineIndex===0?entry.date:'',
          location:lineIndex===0?entry.location:'',
          treatment:line,
          continuation:lineIndex>0
        });
        row++;
      });
    });
    return rows;
  }
  function renderPage(pageId,rows){
    const page=doc.querySelector(`.page[data-page="${pageId}"]`);if(!page)return;
    const record=page.querySelector('.record');if(!record)return;
    let layer=record.querySelector(':scope > .ljw-v10-record-layer');
    if(!layer){layer=doc.createElement('div');layer.className='ljw-v10-record-layer';record.appendChild(layer);}
    const pageRows=rows.filter(entry=>String(entry.page)===String(pageId));
    layer.innerHTML=pageRows.map(entry=>`<div class="ljw-v10-record-row ${entry.continuation?'ljw-v10-continuation':''}" style="top:${entry.row*9}mm"><div class="ljw-v10-date">${esc(entry.date||'')}</div><div class="ljw-v10-location">${entry.location?locationHtml(entry.location):''}</div><div class="ljw-v10-treatment">${esc(entry.treatment||'')}</div><div>${esc(entry.nextTx||'')}</div><div>${esc(entry.charge||'')}</div></div>`).join('');
  }
  function renderAll(){
    const state=readState();
    const rows=packedRows(state.entries);
    const pages=new Set(['3','4',...rows.map(row=>String(row.page))]);
    pages.forEach(pageId=>renderPage(pageId,rows));
    writeState(state);
    return rows;
  }
  async function ensurePage(pageId){
    pageId=Number(pageId);if(pageId<=4||doc.querySelector(`.page[data-page="${pageId}"]`))return true;
    for(let target=5;target<=pageId;target++){
      if(doc.querySelector(`.page[data-page="${target}"]`))continue;
      const previous=target-1;
      const previousButton=pageButtons.querySelector(`[data-page="${previous}"]`);previousButton?.click();
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const canvas=doc.querySelector(`.page[data-page="${previous}"] canvas.ink-layer`);if(!canvas)return false;
      const r=canvas.getBoundingClientRect();
      try{
        if(previous===4){
          canvas.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'pen',pointerId:901,clientX:r.left+r.width*.5,clientY:r.bottom-1}));
        }else{
          const id=900+target;
          canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerType:'pen',pointerId:id,clientX:r.left+r.width*.5,clientY:r.bottom-2,pressure:.5}));
          canvas.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'pen',pointerId:id,clientX:r.left+r.width*.5,clientY:r.bottom-1,pressure:.5}));
          await new Promise(resolve=>setTimeout(resolve,60));
          doc.getElementById('undo')?.click();
        }
      }catch(_){}
      await new Promise(resolve=>setTimeout(resolve,120));
      if(!doc.querySelector(`.page[data-page="${target}"]`))return false;
    }
    return true;
  }
  const oldInsert=window.__LJW_INSERT_TODAY_DIRECT__;
  window.__LJW_INSERT_TODAY_DIRECT__=async function(items){
    const before=readState();
    const priorCount=before.entries.length;
    const result=await oldInsert(items);
    const after=readState();
    const added=after.entries.slice(priorCount);
    if(!added.length)return result;
    let tempRows=packedRows(after.entries);
    const highestPage=Math.max(4,...tempRows.map(row=>Number(row.page)||4));
    if(highestPage>4)await ensurePage(highestPage);
    tempRows=renderAll();
    const firstAddedIds=new Set(added.map(entry=>entry.id));
    const firstRow=tempRows.find(row=>firstAddedIds.has(row.id));
    if(firstRow){pageButtons.querySelector(`[data-page="${firstRow.page}"]`)?.click();}
    const status=doc.getElementById('status');if(status)status.textContent=`오늘 치료 ${added.length}개 차팅 완료`;
    setTimeout(()=>saveButton.click(),400);
    return {...result,page:firstRow?.page||result?.page,message:`오늘 치료 내용을 FDI 치식 위치에 표시하고 진료기록에 입력했습니다.`};
  };

  window.addEventListener('message',event=>{
    if(event.data?.type==='LJW_APPLY_CHART_RETURN')setTimeout(renderAll,120);
  });
  new MutationObserver(records=>{
    if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches?.('.page')||node.querySelector?.('.page')))))setTimeout(renderAll,80);
  }).observe(workspace,{childList:true,subtree:true});
  renderAll();
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV10Runtime'))return;
    const script=doc.createElement('script');script.id='ljwChartV10Runtime';script.textContent=`(${installChartV10.toString()})();`;doc.documentElement.appendChild(script);
  }catch(error){console.warn('FDI 위치표시 및 줄바꿈 기능 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV10Bound){frame.__ljwV10Bound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,700);
})();
