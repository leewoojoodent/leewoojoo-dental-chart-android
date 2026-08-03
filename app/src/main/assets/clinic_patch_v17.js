(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V17_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V17_BOOTED__=true;
{
  const script=document.createElement('script');
  script.id='ljwClinicPatchV17Records';
  script.src='clinic_patch_v17_records.js';
  document.head.appendChild(script);
}
setTimeout(()=>{
  if(document.getElementById('ljwClinicPatchV19StayRecordsLoader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV19StayRecordsLoader';
  script.src='clinic_patch_v19_stay_records.js';
  document.head.appendChild(script);
},520);
setTimeout(()=>{
  if(document.getElementById('ljwClinicPatchV21ChartBlanksLoader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV21ChartBlanksLoader';
  script.src='clinic_patch_v21_chart_blanks.js';
  document.head.appendChild(script);
},980);
setTimeout(()=>{
  if(document.getElementById('ljwClinicPatchV22InitialChartLoader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV22InitialChartLoader';
  script.src='clinic_patch_v22_initial_chart.js';
  document.head.appendChild(script);
},1320);
setTimeout(()=>{
  if(document.getElementById('ljwClinicPatchV23ResidentDigitsLoader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV23ResidentDigitsLoader';
  script.src='clinic_patch_v23_resident_digits.js';
  document.head.appendChild(script);
},1680);
})();
