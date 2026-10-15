import {test,expect} from '@playwright/test';
import path from 'node:path';
import fs from 'node:fs';
const assets=path.resolve('app/src/main/assets');
async function ready(page){
  await page.goto('about:blank');
  await page.setContent('<!doctype html><html><head></head><body></body></html>');
  await page.evaluate(()=>{window.ClinicAndroid={savePatientFile:(base64,fileName,mime,patient,chart)=>{
    window.__lastConsentQA={base64,fileName,mime,patient,chart};
    return JSON.stringify({ok:true,message:'Saved'});
  }}});
  await page.addScriptTag({path:path.join(assets,'clinic_consent_templates_v24.js')});
  await page.addScriptTag({path:path.join(assets,'clinic_patch_v24_consents.js')});
}
test('8 existing consent forms open and switching resets review',async({page})=>{
  await ready(page);
  await page.locator('#ljwConsentLaunchV24').click();
  await expect(page.locator('#ljwConsentChoiceV24 option')).toHaveCount(8);
  await expect(page.locator('#ljwConsentTextV24')).toContainText('교정');
  await page.locator('#ljwConsentConfirmV24').check();
  await page.locator('#ljwConsentChoiceV24').selectOption('implant');
  await expect(page.locator('#ljwConsentTextV24')).toContainText('임플란트');
  await expect(page.locator('#ljwConsentConfirmV24')).not.toBeChecked();
});
test('consent cannot save without patient/chart, review checkbox, signature',async({page})=>{
  await ready(page);
  await page.locator('#ljwConsentLaunchV24').click();
  await page.locator('#ljwConsentSaveV24').click();
  await expect(page.locator('#ljwConsentMessageV24')).toContainText('차트번호');
  await page.locator('#ljwConsentPatientV24').fill('가상환자');
  await page.locator('#ljwConsentChartV24').fill('TEST001');
  await page.locator('#ljwConsentSaveV24').click();
  await expect(page.locator('#ljwConsentMessageV24')).toContainText('확인');
  await page.locator('#ljwConsentConfirmV24').check();
  await page.locator('#ljwConsentSaveV24').click();
  await expect(page.locator('#ljwConsentMessageV24')).toContainText('서명');
});
test('handwritten consent exports valid multipage PDF through native patient folder',async({page})=>{
  await ready(page);
  await page.locator('#ljwConsentLaunchV24').click();
  await page.locator('#ljwConsentChoiceV24').selectOption('orthodontic');
  await page.locator('#ljwConsentPatientV24').fill('가상환자');
  await page.locator('#ljwConsentChartV24').fill('TEST001');
  await page.locator('#ljwConsentStaffV24').fill('시험의료진');
  await page.locator('#ljwConsentConfirmV24').check();
  const canvas=page.locator('#ljwSignCanvasV24'),box=await canvas.boundingBox();
  await page.mouse.move(box.x+50,box.y+50);await page.mouse.down();await page.mouse.move(box.x+180,box.y+100,{steps:6});await page.mouse.up();
  await page.locator('#ljwConsentSaveV24').click();
  await expect(page.locator('#ljwConsentMessageV24')).toContainText('저장 완료',{timeout:30000});
  const outcome=await page.evaluate(()=>{const r=window.__lastConsentQA;const bytes=atob(r.base64);return{filename:r.fileName,mime:r.mime,patient:r.patient,chart:r.chart,pdfHeader:bytes.slice(0,8),bytes:bytes.length,hasEnd:bytes.slice(-80).includes('%%EOF'),pageCount:(bytes.match(/\/Type \/Page\b/g)||[]).length};});
  expect(outcome.pdfHeader).toContain('%PDF-1.4');
  expect(outcome.mime).toBe('application/pdf');
  expect(outcome.patient).toBe('가상환자');
  expect(outcome.chart).toBe('TEST001');
  expect(outcome.filename).toContain('교정');
  expect(outcome.bytes).toBeGreaterThan(30000);
  expect(outcome.pageCount).toBeGreaterThanOrEqual(2);
  expect(outcome.hasEnd).toBe(true);
  const encoded=await page.evaluate(()=>window.__lastConsentQA.base64);
  fs.mkdirSync('test-results',{recursive:true});
  fs.writeFileSync('test-results/consent-smoke.pdf',Buffer.from(encoded,'base64'));
});
