(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V16_INPUT_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V16_INPUT_BOOTED__=true;

function installChartV16Input(){
  if(window.__LJW_CHART_V16_INPUT_PATCHED__)return;
  const doc=document;
  const mainModal=doc.getElementById('ljwMainInputModalV15');
  const saveButton=doc.getElementById('saveHtml');
  if(!mainModal||!saveButton){setTimeout(installChartV16Input,120);return;}
  window.__LJW_CHART_V16_INPUT_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV16InputStyle';
  style.textContent=`
.ljw-v16-ink-wrap{position:relative;min-height:150px;border:2px solid #9fc5c8;border-radius:13px;background:repeating-linear-gradient(to bottom,#fff 0,#fff 31px,#d8e8e9 32px);overflow:hidden}
.ljw-v16-ink-label{position:absolute;left:9px;top:7px;z-index:2;padding:3px 7px;border-radius:7px;background:rgba(255,255,255,.92);color:#657779;font-size:12px;font-weight:900;pointer-events:none}
.ljw-v16-ink-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:3;touch-action:none;cursor:crosshair}
.ljw-v16-ink-tools{position:absolute;right:8px;top:7px;z-index:4;display:flex;gap:5px}.ljw-v16-ink-tools button{height:32px;padding:0 10px;border:1px solid #9eb9bc;border-radius:8px;background:#fff;color:#38575b;font-size:12px;font-weight:900;cursor:pointer}.ljw-v16-ink-tools button.active{background:#087f86;color:#fff;border-color:#087f86}.ljw-v16-ink-tools button.clear{background:#fff2f2;color:#982929}
#ljwMainInputModalV15 .ljw-main-card-v15{grid-template-rows:auto minmax(82px,130px) auto minmax(150px,1fr) auto!important}
#ljwReferralModalV4 .referral-card-v4,#ljwReferralModal .referral-card{grid-template-rows:auto auto minmax(75px,115px) auto minmax(140px,1fr) auto!important;height:min(920px,calc(100dvh - 12px))!important}
@media(max-width:760px){.ljw-v16-ink-wrap{min-height:130px}.ljw-v16-ink-tools button{height:29px;padding:0 8px;font-size:11px}}
@media print{.ljw-v16-ink-wrap{display:none!important}}
`;
  doc.head.appendChild(style);

  let dataTag=doc.getElementById('ljwFieldInkData');
  if(!dataTag){dataTag=doc.createElement('script');dataTag.id='ljwFieldInkData';dataTag.type='application/json';dataTag.textContent='{}';doc.body.appendChild(dataTag);}
  function clone(value){try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}}
  function initialData(){
    let direct={};try{direct=JSON.parse(dataTag.textContent||'{}')||{};}catch(_){}
    let transfer={};try{transfer=JSON.parse(window.name||'{}')?.chartState?.fieldInkData||{};}catch(_){}
    let embedded={};try{embedded=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}')?.fieldInkData||{};}catch(_){}
    const source=Object.keys(direct).length?direct:(Object.keys(transfer).length?transfer:embedded);
    return {version:1,items:{...(source.items||{})}};
  }
  const state=initialData();
  function saveState(){const clean={version:1,items:state.items};dataTag.textContent=JSON.stringify(clean).replace(/<\//g,'<\\/');window.__LJW_FIELD_INK_DATA__=clone(clean);}

  function createInkBox(host,keyResolver){
    if(!host||host.querySelector(':scope>.ljw-v16-ink-wrap'))return null;
    const wrap=doc.createElement('div');wrap.className='ljw-v16-ink-wrap';
    wrap.innerHTML='<div class="ljw-v16-ink-label">S펜 필기</div><div class="ljw-v16-ink-tools"><button type="button" data-mode="pen" class="active">펜</button><button type="button" data-mode="erase">지우개</button><button type="button" class="clear">지우기</button></div><canvas class="ljw-v16-ink-canvas"></canvas>';
    const canvas=wrap.querySelector('canvas'),ctx=canvas.getContext('2d');
    let mode='pen',working=[],drawing=false,current=null,pointerId=null,currentKey='';
    function key(){return String(keyResolver?.()||'').trim();}
    function point(event){const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(event.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(event.clientY-r.top)/r.height))};}
    function drawStroke(stroke){const pts=stroke?.points||[];if(!pts.length)return;const r=canvas.getBoundingClientRect();ctx.save();ctx.globalCompositeOperation=stroke.mode==='erase'?'destination-out':'source-over';ctx.strokeStyle='#111';ctx.fillStyle='#111';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=stroke.mode==='erase'?20:2.3;if(pts.length===1){ctx.beginPath();ctx.arc(pts[0].x*r.width,pts[0].y*r.height,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();ctx.restore();return;}ctx.beginPath();ctx.moveTo(pts[0].x*r.width,pts[0].y*r.height);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x*r.width,pts[i].y*r.height);ctx.stroke();ctx.restore();}
    function redraw(){const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);working.forEach(drawStroke);}
    function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.max(1,window.devicePixelRatio||1);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);redraw();}
    function load(){currentKey=key();working=clone(state.items[currentKey]?.strokes||[])||[];requestAnimationFrame(resize);}
    function commit(){const k=key()||currentKey;if(!k)return;state.items[k]={...(state.items[k]||{}),strokes:clone(working)||[]};saveState();}
    canvas.addEventListener('pointerdown',event=>{if(!(event.pointerType==='pen'||event.pointerType==='mouse'))return;event.preventDefault();drawing=true;pointerId=event.pointerId;current={mode,points:[point(event)]};working.push(current);try{canvas.setPointerCapture(event.pointerId);}catch(_){}redraw();});
    canvas.addEventListener('pointermove',event=>{if(!drawing||event.pointerId!==pointerId||!current)return;event.preventDefault();current.points.push(point(event));redraw();});
    const finish=event=>{if(!drawing||event.pointerId!==pointerId)return;drawing=false;pointerId=null;current=null;redraw();};canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
    wrap.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{mode=button.dataset.mode;wrap.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b===button));});
    wrap.querySelector('.clear').onclick=()=>{working=[];redraw();};
    host.appendChild(wrap);new ResizeObserver(resize).observe(wrap);
    return {wrap,load,commit,resize};
  }

  const mainCard=mainModal.querySelector('.ljw-main-card-v15');
  const mainTitle=doc.getElementById('ljwMainTitleV15');
  function mainKey(){const text=String(mainTitle?.textContent||'');if(text.includes('주민'))return 'resident';if(text.includes('주소'))return 'address';return 'name';}
  const mainActions=mainCard.querySelector('.ljw-main-actions-v15');
  const mainBox=createInkBox(doc.createElement('div'),mainKey);
  if(mainBox){mainCard.insertBefore(mainBox.wrap,mainActions);mainActions.querySelector('.ljw-main-apply-v15')?.addEventListener('click',()=>mainBox.commit(),true);}

  function referralKey(){const title=String((doc.getElementById('ljwReferralTitleV4')||doc.getElementById('ljwReferralTitle'))?.textContent||'');if(title.includes('광고'))return 'referral_ad';if(title.includes('기타'))return 'referral_other';return 'referral_intro';}
  function attachReferralInk(){
    const modal=doc.getElementById('ljwReferralModalV4')||doc.getElementById('ljwReferralModal');
    const card=modal?.querySelector('.referral-card-v4,.referral-card');if(!modal||!card)return null;
    let api=card.__ljwV16InkApi;
    if(!api){const actions=card.querySelector('.referral-actions-v4,.referral-actions');api=createInkBox(doc.createElement('div'),referralKey);if(api&&actions){card.insertBefore(api.wrap,actions);card.__ljwV16InkApi=api;actions.querySelector('#ljwReferralApplyV4,#ljwReferralApply')?.addEventListener('click',()=>api.commit(),true);}}
    return {modal,api};
  }
  let mainWasOpen=false,referralWasOpen=false;
  const observer=new MutationObserver(()=>{
    const mainOpen=mainModal.classList.contains('open');
    if(mainOpen&&!mainWasOpen)mainBox?.load();
    mainWasOpen=mainOpen;
    const referral=attachReferralInk();const referralOpen=!!referral?.modal?.classList.contains('open');
    if(referralOpen&&!referralWasOpen)referral?.api?.load();
    referralWasOpen=referralOpen;
  });
  attachReferralInk();
  observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  saveState();
}

function inject(frame){try{const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV16InputRuntime'))return;const script=doc.createElement('script');script.id='ljwChartV16InputRuntime';script.textContent=`(${installChartV16Input.toString()})();`;doc.documentElement.appendChild(script);}catch(error){console.warn('키보드와 S펜 동시입력 적용 실패',error);}}
function bind(){const frame=document.getElementById('chartFrame');if(frame&&!frame.__ljwV16InputBound){frame.__ljwV16InputBound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();setTimeout(bind,1650);
})();
