(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V9_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V9_BOOTED__=true;

const getChartFrame=()=>document.getElementById('chartFrame');
const getEstimateFrame=()=>document.getElementById('estimateFrame');

function installChartV9(){
  if(window.__LJW_CHART_V9_PATCHED__)return;
  const doc=document;
  const eraser=doc.getElementById('eraser');
  const penSize=doc.getElementById('penSize');
  const pageButtons=doc.getElementById('pageButtons');
  const saveButton=doc.getElementById('saveHtml');
  if(!eraser||!penSize||!pageButtons||!saveButton){setTimeout(installChartV9,80);return;}
  window.__LJW_CHART_V9_PATCHED__=true;

  /* 현재 지우개보다 2배 크게: 원래 펜 굵기의 6배 */
  const penWidths=[1.3,2.1,3.5];
  function syncEraser(){
    const selected=Math.max(0,penSize.selectedIndex);
    const factor=eraser.classList.contains('active')?6:1;
    [...penSize.options].forEach((option,index)=>option.value=String(penWidths[index]*factor));
    penSize.selectedIndex=Math.min(selected,penSize.options.length-1);
    penSize.dispatchEvent(new Event('change',{bubbles:true}));
  }
  eraser.addEventListener('click',()=>setTimeout(syncEraser,30));
  doc.querySelectorAll('.color').forEach(button=>button.addEventListener('click',()=>setTimeout(syncEraser,30)));

  const style=doc.createElement('style');
  style.id='ljwChartV9Style';
  style.textContent=`
.ljw-v9-record-layer{position:absolute;left:0;right:0;top:9mm;bottom:0;z-index:42;pointer-events:none;overflow:hidden}
.ljw-v9-record-row{position:absolute;left:0;right:0;height:9mm;display:grid;grid-template-columns:12% 12% 52% 12% 12%;align-items:center;color:#172627;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:5.75pt;font-weight:800;line-height:1.14}
.ljw-v9-record-row>div{min-width:0;padding:0 .65mm;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ljw-v9-record-row .ljw-v9-location{color:#087780;font-weight:900;white-space:normal;line-height:1.05}
.ljw-v9-record-row .ljw-v9-treatment{text-align:left;padding-left:1mm;white-space:normal;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;line-clamp:3}
@media print{.ljw-v9-record-layer{display:block!important}}
`;
  doc.head.appendChild(style);

  let dataTag=doc.getElementById('ljwTypedRecordData');
  if(!dataTag){dataTag=doc.createElement('script');dataTag.id='ljwTypedRecordData';dataTag.type='application/json';dataTag.textContent='{}';doc.body.appendChild(dataTag);}
  function clone(value){try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}}
  function initialData(){
    let direct={};try{direct=JSON.parse(dataTag.textContent||'{}')||{};}catch(_){}
    let transfer={};try{transfer=JSON.parse(window.name||'{}')?.chartState?.typedRecords||{};}catch(_){}
    let embedded={};try{embedded=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}')?.typedRecords||{};}catch(_){}
    const source=Object.keys(direct).length?direct:(Object.keys(transfer).length?transfer:embedded);
    return {version:2,entries:Array.isArray(source.entries)?source.entries.map(entry=>({...entry,page:String(entry.page||'3'),row:Number(entry.row)||0})):[]};
  }
  const typed=initialData();
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function saveState(){
    const clean={version:2,entries:typed.entries.map(entry=>({...entry,page:String(entry.page),row:Number(entry.row)}))};
    dataTag.textContent=JSON.stringify(clean).replace(/<\//g,'<\\/');
    window.__LJW_TYPED_RECORD_DATA__=clone(clean);
  }
  function renderPage(pageId){
    const page=doc.querySelector(`.page[data-page="${pageId}"]`);if(!page)return;
    const record=page.querySelector('.record');if(!record)return;
    let layer=record.querySelector(':scope > .ljw-v9-record-layer');
    if(!layer){layer=doc.createElement('div');layer.className='ljw-v9-record-layer';record.appendChild(layer);}
    const entries=typed.entries.filter(entry=>String(entry.page)===String(pageId)).sort((a,b)=>a.row-b.row);
    layer.innerHTML=entries.map(entry=>`<div class="ljw-v9-record-row" style="top:${Math.max(0,Number(entry.row)||0)*9}mm"><div>${esc(entry.date||'')}</div><div class="ljw-v9-location">${esc(entry.location||'')}</div><div class="ljw-v9-treatment">${esc(entry.treatment||'')}</div><div>${esc(entry.nextTx||'')}</div><div>${esc(entry.charge||'')}</div></div>`).join('');
  }
  function renderAll(){
    const pages=new Set(['3','4',...typed.entries.map(entry=>String(entry.page))]);
    pages.forEach(renderPage);saveState();
  }
  new MutationObserver(records=>{
    if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&(node.matches?.('.page')||node.querySelector?.('.page')))))setTimeout(renderAll,50);
  }).observe(doc.querySelector('.workspace')||doc.body,{childList:true,subtree:true});

  const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
  function extractTeeth(text){
    const found=[];
    const groups=String(text||'').match(/#\s*[1-4][1-8](?:\s*[,/·-]\s*#?\s*[1-4][1-8])*/g)||[];
    groups.forEach(group=>{for(const match of group.matchAll(/[1-4][1-8]/g))found.push(match[0]);});
    for(const match of String(text||'').matchAll(/#\s*([1-4][1-8])/g))found.push(match[1]);
    return [...new Set(found)];
  }
  function stripTeeth(text){return clean(String(text||'').replace(/#\s*[1-4][1-8](?:\s*[,/·-]\s*#?\s*[1-4][1-8])*/g,' ').replace(/#\s*[1-4][1-8]/g,' '));}
  function material(text){
    if(/e\s*[-.]?\s*max|emax|이맥스/i.test(text))return 'E.max';
    if(/zirconia|지르코니아/i.test(text))return 'Zirconia';
    if(/all\s*[- ]?ceramic|올세라믹/i.test(text))return 'All-ceramic';
    if(/gold|골드/i.test(text))return 'Gold';
    if(/pfm/i.test(text))return 'PFM';
    if(/metal|메탈/i.test(text))return 'Metal';
    if(/hybrid|하이브리드/i.test(text))return 'Hybrid';
    if(/tescera|테세라/i.test(text))return 'Tescera';
    return '';
  }
  function kind(text){
    if(/implant|임플란트|fixture/i.test(text))return 'implant';
    if(/inlay|인레이/i.test(text))return 'inlay';
    if(/onlay|온레이/i.test(text))return 'onlay';
    if(/crown|크라운/i.test(text))return 'crown';
    if(/resin|레진/i.test(text))return 'resin';
    if(/laminate|라미네이트/i.test(text))return 'laminate';
    if(/extract|발치/i.test(text))return 'extraction';
    if(/root canal|endo|근관|신경치료/i.test(text))return 'endo';
    if(/bone graft|골이식|뼈이식/i.test(text))return 'bonegraft';
    if(/sinus|상악동/i.test(text))return 'sinus';
    if(/scaling|스케일링/i.test(text))return 'scaling';
    if(/whiten|미백/i.test(text))return 'whitening';
    if(/ctg|root coverage|치은|치주수술/i.test(text))return 'periodontal';
    if(/ortho|교정|clippy|damon|invisalign|인비절라인/i.test(text))return 'orthodontic';
    return 'generic';
  }
  function archOf(tooth){return /^[12]/.test(tooth)?'upper':(/^[34]/.test(tooth)?'lower':'none');}
  function anesthetic(arch,toothCount,procedure){
    if(['scaling','whitening','orthodontic','generic'].includes(procedure)||arch==='none')return '';
    if(arch==='upper')return `Superior alveolar nerve block anesthesia with 1:100,000 lidocaine (${toothCount>2?'2A':'1A'}).`;
    return 'Inferior alveolar nerve block anesthesia with 1:100,000 lidocaine (2A).';
  }
  function brand(text){if(/neo|네오/i.test(text))return 'NEO';if(/osstem|오스템/i.test(text))return 'OSSTEM';return 'OSSTEM';}
  function procedureText(group){
    const teeth=group.teeth.map(tooth=>'#'+tooth).join(',');
    const prefix=teeth?teeth+' ':'';
    const mat=group.material?group.material+' ':'';
    let tx='';
    switch(group.kind){
      case 'inlay':tx=`${prefix}${mat}inlay prep and impression.`;break;
      case 'onlay':tx=`${prefix}${mat}onlay prep and impression.`;break;
      case 'implant':tx=`${prefix}implantation with ${group.brand} fixture.`;break;
      case 'crown':tx=`${prefix}${mat}crown prep and impression.`;break;
      case 'resin':tx=`${prefix}resin restoration.`;break;
      case 'laminate':tx=`${prefix}laminate prep and impression.`;break;
      case 'extraction':tx=`${prefix}extraction.`;break;
      case 'endo':tx=`${prefix}endodontic treatment.`;break;
      case 'bonegraft':tx=`${prefix}bone graft with bone substitute.`;break;
      case 'sinus':tx=`${prefix}sinus elevation and bone graft.`;break;
      case 'scaling':tx='Scaling and oral hygiene instruction.';break;
      case 'whitening':tx='Professional tooth whitening.';break;
      case 'periodontal':tx=`${prefix}periodontal surgery.`;break;
      case 'orthodontic':tx='Orthodontic treatment initiated.';break;
      default:tx=`${prefix}${group.label||'Treatment performed.'}`.trim();if(!/[.!?]$/.test(tx))tx+='.';
    }
    const anes=anesthetic(group.arch,group.teeth.length,group.kind);
    return anes?tx+' '+anes:tx;
  }
  function buildGroups(items){
    const map=new Map();
    (items||[]).forEach(item=>{
      const raw=clean(item?.item||item?.label||item?.text||item||'');if(!raw)return;
      const teeth=extractTeeth(raw),proc=kind(raw),mat=material(raw),br=brand(raw),label=stripTeeth(raw);
      const byArch=new Map();
      if(teeth.length)teeth.forEach(tooth=>{const arch=archOf(tooth);if(!byArch.has(arch))byArch.set(arch,[]);byArch.get(arch).push(tooth);});
      else byArch.set('none',[]);
      byArch.forEach((archTeeth,arch)=>{
        const key=[proc,mat,br,arch,label.replace(/\d[\d,]*\s*(?:원|만원)?/g,'')].join('|').toLowerCase();
        if(!map.has(key))map.set(key,{kind:proc,material:mat,brand:br,arch,label,teeth:[]});
        const target=map.get(key);target.teeth=[...new Set([...target.teeth,...archTeeth])];
      });
    });
    return [...map.values()].map(group=>({location:group.teeth.map(tooth=>'#'+tooth).join(','),treatment:procedureText(group)}));
  }
  function dateText(){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}.${p(d.getMonth()+1)}.${p(d.getDate())}`;}
  function nextSlots(count){
    const slots=[];
    let lastPage=3,lastRow=-1;
    typed.entries.forEach(entry=>{const p=Number(entry.page)||3,r=Number(entry.row)||0;if(p>lastPage||(p===lastPage&&r>lastRow)){lastPage=p;lastRow=r;}});
    let page=Math.max(3,lastPage),row=lastRow+1;
    if(!typed.entries.length){page=3;row=0;}
    while(slots.length<count){if(row>=29){page++;row=0;}if(page>4&&!doc.querySelector(`.page[data-page="${page}"]`))break;slots.push({page:String(page),row});row++;}
    return slots;
  }
  function activate(pageId){
    const button=pageButtons.querySelector(`[data-page="${pageId}"]`);if(button)button.click();
  }
  async function insertDirect(items){
    const groups=buildGroups(items);
    if(!groups.length)throw new Error('차트에 입력할 치료 항목을 읽지 못했습니다.');
    const slots=nextSlots(groups.length);
    if(slots.length<groups.length)throw new Error('진료기록 빈 줄이 부족합니다. 추가 진료기록 페이지를 먼저 열어 주세요.');
    const selectionId='today-v9-'+Date.now();
    groups.forEach((group,index)=>typed.entries.push({id:selectionId+'-'+index,selectionId,page:slots[index].page,row:slots[index].row,date:dateText(),location:group.location,treatment:group.treatment,nextTx:'',charge:'',createdAt:new Date().toISOString()}));
    renderAll();
    activate(slots[0].page);
    const status=doc.getElementById('status');if(status)status.textContent=`오늘 치료 ${groups.length}개 차팅 완료`;
    setTimeout(()=>saveButton.click(),350);
    return {ok:true,count:groups.length,page:slots[0].page,message:`오늘 치료 ${groups.length}개 내용을 진료기록에 입력했습니다.`};
  }
  window.__LJW_INSERT_TODAY_DIRECT__=insertDirect;
  window.addEventListener('message',event=>{
    if(event.data?.type==='LJW_APPLY_CHART_RETURN'){
      const returned=event.data?.payload?.chartState?.typedRecords;
      if(returned&&Array.isArray(returned.entries)){typed.entries.splice(0,typed.entries.length,...returned.entries.map(entry=>({...entry,page:String(entry.page||'3'),row:Number(entry.row)||0})));renderAll();}
    }
  });
  doc.getElementById('newChart')?.addEventListener('click',()=>setTimeout(()=>{const empty=!(doc.getElementById('chartPatientName')?.value||'').trim();if(empty){typed.entries.splice(0,typed.entries.length);renderAll();}},120));
  renderAll();
}

function installEstimateV9(parentWindow){
  if(window.__LJW_ESTIMATE_V9_PATCHED__)return;
  const doc=document;
  const confirmBtn=doc.querySelector('.treatmentConfirmBtn');
  if(!confirmBtn||typeof window.printEstimate!=='function'||!window.__LJW_AUTO_SAVE_PATCHED__){setTimeout(()=>installEstimateV9(parentWindow),90);return;}
  window.__LJW_ESTIMATE_V9_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwTodayV9Style';
  style.textContent=`
.ljw-v9-modal{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:12px;background:rgba(12,30,34,.78);color-scheme:light}.ljw-v9-modal.open{display:flex}
.ljw-v9-card{width:min(900px,100%);max-height:88dvh;display:flex;flex-direction:column;overflow:hidden;background:#fff;color:#203638;border:2px solid #087f86;border-radius:20px;box-shadow:0 28px 90px rgba(0,0,0,.4)}
.ljw-v9-head{padding:21px 23px 15px;border-bottom:1px solid #dce7e7}.ljw-v9-head h2{margin:0;color:#087f86;font-size:27px}.ljw-v9-head p{margin:8px 0 0;color:#647477;font-size:15px;font-weight:700;line-height:1.45}
.ljw-v9-body{padding:18px 22px;overflow:auto}.ljw-v9-question{display:flex;min-height:170px;align-items:center;justify-content:center;text-align:center;font-size:29px;font-weight:900}.ljw-v9-list{display:grid;gap:9px}.ljw-v9-item{display:grid;grid-template-columns:30px 1fr;gap:11px;padding:13px 15px;border:1px solid #bfd2d4;border-radius:12px;background:#f9fcfc;cursor:pointer}.ljw-v9-item:has(input:checked){border-color:#087f86;background:#eaf7f7}.ljw-v9-item input{width:24px;height:24px;accent-color:#087f86}.ljw-v9-item b{font-size:16px;line-height:1.35}.ljw-v9-item small{display:block;margin-top:3px;color:#6a797b;font-size:13px;font-weight:700}
.ljw-v9-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:15px 20px 19px;border-top:1px solid #dce7e7}.ljw-v9-actions.three{grid-template-columns:.8fr 1fr 1.35fr}.ljw-v9-actions button{min-height:59px;border:0;border-radius:13px;font-size:18px;font-weight:900;cursor:pointer}.ljw-v9-cancel,.ljw-v9-back{background:#edf3f3;color:#425456}.ljw-v9-yes,.ljw-v9-apply{background:#087f86;color:#fff}.ljw-v9-all{background:#fff4dc;color:#6f4b00;border:1px solid #e3c477!important}.ljw-v9-apply:disabled{opacity:.45}.ljw-v9-progress{display:flex;min-height:190px;align-items:center;justify-content:center;text-align:center;color:#087f86;font-size:25px;font-weight:900}
@media(max-width:700px){.ljw-v9-modal{padding:0}.ljw-v9-card{width:100%;height:100dvh;max-height:none;border-radius:0}.ljw-v9-head h2{font-size:23px}.ljw-v9-question{font-size:25px}}
`;
  doc.head.appendChild(style);
  const modal=doc.createElement('div');modal.id='ljwTodayV9Modal';modal.className='ljw-v9-modal';
  modal.innerHTML='<div class="ljw-v9-card"><div class="ljw-v9-head"><h2 id="ljwV9Title">오늘 치료 시작</h2><p id="ljwV9Guide">치료확정 내용을 진료기록에 바로 입력합니다.</p></div><div class="ljw-v9-body" id="ljwV9Body"></div><div class="ljw-v9-actions" id="ljwV9Actions"></div></div>';
  doc.body.appendChild(modal);
  const title=doc.getElementById('ljwV9Title'),guide=doc.getElementById('ljwV9Guide'),body=doc.getElementById('ljwV9Body'),actions=doc.getElementById('ljwV9Actions');
  const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
  const esc=value=>clean(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function normalize(raw,index){if(raw==null)return null;if(typeof raw==='string')return clean(raw)?{item:clean(raw),group:'치료계획',_key:'s'+index}:null;const item=clean(raw.item||raw.name||raw.label||raw.title||raw.treatment||raw.description||raw.text||raw.service||raw.procedure||raw.detail);return item?{...raw,item,group:clean(raw.group||raw.category||raw.section||raw.type||'치료계획'),_key:clean(raw.id||raw.key||'o'+index)}:null;}
  function unique(list){const out=[],seen=new Set();list.forEach((raw,index)=>{const item=normalize(raw,index);if(!item)return;const key=(item.item+'|'+item.group).toLowerCase();if(!seen.has(key)){seen.add(key);out.push(item);}});return out;}
  function valid(text){const t=clean(text);if(t.length<2||t.length>240)return false;if(/^[-+]?\d[\d,]*(?:원|만원|%)?$/.test(t))return false;if(/^(항목|수량|금액|합계|총액|총 진료비|확인|닫기|인쇄|저장|다시 저장|PDF)$/i.test(t))return false;return /[가-힣A-Za-z#]/.test(t);}
  function collectItems(){
    const candidates=[];
    try{const result=window.collectConfirmedTreatmentPlan?.();if(Array.isArray(result))candidates.push(...result);if(Array.isArray(result?.confirmedItems))candidates.push(...result.confirmedItems);if(Array.isArray(result?.items))candidates.push(...result.items);}catch(_){}
    const roots=[doc.getElementById('confirmOutputModal'),doc.querySelector('.confirm-output-modal'),doc.querySelector('.print-preview')].filter(Boolean);
    roots.forEach(root=>[...root.querySelectorAll('tbody tr,.treatment-row,.confirmed-row,.output-row,.plan-row,.summary-row')].forEach(row=>{const cells=[...row.querySelectorAll('td,th,.cell')].map(cell=>clean(cell.innerText||cell.textContent)).filter(valid);const text=cells.slice(0,3).join(' · ');if(valid(text))candidates.push({item:text,group:'확정 치료계획'});}));
    if(!candidates.length)[...doc.querySelectorAll('table')].forEach(table=>{const head=clean(table.querySelector('thead')?.innerText||table.querySelector('tr')?.innerText||'');if(!/(치료|진료|항목|재료|치식|Treatment)/i.test(head))return;[...table.querySelectorAll('tbody tr')].forEach(row=>{const cells=[...row.querySelectorAll('td')].map(cell=>clean(cell.innerText||cell.textContent)).filter(valid);const text=cells.slice(0,3).join(' · ');if(valid(text))candidates.push({item:text,group:'치료계획'});});});
    return unique(candidates).filter(item=>!/(오늘 치료|치료확정|자동저장|환자 폴더|차트·PDF)/.test(item.item));
  }
  function close(){modal.classList.remove('open');}
  function openQuestion(){title.textContent='오늘 치료 시작';guide.textContent='치료확정 내용을 진료기록에 바로 입력합니다.';body.innerHTML='<div class="ljw-v9-question">오늘 치료를 시작하시겠습니까?</div>';actions.className='ljw-v9-actions';actions.innerHTML='<button type="button" class="ljw-v9-cancel">아니요</button><button type="button" class="ljw-v9-yes">네, 오늘 시작</button>';actions.querySelector('.ljw-v9-cancel').onclick=close;actions.querySelector('.ljw-v9-yes').onclick=openSelection;modal.classList.add('open');}
  function openSelection(){
    const items=collectItems();if(!items.length){alert('확정된 치료계획 항목을 찾지 못했습니다.');close();return;}
    title.textContent='오늘 진행할 치료 선택';guide.textContent='같은 진료와 같은 악의 치아는 한 줄로 묶어 차팅합니다.';
    body.innerHTML='<div class="ljw-v9-list">'+items.map((item,index)=>`<label class="ljw-v9-item"><input type="checkbox" value="${index}"><span><b>${esc(item.item)}</b><small>${esc(item.group||'치료계획')}</small></span></label>`).join('')+'</div>';
    actions.className='ljw-v9-actions three';actions.innerHTML='<button type="button" class="ljw-v9-back">이전</button><button type="button" class="ljw-v9-all">전체 선택</button><button type="button" class="ljw-v9-apply" disabled>선택 치료 차트 입력</button>';
    const checks=[...body.querySelectorAll('input')],apply=actions.querySelector('.ljw-v9-apply'),all=actions.querySelector('.ljw-v9-all');
    const sync=()=>{const n=checks.filter(check=>check.checked).length;apply.disabled=!n;all.textContent=n===checks.length?'전체 해제':'전체 선택';};checks.forEach(check=>check.onchange=sync);actions.querySelector('.ljw-v9-back').onclick=openQuestion;all.onclick=()=>{const on=!checks.every(check=>check.checked);checks.forEach(check=>check.checked=on);sync();};
    apply.onclick=async()=>{
      const selected=checks.filter(check=>check.checked).map(check=>items[Number(check.value)]).filter(Boolean);if(!selected.length)return;
      apply.disabled=true;body.innerHTML='<div class="ljw-v9-progress">치료 내용을 진료기록에 입력하고 있습니다…</div>';actions.innerHTML='';
      try{
        const parentDoc=parentWindow.document,chartFrame=parentDoc.getElementById('chartFrame'),estimateFrame=parentDoc.getElementById('estimateFrame');
        const insert=chartFrame?.contentWindow?.__LJW_INSERT_TODAY_DIRECT__;
        if(typeof insert!=='function')throw new Error('차트 입력 기능이 아직 준비되지 않았습니다. 앱을 다시 연 뒤 시도해 주세요.');
        const timeout=new Promise((_,reject)=>setTimeout(()=>reject(new Error('차트 입력 시간이 초과되었습니다.')),8000));
        const result=await Promise.race([insert(selected),timeout]);
        close();estimateFrame?.classList.remove('active');chartFrame?.classList.add('active');
        chartFrame?.contentWindow?.scrollTo({top:0,behavior:'smooth'});
        const outputState=doc.getElementById('confirmOutputState');if(outputState){outputState.textContent='차트·PDF 저장 완료 · 오늘 치료 차팅 완료';outputState.style.color='';}
        try{parentWindow.ClinicAndroid?.showToast?.(result?.message||'오늘 치료를 진료기록에 입력했습니다.');}catch(_){}
      }catch(error){alert(error?.message||'차트 입력에 실패했습니다.');openSelection();}
    };
    sync();
  }
  const original=window.printEstimate;
  window.printEstimate=async function(){const result=await original.apply(this,arguments);const output=doc.getElementById('confirmOutputModal');if(output?.classList.contains('open'))setTimeout(openQuestion,180);return result;};
}

function inject(frame,installer,args,id){try{const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById(id))return;const script=doc.createElement('script');script.id=id;script.textContent=`(${installer.toString()})(${args||''});`;doc.documentElement.appendChild(script);}catch(error){console.warn('V9 기능 적용 실패',error);}}
function bind(){
  const chart=getChartFrame(),estimate=getEstimateFrame();
  if(chart&&!chart.__ljwV9Bound){chart.__ljwV9Bound=true;chart.addEventListener('load',()=>inject(chart,installChartV9,'','ljwChartV9Runtime'));if(chart.contentDocument?.readyState==='complete')inject(chart,installChartV9,'','ljwChartV9Runtime');}
  if(estimate&&!estimate.__ljwV9Bound){estimate.__ljwV9Bound=true;estimate.addEventListener('load',()=>inject(estimate,installEstimateV9,'window.parent','ljwEstimateV9Runtime'));if(estimate.contentDocument?.readyState==='complete')inject(estimate,installEstimateV9,'window.parent','ljwEstimateV9Runtime');}
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,520);
})();
