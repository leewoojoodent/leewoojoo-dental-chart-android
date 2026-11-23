(function(){
'use strict';
if(window.__LJW_CONSENT_FINAL8_UI_BOOTED__)return;
window.__LJW_CONSENT_FINAL8_UI_BOOTED__=true;
const templates=window.__LJW_CONSENT_TEMPLATES_V24__||[];
if(templates.length!==8||templates.some(t=>t.sourceSha256!==window.__LJW_CONSENT_FINAL8_SOURCE_SHA256__)){console.error('최종 8종 서식 검증 실패');return;}
if(!templates.length){console.warn('동의서 템플릿을 찾지 못했습니다.');return;}
let signed=false,pointer=null,busy=false;
const today=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;};
const escapeHtml=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=(s,f)=>String(s||'').replace(/[\\/:*?"<>|]/g,'_').trim().replace(/\s+/g,' ').slice(0,45)||f;
const encoder=new TextEncoder();
function getPatient(idList){
  try{const doc=document.getElementById('chartFrame')?.contentDocument;for(const id of idList){const x=doc?.getElementById(id);if(x?.value?.trim())return x.value.trim();}}catch(_){}return '';
}
function asBase64(a){let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s);}
function jpegBytes(canvas){const raw=atob(canvas.toDataURL('image/jpeg',.90).split(',')[1]),arr=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)arr[i]=raw.charCodeAt(i);return arr;}
function pdfImages(images){
  const entries=[],parts=[];let length=0;
  const add=x=>{parts.push(x);length+=x.length;},str=s=>encoder.encode(s),total=2+images.length*3;
  entries[1]=[str('<< /Type /Catalog /Pages 2 0 R >>')];
  entries[2]=[str(`<< /Type /Pages /Count ${images.length} /Kids [${images.map((_,i)=>(3+i*3)+' 0 R').join(' ')}] >>`)];
  images.forEach((jpg,i)=>{
    const page=3+i*3,stream=4+i*3,img=5+i*3,ref='P'+i;
    entries[page]=[str(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /${ref} ${img} 0 R >> >> /Contents ${stream} 0 R >>`)];
    const drawing=str(`q\n595 0 0 842 0 0 cm\n/${ref} Do\nQ\n`);
    entries[stream]=[str(`<< /Length ${drawing.length} >>\nstream\n`),drawing,str('\nendstream')];
    entries[img]=[str(`<< /Type /XObject /Subtype /Image /Width 1240 /Height 1754 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`),jpg,str('\nendstream')];
  });
  add(str('%PDF-1.4\n'));
  const offsets=[0];
  for(let i=1;i<=total;i++){offsets[i]=length;add(str(`${i} 0 obj\n`));for(const p of entries[i])add(p);add(str('\nendobj\n'));}
  const xref=length;add(str(`xref\n0 ${total+1}\n0000000000 65535 f \n`));
  for(let i=1;i<=total;i++)add(str(String(offsets[i]).padStart(10,'0')+' 00000 n \n'));
  add(str(`trailer\n<< /Size ${total+1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`));
  const out=new Uint8Array(length);let pos=0;for(const p of parts){out.set(p,pos);pos+=p.length;}return out;
}
function makePDF(template,fields,signCanvas){
  const imgs=[],w=1240,h=1754,margin=88;let cv,ctx,y,num=0;
  const start=()=>{cv=document.createElement('canvas');cv.width=w;cv.height=h;ctx=cv.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.fillStyle='#087f86';ctx.fillRect(0,0,w,11);ctx.font='bold 27px "Malgun Gothic","Noto Sans KR",Arial,sans-serif';ctx.fillText('이우주치과  |  LEEWOOJOO DENTAL CLINIC',margin,76);ctx.fillStyle='#9abec0';ctx.fillRect(margin,103,w-margin*2,2);y=155;};
  const finish=()=>{ctx.fillStyle='#6a8284';ctx.font='17px Arial,sans-serif';ctx.fillText('전자동의서 · '+template.title,margin,h-55);ctx.fillText(String(++num),w-margin-30,h-55);imgs.push(jpegBytes(cv));};
  const fit=(extra)=>{if(y+extra>h-115){const previousFont=ctx.font,previousFill=ctx.fillStyle;finish();start();ctx.font=previousFont;ctx.fillStyle=previousFill;}};
  const line=(text,type='body')=>{
    const isHead=type==='head',isTitle=type==='title';
    const size=isTitle?30:isHead?21:18,height=isTitle?44:isHead?31:24;
    ctx.font=(type==='body'?'':'bold ')+size+'px "Malgun Gothic","Noto Sans KR",Arial,sans-serif';ctx.fillStyle=isTitle?'#087f86':'#253a3e';
    let segment='';
    for(const c of String(text||' ')){const trial=segment+c;if(segment&&ctx.measureText(trial).width>w-margin*2){fit(height);ctx.fillText(segment,margin,y);y+=height;segment=c;}else segment=trial;}
    fit(height);ctx.fillText(segment||' ',margin,y);y+=height;
  };
  start();line(template.title,'title');line('환자: '+fields.patient+'   차트번호: '+fields.chart,'head');if(fields.memo)line('부위·참고: '+fields.memo);y+=8;
  const lines=template.content.split('\n').map(s=>s.trim()).filter(Boolean);
  // Never drop any paragraphs from the user-approved final eight forms.
  for(const text of lines){const heading=/^\d+\.\s|^근관치료란|^예상 가능한|^치료 중|^치료의 한계/.test(text);if(heading)y+=9;line(text,heading?'head':'body');}
  // Keep patient signature on the consent page whenever the source fits A4.
  // Only move to an extra page if the source text is too long for a legible signature.
  if(y+158>h-80){finish();start();}
  y+=4;line('환자 서명: '+fields.patient+' / '+fields.signer+' / 차트: '+fields.chart);
  line('설명 의료진: '+(fields.staff||'진료기록 참조')+' / 서명일시: '+fields.when);
  if(fields.rrn)line('주민등록번호: '+fields.rrn);
  if(y+93>h-80){finish();start();}
  ctx.strokeStyle='#97b8ba';ctx.lineWidth=2;ctx.strokeRect(margin,y,w-margin*2,86);
  ctx.drawImage(signCanvas,margin+9,y+5,w-margin*2-18,74);y+=93;
  finish();return pdfImages(imgs);
}
function boot(){
  if(document.getElementById('ljwConsentLaunchV24'))return;
  const style=document.createElement('style');style.id='ljwConsentCssV24';
  style.textContent=`
#ljwConsentLaunchV24{position:fixed;right:20px;bottom:19px;z-index:9900;background:#087f86;color:#fff;padding:13px 19px;font:bold 18px sans-serif;border:2px solid white;border-radius:13px;cursor:pointer}
#ljwConsentModalV24{display:none;position:fixed;inset:0;z-index:35000;align-items:center;justify-content:center;background:#14292dcc;padding:10px;font-family:"Malgun Gothic","Noto Sans KR",sans-serif}
#ljwConsentModalV24.open{display:flex}
#ljwConsentBoxV24{width:min(1180px,99vw);height:min(890px,97vh);display:flex;flex-direction:column;background:#fff;border-radius:15px;overflow:hidden}
#ljwConsentBoxV24 header{background:#087f86;color:#fff;padding:12px 17px;display:flex;justify-content:space-between;align-items:center;font-size:21px;font-weight:bold}
#ljwConsentAreaV24{display:grid;grid-template-columns:1.1fr .9fr;min-height:0;flex:1;gap:11px;padding:12px}
#ljwConsentTextV24{overflow:auto;white-space:pre-wrap;word-break:keep-all;overflow-wrap:break-word;border:1px solid #b5cccc;border-radius:8px;padding:17px;font:15px/1.7 "Malgun Gothic",sans-serif}
#ljwConsentControlsV24{overflow:auto;display:flex;flex-direction:column;gap:9px;color:#274c50;font-size:14px}
#ljwConsentControlsV24 input:not([type=checkbox]),#ljwConsentControlsV24 select{width:100%;min-height:42px;border:1px solid #a7c1c3;border-radius:7px;padding:7px;box-sizing:border-box;font-size:16px;background:#fff;color:#25373a}
#ljwConsentControlsV24 label{font-weight:bold;display:block}
.ljwcons-two{display:grid;grid-template-columns:1fr 1fr;gap:9px}
#ljwSignCanvasV24{height:135px;width:100%;border:2px solid #85b4b7;border-radius:9px;box-sizing:border-box;touch-action:none}
#ljwConsentBoxV24 button{padding:9px 13px;border-radius:8px;border:1px solid #9dbcbf;cursor:pointer;font-size:15px;font-weight:bold}
#ljwConsentSaveV24{background:#087f86;color:#fff;flex:1}
#ljwConsentMessageV24{font-size:13px;min-height:25px;font-weight:bold;color:#087f86}
@media(max-width:820px){#ljwConsentAreaV24{display:flex;flex-direction:column}#ljwConsentTextV24{max-height:29vh;min-height:22vh}#ljwConsentControlsV24{flex:1}}
@media print{#ljwConsentLaunchV24,#ljwConsentModalV24{display:none!important}}`;
  document.head.appendChild(style);
  const launch=document.createElement('button');launch.type='button';launch.id='ljwConsentLaunchV24';launch.textContent='동의서 · 서명 PDF';document.body.appendChild(launch);
  const modal=document.createElement('div');modal.id='ljwConsentModalV24';modal.innerHTML=`
    <div id="ljwConsentBoxV24"><header><span>이우주치과 전자동의서</span><button id="ljwConsentCloseV24" type="button">닫기</button></header>
    <div id="ljwConsentAreaV24">
    <div id="ljwConsentTextV24" tabindex="0"></div>
    <div id="ljwConsentControlsV24">
    <label>동의서 종류<select id="ljwConsentChoiceV24">${templates.map(d=>`<option value="${escapeHtml(d.id)}">${escapeHtml(d.title)}</option>`).join('')}</select></label>
    <div class="ljwcons-two"><label>환자 성명<input id="ljwConsentPatientV24" autocomplete="off"/></label><label>차트번호<input id="ljwConsentChartV24" autocomplete="off"/></label></div>
    <label>주민등록번호 (필요 시 PDF에만 기재)<input id="ljwConsentResidentV24" inputmode="numeric" autocomplete="off" placeholder="숫자 13자리" maxlength="14"/></label>
    <div class="ljwcons-two"><label>설명 의료진<input id="ljwConsentStaffV24" autocomplete="off"/></label><label>서명 주체<select id="ljwConsentSignerV24"><option value="환자">환자</option><option value="법정대리인">법정대리인</option></select></label></div>
    <label>치료 부위·메모(선택)<input id="ljwConsentMemoV24" autocomplete="off"/></label>
    <label style="background:#eaf5f4;border-radius:8px;padding:9px"><input id="ljwConsentConfirmV24" type="checkbox"/> 동의서 전체 내용을 확인하고 의료진 설명을 들었으며 질문할 기회가 있었습니다.</label>
    <label>환자/법정대리인 자필 서명 — 이 부분만 펜 사용</label><canvas id="ljwSignCanvasV24" width="900" height="225"></canvas>
    <div style="display:flex;gap:8px"><button id="ljwConsentEraseV24" type="button">서명 지우기</button><button id="ljwConsentSaveV24" type="button">서명 완료 · PDF 저장</button></div>
    <div role="status" id="ljwConsentMessageV24">동의서 내용을 확인하고 서명해 주세요.</div>
    <small>기존 동의서의 문구를 전자화한 개발용 버전입니다. 실사용 전 원장님의 내용·레이아웃 검수가 필요합니다.</small>
    </div></div></div>`;
  document.body.appendChild(modal);
  const id=x=>document.getElementById(x),cv=id('ljwSignCanvasV24'),ctx=cv.getContext('2d');
  ctx.strokeStyle='#24445f';ctx.lineWidth=4;ctx.lineJoin='round';ctx.lineCap='round';
  const message=(m,err)=>{id('ljwConsentMessageV24').textContent=m;id('ljwConsentMessageV24').style.color=err?'#aa2828':'#087f86';};
  const clear=()=>{ctx.clearRect(0,0,cv.width,cv.height);signed=false;pointer=null;};
  const select=()=>{const d=templates.find(t=>t.id===id('ljwConsentChoiceV24').value)||templates[0];id('ljwConsentTextV24').textContent=d.content;id('ljwConsentTextV24').scrollTop=0;id('ljwConsentConfirmV24').checked=false;clear();};
  const xy=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*cv.width,(e.clientY-r.top)/r.height*cv.height];};
  cv.addEventListener('pointerdown',e=>{e.preventDefault();pointer=e.pointerId;cv.setPointerCapture?.(e.pointerId);const p=xy(e);ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(p[0]+.2,p[1]+.2);ctx.stroke();signed=true;});
  cv.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;e.preventDefault();ctx.lineTo(...xy(e));ctx.stroke();});
  cv.addEventListener('pointerup',e=>{if(pointer===e.pointerId)pointer=null;});cv.addEventListener('pointercancel',e=>{if(pointer===e.pointerId)pointer=null;});
  id('ljwConsentEraseV24').onclick=()=>{clear();message('서명을 지웠습니다.');};
  id('ljwConsentChoiceV24').onchange=select;
  launch.onclick=()=>{id('ljwConsentPatientV24').value=getPatient(['chartPatientName','chartName','patientName','pname']);id('ljwConsentChartV24').value=getPatient(['chartNumber','chartChartNumber','patientChartNumber']);id('ljwConsentResidentV24').value='';select();modal.classList.add('open');};
  id('ljwConsentCloseV24').onclick=()=>modal.classList.remove('open');
  modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('open');});
  id('ljwConsentSaveV24').onclick=async()=>{
    if(busy)return;
    const patient=id('ljwConsentPatientV24').value.trim(),chart=id('ljwConsentChartV24').value.trim();
    if(!patient||!chart)return message('환자 성명과 차트번호를 입력해 주세요.',true);
    if(!id('ljwConsentConfirmV24').checked)return message('문서 내용 확인 체크가 필요합니다.',true);
    if(!signed)return message('환자/법정대리인 서명을 받아 주세요.',true);
    const rrn=id('ljwConsentResidentV24').value.replace(/\D/g,'');
    if(rrn&&rrn.length!==13)return message('주민등록번호는 숫자 13자리로 입력해 주세요.',true);
    const d=templates.find(t=>t.id===id('ljwConsentChoiceV24').value),fields={patient,chart,rrn,staff:id('ljwConsentStaffV24').value.trim(),signer:id('ljwConsentSignerV24').value,memo:id('ljwConsentMemoV24').value.trim(),when:new Date().toLocaleString('ko-KR',{hour12:false})};
    busy=true;id('ljwConsentSaveV24').disabled=true;message('PDF를 생성하고 있습니다...');
    try{
      const result=makePDF(d,fields,cv),name=[safe(patient,'환자'),safe(chart,'차트'),today(),safe(d.title,'동의서')].join('_')+'.pdf';
      let savedToPatientFolder=false;
      if(window.ClinicAndroid?.savePatientFile){const response=JSON.parse(window.ClinicAndroid.savePatientFile(asBase64(result),name,'application/pdf',patient,chart));if(!response.ok)throw new Error(response.message||'저장 실패');savedToPatientFolder=true;message('환자 폴더에 PDF 저장 완료: '+name);}
      else{const blob=new Blob([result],{type:'application/pdf'}),link=document.createElement('a'),url=URL.createObjectURL(blob);link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);message('시험용 PDF 파일 다운로드 완료');}
      if(savedToPatientFolder)document.dispatchEvent(new CustomEvent('LJW_CONSENT_SAVED_FINAL8',{detail:{chart,patient,documentId:d.id,name,version:window.__LJW_CONSENT_FINAL8_SOURCE_SHA256__}}));
    }catch(e){message('PDF 저장 실패: '+(e.message||'알 수 없는 오류'),true);}
    finally{busy=false;id('ljwConsentSaveV24').disabled=false;}
  };
  select();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
