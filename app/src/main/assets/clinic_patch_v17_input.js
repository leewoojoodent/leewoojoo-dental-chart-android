(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V17_INPUT_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V17_INPUT_BOOTED__=true;

function installChartV17Input(){
  if(window.__LJW_CHART_V17_INPUT_PATCHED__)return;
  const doc=document;
  const modal=doc.getElementById('ljwMainInputModalV15');
  const text=doc.getElementById('ljwMainTextV15');
  const title=doc.getElementById('ljwMainTitleV15');
  const saveButton=doc.getElementById('saveHtml');
  const nameField=doc.getElementById('chartPatientName');
  const residentField=doc.getElementById('chartResidentNumber');
  const addressField=doc.getElementById('chartAddress');
  if(!modal||!text||!title||!saveButton||!nameField||!residentField||!addressField){setTimeout(installChartV17Input,120);return;}
  window.__LJW_CHART_V17_INPUT_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV17InputStyle';
  style.textContent=`
#chartPatientName,#chartResidentNumber,#chartAddress{position:relative!important;z-index:140!important;display:block!important;visibility:visible!important;opacity:1!important;color:#172627!important;-webkit-text-fill-color:#172627!important;background:#fff!important;font-weight:900!important;pointer-events:auto!important}
#ljwResidentGuideV17{display:none;margin-top:-4px;padding:6px 10px;border-radius:8px;background:#edf7f8;color:#31565b;font-size:14px;font-weight:900;text-align:right}
#ljwResidentGuideV17.show{display:block}#ljwResidentGuideV17.error{background:#fff0f0;color:#a12626}
`;
  doc.head.appendChild(style);

  const applyButton=modal.querySelector('.ljw-main-apply-v15');
  const cancelButton=modal.querySelector('.ljw-main-cancel-v15');
  let guide=doc.getElementById('ljwResidentGuideV17');
  if(!guide){guide=doc.createElement('div');guide.id='ljwResidentGuideV17';text.insertAdjacentElement('afterend',guide);}

  function emitAll(field){
    ['input','change','keyup','blur'].forEach(type=>field.dispatchEvent(new Event(type,{bubbles:true})));
  }
  function digits(value){return String(value||'').replace(/\D/g,'').slice(0,13);}
  function formatResident(value){
    const d=digits(value);
    return d.length>6?d.slice(0,6)+'-'+d.slice(6):d;
  }
  function residentCount(value){return digits(value).length;}
  function fieldForTitle(){
    const label=String(title.textContent||'');
    if(label.includes('주민'))return residentField;
    if(label.includes('주소'))return addressField;
    if(label.includes('이름'))return nameField;
    return null;
  }
  function syncVisible(field,value){
    field.value=value;
    field.setAttribute('value',value);
    field.style.setProperty('display','block','important');
    field.style.setProperty('visibility','visible','important');
    field.style.setProperty('opacity','1','important');
    field.style.setProperty('color','#172627','important');
    field.style.setProperty('-webkit-text-fill-color','#172627','important');
    field.style.setProperty('background','#fff','important');
    field.style.setProperty('position','relative','important');
    field.style.setProperty('z-index','140','important');
    emitAll(field);
    requestAnimationFrame(()=>{field.value=value;field.setAttribute('value',value);});
  }
  function updateGuide(error=false){
    const isResident=fieldForTitle()===residentField;
    guide.classList.toggle('show',isResident);
    guide.classList.toggle('error',!!error);
    if(isResident){const count=residentCount(text.value);guide.textContent=error?`주민등록번호는 숫자 13자리를 입력해야 합니다. 현재 ${count}/13자리`:`주민등록번호 ${count}/13자리 · 6자리 뒤 하이픈 자동 입력`;}
  }
  function normalizeResidentEditor(){
    if(fieldForTitle()!==residentField)return;
    const formatted=formatResident(text.value);
    if(text.value!==formatted){
      text.value=formatted;
      try{text.setSelectionRange(formatted.length,formatted.length);}catch(_){}
    }
    updateGuide(false);
  }
  function applyValue(event){
    const field=fieldForTitle();
    if(!field)return;
    let value=String(text.value||'').trim();
    if(field===residentField){
      const d=digits(value);
      if(d.length!==13){
        event?.preventDefault?.();event?.stopImmediatePropagation?.();
        text.value=formatResident(d);updateGuide(true);
        try{text.focus();text.setSelectionRange(text.value.length,text.value.length);}catch(_){}
        alert('주민등록번호는 앞 6자리와 뒤 7자리, 총 숫자 13자리를 입력해 주세요.');
        return false;
      }
      value=formatResident(d);
    }
    event?.preventDefault?.();event?.stopImmediatePropagation?.();
    syncVisible(field,value);
    modal.classList.remove('open');modal.setAttribute('aria-hidden','true');text.blur();
    guide.classList.remove('show','error');
    setTimeout(()=>{syncVisible(field,value);saveButton.click();},160);
    return true;
  }

  residentField.maxLength=14;
  residentField.setAttribute('maxlength','14');
  residentField.setAttribute('inputmode','numeric');
  residentField.setAttribute('pattern','[0-9]{6}-?[0-9]{7}');
  residentField.setAttribute('placeholder','000000-0000000');
  residentField.addEventListener('input',()=>{
    const formatted=formatResident(residentField.value);
    if(residentField.value!==formatted){residentField.value=formatted;residentField.setAttribute('value',formatted);}
  });

  text.addEventListener('input',normalizeResidentEditor,true);
  text.addEventListener('ljw-keyboard-done',event=>{
    if(!fieldForTitle())return;
    event.preventDefault();event.stopImmediatePropagation();
    applyButton?.click();
  },true);
  applyButton?.addEventListener('click',applyValue,true);
  cancelButton?.addEventListener('click',()=>guide.classList.remove('show','error'),true);

  const modalObserver=new MutationObserver(()=>{
    if(!modal.classList.contains('open'))return;
    const field=fieldForTitle();
    if(field===residentField){text.value=formatResident(field.value||text.value);normalizeResidentEditor();}
    else updateGuide(false);
  });
  modalObserver.observe(modal,{attributes:true,attributeFilter:['class'],subtree:true,childList:true,characterData:true});

  [nameField,residentField,addressField].forEach(field=>{
    const value=field===residentField?formatResident(field.value):String(field.value||'');
    if(value)syncVisible(field,value);
  });
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV17InputRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV17InputRuntime';
    script.textContent=`(${installChartV17Input.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('주민번호 및 초진 입력 표시 보정 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV17InputBound){
    frame.__ljwV17InputBound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,2180);
})();
