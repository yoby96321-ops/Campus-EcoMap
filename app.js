'use strict';
// 圖片依原始店家順序編號，搜尋與排序不會改變圖片對應。
const shopPhotos = Object.fromEntries(
  Array.from(document.querySelectorAll('#cards article'), card => [card.dataset.store, card.querySelector('img').src])
);
const shopNumbers = new Map(restaurants.map((shop,i) => [shop.id,String(i+1).padStart(3,'0')]));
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
    return (item.walking.estimated ? '步行距離推估：去程約 ' : '步行去程約 ') + (outMeters / 1000).toFixed(2) + ' km · 來回約 ' + ((outMeters+backMeters) / 1000).toFixed(2) + ' km';
  }
  return '步行距離待確認 · 地圖以店名搜尋';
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
  if (item.amenities.seats == null) { section.append(el('p','座位資料待確認。','muted')); return section; }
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
function stopLocationRecommendation(message, sort = 'near', animate = true) {
  const watch = locationWatch;
  locationWatch = null;
  if (watch?.id != null) watch.geolocation.clearWatch(watch.id);
  originPoint = null;
  $('sort').value = sort;
  setLocationStatus(message);
  renderCards(animate);
}
$('campus-origin').addEventListener('click',() => {
  stopLocationRecommendation('以三民校區站為起點，按步行去程距離排序。');
});
$('reset-origin').addEventListener('click',() => {
  stopLocationRecommendation('已停止定位，恢復校區距離排序。');
});
function startLocationRecommendation() {
  if (locationWatch) return;
  const fallback = '已改用三民校區步行距離排序。';
  if (typeof navigator.geolocation?.watchPosition !== 'function') {
    stopLocationRecommendation('裝置不支援定位，' + fallback);
    return;
  }
  $('sort').value = 'location';
  const watch = {geolocation:navigator.geolocation, id:null};
  locationWatch = watch;
  setLocationStatus('正在取得目前位置。定位完成前先依三民校區步行距離排序。');
  renderCards();

  function update({coords}) {
    if (locationWatch !== watch) return;
    const {latitude, longitude} = coords;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return failed({});
    setLocationStatus('依目前位置的直線距離由近到遠排序。可隨時停止定位。');
    if (originPoint?.[0] === latitude && originPoint[1] === longitude) return;
    const firstLocation = !originPoint;
    originPoint = [latitude, longitude];
    renderCards(firstLocation);
  }
  function failed(error) {
    if (locationWatch !== watch) return;
    if (originPoint && error.code !== 1) {
      setLocationStatus('暫時無法更新定位，先依上次位置排序。');
      return;
    }
    const reason = error.code === 1 ? '未允許定位，' : '無法取得位置，';
    stopLocationRecommendation(reason + fallback);
  }
  try {
    watch.id = watch.geolocation.watchPosition(update, failed, {
      timeout: 15000, maximumAge: 0, enableHighAccuracy: true
    });
    if (locationWatch !== watch) watch.geolocation.clearWatch(watch.id);
  } catch (error) {
    failed(error);
  }
}
$('my-location').addEventListener('click', startLocationRecommendation);
window.addEventListener('pagehide',() => {
  if (locationWatch) stopLocationRecommendation('已停止定位，恢復校區距離排序。');
});
const menuNameKey = name => name.normalize('NFKC').replace(/\s/g,'');
const menuPriceLabel = price => price
  .replace(/^\d{4}-\d{2}(?:-\d{2})?\s+/, '')
  .replace(/^門市(?:舊價|參考)\s*/, '')
  .replace(/（\d{4}(?:-\d{2}(?:-\d{2})?|[春夏秋冬]季)(?:，([^）]+))?）/g,
    (_, note) => note ? '（' + note + '）' : '')
  .replace(/（現(?:行)?價待確認）/g, '')
  .trim();

const purchases = new Map();
const drafts = new Map();
const storePrice = store => store.unpriced
  ? (store.total ? '已標價合計 ' + money(store.total) : '依規格計價')
  : money(store.total);
const money = amount => 'NT$' + amount.toLocaleString('zh-TW');
function purchasePrice(price) {
  if (price.includes('售完') || price === '含在份價') return null;
  const sourcePrefix = /^(?:門市(?:實拍|看板|報導)?|官方菜單|內用)\s+/;
  const amountText = price.replace(sourcePrefix,'');
  if (amountText === '免費') return 0;
  if (amountText.includes('元起') || amountText.includes('待確認')) return null;
  const amount = amountText.match(/^(?:(?:加購|加價|\+)\s*)?(\d+(?:,\d{3})*)\s*元(?=$|[／（])/);
  return amount ? Number(amount[1].replaceAll(',','')) : null;
}

const mealAmount = value => (Math.round((value + 1e-10) * 1000) / 1000).toFixed(3) + ' kg CO₂e';
function buildOrder(item, trip) {
  const panel = el('section','','order-panel');
  const categories = storefrontMenus[item.id].categories;
  const nameCounts = new Map();
  for (const [,dishes] of categories) {
    for (const {name} of dishes) {
      const key = menuNameKey(name);
      nameCounts.set(key,(nameCounts.get(key) ?? 0) + 1);
    }
  }
  const choices = [];
  const pick = el('select');
  for (const [category,dishes] of categories) {
    const group = el('optgroup');
    group.label = category;
    for (const dish of dishes) {
      const {name, variant, price:rawPrice, source} = dish;
      const price = menuPriceLabel(rawPrice);
      const repeated = nameCounts.get(menuNameKey(name)) > 1;
      const prefix = repeated && !variant && !name.includes(category) ? category + '：' : '';
      const fullName = prefix + name + (variant ? '（' + variant + '）' : '');
      const profile = storefrontMealProfile(item.id, category, dish);
      const option = new Option(fullName + ' · ' + price, String(choices.length));
      option.dataset.line = dish.line;
      group.append(option);
      choices.push({name:fullName, price, source, profile, unitPrice:purchasePrice(price), disabled:dish.unorderable || price.includes('售完') || price === '含在份價'});
    }
    pick.append(group);
  }
  pick.selectedIndex = 0;
  const selectedItem = el('p','','selected-menu-item');
  selectedItem.setAttribute('aria-live','polite');
  const portions = el('input');
  Object.assign(portions,{type:'number',min:'1',max:'99',step:'1',value:'1',required:true});
  const mode = el('select');
  for (const [key,[label]] of Object.entries(modes)) mode.add(new Option(label,key));
  mode.value = 'scooter';
  const fields = el('div','','filters order-fields');
  for (const [name,input] of [['餐點品項',pick],['份數',portions],['交通方式',mode]]) {
    const caption = el('label',name);
    if (input === pick) caption.className = 'estimate-item-field';
    caption.append(input);
    fields.append(caption);
  }
  const campusKm = roundTripDistance(item);
  let km = campusKm;
  const distance = el('p','','muted');
  distance.hidden = true;
  const cart = drafts.get(item.id) ?? new Map();
  const previous = purchases.get(item.id);
  if (previous) {
    mode.value = previous.mode;
    trip.mode = previous.mode;
  }
  const panelBody = el('div','','purchase-panel');
  const subtotal = el('p','','purchase-subtotal');
  const add = el('button','加入清單','outline');
  const controls = el('div','','purchase-actions');
  controls.append(subtotal,add);
  const list = el('div','','purchase-log');
  const label = el('p');
  const lines = el('ul');
  list.append(label,lines);
  const finish = el('button','完成點餐','button');
  const reset = el('button','清空本店','outline');
  const actions = el('div','','purchase-actions');
  actions.append(reset,finish);
  const feedback = el('p','','purchase-feedback');
  feedback.setAttribute('role','status');
  const result = el('div','','order-summary');
  result.setAttribute('role','status');
  const note = el('p','','muted order-note');
  for (const button of [add,finish,reset]) button.type='button';
  panelBody.append(controls,list,note,actions,feedback,result);
  panel.append(el('h3','點餐'),fields,selectedItem,distance,panelBody);
  // 草稿只記錄餐點。結帳才計算餐點及本店一次往返，保留未四捨五入的數值。
  let done = !!previous && !cart.size;
  function selected() {
    const choice = choices[pick.selectedIndex];
    const quantity = portions.valueAsNumber;
    if (!choice?.profile || !portions.validity.valid || choice.disabled) return null;
    return { ...choice, quantity };
  }
  function drawList() {
    list.hidden = !cart.size;
    label.textContent = done ? '本店已點品項' : '本店清單';
    lines.replaceChildren();
    for (const [key,line] of cart) {
      const row = el('li');
      const cost = line.unitPrice == null ? line.price : money(line.unitPrice * line.quantity);
      row.append(el('span',line.name + ' × ' + line.quantity),el('span',cost));
      const remove = el('button','移除','remove-line');
      remove.type = 'button';
      remove.setAttribute('aria-label','移除 ' + line.name);
      remove.addEventListener('click',() => {
        cart.delete(key);
        if (!cart.size) drafts.delete(item.id);
        feedback.textContent = '';
        drawList();
        refresh();
      });
      row.append(remove);
      lines.append(row);
    }
  }
  function refresh() {
    const choice = choices[pick.selectedIndex];
    const pending = selected();
    add.disabled = !done && !pending;
    finish.disabled = done || (!pending && !cart.size) || km == null;
    reset.disabled = !cart.size && !purchases.has(item.id);
    reset.hidden = reset.disabled;
    subtotal.hidden = done;
    selectedItem.hidden = done;
    subtotal.textContent = !choice || choice.disabled ? '此項目不能單獨點選' :
      !pending ? '請輸入 1–99 份整數' : choice.unitPrice == null ? choice.price :
      '小計 ' + money(choice.unitPrice * pending.quantity);
    selectedItem.replaceChildren();
    if (choice) {
      const price = choice.source ? link(choice.price,choice.source) : el('span',choice.price);
      price.classList.remove('button');
      selectedItem.append(el('strong',choice.name),' · ',price);
    }
    note.textContent = km == null ? '往返路線未取得，請稍候或切換回校區距離。' :
      cart.size ? '只結算清單內的品項。想加點，請先按「加入清單」。' :
      '單點可直接完成點餐。多樣餐點請先逐項加入清單。';
    note.hidden = done && km != null;
    finish.textContent = done ? '已完成點餐' : '完成點餐';
    add.textContent = done ? '繼續加點' : '加入清單';
    result.hidden = !done || km == null;
    if (!done) result.replaceChildren();
  }
  function addItem() {
    const line = selected();
    if (!line) return;
    const key = pick.value;
    line.quantity += cart.get(key)?.quantity ?? 0;
    cart.set(key,line);
    drafts.set(item.id,cart);
    done = false;
    feedback.textContent = '';
    portions.value = '1';
    drawList();
    refresh();
  }
  function receipt(store) {
    result.replaceChildren(
      el('p',store.quantity + ' 份 · ' + storePrice(store) + ' · ' + modes[store.mode][0] + '往返一次'),
      el('strong','本店總碳排放約 ' + mealAmount(store.carbon)),
      el('p',[...store.lines.values()].map(line => line.name + ' × ' + line.quantity).join('、'),'receipt-items')
    );
    if (store.unpriced) result.append(el('small','未定價品項已計入總碳排，金額只加總標價品項。'));
  }
  add.addEventListener('click',() => {
    if (done) { edit(); return; }
    addItem();
  });
  finish.addEventListener('click',() => {
    if (finish.disabled || done || km == null) return;
    if (!cart.size) addItem();
    if (!cart.size) return;
    const store = purchases.get(item.id) ?? {count:0,quantity:0,total:0,meal:0,unpriced:false,lines:new Map()};
    for (const [key,line] of cart) {
      const {name,unitPrice,quantity,profile} = line;
      const recorded = store.lines.get(key) ?? {name,quantity:0};
      recorded.quantity += quantity;
      store.lines.set(key,recorded);
      store.quantity += quantity;
      if (unitPrice == null) store.unpriced = true;
      else store.total += quantity * unitPrice;
      store.meal += estimateMeal(profile,1).total * quantity;
    }
    store.mode = mode.value;
    store.carbon = store.meal + km * modes[store.mode][1];
    store.count++;
    // 重新加入同一間店時，把最新完成的訂單移到 Map 尾端。
    purchases.delete(item.id);
    purchases.set(item.id,store);
    trip.completed = true;
    cart.clear();
    drafts.delete(item.id);
    done = true;
    feedback.textContent = '已完成點餐';
    drawList();
    refresh();
    receipt(store);
    renderCards(true);
  });
  reset.addEventListener('click',() => {
    cart.clear();
    drafts.delete(item.id);
    purchases.delete(item.id);
    trip.completed = false;
    done = false;
    feedback.textContent = '已清空本店紀錄';
    drawList();
    refresh();
    renderCards(true);
  });
  function edit() {
    done = false;
    feedback.textContent = '';
    refresh();
  }
  for (const control of [pick,portions]) {
    control.addEventListener('input',edit);
    control.addEventListener('change',edit);
  }
  function updateTripTotal() {
    refresh();
    if (!done || km == null) return;
    const store = purchases.get(item.id);
    store.mode = mode.value;
    store.carbon = store.meal + km * modes[store.mode][1];
    receipt(store);
    renderCards();
  }
  mode.addEventListener('change',() => {
    trip.mode = mode.value;
    trip.refresh?.();
    if (!trip.located) updateTripTotal();
  });
  trip.update = (meters,description) => {
    km = trip.located ? (meters == null ? null : meters / 1000) : campusKm;
    distance.textContent = description;
    distance.hidden = !trip.located;
    updateTripTotal();
  };
  drawList();
  refresh();
  if (done) receipt(previous);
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
      const meters = destination ? straightDistance(origin,destination) * 2000 : null;
      trip.update(meters, meters == null ? '無門市座標，請恢復校區距離再完成點餐。' :
        '公車情境，往返直線距離約 ' + (meters/1000).toFixed(2) + ' km，未計繞路與轉乘。');
      return;
    }
    if (!destination) {
      status.textContent = 'Google 地圖以店名搜尋，請確認門市。';
      trip.update(null,'門市沒有可用座標，請恢復校區距離再完成點餐。');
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

function buildWordMenu(item) {
  const section=el('details','','word-menu');
  const menu=storefrontMenus[item.id];
  section.append(el('summary',menu?.sourceText ? (item.id.startsWith('yizhong-') ? '菜單與平台參考價' : '菜單及優惠說明') : '菜單資料來源說明'));
  if(item.menuURL){
    section.append(el('p','節錄公開菜單，平台參考價可能含促銷，與門市售價不同。贈品不自動計入，實際供應依現場為準。','muted'));
    section.append(link('查看平台菜單 ↗',item.menuURL));
    if(item.offerSource) section.append(' ',link('飲品參考資料 ↗',item.offerSource));
    if(item.extraMenu) section.append(' ',link('同址飲品參考 ↗',item.extraMenu));
  }
  if(menu?.sourceText){
    for(const line of menu.sourceText) { const row=el('p',line); row.style.whiteSpace='pre-line'; section.append(row); }
  } else section.append(el('p','本次 Word 檔未提供此店菜單，暫保留網站原有資料。','muted'));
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
    const scope = item.facilityEvidence[key]?.[3];
    const suffix = scope === 'shared' ? '（共用）' : scope === 'estimated' ? '（推估）' : '';
    const status = available ? '有' : item.amenities[key] === false ? '無' : '待確認';
    statuses.append(el('dt',label),el('dd',status + suffix));
  }
  if(item.checkedOn){
    const details=el('details','','word-menu');
    details.append(el('summary','店家資料來源'),el('p','線上查核 '+item.checkedOn + (item.phone ? ' · '+item.phone : '')),el('p',item.review));
    if(item.reviewSource) details.append(link('查核參考 ↗',item.reviewSource));
    for(const [key,label] of Object.entries(features)){
      const [value,url,info]=item.facilityEvidence[key];
      if(value == null)continue;
      const row=el('p',label+' · '+info+' ');
      if(url)row.append(link('來源 ↗',url));
      details.append(row);
    }
    details.append(el('p','待確認表示公開資料不足。營業與設施依現場公告。','muted'));
    facilities.append(details);
  }
  const actions = el('div','','actions');

  $('detail-body').replaceChildren(
    title,
    ...(item.note ? [el('p',item.note)] : []),
    el('p',[item.address,distanceText(item)].filter(Boolean).join(' · ')),
    el('p', [businessHours[item.id]?.hours?.includes('週') ? null : businessHours[item.id]?.days, businessHours[item.id]?.hours,
      businessHours[item.id]?.closed, businessHours[item.id]?.note].filter(Boolean).join(' · ')),
    buildWordMenu(item),
    buildOrder(item,trip),
    facilities,
    buildSeatEstimate(item)
  );
  if (item.source) {
    actions.append(link(item.sourceName + ' ↗', item.source));
    if(item.photoSource) actions.append(link('照片來源 ↗',item.photoSource));
    if(item.phone) actions.append(link('撥打電話','tel:'+item.phone.replaceAll('-','')));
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
  dialog.addEventListener('close', () => {
    if (trip.completed && $('cards').firstElementChild?.dataset.store === item.id) {
      $('purchase-total').scrollIntoView({block:'start'});
    }
  }, {once:true});
  dialog.showModal();
  $('detail-body').scrollTop = 0;
}

function renderCards(animate = false) {
  const grid = $('cards');
  const previous = new Map([...grid.children].filter(card => !card.querySelector('.static-address')).map(card => [card.dataset.store,card]));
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
  const selectedSort = $('sort').value;
  const sortMode = selectedSort === 'location' && !originPoint ? 'near' : selectedSort;
  const matches = selectRestaurants(pool, $('query').value, selected, sortMode);
  $('status').textContent = matches.length ? '目前顯示 ' + matches.length + ' 間 · 共 ' + restaurants.length + ' 間' : '找不到符合條件的店家。可清除搜尋與篩選。';
  $('reset').hidden = matches.length !== 0;
  if (sortMode === 'location') {
    matches.sort((a,b) => (recommendedDistance(a) ?? Infinity) - (recommendedDistance(b) ?? Infinity));
  }
  // 在目前的篩選結果內置頂已點餐店家，其餘保留使用者選擇的排序。
  if (purchases.size) {
    const rank = new Map([...purchases.keys()].reverse().map((id, index) => [id, index]));
    matches.sort((a, b) => (rank.get(a.id) ?? rank.size) - (rank.get(b.id) ?? rank.size));
  }
  const purchaseTotal = $('purchase-total');
  purchaseTotal.hidden = purchases.size === 0;
  const bought = [...purchases.values()];
  const amount = bought.reduce((sum,store) => sum + store.total,0);
  const carbon = bought.reduce((sum,store) => sum + store.carbon,0);
  const hasUnknown = bought.some(store => store.unpriced);
  purchaseTotal.textContent = !bought.length ? '' :
    '已點餐 ' + bought.length + ' 家 · ' + storePrice({total:amount,unpriced:hasUnknown}) +
    ' · 總碳排放約 ' + mealAmount(carbon) + '（每店各計一次往返）';
  function updateCardPurchase(card, item) {
    const purchase = purchases.get(item.id);
    const details = card.querySelector('.card-purchase');
    details.hidden = !purchase;
    if (!purchase) return;
    details.firstElementChild.textContent = '已點餐 · ' + purchase.quantity + ' 份 · ' + storePrice(purchase);
    details.lastElementChild.textContent = [...purchase.lines.values()].map(({name,quantity}) => name + ' × ' + quantity).join('、');
  }
  const cards = matches.map(item => {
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
    card.id = 'shop-'+shopNumbers.get(item.id);
    const photo = el('img','','food');
    const fallbackPhoto = 'assets/fallback.jpg';
    const customPhoto = shopPhotos[item.id];
    if (item.photoFit === 'contain') photo.classList.add('brand-image');
    photo.alt = customPhoto ? item.name : '';
    if (item.photo) {
      photo.referrerPolicy = 'no-referrer';
      photo.addEventListener('error', () => {
        const poster = el('div','','food shop-poster');
        poster.append(el('span',item.kind),el('strong',item.name),el('small',item.address.replace('臺中市北區','')));
        photo.replaceWith(poster);
      },{once:true});
    } else if (customPhoto) {
      photo.referrerPolicy = 'no-referrer';
      photo.addEventListener('error', () => { photo.src = fallbackPhoto; photo.alt = ''; card.querySelector('.eyebrow').textContent = [item.location, item.kind].filter(Boolean).join(' · '); }, {once:true});
    }
    photo.src = customPhoto || fallbackPhoto;
    photo.loading = 'lazy';
    photo.decoding = 'async';
    const body = el('div','','card-body');
    const title = el('h3',item.name);
    const known = Object.entries(item.amenities).filter(([key,value]) => key !== 'seats' && value === true)
      .map(([key]) => features[key] + (item.facilityEvidence[key][3] === 'shared' ? '（共用）' : item.facilityEvidence[key][3] === 'estimated' ? '（推估）' : ''));
    const detail = el('button','查看店家','outline');
    detail.setAttribute('aria-label','查看店家 ' + item.name);
    detail.addEventListener('click',() => openDetail(item));
    const seats = item.amenities.seats;
    const seatLabel = item.facilityEvidence.seats?.[3] === 'shared' ? '商場共用座位' :
      seats === true ? '有座位' : seats === false ? '無內用座位' : '座位待確認';
    const seatSuffix = item.facilityEvidence.seats?.[3] === 'estimated' ? '（推估）' : '';
    const orderDetails = el('div','','card-purchase');
    orderDetails.append(el('strong'),el('p'));
    const schedule = businessHours[item.id];
    const hours = el('section','','card-hours');
    hours.setAttribute('aria-label','營業資訊');
    hours.append(el('p','營業星期：' + (schedule?.days ?? '待確認')),
      el('p','營業時間：' + (schedule?.hours ?? '待確認')),
      el('p',schedule?.closed ?? '公休日待確認','hours-closed'));
    if (schedule?.note) hours.append(el('p',schedule.note,'hours-note'));
    body.append(el('span',['No. '+shopNumbers.get(item.id),item.location, item.kind].filter(Boolean).join(' · '),'eyebrow'), title, el('p',meta,'muted card-meta'),el('p',[seatLabel + seatSuffix,...known].join(' · '),'tag'),hours,orderDetails,detail);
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
  startLocationRecommendation();
}
function refreshCards() { renderCards(); }
$('status').tabIndex = -1;

$('query').addEventListener('input',refreshCards);
$('features').addEventListener('change',refreshCards);
$('sort').addEventListener('change', () => {
  const sort = $('sort').value;
  if (sort === 'location') return startLocationRecommendation();
  const message = sort === 'near' ? '以三民校區站為起點，按步行去程距離排序。' : '依店家收錄順序排列。';
  stopLocationRecommendation(message, sort);
});
$('kind').addEventListener('change',refreshCards);
$('reset').addEventListener('click',() => { resetFilters(); refreshCards(); $('query').focus(); });
initializeFilters();

for (const jump of document.querySelectorAll('.jump a')) {
  jump.addEventListener('click', () => {
    resetFilters();
    // 跳轉時直接排好圖卡，避免瀏覽器捲到動畫開始前的位置。
    stopLocationRecommendation('已切換為資料原始順序，已點餐的店家仍會置頂。', 'default', false);
    const target = document.getElementById(jump.hash.slice(1));
    target.getAnimations().forEach(animation => animation.cancel());
    target.scrollIntoView({block:'start'});
  });
}
