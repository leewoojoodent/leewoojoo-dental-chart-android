/* 2026-11-23: confirmed treatment plan -> eight approved consent forms. */
(()=>{
'use strict';
if(window.__LJW_FINAL8_PLAN_BRIDGE__)return;
window.__LJW_FINAL8_PLAN_BRIDGE__=true;
const HASH='0249febcf901a83226c8cad99d96f358c966b57ac49bc622b2ac1b33d1816d05';
const DOCS=window.__LJW_CONSENT_TEMPLATES_V24__||[];
if(DOCS.length!==8||window.__LJW_CONSENT_FINAL8_SOURCE_SHA256__!==HASH)return;
const NAMES=Object.fromEntries(DOCS.map(d=>[d.id,d.title]));
const chartFrame=()=>document.getElementById('chartFrame');
const estimateFrame=()=>document.getElementById('estimateFrame');
const clean=v=>String(v??'').replace(/\s+/g,' ').trim();
const signed=new Set();
let confirmed=null, boundEstimateDoc=null, boundChartDoc=null, pending=false, startedAt=0;
function identity(){
  let doc;
  try{doc=chartFrame()?.contentDocument;}catch(_){}
  const read=(...names)=>{for(const name of names){const value=doc?.getElementById(name)?.value;if(clean(value))return clean(value);}return '';};
  let meta={};
  try{meta=JSON.parse(doc?.getElementById('embeddedChartData')?.textContent||'{}').meta||{};}catch(_){}
  return {
    patient:read('chartPatientName','chartName','patientName','pname')||clean(meta.patientName),
    chart:read('chartChartNumber','chartNumber','patientChartNumber')||clean(meta.chartNumber)
  };
}
function norm(x){
  if(typeof x==='string')return clean(x);
  if(!x||typeof x!=='object')return '';
  return clean([x.item,x.name,x.title,x.treatment,x.procedure,x.description,x.group,x.category].filter(Boolean).join(' '));
}
function detect(items){
  const s=items.map(norm).filter(Boolean).join(' | ');const ids=[];const add=id=>{if(!ids.includes(id))ids.push(id);};
  const ortho=/(교정|orthodont|bracket|브라켓|aligner|투명교정|인비절라인|invisalign|retainer|유지장치|deband|debond)/i.test(s);
  const retainer=/(교정\s*(종료|장치\s*제거)|장치\s*제거|deband|debond|retainer|유지장치)/i.test(s);
  const pediatric=/(소아\s*(1차|일차)?\s*교정|1차\s*교정|phase\s*[1i]\b|성장\s*교정|조기\s*교정)/i.test(s);
  const implant=/(임플란트|implant|fixture|고정체\s*식립|뼈이식|골이식|GBR|sinus\s*lift|상악동\s*(거상|수술))/i.test(s);
  const extraction=/(발치|사랑니|extract|치주\s*수술|치근단\s*수술|apicoectomy|flap\b|CTG\b)/i.test(s);
  const endo=/(신경\s*치료|근관\s*치료|근관\s*재치료|root canal|re-?endo|RCT\b)/i.test(s);
  const osteoporosis=/(골다공증\s*(약|주사|치료)|골흡수\s*억제|denosumab|데노수맙|프롤리아|prolia|비스포스포네이트|bisphosphonate|zoledron|졸레드론|alendron|알렌드론)/i.test(s);
  if(retainer)add('form01');
  if(ortho&&(!retainer||/(교정\s*(치료|시작|진행)|브라켓\s*부착|aligner|투명교정)/i.test(s)))add(pediatric?'form07':'form02');
  if(extraction)add('form03');
  if(implant)add('form04');
  if(extraction||implant)add('form05');
  if(endo)add('form06');
  // Do not infer osteoporosis medication solely from an implant or extraction.
  if(osteoporosis)add('form08');
  return ids;
}
function stateNode(doc=document){
  let n=doc.getElementById('ljwFinal8TreatmentState');
  if(!n){n=doc.createElement('script');n.id='ljwFinal8TreatmentState';n.type='application/json';n.textContent='{}';doc.body.appendChild(n);}
  return n;
}
function persist(){
  const json=JSON.stringify(confirmed?{
    version:1,sourceHash:HASH,patient:confirmed.patient,chart:confirmed.chart,
    ids:confirmed.ids,items:confirmed.items,confirmedAt:confirmed.confirmedAt,
    savedIds:[...signed]
  }:{}).replace(/</g,'\\u003c');
  stateNode().textContent=json;
  // The chart HTML is what the native app persists to the patient folder.
  // Store only form IDs and confirmation status (never signature pixels or resident ID).
  try{
    const doc=chartFrame()?.contentDocument;
    if(doc?.body)stateNode(doc).textContent=json;
  }catch(_){}
}
function restore(doc=document){
  let x;
  try{x=JSON.parse(doc.getElementById('ljwFinal8TreatmentState')?.textContent||'{}');}catch(_){}
  if(!x||x.version!==1||x.sourceHash!==HASH||!Array.isArray(x.ids)||x.ids.some(id=>!NAMES[id]))return false;
  confirmed=x;signed.clear();
  for(const id of x.savedIds||[])if(NAMES[id])signed.add(id);
  return true;
}
function belongsToCurrentPatient(){
  if(!confirmed)return false;
  const who=identity();
  // Do not reveal a previous patient's document buttons on a new or blank chart.
  if(!who.patient||!who.chart)return false;
  return confirmed.patient===who.patient&&confirmed.chart===who.chart;
}
function output(){
  return document.getElementById('ljwFinal8PlanButtons');
}
function render(){
  const holder=output();if(!holder)return;
  holder.replaceChildren();
  const visible=belongsToCurrentPatient()&&confirmed?.ids?.length;
  document.getElementById('ljwFinal8PlanPanel').hidden=!visible;
  if(!visible)return;
  for(const id of confirmed.ids){
    const b=document.createElement('button');b.type='button';b.dataset.consentId=id;
    b.textContent=(signed.has(id)?'✓ 완료 · ':'서명 필요 · ')+NAMES[id];
    b.className=signed.has(id)?'saved':'';
    b.onclick=()=>openConsent(id);
    holder.appendChild(b);
  }
}
let exactFrame=null,exactVeil=null;
function openExact(id){
  if(!exactVeil){
    exactVeil=document.createElement('div');exactVeil.id='ljwFinal8ExactVeil';
    exactVeil.style.cssText='position:fixed;inset:0;background:#102a2ded;z-index:46000;display:none;padding:46px 10px 10px;';
    exactFrame=document.createElement('iframe');exactFrame.id='ljwFinal8ExactFrame';
    exactFrame.title='이우주치과 최종 동의서 8종';exactFrame.src='consent_final8.html';
    exactFrame.style.cssText='width:100%;height:100%;border:none;border-radius:10px;background:#fff;';
    const close=document.createElement('button');close.type='button';close.textContent='동의서 닫기';
    close.style.cssText='position:absolute;right:15px;top:6px;background:#fff;border:1px solid #087f86;color:#087f86;padding:7px 13px;border-radius:8px;font-weight:bold;';
    close.onclick=()=>{exactVeil.style.display='none';};
    exactVeil.append(exactFrame,close);document.body.appendChild(exactVeil);
  }
  exactFrame.onload=()=>{
    const info=identity();
    let resident='';try{resident=chartFrame()?.contentDocument?.getElementById('chartResidentNumber')?.value||'';}catch(_){}
    // This message stays inside the same local WebView and contains the current patient's info.
    exactFrame.contentWindow.postMessage({type:'LJW_CONSENT_CONTEXT',patient:info.patient,chart:info.chart,resident,formId:id},'*');
  };
  // Resend when already loaded; switching forms must reset previous signature inside the child.
  if(exactFrame.contentDocument?.readyState==='complete')exactFrame.onload();
  exactVeil.style.display='block';
}
function openConsent(id){
  if(window.__LJW_FINAL8_EXACT_ASSET__===true){openExact(id);return;}
  const b=document.getElementById('ljwConsentLaunchV24');
  const dropdown=document.getElementById('ljwConsentChoiceV24');
  if(!b||!dropdown){alert('동의서 화면을 열지 못했습니다.');return;}
  b.click();
  dropdown.value=id;
  dropdown.dispatchEvent(new Event('change',{bubbles:true}));
}
function applyPlan(items){
  const cleanItems=(Array.isArray(items)?items:[]).map(norm).filter(Boolean).slice(0,70);
  const ids=detect(cleanItems),who=identity();
  // Without an identified patient, never assign a plan to the chart.
  confirmed=ids.length&&who.patient&&who.chart?{
    ids,items:cleanItems,patient:who.patient,chart:who.chart,confirmedAt:new Date().toISOString()
  }:null;
  signed.clear();persist();render();
}
function collectConfirmed(win,doc){
  const all=[];
  try{
    const r=win.collectConfirmedTreatmentPlan?.();
    if(Array.isArray(r))all.push(...r);
    if(Array.isArray(r?.confirmedItems))all.push(...r.confirmedItems);
    if(Array.isArray(r?.items))all.push(...r.items);
  }catch(_){}
  // Only extract from the completed treatment-confirmation modal, not a draft estimate.
  if(!all.length){
    const modal=doc.getElementById('confirmOutputModal');
    if(modal?.classList.contains('open'))
      modal.querySelectorAll('tbody tr,.treatment-row,.confirmed-row,.output-row,.plan-row').forEach(row=>{
        const cells=[...row.querySelectorAll('td,th,.cell')].map(c=>clean(c.innerText||c.textContent));
        const text=cells.slice(0,3).join(' ');
        if(/[가-힣a-z]/i.test(text)&&!/^(합계|총액|치료비)/.test(text))all.push(text);
      });
  }
  return [...new Set(all.map(norm).filter(Boolean))];
}
function tryConfirm(){
  if(!pending)return;
  if(Date.now()-startedAt>18000){pending=false;return;}
  const frame=estimateFrame();let doc;
  try{doc=frame?.contentDocument;}catch(_){}
  if(!doc?.getElementById('confirmOutputModal')?.classList.contains('open'))return;
  pending=false;applyPlan(collectConfirmed(frame.contentWindow,doc));
}
function bindEstimate(){
  const frame=estimateFrame();let doc;
  try{doc=frame?.contentDocument;}catch(_){}
  if(!doc?.body||doc===boundEstimateDoc)return;
  boundEstimateDoc=doc;
  doc.addEventListener('click',event=>{
    if(!event.target?.closest?.('.treatmentConfirmBtn'))return;
    pending=true;startedAt=Date.now();
    let count=0;const check=()=>{tryConfirm();if(pending&&++count<90)setTimeout(check,180);};
    setTimeout(check,0);
  },true);
  new MutationObserver(tryConfirm).observe(doc.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
}
function bindChart(){
  const frame=chartFrame();let doc;
  try{doc=frame?.contentDocument;}catch(_){}
  if(!doc?.body||doc===boundChartDoc)return;
  boundChartDoc=doc;
  // When reopening a saved patient chart, restore consent state from the chart itself.
  if(!restore(doc)&&confirmed&&!belongsToCurrentPatient()){confirmed=null;signed.clear();}
  doc.addEventListener('input',render,true);doc.addEventListener('change',render,true);
  render();
}
function makePanel(){
  if(document.getElementById('ljwFinal8PlanPanel'))return;
  const css=document.createElement('style');
  css.textContent='#ljwFinal8PlanPanel{position:fixed;right:12px;bottom:81px;z-index:21000;max-width:min(460px,91vw);background:#fff;border:2px solid #087f86;border-radius:14px;padding:11px;box-shadow:0 5px 24px #0003;font-family:"Malgun Gothic",sans-serif;color:#123b42}#ljwFinal8PlanPanel[hidden]{display:none!important}#ljwFinal8PlanPanel h3{margin:0 0 9px;font-size:15px;color:#087f86}#ljwFinal8PlanButtons{display:flex;flex-wrap:wrap;gap:8px}#ljwFinal8PlanButtons button{min-height:44px;padding:9px 11px;background:#e9f5f4;color:#134c4e;border:1px solid #87bcb9;border-radius:8px;font-size:14px;font-weight:bold}#ljwFinal8PlanButtons button.saved{background:#eee;color:#555}';
  document.head.appendChild(css);
  const pane=document.createElement('section');pane.id='ljwFinal8PlanPanel';pane.hidden=true;
  pane.innerHTML='<h3>치료결정 확인 · 동의서 서명</h3><div id="ljwFinal8PlanButtons"></div>';
  document.body.appendChild(pane);
}
function init(){
  makePanel();restore();bindChart();bindEstimate();render();
  if(window.__LJW_FINAL8_EXACT_ASSET__===true){
    const manual=document.getElementById('ljwConsentLaunchV24');
    if(manual){manual.textContent='동의서 8종 열기';manual.onclick=()=>openExact('form01');}
    window.addEventListener('message',event=>{
      if(!exactFrame||event.source!==exactFrame.contentWindow)return;
      const data=event.data||{};
      if(data.type!=='LJW_CONSENT_SAVED'||data.nativeSaved!==true||!NAMES[data.formId])return;
      const now=identity();
      document.dispatchEvent(new CustomEvent('LJW_CONSENT_SAVED_FINAL8',{detail:{
        chart:data.chart,patient:now.patient,documentId:data.formId,name:data.filename,version:HASH
      }}));
    });
  }
  document.addEventListener('LJW_CONSENT_SAVED_FINAL8',ev=>{
    if(!belongsToCurrentPatient())return;
    const {documentId,chart,patient,version}=ev.detail||{};
    if(version!==HASH||chart!==confirmed.chart||patient!==confirmed.patient||!confirmed.ids.includes(documentId))return;
    signed.add(documentId);persist();render();
  });
  chartFrame()?.addEventListener('load',bindChart);
  estimateFrame()?.addEventListener('load',bindEstimate);
  // Detect navigation done by embedded HTML without a frame reload.
  setInterval(()=>{bindChart();bindEstimate();if(!belongsToCurrentPatient()&&confirmed)render();},2500);
  window.__LJW_FINAL8_TEST__={detect,applyPlan,identity,render};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();