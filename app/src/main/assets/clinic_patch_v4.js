(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V4_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V4_BOOTED__=true;

const nativeAdd=(type,listener,options)=>EventTarget.prototype.addEventListener.call(window,type,listener,options);
const getChartWindow=()=>document.getElementById('chartFrame')?.contentWindow;
const getFullReferral=()=>{
  try{
    const v=getChartWindow()?.__LJW_REFERRAL_DETAILS__||{};
    return {intro:String(v.intro||''),ad:String(v.ad||''),other:String(v.other||'')};
  }catch(_){return {intro:'',ad:'',other:''};}
};
function attachFullReferral(payload){
  if(!payload||typeof payload!=='object')return;
  const details=getFullReferral();
  payload.chartState={...(payload.chartState||{}),referralDetails:{...(payload.chartState?.referralDetails||{}),...details}};
  payload.chartState.meta={...(payload.chartState.meta||{}),referralAd:details.ad};
}
nativeAdd('message',event=>{
  const d=event.data||{};
  if(d.type==='LJW_OPEN_ESTIMATE'&&d.payload)attachFullReferral(d.payload);
  if(d.type==='LJW_RETURN_CHART'&&d.payload)attachFullReferral(d.payload);
  if(d.type==='LJW_BUILD_PATIENT_HTML'&&d.payload?.chartReturnPayload)attachFullReferral(d.payload.chartReturnPayload);
},true);

function installChartV4(){
  if(window.__LJW_CHART_V4_PATCHED__)return;
  const doc=document;
  const arrival=doc.querySelector('.arrival');
  const saveButton=doc.getElementById('saveHtml');
  if(!arrival||!saveButton){setTimeout(installChartV4,70);return;}
  window.__LJW_CHART_V4_PATCHED__=true;

  const normalize=value=>String(value||'').replace(/\s/g,'');
  const oldOptions=[...arrival.querySelectorAll('.check-option')];
  const checkedState={
    intro:oldOptions.some(el=>normalize(el.textContent).startsWith('소개')&&el.classList.contains('checked')),
    ad:oldOptions.some(el=>normalize(el.textContent).startsWith('광고')&&el.classList.contains('checked')),
    sign:oldOptions.some(el=>normalize(el.textContent).startsWith('간판')&&el.classList.contains('checked')),
    internet:oldOptions.some(el=>normalize(el.textContent).startsWith('인터넷')&&el.classList.contains('checked')),
    other:oldOptions.some(el=>normalize(el.textContent).startsWith('기타')&&el.classList.contains('checked'))
  };

  let dataTag=doc.getElementById('ljwReferralData');
  if(!dataTag){dataTag=doc.createElement('script');dataTag.id='ljwReferralData';dataTag.type='application/json';dataTag.textContent='{}';doc.body.appendChild(dataTag);}
  const readInitial=()=>{
    let tag={};try{tag=JSON.parse(dataTag.textContent||'{}')||{};}catch(_){}
    let transfer={};try{transfer=JSON.parse(window.name||'{}')||{};}catch(_){}
    let embedded={};try{embedded=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}')||{};}catch(_){}
    const tr=transfer?.chartState?.referralDetails||transfer?.referralDetails||{};
    const em=embedded?.referralDetails||{};
    return {
      intro:String(tag.intro||tr.intro||em.intro||''),
      ad:String(tag.ad||tr.ad||transfer?.chartState?.meta?.referralAd||em.ad||embedded?.meta?.referralAd||''),
      other:String(tag.other||tr.other||em.other||'')
    };
  };
  let details=readInitial();
  let editKey='intro';

  const style=doc.createElement('style');
  style.id='ljwChartV4Style';
  style.textContent=`
.patient-grid .arrival{padding:1.05mm 1.8mm!important;overflow:hidden}
.patient-grid .arrival .checks-line{display:grid!important;align-items:center!important;gap:1mm!important;margin:0!important;white-space:nowrap!important}
.patient-grid .arrival .checks-line.line-one{grid-template-columns:1fr 1fr}
.patient-grid .arrival .checks-line.line-two{grid-template-columns:.82fr 1fr 1.65fr;margin-top:.65mm!important}
.arrival-option-v4{position:relative;display:flex!important;align-items:center!important;min-width:0;gap:.28mm!important;white-space:nowrap!important;font-size:6.1pt!important;line-height:1.15!important;cursor:pointer;user-select:none;-webkit-user-select:none}
.arrival-option-v4::before{flex:0 0 auto;margin-right:.25mm!important}
.referral-mini-wrap{display:flex;align-items:center;min-width:0;flex:1;gap:.15mm}
.referral-mini-button{position:relative;z-index:72;pointer-events:auto;display:block;min-width:0;flex:1;height:5.3mm;padding:0 .45mm;border:0;border-bottom:.22mm solid #55777a;border-radius:0;background:#fff;color:#243638;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:5.8pt!important;font-weight:800;line-height:5mm;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer}
.referral-mini-button.empty{color:#879496;text-align:center}.referral-mini-button:active{background:#eef8f8}
#ljwReferralModalV4{position:fixed;inset:0;z-index:6200;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(13,31,34,.72);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);overflow:hidden;color-scheme:light;forced-color-adjust:none}
#ljwReferralModalV4.open{display:flex}.referral-card-v4{width:min(1300px,calc(100vw - 18px));height:min(520px,calc(100dvh - 18px));display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;gap:12px;padding:22px;background:#fff!important;color:#243638!important;border:2px solid #087f86;border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,.38);overflow:hidden}.referral-title-v4{font-size:30px;font-weight:900;color:#087f86;line-height:1.15}.referral-guide-v4{font-size:17px;font-weight:700;color:#5e6e70;line-height:1.35}.referral-input-v4{width:100%;height:100%;min-height:160px;padding:22px;border:3px solid #74b7bb;border-radius:16px;background:#fff;color:#172627;font-size:34px;font-weight:800;line-height:1.35;resize:none;outline:none}.referral-input-v4:focus{border-color:#087f86;box-shadow:0 0 0 4px rgba(8,127,134,.14)}.referral-actions-v4{display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:12px}.referral-actions-v4 button{min-height:64px;border-radius:15px;border:1px solid #b7cbcd;font-size:21px;font-weight:900;cursor:pointer}#ljwReferralClearV4{background:#fff7f7;color:#a32a2a;border-color:#d8aaaa}#ljwReferralCancelV4{background:#f3f6f6;color:#46585a}#ljwReferralApplyV4{background:#087f86;color:#fff;border-color:#087f86}
body.referral-modal-v4-open{overflow:hidden!important;touch-action:none!important}body.referral-modal-v4-open .ink-layer{pointer-events:none!important}
#ljwReferralModal{display:none!important}
/* LOCATION 한 칸을 FDI 4분면으로 나누는 가로·세로 십자가 */
.page[data-page="3"] .record-body::after,.page[data-page="4"] .record-body::after{content:"";position:absolute;left:12%;width:12%;top:0;bottom:0;pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0,transparent 4.36mm,#a9cbce 4.36mm,#a9cbce 4.54mm,transparent 4.54mm,transparent 9mm)!important}
.page[data-page="3"] .location-cell,.page[data-page="4"] .location-cell{position:relative!important;background-image:linear-gradient(to right,transparent calc(50% - .08mm),#b5d4d6 calc(50% - .08mm),#b5d4d6 calc(50% + .08mm),transparent calc(50% + .08mm)),linear-gradient(to bottom,transparent calc(50% - .08mm),#b5d4d6 calc(50% - .08mm),#b5d4d6 calc(50% + .08mm),transparent calc(50% + .08mm))!important}
@media(max-width:700px){#ljwReferralModalV4{padding:5px}.referral-card-v4{width:100%;height:calc(100dvh - 10px);padding:16px;border-radius:16px;gap:9px}.referral-title-v4{font-size:25px}.referral-guide-v4{font-size:15px}.referral-actions-v4 button{min-height:56px;font-size:18px}.referral-input-v4{font-size:28px}}
@media print{#ljwReferralModalV4{display:none!important}.referral-mini-button{border:0!important}}
`;
  doc.head.appendChild(style);

  const optionHtml=(label,key)=>`<span class="check-option arrival-option-v4 ${checkedState[key]?'checked':''}" data-arrival-key="${key}"><span>${label}</span>${['intro','ad','other'].includes(key)?`<span class="referral-mini-wrap"><span>(</span><button type="button" class="referral-mini-button" data-referral-key="${key}"></button><span>)</span></span>`:''}</span>`;
  arrival.innerHTML=`<div class="checks-line line-one">${optionHtml('소 개','intro')}${optionHtml('광 고','ad')}</div><div class="checks-line line-two">${optionHtml('간 판','sign')}${optionHtml('인터넷','internet')}${optionHtml('기 타','other')}</div>`;

  const modal=doc.createElement('div');
  modal.id='ljwReferralModalV4';
  modal.setAttribute('aria-hidden','true');
  modal.innerHTML='<div class="referral-card-v4" role="dialog" aria-modal="true" aria-labelledby="ljwReferralTitleV4"><div id="ljwReferralTitleV4" class="referral-title-v4">내원경위 내용 입력</div><div id="ljwReferralGuideV4" class="referral-guide-v4">내용을 입력해 주세요.</div><textarea id="ljwReferralInputV4" class="referral-input-v4" autocomplete="off"></textarea><div class="referral-actions-v4"><button id="ljwReferralClearV4" type="button">지우기</button><button id="ljwReferralCancelV4" type="button">취소</button><button id="ljwReferralApplyV4" type="button">입력 완료</button></div></div>';
  doc.body.insertBefore(modal,doc.body.firstChild);
  const title=doc.getElementById('ljwReferralTitleV4');
  const guide=doc.getElementById('ljwReferralGuideV4');
  const input=doc.getElementById('ljwReferralInputV4');
  const nameField=doc.getElementById('chartPatientName');
  const residentField=doc.getElementById('chartResidentNumber');
  const addressField=doc.getElementById('chartAddress');

  function saveDetails(){
    dataTag.textContent=JSON.stringify(details).replace(/<\//g,'<\\/');
    window.__LJW_REFERRAL_DETAILS__={...details};
  }
  function render(){
    doc.querySelectorAll('.referral-mini-button').forEach(button=>{
      const value=String(details[button.dataset.referralKey]||'').trim();
      button.textContent=value||'입력';
      button.classList.toggle('empty',!value);
      button.title=value||'눌러서 내용을 입력하세요';
      if(value)button.closest('.check-option')?.classList.add('checked');
    });
    saveDetails();
  }
  function readyForSave(){return !!String(nameField?.value||'').trim()&&String(residentField?.value||'').replace(/\D/g,'').length===13&&!!String(addressField?.value||'').trim();}
  let saveTimer=null;
  function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>{if(readyForSave())saveButton.click();},700);}
  function openEditor(key){
    editKey=key;
    const labels={intro:['소개 내용 입력','소개자 이름이나 소개 경위를 입력해 주세요.'],ad:['광고 내용 입력','광고 매체나 광고 내용을 입력해 주세요.'],other:['기타 내용 입력','기타 내원경위를 입력해 주세요.']};
    title.textContent=labels[key][0];guide.textContent=labels[key][1];input.value=String(details[key]||'');
    modal.classList.add('open');modal.setAttribute('aria-hidden','false');doc.body.classList.add('referral-modal-v4-open');
    requestAnimationFrame(()=>{input.focus();try{input.setSelectionRange(input.value.length,input.value.length);}catch(_){}});
  }
  function closeEditor(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');doc.body.classList.remove('referral-modal-v4-open');input.blur();}

  arrival.querySelectorAll('.arrival-option-v4').forEach(option=>{
    option.addEventListener('click',event=>{
      event.preventDefault();event.stopPropagation();
      const key=option.dataset.arrivalKey;
      if(['intro','ad','other'].includes(key)){option.classList.add('checked');openEditor(key);}
      else option.classList.toggle('checked');
    });
  });
  doc.getElementById('ljwReferralClearV4').addEventListener('click',()=>{input.value='';input.focus();});
  doc.getElementById('ljwReferralCancelV4').addEventListener('click',closeEditor);
  doc.getElementById('ljwReferralApplyV4').addEventListener('click',()=>{details[editKey]=input.value.trim();render();closeEditor();scheduleSave();});
  input.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();closeEditor();}});

  function setFromPayload(payload){
    const returned=payload?.chartState?.referralDetails||{};
    const metaAd=payload?.chartState?.meta?.referralAd||'';
    details={intro:String(returned.intro||''),ad:String(returned.ad||metaAd||''),other:String(returned.other||'')};
    render();
  }
  window.addEventListener('message',event=>{if(event.data?.type==='LJW_APPLY_CHART_RETURN')setFromPayload(event.data.payload||{});});
  doc.getElementById('newChart')?.addEventListener('click',()=>setTimeout(()=>{if(!String(nameField?.value||'').trim()&&!String(residentField?.value||'').trim()){details={intro:'',ad:'',other:''};render();arrival.querySelectorAll('.check-option.checked').forEach(el=>el.classList.remove('checked'));}},130));

  /* 앱 전용 파일 안에서도 광고 내용을 잃지 않도록 차트 메타에 함께 보관 */
  if(!window.__LJW_BLOB_META_PATCHED__){
    window.__LJW_BLOB_META_PATCHED__=true;
    const NativeBlob=window.Blob;
    const PatchedBlob=function(parts,options){
      try{
        if(options&&/text\/html/i.test(String(options.type||''))&&Array.isArray(parts)&&parts.length&&parts.every(part=>typeof part==='string')){
          let html=parts.join('');
          html=html.replace(/(<script[^>]*id=["']embeddedChartData["'][^>]*>)([\s\S]*?)(<\/script>)/i,(all,open,raw,close)=>{
            try{
              const data=JSON.parse(raw||'{}')||{};
              data.meta={...(data.meta||{}),referralAd:String(details.ad||'')};
              data.referralDetails={...(data.referralDetails||{}),...details};
              return open+JSON.stringify(data).replace(/<\//g,'<\\/')+close;
            }catch(_){return all;}
          });
          parts=[html];
        }
      }catch(_){}
      return new NativeBlob(parts,options);
    };
    PatchedBlob.prototype=NativeBlob.prototype;
    try{Object.setPrototypeOf(PatchedBlob,NativeBlob);}catch(_){}
    window.Blob=PatchedBlob;
  }

  render();
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV4Runtime'))return;
    const script=doc.createElement('script');script.id='ljwChartV4Runtime';script.textContent=`(${installChartV4.toString()})();`;doc.documentElement.appendChild(script);
  }catch(err){console.warn('차트 V4 기능 적용 실패',err);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV4Bound){frame.__ljwV4Bound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,350);
})();
