(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V20_MODAL_UNLOCK_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V20_MODAL_UNLOCK_BOOTED__=true;

function installChartV20ModalUnlock(){
  if(window.__LJW_CHART_V20_MODAL_UNLOCK_PATCHED__)return;
  const doc=document;
  const workspace=doc.querySelector('.workspace');
  const mainModal=doc.getElementById('ljwMainInputModalV15');
  if(!workspace||!mainModal){setTimeout(installChartV20ModalUnlock,120);return;}
  window.__LJW_CHART_V20_MODAL_UNLOCK_PATCHED__=true;

  const modalIds=['ljwMainInputModalV15','ljwReferralModalV4','ljwReferralModal','ljwSurveyModalV14','ljwSurveyModalV16','ljwClinicalModalV16'];

  function bridge(){
    try{return window.ClinicAndroid||window.parent?.ClinicAndroid||window.top?.ClinicAndroid||null;}
    catch(_){return window.ClinicAndroid||null;}
  }
  function hideKeyboard(){
    try{bridge()?.hideSoftKeyboard?.();}catch(_){ }
    try{navigator.virtualKeyboard?.hide?.();}catch(_){ }
  }
  function releasePage(){
    try{doc.activeElement?.blur?.();}catch(_){ }
    doc.documentElement.style.removeProperty('pointer-events');
    doc.body.style.removeProperty('pointer-events');
    workspace.style.removeProperty('pointer-events');
    doc.querySelectorAll('.page,#pageButtons').forEach(node=>node.style.removeProperty('pointer-events'));
  }
  function syncModal(modal){
    if(!modal)return;
    if(modal.classList.contains('open')){
      modal.style.removeProperty('display');
      modal.style.removeProperty('visibility');
      modal.style.removeProperty('opacity');
      modal.style.removeProperty('pointer-events');
      modal.removeAttribute('inert');
      try{modal.inert=false;}catch(_){ }
      modal.setAttribute('aria-hidden','false');
      return;
    }
    modal.classList.remove('ljw-v18-system-mode');
    modal.style.removeProperty('display');
    modal.style.removeProperty('visibility');
    modal.style.removeProperty('opacity');
    modal.style.setProperty('pointer-events','none');
    modal.setAttribute('aria-hidden','true');
    modal.querySelectorAll('input,textarea,[contenteditable="true"]').forEach(input=>{try{input.blur();}catch(_){ }});
    hideKeyboard();
    releasePage();
  }
  function attachModal(modal){
    if(!modal||modal.dataset.ljwV20UnlockAttached==='1')return;
    modal.dataset.ljwV20UnlockAttached='1';
    syncModal(modal);
    new MutationObserver(()=>syncModal(modal)).observe(modal,{attributes:true,attributeFilter:['class']});
  }
  function attachAll(){modalIds.map(id=>doc.getElementById(id)).forEach(attachModal);}
  attachAll();
  new MutationObserver(attachAll).observe(doc.body,{childList:true,subtree:true});

  const closeSelector=[
    '#ljwMainInputModalV15 .ljw-main-cancel-v15',
    '#ljwMainInputModalV15 .ljw-main-apply-v15',
    '#ljwReferralModalV4 #ljwReferralApplyV4',
    '#ljwReferralModalV4 .referral-cancel-v4',
    '#ljwReferralModal #ljwReferralApply',
    '#ljwReferralModal .referral-cancel',
    '#ljwSurveyModalV14 #ljwSurveyApplyV14',
    '#ljwSurveyModalV14 .ljw-survey-cancel-v14',
    '#ljwSurveyModalV16 .ljw-v16-survey-apply',
    '#ljwSurveyModalV16 .ljw-v16-survey-cancel',
    '#ljwClinicalModalV16 .ljw-v16-clinical-apply',
    '#ljwClinicalModalV16 .ljw-v16-clinical-cancel'
  ].join(',');

  function finishClose(){
    [0,50,150,350].forEach(delay=>setTimeout(()=>{
      modalIds.map(id=>doc.getElementById(id)).forEach(modal=>{if(modal&&!modal.classList.contains('open'))syncModal(modal);});
      releasePage();
    },delay));
  }
  doc.addEventListener('pointerdown',event=>{if(event.target.closest?.(closeSelector))finishClose();},true);
  doc.addEventListener('click',event=>{if(event.target.closest?.(closeSelector))finishClose();},true);
  window.__LJW_FORCE_UNLOCK_CHART__=finishClose;
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV20ModalUnlockRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV20ModalUnlockRuntime';
    script.textContent=`(${installChartV20ModalUnlock.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('입력창 종료 후 차트 잠금 해제 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV20ModalUnlockBound){
    frame.__ljwV20ModalUnlockBound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,3050);
})();
