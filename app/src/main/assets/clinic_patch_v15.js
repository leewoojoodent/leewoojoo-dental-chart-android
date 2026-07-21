(()=>{
'use strict';
if(window.__LJW_CLINIC_PATCH_V15_LOADER_BOOTED__)return;
window.__LJW_CLINIC_PATCH_V15_LOADER_BOOTED__=true;
['clinic_patch_v15_style.js','clinic_patch_v15_core.js','clinic_patch_v15_ui.js','clinic_patch_v15_shortcuts.js'].forEach((src,index)=>{const script=document.createElement('script');script.id='ljwClinicPatchV15Part'+index;script.src=src;document.head.appendChild(script);});
})();
