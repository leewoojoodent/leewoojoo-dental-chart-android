(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V7_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V7_BOOTED__=true;

function installEstimateBackButton(parentWindow){
  if(window.__LJW_ESTIMATE_BACK_BUTTON_PATCHED__)return;
  const doc=document;
  if(!doc.body){setTimeout(()=>installEstimateBackButton(parentWindow),70);return;}
  window.__LJW_ESTIMATE_BACK_BUTTON_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwEstimateBackButtonStyle';
  style.textContent=`
#ljwBackToTreatmentPlan{position:fixed;left:12px;top:12px;z-index:7450;display:inline-flex;align-items:center;justify-content:center;min-height:45px;padding:0 17px;border:1px solid #087f86;border-radius:13px;background:#fff;color:#087f86;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:15px;font-weight:900;line-height:1;cursor:pointer;box-shadow:0 4px 18px rgba(0,0,0,.2);white-space:nowrap}
#ljwBackToTreatmentPlan:active{transform:translateY(1px);background:#eaf7f7}
@media(max-width:700px){#ljwBackToTreatmentPlan{left:8px;top:8px;min-height:42px;padding:0 13px;font-size:14px;border-radius:11px}}
@media print{#ljwBackToTreatmentPlan{display:none!important}}
`;
  doc.head.appendChild(style);

  const button=doc.createElement('button');
  button.id='ljwBackToTreatmentPlan';
  button.type='button';
  button.textContent='← 동의·치료계획으로';
  button.title='앞의 동의·치료계획 페이지로 돌아가기';
  doc.body.appendChild(button);

  function closeEstimatePopups(){
    try{doc.getElementById('ljwTodayTreatmentModal')?.classList.remove('open');}catch(_){}
    try{doc.getElementById('confirmOutputModal')?.classList.remove('open');}catch(_){}
    try{doc.body.classList.remove('ljw-today-open');}catch(_){}
  }
  function showTreatmentPlanPage(){
    const parentDoc=parentWindow?.document;
    const chartFrame=parentDoc?.getElementById('chartFrame');
    const estimateFrame=parentDoc?.getElementById('estimateFrame');
    if(!chartFrame||!estimateFrame){alert('동의·치료계획 화면을 찾지 못했습니다.');return;}

    closeEstimatePopups();
    estimateFrame.classList.remove('active');
    chartFrame.classList.add('active');

    try{
      const chartDoc=chartFrame.contentDocument;
      const page2Button=chartDoc?.querySelector('#pageButtons [data-page="2"], button[data-page="2"]');
      if(page2Button){
        page2Button.click();
      }else{
        chartDoc?.querySelectorAll('.page[data-page]').forEach(page=>page.classList.toggle('active',page.dataset.page==='2'));
        chartDoc?.querySelectorAll('[data-page]').forEach(tab=>tab.classList.toggle('active',tab.dataset.page==='2'));
      }
      chartFrame.contentWindow?.scrollTo({top:0,behavior:'smooth'});
    }catch(err){console.warn('동의·치료계획 페이지 이동 실패',err);}
  }
  button.addEventListener('click',event=>{event.preventDefault();event.stopPropagation();showTreatmentPlanPage();});
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwEstimateBackButtonRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwEstimateBackButtonRuntime';
    script.textContent=`(${installEstimateBackButton.toString()})(window.parent);`;
    doc.documentElement.appendChild(script);
  }catch(err){console.warn('견적에서 치료계획으로 돌아가기 버튼 적용 실패',err);}
}
function bind(){
  const frame=document.getElementById('estimateFrame');
  if(frame&&!frame.__ljwV7Bound){
    frame.__ljwV7Bound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,560);
})();
