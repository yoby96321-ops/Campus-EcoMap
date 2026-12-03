'use strict';
const $ = id => document.getElementById(id);
const el = (tag, label, className) => {
  const item = document.createElement(tag);
  if (label) item.textContent = label;
  if (className) item.className = className;
  return item;
};
const link = (label, href) => {
  const item = el('a', label, 'button');
  item.href = href;
  item.target = '_blank';
  item.rel = 'noopener noreferrer';
  return item;
};
const menuSummary = item => {
  const menu = storefrontMenus[item.id];
  const prices = (menu?.categories ?? []).flatMap(([category, dishes]) =>
    dishes.flatMap(({price}) => {
      const label = String(price ?? '');
      if (/加購|加價|[+＋]|免費|含在份價|售完/.test(label)) return [];
      const match = label.match(/(\d+(?:,\d{3})*)\s*元/);
      const amount = match ? Number(match[1].replaceAll(',', '')) : 0;
      return amount > 0 ? [amount] : [];
    }));
  if (!prices.length) return '價格待確認';
  const min = Math.min(...prices), max = Math.max(...prices);
  if (item.id === 'directory-全方位自助餐' && min === max) return '每樣約 NT$' + min.toLocaleString('zh-TW');
  return '價格約 NT$' + min.toLocaleString('zh-TW') + (min === max ? '' : '–' + max.toLocaleString('zh-TW'));
};
const distanceText = item => {
  if (item.walking) {
    const {outMeters,backMeters} = item.walking;
    return '步行去程約 ' + (outMeters / 1000).toFixed(2) + ' km · 來回約 ' + ((outMeters+backMeters) / 1000).toFixed(2) + ' km';
  }
  return '地圖以店名搜尋';
};
for (const [key, label] of Object.entries(features)) {
  const wrapper = el('label', '', 'check');
  const control = el('input');
  control.type = 'checkbox';
  control.value = key;
  const caption = el('span',label);
  caption.dataset.feature = key;
  wrapper.append(control, caption);
  $('features').append(wrapper);
}

function buildSeatEstimate(item) {
  const section = el('section','','seat-estimate');
  section.append(el('h3','到店座位估算'));
  if (item.facilityEvidence.seats?.[3] === 'shared') {
    section.append(el('p','可使用商場共用座位，空位與席數依現場。','muted'));
    return section;
  }
  const study = seatingFor(item);
  const [low,high] = study.capacity;
  const total = low === high ? String(low) : low + '–' + high;
  const capacity = el('p','總座位約 ' + total + ' 席 · ' + study.capacityBasis,'muted');
  section.append(capacity);
  if (study.peak.length) {
    const ranges = study.peak.map(range => range.join('–')).join('、');
    const basis = el('p',study.peakBasis ?? '依店型與常見用餐時段推估。','muted');
    if (study.peakSource) basis.append(' ',link('時段參考 ↗',study.peakSource));
    if (study.observationSource) basis.append(' ',link('候位觀察 ↗',study.observationSource));
    section.append(el('p','推估高峰（臺灣時間） ' + ranges,'seat-peak'),basis);
  }
  const controls = el('div','','filters');
  const day = el('select');
  day.add(new Option('平日','weekday'));
  day.add(new Option('週末','weekend'));
  const dayLabel = el('label','日期類型');
  dayLabel.append(day);
  const arrival = el('fieldset','','arrival-time');
  arrival.append(el('legend','到店時間'));
  const [defaultHour,defaultMinute] = (study.peak[0]?.[0] ?? '12:00').split(':');
  const hour = el('select');
  const minute = el('select');
  for (const [select,label,count,initial] of [[hour,'到店小時',24,defaultHour],[minute,'到店分鐘',60,defaultMinute]]) {
    select.setAttribute('aria-label',label);
    for (let index=0; index<count; index++) {
      const value = String(index).padStart(2,'0');
      select.add(new Option(value + (select === hour ? ' 時' : ' 分'),value));
    }
    select.value = initial;
  }
  const clock = el('div','','arrival-parts');
  clock.append(hour,minute);
  arrival.append(clock);
  controls.append(dayLabel,arrival);
  const result = el('output','','seat-output');
  result.setAttribute('aria-live','polite');
  const update = () => {
    if (high === 0) {
      result.textContent = '0 席。建議外帶。';
      return;
    }
    const time = hour.value + ':' + minute.value;
    const upper = estimateSeats(high,day.value,time,study.peak);
    const lower = low ? estimateSeats(low,day.value,time,study.peak) : upper && {min:0, peak:upper.peak};
    result.textContent = lower && upper
      ? '預估剩 ' + lower.min + '–' + upper.max + ' 席（' + (lower.peak ? '推估高峰' : '推估離峰') + '）' +
        (lower.peak ? '。建議提早到或改離峰。' : '。這個時段較有機會入座。')
      : '座位模型涵蓋 07:00–21:59，其他時段請先確認營業時間。';
  };
  controls.addEventListener('input',update);
  controls.addEventListener('change',update);
  section.append(controls,result,el('p','剩餘席數使用尖離峰占用率模型。模型時段與實際營業時間請分開查看。','muted'));
  update();
  return section;
}


const PAGE_SIZE = 10;
let currentPage = 1;
let pageCount = 1;
let originPoint = null;
let locationWatch = null;
function recommendedDistance(item) {
  const point = item.walking?.point ?? shopPoints[item.name];
  return originPoint && point ? straightDistance(originPoint,point) : null;
}
function setLocationStatus(message) {
  const status = $('location-status');
  if (status.textContent !== message) status.textContent = message;
}
function stopLocationRecommendation(message, sort = 'near') {
  const watch = locationWatch;
  locationWatch = null;
  if (watch?.id != null) watch.geolocation.clearWatch(watch.id);
  originPoint = null;
  currentPage = 1;
  $('sort').value = sort;
  $('location-option').disabled = true;
  setLocationStatus(message);
  renderCards(true);
}
$('campus-origin').addEventListener('click',() => {
  stopLocationRecommendation('以三民校區站為起點，按步行去程距離排序。');
});
$('reset-origin').addEventListener('click',() => {
  stopLocationRecommendation('已停止定位，恢復校區距離排序。');
});
$('my-location').addEventListener('click',() => {
  if (locationWatch) return;
  const geolocation = navigator.geolocation;
  if (typeof geolocation?.watchPosition !== 'function') {
    setLocationStatus('瀏覽器無法取得裝置位置，可改用三民校區推薦。');
    return;
  }
  const watch = {geolocation,id:null};
  locationWatch = watch;
  setLocationStatus('正在取得定位。請在瀏覽器允許位置存取。');
  watch.id = geolocation.watchPosition(({coords:{latitude,longitude}}) => {
    if (locationWatch !== watch) return;
    setLocationStatus('定位更新中 · 依你的位置按直線距離排序。');
    if (originPoint?.[0] === latitude && originPoint[1] === longitude) return;
    const firstLocation = originPoint === null;
    if (firstLocation) currentPage = 1;
    originPoint = [latitude,longitude];
    $('location-option').disabled = false;
    $('sort').value = 'location';
    renderCards(firstLocation);
  }, error => {
    if (locationWatch !== watch) return;
    if (error.code === 1) {
      const sort = $('sort').value;
      stopLocationRecommendation('請在瀏覽器允許定位後再試。',sort === 'location' ? 'near' : sort);
      return;
    }
    setLocationStatus(originPoint ? '暫時無法更新定位，先依上次位置排序。' : '暫時無法取得定位，正在等候新位置。');
  },{timeout:15000,maximumAge:0,enableHighAccuracy:true});
});
window.addEventListener('pagehide',() => {
  if (locationWatch) stopLocationRecommendation('已停止定位，恢復校區距離排序。');
});
const estimateMenuAliases = {
  fried: {'雞排':'招牌大雞排','花枝丸':'花枝脆丸'},
  ice: {'豐仁冰（酸梅冰沙）':'招牌一中豐仁冰','乾豐仁冰（平日限定）':'乾式豐仁冰'},
  half: {'玉米起司蛋半月燒':'玉米起司燒','半月燒牛肉餡餅':'牛肉燒','半月燒豬肉餡餅':'豬肉燒','半月燒雞肉餡餅':'雞肉燒'},
  tea: {'紅茶冰':'古早味紅茶冰'},
  'directory-Q弟紅豆餅一中店': {'原味紅豆餅':'蜜紅豆'},
  'directory-古早味便當': {'炸雞腿便當':'大雞腿便當','滷排骨飯':'香滷排骨便當'},
  'directory-海底撈火鍋 中友店': {'撈麵':'撈派撈麵'},
  'directory-好犀利麻辣燙 愛廣場店': {'極品麻辣鴨血臭豆腐':'極品麻辣鴨血＋臭豆腐'}
};
const menuNameKey = name => name.normalize('NFKC').replace(/\s/g,'');
const menuPriceLabel = price => price
  .replace(/^\d{4}-\d{2}(?:-\d{2})?\s+/, '')
  .replace(/^門市(?:舊價|參考)\s*/, '')
  .replace(/（\d{4}(?:-\d{2}(?:-\d{2})?|[春夏秋冬]季)(?:，([^）]+))?）/g,
    (_, note) => note ? '（' + note + '）' : '')
  .replace(/（現(?:行)?價待確認）/g, '')
  .trim();

const purchases = new Map();
const money = amount => 'NT$' + amount.toLocaleString('zh-TW');
function purchasePrice(price) {
  if (price.includes('售完') || price === '含在份價') return null;
  const sourcePrefix = /^(?:門市(?:實拍|看板|報導)?|官方菜單|內用)\s+/;
  const amountText = price.replace(sourcePrefix,'');
  if (amountText === '免費') return 0;
  const amount = amountText.match(/^(?:(?:加購|加價|\+)\s*)?(\d+(?:,\d{3})*)\s*元(?=$|[／（])/);
  return amount ? Number(amount[1].replaceAll(',','')) : null;
}

const mealAmount = value => value.toFixed(3) + ' kg CO₂e';
function buildOrder(item, trip) {
  const panel = el('section','','order-panel');
  const menu = storeMenus[item.name];
  const storefront = storefrontMenus[item.id];
  const categories = storefront?.categories ?? [['餐點',menu.items.map(([name]) =>
    ({name,price:'門市價待確認'}))]];
  const nameCounts = new Map();
  for (const [,dishes] of categories) {
    for (const {name} of dishes) {
      const key = menuNameKey(name);
      nameCounts.set(key,(nameCounts.get(key) ?? 0) + 1);
    }
  }
  const aliases = storefront ? estimateMenuAliases[item.id] : null;
  const estimates = new Map(menu.items.map(estimate =>
    [menuNameKey(aliases?.[estimate[0]] ?? estimate[0]),estimate]));
  const choices = [];
  const pick = el('select');
  for (const [category,dishes] of categories) {
    const group = el('optgroup');
    group.label = category;
    for (const dish of dishes) {
      const {name,variant,price:rawPrice,source = storefront?.source} = dish;
      const price = menuPriceLabel(rawPrice);
      const key = menuNameKey(name);
      const fullName = variant ? name + '（' + variant + '）' : name;
      const sizedEstimate = variant ? estimates.get(menuNameKey(fullName)) : undefined;
      const estimate = sizedEstimate ?? (nameCounts.get(key) === 1 ? estimates.get(key) : undefined);
      const profile = storefrontMealProfile(item.id,category,dish,mealProfiles[estimate?.[1]],Boolean(sizedEstimate));
      const label = variant && price.includes(variant) ? name : fullName;
      group.append(new Option(label + ' · ' + price,String(choices.length)));
      choices.push({name:fullName,price,source,estimate,profile,unitPrice:purchasePrice(price)});
    }
    pick.append(group);
  }
  const firstEstimated = choices.findIndex(choice => choice.profile);
  if (firstEstimated >= 0) pick.selectedIndex = firstEstimated;
  const pricedEstimates = new Set(choices.map(choice => choice.estimate));
  const otherEstimates = menu.items.filter(estimate => !pricedEstimates.has(estimate));
  if (otherEstimates.length) {
    const group = el('optgroup');
    group.label = '原有碳排估算品項（門市價待確認）';
    for (const estimate of otherEstimates) {
      const [name,profileId] = estimate;
      const price = '門市價待確認';
      group.append(new Option(name + ' · ' + price,String(choices.length)));
      choices.push({name,price,estimate,profile:mealProfiles[profileId],unitPrice:null});
    }
    pick.append(group);
  }
  const selectedItem = el('p','','selected-menu-item');
  selectedItem.setAttribute('aria-live','polite');
  const menuSource = menu.source ? link('查看估算品項參考 ↗',menu.source) : null;
  const portions = el('input');
  Object.assign(portions,{type:'number',min:'1',max:'99',step:'1',value:'1',required:true});
  const mode = el('select');
  for (const [key,[label]] of Object.entries(modes)) mode.add(new Option(label,key));
  mode.value = 'scooter';
  const fields = el('div','','filters order-fields');
  for (const [name,input] of [['估算品項',pick],['份數',portions],['交通方式',mode]]) {
    const caption = el('label',name);
    if (input === pick) caption.className = 'estimate-item-field';
    caption.append(input);
    fields.append(caption);
  }
  const campusKm = roundTripDistance(item);
  let km = campusKm;
  const distance = el('p',distanceText(item) +
    (item.walking ? '。各交通方式使用同一段步行距離比較，實際車行路線可能不同。' : ''),'muted');
  const summary = el('div','','order-summary');
  summary.setAttribute('aria-live','polite');
  const rows = el('dl','','meal-results');
  const values = new Map();
  for (const [key,label] of [
    ['ingredients','食材上游'],['cooking','店家備製與烹調用電'],['meal','餐點製作小計'],
    ['traffic','一人往返交通'],['total','餐點與交通合計']
  ]) {
    const result = el('dd');
    result.dataset.emission = key;
    values.set(key,result);
    rows.append(el('dt',label),result);
  }
  const message = el('p');
  summary.append(message,rows);
  const purchasePanel = el('div','','purchase-panel');
  const purchaseActions = el('div','','purchase-actions');
  const subtotal = el('p','','purchase-subtotal');
  const confirm = el('button','確認購買','button');
  confirm.type = 'button';
  purchaseActions.append(subtotal,confirm);
  const purchaseFeedback = el('p','','purchase-feedback');
  purchaseFeedback.setAttribute('role','status');
  const purchaseLog = el('div','','purchase-log');
  const purchaseLogTitle = el('p');
  const purchaseLines = el('ul');
  purchaseLog.append(purchaseLogTitle,purchaseLines);
  purchasePanel.append(purchaseActions,purchaseFeedback,purchaseLog);
  function showPurchases() {
    const store = purchases.get(item.id);
    purchaseLog.hidden = !store;
    if (!store) return;
    purchaseLogTitle.textContent = '本店已點品項 · 累計 ' + money(store.total);
    purchaseLines.replaceChildren(...[...store.lines.values()].map(({name,quantity,unitPrice}) => {
      const line = el('li');
      line.append(el('span',name + ' × ' + quantity),el('span',money(unitPrice * quantity)));
      return line;
    }));
  }
  function pendingPurchase() {
    const choice = choices[pick.selectedIndex];
    const quantity = portions.valueAsNumber;
    if (choice?.unitPrice == null || !portions.validity.valid) return null;
    return {choice,quantity,amount:choice.unitPrice * quantity};
  }
  confirm.addEventListener('click',() => {
    const pending = pendingPurchase();
    if (!pending) return;
    const {choice,quantity,amount} = pending;
    const store = purchases.get(item.id) ?? {count:0,quantity:0,total:0,lines:new Map()};
    const line = store.lines.get(pick.value) ?? {name:choice.name,unitPrice:choice.unitPrice,quantity:0};
    line.quantity += quantity;
    store.lines.set(pick.value,line);
    store.count++;
    store.quantity += quantity;
    store.total += amount;
    purchases.delete(item.id);
    purchases.set(item.id,store);
    showPurchases();
    purchaseFeedback.textContent = '已記錄 ' + choice.name + ' × ' + quantity + ' · ' + money(amount) + '。';
    currentPage = 1;
    renderCards(true);
  });
  const assumptions = el('details');
  const ingredients = el('ul');
  assumptions.append(el('summary','查看配方假設'),ingredients);
  const comparison = el('details');
  const transportRows = el('ul');
  comparison.append(el('summary','比較交通方式'),transportRows);
  function updateComparison() {
    comparison.hidden = trip.located;
    transportRows.replaceChildren(...Object.values(modes).map(([label,factor]) =>
      el('li',label + ' ' + (campusKm == null || factor == null ? '僅提供餐點估算' : mealAmount(campusKm * factor)))));
  }
  function calculate() {
    const choice = choices[pick.selectedIndex];
    const estimate = choice?.estimate;
    const profile = choice?.profile;
    const pending = pendingPurchase();
    confirm.disabled = !pending;
    subtotal.textContent = pending ? '小計 ' + money(pending.amount) + '（' + money(choice.unitPrice) + ' × ' + pending.quantity + '）' :
      choice?.price.includes('售完') ? '此品項標示售完。' :
      choice?.price === '含在份價' ? '此選項已含在份價內。' :
      choice?.unitPrice == null ? '此品項無可計算的單價。' : '請輸入 1–99 份整數。';
    selectedItem.replaceChildren();
    if (choice) {
      const displayPrice = choice.source ? link(choice.price,choice.source) : el('span',choice.price);
      if (choice.source) {
        displayPrice.classList.remove('button');
        displayPrice.setAttribute('aria-label',choice.price + '，查看門市價格來源');
      }
      selectedItem.append(el('strong',choice.name),' · ',displayPrice);
    }
    if (menuSource) {
      menuSource.hidden = !estimate;
      menuSource.href = estimate?.[2] ?? menu.source;
    }
    const meal = profile && portions.validity.valid ? estimateMeal(profile,portions.valueAsNumber) : null;
    assumptions.hidden = !meal;
    message.hidden = Boolean(meal);
    message.textContent = !choice ? '請選擇餐點。' :
      !profile ? '菜單資訊不足，這個品項目前無法估算餐點碳排。' : meal ? '' : '請輸入 1–99 份整數。';
    const factor = modes[mode.value][1];
    const traffic = km == null || factor == null ? null : km * factor;
    rows.hidden = !meal && traffic == null;
    const result = {ingredients:meal?.ingredients,cooking:meal?.cooking,meal:meal?.total,
      traffic,total:meal && traffic != null ? meal.total + traffic : null};
    for (const [key,value] of Object.entries(result)) {
      values.get(key).textContent = value == null ? (meal ? '僅提供餐點估算' : '—') : mealAmount(value);
    }
    if (meal) {
      ingredients.replaceChildren(el('li','選擇的品項：' + choice.name));
      for (const note of profile.notes ?? []) ingredients.append(el('li',note));
      ingredients.append(...profile.ingredients.map(([name,grams,factor]) =>
        el('li',name + ' ' + grams + ' g × ' + factor + ' kg CO₂e／kg')),
        el('li','每份分攤用電 ' + profile.kwh + ' kWh × ' + electricityFactor + ' kg CO₂e／kWh'));
    }
  }
  fields.addEventListener('input',calculate);
  fields.addEventListener('change',calculate);
  panel.append(el('h3','餐點碳足跡'),el('p','餐點碳排依菜單品項、假設份量及備製用電估算，可展開查看配方假設。','muted'),
    fields,selectedItem,distance,summary,purchasePanel,assumptions,comparison);
  if (menu.modeled) panel.prepend(el('p','同店型餐點情境 · 僅供碳排估算，實際供應以門市為準。','muted'));
  if (menuSource) panel.append(menuSource);
  mode.addEventListener('change',() => {
    trip.mode = mode.value;
    trip.refresh?.();
  });
  trip.update = (meters, description) => {
    km = trip.located ? (meters == null ? null : meters / 1000) : campusKm;
    distance.textContent = description;
    updateComparison();
    calculate();
  };
  updateComparison();
  showPurchases();
  calculate();
  return panel;
}


let nextRouteRequest = 0;
async function fetchStoreRoute(origin, destination, mode, signal) {
  const costing = {walk:'pedestrian',bike:'bicycle',scooter:'motor_scooter',car:'auto'}[mode];
  const locations = [origin,destination,origin].map(([lat,lon]) => ({lat,lon}));
  const url = new URL('https://valhalla1.openstreetmap.de/route');
  url.searchParams.set('json',JSON.stringify({locations,costing,format:'osrm',shape_format:'geojson'}));
  const now = Date.now();
  const delay = Math.max(0,nextRouteRequest - now);
  nextRouteRequest = now + delay + 1050;
  if (delay) await new Promise(resolve => setTimeout(resolve,delay));
  if (signal.aborted) throw signal.reason;
  const response = await fetch(url,{signal,headers:{'X-Client-Id':'yoby96321-ops.github.io/Campus-EcoMap'}});
  if (!response.ok) throw new Error('Routing request failed');
  const result = await response.json();
  const route = result.routes?.[0];
  if (result.code !== 'Ok' || route?.legs?.length !== 2 ||
      !route.legs.every(leg => Number.isFinite(leg.distance) && leg.distance >= 0) ||
      !route.geometry?.coordinates?.length) throw new Error('Route unavailable');
  return route;
}

function buildStoreMap(item, trip) {
  const section = el('section','','store-map');
  const map = el('iframe');
  map.title = item.name + '的 Google 地圖';
  map.loading = 'lazy';
  map.referrerPolicy = 'no-referrer';
  const locate = el('button','顯示我的位置與路線','button');
  locate.type = 'button';
  const showStore = el('button','恢復校區距離','outline');
  showStore.type = 'button';
  showStore.hidden = true;
  const actions = el('div','','actions');
  actions.append(locate,showStore);
  const introduction = '地圖預設從三民校區出發。按「顯示我的位置與路線」並允許定位後，座標會送至 Google 地圖及 OpenStreetMap 路線服務。';
  const status = el('p',introduction,'muted route-status');
  status.setAttribute('role','status');
  const destination = item.walking?.point ?? shopPoints[item.name];
  let origin;
  let locationRequest = 0;
  let controller;
  let trackingClose = false;


  trip.refresh = async () => {
    const start = trip.located ? origin : undefined;
    const embed = googleDirectionsEmbedUrl(item,trip.mode,start);
    if (map.src !== embed) map.src = embed;
    if (!trip.located) {
      if (trip.mode === 'transit') {
        status.textContent = '下方地圖顯示大眾運輸路線。';
      } else {
        status.textContent = introduction;
      }
      return;
    }
    controller?.abort();
    const current = new AbortController();
    controller = current;
    const mode = trip.mode;
    const label = modes[mode][0];
    if (mode === 'transit') {
      status.textContent = '下方地圖顯示從你的位置出發的大眾運輸路線。';
      trip.update(null,'大眾運輸路線與距離由 Google 地圖提供。');
      return;
    }
    if (!destination) {
      status.textContent = 'Google 地圖以店名搜尋，請確認門市。';
      trip.update(null,'門市沒有可用座標，暫以餐點估算。');
      return;
    }
    const loading = '正在查詢' + label + '往返路線…';
    trip.update(null,loading);
    status.textContent = loading;
    const timer = setTimeout(() => current.abort('timeout'),12000);
    try {
      const route = await fetchStoreRoute(origin,destination,mode,current.signal);
      if (controller !== current || !section.isConnected || !section.closest('dialog').open) return;
      const [out,back] = route.legs.map(leg => leg.distance);
      const km = meters => (meters / 1000).toFixed(2) + ' km';
      const detail = label + ' · 去程 ' + km(out) + ' · 回程 ' + km(back) + ' · 來回 ' + km(out + back);
      status.textContent = detail + '（OpenStreetMap 路網估算，Google 地圖可能採用不同路線）';
      trip.update(out + back,status.textContent);
    } catch {
      if (controller !== current || !section.isConnected || !section.closest('dialog').open) return;
      status.textContent = label + '路線暫時無法取得，可切換交通方式或重新定位。';
      trip.update(null,status.textContent);
    } finally {
      clearTimeout(timer);
    }
  };
  showStore.addEventListener('click',() => {
    locationRequest++;
    const prior = controller;
    controller = null;
    prior?.abort();
    trip.located = false;
    trip.update(null,distanceText(item) + (item.walking ? '（三民校區步行距離參考）' : ''));
    trip.refresh();
    locate.disabled = false;
    locate.textContent = '顯示我的位置與路線';
    locate.focus();
    showStore.hidden = true;
  });
  locate.addEventListener('click',() => {
    const current = ++locationRequest;
    const active = () => current === locationRequest && section.isConnected && section.closest('dialog').open;
    const unavailable = () => {
      if (!active()) return;
      locate.disabled = false;
      status.textContent = '無法取得位置。請確認瀏覽器已允許定位。';
    };
    if (!navigator.geolocation) return unavailable();
    locate.disabled = true;
    status.textContent = '正在取得你的裝置位置…';
    const dialog = section.closest('dialog');
    if (!trackingClose) {
      trackingClose = true;
      dialog.addEventListener('close',() => {
        locationRequest++;
        controller?.abort();
      },{once:true});
    }
    navigator.geolocation.getCurrentPosition(({coords}) => {
      if (!active()) return;
      origin = [coords.latitude,coords.longitude];
      trip.located = true;
      showStore.hidden = false;
      locate.textContent = '更新我的位置';
      locate.disabled = false;
      trip.refresh();
    },unavailable,{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
  });
  const attribution = el('p','','muted');
  attribution.append(link('OpenStreetMap 路線資料','https://www.openstreetmap.org/copyright'),' · ',
    link('修正地圖','https://www.openstreetmap.org/fixthemap'));
  attribution.querySelectorAll('a').forEach(anchor => anchor.classList.remove('button'));
  section.append(el('h3','位置與往返路線'),actions,status,map,attribution);
  trip.refresh();
  return section;
}

function openDetail(item) {
  const dialog = $('detail');
  const trip = {mode:'scooter',located:false};
  const title = el('h2', item.name);
  title.id = 'detail-title';
  const facilities = el('section');
  const statuses = el('dl');
  facilities.append(el('h3','店家設施'),statuses);
  for (const [key,label] of Object.entries(features)) {
    const available = item.amenities[key] === true;
    statuses.append(el('dt',label),el('dd',available ? '有' : '無'));
  }
  const actions = el('div','','actions');

  $('detail-body').replaceChildren(
    title,
    ...(item.note ? [el('p',item.note)] : []),
    el('p',[item.address,distanceText(item)].filter(Boolean).join(' · ')),
    buildOrder(item,trip),
    facilities,
    buildSeatEstimate(item)
  );
  if (item.source) {
    actions.append(link(item.sourceName + ' ↗', item.source));
    $('detail-body').append(actions);
  }
  const map = buildStoreMap(item,trip);
  if (item.walking) {
    const route = item.walking;
    const description = el('p','起點為三民路「國立臺中科技大學」站。' +
      '去程約 ' + Math.round(route.outMeters) + ' 公尺，回程約 ' + Math.round(route.backMeters) + ' 公尺。' +
      (route.note ? ' ' + route.note : ''),'muted');
    map.prepend(description);
    if (route.source !== 'https://www.youtube.com/watch?v=B80Gl3tRJy8') {
      const source = el('div','','route-source');
      source.append(link('門市地址來源 ↗',route.source));
      description.after(source);
    }
  }
  $('detail-body').append(map);
  if (item.seatSource) actions.append(link('內用座位來源 ↗',item.seatSource));
  dialog.showModal();
  $('detail-body').scrollTop = 0;
}

function goToPage(page) {
  const next = Math.max(1, Math.min(pageCount, page));
  if (next === currentPage) return;
  currentPage = next;
  renderCards();
  $('status').focus({preventScroll:true});
  $('status').scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
}
function renderPagination(total) {
  pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  currentPage = Math.min(pageCount, Math.max(1,currentPage));
  $('pagination').hidden = total === 0;
  $('page-prev').disabled = currentPage === 1;
  $('page-next').disabled = currentPage === pageCount;
  const buttons = Array.from({length:pageCount}, (_,i) => {
    const page = i+1;
    const button = el('button',String(page),'outline page-number');
    button.type = 'button';
    button.setAttribute('aria-label','第 '+page+' 頁');
    if (page === currentPage) button.setAttribute('aria-current','page');
    button.addEventListener('click',() => goToPage(page));
    return button;
  });
  $('page-numbers').replaceChildren(...buttons);
  const start = (currentPage-1)*PAGE_SIZE;
  $('page-info').textContent = total ? '第 '+currentPage+' / '+pageCount+' 頁 · 共 '+total+' 家' : '';
  return start;
}
function renderCards(animate = false) {
  const grid = $('cards');
  const previous = new Map([...grid.children].map(card => [card.dataset.store,card]));
  const canAnimate = animate === true && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const oldPositions = new Map();
  if (canAnimate) {
    for (const [id,card] of previous) {
      const bounds = card.getBoundingClientRect();
      oldPositions.set(id,bounds);
      card.getAnimations().forEach(animation => animation.cancel());
    }
  }
  const selected = [...$('features').querySelectorAll('input:checked')].map(control => control.value);
  const pool = restaurants.filter(item => !$('kind').value || item.kind === $('kind').value);
  const sortMode = $('sort').value;
  const matches = selectRestaurants(pool, $('query').value, selected, sortMode);
  $('status').textContent = matches.length ? '公開店家 · ' + matches.length + ' 間' : '找不到符合條件的店家。可清除搜尋與篩選。';
  $('reset').hidden = matches.length !== 0;
  if (sortMode === 'location') {
    matches.sort((a,b) => (recommendedDistance(a) ?? Infinity) - (recommendedDistance(b) ?? Infinity));
  } else if (purchases.size) {
    const purchaseOrder = new Map([...purchases.keys()].reverse().map((id,index) => [id,index]));
    matches.sort((a,b) => (purchaseOrder.get(a.id) ?? purchases.size) - (purchaseOrder.get(b.id) ?? purchases.size));
  }
  const purchaseTotal = $('purchase-total');
  purchaseTotal.hidden = purchases.size === 0;
  purchaseTotal.textContent = purchases.size ? '本次總花費 ' + money([...purchases.values()].reduce((sum,store) => sum + store.total,0)) +
    ' · 已購買 ' + purchases.size + ' 家 · 重新整理後清除' : '';
  function updateCardPurchase(card, item) {
    const purchase = purchases.get(item.id);
    const details = card.querySelector('.card-purchase');
    details.hidden = !purchase;
    if (!purchase) return;
    details.firstElementChild.textContent = '已購買 · ' + purchase.count + ' 次／' + purchase.quantity + ' 份 · 累計 ' + money(purchase.total);
    details.lastElementChild.textContent = [...purchase.lines.values()].map(({name,quantity}) => name + ' × ' + quantity).join('、');
  }
  const start = renderPagination(matches.length);
  const cards = matches.slice(start,start+PAGE_SIZE).map(item => {
    const nearby = sortMode === 'location' ? recommendedDistance(item) : null;
    const distance = sortMode === 'location'
      ? (nearby == null ? '地圖以店名搜尋' : '距你約 ' + nearby.toFixed(2) + ' km（直線）')
      : distanceText(item);
    const meta = menuSummary(item) + ' · ' + distance;
    const existing = previous.get(item.id);
    if (existing) {
      existing.querySelector('.card-meta').textContent = meta;
      updateCardPurchase(existing,item);
      return existing;
    }
    const card = el('article','','card');
    card.dataset.store = item.id;
    const photo = el('img','','food');
    const shopPhotos = {"fried": "assets/shops/shop-01.jpg", "ice": "assets/shops/shop-02.jpg", "half": "assets/shops/shop-03.jpg", "mung": "assets/shops/shop-04.jpg", "tea": "assets/shops/shop-05.jpg", "bean": "assets/shops/shop-06.jpg", "directory-一心古早味蛋餅": "assets/shops/shop-07.jpg", "directory-OT蛋餅": "assets/shops/shop-08.jpg", "directory-一中街打餅舖烙餅": "assets/shops/shop-09.jpg", "directory-朝氣美濃商行": "assets/shops/shop-10.jpg", "directory-晨家": "assets/shops/shop-11.jpg", "directory-阿如早餐店": "assets/shops/shop-12.jpg", "directory-再睡5分鐘": "assets/shops/shop-13.jpg", "directory-多多茶坊": "assets/shops/shop-14.jpg", "directory-金色魔法紅茶": "assets/shops/shop-15.jpg", "directory-阿里山鐵道紅茶冰": "assets/shops/shop-16.jpg", "directory-山裏山外": "assets/shops/shop-17.jpg", "directory-Q弟紅豆餅一中店": "assets/shops/shop-18.jpg", "directory-王子神谷日式厚鬆餅": "assets/shops/shop-19.jpg", "directory-老窗白糖粿": "assets/shops/shop-20.jpg", "directory-第一名地瓜球": "assets/shops/shop-21.jpg", "directory-艾德咖啡": "assets/shops/shop-22.jpg", "directory-和記傻瓜麵": "assets/shops/shop-23.jpg", "directory-王印製麵": "assets/shops/shop-24.jpg", "directory-九州拉麵": "assets/shops/shop-25.jpg", "directory-好吃河粉": "assets/shops/shop-26.jpg", "directory-好犀利麻辣燙 愛廣場店": "assets/shops/shop-27.jpg", "directory-泰丘鍋物": "assets/shops/shop-28.jpg", "directory-那個鍋": "assets/shops/shop-29.jpg", "directory-全方位自助餐": "assets/shops/shop-30.jpg", "directory-古早味便當": "assets/shops/shop-31.jpg", "directory-阿六飯筒": "assets/shops/shop-32.jpg", "directory-求求辣年糕": "assets/shops/shop-33.jpg", "directory-日船章魚燒": "assets/shops/shop-34.jpg", "directory-品香滷味燙": "assets/shops/shop-35.jpg", "directory-微滷": "assets/shops/shop-36.jpg", "directory-日嚐拉麵館": "assets/shops/shop-37.jpg", "directory-日日利海盜飯糰": "assets/shops/shop-38.jpg", "directory-桐生日式可麗餅": "assets/shops/shop-39.jpg", "directory-滷王滷味": "assets/shops/shop-40.jpg", "directory-JT燉飯": "assets/shops/shop-41.jpg", "directory-海底撈火鍋 中友店": "assets/shops/shop-42.jpg"};
    const fallbackPhoto = 'assets/fallback.jpg';
    const customPhoto = shopPhotos[item.id];
    photo.alt = customPhoto ? item.name : '';
    if (customPhoto) {
      photo.referrerPolicy = 'no-referrer';
      photo.addEventListener('error', () => { photo.src = fallbackPhoto; photo.alt = ''; card.querySelector('.eyebrow').textContent = [item.location, item.kind, '圖片暫缺'].filter(Boolean).join(' · '); }, {once:true});
    }
    photo.src = customPhoto || fallbackPhoto;
    photo.loading = 'lazy';
    photo.decoding = 'async';
    const body = el('div','','card-body');
    const title = el('h3',item.name);
    const known = Object.entries(item.amenities).filter(([key,value]) => key !== 'seats' && value === true)
      .map(([key]) => features[key] + (item.facilityEvidence[key][3] === 'shared' ? '（共用）' : ''));
    const detail = el('button','查看店家','outline');
    detail.setAttribute('aria-label','查看店家 ' + item.name);
    detail.addEventListener('click',() => openDetail(item));
    const seats = item.amenities.seats;
    const seatLabel = item.facilityEvidence.seats?.[3] === 'shared' ? '商場共用座位' :
      seats === true ? '有座位' : seats === false ? '無內用座位' : '座位待確認';
    const orderDetails = el('div','','card-purchase');
    orderDetails.append(el('strong'),el('p'));
    const schedule = businessHours[item.id];
    const hours = el('section','','card-hours');
    hours.setAttribute('aria-label','營業資訊');
    hours.append(el('p','營業星期：' + (schedule?.days ?? '待確認')),
      el('p','營業時間：' + (schedule?.hours ?? '待確認')),
      el('p',schedule?.closed ?? '無公休','hours-closed'));
    if (schedule?.note) hours.append(el('p',schedule.note,'hours-note'));
    body.append(el('span',[item.location, item.kind, customPhoto ? '店家圖片' : '圖片暫缺'].filter(Boolean).join(' · '),'eyebrow'), title, el('p',meta,'muted card-meta'),el('p',[seatLabel,...known].join(' · '),'tag'),hours,orderDetails,detail);
    card.append(photo,body);
    updateCardPurchase(card,item);
    return card;
  });
  if (cards.length !== grid.children.length || cards.some((card,index) => card !== grid.children[index])) {
    const focused = grid.contains(document.activeElement) ? document.activeElement : null;
    grid.replaceChildren(...cards);
    if (focused && grid.contains(focused)) focused.focus({preventScroll:true});
  }
  if (canAnimate) {
    for (const card of grid.children) {
      const before = oldPositions.get(card.dataset.store);
      if (!before) continue;
      const after = card.getBoundingClientRect();
      const x = before.left - after.left;
      const y = before.top - after.top;
      if (x || y) card.animate([{transform:'translate(' + x + 'px,' + y + 'px)'},{transform:'none'}],
        {duration:460,easing:'cubic-bezier(.2,.75,.25,1)'});
    }
  }
}
function resetFilters() {
  $('query').value = '';
  $('kind').value = '';
  $('features').querySelectorAll('input').forEach(control => { control.checked = false; });
}
function initializeFilters() {
  for (const caption of $('features').querySelectorAll('[data-feature]')) {
    const key = caption.dataset.feature;
    const count = restaurants.filter(item => item.amenities?.[key] === true).length;
    caption.textContent = features[key] + '（' + count + '）';
  }
  resetFilters();
  const kinds = [...new Set(restaurants.map(item => item.kind))].sort((a,b) => a.localeCompare(b,'zh-Hant'));
  $('kind').replaceChildren(new Option('所有類型',''), ...kinds.map(kind => new Option(kind,kind)));
  renderCards();
}
function refreshFromFirstPage() { currentPage = 1; renderCards(); }
$('status').tabIndex = -1;
$('page-prev').addEventListener('click',() => goToPage(currentPage-1));
$('page-next').addEventListener('click',() => goToPage(currentPage+1));
$('query').addEventListener('input',refreshFromFirstPage);
$('features').addEventListener('change',refreshFromFirstPage);
$('sort').addEventListener('change',() => {
  currentPage = 1;
  const sort = $('sort').value;
  if (locationWatch && sort !== 'location') {
    stopLocationRecommendation('已停止定位，使用所選排序。',sort);
    return;
  }
  renderCards(true);
});
$('kind').addEventListener('change',refreshFromFirstPage);
$('reset').addEventListener('click',() => { resetFilters(); refreshFromFirstPage(); $('query').focus(); });
initializeFilters();
