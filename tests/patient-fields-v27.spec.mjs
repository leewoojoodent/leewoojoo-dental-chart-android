import {test,expect} from '@playwright/test';
import path from 'node:path';

const v27=path.resolve('app/src/main/assets/clinic_patch_v27_patient_fields.js');
async function setup(page){
  await page.goto('about:blank');
  await page.setContent('<!doctype html><html><head></head><body><iframe id="chartFrame"></iframe></body></html>');
  await page.evaluate(()=>{
    window.__calls=[];
    window.ClinicAndroid={openNativePatientInput:(type,value)=>window.__calls.push({type,value})};
    const frame=document.getElementById('chartFrame');
    const d=frame.contentDocument;
    const boxes=Array.from({length:14},(_,i)=>'<span class="'+(i===6?'dash':'')+'">'+(i===6?'-':'')+'</span>').join('');
    d.open();
    d.write('<!doctype html><html><head><style>.page{position:relative;padding:10px}.patient-grid{display:grid;grid-template-columns:90px 300px 30px 80px 200px;grid-template-rows:repeat(6,48px)}.patient-grid>div{border:1px solid #ddd}.res-box{position:relative;grid-column:2;grid-row:2}.resident{display:flex;height:100%;align-items:center}.resident>span{flex:1}.ljw-main-keyboard-button{position:absolute;top:0;right:0}.blank{position:relative}</style></head><body>'+
      '<section class="page" data-page="1"><div class="patient-grid">'+
      '<div class="lab" style="grid-column:1;grid-row:2;">주민번호</div>'+
      '<div class="blank res-box" style="grid-column:2;grid-row:2;"><div class="resident">'+boxes+'</div><input id="chartResidentNumber" placeholder="000000-0000000" value=""></div>'+
      '<div class="rlabel" style="grid-column:4;grid-row:4;">휴대폰</div>'+
      '<div class="blank endcol" style="grid-column:5;grid-row:4;"><input id="ljwMobileNumberV25" value=""></div>'+
      '<div class="rlabel" style="grid-column:4;grid-row:5;">직장</div>'+
      '<div class="blank endcol" style="grid-column:5;grid-row:5;"></div>'+
      '<div class="rlabel" style="grid-column:4;grid-row:6;">H · P</div>'+
      '<div class="blank endcol" style="grid-column:5;grid-row:6;"></div>'+
      '</div><div id="ljwResidentHitV23"></div><div id="ljwPhoneHitV26"></div></section>'+
      '<button id="newChart">새 차트</button><input id="chartPatientName" value="가상환자">'+
      '<script id="embeddedChartData" type="application/json">{"meta":{}}</script>'+
      '</body></html>');
    d.close();
    const doc=frame.contentDocument;
    const button=doc.createElement('button');button.className='ljw-main-keyboard-button';button.dataset.for='chartResidentNumber';button.textContent='⌨';
    doc.querySelector('.res-box').appendChild(button);
    frame.contentWindow.__LJW_CHART_V25_PATIENT_CONTACTS_INSTALLED__=true;
    // Emulate the existing V23/V25 callbacks without using any real patient data.
    frame.contentWindow.addEventListener('message',e=>{
      if(e.data?.type!=='LJW_NATIVE_PATIENT_INPUT_RESULT')return;
      if(e.data.fieldType==='resident'){
        const d=String(e.data.value||'').replace(/\D/g,'');
        const el=doc.getElementById('chartResidentNumber');
        el.value=d.slice(0,6)+'-'+d.slice(6);
        el.dataset.ljwResidentValue=el.value;
        el.dispatchEvent(new Event('input',{bubbles:true}));
      }else if(e.data.fieldType==='phone'){
        const value=String(e.data.value||'').replace(/\D/g,'');
        const el=doc.getElementById('ljwMobileNumberV25');
        el.value=value.slice(0,3)+'-'+value.slice(3,7)+'-'+value.slice(7);
        el.setAttribute('value',el.value);
      }
    });

  });
  await page.addScriptTag({path:v27});
  const frame=page.frameLocator('#chartFrame');
  await expect(frame.locator('#ljwHomeNumberV27')).toHaveCount(1);
  await expect(frame.locator('#ljwWorkNumberV28')).toHaveCount(1);
  await expect(frame.locator('#ljwMobileNumberV25')).toHaveCount(1);
  return frame;
}
test('all four patient fields are clickable even after hiding overlapping keyboard icon',async({page})=>{
  const frame=await setup(page);
  await expect(frame.locator('.ljw-main-keyboard-button')).toBeHidden();
  await frame.locator('.res-box').click({position:{x:50,y:20}});
  await frame.locator('.blank.endcol[style*="grid-row:4"]').click({position:{x:40,y:20}});
  await frame.locator('.blank.endcol[style*="grid-row:5"]').click({position:{x:40,y:20}});
  await frame.locator('.blank.endcol[style*="grid-row:6"]').click({position:{x:40,y:20}});
  const calls=await page.evaluate(()=>window.__calls.map(x=>x.type));
  expect(calls).toEqual(['resident','homePhone','workPhone','phone']);
  await expect(frame.locator('.rlabel[style*="grid-row:4"]')).toHaveText('집');
  await expect(frame.locator('.rlabel[style*="grid-row:5"]')).toHaveText('직장');
  await expect(frame.locator('.rlabel[style*="grid-row:6"]')).toContainText('H');
});
test('resident field starts blank and native results show and persist in all three phone rows',async({page})=>{
  const frame=await setup(page);
  await expect(frame.locator('#chartResidentNumber')).toHaveAttribute('placeholder','');
  const digits=frame.locator('.res-box .resident > span');
  await expect(digits.nth(0)).toBeEmpty();
  await expect(digits.nth(6)).toBeHidden();
  for(const [fieldType,value] of [['resident','9901011234567'],['homePhone','0212345678'],['workPhone','0311234567'],['phone','01012345678']]){
    await page.evaluate(([type,value])=>{
      document.getElementById('chartFrame').contentWindow.postMessage({type:'LJW_NATIVE_PATIENT_INPUT_RESULT',fieldType:type,value},'*');
    },[fieldType,value]);
  }
  await expect(frame.locator('#ljwHomeNumberV27')).toHaveValue('02-1234-5678');
  await expect(frame.locator('#ljwWorkNumberV28')).toHaveValue('031-123-4567');
  await expect(frame.locator('#ljwMobileNumberV25')).toHaveValue('010-1234-5678');
  await expect(frame.locator('#ljwMobileNumberV25')).toHaveAttribute('value','010-1234-5678');
  await expect(frame.locator('#ljwHomeNumberV27')).toHaveAttribute('value','02-1234-5678');
  await expect(frame.locator('.res-box .resident > span').nth(0)).toHaveText('9');
});