(()=>{
'use strict';
if(window.__LJW_PATIENT_FIELDS_V27_SCRIPT__)return;
window.__LJW_PATIENT_FIELDS_V27_SCRIPT__=true;
function installV27(){
  if(window.__LJW_PATIENT_FIELDS_V27_INSTALLED__)return;
  const doc=document,page=doc.querySelector('.page[data-page="1"]'),grid=page?.querySelector('.patient-grid');
  const resident=doc.getElementById('chartResidentNumber'),residentBox=grid?.querySelector('.res-box');
  const mobile=doc.getElementById('ljwMobileNumberV25');
  if(!page||!grid||!resident||!residentBox||!mobile||!window.__LJW_CHART_V25_PATIENT_CONTACTS_INSTALLED__){
    setTimeout(installV27,120);return;
  }
  const row=(number,selector)=>[...grid.children].find(el=>el.matches(selector)&&
    new RegExp('grid-row:\\s*'+number+'(?:\\s*;|\\s*$)').test(el.getAttribute('style')||''));
  const homeCell=row(4,'.blank.endcol'),workCell=row(5,'.blank.endcol'),mobileCell=row(6,'.blank.endcol');
  if(!homeCell||!workCell||!mobileCell){console.error('집/직장/H.P 입력 칸을 찾지 못했습니다.');return;}
  window.__LJW_PATIENT_FIELDS_V27_INSTALLED__=true;
  const homeLabel=row(4,'.rlabel'),workLabel=row(5,'.rlabel');
  if(homeLabel)homeLabel.textContent='집';
  if(workLabel)workLabel.textContent='직장';
  // Keep the original H.P label in row 6, without changing the chart design.
  if(mobile.parentElement!==mobileCell)mobileCell.appendChild(mobile);
  mobile.setAttribute('placeholder','');
  mobile.setAttribute('aria-label','휴대폰 번호 입력');
  let home=doc.getElementById('ljwHomeNumberV27');
  if(!home){
    home=doc.createElement('input');home.id='ljwHomeNumberV27';home.type='tel';home.readOnly=true;
    home.setAttribute('inputmode','none');home.setAttribute('autocomplete','off');
    home.setAttribute('aria-label','집전화 번호 입력');home.setAttribute('placeholder','');
    homeCell.appendChild(home);
  }
  let work=doc.getElementById('ljwWorkNumberV28');
  if(!work){
    work=doc.createElement('input');work.id='ljwWorkNumberV28';work.type='tel';work.readOnly=true;
    work.setAttribute('inputmode','none');work.setAttribute('autocomplete','off');
    work.setAttribute('aria-label','직장전화 번호 입력');work.setAttribute('placeholder','');
    workCell.appendChild(work);
  }
  const style=doc.createElement('style');
  style.id='ljwPatientFieldsStyleV27';
  style.textContent=
    '#ljwResidentHitV23,#ljwPhoneHitV26,#ljwResidentDigitsOverlayV23{display:none!important;visibility:hidden!important;pointer-events:none!important}'+
    '.ljw-main-keyboard-button[data-for="chartResidentNumber"]{display:none!important;pointer-events:none!important}'+
    '.res-box.ljw-resident-empty .resident .dash{visibility:hidden!important}'+
    '#chartResidentNumber::placeholder{color:transparent!important;-webkit-text-fill-color:transparent!important}'+
    '#ljwHomeNumberV27,#ljwWorkNumberV28,#ljwMobileNumberV25{display:block!important;box-sizing:border-box!important;width:100%!important;height:100%!important;min-height:0!important;margin:0!important;padding:0 1.2mm!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;color:#172627!important;-webkit-text-fill-color:#172627!important;font:900 10pt "Malgun Gothic","Noto Sans KR",Arial,sans-serif!important;letter-spacing:.12mm!important;text-align:left!important;pointer-events:none!important}'+
    '#ljwHomeNumberV27::placeholder,#ljwWorkNumberV28::placeholder,#ljwMobileNumberV25::placeholder{color:transparent!important}'+
    '@media print{#ljwHomeNumberV27,#ljwWorkNumberV28,#ljwMobileNumberV25{color:#000!important;-webkit-text-fill-color:#000!important}}';
  doc.head.appendChild(style);
  resident.removeAttribute('placeholder');resident.placeholder='';
  const digitCells=[...residentBox.querySelectorAll('.resident > span')];
  const residentDigits=value=>String(value||'').replace(/\D/g,'').slice(0,13);
  function renderResident(){
    const digits=residentDigits(resident.dataset.ljwResidentValue||resident.value||'');
    residentBox.classList.toggle('ljw-resident-empty',!digits);
    if(digitCells.length===14)digitCells.forEach((span,i)=>{
      const char=i===6?(digits?'-':''):(digits[i<6?i:i-1]||'');
      if(span.textContent!==char)span.textContent=char;
    });
    if(resident.placeholder)resident.placeholder='';
  }
  renderResident();
  resident.addEventListener('input',renderResident,true);resident.addEventListener('change',renderResident,true);
  // Earlier resident patches redraw cells later: keep the visible empty state clean.
  setInterval(renderResident,350);
  const digitsPhone=value=>String(value||'').replace(/\D/g,'').slice(0,11);
  function formatPhone(value){
    const d=digitsPhone(value);
    if(d.length<=2)return d;
    if(d.startsWith('02')){
      if(d.length<=6)return d.slice(0,2)+'-'+d.slice(2);
      const last=d.length===9?5:6;
      return d.slice(0,2)+'-'+d.slice(2,last)+'-'+d.slice(last);
    }
    if(d.length<=3)return d;
    if(d.length<=7)return d.slice(0,3)+'-'+d.slice(3);
    const last=d.length===10?6:7;
    return d.slice(0,3)+'-'+d.slice(3,last)+'-'+d.slice(last);
  }
  function setHome(value){
    const formatted=formatPhone(value);
    home.value=formatted;home.setAttribute('value',formatted);
    home.dispatchEvent(new Event('change',{bubbles:true}));
  }
  window.__LJW_SET_HOME_PHONE_V27__=setHome;
  function setWork(value){
    const formatted=formatPhone(value);
    work.value=formatted;work.setAttribute('value',formatted);
    work.dispatchEvent(new Event('change',{bubbles:true}));
  }
  window.__LJW_SET_WORK_PHONE_V28__=setWork;
  function savedHome(){
    if(home.getAttribute('value'))return home.getAttribute('value');
    try{const data=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}');
      if(data.meta?.homePhone)return data.meta.homePhone;}catch(_){}
    try{const data=JSON.parse(window.name||'{}');if(data.chartState?.meta?.homePhone)return data.chartState.meta.homePhone;}catch(_){}
    try{const data=JSON.parse(window.parent.document.getElementById('integratedState')?.textContent||'{}');
      if(data.chartReturnPayload?.chartState?.meta?.homePhone)return data.chartReturnPayload.chartState.meta.homePhone;}catch(_){}
    return '';
  }
  setHome(savedHome());
  function savedWork(){
    if(work.getAttribute('value'))return work.getAttribute('value');
    try{const data=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}');
      if(data.meta?.workPhone)return data.meta.workPhone;}catch(_){}
    try{const data=JSON.parse(window.name||'{}');if(data.chartState?.meta?.workPhone)return data.chartState.meta.workPhone;}catch(_){}
    try{const data=JSON.parse(window.parent.document.getElementById('integratedState')?.textContent||'{}');
      if(data.chartReturnPayload?.chartState?.meta?.workPhone)return data.chartReturnPayload.chartState.meta.workPhone;}catch(_){}
    return '';
  }
  setWork(savedWork());
  function bridge(){
    try{return window.ClinicAndroid||window.parent?.ClinicAndroid||window.top?.ClinicAndroid||null;}
    catch(_){return window.ClinicAndroid||null;}
  }
  let lastOpened='',lastAt=0;
  function openField(kind){
    if(kind===lastOpened&&Date.now()-lastAt<550)return;
    lastOpened=kind;lastAt=Date.now();
    const current=kind==='resident'?residentDigits(resident.value||resident.dataset.ljwResidentValue||''):
      digitsPhone(kind==='homePhone'?home.value:kind==='workPhone'?work.value:mobile.value);
    const nativeBridge=bridge();
    if(nativeBridge&&typeof nativeBridge.openNativePatientInput==='function')nativeBridge.openNativePatientInput(kind,current);
    else{
      const v=window.prompt(kind==='resident'?'주민번호 입력':kind==='homePhone'?'집전화 입력':kind==='workPhone'?'직장전화 입력':'휴대폰 입력',current);
      if(v!==null){
        if(kind==='resident')window.__LJW_SET_RESIDENT_NUMBER_V23__?.(v,true);
        else if(kind==='homePhone')setHome(v);
        else if(kind==='workPhone')setWork(v);
        else window.__LJW_SET_PHONE_NUMBER_V25__?.(v);
      }
    }
  }
  function within(event,element){
    if(!element||!element.isConnected)return false;
    const rect=element.getBoundingClientRect();
    return rect.width>8&&rect.height>7&&event.clientX>=rect.left&&event.clientX<=rect.right&&event.clientY>=rect.top&&event.clientY<=rect.bottom;
  }
  const residentLabel=row(2,'.lab');
  function routeTap(event){
    if(event.type==='pointerdown'&&event.button!==0)return;
    if(event.target?.closest?.('[role="dialog"],.entry-modal,.referral-modal'))return;
    let kind='';
    if(within(event,residentBox)||within(event,residentLabel))kind='resident';
    else if(within(event,homeCell))kind='homePhone';
    else if(within(event,workCell))kind='workPhone';
    else if(within(event,mobileCell))kind='phone';
    if(!kind)return;
    event.preventDefault();event.stopImmediatePropagation();openField(kind);
  }
  // Capture before the ink canvas and all older on-page handlers.
  doc.addEventListener('pointerdown',routeTap,true);
  doc.addEventListener('click',routeTap,true);
  doc.addEventListener('keydown',event=>{
    if(event.key!=='Enter'&&event.key!==' ')return;
    const t=event.target;
    if(t===resident||t===home||t===work||t===mobile){event.preventDefault();openField(t===resident?'resident':t===home?'homePhone':t===work?'workPhone':'phone');}
  },true);
  window.addEventListener('message',event=>{
    const data=event.data||{};
    if(data.type==='LJW_NATIVE_PATIENT_INPUT_RESULT'&&data.fieldType==='homePhone')setHome(data.value);
    if(data.type==='LJW_NATIVE_PATIENT_INPUT_RESULT'&&data.fieldType==='workPhone')setWork(data.value);
    if(data.type==='LJW_APPLY_CHART_RETURN'&&data.payload){
      setHome(data.payload.chartState?.meta?.homePhone||'');
      setWork(data.payload.chartState?.meta?.workPhone||'');
      setTimeout(renderResident,80);
    }
  });
  doc.getElementById('newChart')?.addEventListener('click',()=>{
    const hadValue=Boolean(resident.value||doc.getElementById('chartPatientName')?.value);
    setTimeout(()=>{
      if(hadValue&&!resident.value&&!doc.getElementById('chartPatientName')?.value){setHome('');setWork('');}
      renderResident();
    },130);
  });
}
function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc?.documentElement||doc.getElementById('ljwPatientFieldsV27Runtime'))return;
    const script=doc.createElement('script');
    script.id='ljwPatientFieldsV27Runtime';
    script.textContent='('+installV27.toString()+')();';
    doc.documentElement.appendChild(script);
  }catch(error){console.error('초진 환자정보 입력 보정 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV27Bound){
    frame.__ljwV27Bound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,1800);
})();