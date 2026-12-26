const {test} = require('node:test');
const assert = require('node:assert/strict');
const {roundTripDistance, seatingFor, estimateSeats, estimateMeal, features, restaurants, modes, emissions, selectRestaurants, mapEmbedUrl, googleDirectionsUrl, googleDirectionsEmbedUrl, storefrontMenus, storefrontMealProfile, businessHours} = require('../data.js');

test('公開店家資料具有唯一 ID、合法距離與設施狀態', () => {
  assert.equal(restaurants.length, 100);
  const records = restaurants;
  assert.equal(new Set(records.map(item => item.id)).size, records.length);
  for (const item of records) {
    assert.deepEqual(Object.keys(item.amenities).sort(), Object.keys(features).sort());
    assert.ok(item.km == null || (Number.isFinite(item.km) && item.km > 0));
    for (const [key,value] of Object.entries(item.amenities ?? {})) {
      assert.ok(Object.hasOwn(features,key));
      assert.ok(value === null || typeof value === 'boolean');
      if (value === null) assert.ok(item.checkedOn && !selectRestaurants([item],'',[key],'near').length);
    }
  }
  assert.ok(restaurants.every(({id}) => storefrontMenus[id]?.categories.length));
  for (const item of restaurants) {
    if (item.source) assert.equal(new URL(item.source).protocol,'https:');
    assert.doesNotMatch(item.source ?? '', /if\.nutc\.edu\.tw/);
  }
});
test('可量化的往返交通係數與 0.5 km 已知答案', () => {
  assert.deepEqual(Object.values(modes).map(([,rate]) => rate === null ? null : emissions(0.5, rate)), [0,0,0.09,0.2,0.048]);
  assert.equal(emissions(0, 0.2),0);
});
test('拒絕負值、空值、非數值及無限大', () => {
  for (const value of [-1,NaN,Infinity,null,'0.5']) {
    assert.throws(() => emissions(value,0.2),RangeError);
    assert.throws(() => emissions(0.5,value),RangeError);
  }
});
test('搜尋、設施交集與無符合結果', () => {
  assert.deepEqual(selectRestaurants(restaurants,'',['wifi'],'near').map(item => item.id),[
    'directory-泰丘鍋物', 'directory-single-place-coffee-lab', 'directory-海底撈火鍋 中友店', 'directory-微滷'
  ]);
  assert.equal(selectRestaurants(restaurants,'',['drink'],'near').length,67);
  assert.deepEqual(selectRestaurants(restaurants,'不存在的店名',['wifi','drink'],'near'),[]);
});
test('排序不修改原始資料', () => {
  const input = [restaurants[1], restaurants[0]];
  assert.deepEqual(selectRestaurants(input,'',[],'near').map(x=>x.id),['fried','ice']);
  assert.equal(input[0].id,'ice');
});
test('Google Maps 嵌入網址使用店家名稱和地址', () => {
  const url = new URL(mapEmbedUrl(restaurants[1]));
  assert.equal(url.origin,'https://www.google.com');
  assert.equal(url.searchParams.get('output'),'embed');
  assert.equal(url.searchParams.get('q'),'一中豐仁冰 臺中市北區育才街3巷4號之6');
  assert.match(new URL(mapEmbedUrl({name:'測試店'})).searchParams.get('q'),/臺中市北區/);
  assert.equal(new URL(mapEmbedUrl(restaurants[1],[24.151,120.682])).searchParams.get('q'),'24.151,120.682');
});
test('餐點分開計算食材與分攤用電，且依份數縮放', () => {
  const [category,items] = storefrontMenus.fried.categories[0];
  const chicken = storefrontMealProfile('fried',category,items.find(item=>item.name==='招牌大雞排'));
  const one = estimateMeal(chicken,1);
  assert.equal(one.ingredients.toFixed(3),'1.983');
  assert.equal(one.cooking.toFixed(3),'0.115');
  assert.equal(estimateMeal(chicken,2).total,one.total*2);
  assert.equal(estimateMeal(chicken,1,0).total,one.ingredients);
  assert.throws(()=>estimateMeal(chicken,1.5),RangeError);
  assert.throws(()=>estimateMeal(chicken,1,NaN),RangeError);
});
test('座位區間依時段與平假日改變，拒絕無效輸入', () => {
  assert.deepEqual(estimateSeats(30,'weekday','12:00'),{min:3,max:12,peak:true});
  assert.deepEqual(estimateSeats(30,'weekend','12:00'),{min:0,max:8,peak:true});
  assert.deepEqual(estimateSeats(30,'weekend','14:00'),{min:10,max:20,peak:false});
  assert.equal(estimateSeats(30,'weekday','22:00'),null);
  assert.equal(estimateSeats(0,'weekday','12:00'),null);
  const afternoon = [['14:00','17:00']];
  assert.equal(estimateSeats(20,'weekday','12:00',afternoon).peak,false);
  assert.equal(estimateSeats(20,'weekday','14:00',afternoon).peak,true);
  assert.equal(estimateSeats(20,'weekday','17:00',afternoon).peak,false);
});
test('店家菜單存在，既有配方索引可用', () => {
  const stores = restaurants;
  assert.ok(stores.every(({id}) => storefrontMenus[id]?.categories.length));
  let options = 0;
  for (const {id} of stores) {
    const menu = storefrontMenus[id];
    const keys = new Set();
    for (const [category,items] of menu.categories) {
      for (const item of items) {
        const key = [category,item.name,item.variant,item.price].join('|');
        assert.ok(!keys.has(key),key);
        keys.add(key);
        const profile = storefrontMealProfile(id,category,item);
        assert.ok(profile && estimateMeal(profile,1).total > 0,key);
      }
    }
    assert.equal(keys.size,menu.count);
    options += keys.size;
  }
  assert.equal(options,3285);
  for (const store of restaurants) {
    const {capacity:[low,high],peak} = seatingFor(store);
    assert.ok(Number.isInteger(low) && Number.isInteger(high) && low >= 0 && high >= low,store.name);
    assert.ok(high === 0 || peak.length > 0,store.name);
  }
  assert.deepEqual(seatingFor(stores.find(store=>store.id==='directory-金色魔法紅茶')).capacity,[0,0]);
  const menuFor = name => storefrontMenus[stores.find(r=>r.name===name).id];
  assert.ok(menuFor('泰丘鍋物').count > 0);
  assert.equal(menuFor('日嚐拉麵館').categories[0][1][0].name,'豆皮拉麵（沒有叉燒肉）');
});
test('公開店家以各據點步行去回程計算，缺少資料保留空值', () => {
  const routes = restaurants.filter(shop => shop.walking);
  assert.equal(routes.length,100);
  for (const {walking} of routes) assert.ok(walking.outMeters > 0 && walking.backMeters > 0);
  assert.ok(new Set(routes.map(shop=>roundTripDistance(shop))).size > 25);
  assert.equal(roundTripDistance({km:0.3}),null);
  assert.equal(roundTripDistance({walking:{outMeters:150,backMeters:190}}),0.34);
});
test('五種交通方式正確傳給 Google 地圖', () => {
  const expected = {walk:'walking',bike:'bicycling',scooter:'two-wheeler',car:'driving',transit:'transit'};
  for (const [mode,travelMode] of Object.entries(expected)) {
    const url = new URL(googleDirectionsUrl(restaurants[1],mode,[24.14754,120.68437]));
    assert.equal(url.pathname,'/maps/dir/');
    assert.equal(url.searchParams.get('travelmode'),travelMode);
    assert.equal(url.searchParams.get('origin'),'24.14754,120.68437');
    assert.match(url.searchParams.get('destination'),/一中豐仁冰/);
    const embed = new URL(googleDirectionsEmbedUrl(restaurants[1],mode,[24.14754,120.68437]));
    assert.equal(embed.searchParams.get('saddr'),'24.14754,120.68437');
    assert.equal(embed.searchParams.get('daddr'),url.searchParams.get('destination'));
    assert.equal(embed.searchParams.get('dirflg'),{walk:'w',bike:'b',scooter:'l',car:'d',transit:'r'}[mode]);
  }
  assert.match(new URL(googleDirectionsUrl(restaurants[1],'transit')).searchParams.get('origin'),/三民校區/);
});

test('門市菜單依店家 ID 提供品項、價位標示與來源', () => {
  for (const {id} of restaurants) {
    const menu = storefrontMenus[id];
    assert.ok(menu?.categories.length,id);
    if (menu.source) assert.equal(new URL(menu.source).protocol,'https:');
    else assert.ok(menu.sourceText?.some(line => typeof line === 'string' && line.trim()),id);
    for (const [category,items] of menu.categories) {
      assert.ok(category && items.length,id);
      for (const {name,price,source} of items) {
        assert.ok(name && price,id);
        if (source) assert.equal(new URL(source).protocol,'https:');
      }
    }
  }
  const [,friedItems] = storefrontMenus.fried.categories[0];
  assert.equal(friedItems.find(item => item.name === '招牌大雞排').price,'90 元');
});


test('Single Place 咖啡店的搜尋、營業時間、菜單與估算', () => {
  const id = 'directory-single-place-coffee-lab';
  const [shop] = selectRestaurants(restaurants, 'SINGLE PLACE', ['wifi','seats','air','power','drink'], 'near');
  assert.equal(shop?.id, id);
  assert.match(shop.address, /一中街167巷3號/);
  assert.equal(shop.walking.estimated, true);
  assert.match(businessHours[id].hours, /週三至週五 12:30–19:00/);
  assert.match(businessHours[id].hours, /週六、週日 12:30–21:00/);
  assert.equal(businessHours[id].closed, '無公休');
  assert.match(businessHours[id].note, /13:00\s*開始供應/);
  const {categories} = storefrontMenus[id];
  const rows = categories.flatMap(([category, items]) => items.map(item => [category,item]));
  assert.equal(rows.length, 23);
  const page = require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
  assert.match(page, /非店家實測或認證/);
  assert.deepEqual(rows.filter(([,item]) => item.name === '手沖').map(([category,item]) => [category,item.price]), [
    ['義式咖啡','130 元'], ['單品咖啡','160 元']
  ]);
  for (const [category,item] of rows) {
    const profile = storefrontMealProfile(id,category,item);
    assert.ok(Number.isFinite(estimateMeal(profile,1).total),item.name);
    assert.ok(profile.ingredients.length && profile.kwh >= 0);
  }
});


test('新增分店具有圖片、門牌、營業時段、設施依據及獨立計價', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  assert.equal(new Set(restaurants.map(s => s.name)).size, 100);
  const added = restaurants.slice(50);
  assert.equal(new Set(added.map(s => s.menuURL)).size, 50);
  for (const shop of added) {
    assert.ok(fs.statSync(path.join(__dirname,'..',shop.photo)).size > 1000);
    assert.ok(shop.address.startsWith('臺中市北區'));
    const hours = businessHours[shop.id];
    assert.ok(hours.days && hours.hours && hours.closed);
    assert.ok(shop.walking.estimated && shop.walking.note);
    for (const key of Object.keys(features)) {
      assert.equal(shop.facilityEvidence[key][0], shop.amenities[key]);
    }
    for (const [,items] of storefrontMenus[shop.id].categories) {
      for (const item of items) assert.match(item.price, /^[0-9]+ 元$/);
    }
  }
});
