(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V15_UI_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V15_UI_BOOTED__=true;
function install(){
 const doc=document,page1=doc.querySelector('.page[data-page="1"]'),saveButton=doc.getElementById('saveHtml'),nameField=doc.getElementById('chartPatientName'),residentField=doc.getElementById('chartResidentNumber'),addressField=doc.getElementById('chartAddress');
 const createKeyboard=window.__LJW_CREATE_TOUCH_KEYBOARD_V15__;
 if(!page1||!saveButton||!nameField||!residentField||!addressField||typeof createKeyboard!=='function'||!doc.getElementById('ljwChartV15Style')){setTimeout(install,100);return;}
 if(window.__LJW_CHART_V15_UI_PATCHED__)return;window.__LJW_CHART_V15_UI_PATCHED__=true;
 const emitInput=target=>{target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));};
 const mainModal=doc.createElement('div');mainModal.id='ljwMainInputModalV15';mainModal.setAttribute('aria-hidden','true');
 mainModal.innerHTML='<div class="ljw-main-card-v15" role="dialog" aria-modal="true"><div class="ljw-main-head-v15"><h2 id="ljwMainTitleV15">입력</h2></div><textarea id="ljwMainTextV15" class="ljw-main-input-v15" inputmode="none" readonly></textarea><div id="ljwMainKeyboardHostV15"></div><div class="ljw-main-actions-v15"><button type="button" class="ljw-main-cancel-v15">취소</button><button type="button" class="ljw-main-apply-v15">입력 완료</button></div></div>';
 doc.body.appendChild(mainModal);
 const mainTitle=doc.getElementById('ljwMainTitleV15'),mainText=doc.getElementById('ljwMainTextV15'),mainHost=doc.getElementById('ljwMainKeyboardHostV15');let mainTarget=null,mainMode='text';
 function closeMain(){mainModal.classList.remove('open');mainModal.setAttribute('aria-hidden','true');mainText.blur();}
 function applyMain(){if(!mainTarget){closeMain();return;}let value=mainText.value;if(mainMode==='numeric')value=value.replace(/[^0-9-]/g,'');mainTarget.value=value;emitInput(mainTarget);closeMain();setTimeout(()=>saveButton.click(),300);}
 function openMain(field,mode,title){mainTarget=field;mainMode=mode;mainTitle.textContent=title;mainText.value=String(field.value||'');mainText.inputMode='none';mainText.readOnly=true;mainHost.innerHTML='';mainHost.appendChild(createKeyboard(mainText,mode));mainModal.classList.add('open');mainModal.setAttribute('aria-hidden','false');requestAnimationFrame(()=>{mainText.focus();try{mainText.setSelectionRange(mainText.value.length,mainText.value.length);}catch(_){}});}
 mainModal.querySelector('.ljw-main-cancel-v15').onclick=closeMain;mainModal.querySelector('.ljw-main-apply-v15').onclick=applyMain;mainText.addEventListener('ljw-keyboard-done',applyMain);
 const mainMap=new Map([[nameField,['text','이름 입력']],[residentField,['numeric','주민등록번호 입력']],[addressField,['text','주소 입력']]]);
 page1.addEventListener('pointerdown',event=>{const field=event.target.closest?.('#chartPatientName,#chartResidentNumber,#chartAddress');if(!field)return;event.preventDefault();event.stopImmediatePropagation();const [mode,title]=mainMap.get(field);openMain(field,mode,title);},true);
 doc.addEventListener('pointerdown',event=>{const kb=event.target.closest?.('.ljw-main-keyboard-button');if(!kb)return;const field=doc.getElementById(kb.dataset.for||'');if(!mainMap.has(field))return;event.preventDefault();event.stopImmediatePropagation();const [mode,title]=mainMap.get(field);openMain(field,mode,title);},true);
 function attachKeyboardToPopup(modalSelector,inputSelector,cardSelector){const modal=doc.querySelector(modalSelector),input=doc.querySelector(inputSelector),card=doc.querySelector(cardSelector);if(!modal||!input||!card||card.querySelector(':scope>.ljw-touch-keyboard-v15'))return;input.setAttribute('inputmode','none');input.readOnly=true;const kb=createKeyboard(input,'text');const actions=card.querySelector('.referral-actions-v4,.referral-actions,.ljw-survey-ink-wrap-v14');if(actions)card.insertBefore(kb,actions);else card.appendChild(kb);input.addEventListener('focus',()=>{input.setAttribute('inputmode','none');input.readOnly=true;});input.addEventListener('ljw-keyboard-done',()=>modal.querySelector('#ljwReferralApplyV4,#ljwReferralApply,#ljwSurveyApplyV14')?.click());}
 function attachPopupKeyboards(){attachKeyboardToPopup('#ljwReferralModalV4','#ljwReferralInputV4','#ljwReferralModalV4 .referral-card-v4');attachKeyboardToPopup('#ljwReferralModal','#ljwReferralInput','#ljwReferralModal .referral-card');attachKeyboardToPopup('#ljwSurveyModalV14','#ljwSurveyTextV14','#ljwSurveyModalV14 .ljw-survey-card-v14');}
 attachPopupKeyboards();new MutationObserver(attachPopupKeyboards).observe(doc.body,{childList:true,subtree:true});
}
function inject(frame){try{const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV15UIRuntime'))return;const script=doc.createElement('script');script.id='ljwChartV15UIRuntime';script.textContent=`(${install.toString()})();`;doc.documentElement.appendChild(script);}catch(error){console.warn('V15 입력창 키보드 적용 실패',error);}}
function bind(){const frame=document.getElementById('chartFrame');if(frame&&!frame.__ljwV15UIBound){frame.__ljwV15UIBound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();setTimeout(bind,1200);
})();
