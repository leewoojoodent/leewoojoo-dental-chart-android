import {test,expect} from '@playwright/test';
import path from 'node:path';

const assets=path.resolve('app/src/main/assets');
async function setup(page){
  await page.goto('about:blank');
  await page.setContent('<!doctype html><html><head></head><body><iframe id="chartFrame"></iframe><iframe id="estimateFrame"></iframe></body></html>');
  await page.evaluate(()=>{
    const chart=document.getElementById('chartFrame').contentDocument;
    chart.open();chart.write('<!doctype html><html><body><input id="chartPatientName" value="가상환자"><input id="chartChartNumber" value="TEST0001"></body></html>');chart.close();
    const estimate=document.getElementById('estimateFrame').contentDocument;
    estimate.open();estimate.write('<!doctype html><html><body><button class="treatmentConfirmBtn">치료결정 확인</button><div id="confirmOutputModal"></div></body></html>');estimate.close();
    window.ClinicAndroid={savePatientFile:(base64,filename,mime,patient,chartNo)=>{
      window.__consentSave={base64,filename,mime,patient,chartNo};return JSON.stringify({ok:true});
    }};
  });
  await page.addScriptTag({path:path.join(assets,'clinic_consent_final8_text.js')});
  await page.addScriptTag({path:path.join(assets,'clinic_consent_final8_ui.js')});
  await page.addScriptTag({path:path.join(assets,'clinic_consent_final8_plan.js')});
}
test('latest 8 forms replace the nine-form list and preserve approved wording',async({page})=>{
  await setup(page);
  const docs=await page.evaluate(()=>window.__LJW_CONSENT_TEMPLATES_V24__.map(d=>({id:d.id,title:d.title,body:d.content,hash:d.sourceSha256})));
  expect(docs).toHaveLength(8);
  expect(docs.map(d=>d.id)).toEqual(['form01','form02','form03','form04','form05','form06','form07','form08']);
  for(let i=0;i<8;i++)expect(docs[i].hash).toBe('0249febcf901a83226c8cad99d96f358c966b57ac49bc622b2ac1b33d1816d05');
  expect(docs[1].body).toContain('50%');
  expect(docs[1].body).toContain('10%');
  expect(docs[5].body).toContain('File Separation');
  expect(docs[7].title).toBe('골다공증 투여환자 수술 동의서');
  expect(docs[7].body).toContain('MRONJ');
  await page.locator('#ljwConsentLaunchV24').click();
  await expect(page.locator('#ljwConsentChoiceV24 option')).toHaveCount(8);
});

test('confirmed implant plan recommends implant consent and postoperative instructions',async({page})=>{
  await setup(page);
  await page.evaluate(()=>window.__LJW_FINAL8_TEST__.applyPlan(['#36 임플란트 식립']));
  await expect(page.locator('#ljwFinal8PlanButtons button')).toHaveCount(2);
  await expect(page.locator('#ljwFinal8PlanButtons')).toContainText('임플란트 수술 동의서');
  await expect(page.locator('#ljwFinal8PlanButtons')).toContainText('수술 후 주의사항');
  await page.locator('#ljwFinal8PlanButtons button[data-consent-id="form04"]').click();
  await expect(page.locator('#ljwConsentModalV24')).toHaveClass(/open/);
  await expect(page.locator('#ljwConsentChoiceV24')).toHaveValue('form04');
});

test('ortho/endo/osteoporosis remain separate indications',async({page})=>{
  await setup(page);
  const cases=await page.evaluate(()=>{
    const detect=window.__LJW_FINAL8_TEST__.detect;
    return {
      adult:detect(['교정 치료']),
      child:detect(['소아 1차 교정']),
      endo:detect(['#14 신경치료']),
      osteoporosis:detect(['임플란트 식립','골다공증 약 투여']),
      implantOnly:detect(['임플란트 식립'])
    };
  });
  expect(cases.adult).toContain('form02');
  expect(cases.child).toContain('form07');
  expect(cases.endo).toEqual(['form06']);
  expect(cases.osteoporosis).toContain('form08');
  expect(cases.implantOnly).not.toContain('form08');
});

test('signature PDF saves only with validated input and native save succeeds',async({page})=>{
  await setup(page);
  await page.evaluate(()=>window.__LJW_FINAL8_TEST__.applyPlan(['#14 신경치료']));
  await page.locator('#ljwFinal8PlanButtons button[data-consent-id="form06"]').click();
  await page.locator('#ljwConsentSaveV24').click();
  await expect(page.locator('#ljwConsentMessageV24')).toContainText('확인');
  await page.locator('#ljwConsentConfirmV24').check();
  await page.locator('#ljwConsentSaveV24').click();
  await expect(page.locator('#ljwConsentMessageV24')).toContainText('서명');
  await page.locator('#ljwConsentResidentV24').fill('123');
  const box=await page.locator('#ljwSignCanvasV24').boundingBox();
  await page.mouse.move(box.x+20,box.y+20);await page.mouse.down();await page.mouse.move(box.x+90,box.y+70,{steps:4});await page.mouse.up();
  await page.locator('#ljwConsentSaveV24').click();
  await expect(page.locator('#ljwConsentMessageV24')).toContainText('13자리');
  await page.locator('#ljwConsentResidentV24').fill('9001011234567');
  await page.locator('#ljwConsentSaveV24').click();
  await expect(page.locator('#ljwConsentMessageV24')).toContainText('저장 완료',{timeout:30000});
  await expect(page.locator('#ljwFinal8PlanButtons')).toContainText('완료');
  const result=await page.evaluate(()=>{
    const {base64,filename,mime,patient,chartNo}=window.__consentSave;
    const bytes=atob(base64);
    return {filename,mime,patient,chartNo,header:bytes.slice(0,8),len:bytes.length};
  });
  expect(result.header).toContain('%PDF-1.4');
  expect(result.len).toBeGreaterThan(15000);
  expect(result.patient).toBe('가상환자');
  expect(result.chartNo).toBe('TEST0001');
});

test('different patient cannot see previous patient consent buttons',async({page})=>{
  await setup(page);
  await page.evaluate(()=>window.__LJW_FINAL8_TEST__.applyPlan(['교정 치료']));
  await expect(page.locator('#ljwFinal8PlanPanel')).toBeVisible();
  await page.frameLocator('#chartFrame').locator('#chartPatientName').fill('다른가상환자');
  await expect(page.locator('#ljwFinal8PlanPanel')).toBeHidden();
});
