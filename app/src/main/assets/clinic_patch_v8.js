(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V8_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V8_BOOTED__=true;

function installEstimateTodayFix(parentWindow){
  if(window.__LJW_ESTIMATE_TODAY_FIX_PATCHED__)return;
  const doc=document;
  if(!doc.body){setTimeout(()=>installEstimateTodayFix(parentWindow),80);return;}
  window.__LJW_ESTIMATE_TODAY_FIX_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwTodayFixStyle';
  style.textContent=`
#ljwTodayTreatmentModal{z-index:2147483000!important;pointer-events:auto!important}
#ljwTodayTreatmentModal .ljw-today-card,#ljwTodayTreatmentModal button,#ljwTodayTreatmentModal input,#ljwTodayTreatmentModal label{pointer-events:auto!important}
.ljw-today-loading{display:flex;min-height:190px;align-items:center;justify-content:center;text-align:center;color:#087f86;font-size:25px;font-weight:900;line-height:1.45}
.ljw-today-empty-note{padding:15px;border:1px solid #d3e1e2;border-radius:12px;background:#f8fbfb;color:#59696b;font-size:15px;font-weight:700;line-height:1.5}
`;
  doc.head.appendChild(style);

  const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
  const esc=value=>clean(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function normalizeItem(raw,index){
    if(raw==null)return null;
    if(typeof raw==='string'){
      const item=clean(raw);return item?{item,qty:'',group:'치료계획',_key:'s'+index}:null;
    }
    if(typeof raw!=='object')return null;
    const item=clean(raw.item||raw.name||raw.label||raw.title||raw.treatment||raw.description||raw.content||raw.text||raw.service||raw.procedure||raw.detail);
    if(!item)return null;
    return {
      ...raw,
      item,
      qty:clean(raw.qty||raw.quantity||raw.count||raw.units||''),
      group:clean(raw.group||raw.category||raw.section||raw.type||'치료계획'),
      _key:clean(raw.id||raw.key||'o'+index)
    };
  }
  function uniqueItems(list){
    const out=[],seen=new Set();
    list.forEach((raw,index)=>{
      const item=normalizeItem(raw,index);if(!item)return;
      const key=(item.item+'|'+item.qty+'|'+item.group).toLowerCase();
      if(seen.has(key))return;seen.add(key);out.push(item);
    });
    return out;
  }
  function fromKnownState(){
    const candidates=[];
    try{
      if(typeof window.collectConfirmedTreatmentPlan==='function'){
        const result=window.collectConfirmedTreatmentPlan();
        if(Array.isArray(result))candidates.push(...result);
        if(Array.isArray(result?.confirmedItems))candidates.push(...result.confirmedItems);
        if(Array.isArray(result?.items))candidates.push(...result.items);
      }
    }catch(err){console.warn('확정 치료계획 함수 조회 실패',err);}
    const globals=[window.__LJW_CONFIRMED_TREATMENT_PLAN__,window.__LJW_LAST_CONFIRMED_PLAN__,window.__LJW_ESTIMATE_STATE__,window.__LJW_CHART_RETURN_STATE__?.treatmentPlan];
    globals.forEach(value=>{
      if(Array.isArray(value))candidates.push(...value);
      if(Array.isArray(value?.confirmedItems))candidates.push(...value.confirmedItems);
      if(Array.isArray(value?.items))candidates.push(...value.items);
      if(Array.isArray(value?.treatments))candidates.push(...value.treatments);
    });
    return uniqueItems(candidates);
  }
  function validTreatmentText(text){
    const t=clean(text);if(t.length<2||t.length>220)return false;
    if(/^[-+]?\d[\d,]*(?:원|만원|%)?$/.test(t))return false;
    if(/^(항목|수량|금액|합계|총액|총 진료비|진료내역|치료내역서|확인|닫기|인쇄|저장|다시 저장|PDF|오늘 치료 시작)$/i.test(t))return false;
    if(/^(치료확정|자동저장|출력|차트·PDF|환자 폴더)/.test(t))return false;
    return /[가-힣A-Za-z#]/.test(t);
  }
  function fromOutputRows(){
    const roots=[doc.getElementById('confirmOutputModal'),doc.querySelector('.confirm-output-modal'),doc.querySelector('.print-preview'),doc.querySelector('.treatment-confirm')].filter(Boolean);
    const result=[];
    roots.forEach(root=>{
      const rows=[...root.querySelectorAll('tbody tr, .treatment-row, .confirmed-row, .output-row, .plan-row, .summary-row')];
      rows.forEach(row=>{
        const cells=[...row.querySelectorAll('td,th,.cell')].map(cell=>clean(cell.innerText||cell.textContent)).filter(Boolean);
        let text='';
        if(cells.length){
          const usable=cells.filter(cell=>validTreatmentText(cell)&&!/^(\d[\d,]*원?|\d+개)$/.test(cell));
          text=usable.slice(0,3).join(' · ');
        }else{text=clean(row.innerText||row.textContent);}
        if(validTreatmentText(text))result.push({item:text,group:'확정 치료계획'});
      });
    });
    return uniqueItems(result);
  }
  function fromVisibleTreatmentTables(){
    const result=[];
    [...doc.querySelectorAll('table')].forEach(table=>{
      const head=clean(table.querySelector('thead')?.innerText||table.querySelector('tr')?.innerText||'');
      if(!/(치료|진료|항목|재료|치식|Treatment)/i.test(head))return;
      [...table.querySelectorAll('tbody tr')].forEach(row=>{
        const cells=[...row.querySelectorAll('td')].map(cell=>clean(cell.innerText||cell.textContent)).filter(Boolean);
        const usable=cells.filter(cell=>validTreatmentText(cell)&&!/^[\d,]+(?:원|만원)?$/.test(cell));
        const text=usable.slice(0,3).join(' · ');
        if(validTreatmentText(text))result.push({item:text,group:'치료계획'});
      });
    });
    return uniqueItems(result);
  }
  function fromOutputText(){
    const root=doc.getElementById('confirmOutputModal')||doc.body;
    const lines=String(root.innerText||'').split(/\n+/).map(clean).filter(validTreatmentText);
    const filtered=lines.filter(line=>!/(오늘 치료를 시작하시겠습니까|네, 오늘 시작|아니요|치료확정\(자동저장\/출력\))/i.test(line));
    return uniqueItems(filtered.slice(0,30).map(line=>({item:line,group:'치료계획'})));
  }
  function collectReliableItems(){
    const methods=[fromKnownState,fromOutputRows,fromVisibleTreatmentTables,fromOutputText];
    for(const method of methods){
      try{const items=method();if(items.length)return items;}catch(err){console.warn('오늘 치료 항목 수집 실패',err);}
    }
    return [];
  }
  function modalParts(){
    const modal=doc.getElementById('ljwTodayTreatmentModal');
    return {modal,title:doc.getElementById('ljwTodayTitle'),guide:doc.getElementById('ljwTodayGuide'),body:doc.getElementById('ljwTodayBody'),actions:doc.getElementById('ljwTodayActions')};
  }
  function showReliableSelection(){
    const {modal,title,guide,body,actions}=modalParts();
    if(!modal||!title||!guide||!body||!actions){alert('오늘 치료 선택창을 불러오지 못했습니다.');return;}
    const items=collectReliableItems();
    title.textContent='오늘 진행할 치료 선택';
    guide.textContent='오늘 실제로 시작할 치료를 선택하면 진료기록의 DATE·LOCATION·TREATMENT 칸에 자동 입력됩니다.';
    if(!items.length){
      body.innerHTML='<div class="ljw-today-empty-note">확정된 치료계획 내용을 읽지 못했습니다. 동의·치료계획 페이지로 돌아가 치료계획을 확인한 뒤 다시 치료확정을 눌러 주세요.</div>';
      actions.className='ljw-today-actions';
      actions.innerHTML='<button type="button" class="ljw-today-back">이전</button><button type="button" class="ljw-today-no">닫기</button>';
      actions.querySelector('.ljw-today-back').onclick=()=>actions.querySelector('.ljw-today-no')?.click();
      actions.querySelector('.ljw-today-no').onclick=()=>{modal.classList.remove('open');modal.setAttribute('aria-hidden','true');};
      return;
    }
    body.innerHTML='<div class="ljw-today-list">'+items.map((item,index)=>`<label class="ljw-today-item"><input type="checkbox" value="${index}"><span><b>${esc(item.item)}${item.qty&&item.qty!=='1'&&item.qty!=='-'?' ×'+esc(item.qty):''}</b><small>${esc(item.group||'치료계획')}</small></span></label>`).join('')+'</div>';
    actions.className='ljw-today-actions three';
    actions.innerHTML='<button type="button" class="ljw-today-back">이전</button><button type="button" class="ljw-today-all">전체 선택</button><button type="button" class="ljw-today-apply" disabled>선택 치료 차트 입력</button>';
    const checks=[...body.querySelectorAll('input[type="checkbox"]')];
    const apply=actions.querySelector('.ljw-today-apply');
    const all=actions.querySelector('.ljw-today-all');
    const sync=()=>{
      const selected=checks.filter(check=>check.checked).length;
      apply.disabled=!selected;
      all.textContent=selected===checks.length?'전체 해제':'전체 선택';
    };
    checks.forEach(check=>check.addEventListener('change',sync));
    actions.querySelector('.ljw-today-back').onclick=()=>{
      title.textContent='오늘 치료 시작';
      guide.textContent='치료확정 내용을 차트의 오늘 진료기록에 바로 입력할 수 있습니다.';
      body.innerHTML='<div class="ljw-today-question">오늘 치료를 시작하시겠습니까?</div>';
      actions.className='ljw-today-actions';
      actions.innerHTML='<button type="button" class="ljw-today-no">아니요</button><button type="button" class="ljw-today-yes">네, 오늘 시작</button>';
      actions.querySelector('.ljw-today-no').onclick=()=>{modal.classList.remove('open');modal.setAttribute('aria-hidden','true');};
    };
    all.onclick=()=>{const turnOn=!checks.every(check=>check.checked);checks.forEach(check=>check.checked=turnOn);sync();};
    apply.onclick=()=>{
      const selected=checks.filter(check=>check.checked).map(check=>items[Number(check.value)]).filter(Boolean);
      if(!selected.length)return;
      apply.disabled=true;apply.textContent='차트 입력 중…';
      const requestId='today-fix-'+Date.now();
      parentWindow.postMessage({type:'LJW_TODAY_TREATMENT_SELECTED',payload:{requestId,selectionId:requestId,date:new Date().toISOString(),items:selected}},'*');
    };
    sync();
  }

  doc.addEventListener('click',event=>{
    const yes=event.target.closest?.('.ljw-today-yes');
    if(!yes)return;
    event.preventDefault();event.stopImmediatePropagation();
    try{showReliableSelection();}catch(err){console.error('오늘 치료 선택 화면 오류',err);alert('오늘 치료 선택 화면을 여는 중 오류가 발생했습니다: '+(err?.message||'알 수 없는 오류'));}
  },true);
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwEstimateTodayFixRuntime'))return;
    const script=doc.createElement('script');script.id='ljwEstimateTodayFixRuntime';script.textContent=`(${installEstimateTodayFix.toString()})(window.parent);`;doc.documentElement.appendChild(script);
  }catch(err){console.warn('오늘 치료 진행 수정 적용 실패',err);}
}
function bind(){
  const frame=document.getElementById('estimateFrame');
  if(frame&&!frame.__ljwV8Bound){frame.__ljwV8Bound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,650);
})();
