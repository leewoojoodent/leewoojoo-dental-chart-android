(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V18_HANDWRITING_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V18_HANDWRITING_BOOTED__=true;

function installChartV18Handwriting(){
  if(window.__LJW_CHART_V18_HANDWRITING_PATCHED__)return;
  const doc=document;
  const mainModal=doc.getElementById('ljwMainInputModalV15');
  if(!mainModal){setTimeout(installChartV18Handwriting,120);return;}
  window.__LJW_CHART_V18_HANDWRITING_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV18HandwritingStyle';
  style.textContent=`
.ljw-v18-input-modes{display:flex;align-items:center;gap:7px;margin:0 0 7px;padding:7px;border:1px solid #b8d1d3;border-radius:11px;background:#edf7f8}
.ljw-v18-input-modes button{flex:1;min-height:44px;padding:4px 10px;border:1px solid #86aeb2;border-radius:9px;background:#fff;color:#31545a;font-size:14px;font-weight:900;cursor:pointer}
.ljw-v18-input-modes button.active{background:#087f86;color:#fff;border-color:#087f86}
.ljw-v18-mode-note{margin:0 0 7px;padding:6px 10px;border-radius:8px;background:#fff7df;color:#70510a;font-size:12px;font-weight:850;line-height:1.35}
.ljw-v18-system-mode .ljw-touch-keyboard-v15{display:none!important}
.ljw-v18-system-mode textarea,.ljw-v18-system-mode input{caret-color:#087f86!important}
@media(max-width:760px){.ljw-v18-input-modes button{font-size:12px;min-height:40px}.ljw-v18-mode-note{font-size:11px}}
@media print{.ljw-v18-input-modes,.ljw-v18-mode-note{display:none!important}}
`;
  doc.head.appendChild(style);

  function bridge(){
    try{return window.ClinicAndroid||window.parent?.ClinicAndroid||window.top?.ClinicAndroid||null;}catch(_){return window.ClinicAndroid||null;}
  }
  function showNativeKeyboard(){
    try{bridge()?.showSoftKeyboard?.();}catch(_){}
    try{navigator.virtualKeyboard?.show?.();}catch(_){}
  }
  function hideNativeKeyboard(){
    try{bridge()?.hideSoftKeyboard?.();}catch(_){}
    try{navigator.virtualKeyboard?.hide?.();}catch(_){}
  }
  function isResidentInput(input,titleElement){
    const title=String(titleElement?.textContent||'');
    return input?.id==='chartResidentNumber'||title.includes('주민');
  }
  function setCaretEnd(input){
    try{input.focus({preventScroll:true});}catch(_){try{input.focus();}catch(__){}}
    try{const end=String(input.value||'').length;input.setSelectionRange(end,end);}catch(_){}
  }
  function enhance({modal,input,keyboardHost,titleElement,insertBefore}){
    if(!modal||!input||modal.dataset.ljwV18Enhanced==='1')return;
    modal.dataset.ljwV18Enhanced='1';
    const card=input.closest('[role="dialog"],.ljw-main-card-v15,.referral-card-v4,.referral-card,.ljw-survey-card-v14,.ljw-v16-survey-card')||modal.firstElementChild;
    if(!card)return;
    const modes=doc.createElement('div');modes.className='ljw-v18-input-modes';
    modes.innerHTML='<button type="button" data-mode="app" class="active">앱 터치 키보드</button><button type="button" data-mode="handwriting">S펜 글씨 → 문자</button>';
    const note=doc.createElement('div');note.className='ljw-v18-mode-note';note.textContent='S펜 글씨 → 문자를 누르면 삼성 키보드가 열립니다. 삼성 키보드의 손글씨 입력 또는 S펜으로 글씨를 쓰면 인식된 문자가 위 입력창에 들어갑니다.';
    const anchor=insertBefore||input;
    anchor.parentElement?.insertBefore(modes,anchor);
    anchor.parentElement?.insertBefore(note,anchor);
    note.style.display='none';
    const appButton=modes.querySelector('[data-mode="app"]');
    const handButton=modes.querySelector('[data-mode="handwriting"]');

    function appMode(){
      modal.classList.remove('ljw-v18-system-mode');
      input.readOnly=true;
      input.setAttribute('readonly','readonly');
      input.setAttribute('inputmode','none');
      if(keyboardHost)keyboardHost.style.display='';
      appButton.classList.add('active');handButton.classList.remove('active');note.style.display='none';
      hideNativeKeyboard();
      setCaretEnd(input);
    }
    function handwritingMode(){
      modal.classList.add('ljw-v18-system-mode');
      input.readOnly=false;
      input.removeAttribute('readonly');
      input.setAttribute('inputmode',isResidentInput(input,titleElement)?'numeric':'text');
      input.setAttribute('autocomplete','off');
      input.setAttribute('autocorrect','off');
      input.setAttribute('spellcheck','false');
      if(keyboardHost)keyboardHost.style.display='none';
      appButton.classList.remove('active');handButton.classList.add('active');note.style.display='block';
      setCaretEnd(input);
      setTimeout(()=>{setCaretEnd(input);showNativeKeyboard();},40);
      setTimeout(()=>{setCaretEnd(input);showNativeKeyboard();},180);
    }
    appButton.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();appMode();});
    handButton.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();handwritingMode();});
    input.addEventListener('focus',()=>{if(modal.classList.contains('ljw-v18-system-mode'))setTimeout(showNativeKeyboard,50);});
    let wasOpen=modal.classList.contains('open');
    const observer=new MutationObserver(()=>{
      const isOpen=modal.classList.contains('open');
      if(isOpen&&!wasOpen)appMode();
      wasOpen=isOpen;
    });
    observer.observe(modal,{attributes:true,attributeFilter:['class']});
    appMode();
  }

  function attachAll(){
    enhance({
      modal:doc.getElementById('ljwMainInputModalV15'),
      input:doc.getElementById('ljwMainTextV15'),
      keyboardHost:doc.getElementById('ljwMainKeyboardHostV15'),
      titleElement:doc.getElementById('ljwMainTitleV15'),
      insertBefore:doc.getElementById('ljwMainTextV15')
    });
    const referralModal=doc.getElementById('ljwReferralModalV4')||doc.getElementById('ljwReferralModal');
    const referralInput=doc.getElementById('ljwReferralInputV4')||doc.getElementById('ljwReferralInput');
    enhance({modal:referralModal,input:referralInput,keyboardHost:referralModal?.querySelector('.ljw-touch-keyboard-v15'),titleElement:doc.getElementById('ljwReferralTitleV4')||doc.getElementById('ljwReferralTitle'),insertBefore:referralInput});
    enhance({
      modal:doc.getElementById('ljwSurveyModalV14'),
      input:doc.getElementById('ljwSurveyTextV14'),
      keyboardHost:doc.getElementById('ljwSurveyTextV14')?.closest('.ljw-survey-card-v14')?.querySelector('.ljw-touch-keyboard-v15'),
      titleElement:doc.getElementById('ljwSurveyTitleV14'),
      insertBefore:doc.getElementById('ljwSurveyTextV14')
    });
    enhance({
      modal:doc.getElementById('ljwSurveyModalV16'),
      input:doc.getElementById('ljwSurveyTextV16'),
      keyboardHost:doc.getElementById('ljwSurveyKeyboardV16'),
      titleElement:doc.getElementById('ljwSurveyTitleV16'),
      insertBefore:doc.getElementById('ljwSurveyTextV16')
    });
  }
  attachAll();
  new MutationObserver(attachAll).observe(doc.body,{childList:true,subtree:true});
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV18HandwritingRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV18HandwritingRuntime';
    script.textContent=`(${installChartV18Handwriting.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('삼성 S펜 글씨인식 모드 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV18HandwritingBound){
    frame.__ljwV18HandwritingBound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,2480);
})();
