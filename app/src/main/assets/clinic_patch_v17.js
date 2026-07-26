(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V17_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V17_BOOTED__=true;
['clinic_patch_v17_input.js','clinic_patch_v17_records.js'].forEach((src,index)=>{
  const script=document.createElement('script');
  script.id='ljwClinicPatchV17Part'+index;
  script.src=src;
  document.head.appendChild(script);
});
setTimeout(()=>{
  if(document.getElementById('ljwClinicPatchV18HandwritingLoader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV18HandwritingLoader';
  script.src='clinic_patch_v18_handwriting.js';
  document.head.appendChild(script);
},420);
setTimeout(()=>{
  if(document.getElementById('ljwClinicPatchV19StayRecordsLoader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV19StayRecordsLoader';
  script.src='clinic_patch_v19_stay_records.js';
  document.head.appendChild(script);
},760);
setTimeout(()=>{
  if(document.getElementById('ljwClinicPatchV20ModalUnlockLoader'))return;
  const script=document.createElement('script');
  script.id='ljwClinicPatchV20ModalUnlockLoader';
  script.src='clinic_patch_v20_modal_unlock.js';
  document.head.appendChild(script);
},1120);
})();
