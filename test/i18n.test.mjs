// English mode: every scenario-bank string and item has a translation, and the display translator handles templates + item lists.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const R = new URL("../", import.meta.url).pathname;
const dict = new Map(new Function(fs.readFileSync(R + "js/i18n-en.js", "utf8") + ";return EN_DICT")());
test("every scenario-bank line (5,000 scenarios) and every item has an English translation", () => {
  const src = fs.readFileSync(R + "scenarios.js", "utf8"), body = src.slice(src.indexOf('"use strict";') + 13, src.indexOf("var API"));
  const o = new Function(body + ";return{PLACES,BANK_SC,TP,REACT}")(), strip = s => String(s).replace(/[\s!.،؟?]+$/, "").replace(/\s+/g, " ").trim(), n = s => String(s).replace(/\s+/g, " ").trim();
  const need = [...o.PLACES, ...o.TP.flat(), ...o.REACT];
  o.BANK_SC.forEach(r => { need.push(r[1], r[2], r[3], strip(r[4])); r[5].forEach(x => need.push(...x)); });
  const miss = need.map(n).filter(s => !dict.has(s));
  assert.deepEqual(miss, []);
});
test("the translator: whole strings, {n} templates inside a caption, item lists, digits", () => {
  const store = { fz_lang: "en" };
  globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
  globalThis.EN_DICT = [...dict];
  const I = new Function(fs.readFileSync(R + "js/00-i18n.js", "utf8").replace("I18N.start();", "") + ";return I18N")();
  assert.equal(I.tr("العب"), "Play");
  assert.equal(I.tr("فهد: خطتي — رميت مسطرة وكشاف الجوال عالمشكلة وانحلّت من أول رمية! الحظ معاك اليوم!").includes("You threw Ruler and Phone Flashlight at the problem"), true);
  assert.equal(I.tr("٣ نقاط"), "3 pts");
  assert.equal(/[\u0600-\u06FF]/.test(I.tr("الدلة انكبت على السجادة")), false);
});
