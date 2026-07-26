(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V21_CHART_BLANKS_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V21_CHART_BLANKS_BOOTED__=true;

function installChartV21Blanks(){
  if(window.__LJW_CHART_V21_BLANKS_PATCHED__)return;
  const doc=document;
  const page1=doc.querySelector('.page[data-page="1"]');
  const dataTag=doc.getElementById('ljwSurveyDetailData');
  if(!page1||!dataTag){setTimeout(installChartV21Blanks,120);return;}
  window.__LJW_CHART_V21_BLANKS_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwChartV21BlankStyle';
  style.textContent=`
.ljw-survey-entry-button[data-survey-key="poorHealth"],
.ljw-survey-entry-button[data-survey-key="allergyOther"]{
  display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;
  min-width:34mm!important;max-width:72mm!important;height:6.2mm!important;
  margin:0 0 0 1.3mm!important;padding:0 1.5mm!important;
  border:0!important;border-bottom:.28mm solid #55777a!important;border-radius:0!important;
  background:#fff!important;color:#172627!important;font-size:6.8pt!important;font-weight:900!important;
  white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;
  vertical-align:middle!important;position:relative!important;z-index:105!important;pointer-events:auto!important;
}
.ljw-survey-entry-button[data-survey-key="poorHealth"].empty,
.ljw-survey-entry-button[data-survey-key="allergyOther"].empty{color:#879496!important;justify-content:center!important}
[data-field="allergy"],[data-field="medication"]{visibility:visible!important;opacity:1!important;color:#172627!important;-webkit-text-fill-color:#172627!important;background:#fff!important;position:relative!important;z-index:104!important}
@media print{
 .ljw-survey-entry-button[data-survey-key="poorHealth"],
 .ljw-survey-entry-button[data-survey-key="allergyOther"]{border-bottom:0!important;color:#172627!important}
}
`;
  doc.head.appendChild(style);

  const normalized=value=>String(value||'').replace(/[\s·ㆍ,.:()\[\]{}]/g,'').toLowerCase();
  const ownText=element=>[...element.childNodes].filter(node=>node.nodeType===Node.TEXT_NODE).map(node=>node.textContent||'').join(' ');
  function rowOf(element){
    let node=element;
    for(let i=0;i<6&&node;i++,node=node.parentElement){
      const text=normalized(node.textContent);
      if(text.length>3&&text.length<220)return node;
    }
    return element?.parentElement||null;
  }
  function smallestContaining(root,word){
    const target=normalized(word);
    return [...root.querySelectorAll('*')]
      .filter(element=>normalized(element.textContent).includes(target))
      .sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length)[0]||null;
  }
  function directLabel(root,words){
    if(!root)return null;
    const targets=words.map(normalized);
    return [...root.querySelectorAll('*')]
      .filter(element=>targets.includes(normalized(ownText(element))))
      .sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length)[0]||null;
  }
  function placeAfter(button,anchor){
    if(!button||!anchor||button===anchor)return;
    if(button.parentElement===anchor.parentElement&&button.previousElementSibling===anchor)return;
    try{anchor.insertAdjacentElement('afterend',button);}catch(_){anchor.parentElement?.appendChild(button);}
  }
  function readItems(){
    try{return JSON.parse(dataTag.textContent||'{}')?.items||{};}catch(_){return {};}
  }
  function setOriginalField(field,value){
    if(!field)return;
    const next=String(value||'');
    field.value=next;
    field.setAttribute('value',next);
    field.style.setProperty('visibility','visible','important');
    field.style.setProperty('opacity','1','important');
    field.style.setProperty('color','#172627','important');
    field.style.setProperty('-webkit-text-fill-color','#172627','important');
    field.style.setProperty('background','#fff','important');
    field.dispatchEvent(new Event('input',{bubbles:true}));
    field.dispatchEvent(new Event('change',{bubbles:true}));
  }
  function updateButton(key,item){
    const button=doc.querySelector(`.ljw-survey-entry-button[data-survey-key="${key}"]`);
    if(!button)return;
    const text=String(item?.text||'').trim();
    const hasInk=Array.isArray(item?.strokes)&&item.strokes.length>0;
    button.textContent=text||(hasInk?'S펜 기록':'입력');
    button.classList.toggle('empty',!text&&!hasInk);
    button.classList.toggle('has-ink',hasInk);
  }
  function reposition(){
    const poorButton=doc.querySelector('.ljw-survey-entry-button[data-survey-key="poorHealth"]');
    const healthLabel=smallestContaining(page1,'건강상태');
    const healthRow=rowOf(healthLabel);
    const poorLabel=directLabel(healthRow,['나쁨','허약']);
    if(poorButton&&poorLabel)placeAfter(poorButton,poorLabel);

    const allergyOtherButton=doc.querySelector('.ljw-survey-entry-button[data-survey-key="allergyOther"]');
    const allergyLabel=smallestContaining(page1,'알레르기');
    const allergyRow=rowOf(allergyLabel);
    const otherLabel=directLabel(allergyRow,['기타']);
    if(allergyOtherButton&&otherLabel)placeAfter(allergyOtherButton,otherLabel);
  }
  function sync(){
    const items=readItems();
    updateButton('poorHealth',items.poorHealth);
    updateButton('allergyOther',items.allergyOther);
    updateButton('allergy',items.allergy);
    setOriginalField(doc.querySelector('[data-field="allergy"]'),items.allergy?.text||'');
    reposition();
  }

  new MutationObserver(()=>setTimeout(sync,20)).observe(dataTag,{childList:true,subtree:true,characterData:true});
  new MutationObserver(()=>setTimeout(reposition,30)).observe(page1,{childList:true,subtree:true});
  [0,150,450,900].forEach(delay=>setTimeout(sync,delay));
  window.__LJW_SYNC_INITIAL_CHART_BLANKS__=sync;
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwChartV21BlanksRuntime'))return;
    const script=doc.createElement('script');
    script.id='ljwChartV21BlanksRuntime';
    script.textContent=`(${installChartV21Blanks.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('초진 건강상태와 알레르기 빈칸 표시 적용 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwV21BlanksBound){
    frame.__ljwV21BlanksBound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,1900);
})();
