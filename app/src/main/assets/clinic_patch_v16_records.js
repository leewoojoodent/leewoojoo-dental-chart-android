(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V16_RECORDS_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V16_RECORDS_BOOTED__=true;

function installChartV16Records(){
  if(window.__LJW_CHART_V16_RECORDS_PATCHED__)return;
  const doc=document,workspace=doc.querySelector('.workspace'),pageButtons=doc.getElementById('pageButtons'),saveButton=doc.getElementById('saveHtml'),typedTag=doc.getElementById('ljwTypedRecordData'),panel=doc.getElementById('ljwShortcutPanelV15');
  if(!workspace||!pageButtons||!saveButton||!typedTag||!panel){setTimeout(installChartV16Records,130);return;}
  window.__LJW_CHART_V16_RECORDS_PATCHED__=true;

  const style=doc.createElement('style');style.id='ljwChartV16RecordsStyle';style.textContent=`
.ljw-v16-clinical-bar{padding:8px 9px;background:#fff7df;border-bottom:1px solid #d7bf78}.ljw-v16-clinical-bar b{display:block;margin-bottom:6px;color:#735100;font-size:13px}.ljw-v16-clinical-buttons{display:flex;flex-wrap:wrap;gap:5px}.ljw-v16-clinical-buttons button{min-height:35px;padding:4px 10px;border:1px solid #c5a75e;border-radius:8px;background:#fff;color:#5b4208;font-size:12px;font-weight:900;cursor:pointer}.ljw-v16-clinical-buttons button:active{background:#f3dfad}
#ljwClinicalModalV16{position:fixed;inset:0;z-index:2147483644;display:none;align-items:center;justify-content:center;padding:8px;background:rgba(12,30,34,.83);color-scheme:light;forced-color-adjust:none}#ljwClinicalModalV16.open{display:flex}.ljw-v16-clinical-card{width:min(920px,calc(100vw - 12px));max-height:calc(100dvh - 12px);display:flex;flex-direction:column;background:#fff;color:#203638;border:2px solid #087f86;border-radius:18px;box-shadow:0 26px 90px rgba(0,0,0,.45);overflow:hidden}.ljw-v16-clinical-head{padding:18px 20px 13px;border-bottom:1px solid #d7e5e6}.ljw-v16-clinical-head h2{margin:0;color:#087f86;font-size:24px}.ljw-v16-clinical-head p{margin:7px 0 0;color:#607274;font-size:14px;font-weight:800}.ljw-v16-clinical-body{padding:15px 18px;overflow:auto}.ljw-v16-field{display:grid;grid-template-columns:165px 1fr;gap:10px;align-items:center;margin-bottom:10px}.ljw-v16-field label{font-size:14px;font-weight:900;color:#29484d}.ljw-v16-field input,.ljw-v16-field select{width:100%;min-height:45px;padding:0 11px;border:2px solid #a8c5c8;border-radius:10px;background:#fff;color:#203638;font-size:16px;font-weight:800}.ljw-v16-field input[type="checkbox"]{width:24px;min-height:24px}.ljw-v16-check{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:900}.ljw-v16-sextants{display:flex;flex-wrap:wrap;gap:5px}.ljw-v16-sextants button{min-height:34px;padding:3px 9px;border:1px solid #9ab7bb;border-radius:7px;background:#edf7f7;color:#31545a;font-size:12px;font-weight:900;cursor:pointer}.ljw-v16-selected{padding:10px 12px;border-radius:9px;background:#eef7f8;color:#164c52;font-size:14px;font-weight:900;word-break:break-word}.ljw-v16-clinical-actions{display:grid;grid-template-columns:1fr 1.4fr;gap:10px;padding:14px 18px 18px;border-top:1px solid #d7e5e6}.ljw-v16-clinical-actions button{min-height:57px;border:0;border-radius:13px;font-size:18px;font-weight:900;cursor:pointer}.ljw-v16-clinical-cancel{background:#edf3f3;color:#425456}.ljw-v16-clinical-apply{background:#087f86;color:#fff}.ljw-v16-fullarch-oval{position:absolute;left:7%;right:7%;top:16%;bottom:16%;border:.45mm solid #087780;border-radius:50%;box-sizing:border-box}.ljw-v16-date-hidden{color:transparent!important}.ljw-v16-date-hidden::after{content:""}
@media(max-width:760px){#ljwClinicalModalV16{padding:0}.ljw-v16-clinical-card{width:100%;height:100dvh;max-height:none;border-radius:0}.ljw-v16-field{grid-template-columns:120px 1fr}.ljw-v16-clinical-buttons button{font-size:11px}}
@media print{#ljwClinicalModalV16,.ljw-v16-clinical-bar{display:none!important}}
`;doc.head.appendChild(style);

  const clone=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
  const clean=value=>String(value??'').replace(/\s+/g,' ').trim();
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const today=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}.${p(d.getMonth()+1)}.${p(d.getDate())}`;};
  function readState(){try{const state=JSON.parse(typedTag.textContent||'{}')||{};if(!Array.isArray(state.entries))state.entries=[];return state;}catch(_){return {version:4,entries:[]};}}
  function writeState(state){state.version=Math.max(Number(state.version)||0,4);typedTag.textContent=JSON.stringify(state).replace(/<\//g,'<\\/');window.__LJW_TYPED_RECORD_DATA__=clone(state);window.dispatchEvent(new MessageEvent('message',{data:{type:'LJW_APPLY_CHART_RETURN',payload:{chartState:{typedRecords:state}}}}));}
  const order=['18','17','16','15','14','13','12','11','21','22','23','24','25','26','27','28','48','47','46','45','44','43','42','41','31','32','33','34','35','36','37','38'];
  function selectedTeeth(){const selected=new Set([...doc.querySelectorAll('#ljwFdiGridV15 button.selected')].map(button=>button.dataset.tooth));return order.filter(tooth=>selected.has(tooth));}
  function selectTeeth(teeth){const wanted=new Set(teeth);doc.querySelectorAll('#ljwFdiGridV15 button[data-tooth]').forEach(button=>{const on=wanted.has(button.dataset.tooth);button.classList.toggle('selected',on);});doc.getElementById('ljwFdiSelectedV15').textContent=teeth.length?teeth.map(t=>'#'+t).join(', '):'치식 선택 없음';}
  const sextants={maxRight:['18','17','16','15','14'],maxAnterior:['13','12','11','21','22','23'],maxLeft:['24','25','26','27','28'],mandLeft:['38','37','36','35','34'],mandAnterior:['33','32','31','41','42','43'],mandRight:['44','45','46','47','48']};
  function anesthesiaZone(tooth,proc){if(proc==='implant'&&/^[34]/.test(tooth))return 'infiltration';if(['13','12','11','21','22','23','33','32','31','41','42','43'].includes(tooth))return 'infiltration';if(['14','15','16','17','18','24','25','26','27','28'].includes(tooth))return 'superior';if(['34','35','36','37','38','44','45','46','47','48'].includes(tooth))return 'inferior';return 'none';}
  function anesthesiaText(zone,qty){if(zone==='infiltration')return `Infiltration anesthesia with 1:100,000 lidocaine (${qty}).`;if(zone==='superior')return `Superior alveolar nerve block anesthesia with 1:100,000 lidocaine (${qty}).`;if(zone==='inferior')return `Inferior alveolar nerve block anesthesia with 1:100,000 lidocaine (${qty}).`;return '';}
  function groupByZone(teeth,proc){const map=new Map();teeth.forEach(tooth=>{const zone=anesthesiaZone(tooth,proc);if(!map.has(zone))map.set(zone,[]);map.get(zone).push(tooth);});return [...map.entries()].map(([zone,list])=>({zone,teeth:list}));}
  function stripLeadingTeeth(text){return clean(String(text||'').replace(/^(?:#\s*[1-4][1-8](?:\s*[,/·-]\s*#?\s*[1-4][1-8])*\s*)+/,'').replace(/^[-:·,\s]+/,''));}
  function normalizeExisting(){const state=readState();let changed=false;state.entries.forEach(entry=>{if(entry.location&&/#\s*[1-4][1-8]/.test(entry.treatment||'')){const next=stripLeadingTeeth(entry.treatment);if(next!==entry.treatment){entry.treatment=next;changed=true;}}});if(changed){typedTag.textContent=JSON.stringify(state).replace(/<\//g,'<\\/');window.__LJW_TYPED_RECORD_DATA__=clone(state);}return state;}

  function planText(){let text='';try{text+=JSON.stringify(JSON.parse(window.name||'{}'));}catch(_){}try{text+=doc.getElementById('embeddedChartData')?.textContent||'';}catch(_){}return text;}
  function detectImplantSurface(){const text=planText();if(/(?:implant|임플란트)\s*C\b/i.test(text))return 'CA';if(/(?:implant|임플란트)\s*(?:A|B)\b/i.test(text))return 'SA';return 'SA';}
  function nextOptions(proc,post){
    const map={inlayPrep:['Inlay setting','Remaining treatment'],inlaySet:['Follow-up','Remaining treatment'],implant:['Stitch out','Implant 2nd surgery','Impression','Final prosthesis'],curettage:['Curettage on another area','Periodontal reevaluation','Root planing'],scaling:['Root planing','Curettage','Periodontal reevaluation','Recall'],rootPlaning:['Root planing on another area','Curettage','Periodontal reevaluation'],endo1:['Endo 2nd','Canal obturation and core build-up'],endo2:['Endo 3rd / Canal obturation','Additional canal treatment'],endo3:[post&&post!=='none'?`${post} and core`:'Crown prep','Follow-up'],oneVisit:[post&&post!=='none'?`${post} and core`:'Crown prep','Follow-up']};return map[proc]||['Remaining treatment'];
  }

  const bar=doc.createElement('div');bar.className='ljw-v16-clinical-bar';bar.innerHTML='<b>임상 쇼트컷</b><div class="ljw-v16-clinical-buttons"></div>';const tabs=doc.getElementById('ljwShortcutTabsV15');panel.insertBefore(bar,tabs);
  const clinicalButtons=[['inlayPrep','Inlay Prep'],['inlaySet','Inlay Setting'],['implant','Implant Placement'],['curettage','Curettage'],['scaling','Scaling'],['rootPlaning','Root Planing'],['endo1','Endo 1st'],['endo2','Endo 2nd'],['endo3','Endo 3rd / Obturation'],['oneVisit','One-visit Endo']];
  const buttonHost=bar.querySelector('.ljw-v16-clinical-buttons');clinicalButtons.forEach(([id,label])=>{const button=doc.createElement('button');button.type='button';button.textContent=label;button.dataset.proc=id;button.onclick=()=>openClinical(id);buttonHost.appendChild(button);});

  const modal=doc.createElement('div');modal.id='ljwClinicalModalV16';modal.innerHTML='<div class="ljw-v16-clinical-card"><div class="ljw-v16-clinical-head"><h2 id="ljwClinicalTitleV16">임상 차팅</h2><p id="ljwClinicalGuideV16"></p></div><div class="ljw-v16-clinical-body" id="ljwClinicalBodyV16"></div><div class="ljw-v16-clinical-actions"><button type="button" class="ljw-v16-clinical-cancel">취소</button><button type="button" class="ljw-v16-clinical-apply">진료기록 입력</button></div></div>';doc.body.appendChild(modal);
  const title=doc.getElementById('ljwClinicalTitleV16'),guide=doc.getElementById('ljwClinicalGuideV16'),body=doc.getElementById('ljwClinicalBodyV16');let currentProc='';
  const field=(label,html)=>`<div class="ljw-v16-field"><label>${label}</label><div>${html}</div></div>`;
  const qtyField=()=>field('Lidocaine 수량','<select id="ljwQtyV16"><option>1A</option><option selected>2A</option><option>3A</option><option>4A</option></select>');
  const sextantField=()=>field('분악 빠른 선택','<div class="ljw-v16-sextants"><button type="button" data-sextant="maxRight">상악 우측</button><button type="button" data-sextant="maxAnterior">상악 전치</button><button type="button" data-sextant="maxLeft">상악 좌측</button><button type="button" data-sextant="mandLeft">하악 좌측</button><button type="button" data-sextant="mandAnterior">하악 전치</button><button type="button" data-sextant="mandRight">하악 우측</button></div>');
  function renderFields(proc){
    const teeth=selectedTeeth();let html=field('선택 치식',`<div class="ljw-v16-selected" id="ljwClinicalSelectedV16">${teeth.length?teeth.map(t=>'#'+t).join(', '):'선택 없음'}</div>`);
    if(proc==='inlayPrep')html+=field('재료','<select id="ljwMaterialV16"><option>E.max</option><option>Hybrid</option><option>Tescera</option><option>Gold</option></select>')+qtyField();
    if(proc==='inlaySet')html+=field('재료','<select id="ljwMaterialV16"><option>E.max</option><option>Hybrid</option><option>Tescera</option><option>Gold</option></select>');
    if(proc==='implant')html+=field('Fixture surface',`<select id="ljwSurfaceV16"><option ${detectImplantSurface()==='SA'?'selected':''}>SA</option><option ${detectImplantSurface()==='CA'?'selected':''}>CA</option><option>HA</option></select>`)+field('직경 Ø(mm)','<input id="ljwDiameterV16" value="4.5" inputmode="decimal">')+field('길이(mm)','<input id="ljwLengthV16" value="10" inputmode="decimal">')+field('골이식','<label class="ljw-v16-check"><input id="ljwBoneV16" type="checkbox"> OSSTEM SureOss 사용</label>')+qtyField();
    if(proc==='curettage')html+=sextantField()+qtyField();
    if(proc==='scaling')html+=field('범위','<div class="ljw-v16-selected">전악 — LOCATION에 큰 타원으로 표시</div>');
    if(proc==='rootPlaning')html+=sextantField()+field('마취','<label class="ljw-v16-check"><input id="ljwAnesV16" type="checkbox"> 마취 추가</label>')+qtyField();
    if(['endo1','oneVisit'].includes(proc))html+=field('근관 수','<select id="ljwCanalsV16"><option>1</option><option>2</option><option selected>3</option><option>4</option></select>')+field('Working length','<input id="ljwWlV16" placeholder="예: MB 20, DB 19, P 21 mm">')+qtyField()+field('MTA','<label class="ljw-v16-check"><input id="ljwMtaV16" type="checkbox"> MTA 사용</label>')+field('Post 계획','<select id="ljwPostV16"><option value="none">Post 없음</option><option>Cast post</option><option>Screw post</option><option>Fiber post</option></select>');
    if(proc==='endo2')html+=field('마취','<label class="ljw-v16-check"><input id="ljwAnesV16" type="checkbox"> 마취 추가</label>')+qtyField()+field('MTA','<label class="ljw-v16-check"><input id="ljwMtaV16" type="checkbox"> MTA 사용</label>');
    if(proc==='endo3')html+=field('마취','<label class="ljw-v16-check"><input id="ljwAnesV16" type="checkbox"> 마취 추가</label>')+qtyField()+field('MTA','<label class="ljw-v16-check"><input id="ljwMtaV16" type="checkbox"> MTA 사용</label>')+field('Post 계획','<select id="ljwPostV16"><option value="none">Post 없음</option><option>Cast post</option><option>Screw post</option><option>Fiber post</option></select>');
    html+=field('NEXT Tx 추천','<select id="ljwNextV16"></select>');body.innerHTML=html;
    body.querySelectorAll('[data-sextant]').forEach(button=>button.onclick=()=>{selectTeeth(sextants[button.dataset.sextant]);doc.getElementById('ljwClinicalSelectedV16').textContent=sextants[button.dataset.sextant].map(t=>'#'+t).join(', ');});
    const post=doc.getElementById('ljwPostV16'),next=doc.getElementById('ljwNextV16');function fillNext(){next.innerHTML=nextOptions(proc,post?.value).map(value=>`<option>${esc(value)}</option>`).join('');}post?.addEventListener('change',fillNext);fillNext();
  }
  function openClinical(proc){currentProc=proc;const labels=Object.fromEntries(clinicalButtons);title.textContent=labels[proc];guide.textContent='FDI는 LOCATION에만 표시되고, 같은 날짜는 첫 줄에 한 번만 표시됩니다.';renderFields(proc);modal.classList.add('open');}
  function closeClinical(){modal.classList.remove('open');}
  modal.querySelector('.ljw-v16-clinical-cancel').onclick=closeClinical;

  function addEntry(state,{location='',treatment='',nextTx='',fullArch=false,date=today()}){const id='clinical-'+Date.now()+'-'+Math.random().toString(36).slice(2,8);state.entries.push({id,selectionId:id,page:'3',row:0,date,location:fullArch?'FULL_ARCH':location,treatment:stripLeadingTeeth(treatment),nextTx,charge:'',fullArch,source:'clinical-v16',createdAt:new Date().toISOString()});}
  function wlText(){const raw=clean(doc.getElementById('ljwWlV16')?.value||'');return raw?`Working length: ${raw}.`:'';}
  function mtaText(){return doc.getElementById('ljwMtaV16')?.checked?'MTA application was performed.':'';}
  function postValue(){return doc.getElementById('ljwPostV16')?.value||'none';}
  function entryGroups(proc,teeth){if(!teeth.length)return[];if(['inlaySet'].includes(proc))return[{zone:'none',teeth}];if(proc==='implant')return groupByZone(teeth,'implant');if(['rootPlaning','endo2','endo3'].includes(proc)&&!doc.getElementById('ljwAnesV16')?.checked)return[{zone:'none',teeth}];return groupByZone(teeth,proc);}
  function buildClinical(){
    const proc=currentProc,teeth=selectedTeeth(),requires=!['scaling'].includes(proc);if(requires&&!teeth.length)throw new Error('먼저 FDI 치아 또는 분악을 선택해 주세요.');
    const qty=doc.getElementById('ljwQtyV16')?.value||'1A',nextTx=doc.getElementById('ljwNextV16')?.value||'',material=doc.getElementById('ljwMaterialV16')?.value||'',surface=doc.getElementById('ljwSurfaceV16')?.value||'SA',diameter=clean(doc.getElementById('ljwDiameterV16')?.value||'4.5'),length=clean(doc.getElementById('ljwLengthV16')?.value||'10'),canals=doc.getElementById('ljwCanalsV16')?.value||'3';
    const state=normalizeExisting();const groups=entryGroups(proc,teeth);let first=true;
    if(proc==='scaling'){addEntry(state,{fullArch:true,treatment:'Full mouth scaling and oral hygiene instruction.',nextTx});return state;}
    groups.forEach(group=>{
      const anes=group.zone!=='none'?anesthesiaText(group.zone,qty):'';let tx='';
      if(proc==='inlayPrep')tx=`${anes} ${material} inlay prep and impression. Temporary filling.`;
      if(proc==='inlaySet')tx=`${material} inlay try-in and occlusal adjustment. Cementation with ${material==='Gold'?'FujiCEM':'Unicem'}.`;
      if(proc==='implant')tx=`${anes} Implantation with OSSTEM TSIII ${surface} fixture. Fixture: Ø${diameter} × ${length} mm. ${doc.getElementById('ljwBoneV16')?.checked?'Bone graft with OSSTEM SureOss. ':''}Suture with Dafilon 4-0. Postoperative instructions were given.`;
      if(proc==='curettage')tx=`${anes} Subgingival curettage and root planing. Periodontal pocket debridement and irrigation. Hemostasis and postoperative instructions were given.`;
      if(proc==='rootPlaning')tx=`${anes} Root planing. Subgingival calculus and contaminated root surface were removed. Oral hygiene instruction was given.`;
      if(proc==='endo1')tx=`${anes} Periapical radiograph for diagnosis. Rubber dam isolation. Access opening and pulpectomy. Working length determination with apex locator. ${wlText()} Periapical radiograph for working length confirmation. ${canals} canal(s) were identified. Canal enlargement with ProFile 0.06 taper up to #30. Canal irrigation with NaOCl. Intracanal medication and temporary filling. ${mtaText()}`;
      if(proc==='endo2')tx=`${anes} Rubber dam isolation. Previous temporary filling was removed. Canal enlargement with ProFile 0.06 taper up to #30. Canal irrigation with NaOCl. Intracanal medication and temporary filling. ${mtaText()}`;
      if(proc==='endo3')tx=`${anes} Rubber dam isolation. Final canal irrigation and drying. Canal obturation with gutta-percha and sealer. Core build-up was performed. ${mtaText()} Postoperative periapical radiograph was taken.`;
      if(proc==='oneVisit')tx=`${anes} Periapical radiograph for diagnosis. Rubber dam isolation. Access opening and pulpectomy. Working length determination with apex locator. ${wlText()} Periapical radiograph for working length confirmation. ${canals} canal(s) were identified. Canal enlargement with ProFile 0.06 taper up to #30. Final canal irrigation and drying. Canal obturation with gutta-percha and sealer. Core build-up was performed. ${mtaText()} Postoperative periapical radiograph was taken.`;
      addEntry(state,{location:group.teeth.map(t=>'#'+t).join(','),treatment:clean(tx),nextTx:first?nextTx:'',date:today()});first=false;
    });return state;
  }
  modal.querySelector('.ljw-v16-clinical-apply').onclick=()=>{try{const activePage=doc.querySelector('.page.active')?.dataset.page||'3';const state=buildClinical();writeState(state);closeClinical();restorePage(activePage);setTimeout(()=>saveButton.click(),420);}catch(error){alert(error?.message||'진료기록 입력에 실패했습니다.');}};

  function restorePage(pageId){[40,120,260,520,900].forEach(delay=>setTimeout(()=>pageButtons.querySelector(`[data-page="${pageId}"]`)?.click(),delay));}
  panel.addEventListener('pointerdown',event=>{const button=event.target.closest?.('.ljw-shortcut-buttons-v15 button,.ljw-v16-clinical-buttons button');if(!button)return;const page=doc.querySelector('.page.active')?.dataset.page;if(Number(page)>=3)setTimeout(()=>restorePage(page),0);},true);

  function postProcessRows(){
    doc.querySelectorAll('.page[data-page] .ljw-v11-record-layer,.page[data-page] .ljw-v10-record-layer').forEach(layer=>{
      let lastDate='';
      [...layer.children].forEach(row=>{
        const dateCell=row.querySelector('.ljw-v11-date,.ljw-v10-date'),location=row.querySelector('.ljw-v11-location,.ljw-v10-location'),treatment=row.querySelector('.ljw-v11-treatment,.ljw-v10-treatment');if(!dateCell||!location||!treatment)return;
        const date=clean(dateCell.textContent);if(date){if(date===lastDate)dateCell.classList.add('ljw-v16-date-hidden');else{dateCell.classList.remove('ljw-v16-date-hidden');lastDate=date;}}
        const tx=clean(treatment.textContent);treatment.textContent=stripLeadingTeeth(tx);
        if(/panorama|파노라마|full mouth scaling|전악.*(?:scaling|치주)|scaling and oral hygiene/i.test(tx)){location.innerHTML='<div class="ljw-v16-fullarch-oval"></div>';location.style.position='relative';}
      });
    });
  }
  normalizeExisting();postProcessRows();
  new MutationObserver(()=>setTimeout(postProcessRows,30)).observe(workspace,{childList:true,subtree:true});
}

function inject(frame){try{const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV16RecordsRuntime'))return;const script=doc.createElement('script');script.id='ljwChartV16RecordsRuntime';script.textContent=`(${installChartV16Records.toString()})();`;doc.documentElement.appendChild(script);}catch(error){console.warn('진료기록 임상규칙 적용 실패',error);}}
function bind(){const frame=document.getElementById('chartFrame');if(frame&&!frame.__ljwV16RecordsBound){frame.__ljwV16RecordsBound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();setTimeout(bind,1950);
})();
