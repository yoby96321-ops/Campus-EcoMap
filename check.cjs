'use strict';
// 在專案根目錄執行 node check.cjs。不需要安裝套件。
const assert = require('node:assert/strict');
const {restaurants, storefrontMenus, storefrontMealProfile, estimateMeal, electricityFactor,
       roundTripDistance, modes, factors} = require('./data.js');
assert.equal(restaurants.length, 100);
assert.equal(new Set(restaurants.map(s=>s.id)).size, 100);
assert.equal(Object.keys(storefrontMenus).length, 100);
let originals = 0, checked = 0, trips = 0;
function equal(x,y) {
  assert.ok(Number.isFinite(x) && Math.abs(x-y) < 1e-8, x+' ≠ '+y);
}
for (const shop of restaurants) {
  const menu = storefrontMenus[shop.id];
  const keys = new Set(), lines = new Set(), km = roundTripDistance(shop);
  assert.ok(km>0 && Number.isFinite(km));
  for(const [category,dishes] of menu.categories) {
    for (const dish of dishes) {
      const key = [category,dish.name,dish.variant,dish.price].join('|');
      assert.ok(!keys.has(key),key);
      keys.add(key);
      lines.add(dish.line);
      const profile = storefrontMealProfile(shop.id,category,dish);
      assert.ok(profile,key);
      let raw = 0;
      for (const [label,g] of Object.entries(dish.grams)) {
        assert.ok(Number.isFinite(g) && g>0 && factors[label]>0,key);
        raw += g/1000 * factors[label];
      }
      const k = dish.kwh * electricityFactor;
      for (const q of [1,2,99]) {
        const result = estimateMeal(profile,q);
        equal(result.ingredients,raw*q);
        equal(result.cooking,k*q);
        equal(result.total,(raw+k)*q);
        assert.ok(result.total>=.0005,key);
      }
      for(const [,factor] of Object.values(modes)) {
        assert.ok(Number.isFinite(factor) && factor>=0);
        const combined=estimateMeal(profile,1).total+km*factor;
        equal(combined,raw+k+km*factor);
        trips++;
      }
      checked++;
    }
  }
  assert.equal(keys.size,menu.count);
  assert.equal(lines.size,menu.originalCount);
  for(let j=1;j<=menu.originalCount;j++) assert.ok(lines.has(j),shop.name+' 缺少第 '+j+' 筆');
  originals+=lines.size;
  console.log(shop.name,lines.size,'→',keys.size,'筆通過');
}
assert.equal(originals,3110);
assert.equal(checked,3285);
assert.equal(trips,16425);
console.log({shops:restaurants.length, originals, checked, trips});
