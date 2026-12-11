(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V0_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V0_BOOTED__=true;
const APP_EXTENSION='.lwjchart';
const APP_MIME='application/vnd.leewoojoodental.chart';
const safePart=value=>String(value||'').trim().replace(/[\\/:*?"<>|]+/g,'_')||'환자';
const parseTag=(doc,selector,fallback)=>{try{return JSON.parse(doc.querySelector(selector)?.textContent||'');}catch(_){return fallback;}};
const blobToBase64=blob=>new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result||'').split(',').pop()||'');reader.onerror=()=>reject(reader.error||new Error('파일 변환 실패'));reader.readAsDataURL(blob);});
function buildAppChartHtml(standaloneHtml,explicitName,explicitChart){
  const parsed=new DOMParser().parseFromString(standaloneHtml,'text/html');
  const data=parseTag(parsed,'#embeddedChartData',{})||{};
  const meta={...(data.meta||{})};
  if(explicitName)meta.patientName=explicitName;
  if(explicitChart)meta.chartNumber=explicitChart;
  const savedMobile=parsed.querySelector('#ljwMobileNumberV25');
  meta.mobileNumber=String(savedMobile?.getAttribute('value')||savedMobile?.value||meta.mobileNumber||'').replace(/[^0-9-]/g,'').slice(0,14);
  const savedHome=parsed.querySelector('#ljwHomeNumberV27');
  meta.homePhone=String(savedHome?.getAttribute('value')||savedHome?.value||meta.homePhone||'').replace(/[^0-9-]/g,'').slice(0,14);
  const savedWork=parsed.querySelector('#ljwWorkNumberV28');
  meta.workPhone=String(savedWork?.getAttribute('value')||savedWork?.value||meta.workPhone||'').replace(/[^0-9-]/g,'').slice(0,14);
  const checkedIndices=[...parsed.querySelectorAll('.choice,.check-option')].map((el,index)=>el.classList.contains('checked')?index:-1).filter(index=>index>=0);
  const signatureStrokes=parseTag(parsed,'#ljwSignatureData',data.signatureStrokes||[])||[];
  const referralDetails=parseTag(parsed,'#ljwReferralData',data.referralDetails||{})||{};
  const extraRecordPages=parseTag(parsed,'#ljwExtraRecordData',data.extraRecordPages||{})||{};
  const typedRecords=parseTag(parsed,'#ljwTypedRecordData',data.typedRecords||{})||{};
  const surveyDetails=parseTag(parsed,'#ljwSurveyDetailData',data.surveyDetails||{})||{};
  const fieldInkData=parseTag(parsed,'#ljwFieldInkData',data.fieldInkData||{})||{};
  const surveyV16=parseTag(parsed,'#ljwSurveyV16Data',data.surveyV16||{})||{};
  const chartState={
    meta,
    strokes:data.strokes||{},
    checkedIndices,
    treatmentPlan:data.treatmentPlan||{},
    signatureStrokes:Array.isArray(signatureStrokes)?signatureStrokes:[],
    referralDetails:{intro:String(referralDetails.intro||''),ad:String(referralDetails.ad||meta.referralAd||''),other:String(referralDetails.other||'')},
    extraRecordPages,
    typedRecords,
    surveyDetails,
    fieldInkData,
    surveyV16
  };
  const chartReturnPayload={source:'leewoojoo-electronic-chart',version:13,patientName:meta.patientName||'',residentNumber:meta.residentNumber||'',address:meta.address||'',visitDate:meta.visitDate||'',chartNumber:meta.chartNumber||'',chartState,transferredAt:new Date().toISOString()};
  const clone=document.documentElement.cloneNode(true);
  clone.querySelectorAll('iframe').forEach(frame=>frame.removeAttribute('src'));
  const stateTag=clone.querySelector('#integratedState');
  if(!stateTag)throw new Error('앱 전용 차트 저장 위치를 찾지 못했습니다.');
  stateTag.textContent=JSON.stringify({chartReturnPayload,estimateData:null,savedAt:new Date().toISOString()}).replace(/</g,'\\u003C');
  return '<!doctype html>\n'+clone.outerHTML;
}
async function saveChart(event,d){
  event.stopImmediatePropagation();event.preventDefault?.();
  try{
    const standaloneHtml=await d.blob.text();
    const appHtml=buildAppChartHtml(standaloneHtml,d.patientName,d.chartNumber);
    const name=safePart(d.patientName||'환자'),chart=safePart(d.chartNumber||'차트번호');
    const fileName=`${name}_${chart}${APP_EXTENSION}`;
    if(!(window.ClinicAndroid&&typeof window.ClinicAndroid.savePatientRecord==='function'))throw new Error('최신 APK의 앱 전용 저장 기능이 필요합니다.');
    const b64=await blobToBase64(new Blob([appHtml],{type:APP_MIME}));
    const resultText=window.ClinicAndroid.savePatientRecord(b64,fileName,APP_MIME,name,chart);
    let result={};try{result=JSON.parse(resultText||'{}');}catch(_){result={ok:false,message:resultText||'저장 실패'};}
    if(!result.ok){if(result.needsFolder)window.ClinicAndroid.choosePatientFolder();throw new Error(result.message||'앱 전용 차트를 저장하지 못했습니다.');}
    try{event.source?.postMessage({type:'LJW_NATIVE_SAVE_DONE',requestId:d.requestId||'',result},'*');}catch(_){}
    try{window.ClinicAndroid.showToast(result.message||'앱 전용 차트를 저장했습니다.');}catch(_){}
  }catch(err){
    const result={ok:false,message:err?.message||'앱 전용 차트 저장 실패'};
    try{event.source?.postMessage({type:'LJW_NATIVE_SAVE_DONE',requestId:d.requestId||'',result},'*');}catch(_){}
    alert(result.message);
  }
}
EventTarget.prototype.addEventListener.call(window,'message',event=>{
  const d=event.data||{};
  if(d.type==='LJW_DOWNLOAD_BLOB'&&d.blob&&/_진료차트\.html$/i.test(String(d.fileName||'')))void saveChart(event,d);
},true);
})();
