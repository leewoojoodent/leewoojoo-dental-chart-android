(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V15_UI_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V15_UI_BOOTED__=true;

function install(){
  const doc=document;
  const page1=doc.querySelector('.page[data-page="1"]');
  const saveButton=doc.getElementById('saveHtml');
  const nameField=doc.getElementById('chartPatientName');
  const residentField=doc.getElementById('chartResidentNumber');
  const addressField=doc.getElementById('chartAddress');
  if(!page1||!saveButton||!nameField||!residentField||!addressField){setTimeout(install,100);return;}
  if(window.__LJW_CHART_V15_UI_PATCHED__)return;
  window.__LJW_CHART_V15_UI_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartStablePatientInputStyle';
  style.textContent=`
#chartPatientName,#chartResidentNumber,#chartAddress{position:relative!important;z-index:150!important;pointer-events:auto!important;visibility:visible!important;opacity:1!important;color:#172627!important;-webkit-text-fill-color:#172627!important;background:#fff!important}
#ljwMainInputModalV15{position:fixed;inset:0;z-index:2147483645;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(12,30,34,.82);color-scheme:light}
#ljwMainInputModalV15.open{display:flex}
#ljwMainInputModalV15 .ljw-main-card-v15{width:min(940px,calc(100vw - 20px));max-height:calc(100dvh - 20px);display:flex;flex-direction:column;gap:12px;padding:18px;background:#fff;border:2px solid #087f86;border-radius:18px;box-shadow:0 24px 80px rgba(0,0,0,.45);overflow:auto}
#ljwMainInputModalV15 .ljw-main-head-v15{display:flex;align-items:center;gap:10px}
#ljwMainInputModalV15 .ljw-main-head-v15 h2{flex:1;margin:0;color:#087f86;font-size:26px}
#ljwMainInputModalV15 .ljw-main-native-note{padding:10px 12px;border-radius:10px;background:#edf7f8;color:#31545a;font-size:14px;font-weight:850;line-height:1.45}
#ljwMainInputModalV15 .ljw-main-input-v15{width:100%;min-height:120px;padding:16px;border:3px solid #72b5ba;border-radius:13px;background:#fff;color:#172627;-webkit-text-fill-color:#172627;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:29px;font-weight:850;line-height:1.35;resize:none;outline:none;box-sizing:border-box}
#ljwMainInputModalV15 .ljw-main-count-v15{min-height:22px;text-align:right;color:#557174;font-size:14px;font-weight:900}
#ljwMainInputModalV15 .ljw-main-count-v15.error{color:#b12424}
#ljwMainInputModalV15 .ljw-main-actions-v15{display:grid;grid-template-columns:1fr 1fr 1.45fr;gap:9px}
#ljwMainInputModalV15 .ljw-main-actions-v15 button{min-height:58px;border:0;border-radius:13px;font-size:18px;font-weight:900;cursor:pointer}
#ljwMainInputModalV15 .ljw-main-cancel-v15{background:#edf3f3;color:#425456}
#ljwMainInputModalV15 .ljw-main-keyboard-v15{background:#fff4d6;color:#725000}
#ljwMainInputModalV15 .ljw-main-apply-v15{background:#087f86;color:#fff}
@media(max-width:760px){#ljwMainInputModalV15{padding:0}#ljwMainInputModalV15 .ljw-main-card-v15{width:100%;height:100dvh;max-height:none;border-radius:0;padding:12px}#ljwMainInputModalV15 .ljw-main-input-v15{font-size:25px;min-height:105px}}
@media print{#ljwMainInputModalV15{display:none!important}}
`;
  doc.head.appendChild(style);

  const oldModal=doc.getElementById('ljwMainInputModalV15');
  if(oldModal)oldModal.remove();

  const modal=doc.createElement('div');
  modal.id='ljwMainInputModalV15';
  modal.setAttribute('aria-hidden','true');
  modal.innerHTML=`<div class="ljw-main-card-v15" role="dialog" aria-modal="true">
    <div class="ljw-main-head-v15"><h2 id="ljwMainTitleV15">입력</h2></div>
    <div class="ljw-main-native-note">삼성 키보드가 열립니다. 일반 자판과 삼성 키보드의 S펜 손글씨 입력을 모두 사용할 수 있습니다.</div>
    <textarea id="ljwMainTextV15" class="ljw-main-input-v15" autocomplete="off" autocorrect="off" spellcheck="false"></textarea>
    <div id="ljwMainCountV15" class="ljw-main-count-v15"></div>
    <div class="ljw-main-actions-v15"><button type="button" class="ljw-main-cancel-v15">취소</button><button type="button" class="ljw-main-keyboard-v15">키보드 다시 열기</button><button type="button" class="ljw-main-apply-v15">입력 완료</button></div>
  </div>`;
  doc.body.appendChild(modal);

  const title=doc.getElementById('ljwMainTitleV15');
  const input=doc.getElementById('ljwMainTextV15');
  const count=doc.getElementById('ljwMainCountV15');
  const cancel=modal.querySelector('.ljw-main-cancel-v15');
  const keyboard=modal.querySelector('.ljw-main-keyboard-v15');
  const apply=modal.querySelector('.ljw-main-apply-v15');
  let target=null;
  let mode='text';

  function bridge(){
    try{return window.ClinicAndroid||window.parent?.ClinicAndroid||window.top?.ClinicAndroid||null;}
    catch(_){return window.ClinicAndroid||null;}
  }
  function showKeyboard(){
    try{input.focus({preventScroll:true});}catch(_){input.focus();}
    try{const end=input.value.length;input.setSelectionRange(end,end);}catch(_){ }
    try{bridge()?.showSoftKeyboard?.();}catch(_){ }
  }
  function hideKeyboard(){
    try{input.blur();}catch(_){ }
    try{bridge()?.hideSoftKeyboard?.();}catch(_){ }
  }
  function digits(value){return String(value||'').replace(/\D/g,'').slice(0,13);}
  function formatResident(value){const d=digits(value);return d.length>6?d.slice(0,6)+'-'+d.slice(6):d;}
  function emit(field){field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));}
  function makeVisible(field,value){
    field.value=value;
    field.setAttribute('value',value);
    field.style.setProperty('visibility','visible','important');
    field.style.setProperty('opacity','1','important');
    field.style.setProperty('color','#172627','important');
    field.style.setProperty('-webkit-text-fill-color','#172627','important');
    field.style.setProperty('background','#fff','important');
    emit(field);
  }
  function updateCount(error=false){
    if(mode!=='resident'){count.textContent='';count.classList.remove('error');return;}
    const n=digits(input.value).length;
    count.textContent=`주민등록번호 ${n}/13자리 · 6자리 뒤 하이픈 자동 입력`;
    count.classList.toggle('error',error||n!==13);
  }
  function open(field,nextMode,nextTitle){
    target=field;mode=nextMode;title.textContent=nextTitle;
    input.value=mode==='resident'?formatResident(field.value):String(field.value||'');
    input.readOnly=false;
    input.inputMode=mode==='resident'?'numeric':'text';
    input.setAttribute('inputmode',mode==='resident'?'numeric':'text');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden','false');
    updateCount(false);
    setTimeout(showKeyboard,80);
    setTimeout(showKeyboard,260);
  }
  function close(){
    hideKeyboard();
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden','true');
    target=null;
    input.value='';
    count.textContent='';
  }
  function saveValue(){
    if(!target)return;
    let value=String(input.value||'').trim();
    if(mode==='resident'){
      const d=digits(value);
      if(d.length!==13){updateCount(true);alert('주민등록번호는 숫자 13자리를 모두 입력해 주세요.');showKeyboard();return;}
      value=formatResident(d);
    }
    const field=target;
    makeVisible(field,value);
    close();
    setTimeout(()=>{makeVisible(field,value);saveButton.click();},220);
  }

  input.addEventListener('input',()=>{
    if(mode!=='resident')return;
    const formatted=formatResident(input.value);
    if(input.value!==formatted){input.value=formatted;try{input.setSelectionRange(formatted.length,formatted.length);}catch(_){ }}
    updateCount(false);
  });
  cancel.addEventListener('click',close);
  keyboard.addEventListener('click',showKeyboard);
  apply.addEventListener('click',saveValue);
  modal.addEventListener('pointerdown',event=>{if(event.target===modal)event.preventDefault();});

  const fields=[
    [nameField,'text','이름 입력'],
    [residentField,'resident','주민등록번호 입력'],
    [addressField,'text','주소 입력']
  ];
  fields.forEach(([field,nextMode,nextTitle])=>{
    field.style.setProperty('pointer-events','auto','important');
    field.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();open(field,nextMode,nextTitle);});
    field.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();if(!modal.classList.contains('open'))open(field,nextMode,nextTitle);});
  });

  residentField.maxLength=14;
  residentField.setAttribute('maxlength','14');
  residentField.setAttribute('placeholder','000000-0000000');
  [nameField,residentField,addressField].forEach(field=>{if(field.value)makeVisible(field,field===residentField?formatResident(field.value):field.value);});
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV15UIRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV15UIRuntime';
    script.textContent=`(${install.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('환자 입력창 적용 실패',error);}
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
