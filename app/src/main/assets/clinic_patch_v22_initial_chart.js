(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V22_INITIAL_CHART_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V22_INITIAL_CHART_BOOTED__=true;

function installChartV22InitialChart(){
  if(window.__LJW_CHART_V22_INITIAL_CHART_PATCHED__)return;
  const doc=document;
  const page1=doc.querySelector('.page[data-page="1"]');
  const residentField=doc.getElementById('chartResidentNumber');
  const saveButton=doc.getElementById('saveHtml');
  if(!page1||!residentField){setTimeout(installChartV22InitialChart,120);return;}
  window.__LJW_CHART_V22_INITIAL_CHART_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV22InitialChartStyle';
  style.textContent=`
#chartResidentNumber{display:none!important}
#ljwResidentDisplayV22{display:inline-flex!important;align-items:center!important;box-sizing:border-box!important;min-width:40mm!important;max-width:100%!important;min-height:6.2mm!important;padding:0 1.2mm!important;border:0!important;border-bottom:.28mm solid #55777a!important;border-radius:0!important;background:#fff!important;color:#172627!important;-webkit-text-fill-color:#172627!important;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif!important;font-size:9pt!important;font-weight:900!important;letter-spacing:.18mm!important;vertical-align:middle!important;position:relative!important;z-index:190!important;pointer-events:auto!important;touch-action:manipulation!important}
[data-field="sys_other"][data-ljw-direct-systemic="1"]{display:inline-block!important;visibility:visible!important;opacity:1!important;box-sizing:border-box!important;min-width:48mm!important;max-width:100%!important;min-height:6.2mm!important;padding:0 1.2mm!important;border:0!important;border-bottom:.28mm solid #55777a!important;border-radius:0!important;background:#fff!important;color:#172627!important;-webkit-text-fill-color:#172627!important;font-size:8pt!important;font-weight:800!important;position:relative!important;z-index:190!important;pointer-events:auto!important;touch-action:manipulation!important}
.ljw-survey-entry-button[data-survey-key="poorHealth"],.ljw-v16-survey-trigger[data-survey-key="poorHealthDiagnosis"]{display:none!important;pointer-events:none!important}
@media print{#ljwResidentDisplayV22,[data-field="sys_other"][data-ljw-direct-systemic="1"]{border-bottom:0!important}}
`;
  doc.head.appendChild(style);

  function bridge(){
    try{return window.ClinicAndroid||window.parent?.ClinicAndroid||window.top?.ClinicAndroid||null;}
    catch(_){return window.ClinicAndroid||null;}
  }
  function residentDigits(value){return String(value||'').replace(/\D/g,'').slice(0,13);}
  function formatResident(value){const digits=residentDigits(value);return digits.length>6?digits.slice(0,6)+'-'+digits.slice(6):digits;}
  function emit(field){['input','change','keyup','blur'].forEach(type=>field.dispatchEvent(new Event(type,{bubbles:true})));}

  let residentDisplay=doc.getElementById('ljwResidentDisplayV22');
  if(!residentDisplay){
    residentDisplay=doc.createElement('input');
    residentDisplay.id='ljwResidentDisplayV22';
    residentDisplay.type='text';
    residentDisplay.readOnly=true;
    residentDisplay.setAttribute('inputmode','none');
    residentDisplay.setAttribute('aria-label','주민등록번호');
    residentField.insertAdjacentElement('afterend',residentDisplay);
  }
  function setResident(value,dispatch=true){
    const formatted=formatResident(value);
    residentField.value=formatted;
    residentField.setAttribute('value',formatted);
    residentDisplay.value=formatted;
    residentDisplay.setAttribute('value',formatted);
    if(dispatch)emit(residentField);
  }
  function openResident(){
    const nativeBridge=bridge();
    if(nativeBridge&&typeof nativeBridge.openNativePatientInput==='function')nativeBridge.openNativePatientInput('resident',residentDigits(residentField.value||residentDisplay.value));
  }
  residentDisplay.addEventListener('pointerdown',event=>{event.preventDefault();event.stopImmediatePropagation();openResident();},true);
  residentDisplay.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();openResident();},true);
  window.addEventListener('message',event=>{
    const data=event.data||{};
    if(data.type==='LJW_NATIVE_PATIENT_INPUT_RESULT'&&String(data.fieldType||'')==='resident')setResident(String(data.value||''),true);
  });
  setResident(residentField.value||'',false);
  setInterval(()=>{
    const formatted=formatResident(residentField.value||residentDisplay.value||'');
    if(residentDisplay.value!==formatted)residentDisplay.value=formatted;
  },500);

  function readSurvey(){
    const tag=doc.getElementById('ljwSurveyDetailData');
    if(!tag)return {tag:null,data:{version:1,items:{}}};
    try{return {tag,data:JSON.parse(tag.textContent||'{}')||{version:1,items:{}}};}
    catch(_){return {tag,data:{version:1,items:{}}};}
  }
  function saveSystemicText(value){
    const {tag,data}=readSurvey();
    if(!tag)return;
    data.version=Number(data.version)||1;
    data.items=data.items||{};
    const previous=data.items.systemicOther||{};
    data.items.systemicOther={text:String(value||''),strokes:Array.isArray(previous.strokes)?previous.strokes:[]};
    tag.textContent=JSON.stringify(data).replace(/<\//g,'<\\/');
    try{window.__LJW_SURVEY_DETAIL_DATA__=JSON.parse(JSON.stringify(data));}catch(_){}
  }
  function setupDirectSystemic(){
    doc.querySelectorAll('.ljw-survey-entry-button[data-survey-key="systemicOther"]').forEach(button=>button.remove());
    let field=doc.querySelector('[data-field="sys_other"]');
    if(!field)return;
    if(field.dataset.ljwDirectSystemic==='1')return;
    const survey=readSurvey().data;
    const initial=String(field.value||survey?.items?.systemicOther?.text||'');
    const replacement=field.cloneNode(true);
    field.replaceWith(replacement);
    field=replacement;
    field.dataset.ljwDirectSystemic='1';
    field.removeAttribute('data-ljw-survey-mirror');
    field.removeAttribute('readonly');
    field.removeAttribute('disabled');
    field.readOnly=false;
    field.disabled=false;
    if(field.tagName==='INPUT')field.type='text';
    field.setAttribute('inputmode','text');
    field.setAttribute('autocomplete','off');
    field.setAttribute('autocorrect','off');
    field.setAttribute('spellcheck','false');
    field.value=initial;
    field.setAttribute('value',initial);
    const requestKeyboard=()=>{
      try{field.focus({preventScroll:true});}catch(_){try{field.focus();}catch(__){}}
      try{bridge()?.showSoftKeyboard?.();}catch(_){}
      try{navigator.virtualKeyboard?.show?.();}catch(_){}
    };
    field.addEventListener('pointerdown',()=>setTimeout(requestKeyboard,20),true);
    field.addEventListener('click',()=>setTimeout(requestKeyboard,20));
    field.addEventListener('input',()=>{field.setAttribute('value',field.value);saveSystemicText(field.value);});
    field.addEventListener('change',()=>{field.setAttribute('value',field.value);saveSystemicText(field.value);saveButton?.click?.();});
    field.addEventListener('blur',()=>{saveSystemicText(field.value);setTimeout(()=>saveButton?.click?.(),120);});
  }

  const normalize=value=>String(value||'').replace(/[\s·ㆍ,.:()\[\]{}]/g,'').toLowerCase();
  function healthRow(){
    const candidates=[...page1.querySelectorAll('div,td,li,label,span,p')]
      .filter(node=>{const text=normalize(node.textContent);return text.includes('건강상태')&&text.length<220;})
      .sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length);
    return candidates[0]||null;
  }
  function removeHealthPopups(){
    doc.querySelectorAll('.ljw-survey-entry-button[data-survey-key="poorHealth"],.ljw-v16-survey-trigger[data-survey-key="poorHealthDiagnosis"]').forEach(button=>button.remove());
    const row=healthRow();
    if(row)row.querySelectorAll('.ljw-v16-survey-trigger,.ljw-survey-entry-button[data-survey-key="poorHealth"]').forEach(button=>button.remove());
  }
  function cleanup(){setupDirectSystemic();removeHealthPopups();}
  cleanup();
  new MutationObserver(()=>setTimeout(cleanup,20)).observe(page1,{childList:true,subtree:true});
  [150,450,900,1600].forEach(delay=>setTimeout(cleanup,delay));
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV22InitialChartRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV22InitialChartRuntime';
    script.textContent=`(${installChartV22InitialChart.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('초진 주민번호 및 직접 입력 보정 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV22InitialChartBound){
    frame.__ljwV22InitialChartBound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,2350);
})();
