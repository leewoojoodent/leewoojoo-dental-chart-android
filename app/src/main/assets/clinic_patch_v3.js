(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V3_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V3_BOOTED__=true;

function installChartV3(){
  if(window.__LJW_CHART_V3_PATCHED__)return;
  const doc=document;
  const recordHeads=[...doc.querySelectorAll('.record-head,.record-header')];
  if(!recordHeads.length){setTimeout(installChartV3,70);return;}
  window.__LJW_CHART_V3_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV3Style';
  style.textContent=`
/* 첨부 원본처럼 진료기록을 페이지 처음부터 끝까지 동일한 줄 간격으로 배치 */
.page[data-page="3"] .record-sheet,.page[data-page="4"] .record-sheet{padding:4mm 3mm 1.2mm!important}
.page[data-page="3"] .record,.page[data-page="4"] .record{height:100%!important;border-left:.2mm solid #b8d3d5!important;border-right:.2mm solid #b8d3d5!important;border-bottom:.2mm solid #b8d3d5!important;background:#fff!important}
.page[data-page="3"] .record-head,.page[data-page="4"] .record-head{height:9mm!important;grid-template-columns:12% 12% 52% 12% 12%!important;background:#eaf5f6!important;color:#087780!important;font-size:7.5pt!important;font-weight:900!important;border-bottom:.28mm solid #59aeb4!important}
.page[data-page="3"] .record-head>div,.page[data-page="4"] .record-head>div{border-right:.2mm solid #76b8bd!important}
.page[data-page="3"] .record-body,.page[data-page="4"] .record-body{top:9mm!important;left:0!important;right:0!important;bottom:0!important;background-image:
 linear-gradient(to right,transparent 0,transparent calc(12% - .1mm),#86bec2 calc(12% - .1mm),#86bec2 calc(12% + .1mm),transparent calc(12% + .1mm),transparent calc(18% - .08mm),#b5d4d6 calc(18% - .08mm),#b5d4d6 calc(18% + .08mm),transparent calc(18% + .08mm),transparent calc(24% - .1mm),#86bec2 calc(24% - .1mm),#86bec2 calc(24% + .1mm),transparent calc(24% + .1mm),transparent calc(76% - .1mm),#86bec2 calc(76% - .1mm),#86bec2 calc(76% + .1mm),transparent calc(76% + .1mm),transparent calc(88% - .1mm),#86bec2 calc(88% - .1mm),#86bec2 calc(88% + .1mm),transparent calc(88% + .1mm)),
 repeating-linear-gradient(to bottom,transparent 0,transparent 8.78mm,#b9d5d7 8.78mm,#b9d5d7 9mm)!important}
.page[data-page="3"] .record-body:before,.page[data-page="4"] .record-body:before{display:none!important}
.page[data-page="3"] .major-lines,.page[data-page="4"] .major-lines,.page[data-page="3"] .location-ticks,.page[data-page="4"] .location-ticks{display:none!important}
/* 구형 입력식 진료기록에도 같은 양식을 적용 */
.page[data-page="3"] .record-page-title,.page[data-page="4"] .record-page-title,.page[data-page="3"] .footer-note,.page[data-page="4"] .footer-note{display:none!important}
.page[data-page="3"] .page-content,.page[data-page="4"] .page-content{padding:4mm 3mm 1.2mm!important}
.page[data-page="3"] .record-header,.page[data-page="4"] .record-header{height:9mm!important;grid-template-columns:12% 12% 52% 12% 12%!important;background:#eaf5f6!important;color:#087780!important;font-size:7.5pt!important;border-color:#76b8bd!important}
.page[data-page="3"] .record-table,.page[data-page="4"] .record-table{height:calc(100% - 9mm)!important;display:grid!important;grid-template-rows:repeat(29,1fr)!important;border-color:#b8d3d5!important}
.page[data-page="3"] .record-row,.page[data-page="4"] .record-row{min-height:0!important;grid-template-columns:12% 12% 52% 12% 12%!important;border-bottom:.2mm solid #b9d5d7!important}
.page[data-page="3"] .record-row>div,.page[data-page="4"] .record-row>div{border-right:.2mm solid #86bec2!important;padding:.7mm!important}
.page[data-page="3"] .location-cell,.page[data-page="4"] .location-cell{background:linear-gradient(to right,transparent calc(50% - .08mm),#b5d4d6 calc(50% - .08mm),#b5d4d6 calc(50% + .08mm),transparent calc(50% + .08mm))!important}
@media print{.page[data-page="3"] .record-sheet,.page[data-page="4"] .record-sheet,.page[data-page="3"] .page-content,.page[data-page="4"] .page-content{padding:4mm 3mm 1.2mm!important}}
`;
  doc.head.appendChild(style);

  /* 구형 입력형 진료기록은 페이지 끝까지 행을 채웁니다. */
  ['recordTable3','recordTable4'].forEach((id,pageIndex)=>{
    const box=doc.getElementById(id);if(!box)return;
    const prefix=pageIndex===0?'r3':'r4';
    for(let i=box.children.length+1;i<=29;i++){
      const row=doc.createElement('div');row.className='record-row';
      row.innerHTML=`<div><input data-field="${prefix}_${i}_date"></div><div class="location-cell"><div></div><div></div><input data-field="${prefix}_${i}_loc" style="position:absolute;inset:0;border:0;background:transparent;text-align:center;z-index:2"></div><div><textarea data-field="${prefix}_${i}_tx"></textarea></div><div><input data-field="${prefix}_${i}_next"></div><div><input data-field="${prefix}_${i}_charge" inputmode="numeric"></div>`;
      box.appendChild(row);
    }
    try{
      const saved=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}')?.fields||{};
      box.querySelectorAll('[data-field]').forEach(el=>{if(Object.prototype.hasOwnProperty.call(saved,el.dataset.field))el.value=saved[el.dataset.field]??'';});
    }catch(_){}
  });

  /* 차트 안의 모든 표시 글자를 현재 크기에서 정확히 1pt 키웁니다. */
  function enlargeOnePoint(root){
    const nodes=[root,...(root.querySelectorAll?.('*')||[])];
    nodes.forEach(el=>{
      if(!(el instanceof HTMLElement)||el.dataset.ljwFontPlusOne==='1')return;
      if(['SCRIPT','STYLE','CANVAS','SVG','PATH','BR','HR','IFRAME'].includes(el.tagName))return;
      const directText=[...el.childNodes].some(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
      const form=/^(INPUT|TEXTAREA|SELECT|OPTION|BUTTON)$/.test(el.tagName);
      if(!directText&&!form)return;
      const size=parseFloat(getComputedStyle(el).fontSize);
      if(Number.isFinite(size)&&size>0){el.style.fontSize=(size+96/72)+'px';el.dataset.ljwFontPlusOne='1';}
    });
  }
  enlargeOnePoint(doc.body);
  const observer=new MutationObserver(records=>records.forEach(record=>record.addedNodes.forEach(node=>{if(node.nodeType===1)enlargeOnePoint(node);}))); 
  observer.observe(doc.body,{childList:true,subtree:true});
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV3Runtime'))return;
    const script=doc.createElement('script');script.id='ljwChartV3Runtime';script.textContent=`(${installChartV3.toString()})();`;doc.documentElement.appendChild(script);
  }catch(err){console.warn('차트 V3 기능 적용 실패',err);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV3Bound){frame.__ljwV3Bound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,300);
})();

/* V4: LOCATION FDI 십자가 및 내원경위 소개·광고·기타 입력 */
(()=>{
  if(document.getElementById('ljwClinicPatchV4Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV4Loader';
  script.src='clinic_patch_v4.js';
  document.head.appendChild(script);
})();

/* V5: 내원경위 간격 보정 및 진료기록 페이지 자동 추가 */
(()=>{
  if(document.getElementById('ljwClinicPatchV5Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV5Loader';
  script.src='clinic_patch_v5.js';
  document.head.appendChild(script);
})();

/* V7: 견적 화면에서 동의·치료계획으로 돌아가기 */
(()=>{
  if(document.getElementById('ljwClinicPatchV7Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV7Loader';
  script.src='clinic_patch_v7.js';
  document.head.appendChild(script);
})();

/* V9: 멈춤 없는 오늘치료 직접 차팅 및 진료별 FDI 묶음 */
(()=>{
  if(document.getElementById('ljwClinicPatchV9Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV9Loader';
  script.src='clinic_patch_v9.js';
  document.head.appendChild(script);
})();

/* V10: LOCATION FDI 사분면 표시, 긴 차팅 다음 줄 연속, 글자 3단계 확대 */
(()=>{
  if(document.getElementById('ljwClinicPatchV10Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV10Loader';
  script.src='clinic_patch_v10.js';
  document.head.appendChild(script);
})();

/* V11: FDI 방향 교정 및 술식별 마취 자동입력 */
(()=>{
  if(document.getElementById('ljwClinicPatchV11Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV11Loader';
  script.src='clinic_patch_v11.js';
  document.head.appendChild(script);
})();

/* V12: Inlay도 술식별 마취 자동입력에 포함 */
(()=>{
  if(document.getElementById('ljwClinicPatchV12Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV12Loader';
  script.src='clinic_patch_v12.js';
  document.head.appendChild(script);
})();

/* V13: Crown 마취 보강 및 입력란별 키패드·문자 키보드 우선 표시 */
(()=>{
  if(document.getElementById('ljwClinicPatchV13Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV13Loader';
  script.src='clinic_patch_v13.js';
  document.head.appendChild(script);
})();
