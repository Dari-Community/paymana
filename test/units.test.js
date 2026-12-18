const test = require('node:test');
const assert = require('node:assert/strict');
const { CATS, PRESETS, toNum, factor, convertAll } = require('../units.js');

const close = (a, b, msg) => assert.ok(Math.abs(a - b) <= Math.abs(b) * 1e-9 + 1e-12, `${msg}: ${a} != ${b}`);
const f = (cat, id) => CATS[cat].units.find(u => u[0] === id)[1];

test('toNum reads Persian, Arabic and Latin digits', () => {
  assert.equal(toNum('۱۲٫۵'), 12.5);
  assert.equal(toNum('٣٤'), 34);
  assert.equal(toNum('1,250'), 1250);
  assert.equal(toNum('۱٬۰۰۰'), 1000);
  assert.equal(toNum(' 7 '), 7);
});

test('toNum rejects empty, zero, negative and junk', () => {
  for (const v of [null, undefined, '', '0', '-3', 'abc', 'NaN']) assert.equal(toNum(v), 0, String(v));
});

test('weight chain (Kabul) holds together', () => {
  close(f('weight', 'misqal'), 24 * f('weight', 'nakhud'), '1 misqal = 24 nakhud');
  close(f('weight', 'pao'), 4 * f('weight', 'khurd'), '1 pao = 4 khurd');
  close(f('weight', 'charak'), 4 * f('weight', 'pao'), '1 charak = 4 pao');
  close(f('weight', 'seer'), 4 * f('weight', 'charak'), '1 seer = 4 charak');
  close(f('weight', 'kharwar'), 80 * f('weight', 'seer'), '1 kharwar = 80 seer');
});

test('land chain holds together', () => {
  close(f('area', 'biswa'), 20 * f('area', 'biswasa'), '1 biswa = 20 biswasa');
  close(f('area', 'jerib'), 20 * f('area', 'biswa'), '1 jerib = 20 biswa');
  close(f('area', 'jerib') * 5, f('area', 'ha'), '5 jerib = 1 hectare');
});

test('length chain holds together', () => {
  close(16 * f('length', 'girah'), f('length', 'gaz'), '1 gaz = 16 girah');
});

test('convertAll converts both ways', () => {
  const r = convertAll('weight', '2', 'seer');
  close(r.find(x => x.id === 'kg').value, 14.1312, '2 seer in kg');
  const back = convertAll('weight', '14.1312', 'kg');
  close(back.find(x => x.id === 'seer').value, 2, '14.1312 kg in seer');
  close(convertAll('area', '1', 'ha').find(x => x.id === 'jerib').value, 5, '1 ha in jerib');
});

test('convertAll returns nothing for an empty value', () => {
  assert.deepEqual(convertAll('weight', '', 'kg'), []);
});

test('user values override only traditional units', () => {
  close(factor('weight', 'seer', { seer: '8' }), 8, 'custom seer');
  close(factor('weight', 'kg', { kg: '2' }), 1, 'kg cannot be overridden');
  close(factor('weight', 'seer', { seer: 'abc' }), f('weight', 'seer'), 'bad input keeps default');
});

test('every preset names real traditional units with positive values', () => {
  for (const [name, p] of Object.entries(PRESETS)) {
    for (const [cat, units] of Object.entries(p.values || {})) {
      assert.ok(CATS[cat], `${name}: unknown category ${cat}`);
      for (const [id, v] of Object.entries(units)) {
        const u = CATS[cat].units.find(x => x[0] === id);
        assert.ok(u && u[2] === 't', `${name}: ${id} is not a traditional unit`);
        assert.ok(typeof v === 'number' && v > 0, `${name}: ${id} must be a positive number`);
      }
    }
  }
});

test('Balkh preset: kharwar is 80 Mazar seers', () => {
  const w = PRESETS.balkh.values.weight;
  close(w.kharwar, 80 * w.seer, 'Balkh kharwar');
  close(convertAll('weight', '1', 'seer', { seer: String(w.seer) }).find(x => x.id === 'kg').value, 14, '1 Mazar seer in kg');
});
