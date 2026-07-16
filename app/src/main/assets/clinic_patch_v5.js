(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V5_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V5_BOOTED__=true;

const nativeAdd=(type,listener,options)=>EventTarget.prototype.addEventListener.call(window,type,listener,options);
const clone=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
const chartWindow=()=>document.getElementById('chartFrame')?.contentWindow;
function attachExtraPages(payload){
  if(!payload||typeof payload!=='object')return;
  try{
    const extra=clone(chartWindow()?.__LJW_EXTRA_RECORD_DATA__||null);
    if(extra){payload.chartState={...(payload.chartState||{}),extraRecordPages:extra};}
  }catch(_){}
}
nativeAdd('message',event=>{
  const d=event.data||{};
  if(d.type==='LJW_OPEN_ESTIMATE'&&d.payload)attachExtraPages(d.payload);
  if(d.type==='LJW_RETURN_CHART'&&d.payload)attachExtraPages(d.payload);
  if(d.type==='LJW_BUILD_PATIENT_HTML'&&d.payload?.chartReturnPayload)attachExtraPages(d.payload.chartReturnPayload);
},true);

function installChartV5(){
  if(window.__LJW_CHART_V5_PATCHED__)return;
  const doc=document;
  const cloneLocal=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
  const arrival=doc.querySelector('.arrival');
  const pageButtons=doc.getElementById('pageButtons');
  const workspace=doc.querySelector('.workspace');
  const page4=doc.querySelector('.page[data-page="4"]');
  if(!arrival||!pageButtons||!workspace||!page4){setTimeout(installChartV5,80);return;}
  window.__LJW_CHART_V5_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV5Style';
  style.textContent=`
/* 내원경위 두 줄을 칸 높이 안에 여유 있게 배치 */
.patient-grid .arrival{display:grid!important;grid-template-rows:minmax(0,1fr) minmax(0,1fr)!important;align-content:stretch!important;row-gap:.15mm!important;padding:.35mm 1.35mm .55mm!important;overflow:hidden!important}
.patient-grid .arrival .checks-line{height:auto!important;min-height:0!important;margin:0!important;align-items:center!important;gap:.65mm!important}
.patient-grid .arrival .checks-line.line-two{margin-top:0!important;align-self:center!important}
.arrival-option-v4{z-index:71!important;pointer-events:auto!important;min-height:0!important;height:100%!important;font-size:5.7pt!important;line-height:1!important;align-items:center!important}
.referral-mini-wrap{height:100%!important;align-items:center!important}
.referral-mini-button{height:3.75mm!important;line-height:3.55mm!important;font-size:5.35pt!important;padding:0 .35mm!important;border-bottom:.18mm solid #55777a!important}
/* 자동 추가되는 진료기록 페이지 */
.page[data-ljw-extra-record="1"] .record-sheet{padding:4mm 3mm 1.2mm!important}
.page[data-ljw-extra-record="1"] .record{height:100%!important;position:relative;border-left:.2mm solid #b8d3d5!important;border-right:.2mm solid #b8d3d5!important;border-bottom:.2mm solid #b8d3d5!important;background:#fff!important}
.page[data-ljw-extra-record="1"] .record-head{height:9mm!important;display:grid!important;grid-template-columns:12% 12% 52% 12% 12%!important;background:#eaf5f6!important;color:#087780!important;font-size:7.5pt!important;font-weight:900!important;text-align:center!important;align-items:center!important;border-bottom:.28mm solid #59aeb4!important}
.page[data-ljw-extra-record="1"] .record-head>div{height:100%;display:flex;align-items:center;justify-content:center;border-right:.2mm solid #76b8bd!important}.page[data-ljw-extra-record="1"] .record-head>div:last-child{border-right:0!important}
.page[data-ljw-extra-record="1"] .record-body{position:absolute;top:9mm;left:0;right:0;bottom:0;background-image:linear-gradient(to right,transparent 0,transparent calc(12% - .1mm),#86bec2 calc(12% - .1mm),#86bec2 calc(12% + .1mm),transparent calc(12% + .1mm),transparent calc(18% - .08mm),#b5d4d6 calc(18% - .08mm),#b5d4d6 calc(18% + .08mm),transparent calc(18% + .08mm),transparent calc(24% - .1mm),#86bec2 calc(24% - .1mm),#86bec2 calc(24% + .1mm),transparent calc(24% + .1mm),transparent calc(76% - .1mm),#86bec2 calc(76% - .1mm),#86bec2 calc(76% + .1mm),transparent calc(76% + .1mm),transparent calc(88% - .1mm),#86bec2 calc(88% - .1mm),#86bec2 calc(88% + .1mm),transparent calc(88% + .1mm)),repeating-linear-gradient(to bottom,transparent 0,transparent 8.78mm,#b9d5d7 8.78mm,#b9d5d7 9mm)!important}
.page[data-ljw-extra-record="1"] .record-body::after{content:"";position:absolute;left:12%;width:12%;top:0;bottom:0;pointer-events:none;background:repeating-linear-gradient(to bottom,transparent 0,transparent 4.36mm,#a9cbce 4.36mm,#a9cbce 4.54mm,transparent 4.54mm,transparent 9mm)!important}
.page[data-ljw-extra-record="1"] .ink-layer{position:absolute;inset:0;width:100%;height:100%;z-index:50;touch-action:pan-y pinch-zoom;cursor:crosshair}.page[data-ljw-extra-record="1"].pan-mode .ink-layer{pointer-events:none}
@media print{.page[data-ljw-extra-record="1"]{display:block!important;position:relative!important;left:auto!important;top:auto!important;visibility:visible!important;page-break-after:always}.page[data-ljw-extra-record="1"] .record-sheet{padding:4mm 3mm 1.2mm!important}}
`;
  doc.head.appendChild(style);

  /* 소개·광고·기타의 네모를 누르는 즉시 큰 작성창을 엽니다. */
  function openReferralOption(option){
    const key=option?.dataset?.arrivalKey;
    if(!['intro','ad','other'].includes(key))return false;
    option.classList.add('checked');
    const button=option.querySelector('.referral-mini-button');
    if(button){button.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));return true;}
    return false;
  }
  arrival.addEventListener('pointerdown',event=>{
    const option=event.target.closest?.('.arrival-option-v4');
    if(!option||!['intro','ad','other'].includes(option.dataset.arrivalKey))return;
    event.preventDefault();event.stopImmediatePropagation();openReferralOption(option);
  },true);
  const firstCanvas=doc.querySelector('.page[data-page="1"] canvas.ink-layer');
  firstCanvas?.addEventListener('pointerdown',event=>{
    const previous=firstCanvas.style.pointerEvents;
    firstCanvas.style.pointerEvents='none';
    const beneath=doc.elementFromPoint(event.clientX,event.clientY)?.closest?.('.arrival-option-v4');
    firstCanvas.style.pointerEvents=previous;
    if(!beneath||!['intro','ad','other'].includes(beneath.dataset.arrivalKey))return;
    event.preventDefault();event.stopImmediatePropagation();openReferralOption(beneath);
  },true);

  let tag=doc.getElementById('ljwExtraRecordData');
  if(!tag){tag=doc.createElement('script');tag.id='ljwExtraRecordData';tag.type='application/json';tag.textContent='{}';doc.body.appendChild(tag);}
  function initialData(){
    let direct={};try{direct=JSON.parse(tag.textContent||'{}')||{};}catch(_){}
    let transfer={};try{transfer=JSON.parse(window.name||'{}')?.chartState?.extraRecordPages||{};}catch(_){}
    let embedded={};try{embedded=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}')?.extraRecordPages||{};}catch(_){}
    const source=Object.keys(direct).length?direct:(Object.keys(transfer).length?transfer:embedded);
    return {version:1,pages:Array.isArray(source.pages)?source.pages.map(page=>({id:String(page.id||''),strokes:Array.isArray(page.strokes)?page.strokes:[]})).filter(page=>Number(page.id)>=5):[]};
  }
  const state=initialData();
  const redo={};
  const canvases={};
  const contexts={};
  let activeExtraId=null;
  let drawing=false,activeStroke=null,pointerId=null;

  function saveState(){
    const clean={version:1,pages:state.pages.map(page=>({id:String(page.id),strokes:page.strokes}))};
    tag.textContent=JSON.stringify(clean).replace(/<\//g,'<\\/');
    window.__LJW_EXTRA_RECORD_DATA__=cloneLocal(clean);
  }
  function pageState(id){return state.pages.find(page=>String(page.id)===String(id));}
  function toolbarMode(){return doc.getElementById('panMode')?.classList.contains('active')?'pan':'draw';}
  function currentColor(){return doc.querySelector('.color.active')?.dataset.color||'#111111';}
  function currentWidth(){return Number(doc.getElementById('penSize')?.value)||2.1;}
  function erasing(){return !!doc.getElementById('eraser')?.classList.contains('active');}
  function point(event,canvas){const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(event.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(event.clientY-r.top)/r.height)),pressure:event.pressure&&event.pressure>0?event.pressure:.5};}
  function drawStroke(ctx,stroke,w,h){
    const pts=stroke?.points||[];if(!pts.length)return;
    ctx.save();ctx.globalCompositeOperation=stroke.mode==='erase'?'destination-out':'source-over';ctx.strokeStyle=stroke.color||'#111';ctx.fillStyle=stroke.color||'#111';ctx.lineCap='round';ctx.lineJoin='round';
    if(pts.length===1){const q=pts[0],z=(stroke.width||2.1)*(.65+(q.pressure||.5)*.7);ctx.beginPath();ctx.arc(q.x*w,q.y*h,z/2,0,Math.PI*2);ctx.fill();ctx.restore();return;}
    ctx.beginPath();ctx.moveTo(pts[0].x*w,pts[0].y*h);
    for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],mx=(a.x+b.x)*w/2,my=(a.y+b.y)*h/2;ctx.lineWidth=(stroke.width||2.1)*(.65+(b.pressure||.5)*.7);ctx.quadraticCurveTo(a.x*w,a.y*h,mx,my);}
    const q=pts[pts.length-1];ctx.lineTo(q.x*w,q.y*h);ctx.stroke();ctx.restore();
  }
  function redraw(id){const canvas=canvases[id],ctx=contexts[id],entry=pageState(id);if(!canvas||!ctx||!entry)return;const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;ctx.clearRect(0,0,r.width,r.height);entry.strokes.forEach(stroke=>drawStroke(ctx,stroke,r.width,r.height));}
  function resizeCanvas(id){const canvas=canvases[id],page=canvas?.closest('.page');if(!canvas||!page)return;canvas.style.width='100%';canvas.style.height='100%';const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.max(1,window.devicePixelRatio||1);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);contexts[id]=ctx;redraw(id);}
  function lastRecordId(){return state.pages.length?Math.max(...state.pages.map(page=>Number(page.id)||0)):4;}
  function recordLabel(id){return `${id}. 추가기록 ${Math.max(2,id-3)}`;}
  function showExtra(id){
    activeExtraId=String(id);
    doc.querySelectorAll('.page').forEach(page=>page.classList.toggle('active',page.dataset.page===activeExtraId));
    pageButtons.querySelectorAll('[data-page]').forEach(button=>button.classList.toggle('active',button.dataset.page===activeExtraId));
    const page=doc.querySelector(`.page[data-page="${activeExtraId}"]`);page?.classList.toggle('pan-mode',toolbarMode()==='pan');
    requestAnimationFrame(()=>redraw(activeExtraId));window.scrollTo({top:0,behavior:'smooth'});
  }
  function setupExtraCanvas(page,id){
    const canvas=page.querySelector('canvas.ink-layer');canvases[id]=canvas;redo[id]=redo[id]||[];
    const resize=()=>resizeCanvas(id);resize();new ResizeObserver(resize).observe(page);
    canvas.addEventListener('pointerdown',event=>{
      if(toolbarMode()!=='draw'||!(event.pointerType==='pen'||event.pointerType==='mouse'))return;
      event.preventDefault();try{canvas.setPointerCapture?.(event.pointerId);}catch(_){}
      activeExtraId=id;drawing=true;pointerId=event.pointerId;activeStroke={mode:erasing()?'erase':'draw',color:currentColor(),width:currentWidth(),points:[point(event,canvas)]};
      pageState(id).strokes.push(activeStroke);redo[id]=[];redraw(id);
    });
    canvas.addEventListener('pointermove',event=>{if(!drawing||pointerId!==event.pointerId||!activeStroke)return;event.preventDefault();const q=point(event,canvas),p=activeStroke.points[activeStroke.points.length-1];if(!p||Math.hypot(q.x-p.x,q.y-p.y)>.00025){activeStroke.points.push(q);redraw(id);}});
    const finish=event=>{
      if(!drawing||event.pointerId!==pointerId)return;
      const q=point(event,canvas);drawing=false;pointerId=null;activeStroke=null;saveState();
      const status=doc.getElementById('status');if(status)status.textContent='필기 저장됨';
      if(q.y>.885&&Number(id)===lastRecordId())createExtraPage(Number(id)+1,false);
    };
    canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
  }
  function createExtraPage(id,fromLoad=true){
    id=Number(id);if(id<5)return null;
    let entry=pageState(String(id));if(!entry){entry={id:String(id),strokes:[]};state.pages.push(entry);state.pages.sort((a,b)=>Number(a.id)-Number(b.id));}
    let page=doc.querySelector(`.page[data-page="${id}"]`);
    if(!page){
      page=doc.createElement('section');page.className='page';page.dataset.page=String(id);page.dataset.ljwExtraRecord='1';
      page.innerHTML='<div class="sheet record-sheet"><div class="record"><div class="record-head"><div>DATE</div><div>LOCATION</div><div>TREATMENT</div><div>NEXT Tx</div><div>CHARGE</div></div><div class="record-body"></div></div></div><canvas class="ink-layer"></canvas>';
      workspace.appendChild(page);
      const button=doc.createElement('button');button.type='button';button.dataset.page=String(id);button.dataset.ljwExtraPage='1';button.textContent=recordLabel(id);pageButtons.appendChild(button);
      setupExtraCanvas(page,String(id));
    }
    saveState();
    if(!fromLoad){const status=doc.getElementById('status');if(status)status.textContent='다음 진료기록 페이지가 자동 생성되었습니다.';}
    return page;
  }
  function removeAllExtra(){
    state.pages.splice(0,state.pages.length);Object.keys(canvases).forEach(id=>{delete canvases[id];delete contexts[id];delete redo[id];});
    doc.querySelectorAll('[data-ljw-extra-record="1"],[data-ljw-extra-page="1"]').forEach(el=>el.remove());activeExtraId=null;saveState();
  }

  state.pages.slice().forEach(entry=>createExtraPage(Number(entry.id),true));
  saveState();

  pageButtons.addEventListener('click',event=>{
    const button=event.target.closest?.('[data-page]');if(!button)return;
    if(button.dataset.ljwExtraPage==='1'){event.preventDefault();event.stopImmediatePropagation();showExtra(button.dataset.page);}
    else{activeExtraId=null;doc.querySelectorAll('[data-ljw-extra-record="1"]').forEach(page=>page.classList.remove('active'));}
  },true);
  doc.getElementById('drawMode')?.addEventListener('click',()=>setTimeout(()=>doc.querySelectorAll('[data-ljw-extra-record="1"]').forEach(page=>page.classList.remove('pan-mode')),0));
  doc.getElementById('panMode')?.addEventListener('click',()=>setTimeout(()=>doc.querySelectorAll('[data-ljw-extra-record="1"]').forEach(page=>page.classList.add('pan-mode')),0));
  doc.getElementById('undo')?.addEventListener('click',event=>{if(!activeExtraId)return;event.preventDefault();event.stopImmediatePropagation();const entry=pageState(activeExtraId);if(entry?.strokes.length){redo[activeExtraId].push(entry.strokes.pop());redraw(activeExtraId);saveState();}},true);
  doc.getElementById('redo')?.addEventListener('click',event=>{if(!activeExtraId)return;event.preventDefault();event.stopImmediatePropagation();const stroke=redo[activeExtraId]?.pop();if(stroke){pageState(activeExtraId).strokes.push(stroke);redraw(activeExtraId);saveState();}},true);
  doc.getElementById('clearPage')?.addEventListener('click',event=>{if(!activeExtraId)return;event.preventDefault();event.stopImmediatePropagation();if(!confirm('현재 추가 진료기록 페이지의 필기를 모두 지울까요?'))return;const entry=pageState(activeExtraId);redo[activeExtraId]=entry.strokes.splice(0);redraw(activeExtraId);saveState();},true);
  doc.getElementById('newChart')?.addEventListener('click',()=>setTimeout(()=>{const empty=!(doc.getElementById('chartPatientName')?.value||'').trim()&&!(doc.getElementById('chartResidentNumber')?.value||'').trim();if(empty)removeAllExtra();},100));

  /* 기존 마지막 기록 페이지의 마지막 줄에 필기하면 다음 장을 만듭니다. */
  const page4Canvas=page4.querySelector('canvas.ink-layer');
  page4Canvas?.addEventListener('pointerup',event=>{
    if(event.pointerType!=='pen'&&event.pointerType!=='mouse')return;
    const r=page4Canvas.getBoundingClientRect();if(!r.height)return;
    const y=(event.clientY-r.top)/r.height;
    if(y>.885&&lastRecordId()===4&&!doc.getElementById('eraser')?.classList.contains('active'))createExtraPage(5,false);
  });
  const oldTable=doc.getElementById('recordTable4');
  oldTable?.addEventListener('input',event=>{const row=event.target.closest?.('.record-row');if(!row)return;const rows=[...oldTable.querySelectorAll('.record-row')];if(rows.indexOf(row)>=rows.length-2&&String(event.target.value||'').trim()&&lastRecordId()===4)createExtraPage(5,false);});

  window.addEventListener('message',event=>{
    if(event.data?.type!=='LJW_APPLY_CHART_RETURN')return;
    const returned=event.data?.payload?.chartState?.extraRecordPages;
    if(!returned)return;
    removeAllExtra();
    const pages=Array.isArray(returned.pages)?returned.pages:[];
    pages.forEach(item=>{state.pages.push({id:String(item.id),strokes:Array.isArray(item.strokes)?item.strokes:[]});});
    state.pages.slice().forEach(item=>createExtraPage(Number(item.id),true));saveState();
  });
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV5Runtime'))return;
    const script=doc.createElement('script');script.id='ljwChartV5Runtime';script.textContent=`(${installChartV5.toString()})();`;doc.documentElement.appendChild(script);
  }catch(err){console.warn('차트 V5 기능 적용 실패',err);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV5Bound){frame.__ljwV5Bound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,420);
})();
