(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V15_UI_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V15_UI_BOOTED__=true;

window.__LJW_NATIVE_PATIENT_INPUT_RESULT__=(fieldType,value)=>{
  try{
    const frame=document.getElementById('chartFrame');
    frame?.contentWindow?.postMessage({type:'LJW_NATIVE_PATIENT_INPUT_RESULT',fieldType:String(fieldType||''),value:String(value||'')},'*');
  }catch(error){console.warn('환자정보 입력 결과 전달 실패',error);}
};

function install(){
  const doc=document;
  const page1=doc.querySelector('.page[data-page="1"]');
  const nameField=doc.getElementById('chartPatientName');
  const residentField=doc.getElementById('chartResidentNumber');
  const addressField=doc.getElementById('chartAddress');
  if(!page1||!nameField||!residentField||!addressField){setTimeout(install,100);return;}
  if(window.__LJW_CHART_V15_UI_PATCHED__)return;
  window.__LJW_CHART_V15_UI_PATCHED__=true;

  doc.querySelectorAll('#ljwMainInputModalV15').forEach(node=>node.remove());

  const style=doc.createElement('style');
  style.id='ljwNativePatientInputStyleV15';
  style.textContent=`
#chartPatientName,#chartResidentNumber,#chartAddress{position:relative!important;z-index:180!important;pointer-events:auto!important;visibility:visible!important;opacity:1!important;color:#172627!important;-webkit-text-fill-color:#172627!important;background:#fff!important;touch-action:manipulation!important}
#chartResidentNumber{font-variant-numeric:tabular-nums!important;letter-spacing:.15mm!important}
.ljw-main-keyboard-button{pointer-events:auto!important;z-index:190!important}
`;
  doc.head.appendChild(style);

  const fields={name:nameField,resident:residentField,address:addressField};
  const fieldById={chartPatientName:'name',chartResidentNumber:'resident',chartAddress:'address'};
  let lastOpenAt=0;

  function bridge(){
    try{return window.ClinicAndroid||window.parent?.ClinicAndroid||window.top?.ClinicAndroid||null;}
    catch(_){return window.ClinicAndroid||null;}
  }
  function residentDigits(value){return String(value||'').replace(/\D/g,'').slice(0,13);}
  function formatResident(value){
    const digits=residentDigits(value);
    return digits.length>6?digits.slice(0,6)+'-'+digits.slice(6):digits;
  }
  function emit(field){
    ['input','change','keyup','blur'].forEach(type=>field.dispatchEvent(new Event(type,{bubbles:true})));
  }
  function showFieldValue(field,value){
    field.value=value;
    field.setAttribute('value',value);
    field.style.setProperty('display','block','important');
    field.style.setProperty('visibility','visible','important');
    field.style.setProperty('opacity','1','important');
    field.style.setProperty('color','#172627','important');
    field.style.setProperty('-webkit-text-fill-color','#172627','important');
    field.style.setProperty('background','#fff','important');
  }
  function applyValue(fieldType,value){
    const field=fields[fieldType];
    if(!field)return;
    const next=fieldType==='resident'?formatResident(value):String(value||'');
    showFieldValue(field,next);
    emit(field);
    [0,60,180,420].forEach(delay=>setTimeout(()=>showFieldValue(field,next),delay));
  }
  function openNative(fieldType){
    const field=fields[fieldType];
    if(!field)return;
    const now=Date.now();
    if(now-lastOpenAt<350)return;
    lastOpenAt=now;
    const nativeBridge=bridge();
    if(nativeBridge&&typeof nativeBridge.openNativePatientInput==='function'){
      nativeBridge.openNativePatientInput(fieldType,String(field.value||''));
      return;
    }
    alert('최신 APK의 환자정보 입력 기능이 필요합니다.');
  }
  function resolveFieldType(target){
    const field=target?.closest?.('#chartPatientName,#chartResidentNumber,#chartAddress');
    if(field)return fieldById[field.id]||'';
    const button=target?.closest?.('.ljw-main-keyboard-button');
    if(button)return fieldById[button.dataset.for||'']||'';
    return '';
  }

  page1.addEventListener('pointerdown',event=>{
    const fieldType=resolveFieldType(event.target);
    if(!fieldType)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openNative(fieldType);
  },true);
  page1.addEventListener('click',event=>{
    const fieldType=resolveFieldType(event.target);
    if(!fieldType)return;
    event.preventDefault();
    event.stopImmediatePropagation();
    openNative(fieldType);
  },true);

  window.addEventListener('message',event=>{
    const data=event.data||{};
    if(data.type!=='LJW_NATIVE_PATIENT_INPUT_RESULT')return;
    applyValue(String(data.fieldType||''),String(data.value||''));
  });
  window.__LJW_SET_PATIENT_FIELD_FROM_NATIVE__=applyValue;

  nameField.readOnly=true;
  addressField.readOnly=true;
  residentField.readOnly=true;
  [nameField,residentField,addressField].forEach(field=>{
    field.setAttribute('inputmode','none');
    field.style.setProperty('pointer-events','auto','important');
  });
  residentField.maxLength=14;
  residentField.setAttribute('maxlength','14');
  residentField.setAttribute('placeholder','000000-0000000');
  if(residentField.value)applyValue('resident',residentField.value);
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV15UIRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV15UIRuntime';
    script.textContent=`(${install.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('안드로이드 환자정보 입력 기능 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV15UIBound){
    frame.__ljwV15UIBound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,1200);
})();
