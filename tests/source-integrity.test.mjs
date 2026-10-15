import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const assets = path.resolve('app/src/main/assets');
const app = path.resolve('app/src/main/java/kr/co/leewoojoodental/chart/MainActivity.java');
const shortcuts = path.join(assets, 'clinic_patch_v15_shortcuts.js');

test('all shipped JavaScript patches parse successfully', () => {
  const files = fs.readdirSync(assets).filter(file => /^clinic_patch.*\.js$/.test(file));
  assert.ok(files.length >= 20, 'Expected chart patch assets are missing');
  for (const file of files) {
    const source = fs.readFileSync(path.join(assets, file), 'utf8');
    assert.doesNotThrow(() => new vm.Script(source, {filename: file}), file + ' syntax');
  }
});

test('Android entry points and clinic source remain present', () => {
  assert.ok(fs.statSync(path.join(assets, 'clinic_app.html')).size > 100_000);
  const java = fs.readFileSync(app, 'utf8');
  assert.match(java, /ClinicAndroid/);
  assert.match(java, /savePatientRecord/);
  assert.match(java, /loadClinicApp/);
});

test('shortcut UI retains 16 FDI teeth in each arch and primary categories', () => {
  const source = fs.readFileSync(shortcuts, 'utf8');
  assert.match(source, /\['18','17','16','15','14','13','12','11','21','22','23','24','25','26','27','28'\]/);
  assert.match(source, /\['48','47','46','45','44','43','42','41','31','32','33','34','35','36','37','38'\]/);
  for (const id of ['common', 'restorative', 'periodontal', 'implant']) {
    assert.ok(source.includes("id:'" + id + "'"), 'Missing tab: ' + id);
  }
  assert.match(source, /ljwTypedRecordData/);
});
