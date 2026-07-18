(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V13_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V13_BOOTED__=true;

function installChartV13(){
  if(window.__LJW_CHART_V13_PATCHED__)return;
  const doc=document;
  const dataTag=doc.getElementById('ljwTypedRecordData');
  const saveButton=doc.getElementById('saveHtml');
  const nameField=doc.getElementById('chartPatientName');
  const residentField=doc.getElementById('chartResidentNumber');
  const addressField=doc.getElementById('chartAddress');
  if(!dataTag||!saveButton||!nameField||!residentField||!addressField||typeof window.__LJW_INSERT_TODAY_DIRECT__!=='function'){
    setTimeout(installChartV13,100);return;
  }
  window.__LJW_CHART_V13_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV13Style';
  style.textContent=`
#chartPatientName,#chartResidentNumber,#chartAddress,#ljwReferralInputV4,#ljwReferralInput{touch-action:manipulation!important;-webkit-user-select:text!important;user-select:text!important}
`;
  doc.head.appendChild(style);

  const read=()=>{try{return JSON.parse(dataTag.textContent||'{}')||{entries:[]};}catch(_){return {entries:[]};}};
  const write=state=>{
    dataTag.textContent=JSON.stringify(state).replace(/<\//g,'<\\/');
    try{window.__LJW_TYPED_RECORD_DATA__=JSON.parse(JSON.stringify(state));}catch(_){}
  };
  const teeth=text=>{
    const out=[];
    for(const match of String(text||'').matchAll(/#\s*([1-4][1-8])/g))out.push(match[1]);
    return [...new Set(out)];
  };
  const zone=tooth=>{
    if(['13','12','11','21','22','23','33','32','31','41','42','43'].includes(tooth))return 'infiltration';
    if(['14','15','16','17','18','24','25','26','27','28'].includes(tooth))return 'superior';
    if(['34','35','36','37','38','44','45','46','47','48'].includes(tooth))return 'inferior';
    return 'none';
  };
  const anesthesia=z=>{
    if(z==='infiltration')return 'Infiltration anesthesia with 1:100,000 lidocaine.';
    if(z==='superior')return 'Superior alveolar nerve block anesthesia with 1:100,000 lidocaine.';
    if(z==='inferior')return 'Inferior alveolar nerve block anesthesia with 1:100,000 lidocaine.';
    return '';
  };

  /* Crown과 Inlay에는 마취 문구가 빠지지 않도록 마지막 단계에서 한 번 더 확인합니다. */
  const oldInsert=window.__LJW_INSERT_TODAY_DIRECT__;
  window.__LJW_INSERT_TODAY_DIRECT__=async function(items){
    const before=read();
    const beforeIds=new Set((before.entries||[]).map(entry=>entry.id));
    const result=await oldInsert(items);
    const after=read();
    let changed=false;
    (after.entries||[]).forEach(entry=>{
      if(beforeIds.has(entry.id))return;
      const tx=String(entry.treatment||'');
      if(!(/\bcrown\b|크라운|\binlay\b|인레이/i.test(tx))||/anesthesia/i.test(tx))return;
      const zones=[...new Set(teeth(entry.location||tx).map(zone).filter(value=>value!=='none'))];
      const additions=zones.map(anesthesia).filter(Boolean);
      if(additions.length){entry.treatment=(tx.trim()+' '+additions.join(' ')).trim();changed=true;}
    });
    if(changed){
      write(after);
      window.dispatchEvent(new MessageEvent('message',{data:{type:'LJW_APPLY_CHART_RETURN',payload:{chartState:{typedRecords:after}}}}));
      setTimeout(()=>saveButton.click(),420);
    }
    return {...result,message:'Crown과 Inlay를 포함한 마취 기준으로 오늘 치료를 진료기록에 입력했습니다.'};
  };

  function setKeyboardMode(field,mode,enterKey){
    if(!field)return;
    field.setAttribute('type','text');
    field.setAttribute('inputmode',mode);
    field.setAttribute('enterkeyhint',enterKey||'next');
    field.setAttribute('autocomplete','off');
    field.setAttribute('autocorrect','off');
    field.setAttribute('autocapitalize','off');
    field.setAttribute('spellcheck','false');
    if(mode==='numeric'){
      field.setAttribute('pattern','[0-9]*');
      field.setAttribute('aria-label','주민등록번호 숫자 입력');
    }else{
      field.removeAttribute('pattern');
      field.setAttribute('lang','ko-KR');
    }
  }
  setKeyboardMode(nameField,'text','next');
  setKeyboardMode(residentField,'numeric','next');
  setKeyboardMode(addressField,'text','done');

  function requestKeyboard(field,mode){
    if(!field)return;
    setKeyboardMode(field,mode,field===addressField?'done':'next');
    try{field.focus({preventScroll:true});}catch(_){try{field.focus();}catch(__){}}
    try{field.click();}catch(_){}
    try{navigator.virtualKeyboard?.show?.();}catch(_){}
    setTimeout(()=>{
      try{field.focus({preventScroll:true});}catch(_){try{field.focus();}catch(__){}}
      try{navigator.virtualKeyboard?.show?.();}catch(_){}
    },70);
  }
  function isTextField(field){return field===nameField||field===addressField||field?.id==='ljwReferralInputV4'||field?.id==='ljwReferralInput';}
  function bindField(field,mode){
    if(!field||field.dataset.ljwKeyboardBound==='1')return;
    field.dataset.ljwKeyboardBound='1';
    setKeyboardMode(field,mode,field===addressField?'done':'next');
    field.addEventListener('pointerdown',()=>setKeyboardMode(field,mode,field===addressField?'done':'next'),true);
    field.addEventListener('click',()=>requestKeyboard(field,mode));
  }
  bindField(nameField,'text');
  bindField(residentField,'numeric');
  bindField(addressField,'text');

  function bindReferralInput(){
    const input=doc.getElementById('ljwReferralInputV4')||doc.getElementById('ljwReferralInput');
    if(!input)return;
    bindField(input,'text');
    setKeyboardMode(input,'text','done');
  }
  bindReferralInput();

  /* 소개·광고·기타를 선택하면 큰 작성창과 글자 키보드를 동시에 띄웁니다. */
  const arrival=doc.querySelector('.arrival');
  arrival?.addEventListener('pointerup',event=>{
    const option=event.target.closest?.('.arrival-option-v4');
    if(!option||!['intro','ad','other'].includes(option.dataset.arrivalKey))return;
    setTimeout(()=>{
      bindReferralInput();
      const input=doc.getElementById('ljwReferralInputV4')||doc.getElementById('ljwReferralInput');
      requestKeyboard(input,'text');
    },90);
  },true);

  const modalObserver=new MutationObserver(()=>{
    bindReferralInput();
    const modal=doc.getElementById('ljwReferralModalV4')||doc.getElementById('ljwReferralModal');
    const input=doc.getElementById('ljwReferralInputV4')||doc.getElementById('ljwReferralInput');
    if(modal?.classList.contains('open')&&input)setTimeout(()=>requestKeyboard(input,'text'),40);
  });
  modalObserver.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});

  /* 첫 페이지 필기 캔버스 위를 S펜으로 눌러도 입력란을 우선 찾아 키보드를 엽니다. */
  const firstCanvas=doc.querySelector('.page[data-page="1"] canvas.ink-layer');
  firstCanvas?.addEventListener('pointerdown',event=>{
    const previous=firstCanvas.style.pointerEvents;
    firstCanvas.style.pointerEvents='none';
    const beneath=doc.elementFromPoint(event.clientX,event.clientY);
    firstCanvas.style.pointerEvents=previous;
    const field=beneath?.closest?.('#chartPatientName,#chartResidentNumber,#chartAddress');
    if(!field)return;
    event.preventDefault();event.stopImmediatePropagation();
    requestKeyboard(field,field===residentField?'numeric':'text');
  },true);
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV13Runtime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV13Runtime';
    script.textContent=`(${installChartV13.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('마취 및 키보드 우선 표시 기능 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV13Bound){
    frame.__ljwV13Bound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,950);
})();
