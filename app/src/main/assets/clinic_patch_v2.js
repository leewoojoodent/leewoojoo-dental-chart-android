(()=>{
  try{
    if(!window.__LJW_CLINIC_PATCH_V0_BOOTED__){
      const xhr=new XMLHttpRequest();
      xhr.open('GET','clinic_patch_v0.js',false);
      xhr.send(null);
      if(xhr.status===0||(xhr.status>=200&&xhr.status<300))(0,eval)(xhr.responseText);
    }
  }catch(err){console.warn('앱 전용 차트 사전 저장 기능 로드 실패',err);}
})();

(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V2_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V2_BOOTED__=true;

const APP_EXTENSION='.lwjchart';
const APP_MIME='application/vnd.leewoojoodental.chart';
const nativeAdd=(type,listener,options)=>EventTarget.prototype.addEventListener.call(window,type,listener,options);
const safePart=value=>String(value||'').trim().replace(/[\\/:*?"<>|]+/g,'_')||'환자';
const cloneObject=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
const getChartWindow=()=>document.getElementById('chartFrame')?.contentWindow;
const getReferral=()=>{
  try{const v=getChartWindow()?.__LJW_REFERRAL_DETAILS__||{};return {intro:String(v.intro||''),other:String(v.other||'')};}
  catch(_){return {intro:'',other:''};}
};
function attachReferral(payload){
  if(!payload||typeof payload!=='object')return;
  const details=getReferral();
  payload.chartState={...(payload.chartState||{}),referralDetails:(details.intro||details.other)?details:(payload.chartState?.referralDetails||details)};
}
function blobToBase64(blob){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||'').split(',').pop()||'');reader.onerror=()=>reject(reader.error||new Error('파일 변환 실패'));reader.readAsDataURL(blob);});}
function parseTag(doc,selector,fallback){try{return JSON.parse(doc.querySelector(selector)?.textContent||'');}catch(_){return fallback;}}
function buildAppChartHtml(standaloneHtml,explicitName,explicitChart){
  const parsed=new DOMParser().parseFromString(standaloneHtml,'text/html');
  const data=parseTag(parsed,'#embeddedChartData',{})||{};
  const meta={...(data.meta||{})};
  if(explicitName)meta.patientName=explicitName;
  if(explicitChart)meta.chartNumber=explicitChart;
  const savedMobile=parsed.querySelector('#ljwMobileNumberV25');
  meta.mobileNumber=String(savedMobile?.getAttribute('value')||savedMobile?.value||meta.mobileNumber||'').replace(/[^0-9-]/g,'').slice(0,14);
  const savedHome=parsed.querySelector('#ljwHomeNumberV27');
  meta.homePhone=String(savedHome?.getAttribute('value')||savedHome?.value||meta.homePhone||'').replace(/[^0-9-]/g,'').slice(0,14);
  const savedWork=parsed.querySelector('#ljwWorkNumberV28');
  meta.workPhone=String(savedWork?.getAttribute('value')||savedWork?.value||meta.workPhone||'').replace(/[^0-9-]/g,'').slice(0,14);
  const checkedIndices=[...parsed.querySelectorAll('.choice,.check-option')].map((el,index)=>el.classList.contains('checked')?index:-1).filter(index=>index>=0);
  const signatureStrokes=parseTag(parsed,'#ljwSignatureData',data.signatureStrokes||[])||[];
  const referralDetails=parseTag(parsed,'#ljwReferralData',data.referralDetails||{})||{};
  const chartState={meta,strokes:data.strokes||{},checkedIndices,treatmentPlan:data.treatmentPlan||{},signatureStrokes:Array.isArray(signatureStrokes)?signatureStrokes:[],referralDetails:{intro:String(referralDetails.intro||''),other:String(referralDetails.other||'')}};
  const chartReturnPayload={source:'leewoojoo-electronic-chart',version:9,patientName:meta.patientName||'',residentNumber:meta.residentNumber||'',address:meta.address||'',visitDate:meta.visitDate||'',chartNumber:meta.chartNumber||'',chartState,transferredAt:new Date().toISOString()};
  const clone=document.documentElement.cloneNode(true);
  clone.querySelectorAll('iframe').forEach(frame=>frame.removeAttribute('src'));
  const stateTag=clone.querySelector('#integratedState');
  if(!stateTag)throw new Error('앱 전용 차트 저장 위치를 찾지 못했습니다.');
  stateTag.textContent=JSON.stringify({chartReturnPayload,estimateData:null,savedAt:new Date().toISOString()}).replace(/</g,'\\u003C');
  return '<!doctype html>\n'+clone.outerHTML;
}
async function saveAsAppChart(event,d){
  event.stopImmediatePropagation();
  event.preventDefault?.();
  try{
    const standaloneHtml=await d.blob.text();
    const appHtml=buildAppChartHtml(standaloneHtml,d.patientName,d.chartNumber);
    const name=safePart(d.patientName||'환자');
    const chart=safePart(d.chartNumber||'차트번호');
    const fileName=`${name}_${chart}${APP_EXTENSION}`;
    if(!(window.ClinicAndroid&&typeof window.ClinicAndroid.savePatientRecord==='function'))throw new Error('최신 APK의 앱 전용 저장 기능이 필요합니다.');
    const b64=await blobToBase64(new Blob([appHtml],{type:APP_MIME}));
    const resultText=window.ClinicAndroid.savePatientRecord(b64,fileName,APP_MIME,name,chart);
    let result={};try{result=JSON.parse(resultText||'{}');}catch(_){result={ok:false,message:resultText||'저장 실패'};}
    if(!result.ok){if(result.needsFolder)window.ClinicAndroid.choosePatientFolder();throw new Error(result.message||'앱 전용 차트를 저장하지 못했습니다.');}
    try{event.source?.postMessage({type:'LJW_NATIVE_SAVE_DONE',requestId:d.requestId||'',result},'*');}catch(_){}
    try{window.ClinicAndroid.showToast(result.message||'앱 전용 차트를 저장했습니다.');}catch(_){}
  }catch(err){
    const result={ok:false,message:err?.message||'앱 전용 차트 저장 실패'};
    try{event.source?.postMessage({type:'LJW_NATIVE_SAVE_DONE',requestId:d.requestId||'',result},'*');}catch(_){}
    alert(result.message);
  }
}

nativeAdd('message',event=>{
  const d=event.data||{};
  if(d.type==='LJW_OPEN_ESTIMATE'&&d.payload)attachReferral(d.payload);
  if(d.type==='LJW_RETURN_CHART'&&d.payload)attachReferral(d.payload);
  if(d.type==='LJW_BUILD_PATIENT_HTML'&&d.payload?.chartReturnPayload)attachReferral(d.payload.chartReturnPayload);
  if(d.type==='LJW_DOWNLOAD_BLOB'&&d.blob&&/_진료차트\.html$/i.test(String(d.fileName||'')))void saveAsAppChart(event,d);
},true);

function installChartV2(){
  if(window.__LJW_CHART_V2_PATCHED__)return;
  const doc=document;
  const eraser=doc.getElementById('eraser');
  const penSize=doc.getElementById('penSize');
  const saveButton=doc.getElementById('saveHtml');
  const patientName=doc.getElementById('chartPatientName');
  const resident=doc.getElementById('chartResidentNumber');
  const address=doc.getElementById('chartAddress');
  const arrival=[...doc.querySelectorAll('.arrival .check-option')];
  const introOption=arrival.find(el=>String(el.textContent||'').replace(/\s/g,'').startsWith('소개('));
  const otherOption=arrival.find(el=>String(el.textContent||'').replace(/\s/g,'').startsWith('기타('));
  if(!eraser||!penSize||!saveButton||!introOption||!otherOption){setTimeout(installChartV2,60);return;}
  window.__LJW_CHART_V2_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV2Style';
  style.textContent=`
.referral-option{display:inline-flex!important;align-items:center;gap:.7mm;white-space:nowrap}.referral-detail-button{display:inline-block;width:42mm;max-width:42mm;height:6.3mm;padding:0 1.2mm;border:0;border-bottom:.25mm solid #55777a;border-radius:0;background:#fff;color:#22383a;font-size:7pt;font-weight:800;line-height:6mm;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;cursor:pointer}.referral-detail-button.empty{color:#829092;text-align:center}.referral-detail-button:active{background:#eef8f8}
.referral-modal{position:fixed;inset:0;z-index:6100;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(13,31,34,.72);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);overflow:hidden;color-scheme:light;forced-color-adjust:none}.referral-modal.open{display:flex}.referral-card{width:min(1300px,calc(100vw - 18px));height:min(520px,calc(100dvh - 18px));display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;gap:12px;padding:22px;background:#fff!important;color:#243638!important;border:2px solid #087f86;border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,.38);overflow:hidden}.referral-title{font-size:30px;font-weight:900;color:#087f86;line-height:1.15}.referral-guide{font-size:17px;font-weight:700;color:#5e6e70;line-height:1.35}.referral-large-input{width:100%;height:100%;min-height:160px;padding:22px;border:3px solid #74b7bb;border-radius:16px;background:#fff;color:#172627;font-size:34px;font-weight:800;line-height:1.35;resize:none;outline:none}.referral-large-input:focus{border-color:#087f86;box-shadow:0 0 0 4px rgba(8,127,134,.14)}.referral-actions{display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:12px}.referral-actions button{min-height:64px;border-radius:15px;border:1px solid #b7cbcd;font-size:21px;font-weight:900;cursor:pointer}#ljwReferralClear{background:#fff7f7;color:#a32a2a;border-color:#d8aaaa}#ljwReferralCancel{background:#f3f6f6;color:#46585a}#ljwReferralApply{background:#087f86;color:#fff;border-color:#087f86}body.referral-modal-open{overflow:hidden!important;touch-action:none!important}body.referral-modal-open .ink-layer{pointer-events:none!important}
@media(max-width:700px){.referral-modal{padding:5px}.referral-card{width:100%;height:calc(100dvh - 10px);padding:16px;border-radius:16px;gap:9px}.referral-title{font-size:25px}.referral-guide{font-size:15px}.referral-actions button{min-height:56px;font-size:18px}.referral-large-input{font-size:28px}}
@media print{.referral-modal{display:none!important}.referral-detail-button{border:0!important}}
`;
  doc.head.appendChild(style);

  let dataTag=doc.getElementById('ljwReferralData');
  if(!dataTag){dataTag=doc.createElement('script');dataTag.id='ljwReferralData';dataTag.type='application/json';dataTag.textContent='{}';doc.body.appendChild(dataTag);}
  const readInitial=()=>{
    try{const v=JSON.parse(dataTag.textContent||'{}');if(v&&(v.intro||v.other))return v;}catch(_){}
    try{const v=JSON.parse(window.name||'{}')?.chartState?.referralDetails;if(v)return v;}catch(_){}
    try{const v=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}')?.referralDetails;if(v)return v;}catch(_){}
    return {};
  };
  let details={intro:String(readInitial().intro||''),other:String(readInitial().other||'')};
  let editKey='intro';
  window.__LJW_REFERRAL_DETAILS__={...details};

  const markup=(label,key)=>`<span>${label}</span><span>(</span><button type="button" class="referral-detail-button" data-referral-key="${key}"></button><span>)</span>`;
  introOption.classList.add('referral-option');introOption.innerHTML=markup('소 개','intro');
  otherOption.classList.add('referral-option');otherOption.innerHTML=markup('기 타','other');

  const modal=doc.createElement('div');
  modal.id='ljwReferralModal';modal.className='referral-modal';modal.setAttribute('aria-hidden','true');
  modal.innerHTML='<div class="referral-card" role="dialog" aria-modal="true" aria-labelledby="ljwReferralTitle"><div id="ljwReferralTitle" class="referral-title">내원경위 내용 입력</div><div id="ljwReferralGuide" class="referral-guide">소개자 또는 기타 내용을 입력해 주세요.</div><textarea id="ljwReferralInput" class="referral-large-input" autocomplete="off"></textarea><div class="referral-actions"><button id="ljwReferralClear" type="button">지우기</button><button id="ljwReferralCancel" type="button">취소</button><button id="ljwReferralApply" type="button">입력 완료</button></div></div>';
  doc.body.insertBefore(modal,doc.body.firstChild);
  const title=doc.getElementById('ljwReferralTitle'),guide=doc.getElementById('ljwReferralGuide'),input=doc.getElementById('ljwReferralInput');

  let autoTimer=null,lastFingerprint='';
  const ready=()=>!!String(patientName?.value||'').trim()&&String(resident?.value||'').replace(/\D/g,'').length===13&&!!String(address?.value||'').trim();
  const fingerprint=()=>[patientName?.value||'',resident?.value||'',address?.value||'',details.intro,details.other].join('|');
  function scheduleAutoSave(){
    clearTimeout(autoTimer);
    autoTimer=setTimeout(()=>{
      if(!ready())return;
      const next=fingerprint();if(next===lastFingerprint)return;
      lastFingerprint=next;
      const status=doc.getElementById('status');if(status)status.textContent='환자정보 자동 저장 중…';
      saveButton.click();
    },1100);
  }
  [patientName,resident,address].forEach(field=>{field?.addEventListener('input',scheduleAutoSave);field?.addEventListener('change',scheduleAutoSave);});

  function saveDetails(){dataTag.textContent=JSON.stringify(details).replace(/<\//g,'<\\/');window.__LJW_REFERRAL_DETAILS__={...details};}
  function render(){
    doc.querySelectorAll('.referral-detail-button').forEach(button=>{const value=String(details[button.dataset.referralKey]||'').trim();button.textContent=value||'내용 입력';button.classList.toggle('empty',!value);button.title=value||'눌러서 내용을 입력하세요';});
    if(details.intro)introOption.classList.add('checked');
    if(details.other)otherOption.classList.add('checked');
    saveDetails();
  }
  function setDetails(value){details={intro:String(value?.intro||''),other:String(value?.other||'')};render();}
  window.__LJW_SET_REFERRAL_DETAILS__=setDetails;
  function openEditor(key){editKey=key;const intro=key==='intro';title.textContent=intro?'소개 내용 입력':'기타 내용 입력';guide.textContent=intro?'소개자 이름이나 소개 경위를 입력해 주세요.':'기타 내원경위를 입력해 주세요.';input.value=String(details[key]||'');modal.classList.add('open');modal.setAttribute('aria-hidden','false');doc.body.classList.add('referral-modal-open');requestAnimationFrame(()=>{input.focus();const n=input.value.length;try{input.setSelectionRange(n,n);}catch(_){}});}
  function closeEditor(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');doc.body.classList.remove('referral-modal-open');input.blur();}
  doc.querySelectorAll('.referral-detail-button').forEach(button=>button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();button.closest('.check-option')?.classList.add('checked');openEditor(button.dataset.referralKey);}));
  doc.getElementById('ljwReferralClear').addEventListener('click',()=>{input.value='';input.focus();});
  doc.getElementById('ljwReferralCancel').addEventListener('click',closeEditor);
  doc.getElementById('ljwReferralApply').addEventListener('click',()=>{details[editKey]=input.value.trim();render();closeEditor();scheduleAutoSave();});
  input.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeEditor();}});
  render();

  /* 지우개 얇게·보통·굵게를 모두 기존의 3배 크기로 변경 */
  const baseWidths=[1.3,2.1,3.5];
  function syncWidths(){
    const selected=Math.max(0,penSize.selectedIndex);
    const factor=eraser.classList.contains('active')?3:1;
    [...penSize.options].forEach((option,index)=>option.value=String(baseWidths[index]*factor));
    penSize.selectedIndex=Math.min(selected,penSize.options.length-1);
    penSize.dispatchEvent(new Event('change',{bubbles:true}));
  }
  eraser.addEventListener('click',()=>setTimeout(syncWidths,0));
  doc.querySelectorAll('.color').forEach(button=>button.addEventListener('click',()=>setTimeout(syncWidths,0)));

  window.addEventListener('message',event=>{const returned=event.data?.type==='LJW_APPLY_CHART_RETURN'?event.data?.payload?.chartState?.referralDetails:null;if(returned)setDetails(returned);});
  doc.getElementById('newChart')?.addEventListener('click',()=>setTimeout(()=>{if(!String(patientName?.value||'').trim()&&!String(resident?.value||'').trim()){setDetails({});lastFingerprint='';}},60));
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV2Runtime'))return;
    const script=doc.createElement('script');script.id='ljwChartV2Runtime';script.textContent=`(${installChartV2.toString()})();`;doc.documentElement.appendChild(script);
  }catch(err){console.warn('차트 V2 기능 적용 실패',err);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV2Bound){frame.__ljwV2Bound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,250);
})();

/* V3: 전체 글자 1pt 확대 및 첨부 양식과 같은 진료기록 표 */
(()=>{
  if(document.getElementById('ljwClinicPatchV3Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV3Loader';
  script.src='clinic_patch_v3.js';
  document.head.appendChild(script);
})();

// Final approved consent collection (8 forms, November 23, 2026).
// The former 9-form templates and v24 UI are intentionally not loaded.
(()=>{
  const begin=()=>{
    if(document.getElementById('ljwFinal8CatalogLoader'))return;
    const load=(id,path,next)=>{
      const el=document.createElement('script');el.id=id;el.src=path;
      if(next)el.onload=next;
      el.onerror=()=>console.error('이우주치과 최종 동의서 리소스 로드 실패:',path);
      (document.head||document.documentElement).appendChild(el);
    };
    load('ljwFinal8CatalogLoader','clinic_consent_final8_text.js',()=>
      load('ljwFinal8UiLoader','clinic_consent_final8_ui.js',()=>
        load('ljwFinal8ExactModeLoader','clinic_consent_final8_exact_mode.js',()=>
          load('ljwFinal8PlanLoader','clinic_consent_final8_plan.js'))));
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',begin,{once:true});else begin();
})();


// Render completed resident digits and mobile number as printable chart text.
(()=>{
  const start=()=>{
    if(document.getElementById('ljwPatientContactsV25Loader'))return;
    const script=document.createElement('script');
    script.id='ljwPatientContactsV25Loader';
    script.src='clinic_patch_v25_patient_contacts.js';
    script.onerror=()=>console.error('초진 환자정보 표시 패치 로드 실패');
    (document.head||document.documentElement).appendChild(script);
  };
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();


// App-only exit control. Separate from all chart/patient UI and never printed.
(()=>{
  'use strict';
  function showExit(){
    if(!document.body||document.getElementById('ljwAppExitV26'))return;
    if(!window.ClinicAndroid||typeof window.ClinicAndroid.requestExit!=='function')return;
    const style=document.createElement('style');
    style.id='ljwAppExitStyleV26';
    style.textContent='#ljwAppExitV26{position:fixed!important;top:8px!important;right:10px!important;z-index:2147483600!important;display:flex!important;align-items:center!important;justify-content:center!important;min-width:59px!important;height:30px!important;padding:3px 9px!important;border:1px solid #466568!important;border-radius:8px!important;background:#fff!important;color:#245257!important;box-shadow:0 1px 4px rgba(0,0,0,.22)!important;font-size:12px!important;font-weight:800!important;letter-spacing:0!important;cursor:pointer!important}@media print{#ljwAppExitV26{display:none!important}}';
    document.head.appendChild(style);
    const button=document.createElement('button');
    button.id='ljwAppExitV26';
    button.type='button';
    button.textContent='앱 종료';
    button.setAttribute('aria-label','앱 종료 확인');
    button.addEventListener('click',event=>{
      event.preventDefault();
      try{window.ClinicAndroid.requestExit();}
      catch(error){console.error('앱 종료 확인창을 열지 못했습니다.',error);}
    });
    document.body.appendChild(button);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',showExit,{once:true});
  else showExit();
  setTimeout(showExit,700);
})();


// Home phone, mobile and resident-number touch and blank-field regression fix.
(()=>{
 const start=()=>{
  if(document.getElementById('ljwPatientFieldsV27Loader'))return;
  const script=document.createElement('script');
  script.id='ljwPatientFieldsV27Loader';
  script.src='clinic_patch_v27_patient_fields.js';
  script.onerror=()=>console.error('초진 환자정보 입력 스크립트 로드 실패');
  document.head.appendChild(script);
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
