(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V19_STAY_RECORDS_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V19_STAY_RECORDS_BOOTED__=true;

function installChartV19StayRecords(){
  if(window.__LJW_CHART_V19_STAY_RECORDS_PATCHED__)return;
  const doc=document;
  const workspace=doc.querySelector('.workspace');
  const pageButtons=doc.getElementById('pageButtons');
  const typedTag=doc.getElementById('ljwTypedRecordData');
  const saveButton=doc.getElementById('saveHtml');
  if(!workspace||!pageButtons||!typedTag||!saveButton){setTimeout(installChartV19StayRecords,120);return;}
  window.__LJW_CHART_V19_STAY_RECORDS_PATCHED__=true;

  let guardUntil=0;
  let preferredPage='3';
  let restoring=false;
  let timerSerial=0;

  function activePage(){
    return String(doc.querySelector('.page.active')?.dataset.page||'1');
  }
  function existingRecordPages(){
    return [...doc.querySelectorAll('.page[data-page]')]
      .filter(page=>Number(page.dataset.page)>=3)
      .map(page=>String(page.dataset.page));
  }
  function lastPageWithRecord(){
    try{window.__LJW_RENDER_RECORDS_V17__?.();}catch(_){}
    const pages=[...doc.querySelectorAll('.page[data-page]')]
      .filter(page=>Number(page.dataset.page)>=3&&page.querySelector('.ljw-v17-record-layer .ljw-v17-record-row,.ljw-v11-record-layer>*,.ljw-v10-record-layer>*'))
      .map(page=>Number(page.dataset.page))
      .filter(Number.isFinite);
    if(pages.length)return String(Math.max(...pages));
    const available=existingRecordPages().map(Number).filter(Number.isFinite);
    if(Number(preferredPage)>=3&&available.includes(Number(preferredPage)))return String(preferredPage);
    return available.length?String(Math.min(...available)):'3';
  }
  function pageButton(pageId){
    return pageButtons.querySelector(`[data-page="${pageId}"]`)
      ||pageButtons.querySelector(`[data-target-page="${pageId}"]`)
      ||[...pageButtons.querySelectorAll('button')].find(button=>String(button.textContent||'').trim()===String(pageId));
  }
  function activateDirect(pageId){
    const target=doc.querySelector(`.page[data-page="${pageId}"]`);
    if(!target)return false;
    doc.querySelectorAll('.page[data-page]').forEach(page=>page.classList.toggle('active',page===target));
    pageButtons.querySelectorAll('[data-page],[data-target-page]').forEach(button=>{
      const id=button.dataset.page||button.dataset.targetPage;
      button.classList.toggle('active',String(id)===String(pageId));
    });
    return true;
  }
  function restoreRecordPage(){
    if(Date.now()>guardUntil||restoring)return;
    restoring=true;
    try{
      const pageId=lastPageWithRecord();
      preferredPage=pageId;
      const button=pageButton(pageId);
      if(button){
        try{button.click();}catch(_){activateDirect(pageId);}
      }else activateDirect(pageId);
      const panel=doc.getElementById('ljwShortcutPanelV15');
      panel?.classList.remove('open');
      const modal=doc.getElementById('ljwClinicalModalV16');
      modal?.classList.remove('open');
      try{workspace.scrollTop=0;}catch(_){}
    }finally{
      setTimeout(()=>{restoring=false;},20);
    }
  }
  function scheduleRestores(){
    const serial=++timerSerial;
    [0,35,90,180,320,520,800,1150,1550,2100,2800,3800,5000].forEach(delay=>{
      setTimeout(()=>{if(serial===timerSerial)restoreRecordPage();},delay);
    });
  }
  function armStay(){
    const current=activePage();
    if(Number(current)>=3)preferredPage=current;
    guardUntil=Date.now()+5600;
    scheduleRestores();
  }
  function isShortcutAction(target){
    return !!target?.closest?.(
      '.ljw-shortcut-buttons-v15 button,'+
      '.ljw-v16-clinical-buttons button,'+
      '#ljwClinicalModalV16 .ljw-v16-clinical-apply,'+
      '#ljwShortcutPanelV15 .ljw-shortcut-buttons-v15 button'
    );
  }

  doc.addEventListener('pointerdown',event=>{
    if(!isShortcutAction(event.target))return;
    const current=activePage();
    preferredPage=Number(current)>=3?current:'3';
    armStay();
  },true);
  doc.addEventListener('click',event=>{
    if(!isShortcutAction(event.target))return;
    armStay();
  },true);

  new MutationObserver(()=>{
    if(Date.now()>guardUntil)return;
    setTimeout(()=>{
      try{window.__LJW_RENDER_RECORDS_V17__?.();}catch(_){}
      restoreRecordPage();
    },25);
  }).observe(typedTag,{childList:true,subtree:true,characterData:true});

  saveButton.addEventListener('click',()=>{
    if(Date.now()>guardUntil)return;
    guardUntil=Date.now()+5600;
    scheduleRestores();
  },true);

  new MutationObserver(()=>{
    if(Date.now()>guardUntil||restoring)return;
    if(Number(activePage())<3)setTimeout(restoreRecordPage,10);
  }).observe(workspace,{subtree:true,attributes:true,attributeFilter:['class','style']});

  window.__LJW_STAY_ON_RECORD_PAGE__=()=>{
    preferredPage=Number(activePage())>=3?activePage():lastPageWithRecord();
    armStay();
  };
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV19StayRecordsRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV19StayRecordsRuntime';
    script.textContent=`(${installChartV19StayRecords.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('차팅 후 진료기록 페이지 유지 기능 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV19StayRecordsBound){
    frame.__ljwV19StayRecordsBound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,2720);
})();
