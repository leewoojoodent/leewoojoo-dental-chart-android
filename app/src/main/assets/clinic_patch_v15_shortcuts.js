(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V15_SHORTCUTS_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V15_SHORTCUTS_BOOTED__=true;
function installChartV15Shortcuts(){
 if(window.__LJW_CHART_V15_SHORTCUTS_PATCHED__)return;
 const doc=document,workspace=doc.querySelector('.workspace'),pageButtons=doc.getElementById('pageButtons'),saveButton=doc.getElementById('saveHtml'),typedTag=doc.getElementById('ljwTypedRecordData');
 if(!workspace||!pageButtons||!saveButton||!typedTag||!doc.getElementById('ljwChartV15Style')){setTimeout(installChartV15Shortcuts,120);return;}
 window.__LJW_CHART_V15_SHORTCUTS_PATCHED__=true;
 const deepClone=value=>{try{return JSON.parse(JSON.stringify(value));}catch(_){return null;}};
  const TABS=[
  {id:'quick',label:'빠른 차팅',groups:[
    ['기타',['기본진료']],
    ['보철',['Crown prep','Crown setting','Inlay prep & impression','Inlay cementation','Resin filling']],
    ['신경치료',['Endo access','Canal instrumentation','Canal obturation','Re-Endo']],
    ['임플란트 진료',['Implant placement','Healing abutment','Implant impression','Abutment & Crown']],
    ['치주',['Scaling','Root planing','Curettage','Suture removal']],
    ['X-ray',['치근단','파노라마']]
  ]},
    {id:'common',label:'자주하는 치료',groups:[
      ['C형근관',['발수(C형근관)','확대+성형(C형근관)','세척(C형근관)','가압근충(C형근관)','당일발수근충(C형근관)','Re-Endo(C형근관)']],
      ['광중합형레진',['1면','2면','3면이상']],['치아홈메우기',['실런트']],
      ['소아치료',['치수절단','발치','발수','근관세척','근충','당일발수근충']],
      ['아말감즉처',['1면','2면','3면','4면']],['GI',['즉1','즉2','충1','충2']],['아말감충전',['1면','2면','3면','4면']],
      ['소복물제거',['간단','복잡','금속재포스트제거','보철물 재부착','근관내기존충전물제거']],
      ['보존',['진정처치','치수복조','치각과민처치','응급근관처치','충전물연마','불소도포']],
      ['근관치료',['▲','▼','발수','근관확대','근관세척','가압근충','당일발수근충','Re-Endo','Tomy','치수절단','보통처치']],
      ['기타',['기본진료','교합조정','러버댐','근관장측정검사','치주낭측정검사','당검사']],
      ['치주치료',['치석제거(연1회)','치석제거','치근 활택술','치주 소파술','치면세마','치주후처치(간단)']],
      ['발치',['발치','난발치','단순매복','복잡매복','완전매복','후처치(간단)','bur','헤모스폰']],
      ['외과치료',['구강내 소염술(가)','치은판절제술','치조골성형술','치근단절제술']],
      ['X-ray',['치근단','소아 치근단','악관절','교익','교합','Cephalo','파노라마']],
      ['마취·봉합사',['침윤마취','하치조신경','후상치조신경','SILK','Black Silk','Dafilon']],
      ['악관절',['측두하악장애분석검사','분사신장치료','악관절단순자극요법','악관절전기자극요법','악관절복합자극요법']],
      ['원외처방',['일반1','일반3','일반4','일반5','소아','상악동','알레르기','TMJ','만성근육','급성근육','연고','일반6','일반2','일반1-1']],['원내',['A','B','주사']]
    ]},
    {id:'restorative',label:'보존',groups:[
      ['레이저치료',['레이저치료']],['GI즉일충전',['GI즉일충전','GI즉처3면','GI즉처4면']],['GI충전',['GI충전','GI충전3면','GI충전4면']],
      ['자가중합형 레진충전',['1면','2면','3면','4면']],['광가중합형 레진충전',['1면','2면','3면','4면']],['아말감재 충전',['1면','2면','3면','4면']],
      ['교합성형술',['(가) 최대교합위','(나) 중심위','(다) 전방위','(라) 측방위','모형상의 교합성형술']],['미라클 충전',['1면','2면','3면','4면']],['미라클 즉처',['1면','2면','3면','4면']],
      ['기타',['근관충전','치아파절편제거','전기치수검사','정량광형광검사']]
    ]},
    {id:'periodontal',label:'치주',groups:[
      ['Flap',['치은박리소파술(간단)','치은박리소파술(복잡)','치주후처치(복잡)']],
      ['치주수술',['치은절제술','치은성형술','치은이식술','치은신부착술','치근면처치술','치조골이식술(합성골)','치조골이식술(자가골)','치은측방변위판막술','골편절채술','치조골결손부골이식']],
      ['조직재생술',['조직유도재생술(가)','(나-1)골이식(합성골)','(나-2)골이식(자가골)','조직유도재생막제거']],
      ['치관확장술',['가.치은절제술','나.근단변위판막술','다.치조골삭제']],['기타',['잠간고정술','치관분리술','silkam']]
    ]},
    {id:'implant',label:'임플란트',groups:[
      ['임플란트유지관리',['임플란트무상유지관리']],
      ['2단계치료(OSSTEM TS)',['TSIII SA','TSIII SA SHORT','TSIII SA UW','TSIII SA UW SHORT','TSIII HA','TSIII HA SHORT','TSIV SA','TSIV SA UW','TSII SA','TSII SA SHORT']],
      ['2단계치료(OSSTEM SS)',['SSIII SA','SSIII SA SHORT','SSIII SA UW','SSIII SA UW SHORT','SSIII HA','SSIII HA SHORT','SSII SA','SSII SA SHORT']],
      ['임플란트',['1.진단 및 치료계획','2.고정체(본체)식립','3.보철수복']],
      ['2단계치료TS',['TSIII SA','TSIII SA SHORT','TSIII SA UW','TSIII SA UW SHORT','TSIII HA','TSIII HA SHORT','TSIV SA','TSIV SA UW','TSII SA','TSII SA SHORT']],
      ['2단계치료(OSSTEM US)',['USIII SA','USIII SA SHORT','USIII SA UW','USIII SA UW SHORT','USII SA','USII SA SHORT']],
      ['2단계치료SS',['SSIII SA','SSIII SA SHORT','SSIII SA UW','SSIII SA UW SHORT','SSIII HA','SSIII HA SHORT','SSII SA','SSII SA SHORT']],
      ['3단계치료(OSSTEM TS)',['TS RIGID ABUTMENT','TS ANGLED ABUTMENT','TS FREEFORM ST ABUTMENT','TS TRANSFER ABUTMENT']],
      ['2단계치료US',['USIII SA','USIII SA SHORT','USIII SA UW','USIII SA UW SHORT','USII SA','USII SA SHORT']],
      ['3단계치료(OSSTEM SS)',['SS COMOCTA CEMENTED ABUTMENT','SS COMOCTA PLUS ABUTMENT','SS SOLID ABUTMENT','SS EXCELLENT SOLID ABUTMENT','SS COMOCTA ANGLED ABUTMENT']],
      ['3단계치료TS',['TS TRANSFER','TS RIGID','TS ANGLED','TS FREEFORM ST']],['3단계치료(OSSTEM US)',['US CEMENT ABUTMENT','US ANGLED ABUTMENT']],
      ['3단계치료SS',['SS COMOCTA CEM','SS COMOCTA PLUS','SS SOL','SS EXCELLENT SOL','SS COMOCTA ANG']],['3단계치료US',['US CEMENT','US ANGLED']],
      ['제거술',['임플란트제거술(단순)','임플란트제거술(복잡)','파절 screw, abutment 제거']],['2단계 재수술',['고정체식립재수술']],['유지관리',['임플란트무상유지관리']]
    ]}
  ];
  const noPrefixGroups=new Set(['보철','신경치료','임플란트 진료','치주','C형근관','보존','근관치료','기타','발치','외과치료','X-ray','마취·봉합사','악관절','원외처방','원내','레이저치료','교합성형술','Flap','치주수술','조직재생술','치관확장술','임플란트','제거술','2단계 재수술','유지관리','임플란트유지관리']);
  const valueFor=(group,item)=>{if(noPrefixGroups.has(group)||item.includes(group)||/^\d+\./.test(item))return item;return `${group} ${item}`;};
  const toggle=doc.createElement('button');toggle.id='ljwShortcutToggleV15';toggle.type='button';toggle.textContent='차팅 버튼';doc.body.appendChild(toggle);
  const panel=doc.createElement('aside');panel.id='ljwShortcutPanelV15';panel.innerHTML='<div class="ljw-shortcut-head-v15"><b>진료기록 차팅 버튼</b><button type="button" id="ljwShortcutCloseV15">닫기</button></div><div class="ljw-shortcut-tools-v15"><div class="hint">치아를 선택하지 않아도 입력됩니다. 치식이 필요하면 먼저 선택하세요.</div><div class="ljw-fdi-grid-v15" id="ljwFdiGridV15"></div><div class="ljw-fdi-actions-v15"><div class="ljw-fdi-selected-v15" id="ljwFdiSelectedV15">치식 선택 없음</div><button type="button" id="ljwFdiClearV15">치식 초기화</button></div></div><div class="ljw-shortcut-tabs-v15" id="ljwShortcutTabsV15"></div><div class="ljw-shortcut-body-v15" id="ljwShortcutBodyV15"></div><div class="ljw-shortcut-toast-v15" id="ljwShortcutToastV15"></div>';
  doc.body.appendChild(panel);
  const fdiGrid=doc.getElementById('ljwFdiGridV15'),fdiSelected=doc.getElementById('ljwFdiSelectedV15'),tabsHost=doc.getElementById('ljwShortcutTabsV15'),bodyHost=doc.getElementById('ljwShortcutBodyV15'),toast=doc.getElementById('ljwShortcutToastV15');
  const selectedTeeth=new Set();let activeTab=TABS[0].id,toastTimer=null,lastAddedId='',lastAction=null;
  const toothRows=[['18','17','16','15','14','13','12','11','21','22','23','24','25','26','27','28'],['48','47','46','45','44','43','42','41','31','32','33','34','35','36','37','38']];
  toothRows.flat().forEach((tooth,index)=>{const b=doc.createElement('button');b.type='button';b.textContent='#'+tooth;b.dataset.tooth=tooth;if(index%16===7)b.classList.add('center-left');if(index%16===8)b.classList.add('center-right');b.onclick=()=>{selectedTeeth.has(tooth)?selectedTeeth.delete(tooth):selectedTeeth.add(tooth);b.classList.toggle('selected',selectedTeeth.has(tooth));refreshSelected();};fdiGrid.appendChild(b);});
  function refreshSelected(){const order=toothRows.flat();const list=order.filter(t=>selectedTeeth.has(t)).map(t=>'#'+t);fdiSelected.textContent=list.length?list.join(', '):'치식 선택 없음';}
  doc.getElementById('ljwFdiClearV15').onclick=()=>{selectedTeeth.clear();fdiGrid.querySelectorAll('.selected').forEach(b=>b.classList.remove('selected'));refreshSelected();};
  function showToast(message){clearTimeout(toastTimer);toast.textContent=message;toast.classList.add('show');toastTimer=setTimeout(()=>toast.classList.remove('show'),1700);}
  function today(){const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}.${p(d.getMonth()+1)}.${p(d.getDate())}`;}
  function readTyped(){try{const state=JSON.parse(typedTag.textContent||'{}')||{};if(!Array.isArray(state.entries))state.entries=[];return state;}catch(_){return {version:3,entries:[]};}}
  function writeTyped(state){typedTag.textContent=JSON.stringify(state).replace(/<\//g,'<\\/');window.__LJW_TYPED_RECORD_DATA__=deepClone(state);window.dispatchEvent(new MessageEvent('message',{data:{type:'LJW_APPLY_CHART_RETURN',payload:{chartState:{typedRecords:state}}}}));}
  function insertShortcut(group,item){
    const state=readTyped(),location=toothRows.flat().filter(t=>selectedTeeth.has(t)).map(t=>'#'+t).join(','),treatment=valueFor(group,item),id='shortcut-'+Date.now()+'-'+Math.random().toString(36).slice(2,7);
    const now=Date.now();if(lastAction&&lastAction.treatment===treatment&&lastAction.location===location&&now-lastAction.at<800){showToast('빠른 중복 터치가 감지되어 입력하지 않았습니다.');return;}
    state.version=Math.max(Number(state.version)||0,3);state.entries.push({id,selectionId:id,page:'3',row:state.entries.length,date:today(),location,treatment,nextTx:'',charge:'',source:'shortcut',createdAt:new Date().toISOString()});lastAddedId=id;lastAction={treatment,location,at:now};
    writeTyped(state);const status=doc.getElementById('status');if(status)status.textContent=`${treatment} 차팅 완료`;setTimeout(()=>saveButton.click(),350);showToast(`${location?location+' ':''}${treatment} 입력됨`);
  }
  function undoLastShortcut(){
    const current=readTyped();const entry=current.entries[current.entries.length-1];
    if(!lastAddedId||!entry||entry.id!==lastAddedId||entry.source!=='shortcut'){showToast('취소할 직전 숏컷이 없습니다.');return;}
    current.entries.pop();writeTyped(current);lastAddedId='';lastAction=null;
    setTimeout(()=>saveButton.click(),350);showToast('직전 숏컷 입력을 취소했습니다.');
  }
  const undo=doc.createElement('button');undo.type='button';undo.id='ljwShortcutUndoV15';undo.textContent='↶ 직전 입력 취소';
  undo.style.cssText='min-height:44px;padding:7px 13px;border-radius:9px;border:2px solid #cfa3a3;background:#fff7f5;color:#97372b;font-weight:900;';
  panel.querySelector('.ljw-shortcut-head-v15')?.insertBefore(undo,doc.getElementById('ljwShortcutCloseV15'));
  undo.onclick=undoLastShortcut;
  function renderTabs(){tabsHost.innerHTML='';TABS.forEach(tab=>{const b=doc.createElement('button');b.type='button';b.textContent=tab.label;b.classList.toggle('active',tab.id===activeTab);b.onclick=()=>{activeTab=tab.id;renderTabs();renderBody();};tabsHost.appendChild(b);});}
  function renderBody(){bodyHost.innerHTML='';const tab=TABS.find(t=>t.id===activeTab)||TABS[0];tab.groups.forEach(([title,items])=>{const group=doc.createElement('section');group.className='ljw-shortcut-group-v15';const heading=doc.createElement('div');heading.className='ljw-shortcut-title-v15';heading.textContent=title;const buttons=doc.createElement('div');buttons.className='ljw-shortcut-buttons-v15';items.forEach(item=>{const b=doc.createElement('button');b.type='button';b.textContent=item;b.title=valueFor(title,item);b.onclick=()=>insertShortcut(title,item);buttons.appendChild(b);});group.append(heading,buttons);bodyHost.appendChild(group);});}
  renderTabs();renderBody();refreshSelected();
  toggle.onclick=()=>panel.classList.add('open');doc.getElementById('ljwShortcutCloseV15').onclick=()=>panel.classList.remove('open');
  function currentRecordPage(){const active=doc.querySelector('.page.active');return Number(active?.dataset.page)>=3;}
  function syncToggle(){toggle.classList.toggle('show',currentRecordPage());if(!currentRecordPage())panel.classList.remove('open');}
  pageButtons.addEventListener('click',()=>setTimeout(syncToggle,30));new MutationObserver(syncToggle).observe(workspace,{subtree:true,attributes:true,attributeFilter:['class']});syncToggle();
}
function inject(frame){try{const doc=frame?.contentDocument;if(!doc||!doc.documentElement||doc.getElementById('ljwChartV15ShortcutsRuntime'))return;const script=doc.createElement('script');script.id='ljwChartV15ShortcutsRuntime';script.textContent=`(${installChartV15Shortcuts.toString()})();`;doc.documentElement.appendChild(script);}catch(error){console.warn('차팅 버튼 적용 실패',error);}}
function bind(){const frame=document.getElementById('chartFrame');if(frame&&!frame.__ljwV15ShortcutsBound){frame.__ljwV15ShortcutsBound=true;frame.addEventListener('load',()=>inject(frame));if(frame.contentDocument?.readyState==='complete')inject(frame);}}
if(document.readyState==='loading')EventTarget.prototype.addEventListener.call(document,'DOMContentLoaded',bind,{once:true});else bind();setTimeout(bind,1450);
})();
