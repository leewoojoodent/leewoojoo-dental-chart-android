(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V14_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V14_BOOTED__=true;

const nativeAdd=(type,listener,options)=>EventTarget.prototype.addEventListener.call(window,type,listener,options);
const chartWindow=()=>document.getElementById('chartFrame')?.contentWindow;
const clone=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
function attachSurvey(payload){
  if(!payload||typeof payload!=='object')return;
  try{
    const details=clone(chartWindow()?.__LJW_SURVEY_DETAIL_DATA__||null);
    if(details)payload.chartState={...(payload.chartState||{}),surveyDetails:details};
  }catch(_){}
}
nativeAdd('message',event=>{
  const d=event.data||{};
  if(d.type==='LJW_OPEN_ESTIMATE'&&d.payload)attachSurvey(d.payload);
  if(d.type==='LJW_RETURN_CHART'&&d.payload)attachSurvey(d.payload);
  if(d.type==='LJW_BUILD_PATIENT_HTML'&&d.payload?.chartReturnPayload)attachSurvey(d.payload.chartReturnPayload);
},true);

function installChartV14(){
  if(window.__LJW_CHART_V14_PATCHED__)return;
  const doc=document;
  const page1=doc.querySelector('.page[data-page="1"]');
  const saveButton=doc.getElementById('saveHtml');
  const nameField=doc.getElementById('chartPatientName');
  const residentField=doc.getElementById('chartResidentNumber');
  const addressField=doc.getElementById('chartAddress');
  if(!page1||!saveButton||!nameField||!residentField||!addressField){setTimeout(installChartV14,100);return;}
  window.__LJW_CHART_V14_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV14Style';
  style.textContent=`
/* 초진 입력칸을 필기 캔버스보다 위로 올려 실제 입력칸을 직접 누르게 함 */
#chartPatientName,#chartResidentNumber,#chartAddress,[data-field="medication"],[data-field="allergy"]{position:relative!important;z-index:95!important;pointer-events:auto!important;touch-action:manipulation!important;-webkit-user-select:text!important;user-select:text!important;background:#fff!important}
.ljw-main-keyboard-button{position:absolute;z-index:98;width:6.2mm;height:6.2mm;display:flex;align-items:center;justify-content:center;padding:0;border:1px solid #6aa8ad;border-radius:1.6mm;background:#effafa;color:#087780;font-size:10pt;font-weight:900;line-height:1;box-shadow:0 1px 4px rgba(0,0,0,.15);cursor:pointer}
.ljw-survey-entry-button{display:inline-flex;align-items:center;justify-content:flex-start;min-width:25mm;max-width:55mm;height:6.2mm;margin-left:1.2mm;padding:0 1.5mm;border:0;border-bottom:.25mm solid #55777a;background:#fff;color:#203638;font-size:6.6pt;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;cursor:pointer;position:relative;z-index:96}
.ljw-survey-entry-button.empty{color:#879496;justify-content:center}.ljw-survey-entry-button.has-ink::after{content:" · S펜";color:#087780;font-size:5.8pt;margin-left:.6mm}
#ljwSurveyModalV14{position:fixed;inset:0;z-index:2147483600;display:none;align-items:center;justify-content:center;padding:8px;background:rgba(12,30,34,.8);color-scheme:light;forced-color-adjust:none}#ljwSurveyModalV14.open{display:flex}
.ljw-survey-card-v14{width:min(1350px,calc(100vw - 12px));height:min(720px,calc(100dvh - 12px));display:grid;grid-template-rows:auto minmax(125px,.62fr) minmax(190px,1fr) auto;gap:10px;padding:17px;background:#fff;color:#203638;border:2px solid #087f86;border-radius:18px;box-shadow:0 25px 85px rgba(0,0,0,.42);overflow:hidden}
.ljw-survey-head-v14{display:flex;align-items:center;gap:12px}.ljw-survey-head-v14 h2{margin:0;flex:1;color:#087f86;font-size:25px}.ljw-survey-head-v14 button{height:47px;padding:0 17px;border:1px solid #78acb0;border-radius:11px;background:#eaf8f8;color:#087780;font-size:16px;font-weight:900;cursor:pointer}
#ljwSurveyTextV14{width:100%;height:100%;min-height:125px;padding:15px 17px;border:3px solid #72b5ba;border-radius:13px;background:#fff;color:#172627;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif;font-size:27px;font-weight:800;line-height:1.35;resize:none;outline:none;position:relative;z-index:2;touch-action:manipulation;-webkit-user-select:text;user-select:text}#ljwSurveyTextV14:focus{border-color:#087f86;box-shadow:0 0 0 4px rgba(8,127,134,.13)}
.ljw-survey-ink-wrap-v14{position:relative;min-height:190px;border:2px solid #a9cacc;border-radius:13px;background:repeating-linear-gradient(to bottom,#fff 0,#fff 31px,#d7e8e9 32px);overflow:hidden}.ljw-survey-ink-label-v14{position:absolute;left:10px;top:7px;z-index:1;padding:3px 7px;border-radius:7px;background:rgba(255,255,255,.9);color:#6b7b7d;font-size:12px;font-weight:800;pointer-events:none}#ljwSurveyInkV14{position:absolute;inset:0;width:100%;height:100%;z-index:2;touch-action:none;cursor:crosshair}
.ljw-survey-actions-v14{display:grid;grid-template-columns:.78fr .78fr .9fr 1fr 1.3fr;gap:9px}.ljw-survey-actions-v14 button{min-height:54px;border:1px solid #b9cdcf;border-radius:12px;font-size:17px;font-weight:900;cursor:pointer}.ljw-v14-pen{background:#087f86!important;color:#fff!important}.ljw-v14-eraser{background:#fff4dc;color:#694900}.ljw-v14-clear{background:#fff3f3;color:#a22c2c}.ljw-v14-cancel{background:#edf3f3;color:#425456}.ljw-v14-apply{background:#087f86;color:#fff;border-color:#087f86!important}
body.ljw-survey-open-v14{overflow:hidden!important;touch-action:none!important}body.ljw-survey-open-v14>.ink-layer{pointer-events:none!important}
@media(max-width:700px){#ljwSurveyModalV14{padding:0}.ljw-survey-card-v14{width:100%;height:100dvh;border-radius:0;padding:12px;grid-template-rows:auto minmax(105px,.55fr) minmax(170px,1fr) auto}.ljw-survey-head-v14 h2{font-size:21px}#ljwSurveyTextV14{font-size:23px}.ljw-survey-actions-v14{grid-template-columns:1fr 1fr 1fr}.ljw-survey-actions-v14 button{min-height:50px;font-size:15px}.ljw-v14-apply{grid-column:span 2}}
@media print{#ljwSurveyModalV14,.ljw-main-keyboard-button{display:none!important}.ljw-survey-entry-button{border:0!important}}
`;
  doc.head.appendChild(style);

  function configureInput(field,mode,enterKey){
    if(!field)return;
    if(field.tagName==='INPUT')field.type=mode==='numeric'?'tel':'text';
    field.setAttribute('inputmode',mode);
    field.setAttribute('enterkeyhint',enterKey||'next');
    field.setAttribute('autocomplete','off');
    field.setAttribute('autocorrect','off');
    field.setAttribute('autocapitalize','off');
    field.setAttribute('spellcheck','false');
    if(mode==='numeric')field.setAttribute('pattern','[0-9]*');else field.removeAttribute('pattern');
  }
  function requestSystemKeyboard(field,mode){
    if(!field)return;
    configureInput(field,mode,field===addressField?'done':'next');
    try{field.focus({preventScroll:true});}catch(_){try{field.focus();}catch(__){}}
    try{field.setSelectionRange?.(String(field.value||'').length,String(field.value||'').length);}catch(_){}
    try{navigator.virtualKeyboard?.show?.();}catch(_){}
    setTimeout(()=>{
      try{field.focus({preventScroll:true});}catch(_){try{field.focus();}catch(__){}}
      try{navigator.virtualKeyboard?.show?.();}catch(_){}
    },30);
  }
  configureInput(nameField,'text','next');
  configureInput(residentField,'numeric','next');
  configureInput(addressField,'text','done');
  [nameField,addressField].forEach(field=>{
    field.addEventListener('pointerdown',()=>configureInput(field,'text',field===addressField?'done':'next'),true);
    field.addEventListener('click',()=>requestSystemKeyboard(field,'text'));
    field.addEventListener('focus',()=>requestSystemKeyboard(field,'text'));
  });
  residentField.addEventListener('pointerdown',()=>configureInput(residentField,'numeric','next'),true);
  residentField.addEventListener('click',()=>requestSystemKeyboard(residentField,'numeric'));
  residentField.addEventListener('focus',()=>requestSystemKeyboard(residentField,'numeric'));

  function addKeyboardButton(field,mode){
    const parent=field.parentElement;if(!parent||parent.querySelector(`.ljw-main-keyboard-button[data-for="${field.id}"]`))return;
    if(getComputedStyle(parent).position==='static')parent.style.position='relative';
    const button=doc.createElement('button');button.type='button';button.className='ljw-main-keyboard-button';button.dataset.for=field.id;button.textContent='⌨';button.title=mode==='numeric'?'숫자 키패드 열기':'문자 키보드 열기';
    button.style.right='.6mm';button.style.top='50%';button.style.transform='translateY(-50%)';
    button.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();requestSystemKeyboard(field,mode);});
    parent.appendChild(button);
    field.style.paddingRight='7.3mm';
  }
  addKeyboardButton(nameField,'text');addKeyboardButton(residentField,'numeric');addKeyboardButton(addressField,'text');

  let dataTag=doc.getElementById('ljwSurveyDetailData');
  if(!dataTag){dataTag=doc.createElement('script');dataTag.id='ljwSurveyDetailData';dataTag.type='application/json';dataTag.textContent='{}';doc.body.appendChild(dataTag);}
  function initialData(){
    let direct={};try{direct=JSON.parse(dataTag.textContent||'{}')||{};}catch(_){}
    let transfer={};try{transfer=JSON.parse(window.name||'{}')?.chartState?.surveyDetails||{};}catch(_){}
    let embedded={};try{embedded=JSON.parse(doc.getElementById('embeddedChartData')?.textContent||'{}')?.surveyDetails||{};}catch(_){}
    const source=Object.keys(direct).length?direct:(Object.keys(transfer).length?transfer:embedded);
    return {version:1,items:{
      systemicOther:{text:String(source?.items?.systemicOther?.text||''),strokes:Array.isArray(source?.items?.systemicOther?.strokes)?source.items.systemicOther.strokes:[]},
      poorHealth:{text:String(source?.items?.poorHealth?.text||''),strokes:Array.isArray(source?.items?.poorHealth?.strokes)?source.items.poorHealth.strokes:[]},
      medication:{text:String(source?.items?.medication?.text||''),strokes:Array.isArray(source?.items?.medication?.strokes)?source.items.medication.strokes:[]},
      allergy:{text:String(source?.items?.allergy?.text||''),strokes:Array.isArray(source?.items?.allergy?.strokes)?source.items.allergy.strokes:[]},
      allergyOther:{text:String(source?.items?.allergyOther?.text||''),strokes:Array.isArray(source?.items?.allergyOther?.strokes)?source.items.allergyOther.strokes:[]}
    }};
  }
  const state=initialData();
  window.__LJW_SURVEY_DETAIL_DATA__=clone(state);
  function saveState(){dataTag.textContent=JSON.stringify(state).replace(/<\//g,'<\\/');window.__LJW_SURVEY_DETAIL_DATA__=clone(state);}

  const titles={systemicOther:'의료진에게 알려야 할 이외의 전신질환',poorHealth:'건강상태 나쁨 상세내용',medication:'복용약',allergy:'약·마취 알레르기 반응',allergyOther:'알레르기 반응 기타'};
  const modal=doc.createElement('div');modal.id='ljwSurveyModalV14';modal.setAttribute('aria-hidden','true');
  modal.innerHTML='<div class="ljw-survey-card-v14" role="dialog" aria-modal="true"><div class="ljw-survey-head-v14"><h2 id="ljwSurveyTitleV14">상세내용 입력</h2><button id="ljwSurveyKeyboardV14" type="button">⌨ PC형 키보드</button></div><textarea id="ljwSurveyTextV14" autocomplete="off"></textarea><div class="ljw-survey-ink-wrap-v14"><div class="ljw-survey-ink-label-v14">S펜으로 직접 기록</div><canvas id="ljwSurveyInkV14"></canvas></div><div class="ljw-survey-actions-v14"><button id="ljwSurveyPenV14" class="ljw-v14-pen" type="button">펜</button><button id="ljwSurveyEraserV14" class="ljw-v14-eraser" type="button">지우개</button><button id="ljwSurveyClearV14" class="ljw-v14-clear" type="button">모두 지우기</button><button id="ljwSurveyCancelV14" class="ljw-v14-cancel" type="button">취소</button><button id="ljwSurveyApplyV14" class="ljw-v14-apply" type="button">입력 완료</button></div></div>';
  doc.body.appendChild(modal);
  const title=doc.getElementById('ljwSurveyTitleV14'),textArea=doc.getElementById('ljwSurveyTextV14'),canvas=doc.getElementById('ljwSurveyInkV14'),ctx=canvas.getContext('2d');
  configureInput(textArea,'text','done');
  let currentKey='systemicOther',workingStrokes=[],redoStrokes=[],mode='pen',drawing=false,currentStroke=null,pointerId=null;
  function resizeCanvas(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.max(1,window.devicePixelRatio||1);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);redraw();}
  function drawStroke(stroke){const pts=stroke?.points||[];if(!pts.length)return;const r=canvas.getBoundingClientRect();ctx.save();ctx.globalCompositeOperation=stroke.mode==='erase'?'destination-out':'source-over';ctx.strokeStyle='#111';ctx.fillStyle='#111';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=stroke.mode==='erase'?18:2.2;if(pts.length===1){ctx.beginPath();ctx.arc(pts[0].x*r.width,pts[0].y*r.height,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();ctx.restore();return;}ctx.beginPath();ctx.moveTo(pts[0].x*r.width,pts[0].y*r.height);for(let i=1;i<pts.length;i++)ctx.lineTo(pts[i].x*r.width,pts[i].y*r.height);ctx.stroke();ctx.restore();}
  function redraw(){const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);workingStrokes.forEach(drawStroke);}
  function point(event){const r=canvas.getBoundingClientRect();return{x:Math.max(0,Math.min(1,(event.clientX-r.left)/r.width)),y:Math.max(0,Math.min(1,(event.clientY-r.top)/r.height))};}
  canvas.addEventListener('pointerdown',event=>{if(!(event.pointerType==='pen'||event.pointerType==='mouse'))return;event.preventDefault();drawing=true;pointerId=event.pointerId;currentStroke={mode,points:[point(event)]};workingStrokes.push(currentStroke);redoStrokes=[];try{canvas.setPointerCapture(event.pointerId);}catch(_){}redraw();});
  canvas.addEventListener('pointermove',event=>{if(!drawing||event.pointerId!==pointerId||!currentStroke)return;event.preventDefault();currentStroke.points.push(point(event));redraw();});
  const finish=event=>{if(!drawing||event.pointerId!==pointerId)return;drawing=false;pointerId=null;currentStroke=null;redraw();};canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);

  const buttons={};
  function buttonText(key){const item=state.items[key];return item.text.trim()||((item.strokes||[]).length?'S펜 기록':'입력');}
  function refreshButton(key){const button=buttons[key];if(!button)return;const item=state.items[key];button.textContent=buttonText(key);button.title=titles[key];button.classList.toggle('empty',!item.text.trim()&&!(item.strokes||[]).length);button.classList.toggle('has-ink',!!(item.strokes||[]).length);}
  function openEditor(key){currentKey=key;title.textContent=titles[key]||'상세내용 입력';textArea.value=state.items[key]?.text||'';workingStrokes=clone(state.items[key]?.strokes||[])||[];redoStrokes=[];mode='pen';doc.getElementById('ljwSurveyPenV14').classList.add('ljw-v14-pen');modal.classList.add('open');modal.setAttribute('aria-hidden','false');doc.body.classList.add('ljw-survey-open-v14');requestAnimationFrame(()=>{resizeCanvas();requestSystemKeyboard(textArea,'text');});}
  function closeEditor(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');doc.body.classList.remove('ljw-survey-open-v14');textArea.blur();}
  doc.getElementById('ljwSurveyKeyboardV14').addEventListener('pointerdown',event=>{event.preventDefault();requestSystemKeyboard(textArea,'text');});
  doc.getElementById('ljwSurveyPenV14').onclick=()=>{mode='pen';};
  doc.getElementById('ljwSurveyEraserV14').onclick=()=>{mode='erase';};
  doc.getElementById('ljwSurveyClearV14').onclick=()=>{textArea.value='';workingStrokes=[];redoStrokes=[];redraw();};
  doc.getElementById('ljwSurveyCancelV14').onclick=closeEditor;
  doc.getElementById('ljwSurveyApplyV14').onclick=()=>{state.items[currentKey]={text:textArea.value.trim(),strokes:clone(workingStrokes)||[]};saveState();mirrorToOriginal(currentKey);refreshButton(currentKey);closeEditor();setTimeout(()=>saveButton.click(),350);};
  new ResizeObserver(resizeCanvas).observe(canvas.parentElement);

  function normalized(text){return String(text||'').replace(/[\s·ㆍ,.:()\[\]{}]/g,'').toLowerCase();}
  function smallestMatch(root,tests){
    const candidates=[...root.querySelectorAll('*')].filter(el=>{const t=normalized(el.textContent);return tests.some(test=>typeof test==='string'?t.includes(normalized(test)):test.test(t));});
    return candidates.sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length)[0]||null;
  }
  function rowOf(el){let node=el;for(let i=0;i<5&&node;i++,node=node.parentElement){const t=normalized(node.textContent);if(t.length>3&&t.length<180)return node;}return el?.parentElement||null;}
  function addEntryButton(key,anchor,originalField){
    if(!anchor||buttons[key])return;
    const button=doc.createElement('button');button.type='button';button.className='ljw-survey-entry-button empty';button.dataset.surveyKey=key;button.addEventListener('pointerdown',event=>{event.preventDefault();event.stopPropagation();openEditor(key);});
    if(originalField){
      originalField.dataset.ljwSurveyMirror=key;
      originalField.addEventListener('pointerdown',event=>{event.preventDefault();event.stopImmediatePropagation();openEditor(key);},true);
      originalField.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();openEditor(key);},true);
      originalField.insertAdjacentElement('afterend',button);
    }else anchor.appendChild(button);
    buttons[key]=button;refreshButton(key);
  }
  function mirrorToOriginal(key){const field=doc.querySelector(`[data-ljw-survey-mirror="${key}"]`);if(field){field.value=state.items[key]?.text||'';field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));}}

  const systemicField=doc.querySelector('[data-field="sys_other"]');
  const systemicText=smallestMatch(page1,['의료진에게 알려야 할 이외에 전신질환','의료진에게알려야할이외의전신질환','이외에전신질환']);
  addEntryButton('systemicOther',systemicText||systemicField?.parentElement||systemicField,systemicField?.matches('input,textarea')?systemicField:null);

  const healthLabel=smallestMatch(page1,['건강상태']);
  const healthRow=rowOf(healthLabel);
  const poorLabel=healthRow?smallestMatch(healthRow,['나쁨','허약']):smallestMatch(page1,[/^나쁨$/,/^허약$/]);
  addEntryButton('poorHealth',poorLabel||healthRow,null);

  const medicationField=doc.querySelector('[data-field="medication"]');
  const medicationLabel=smallestMatch(page1,['복용약','복용중인약']);
  addEntryButton('medication',medicationLabel||medicationField?.parentElement||medicationField,medicationField);

  const allergyField=doc.querySelector('[data-field="allergy"]');
  const allergyLabel=smallestMatch(page1,['약마취알레르기','알레르기반응']);
  addEntryButton('allergy',allergyLabel||allergyField?.parentElement||allergyField,allergyField);
  const allergyRow=rowOf(allergyLabel||allergyField);
  const allergyOther=allergyRow?smallestMatch(allergyRow,[/^기타$/]):null;
  if(allergyOther)addEntryButton('allergyOther',allergyOther,null);

  Object.keys(state.items).forEach(key=>{mirrorToOriginal(key);refreshButton(key);});
  saveState();
  window.addEventListener('message',event=>{
    if(event.data?.type!=='LJW_APPLY_CHART_RETURN')return;
    const returned=event.data?.payload?.chartState?.surveyDetails;
    if(!returned?.items)return;
    Object.keys(state.items).forEach(key=>{state.items[key]={text:String(returned.items[key]?.text||''),strokes:Array.isArray(returned.items[key]?.strokes)?returned.items[key].strokes:[]};mirrorToOriginal(key);refreshButton(key);});saveState();
  });
  doc.getElementById('newChart')?.addEventListener('click',()=>setTimeout(()=>{if(!(nameField.value||'').trim()){Object.keys(state.items).forEach(key=>state.items[key]={text:'',strokes:[]});Object.keys(state.items).forEach(key=>{mirrorToOriginal(key);refreshButton(key);});saveState();}},120));
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV14Runtime'))return;
    const script=doc.createElement('script');script.id='ljwChartV14Runtime';script.textContent=`(${installChartV14.toString()})();`;doc.documentElement.appendChild(script);
  }catch(error){console.warn('입력 키보드와 설문 S펜 기능 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV14Bound){frame.__ljwV14Bound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}
}
if(document.readyState==='loading')nativeAdd('DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,1050);
})();
