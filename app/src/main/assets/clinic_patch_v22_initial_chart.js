(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V22_INITIAL_CHART_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V22_INITIAL_CHART_BOOTED__=true;

function installChartV22InitialChart(){
  if(window.__LJW_CHART_V22_INITIAL_CHART_PATCHED__)return;
  const doc=document;
  const page1=doc.querySelector('.page[data-page="1"]');
  let residentField=doc.getElementById('chartResidentNumber');
  const saveButton=doc.getElementById('saveHtml');
  if(!page1||!residentField){setTimeout(installChartV22InitialChart,120);return;}
  window.__LJW_CHART_V22_INITIAL_CHART_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV22InitialChartStyle';
  style.textContent=`
#chartResidentNumber{
 display:inline-block!important;visibility:visible!important;opacity:1!important;
 box-sizing:border-box!important;width:44mm!important;min-width:40mm!important;max-width:100%!important;
 height:6.4mm!important;min-height:6.4mm!important;margin:0!important;padding:0 1.2mm!important;
 border:0!important;border-bottom:.28mm solid #55777a!important;border-radius:0!important;
 background:#fff!important;color:#172627!important;-webkit-text-fill-color:#172627!important;
 -webkit-text-security:none!important;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif!important;
 font-size:9pt!important;font-weight:900!important;line-height:6.1mm!important;letter-spacing:.18mm!important;
 position:relative!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;
 transform:none!important;clip:auto!important;clip-path:none!important;z-index:2147483000!important;
 pointer-events:auto!important;touch-action:manipulation!important;vertical-align:middle!important;
}
#ljwResidentDisplayV22{display:none!important;pointer-events:none!important}
#ljwResidentFallbackV22{
 display:inline-flex!important;align-items:center!important;box-sizing:border-box!important;
 width:44mm!important;min-width:40mm!important;min-height:6.4mm!important;padding:0 1.2mm!important;
 border:0!important;border-bottom:.28mm solid #55777a!important;background:#fff!important;
 color:#172627!important;font-size:9pt!important;font-weight:900!important;letter-spacing:.18mm!important;
 position:relative!important;z-index:2147483000!important;pointer-events:auto!important;touch-action:manipulation!important;
}
[data-field="sys_other"][data-ljw-direct-systemic="1"]{display:inline-block!important;visibility:visible!important;opacity:1!important;box-sizing:border-box!important;min-width:48mm!important;max-width:100%!important;min-height:6.2mm!important;padding:0 1.2mm!important;border:0!important;border-bottom:.28mm solid #55777a!important;border-radius:0!important;background:#fff!important;color:#172627!important;-webkit-text-fill-color:#172627!important;font-size:8pt!important;font-weight:800!important;position:relative!important;z-index:190!important;pointer-events:auto!important;touch-action:manipulation!important}
.ljw-survey-entry-button[data-survey-key="poorHealth"],.ljw-v16-survey-trigger[data-survey-key="poorHealthDiagnosis"]{display:none!important;pointer-events:none!important}
@media print{#chartResidentNumber,#ljwResidentFallbackV22,[data-field="sys_other"][data-ljw-direct-systemic="1"]{border-bottom:0!important}}
`;
  doc.head.appendChild(style);

  function bridge(){
    try{return window.ClinicAndroid||window.parent?.ClinicAndroid||window.top?.ClinicAndroid||null;}
    catch(_){return window.ClinicAndroid||null;}
  }
  function residentDigits(value){return String(value||'').replace(/\D/g,'').slice(0,13);}
  function formatResident(value){const digits=residentDigits(value);return digits.length>6?digits.slice(0,6)+'-'+digits.slice(6):digits;}
  function emit(field){['input','change','keyup','blur'].forEach(type=>field.dispatchEvent(new Event(type,{bubbles:true})));}
  function prepareOriginalField(){
    residentField=doc.getElementById('chartResidentNumber')||residentField;
    if(!residentField)return;
    residentField.hidden=false;
    residentField.removeAttribute('hidden');
    residentField.removeAttribute('disabled');
    residentField.disabled=false;
    residentField.readOnly=true;
    residentField.setAttribute('inputmode','none');
    residentField.setAttribute('autocomplete','off');
    residentField.setAttribute('aria-label','주민등록번호');
    residentField.maxLength=14;
    residentField.setAttribute('maxlength','14');
    residentField.setAttribute('placeholder','000000-0000000');
  }

  doc.querySelectorAll('#ljwResidentDisplayV22').forEach(node=>node.remove());
  prepareOriginalField();
  let residentFallback=doc.getElementById('ljwResidentFallbackV22');

  function ownText(element){
    return [...(element?.childNodes||[])].filter(node=>node.nodeType===Node.TEXT_NODE).map(node=>node.textContent||'').join(' ').trim();
  }
  function normalized(value){return String(value||'').replace(/[\s·ㆍ,.:()\[\]{}]/g,'').toLowerCase();}
  function residentLabel(){
    const candidates=[...page1.querySelectorAll('label,span,strong,b,div,td,p')]
      .filter(element=>{
        const direct=normalized(ownText(element));
        return direct==='주민등록번호'||direct==='주민번호'||direct.includes('주민등록번호');
      })
      .sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length);
    return candidates[0]||null;
  }
  function fieldIsActuallyVisible(){
    if(!residentField||!residentField.isConnected)return false;
    const rect=residentField.getBoundingClientRect();
    const pageRect=page1.getBoundingClientRect();
    return rect.width>40&&rect.height>12&&rect.bottom>pageRect.top&&rect.top<pageRect.bottom;
  }
  function ensureFallbackPlacement(){
    prepareOriginalField();
    if(fieldIsActuallyVisible()){
      residentFallback?.remove();
      residentFallback=null;
      return;
    }
    if(!residentFallback||!residentFallback.isConnected){
      residentFallback=doc.createElement('span');
      residentFallback.id='ljwResidentFallbackV22';
      residentFallback.setAttribute('role','button');
      residentFallback.setAttribute('aria-label','주민등록번호 입력');
      residentFallback.tabIndex=0;
      residentFallback.addEventListener('pointerdown',event=>{event.preventDefault();event.stopImmediatePropagation();openResident();},true);
      residentFallback.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();openResident();},true);
    }
    const label=residentLabel();
    if(label&&residentFallback.parentElement!==label.parentElement)label.insertAdjacentElement('afterend',residentFallback);
    else if(!residentFallback.isConnected)residentField.insertAdjacentElement('afterend',residentFallback);
  }
  function setResident(value,dispatch=true){
    prepareOriginalField();
    const formatted=formatResident(value);
    if(residentField){
      residentField.value=formatted;
      residentField.setAttribute('value',formatted);
      residentField.dataset.ljwResidentValue=formatted;
      residentField.textContent=formatted;
      if(dispatch)emit(residentField);
    }
    ensureFallbackPlacement();
    if(residentFallback){
      residentFallback.textContent=formatted||'000000-0000000';
      residentFallback.dataset.empty=formatted?'0':'1';
    }
    [0,50,150,350,750].forEach(delay=>setTimeout(()=>{
      prepareOriginalField();
      if(residentField){residentField.value=formatted;residentField.setAttribute('value',formatted);residentField.dataset.ljwResidentValue=formatted;}
      if(residentFallback)residentFallback.textContent=formatted||'000000-0000000';
    },delay));
  }
  function openResident(){
    const nativeBridge=bridge();
    const current=residentDigits(residentField?.value||residentField?.dataset?.ljwResidentValue||residentFallback?.textContent||'');
    if(nativeBridge&&typeof nativeBridge.openNativePatientInput==='function')nativeBridge.openNativePatientInput('resident',current);
  }
  residentField.addEventListener('pointerdown',event=>{event.preventDefault();event.stopImmediatePropagation();openResident();},true);
  residentField.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();openResident();},true);
  window.addEventListener('message',event=>{
    const data=event.data||{};
    if(data.type==='LJW_NATIVE_PATIENT_INPUT_RESULT'&&String(data.fieldType||'')==='resident')setResident(String(data.value||''),true);
  });
  setResident(residentField.value||residentField.getAttribute('value')||'',false);
  setInterval(()=>{
    prepareOriginalField();
    const stored=residentField?.dataset?.ljwResidentValue||residentField?.value||residentFallback?.textContent||'';
    const formatted=formatResident(stored);
    if(residentField&&residentField.value!==formatted){residentField.value=formatted;residentField.setAttribute('value',formatted);}
    ensureFallbackPlacement();
    if(residentFallback&&formatted&&residentFallback.textContent!==formatted)residentFallback.textContent=formatted;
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

  function healthRow(){
    const candidates=[...page1.querySelectorAll('div,td,li,label,span,p')]
      .filter(node=>{const text=normalized(node.textContent);return text.includes('건강상태')&&text.length<220;})
      .sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length);
    return candidates[0]||null;
  }
  function removeHealthPopups(){
    doc.querySelectorAll('.ljw-survey-entry-button[data-survey-key="poorHealth"],.ljw-v16-survey-trigger[data-survey-key="poorHealthDiagnosis"]').forEach(button=>button.remove());
    const row=healthRow();
    if(row)row.querySelectorAll('.ljw-v16-survey-trigger,.ljw-survey-entry-button[data-survey-key="poorHealth"]').forEach(button=>button.remove());
  }
  function cleanup(){setupDirectSystemic();removeHealthPopups();ensureFallbackPlacement();}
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