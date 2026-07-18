(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V14_HELPER_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V14_HELPER_BOOTED__=true;
function install(frame){
  try{
    const win=frame?.contentWindow;
    if(!win||win.__LJW_V14_CLONE_HELPER__)return;
    win.__LJW_V14_CLONE_HELPER__=true;
    win.clone=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
  }catch(error){console.warn('설문 입력 저장 보조기능 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV14HelperBound){
    frame.__ljwV14HelperBound=true;
    frame.addEventListener('load',()=>install(frame));
    if(frame.contentDocument?.readyState==='complete')install(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,900);
})();
