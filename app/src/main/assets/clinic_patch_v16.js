(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V16_LOADER_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V16_LOADER_BOOTED__=true;
['clinic_patch_v16_input.js','clinic_patch_v16_survey.js','clinic_patch_v16_records.js'].forEach((src,index)=>{
  const script=document.createElement('script');
  script.id='ljwClinicPatchV16Part'+index;
  script.src=src;
  document.head.appendChild(script);
});
})();
