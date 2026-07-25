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
})();
