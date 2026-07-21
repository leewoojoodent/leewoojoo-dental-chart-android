(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V12_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V12_BOOTED__=true;

function installChartV12(){
  if(window.__LJW_CHART_V12_PATCHED__)return;
  const doc=document;
  const dataTag=doc.getElementById('ljwTypedRecordData');
  const saveButton=doc.getElementById('saveHtml');
  if(!dataTag||!saveButton||typeof window.__LJW_INSERT_TODAY_DIRECT__!=='function'){
    setTimeout(installChartV12,100);return;
  }
  window.__LJW_CHART_V12_PATCHED__=true;

  const oldInsert=window.__LJW_INSERT_TODAY_DIRECT__;
  const read=()=>{try{return JSON.parse(dataTag.textContent||'{}')||{};}catch(_){return {entries:[]};}};
  const write=state=>{dataTag.textContent=JSON.stringify(state).replace(/<\//g,'<\\/');window.__LJW_TYPED_RECORD_DATA__=JSON.parse(JSON.stringify(state));};
  function teeth(text){const out=[];for(const match of String(text||'').matchAll(/#\s*([1-4][1-8])/g))out.push(match[1]);return [...new Set(out)];}
  function zone(tooth){
    if(['13','12','11','21','22','23','33','32','31','41','42','43'].includes(tooth))return 'infiltration';
    if(['14','15','16','17','18','24','25','26','27','28'].includes(tooth))return 'superior';
    if(['34','35','36','37','38','44','45','46','47','48'].includes(tooth))return 'inferior';
    return 'none';
  }
  function anesthesia(z){
    if(z==='infiltration')return 'Infiltration anesthesia with 1:100,000 lidocaine.';
    if(z==='superior')return 'Superior alveolar nerve block anesthesia with 1:100,000 lidocaine.';
    if(z==='inferior')return 'Inferior alveolar nerve block anesthesia with 1:100,000 lidocaine.';
    return '';
  }
  window.__LJW_INSERT_TODAY_DIRECT__=async function(items){
    const before=read();const beforeIds=new Set((before.entries||[]).map(entry=>entry.id));
    const result=await oldInsert(items);
    const after=read();let changed=false;
    (after.entries||[]).forEach(entry=>{
      if(beforeIds.has(entry.id))return;
      const tx=String(entry.treatment||'');
      if(!/\binlay\b|인레이/i.test(tx)||/anesthesia/i.test(tx))return;
      const zs=[...new Set(teeth(entry.location||tx).map(zone).filter(z=>z!=='none'))];
      const additions=zs.map(anesthesia).filter(Boolean);
      if(additions.length){entry.treatment=(tx.trim()+' '+additions.join(' ')).trim();changed=true;}
    });
    if(changed){write(after);window.dispatchEvent(new MessageEvent('message',{data:{type:'LJW_APPLY_CHART_RETURN',payload:{chartState:{typedRecords:after}}}}));setTimeout(()=>saveButton.click(),420);}
    return {...result,message:'Inlay를 포함한 마취 기준으로 오늘 치료를 진료기록에 입력했습니다.'};
  };
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV12Runtime'))return;
    const script=doc.createElement('script');script.id='ljwChartV12Runtime';script.textContent=`(${installChartV12.toString()})();`;doc.documentElement.appendChild(script);
  }catch(error){console.warn('Inlay 마취 자동입력 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV12Bound){frame.__ljwV12Bound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,850);
})();

/* V14: 실제 입력칸 키보드 우선 표시 및 설문 상세내용 키보드·S펜 입력 */
(()=>{
  if(document.getElementById('ljwClinicPatchV14HelperLoader'))return;
  const helper=document.createElement('script');
  helper.id='ljwClinicPatchV14HelperLoader';
  helper.src='clinic_patch_v14_helper.js';
  helper.onload=()=>{
    if(document.getElementById('ljwClinicPatchV14Loader'))return;
    const script=document.createElement('script');
    script.id='ljwClinicPatchV14Loader';
    script.src='clinic_patch_v14.js';
    document.head.appendChild(script);
  };
  document.head.appendChild(helper);
})();

/* V15: 입력창 내장 터치 키보드 및 전체 진료기록 차팅 버튼 */
(()=>{
  if(document.getElementById('ljwClinicPatchV15Loader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV15Loader';
  script.src='clinic_patch_v15.js';
  document.head.appendChild(script);
})();
