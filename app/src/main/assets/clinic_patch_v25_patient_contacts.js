(()=>{
'use strict';
if(window.__LJW_PATCH_V25_PATIENT_CONTACTS_BOOTED__)return;
window.__LJW_PATCH_V25_PATIENT_CONTACTS_BOOTED__=true;

function installPatientContactsV25(){
  if(window.__LJW_CHART_V25_PATIENT_CONTACTS_INSTALLED__)return;
  const doc=document, page=doc.querySelector('.page[data-page="1"]');
  const resident=doc.getElementById('chartResidentNumber');
  const cells=page?.querySelectorAll('.res-box .resident > span');
  const grid=page?.querySelector('.patient-grid');
  if(!page||!resident||!cells||cells.length!==14||!grid){setTimeout(installPatientContactsV25,160);return;}
  window.__LJW_CHART_V25_PATIENT_CONTACTS_INSTALLED__=true;

  const style=doc.createElement('style');
  style.id='ljwPatientContactsStyleV25';
  style.textContent='#ljwResidentDigitsOverlayV23{display:none!important}'+
    '.ljw-main-keyboard-button[data-for="chartResidentNumber"]{display:none!important;visibility:hidden!important;pointer-events:none!important}'+
    '#ljwPhoneHitV26{position:absolute!important;z-index:2147483003!important;background:transparent!important;pointer-events:auto!important;touch-action:manipulation!important}'+
    '.res-box .resident>span{color:#172627!important;-webkit-text-fill-color:#172627!important;font-weight:900!important;visibility:visible!important;opacity:1!important;line-height:1!important}'+
    '#ljwMobileNumberV25{box-sizing:border-box!important;display:block!important;width:100%!important;height:100%!important;min-height:0!important;margin:0!important;padding:0 1.2mm!important;background:transparent!important;border:0!important;border-radius:0!important;box-shadow:none!important;color:#172627!important;-webkit-text-fill-color:#172627!important;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif!important;font-size:10pt!important;font-weight:900!important;letter-spacing:.15mm!important;text-align:left!important;cursor:pointer!important;pointer-events:auto!important;touch-action:manipulation!important;position:relative!important;z-index:300!important}'+
    '@media print{#ljwPhoneHitV26{display:none!important}#ljwMobileNumberV25{color:#000!important;-webkit-text-fill-color:#000!important}#ljwMobileNumberV25::placeholder{color:transparent!important}}';
  doc.head.appendChild(style);

  const digits13=value=>String(value||'').replace(/\D/g,'').slice(0,13);
  const formatResident=value=>{const d=digits13(value);return d.length>6?d.slice(0,6)+'-'+d.slice(6):d;};
  const digitsPhone=value=>String(value||'').replace(/\D/g,'').slice(0,11);
  function formatPhone(value){
    const d=digitsPhone(value);
    if(d.length<=3)return d;
    if(d.startsWith('02')){
      if(d.length<=5)return d.slice(0,2)+'-'+d.slice(2);
      return d.slice(0,2)+'-'+d.slice(2,d.length<=9?5:6)+'-'+d.slice(d.length<=9?5:6);
    }
    if(d.length<=7)return d.slice(0,3)+'-'+d.slice(3);
    return d.slice(0,3)+'-'+d.slice(3,d.length===10?6:7)+'-'+d.slice(d.length===10?6:7);
  }
  function renderResident(value){
    const d=digits13(value);
    const f=formatResident(d);
    if(resident.value!==f)resident.value=f;
    if(resident.getAttribute('value')!==f)resident.setAttribute('value',f);
    if(resident.dataset.ljwResidentValue!==f)resident.dataset.ljwResidentValue=f;
    cells.forEach((cell,i)=>{
      const text=i===6?'-':(d[i<6?i:i-1]||'');
      if(cell.textContent!==text)cell.textContent=text;
    });
  }
  const phoneCell=[...grid.children].find(node=>node.classList.contains('blank')&&node.classList.contains('endcol')&&/grid-row:\s*4\s*;?/.test(node.getAttribute('style')||''));
  if(!phoneCell){console.warn('전화번호 입력 칸을 찾지 못했습니다.');return;}
  // Preserve the chart dimensions: change only the existing first phone-row caption.
  const label=[...grid.children].find(node=>node.classList.contains('rlabel')&&/grid-row:\s*4\s*;?/.test(node.getAttribute('style')||''));
  if(label&&label.textContent.trim()==='집')label.textContent='휴대폰';

  let phone=doc.getElementById('ljwMobileNumberV25');
  if(!phone){
    phone=doc.createElement('input');
    phone.id='ljwMobileNumberV25';
    phone.type='tel';
    phone.readOnly=true;
    phone.setAttribute('inputmode','none');
    phone.setAttribute('autocomplete','off');
    phone.setAttribute('aria-label','휴대폰 번호 입력');
    phone.setAttribute('placeholder','눌러서 전화번호 입력');
    phoneCell.appendChild(phone);
  }
  function setPhone(value,dispatch=true){
    const formatted=formatPhone(value);
    phone.value=formatted;
    phone.setAttribute('value',formatted);
    if(dispatch)for(const kind of ['input','change'])phone.dispatchEvent(new Event(kind,{bubbles:true}));
  }
  window.__LJW_SET_PHONE_NUMBER_V25__=setPhone;
  let openedAt=0;
  function openPhone(){
    if(Date.now()-openedAt<400)return;
    openedAt=Date.now();
    let nativeBridge=null;
    try{nativeBridge=window.ClinicAndroid||window.parent?.ClinicAndroid||null;}catch(_){nativeBridge=window.ClinicAndroid||null;}
    if(nativeBridge?.openNativePatientInput)nativeBridge.openNativePatientInput('phone',digitsPhone(phone.value));
    else{
      const result=prompt('휴대폰 번호를 입력해 주세요.',phone.value||'');
      if(result!==null)setPhone(result);
    }
  }
  for(const kind of ['pointerdown','click']){
    phone.addEventListener(kind,event=>{event.preventDefault();event.stopImmediatePropagation();openPhone();},true);
  }
  // Put a transparent touch surface over the *existing* phone blank. It
  // avoids the handwriting layer swallowing taps without drawing any icon
  // over the printed number.
  let phoneHit=doc.getElementById('ljwPhoneHitV26');
  if(!phoneHit){
    phoneHit=doc.createElement('div');
    phoneHit.id='ljwPhoneHitV26';
    phoneHit.setAttribute('role','button');
    phoneHit.setAttribute('aria-label','휴대폰 번호 입력');
    phoneHit.tabIndex=0;
    page.appendChild(phoneHit);
  }
  function positionPhoneHit(){
    const parentRect=page.getBoundingClientRect();
    const rect=phoneCell.getBoundingClientRect();
    if(rect.width<20||rect.height<8){phoneHit.style.display='none';return;}
    phoneHit.style.display='block';
    phoneHit.style.left=(rect.left-parentRect.left+page.scrollLeft)+'px';
    phoneHit.style.top=(rect.top-parentRect.top+page.scrollTop)+'px';
    phoneHit.style.width=rect.width+'px';
    phoneHit.style.height=rect.height+'px';
  }
  for(const kind of ['pointerdown','click']){
    phoneHit.addEventListener(kind,event=>{event.preventDefault();event.stopImmediatePropagation();openPhone();},true);
  }
  phoneHit.addEventListener('keydown',event=>{
    if(event.key==='Enter'||event.key===' '){event.preventDefault();openPhone();}
  });
  positionPhoneHit();
  window.addEventListener('resize',positionPhoneHit);
  if(typeof ResizeObserver==='function')new ResizeObserver(positionPhoneHit).observe(page);
  setInterval(positionPhoneHit,550);
  window.addEventListener('message',event=>{
    const msg=event.data||{};
    if(msg.type==='LJW_NATIVE_PATIENT_INPUT_RESULT'&&msg.fieldType==='phone')setPhone(msg.value);
    if(msg.type==='LJW_APPLY_CHART_RETURN'&&msg.payload){
      const value=msg.payload.chartState?.meta?.mobileNumber||msg.payload.chartState?.meta?.phoneNumber||'';
      setPhone(value,false);
      setTimeout(()=>renderResident(resident.value),40);
    }
  });
  function getSavedPhone(){
    try{
      const data=JSON.parse(window.parent.document.getElementById('integratedState')?.textContent||'{}');
      return data.chartReturnPayload?.chartState?.meta?.mobileNumber||'';
    }catch(_){return '';}
  }
  setPhone(getSavedPhone()||phone.getAttribute('value')||'',false);
  resident.addEventListener('input',()=>renderResident(resident.value),true);
  resident.addEventListener('change',()=>renderResident(resident.value),true);
  renderResident(resident.dataset.ljwResidentValue||resident.value||'');
  // Other historical patches modify the same resident field. Keep the original
  // printed cells synchronized instead of drawing a second, misaligned overlay.
  let lastResident='';
  setInterval(()=>{
    const current=resident.dataset.ljwResidentValue||resident.value||'';
    if(current!==lastResident){lastResident=current;renderResident(current);}
  },300);
  // When a new chart is confirmed, clear the prior patient's contact information.
  const newChart=doc.getElementById('newChart');
  newChart?.addEventListener('click',()=>{
    const priorName=doc.getElementById('chartPatientName')?.value||'';
    const priorResident=resident.value||'';
    setTimeout(()=>{
      const emptyName=!(doc.getElementById('chartPatientName')?.value||'');
      const emptyResident=!resident.value;
      if(emptyName&&emptyResident&&(priorName||priorResident)){
        setPhone('',false);
        // Reset the old resident-digit patch's internal cache as well.
        window.__LJW_SET_RESIDENT_NUMBER_V23__?.('',true);
      }
      renderResident(resident.value);
    },50);
  });
}
function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc?.documentElement||doc.getElementById('ljwPatientContactsV25Runtime'))return;
    const script=doc.createElement('script');
    script.id='ljwPatientContactsV25Runtime';
    script.textContent='('+installPatientContactsV25.toString()+')();';
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('초진 주민번호·전화번호 표시 보정 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwPatientContactsV25Bound){
    frame.__ljwPatientContactsV25Bound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,1400);
})();
