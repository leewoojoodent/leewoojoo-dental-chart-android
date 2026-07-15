(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_BOOTED__)return;
window.__LJW_CLINIC_PATCH_BOOTED__=true;

const cloneStrokes=value=>{
  try{return JSON.parse(JSON.stringify(Array.isArray(value)?value:[]));}
  catch(_){return [];}
};

function getChartFrame(){return document.getElementById('chartFrame');}
function getEstimateFrame(){return document.getElementById('estimateFrame');}
function getCurrentSignature(){
  try{return cloneStrokes(getChartFrame()?.contentWindow?.__LJW_SIGNATURE_STROKES__||[]);}
  catch(_){return [];}
}
function attachSignatureToPayload(payload){
  if(!payload||typeof payload!=='object')return payload;
  const strokes=getCurrentSignature();
  const existing=payload.chartState?.signatureStrokes;
  const signature=strokes.length?strokes:cloneStrokes(existing||[]);
  if(signature.length){
    payload.chartState={...(payload.chartState||{}),signatureStrokes:signature};
  }
  return payload;
}

/* 메인 통합화면의 기존 메시지 처리보다 먼저 서명 데이터를 치료계획 상태에 합칩니다. */
const nativeAddEventListener=window.addEventListener.bind(window);
let wrappedMainMessageListener=false;
window.addEventListener=function(type,listener,options){
  if(type==='message'&&!wrappedMainMessageListener&&typeof listener==='function'){
    wrappedMainMessageListener=true;
    const wrapped=function(event){
      try{
        const d=event.data||{};
        if(d.type==='LJW_OPEN_ESTIMATE'&&d.payload)attachSignatureToPayload(d.payload);
        if(d.type==='LJW_RETURN_CHART'&&d.payload)attachSignatureToPayload(d.payload);
        if(d.type==='LJW_BUILD_PATIENT_HTML'&&d.payload?.chartReturnPayload)attachSignatureToPayload(d.payload.chartReturnPayload);
      }catch(err){console.warn('서명 상태 연결 실패',err);}
      return listener.call(this,event);
    };
    return nativeAddEventListener(type,wrapped,options);
  }
  return nativeAddEventListener(type,listener,options);
};

function installChartPatch(){
  if(window.__LJW_SIGNATURE_PATCHED__)return;
  const doc=document;
  const sign=doc.querySelector('.consent-bottom .sign');
  if(!sign){setTimeout(installChartPatch,50);return;}
  window.__LJW_SIGNATURE_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwSignatureStyle';
  style.textContent=`
.sign{position:relative!important;z-index:70!important;pointer-events:auto!important}
.signature-date{display:block;white-space:nowrap}
.signature-line{display:flex;align-items:center;justify-content:flex-end;gap:1.1mm;min-height:9.5mm;white-space:nowrap}
.signature-button{position:relative;z-index:71;pointer-events:auto;width:25mm;height:9mm;min-width:25mm;padding:0;border:.28mm solid #7aa9ac;border-radius:1.8mm;background:#f7fcfc;color:#087f86;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:7.1pt;font-weight:900;line-height:1;cursor:pointer;overflow:hidden;box-shadow:none}
.signature-button:active{background:#e4f3f4}.signature-button img{display:none;width:100%;height:100%;object-fit:contain;padding:.35mm 1mm}.signature-button.signed{background:#fff;border-color:#9fb5b7}.signature-button.signed img{display:block}.signature-button.signed .signature-placeholder{display:none}
.signature-modal{position:fixed;inset:0;z-index:6000;display:none;align-items:center;justify-content:center;padding:10px;background:rgba(13,31,34,.72);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);overflow:hidden;color-scheme:light;forced-color-adjust:none}.signature-modal.open{display:flex}
.signature-card{width:min(1500px,calc(100vw - 18px));height:min(880px,calc(100dvh - 18px));display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;gap:12px;padding:22px;background:#fff!important;color:#243638!important;border:2px solid #087f86;border-radius:20px;box-shadow:0 24px 70px rgba(0,0,0,.38);overflow:hidden}
.signature-title{font-size:30px;font-weight:900;color:#087f86;line-height:1.15}.signature-guide{font-size:17px;font-weight:700;color:#5e6e70;line-height:1.35}
.signature-pad-wrap{min-height:0;border:3px solid #74b7bb;border-radius:16px;background:#fff;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(8,127,134,.08)}
#ljwSignaturePad{display:block;width:100%;height:100%;background:#fff;touch-action:none!important;-ms-touch-action:none;cursor:crosshair}
.signature-actions{display:grid;grid-template-columns:1fr 1fr 1.35fr;gap:12px}.signature-actions button{min-height:64px;border-radius:15px;border:1px solid #b7cbcd;font-size:21px;font-weight:900;cursor:pointer}
#ljwSignatureClear{background:#fff7f7;color:#a32a2a;border-color:#d8aaaa}#ljwSignatureCancel{background:#f3f6f6;color:#46585a}#ljwSignatureApply{background:#087f86;color:#fff;border-color:#087f86}
body.signature-modal-open{overflow:hidden!important;touch-action:none!important}body.signature-modal-open .ink-layer{pointer-events:none!important}
@media(max-width:700px){.signature-modal{padding:5px}.signature-card{width:100%;height:calc(100dvh - 10px);padding:16px;border-radius:16px;gap:9px}.signature-title{font-size:25px}.signature-guide{font-size:15px}.signature-actions button{min-height:56px;font-size:18px}}
@media print{.signature-modal{display:none!important}.signature-button{border:0!important;background:transparent!important}.signature-button:not(.signed) .signature-placeholder{visibility:hidden!important}.signature-button.signed img{padding:0!important}}
`;
  doc.head.appendChild(style);

  sign.innerHTML='<span id="ljwConsentDate" class="signature-date"></span><span class="signature-line">이름 : <button id="ljwSignatureButton" class="signature-button" type="button" title="서명 입력"><span class="signature-placeholder">서명</span><img id="ljwSignatureImage" alt="환자 서명"></button> (인)</span><b>이우주치과 귀하</b>';

  const modal=doc.createElement('div');
  modal.id='ljwSignatureModal';
  modal.className='signature-modal';
  modal.setAttribute('aria-hidden','true');
  modal.innerHTML='<div class="signature-card" role="dialog" aria-modal="true" aria-labelledby="ljwSignatureTitle"><div id="ljwSignatureTitle" class="signature-title">개인정보 수집·활용 동의 서명</div><div class="signature-guide">S펜으로 아래 큰 칸에 서명해 주세요.</div><div class="signature-pad-wrap"><canvas id="ljwSignaturePad"></canvas></div><div class="signature-actions"><button id="ljwSignatureClear" type="button">지우기</button><button id="ljwSignatureCancel" type="button">취소</button><button id="ljwSignatureApply" type="button">서명 완료</button></div></div>';
  doc.body.insertBefore(modal,doc.body.firstChild);

  let dataTag=doc.getElementById('ljwSignatureData');
  if(!dataTag){
    dataTag=doc.createElement('script');dataTag.id='ljwSignatureData';dataTag.type='application/json';dataTag.textContent='[]';doc.body.appendChild(dataTag);
  }

  const button=doc.getElementById('ljwSignatureButton');
  const image=doc.getElementById('ljwSignatureImage');
  const pad=doc.getElementById('ljwSignaturePad');
  const dateEl=doc.getElementById('ljwConsentDate');
  const clearBtn=doc.getElementById('ljwSignatureClear');
  const cancelBtn=doc.getElementById('ljwSignatureCancel');
  const applyBtn=doc.getElementById('ljwSignatureApply');

  const parseInitial=()=>{
    try{
      const saved=JSON.parse(dataTag.textContent||'[]');if(Array.isArray(saved)&&saved.length)return saved;
    }catch(_){}
    try{
      const transfer=JSON.parse(window.name||'{}');
      const saved=transfer?.chartState?.signatureStrokes||transfer?.signatureStrokes||[];
      if(Array.isArray(saved))return saved;
    }catch(_){}
    try{
      const embedded=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}');
      if(Array.isArray(embedded.signatureStrokes))return embedded.signatureStrokes;
    }catch(_){}
    return [];
  };

  let strokes=cloneStrokes(parseInitial());
  let draft=[],active=null,drawing=false,pointerId=null;
  window.__LJW_SIGNATURE_STROKES__=cloneStrokes(strokes);

  function draw(ctx,list,w,h,lineBase){
    ctx.clearRect(0,0,w,h);ctx.save();ctx.strokeStyle='#111';ctx.fillStyle='#111';ctx.lineCap='round';ctx.lineJoin='round';
    (list||[]).forEach(stroke=>{const pts=stroke?.points||[];if(!pts.length)return;if(pts.length===1){const p=pts[0],z=lineBase*(.75+(p.pressure||.5)*.55);ctx.beginPath();ctx.arc(p.x*w,p.y*h,z/2,0,Math.PI*2);ctx.fill();return;}ctx.beginPath();ctx.moveTo(pts[0].x*w,pts[0].y*h);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],mx=(a.x+b.x)*w/2,my=(a.y+b.y)*h/2;ctx.lineWidth=lineBase*(.75+(b.pressure||.5)*.55);ctx.quadraticCurveTo(a.x*w,a.y*h,mx,my);}const q=pts[pts.length-1];ctx.lineTo(q.x*w,q.y*h);ctx.stroke();});ctx.restore();
  }
  function previewUrl(list){if(!(list||[]).some(x=>x?.points?.length))return '';const c=doc.createElement('canvas');c.width=750;c.height=270;draw(c.getContext('2d'),list,c.width,c.height,7);return c.toDataURL('image/png');}
  function saveState(){dataTag.textContent=JSON.stringify(strokes).replace(/<\//g,'<\\/');window.__LJW_SIGNATURE_STROKES__=cloneStrokes(strokes);}
  function renderPreview(){const url=previewUrl(strokes),signed=!!url;button.classList.toggle('signed',signed);image.src=url;saveState();}
  function resizePad(){const r=pad.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(window.devicePixelRatio||1,2);pad.width=Math.max(1,Math.round(r.width*dpr));pad.height=Math.max(1,Math.round(r.height*dpr));const x=pad.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);draw(x,draft,r.width,r.height,4.2);}
  function point(e){const r=pad.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height)),pressure:e.pressure&&e.pressure>0?e.pressure:.5};}
  function open(){draft=cloneStrokes(strokes);active=null;drawing=false;pointerId=null;modal.classList.add('open');modal.setAttribute('aria-hidden','false');doc.body.classList.add('signature-modal-open');requestAnimationFrame(resizePad);}
  function close(){drawing=false;active=null;pointerId=null;modal.classList.remove('open');modal.setAttribute('aria-hidden','true');doc.body.classList.remove('signature-modal-open');}
  function setStrokes(value){strokes=cloneStrokes(value);renderPreview();}
  window.__LJW_SET_SIGNATURE_STROKES__=setStrokes;

  function syncDate(){
    const raw=(doc.getElementById('chartDateValue')?.textContent||'').trim().replace(/\./g,'-');
    const m=raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    const now=new Date();
    dateEl.textContent=m?`${m[1]}년 ${Number(m[2])}월 ${Number(m[3])}일`:`${now.getFullYear()}년 ${now.getMonth()+1}월 ${now.getDate()}일`;
  }
  syncDate();
  const chartDate=doc.getElementById('chartDateValue');if(chartDate)new MutationObserver(syncDate).observe(chartDate,{childList:true,subtree:true,characterData:true});

  button.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open();});
  pad.addEventListener('pointerdown',e=>{if(e.button!==undefined&&e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();e.stopPropagation();try{pad.setPointerCapture?.(e.pointerId)}catch(_){}drawing=true;pointerId=e.pointerId;active={points:[point(e)]};draft.push(active);resizePad();});
  pad.addEventListener('pointermove',e=>{if(!drawing||e.pointerId!==pointerId||!active)return;e.preventDefault();e.stopPropagation();const q=point(e),p=active.points[active.points.length-1];if(!p||Math.hypot(q.x-p.x,q.y-p.y)>.00025){active.points.push(q);resizePad();}});
  const finish=e=>{if(!drawing)return;if(e&&pointerId!=null&&e.pointerId!=null&&e.pointerId!==pointerId)return;drawing=false;pointerId=null;active=null;resizePad();};
  pad.addEventListener('pointerup',finish);pad.addEventListener('pointercancel',finish);pad.addEventListener('lostpointercapture',finish);
  clearBtn.addEventListener('click',()=>{draft=[];resizePad();});cancelBtn.addEventListener('click',close);applyBtn.addEventListener('click',()=>{strokes=cloneStrokes(draft);renderPreview();close();const status=doc.getElementById('status');if(status)status.textContent=strokes.length?'서명 저장됨':'서명 지움';});
  window.addEventListener('resize',()=>{if(modal.classList.contains('open'))requestAnimationFrame(resizePad);});
  window.addEventListener('message',e=>{const d=e.data||{};if(d.type==='LJW_APPLY_CHART_RETURN'){const returned=d.payload?.chartState?.signatureStrokes;if(Array.isArray(returned))setStrokes(returned);syncDate();}});

  const newChart=doc.getElementById('newChart');if(newChart)newChart.addEventListener('click',()=>setTimeout(()=>{const empty=!(doc.getElementById('chartPatientName')?.value||'').trim()&&!(doc.getElementById('chartResidentNumber')?.value||'').trim();if(empty)setStrokes([]);syncDate();},50));
  renderPreview();
}

function installEstimatePatch(parentWindow){
  if(window.__LJW_AUTO_SAVE_PATCHED__)return;
  const confirmBtn=document.querySelector('.treatmentConfirmBtn');
  const original=window.printEstimate;
  if(!confirmBtn||typeof original!=='function'){setTimeout(()=>installEstimatePatch(parentWindow),50);return;}
  window.__LJW_AUTO_SAVE_PATCHED__=true;
  try{
    const state=window.__LJW_CHART_RETURN_STATE__;
    const sig=cloneStrokes(parentWindow?.document?.getElementById('chartFrame')?.contentWindow?.__LJW_SIGNATURE_STROKES__||state?.signatureStrokes||[]);
    if(state&&sig.length)state.signatureStrokes=sig;
  }catch(_){}

  const status=doc=>doc.getElementById('pdfStatus');
  confirmBtn.textContent='치료확정(자동저장/출력)';
  const pdfStatus=status(document);if(pdfStatus)pdfStatus.textContent='치료확정을 누르면 차트 HTML과 PDF가 환자 폴더에 자동 저장됩니다.';

  window.printEstimate=async function(){
    try{
      const sig=cloneStrokes(parentWindow?.document?.getElementById('chartFrame')?.contentWindow?.__LJW_SIGNATURE_STROKES__||[]);
      if(window.__LJW_CHART_RETURN_STATE__&&sig.length)window.__LJW_CHART_RETURN_STATE__.signatureStrokes=sig;
    }catch(_){}
    await original.apply(this,arguments);
    const modal=document.getElementById('confirmOutputModal');
    if(!modal?.classList.contains('open'))return;
    const outputState=document.getElementById('confirmOutputState');
    if(outputState){outputState.textContent='PDF 준비 완료 · 차트와 함께 자동 저장 중…';outputState.style.color='';}
    try{
      await window.savePatientPackage();
      if(outputState)outputState.textContent='차트·PDF 자동 저장 요청 완료';
      if(pdfStatus)pdfStatus.textContent='환자 폴더에 차트 HTML과 PDF 저장을 요청했습니다.';
    }catch(err){
      console.error('치료확정 자동 저장 실패',err);
      if(outputState){outputState.textContent='자동 저장 실패 · 다시 저장을 눌러 주세요';outputState.style.color='#9f2a20';}
    }
  };
}

function injectInstaller(frame,installer,args){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement)return;
    const id=installer===installChartPatch?'ljwChartPatchRuntime':'ljwEstimatePatchRuntime';
    if(doc.getElementById(id))return;
    const script=doc.createElement('script');script.id=id;
    script.textContent=`(()=>{const cloneStrokes=value=>{try{return JSON.parse(JSON.stringify(Array.isArray(value)?value:[]));}catch(_){return [];}};\n(${installer.toString()})(${args||''});})();`;
    doc.documentElement.appendChild(script);
  }catch(err){console.warn('기능 패치 적용 실패',err);}
}

function bindFrames(){
  const chart=getChartFrame(),estimate=getEstimateFrame();
  if(chart&&!chart.__ljwPatchBound){chart.__ljwPatchBound=true;chart.addEventListener('load',()=>injectInstaller(chart,installChartPatch,''));if(chart.contentDocument?.readyState==='complete')injectInstaller(chart,installChartPatch,'');}
  if(estimate&&!estimate.__ljwPatchBound){estimate.__ljwPatchBound=true;estimate.addEventListener('load',()=>injectInstaller(estimate,installEstimatePatch,'window.parent'));if(estimate.contentDocument?.readyState==='complete')injectInstaller(estimate,installEstimatePatch,'window.parent');}
}

if(document.readyState==='loading')nativeAddEventListener('DOMContentLoaded',bindFrames,{once:true});else bindFrames();
setTimeout(bindFrames,200);
})();
