(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V23_RESIDENT_DIGITS_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V23_RESIDENT_DIGITS_BOOTED__=true;

function installResidentDigitsV23(){
  if(window.__LJW_CHART_V23_RESIDENT_DIGITS_PATCHED__)return;
  const doc=document;
  const page1=doc.querySelector('.page[data-page="1"]');
  const residentField=doc.getElementById('chartResidentNumber');
  if(!page1||!residentField){setTimeout(installResidentDigitsV23,120);return;}
  window.__LJW_CHART_V23_RESIDENT_DIGITS_PATCHED__=true;

  const style=doc.createElement('style');
  style.id='ljwResidentDigitsV23Style';
  style.textContent=`
#chartResidentNumber{
 position:absolute!important;width:1px!important;height:1px!important;min-width:1px!important;min-height:1px!important;
 margin:0!important;padding:0!important;border:0!important;opacity:0!important;overflow:hidden!important;
 clip:rect(0 0 0 0)!important;clip-path:inset(50%)!important;pointer-events:none!important;
}
#ljwResidentDisplayV22,#ljwResidentFallbackV22{display:none!important;visibility:hidden!important;pointer-events:none!important}
#ljwResidentDigitsOverlayV23{position:absolute!important;inset:0!important;z-index:2147483001!important;pointer-events:none!important}
.ljw-resident-digit-v23{position:absolute!important;display:flex!important;align-items:center!important;justify-content:center!important;
 color:#111!important;-webkit-text-fill-color:#111!important;font-family:"Malgun Gothic","Noto Sans KR",Arial,sans-serif!important;
 font-weight:900!important;line-height:1!important;text-align:center!important;white-space:nowrap!important;pointer-events:none!important}
#ljwResidentHitV23{position:absolute!important;z-index:2147483002!important;background:transparent!important;pointer-events:auto!important;touch-action:manipulation!important}
@media print{#ljwResidentHitV23{display:none!important}.ljw-resident-digit-v23{color:#000!important;-webkit-text-fill-color:#000!important}}
`;
  doc.head.appendChild(style);

  function bridge(){
    try{return window.ClinicAndroid||window.parent?.ClinicAndroid||window.top?.ClinicAndroid||null;}
    catch(_){return window.ClinicAndroid||null;}
  }
  const digitsOnly=value=>String(value||'').replace(/\D/g,'').slice(0,13);
  const formatted=value=>{const d=digitsOnly(value);return d.length>6?d.slice(0,6)+'-'+d.slice(6):d;};
  const normalize=value=>String(value||'').replace(/[\s·ㆍ,.:()\[\]{}_-]/g,'').toLowerCase();
  const ownText=element=>[...(element?.childNodes||[])].filter(node=>node.nodeType===Node.TEXT_NODE).map(node=>node.textContent||'').join(' ').trim();
  const visible=element=>{
    if(!element||!element.isConnected)return false;
    const rect=element.getBoundingClientRect();
    const css=getComputedStyle(element);
    return rect.width>1&&rect.height>1&&css.display!=='none'&&css.visibility!=='hidden'&&Number(css.opacity||1)>0;
  };
  const rectKey=rect=>[Math.round(rect.left),Math.round(rect.top),Math.round(rect.width),Math.round(rect.height)].join(':');

  function residentLabel(){
    const list=[...page1.querySelectorAll('label,span,strong,b,div,td,th,p')]
      .filter(element=>{
        const text=normalize(ownText(element));
        return text==='주민등록번호'||text==='주민번호'||text.includes('주민등록번호');
      })
      .filter(visible)
      .sort((a,b)=>a.querySelectorAll('*').length-b.querySelectorAll('*').length);
    return list[0]||null;
  }

  function rowAncestors(label){
    const list=[];
    let node=label;
    for(let depth=0;node&&node!==page1&&depth<9;depth++,node=node.parentElement){
      if(!visible(node))continue;
      const rect=node.getBoundingClientRect();
      if(rect.width>=150&&rect.height>=16&&rect.height<=130)list.push(node);
    }
    list.push(page1);
    return [...new Set(list)];
  }

  function isBoxLike(element,labelRect){
    if(!element||element===residentField||element.id==='ljwResidentHitV23'||element.closest('#ljwResidentDigitsOverlayV23'))return false;
    if(!visible(element))return false;
    const rect=element.getBoundingClientRect();
    if(rect.width<5||rect.width>42||rect.height<10||rect.height>45)return false;
    if(rect.right<labelRect.right-10)return false;
    if(Math.abs((rect.top+rect.bottom)/2-(labelRect.top+labelRect.bottom)/2)>42)return false;
    const text=(element.textContent||'').trim();
    if(text.length>2)return false;
    const css=getComputedStyle(element);
    const token=(String(element.id||'')+' '+String(element.className||'')+' '+[...element.attributes].map(a=>a.name+'='+a.value).join(' ')).toLowerCase();
    const bordered=['borderLeftWidth','borderRightWidth','borderTopWidth','borderBottomWidth'].some(key=>parseFloat(css[key])>0);
    return element.matches('input,td,th')||bordered||/(resident|jumin|rrn|digit|number|num|box|cell)/.test(token);
  }

  function collectBoxCandidates(container,label){
    const labelRect=label.getBoundingClientRect();
    const all=[...container.querySelectorAll('input,td,th,span,div,i,b,em')].filter(element=>isBoxLike(element,labelRect));
    const unique=[];
    const seen=new Set();
    for(const element of all){
      const rect=element.getBoundingClientRect();
      const key=rectKey(rect);
      if(seen.has(key))continue;
      seen.add(key);
      unique.push({element,rect,centerX:(rect.left+rect.right)/2,centerY:(rect.top+rect.bottom)/2});
    }
    return unique;
  }

  function groupByRow(items){
    const sorted=[...items].sort((a,b)=>a.centerY-b.centerY||a.centerX-b.centerX);
    const groups=[];
    for(const item of sorted){
      let group=groups.find(candidate=>Math.abs(candidate.centerY-item.centerY)<=7);
      if(!group){group={centerY:item.centerY,items:[]};groups.push(group);}
      group.items.push(item);
      group.centerY=group.items.reduce((sum,current)=>sum+current.centerY,0)/group.items.length;
    }
    return groups.map(group=>group.items.sort((a,b)=>a.centerX-b.centerX));
  }

  function contiguousWindows(items,size){
    if(items.length<size)return [];
    const windows=[];
    for(let start=0;start<=items.length-size;start++)windows.push(items.slice(start,start+size));
    return windows;
  }

  function groupScore(items,labelRect){
    if(items.length!==13&&items.length!==14)return -Infinity;
    const gaps=[];
    for(let i=1;i<items.length;i++)gaps.push(items[i].centerX-items[i-1].centerX);
    if(gaps.some(gap=>gap<3||gap>34))return -Infinity;
    const average=gaps.reduce((sum,gap)=>sum+gap,0)/Math.max(1,gaps.length);
    const variance=gaps.reduce((sum,gap)=>sum+Math.abs(gap-average),0)/Math.max(1,gaps.length);
    const vertical=Math.abs(items.reduce((sum,item)=>sum+item.centerY,0)/items.length-(labelRect.top+labelRect.bottom)/2);
    const startsAfterLabel=items[0].centerX>=labelRect.right-12?25:-20;
    const countBonus=items.length===14?18:15;
    return 100+countBonus+startsAfterLabel-variance*3-vertical*.8;
  }

  function findDigitBoxes(){
    const label=residentLabel();
    if(!label)return {label:null,boxes:[],hasSeparator:false};
    const labelRect=label.getBoundingClientRect();
    let best=null;
    for(const container of rowAncestors(label)){
      const groups=groupByRow(collectBoxCandidates(container,label));
      for(const group of groups){
        for(const size of [14,13]){
          for(const windowItems of contiguousWindows(group,size)){
            const score=groupScore(windowItems,labelRect);
            if(!best||score>best.score)best={score,items:windowItems,label};
          }
        }
      }
    }
    if(!best||best.score<55)return {label,boxes:[],hasSeparator:false};
    let hasSeparator=best.items.length===14;
    if(hasSeparator){
      const middle=best.items[6];
      const text=(middle.element.textContent||middle.element.value||'').trim();
      const leftGap=middle.centerX-best.items[5].centerX;
      const rightGap=best.items[7].centerX-middle.centerX;
      if(text!=='-'&&Math.abs(leftGap-rightGap)>9)hasSeparator=false;
    }
    return {label,boxes:best.items,hasSeparator};
  }

  function fallbackGeometry(label){
    const labelRect=label?.getBoundingClientRect();
    if(!labelRect)return null;
    const candidates=rowAncestors(label).map(node=>({node,rect:node.getBoundingClientRect()}))
      .filter(item=>item.node!==page1&&item.rect.right-labelRect.right>=105)
      .sort((a,b)=>a.rect.height-b.rect.height);
    const row=candidates[0]?.rect;
    if(!row)return null;
    const start=Math.max(labelRect.right+4,row.left+Math.min(row.width*.28,120));
    const end=row.right-6;
    if(end-start<100)return null;
    const centerY=(labelRect.top+labelRect.bottom)/2;
    const step=(end-start)/13;
    return Array.from({length:13},(_,index)=>({
      element:null,
      rect:{left:start+step*index,top:centerY-10,width:step,height:20,right:start+step*(index+1),bottom:centerY+10},
      centerX:start+step*(index+.5),
      centerY
    }));
  }

  let overlay=doc.getElementById('ljwResidentDigitsOverlayV23');
  if(!overlay){overlay=doc.createElement('div');overlay.id='ljwResidentDigitsOverlayV23';page1.appendChild(overlay);}
  let hit=doc.getElementById('ljwResidentHitV23');
  if(!hit){
    hit=doc.createElement('div');
    hit.id='ljwResidentHitV23';
    hit.setAttribute('role','button');
    hit.setAttribute('aria-label','주민등록번호 입력');
    hit.tabIndex=0;
    page1.appendChild(hit);
  }

  function openResident(){
    const current=digitsOnly(residentField.dataset.ljwResidentValue||residentField.value||residentField.getAttribute('value')||'');
    const nativeBridge=bridge();
    if(nativeBridge&&typeof nativeBridge.openNativePatientInput==='function')nativeBridge.openNativePatientInput('resident',current);
  }
  hit.addEventListener('pointerdown',event=>{event.preventDefault();event.stopImmediatePropagation();openResident();},true);
  hit.addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();openResident();},true);

  function nativeSetValue(element,value){
    if(!element)return;
    if(element instanceof HTMLInputElement||element instanceof HTMLTextAreaElement){
      if(String(element.value||'')===value&&element.getAttribute('value')===value)return;
      const proto=element instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
      const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;
      try{setter?setter.call(element,value):element.value=value;}catch(_){element.value=value;}
      if(element.getAttribute('value')!==value)element.setAttribute('value',value);
      ['input','change'].forEach(type=>element.dispatchEvent(new Event(type,{bubbles:true})));
    }else{
      if(element.textContent!==value)element.textContent=value;
      if(element.dataset.ljwResidentDigit!==value)element.dataset.ljwResidentDigit=value;
    }
  }

  let residentValue=digitsOnly(residentField.value||residentField.getAttribute('value')||residentField.dataset.ljwResidentValue||'');
  let drawing=false;
  let redrawTimer=0;

  function drawResidentDigits(value=residentValue){
    if(drawing)return;
    drawing=true;
    try{
      const digits=digitsOnly(value);
      residentValue=digits;
      const f=formatted(digits);
      if(residentField.value!==f)residentField.value=f;
      if(residentField.getAttribute('value')!==f)residentField.setAttribute('value',f);
      if(residentField.dataset.ljwResidentValue!==f)residentField.dataset.ljwResidentValue=f;

      const found=findDigitBoxes();
      let boxes=found.boxes;
      let hasSeparator=found.hasSeparator;
      if(boxes.length!==13&&boxes.length!==14){boxes=fallbackGeometry(found.label)||[];hasSeparator=false;}
      if(!boxes.length){overlay.replaceChildren();hit.style.display='none';return;}

      const pageRect=page1.getBoundingClientRect();
      const digitTargets=[];
      if(boxes.length===14&&hasSeparator){
        for(let index=0;index<14;index++){
          if(index===6){nativeSetValue(boxes[index].element,'-');continue;}
          const digitIndex=index<6?index:index-1;
          digitTargets.push({box:boxes[index],digit:digits[digitIndex]||''});
        }
      }else{
        const thirteen=boxes.length>13?boxes.filter((_,index)=>index!==6).slice(0,13):boxes.slice(0,13);
        thirteen.forEach((box,index)=>digitTargets.push({box,digit:digits[index]||''}));
      }

      const fragment=doc.createDocumentFragment();
      for(const target of digitTargets){
        nativeSetValue(target.box.element,target.digit);
        const rect=target.box.rect;
        const span=doc.createElement('span');
        span.className='ljw-resident-digit-v23';
        span.textContent=target.digit;
        const left=target.box.centerX-pageRect.left+page1.scrollLeft;
        const top=target.box.centerY-pageRect.top+page1.scrollTop;
        const width=Math.max(7,Math.min(28,rect.width||14));
        const height=Math.max(14,Math.min(34,rect.height||22));
        span.style.left=(left-width/2)+'px';
        span.style.top=(top-height/2)+'px';
        span.style.width=width+'px';
        span.style.height=height+'px';
        span.style.fontSize=Math.max(11,Math.min(17,height*.62))+'px';
        fragment.appendChild(span);
      }
      overlay.replaceChildren(fragment);

      const first=boxes[0].rect;
      const last=boxes[boxes.length-1].rect;
      hit.style.display='block';
      hit.style.left=(first.left-pageRect.left+page1.scrollLeft-3)+'px';
      hit.style.top=(Math.min(...boxes.map(box=>box.rect.top))-pageRect.top+page1.scrollTop-3)+'px';
      hit.style.width=(last.right-first.left+6)+'px';
      hit.style.height=(Math.max(...boxes.map(box=>box.rect.bottom))-Math.min(...boxes.map(box=>box.rect.top))+6)+'px';
    }finally{drawing=false;}
  }

  function scheduleDraw(value=residentValue){
    residentValue=digitsOnly(value||residentValue);
    clearTimeout(redrawTimer);
    redrawTimer=setTimeout(()=>drawResidentDigits(residentValue),30);
  }

  function acceptResident(value,dispatch=true){
    const digits=digitsOnly(value);
    residentValue=digits;
    const f=formatted(digits);
    residentField.value=f;
    residentField.setAttribute('value',f);
    residentField.dataset.ljwResidentValue=f;
    if(dispatch)['input','change','keyup','blur'].forEach(type=>residentField.dispatchEvent(new Event(type,{bubbles:true})));
    [0,40,120,300,700,1400].forEach(delay=>setTimeout(()=>drawResidentDigits(digits),delay));
  }
  window.__LJW_SET_RESIDENT_NUMBER_V23__=acceptResident;

  residentField.addEventListener('input',()=>scheduleDraw(residentField.value),true);
  residentField.addEventListener('change',()=>scheduleDraw(residentField.value),true);
  window.addEventListener('message',event=>{
    const data=event.data||{};
    if(data.type==='LJW_NATIVE_PATIENT_INPUT_RESULT'&&String(data.fieldType||'')==='resident')acceptResident(String(data.value||''),true);
  });

  const label=residentLabel();
  if(label){
    for(const container of rowAncestors(label).slice(0,3)){
      container.addEventListener('pointerdown',event=>{
        const target=event.target;
        if(target===hit||target===residentField||target?.closest?.('#ljwResidentDigitsOverlayV23'))return;
        const found=findDigitBoxes();
        if(found.boxes.some(item=>item.element===target||item.element?.contains?.(target))){event.preventDefault();event.stopImmediatePropagation();openResident();}
      },true);
    }
  }

  let lastSignature='';
  setInterval(()=>{
    const current=digitsOnly(residentField.dataset.ljwResidentValue||residentField.value||residentField.getAttribute('value')||residentValue);
    const found=findDigitBoxes();
    const geometry=found.boxes.map(item=>rectKey(item.rect)).join('|');
    const signature=current+'::'+geometry+'::'+page1.getBoundingClientRect().width;
    if(signature!==lastSignature){lastSignature=signature;drawResidentDigits(current);}
  },450);

  if(typeof ResizeObserver==='function')new ResizeObserver(()=>scheduleDraw()).observe(page1);
  new MutationObserver(mutations=>{
    if(mutations.every(mutation=>mutation.target===overlay||mutation.target===hit||mutation.target.closest?.('#ljwResidentDigitsOverlayV23')))return;
    scheduleDraw();
  }).observe(page1,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','value']});

  acceptResident(residentField.value||residentField.getAttribute('value')||residentField.dataset.ljwResidentValue||'',false);
}

function inject(frame){
  try{
    const doc=frame?.contentDocument;
    if(!doc||!doc.documentElement||doc.getElementById('ljwResidentDigitsV23Runtime'))return;
    const script=doc.createElement('script');
    script.id='ljwResidentDigitsV23Runtime';
    script.textContent=`(${installResidentDigitsV23.toString()})();`;
    doc.documentElement.appendChild(script);
  }catch(error){console.warn('주민번호 숫자 칸 표시 보정 실패',error);}
}
function bind(){
  const frame=document.getElementById('chartFrame');
  if(frame&&!frame.__ljwResidentDigitsV23Bound){
    frame.__ljwResidentDigitsV23Bound=true;
    frame.addEventListener('load',()=>inject(frame));
    if(frame.contentDocument?.readyState==='complete')inject(frame);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
setTimeout(bind,1750);
})();
