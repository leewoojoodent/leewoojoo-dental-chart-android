(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V6_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V6_BOOTED__=true;

const nativeAdd=(type,listener,options)=>EventTarget.prototype.addEventListener.call(window,type,listener,options);
const clone=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
const getChartFrame=()=>document.getElementById('chartFrame');
const getEstimateFrame=()=>document.getElementById('estimateFrame');
function attachTypedRecords(payload){
  if(!payload||typeof payload!=='object')return;
  try{
    const typed=clone(getChartFrame()?.contentWindow?.__LJW_TYPED_RECORD_DATA__||null);
    if(typed)payload.chartState={...(payload.chartState||{}),typedRecords:typed};
  }catch(_){}
}
nativeAdd('message',event=>{
  const d=event.data||{};
  if(d.type==='LJW_OPEN_ESTIMATE'&&d.payload)attachTypedRecords(d.payload);
  if(d.type==='LJW_RETURN_CHART'&&d.payload)attachTypedRecords(d.payload);
  if(d.type==='LJW_BUILD_PATIENT_HTML'&&d.payload?.chartReturnPayload)attachTypedRecords(d.payload.chartReturnPayload);
  if(d.type==='LJW_TODAY_TREATMENT_SELECTED'&&d.payload){
    getChartFrame()?.contentWindow?.postMessage({type:'LJW_INSERT_TODAY_TREATMENT',payload:d.payload},'*');
  }
  if(d.type==='LJW_TODAY_TREATMENT_INSERTED'){
    getEstimateFrame()?.contentWindow?.postMessage(d,'*');
  }
},true);

function installChartV6(){
  if(window.__LJW_CHART_V6_PATCHED__)return;
  const doc=document;
  const eraser=doc.getElementById('eraser');
  const penSize=doc.getElementById('penSize');
  const pageButtons=doc.getElementById('pageButtons');
  const saveButton=doc.getElementById('saveHtml');
  if(!eraser||!penSize||!pageButtons||!saveButton){setTimeout(installChartV6,80);return;}
  window.__LJW_CHART_V6_PATCHED__=true;

  /* 현재 지우개 크기에서 다시 2배: 원래 펜 굵기의 6배 */
  const baseWidths=[1.3,2.1,3.5];
  function syncEraserSize(){
    const selected=Math.max(0,penSize.selectedIndex);
    const factor=eraser.classList.contains('active')?6:1;
    [...penSize.options].forEach((option,index)=>{option.value=String(baseWidths[index]*factor);});
    penSize.selectedIndex=Math.min(selected,penSize.options.length-1);
    penSize.dispatchEvent(new Event('change',{bubbles:true}));
  }
  eraser.addEventListener('click',()=>setTimeout(syncEraserSize,40));
  doc.querySelectorAll('.color').forEach(button=>button.addEventListener('click',()=>setTimeout(syncEraserSize,40)));
  if(eraser.classList.contains('active'))setTimeout(syncEraserSize,40);

  const style=doc.createElement('style');
  style.id='ljwChartV6Style';
  style.textContent=`
.ljw-typed-record-layer{position:absolute;left:0;right:0;top:9mm;bottom:0;z-index:40;pointer-events:none;overflow:hidden}
.ljw-typed-record-row{position:absolute;left:0;right:0;height:9mm;display:grid;grid-template-columns:12% 12% 52% 12% 12%;align-items:center;color:#172627;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:6.25pt;font-weight:800;line-height:1.12}
.ljw-typed-record-row>div{min-width:0;padding:0 .8mm;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:center}
.ljw-typed-record-row .ljw-typed-treatment{text-align:left;padding-left:1.2mm}
.ljw-typed-record-row .ljw-typed-location{font-weight:900;color:#087780}
@media print{.ljw-typed-record-layer{display:block!important}}
`;
  doc.head.appendChild(style);

  let tag=doc.getElementById('ljwTypedRecordData');
  if(!tag){tag=doc.createElement('script');tag.id='ljwTypedRecordData';tag.type='application/json';tag.textContent='{}';doc.body.appendChild(tag);}
  function initialData(){
    let direct={};try{direct=JSON.parse(tag.textContent||'{}')||{};}catch(_){}
    let transfer={};try{transfer=JSON.parse(window.name||'{}')?.chartState?.typedRecords||{};}catch(_){}
    let embedded={};try{embedded=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}')?.typedRecords||{};}catch(_){}
    const source=Object.keys(direct).length?direct:(Object.keys(transfer).length?transfer:embedded);
    return {version:1,entries:Array.isArray(source.entries)?source.entries.map(entry=>({...entry,page:String(entry.page||'3'),row:Number(entry.row)||0})):[]};
  }
  const typed=initialData();
  window.__LJW_TYPED_RECORD_DATA__=clone(typed);
  const rowsPerPage=29;

  function saveTyped(){
    const clean={version:1,entries:typed.entries.map(entry=>({...entry,page:String(entry.page),row:Number(entry.row)}))};
    tag.textContent=JSON.stringify(clean).replace(/<\//g,'<\\/');
    window.__LJW_TYPED_RECORD_DATA__=clone(clean);
  }
  function esc(value){return String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
  function renderPage(pageId){
    const page=doc.querySelector(`.page[data-page="${pageId}"]`);if(!page)return;
    const record=page.querySelector('.record');if(!record)return;
    let layer=record.querySelector(':scope > .ljw-typed-record-layer');
    if(!layer){layer=doc.createElement('div');layer.className='ljw-typed-record-layer';record.appendChild(layer);}
    const entries=typed.entries.filter(entry=>String(entry.page)===String(pageId)).sort((a,b)=>a.row-b.row);
    layer.innerHTML=entries.map(entry=>`<div class="ljw-typed-record-row" style="top:${Math.max(0,entry.row)*9}mm"><div>${esc(entry.date)}</div><div class="ljw-typed-location">${esc(entry.location)}</div><div class="ljw-typed-treatment">${esc(entry.treatment)}</div><div>${esc(entry.nextTx||'')}</div><div>${esc(entry.charge||'')}</div></div>`).join('');
  }
  function renderAll(){
    const pages=new Set(typed.entries.map(entry=>String(entry.page)));
    pages.add('3');pages.add('4');
    pages.forEach(renderPage);
    saveTyped();
  }
  new MutationObserver(records=>{
    let changed=false;
    records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1&&(node.matches?.('.page')||node.querySelector?.('.page')))changed=true;}));
    if(changed)setTimeout(renderAll,50);
  }).observe(doc.querySelector('.workspace')||doc.body,{childList:true,subtree:true});

  const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  async function activatePage(pageId){
    const button=pageButtons.querySelector(`[data-page="${pageId}"]`);
    if(button){button.click();await nextFrame();}
  }
  function rowHasTyped(pageId,row){return typed.entries.some(entry=>String(entry.page)===String(pageId)&&Number(entry.row)===Number(row));}
  function rowHasInk(pageId,row){
    try{
      const page=doc.querySelector(`.page[data-page="${pageId}"]`);
      const canvas=page?.querySelector('canvas.ink-layer');
      const body=page?.querySelector('.record-body');
      if(!canvas||!body||!canvas.width||!canvas.height)return false;
      const cr=canvas.getBoundingClientRect(),br=body.getBoundingClientRect();
      if(!cr.width||!cr.height||!br.width||!br.height)return false;
      const sx=canvas.width/cr.width,sy=canvas.height/cr.height;
      const rowH=br.height/rowsPerPage;
      const x0=Math.max(0,Math.floor((br.left-cr.left)*sx));
      const y0=Math.max(0,Math.floor((br.top-cr.top+row*rowH)*sy));
      const width=Math.max(1,Math.min(canvas.width-x0,Math.floor(br.width*sx)));
      const height=Math.max(1,Math.min(canvas.height-y0,Math.floor(rowH*sy)));
      const data=canvas.getContext('2d').getImageData(x0,y0,width,height).data;
      let hits=0;
      for(let i=3;i<data.length;i+=32){if(data[i]>18&&++hits>5)return true;}
    }catch(_){}
    return false;
  }
  function pageIds(){
    return [...doc.querySelectorAll('.page[data-page]')].map(page=>Number(page.dataset.page)).filter(id=>id>=3).sort((a,b)=>a-b).map(String);
  }
  async function ensurePageFive(){
    if(doc.querySelector('.page[data-page="5"]'))return true;
    await activatePage('4');
    const canvas=doc.querySelector('.page[data-page="4"] canvas.ink-layer');
    if(!canvas)return false;
    const r=canvas.getBoundingClientRect();
    try{canvas.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerType:'pen',clientX:r.left+r.width*.5,clientY:r.bottom-1,pointerId:777}));}catch(_){}
    await nextFrame();
    return !!doc.querySelector('.page[data-page="5"]');
  }
  async function availableSlots(count){
    const slots=[];
    let ids=pageIds();
    for(const pageId of ids){
      await activatePage(pageId);
      for(let row=0;row<rowsPerPage&&slots.length<count;row++){
        if(!rowHasTyped(pageId,row)&&!rowHasInk(pageId,row))slots.push({page:pageId,row});
      }
      if(slots.length>=count)break;
    }
    if(slots.length<count&&!ids.includes('5')&&await ensurePageFive()){
      ids=pageIds();
      const pageId='5';
      await activatePage(pageId);
      for(let row=0;row<rowsPerPage&&slots.length<count;row++){
        if(!rowHasTyped(pageId,row)&&!rowHasInk(pageId,row))slots.push({page:pageId,row});
      }
    }
    return slots;
  }
  function localDate(value){
    const date=value?new Date(value):new Date();
    if(Number.isNaN(date.getTime()))return '';
    const p=n=>String(n).padStart(2,'0');
    return `${date.getFullYear()}.${p(date.getMonth()+1)}.${p(date.getDate())}`;
  }
  function entryFromItem(item,slot,dateText,index,selectionId){
    const raw=String(item?.item||'').replace(/\s+/g,' ').trim();
    const locations=[...raw.matchAll(/#\s*([1-4][1-8])/g)].map(match=>'#'+match[1]);
    let treatment=raw.replace(/#\s*[1-4][1-8]/g,'').replace(/\s*\+\s*/g,' + ').replace(/\s+/g,' ').trim();
    if(!treatment)treatment=raw;
    const qty=String(item?.qty||'').trim();
    if(qty&&qty!=='1'&&qty!=='-')treatment+=` ×${qty}`;
    return {id:`${selectionId}-${index}`,page:String(slot.page),row:Number(slot.row),date:dateText,location:[...new Set(locations)].join(','),treatment,nextTx:'',charge:'',createdAt:new Date().toISOString()};
  }
  async function insertToday(payload){
    const items=Array.isArray(payload?.items)?payload.items:[];
    if(!items.length)return {ok:false,message:'오늘 치료로 선택된 항목이 없습니다.'};
    const selectionId=String(payload.selectionId||Date.now());
    if(typed.entries.some(entry=>String(entry.selectionId||'')===selectionId))return {ok:true,message:'이미 차트에 입력된 오늘 치료입니다.'};
    const slots=await availableSlots(items.length);
    if(slots.length<items.length)return {ok:false,message:'진료기록 빈 줄이 부족합니다. 추가기록 페이지를 확인해 주세요.'};
    const dateText=localDate(payload.date||new Date().toISOString());
    items.forEach((item,index)=>{
      const entry=entryFromItem(item,slots[index],dateText,index,selectionId);
      entry.selectionId=selectionId;
      typed.entries.push(entry);
    });
    renderAll();
    const first=typed.entries.find(entry=>entry.selectionId===selectionId);
    if(first){await activatePage(first.page);renderPage(first.page);}
    const status=doc.getElementById('status');if(status)status.textContent='오늘 시작 치료를 진료기록에 자동 입력했습니다.';
    setTimeout(()=>saveButton.click(),450);
    return {ok:true,message:`오늘 치료 ${items.length}개 항목을 차트에 입력하고 자동 저장했습니다.`,page:first?.page||'3'};
  }

  window.addEventListener('message',event=>{
    const d=event.data||{};
    if(d.type==='LJW_INSERT_TODAY_TREATMENT'&&d.payload){
      insertToday(d.payload).then(result=>{
        try{window.parent?.postMessage({type:'LJW_TODAY_TREATMENT_INSERTED',requestId:d.payload.requestId||'',result},'*');}catch(_){}
      }).catch(error=>{
        try{window.parent?.postMessage({type:'LJW_TODAY_TREATMENT_INSERTED',requestId:d.payload.requestId||'',result:{ok:false,message:error?.message||'차트 자동 입력 실패'}},'*');}catch(_){}
      });
      return;
    }
    if(d.type==='LJW_APPLY_CHART_RETURN'){
      const returned=d.payload?.chartState?.typedRecords;
      if(returned&&Array.isArray(returned.entries)){
        typed.entries.splice(0,typed.entries.length,...returned.entries.map(entry=>({...entry,page:String(entry.page||'3'),row:Number(entry.row)||0})));
        renderAll();
      }
    }
  });
  doc.getElementById('newChart')?.addEventListener('click',()=>setTimeout(()=>{
    const empty=!(doc.getElementById('chartPatientName')?.value||'').trim()&&!(doc.getElementById('chartResidentNumber')?.value||'').trim();
    if(empty){typed.entries.splice(0,typed.entries.length);renderAll();}
  },120));
  renderAll();
}

function installEstimateV6(parentWindow){
  if(window.__LJW_ESTIMATE_V6_PATCHED__)return;
  const confirmBtn=document.querySelector('.treatmentConfirmBtn');
  if(!confirmBtn||typeof window.printEstimate!=='function'||!window.__LJW_AUTO_SAVE_PATCHED__){setTimeout(()=>installEstimateV6(parentWindow),90);return;}
  window.__LJW_ESTIMATE_V6_PATCHED__=true;

  const style=document.createElement('style');
  style.id='ljwTodayTreatmentStyle';
  style.textContent=`
.ljw-today-backdrop{position:fixed;inset:0;z-index:7600;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(12,30,34,.78);color-scheme:light;forced-color-adjust:none}.ljw-today-backdrop.open{display:flex}
.ljw-today-card{width:min(900px,100%);max-height:min(88dvh,860px);display:flex;flex-direction:column;overflow:hidden;background:#fff;color:#203638;border:2px solid #087f86;border-radius:20px;box-shadow:0 28px 90px rgba(0,0,0,.4)}
.ljw-today-head{padding:22px 24px 16px;border-bottom:1px solid #dce7e7}.ljw-today-head h2{margin:0;color:#087f86;font-size:27px}.ljw-today-head p{margin:8px 0 0;color:#647477;font-size:16px;font-weight:700;line-height:1.45}
.ljw-today-body{padding:18px 22px;overflow:auto}.ljw-today-question{display:flex;align-items:center;justify-content:center;min-height:170px;font-size:29px;font-weight:900;text-align:center;color:#243638}
.ljw-today-list{display:grid;gap:10px}.ljw-today-item{display:grid;grid-template-columns:30px 1fr;gap:12px;align-items:start;padding:14px 16px;border:1px solid #bfd2d4;border-radius:13px;background:#f9fcfc;cursor:pointer}.ljw-today-item:has(input:checked){border-color:#087f86;background:#eaf7f7}.ljw-today-item input{width:25px;height:25px;margin:1px 0 0;accent-color:#087f86}.ljw-today-item b{display:block;font-size:17px;line-height:1.3}.ljw-today-item small{display:block;margin-top:4px;color:#6a797b;font-size:13px;font-weight:700}
.ljw-today-actions{display:grid;grid-template-columns:1fr 1fr;gap:11px;padding:16px 20px 20px;border-top:1px solid #dce7e7;background:#fff}.ljw-today-actions.three{grid-template-columns:.8fr 1fr 1.35fr}.ljw-today-actions button{min-height:60px;border:0;border-radius:13px;font-size:19px;font-weight:900;cursor:pointer}.ljw-today-no,.ljw-today-back{background:#edf3f3;color:#425456}.ljw-today-yes,.ljw-today-apply{background:#087f86;color:#fff}.ljw-today-all{background:#fff4dc;color:#6f4b00;border:1px solid #e3c477!important}.ljw-today-apply:disabled{opacity:.45;cursor:default}
@media(max-width:700px){.ljw-today-backdrop{padding:0}.ljw-today-card{width:100%;height:100dvh;max-height:none;border-radius:0}.ljw-today-head{padding:18px}.ljw-today-head h2{font-size:23px}.ljw-today-question{font-size:25px}.ljw-today-actions{padding:12px}.ljw-today-actions button{min-height:56px;font-size:17px}}
`;
  document.head.appendChild(style);

  const modal=document.createElement('div');
  modal.id='ljwTodayTreatmentModal';modal.className='ljw-today-backdrop';modal.setAttribute('aria-hidden','true');
  modal.innerHTML='<div class="ljw-today-card" role="dialog" aria-modal="true"><div class="ljw-today-head"><h2 id="ljwTodayTitle">오늘 치료 시작</h2><p id="ljwTodayGuide">치료확정 내용을 차트의 오늘 진료기록에 바로 입력할 수 있습니다.</p></div><div class="ljw-today-body" id="ljwTodayBody"></div><div class="ljw-today-actions" id="ljwTodayActions"></div></div>';
  document.body.appendChild(modal);
  const title=document.getElementById('ljwTodayTitle'),guide=document.getElementById('ljwTodayGuide'),body=document.getElementById('ljwTodayBody'),actions=document.getElementById('ljwTodayActions');
  let items=[];let requestId='';let waiting=false;

  function close(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.classList.remove('ljw-today-open');waiting=false;}
  function open(){modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.classList.add('ljw-today-open');}
  function itemLabel(item){const qty=String(item?.qty||'').trim();return String(item?.item||'').trim()+(qty&&qty!=='1'&&qty!=='-'?` ×${qty}`:'');}
  function showQuestion(){
    title.textContent='오늘 치료 시작';guide.textContent='치료확정 내용을 차트의 오늘 진료기록에 바로 입력할 수 있습니다.';
    body.innerHTML='<div class="ljw-today-question">오늘 치료를 시작하시겠습니까?</div>';
    actions.className='ljw-today-actions';actions.innerHTML='<button type="button" class="ljw-today-no">아니요</button><button type="button" class="ljw-today-yes">네, 오늘 시작</button>';
    actions.querySelector('.ljw-today-no').onclick=close;
    actions.querySelector('.ljw-today-yes').onclick=showSelection;
    open();
  }
  function showSelection(){
    let confirmed=[];
    try{confirmed=typeof window.collectConfirmedTreatmentPlan==='function'?(window.collectConfirmedTreatmentPlan().confirmedItems||[]):[];}catch(_){}
    items=confirmed.filter(item=>String(item?.item||'').trim());
    if(!items.length){alert('치료계획에서 오늘 선택할 항목이 없습니다.');close();return;}
    title.textContent='오늘 진행할 치료 선택';guide.textContent='오늘 실제로 시작할 치료만 선택하면 진료기록의 DATE·LOCATION·TREATMENT 칸에 자동 입력됩니다.';
    body.innerHTML='<div class="ljw-today-list">'+items.map((item,index)=>`<label class="ljw-today-item"><input type="checkbox" value="${index}"><span><b>${String(itemLabel(item)).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}</b><small>${String(item.group||'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))}</small></span></label>`).join('')+'</div>';
    actions.className='ljw-today-actions three';actions.innerHTML='<button type="button" class="ljw-today-back">이전</button><button type="button" class="ljw-today-all">전체 선택</button><button type="button" class="ljw-today-apply" disabled>선택 치료 차트 입력</button>';
    const checks=[...body.querySelectorAll('input[type="checkbox"]')],apply=actions.querySelector('.ljw-today-apply'),all=actions.querySelector('.ljw-today-all');
    const sync=()=>{const selected=checks.filter(check=>check.checked).length;apply.disabled=!selected;all.textContent=selected===checks.length?'전체 해제':'전체 선택';};
    checks.forEach(check=>check.addEventListener('change',sync));
    actions.querySelector('.ljw-today-back').onclick=showQuestion;
    all.onclick=()=>{const turnOn=!checks.every(check=>check.checked);checks.forEach(check=>check.checked=turnOn);sync();};
    apply.onclick=()=>{
      if(waiting)return;
      const selected=checks.filter(check=>check.checked).map(check=>items[Number(check.value)]).filter(Boolean);
      if(!selected.length)return;
      waiting=true;apply.disabled=true;apply.textContent='차트 입력 중…';
      requestId='today-'+Date.now();
      parentWindow.postMessage({type:'LJW_TODAY_TREATMENT_SELECTED',payload:{requestId,selectionId:requestId,date:new Date().toISOString(),items:selected}},'*');
    };
    sync();
  }

  const original=window.printEstimate;
  window.printEstimate=async function(){
    const result=await original.apply(this,arguments);
    const output=document.getElementById('confirmOutputModal');
    if(output?.classList.contains('open'))setTimeout(showQuestion,180);
    return result;
  };
  window.addEventListener('message',event=>{
    const d=event.data||{};
    if(d.type!=='LJW_TODAY_TREATMENT_INSERTED'||!d.result)return;
    if(requestId&&d.requestId&&d.requestId!==requestId)return;
    waiting=false;
    const outputState=document.getElementById('confirmOutputState');
    if(d.result.ok){
      if(outputState){outputState.textContent='차트·PDF 저장 완료 · 오늘 치료 차트 입력 완료';outputState.style.color='';}
      close();
      try{window.ClinicAndroid?.showToast?.(d.result.message||'오늘 치료를 차트에 입력했습니다.');}catch(_){}
    }else{
      const apply=actions.querySelector('.ljw-today-apply');if(apply){apply.disabled=false;apply.textContent='선택 치료 차트 입력';}
      alert(d.result.message||'오늘 치료를 차트에 입력하지 못했습니다.');
    }
  });
}

function inject(frame,installer,args,id){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById(id))return;
    const script=doc.createElement('script');script.id=id;script.textContent=`(${installer.toString()})(${args||''});`;doc.documentElement.appendChild(script);
  }catch(err){console.warn('V6 기능 적용 실패',err);}
}
function bind(){
  const chart=getChartFrame(),estimate=getEstimateFrame();
  if(chart&&!chart.__ljwV6Bound){chart.__ljwV6Bound=true;chart.addEventListener('load',()=>inject(chart,installChartV6,'','ljwChartV6Runtime'));if(chart.contentDocument?.readyState==='complete')inject(chart,installChartV6,'','ljwChartV6Runtime');}
  if(estimate&&!estimate.__ljwV6Bound){estimate.__ljwV6Bound=true;estimate.addEventListener('load',()=>inject(estimate,installEstimateV6,'window.parent','ljwEstimateV6Runtime'));if(estimate.contentDocument?.readyState==='complete')inject(estimate,installEstimateV6,'window.parent','ljwEstimateV6Runtime');}
}
if(document.readyState==='loading')nativeAdd('DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,500);
})();
