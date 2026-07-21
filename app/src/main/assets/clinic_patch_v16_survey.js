(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V16_SURVEY_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V16_SURVEY_BOOTED__=true;

function installChartV16Survey(){
  if(window.__LJW_CHART_V16_SURVEY_PATCHED__)return;
  const doc=document,page1=doc.querySelector('.page[data-page="1"]'),saveButton=doc.getElementById('saveHtml');
  const createKeyboard=window.__LJW_CREATE_TOUCH_KEYBOARD_V15__;
  if(!page1||!saveButton||typeof createKeyboard!=='function'){setTimeout(installChartV16Survey,120);return;}
  window.__LJW_CHART_V16_SURVEY_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV16SurveyStyle';
  style.textContent=`
.ljw-v16-survey-trigger{display:inline-flex;align-items:center;justify-content:center;min-width:28mm;height:6.2mm;margin-left:1mm;padding:0 1.4mm;border:0;border-bottom:.25mm solid #55777a;background:#fff;color:#203638;font-size:6.5pt;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;position:relative;z-index:110;cursor:pointer}.ljw-v16-survey-trigger.empty{color:#879496}.ljw-v16-survey-trigger.has-ink::after{content:" · S펜";color:#087780;font-size:5.6pt;margin-left:.5mm}
#ljwSurveyModalV16{position:fixed;inset:0;z-index:2147483642;display:none;align-items:center;justify-content:center;padding:8px;background:rgba(12,30,34,.82);color-scheme:light;forced-color-adjust:none}#ljwSurveyModalV16.open{display:flex}.ljw-v16-survey-card{width:min(1240px,calc(100vw - 12px));height:min(930px,calc(100dvh - 12px));display:grid;grid-template-rows:auto minmax(80px,125px) auto minmax(150px,1fr) auto;gap:9px;padding:16px;background:#fff;color:#203638;border:2px solid #087f86;border-radius:18px;box-shadow:0 26px 85px rgba(0,0,0,.43);overflow:auto}.ljw-v16-survey-head{display:flex;align-items:center}.ljw-v16-survey-head h2{margin:0;flex:1;color:#087f86;font-size:25px}.ljw-v16-survey-text{width:100%;height:100%;min-height:80px;padding:14px 16px;border:3px solid #72b5ba;border-radius:13px;background:#fff;color:#172627;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:27px;font-weight:850;line-height:1.35;resize:none;outline:none}.ljw-v16-survey-actions{display:grid;grid-template-columns:1fr 1.35fr;gap:9px}.ljw-v16-survey-actions button{min-height:56px;border:0;border-radius:13px;font-size:18px;font-weight:900;cursor:pointer}.ljw-v16-survey-cancel{background:#edf3f3;color:#425456}.ljw-v16-survey-apply{background:#087f86;color:#fff}
@media(max-width:760px){#ljwSurveyModalV16{padding:0}.ljw-v16-survey-card{width:100%;height:100dvh;border-radius:0;padding:10px}.ljw-v16-survey-head h2{font-size:21px}.ljw-v16-survey-text{font-size:23px}}
@media print{#ljwSurveyModalV16,.ljw-v16-survey-trigger{display:none!important}}
`;
  doc.head.appendChild(style);

  let tag=doc.getElementById('ljwSurveyV16Data');
  if(!tag){tag=doc.createElement('script');tag.id='ljwSurveyV16Data';tag.type='application/json';tag.textContent='{}';doc.body.appendChild(tag);}
  function clone(value){try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}}
  function initialData(){
    let direct={};try{direct=JSON.parse(tag.textContent||'{}')||{};}catch(_){}
    let transfer={};try{transfer=JSON.parse(window.name||'{}')?.chartState?.surveyV16||{};}catch(_){}
    let embedded={};try{embedded=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}')?.surveyV16||{};}catch(_){}
    const source=Object.keys(direct).length?direct:(Object.keys(transfer).length?transfer:embedded);
    return {version:1,items:{visitReasonOther:{text:String(source?.items?.visitReasonOther?.text||''),strokes:Array.isArray(source?.items?.visitReasonOther?.strokes)?source.items.visitReasonOther.strokes:[]},poorHealthDiagnosis:{text:String(source?.items?.poorHealthDiagnosis?.text||''),strokes:Array.isArray(source?.items?.poorHealthDiagnosis?.strokes)?source.items.poorHealthDiagnosis.strokes:[]},allergyOther:{text:String(source?.items?.allergyOther?.text||''),strokes:Array.isArray(source?.items?.allergyOther?.strokes)?source.items.allergyOther.strokes:[]}}};
  }
  const state=initialData();
  function saveState(){const clean={version:1,items:state.items};tag.textContent=JSON.stringify(clean).replace(/<\//g,'<\\/');window.__LJW_SURVEY_V16_DATA__=clone(clean);}
  const titles={visitReasonOther:'내원이유 기타',poorHealthDiagnosis:'건강상태 나쁨·병명',allergyOther:'알레르기 반응 기타'};

  const modal=doc.createElement('div');modal.id='ljwSurveyModalV16';modal.innerHTML='<div class="ljw-v16-survey-card" role="dialog" aria-modal="true"><div class="ljw-v16-survey-head"><h2 id="ljwSurveyTitleV16">상세내용 입력</h2></div><textarea id="ljwSurveyTextV16" class="ljw-v16-survey-text" inputmode="none" readonly></textarea><div id="ljwSurveyKeyboardV16"></div><div id="ljwSurveyInkHostV16"></div><div class="ljw-v16-survey-actions"><button type="button" class="ljw-v16-survey-cancel">취소</button><button type="button" class="ljw-v16-survey-apply">입력 완료</button></div></div>';doc.body.appendChild(modal);
  const title=doc.getElementById('ljwSurveyTitleV16'),text=doc.getElementById('ljwSurveyTextV16'),keyboardHost=doc.getElementById('ljwSurveyKeyboardV16'),inkHost=doc.getElementById('ljwSurveyInkHostV16');
  let currentKey='visitReasonOther',working=[],mode='pen',drawing=false,currentStroke=null,pointerId=null,canvas=null,ctx=null;

  function makeInk(){
    inkHost.innerHTML='<div class="ljw-v16-ink-wrap"><div class="ljw-v16-ink-label">S펜 필기</div><div class="ljw-v16-ink-tools"><button type="button" data-mode="pen" class="active">펜</button><button type="button" data-mode="erase">지우개</button><button type="button" class="clear">지우기</button></div><canvas class="ljw-v16-ink-canvas"></canvas></div>';
    canvas=inkHost.querySelector('canvas');ctx=canvas.getContext('2d');
    const point=event=>{const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(event.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(event.clientY-r.top)/r.height))};};
    function drawStroke(stroke){const pts=stroke?.points||[];if(!pts.length)return;const r=canvas.getBoundingClientRect();ctx.save();ctx.globalCompositeOperation=stroke.mode==='erase'?'destination-out':'source-over';ctx.strokeStyle='#111';ctx.fillStyle='#111';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=stroke.mode==='erase'?20:2.3;if(pts.length===1){ctx.beginPath();ctx.arc(pts[0].x*r.width,pts[0].y*r.height,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();ctx.restore();return;}ctx.beginPath();ctx.moveTo(pts[0].x*r.width,pts[0].y*r.height);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x*r.width,pts[i].y*r.height);ctx.stroke();ctx.restore();}
    window.__LJW_REDRAW_SURVEY_V16__=()=>{const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);working.forEach(drawStroke);};
    window.__LJW_RESIZE_SURVEY_V16__=()=>{const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.max(1,window.devicePixelRatio||1);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);window.__LJW_REDRAW_SURVEY_V16__();};
    canvas.addEventListener('pointerdown',event=>{if(!(event.pointerType==='pen'||event.pointerType==='mouse'))return;event.preventDefault();drawing=true;pointerId=event.pointerId;currentStroke={mode,points:[point(event)]};working.push(currentStroke);try{canvas.setPointerCapture(event.pointerId);}catch(_){}window.__LJW_REDRAW_SURVEY_V16__();});
    canvas.addEventListener('pointermove',event=>{if(!drawing||event.pointerId!==pointerId||!currentStroke)return;event.preventDefault();currentStroke.points.push(point(event));window.__LJW_REDRAW_SURVEY_V16__();});
    const finish=event=>{if(!drawing||event.pointerId!==pointerId)return;drawing=false;pointerId=null;currentStroke=null;};canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
    inkHost.querySelectorAll('[data-mode]').forEach(button=>button.onclick=()=>{mode=button.dataset.mode;inkHost.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b===button));});inkHost.querySelector('.clear').onclick=()=>{working=[];window.__LJW_REDRAW_SURVEY_V16__();};new ResizeObserver(window.__LJW_RESIZE_SURVEY_V16__).observe(inkHost);
  }
  makeInk();

  const triggers={};const mirrors={};
  function refresh(key){const button=triggers[key],item=state.items[key];if(!button)return;button.textContent=item.text.trim()||((item.strokes||[]).length?'S펜 기록':'입력');button.classList.toggle('empty',!item.text.trim()&&!(item.strokes||[]).length);button.classList.toggle('has-ink',!!(item.strokes||[]).length);}
  function open(key){currentKey=key;title.textContent=titles[key];text.value=state.items[key]?.text||'';working=clone(state.items[key]?.strokes||[])||[];keyboardHost.innerHTML='';keyboardHost.appendChild(createKeyboard(text,'text'));modal.classList.add('open');requestAnimationFrame(()=>{window.__LJW_RESIZE_SURVEY_V16__?.();text.focus();try{text.setSelectionRange(text.value.length,text.value.length);}catch(_){}});}
  function close(){modal.classList.remove('open');text.blur();}
  function apply(){state.items[currentKey]={text:text.value.trim(),strokes:clone(working)||[]};const mirror=mirrors[currentKey];if(mirror){mirror.value=state.items[currentKey].text;mirror.dispatchEvent(new Event('input',{bubbles:true}));mirror.dispatchEvent(new Event('change',{bubbles:true}));}saveState();refresh(currentKey);close();setTimeout(()=>saveButton.click(),320);}
  modal.querySelector('.ljw-v16-survey-cancel').onclick=close;modal.querySelector('.ljw-v16-survey-apply').onclick=apply;text.addEventListener('ljw-keyboard-done',apply);

  const normalize=value=>String(value||'').replace(/[\s·ㆍ,.:()\[\]{}]/g,'').toLowerCase();
  function findField(includeAll,includeAny=[]){
    const fields=[...page1.querySelectorAll('input,textarea')];
    return fields.find(field=>{let node=field;for(let i=0;i<5&&node;i++,node=node.parentElement){const t=normalize(node.textContent);if(includeAll.every(x=>t.includes(normalize(x)))&&(!includeAny.length||includeAny.some(x=>t.includes(normalize(x)))))return true;}return false;})||null;
  }
  function findRow(includeAll,includeAny=[]){
    const nodes=[...page1.querySelectorAll('div,td,li,label,span,p')].filter(node=>{const t=normalize(node.textContent);return t.length<220&&includeAll.every(x=>t.includes(normalize(x)))&&(!includeAny.length||includeAny.some(x=>t.includes(normalize(x))));});
    return nodes.sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length)[0]||null;
  }
  function installTrigger(key,field,row){
    if(triggers[key])return;
    const anchor=field?.parentElement||row;if(!anchor)return;
    const button=doc.createElement('button');button.type='button';button.className='ljw-v16-survey-trigger empty';button.addEventListener('pointerdown',event=>{event.preventDefault();event.stopImmediatePropagation();open(key);},true);anchor.appendChild(button);triggers[key]=button;if(field){mirrors[key]=field;field.style.position='relative';field.style.zIndex='111';field.addEventListener('pointerdown',event=>{event.preventDefault();event.stopImmediatePropagation();open(key);},true);field.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();open(key);},true);}refresh(key);
  }
  const visitField=findField(['내원이유'],['기타']);const visitRow=findRow(['내원이유'],['기타']);installTrigger('visitReasonOther',visitField,visitRow);
  const poorField=findField(['건강상태'],['나쁨','병명','허약']);const poorRow=findRow(['건강상태'],['나쁨','병명','허약']);installTrigger('poorHealthDiagnosis',poorField,poorRow);
  const allergyField=findField(['알레르기'],['기타']);const allergyRow=findRow(['알레르기'],['기타']);installTrigger('allergyOther',allergyField,allergyRow);
  Object.keys(state.items).forEach(key=>{const mirror=mirrors[key];if(mirror&&state.items[key].text&&!mirror.value)mirror.value=state.items[key].text;refresh(key);});saveState();
}

function inject(frame){try{const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV16SurveyRuntime'))return;const script=doc.createElement('script');script.id='ljwChartV16SurveyRuntime';script.textContent=`(${installChartV16Survey.toString()})();`;doc.documentElement.appendChild(script);}catch(error){console.warn('초진 상세 필기 팝업 적용 실패',error);}}
function bind(){const frame=document.getElementById('chartFrame');if(frame&&!frame.__ljwV16SurveyBound){frame.__ljwV16SurveyBound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();setTimeout(bind,1780);
})();
