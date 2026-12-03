'use strict';
const features = { power: '插座', air: '冷氣', wifi: 'Wi-Fi', drink: '飲料', seats: '座位' };
const modes = {
  walk:['步行',0,'walking'],
  bike:['單車',0,'bicycling'],
  scooter:['機車',0.09,'two-wheeler'],
  car:['汽車',0.20,'driving'],
  transit:['大眾運輸',null,'transit']
};
const restaurants = [
  { id:'fried', name:'一中豪大雞排', kind:'炸物', art:'fried', source:'https://yizhong.taiwan-hong.com/store_detail.php?id=5', sourceName:'一中商圈店家頁', note:'商圈資料列有雞排及其他炸物。' },
  { id:'ice', name:'一中豐仁冰', kind:'冰品', art:'ice', source:'https://travel.taichung.gov.tw/zh-tw/Shop/Consume/2495/', sourceName:'臺中市觀光旅遊網', address:'臺中市北區育才街3巷4號之6', note:'市府旅遊網介紹酸梅冰與牛奶冰淇淋。' },
  { id:'half', name:'盧の堡 半月燒餡餅一中直營店', kind:'餡餅', art:'fried' },
  { id:'mung', name:'豐味綠豆沙牛乳專門店一中支店', kind:'飲品', art:'drink', source:'https://travel.taichung.gov.tw/zh-tw/experience/gourmet-guide', sourceName:'臺中市觀光旅遊網', note:'市府美食指南收錄的一中飲品店。', amenities:{drink:true} },
  { id:'tea', name:'阿月紅茶冰', kind:'飲品', art:'drink', amenities:{drink:true} },
  { id:'bean', name:'統元豆花', kind:'甜點', art:'ice' }
];
const directorySources = {
  district: ['https://yizhong.taiwan-hong.com/contact.php', '一中商圈店家名單'],
  mall: ['https://www.chungyo.com.tw/floor', '中友百貨樓層導覽']
};
const menuResearchNotes = {
  'Hello早餐店':'依一中商圈店名搜尋位置。',
  'Morni 莫尼早餐一中店':'菜單與座位參考五權路舊址資料。食記標示已搬遷，前往前請核對新址。'
};
const categoryArt = {
  '早餐':'category-breakfast', '飲品':'category-tea', '甜點':'category-dessert',
  '咖啡與輕食':'category-cafe', '麵食':'category-noodles', '鍋物':'category-hotpot',
  '飯類':'category-rice', '小吃':'category-snack'
};
const seatSources = {
  '樂丘廚房':'https://cutecat8110.github.io/leo-chiu/',
  '海底撈火鍋 中友店':'https://dining.inline.app/zh-tw/region/tw/taichung/hot-pot/'
};
const directoryEntries = [
  ["一心古早味蛋餅", "早餐"],
  ["OT蛋餅一中大本營", "早餐", , , , "directory-OT蛋餅"],
  ["一中街打餅舖烙餅", "早餐"],
  ["酥力蛋餅五權店", "早餐", , , , "directory-朝氣美濃商行"],
  ["晨家", "早餐"],
  ["阿如早餐店", "早餐"],
  ["再睡5分鐘", "飲品"],
  ["多多茶坊", "飲品"],
  ["金色魔法紅茶", "飲品"],
  ["阿里山鐵道紅茶冰", "飲品"],
  ["山裏山外", "飲品"],
  ["Q弟紅豆餅一中店", "甜點"],
  ["王子神谷日式厚鬆餅", "甜點"],
  ["老窗白糖粿", "甜點"],
  ["第一名地瓜球", "甜點"],
  ["艾德咖啡", "咖啡與輕食"],
  ["和記傻瓜麵", "麵食"],
  ["王印製麵", "麵食"],
  ["九州拉麵", "麵食"],
  ["好吃河粉", "麵食"],
  ["好犀利麻辣燙 愛廣場店", "鍋物"],
  ["泰丘鍋物", "鍋物"],
  ["那個鍋", "鍋物"],
  ["全方位自助餐", "飯類"],
  ["古早味便當", "飯類"],
  ["阿六飯筒", "飯類"],
  ["求求辣年糕", "小吃"],
  ["日船章魚燒", "小吃"],
  ["品香滷味燙", "小吃"],
  ["微滷", "小吃"],
  ["日嚐拉麵館", "麵食", "district"],
  ["日日利海盜飯糰", "早餐", "district"],
  ["桐生日式可麗餅", "甜點", "district"],
  ["滷王滷味", "小吃", "district"],
  ["JT燉飯", "飯類", "district"],
  ["海底撈火鍋 中友店", "鍋物", "mall", "臺中市北區三民路三段161號", "中友百貨 14F"]
];
restaurants.push(...directoryEntries.map(([name, kind, key, address, location, id]) => {
  const [source, sourceName] = directorySources[key] ?? [];
  return {
    id: id ?? ('directory-' + name.normalize('NFC')), name, kind, address, art: categoryArt[kind],
    amenities: seatSources[name] ? {seats:true} : undefined,
    seatSource: seatSources[name],
    location: location ?? '三民校區周邊',
    source, sourceName,
    note: menuResearchNotes[name] ?? (sourceName ? '收錄自' + sourceName + '。出發前請確認門市地址與當日營業狀態。' : undefined)
  };
}));
// Category budgets are planning assumptions, not individual shop menus.
const budgetByKind = {
  '早餐':'40–110', '飲品':'35–90', '甜點':'45–150', '冰品':'45–120',
  '咖啡與輕食':'100–300', '麵食':'75–200', '鍋物':'180–420',
  '飯類':'75–200', '小吃':'40–130', '炸物':'60–130', '餡餅':'45–110'
};
const storeReferences = {
  '泰丘鍋物': {
    address:'臺中市北區一中街98號2樓',
    price:'鍋物 NT$238 起（店家公開價）',
    priceSource:'https://page.line.me/230xuydq',
    amenities:{power:true,wifi:true,seats:true},
    seatSource:'https://page.line.me/230xuydq'
  },
  '桐生日式可麗餅': {
    address:'臺中市北區一中街179巷1號'
  },
  '日日利海盜飯糰': {
    address:'臺中市北區三民路三段136-6號',
    price:'辣腸飯糰 NT$90（2024 報導參考）',
    priceSource:'https://www.youtube.com/watch?v=rFrvkUtZ-zU'
  },
  '海底撈火鍋 中友店': {
    budget:'NT$600–1,000／人（多人共鍋預算示意）',
    priceSource:'https://inline.app/order/-LamXb5SAQN7JcJfyRKi%3Ainline-live-2a466/-LfvyxgdSElc1INrAwIM?language=zh-tw'
  }
};
for (const shop of restaurants) {
  Object.assign(shop,storeReferences[shop.name]);
  shop.budget ??= 'NT$' + budgetByKind[shop.kind] + '（同類餐點預算示意）';
}

const facilityResearch = {
  "fried": {
    drink: [null, "https://trade.1111.com.tw/Comp_Info?vNo=249008", "商家資料曾列飲料販售，近期公開價目以炸物為主，現場飲料供應待確認。"],
  },
  "ice": {
    seats: [true, "https://www.jamiemarble.com/blog/post/fengren", "食記記載有遮棚座位。"],
    air: [false, "https://www.jamiemarble.com/blog/post/fengren", "食記記載座位區無冷氣。"],
    drink: [false, "https://www.mirrormedia.mg/story/amp/20170308bus001", "報導記載主要只販售冰品；本欄以單獨販售或提供的飲料為準。"],
  },
  "half": {
    seats: [null, "https://feliz.tw/snack202348/", "同址現場報導有騎樓販售攤位，座位是否對顧客開放未確認。"],
  },
  "mung": {
    drink: [true, "https://www.taichung.io/yizhong/yz-014", "一中支店販售綠豆沙牛乳等飲品。"],
  },
  "tea": {
    drink: [true, "https://i-plaza.com.tw/floor/%E9%98%BF%E6%9C%88%E7%B4%85%E8%8C%B6-4.html", "愛廣場門市頁列有紅茶冰及鮮奶茶。"],
    seats: [true, "https://supertaste.tvbs.com.tw/food/316873", "愛廣場一樓有共用用餐座位。", "shared"],
    air: [true, "https://supertaste.tvbs.com.tw/food/316873", "空調位於愛廣場室內共用用餐區。", "shared"],
  },
  "bean": {
    seats: [true, "https://ifoodie.tw/post/633b990fb4478b72345faf39-%E5%8F%B0%E4%B8%AD%E7%BE%8E%E9%A3%9F%E3%80%90%E7%B5%B1%E5%85%83%E8%B1%86%E8%8A%B1%E3%80%91%EF%BD%9C%E4%B8%80%E4%B8%AD%E8%A1%9750%E5%B9%B4%E8%80%81%E5%AD%97%E8%99%9F", "公開食記記錄室內外合計約 20 席。"],
    drink: [true, "https://images.vocus.cc/f580ebca-4f58-460b-bff7-911ba0ca6866.jpg", "育才門市公開菜單列有綠豆汁、冬瓜茶等飲品。"],
  },
  "directory-三喜蛋餅": {
    seats: [true, "https://lyes.tw/33572794-%E4%B8%89%E5%96%9C%E8%9B%8B%E9%A4%85/", "食記記載東光路店有寬敞的室內座位，並自估約可容納 50 人。"],
    drink: [true, "https://ffuyue.pixnet.net/blog/posts/840618372409397588", "東光路店食記記載販售飲料。"],
  },
  "directory-一心古早味蛋餅": {
    seats: [true, "https://supertaste.tvbs.com.tw/infocard/7753", "錦中街攤位有少量桌位供內用。"],
    air: [false, "https://tong5410.pixnet.net/blog/posts/10343541663-%E3%80%90%E5%8F%B0%E4%B8%AD%E3%80%82%E5%8C%97%E5%8D%80%E3%80%91%E4%B8%80%E5%BF%83%E8%9B%8B%E9%A4%85%EF%BC%8C%E5%8F%B0%E4%B8%AD%E5%82%B3%E7%B5%B1%E8%9B%8B%E9%A4%85%E7%95%8C%E5%90%8D%E5%88%97%E5%89%8D%E8%8C%85%EF%BC%8C%E4%B8%8D%E5%B0%91%E5%A4%96%E5%9C%B0%E4%BA%BA%E9%83%BD%E6%9C%83%E5%B0%88%E7%A8%8B%E4%BE%86%E6%9C%9D%E8%81%96%EF%BC%8C%E5%B0%B1%E7%AE%97%E6%B2%92%E5%86%B7%E6%B0%A3%E4%B9%9F%E6%98%AF%E7%85%A7%E6%A8%A3%E8%A6%81%E4%BE%86%E6%8E%92%E9%9A%8A%E5%90%83%20%28%20%E4%B8%AD%E5%8F%8B%E7%99%BE%E8%B2%A8/%E4%B8%80%E4%B8%AD%E5%95%86%E5%9C%88%29", "錦中街食記記載無冷氣。"],
    drink: [true, "https://bigmouthblog.tw/blog/post/200515", "店家公開菜單列有豆漿及紅茶。"],
  },
  "directory-OT蛋餅": {
    seats: [null, "https://www.walkerland.com.tw/article/view/265094", "只供外帶的食記記載育才街舊址，三民路現址座位待確認。"],
    drink: [true, "https://safood.tw/wp-content/uploads/20220508204040_28.jpg", "菜單列有伯爵紅茶、豆漿與奶茶。"],
  },
  "directory-一中街打餅舖烙餅": {
    seats: [null, "https://www.ytower.com.tw/prj/prj_672/p1.asp", "一中街同址報導介紹小攤點餐，未查到內用桌位資訊。"],
  },
  "directory-朝氣美濃商行": {
    seats: [true, "https://safood.tw/soorieggs", "五權路食記記載有一、二樓內用座位。"],
    air: [null, "https://tw.chickpt.com.tw/job-yMa5BZY8L5JN", "店家徵才資料列有冷氣，顧客座位區是否開放待確認。"],
    drink: [true, "https://www.facebook.com/share/p/188rTqmsbm/", "五權店菜單列有茶飲、豆漿和咖啡。"],
  },
  "directory-晨家": {
    seats: [true, "https://www.walkerland.com.tw/article/view/352903", "一中店食記記載有靠窗吧台及內用桌位。"],
    drink: [true, "https://iding.tw/store/e291aa61", "一中店自取菜單列有紅茶、鮮奶茶及咖啡。"],
  },
  "directory-阿如早餐店": {
    seats: [true, "https://candylife.tw/arubrunch/", "文祥街門面與食記記載有內用桌位。"],
    air: [false, "https://ivychi.com/aru-brunch/", "同店食記記載用餐區無冷氣。"],
    drink: [true, "https://niniandblue.com/blog/post/a-ru-breakfast", "文祥街店菜單有紅茶、豆漿等飲料。"],
  },
  "directory-再睡5分鐘": {
    drink: [true, "https://www.napteazzz.com/recommendations/%E8%8F%9C%E5%96%AEmenu", "品牌官方菜單列有茶飲；一中商圈頁可核對分店地址。"],
  },
  "directory-多多茶坊": {
    drink: [true, "https://www.taichung.io/yizhong/yz-003", "尊賢街店販售多多綠及其他飲品。"],
  },
  "directory-金色魔法紅茶": {
    seats: [false, "https://sharonyes.com/g-colour/", "太平路總店報導明載只供外帶、沒有內用區。"],
    drink: [true, "https://www.taichung.io/yizhong/yz-067", "太平路門市販售紅茶和其他茶飲。"],
  },
  "directory-阿里山鐵道紅茶冰": {
    drink: [true, "https://www.ubereats.com/tw/store/%E4%B8%80%E4%B8%AD%E5%95%86%E5%9C%88-%E9%98%BF%E9%87%8C%E5%B1%B1%E9%90%B5%E9%81%93%E7%B4%85%E8%8C%B6-%E4%B8%89%E6%B0%91%E5%BA%97/fqr7BtPjWDuucZgVFf1pEw", "台中三民店店頁列有紅茶和鮮奶茶，飲料價格使用專案門市菜單。"],
  },
  "directory-山裏山外": {
    seats: [true, "https://candylife.tw/icemountain/", "篤行路店設有少量騎樓座位。"],
    air: [false, "https://candylife.tw/icemountain/", "篤行路是無冷氣的騎樓座位；有室內冷氣的是另一間分店。"],
  },
  "directory-Q弟紅豆餅一中店": {
    seats: [true, "https://supertaste.tvbs.com.tw/food/316873", "一中門市所屬愛廣場有共用用餐座位。", "shared"],
    air: [true, "https://supertaste.tvbs.com.tw/food/316873", "空調位於愛廣場室內共用用餐區。", "shared"],
  },
  "directory-王子神谷日式厚鬆餅": {
    seats: [true, "https://girlsplan.com/wangze/", "一中街 6 號同址食記記載內用空間約 5–6 席。"],
    air: [true, "https://girlsplan.com/wangze/", "一中街 6 號同址食記記載內用區有冷氣。"],
    wifi: [true, "https://ifoodie.tw/restaurant/5d71be37d6895d38018171aa-%E7%8E%8B%E5%AD%90%E7%A5%9E%E8%B0%B7%E6%97%A5%E5%BC%8F%E5%8E%9A%E9%AC%86%E9%A4%85-%E5%8F%B0%E4%B8%AD%E4%B8%80%E4%B8%AD%E5%BA%97", "台中一中店的公開店家頁標示有 Wi-Fi。"],
    drink: [true, "https://piscessister.pixnet.net/blog/posts/16099670469", "一中店菜單列有氣泡飲、茶飲等。"],
  },
  "directory-老窗白糖粿": {
    seats: [null, "https://www.walkerland.com.tw/article/view/350969", "育才南街新店面食記有販售與排隊區，沒有可判定的顧客座位資料。"],
  },
  "directory-第一名地瓜球": {
    seats: [null, "https://feliz.tw/20240322/", "一中街22號現場照片以小攤取餐為主，未查到有無另設座位。"],
  },
  "directory-艾德咖啡": {
    seats: [null, "https://www.chickpt.com.tw/company/Qjnmzn9DMmp9", "太平路一中店的商家簡介說明以外帶式咖啡和茶飲為主，顧客座位未確認。"],
    drink: [true, "https://shin.tw/add-coffee/", "太平路一中店販售咖啡及多款飲料。"],
  },
  "directory-和記傻瓜麵": {
    seats: [true, "https://orange-dog.com/simplemen/", "同址食記記載有室內、室外座位。"],
    air: [true, "https://orange-dog.com/simplemen/", "同址食記記載室內用餐區有冷氣。"],
  },
  "directory-王印製麵": {
    seats: [true, "https://www.dcard.tw/f/food/p/257745848", "2024 年底食記記載店內可入座。"],
    air: [false, "https://travel.yam.com/article/128712", "同店食記記載鐵皮用餐區未設冷氣。"],
  },
  "directory-九州拉麵": {
    seats: [true, "https://pbecky77.pixnet.net/blog/posts/10296074099", "一中店食記記載一、二樓均可用餐。"],
    air: [true, "https://pbecky77.pixnet.net/blog/posts/10296074099", "同址舊食記記載有冷氣，現況以店家為準。"],
    drink: [true, "https://ifoodie.tw/post/662877cceb74c489dedc3350-%E7%99%BE%E5%85%83%E7%BE%8E%E9%A3%9F%E6%8C%91%E6%88%B0-%E5%8F%B0%E4%B8%AD-%E5%8C%97%E5%8D%80-%E4%B9%9D%E5%B7%9E%E6%97%A5%E5%BC%8F%E8%B1%9A%E9%AA%A8%E6%8B%89", "同址食記記載曾提供內用飲料。"],
  },
  "directory-好吃河粉": {
    seats: [true, "https://boo2k.com/%E5%A5%BD%E5%90%83%E6%B2%B3%E7%B2%89/", "太平路門市報導記載有內外桌位。"],
    air: [null, "https://www.dcard.tw/f/food/p/236718000", "舊食記提到冷氣，但所列門牌與專案門市不同，門市冷氣待確認。"],
    drink: [true, "https://shin.tw/goodeat-pho/", "菜單及報導列有泰式奶茶。"],
  },
  "directory-好犀利麻辣燙 愛廣場店": {
    seats: [true, "https://supertaste.tvbs.com.tw/food/316873", "櫃位位於愛廣場一樓，可使用商場共用座位。", "shared"],
    air: [true, "https://supertaste.tvbs.com.tw/food/316873", "愛廣場共用座位區有空調。", "shared"],
  },
  "directory-泰丘鍋物": {
    power: [true, "https://page.line.me/230xuydq", "同址店家官方 LINE 標示提供可用插座。"],
    wifi: [true, "https://page.line.me/230xuydq", "同址店家官方 LINE 標示提供 Wi-Fi。"],
    air: [null, "https://gofunit.com/%E4%B8%80%E4%B8%AD%E8%A1%97%E7%BE%8E%E9%A3%9F/", "報導介紹愛廣場有空調，泰丘店內用餐區未單獨確認。"],
    seats: [true, "https://www.myfunnow.com/zh-tw/funbook/3037413681630/branch", "分店開放內用訂位。"],
    drink: [true, "https://page.line.me/230xuydq", "店家官方 LINE 列自助吧有泰式飲品。"],
  },
  "directory-那個鍋": {
    seats: [true, "https://rankedfood.com/restaurant/%E9%82%A3%E5%80%8B%E9%8D%8B-%E4%B8%80%E4%B8%AD%E5%BA%97/", "太平路一中店報導記載可在店內用餐。"],
    drink: [true, "https://menu02.restaurantguru.com/m0/Taichung--menu-ifq-203.jpg", "同店菜單列有冷泡茶、酸梅汁及奶茶。"],
  },
  "directory-全方位自助餐": {
    seats: [true, "https://taiwan17go.com/fangwei/", "同址食記記載有內用區。"],
    drink: [true, "https://taiwan17go.com/fangwei/", "同址食記記載內用供應飲料。"],
  },
  "directory-古早味便當": {
    seats: [null, "https://maxfoodfun.com/%E3%80%90%E5%8F%B0%E4%B8%AD%E5%8C%97%E5%8D%80%E7%BE%8E%E9%A3%9F%E6%8E%A8%E8%96%A6%E3%80%91%E9%99%B3%E5%8F%A4%E6%97%A9%E5%91%B3%E4%BE%BF%E7%95%B6%EF%BD%9C%E4%B8%80%E4%B8%AD%E8%A1%97%E4%BA%BA%E6%B0%A3/", "同址報導介紹外帶與取餐區，未確認內用座位。"],
  },
  "directory-阿六飯筒": {
    seats: [true, "https://amigo0728.pixnet.net/blog/posts/5071127976", "太平路門市食記記載有內用座位。"],
  },
  "directory-求求辣年糕": {
    seats: [true, "https://www.walkerland.com.tw/article/view/134636", "三民路巷內門市有兩人及四人桌，採現場候位。"],
    drink: [true, "https://megapx-assets.dcard.tw/images/89c110ae-fc1c-4262-b712-c1f5b62699f0/1280.jpeg", "公開菜單列有茶飲、汽水及酒類。"],
  },
  "directory-日船章魚燒": {
    seats: [null, "https://www.taichung.io/yizhong/yz-021", "同址商圈介紹可核對為章魚燒攤位，顧客座位未確認。"],
  },
  "directory-品香滷味燙": {
    seats: [null, "https://feliz.tw/20240305/", "尊賢街報導描述為滷味攤位，未找到可核對的內用資料。"],
  },
  "directory-微滷": {
    seats: [true, "https://ifoodie.tw/post/65aa1f07eb74c4810be76809", "三民路巷內食記記載有單人桌及雙人桌。"],
  },
  "directory-日嚐拉麵館": {
    seats: [true, "https://supertaste.tvbs.com.tw/food/316873", "日嚐一中店位於愛廣場，可使用一樓共用座位。", "shared"],
    air: [true, "https://supertaste.tvbs.com.tw/food/316873", "愛廣場室內共用座位區有空調。", "shared"],
  },
  "directory-日日利海盜飯糰": {
    seats: [null, "https://www.ptt.cc/man/Food/DB9A/D9F3/DA82/M.1069169246.A.775.html", "早年食記記載只供外帶，現址座位配置未確認。"],
    drink: [true, "https://cheer198.pixnet.net/blog/posts/2036743468", "三民路一中店菜單有麥角和奶茶。"],
  },
  "directory-桐生日式可麗餅": {
    seats: [true, "https://yuzhenblog.com/north-food3/", "一中總店食記記載店內外均有座位。"],
    air: [true, "https://yuzhenblog.com/north-food3/", "一中總店食記記載內用區有冷氣。"],
    drink: [true, "https://www.kiryucrepe.com/pages/7", "一中店官方菜單列有咖啡及其他飲品。"],
  },
  "directory-滷王滷味": {
    seats: [null, "https://achingfoodie.tw/echung/", "同址近照可見街邊取餐櫃台，未確認有無內用座位。"],
  },
  "directory-JT燉飯": {
    seats: [true, "https://yizhong.taiwan-hong.com/store_detail.php?id=56&name=JT%E7%87%89%E9%A3%AF", "商圈店家介紹及用餐報導記載有內用座位。"],
    drink: [true, "https://shop.ichefpos.com/store/cBZvIK7l/instore/qrcode?tableName=RDM", "店家自有點餐菜單列有可樂、紅茶及奶茶。"],
  },
  "directory-海底撈火鍋 中友店": {
    seats: [true, "https://www.abic.com.tw/place/view/id/11493", "台中中友店報導記載店內有桌位及候位區。"],
    air: [true, "https://adontrip.com/blog/19193/", "台中中友店食記記載用餐區有空調。"],
    wifi: [true, "https://www.abic.com.tw/place/view/id/11493", "同一分店介紹標示提供無線網路。"],
    drink: [true, "https://www.twcmusa.org/store/%E6%B5%B7%E5%BA%95%E6%92%88%E4%B8%AD%E5%8F%8B%E5%BA%97/", "中友分店的學生會特約資訊記載店內供應特調飲料。"],
    power: [null, "https://c1397nd.pixnet.net/blog/posts/9468000626", "同址食記記載桌邊手機充電線，顧客可用的一般電源插座未確認。"],
  },
};
for (const shop of restaurants) {
  shop.facilityEvidence = facilityResearch[shop.id] ?? {};
  shop.amenities = Object.fromEntries(Object.entries(shop.facilityEvidence)
    .filter(([, [value]]) => value !== null).map(([key, [value]]) => [key, value]));
}

function emissions(km, factor) {
  if (!Number.isFinite(km) || km < 0 || !Number.isFinite(factor) || factor < 0) throw new RangeError('距離與係數必須是非負有限數值');
  return km * 2 * factor;
}
const walkingRoutes = {
  'directory-好犀利麻辣燙 愛廣場店': {address:'臺中市北區一中街96號',source:'https://i-plaza.com.tw/floor/好犀利麻辣燙-20.html',point:[24.149338,120.685251],pointSource:'臺中門牌 GIS',note:'算到愛廣場共用入口。',outMeters:126.3,backMeters:126.3},
  'directory-品香滷味燙': {address:'臺中市北區尊賢街38號',source:'https://www.iceo.com.tw/2024/03/blog-post_37.html',point:[24.1487414,120.6860641],pointSource:'臺中門牌 GIS',note:'採食記記載的尊賢街38號門牌。',outMeters:267.9,backMeters:267.9},
  "fried": {"address":"臺中市北區一中街49號","source":"https://www.taichung.io/yizhong/yz-006","point":[24.1489198,120.684778],"pointSource":"臺中門牌 GIS","note":"","outMeters":161.6,"backMeters":161.6},
  "ice": {"address":"臺中市北區育才街3巷4號之6","source":"https://travel.taichung.gov.tw/zh-tw/shop/consume/2495","point":[24.14896,120.686528],"pointSource":"公開地圖座標","note":"門市座標參考","outMeters":268.1,"backMeters":268.1},
  "half": {"address":"臺中市北區育才南街31號","source":"https://jp.taiwan.net.tw/att/travelCenter/3812.pdf","point":[24.1482107,120.6855471],"pointSource":"臺中門牌 GIS","note":"使用同門牌樓層在市府 GIS 的建物點位","outMeters":286.8,"backMeters":286.8},
  "mung": {"address":"臺中市北區太平路63巷1號","source":"https://www.taichung.io/yizhong/yz-014","point":[24.1475451,120.6843569],"pointSource":"公開地圖座標","note":"門市座標","outMeters":319.7,"backMeters":319.7},
  "tea": {"address":"臺中市北區一中街96號","source":"https://i-plaza.com.tw/floor/","point":[24.149338,120.685251],"pointSource":"臺中門牌 GIS","note":"愛廣場 1F 櫃位，算到商場門牌","outMeters":126.3,"backMeters":126.3},
  "bean": {"address":"臺中市北區育才北路42號","source":"https://merchantlist.i-pass.com.tw/list/index/A20250605143125?page=2189","point":[24.1523653,120.6868451],"pointSource":"臺中門牌 GIS","note":"","outMeters":507.6,"backMeters":507.6},
  "directory-三喜蛋餅": {"address":"臺中市東區東光路64號","source":"https://leonafunlife.com/3likeeggcake/","point":[24.1429182,120.6972965],"pointSource":"臺中門牌 GIS","note":"原一中商圈店搬遷，採東區新址","outMeters":2036.6,"backMeters":2036.6},
  "directory-一心古早味蛋餅": {"address":"臺中市北區錦中街90號","source":"https://www.fonfood.com/store/708042","point":[24.1556487,120.6878233],"pointSource":"臺中門牌 GIS","note":"攤位在 90 號對面，本筆以對側門牌近似","outMeters":843.4,"backMeters":843.4},
  "directory-OT蛋餅": {"address":"臺中市北區三民路三段112號之1","source":"https://footinder.app/places/651d3aa2ac5a91e9055abe39","point":[24.1497029,120.6842559],"pointSource":"臺中門牌 GIS","note":"","outMeters":19.6,"backMeters":19.6},
  "directory-一中街打餅舖烙餅": {"address":"臺中市北區一中街83號","source":"https://www.taichung.io/yizhong/yz-012","point":[24.1492995,120.6849292],"pointSource":"臺中門牌 GIS","note":"","outMeters":148.4,"backMeters":148.4},
  "directory-朝氣美濃商行": {"address":"臺中市北區五權路408號","source":"https://linktr.ee/soorieggs","point":[24.1529237,120.6821579],"pointSource":"臺中門牌 GIS","note":"","outMeters":639.8,"backMeters":639.8},
  "directory-晨家": {"address":"臺中市北區中華路二段131號","source":"https://www.bot.com.tw/Images/File/GetFileId/dd8db8d2-321d-47b2-913b-719c3761afcb","point":[24.149015,120.6804506],"pointSource":"臺中門牌 GIS","note":"","outMeters":505.7,"backMeters":505.7},
  "directory-阿如早餐店": {"address":"臺中市北區文祥街49號","source":"https://candylife.tw/arubrunch/","point":[24.150586,120.6806025],"pointSource":"臺中門牌 GIS","note":"","outMeters":669.7,"backMeters":669.7},
  "directory-輕時代飲品製造所": {"address":"臺中市北區一中街175號","source":"https://datagovtw.com/faden.php?id=B-200141096-00000-1","point":[24.1517738,120.6859765],"pointSource":"臺中門牌 GIS","note":"","outMeters":374.3,"backMeters":374.3},
  "directory-再睡5分鐘": {"address":"臺中市北區尊賢街7號","source":"https://maxfoodfun.com/napteazzz-taichung/","point":[24.1487604,120.6853224],"pointSource":"臺中門牌 GIS","note":"路網接點離門市座標約 36 公尺。","outMeters":242.4,"backMeters":242.4},
  "directory-多多茶坊": {"address":"臺中市北區尊賢街38號","source":"https://ac.nutc.edu.tw/var/file/77/1077/attach/37/pta_75943_2622204_93306.pdf","point":[24.1487414,120.6860641],"pointSource":"臺中門牌 GIS","note":"","outMeters":267.9,"backMeters":267.9},
  "directory-金色魔法紅茶": {"address":"臺中市北區太平路133號","source":"https://travel.taichung.gov.tw/content/files/High-quality-restaurants.pdf","point":[24.1484829,120.6824234],"pointSource":"臺中門牌 GIS","note":"","outMeters":319.1,"backMeters":319.1},
  "directory-阿里山鐵道紅茶冰": {"address":"臺中市北區三民路三段112號之1","source":"https://www.foodpanda.com.tw/restaurant/n3lk/shui-yun-cha-tang-a-li-shan-tie-dao-hong-cha-tai-zhong-san-min-dian/reviews","point":[24.1497029,120.6842559],"pointSource":"臺中門牌 GIS","note":"與另一筆有相同門牌來源，路網距離可能相同","outMeters":19.6,"backMeters":19.6},
  "directory-山裏山外": {"address":"臺中市北區篤行路214號","source":"https://www.fda.gov.tw/tc/includes/GetFile.ashx?id=f638702117983528375&type=4","point":[24.1516443,120.6737625],"pointSource":"臺中門牌 GIS","note":"","outMeters":1404.3,"backMeters":1404.3},
  "directory-Q弟紅豆餅一中店": {"address":"臺中市北區一中街96號","source":"https://supertaste.tvbs.com.tw/amp/food/319294","point":[24.149338,120.685251],"pointSource":"臺中門牌 GIS","note":"商場門牌","outMeters":126.3,"backMeters":126.3},
  "directory-地芋添糖&包心粉圓專賣": {"address":"臺中市北區錦新街28號之3","source":"https://catkissfood.com/%E3%80%90%E5%8F%B0%E4%B8%AD%E5%8C%97%E5%8D%80%E7%BE%8E%E9%A3%9F%E3%80%91%E5%9C%B0%E8%8A%8B%E6%B7%BB%E7%B3%96-%E9%9A%B1%E8%BA%AB%E4%B8%80%E4%B8%AD%E7%9B%8A%E6%B0%91%E5%95%86%E5%9C%88%EF%BC%8C/","point":[24.153111,120.6878207],"pointSource":"臺中門牌 GIS","note":"","outMeters":883.7,"backMeters":883.7},
  "directory-王子神谷日式厚鬆餅": {"address":"臺中市北區一中街6號","source":"https://www.youtube.com/watch?v=dqZ9LseJ5dU","point":[24.1465566,120.6840037],"pointSource":"臺中門牌 GIS","note":"","outMeters":437.2,"backMeters":437.2},
  "directory-老窗白糖粿": {"address":"臺中市北區育才南街20號","source":"https://www.youtube.com/watch?v=dqZ9LseJ5dU","point":[24.148268,120.6859917],"pointSource":"臺中門牌 GIS","note":"","outMeters":326.4,"backMeters":326.4},
  "directory-第一名地瓜球": {"address":"臺中市北區一中街22號","source":"https://lyes.tw/33455317-%E7%AC%AC%E4%B8%80%E5%90%8D%E5%9C%B0%E7%93%9C%E7%90%83/","point":[24.1470234,120.6841975],"pointSource":"臺中門牌 GIS","note":"","outMeters":379.4,"backMeters":379.4},
  "directory-樂丘廚房": {"address":"臺中市北區一中街96號","source":"https://gototravel.tw/taichung-leochiu-restaurant/","point":[24.149338,120.685251],"pointSource":"臺中門牌 GIS","note":"食記所載愛廣場 2F，算到商場門牌","outMeters":126.3,"backMeters":126.3},
  "directory-艾德咖啡": {"address":"臺中市北區太平路81號之1","source":"https://shin.tw/add-coffee/","point":[24.1479905,120.6838984],"pointSource":"臺中門牌 GIS","note":"","outMeters":289.4,"backMeters":289.4},
  "directory-和記傻瓜麵": {"address":"臺中市北區太平路119號","source":"https://taiwan17go.com/taipingroad/","point":[24.1483887,120.6826475],"pointSource":"臺中門牌 GIS","note":"","outMeters":262,"backMeters":262},
  "directory-王印製麵": {"address":"臺中市北區太平路65號之1","source":"https://supertaste.tvbs.com.tw/amp/food/319294","point":[24.1476204,120.6844015],"pointSource":"臺中門牌 GIS","note":"","outMeters":319.1,"backMeters":319.1},
  "directory-九州拉麵": {"address":"臺中市北區三民路三段120巷1號","source":"https://www.google.com/maps/dir/?api=1&origin=24.1513378%2C120.6824302&destination=24.1499902%2C120.6845123&travelmode=walking","point":[24.1499902,120.6845123],"pointSource":"公開地圖座標","note":"使用使用者提供的 Google Maps 門市點位","outMeters":76.8,"backMeters":76.8},
  "directory-好吃河粉": {"address":"臺中市北區太平路129號","source":"https://www.youtube.com/watch?v=zXsL1wb9ZL4","point":[24.1484589,120.6824854],"pointSource":"臺中門牌 GIS","note":"","outMeters":280.2,"backMeters":280.2},
  "directory-泰丘鍋物": {"address":"臺中市北區一中街98號","source":"https://page.line.me/230xuydq","point":[24.1492907,120.6854358],"pointSource":"臺中門牌 GIS","note":"門市在二樓，算到地面門牌","outMeters":151.2,"backMeters":151.2},
  "directory-那個鍋": {"address":"臺中市北區太平路21號","source":"https://footinder.com.tw/%E5%8F%B0%E4%B8%AD%E5%B8%82%E5%8C%97%E5%8D%80/137739/","point":[24.1474036,120.685397],"pointSource":"臺中門牌 GIS","note":"","outMeters":404.8,"backMeters":404.8},
  "directory-全方位自助餐": {"address":"臺中市北區育才街6巷3號之2","source":"https://taiwan17go.com/fangwei/","point":[24.1499069,120.684888],"pointSource":"臺中門牌 GIS","note":"","outMeters":117.2,"backMeters":117.2},
  "directory-古早味便當": {"address":"臺中市北區一中街86號","source":"https://niniandblue.com/blog/post/chenbox","point":[24.1491281,120.685079],"pointSource":"臺中門牌 GIS（相鄰點）","note":"攤位無獨立 GIS 點位，以同側一中街90號近似","outMeters":136.1,"backMeters":136.1},
  "directory-阿六飯筒": {"address":"臺中市北區太平路109號","source":"https://taiwan17go.com/taipingroad/","point":[24.1483722,120.6828769],"pointSource":"臺中門牌 GIS","note":"","outMeters":239.6,"backMeters":239.6},
  "directory-健美先生-激炸滷味": {"address":"臺中市北區三民路三段111號","source":"https://www.youtube.com/watch?v=F_IhT_esNQk","point":[24.1477517,120.6829802],"pointSource":"臺中門牌 GIS","note":"","outMeters":258.3,"backMeters":258.3},
  "directory-求求辣年糕": {"address":"臺中市北區三民路三段126巷4號","source":"https://tw.chickpt.com.tw/job-Dlk0lK4V85G2","point":[24.1502093,120.6848221],"pointSource":"臺中門牌 GIS","note":"","outMeters":126.3,"backMeters":126.3},
  "directory-日船章魚燒": {"address":"臺中市北區育才街27號之1","source":"https://www.taichung.io/yizhong/yz-021","point":[24.1492363,120.6848329],"pointSource":"公開地圖座標","note":"門市座標","outMeters":115.5,"backMeters":115.5},
  "directory-微滷": {"address":"臺中市北區三民路三段201巷18號","source":"https://ifoodie.tw/post/65aa1f07eb74c4810be76809","point":[24.153478,120.6849269],"pointSource":"臺中門牌 GIS","note":"","outMeters":508.8,"backMeters":508.8},
  "directory-日嚐拉麵館": {"address":"臺中市北區一中街96號","source":"https://i-plaza.com.tw/floor/","point":[24.149338,120.685251],"pointSource":"臺中門牌 GIS","note":"愛廣場1樓26號櫃，算到商場門牌","outMeters":126.3,"backMeters":126.3},
  "directory-日日利海盜飯糰": {"address":"臺中市北區三民路三段136號之6","source":"https://yizhong.taiwan-hong.com/store_detail.php?id=35","point":[24.1507362,120.6847923],"pointSource":"臺中門牌 GIS","note":"","outMeters":139.5,"backMeters":139.5},
  "directory-桐生日式可麗餅": {"address":"臺中市北區一中街179巷1號","source":"https://www.kiryucrepe.com/pages/7","point":[24.1519589,120.6860408],"pointSource":"公開地圖座標","note":"門市座標參考","outMeters":394.9,"backMeters":394.9},
  "directory-滷王滷味": {"address":"臺中市北區一中街83號之3","source":"https://yizhong.taiwan-hong.com/store_detail.php?id=46","point":[24.1492995,120.6849292],"pointSource":"臺中門牌 GIS（相鄰點）","note":"支號無獨立 GIS 點位，以同側一中街83號近似","outMeters":148.4,"backMeters":148.4},
  "directory-JT燉飯": {"address":"臺中市北區一中街97號","source":"https://www.taichung.io/yizhong/yz-036","point":[24.1501809,120.6853392],"pointSource":"公開地圖座標","note":"門市座標","outMeters":187.2,"backMeters":187.2},
  "directory-海底撈火鍋 中友店": {"address":"臺中市北區三民路三段161號","source":"https://www.chungyo.com.tw/floor","point":[24.1522,120.6847],"pointSource":"公開地圖座標","note":"中友百貨 14F，算到百貨建物點位","outMeters":482.8,"backMeters":482.8},
};
for (const shop of restaurants) {
  const walking = walkingRoutes[shop.id];
  if (walking) {
    shop.walking = walking;
    shop.address = walking.address;
  }
}
function roundTripDistance(shop) {
  if (shop.walking) return (shop.walking.outMeters+shop.walking.backMeters) / 1000;
  return null;
}
function selectRestaurants(list, query, selected, sorting) {
  const keyword = query.trim().toLocaleLowerCase();
  const matches = list.filter(({name,kind,amenities}) =>
    (name + ' ' + kind).toLocaleLowerCase().includes(keyword) &&
    selected.every(key => amenities?.[key] === true));
  return sorting === 'near' ? matches.sort((a,b) => (a.walking?.outMeters ?? Infinity) - (b.walking?.outMeters ?? Infinity)) : matches;
}
function mapEmbedUrl(restaurant, origin) {
  const url = new URL('https://www.google.com/maps');
  const destination = restaurant.name + ' ' + (restaurant.address ?? '臺中市北區 一中商圈');
  const query = {q:origin ? origin.join(',') : destination,z:'17'};
  url.search = new URLSearchParams({...query,output:'embed',hl:'zh-TW'});
  return url.href;
}
function googleDirectionsUrl(restaurant, mode, origin) {
  const destination = restaurant.name + ' ' + (restaurant.address ?? '臺中市北區 一中商圈');
  const campus = '國立臺中科技大學三民校區 臺中市北區三民路三段129號';
  const url = new URL('https://www.google.com/maps/dir/');
  url.search = new URLSearchParams({
    api:'1',origin:origin ? origin.join(',') : campus,destination,travelmode:modes[mode][2]
  });
  return url.href;
}
function googleDirectionsEmbedUrl(restaurant, mode, origin) {
  const {searchParams} = new URL(googleDirectionsUrl(restaurant,mode,origin));
  const url = new URL('https://www.google.com/maps');
  url.search = new URLSearchParams({
    saddr:searchParams.get('origin'),daddr:searchParams.get('destination'),
    dirflg:{walk:'w',bike:'b',scooter:'l',car:'d',transit:'r'}[mode],output:'embed',hl:'zh-TW'
  });
  return url.href;
}
const shopPoints = {
  '一中豐仁冰':[24.14896,120.686528],
  '豐味綠豆沙牛乳專門店一中支店':[24.14754,120.68437],
  '桐生日式可麗餅':[24.15196,120.68604],
  '海底撈火鍋 中友店':[24.15220,120.68470]
};
function straightDistance(from,to) {
  const radians = Math.PI / 180;
  const [a,b] = from.map(value => value * radians);
  const [c,d] = to.map(value => value * radians);
  const chord = Math.sin((c-a)/2)**2 + Math.cos(a)*Math.cos(c)*Math.sin((d-b)/2)**2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1,chord)));
}
// Menu names come from the linked listing. Recipe weights and energy are classroom models.
const storeMenus = {
  '一中豪大雞排': {source:'https://yizhong.taiwan-hong.com/store_detail.php?id=5', items:[['雞排','chicken'],['香酥魷魚','friedSquid'],['花枝丸','friedFishBalls']]},
  '一中豐仁冰': {source:'https://travel.taichung.gov.tw/zh-tw/shop/consume/2495', items:[['豐仁冰（酸梅冰沙）','ice'],['乾豐仁冰（平日限定）','dryIce','https://pbear.tw/一中豐仁冰/'],['酸梅冰','plumIce','https://pbear.tw/一中豐仁冰/']]},
  '豐味綠豆沙牛乳專門店一中支店': {source:'https://www.taichung.io/yizhong/yz-014', items:[['綠豆沙牛乳','milk'],["大甲芋泥鮮奶","taroMilk","https://lizzzstyle.tw/fengweilocaldrinks/"]]},
  '阿月紅茶冰': {source:'https://i-plaza.com.tw/floor/阿月紅茶-4.html', items:[['紅茶冰','tea'],['白玉珍珠鮮奶茶','doubleQMilkTea']]},
  '泰丘鍋物': {source:'https://page.line.me/230xuydq', items:[
    ['青焰綠咖哩鍋底','thaiGreen'],['皇家冬蔭鍋底','thaiTomYum'],['濃純豚骨牛奶鍋底','thaiMilk']
  ]},
  '桐生日式可麗餅': {source:'https://www.foodpanda.com.tw/restaurant/z1ix/tong-sheng-ri-shi-ke-li-bing', items:[
    ['香蕉巧克','bananaCrepe'],['黑胡椒牛肉','beefCrepe'],['精品拿鐵咖啡','coffee']
  ]},
  '王印製麵': {source:'https://supertaste.tvbs.com.tw/amp/food/319294', items:[['麻辣乾麵','spicyNoodles'],['牛肉湯麵','beefBrothNoodles','https://woman.udn.com/woman/story/123162/8569717']]},
  '日日利海盜飯糰': {source:'https://www.youtube.com/watch?v=rFrvkUtZ-zU', items:[['海盜辣腸飯糰','pirateRice'],['招牌海盜飯糰','plainPirateRice','https://cheer198.pixnet.net/blog/posts/2036743468']]},
  '日船章魚燒': {source:'https://www.yizhong.taiwan-hong.com/contact.php', items:[['章魚小丸子','snack'],['芥末海苔章魚小丸子','wasabiTakoyaki','https://www.foodpanda.com.tw/en/restaurant/hew1/ri-chuan-zhang-yu-xiao-wan-zi-tai-zhong-zhong-dian']]},
  '海底撈火鍋 中友店': {source:'https://inline.app/order/-LamXb5SAQN7JcJfyRKi%3Ainline-live-2a466/-LfvyxgdSElc1INrAwIM?language=zh-tw', items:[['撈麵','handPulledNoodles'],["撈派滑牛肉","slicedBeef","https://www.fonfood.com/store/2130080"],["梅花豬肉","slicedPork","https://www.fonfood.com/store/2130080"],["油條","friedDough","https://www.fonfood.com/store/2130080"]]},
  "盧の堡 半月燒餡餅一中直營店": {source:"https://travel.taichung.gov.tw/zh-tw/shop/consume/3702", items:[["玉米起司蛋半月燒",'halfCorn'],["半月燒牛肉餡餅","halfBeef","https://news.ustv.com.tw/food/shop/1165"],["半月燒豬肉餡餅","halfPork","https://news.ustv.com.tw/food/shop/1165"],["半月燒雞肉餡餅","halfChicken","https://news.ustv.com.tw/food/shop/1165"]]},
  "統元豆花": {source:"https://vocus.cc/article/68255b63fd89780001d5a4f2", items:[["綜合豆花",'soyPudding'],["花生豆花","peanutSoy","https://www.ubereats.com/tw/store/統元豆花-一中店/clD40z6VTyqq1OyL8weGQA"],["粉圓豆花","bobaSoy","https://www.ubereats.com/tw/store/統元豆花-一中店/clD40z6VTyqq1OyL8weGQA"]]},
  "一心古早味蛋餅": {source:"https://www.taichung.gov.tw/umbraco/Surface/GetFile/GetDownloadFileS?cid=2511222&fileLocation=%2Fmedia%2F1002322%2F00-s-%E5%96%AE-2023-%E6%BC%BE%E5%8F%B0%E4%B8%AD-no28-1201.pdf", items:[["起司蛋餅",'cheesePancake'],["原味蛋餅","pancake"]]},
  'Morni 莫尼早餐一中店': {source:'https://www.ubereats.com/tw/store/morni-莫尼早餐-台中一中店/XdIscju3Tse437rvD4q5vg', items:[['燻雞蛋餅','smokedChickenPancake'],['德式香腸蛋餅','sausagePancake'],['和風鍋燒意麵','hotPotNoodles']]},
  "多多茶坊": {source:"https://niniandblue.com/blog/post/183497877", items:[["小黑（金桔梅子綠茶）",'kumquatTea'],["多多綠","yogurtGreenTea","https://www.taichung.io/yizhong/yz-003"],["泡沫紅茶","tea","https://www.jamiemarble.com/blog/post/duoduo-tea"]]},
  "Q弟紅豆餅一中店": {source:"https://kenji.life/qd-redcake/", items:[["原味紅豆餅",'redBeanCake'],['傳統奶油','custardCake'],['花生麻糬','peanutCake']]},
  "地芋添糖&包心粉圓專賣": {source:"https://lyes.tw/32373238-%E5%9C%B0%E8%8A%8B%E6%B7%BB%E7%B3%96/", items:[["包心粉圓",'filledTapioca'],["桂花粉粿挫冰","jellyIce"]]},
  "老窗白糖粿": {source:"https://taiwan17go.com/retrowindow0830/", items:[["花生白糖粿",'sugarCake'],["紫地瓜白糖粿","purpleCake","https://2afoodie.com/retrowind0w/"],["抹茶白糖粿","matchaCake","https://2afoodie.com/retrowind0w/"]]},
  "第一名地瓜球": {source:"https://taiwan17go.com/qqball/", items:[["地瓜球（小份）",'sweetPotatoBalls'],["地瓜球（大份）","largeSweetPotatoBalls","https://huablog.tw/qqball/"]]},
  "樂丘廚房": {source:"https://nivoselab.com/leochiu2/", items:[["珍珠奶茶舒芙蕾鬆餅",'souffle'],["貝殼干貝明太子海鮮義大利麵","scallopPasta","https://havefunday.com/taiwan-foods/taichung-foods-54/"],["冰拿鐵咖啡","coffee","https://www.fonfood.com/store/6763655"]]},
  '九州拉麵': {source:'https://www.walkerland.com.tw/article/view/220330', items:[
    ['奶油拉麵','butterRamen'],['招牌拉麵','tonkotsu'],['味噌拉麵','misoRamen'],
    ['麻辣拉麵','spicyRamen'],['泡菜拉麵','kimchiRamen'],['鮑魚拉麵','abaloneRamen']
  ]},
  '好犀利麻辣燙 愛廣場店': {source:'https://i-plaza.com.tw/floor/好犀利麻辣燙-20.html',items:[['極品麻辣鴨血臭豆腐','duckBloodTofu']]},
  '品香滷味燙': {source:'https://tainanfoodeat.blogspot.com/2025/12/luwei-pinxiang.html',items:[['骨仔肉','braisedPork'],['青菜','braisedGreens']]},
  'Hello早餐店': {modeled:true,items:[['原味蛋餅（情境）','pancake'],['肉蛋吐司（情境）','porkToast'],['紅茶（情境）','tea']]},
  "那個鍋": {source:"https://www.ubereats.com/tw/store/%E9%82%A3%E5%80%8B%E9%8D%8B-%E4%B8%80%E4%B8%AD%E5%BA%97/ldm-A67HTceLIiquCgn6QQ", items:[["那個麵",'garlicNoodles'],['豆腐','braisedTofu'],['神級奶茶','milkTea']]},
  "日嚐拉麵館": {source:"https://www.google.com/maps/place/%E6%97%A5%E5%9A%90%E6%8B%89%E9%BA%B5%E9%A4%A8-%E4%B8%80%E4%B8%AD%E5%BA%97/@24.1493921,120.6850561,3a,75y,90t/data=!3m8!1e2!3m6!1sCIABIhBacpfDHVu5FymnvB19yxCJ!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FANWiy9QF7IWrRYKDHe8xbI_KOlXdqct4fb7aaU5BknhJ8e3ma_W0bBOUmdxcqq2ev4kFZakRwBfWPVGNSeriGBNIzWkYgvHYCmLGt_R_4hhpb9LiQTP-DLMYdnNd5umhTJCvyUkldqloY1JzcqaK%3Dw203-h296-k-no!7i2024!8i2956!4m7!3m6!1s0x34693d48826fc381:0x368f6612c076265b!8m2!3d24.1493425!4d120.6852026!10e5!16s%2Fg%2F11lycg86r1?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D", items:[["九州豚骨拉麵",'tonkotsu'],['蒜香味噌拉麵','misoRamen']]},
  "JT燉飯": {source:"https://ivychi.com/jtrisotto/", items:[["煤礦工培根起司義大利麵",'carbonara'],["宇治抹茶蝦仁培根燉飯","shrimpMatchaRice"],["陽光夏威夷／明太子章魚燒雙拼披薩","seafoodPizza"]]},
  "OT蛋餅一中大本營": {source:"https://www.youtube.com/watch?v=B80Gl3tRJy8", items:[["起司雞塊蛋餅",'otEgg'],["芋泥肉鬆蛋餅","taroEgg"],["原味蛋餅","pancake","https://www.ubereats.com/tw-en/store/一中商圈-ot蛋餅/oGSN3EpkTwSL8Zba4aK9XQ"]]},
  '三喜蛋餅': {source:'https://leonafunlife.com/3likeeggcake/', items:[['古早味麵糊蛋餅','pancake'],['泡菜蛋餅','kimchiPancake'],['鮪魚蛋餅','tunaPancake']]},
  "好吃河粉": {source:"https://shin.tw/goodeat-pho/", items:[["嫩牛肉湯河粉",'beefPho'],["泰式打拋豬飯","basilPorkRice"],["招牌炸春捲","springRoll"],["泰式奶茶","milkTea"]]},
  "求求辣年糕": {source:"https://www.518.com.tw/company-5l06BO.html", items:[["辣炒年糕",'tteok'],["起司辣炒年糕鍋","cheeseTteok","https://evavin.com/shop/qiuqiu-tteokbokki-yizhong"],["金馬利","gimmari","https://evavin.com/shop/qiuqiu-tteokbokki-yizhong"]]},
  "王子神谷日式厚鬆餅": {source:"https://www.youtube.com/watch?v=dqZ9LseJ5dU", items:[["日式厚鬆餅",'thickPancake'],["Oreo巧克力舒芙蕾","cookieSouffle","https://www.foodpanda.com.tw/restaurant/utb8/wang-zi-shen-gu-ri-shi-hou-song-bing-tai-zhong-zhong-dian-utb8"],["海鹽焦糖蜜蘋果舒芙蕾","appleSouffle","https://www.foodpanda.com.tw/restaurant/utb8/wang-zi-shen-gu-ri-shi-hou-song-bing-tai-zhong-zhong-dian-utb8"]]},
  "一中街打餅舖烙餅": {source:"https://taiwan17go.com/hitcookie/", items:[["九層塔蛋烙餅",'basilFlatbread'],["起司蛋烙餅","cheesePancake","https://achingfoodie.tw/echung/"],["咖哩豬肉蛋烙餅","curryPorkFlatbread","https://feliz.tw/snack202398/"]]},
  "酥力蛋餅五權店": {source:"https://www.facebook.com/share/p/188rTqmsbm/", items:[["剁椒肉蛋吐司",'porkToast'],["經典奶茶","milkTea"]]},
  "晨家": {source:"https://iding.tw/store/e291aa61", items:[["泡菜雞絲麵",'kimchiNoodles'],["起司薯泥蛋餅","potatoEgg"]]},
  "阿如早餐店": {source:"https://candylife.tw/arubrunch/", items:[["小籠包（4 顆）",'soupDumplings'],["鮪魚玉米起司蛋餅","tunaCornEgg"],["卡拉雞腿蛋餅","crispyChickenEgg"]]},
  "輕時代飲品製造所": {source:"https://ivychi.com/youngertimetea/", items:[["黑糖珍珠鮮奶",'brownSugarMilk'],["初日紅茶","tea"]]},
  "再睡5分鐘": {source:"https://www.foodpanda.com.tw/restaurant/ynha/zai-shui-5fen-zhong-tai-zhong-zhong-dian", items:[["熟八蕎麥歐蕾",'buckwheatMilk'],["日安紅","tea","https://maxfoodfun.com/napteazzz-taichung/"],["日安紅珍珠歐蕾","freshBobaTea","https://vivawei.tw/napteazzz/"],["香芋啵啵","taroBoba","https://vivawei.tw/napteazzz/"]]},
  "金色魔法紅茶": {source:"https://shin.tw/g-colour1/", items:[["香檳皇后",'estateTea'],["香檳皇后拿鐵","freshTea"]]},
  "阿里山鐵道紅茶冰": {source:"https://www.ubereats.com/tw/store/%E4%B8%80%E4%B8%AD%E5%95%86%E5%9C%88-%E9%98%BF%E9%87%8C%E5%B1%B1%E9%90%B5%E9%81%93%E7%B4%85%E8%8C%B6-%E4%B8%89%E6%B0%91%E5%BA%97/fqr7BtPjWDuucZgVFf1pEw", items:[["紅茶冰",'tea'],["冬瓜紅茶","winterTea"],["特濃鮮奶茶","freshTea"],["冬瓜鮮奶","winterMilk"],["珍珠紅茶","bobaTea"],["珍珠奶茶","pearlMilkTea"]]},
  "山裏山外": {source:"https://travel.yam.com/article/128321", items:[["芋泥剉冰",'taroIce'],["綜合豆花","soyPudding","https://www.walkerland.com.tw/article/view/339174"]]},
  "艾德咖啡": {source:"https://maxfoodfun.com/add-coffee/", items:[["雙Q奶茶",'doubleQMilkTea'],["檸檬蘆薈","lemonAloe","https://www.youtube.com/watch?v=4Xwrs2JarLQ"]]},
  "和記傻瓜麵": {source:"https://taiwan17go.com/foolnoodle/", items:[["梅干燒肉拉麵",'porkGreensRamen'],["傻瓜麵","foolNoodles","https://sweetpotato.tw/hutchison-fools-noodles/"],["招牌豆腐","preservedEggTofu"]]},
  "全方位自助餐": {source:"https://taiwan17go.com/fangwei/", items:[["炸雞腿（單點）",'friedDrumstick'],["白飯（小碗）","plainRice"],["古早味紅茶（內用）","tea"]]},
  "古早味便當": {source:"https://niniandblue.com/blog/post/chenbox", items:[["炸雞腿便當",'drumstickBento'],["滷排骨飯","porkChopRice"]]},
  "阿六飯筒": {source:"https://www.ubereats.com/tw-en/store/%E9%98%BF%E5%85%AD%E9%A3%AF%E7%AD%92/qkQ9cYWRS_mzCyWoKqnRkA", items:[["肉燥飯",'mincedPorkRice'],["紫菜湯","seaweedSoup","https://amigo0728.pixnet.net/blog/posts/5071127976"]]},
  "健美先生-激炸滷味": {source:"https://news.ustv.com.tw/food/2405", items:[["冠軍大腸頭",'braisedIntestine'],["芋粿","friedTaroCake","https://taichung.xxxblog.jp/archives/14167305.html"]]},
  "微滷": {source:"https://taiwan17go.com/wq603/", items:[["雞蛋豆腐",'eggTofu'],["雞湯","chickenSoup"]]},
  "滷王滷味": {source:"https://yizhong.taiwan-hong.com/store_detail.php?id=46", items:[["吉士包",'cheeseFishCake']]},
};


const electricityFactor = 0.467;
const mealProfiles = {
  dryIce:{ingredients:[['牛奶冰淇淋',160,3],['蜜花豆',60,1.5],['酸梅糖漿',22,1.5]],kwh:0.12},
  plumIce:{ingredients:[['酸梅糖漿',65,1.5]],kwh:0.06},
  potatoEgg:{ingredients:[['餅皮',60,1.6],['蛋',55,4.5],['薯泥',75,1.1],['起司',18,12],['食用油',8,3]],kwh:0.13},
  foolNoodles:{ingredients:[['麵條',130,1.6],['青蔥與醬料',20,1]],kwh:0.16},
  lemonAloe:{ingredients:[['檸檬汁',45,0.8],['蘆薈',60,1],['糖',25,1.5]],kwh:0.05},
  beefBrothNoodles:{ingredients:[['麵條',130,1.6],['牛肉湯底',250,1.8],['青蔥',10,0.8]],kwh:0.23},
  seaweedSoup:{ingredients:[['大骨湯底',230,1.2],['紫菜',6,2]],kwh:0.13},
  friedTaroCake:{ingredients:[['芋頭',70,1.1],['米粉',26,4],['食用油',13,3]],kwh:0.16},
  curryPorkFlatbread:{ingredients:[['餅皮',75,1.6],['豬肉',60,6],['蛋',55,4.5],['咖哩及油',22,3]],kwh:0.18},
  plainPirateRice:{ingredients:[['糯米（乾重）',95,4],['豬肉片',65,6],['蛋',55,4.5],['菜脯與肉鬆',25,3]],kwh:0.23},
  wasabiTakoyaki:{ingredients:[['麵糊',120,1.6],['章魚',35,5],['海苔芥末與醬料',28,3]],kwh:0.18},
  winterMelon: {ingredients:[['冬瓜糖漿',45,1.5]],kwh:0.07},
  winterTea: {ingredients:[["冬瓜糖漿",45,1.5],["茶葉",5,3.3]],kwh:0.07},
  freshTea: {ingredients:[["鮮奶",160,3],["茶葉",6,3.3],["糖",18,1.5]],kwh:0.07},
  winterMilk: {ingredients:[["鮮奶",160,3],["冬瓜糖漿",45,1.5]],kwh:0.07},
  bobaTea: {ingredients:[["茶葉",5,3.3],["糖",20,1.5],["珍珠",65,1.6]],kwh:0.09},
  pearlMilkTea: {ingredients:[["奶精",22,3],["茶葉",5,3.3],["珍珠",65,1.6]],kwh:0.09},
  freshBobaTea: {ingredients:[["鮮奶",160,3],["茶葉",6,3.3],["珍珠",65,1.6],["糖",18,1.5]],kwh:0.09},
  taroBoba: {ingredients:[["鮮奶",160,3],["芋泥",65,1.1],["粉圓",45,1.6]],kwh:0.1},
  taroMilk: {ingredients:[["鮮奶",180,3],["芋泥",75,1.1]],kwh:0.08},
  yogurtGreenTea: {ingredients:[["發酵乳飲料",90,3],["茶葉",5,3.3],["糖",18,1.5]],kwh:0.06},
  halfBeef: {ingredients:[["麵皮",80,1.6],["牛肉",55,28],["蛋",40,4.5],["食用油",10,3]],kwh:0.15},
  halfPork: {ingredients:[["麵皮",80,1.6],["豬肉",55,6],["蛋",40,4.5],["食用油",10,3]],kwh:0.15},
  halfChicken: {ingredients:[["麵皮",80,1.6],["雞肉",55,7],["蛋",40,4.5],["食用油",10,3]],kwh:0.15},
  taroEgg: {ingredients:[["餅皮",60,1.6],["蛋",55,4.5],["芋泥",50,1.1],["肉鬆",18,6],["食用油",8,3]],kwh:0.13},
  tunaCornEgg: {ingredients:[["餅皮",60,1.6],["蛋",55,4.5],["鮪魚",40,6],["玉米",20,1],["起司",18,12]],kwh:0.13},
  crispyChickenEgg: {ingredients:[["餅皮",60,1.6],["蛋",55,4.5],["雞腿肉",90,7],["裹粉與炸油",25,2.5]],kwh:0.22},
  peanutSoy: {ingredients:[["豆花",180,1.4],["花生",35,2.5],["糖",20,1.5]],kwh:0.09},
  bobaSoy: {ingredients:[["豆花",180,1.4],["珍珠",50,1.6],["糖",20,1.5]],kwh:0.1},
  cookieSouffle: {ingredients:[["麵粉",65,1.6],["蛋",95,4.5],["鮮奶與卡士達",85,3],["巧克力餅乾",25,4]],kwh:0.22},
  appleSouffle: {ingredients:[["麵粉",65,1.6],["蛋",95,4.5],["鮮奶",65,3],["蘋果",65,0.7],["焦糖",22,1.5]],kwh:0.24},
  purpleCake: {ingredients:[["糯米粉",70,4],["紫地瓜",30,0.9],["糖與油",22,2.5]],kwh:0.14},
  matchaCake: {ingredients:[["糯米粉",75,4],["抹茶粉",5,3.3],["糖與油",22,2.5]],kwh:0.14},
  jellyIce: {ingredients:[["粉粿",95,1.6],["糖漿",30,1.5],["配料",35,1.1]],kwh:0.09},
  preservedEggTofu: {ingredients:[["豆腐",130,2],["皮蛋",55,4.5],["小黃瓜和炸醬",30,1.8]],kwh:0.05},
  basilPorkRice: {ingredients:[["白米（乾重）",85,4],["豬肉",95,6],["九層塔與蔬菜",65,0.85],["食用油",12,3]],kwh:0.28},
  springRoll: {ingredients:[["春捲皮",55,1.6],["豬肉",40,6],["蔬菜",70,0.8],["分攤炸油",15,3]],kwh:0.21},
  plainRice: {ingredients:[["白米（乾重）",55,4]],kwh:0.08},
  porkChopRice: {ingredients:[["白米（乾重）",85,4],["豬排",115,6],["蔬菜",110,0.8],["滷汁",30,2]],kwh:0.27},
  cheeseTteok: {ingredients:[["年糕與麵",210,2.2],["魚板",65,4],["起司",35,12],["蔬菜及蛋",90,2.5]],kwh:0.32},
  gimmari: {ingredients:[["冬粉",65,1.6],["海苔與麵衣",25,2],["分攤炸油",15,3]],kwh:0.16},
  chickenSoup: {ingredients:[["雞肉",70,7],["蔬菜",50,0.8]],kwh:0.22},
  shrimpMatchaRice: {ingredients:[["白米（乾重）",95,4],["蝦仁",65,8],["培根",40,6],["乳製品與抹茶",65,3]],kwh:0.28},
  seafoodPizza: {ingredients:[["麵粉",140,1.6],["起司",85,12],["火腿、章魚與明太子",110,6],["鳳梨與醬料",80,1]],kwh:0.41},
  slicedBeef: {ingredients:[["牛肉",110,28]],kwh:0.09},
  slicedPork: {ingredients:[["豬肉",110,6]],kwh:0.09},
  friedDough: {ingredients:[["麵粉",60,1.6],["分攤炸油",14,3]],kwh:0.14},
  scallopPasta: {ingredients:[["義大利麵（乾重）",100,1.6],["干貝與其他海鮮",120,6],["鮮奶油與魚卵醬",60,5]],kwh:0.29},
  friedSquid:{ingredients:[['魷魚',110,5],['裹粉',24,1.6],['分攤炸油',14,3]],kwh:0.18},
  friedFishBalls:{ingredients:[['魚漿',100,4],['分攤炸油',12,3]],kwh:0.13},
  custardCake:{ingredients:[['麵糊',50,1.6],['卡士達餡',40,3]],kwh:0.08},
  peanutCake:{ingredients:[['麵糊',50,1.6],['花生',18,2.5],['麻糬',24,2.5]],kwh:0.08},
  misoRamen:{ingredients:[['麵條',130,1.6],['豬肉',55,6],['味噌與湯底',95,2],['蛋與蔬菜',55,2.5]],kwh:0.25},
  spicyRamen:{ingredients:[['麵條',130,1.6],['豬肉',55,6],['湯底',90,2],['辣油',12,3]],kwh:0.25},
  kimchiRamen:{ingredients:[['麵條',130,1.6],['豬肉',55,6],['泡菜',45,1],['湯底',90,2]],kwh:0.25},
  abaloneRamen:{ingredients:[['麵條',130,1.6],['加工海鮮與火鍋料',55,5],['牛奶湯底',100,3],['蛋與蔬菜',55,2.5]],kwh:0.26},
  duckBloodTofu:{ingredients:[['鴨血',100,3],['臭豆腐',120,2],['麻辣湯底',100,2],['油與調味',18,3]],kwh:0.27},
  braisedPork:{ingredients:[['豬肉',90,6],['滷汁分攤',40,2]],kwh:0.14},
  braisedGreens:{ingredients:[['青菜',130,0.8],['滷汁分攤',30,2]],kwh:0.10},
  braisedTofu:{ingredients:[['板豆腐',120,2],['滷汁分攤',30,2]],kwh:0.12},
  milkTea:{ingredients:[['奶精',22,3],['茶葉',5,3.3],['糖',25,1.5]],kwh:0.06},
  smokedChickenPancake:{ingredients:[['餅皮',60,1.6],['蛋',55,4.5],['燻雞',60,7],['食用油',8,3]],kwh:0.13},
  sausagePancake:{ingredients:[['餅皮',60,1.6],['蛋',55,4.5],['豬肉香腸',55,6],['食用油',8,3]],kwh:0.13},
  hotPotNoodles:{ingredients:[['意麵',90,1.6],['豬肉',40,6],['蛤蜊及火鍋料',65,4],['蔬菜',55,0.8]],kwh:0.23},
  kimchiPancake:{ingredients:[['餅皮',60,1.6],['蛋',55,4.5],['泡菜',35,1],['食用油',8,3]],kwh:0.11},
  tunaPancake:{ingredients:[['餅皮',60,1.6],['蛋',55,4.5],['鮪魚',50,6],['食用油',8,3]],kwh:0.11},
  chicken: {name:'炸雞排', ingredients:[['雞肉',180,7],['裹粉',25,1.6],['分攤炸油',18,3]], kwh:0.24},
  bento: {name:'雞肉便當', ingredients:[['白米（乾重）',85,4],['雞肉',120,7],['蔬菜',120,0.8],['食用油',12,3]], kwh:0.30},
  tofu: {name:'豆腐蔬菜飯', ingredients:[['白米（乾重）',85,4],['豆腐',120,2],['蔬菜',150,0.8],['食用油',12,3]], kwh:0.24},
  pancake: {name:'蛋餅', ingredients:[['蛋',55,4.5],['餅皮',60,1.6],['食用油',8,3]], kwh:0.10},
  ice: {name:'冰淇淋剉冰', ingredients:[['冰淇淋',80,3],['蜜豆',60,1.5],['糖與配料',35,1.5]], kwh:0.10},
  milk: {name:'綠豆沙牛乳', ingredients:[['牛乳',180,3],['綠豆（乾重）',40,1.5],['糖',20,1.5]], kwh:0.08},
  snack: {name:'章魚燒', ingredients:[['麵糊',120,1.6],['章魚',35,5],['油與醬料',20,3]], kwh:0.18},
  coffee: {name:'拿鐵', ingredients:[['牛乳',200,3],['咖啡豆',18,15]], kwh:0.08},
  thaiGreen: {ingredients:[['高湯',350,0.7],['椰奶',85,2.5],['綠咖哩醬',28,2]], kwh:0.24},
  thaiTomYum: {ingredients:[['高湯',400,0.7],['冬蔭香料及調味',40,1.7]], kwh:0.22},
  thaiMilk: {ingredients:[['豚骨高湯',350,1.2],['牛乳',120,3],['調味',20,1.5]], kwh:0.27},
  bananaCrepe: {ingredients:[['餅皮',80,1.6],['香蕉',75,0.9],['巧克力醬',30,6]], kwh:0.12},
  beefCrepe: {ingredients:[['餅皮',80,1.6],['牛肉',70,27],['生菜與美乃滋',45,2]], kwh:0.16},
  spicyNoodles: {ingredients:[['麵條',180,1.6],['麻辣醬與油',30,3],['配菜',60,0.8]], kwh:0.18},
  pirateRice: {ingredients:[['米（乾重）',90,4],['豬里肌與辣腸',95,8],['雞蛋',50,4.5],['配料',35,2]], kwh:0.20},
  handPulledNoodles: {ingredients:[['麵條',150,1.6]], kwh:0.13},

  halfCorn: {ingredients:[["麵皮",85,1.6],["玉米",45,0.8],["起司",25,8],["蛋",50,4.5]], kwh:0.17},
  soyPudding: {ingredients:[["豆花",180,1.6],["紅豆、大豆與薏仁",90,1.6],["糖",20,1.5]], kwh:0.12},
  cheesePancake: {ingredients:[["麵糊",75,1.6],["起司",25,8],["蛋",50,4.5],["油",8,3]], kwh:0.12},
  pepperNoodles: {ingredients:[["麵條",165,1.6],["蛋",50,4.5],["醬料與油",25,2.4]], kwh:0.16},
  kumquatTea: {ingredients:[["茶葉",5,10],["金桔與梅子",35,1.2],["糖",22,1.5]], kwh:0.06},
  redBeanCake: {ingredients:[["麵糊",55,1.6],["紅豆餡",45,1.7]], kwh:0.1},
  filledTapioca: {ingredients:[["粉圓與豆餡",95,1.8],["糖",20,1.5]], kwh:0.12},
  sugarCake: {ingredients:[["糯米粉",85,4],["花生粉與糖",28,2],["分攤炸油",12,3]], kwh:0.18},
  sweetPotatoBalls: {ingredients:[["地瓜",100,0.7],["澱粉與糖",45,1.5],["分攤炸油",12,3]], kwh:0.18},
  largeSweetPotatoBalls: {ingredients:[["地瓜",200,0.7],["澱粉與糖",90,1.5],["分攤炸油",24,3]], kwh:0.36},
  souffle: {ingredients:[["麵粉",90,1.6],["蛋",100,4.5],["牛乳與鮮奶油",100,4],["粉圓與糖",60,1.8]], kwh:0.25},
  butterRamen: {ingredients:[["麵條",165,1.6],["奶油",22,12],["高湯與配菜",400,0.9]], kwh:0.26},
  garlicNoodles: {ingredients:[["麵條",155,1.6],["豬油、蒜末與醬汁",25,3]], kwh:0.14},
  tonkotsu: {ingredients:[["麵條",160,1.6],["叉燒",60,8],["糖心蛋",45,4.5],["高湯、豆皮與配菜",400,1.2]], kwh:0.3},
  carbonara: {ingredients:[["義大利麵",165,1.6],["培根",60,8],["起司與白醬",95,5]], kwh:0.25},
  otEgg: {ingredients:[["餅皮",70,1.6],["蛋",50,4.5],["雞塊",70,7],["起司",20,8]], kwh:0.15},
  beefPho: {ingredients:[["河粉",170,1.8],["牛肉",85,27],["高湯與配菜",350,1]], kwh:0.28},
  tteok: {ingredients:[["年糕",180,4],["醬料",45,2],["配菜",60,0.8]], kwh:0.22},
  thickPancake: {ingredients:[["麵粉",80,1.6],["蛋",85,4.5],["牛乳",60,3],["糖",20,1.5]], kwh:0.2},
  basilFlatbread: {ingredients:[["麵皮",100,1.6],["蛋",50,4.5],["九層塔與醬料",18,1.2],["油",10,3]], kwh:0.15},
  porkToast: {ingredients:[["吐司",75,1.6],["豬肉",70,8],["雞蛋",50,4.5],["剁椒醬",15,2]], kwh:0.16},
  kimchiNoodles: {ingredients:[["雞絲麵",120,1.6],["泡菜",70,1.1],["湯料",250,0.8]], kwh:0.2},
  soupDumplings: {ingredients:[["麵皮",70,1.6],["豬餡",70,8],["蔥與調味",10,1]], kwh:0.12},
  brownSugarMilk: {ingredients:[["鮮奶",260,3],["珍珠",65,1.5],["黑糖",28,1.5]], kwh:0.08},
  buckwheatMilk: {ingredients:[["鮮奶與乳料",220,3],["蕎麥",12,1.4],["糖",22,1.5]], kwh:0.06},
  estateTea: {ingredients:[["茶葉",8,10],["糖",15,1.5]], kwh:0.06},
  taroIce: {ingredients:[["芋頭",130,0.8],["糖",40,1.5],["配料",65,1.8]], kwh:0.12},
  doubleQMilkTea: {ingredients:[["茶葉",6,10],["奶料",100,3],["雙Q配料",65,1.5],["糖",25,1.5]], kwh:0.07},
  porkGreensRamen: {ingredients:[["麵條",170,1.6],["燒肉",70,8],["梅干菜與湯料",300,0.9]], kwh:0.24},
  friedDrumstick: {ingredients:[["雞腿",150,7],["裹粉",20,1.6],["分攤炸油",15,3]], kwh:0.24},
  drumstickBento: {ingredients:[["米（乾重）",85,4],["炸雞腿",145,7],["裹粉與分攤油",30,2.2],["配菜",120,0.8]], kwh:0.28},
  mincedPorkRice: {ingredients:[["白米（乾重）",80,4],["豬肉",65,8],["油與調味",25,2]], kwh:0.19},
  braisedIntestine: {ingredients:[["豬腸",120,8],["分攤炸油",12,3],["滷汁調味",30,1.5]], kwh:0.25},
  eggTofu: {ingredients:[["雞蛋豆腐",100,2.4],["煎油與滷汁",18,2]], kwh:0.14},
  cheeseFishCake: {ingredients:[["魚漿與澱粉",50,3],["起司餡",15,8],["滷汁",15,0.9]], kwh:0.12},
  tea: {name:'紅茶', ingredients:[['茶葉',5,10],['糖',25,1.5]], kwh:0.06}
};
function estimateMeal(profile, portions, kwh = profile.kwh) {
  if (!Number.isInteger(portions) || portions < 1 || portions > 99 ||
      !Number.isFinite(kwh) || kwh < 0 || kwh > 100) throw new RangeError('請輸入有效份數與用電');
  const ingredients = profile.ingredients.reduce((total,[,grams,factor]) => total + grams / 1000 * factor,0) * portions;
  const cooking = kwh * electricityFactor * portions;
  return {ingredients,cooking,total:ingredients+cooking};
}

// Time ranges are Taiwan local time, inferred from the cited observations and opening hours.
const seatingStudies = {
  '九州拉麵': {
    capacity:[18,38],
    capacityBasis:'舊食記記載兩層內用空間，依小型麵店桌位粗估。',
    capacitySource:'https://pbecky77.pixnet.net/blog/posts/10296074099',
    peak:[['12:00','13:30'],['17:30','19:30']],
    peakBasis:'同址食記記載用餐者多為學生，依午晚餐期推估。',
    peakSource:'https://ifoodie.tw/post/662877cceb74c489dedc3350'
  },
  'Morni 莫尼早餐一中店': {
    capacity:[12,28],
    capacityBasis:'依一中店食記所示的室內桌區粗估。',
    capacitySource:'https://starriver0616.pixnet.net/blog/posts/16028844800'
  },
  '三喜蛋餅': {
    capacity:[16,36],
    capacityBasis:'依東光路新址食記記載的寬敞用餐區粗估。',
    capacitySource:'https://safood.tw/sanxi'
  },
  '統元豆花': {
    capacity:[20,20],
    capacityBasis:'2022 年一中門市食記記載室內外約 20 席。',
    capacitySource:'https://ifoodie.tw/post/633b990fb4478b72345faf39',
    peak:[['14:00','17:00'],['18:30','20:00']],
    peakBasis:'依門市食記及冰品甜點用餐情境推估下午茶與晚餐後時段，來源未提供分時統計。',
    peakSource:'https://vocus.cc/article/68255b63fd89780001d5a4f2'
  },
  '一中豐仁冰': {
    capacity:[18,24],
    capacityBasis:'公開評論彙整有約 20 席的觀察，採 18–24 席反映長條座位與擺設變動。',
    capacitySource:'https://rankedfood.com/restaurant/%E4%B8%80%E4%B8%AD%E8%B1%90%E4%BB%81%E5%86%B0/',
    peak:[['14:00','17:00'],['18:30','20:00']],
    peakBasis:'育才街門市報導指出夏季午後與晚餐後較忙，區間由文字描述推估。',
    peakSource:'https://meneiji.tw/taichung-queue-food'
  },
  '微滷': {
    capacity:[8,12],
    capacityBasis:'公開店內照片可見兩張桌子周圍的椅位與兩張高腳椅；視角有遮擋，採 8–12 席粗估。',
    capacitySource:'https://taiwan.sharelife.tw/article_aid-17644.html',
    peak:[['17:30','19:30']],
    peakBasis:'採訪記載尖峰人潮多；依晚餐型湯滷味推估晚餐時段。',
    peakSource:'https://taiwan17go.com/wq603/'
  },
  '阿如早餐店': {
    capacity:[12,18],
    capacityBasis:'同址食記的兩張門面照片可見約十多位內用客與部分空凳。兩張照片視角重疊，採 12–18 席粗估。',
    capacitySource:'https://candylife.tw/arubrunch/',
    peak:[['08:30','11:30']],
    peakBasis:'同址食記記載 10:00 後招牌品項可能售完，平日 11:00 仍客滿。',
    peakSource:'https://candylife.tw/arubrunch/'
  },
  '泰丘鍋物': {
    peak:[['12:00','14:00'],['17:30','20:00']],
    peakBasis:'食記觀察平日中午開店前排隊；訂位平台有 11:30 和 17:00 早鳥場，據此推估之後較忙。',
    peakSource:'https://www.myfunnow.com/zh-tw/funbook/3037413681630/branch',
    observationSource:'https://orange-dog.com/thaihotpot/'
  },
  '海底撈火鍋 中友店': {
    peak:[['12:00','14:00'],['18:00','21:00']],
    peakBasis:'中友店報導指出熱門時段須候位，依聚餐餐期推估午餐與晚餐區間。',
    peakSource:'https://minitrip.tw/p/hai-di-lao-huo-guo-tai-zhong-zhong-you-dian/'
  },
  '樂丘廚房': {
    peak:[['11:30','14:00'],['14:30','16:30']],
    peakBasis:'一中店食記指出假日候位較久；區間以午餐與舒芙蕾下午茶情境推估。',
    peakSource:'https://www.walkerland.com.tw/article/view/186730'
  },
  'JT燉飯': {
    peak:[['12:00','14:00'],['18:00','20:00']],
    peakBasis:'報導指出假日容易滿座、店內有三層用餐區；時段按正餐習慣推估。',
    peakSource:'https://www.ftvnews.com.tw/news/detail/2023B06W0057'
  },
  '和記傻瓜麵': {
    peak:[['11:30','13:30'],['17:30','19:00']],
    peakBasis:'同址食記提到平日午餐常滿，午餐區間依觀察推估，晚餐區間按營業時間推估。',
    peakSource:'https://orange-dog.com/simplemen/'
  },
  '全方位自助餐': {
    peak:[['11:45','13:00'],['17:00','18:30']],
    peakBasis:'食記列營業為 11:30–13:30、16:30–19:30，兩區間取正餐中段推估。',
    peakSource:'https://taiwan17go.com/fangwei/'
  },
  '王印製麵': {
    peak:[['11:45','13:30']],
    peakBasis:'食尚玩家記載中午經過時人多，依午餐區間推估。',
    peakSource:'https://supertaste.tvbs.com.tw/amp/food/319294'
  },
  '求求辣年糕': {
    peak:[['12:00','14:00'],['18:00','20:00']],
    peakBasis:'門市介紹記載現場候位及午晚兩段營業；正餐中段為推估。',
    peakSource:'https://evavin.com/shop/qiuqiu-tteokbokki-yizhong'
  }
};

const seatModelByKind = {
  '早餐': [[0,22],[['07:30','10:30']]],
  '飲品': [[0,4],[['15:00','18:00']]],
  '甜點': [[0,12],[['14:00','17:00'],['18:30','20:00']]],
  '冰品': [[0,18],[['14:00','17:00'],['18:30','20:00']]],
  '咖啡與輕食': [[8,40],[['11:30','14:00'],['14:30','16:30']]],
  '麵食': [[4,32],[['11:45','13:30'],['17:30','19:30']]],
  '鍋物': [[8,56],[['12:00','14:00'],['17:30','20:00']]],
  '飯類': [[0,26],[['11:45','13:30'],['17:30','19:00']]],
  '小吃': [[0,12],[['16:30','20:00']]],
  '炸物': [[0,6],[['16:30','20:00']]],
  '餡餅': [[0,8],[['15:30','19:00']]]
};

function seatingFor(shop) {
  const study = seatingStudies[shop.name];
  const [typical, peak] = seatModelByKind[shop.kind] ?? seatModelByKind['飯類'];
  if (shop.amenities?.seats === false) {
    return {...study, capacity:[0,0], capacityBasis:'依使用者提供的資料，無內用座位。', peak:[]};
  }
  const hasSeats = shop.amenities?.seats === true;
  const modeled = [hasSeats ? Math.max(2,typical[0]) : 0,typical[1]];
  return {
    ...study,
    capacity:study?.capacity ?? (shop.capacity ? [shop.capacity,shop.capacity] : modeled),
    capacityBasis:study?.capacityBasis ?? shop.capacityNote ??
      (hasSeats ? '有內用紀錄，席數按同類店型推估。' : '按同類店型推估，0 席代表可能僅供外帶。'),
    peak:study?.peak ?? peak
  };
}

function estimateSeats(capacity, day, time, peaks = [['11:30','13:30'],['17:30','20:00']]) {
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500 ||
      !['weekday','weekend'].includes(day) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) {
    return null;
  }
  const [hour,minute] = time.split(':').map(Number);
  const minutes = hour * 60 + minute;
  if (minutes < 420 || minutes >= 1320) return null;
  const peak = peaks.some(([start,end]) => time >= start && time < end);
  const weekend = day === 'weekend';
  const [low,high] = peak ? (weekend ? [.75,.98] : [.60,.90]) :
    (weekend ? [.35,.65] : [.20,.50]);
  return {
    min: Math.floor(capacity * (1-high) + 1e-9),
    max: Math.ceil(capacity * (1-low) - 1e-9),
    peak
  };
}

// Storefront menu prices from Campus_EcoMap_店家菜單.csv (2026-11-30).
// The display price retains the size, add-on, and verification notes from the CSV.
const storefrontMenus = {
  "fried": {
    address: "臺中市北區一中街49號",
    source: "https://www.zoearthmoon.net/images/blog/202611/20261109_154142_02.jpg",
    count: 30,
    categories: [
      ["炸物", [
        {name: "招牌大雞排", price: "門市 90 元"},
        {name: "雞蛋豆腐", price: "門市 60 元"},
        {name: "百頁豆腐", price: "門市 40 元"},
        {name: "四季豆", price: "門市 40 元"},
        {name: "玉米筍", price: "門市 40 元"},
        {name: "豆包", price: "門市 40 元"},
        {name: "玉米", price: "門市 40 元"},
        {name: "豆乾", price: "門市 30 元"},
        {name: "七里香", price: "門市 30 元"},
        {name: "杏鮑菇", price: "門市 60 元"},
        {name: "洋蔥圈", price: "門市 60 元"},
        {name: "米血", price: "門市 30 元"},
        {name: "卡啦雞塊", price: "門市 40 元"},
        {name: "卡啦雞翅", price: "門市 30 元"},
        {name: "馬鈴薯條", price: "門市 60 元"},
        {name: "花枝脆丸", price: "門市 25 元"},
        {name: "鹽酥雞", variant: "小份", price: "門市 60 元／小份"},
        {name: "鹽酥雞", variant: "大份", price: "門市 120 元／大份"},
        {name: "香酥魷魚", variant: "小份", price: "門市 70 元／小份"},
        {name: "香酥魷魚", variant: "大份", price: "門市 120 元／大份"},
        {name: "甘梅地瓜", variant: "小份", price: "門市 40 元／小份"},
        {name: "甘梅地瓜", variant: "大份", price: "門市 60 元／大份"},
        {name: "甜不辣", variant: "小份", price: "門市 40 元／小份"},
        {name: "甜不辣", variant: "大份", price: "門市 60 元／大份"},
        {name: "柳葉魚", variant: "小份", price: "門市 60 元／小份"},
        {name: "柳葉魚", variant: "大份", price: "門市 120 元／大份"},
        {name: "溪蝦", variant: "小份", price: "門市 60 元／小份"},
        {name: "溪蝦", variant: "大份", price: "門市 120 元／大份"},
        {name: "黃金雞皮", variant: "小份", price: "門市 60 元／小份"},
        {name: "黃金雞皮", variant: "大份", price: "門市 120 元／大份"},
      ]],
    ],
  },
  "ice": {
    address: "臺中市北區育才街3巷4號之6",
    source: "https://www.mirrormedia.mg/story/20260402food001",
    count: 2,
    categories: [
      ["冰品", [
        {name: "招牌一中豐仁冰", variant: "2 球冰淇淋", price: "門市參考 45 元／2 球冰淇淋（現行價待確認）"},
        {name: "乾式豐仁冰", variant: "4 球冰淇淋", price: "門市參考 55 元／4 球冰淇淋（現行價待確認）"},
      ]],
    ],
  },
  "half": {
    address: "臺中市北區育才南街33號",
    source: "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9Ru5L-7KKQaIz0K7gY1A2wpwQ_JWkT2DKLjq_2Pb6xeqe10Hc79rWrGgjBAnJ2xvOBHnLhHVZrzMECZAYWoqqtOT6b-2lAbWM5MeNpxW5fqxiW50ACxA3O9Zya1REnR7qEuqNcwh3gzSCaz=s3200",
    count: 15,
    categories: [
      ["半月燒", [
        {name: "蔥蛋燒", price: "門市參考 40 元（現行價待確認）"},
        {name: "起司燒", price: "門市參考 40 元（現行價待確認）"},
        {name: "原味燒", price: "門市參考 30 元（現行價待確認）"},
        {name: "肉鬆起司燒", price: "門市參考 50 元（現行價待確認）"},
        {name: "泡菜燒", price: "門市參考 50 元（現行價待確認）"},
        {name: "玉米起司燒", price: "門市參考 45 元（現行價待確認）"},
        {name: "九層塔燒", price: "門市參考 40 元（現行價待確認）"},
        {name: "豬肉燒", price: "門市參考 55 元（現行價待確認）"},
        {name: "雞肉燒", price: "門市參考 55 元（現行價待確認）"},
        {name: "鮪魚燒", price: "門市參考 55 元（現行價待確認）"},
        {name: "牛肉燒", price: "門市參考 60 元（現行價待確認）"},
      ]],
      ["加料", [
        {name: "加起司", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "加玉米", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "加泡菜", price: "門市參考 加購 20 元（現行價待確認）"},
        {name: "加肉鬆", price: "門市參考 加購 20 元（現行價待確認）"},
      ]],
    ],
  },
  "mung": {
    address: "臺中市北區太平路63巷1號",
    source: "https://page.line.me/601qbyvd/showcase/2024192876127169/item/2078585962936544",
    count: 62,
    categories: [
      ["招牌牛乳系列", [
        {name: "綠豆沙", variant: "M", price: "門市 45 元／M"},
        {name: "綠豆沙", variant: "L", price: "門市 50 元／L"},
        {name: "綠豆沙牛乳", variant: "M", price: "門市 55 元／M"},
        {name: "綠豆沙牛乳", variant: "L", price: "門市 60 元／L"},
        {name: "珍珠綠豆沙", variant: "M", price: "門市 50 元／M"},
        {name: "珍珠綠豆沙", variant: "L", price: "門市 55 元／L"},
        {name: "珍珠綠豆沙牛乳", variant: "M", price: "門市 55 元／M"},
        {name: "珍珠綠豆沙牛乳", variant: "L", price: "門市 60 元／L"},
        {name: "粉角綠豆沙牛乳", variant: "M", price: "門市 55 元／M"},
        {name: "粉角綠豆沙牛乳", variant: "L", price: "門市 60 元／L"},
        {name: "古味紅茶牛乳", variant: "M", price: "門市 40 元／M"},
        {name: "古味紅茶牛乳", variant: "L", price: "門市 45 元／L"},
        {name: "茉香綠茶牛乳", variant: "M", price: "門市 40 元／M"},
        {name: "茉香綠茶牛乳", variant: "L", price: "門市 45 元／L"},
        {name: "冬瓜牛乳", variant: "M", price: "門市 45 元／M"},
        {name: "冬瓜牛乳", variant: "L", price: "門市 50 元／L"},
      ]],
      ["100% 鮮乳系列", [
        {name: "綠豆沙鮮乳", variant: "M", price: "門市 60 元／M"},
        {name: "綠豆沙鮮乳", variant: "L", price: "門市 65 元／L"},
        {name: "珍珠綠豆沙鮮乳", variant: "M", price: "門市 60 元／M"},
        {name: "珍珠綠豆沙鮮乳", variant: "L", price: "門市 65 元／L"},
        {name: "粉角綠豆沙鮮乳", variant: "M", price: "門市 60 元／M"},
        {name: "粉角綠豆沙鮮乳", variant: "L", price: "門市 65 元／L"},
        {name: "古味紅茶鮮乳", variant: "M", price: "門市 45 元／M"},
        {name: "古味紅茶鮮乳", variant: "L", price: "門市 50 元／L"},
        {name: "茉香綠茶鮮乳", variant: "M", price: "門市 45 元／M"},
        {name: "茉香綠茶鮮乳", variant: "L", price: "門市 50 元／L"},
        {name: "冬瓜鮮乳", variant: "M", price: "門市 50 元／M"},
        {name: "冬瓜鮮乳", variant: "L", price: "門市 55 元／L"},
      ]],
      ["純正茶品系列", [
        {name: "古味紅茶", variant: "M", price: "門市 30 元／M"},
        {name: "古味紅茶", variant: "L", price: "門市 35 元／L"},
        {name: "楊桃汁", variant: "M", price: "門市 35 元／M"},
        {name: "楊桃汁", variant: "L", price: "門市 40 元／L"},
        {name: "楊桃綠茶", variant: "M", price: "門市 35 元／M"},
        {name: "楊桃綠茶", variant: "L", price: "門市 40 元／L"},
        {name: "冬瓜茶", variant: "M", price: "門市 35 元／M"},
        {name: "冬瓜茶", variant: "L", price: "門市 40 元／L"},
        {name: "冬瓜粉角", variant: "M", price: "門市 40 元／M"},
        {name: "冬瓜粉角", variant: "L", price: "門市 45 元／L"},
        {name: "茉莉綠茶", variant: "M", price: "門市 30 元／M"},
        {name: "茉莉綠茶", variant: "L", price: "門市 35 元／L"},
        {name: "文山包種", variant: "M", price: "門市 30 元／M"},
        {name: "文山包種", variant: "L", price: "門市 35 元／L"},
        {name: "焙麥冬露", variant: "M", price: "門市 35 元／M"},
        {name: "焙麥冬露", variant: "L", price: "門市 40 元／L"},
        {name: "包種冬露", variant: "M", price: "門市 35 元／M"},
        {name: "包種冬露", variant: "L", price: "門市 40 元／L"},
      ]],
      ["檸檬系列", [
        {name: "檸檬冰沙", variant: "M", price: "門市 55 元／M"},
        {name: "檸檬冰沙", variant: "L", price: "門市 60 元／L"},
        {name: "檸檬紅茶", variant: "M", price: "門市 45 元／M"},
        {name: "檸檬紅茶", variant: "L", price: "門市 50 元／L"},
        {name: "檸檬綠茶", variant: "M", price: "門市 45 元／M"},
        {name: "檸檬綠茶", variant: "L", price: "門市 50 元／L"},
        {name: "檸檬楊桃", variant: "M", price: "門市 50 元／M"},
        {name: "檸檬楊桃", variant: "L", price: "門市 55 元／L"},
        {name: "檸檬冬瓜", variant: "M", price: "門市 50 元／M"},
        {name: "檸檬冬瓜", variant: "L", price: "門市 55 元／L"},
      ]],
      ["甘蔗系列", [
        {name: "甘蔗青茶", variant: "M", price: "門市 60 元／M"},
        {name: "甘蔗青茶", variant: "L", price: "門市 65 元／L"},
        {name: "甘蔗牛乳", variant: "M", price: "門市 70 元／M"},
        {name: "甘蔗牛乳", variant: "L", price: "門市 75 元／L"},
        {name: "甘蔗鮮乳", variant: "M", price: "門市 80 元／M"},
        {name: "甘蔗鮮乳", variant: "L", price: "門市 85 元／L"},
      ]],
    ],
  },
  "tea": {
    address: "臺中市北區一中街96號1F-04",
    source: "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9QF1FhG-tBQYieOpIakPJl2XGWQOsRooECSYmfMDkXtyf8AyLuRkY8hA2iAQPBFUBP5JlWBg42cwO4GA5evsccY3cHTDM_UlVBL9-n-6RyXex1-6nbpldBrzdTfM6oikwhV1z9tuO9eGbvs=s3200",
    count: 31,
    categories: [
      ["紅茶冰系列", [
        {name: "古早味紅茶冰", price: "門市參考 30 元（現行價待確認）"},
        {name: "百香紅茶冰", price: "門市參考 45 元（現行價待確認）"},
        {name: "桔利紅茶", price: "門市參考 45 元（現行價待確認）"},
      ]],
      ["綠茶系列", [
        {name: "翡翠綠茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "翡翠檸檬", price: "門市參考 50 元（現行價待確認）"},
      ]],
      ["冬瓜系列", [
        {name: "冬瓜茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "冬瓜鮮奶", price: "門市參考 45 元（現行價待確認）"},
        {name: "冬瓜檸檬", price: "門市參考 45 元（現行價待確認）"},
      ]],
      ["烏龍茶系列", [
        {name: "荔枝烏龍", price: "門市參考 55 元（現行價待確認）"},
      ]],
      ["濃厚系列", [
        {name: "紅茶拿鐵", price: "門市參考 55 元（現行價待確認）"},
        {name: "冬瓜拿鐵", price: "門市參考 55 元（現行價待確認）"},
      ]],
      ["鮮奶茶系列", [
        {name: "濃純鮮奶茶", price: "門市參考 45 元（現行價待確認）"},
        {name: "白玉珍珠鮮奶茶", price: "門市參考 50 元（現行價待確認）"},
        {name: "魔凍鮮奶茶", price: "門市參考 50 元（現行價待確認）"},
        {name: "紅豆鮮奶茶", variant: "冬季限定", price: "門市參考 55 元／冬季限定（現行價待確認）"},
        {name: "圓圓珍珠鮮奶茶", price: "門市參考 55 元（現行價待確認）"},
      ]],
      ["凍檸茶系列", [
        {name: "金牌凍檸茶", price: "門市參考 50 元（現行價待確認）"},
        {name: "百香凍檸茶", price: "門市參考 55 元（現行價待確認）"},
        {name: "蘆薈凍檸茶", price: "門市參考 55 元（現行價待確認）"},
        {name: "金桔凍檸茶", price: "門市參考 55 元（現行價待確認）"},
      ]],
      ["蕎麥茶系列", [
        {name: "黃金蕎麥茶", price: "門市參考 40 元（現行價待確認）"},
      ]],
      ["加料", [
        {name: "百香", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "檸檬", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "金桔", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "芝麻", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "椰果", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "魔凍", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "蘆薈", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "寒天凍", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "白玉珍珠", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "圓圓珍珠", price: "門市參考 加購 10 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-三喜蛋餅": {
    address: "臺中市東區東光路64號",
    source: "https://leonafunlife.com/3likeeggcake/",
    count: 41,
    categories: [
      ["蛋餅", [
        {name: "蔥花蛋餅", price: "門市參考 40 元（現行價待確認）"},
        {name: "玉米蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "火腿蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "肉鬆蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "起司蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "韭菜蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "熱狗蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "蔬菜蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "九層塔蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "培根蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "鮪魚蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "泡菜蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "薯餅蛋餅", price: "門市參考 60 元（現行價待確認）"},
        {name: "燒肉蛋餅", price: "門市參考 60 元（現行價待確認）"},
      ]],
      ["熟食", [
        {name: "單點熱狗", price: "門市參考 20 元（現行價待確認）"},
        {name: "單片薯餅", price: "門市參考 25 元（現行價待確認）"},
        {name: "單片燒肉", price: "門市參考 30 元（現行價待確認）"},
        {name: "熱狗包蛋", price: "門市參考 35 元（現行價待確認）"},
        {name: "薯泡蛋", price: "門市參考 45 元（現行價待確認）"},
        {name: "蘿蔔糕", price: "門市參考 50 元（現行價待確認）"},
        {name: "糕泡蛋", price: "門市參考 60 元（現行價待確認）"},
        {name: "煎餃", variant: "5 塊", price: "門市參考 40 元／5 塊（現行價待確認）"},
        {name: "雞塊", variant: "5 塊", price: "門市參考 45 元／5 塊（現行價待確認）"},
      ]],
      ["茶飲", [
        {name: "古早味紅茶", variant: "S（350 mL）", price: "門市參考 20 元／S（350 mL）（現行價待確認）"},
        {name: "古早味紅茶", variant: "L（700 mL）", price: "門市參考 35 元／L（700 mL）（現行價待確認）"},
        {name: "冬瓜茶", variant: "S（350 mL）", price: "門市參考 25 元／S（350 mL）（現行價待確認）"},
        {name: "冬瓜茶", variant: "L（700 mL）", price: "門市參考 40 元／L（700 mL）（現行價待確認）"},
        {name: "豆漿", variant: "S（350 mL）", price: "門市參考 25 元／S（350 mL）（現行價待確認）"},
        {name: "豆漿", variant: "L（700 mL）", price: "門市參考 40 元／L（700 mL）（現行價待確認）"},
        {name: "紅茶豆漿", variant: "S（350 mL）", price: "門市參考 25 元／S（350 mL）（現行價待確認）"},
        {name: "紅茶豆漿", variant: "L（700 mL）", price: "門市參考 40 元／L（700 mL）（現行價待確認）"},
        {name: "冬瓜茶紅茶", variant: "S（350 mL）", price: "門市參考 25 元／S（350 mL）（現行價待確認）"},
        {name: "冬瓜茶紅茶", variant: "L（700 mL）", price: "門市參考 40 元／L（700 mL）（現行價待確認）"},
        {name: "冬瓜茶豆漿", variant: "S（350 mL）", price: "門市參考 25 元／S（350 mL）（現行價待確認）"},
        {name: "冬瓜茶豆漿", variant: "L（700 mL）", price: "門市參考 40 元／L（700 mL）（現行價待確認）"},
        {name: "鮮奶茶", variant: "S（350 mL）", price: "門市參考 30 元／S（350 mL）（現行價待確認）"},
        {name: "鮮奶茶", variant: "L（700 mL）", price: "門市參考 55 元／L（700 mL）（現行價待確認）"},
        {name: "鮮奶冬瓜", variant: "S（350 mL）", price: "門市參考 30 元／S（350 mL）（現行價待確認）"},
        {name: "鮮奶冬瓜", variant: "L（700 mL）", price: "門市參考 55 元／L（700 mL）（現行價待確認）"},
        {name: "鮮奶豆漿", variant: "S（350 mL）", price: "門市參考 30 元／S（350 mL）（現行價待確認）"},
        {name: "鮮奶豆漿", variant: "L（700 mL）", price: "門市參考 55 元／L（700 mL）（現行價待確認）"},
      ]],
    ],
  },
  "directory-一心古早味蛋餅": {
    address: "臺中市北區錦中街90號",
    source: "https://bigmouthblog.tw/blog/post/200515",
    count: 27,
    categories: [
      ["蛋餅", [
        {name: "原味蛋餅", price: "門市參考 35 元（現行價待確認）"},
        {name: "九層塔蛋餅", price: "門市參考 40 元（現行價待確認）"},
        {name: "肉鬆蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "火腿蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "豬排蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "蛋包餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "雙面蛋餅", price: "門市參考 60 元（現行價待確認）"},
        {name: "總匯蛋餅", price: "門市參考 60 元（現行價待確認）"},
        {name: "起司蛋餅", price: "門市參考 65 元（現行價待確認）"},
        {name: "超總匯蛋餅", price: "門市參考 70 元（現行價待確認）"},
        {name: "南屯套餐", price: "門市參考 95 元（現行價待確認）"},
      ]],
      ["堡堡", [
        {name: "饅頭夾蛋", price: "門市參考 40 元（現行價待確認）"},
        {name: "肉包夾蛋", price: "門市參考 40 元（現行價待確認）"},
        {name: "貴妃堡", price: "門市參考 50 元（現行價待確認）"},
        {name: "帝王堡", price: "門市參考 50 元（現行價待確認）"},
      ]],
      ["飲品", [
        {name: "豆漿", variant: "冰", price: "門市參考 25 元／冰（現行價待確認）"},
        {name: "豆漿", variant: "溫", price: "門市參考 25 元／溫（現行價待確認）"},
        {name: "無糖豆漿", variant: "溫", price: "門市參考 25 元／溫（現行價待確認）"},
        {name: "豆漿紅茶", variant: "冰", price: "門市參考 25 元／冰（現行價待確認）"},
        {name: "紅茶", variant: "冰", price: "門市參考 25 元／冰（現行價待確認）"},
        {name: "鮮奶茶", variant: "冰", price: "門市參考 50 元／冰（現行價待確認）"},
      ]],
      ["加購", [
        {name: "九層塔", price: "門市參考 加購 5 元（現行價待確認）"},
        {name: "火腿", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "肉鬆", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "荷包蛋", price: "門市參考 加購 15 元（現行價待確認）"},
        {name: "照燒豬排", price: "門市參考 加購 15 元（現行價待確認）"},
        {name: "起司片、乳酪絲", price: "門市參考 加購 30 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-一中街打餅舖烙餅": {
    address: "臺中市北區一中街83號",
    source: "https://achingfoodie.tw/wp-content/uploads/20261031200637_0_741efa.jpg",
    count: 31,
    categories: [
      ["烙餅", [
        {name: "原味烙餅", price: "門市參考 30 元（現行價待確認）"},
        {name: "原味加蛋", price: "門市參考 40 元（現行價待確認）"},
        {name: "烙餅加煉乳", price: "門市參考 40 元（現行價待確認）"},
        {name: "蔥花蛋烙餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "玉米蛋烙餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "九層塔蛋烙餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "起司蛋烙餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "火腿蛋烙餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "肉鬆蛋烙餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "韓式泡菜蛋烙餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "培根蛋烙餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "鮪魚蛋烙餅", price: "門市參考 60 元（現行價待確認）"},
        {name: "咖哩豬肉蛋烙餅", price: "門市參考 65 元（現行價待確認）"},
        {name: "京醬肉絲蛋烙餅", price: "門市參考 65 元（現行價待確認）"},
        {name: "香辣雞丁蛋烙餅", price: "門市參考 70 元（現行價待確認）"},
        {name: "照燒豬排蛋烙餅", price: "門市參考 70 元（現行價待確認）"},
      ]],
      ["推薦搭配", [
        {name: "泡菜＋起司烙餅", price: "門市參考 65 元（現行價待確認）"},
        {name: "京醬肉絲＋起司烙餅", price: "門市參考 75 元（現行價待確認）"},
        {name: "鮪魚＋玉米烙餅", price: "門市參考 65 元（現行價待確認）"},
        {name: "九層塔＋起司烙餅", price: "門市參考 60 元（現行價待確認）"},
        {name: "辣雞丁＋九層塔烙餅", price: "門市參考 80 元（現行價待確認）"},
        {name: "辣雞丁＋起司烙餅", price: "門市參考 80 元（現行價待確認）"},
        {name: "培根＋蔥花烙餅", price: "門市參考 60 元（現行價待確認）"},
        {name: "鮪魚＋肉鬆烙餅", price: "門市參考 75 元（現行價待確認）"},
        {name: "肉鬆＋煉乳烙餅", price: "門市參考 65 元（現行價待確認）"},
        {name: "起司＋玉米烙餅", price: "門市參考 55 元（現行價待確認）"},
      ]],
      ["加料", [
        {name: "玉米", price: "門市參考 加購 5 元（現行價待確認）"},
        {name: "蔥花", price: "門市參考 加購 5 元（現行價待確認）"},
        {name: "起司", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "火腿", price: "門市參考 加購 10 元（現行價待確認）"},
        {name: "九層塔", price: "門市參考 加購 10 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-阿如早餐店": {
    address: "臺中市北區文祥街49號",
    source: "https://niniandblue.com/blog/post/a-ru-breakfast",
    count: 235,
    categories: [
      ["蛋餅", [
        {name: "原味蛋餅", price: "門市參考 30 元（現行價待確認）"},
        {name: "原味加蔥蛋餅", price: "門市參考 35 元（現行價待確認）"},
        {name: "玉米蛋餅", price: "門市參考 35 元（現行價待確認）"},
        {name: "玉米起司蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "火腿蛋餅", price: "門市參考 40 元（現行價待確認）"},
        {name: "火腿起司蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "肉鬆蛋餅", price: "門市參考 40 元（現行價待確認）"},
        {name: "肉鬆起司蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "起司蛋餅", price: "門市參考 40 元（現行價待確認）"},
        {name: "雙倍起司蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "蔬菜蛋餅", price: "門市參考 40 元（現行價待確認）"},
        {name: "蔬菜起司蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "熱狗蛋餅", price: "門市參考 40 元（現行價待確認）"},
        {name: "熱狗起司蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "培根蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "培根玉米起司蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "培根蔬菜蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "培根蔬菜起司蛋餅", price: "門市參考 60 元（現行價待確認）"},
        {name: "鮪魚蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "鮪魚玉米起司蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "鮪魚蔬菜蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "薯餅蛋餅", price: "門市參考 40 元（現行價待確認）"},
        {name: "薯餅起司蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "雞堡蛋餅", price: "門市參考 40 元（現行價待確認）"},
        {name: "豬肉蛋餅", price: "門市參考 45 元（現行價待確認）"},
        {name: "豬肉起司蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "肉排蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "肉排起司蛋餅", price: "門市參考 65 元（現行價待確認）"},
        {name: "總匯蛋餅", price: "門市參考 55 元（現行價待確認）"},
        {name: "鮪魚肉鬆火腿蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "卡拉雞腿蛋餅", price: "門市參考 70 元（現行價待確認）"},
        {name: "卡拉雞腿起司蛋餅", price: "門市參考 80 元（現行價待確認）"},
        {name: "德式香腸蛋餅", price: "門市參考 50 元（現行價待確認）"},
        {name: "雙德腸蛋餅", price: "門市參考 70 元（現行價待確認）"},
      ]],
      ["吐司／漢堡／饅頭", [
        {name: "原味吐司", price: "門市參考 30 元（現行價待確認）"},
        {name: "原味漢堡", price: "門市參考 35 元（現行價待確認）"},
        {name: "原味黑糖饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "原味鮮奶饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "玉米吐司", price: "門市參考 35 元（現行價待確認）"},
        {name: "玉米漢堡", price: "門市參考 40 元（現行價待確認）"},
        {name: "玉米黑糖饅頭", price: "門市參考 35 元（現行價待確認）"},
        {name: "玉米鮮奶饅頭", price: "門市參考 35 元（現行價待確認）"},
        {name: "火腿吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "火腿漢堡", price: "門市參考 45 元（現行價待確認）"},
        {name: "火腿黑糖饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "火腿鮮奶饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "肉鬆吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "肉鬆漢堡", price: "門市參考 45 元（現行價待確認）"},
        {name: "肉鬆黑糖饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "肉鬆鮮奶饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "起司吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "起司漢堡", price: "門市參考 45 元（現行價待確認）"},
        {name: "起司黑糖饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "起司鮮奶饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "蔬菜吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "熱狗吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "熱狗漢堡", price: "門市參考 45 元（現行價待確認）"},
        {name: "熱狗黑糖饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "熱狗鮮奶饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "培根吐司", price: "門市參考 45 元（現行價待確認）"},
        {name: "培根漢堡", price: "門市參考 50 元（現行價待確認）"},
        {name: "培根黑糖饅頭", price: "門市參考 45 元（現行價待確認）"},
        {name: "培根鮮奶饅頭", price: "門市參考 45 元（現行價待確認）"},
        {name: "培根玉米起司吐司", price: "門市參考 50 元（現行價待確認）"},
        {name: "培根玉米起司漢堡", price: "門市參考 55 元（現行價待確認）"},
        {name: "培根玉米起司黑糖饅頭", price: "門市參考 50 元（現行價待確認）"},
        {name: "培根玉米起司鮮奶饅頭", price: "門市參考 50 元（現行價待確認）"},
        {name: "鮪魚吐司", price: "門市參考 45 元（現行價待確認）"},
        {name: "鮪魚漢堡", price: "門市參考 50 元（現行價待確認）"},
        {name: "鮪魚黑糖饅頭", price: "門市參考 45 元（現行價待確認）"},
        {name: "鮪魚鮮奶饅頭", price: "門市參考 45 元（現行價待確認）"},
        {name: "鮪魚玉米起司吐司", price: "門市參考 50 元（現行價待確認）"},
        {name: "鮪魚玉米起司漢堡", price: "門市參考 55 元（現行價待確認）"},
        {name: "鮪魚玉米起司黑糖饅頭", price: "門市參考 50 元（現行價待確認）"},
        {name: "鮪魚玉米起司鮮奶饅頭", price: "門市參考 50 元（現行價待確認）"},
        {name: "薯餅吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "薯餅漢堡", price: "門市參考 45 元（現行價待確認）"},
        {name: "薯餅黑糖饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "薯餅鮮奶饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "薯餅起司吐司", price: "門市參考 45 元（現行價待確認）"},
        {name: "薯餅起司漢堡", price: "門市參考 50 元（現行價待確認）"},
        {name: "薯餅起司黑糖饅頭", price: "門市參考 45 元（現行價待確認）"},
        {name: "薯餅起司鮮奶饅頭", price: "門市參考 45 元（現行價待確認）"},
        {name: "雞堡吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "雞堡漢堡", price: "門市參考 45 元（現行價待確認）"},
        {name: "雞堡黑糖饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "雞堡鮮奶饅頭", price: "門市參考 40 元（現行價待確認）"},
        {name: "豬肉吐司", price: "門市參考 45 元（現行價待確認）"},
        {name: "豬肉漢堡", price: "門市參考 50 元（現行價待確認）"},
        {name: "豬肉黑糖饅頭", price: "門市參考 45 元（現行價待確認）"},
        {name: "豬肉鮮奶饅頭", price: "門市參考 45 元（現行價待確認）"},
        {name: "肉排吐司", price: "門市參考 55 元（現行價待確認）"},
        {name: "肉排漢堡", price: "門市參考 60 元（現行價待確認）"},
        {name: "肉排黑糖饅頭", price: "門市參考 55 元（現行價待確認）"},
        {name: "肉排鮮奶饅頭", price: "門市參考 55 元（現行價待確認）"},
        {name: "肉排起司吐司", price: "門市參考 60 元（現行價待確認）"},
        {name: "肉排起司漢堡", price: "門市參考 65 元（現行價待確認）"},
        {name: "肉排起司黑糖饅頭", price: "門市參考 60 元（現行價待確認）"},
        {name: "肉排起司鮮奶饅頭", price: "門市參考 60 元（現行價待確認）"},
        {name: "總匯吐司", price: "門市參考 55 元（現行價待確認）"},
        {name: "總匯漢堡", price: "門市參考 60 元（現行價待確認）"},
        {name: "鮪魚肉鬆火腿吐司", price: "門市參考 50 元（現行價待確認）"},
        {name: "鮪魚肉鬆火腿漢堡", price: "門市參考 55 元（現行價待確認）"},
        {name: "卡拉雞腿不加蛋吐司", price: "門市參考 60 元（現行價待確認）"},
        {name: "卡拉雞腿不加蛋漢堡", price: "門市參考 60 元（現行價待確認）"},
        {name: "卡拉雞腿不加蛋黑糖饅頭", price: "門市參考 60 元（現行價待確認）"},
        {name: "卡拉雞腿不加蛋鮮奶饅頭", price: "門市參考 60 元（現行價待確認）"},
        {name: "卡拉雞腿加蛋吐司", price: "門市參考 70 元（現行價待確認）"},
        {name: "卡拉雞腿加蛋漢堡", price: "門市參考 70 元（現行價待確認）"},
        {name: "卡拉雞腿加蛋黑糖饅頭", price: "門市參考 70 元（現行價待確認）"},
        {name: "卡拉雞腿加蛋鮮奶饅頭", price: "門市參考 70 元（現行價待確認）"},
        {name: "德式香腸黑糖饅頭", price: "門市參考 50 元（現行價待確認）"},
        {name: "德式香腸鮮奶饅頭", price: "門市參考 50 元（現行價待確認）"},
      ]],
      ["饅頭", [
        {name: "無抹醬黑糖饅頭", price: "門市參考 15 元（現行價待確認）"},
        {name: "無抹醬鮮奶饅頭", price: "門市參考 15 元（現行價待確認）"},
        {name: "花生黑糖饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "花生鮮奶饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "巧克力黑糖饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "巧克力鮮奶饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "奶酥黑糖饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "奶酥鮮奶饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "草莓黑糖饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "草莓鮮奶饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "抹茶黑糖饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "抹茶鮮奶饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "香蒜黑糖饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "香蒜鮮奶饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "奶油黑糖饅頭", price: "門市參考 25 元（現行價待確認）"},
        {name: "奶油鮮奶饅頭", price: "門市參考 25 元（現行價待確認）"},
      ]],
      ["果醬吐司／厚片", [
        {name: "花生吐司", price: "門市參考 25 元（現行價待確認）"},
        {name: "花生厚片", price: "門市參考 35 元（現行價待確認）"},
        {name: "巧克力吐司", price: "門市參考 25 元（現行價待確認）"},
        {name: "巧克力厚片", price: "門市參考 35 元（現行價待確認）"},
        {name: "奶酥吐司", price: "門市參考 25 元（現行價待確認）"},
        {name: "奶酥厚片", price: "門市參考 35 元（現行價待確認）"},
        {name: "草莓吐司", price: "門市參考 25 元（現行價待確認）"},
        {name: "草莓厚片", price: "門市參考 35 元（現行價待確認）"},
        {name: "抹茶吐司", price: "門市參考 25 元（現行價待確認）"},
        {name: "抹茶厚片", price: "門市參考 40 元（現行價待確認）"},
        {name: "香蒜吐司", price: "門市參考 25 元（現行價待確認）"},
        {name: "香蒜厚片", price: "門市參考 35 元（現行價待確認）"},
        {name: "奶油吐司", price: "門市參考 25 元（現行價待確認）"},
        {name: "奶油厚片", price: "門市參考 35 元（現行價待確認）"},
      ]],
      ["法式吐司", [
        {name: "蜂蜜法式吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "煉乳法式吐司", price: "門市參考 45 元（現行價待確認）"},
        {name: "抹茶法式吐司", price: "門市參考 45 元（現行價待確認）"},
        {name: "焦糖法式吐司", price: "門市參考 45 元（現行價待確認）"},
        {name: "起司法式吐司", price: "門市參考 45 元（現行價待確認）"},
        {name: "肉鬆法式吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "火腿法式吐司", price: "門市參考 40 元（現行價待確認）"},
        {name: "鮪魚起司法式吐司", price: "門市參考 55 元（現行價待確認）"},
      ]],
      ["中式餐點", [
        {name: "一口餃", price: "門市參考 25 元（現行價待確認）"},
        {name: "一口餃（炸）", price: "門市參考 25 元（現行價待確認）"},
        {name: "鐵板麵", price: "門市參考 35 元（現行價待確認）"},
        {name: "蘿蔔糕", price: "門市參考 35 元（現行價待確認）"},
        {name: "蘿蔔糕淋蛋", price: "門市參考 45 元（現行價待確認）"},
        {name: "蔥抓餅", price: "門市參考 35 元（現行價待確認）"},
        {name: "打拋豬飯", price: "門市參考 50 元（現行價待確認）"},
        {name: "打拋豬麵", price: "門市參考 45 元（現行價待確認）"},
        {name: "大水餃", price: "門市參考 45 元（現行價待確認）"},
        {name: "肉排炒飯", price: "門市參考 75 元（現行價待確認）"},
        {name: "火腿炒飯", price: "門市參考 75 元（現行價待確認）"},
        {name: "肉排飯", price: "門市參考 80 元（現行價待確認）"},
        {name: "卡拉雞飯", price: "門市參考 80 元（現行價待確認）"},
        {name: "檸檬雞飯", price: "門市參考 80 元（現行價待確認）"},
        {name: "肉燥麵", price: "門市參考 30 元（現行價待確認）"},
        {name: "肉燥飯", variant: "小", price: "門市參考 35 元／小（現行價待確認）"},
        {name: "肉燥飯", variant: "大", price: "門市參考 50 元／大（現行價待確認）"},
      ]],
      ["點心", [
        {name: "荷包蛋", price: "門市參考 15 元（現行價待確認）"},
        {name: "蔥蛋", price: "門市參考 20 元（現行價待確認）"},
        {name: "熱狗", price: "門市參考 20 元（現行價待確認）"},
        {name: "熱狗淋蛋", price: "門市參考 30 元（現行價待確認）"},
        {name: "洋蔥圈", price: "門市參考 35 元（現行價待確認）"},
        {name: "檸檬雞柳", price: "門市參考 40 元（現行價待確認）"},
        {name: "微笑薯餅", price: "門市參考 25 元（現行價待確認）"},
        {name: "薯餅", price: "門市參考 20 元（現行價待確認）"},
        {name: "薯條", price: "門市參考 30 元（現行價待確認）"},
        {name: "薯球", price: "門市參考 25 元（現行價待確認）"},
        {name: "黃金QQ球", price: "門市參考 25 元（現行價待確認）"},
        {name: "小雞塊", price: "門市參考 25 元（現行價待確認）"},
        {name: "肉排", price: "門市參考 50 元（現行價待確認）"},
        {name: "培根", price: "門市參考 20 元（現行價待確認）"},
        {name: "雞堡肉", price: "門市參考 15 元（現行價待確認）"},
        {name: "漢堡肉", price: "門市參考 20 元（現行價待確認）"},
        {name: "德式香腸", price: "門市參考 40 元（現行價待確認）"},
        {name: "德式香腸＋蛋", price: "門市參考 50 元（現行價待確認）"},
        {name: "德腸＋蛋＋薯餅", price: "門市參考 65 元（現行價待確認）"},
        {name: "雙德腸＋蛋", price: "門市參考 65 元（現行價待確認）"},
        {name: "鮮肉包", price: "門市參考 15 元（現行價待確認）"},
        {name: "小籠包", price: "門市參考 25 元（現行價待確認）"},
        {name: "雞球", variant: "中（7 顆）", price: "門市參考 35 元／中（7 顆）（現行價待確認）"},
        {name: "雞球", variant: "大", price: "門市參考 45 元／大（現行價待確認）"},
        {name: "麥克雞塊", variant: "小（3 塊）", price: "門市參考 25 元／小（3 塊）（現行價待確認）"},
        {name: "麥克雞塊", variant: "中（6 塊）", price: "門市參考 45 元／中（6 塊）（現行價待確認）"},
        {name: "麥克雞塊", variant: "大（10 塊）", price: "門市參考 65 元／大（10 塊）（現行價待確認）"},
      ]],
      ["湯品／白飯", [
        {name: "白飯", price: "門市參考 15 元（現行價待確認）"},
        {name: "玉米濃湯", price: "門市參考 30 元（現行價待確認）"},
        {name: "紫菜蛋湯", price: "門市參考 40 元（現行價待確認）"},
        {name: "沖泡式香菇濃湯", price: "門市參考 30 元（現行價待確認）"},
      ]],
      ["飲品", [
        {name: "紅茶", variant: "冰／小杯", price: "門市參考 15 元／冰／小杯（現行價待確認）"},
        {name: "紅茶", variant: "冰／大杯", price: "門市參考 20 元／冰／大杯（現行價待確認）"},
        {name: "紅茶", variant: "熱／小杯", price: "門市參考 20 元／熱／小杯（現行價待確認）"},
        {name: "紅茶", variant: "熱／大杯", price: "門市參考 25 元／熱／大杯（現行價待確認）"},
        {name: "奶茶", variant: "冰／小杯", price: "門市參考 25 元／冰／小杯（現行價待確認）"},
        {name: "奶茶", variant: "冰／大杯", price: "門市參考 30 元／冰／大杯（現行價待確認）"},
        {name: "奶茶", variant: "熱／小杯", price: "門市參考 25 元／熱／小杯（現行價待確認）"},
        {name: "奶茶", variant: "熱／大杯", price: "門市參考 30 元／熱／大杯（現行價待確認）"},
        {name: "豆漿", variant: "冰／小杯", price: "門市參考 20 元／冰／小杯（現行價待確認）"},
        {name: "豆漿", variant: "冰／大杯", price: "門市參考 25 元／冰／大杯（現行價待確認）"},
        {name: "豆漿", variant: "熱／小杯", price: "門市參考 20 元／熱／小杯（現行價待確認）"},
        {name: "豆漿", variant: "熱／大杯", price: "門市參考 25 元／熱／大杯（現行價待確認）"},
        {name: "紅茶加豆漿", variant: "冰／小杯", price: "門市參考 20 元／冰／小杯（現行價待確認）"},
        {name: "紅茶加豆漿", variant: "冰／大杯", price: "門市參考 25 元／冰／大杯（現行價待確認）"},
        {name: "紅茶加豆漿", variant: "熱／小杯", price: "門市參考 25 元／熱／小杯（現行價待確認）"},
        {name: "紅茶加豆漿", variant: "熱／大杯", price: "門市參考 30 元／熱／大杯（現行價待確認）"},
        {name: "米漿", variant: "冰／小杯", price: "門市參考 25 元／冰／小杯（現行價待確認）"},
        {name: "米漿", variant: "冰／大杯", price: "門市參考 30 元／冰／大杯（現行價待確認）"},
        {name: "米漿", variant: "熱／小杯", price: "門市參考 30 元／熱／小杯（現行價待確認）"},
        {name: "米漿", variant: "熱／大杯", price: "門市參考 35 元／熱／大杯（現行價待確認）"},
        {name: "豆漿加米漿", variant: "冰／小杯", price: "門市參考 25 元／冰／小杯（現行價待確認）"},
        {name: "豆漿加米漿", variant: "冰／大杯", price: "門市參考 30 元／冰／大杯（現行價待確認）"},
        {name: "豆漿加米漿", variant: "熱／小杯", price: "門市參考 30 元／熱／小杯（現行價待確認）"},
        {name: "豆漿加米漿", variant: "熱／大杯", price: "門市參考 35 元／熱／大杯（現行價待確認）"},
        {name: "咖啡", variant: "冰／大杯", price: "門市參考 45 元／冰／大杯（現行價待確認）"},
        {name: "咖啡", variant: "熱／大杯", price: "門市參考 45 元／熱／大杯（現行價待確認）"},
        {name: "無糖麥茶", variant: "冰／小杯", price: "門市參考 15 元／冰／小杯（現行價待確認）"},
        {name: "無糖麥茶", variant: "冰／大杯", price: "門市參考 20 元／冰／大杯（現行價待確認）"},
        {name: "無糖麥茶", variant: "熱／小杯", price: "門市參考 20 元／熱／小杯（現行價待確認）"},
        {name: "無糖麥茶", variant: "熱／大杯", price: "門市參考 25 元／熱／大杯（現行價待確認）"},
        {name: "無糖綠茶", variant: "冰／小杯", price: "門市參考 15 元／冰／小杯（現行價待確認）"},
        {name: "無糖綠茶", variant: "冰／大杯", price: "門市參考 20 元／冰／大杯（現行價待確認）"},
        {name: "無糖綠茶", variant: "熱／小杯", price: "門市參考 20 元／熱／小杯（現行價待確認）"},
        {name: "無糖綠茶", variant: "熱／大杯", price: "門市參考 25 元／熱／大杯（現行價待確認）"},
        {name: "薏仁漿", variant: "冰／小杯", price: "門市參考 25 元／冰／小杯（現行價待確認）"},
        {name: "薏仁漿", variant: "冰／大杯", price: "門市參考 30 元／冰／大杯（現行價待確認）"},
      ]],
    ],
  },
  "directory-再睡5分鐘": {
    address: "臺中市北區尊賢街7號",
    source: "https://www.napteazzz.com/recommendations/%E8%8F%9C%E5%96%AEmenu",
    count: 41,
    categories: [
      ["棉被厚奶蓋", [
        {name: "棉被日安紅", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
        {name: "棉被午茉綠", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
        {name: "棉被四季金萱", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
        {name: "棉被深焙烏龍", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
        {name: "棉被熟八蕎麥", variant: "冰 L（640 mL）", price: "門市 80 元／冰 L（640 mL）"},
      ]],
      ["簡單喝原茶", [
        {name: "日安紅", variant: "熱 M（480 mL）", price: "門市 40 元／熱 M（480 mL）"},
        {name: "日安紅", variant: "冰 L（640 mL）", price: "門市 40 元／冰 L（640 mL）"},
        {name: "午茉綠", variant: "熱 M（480 mL）", price: "門市 40 元／熱 M（480 mL）"},
        {name: "午茉綠", variant: "冰 L（640 mL）", price: "門市 40 元／冰 L（640 mL）"},
        {name: "四季金萱", variant: "熱 M（480 mL）", price: "門市 40 元／熱 M（480 mL）"},
        {name: "四季金萱", variant: "冰 L（640 mL）", price: "門市 40 元／冰 L（640 mL）"},
        {name: "深焙烏龍", variant: "熱 M（480 mL）", price: "門市 40 元／熱 M（480 mL）"},
        {name: "深焙烏龍", variant: "冰 L（640 mL）", price: "門市 40 元／冰 L（640 mL）"},
        {name: "熟八蕎麥", variant: "熱 M（480 mL）", price: "門市 45 元／熱 M（480 mL）"},
        {name: "熟八蕎麥", variant: "冰 L（640 mL）", price: "門市 45 元／冰 L（640 mL）"},
      ]],
      ["清爽喝果茶", [
        {name: "檸檬日安", variant: "冰 L（640 mL）", price: "門市 60 元／冰 L（640 mL）"},
        {name: "檸檬午茉", variant: "冰 L（640 mL）", price: "門市 60 元／冰 L（640 mL）"},
        {name: "檸檬金萱", variant: "冰 L（640 mL）", price: "門市 60 元／冰 L（640 mL）"},
        {name: "柚紅柚綠", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
      ]],
      ["躺著喝歐蕾", [
        {name: "日安紅歐蕾", variant: "熱 M（480 mL）", price: "門市 75 元／熱 M（480 mL）"},
        {name: "日安紅歐蕾", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
        {name: "午茉綠歐蕾", variant: "熱 M（480 mL）", price: "門市 75 元／熱 M（480 mL）"},
        {name: "午茉綠歐蕾", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
        {name: "四季金萱歐蕾", variant: "熱 M（480 mL）", price: "門市 75 元／熱 M（480 mL）"},
        {name: "四季金萱歐蕾", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
        {name: "深焙烏龍歐蕾", variant: "熱 M（480 mL）", price: "門市 75 元／熱 M（480 mL）"},
        {name: "深焙烏龍歐蕾", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
        {name: "熟八蕎麥歐蕾", variant: "熱 M（480 mL）", price: "門市 80 元／熱 M（480 mL）"},
        {name: "熟八蕎麥歐蕾", variant: "冰 L（640 mL）", price: "門市 80 元／冰 L（640 mL）"},
      ]],
      ["療癒喝厚奶", [
        {name: "黑糖珍珠厚奶", variant: "冰 L（640 mL）", price: "門市 75 元／冰 L（640 mL）"},
        {name: "嫩仙草厚奶", variant: "冰 L（640 mL）", price: "門市 85 元／冰 L（640 mL）"},
        {name: "香芋啵啵厚奶", variant: "冰 L（640 mL）", price: "門市 95 元／冰 L（640 mL）"},
        {name: "黑糖珍珠啵啵厚奶", variant: "冰 L（640 mL）", price: "門市 95 元／冰 L（640 mL）"},
      ]],
      ["加購", [
        {name: "升級燕麥奶", price: "門市 加購 10 元"},
        {name: "升級鮮奶", price: "門市 加購 10 元"},
        {name: "珍珠", price: "門市 加購 5 元"},
        {name: "咕嚕茶凍", price: "門市 加購 10 元"},
        {name: "嫩仙草", price: "門市 加購 10 元"},
        {name: "小湯圓", price: "門市 加購 15 元"},
        {name: "芋圓啵啵", price: "門市 加購 20 元"},
        {name: "水果凍", price: "門市 加購 20 元"},
      ]],
    ],
  },
  "directory-多多茶坊": {
    address: "臺中市北區尊賢街38號",
    source: "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9SPx4IpMvAEtE__aGNrR-_TKdkkQDqfjUO8ZT3MUEBm_lBk6ttx1JBDc6xajy0AC0xqdBzJGodOrVGcT40mVTOME7gufoePPauuQcWQtwdzHgvyu8C3VDPwLvja9NI1rpXwpqNnN0663_XU=s3200",
    count: 38,
    categories: [
      ["茶類", [
        {name: "泡沫紅茶", price: "門市參考 25 元（現行價待確認）"},
        {name: "茉香綠茶", price: "門市參考 25 元（現行價待確認）"},
        {name: "珍珠紅茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "珍珠綠茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "高山青茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "豆漿紅茶", price: "門市參考 35 元（現行價待確認）"},
      ]],
      ["新鮮果汁", [
        {name: "檸檬汁", price: "門市參考 40 元（現行價待確認）"},
        {name: "翡翠檸檬", price: "門市參考 45 元（現行價待確認）"},
        {name: "檸檬羅勒子", price: "門市參考 55 元（現行價待確認）"},
        {name: "葡萄柚汁", price: "門市參考 50 元（現行價待確認）"},
        {name: "葡萄柚綠茶", price: "門市參考 50 元（現行價待確認）"},
      ]],
      ["調味茶", [
        {name: "百香紅茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "百香綠茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "柳橙紅茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "柳橙綠茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "檸檬紅茶", price: "門市參考 40 元（現行價待確認）"},
        {name: "檸檬綠茶", price: "門市參考 40 元（現行價待確認）"},
        {name: "石榴紅茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "石榴綠茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "薄荷紅茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "薄荷綠茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "梅子紅茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "梅子綠茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "青蘋果紅茶", price: "門市參考 30 元（現行價待確認）"},
        {name: "青蘋果綠茶", price: "門市參考 30 元（現行價待確認）"},
      ]],
      ["奶茶", [
        {name: "珍珠奶茶", price: "門市參考 40 元（現行價待確認）"},
        {name: "茉香奶茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "芋香奶茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "胚芽奶茶", price: "門市參考 40 元（現行價待確認）"},
        {name: "蜂蜜奶茶", price: "門市參考 45 元（現行價待確認）"},
        {name: "椰果奶茶", price: "門市參考 40 元（現行價待確認）"},
        {name: "布丁奶茶", price: "門市參考 40 元（現行價待確認）"},
      ]],
      ["冰沙", [
        {name: "百香冰沙", price: "門市參考 30 元（現行價待確認）"},
        {name: "芒果冰沙", price: "門市參考 30 元（現行價待確認）"},
        {name: "綠豆沙", price: "門市參考 35 元（現行價待確認）"},
        {name: "綠豆沙鮮奶", price: "門市參考 50 元（現行價待確認）"},
      ]],
      ["其他飲料", [
        {name: "梅子可樂", price: "門市參考 35 元（現行價待確認）"},
        {name: "檸檬雪碧", price: "門市參考 35 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-Q弟紅豆餅一中店": {
    address: "臺中市北區一中街96號",
    source: "https://uptogo.com.tw/美食/烘焙甜點/q弟紅豆餅菜單？/",
    count: 3,
    categories: [
      ["經典甜味", [
        {name: "蜜紅豆", price: "門市報導 20 元（現行價待確認）"},
      ]],
      ["乳酪與特製", [
        {name: "鹽之花卡士達", price: "門市報導 30 元（現行價待確認）"},
        {name: "檸檬青堤乳酪", price: "門市報導 35 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-老窗白糖粿": {
    address: "臺中市北區育才南街20號",
    source: "https://taget.talmud.com.tw/latest/2026%E5%8F%B0%E4%B8%AD%E4%B8%80%E4%B8%AD%E8%A1%97%E9%BB%9E%E5%BF%83%E6%87%B6%E4%BA%BA%E5%8C%85-%EF%BD%9C-%E9%82%8A%E8%B5%B0%E9%82%8A%E5%90%83%E7%9A%84%E5%8F%B0%E5%BC%8F%E6%B5%AA%E6%BC%AB%EF%BC%81/",
    count: 9,
    categories: [
      ["白糖粿", [
        {name: "白糖粿任選兩種口味", variant: "4 條／份", price: "門市參考 60 元／4 條／份（現行價待確認）", source: "https://486word.com/Page/486fun/A2512010004f77a/"},
      ]],
      ["口味", [
        {name: "原味", variant: "隨份選擇", price: "含在份價"},
        {name: "花生", variant: "隨份選擇", price: "含在份價"},
        {name: "黃豆", variant: "隨份選擇", price: "含在份價"},
        {name: "抹茶", variant: "隨份選擇", price: "含在份價"},
        {name: "紫地瓜", variant: "隨份選擇", price: "含在份價"},
        {name: "鐵觀音可可", variant: "隨份選擇", price: "含在份價"},
        {name: "芝麻烏龍", variant: "隨份選擇", price: "含在份價"},
        {name: "鹹蔥花生", variant: "隨份選擇", price: "含在份價"},
      ]],
    ],
  },
  "directory-第一名地瓜球": {
    address: "臺中市北區一中街22號",
    source: "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9RNud978VcRu6vdLrImbFwLcF8_ZZL7zOYTQQJLNhP1lwlS88Tc7MSm0y424jmTa2Q9RYmoH9dcC0z3LyDdT0z5QvfDH2S-0Y-4mWBJ1UajeLP4ohb2fE818173k42mcmSdV_mZnpa2BZfI=s3200",
    count: 2,
    categories: [
      ["炸物", [
        {name: "地瓜球", variant: "小份", price: "門市參考 30 元／小份（現行價待確認）"},
        {name: "地瓜球", variant: "大份", price: "門市參考 50 元／大份（現行價待確認）"},
      ]],
    ],
  },
  "directory-艾德咖啡": {
    address: "臺中市北區太平路81號之1",
    source: "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9SvQq5dqzKK6XUc6T0hwB3GEx6x3v1Sfy-GhuYmgDT-MSRnm7FIpWUsZbseo1RXdj1DTmDDgrb-DSc2pM9UuHop666YZEiGm_nEkZkdFfOCQmWnFW4eZF-z_6ocC5sbZyj4Sh_s-BkDArUX=s3200",
    count: 94,
    categories: [
      ["咖啡類", [
        {name: "拿鐵", variant: "S", price: "門市參考 60 元／S（現行價待確認）"},
        {name: "拿鐵", variant: "L", price: "門市參考 100 元／L（現行價待確認）"},
        {name: "雙Q拿鐵", variant: "S", price: "門市參考 70 元／S（現行價待確認）"},
        {name: "雙Q拿鐵", variant: "L", price: "門市參考 100 元／L（現行價待確認）"},
        {name: "魔力拿鐵", variant: "S", price: "門市參考 75 元／S（現行價待確認）"},
        {name: "魔力拿鐵", variant: "L", price: "門市參考 105 元／L（現行價待確認）"},
        {name: "摩卡奇諾", variant: "S", price: "門市參考 70 元／S（現行價待確認）"},
        {name: "摩卡奇諾", variant: "L", price: "門市參考 110 元／L（現行價待確認）"},
        {name: "焦糖拿鐵", variant: "S", price: "門市參考 70 元／S（現行價待確認）"},
        {name: "焦糖拿鐵", variant: "L", price: "門市參考 110 元／L（現行價待確認）"},
        {name: "榛果拿鐵", variant: "S", price: "門市參考 70 元／S（現行價待確認）"},
        {name: "榛果拿鐵", variant: "L", price: "門市參考 110 元／L（現行價待確認）"},
        {name: "焦糖瑪奇朵", variant: "S", price: "門市參考 70 元／S（現行價待確認）"},
        {name: "焦糖瑪奇朵", variant: "L", price: "門市參考 110 元／L（現行價待確認）"},
        {name: "西西里檸檬咖啡", variant: "S", price: "門市參考 65 元／S（現行價待確認）"},
        {name: "西西里檸檬咖啡", variant: "L", price: "門市參考 85 元／L（現行價待確認）"},
        {name: "招牌特調咖啡", variant: "S", price: "門市參考 55 元／S（現行價待確認）"},
        {name: "招牌特調咖啡", variant: "L", price: "門市參考 95 元／L（現行價待確認）"},
        {name: "美式咖啡（有糖）", variant: "S", price: "門市參考 45 元／S（現行價待確認）"},
        {name: "美式咖啡（有糖）", variant: "L", price: "門市參考 75 元／L（現行價待確認）"},
        {name: "黑咖啡（無糖）", variant: "S", price: "門市參考 45 元／S（現行價待確認）"},
        {name: "黑咖啡（無糖）", variant: "L", price: "門市參考 75 元／L（現行價待確認）"},
        {name: "可可冰砂", variant: "S", price: "門市參考 60 元／S（現行價待確認）"},
        {name: "可可冰砂", variant: "L", price: "門市參考 80 元／L（現行價待確認）"},
        {name: "巧克力脆片冰砂", variant: "S", price: "門市參考 60 元／S（現行價待確認）"},
        {name: "巧克力脆片冰砂", variant: "L", price: "門市參考 80 元／L（現行價待確認）"},
        {name: "拿鐵冰砂", variant: "L", price: "門市參考 80 元／L（現行價待確認）"},
        {name: "雙Q拿鐵冰砂", variant: "L", price: "門市參考 90 元／L（現行價待確認）"},
        {name: "焦糖拿鐵冰砂", variant: "L", price: "門市參考 90 元／L（現行價待確認）"},
        {name: "榛果拿鐵冰砂", variant: "L", price: "門市參考 90 元／L（現行價待確認）"},
        {name: "摩卡冰砂", variant: "L", price: "門市參考 90 元／L（現行價待確認）"},
        {name: "焦糖瑪奇朵冰砂", variant: "L", price: "門市參考 90 元／L（現行價待確認）"},
      ]],
      ["單品茶", [
        {name: "藝伎紅茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "綠茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "名間四季春茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "凍頂烏龍茶", price: "門市參考 35 元（現行價待確認）"},
      ]],
      ["鮮奶茶", [
        {name: "紅茶鮮奶茶", variant: "S", price: "門市參考 55 元／S（現行價待確認）"},
        {name: "紅茶鮮奶茶", variant: "L", price: "門市參考 80 元／L（現行價待確認）"},
        {name: "伯爵鮮奶茶", variant: "S", price: "門市參考 60 元／S（現行價待確認）"},
        {name: "伯爵鮮奶茶", variant: "L", price: "門市參考 85 元／L（現行價待確認）"},
        {name: "焦糖鮮奶茶", variant: "S", price: "門市參考 65 元／S（現行價待確認）"},
        {name: "焦糖鮮奶茶", variant: "L", price: "門市參考 90 元／L（現行價待確認）"},
        {name: "榛果鮮奶茶", variant: "S", price: "門市參考 65 元／S（現行價待確認）"},
        {name: "榛果鮮奶茶", variant: "L", price: "門市參考 90 元／L（現行價待確認）"},
        {name: "可可鮮奶茶", variant: "S", price: "門市參考 60 元／S（現行價待確認）"},
        {name: "可可鮮奶茶", variant: "L", price: "門市參考 85 元／L（現行價待確認）"},
        {name: "珍珠鮮奶茶", variant: "S", price: "門市參考 60 元／S（現行價待確認）"},
        {name: "珍珠鮮奶茶", variant: "L", price: "門市參考 80 元／L（現行價待確認）"},
        {name: "雙Q鮮奶茶", variant: "S", price: "門市參考 65 元／S（現行價待確認）"},
        {name: "雙Q鮮奶茶", variant: "L", price: "門市參考 85 元／L（現行價待確認）"},
        {name: "魔力鮮奶茶", variant: "S", price: "門市參考 70 元／S（現行價待確認）"},
        {name: "魔力鮮奶茶", variant: "L", price: "門市參考 90 元／L（現行價待確認）"},
        {name: "嫩仙草鮮奶茶", variant: "S", price: "門市參考 65 元／S（現行價待確認）"},
        {name: "嫩仙草鮮奶茶", variant: "L", price: "門市參考 85 元／L（現行價待確認）"},
        {name: "泰式鮮奶茶", variant: "S", price: "門市參考 60 元／S（現行價待確認）"},
        {name: "泰式鮮奶茶", variant: "L", price: "門市參考 85 元／L（現行價待確認）"},
        {name: "珍珠泰式鮮奶茶", variant: "S", price: "門市參考 65 元／S（現行價待確認）"},
        {name: "珍珠泰式鮮奶茶", variant: "L", price: "門市參考 85 元／L（現行價待確認）"},
        {name: "雙Q泰式鮮奶茶", variant: "S", price: "門市參考 70 元／S（現行價待確認）"},
        {name: "雙Q泰式鮮奶茶", variant: "L", price: "門市參考 90 元／L（現行價待確認）"},
      ]],
      ["仙草與冬瓜", [
        {name: "純萃喝仙草", price: "門市參考 40 元（現行價待確認）"},
        {name: "仙草尬嫩仙草", price: "門市參考 50 元（現行價待確認）"},
        {name: "鮮冬瓜檸檬", price: "門市參考 60 元（現行價待確認）"},
        {name: "懷舊冬瓜茶", price: "門市參考 35 元（現行價待確認）"},
        {name: "古早味紅茶", price: "門市參考 35 元（現行價待確認）"},
      ]],
      ["夏季限定", [
        {name: "芒果冰砂", variant: "S", price: "門市參考 50 元／S（現行價待確認）"},
        {name: "芒果冰砂", variant: "L", price: "門市參考 60 元／L（現行價待確認）"},
        {name: "蔓越莓果醋", variant: "S", price: "門市參考 50 元／S（現行價待確認）"},
        {name: "蔓越莓果醋", variant: "L", price: "門市參考 60 元／L（現行價待確認）"},
      ]],
      ["啤酒花氣泡飲（無酒精）", [
        {name: "鳳梨啤酒花", price: "門市參考 95 元（現行價待確認）"},
        {name: "水蜜桃啤酒花", price: "門市參考 95 元（現行價待確認）"},
      ]],
      ["奶茶與Q奶茶", [
        {name: "奶茶", price: "門市參考 55 元（現行價待確認）"},
        {name: "茉香奶茶", price: "門市參考 55 元（現行價待確認）"},
        {name: "鴛鴦奶茶", price: "門市參考 65 元（現行價待確認）"},
        {name: "珍珠奶茶", price: "門市參考 55 元（現行價待確認）"},
        {name: "雙Q奶茶", price: "門市參考 65 元（現行價待確認）"},
        {name: "魔力奶茶", price: "門市參考 70 元（現行價待確認）"},
        {name: "嫩仙草奶茶", price: "門市參考 65 元（現行價待確認）"},
      ]],
      ["Q調味茶", [
        {name: "檸檬翡翠凍", price: "門市參考 65 元（現行價待確認）"},
        {name: "檸檬蘆薈", price: "門市參考 65 元（現行價待確認）"},
        {name: "檸檬雙子星", price: "門市參考 65 元（現行價待確認）"},
        {name: "金桔雙子星", price: "門市參考 65 元（現行價待確認）"},
        {name: "金桔蘆薈", price: "門市參考 65 元（現行價待確認）"},
        {name: "金桔椰果", price: "門市參考 65 元（現行價待確認）"},
      ]],
      ["調味茶", [
        {name: "鮮葡萄柚綠茶", price: "門市參考 65 元（現行價待確認）"},
        {name: "鮮柚香烏龍", price: "門市參考 65 元（現行價待確認）"},
        {name: "鮮桔茶", price: "門市參考 55 元（現行價待確認）"},
        {name: "青梅凍飲", price: "門市參考 45 元（現行價待確認）"},
        {name: "烏梅凍飲", price: "門市參考 45 元（現行價待確認）"},
        {name: "百香綠茶", price: "門市參考 45 元（現行價待確認）"},
        {name: "鮮翡翠檸檬", price: "門市參考 55 元（現行價待確認）"},
        {name: "鮮凍頂輕檸檬", price: "門市參考 55 元（現行價待確認）"},
        {name: "芭樂檸檬冰砂", price: "門市參考 60 元（現行價待確認）"},
        {name: "蜜桃烏龍冰砂", price: "門市參考 60 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-和記傻瓜麵": {
    address: "臺中市北區太平路119號",
    source: "https://flyblog.cc/wp-content/uploads/2025/06/fool-noodles-6.jpg",
    count: 21,
    categories: [
      ["麵類", [
        {name: "傻瓜麵", variant: "小", price: "門市參考 50 元／小（現行價待確認）"},
        {name: "傻瓜麵", variant: "中", price: "門市參考 60 元／中（現行價待確認）"},
        {name: "傻瓜麵", variant: "大", price: "門市參考 70 元／大（現行價待確認）"},
        {name: "乾麵", variant: "小", price: "門市參考 55 元／小（現行價待確認）"},
        {name: "乾麵", variant: "中", price: "門市參考 65 元／中（現行價待確認）"},
        {name: "乾麵", variant: "大", price: "門市參考 75 元／大（現行價待確認）"},
        {name: "湯麵", price: "門市參考 55 元（現行價待確認）"},
        {name: "醡醬拉麵", variant: "小", price: "門市參考 70 元／小（現行價待確認）"},
        {name: "醡醬拉麵", variant: "大", price: "門市參考 80 元／大（現行價待確認）"},
        {name: "梅干燒肉拉麵", variant: "小", price: "門市參考 100 元／小（現行價待確認）"},
        {name: "梅干燒肉拉麵", variant: "大", price: "門市參考 105 元／大（現行價待確認）"},
      ]],
      ["飯類", [
        {name: "古早飯", variant: "小", price: "門市參考 30 元／小（現行價待確認）"},
        {name: "古早飯", variant: "大", price: "門市參考 40 元／大（現行價待確認）"},
        {name: "肉燥飯", variant: "小", price: "門市參考 45 元／小（現行價待確認）"},
        {name: "肉燥飯", variant: "大", price: "門市參考 55 元／大（現行價待確認）"},
        {name: "梅干燒肉飯", variant: "小", price: "門市參考 100 元／小（現行價待確認）"},
        {name: "梅干燒肉飯", variant: "大", price: "門市參考 105 元／大（現行價待確認）"},
      ]],
      ["湯品與小菜", [
        {name: "菜頭丸子湯", variant: "小", price: "門市參考 35 元／小（現行價待確認）"},
        {name: "招牌豆腐", variant: "小", price: "門市參考 40 元／小（現行價待確認）"},
        {name: "招牌豆腐", variant: "大", price: "門市參考 50 元／大（現行價待確認）"},
        {name: "燙青菜", price: "門市參考 35 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-王印製麵": {
    address: "臺中市北區太平路65號之1",
    source: "https://woman.udn.com/woman/story/123162/8569717",
    count: 47,
    categories: [
      ["湯麵", [
        {name: "牛肉麵", price: "門市參考 100 元（現行價待確認）"},
        {name: "牛肚麵", price: "門市參考 100 元（現行價待確認）"},
        {name: "牛肉冬粉", price: "門市參考 100 元（現行價待確認）"},
        {name: "牛肉湯麵", price: "門市參考 65 元（現行價待確認）"},
        {name: "羊肉麵", price: "門市參考 100 元（現行價待確認）"},
        {name: "羊肉冬粉", price: "門市參考 100 元（現行價待確認）"},
        {name: "榨菜肉絲麵", price: "門市參考 65 元（現行價待確認）"},
        {name: "酸辣麵", price: "門市參考 65 元（現行價待確認）"},
        {name: "餛飩麵", price: "門市參考 65 元（現行價待確認）"},
        {name: "鮮蝦餛飩麵", price: "門市參考 85 元（現行價待確認）"},
        {name: "麻辣麵（湯）", price: "門市參考 65 元（現行價待確認）"},
        {name: "肉燥麵（湯）", price: "門市參考 50 元（現行價待確認）"},
      ]],
      ["乾麵", [
        {name: "牛肉拌麵", price: "門市參考 75 元（現行價待確認）"},
        {name: "牛肚拌麵", price: "門市參考 75 元（現行價待確認）"},
        {name: "京醬肉絲麵", price: "門市參考 60 元（現行價待確認）"},
        {name: "酢醬麵", price: "門市參考 60 元（現行價待確認）"},
        {name: "麻醬麵", price: "門市參考 50 元（現行價待確認）"},
        {name: "乾拌麵", price: "門市參考 45 元（現行價待確認）"},
        {name: "肉燥意麵", price: "門市參考 45 元（現行價待確認）"},
      ]],
      ["辣味乾麵", [
        {name: "牛肉醬麵", price: "門市參考 65 元（現行價待確認）"},
        {name: "豬肉醬麵", price: "門市參考 60 元（現行價待確認）"},
        {name: "麻辣乾麵", price: "門市參考 60 元（現行價待確認）"},
      ]],
      ["抄手", [
        {name: "鮮蝦抄手", price: "門市參考 55 元（現行價待確認）"},
        {name: "紅油抄手", price: "門市參考 45 元（現行價待確認）"},
        {name: "原味抄手", price: "門市參考 45 元（現行價待確認）"},
        {name: "麻醬抄手", price: "門市參考 45 元（現行價待確認）"},
      ]],
      ["湯品", [
        {name: "牛肉湯", price: "門市參考 70 元（現行價待確認）"},
        {name: "羊肉湯", price: "門市參考 70 元（現行價待確認）"},
        {name: "鮮蝦餛飩湯", price: "門市參考 65 元（現行價待確認）"},
        {name: "榨菜肉絲湯", price: "門市參考 40 元（現行價待確認）"},
        {name: "酸辣湯", price: "門市參考 30 元（現行價待確認）"},
        {name: "餛飩湯", price: "門市參考 30 元（現行價待確認）"},
        {name: "魚丸湯", price: "門市參考 30 元（現行價待確認）"},
        {name: "貢丸湯", price: "門市參考 30 元（現行價待確認）"},
        {name: "青菜豆腐湯", price: "門市參考 30 元（現行價待確認）"},
        {name: "蛋花湯", price: "門市參考 30 元（現行價待確認）"},
      ]],
      ["小菜", [
        {name: "牛肉", price: "門市參考 80 元（現行價待確認）"},
        {name: "牛肚", price: "門市參考 80 元（現行價待確認）"},
        {name: "豬頭皮", price: "門市參考 40 元（現行價待確認）"},
        {name: "豬耳朵", price: "門市參考 40 元（現行價待確認）"},
        {name: "百葉豆腐", price: "門市參考 40 元（現行價待確認）"},
        {name: "豆皮", price: "門市參考 25 元（現行價待確認）"},
        {name: "海帶", price: "門市參考 25 元（現行價待確認）"},
        {name: "黑豆干", price: "門市參考 20 元（現行價待確認）"},
        {name: "小豆干", price: "門市參考 20 元（現行價待確認）"},
        {name: "滷蛋", price: "門市參考 15 元（現行價待確認）"},
        {name: "燙青菜", price: "門市參考 30 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-好犀利麻辣燙 愛廣場店": {
    address: "臺中市北區一中街98號（愛廣場1樓17號櫃）",
    source: "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9SlPkA2P8Qo4gNGIFMfQKuN5uP8diXtuBMql4jcLrIsDfPRp2gef8rPkQwZs8Zz0oNcF8W_tSWcLTrekOe1wZakSO-Owczp56Ch3qAKMOOvqypH5PjkzEytBqk3pz4E2yDZShIqDNnHPeo=s3200",
    count: 26,
    categories: [
      ["招牌麵食", [
        {name: "招牌擔擔麵", variant: "小", price: "門市參考 40 元／小（現行價待確認）"},
        {name: "招牌擔擔麵", variant: "大", price: "門市參考 50 元／大（現行價待確認）"},
        {name: "招牌擔擔冬粉", variant: "小", price: "門市參考 40 元／小（現行價待確認）"},
        {name: "招牌擔擔冬粉", variant: "大", price: "門市參考 50 元／大（現行價待確認）"},
      ]],
      ["麻辣鴨血與臭豆腐", [
        {name: "麻辣臭豆腐", price: "門市參考 60 元（現行價待確認）"},
        {name: "極品麻辣鴨血", price: "門市參考 60 元（現行價待確認）"},
        {name: "極品麻辣鴨血＋王子麵", price: "門市參考 70 元（現行價待確認）"},
        {name: "極品麻辣鴨血＋冬粉", price: "門市參考 70 元（現行價待確認）"},
        {name: "極品麻辣鴨血＋意麵", price: "門市參考 75 元（現行價待確認）"},
        {name: "極品麻辣鴨血＋寬粉", price: "門市參考 75 元（現行價待確認）"},
        {name: "極品麻辣鴨血＋臭豆腐", price: "門市參考 75 元（現行價待確認）"},
        {name: "極品麻辣鴨血＋臭豆腐＋王子麵", price: "門市參考 85 元（現行價待確認）"},
        {name: "極品麻辣鴨血＋臭豆腐＋冬粉", price: "門市參考 85 元（現行價待確認）"},
        {name: "極品麻辣鴨血＋臭豆腐＋意麵", price: "門市參考 90 元（現行價待確認）"},
        {name: "極品麻辣鴨血＋臭豆腐＋寬粉", price: "門市參考 90 元（現行價待確認）"},
        {name: "麻辣臭豆腐＋王子麵", price: "門市參考 70 元（現行價待確認）"},
        {name: "麻辣臭豆腐＋冬粉", price: "門市參考 70 元（現行價待確認）"},
        {name: "麻辣臭豆腐＋意麵", price: "門市參考 75 元（現行價待確認）"},
        {name: "麻辣臭豆腐＋寬粉", price: "門市參考 75 元（現行價待確認）"},
        {name: "極品麻辣鍋", variant: "附麵", price: "門市參考 140 元／附麵（現行價待確認）"},
      ]],
      ["麵類單點", [
        {name: "王子麵", price: "門市參考 20 元（現行價待確認）"},
        {name: "冬粉", price: "門市參考 20 元（現行價待確認）"},
        {name: "意麵", price: "門市參考 20 元（現行價待確認）"},
        {name: "寬粉", price: "門市參考 20 元（現行價待確認）"},
        {name: "關廟麵", price: "門市參考 20 元（現行價待確認）"},
        {name: "油麵", price: "門市參考 20 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-泰丘鍋物": {
    address: "臺中市北區一中街98號",
    source: "https://thaichiu.com.tw/dish",
    count: 122,
    categories: [
      ["鍋底加價", [
        {name: "清邁金咖哩椰奶湯", price: "門市 加購 108 元"},
        {name: "曼谷老城船麵湯", price: "門市 加購 98 元"},
        {name: "青焰綠咖哩椰奶湯", price: "門市 加購 58 元"},
        {name: "皇家冬蔭椰奶湯", price: "門市 加購 58 元"},
        {name: "濃純豚骨牛奶湯", price: "門市 加購 58 元"},
        {name: "極上昆布清湯", price: "門市 加購 0 元"},
      ]],
      ["雙人鍋物", [
        {name: "泰國極上海陸雙人龍船", variant: "全翼板牛、經典和牛", price: "門市 3288 元／全翼板牛、經典和牛"},
        {name: "泰國極上海陸雙人龍船", variant: "全松阪豬", price: "門市 2388 元／全松阪豬"},
        {name: "泰國極上海陸雙人龍船", variant: "雙拼", price: "門市 2688 元／雙拼"},
        {name: "泰象尊爵爆蛤雙人鍋物", variant: "全翼板牛", price: "門市 2290 元／全翼板牛"},
        {name: "泰象尊爵爆蛤雙人鍋物", variant: "全松阪豬", price: "門市 1880 元／全松阪豬"},
      ]],
      ["雙主餐", [
        {name: "豪華雙主餐", variant: "基本價", price: "門市 588 元／基本價"},
        {name: "超值雙主餐", variant: "基本價", price: "門市 388 元／基本價"},
      ]],
      ["個人套餐", [
        {name: "日本宮崎A5極上和牛", price: "門市 1399 元"},
        {name: "宮崎A5豪華和牛雙拼", price: "門市 1099 元"},
        {name: "日本宮崎A5匠選和牛", price: "門市 899 元"},
        {name: "豬八戒鍋物", price: "門市 680 元"},
        {name: "大白蝦鍋物", price: "門市 680 元"},
        {name: "牛魔王鍋物", price: "門市 780 元"},
        {name: "經典雪花豬肉", price: "門市 238 元"},
        {name: "嫩肩梅花豬肉", price: "門市 348 元"},
        {name: "脆彈松阪豬肉", price: "門市 438 元"},
        {name: "雪紋五花牛肉", price: "門市 288 元"},
        {name: "特選板腱牛肉", price: "門市 388 元"},
        {name: "經典沙朗牛肉", price: "門市 468 元"},
        {name: "嫩肩翼板牛肉", price: "門市 588 元"},
        {name: "去骨嫩雞腿", price: "門市 348 元"},
        {name: "嫩肩小羔羊", price: "門市 368 元"},
        {name: "鮮切鯛魚片", price: "門市 348 元"},
        {name: "經典海鮮組", price: "門市 398 元"},
        {name: "時蔬菜盤", price: "門市 298 元"},
      ]],
      ["海陸豪華鍋物", [
        {name: "海陸豪華鍋物", variant: "沙朗牛", price: "門市 980 元／沙朗牛"},
        {name: "海陸豪華鍋物", variant: "梅花豬", price: "門市 880 元／梅花豬"},
      ]],
      ["泰味熟食", [
        {name: "泰式炸蛋", price: "門市 35 元"},
        {name: "泰丘卡滋蝦餅（6片）", price: "門市 88 元"},
        {name: "檸檬香茅雞翅", price: "門市 148 元"},
        {name: "黃金金錢蝦餅", price: "門市 148 元"},
        {name: "泰式青檸炸魚", price: "門市 148 元"},
        {name: "經典月亮蝦餅", price: "門市 168 元"},
        {name: "泰式椒麻炸雞", price: "門市 188 元"},
      ]],
      ["泰味雙拼", [
        {name: "檸檬香茅雞翅＋黃金金錢蝦餅", price: "門市 288 元"},
        {name: "經典月亮蝦餅＋檸檬香茅雞翅", price: "門市 298 元"},
        {name: "經典月亮蝦餅＋黃金金錢蝦餅", price: "門市 298 元"},
      ]],
      ["甜品", [
        {name: "泰式奶茶凍", price: "門市 50 元"},
        {name: "摩摩喳喳", price: "門市 99 元"},
        {name: "摩摩喳喳剉冰（夏日限定）", price: "門市 150 元"},
        {name: "黃金酥炸榴槤餅", price: "門市 128 元"},
        {name: "曼谷經典斑斕糕", price: "門市 158 元"},
        {name: "泰奶銀絲卷", variant: "小", price: "門市 138 元／小"},
        {name: "泰奶銀絲卷", variant: "大", price: "門市 198 元／大"},
      ]],
      ["飲品", [
        {name: "TEPTIP泰國椰子水", price: "門市 70 元"},
        {name: "泰國勝獅啤酒", price: "門市 99 元"},
      ]],
      ["肉品單點", [
        {name: "經典雪花豬肉", variant: "單點", price: "門市 68 元／單點"},
        {name: "嫩肩梅花豬肉", variant: "單點", price: "門市 88 元／單點"},
        {name: "脆彈松阪豬肉", variant: "單點", price: "門市 168 元／單點"},
        {name: "雪紋五花牛肉", variant: "單點", price: "門市 78 元／單點"},
        {name: "特選板腱牛肉", variant: "單點", price: "門市 118 元／單點"},
        {name: "經典沙朗牛肉", variant: "單點", price: "門市 168 元／單點"},
        {name: "嫩肩翼板牛肉", variant: "單點", price: "門市 268 元／單點"},
        {name: "去骨嫩雞腿", variant: "單點", price: "門市 158 元／單點"},
        {name: "嫩肩小羔羊", variant: "單點", price: "門市 88 元／單點"},
        {name: "日本宮崎A5匠選和牛", variant: "單點", price: "門市 599 元／單點"},
        {name: "日本宮崎A5極上和牛", variant: "單點", price: "門市 1188 元／單點"},
      ]],
      ["海鮮單點", [
        {name: "鮮活蛤蜊", variant: "單點", price: "門市 99 元／單點"},
        {name: "鮮切鯛魚片", variant: "單點", price: "門市 99 元／單點"},
        {name: "嫩滑巴沙魚片", variant: "單點", price: "門市 128 元／單點"},
        {name: "嚴選越南白蝦（5隻）", variant: "單點", price: "門市 128 元／單點"},
        {name: "極品嫩鮑魚（3顆）", variant: "單點", price: "門市 148 元／單點"},
        {name: "嚴選活凍印尼透抽", variant: "單點", price: "門市 198 元／單點"},
        {name: "泰國大頭蝦（2隻）", variant: "單點", price: "門市 238 元／單點"},
        {name: "北海道帆立貝（3顆）", variant: "單點", price: "門市 288 元／單點"},
        {name: "北海道生食干貝（2顆）", variant: "單點", price: "門市 288 元／單點"},
        {name: "日本兵庫縣生蠔（3個）", variant: "單點", price: "門市 398 元／單點"},
      ]],
      ["鍋料單點", [
        {name: "極上冬粉", price: "門市 20 元"},
        {name: "泰國媽媽麵", price: "門市 30 元"},
        {name: "烏龍麵", price: "門市 48 元"},
        {name: "泰國河粉", price: "門市 88 元"},
        {name: "老城油條", price: "門市 38 元"},
        {name: "新竹大貢丸", price: "門市 48 元"},
        {name: "爆漿麻吉燒（3個）", price: "門市 68 元"},
        {name: "黃金蛋餃", price: "門市 88 元"},
        {name: "韓式魚板", price: "門市 98 元"},
        {name: "牧場鮮蛋", price: "門市 25 元"},
        {name: "嚴選芋頭", price: "門市 38 元"},
        {name: "豆皮", price: "門市 38 元"},
        {name: "鮮嫩豆腐", price: "門市 38 元"},
        {name: "金脆玲瓏捲", price: "門市 158 元"},
        {name: "獨家冬蔭蝦丸", price: "門市 188 元"},
        {name: "獨家墨魚蝦丸", price: "門市 198 元"},
        {name: "加湯椰奶", price: "門市 39 元"},
        {name: "加湯牛乳", price: "門市 39 元"},
      ]],
      ["蔬食單點", [
        {name: "高麗菜", price: "門市 48 元"},
        {name: "大白菜", price: "門市 48 元"},
        {name: "豆芽菜", price: "門市 88 元"},
        {name: "韭菜", price: "門市 38 元"},
        {name: "木耳", price: "門市 38 元"},
        {name: "水蓮", price: "門市 48 元"},
        {name: "金針菇", price: "門市 48 元"},
        {name: "袖珍菇", price: "門市 58 元"},
        {name: "大黃瓜", price: "門市 38 元"},
        {name: "番茄", price: "門市 48 元"},
        {name: "玉米", price: "門市 88 元"},
      ]],
      ["豪華雙主餐 A", [
        {name: "脆彈松阪豬", variant: "豪華雙主餐 A", price: "門市 加購 0 元／豪華雙主餐 A"},
        {name: "經典沙朗牛", variant: "豪華雙主餐 A", price: "門市 加購 10 元／豪華雙主餐 A"},
        {name: "脆彈松阪豬（大）", variant: "豪華雙主餐 A", price: "門市 加購 158 元／豪華雙主餐 A"},
        {name: "經典沙朗牛（大）", variant: "豪華雙主餐 A", price: "門市 加購 198 元／豪華雙主餐 A"},
      ]],
      ["豪華雙主餐 B", [
        {name: "嫩肩梅花豬", variant: "豪華雙主餐 B", price: "門市 加購 0 元／豪華雙主餐 B"},
        {name: "嫩肩小羔羊", variant: "豪華雙主餐 B", price: "門市 加購 18 元／豪華雙主餐 B"},
        {name: "特選板腱牛肉", variant: "豪華雙主餐 B", price: "門市 加購 58 元／豪華雙主餐 B"},
        {name: "嫩肩梅花豬（大）", variant: "豪華雙主餐 B", price: "門市 加購 88 元／豪華雙主餐 B"},
        {name: "嫩肩小羔羊（大）", variant: "豪華雙主餐 B", price: "門市 加購 98 元／豪華雙主餐 B"},
      ]],
      ["超值雙主餐 A", [
        {name: "經典雪花豬", variant: "超值雙主餐 A", price: "門市 加購 0 元／超值雙主餐 A"},
        {name: "雪紋五花牛", variant: "超值雙主餐 A", price: "門市 加購 20 元／超值雙主餐 A"},
        {name: "去骨嫩雞腿", variant: "超值雙主餐 A", price: "門市 加購 20 元／超值雙主餐 A"},
        {name: "經典雪花豬（大）", variant: "超值雙主餐 A", price: "門市 加購 98 元／超值雙主餐 A"},
        {name: "雪紋五花牛（大）", variant: "超值雙主餐 A", price: "門市 加購 98 元／超值雙主餐 A"},
      ]],
      ["超值雙主餐 B", [
        {name: "經典雪花豬", variant: "超值雙主餐 B", price: "門市 加購 0 元／超值雙主餐 B"},
        {name: "雙主食海鮮（鯛魚、蛤蜊）", variant: "超值雙主餐 B", price: "門市 加購 0 元／超值雙主餐 B"},
        {name: "雪紋五花牛", variant: "超值雙主餐 B", price: "門市 加購 20 元／超值雙主餐 B"},
        {name: "去骨嫩雞腿", variant: "超值雙主餐 B", price: "門市 加購 20 元／超值雙主餐 B"},
        {name: "經典雪花豬（大）", variant: "超值雙主餐 B", price: "門市 加購 98 元／超值雙主餐 B"},
        {name: "雪紋五花牛（大）", variant: "超值雙主餐 B", price: "門市 加購 98 元／超值雙主餐 B"},
      ]],
    ],
  },
  "directory-全方位自助餐": {
    address: "臺中市北區育才街6巷3號之2",
    source: "https://taiwan17go.com/fangwei/",
    count: 1,
    categories: [
      ["自助餐", [
        {name: "一般配菜", variant: "每樣", price: "門市參考 10 元／每樣（現行價待確認）"},
      ]],
    ],
  },
  "directory-古早味便當": {
    address: "臺中市北區一中街86號",
    source: "https://achingfoodie.tw/wp-content/uploads/20261031200630_0_eac24b.jpg",
    count: 4,
    categories: [
      ["便當", [
        {name: "大雞腿便當", price: "門市參考 110 元（現行價待確認）"},
        {name: "小雞腿便當", price: "門市參考 90 元（現行價待確認）"},
        {name: "香滷排骨便當", price: "門市參考 95 元（現行價待確認）"},
        {name: "爌肉便當", price: "門市參考 100 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-阿六飯筒": {
    address: "臺中市北區太平路109號",
    source: "https://lh3.googleusercontent.com/gps-cs-s/ANWiy9RJWLpMSTtyi2CZKJkOfhoilTFQpyPzPbhqqCKoBQFBOSrBHV9FqKtlMZyZPmcikRukfoSvgAVPu01PwC_495MyWdvl8rLlk0EbUQ7NvmI4Z4zqF_IOrcN3i2WeOi2JrOrYstcl-7dClAw=s3200",
    count: 40,
    categories: [
      ["飯類", [
        {name: "魚酥飯", variant: "中", price: "門市參考 35 元／中（現行價待確認）"},
        {name: "魚酥飯", variant: "大", price: "門市參考 40 元／大（現行價待確認）"},
        {name: "肉燥飯", variant: "中", price: "門市參考 35 元／中（現行價待確認）"},
        {name: "肉燥飯", variant: "大", price: "門市參考 40 元／大（現行價待確認）"},
        {name: "紅燒牛腩飯", price: "門市參考 85 元（現行價待確認）"},
        {name: "筍絲控肉飯", price: "門市參考 85 元（現行價待確認）"},
        {name: "日式咖哩飯", price: "門市參考 85 元（現行價待確認）"},
      ]],
      ["麵類", [
        {name: "陽春麵", variant: "湯", price: "門市參考 45 元／湯（現行價待確認）"},
        {name: "餛飩麵", variant: "湯", price: "門市參考 60 元／湯（現行價待確認）"},
        {name: "細麵", variant: "湯", price: "門市參考 45 元／湯（現行價待確認）"},
        {name: "米粉湯", price: "門市參考 45 元（現行價待確認）"},
        {name: "切仔麵", variant: "湯", price: "門市參考 45 元／湯（現行價待確認）"},
        {name: "粿仔條", variant: "湯", price: "門市參考 45 元／湯（現行價待確認）"},
        {name: "鴨肉麵", price: "門市參考 65 元（現行價待確認）"},
        {name: "陽春麵", variant: "乾", price: "門市參考 45 元／乾（現行價待確認）"},
        {name: "細麵", variant: "乾", price: "門市參考 45 元／乾（現行價待確認）"},
        {name: "切仔麵", variant: "乾", price: "門市參考 45 元／乾（現行價待確認）"},
        {name: "粿仔條", variant: "乾", price: "門市參考 45 元／乾（現行價待確認）"},
        {name: "麻醬麵", price: "門市參考 55 元（現行價待確認）"},
      ]],
      ["小菜", [
        {name: "隔間肉", variant: "乾", price: "門市參考 55 元／乾（現行價待確認）"},
        {name: "粉腸", variant: "乾", price: "門市參考 55 元／乾（現行價待確認）"},
        {name: "紅油抄手", price: "門市參考 45 元（現行價待確認）"},
        {name: "燙青菜", price: "門市參考 35 元（現行價待確認）"},
        {name: "豬耳朵", price: "門市參考 30 元（現行價待確認）"},
        {name: "豆乾", price: "門市參考 20 元（現行價待確認）"},
        {name: "豆皮", price: "門市參考 35 元（現行價待確認）"},
        {name: "滷豆腐", price: "門市參考 30 元（現行價待確認）"},
        {name: "海帶", price: "門市參考 15 元（現行價待確認）"},
        {name: "豬皮", price: "門市參考 25 元（現行價待確認）"},
        {name: "米血", price: "門市參考 20 元（現行價待確認）"},
        {name: "阿給", price: "門市參考 25 元（現行價待確認）"},
        {name: "滷蛋", price: "門市參考 15 元（現行價待確認）"},
      ]],
      ["湯類", [
        {name: "隔間肉湯", price: "門市參考 45 元（現行價待確認）"},
        {name: "粉腸湯", price: "門市參考 45 元（現行價待確認）"},
        {name: "肉骨湯", price: "門市參考 45 元（現行價待確認）"},
        {name: "餛飩湯", price: "門市參考 40 元（現行價待確認）"},
        {name: "紫菜湯", price: "門市參考 30 元（現行價待確認）"},
        {name: "魚丸湯", price: "門市參考 30 元（現行價待確認）"},
        {name: "豬血湯", price: "門市參考 30 元（現行價待確認）"},
      ]],
      ["加購", [
        {name: "加麵", price: "門市參考 加購 15 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-品香滷味燙": {
    address: "臺中市北區尊賢街38號",
    source: "https://tainanfoodeat.blogspot.com/2025/12/luwei-pinxiang.html",
    count: 4,
    categories: [
      ["滷味", [
        {name: "骨仔肉", price: "門市參考 30 元（現行價待確認）"},
        {name: "青菜", price: "門市參考 20 元（現行價待確認）"},
        {name: "火鍋料", variant: "2 個", price: "門市參考 10 元／2 個（現行價待確認）"},
        {name: "豆干", variant: "3 個", price: "門市參考 10 元／3 個（現行價待確認）"},
      ]],
    ],
  },
  "directory-日日利海盜飯糰": {
    address: "臺中市北區三民路三段136號之6",
    source: "https://cheer198.pixnet.net/blog/posts/2036743468",
    count: 5,
    categories: [
      ["飯糰", [
        {name: "招牌海盜飯糰", price: "門市參考 70 元（現行價待確認）"},
        {name: "海盜辣腸飯糰", price: "門市參考 90 元（現行價待確認）"},
        {name: "辣腸加肉飯糰", price: "門市參考 80 元（現行價待確認）"},
      ]],
      ["飲品", [
        {name: "麥角", price: "門市參考 20 元（現行價待確認）"},
        {name: "奶茶", price: "門市參考 20 元（現行價待確認）"},
      ]],
    ],
  },
  "directory-桐生日式可麗餅": {
    address: "臺中市北區一中街179巷1號",
    source: "https://www.kiryucrepe.com/pages/7",
    count: 100,
    categories: [
      ["布蕾", [
        {name: "焦糖水果烤布蕾", price: "門市 200 元"},
        {name: "焦糖烤布蕾千層酥", price: "門市 210 元"},
        {name: "酒漬櫻桃烤布蕾", price: "門市 200 元"},
        {name: "酒漬櫻桃可可布蕾", price: "門市 200 元"},
        {name: "巧克力嘉年華", price: "門市 230 元"},
        {name: "可可布蕾提拉米蘇", price: "門市 220 元"},
        {name: "香蕉可可布蕾", price: "門市 190 元"},
        {name: "草莓可可布蕾", price: "門市 220 元"},
        {name: "草莓戀人烤布蕾", price: "門市 220 元"},
      ]],
      ["抹茶", [
        {name: "抹茶提拉米蘇", price: "門市 185 元"},
        {name: "草莓抹茶千層酥", price: "門市 200 元"},
        {name: "布朗尼抹茶", price: "門市 190 元"},
        {name: "草莓抹茶大福", price: "門市 190 元"},
      ]],
      ["聖代", [
        {name: "生巧克力麻糬OREO聖代", price: "門市 170 元"},
        {name: "曲奇三重奏", price: "門市 170 元"},
        {name: "OREO抹茶聖代", price: "門市 170 元"},
        {name: "桐生3號", price: "門市 170 元"},
      ]],
      ["布朗尼", [
        {name: "巧克巧克", price: "門市 180 元"},
        {name: "巧克黑森林", price: "門市 180 元"},
        {name: "酒漬櫻桃布朗尼", price: "門市 180 元"},
        {name: "草莓布朗尼", price: "門市 160 元"},
        {name: "香蕉布朗尼", price: "門市 150 元"},
      ]],
      ["薄巧聖代", [
        {name: "布朗尼薄巧聖代", price: "門市 180 元"},
        {name: "薄荷巧克力嘉年華", price: "門市 230 元"},
        {name: "薄荷巧克力提拉米蘇", price: "門市 190 元"},
        {name: "薄荷巧克力OREO大福", price: "門市 180 元"},
        {name: "香蕉OREO薄巧聖代", price: "門市 165 元"},
      ]],
      ["水果聖代", [
        {name: "蜜桃草莓蜂蜜牛奶聖代", price: "門市 180 元"},
        {name: "草莓麻糬OREO牛奶聖代", price: "門市 190 元"},
        {name: "綜合莓果聖代", price: "門市 190 元"},
        {name: "藍莓乳酪聖代", price: "門市 180 元"},
        {name: "香蕉草莓聖代", price: "門市 170 元"},
        {name: "清新草莓聖代", price: "門市 160 元"},
        {name: "草莓抹茶生巧克力聖代", price: "門市 190 元"},
        {name: "香蕉OREO聖代", price: "門市 150 元"},
        {name: "草莓巧克力聖代", price: "門市 160 元"},
      ]],
      ["優格", [
        {name: "綜合莓果優格", price: "門市 180 元"},
        {name: "藍莓優格", price: "門市 160 元"},
        {name: "水蜜桃優格", price: "門市 150 元"},
        {name: "蜂蜜優格馬斯卡彭", price: "門市 150 元"},
        {name: "草莓優格", price: "門市 180 元"},
      ]],
      ["起司蛋糕", [
        {name: "藍莓起司蛋糕", price: "門市 180 元"},
        {name: "綜合莓果起司蛋糕", price: "門市 200 元"},
        {name: "OREO抹茶起司蛋糕", price: "門市 185 元"},
        {name: "酒漬櫻桃起司蛋糕", price: "門市 180 元"},
        {name: "草莓起司蛋糕", price: "門市 180 元"},
      ]],
      ["卡士達", [
        {name: "蜜桃草莓卡士達", price: "門市 170 元"},
        {name: "草莓曲奇卡士達", price: "門市 180 元"},
        {name: "水蜜桃卡士達", price: "門市 140 元"},
        {name: "香蕉焦糖卡士達", price: "門市 140 元"},
        {name: "香蕉巧克卡士達", price: "門市 140 元"},
        {name: "卡士達起司蛋糕", price: "門市 170 元"},
      ]],
      ["經典", [
        {name: "桐生2號", price: "門市 140 元"},
        {name: "香蕉草莓", price: "門市 140 元"},
        {name: "香蕉巧克", price: "門市 120 元"},
      ]],
      ["鹹味", [
        {name: "桃木燻雞沙拉", price: "門市 160 元"},
        {name: "韓式辣醬板烤嫩雞", price: "門市 165 元"},
        {name: "韓式辣醬漢堡排", price: "門市 170 元"},
        {name: "蜜汁培根法式千層", price: "門市 160 元"},
        {name: "美式花醬起司牛", price: "門市 160 元"},
        {name: "黑胡椒牛肉", price: "門市 150 元"},
        {name: "厚切牛肉漢堡排", price: "門市 160 元"},
        {name: "起司火腿", price: "門市 140 元"},
        {name: "起司鮪魚沙拉", price: "門市 140 元"},
      ]],
      ["冰淇淋加購", [
        {name: "香草冰淇淋", price: "門市 加購 30 元"},
        {name: "巧克力冰淇淋", price: "門市 加購 30 元"},
        {name: "北海道牛奶冰淇淋", price: "門市 加購 30 元"},
        {name: "藍莓優格冰淇淋", price: "門市 加購 30 元"},
        {name: "薄荷巧克力冰淇淋", price: "門市 加購 40 元"},
        {name: "抹茶冰淇淋", price: "門市 加購 50 元"},
      ]],
      ["炙燒焦糖", [
        {name: "炙燒焦糖卡士達×草莓千層酥", price: "門市 230 元"},
        {name: "炙燒焦糖卡士達×藍莓千層酥", price: "門市 230 元"},
        {name: "炙燒焦糖卡士達×酒漬櫻桃", price: "門市 220 元"},
        {name: "炙燒焦糖卡士達×餅乾嘉年華", price: "門市 220 元"},
        {name: "炙燒焦糖卡士達×綜合莓果", price: "門市 240 元"},
      ]],
      ["桐生必點", [
        {name: "米克斯水果派對", price: "門市 185 元"},
        {name: "草莓卡士達千層酥", price: "門市 185 元"},
        {name: "綜合莓果千層酥", price: "門市 200 元"},
        {name: "藍莓卡士達千層酥", price: "門市 180 元"},
        {name: "草莓大福", price: "門市 175 元"},
        {name: "義式提拉米蘇", price: "門市 180 元"},
        {name: "酒漬櫻桃提拉米蘇", price: "門市 190 元"},
        {name: "藍莓提拉米蘇", price: "門市 190 元"},
        {name: "提拉米蘇生巧克力", price: "門市 190 元"},
      ]],
      ["氣泡飲", [
        {name: "蜜桃柳橙氣泡飲", price: "門市 95 元"},
        {name: "黑醋栗蔓越莓氣泡飲", price: "門市 95 元"},
        {name: "藍色夏威夷", price: "門市 95 元"},
        {name: "海洋之心", price: "門市 95 元"},
      ]],
      ["咖啡", [
        {name: "漂浮冰美式", price: "門市 110 元"},
        {name: "精品美式", price: "門市 80 元"},
        {name: "精品拿鐵", price: "門市 90 元"},
        {name: "精品摩卡咖啡", price: "門市 100 元"},
      ]],
      ["飲品", [
        {name: "抹茶歐蕾", price: "門市 70 元"},
        {name: "泰式奶茶", price: "門市 70 元"},
        {name: "二分之一鮮奶茶", price: "門市 70 元"},
        {name: "經典可可", price: "門市 70 元"},
        {name: "錫蘭紅茶", price: "門市 70 元"},
        {name: "洋甘菊茶", price: "門市 70 元"},
        {name: "藍莓果茶", price: "門市 70 元"},
        {name: "玄米綠茶", price: "門市 70 元"},
      ]],
    ],
  },
  "directory-滷王滷味": {
    address: "臺中市北區一中街83號之3",
    source: "https://achingfoodie.tw/wp-content/uploads/20261031200634_0_c7d271.jpg",
    count: 42,
    categories: [
      ["肉類", [
        {name: "大腸", price: "門市看板 65 元（2026-10）"},
        {name: "豬舌頭", price: "門市看板 55 元（2026-10）"},
        {name: "粉腸", price: "門市看板 55 元（2026-10）"},
        {name: "豬耳朵", price: "門市看板 55 元（2026-10）"},
        {name: "腱子肉", price: "門市看板 55 元（2026-10）"},
        {name: "鴨腱", price: "門市看板 35 元（2026-10）"},
        {name: "鳥蛋", price: "門市看板 35 元（2026-10）"},
        {name: "隔間肉", price: "門市看板 55 元（2026-10）"},
        {name: "豬血", price: "門市看板 10 元（2026-10）"},
        {name: "豬皮", price: "門市看板 35 元（2026-10）"},
        {name: "米血", price: "門市看板 10 元（2026-10）"},
      ]],
      ["滷味配料", [
        {name: "魚餃", price: "門市看板 30 元（2026-10）"},
        {name: "德國香腸", price: "門市看板 25 元（2026-10）"},
        {name: "甜不辣", variant: "1 個", price: "門市看板 10 元／1 個（2026-10）"},
        {name: "北海貝", price: "門市看板 30 元（2026-10）"},
        {name: "豆包", variant: "1 個", price: "門市看板 10 元／1 個（2026-10）"},
        {name: "黑輪", variant: "1 個", price: "門市看板 10 元／1 個（2026-10）"},
        {name: "海帶", variant: "1 個", price: "門市看板 10 元／1 個（2026-10）"},
        {name: "豆皮", variant: "1 個", price: "門市看板 10 元／1 個（2026-10）"},
        {name: "豆輪", variant: "1 個", price: "門市看板 10 元／1 個（2026-10）"},
        {name: "花枝丸", price: "門市看板 30 元（2026-10）"},
        {name: "魚蛋豆腐", price: "門市看板 30 元（2026-10）"},
        {name: "貢丸", price: "門市看板 30 元（2026-10）"},
        {name: "菜頭", price: "門市看板 30 元（2026-10）"},
        {name: "蝦仁捲", price: "門市看板 30 元（2026-10）"},
        {name: "蘭花干", price: "門市看板 25 元（2026-10）"},
        {name: "天母拉", price: "門市看板 20 元（2026-10）"},
        {name: "米腸", price: "門市看板 20 元（2026-10）"},
        {name: "魚板", variant: "1 個", price: "門市看板 10 元／1 個（2026-10）"},
        {name: "蟹味棒", variant: "3 個", price: "門市看板 10 元／3 個（2026-10）"},
        {name: "鑫鑫腸", variant: "3 個", price: "門市看板 10 元／3 個（2026-10）"},
        {name: "水晶餃", variant: "1 個", price: "門市看板 5 元／1 個（2026-10）"},
        {name: "小豆干", variant: "3 個", price: "門市看板 10 元／3 個（2026-10）"},
        {name: "百頁豆腐", price: "門市看板 10 元（2026-10）"},
        {name: "芋頭糕", price: "門市看板 15 元（2026-10）"},
        {name: "油皮", price: "門市看板 25 元（2026-10）"},
        {name: "大豆干", price: "門市看板 25 元（2026-10）"},
      ]],
      ["蔬菜與菇類", [
        {name: "蔬菜／菇類", variant: "每份", price: "門市看板 30 元／每份（2026-10）"},
      ]],
      ["麵類", [
        {name: "蒸煮麵", price: "門市看板 15 元（2026-10）"},
        {name: "冬粉", price: "門市看板 15 元（2026-10）"},
        {name: "王子麵", price: "門市看板 15 元（2026-10）"},
        {name: "雞絲麵", price: "門市看板 15 元（2026-10）"},
      ]],
    ],
  },
  "directory-朝氣美濃商行": {
    "address": "臺中市北區五權路408號",
    "source": "https://www.facebook.com/share/p/188rTqmsbm/",
    "count": 69,
    "categories": [
      [
        "酥皮蛋餅",
        [
          {
            "name": "剁椒烤肉蛋餅",
            "price": "官方菜單 80 元（2026-02，現價待確認）"
          },
          {
            "name": "塔香烤肉蛋餅",
            "price": "官方菜單 80 元（2026-02，現價待確認）"
          },
          {
            "name": "鹽蔥烤肉蛋餅",
            "price": "官方菜單 70 元（2026-02，現價待確認）"
          },
          {
            "name": "烤肉蛋餅",
            "price": "官方菜單 65 元（2026-02，現價待確認）"
          },
          {
            "name": "鮪魚蛋餅",
            "price": "官方菜單 65 元（2026-02，現價待確認）"
          },
          {
            "name": "雙倍起司蛋餅",
            "price": "官方菜單 65 元（2026-02，現價待確認）"
          },
          {
            "name": "培根蛋餅",
            "price": "官方菜單 55 元（2026-02，現價待確認）"
          },
          {
            "name": "火腿蛋餅",
            "price": "官方菜單 55 元（2026-02，現價待確認）"
          },
          {
            "name": "玉米蛋餅",
            "price": "官方菜單 55 元（2026-02，現價待確認）"
          },
          {
            "name": "蔬菜蛋餅",
            "price": "官方菜單 55 元（2026-02，現價待確認）"
          },
          {
            "name": "九層塔香蛋餅",
            "price": "官方菜單 45 元（2026-02，現價待確認）"
          },
          {
            "name": "原味蛋餅",
            "price": "官方菜單 40 元（2026-02，現價待確認）"
          }
        ]
      ],
      [
        "碳烤吐司",
        [
          {
            "name": "剁椒肉蛋吐司",
            "price": "官方菜單 80 元（2026-02，現價待確認）"
          },
          {
            "name": "花醬肉蛋吐司",
            "price": "官方菜單 75 元（2026-02，現價待確認）"
          },
          {
            "name": "鹽蔥肉蛋吐司",
            "price": "官方菜單 70 元（2026-02，現價待確認）"
          },
          {
            "name": "肉蛋吐司",
            "price": "官方菜單 65 元（2026-02，現價待確認）"
          },
          {
            "name": "鮪魚蛋吐司",
            "price": "官方菜單 65 元（2026-02，現價待確認）"
          },
          {
            "name": "烤肉吐司",
            "price": "官方菜單 50 元（2026-02，現價待確認）"
          },
          {
            "name": "火腿歐姆蛋吐司",
            "price": "官方菜單 50 元（2026-02，現價待確認）"
          },
          {
            "name": "花醬肉鬆蛋吐司",
            "price": "官方菜單 50 元（2026-02，現價待確認）"
          },
          {
            "name": "花醬培根蛋吐司",
            "price": "官方菜單 50 元（2026-02，現價待確認）"
          },
          {
            "name": "歐姆起司蛋吐司",
            "price": "官方菜單 40 元（2026-02，現價待確認）"
          }
        ]
      ],
      [
        "吐司及厚片",
        [
          {
            "name": "傳統花生",
            "price": "官方菜單 35 元／吐司（2026-02，現價待確認）",
            "variant": "吐司"
          },
          {
            "name": "傳統花生",
            "price": "官方菜單 50 元／厚片（2026-02，現價待確認）",
            "variant": "厚片"
          },
          {
            "name": "草莓奶油",
            "price": "官方菜單 35 元／吐司（2026-02，現價待確認）",
            "variant": "吐司"
          },
          {
            "name": "草莓奶油",
            "price": "官方菜單 50 元／厚片（2026-02，現價待確認）",
            "variant": "厚片"
          },
          {
            "name": "榛果巧克力",
            "price": "官方菜單 35 元／吐司（2026-02，現價待確認）",
            "variant": "吐司"
          },
          {
            "name": "榛果巧克力",
            "price": "官方菜單 50 元／厚片（2026-02，現價待確認）",
            "variant": "厚片"
          },
          {
            "name": "香濃奶酥",
            "price": "官方菜單 65 元／厚片（2026-02，現價待確認）",
            "variant": "厚片"
          },
          {
            "name": "伯爵奶酥",
            "price": "官方菜單 65 元／厚片（2026-02，現價待確認）",
            "variant": "厚片"
          }
        ]
      ],
      [
        "美味Q堡",
        [
          {
            "name": "咔啦脆雞蛋堡",
            "price": "官方菜單 95 元（2026-02，現價待確認）",
            "variant": "原味或辣味"
          }
        ]
      ],
      [
        "炸物小食",
        [
          {
            "name": "Soori荷包蛋",
            "price": "官方菜單 15 元（2026-02，現價待確認）",
            "variant": "全熟或半熟"
          },
          {
            "name": "MC熱狗",
            "price": "官方菜單 30 元（2026-02，現價待確認）",
            "variant": "4根"
          },
          {
            "name": "對啊對啊薯餅",
            "price": "官方菜單 30 元（2026-02，現價待確認）",
            "variant": "1片"
          },
          {
            "name": "翹翹薯",
            "price": "官方菜單 50 元（2026-02，現價待確認）"
          },
          {
            "name": "香酥脆薯",
            "price": "官方菜單 45 元（2026-02，現價待確認）"
          },
          {
            "name": "麥克雞塊",
            "price": "官方菜單 45 元（2026-02，現價待確認）",
            "variant": "4塊"
          },
          {
            "name": "蘿蔔糕",
            "price": "官方菜單 50 元（2026-02，現價待確認）"
          },
          {
            "name": "打拋豬炸餃子",
            "price": "官方菜單 60 元（2026-02，現價待確認）",
            "variant": "5顆"
          },
          {
            "name": "雞米花",
            "price": "官方菜單 55 元（2026-02，現價待確認）",
            "variant": "8顆"
          },
          {
            "name": "雙餡QQ球",
            "price": "官方菜單 35 元（2026-02，現價待確認）",
            "variant": "7顆"
          },
          {
            "name": "咔啦脆雞",
            "price": "官方菜單 55 元（2026-02，現價待確認）",
            "variant": "原味或辣味"
          }
        ]
      ],
      [
        "現煮麵線",
        [
          {
            "name": "清麵線",
            "price": "官方菜單 40 元／小（2026-02，現價待確認）",
            "variant": "小"
          },
          {
            "name": "清麵線",
            "price": "官方菜單 50 元／大（2026-02，現價待確認）",
            "variant": "大"
          },
          {
            "name": "大腸麵線",
            "price": "官方菜單 55 元／小（2026-02，現價待確認）",
            "variant": "小"
          },
          {
            "name": "大腸麵線",
            "price": "官方菜單 75 元／大（2026-02，現價待確認）",
            "variant": "大"
          },
          {
            "name": "肉羹麵線",
            "price": "官方菜單 55 元／小（2026-02，現價待確認）",
            "variant": "小"
          },
          {
            "name": "肉羹麵線",
            "price": "官方菜單 75 元／大（2026-02，現價待確認）",
            "variant": "大"
          },
          {
            "name": "綜合麵線",
            "price": "官方菜單 60 元／小（2026-02，現價待確認）",
            "variant": "小"
          },
          {
            "name": "綜合麵線",
            "price": "官方菜單 80 元／大（2026-02，現價待確認）",
            "variant": "大"
          }
        ]
      ],
      [
        "麵線加料",
        [
          {
            "name": "滷大腸",
            "price": "官方菜單 加價30 元（2026-02，現價待確認）"
          },
          {
            "name": "肉羹",
            "price": "官方菜單 加價30 元（2026-02，現價待確認）"
          }
        ]
      ],
      [
        "來碗好麵",
        [
          {
            "name": "剁椒醬拌麵",
            "price": "官方菜單 90 元（2026-02，現價待確認）",
            "variant": "全熟蛋或半熟蛋"
          },
          {
            "name": "經典鐵板麵",
            "price": "官方菜單 90 元（2026-02，現價待確認）",
            "variant": "全熟蛋或半熟蛋"
          }
        ]
      ],
      [
        "早餐飲料",
        [
          {
            "name": "茶廠紅茶",
            "price": "官方菜單 25 元（2026-02，現價待確認）",
            "variant": "冰或熱"
          },
          {
            "name": "經典奶茶",
            "price": "官方菜單 35 元（2026-02，現價待確認）",
            "variant": "冰或熱"
          },
          {
            "name": "鮮奶紅茶",
            "price": "官方菜單 45 元（2026-02，現價待確認）",
            "variant": "冰或熱"
          },
          {
            "name": "古早豆漿",
            "price": "官方菜單 35 元（2026-02，現價待確認）",
            "variant": "有糖或無糖，冰或熱"
          },
          {
            "name": "豆漿紅茶",
            "price": "官方菜單 40 元（2026-02，現價待確認）",
            "variant": "冰或熱"
          },
          {
            "name": "冬瓜茶",
            "price": "官方菜單 30 元（2026-02，現價待確認）",
            "variant": "冰或熱"
          },
          {
            "name": "冬瓜鮮奶",
            "price": "官方菜單 50 元（2026-02，現價待確認）",
            "variant": "冰或熱"
          },
          {
            "name": "冬瓜檸檬",
            "price": "官方菜單 40 元（2026-02，現價待確認）",
            "variant": "冰"
          },
          {
            "name": "美式咖啡",
            "price": "官方菜單 45 元（2026-02，現價待確認）",
            "variant": "冰或熱"
          },
          {
            "name": "拿鐵咖啡",
            "price": "官方菜單 65 元（2026-02，現價待確認）",
            "variant": "冰或熱"
          }
        ]
      ],
      [
        "組合套餐",
        [
          {
            "name": "組合A餐",
            "price": "官方菜單 139 元（2026-02，現價待確認）",
            "variant": "剁椒烤肉蛋餅、塔香烤肉蛋餅或剁椒肉蛋吐司三選一，搭配點心及茶廠紅茶"
          },
          {
            "name": "組合B餐",
            "price": "官方菜單 149 元（2026-02，現價待確認）",
            "variant": "剁椒醬拌麵、經典鐵板麵或咔啦脆雞蛋堡三選一，搭配點心及茶廠紅茶"
          }
        ]
      ],
      [
        "加價升級套餐",
        [
          {
            "name": "蔬活套餐",
            "price": "官方菜單 加價95 元（2026-02，現價待確認）",
            "variant": "蔬活沙拉及紅茶"
          },
          {
            "name": "歡樂套餐",
            "price": "官方菜單 加價60 元（2026-02，現價待確認）",
            "variant": "麥克雞塊及紅茶"
          },
          {
            "name": "呷飽套餐",
            "price": "官方菜單 加價55 元（2026-02，現價待確認）",
            "variant": "小份清麵線及紅茶"
          }
        ]
      ]
    ]
  },
  "directory-求求辣年糕": {
    "address": "臺中市北區三民路三段126巷4號",
    "source": "https://megapx-assets.dcard.tw/images/89c110ae-fc1c-4262-b712-c1f5b62699f0/1280.jpeg",
    "count": 63,
    "categories": [
      [
        "辣炒年糕",
        [
          {
            "name": "原味辣炒年糕",
            "price": "門市實拍 240 元／中（1–2人）（2026-05，現價待確認）",
            "variant": "中（1–2人）"
          },
          {
            "name": "原味辣炒年糕",
            "price": "門市實拍 340 元／大（2–3人）（2026-05，現價待確認）",
            "variant": "大（2–3人）"
          },
          {
            "name": "豬肉辣炒年糕",
            "price": "門市實拍 295 元／中（1–2人）（2026-05，現價待確認）",
            "variant": "中（1–2人）"
          },
          {
            "name": "豬肉辣炒年糕",
            "price": "門市實拍 395 元／大（2–3人）（2026-05，現價待確認）",
            "variant": "大（2–3人）"
          },
          {
            "name": "起司辣炒年糕",
            "price": "門市實拍 295 元／中（1–2人）（2026-05，現價待確認）",
            "variant": "中（1–2人）"
          },
          {
            "name": "起司辣炒年糕",
            "price": "門市實拍 395 元／大（2–3人）（2026-05，現價待確認）",
            "variant": "大（2–3人）"
          },
          {
            "name": "泡菜辣炒年糕",
            "price": "門市實拍 295 元／中（1–2人）（2026-05，現價待確認）",
            "variant": "中（1–2人）"
          },
          {
            "name": "泡菜辣炒年糕",
            "price": "門市實拍 395 元／大（2–3人）（2026-05，現價待確認）",
            "variant": "大（2–3人）"
          },
          {
            "name": "雙倍起司辣炒年糕",
            "price": "門市實拍 350 元／中（1–2人）（2026-05，現價待確認）",
            "variant": "中（1–2人）"
          },
          {
            "name": "雙倍起司辣炒年糕",
            "price": "門市實拍 450 元／大（2–3人）（2026-05，現價待確認）",
            "variant": "大（2–3人）"
          },
          {
            "name": "豬肉泡菜炒年糕",
            "price": "門市實拍 350 元／中（1–2人）（2026-05，現價待確認）",
            "variant": "中（1–2人）"
          },
          {
            "name": "豬肉泡菜炒年糕",
            "price": "門市實拍 450 元／大（2–3人）（2026-05，現價待確認）",
            "variant": "大（2–3人）"
          },
          {
            "name": "海鮮辣炒年糕",
            "price": "門市實拍 360 元／中（1–2人）（2026-05，現價待確認）",
            "variant": "中（1–2人）"
          },
          {
            "name": "海鮮辣炒年糕",
            "price": "門市實拍 460 元／大（2–3人）（2026-05，現價待確認）",
            "variant": "大（2–3人）"
          }
        ]
      ],
      [
        "加購套餐",
        [
          {
            "name": "套餐1",
            "price": "門市實拍 加價110 元（2026-05，現價待確認）",
            "variant": "魚板2串、炒飯三選一"
          },
          {
            "name": "套餐2",
            "price": "門市實拍 加價110 元（2026-05，現價待確認）",
            "variant": "魚板2串、炸物六選一"
          },
          {
            "name": "套餐3",
            "price": "門市實拍 加價170 元（2026-05，現價待確認）",
            "variant": "魚板2串、炸物六選二"
          },
          {
            "name": "套餐4",
            "price": "門市實拍 加價170 元（2026-05，現價待確認）",
            "variant": "魚板2串、炒飯三選一、炸物六選一"
          },
          {
            "name": "套餐5",
            "price": "門市實拍 加價335 元（2026-05，現價待確認）",
            "variant": "魚板2串、炒飯三選一、韓式辣醬炸雞"
          }
        ]
      ],
      [
        "炒飯",
        [
          {
            "name": "海苔加倍炒飯",
            "price": "門市實拍 65 元（2026-05，現價待確認）"
          },
          {
            "name": "海苔起司炒飯",
            "price": "門市實拍 65 元（2026-05，現價待確認）"
          },
          {
            "name": "海苔泡菜炒飯",
            "price": "門市實拍 65 元（2026-05，現價待確認）"
          }
        ]
      ],
      [
        "炸物",
        [
          {
            "name": "金馬利",
            "price": "門市實拍 65 元（2026-05，現價待確認）"
          },
          {
            "name": "紅（辣醬）金馬利",
            "price": "門市實拍 65 元（2026-05，現價待確認）"
          },
          {
            "name": "炸脆薯",
            "price": "門市實拍 65 元（2026-05，現價待確認）"
          },
          {
            "name": "炸起司條",
            "price": "門市實拍 65 元（2026-05，現價待確認）"
          },
          {
            "name": "炸泡菜水餃",
            "price": "門市實拍 65 元（2026-05，現價待確認）"
          },
          {
            "name": "炸年糕",
            "price": "門市實拍 65 元（2026-05，現價待確認）"
          },
          {
            "name": "韓式辣醬炸雞",
            "price": "門市實拍 230 元（2026-05，現價待確認）",
            "variant": "250 g"
          }
        ]
      ],
      [
        "韓式拉麵",
        [
          {
            "name": "原味拉麵",
            "price": "門市實拍 110 元（2026-05，現價待確認）"
          },
          {
            "name": "海苔拉麵",
            "price": "門市實拍 120 元（2026-05，現價待確認）"
          },
          {
            "name": "起司拉麵",
            "price": "門市實拍 130 元（2026-05，現價待確認）"
          },
          {
            "name": "泡菜拉麵",
            "price": "門市實拍 130 元（2026-05，現價待確認）"
          },
          {
            "name": "豬肉拉麵",
            "price": "門市實拍 160 元（2026-05，現價待確認）"
          },
          {
            "name": "海鮮拉麵",
            "price": "門市實拍 170 元（2026-05，現價待確認）"
          },
          {
            "name": "加起司片",
            "price": "門市實拍 加價20 元（2026-05，現價待確認）"
          }
        ]
      ],
      [
        "麵食",
        [
          {
            "name": "烤肉炸醬麵",
            "price": "門市實拍 190 元（2026-05，現價待確認）"
          },
          {
            "name": "烤肉炒辣麵",
            "price": "門市實拍 180 元（2026-05，現價待確認）"
          },
          {
            "name": "起司炒辣麵",
            "price": "門市實拍 170 元（2026-05，現價待確認）"
          }
        ]
      ],
      [
        "飲料",
        [
          {
            "name": "玉米鬚茶",
            "price": "門市實拍 60 元（2026-05，現價待確認）"
          },
          {
            "name": "香蕉牛奶",
            "price": "門市實拍 55 元（2026-05，現價待確認）"
          },
          {
            "name": "優格碳酸飲",
            "price": "門市實拍 50 元（2026-05，現價待確認）"
          },
          {
            "name": "水梨汁",
            "price": "門市實拍 50 元（2026-05，現價待確認）"
          },
          {
            "name": "水蜜桃汁",
            "price": "門市實拍 50 元（2026-05，現價待確認）"
          },
          {
            "name": "葡萄汁",
            "price": "門市實拍 50 元（2026-05，現價待確認）"
          },
          {
            "name": "可口可樂",
            "price": "門市實拍 30 元（2026-05，現價待確認）"
          },
          {
            "name": "雪碧",
            "price": "門市實拍 30 元（2026-05，現價待確認）"
          },
          {
            "name": "冰蜂蜜柚子茶",
            "price": "門市實拍 40 元（2026-05，現價待確認）"
          }
        ]
      ],
      [
        "酒類",
        [
          {
            "name": "原味燒酒",
            "price": "門市實拍 230 元（2026-05，現價待確認）"
          },
          {
            "name": "水蜜桃燒酒",
            "price": "門市實拍 230 元（2026-05，現價待確認）"
          },
          {
            "name": "韓國啤酒",
            "price": "門市實拍 150 元（2026-05，現價待確認）"
          }
        ]
      ],
      [
        "加點",
        [
          {
            "name": "海鮮",
            "price": "門市實拍 130 元（2026-05，現價待確認）"
          },
          {
            "name": "豬肉片",
            "price": "門市實拍 70 元（2026-05，現價待確認）"
          },
          {
            "name": "泡菜",
            "price": "門市實拍 70 元（2026-05，現價待確認）"
          },
          {
            "name": "乳酪起司",
            "price": "門市實拍 70 元（2026-05，現價待確認）",
            "variant": "65 g"
          },
          {
            "name": "拉麵",
            "price": "門市實拍 55 元（2026-05，現價待確認）"
          },
          {
            "name": "年糕",
            "price": "門市實拍 35 元（2026-05，現價待確認）"
          },
          {
            "name": "魚板片",
            "price": "門市實拍 30 元（2026-05，現價待確認）"
          },
          {
            "name": "高麗菜",
            "price": "門市實拍 30 元（2026-05，現價待確認）"
          },
          {
            "name": "白飯",
            "price": "門市實拍 20 元（2026-05，現價待確認）"
          },
          {
            "name": "水煮蛋",
            "price": "門市實拍 15 元（2026-05，現價待確認）"
          },
          {
            "name": "魚板",
            "price": "門市實拍 30 元／1串（2026-05，現價待確認）",
            "variant": "1串"
          },
          {
            "name": "魚板",
            "price": "門市實拍 55 元／2串（2026-05，現價待確認）",
            "variant": "2串"
          }
        ]
      ]
    ]
  },
  "directory-那個鍋": {
    "address": "臺中市北區太平路21號",
    "source": "https://menu02.restaurantguru.com/m0/Taichung--menu-ifq-203.jpg",
    "count": 39,
    "categories": [
      [
        "鍋物",
        [
          {
            "name": "雪花牛肉鍋",
            "price": "門市實拍 258 元（2026春季，現價待確認）"
          },
          {
            "name": "松阪豬肉鍋",
            "price": "門市實拍 258 元（2026春季，現價待確認）"
          },
          {
            "name": "特選牛肉鍋",
            "price": "門市實拍 218 元（2026春季，現價待確認）"
          },
          {
            "name": "特選豬肉鍋",
            "price": "門市實拍 218 元（2026春季，現價待確認）"
          },
          {
            "name": "青蔥醬燒鍋",
            "price": "門市實拍 258 元（2026春季，現價待確認）",
            "variant": "牛肉或豬肉，不辣"
          },
          {
            "name": "狂野泡椒鍋",
            "price": "門市實拍 238 元（2026春季，現價待確認）",
            "variant": "雞肉及豬肚，固定中辣"
          }
        ]
      ],
      [
        "鍋物加價",
        [
          {
            "name": "雪花牛肉鍋雙倍肉",
            "price": "門市實拍 加價69 元（2026春季，現價待確認）"
          },
          {
            "name": "松阪豬肉鍋雙倍肉",
            "price": "門市實拍 加價69 元（2026春季，現價待確認）"
          },
          {
            "name": "特選牛肉鍋雙倍肉",
            "price": "門市實拍 加價49 元（2026春季，現價待確認）"
          },
          {
            "name": "特選豬肉鍋雙倍肉",
            "price": "門市實拍 加價49 元（2026春季，現價待確認）"
          },
          {
            "name": "青蔥醬燒鍋肉增量",
            "price": "門市實拍 加價49 元（2026春季，現價待確認）",
            "variant": "加 2 oz"
          },
          {
            "name": "狂野泡椒鍋雞肉增量",
            "price": "門市實拍 加價49 元（2026春季，現價待確認）"
          },
          {
            "name": "狂野泡椒鍋加雪花牛",
            "price": "門市實拍 加價69 元（2026春季，現價待確認）"
          }
        ]
      ],
      [
        "鍋料加點",
        [
          {
            "name": "魚餃",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "鳥蛋",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "米血",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "丸子",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "蛋餃",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "豆皮",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "玉米筍",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "木耳",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "香菇",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "娃娃菜",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          },
          {
            "name": "金針菇",
            "price": "門市實拍 加價30 元（2026春季，現價待確認）"
          }
        ]
      ],
      [
        "套餐加購",
        [
          {
            "name": "那套餐",
            "price": "門市實拍 加價130 元（2026春季，現價待確認）",
            "variant": "大腸頭＋冷泡茶"
          },
          {
            "name": "個套餐",
            "price": "門市實拍 加價130 元（2026春季，現價待確認）",
            "variant": "腳筋＋冷泡茶"
          },
          {
            "name": "鍋套餐",
            "price": "門市實拍 加價130 元（2026春季，現價待確認）",
            "variant": "炸雞＋冷泡茶"
          },
          {
            "name": "蝦套餐",
            "price": "門市實拍 加價130 元（2026春季，現價待確認）",
            "variant": "蝦滑＋冷泡茶"
          },
          {
            "name": "烏梅汁升級",
            "price": "門市實拍 加價5 元（2026春季，現價待確認）"
          },
          {
            "name": "神級奶茶升級",
            "price": "門市實拍 加價10 元（2026春季，現價待確認）"
          }
        ]
      ],
      [
        "單點",
        [
          {
            "name": "那個麵",
            "price": "門市實拍 25 元（2026春季，現價待確認）"
          },
          {
            "name": "老油條",
            "price": "門市實拍 25 元（2026春季，現價待確認）"
          },
          {
            "name": "黃金泡菜",
            "price": "門市實拍 50 元（2026春季，現價待確認）"
          },
          {
            "name": "白飯",
            "price": "門市實拍 20 元（2026春季，現價待確認）"
          }
        ]
      ],
      [
        "小菜",
        [
          {
            "name": "麻辣鴨血",
            "price": "門市實拍 50 元（2026春季，現價待確認）",
            "source": "https://menu02.restaurantguru.com/m0/Taichung-menu-epc-203.jpg"
          },
          {
            "name": "滷豆腐",
            "price": "門市實拍 50 元（2026春季，現價待確認）",
            "source": "https://menu02.restaurantguru.com/m0/Taichung-menu-epc-203.jpg"
          }
        ]
      ],
      [
        "飲品",
        [
          {
            "name": "冷泡茶",
            "price": "門市實拍 30 元（2026春季，現價待確認）",
            "source": "https://menu02.restaurantguru.com/m0/Taichung-menu-epc-203.jpg"
          },
          {
            "name": "酸梅汁",
            "price": "門市實拍 35 元（2026春季，現價待確認）",
            "source": "https://menu02.restaurantguru.com/m0/Taichung-menu-epc-203.jpg"
          },
          {
            "name": "神級奶茶",
            "price": "門市實拍 40 元（2026春季，現價待確認）",
            "source": "https://menu02.restaurantguru.com/m0/Taichung-menu-epc-203.jpg"
          }
        ]
      ]
    ]
  },
  "bean": {
    "address": "臺中市北區育才北路42號",
    "source": "https://images.vocus.cc/f580ebca-4f58-460b-bff7-911ba0ca6866.jpg",
    "count": 107,
    "categories": [
      [
        "豆花",
        [
          {
            "name": "綜合豆花",
            "price": "門市舊價（2025-05-15） 55 元",
            "variant": "任選三種配料"
          },
          {
            "name": "花生豆花",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "紅豆豆花",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "綠豆豆花",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "薏仁豆花",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "粉圓豆花",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "芋圓豆花",
            "price": "門市舊價（2025-05-15） 55 元"
          },
          {
            "name": "湯圓豆花",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "芋頭豆花",
            "price": "門市舊價（2025-05-15） 60 元"
          },
          {
            "name": "豆漿豆花",
            "price": "門市舊價（2025-05-15） 45 元"
          },
          {
            "name": "純豆花",
            "price": "門市舊價（2025-05-15） 40 元"
          },
          {
            "name": "紅豆薏仁牛奶豆花",
            "price": "門市舊價（2025-05-15） 65 元"
          }
        ]
      ],
      [
        "仙草",
        [
          {
            "name": "綜合仙草",
            "price": "門市舊價（2025-05-15） 55 元",
            "variant": "任選三種配料"
          },
          {
            "name": "紅豆仙草",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "綠豆仙草",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "粉圓仙草",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "芋圓仙草",
            "price": "門市舊價（2025-05-15） 55 元"
          },
          {
            "name": "湯圓仙草",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "芋頭仙草",
            "price": "門市舊價（2025-05-15） 60 元"
          },
          {
            "name": "純仙草",
            "price": "門市舊價（2025-05-15） 45 元"
          }
        ]
      ],
      [
        "薏仁湯",
        [
          {
            "name": "綜合薏仁",
            "price": "門市舊價（2025-05-15） 55 元",
            "variant": "任選三種配料"
          },
          {
            "name": "花生薏仁",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "紅豆薏仁",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "綠豆薏仁",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "粉圓薏仁",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "芋圓薏仁",
            "price": "門市舊價（2025-05-15） 55 元"
          },
          {
            "name": "湯圓薏仁",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "芋頭薏仁",
            "price": "門市舊價（2025-05-15） 60 元"
          },
          {
            "name": "紫米薏仁",
            "price": "門市舊價（2025-05-15） 55 元"
          },
          {
            "name": "薏仁湯",
            "price": "門市舊價（2025-05-15） 45 元"
          },
          {
            "name": "薏仁仙草",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "薏仁牛奶",
            "price": "門市舊價（2025-05-15） 55 元"
          },
          {
            "name": "紅豆薏仁牛奶",
            "price": "門市舊價（2025-05-15） 60 元"
          },
          {
            "name": "紫米紅豆薏仁牛奶",
            "price": "門市舊價（2025-05-15） 65 元"
          }
        ]
      ],
      [
        "湯品",
        [
          {
            "name": "綠豆湯",
            "price": "門市舊價（2025-05-15） 45 元"
          },
          {
            "name": "紅豆湯",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "花生湯",
            "price": "門市舊價（2025-05-15） 50 元"
          },
          {
            "name": "紫米紅豆湯",
            "price": "門市舊價（2025-05-15） 60 元"
          }
        ]
      ],
      [
        "湯圓／芋圓",
        [
          {
            "name": "綠豆湯",
            "price": "門市舊價（2025-05-15） 50 元",
            "variant": "選芋圓或湯圓"
          },
          {
            "name": "花生湯",
            "price": "門市舊價（2025-05-15） 55 元",
            "variant": "選芋圓或湯圓"
          },
          {
            "name": "紅豆湯",
            "price": "門市舊價（2025-05-15） 55 元",
            "variant": "選芋圓或湯圓"
          },
          {
            "name": "紅豆花生",
            "price": "門市舊價（2025-05-15） 60 元",
            "variant": "選芋圓或湯圓"
          },
          {
            "name": "紫米紅豆湯",
            "price": "門市舊價（2025-05-15） 65 元",
            "variant": "選芋圓或湯圓"
          },
          {
            "name": "冬瓜茶",
            "price": "門市舊價（2025-05-15） 50 元",
            "variant": "選芋圓或湯圓"
          }
        ]
      ],
      [
        "剉冰",
        [
          {
            "name": "綜合四種冰",
            "price": "門市舊價（2025-05-15） 60 元",
            "variant": "小份"
          },
          {
            "name": "綜合四種冰",
            "price": "門市舊價（2025-05-15） 80 元",
            "variant": "大份"
          },
          {
            "name": "香草金時牛奶冰",
            "price": "門市舊價（2025-05-15） 90 元",
            "variant": "大份"
          },
          {
            "name": "香草綠豆牛奶冰",
            "price": "門市舊價（2025-05-15） 90 元",
            "variant": "大份"
          },
          {
            "name": "宇治金時圓仔冰",
            "price": "門市舊價（2025-05-15） 95 元",
            "variant": "大份"
          },
          {
            "name": "香草芋圓仙草冰",
            "price": "門市舊價（2025-05-15） 90 元",
            "variant": "大份"
          },
          {
            "name": "香草綜合圓仔冰",
            "price": "門市舊價（2025-05-15） 95 元",
            "variant": "大份"
          },
          {
            "name": "紫米紅豆芋頭冰",
            "price": "門市舊價（2025-05-15） 95 元",
            "variant": "大份"
          }
        ]
      ],
      [
        "飲品",
        [
          {
            "name": "綠豆汁",
            "price": "門市舊價（2025-05-15） 35 元",
            "variant": "M／500 mL"
          },
          {
            "name": "綠豆汁",
            "price": "門市舊價（2025-05-15） 45 元",
            "variant": "L／700 mL"
          },
          {
            "name": "綠豆汁",
            "price": "門市舊價（2025-05-15） 75 元",
            "variant": "瓶／1,000 mL"
          },
          {
            "name": "炭燒紅茶",
            "price": "門市舊價（2025-05-15） 30 元",
            "variant": "M／500 mL"
          },
          {
            "name": "炭燒紅茶",
            "price": "門市舊價（2025-05-15） 40 元",
            "variant": "L／700 mL"
          },
          {
            "name": "炭燒紅茶",
            "price": "門市舊價（2025-05-15） 70 元",
            "variant": "瓶／1,000 mL"
          },
          {
            "name": "手工冬瓜茶",
            "price": "門市舊價（2025-05-15） 30 元",
            "variant": "M／500 mL"
          },
          {
            "name": "手工冬瓜茶",
            "price": "門市舊價（2025-05-15） 40 元",
            "variant": "L／700 mL"
          },
          {
            "name": "手工冬瓜茶",
            "price": "門市舊價（2025-05-15） 70 元",
            "variant": "瓶／1,000 mL"
          },
          {
            "name": "冬瓜茶粉圓",
            "price": "門市舊價（2025-05-15） 35 元",
            "variant": "M／500 mL"
          },
          {
            "name": "冬瓜茶粉圓",
            "price": "門市舊價（2025-05-15） 45 元",
            "variant": "L／700 mL"
          },
          {
            "name": "豆漿（非基改）",
            "price": "門市舊價（2025-05-15） 35 元",
            "variant": "M／500 mL"
          },
          {
            "name": "豆漿（非基改）",
            "price": "門市舊價（2025-05-15） 45 元",
            "variant": "L／700 mL"
          },
          {
            "name": "豆漿（非基改）",
            "price": "門市舊價（2025-05-15） 75 元",
            "variant": "瓶／1,000 mL"
          },
          {
            "name": "豆漿紅茶",
            "price": "門市舊價（2025-05-15） 35 元",
            "variant": "M／500 mL"
          },
          {
            "name": "豆漿紅茶",
            "price": "門市舊價（2025-05-15） 45 元",
            "variant": "L／700 mL"
          },
          {
            "name": "豆漿紅茶",
            "price": "門市舊價（2025-05-15） 75 元",
            "variant": "瓶／1,000 mL"
          },
          {
            "name": "薏仁汁",
            "price": "門市舊價（2025-05-15） 40 元",
            "variant": "M／500 mL"
          },
          {
            "name": "薏仁汁",
            "price": "門市舊價（2025-05-15） 50 元",
            "variant": "L／700 mL"
          },
          {
            "name": "綠豆薏仁汁",
            "price": "門市舊價（2025-05-15） 40 元",
            "variant": "M／500 mL"
          },
          {
            "name": "綠豆薏仁汁",
            "price": "門市舊價（2025-05-15） 50 元",
            "variant": "L／700 mL"
          }
        ]
      ],
      [
        "鮮乳及奶茶",
        [
          {
            "name": "炭燒紅茶鮮奶",
            "price": "門市舊價（2025-05-15） 45 元",
            "variant": "M／500 mL"
          },
          {
            "name": "炭燒紅茶鮮奶",
            "price": "門市舊價（2025-05-15） 60 元",
            "variant": "L／700 mL"
          },
          {
            "name": "綠沙鮮奶",
            "price": "門市舊價（2025-05-15） 45 元",
            "variant": "M／500 mL"
          },
          {
            "name": "綠沙鮮奶",
            "price": "門市舊價（2025-05-15） 60 元",
            "variant": "L／700 mL"
          },
          {
            "name": "冬瓜鮮奶",
            "price": "門市舊價（2025-05-15） 45 元",
            "variant": "M／500 mL"
          },
          {
            "name": "冬瓜鮮奶",
            "price": "門市舊價（2025-05-15） 60 元",
            "variant": "L／700 mL"
          },
          {
            "name": "炭燒珍珠奶茶",
            "price": "門市舊價（2025-05-15） 50 元",
            "variant": "M／500 mL"
          },
          {
            "name": "炭燒珍珠奶茶",
            "price": "門市舊價（2025-05-15） 65 元",
            "variant": "L／700 mL"
          }
        ]
      ],
      [
        "凍飲",
        [
          {
            "name": "仙草凍飲",
            "price": "門市舊價（2025-05-15） 40 元",
            "variant": "M／500 mL"
          },
          {
            "name": "仙草凍飲",
            "price": "門市舊價（2025-05-15） 50 元",
            "variant": "L／700 mL"
          },
          {
            "name": "綠豆汁仙草凍",
            "price": "門市舊價（2025-05-15） 40 元",
            "variant": "M／500 mL"
          },
          {
            "name": "綠豆汁仙草凍",
            "price": "門市舊價（2025-05-15） 50 元",
            "variant": "L／700 mL"
          },
          {
            "name": "冬奶凍",
            "price": "門市舊價（2025-05-15） 50 元",
            "variant": "M／500 mL"
          },
          {
            "name": "冬奶凍",
            "price": "門市舊價（2025-05-15） 60 元",
            "variant": "L／700 mL"
          }
        ]
      ],
      [
        "薑母茶",
        [
          {
            "name": "薑母茶",
            "price": "門市舊價（2025-05-15） 40 元"
          },
          {
            "name": "薑母鮮奶茶",
            "price": "門市舊價（2025-05-15） 50 元"
          }
        ]
      ],
      [
        "加購",
        [
          {
            "name": "奶油球",
            "price": "門市舊價（2025-05-15） +5 元"
          },
          {
            "name": "豆漿湯",
            "price": "門市舊價（2025-05-15） +5 元"
          },
          {
            "name": "花生",
            "price": "門市舊價（2025-05-15） +10 元"
          },
          {
            "name": "紅豆",
            "price": "門市舊價（2025-05-15） +10 元"
          },
          {
            "name": "綠豆",
            "price": "門市舊價（2025-05-15） +10 元"
          },
          {
            "name": "粉圓",
            "price": "門市舊價（2025-05-15） +10 元"
          },
          {
            "name": "鷹豆",
            "price": "門市舊價（2025-05-15） +10 元"
          },
          {
            "name": "湯圓",
            "price": "門市舊價（2025-05-15） +10 元"
          },
          {
            "name": "煉乳",
            "price": "門市舊價（2025-05-15） +10 元"
          },
          {
            "name": "豆花",
            "price": "門市舊價（2025-05-15） +10 元"
          },
          {
            "name": "仙草凍",
            "price": "門市舊價（2025-05-15） +10 元"
          },
          {
            "name": "芋圓",
            "price": "門市舊價（2025-05-15） +15 元"
          },
          {
            "name": "紫米",
            "price": "門市舊價（2025-05-15） +15 元"
          },
          {
            "name": "鮮奶",
            "price": "門市舊價（2025-05-15） +15 元"
          },
          {
            "name": "老薑茶",
            "price": "門市舊價（2025-05-15） +15 元"
          },
          {
            "name": "硬花生",
            "price": "門市舊價（2025-05-15） +15 元"
          },
          {
            "name": "薏仁",
            "price": "門市舊價（2025-05-15） +15 元"
          },
          {
            "name": "芋頭",
            "price": "門市舊價（2025-05-15） +20 元"
          }
        ]
      ]
    ]
  },
  "directory-OT蛋餅": {
    "address": "臺中市北區三民路三段112號（2022年拍攝地）",
    "source": "https://safood.tw/wp-content/uploads/20220508204040_28.jpg",
    "count": 74,
    "categories": [
      [
        "蛋餅",
        [
          {
            "name": "雙倍德腸起司",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "起司芋泥肉鬆",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "紅豆麻糬肉鬆",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "剝皮辣椒雞",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "祖傳鹽酥雞",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "熔岩起司培根",
            "price": "門市舊價（2022-05-08） 55 元"
          },
          {
            "name": "青甜鮪魚蛋餅",
            "price": "門市舊價（2022-05-08） 55 元"
          },
          {
            "name": "四季豆蛋餅",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "培根杏鮑菇",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "起司雞塊蛋餅",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "薯條乳酪蛋餅",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "起司金針菇",
            "price": "門市舊價（2022-05-08） 45 元"
          },
          {
            "name": "玉米筍蛋餅",
            "price": "門市舊價（2022-05-08） 40 元"
          },
          {
            "name": "紅黃椒蛋餅",
            "price": "門市舊價（2022-05-08） 40 元"
          },
          {
            "name": "玉米起司蛋餅",
            "price": "門市舊價（2022-05-08） 45 元"
          },
          {
            "name": "玉米肉鬆蛋餅",
            "price": "門市舊價（2022-05-08） 45 元"
          },
          {
            "name": "起司乳酪蛋餅",
            "price": "門市舊價（2022-05-08） 40 元"
          },
          {
            "name": "火腿玉米蛋餅",
            "price": "門市舊價（2022-05-08） 40 元"
          },
          {
            "name": "九層塔蛋餅",
            "price": "門市舊價（2022-05-08） 35 元"
          },
          {
            "name": "原味蛋餅",
            "price": "門市舊價（2022-05-08） 30 元"
          }
        ]
      ],
      [
        "吐司",
        [
          {
            "name": "德腸起司玉米蛋",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "起司芋泥肉鬆蛋",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "玉米塔蛋鹽酥雞",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "熔岩起司培根蛋",
            "price": "門市舊價（2022-05-08） 55 元"
          },
          {
            "name": "卡拉雞腿玉米蛋",
            "price": "門市舊價（2022-05-08） 55 元"
          },
          {
            "name": "鮪魚玉米蛋吐司",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "三顆蛋起司吐司",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "薯餅起司玉米蛋",
            "price": "門市舊價（2022-05-08） 45 元"
          },
          {
            "name": "草莓肉鬆蛋吐司",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "玉米起司蛋吐司",
            "price": "門市舊價（2022-05-08） 45 元"
          },
          {
            "name": "玉米肉鬆蛋吐司",
            "price": "門市舊價（2022-05-08） 45 元"
          },
          {
            "name": "起司乳酪蛋吐司",
            "price": "門市舊價（2022-05-08） 40 元"
          },
          {
            "name": "火腿玉米蛋吐司",
            "price": "門市舊價（2022-05-08） 40 元"
          },
          {
            "name": "草莓吐司",
            "price": "門市舊價（2022-05-08） 20 元"
          },
          {
            "name": "巧克力吐司",
            "price": "門市舊價（2022-05-08） 20 元"
          },
          {
            "name": "顆粒花生醬吐司",
            "price": "門市舊價（2022-05-08） 20 元"
          },
          {
            "name": "蘿蔔糕加一顆蛋",
            "price": "門市舊價（2022-05-08） 50 元"
          }
        ]
      ],
      [
        "酥皮餅",
        [
          {
            "name": "酥皮熔岩卡拉蛋",
            "price": "門市舊價（2022-05-08） 65 元"
          },
          {
            "name": "酥皮德腸起司蛋",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "酥皮熔岩培根蛋",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "酥皮芋泥肉鬆蛋",
            "price": "門市舊價（2022-05-08） 60 元"
          },
          {
            "name": "酥皮雙層玉米蛋",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "酥皮雙層起司蛋",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "酥皮薯餅起司蛋",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "酥皮玉米肉鬆蛋",
            "price": "門市舊價（2022-05-08） 50 元"
          },
          {
            "name": "酥皮熔岩花生蛋",
            "price": "門市舊價（2022-05-08） 45 元"
          },
          {
            "name": "酥皮火腿起司蛋",
            "price": "門市舊價（2022-05-08） 45 元"
          }
        ]
      ],
      [
        "小點心",
        [
          {
            "name": "OT起司條",
            "price": "門市舊價（2022-05-08） 40 元",
            "variant": "2條"
          },
          {
            "name": "炸薯餅",
            "price": "門市舊價（2022-05-08） 40 元",
            "variant": "2片"
          },
          {
            "name": "炸雞塊",
            "price": "門市舊價（2022-05-08） 40 元",
            "variant": "7塊"
          },
          {
            "name": "炸薯條",
            "price": "門市舊價（2022-05-08） 40 元",
            "variant": "1堆"
          },
          {
            "name": "炸雞塊＋熱狗",
            "price": "門市舊價（2022-05-08） 35 元"
          },
          {
            "name": "地瓜球",
            "price": "門市舊價（2022-05-08） 35 元",
            "variant": "10顆"
          },
          {
            "name": "炸薯餅組合",
            "price": "門市舊價（2022-05-08） 40 元"
          },
          {
            "name": "起司條組合",
            "price": "門市舊價（2022-05-08） 40 元"
          }
        ]
      ],
      [
        "加購",
        [
          {
            "name": "升級盒裝",
            "price": "門市舊價（2022-05-08） +35 元",
            "variant": "任一蛋餅加購"
          }
        ]
      ],
      [
        "飲品",
        [
          {
            "name": "伯爵紅茶",
            "price": "門市舊價（2022-05-08） 35 元",
            "variant": "大／700 mL"
          },
          {
            "name": "伯爵紅茶",
            "price": "門市舊價（2022-05-08） 30 元",
            "variant": "中／500 mL"
          },
          {
            "name": "伯爵紅茶",
            "price": "門市舊價（2022-05-08） 20 元",
            "variant": "小／360 mL"
          },
          {
            "name": "濃純豆漿",
            "price": "門市舊價（2022-05-08） 35 元",
            "variant": "大／700 mL"
          },
          {
            "name": "濃純豆漿",
            "price": "門市舊價（2022-05-08） 30 元",
            "variant": "中／500 mL"
          },
          {
            "name": "濃純豆漿",
            "price": "門市舊價（2022-05-08） 20 元",
            "variant": "小／360 mL"
          },
          {
            "name": "超好喝奶茶",
            "price": "門市舊價（2022-05-08） 40 元",
            "variant": "大／700 mL"
          },
          {
            "name": "超好喝奶茶",
            "price": "門市舊價（2022-05-08） 35 元",
            "variant": "中／500 mL"
          },
          {
            "name": "超好喝奶茶",
            "price": "門市舊價（2022-05-08） 25 元",
            "variant": "小／360 mL"
          },
          {
            "name": "巧克力牛奶",
            "price": "門市舊價（2022-05-08） 40 元",
            "variant": "大／700 mL"
          },
          {
            "name": "巧克力牛奶",
            "price": "門市舊價（2022-05-08） 35 元",
            "variant": "中／500 mL"
          },
          {
            "name": "巧克力牛奶",
            "price": "門市舊價（2022-05-08） 25 元",
            "variant": "小／360 mL"
          },
          {
            "name": "健康鮮奶茶",
            "price": "門市舊價（2022-05-08） 45 元",
            "variant": "大／700 mL"
          },
          {
            "name": "健康鮮奶茶",
            "price": "門市舊價（2022-05-08） 40 元",
            "variant": "中／500 mL"
          },
          {
            "name": "健康鮮奶茶",
            "price": "門市舊價（2022-05-08） 30 元",
            "variant": "小／360 mL"
          },
          {
            "name": "蘋果汁",
            "price": "門市舊價（2022-05-08） 45 元",
            "variant": "大／700 mL"
          },
          {
            "name": "蘋果汁",
            "price": "門市舊價（2022-05-08） 40 元",
            "variant": "中／500 mL"
          },
          {
            "name": "蘋果汁",
            "price": "門市舊價（2022-05-08） 30 元",
            "variant": "小／360 mL"
          }
        ]
      ]
    ]
  },
  "directory-晨家": {
    "address": "臺中市北區中華路二段131號",
    "source": "https://iding.tw/store/e291aa61",
    "count": 152,
    "categories": [
      [
        "特選米穀漢堡",
        [
          {
            "name": "麥香雞漢堡",
            "price": "70 元"
          },
          {
            "name": "特製豬肉漢堡",
            "price": "70 元"
          },
          {
            "name": "里肌漢堡",
            "price": "75 元"
          },
          {
            "name": "洋蔥燒肉漢堡",
            "price": "75 元"
          },
          {
            "name": "洋蔥鮪魚漢堡",
            "price": "75 元"
          },
          {
            "name": "燻雞漢堡",
            "price": "85 元"
          },
          {
            "name": "原味卡啦雞腿漢堡",
            "price": "100 元"
          },
          {
            "name": "辣味卡啦雞腿漢堡",
            "price": "100 元"
          },
          {
            "name": "原味泰式卡啦雞腿漢堡",
            "price": "100 元"
          },
          {
            "name": "辣味泰式卡啦雞腿漢堡",
            "price": "100 元"
          },
          {
            "name": "日式BBQ豬排漢堡",
            "price": "130 元"
          },
          {
            "name": "薯來黑牛漢堡",
            "price": "150 元"
          },
          {
            "name": "夏威夷黑牛漢堡",
            "price": "150 元"
          },
          {
            "name": "花生培根黑牛漢堡",
            "price": "150 元"
          },
          {
            "name": "BBQ培根黑牛漢堡",
            "price": "155 元"
          },
          {
            "name": "蒜香培根黑牛漢堡",
            "price": "155 元"
          }
        ]
      ],
      [
        "黑白配吐司",
        [
          {
            "name": "起司吐司",
            "price": "50 元"
          },
          {
            "name": "火腿吐司",
            "price": "55 元"
          },
          {
            "name": "培根吐司",
            "price": "55 元"
          },
          {
            "name": "肉鬆吐司",
            "price": "55 元"
          },
          {
            "name": "特製豬肉吐司",
            "price": "65 元"
          },
          {
            "name": "里肌吐司",
            "price": "70 元"
          },
          {
            "name": "洋蔥燒肉吐司",
            "price": "70 元"
          },
          {
            "name": "洋蔥鮪魚吐司",
            "price": "70 元"
          },
          {
            "name": "洋芋薯泥吐司",
            "price": "70 元"
          },
          {
            "name": "燻雞吐司",
            "price": "80 元"
          },
          {
            "name": "日式BBQ豬排吐司",
            "price": "125 元"
          }
        ]
      ],
      [
        "果醬吐司",
        [
          {
            "name": "香蒜吐司",
            "price": "30 元"
          },
          {
            "name": "香蒜湯種",
            "price": "50 元"
          },
          {
            "name": "卡滋巧克力吐司",
            "price": "30 元"
          },
          {
            "name": "卡滋巧克力湯種",
            "price": "50 元"
          },
          {
            "name": "粒粒花生吐司",
            "price": "30 元"
          },
          {
            "name": "粒粒花生湯種",
            "price": "50 元"
          },
          {
            "name": "藍莓乳酪吐司",
            "price": "30 元"
          },
          {
            "name": "藍莓乳酪湯種",
            "price": "50 元"
          },
          {
            "name": "OREO金莎湯種",
            "price": "65 元"
          }
        ]
      ],
      [
        "純凈特製奶酥",
        [
          {
            "name": "原味奶酥吐司",
            "price": "40 元"
          },
          {
            "name": "原味奶酥湯種",
            "price": "70 元"
          },
          {
            "name": "日本靜岡抹茶奶酥吐司",
            "price": "40 元"
          },
          {
            "name": "日本靜岡抹茶奶酥湯種",
            "price": "75 元"
          },
          {
            "name": "戀戀草莓奶酥吐司",
            "price": "45 元"
          },
          {
            "name": "戀戀草莓奶酥湯種",
            "price": "80 元"
          }
        ]
      ],
      [
        "酥皮蛋餅",
        [
          {
            "name": "起司蛋餅",
            "price": "50 元"
          },
          {
            "name": "九層塔蛋餅",
            "price": "50 元"
          },
          {
            "name": "玉米蛋餅",
            "price": "55 元"
          },
          {
            "name": "熱狗蛋餅",
            "price": "55 元"
          },
          {
            "name": "火腿蛋餅",
            "price": "55 元"
          },
          {
            "name": "培根蛋餅",
            "price": "55 元"
          },
          {
            "name": "肉鬆蛋餅",
            "price": "55 元"
          },
          {
            "name": "薯餅蛋餅",
            "price": "60 元"
          },
          {
            "name": "蔬菜洋蔥蛋餅",
            "price": "60 元"
          },
          {
            "name": "蘿蔔糕蛋餅",
            "price": "65 元"
          },
          {
            "name": "特製豬肉蛋餅",
            "price": "65 元"
          },
          {
            "name": "里肌蛋餅",
            "price": "70 元"
          },
          {
            "name": "洋蔥燒肉蛋餅",
            "price": "70 元"
          },
          {
            "name": "洋蔥鮪魚蛋餅",
            "price": "70 元"
          },
          {
            "name": "起司薯泥蛋餅",
            "price": "75 元"
          },
          {
            "name": "雞柳蛋餅",
            "price": "75 元"
          },
          {
            "name": "燻雞蛋餅",
            "price": "80 元"
          },
          {
            "name": "芋泥肉鬆蛋餅",
            "price": "85 元"
          },
          {
            "name": "芋泥起司蛋餅",
            "price": "85 元"
          },
          {
            "name": "原味泰式卡啦蛋餅",
            "price": "95 元"
          },
          {
            "name": "辣味泰式卡啦蛋餅",
            "price": "95 元"
          }
        ]
      ],
      [
        "飲品",
        [
          {
            "name": "紅茶",
            "price": "25 元"
          },
          {
            "name": "綠茶",
            "price": "25 元"
          },
          {
            "name": "熬煮冬瓜茶",
            "price": "35 元"
          },
          {
            "name": "非基改豆漿",
            "price": "35 元"
          },
          {
            "name": "紅茶豆漿",
            "price": "35 元"
          },
          {
            "name": "特調奶茶",
            "price": "35 元"
          },
          {
            "name": "特調奶綠",
            "price": "35 元"
          },
          {
            "name": "鮮檸檬汁",
            "price": "40 元"
          },
          {
            "name": "檸檬冬瓜",
            "price": "45 元"
          },
          {
            "name": "檸檬紅茶",
            "price": "45 元"
          },
          {
            "name": "檸檬蜂蜜",
            "price": "45 元"
          },
          {
            "name": "檸檬優酪",
            "price": "45 元"
          },
          {
            "name": "冬瓜鮮奶",
            "price": "50 元"
          },
          {
            "name": "香濃可可",
            "price": "55 元"
          },
          {
            "name": "鮮奶茶",
            "price": "55 元"
          },
          {
            "name": "鮮奶綠",
            "price": "55 元"
          },
          {
            "name": "韓國柚子茶",
            "price": "55 元"
          },
          {
            "name": "芝麻堅果",
            "price": "65 元"
          },
          {
            "name": "芝麻堅果牛奶",
            "price": "70 元"
          }
        ]
      ],
      [
        "單點",
        [
          {
            "name": "全熟荷包蛋",
            "price": "15 元"
          },
          {
            "name": "半熟荷包蛋",
            "price": "15 元"
          },
          {
            "name": "蜜糖厚法式",
            "price": "50 元"
          },
          {
            "name": "煉乳炸饅頭",
            "price": "50 元"
          },
          {
            "name": "起司煉乳炸饅頭",
            "price": "60 元"
          },
          {
            "name": "煎餃",
            "price": "60 元"
          },
          {
            "name": "蘿蔔糕",
            "price": "60 元"
          },
          {
            "name": "手工蔥抓餅(含蛋)",
            "price": "60 元"
          },
          {
            "name": "九層塔蔥抓餅(含蛋)",
            "price": "65 元"
          },
          {
            "name": "玉米濃湯(冬季限定)",
            "price": "50 元"
          },
          {
            "name": "金磚蘿蔔糕",
            "price": "80 元"
          },
          {
            "name": "月見煎餃",
            "price": "95 元"
          },
          {
            "name": "青醬半熟焗烤磚",
            "price": "100 元"
          },
          {
            "name": "夏威夷半熟焗烤磚",
            "price": "100 元"
          },
          {
            "name": "鮮蔬水果沙拉",
            "price": "100 元"
          },
          {
            "name": "舒肥雞沙拉",
            "price": "150 元"
          },
          {
            "name": "滑蛋",
            "price": "45 元"
          }
        ]
      ],
      [
        "新鮮現打",
        [
          {
            "name": "地瓜豆漿",
            "price": "70 元"
          },
          {
            "name": "南瓜豆漿",
            "price": "70 元"
          },
          {
            "name": "地瓜牛奶",
            "price": "70 元"
          },
          {
            "name": "南瓜牛奶",
            "price": "70 元"
          },
          {
            "name": "紫米紅豆牛奶",
            "price": "70 元"
          },
          {
            "name": "鳳梨冰茶",
            "price": "70 元"
          },
          {
            "name": "黃瓜鳳梨",
            "price": "70 元"
          },
          {
            "name": "香蕉牛奶",
            "price": "70 元"
          }
        ]
      ],
      [
        "咖啡",
        [
          {
            "name": "美式咖啡",
            "price": "55 元"
          },
          {
            "name": "招牌咖啡",
            "price": "65 元"
          },
          {
            "name": "拿鐵咖啡",
            "price": "70 元"
          },
          {
            "name": "卡布奇諾",
            "price": "70 元"
          }
        ]
      ],
      [
        "現煮乾麵",
        [
          {
            "name": "蘑菇鐵板麵",
            "price": "80 元"
          },
          {
            "name": "黑胡椒鐵板麵",
            "price": "80 元"
          },
          {
            "name": "蕃茄烏龍麵",
            "price": "105 元"
          },
          {
            "name": "奶青醬烏龍麵",
            "price": "115 元"
          },
          {
            "name": "泰式酸辣烏龍麵",
            "price": "115 元"
          }
        ]
      ],
      [
        "現煮湯麵",
        [
          {
            "name": "泡菜雞絲麵",
            "price": "120 元"
          },
          {
            "name": "泡菜意麵",
            "price": "120 元"
          },
          {
            "name": "泡菜烏龍麵",
            "price": "120 元"
          },
          {
            "name": "海鮮雞絲麵",
            "price": "125 元"
          },
          {
            "name": "海鮮意麵",
            "price": "125 元"
          },
          {
            "name": "海鮮烏龍麵",
            "price": "125 元"
          },
          {
            "name": "海鮮泡菜雞絲麵",
            "price": "150 元"
          },
          {
            "name": "海鮮泡菜意麵",
            "price": "150 元"
          },
          {
            "name": "海鮮泡菜烏龍麵",
            "price": "150 元"
          }
        ]
      ],
      [
        "炸物",
        [
          {
            "name": "熱狗",
            "price": "30 元"
          },
          {
            "name": "黃金脆薯",
            "price": "50 元"
          },
          {
            "name": "大薯餅",
            "price": "55 元"
          },
          {
            "name": "帶皮薯塊",
            "price": "55 元"
          },
          {
            "name": "地瓜QQ球",
            "price": "55 元"
          },
          {
            "name": "麥克雞塊",
            "price": "60 元"
          },
          {
            "name": "檸檬雞柳條",
            "price": "60 元"
          },
          {
            "name": "濃心起司球",
            "price": "65 元"
          },
          {
            "name": "日式豬排",
            "price": "80 元"
          },
          {
            "name": "炸物拼盤",
            "price": "200 元"
          }
        ]
      ],
      [
        "經濟套餐",
        [
          {
            "name": "孩子王餐(巧克力吐司＋主餐)",
            "price": "125 元"
          },
          {
            "name": "Ａ餐(特製豬肉堡＋黃金脆薯)",
            "price": "140 元"
          },
          {
            "name": "Ｂ餐(麥香雞堡＋黃金脆薯)",
            "price": "140 元"
          },
          {
            "name": "Ｃ餐(卡啦雞腿堡＋黃金脆薯)",
            "price": "170 元"
          }
        ]
      ],
      [
        "精選套餐",
        [
          {
            "name": "甜蜜法式餐",
            "price": "245 元"
          },
          {
            "name": "熱情夏威夷餐",
            "price": "250 元"
          },
          {
            "name": "香嫩燻雞餐",
            "price": "260 元"
          },
          {
            "name": "濃郁可頌餐",
            "price": "275 元"
          },
          {
            "name": "熟成豚肉可頌餐",
            "price": "285 元"
          },
          {
            "name": "狂享可頌餐",
            "price": "320 元"
          }
        ]
      ],
      [
        "帕里尼套餐",
        [
          {
            "name": "洋蔥鮪魚帕里尼",
            "price": "235 元"
          },
          {
            "name": "洋蔥燒肉帕里尼",
            "price": "235 元"
          },
          {
            "name": "青醬雞肉帕里尼",
            "price": "245 元"
          },
          {
            "name": "夏威夷帕里尼",
            "price": "245 元"
          },
          {
            "name": "芋泥肉鬆帕里尼",
            "price": "280 元"
          },
          {
            "name": "花生培根牛肉帕里尼",
            "price": "295 元"
          }
        ]
      ],
      [
        "特殊單點",
        [
          {
            "name": "玻璃瓶牛奶",
            "price": "35 元"
          }
        ]
      ]
    ]
  },
  "directory-阿里山鐵道紅茶冰": {
    "address": "臺中市北區三民路三段112號之1",
    "source": "https://www.zoearthmoon.net/images/blog/201606/2016060202_01.jpg",
    "count": 20,
    "categories": [
      [
        "找好茶",
        [
          {
            "name": "紅茶冰",
            "price": "門市舊價（2016-06-02） 20 元"
          },
          {
            "name": "三花奶茶",
            "price": "門市舊價（2016-06-02） 30 元"
          },
          {
            "name": "凍檸冰",
            "price": "門市舊價（2016-06-02） 35 元"
          },
          {
            "name": "養樂多紅茶",
            "price": "門市舊價（2016-06-02） 35 元"
          }
        ]
      ],
      [
        "找仙草",
        [
          {
            "name": "仙草冰茶",
            "price": "門市舊價（2016-06-02） 20 元"
          },
          {
            "name": "仙草冬瓜",
            "price": "門市舊價（2016-06-02） 20 元"
          },
          {
            "name": "仙草奶茶",
            "price": "門市舊價（2016-06-02） 30 元"
          }
        ]
      ],
      [
        "找冬瓜",
        [
          {
            "name": "冬瓜茶",
            "price": "門市舊價（2016-06-02） 20 元"
          },
          {
            "name": "冬瓜紅茶",
            "price": "門市舊價（2016-06-02） 20 元"
          },
          {
            "name": "冬瓜奶茶",
            "price": "門市舊價（2016-06-02） 30 元"
          },
          {
            "name": "冬瓜檸檬",
            "price": "門市舊價（2016-06-02） 35 元"
          }
        ]
      ],
      [
        "找鮮奶",
        [
          {
            "name": "鐵道鮮奶茶",
            "price": "門市舊價（2016-06-02） 35 元"
          },
          {
            "name": "特濃鮮奶茶",
            "price": "門市舊價（2016-06-02） 45 元"
          },
          {
            "name": "冬瓜鮮奶",
            "price": "門市舊價（2016-06-02） 35 元"
          },
          {
            "name": "特濃冬瓜鮮奶",
            "price": "門市舊價（2016-06-02） 45 元"
          }
        ]
      ],
      [
        "店長推薦",
        [
          {
            "name": "珍珠紅茶",
            "price": "門市舊價（2016-06-02） 25 元"
          },
          {
            "name": "珍珠奶茶",
            "price": "門市舊價（2016-06-02） 35 元"
          },
          {
            "name": "珍珠鮮奶茶",
            "price": "門市舊價（2016-06-02） 40 元"
          },
          {
            "name": "珍珠冬瓜奶茶",
            "price": "門市舊價（2016-06-02） 35 元"
          },
          {
            "name": "珍珠冬瓜鮮奶",
            "price": "門市舊價（2016-06-02） 40 元"
          }
        ]
      ]
    ]
  },
  "directory-金色魔法紅茶": {
    "address": "臺中市北區太平路133號",
    "source": "https://chevigal.com/wp-content/uploads/20240402160151_0.jpg",
    "count": 45,
    "categories": [
      [
        "皇家經典",
        [
          {
            "name": "舞魅蜜妃紅",
            "price": "門市舊價（2024-04-08） 55 元"
          },
          {
            "name": "帝王蜜紅玉",
            "price": "門市舊價（2024-04-08） 55 元"
          },
          {
            "name": "維納斯謎境",
            "price": "門市舊價（2024-04-08） 45 元"
          },
          {
            "name": "德古拉伯爵",
            "price": "門市舊價（2024-04-08） 45 元"
          },
          {
            "name": "巴黎莓莓紅",
            "price": "門市舊價（2024-04-08） 55 元"
          },
          {
            "name": "火舞茶王青",
            "price": "門市舊價（2024-04-08） 45 元"
          },
          {
            "name": "黃金山麥",
            "price": "門市舊價（2024-04-08） 55 元"
          }
        ]
      ],
      [
        "熱島水果",
        [
          {
            "name": "唔咪嚇娃",
            "price": "門市舊價（2024-04-08） 75 元"
          },
          {
            "name": "惡魔眼淚",
            "price": "門市舊價（2024-04-08） 75 元"
          },
          {
            "name": "精靈之吻",
            "price": "門市舊價（2024-04-08） 80 元"
          }
        ]
      ],
      [
        "義式調酒式特調",
        [
          {
            "name": "微酸舞魅蜜妃",
            "price": "門市舊價（2024-04-08） 70 元"
          },
          {
            "name": "微酸帝王紅玉",
            "price": "門市舊價（2024-04-08） 70 元"
          },
          {
            "name": "微酸維納斯謎境",
            "price": "門市舊價（2024-04-08） 65 元"
          },
          {
            "name": "微酸德古拉伯爵",
            "price": "門市舊價（2024-04-08） 65 元"
          },
          {
            "name": "巴黎莓莓檸檬",
            "price": "門市舊價（2024-04-08） 70 元"
          },
          {
            "name": "火舞檸檬青",
            "price": "門市舊價（2024-04-08） 65 元"
          },
          {
            "name": "微酸黃金山麥",
            "price": "門市舊價（2024-04-08） 70 元"
          }
        ]
      ],
      [
        "英式皇家拿鐵",
        [
          {
            "name": "舞魅蜜妃拿鐵",
            "price": "門市舊價（2024-04-08） 75 元"
          },
          {
            "name": "梅杜莎拿鐵",
            "price": "門市舊價（2024-04-08） 80 元",
            "variant": "一中店限定"
          },
          {
            "name": "帝王拿鐵",
            "price": "門市舊價（2024-04-08） 75 元"
          },
          {
            "name": "維納斯謎境拿鐵",
            "price": "門市舊價（2024-04-08） 65 元"
          },
          {
            "name": "德古拉伯爵拿鐵",
            "price": "門市舊價（2024-04-08） 65 元"
          },
          {
            "name": "巴黎莓莓拿鐵",
            "price": "門市舊價（2024-04-08） 75 元"
          },
          {
            "name": "火舞青拿鐵",
            "price": "門市舊價（2024-04-08） 70 元"
          },
          {
            "name": "黃金山麥拿鐵",
            "price": "門市舊價（2024-04-08） 75 元"
          },
          {
            "name": "火神拿鐵",
            "price": "門市舊價（2024-04-08） 130 元"
          },
          {
            "name": "雅典娜拿鐵",
            "price": "門市舊價（2024-04-08） 130 元"
          }
        ]
      ],
      [
        "法式特調茶",
        [
          {
            "name": "火舞醉梅青",
            "price": "門市舊價（2024-04-08） 55 元"
          },
          {
            "name": "巴黎醉梅紅",
            "price": "門市舊價（2024-04-08） 65 元"
          },
          {
            "name": "維納斯醉梅紅",
            "price": "門市舊價（2024-04-08） 55 元"
          },
          {
            "name": "伯爵醉梅紅",
            "price": "門市舊價（2024-04-08） 55 元"
          }
        ]
      ],
      [
        "法式情人特調茶",
        [
          {
            "name": "舞魅情人",
            "price": "門市舊價（2024-04-08） 75 元"
          },
          {
            "name": "火舞情人",
            "price": "門市舊價（2024-04-08） 70 元"
          },
          {
            "name": "巴黎情人",
            "price": "門市舊價（2024-04-08） 75 元"
          },
          {
            "name": "維納斯情人",
            "price": "門市舊價（2024-04-08） 70 元"
          },
          {
            "name": "伯爵情人",
            "price": "門市舊價（2024-04-08） 70 元"
          }
        ]
      ],
      [
        "魔法多多",
        [
          {
            "name": "伯爵多多",
            "price": "門市舊價（2024-04-08） 60 元"
          },
          {
            "name": "維納斯多多",
            "price": "門市舊價（2024-04-08） 60 元"
          },
          {
            "name": "惡魔多多",
            "price": "門市舊價（2024-04-08） 70 元"
          },
          {
            "name": "巴黎多多",
            "price": "門市舊價（2024-04-08） 70 元"
          },
          {
            "name": "酸咪酥多多",
            "price": "門市舊價（2024-04-08） 70 元"
          },
          {
            "name": "火舞多多",
            "price": "門市舊價（2024-04-08） 60 元"
          }
        ]
      ],
      [
        "隱藏版",
        [
          {
            "name": "火神",
            "price": "門市舊價（2024-04-08） 110 元"
          },
          {
            "name": "雅典娜女神",
            "price": "門市舊價（2024-04-08） 110 元"
          }
        ]
      ],
      [
        "加購",
        [
          {
            "name": "精靈寒天",
            "price": "門市舊價（2024-04-08） +15 元"
          }
        ]
      ]
    ]
  },
  "directory-山裏山外": {
    "address": "臺中市北區篤行路214號",
    "source": "https://gwan.tw/wp-content/uploads/2022/11/20221115111940_56.jpg",
    "count": 35,
    "categories": [
      [
        "豆花",
        [
          {
            "name": "純豆花",
            "price": "門市舊價（2022-11） 40 元"
          },
          {
            "name": "單料豆花",
            "price": "門市舊價（2022-11） 45 元",
            "variant": "任選一種料"
          },
          {
            "name": "雙拼豆花",
            "price": "門市舊價（2022-11） 55 元",
            "variant": "任選兩種料"
          },
          {
            "name": "綜合豆花",
            "price": "門市舊價（2022-11） 65 元",
            "variant": "任選三種料"
          }
        ]
      ],
      [
        "冷熱仙草",
        [
          {
            "name": "純粹燒仙草",
            "price": "門市舊價（2022-11） 40 元",
            "variant": "熱"
          },
          {
            "name": "綜合燒仙草",
            "price": "門市舊價（2022-11） 60 元",
            "variant": "熱"
          },
          {
            "name": "純粹嫩仙草",
            "price": "門市舊價（2022-11） 40 元",
            "variant": "冷"
          },
          {
            "name": "綜合嫩仙草",
            "price": "門市舊價（2022-11） 65 元",
            "variant": "冷"
          }
        ]
      ],
      [
        "湯圓",
        [
          {
            "name": "花生湯小湯圓",
            "price": "門市舊價（2022-11） 55 元"
          },
          {
            "name": "紅豆湯小湯圓",
            "price": "門市舊價（2022-11） 55 元"
          },
          {
            "name": "花生湯綜合湯圓",
            "price": "門市舊價（2022-11） 65 元"
          },
          {
            "name": "紅豆湯綜合湯圓",
            "price": "門市舊價（2022-11） 65 元"
          }
        ]
      ],
      [
        "風味杏仁",
        [
          {
            "name": "杏仁燒",
            "price": "門市舊價（2022-11） 65 元",
            "variant": "熱／冬季限定"
          },
          {
            "name": "芝麻杏仁",
            "price": "門市舊價（2022-11） 40 元",
            "variant": "冷"
          },
          {
            "name": "綜合杏仁",
            "price": "門市舊價（2022-11） 65 元",
            "variant": "冷"
          }
        ]
      ],
      [
        "甜湯",
        [
          {
            "name": "燒粉圓",
            "price": "門市舊價（2022-11） 45 元",
            "variant": "熱"
          },
          {
            "name": "綠豆湯",
            "price": "門市舊價（2022-11） 45 元"
          },
          {
            "name": "紅豆湯",
            "price": "門市舊價（2022-11） 45 元"
          },
          {
            "name": "芋圓花生湯",
            "price": "門市舊價（2022-11） 55 元"
          },
          {
            "name": "芋圓紅豆湯",
            "price": "門市舊價（2022-11） 55 元"
          },
          {
            "name": "花生紅豆湯",
            "price": "門市舊價（2022-11） 55 元"
          },
          {
            "name": "薏仁紅豆湯",
            "price": "門市舊價（2022-11） 55 元"
          },
          {
            "name": "芋頭紅豆湯",
            "price": "門市舊價（2022-11） 65 元"
          },
          {
            "name": "山山冷凍芋",
            "price": "門市舊價（2022-11） 65 元",
            "variant": "冷"
          },
          {
            "name": "芋泥椰香紫米露",
            "price": "門市舊價（2022-11） 65 元"
          }
        ]
      ],
      [
        "挫冰",
        [
          {
            "name": "粉圓冰",
            "price": "門市舊價（2022-11） 45 元"
          },
          {
            "name": "綠豆牛奶冰",
            "price": "門市舊價（2022-11） 60 元"
          },
          {
            "name": "紅豆牛奶冰",
            "price": "門市舊價（2022-11） 60 元"
          },
          {
            "name": "芋頭紅豆牛奶冰",
            "price": "門市舊價（2022-11） 70 元"
          },
          {
            "name": "芋圓一號",
            "price": "門市舊價（2022-11） 75 元"
          },
          {
            "name": "芋圓二號",
            "price": "門市舊價（2022-11） 75 元"
          },
          {
            "name": "芋泥石流冰",
            "price": "門市舊價（2022-11） 85 元"
          },
          {
            "name": "黑芝麻穀物冰",
            "price": "門市舊價（2022-11） 85 元"
          },
          {
            "name": "三種冰",
            "price": "門市舊價（2022-11） 60 元"
          }
        ]
      ],
      [
        "加購",
        [
          {
            "name": "多一種配料",
            "price": "門市舊價（2022-11） +10 元",
            "variant": "適用菜單標明的配料區"
          }
        ]
      ]
    ]
  },
  "directory-王子神谷日式厚鬆餅": {
    "address": "臺中市北區一中街6號",
    "source": "https://piscessister.pixnet.net/blog/posts/16099670469",
    "count": 20,
    "categories": [
      [
        "舒芙蕾",
        [
          {
            "name": "芋泥芒果舒芙蕾",
            "price": "門市舊價（2023-05-30） 190 元"
          },
          {
            "name": "芒果瀑布舒芙蕾",
            "price": "門市舊價（2023-05-30） 180 元"
          },
          {
            "name": "海鹽焦糖蜜蘋果舒芙蕾",
            "price": "門市舊價（2023-05-30） 175 元"
          }
        ]
      ],
      [
        "飲品",
        [
          {
            "name": "柚香芒果氣泡飲",
            "price": "門市舊價（2023-05-30） 120 元"
          },
          {
            "name": "藍莓氣泡飲",
            "price": "門市舊價（2023-05-30） 120 元"
          },
          {
            "name": "草莓拿鐵",
            "price": "門市舊價（2022-12-07） 85 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "水蜜桃氣泡飲",
            "price": "門市舊價（2022-12-07） 85 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "神谷紅茶拿鐵",
            "price": "門市舊價（2022-12-07） 70 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "蜂蜜柚子紅茶",
            "price": "門市舊價（2022-12-07） 70 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "蜜桃烏龍",
            "price": "門市舊價（2022-12-07） 65 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "神谷抹茶",
            "price": "門市舊價（2022-12-07） 40 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          }
        ]
      ],
      [
        "其他甜點",
        [
          {
            "name": "冰淇淋布朗尼",
            "price": "門市舊價（2022-12-07） 120 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "炙燒半熟乳酪蛋糕",
            "price": "門市舊價（2022-12-07） 70 元",
            "variant": "單顆",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "半熟乳酪蛋糕",
            "price": "門市舊價（2022-12-07） 300 元",
            "variant": "5入",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "頂級古典濃黑布朗尼",
            "price": "門市舊價（2022-12-07） 580 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "檸檬可麗露",
            "price": "門市舊價（2022-12-07） 80 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "原味可麗露",
            "price": "門市舊價（2022-12-07） 75 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          }
        ]
      ],
      [
        "千層毛巾捲",
        [
          {
            "name": "水蜜桃千層毛巾捲",
            "price": "門市舊價（2022-12-07） 280 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "抹茶紅豆千層毛巾捲",
            "price": "門市舊價（2022-12-07） 250 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          },
          {
            "name": "伯爵千層毛巾捲",
            "price": "門市舊價（2022-12-07） 220 元",
            "source": "https://demi.tw/wp-content/uploads/20221207205939_65.jpeg"
          }
        ]
      ]
    ]
  },
  "directory-九州拉麵": {
    "address": "臺中市北區三民路三段120巷1號",
    "source": "https://pimg.1px.tw/youngmusic/1712847112-2013124866-g.jpg",
    "count": 10,
    "categories": [
      [
        "拉麵",
        [
          {
            "name": "招牌拉麵",
            "price": "門市舊價（2024-04） 100 元"
          },
          {
            "name": "奶油拉麵",
            "price": "門市舊價（2024-04） 100 元"
          },
          {
            "name": "味噌拉麵",
            "price": "門市舊價（2024-04） 100 元"
          },
          {
            "name": "蔥燒拉麵",
            "price": "門市舊價（2024-04） 100 元"
          },
          {
            "name": "麻辣拉麵",
            "price": "門市舊價（2024-04） 100 元"
          },
          {
            "name": "鮑魚拉麵",
            "price": "門市舊價（2024-04） 100 元"
          },
          {
            "name": "咖哩拉麵",
            "price": "門市舊價（2024-04） 100 元"
          },
          {
            "name": "泡菜拉麵",
            "price": "門市舊價（2024-04） 110 元"
          },
          {
            "name": "海鮮拉麵",
            "price": "門市舊價（2024-04） 110 元"
          }
        ]
      ],
      [
        "小菜",
        [
          {
            "name": "泡菜",
            "price": "門市舊價（2024-04） 30 元"
          }
        ]
      ]
    ]
  },
  "directory-好吃河粉": {
    "address": "臺中市北區太平路129號",
    "source": "https://shin.tw/wp-content/uploads/2021/02/goodeat-pho-menu.jpg",
    "count": 71,
    "categories": [
      [
        "河粉、米線及泡飯",
        [
          {
            "name": "泰式打拋豬",
            "price": "門市舊價（2021-02） 85 元",
            "variant": "不辣／乾河粉或乾米線"
          },
          {
            "name": "泰式打拋豬",
            "price": "門市舊價（2021-02） 85 元",
            "variant": "小辣／乾河粉或乾米線"
          },
          {
            "name": "泰式咖哩雞腿",
            "price": "門市舊價（2021-02） 100 元"
          },
          {
            "name": "泰式炸豬排",
            "price": "門市舊價（2021-02） 85 元"
          },
          {
            "name": "泰式紅燒牛腩",
            "price": "門市舊價（2021-02） 100 元"
          },
          {
            "name": "嫩豬肉",
            "price": "門市舊價（2021-02） 75 元"
          },
          {
            "name": "土雞肉絲",
            "price": "門市舊價（2021-02） 85 元"
          },
          {
            "name": "香茅五花肉",
            "price": "門市舊價（2021-02） 85 元"
          },
          {
            "name": "嫩牛肉",
            "price": "門市舊價（2021-02） 90 元"
          },
          {
            "name": "清燉海鮮",
            "price": "門市舊價（2021-02） 90 元",
            "variant": "湯"
          },
          {
            "name": "酸辣土雞肉絲",
            "price": "門市舊價（2021-02） 85 元"
          },
          {
            "name": "泰式酸辣海鮮",
            "price": "門市舊價（2021-02） 90 元",
            "variant": "湯"
          },
          {
            "name": "泰式酸辣牛肉",
            "price": "門市舊價（2021-02） 90 元"
          },
          {
            "name": "泰式酸辣豬肉",
            "price": "門市舊價（2021-02） 75 元"
          },
          {
            "name": "鍋邊素",
            "price": "門市舊價（2021-02） 65 元",
            "variant": "清燉"
          },
          {
            "name": "鍋邊素",
            "price": "門市舊價（2021-02） 65 元",
            "variant": "酸辣"
          }
        ]
      ],
      [
        "飯類",
        [
          {
            "name": "泰式打拋豬飯",
            "price": "門市舊價（2021-02） 85 元",
            "variant": "不辣"
          },
          {
            "name": "泰式打拋豬飯",
            "price": "門市舊價（2021-02） 85 元",
            "variant": "小辣"
          },
          {
            "name": "泰式咖哩雞腿飯",
            "price": "門市舊價（2021-02） 100 元"
          },
          {
            "name": "泰式炸豬排飯",
            "price": "門市舊價（2021-02） 85 元"
          },
          {
            "name": "泰式紅燒牛腩飯",
            "price": "門市舊價（2021-02） 100 元"
          },
          {
            "name": "香茅五花肉飯",
            "price": "門市舊價（2021-02） 85 元"
          },
          {
            "name": "炒牛肉飯",
            "price": "門市舊價（2021-02） 90 元"
          },
          {
            "name": "炒豬肉飯",
            "price": "門市舊價（2021-02） 75 元"
          },
          {
            "name": "打拋豬＋白飯",
            "price": "門市舊價（2021-02） 65 元",
            "variant": "小辣"
          },
          {
            "name": "打拋豬＋白飯",
            "price": "門市舊價（2021-02） 65 元",
            "variant": "不辣"
          },
          {
            "name": "鍋邊素飯",
            "price": "門市舊價（2021-02） 70 元"
          }
        ]
      ],
      [
        "湯品",
        [
          {
            "name": "清燉牛肉湯",
            "price": "門市舊價（2021-02） 65 元"
          },
          {
            "name": "清燉豬肉湯",
            "price": "門市舊價（2021-02） 55 元"
          },
          {
            "name": "清燉海鮮湯",
            "price": "門市舊價（2021-02） 65 元"
          },
          {
            "name": "蔬菜湯",
            "price": "門市舊價（2021-02） 35 元"
          },
          {
            "name": "酸辣牛肉湯",
            "price": "門市舊價（2021-02） 65 元"
          },
          {
            "name": "酸辣豬肉湯",
            "price": "門市舊價（2021-02） 55 元"
          },
          {
            "name": "酸辣海鮮湯",
            "price": "門市舊價（2021-02） 65 元"
          }
        ]
      ],
      [
        "異國風味餐",
        [
          {
            "name": "法國麵包沾咖哩雞",
            "price": "門市舊價（2021-02） 100 元"
          },
          {
            "name": "法國麵包沾咖哩牛",
            "price": "門市舊價（2021-02） 100 元"
          },
          {
            "name": "法國麵包沾牛腩",
            "price": "門市舊價（2021-02） 100 元"
          },
          {
            "name": "法國麵包沾煉乳",
            "price": "門市舊價（2021-02） 55 元"
          },
          {
            "name": "牛肉春捲",
            "price": "門市舊價（2021-02） 50 元"
          },
          {
            "name": "豬肉春捲",
            "price": "門市舊價（2021-02） 50 元"
          },
          {
            "name": "招牌炸春捲",
            "price": "門市舊價（2021-02） 60 元"
          },
          {
            "name": "涼拌牛肉片",
            "price": "門市舊價（2021-02） 70 元"
          },
          {
            "name": "涼拌豬肉片",
            "price": "門市舊價（2021-02） 60 元"
          },
          {
            "name": "涼拌土雞肉絲",
            "price": "門市舊價（2021-02） 60 元"
          },
          {
            "name": "涼拌木瓜絲",
            "price": "門市舊價（2021-02） 50 元"
          },
          {
            "name": "炸豬排",
            "price": "門市舊價（2021-02） 60 元",
            "variant": "單點"
          },
          {
            "name": "咖哩雞肉",
            "price": "門市舊價（2021-02） 80 元",
            "variant": "單點"
          },
          {
            "name": "紅燒牛腩",
            "price": "門市舊價（2021-02） 80 元",
            "variant": "單點"
          },
          {
            "name": "香茅五花肉",
            "price": "門市舊價（2021-02） 80 元",
            "variant": "單點"
          },
          {
            "name": "魯豆腐",
            "price": "門市舊價（2021-02） 15 元"
          },
          {
            "name": "魯蛋",
            "price": "門市舊價（2021-02） 10 元"
          }
        ]
      ],
      [
        "飲品",
        [
          {
            "name": "泰式奶茶",
            "price": "門市舊價（2021-02） 30 元"
          },
          {
            "name": "泰式奶綠",
            "price": "門市舊價（2021-02） 30 元"
          },
          {
            "name": "泰式珍奶",
            "price": "門市舊價（2021-02） 40 元"
          },
          {
            "name": "泰式綠珍",
            "price": "門市舊價（2021-02） 40 元"
          },
          {
            "name": "泰式奶茶凍",
            "price": "門市舊價（2021-02） 40 元"
          },
          {
            "name": "泰式綠茶凍",
            "price": "門市舊價（2021-02） 40 元"
          },
          {
            "name": "現磨黑咖啡",
            "price": "門市舊價（2021-02） 35 元"
          },
          {
            "name": "現磨咖啡奶",
            "price": "門市舊價（2021-02） 45 元"
          },
          {
            "name": "現榨檸檬汁",
            "price": "門市舊價（2021-02） 35 元"
          },
          {
            "name": "椰奶綠豆湯",
            "price": "門市舊價（2021-02） 45 元"
          },
          {
            "name": "椰奶西米露",
            "price": "門市舊價（2021-02） 45 元"
          },
          {
            "name": "泰式奶茶西米露",
            "price": "門市舊價（2021-02） 40 元"
          },
          {
            "name": "泰式奶綠西米露",
            "price": "門市舊價（2021-02） 40 元"
          },
          {
            "name": "香茅綠茶",
            "price": "門市舊價（2021-02） 25 元"
          }
        ]
      ],
      [
        "加購",
        [
          {
            "name": "飯類加大",
            "price": "門市舊價（2021-02） +10 元"
          },
          {
            "name": "河粉區加麵加大",
            "price": "門市舊價（2021-02） +10 元"
          },
          {
            "name": "牛肉",
            "price": "門市舊價（2021-02） +50 元"
          },
          {
            "name": "豬肉",
            "price": "門市舊價（2021-02） +50 元"
          },
          {
            "name": "海鮮",
            "price": "門市舊價（2021-02） +50 元"
          },
          {
            "name": "土雞肉",
            "price": "門市舊價（2021-02） +50 元"
          }
        ]
      ]
    ]
  },
  "directory-日船章魚燒": {
    "address": "臺中市北區育才街27號之1",
    "source": "https://marifoodie.com/wp-content/uploads/20241230211549_0_332ae0.jpg",
    "count": 2,
    "categories": [
      [
        "章魚燒",
        [
          {
            "name": "章魚小丸子",
            "price": "門市舊價（2024-12） 55 元",
            "variant": "每盒／6顆"
          }
        ]
      ],
      [
        "加購",
        [
          {
            "name": "海苔絲與柴魚片兩種都加",
            "price": "門市舊價（2024-12） +5 元",
            "source": "https://taiwan17go.com/octopus/"
          }
        ]
      ]
    ]
  },
  "directory-微滷": {
    "address": "臺中市北區三民路三段201巷18號",
    "source": "https://www.walkerland.com.tw/article/view/380684",
    "count": 48,
    "categories": [
      [
        "菇類",
        [
          {
            "name": "金針菇",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "杏鮑菇",
            "price": "門市舊價（2023-12-02） 30 元"
          },
          {
            "name": "秀珍菇",
            "price": "門市舊價（2023-12-02） 30 元"
          },
          {
            "name": "鴻喜菇",
            "price": "門市舊價（2023-12-02） 30 元"
          },
          {
            "name": "小香菇",
            "price": "門市舊價（2023-12-02） 30 元"
          },
          {
            "name": "川耳",
            "price": "門市舊價（2023-12-02） 30 元"
          }
        ]
      ],
      [
        "鮮蔬",
        [
          {
            "name": "高麗菜",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "空心菜",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "大陸妹",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "地瓜葉",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "韭白菜",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "水蓮菜",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "青江菜",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "綠花椰",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "娃娃菜",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "白蘿蔔",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "玉米筍",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "小黃瓜",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "A菜",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "洋蔥",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "絲瓜",
            "price": "門市舊價（2023-12-02） 25 元"
          }
        ]
      ],
      [
        "主食",
        [
          {
            "name": "豆皮",
            "price": "門市舊價（2023-12-02） 20 元"
          },
          {
            "name": "老油條",
            "price": "門市舊價（2023-12-02） 20 元"
          },
          {
            "name": "王子麵",
            "price": "門市舊價（2023-12-02） 20 元"
          },
          {
            "name": "白飯",
            "price": "門市舊價（2023-12-02） 20 元"
          },
          {
            "name": "蒸煮麵",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "鍋燒意麵",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "冬粉",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "寬粉",
            "price": "門市舊價（2023-12-02） 25 元"
          },
          {
            "name": "韓國泡麵",
            "price": "門市舊價（2023-12-02） 35 元"
          },
          {
            "name": "烏龍麵",
            "price": "門市舊價（2023-12-02） 40 元"
          }
        ]
      ],
      [
        "火鍋料",
        [
          {
            "name": "豆包",
            "price": "門市舊價（2023-12-02） 8 元"
          },
          {
            "name": "蛋塔",
            "price": "門市舊價（2023-12-02） 8 元"
          },
          {
            "name": "四角麻吉燒",
            "price": "門市舊價（2023-12-02） 8 元"
          },
          {
            "name": "大貢丸",
            "price": "門市舊價（2023-12-02） 8 元"
          },
          {
            "name": "花枝丸",
            "price": "門市舊價（2023-12-02） 8 元"
          },
          {
            "name": "甜不辣",
            "price": "門市舊價（2023-12-02） 8 元"
          },
          {
            "name": "大黑豆干",
            "price": "門市舊價（2023-12-02） 10 元"
          },
          {
            "name": "韓式年糕",
            "price": "門市舊價（2023-12-02） 10 元",
            "variant": "3個"
          },
          {
            "name": "米血",
            "price": "門市舊價（2023-12-02） 10 元"
          },
          {
            "name": "百頁豆腐",
            "price": "門市舊價（2023-12-02） 10 元"
          },
          {
            "name": "五香豆干",
            "price": "門市舊價（2023-12-02） 10 元"
          },
          {
            "name": "雞蛋豆腐",
            "price": "門市舊價（2023-12-02） 25 元"
          }
        ]
      ],
      [
        "肉類",
        [
          {
            "name": "梅花豬肉",
            "price": "門市舊價（2023-12-02） 40 元"
          },
          {
            "name": "牛五花",
            "price": "門市舊價（2023-12-02） 40 元"
          },
          {
            "name": "嫩雞肉片",
            "price": "門市舊價（2023-12-02） 40 元"
          }
        ]
      ],
      [
        "配料",
        [
          {
            "name": "水波蛋",
            "price": "門市舊價（2023-12-02） +20 元"
          },
          {
            "name": "起司片",
            "price": "門市舊價（2023-12-02） +15 元"
          }
        ]
      ]
    ]
  },
  "directory-海底撈火鍋 中友店": {
    "address": "臺中市北區三民路三段161號中友百貨A棟14樓",
    "source": "https://lyes.tw/33128569-%E6%B5%B7%E5%BA%95%E6%92%88/",
    "count": 21,
    "categories": [
      [
        "鍋底",
        [
          {
            "name": "四宮格湯底（清油麻辣、豬肚雞、酸菜、菌湯）",
            "price": "門市舊價（2020-01） 580 元",
            "variant": "當次四種湯底合計"
          }
        ]
      ],
      [
        "特色菜",
        [
          {
            "name": "撈派撈麵",
            "price": "門市舊價（2020-01） 88 元",
            "variant": "一份"
          },
          {
            "name": "撈派滑牛肉",
            "price": "門市舊價（2020-01） 205 元",
            "variant": "半份"
          },
          {
            "name": "撈派滑牛肉",
            "price": "門市舊價（2020-01） 410 元",
            "variant": "整份"
          },
          {
            "name": "撈派千層毛肚",
            "price": "門市舊價（2020-01） 326 元",
            "variant": "整份"
          },
          {
            "name": "撈派黃喉",
            "price": "門市舊價（2020-01） 316 元",
            "variant": "整份"
          },
          {
            "name": "西式牛肉滑",
            "price": "門市舊價（2020-01） 348 元",
            "variant": "整份"
          },
          {
            "name": "撈派豆花",
            "price": "門市舊價（2020-01） 240 元",
            "variant": "整份"
          },
          {
            "name": "血旺",
            "price": "門市舊價（2020-01） 59 元",
            "variant": "半份"
          }
        ]
      ],
      [
        "肉類",
        [
          {
            "name": "美國特選肥牛",
            "price": "門市舊價（2020-01） 248 元",
            "variant": "半份"
          },
          {
            "name": "伊比利豬肉",
            "price": "門市舊價（2020-01） 275 元",
            "variant": "半份"
          },
          {
            "name": "梅花豬肉",
            "price": "門市舊價（2020-01） 160 元",
            "variant": "半份"
          },
          {
            "name": "去骨雞腿肉",
            "price": "門市舊價（2020-01） 123 元",
            "variant": "半份"
          }
        ]
      ],
      [
        "海鮮及其他",
        [
          {
            "name": "無刺巴沙魚片",
            "price": "門市舊價（2020-01） 140 元",
            "variant": "半份"
          },
          {
            "name": "跳跳蛙",
            "price": "門市舊價（2020-01） 240 元",
            "variant": "一份"
          }
        ]
      ],
      [
        "鍋料",
        [
          {
            "name": "米血糕",
            "price": "門市舊價（2020-01） 48 元",
            "variant": "半份"
          },
          {
            "name": "凍豆腐",
            "price": "門市舊價（2020-01） 98 元",
            "variant": "整份"
          }
        ]
      ],
      [
        "蔬菜",
        [
          {
            "name": "高麗菜",
            "price": "門市舊價（2020-01） 160 元",
            "variant": "整份"
          },
          {
            "name": "大白菜",
            "price": "門市舊價（2020-01） 70 元",
            "variant": "半份"
          },
          {
            "name": "A菜",
            "price": "門市舊價（2020-01） 70 元",
            "variant": "半份"
          }
        ]
      ],
      [
        "調料",
        [
          {
            "name": "醬料",
            "price": "門市舊價（2020-01） 50 元",
            "variant": "每人"
          }
        ]
      ]
    ]
  },
  "directory-JT燉飯": {
    "address": "臺中市北區一中街97號",
    "source": "https://shop.ichefpos.com/store/cBZvIK7l/instore/qrcode?tableName=RDM",
    "count": 79,
    "categories": [
      [
        "套餐加購",
        [
          {
            "name": "滿足套餐",
            "price": "內用 +98 元",
            "variant": "主餐加購／任選兩項55元以下飲品或點心，超出補差額"
          },
          {
            "name": "升級A套餐-平日限定(飲品可續杯一次)",
            "price": "內用 +85 元（查核時售完）"
          },
          {
            "name": "升級B套餐-平日限定",
            "price": "內用 +85 元（查核時售完）"
          }
        ]
      ],
      [
        "燉飯",
        [
          {
            "name": "Carbonara培根起司燉飯",
            "price": "內用 198 元"
          },
          {
            "name": "松露野菇燻雞燉飯",
            "price": "內用 195 元"
          },
          {
            "name": "炙燒雞腿松露菌菇燉飯",
            "price": "內用 240 元"
          },
          {
            "name": "唐揚雞法式卡菲燉飯",
            "price": "內用 210 元"
          },
          {
            "name": "酥炸魚排法式卡菲燉飯",
            "price": "內用 200 元"
          },
          {
            "name": "田園松露野菜蕈菇燉飯(素)",
            "price": "內用 178 元"
          },
          {
            "name": "墨西哥辣椒牛肉燉飯 (辣)",
            "price": "內用 230 元"
          },
          {
            "name": "泰式檸檬炙燒雞腿飯(辣)",
            "price": "內用 240 元"
          },
          {
            "name": "手作蝦醬海鮮燉飯",
            "price": "內用 245 元"
          },
          {
            "name": "羅勒炙燒雞腿燉飯",
            "price": "內用 240 元"
          }
        ]
      ],
      [
        "義大利麵",
        [
          {
            "name": "蛤蠣麻奶義大利麵(辣)",
            "price": "內用 210 元"
          },
          {
            "name": "蝦蝦麻奶義大麵(辣)",
            "price": "內用 220 元"
          },
          {
            "name": "炙燒雞腿麻奶義大利麵(辣)",
            "price": "內用 240 元"
          },
          {
            "name": "松露野菇燻雞義大利麵",
            "price": "內用 195 元"
          },
          {
            "name": "煤礦工培根起司義大利麵",
            "price": "內用 198 元"
          },
          {
            "name": "煙燻培根肉醬義大利麵(辣)",
            "price": "內用 185 元"
          },
          {
            "name": "白酒蛤蠣義大利麵",
            "price": "內用 195 元"
          },
          {
            "name": "青醬蛤蠣義大利麵",
            "price": "內用 210 元"
          },
          {
            "name": "蝦蝦義大利麵",
            "price": "內用 210 元"
          },
          {
            "name": "手作蝦醬海鮮義大利麵",
            "price": "內用 245 元"
          },
          {
            "name": "唐揚雞法式卡菲義大利麵",
            "price": "內用 210 元"
          },
          {
            "name": "酥炸魚排法式卡菲義大利麵",
            "price": "內用 200 元"
          },
          {
            "name": "辣炒蒜香海鮮蝦醬義大利麵(辣)",
            "price": "內用 235 元"
          },
          {
            "name": "羅勒炙燒雞腿義大利麵",
            "price": "內用 240 元"
          },
          {
            "name": "泰式檸檬炙燒雞腿義大利麵(辣)",
            "price": "內用 240 元"
          }
        ]
      ],
      [
        "單點披薩",
        [
          {
            "name": "PIZZA餃+薯條(辣)",
            "price": "內用 188 元"
          },
          {
            "name": "義式薩拉米德腸",
            "price": "內用 240 元",
            "variant": "8吋"
          },
          {
            "name": "青醬蘑菇燻雞德腸",
            "price": "內用 210 元",
            "variant": "8吋"
          },
          {
            "name": "紅醬蘑菇燻雞德腸",
            "price": "內用 210 元",
            "variant": "8吋"
          },
          {
            "name": "藍紋Triple Cheese",
            "price": "內用 210 元",
            "variant": "8吋"
          },
          {
            "name": "陽光夏威夷",
            "price": "內用 230 元",
            "variant": "8吋"
          },
          {
            "name": "明太子章魚燒",
            "price": "內用 230 元",
            "variant": "8吋"
          },
          {
            "name": "淘氣瑪格麗特",
            "price": "內用 210 元",
            "variant": "8吋"
          },
          {
            "name": "蕃茄起司雞米花",
            "price": "內用 210 元",
            "variant": "8吋"
          },
          {
            "name": "櫛瓜鮮蝦起司",
            "price": "內用 230 元",
            "variant": "8吋"
          }
        ]
      ],
      [
        "雙拼披薩",
        [
          {
            "name": "青醬蘑菇燻雞德腸",
            "price": "內用 230 元",
            "variant": "雙拼基礎價"
          },
          {
            "name": "紅醬蘑菇燻雞德腸",
            "price": "內用 230 元",
            "variant": "雙拼基礎價"
          },
          {
            "name": "藍紋Triple Cheese",
            "price": "內用 230 元",
            "variant": "雙拼基礎價"
          },
          {
            "name": "陽光夏威夷",
            "price": "內用 240 元",
            "variant": "雙拼基礎價"
          },
          {
            "name": "明太子章魚燒",
            "price": "內用 240 元",
            "variant": "雙拼基礎價"
          },
          {
            "name": "淘氣瑪格麗特",
            "price": "內用 230 元",
            "variant": "雙拼基礎價"
          },
          {
            "name": "義式薩拉米德腸",
            "price": "內用 245 元",
            "variant": "雙拼基礎價"
          },
          {
            "name": "蕃茄起司雞米花",
            "price": "內用 230 元",
            "variant": "雙拼基礎價"
          },
          {
            "name": "櫛瓜鮮蝦起司",
            "price": "內用 240 元",
            "variant": "雙拼基礎價"
          }
        ]
      ],
      [
        "飲品",
        [
          {
            "name": "可樂(可續杯一次)",
            "price": "內用 50 元"
          },
          {
            "name": "雪碧 (可續杯一次)",
            "price": "內用 50 元"
          },
          {
            "name": "大吉嶺紅茶(可續杯一次)",
            "price": "內用 50 元"
          },
          {
            "name": "冰淇淋紅茶",
            "price": "內用 60 元"
          },
          {
            "name": "冰淇淋可樂",
            "price": "內用 60 元"
          },
          {
            "name": "鮮檸檬紅茶",
            "price": "內用 55 元"
          },
          {
            "name": "OREO奶茶",
            "price": "內用 55 元"
          },
          {
            "name": "大吉嶺奶茶",
            "price": "內用 55 元"
          },
          {
            "name": "經典可可",
            "price": "內用 55 元",
            "variant": "甜度固定"
          },
          {
            "name": "鮮奶茶",
            "price": "內用 55 元"
          },
          {
            "name": "冰拿鐵",
            "price": "內用 55 元"
          },
          {
            "name": "熱帶雨林 (現打鳳梨 + 百香果冰沙)",
            "price": "內用 60 元",
            "variant": "甜度固定"
          },
          {
            "name": "芒果QQ牛奶",
            "price": "內用 68 元",
            "variant": "甜度固定"
          },
          {
            "name": "草莓QQ牛奶",
            "price": "內用 68 元",
            "variant": "甜度固定"
          },
          {
            "name": "野莓氣泡飲",
            "price": "內用 60 元"
          },
          {
            "name": "冰淇淋野莓氣泡飲",
            "price": "內用 70 元"
          },
          {
            "name": "可爾必思氣泡飲",
            "price": "內用 55 元"
          },
          {
            "name": "冰淇淋可爾必思氣泡飲",
            "price": "內用 65 元"
          }
        ]
      ],
      [
        "湯品",
        [
          {
            "name": "田園玉米巧達湯",
            "price": "內用 68 元"
          },
          {
            "name": "海味蛤蠣巧達湯",
            "price": "內用 78 元"
          }
        ]
      ],
      [
        "點心",
        [
          {
            "name": "Oreo冰淇淋烤餅",
            "price": "內用 60 元"
          },
          {
            "name": "經典提拉米蘇",
            "price": "內用 70 元"
          },
          {
            "name": "西西里肉醬焗烤軟法(辣)",
            "price": "內用 55 元"
          },
          {
            "name": "羅勒蹦啾麵包",
            "price": "內用 55 元"
          },
          {
            "name": "脆皮炸雞翅",
            "price": "內用 80 元"
          },
          {
            "name": "香酥菇菇",
            "price": "內用 68 元"
          },
          {
            "name": "脆脆薯條",
            "price": "內用 60 元"
          },
          {
            "name": "黃金香酥雞",
            "price": "內用 75 元"
          },
          {
            "name": "焗烤墨西哥肉醬脆薯(辣)",
            "price": "內用 75 元"
          },
          {
            "name": "法式方形原味甜甜圈",
            "price": "內用 100 元"
          },
          {
            "name": "法式方形Oreo甜甜圈",
            "price": "內用 120 元"
          },
          {
            "name": "炸魚排脆薯",
            "price": "內用 120 元"
          }
        ]
      ]
    ]
  },
  "directory-日嚐拉麵館": {
    "address": "臺中市北區一中街96號1樓（愛廣場26號櫃）",
    "source": "https://www.google.com/maps/place/%E6%97%A5%E5%9A%90%E6%8B%89%E9%BA%B5%E9%A4%A8-%E4%B8%80%E4%B8%AD%E5%BA%97/@24.1493921,120.6850561,3a,75y,90t/data=!3m8!1e2!3m6!1sCIABIhBacpfDHVu5FymnvB19yxCJ!2e10!3e12!6shttps:%2F%2Flh3.googleusercontent.com%2Fgps-cs-s%2FANWiy9QF7IWrRYKDHe8xbI_KOlXdqct4fb7aaU5BknhJ8e3ma_W0bBOUmdxcqq2ev4kFZakRwBfWPVGNSeriGBNIzWkYgvHYCmLGt_R_4hhpb9LiQTP-DLMYdnNd5umhTJCvyUkldqloY1JzcqaK%3Dw203-h296-k-no!7i2024!8i2956!4m7!3m6!1s0x34693d48826fc381:0x368f6612c076265b!8m2!3d24.1493425!4d120.6852026!10e5!16s%2Fg%2F11lycg86r1?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D",
    "count": 29,
    "categories": [
      [
        "拉麵",
        [
          {
            "name": "豆皮拉麵",
            "price": "2026-05 門市實拍 95 元",
            "variant": "沒有叉燒肉"
          },
          {
            "name": "日式醬油拉麵",
            "price": "2026-05 門市實拍 110 元"
          },
          {
            "name": "和歌山醬油拉麵",
            "price": "2026-05 門市實拍 110 元"
          },
          {
            "name": "札幌味噌拉麵",
            "price": "2026-05 門市實拍 120 元"
          },
          {
            "name": "九州豚骨拉麵",
            "price": "2026-05 門市實拍 120 元"
          },
          {
            "name": "蒜香日式醬油拉麵",
            "price": "2026-05 門市實拍 120 元"
          },
          {
            "name": "蒜香和歌山醬油拉麵",
            "price": "2026-05 門市實拍 120 元"
          },
          {
            "name": "蒜香味噌拉麵",
            "price": "2026-05 門市實拍 130 元"
          },
          {
            "name": "蒜香豚骨拉麵",
            "price": "2026-05 門市實拍 130 元"
          },
          {
            "name": "就是辣拉麵",
            "price": "2026-05 門市實拍 130 元",
            "variant": "小辣／中辣／大辣"
          },
          {
            "name": "黑蒜香拉麵",
            "price": "2026-05 門市實拍 135 元"
          },
          {
            "name": "清爽雞白湯拉麵",
            "price": "2026-05 門市實拍 135 元"
          },
          {
            "name": "柚香雞白湯拉麵",
            "price": "2026-05 門市實拍 160 元"
          }
        ]
      ],
      [
        "加料及加麵",
        [
          {
            "name": "加叉燒肉",
            "price": "2026-05 門市實拍 +50 元",
            "variant": "4片"
          },
          {
            "name": "加蛋",
            "price": "2026-05 門市實拍 +30 元",
            "variant": "1顆"
          },
          {
            "name": "加豆皮",
            "price": "2026-05 門市實拍 +5 元",
            "variant": "1片"
          },
          {
            "name": "加麵",
            "price": "2026-05 門市實拍 免費",
            "variant": "半球"
          },
          {
            "name": "加麵",
            "price": "2026-05 門市實拍 +25 元",
            "variant": "一球"
          },
          {
            "name": "加湯",
            "price": "2026-05 門市實拍 +40 元",
            "variant": "一份"
          }
        ]
      ],
      [
        "小菜",
        [
          {
            "name": "牛蒡絲",
            "price": "2026-05 門市實拍 35 元"
          },
          {
            "name": "特製溏心蛋",
            "price": "2026-05 門市實拍 30 元"
          },
          {
            "name": "蟹味棒",
            "price": "2026-05 門市實拍 35 元",
            "variant": "1支"
          },
          {
            "name": "蟹味棒",
            "price": "2026-05 門市實拍 100 元",
            "variant": "3支"
          },
          {
            "name": "菠菜",
            "price": "2026-05 門市實拍 45 元"
          },
          {
            "name": "秋葵",
            "price": "2026-05 門市實拍 45 元"
          },
          {
            "name": "綠花椰",
            "price": "2026-05 門市實拍 45 元"
          },
          {
            "name": "黃金泡菜",
            "price": "2026-05 門市實拍 50 元"
          },
          {
            "name": "韓國泡菜",
            "price": "2026-05 門市實拍 50 元",
            "variant": "微辣"
          },
          {
            "name": "煙燻豬耳朵",
            "price": "2026-05 門市實拍 50 元"
          }
        ]
      ]
    ]
  }
};

// Serving weights for storefront items are classroom assumptions based on the menu name.
// Use the same ingredient factors and allocated kitchen electricity as the existing recipes.
const fruitIngredients = [
  [/檸檬|凍檸|翡翠檸|輕檸|微酸|青檸/, '檸檬汁', 45, 0.8],
  [/金桔|鮮桔|桔利/, '金桔', 30, 0.8],
  [/百香/, '百香果', 35, 0.8],
  [/葡萄柚|柚香|柚紅柚綠|蜂蜜柚/, '柚類果汁', 55, 0.8],
  [/芒果|水蜜桃|蜜桃|荔枝|楊桃|柳橙|蘋果|葡萄|草莓|野莓|藍莓|蔓越莓|石榴|鳳梨|芭樂|水梨|香蕉|梅子|烏梅|青梅|醉梅/, '水果或果汁', 55, 0.8]
];
const drinkToppings = [
  [/珍珠|粉圓|粉角|西米露|啵啵/, '粉圓或澱粉配料', 50, 1.6],
  [/仙草|魔凍|茶凍|寒天|雙子星|雙Q|果凍|椰果|蘆薈/, '凍類或凝膠配料', 50, 1.5],
  [/布丁/, '布丁', 65, 3],
  [/紅豆/, '蜜紅豆', 35, 1.7],
  [/芋泥|香芋/, '芋泥', 45, 1.1],
  [/冰淇淋|漂浮/, '冰淇淋', 60, 3],
  [/可可|摩卡|巧克力|OREO/i, '可可或巧克力配料', 20, 6]
];
function namedIngredients(name, rules) {
  return rules.filter(([pattern]) => pattern.test(name)).map(([, ...ingredient]) => ingredient);
}

const drinkCategories = /^(?:飲品|飲料|茶飲|早餐飲料|紅茶冰系列|綠茶系列|冬瓜系列|烏龍茶系列|濃厚系列|鮮奶茶系列|凍檸茶系列|蕎麥茶系列|招牌牛乳系列|100% 鮮乳系列|純正茶品系列|檸檬系列|甘蔗系列|鮮乳及奶茶|凍飲|薑母茶|棉被厚奶蓋|簡單喝原茶|清爽喝果茶|躺著喝歐蕾|療癒喝厚奶|茶類|新鮮果汁|調味茶|奶茶|冰沙|其他飲料|皇家經典|義式調酒式特調|英式皇家拿鐵|法式特調茶|法式情人特調茶|魔法多多|找好茶|找仙草|找冬瓜|找鮮奶|店長推薦|咖啡類|咖啡|單品茶|鮮奶茶|仙草與冬瓜|夏季限定|啤酒花氣泡飲（無酒精）|奶茶與Q奶茶|Q調味茶|氣泡飲)$/;
function storefrontDrinkProfile(shopId, category, name, variant) {
  if ((!drinkCategories.test(category) && !(category === '加購' && /鮮奶茶$/.test(name))) ||
      /^(?:啤酒|椰子水)$|勝獅啤酒/.test(name)) return null;
  if (/奶蓋|厚奶蓋/.test(name) || category === '棉被厚奶蓋') {
    const {ingredients, kwh} = mealProfiles.tea;
    return {ingredients:[...ingredients,['奶蓋乳料',80,4]], kwh:kwh + 0.02};
  }
  if (name === '冬瓜茶' || /^(?:手工|懷舊|熬煮)冬瓜茶$/.test(name)) return mealProfiles.winterMelon;
  const fruit = namedIngredients(name, fruitIngredients);
  const toppings = namedIngredients(name, drinkToppings);
  const winterMelon = /冬瓜|冬奶凍|冬露/.test(name);
  const fermented = /養樂多|多多|優格|可爾必思/.test(name);
  const soy = /豆漿/.test(name);
  const milk = /鮮奶|鮮乳|牛乳|牛奶|歐蕾|厚奶/.test(name) ||
    /鮮奶茶|躺著喝歐蕾|療癒喝厚奶|英式皇家拿鐵/.test(category) ||
    /拿鐵/.test(name);
  const creamer = !milk && /奶茶|奶綠|珍奶|綠珍/.test(name);
  const coffee = /咖啡|美式|摩卡|瑪奇朵/.test(name) ||
    ((shopId === 'directory-艾德咖啡' || shopId === 'directory-JT燉飯') && /拿鐵/.test(name));
  const grain = /蕎麥|麥角|麥茶|焙麥|山麥|玉米鬚/.test(name);
  const blackTea = /紅茶|奶茶|紅冰|紅玉|伯爵|紅茶冰|鴛鴦|冬瓜紅|鮮奶茶|凍檸/.test(name);
  const leaves = blackTea || /綠茶|奶綠|青茶|烏龍|包種|金萱|四季春|抹茶|茉綠|冷泡茶|原茶/.test(name) ||
    /^(?:單品茶|紅茶冰系列|綠茶系列|烏龍茶系列|簡單喝原茶|清爽喝果茶|躺著喝歐蕾|茶類|調味茶|皇家經典|義式調酒式特調|英式皇家拿鐵|法式特調茶|法式情人特調茶|魔法多多|Q調味茶)$/.test(category);
  const ingredients = [...fruit, ...toppings];
  if (winterMelon) ingredients.push(...mealProfiles.winterMelon.ingredients);
  if (milk) ingredients.push(['鮮乳', /風味|厚奶/.test(name) ? 220 : 160, 3]);
  if (creamer) ingredients.push(['奶精或奶料',22,3]);
  if (fermented) ingredients.push(['發酵乳飲料',90,3]);
  if (soy) ingredients.push(['黃豆（乾重）', milk || leaves || winterMelon ? 23 : 35, 1.5]);
  if (coffee) ingredients.push(...mealProfiles.coffee.ingredients.filter(([ingredient]) => ingredient === '咖啡豆'));
  if (grain) ingredients.push(['麥類或穀物',12,1.4]);
  if (leaves && !grain && (!coffee || /鴛鴦/.test(name))) ingredients.push(['茶葉',5,3.3]);
  if (/洋甘菊茶/.test(name)) ingredients.push(['洋甘菊（乾重）',5,3.3]);
  if (/酸梅汁/.test(name)) ingredients.push(['酸梅糖漿',45,1.5]);
  if (/米漿|薏仁|綠豆沙|綠豆汁/.test(name)) {
    const [ingredient, factor] = /綠豆/.test(name) ? ['綠豆（乾重）',1.5] : ['米或薏仁（乾重）',4];
    ingredients.push([ingredient,40,factor]);
  }
  if (/甘蔗/.test(name)) ingredients.push(['甘蔗汁',80,1.5]);
  if (/薑母/.test(name)) ingredients.push(['薑',15,0.8]);
  if (/椰奶/.test(name)) ingredients.push(['椰奶',90,2.5]);
  if (/可樂|雪碧|氣泡飲|啤酒花/.test(name + category)) ingredients.push(['飲料糖漿',35,1.5]);
  if (!ingredients.length) return null;
  if (!winterMelon && !/無糖|酸梅汁/.test(name) && !/飲料糖漿/.test(ingredients.at(-1)[0])) {
    ingredients.push(['糖',/有糖或無糖/.test(variant) ? 15 : 25,1.5]);
  }
  return {ingredients,kwh:coffee || /冰沙|冰砂|厚奶/.test(name) ? 0.09 : 0.06};
}

const breakfastFillings = [
  [/雙倍起司|雙層起司|起司乳酪/, '起司', 36, 8],
  [/(?<!雙倍|雙層)起司(?!乳酪)|乳酪|熔岩|起士/, '起司', 18, 8],
  [/雙(?:倍)?德腸|雙德腸/, '德式香腸', 100, 6],
  [/(?<!雙|雙倍)德腸|德式香腸/, '德式香腸', 55, 6],
  [/火腿/, '火腿', 28, 6],
  [/培根/, '培根', 30, 8],
  [/肉鬆/, '肉鬆', 18, 6],
  [/鮪魚/, '鮪魚', 40, 6],
  [/卡拉|咔啦|雞米花|雞塊|鹽酥雞|雞堡|辣椒雞|雞腿|燻雞|辣雞丁/, '雞肉', 80, 7],
  [/肉排|烤肉|豬肉|豬排|肉絲|肉蛋|燒肉/, '豬肉', 60, 6],
  [/牛肉/, '牛肉', 60, 28],
  [/熱狗/, '熱狗', 40, 6],
  [/薯餅|薯泥|薯條/, '馬鈴薯與分攤油', 55, 1.8],
  [/玉米/, '玉米', 25, 1],
  [/金針菇|杏鮑菇/, '菇類', 35, 1.1],
  [/蔬菜|四季豆|紅黃椒|九層塔|塔香|韭菜/, '蔬菜或香草', 30, 0.8],
  [/泡菜/, '泡菜', 30, 1],
  [/芋泥|芋頭/, '芋泥', 45, 1.1],
  [/麻糬/, '麻糬', 30, 2.5],
  [/紅豆/, '紅豆餡', 30, 1.7],
  [/花生|花醬/, '花生醬', 20, 2.5],
  [/草莓/, '草莓醬', 20, 1.5],
  [/巧克力/, '巧克力醬', 20, 6],
  [/煉乳|奶酥|奶油/, '乳製抹醬', 18, 4],
  [/抹茶/, '抹茶粉', 5, 3.3],
  [/剁椒|香蒜|咖哩|京醬|照燒/, '醬料', 15, 2]
];
function breakfastProfile(category, name, variant) {
  const pancake = /蛋餅|酥皮餅/.test(category);
  const flatbread = /^(?:烙餅|推薦搭配|半月燒)$/.test(category);
  const bread = /^(?:吐司|碳烤吐司|吐司及厚片|吐司／漢堡／饅頭|饅頭|果醬吐司／厚片|法式吐司|美味Q堡|堡堡)$/.test(category);
  if ((!pancake && !flatbread && !bread) || /總匯|蘿蔔糕/.test(name)) return null;
  const filling = namedIngredients(name,breakfastFillings);
  if (/雙倍起司|雙層起司|起司乳酪/.test(name)) {
    const repeatedCheese = filling.findIndex(([ingredient,grams]) => ingredient === '起司' && grams === 18);
    if (repeatedCheese >= 0) filling.splice(repeatedCheese,1);
  }
  if (!filling.length && !/原味|蔥|無抹醬|蜂蜜|焦糖|夾蛋|蛋包餅|雙面蛋餅/.test(name)) return null;
  if (/肉包夾蛋/.test(name)) filling.push(['豬肉餡',55,6]);
  if (/蜂蜜|焦糖/.test(name)) filling.push(['糖漿',18,1.5]);
  const base = pancake ? (/酥皮/.test(category) ? '酥皮' : '餅皮') :
    flatbread ? '麵皮' : /饅頭|肉包/.test(name) ? '蒸麵皮' : /漢堡|蛋堡/.test(name) ? '漢堡麵包' : '吐司';
  const isThick = /厚片/.test(name + variant);
  const flour = [base, flatbread ? 85 : isThick ? 90 : 65, 1.6];
  const egg = !/不加蛋|烙餅加煉乳/.test(name) &&
    (pancake || /加蛋|法式吐司|原味加蛋|蛋烙餅|蔥蛋燒|[^雞]蛋(?!餅)/.test(name));
  if (egg) filling.unshift(['蛋',/三顆蛋/.test(name) ? 165 : 55,4.5]);
  const fried = /卡拉|咔啦|雞米花|鹽酥雞|薯餅|薯條/.test(name);
  return {ingredients:[flour,...filling,['分攤用油',fried ? 14 : 7,3]], kwh:fried ? 0.19 : 0.12};
}

const simpleDishes = [
  [/^(?:Soori荷包蛋|溏心蛋|特製溏心蛋|荷包蛋|水波蛋|滷蛋|魯蛋|水煮蛋|加蛋|鳥蛋|牧場鮮蛋|蔥蛋|蛋塔)$/, '蛋', 55, 4.5],
  [/金針菇|杏鮑菇|袖?珍菇|秀珍菇|鴻喜菇|小香菇|^香菇$|^木耳$|^川耳$/, '菇類或木耳', 80, 1.1],
  [/^(?:燙)?(?:蔬菜(?:／菇類)?|一般配菜|青菜|時蔬菜盤|高麗菜|大白菜|空心菜|大陸妹|地瓜葉|韭白菜|韭菜|菠菜|秋葵|水蓮菜?|青江菜|綠花椰|娃娃菜|白蘿蔔|玉米筍|小黃瓜|大黃瓜|A菜|洋蔥|四季豆|絲瓜|海帶|豆芽菜|番茄|玉米|菜頭)$/, '蔬菜', 90, 0.8],
  [/^(?:黃金|韓國|韓式)?泡菜$/, '泡菜', 65, 1],
  [/^(?:加)?(?:豆皮|豆包|豆輪|油皮|蘭花干|大豆干|大黑豆干|小豆干|五香豆干|豆[干乾]|黑豆干|百[頁葉]豆腐|滷豆腐|魯豆腐|凍豆腐|鮮嫩豆腐)$/, '豆製品', 65, 2],
  [/^雞蛋豆腐$/, '雞蛋豆腐', 100, 2.4],
  [/^(?:豬血|血旺)$/, '血製品', 85, 3],
  [/^鴨腱$/, '鴨肉', 80, 7],
  [/^牛蒡絲$/, '牛蒡與調味', 70, 1],
  [/^(?:加)?(?:雪花|經典雪花|嫩肩梅花|梅花|隔間|脆彈松阪|松阪|伊比利|嫩豬|燒|叉燒)?豬?肉(?:片)?$|豬耳朵|豬皮|隔間肉|骨仔肉|腱子肉|豬舌頭|叉燒肉|肉羹|豬頭皮/, '豬肉或內臟', 85, 6],
  [/大腸|粉腸/, '豬腸', 85, 8],
  [/牛(?:五花|肉|肚)|肥牛|板腱|沙朗牛|翼板牛|和牛/, '牛肉或牛內臟', 90, 28],
  [/嫩雞肉片|去骨(?:嫩)?雞腿|雞腿肉|土雞肉/, '雞肉', 90, 7],
  [/嫩肩小羔羊/, '羊肉', 90, 28],
  [/魚板|黑輪|蟹味棒|甜不辣|天母拉|貢丸|花枝丸|鑫鑫腸|大貢丸|魚丸|魚餃|丸子|蛋餃|魚蛋豆腐/, '加工魚漿或肉餡', 65, 4],
  [/鮮活蛤蜊|魚片|越南白蝦|嫩鮑魚|透抽|大頭蝦|帆立貝|干貝|生蠔|北海貝|^海鮮$|^蝦仁捲$/, '海鮮', 85, 5],
  [/德國香腸|熱狗|^培根$|^火腿$|^肉排$/, '豬肉加工品', 50, 6],
  [/^(?:加)?(?:王子麵|冬粉|寬粉|意麵|關廟麵|油麵|雞絲麵|蒸煮麵|鍋燒意麵|韓國泡麵|烏龍麵|拉麵|撈派撈麵|麵|泰國媽媽麵|極上冬粉|泰國河粉)$/, '麵條或粉條', 100, 1.6],
  [/^(?:白飯|紫米|米腸|米血|米血糕)$/, '米與配料（乾重換算）', 50, 4],
  [/年糕|麻吉燒|芋頭糕|芋粿|蘿蔔糕/, '米製品與配料', 90, 2.5],
  [/馬鈴薯條|薯條|脆薯|薯餅|薯球|翹翹薯/, '馬鈴薯', 100, 1.1],
  [/^(?:卡啦雞塊|卡啦雞翅|檸檬雞柳|雞米花|麥克雞塊|小雞塊|炸雞塊|雞塊|咔啦脆雞|韓式辣醬炸雞|脆皮炸雞翅|黃金香酥雞|雞球|雞翅|鹽酥雞|七里香|黃金雞皮)$/, '雞肉或雞部位', 90, 7],
  [/香酥魷魚|溪蝦|柳葉魚|泰式青檸炸魚|蝦餅/, '海鮮', 110, 5],
  [/^(?:甘梅地瓜|地瓜球|黃金QQ球|雙餡QQ球)$/, '地瓜與澱粉', 100, 1.5],
  [/^(?:炸)?起司條$|^OT起司條$|^(?:加)?(?:起司|起司片|乳酪起司)$/, '起司', 24, 8],
  [/^(?:老城|老)?油條$|^洋蔥圈$/, '麵粉與配料', 65, 1.6],
  [/^(?:煎餃|月見煎餃|一口餃|大水餃|水晶餃|打拋豬炸餃子|鮮肉包|小籠包)(?:（炸）)?$/, '麵皮與肉餡', 105, 3.5]
];
const sideCategories = /^(?:小菜|滷味|滷味配料|蔬菜與菇類|鍋料|鍋料單點|鍋料加點|配料|火鍋料|蔬菜|蔬食單點|鮮蔬|菇類|主食|麵類單點|肉類|肉品單點|海鮮單點|海鮮及其他|特色菜|小點心|單點|熟食|炸物|炸物小食|點心|中式餐點|加料|加點|加料及加麵|自助餐|泰味熟食|麵線加料|湯品／白飯|湯品與小菜)$/;
function sideProfile(category, name, variant) {
  if (!sideCategories.test(category) || /[+＋]|任選|組合/.test(name)) return null;
  const ingredient = simpleDishes.find(([pattern]) => pattern.test(name));
  if (!ingredient) return null;
  const fried = /^(?:炸物|小點心|泰味熟食)$/.test(category) || /炸|卡啦|咔啦|薯條|脆薯|油條/.test(name);
  const [,label,baseGrams,factor] = ingredient;
  // Listed gram weights take precedence. Portion counts vary by ingredient and are documented in the panel.
  const listedGrams = variant.replaceAll(',','').match(/^(\d+)\s*g$/i);
  const count = variant.match(/^(\d+)\s*(?:個|顆|片|支|串|條|塊|根)$/) ??
    (variant + name).match(/（(\d+)\s*(?:個|顆|片|支|串|條|塊|根)）/);
  const gramsPerPiece = label === '蛋' ? (/鳥蛋/.test(name) ? 10 : 55) :
    /小豆干|熱狗|蟹味棒|起司條|冬粉/.test(name) ? 20 :
    /地瓜球|雞米花|小雞塊/.test(name) ? 12 : /叉燒肉|煎餃|水餃/.test(name) ? 25 : 35;
  const grams = listedGrams ? Number(listedGrams[1]) : count ? Number(count[1]) * gramsPerPiece : baseGrams;
  const ingredients = [[label,grams,factor]];
  if (fried) ingredients.push(['裹粉或分攤炸油',15,3]);
  if (/滷味/.test(category)) ingredients.push(['滷汁分攤',15,1.5]);
  return {ingredients,kwh:fried ? 0.16 : 0.08,
    note:count ? '按菜單標示的 ' + count[1] + ' 件，每件以 ' + gramsPerPiece + ' g 估算。' : ''};
}

function ramenProfile(shopId, category, name) {
  if (!/^(?:拉麵|韓式拉麵)$/.test(category) || !/拉麵$/.test(name)) return null;
  if (!/^(?:directory-日嚐拉麵館|directory-九州拉麵|directory-求求辣年糕)$/.test(shopId)) return null;
  const garlic = /蒜/.test(name) ? [['大蒜與調味油',15,2.5]] : [];
  if (/雞白湯/.test(name)) {
    const citrus = /柚香/.test(name) ? [['柚汁與調味',15,0.8]] : [];
    return {ingredients:[['麵條',160,1.6],['雞肉',60,7],['雞高湯與配菜',350,1.2],...citrus],kwh:0.28};
  }
  if (/豚骨|味噌|辣拉麵/.test(name)) {
    const base = /豚骨/.test(name) ? mealProfiles.tonkotsu :
      /味噌/.test(name) ? mealProfiles.misoRamen : mealProfiles.spicyRamen;
    return {...base,ingredients:[...base.ingredients,...garlic]};
  }
  if (/起司|泡菜|豬肉|海鮮|海苔|咖哩|醬油|蔥燒|豆皮|黑蒜|原味/.test(name)) {
    const toppings = namedIngredients(name, [
      [/起司/,'起司',22,8], [/泡菜/,'泡菜',50,1], [/豬肉/,'豬肉',55,6],
      [/海鮮/,'海鮮',80,5], [/海苔/,'海苔',5,2], [/咖哩/,'咖哩醬',30,2],
      [/蔥燒/,'蔥與調味',25,1.5], [/豆皮/,'豆皮',65,2]
    ]);
    if (/醬油|黑蒜/.test(name)) toppings.push(['叉燒',55,8]);
    return {ingredients:[['麵條',160,1.6],['湯底與配菜',330,1],...toppings,...garlic],kwh:0.25};
  }
  return null;
}

const mainProteins = [
  [/牛肉|牛腩|牛肚|和牛|板腱牛|沙朗牛|翼板牛|五花牛|^牛魔王/, '牛肉', 85, 28],
  [/羊肉|小羔羊/, '羊肉', 85, 28],
  [/豬肉|豬排|五花肉|肉燥|控肉|爌肉|燒肉|肉絲|松阪豬|梅花豬|打拋豬|雪花豬|豬八戒/, '豬肉', 85, 6],
  [/雞腿|雞肉|燻雞|唐揚雞|土雞|雞丁|椒麻炸雞/, '雞肉', 90, 7],
  [/培根/, '培根', 50, 8],
  [/海鮮|白蝦|蝦仁|蝦蝦|蛤[蜊蠣]|魚排|鯛魚|魚酥|蝦餅/, '魚或海鮮', 85, 5],
  [/鮮蝦餛飩/, '鮮蝦餛飩', 80, 3.5],
  [/^(?!.*鮮蝦).*餛飩|抄手/, '麵皮與豬肉餡', 80, 3.5]
];
function mainProfile(category, name, variant) {
  if (/任選|雙拼|豪華|1–2人|2–3人|飲品可續/.test(name + variant)) return null;
  const protein = namedIngredients(name, mainProteins);
  if (category === '單點披薩' && variant === '8吋') {
    const toppings = namedIngredients(name, [
      [/薩拉米|德腸/,'香腸',55,6], [/雞米花/,'雞肉',65,7], [/蘑菇|櫛瓜/,'蔬菜或菇類',55,0.9],
      [/陽光夏威夷/,'火腿與鳳梨',75,3.5], [/明太子章魚/,'章魚與明太子',65,5],
      [/瑪格麗特/,'番茄與羅勒',55,0.8], [/鮮蝦/,'蝦',65,5]
    ]);
    return {ingredients:[['麵粉',105,1.6],['起司',/Triple Cheese/i.test(name) ? 120 : 65,8],...protein,...toppings],kwh:0.32};
  }
  const soup = /湯|抄手/.test(category) || /湯麵|粉湯/.test(name) || variant === '湯';
  let base;
  if (/^(?:飯類|炒飯|燉飯|便當)$/.test(category) || (category === '中式餐點' && /飯$/.test(name))) {
    base = [['白米（乾重）',85,4],['蔬菜或配菜',85,0.8],['油或拌醬',16,3]];
  } else if (/^(?:湯麵|麵類|乾麵|辣味乾麵|麵食|義大利麵|來碗好麵|招牌麵食|現煮麵線|河粉、米線及泡飯)$/.test(category) ||
      (category === '中式餐點' && /麵$/.test(name))) {
    if (/泡飯/.test(variant)) base = [['白米（乾重）',80,4],['湯底與配菜',260,1]];
    else {
      const flour = /冬粉|粉條|米線|河粉|粿仔條/.test(name + variant) ? '米粉或粉條' : '麵條';
      base = [[flour,150,1.6],soup ? ['湯底與配菜',260,1] : ['拌醬與配菜',65,1.5]];
    }
  } else if ((/^(?:湯品|湯類|湯品與小菜|湯品／白飯|鍋物|個人套餐|麻辣鴨血與臭豆腐)$/.test(category) &&
      /湯|鍋|鴨血|臭豆腐/.test(name)) || (category === '小菜' && name === '麻辣鴨血')) {
    if (/極品麻辣鍋|青蔥醬燒鍋|狂野泡椒鍋/.test(name)) return null;
    base = [['湯底與調味',250,1]];
  } else if (/^(?:辣炒年糕|抄手)$/.test(category)) {
    base = category === '抄手' ? [['油與調味',22,2]] : [['年糕與配菜',210,3],['辣醬',40,2]];
  } else {
    return null;
  }
  if (/鴨血/.test(name)) protein.push(['鴨血',100,3]);
  if (/豬血/.test(name)) protein.push(['豬血',85,3]);
  if (/臭豆腐|豆腐湯/.test(name)) protein.push(['豆腐',110,2]);
  if (/＋.*(?:麵|冬粉|寬粉)/.test(name)) protein.push(['麵條或粉條',110,1.6]);
  if (/魚丸|貢丸/.test(name)) protein.push(['丸類',65,4]);
  if (/腸/.test(name)) protein.push(['豬腸',70,8]);
  if (/起司/.test(name)) protein.push(['起司',/雙倍/.test(name) ? 50 : 25,8]);
  if (/奶油|麻奶|巧達/.test(name)) protein.push(['乳製品',70,3]);
  if (/泡菜/.test(name)) protein.push(['泡菜',45,1]);
  if (/野菜|蕈菇|菌菇|野菇|蔬菜|田園|鍋邊素/.test(name)) protein.push(['蔬菜或菇類',90,0.9]);
  if (/濃湯/.test(name)) protein.push(['奶料',60,3]);
  if (/蛋花|紫菜蛋湯|全熟蛋或半熟蛋/.test(name + variant)) protein.push(['蛋',55,4.5]);
  if (/咖哩|酢醬|醡醬|擔擔|麻醬|剁椒醬|烤肉炒辣/.test(name)) protein.push(['醬料',30,2]);
  if (/海苔/.test(name)) protein.push(['海苔',5,2]);
  if (/牛肉湯麵/.test(name)) protein.splice(0,protein.length);
  if (!protein.length && !/乾麵|乾拌麵|原味|湯麵|酸辣|清麵線|陽春|細麵|切仔麵|米粉|粿仔條|傻瓜|古早飯|紫菜|鐵板麵|辣炒年糕/.test(name)) return null;
  return {ingredients:[...base,...protein],kwh:/鍋物|個人套餐/.test(category) ? 0.33 : soup ? 0.22 : 0.19};
}

const dessertFillings = [
  [/花生/, '花生', 35, 2.5], [/紅豆|金時/, '紅豆餡', 45, 1.7], [/綠豆/, '綠豆餡', 45, 1.5],
  [/粉圓|湯圓|芋圓|圓仔|麻糬/, '粉圓或米製配料', 65, 1.8],
  [/黑芝麻/, '芝麻', 15, 2.5], [/芋頭|芋泥|冷凍芋/, '芋頭', 65, 1.1],
  [/薏仁|紫米/, '穀物（乾重）', 30, 4], [/牛奶|豆漿/, '奶料或豆漿', 80, 2],
  [/仙草/, '仙草凍', 65, 1.5], [/蘋果|芒果|草莓|莓果|藍莓|蜜桃|櫻桃|香蕉|水果/, '水果', 65, 0.8],
  [/可可|巧克力|布朗尼|OREO/i, '可可或巧克力配料', 25, 6],
  [/乳酪|卡士達|千層|奶油|法式/, '蛋奶配料', 55, 3]
];
function dessertProfile(shopId, category, name, variant) {
  const additions = namedIngredients(name,dessertFillings);
  if (shopId === 'directory-Q弟紅豆餅一中店') {
    if (/紅豆/.test(name)) return mealProfiles.redBeanCake;
    if (/卡士達/.test(name)) return mealProfiles.custardCake;
    if (/乳酪/.test(name)) return {ingredients:[['麵糊',55,1.6],['乳酪餡',40,4]],kwh:0.08};
  }
  if (category === '舒芙蕾') {
    return {ingredients:[...mealProfiles.thickPancake.ingredients,...additions],kwh:0.23};
  }
  if (shopId === 'directory-老窗白糖粿' && category === '白糖粿') {
    return {ingredients:[['糯米粉',85,4],['分攤炸油',12,3],['裹粉與糖',28,2]],kwh:0.18,
      note:'一份按菜單標示的 4 條估算，任選口味以平均裹粉份量估算。'};
  }
  if (category === '湯圓／芋圓' && name === '冬瓜茶') {
    const base = mealProfiles.winterMelon;
    return {ingredients:[...base.ingredients,['芋圓或湯圓',65,2]],kwh:0.10};
  }
  if (/任選|雙拼|綜合(?!莓果)|單料/.test(name + variant)) return null;
  if (category === '千層毛巾捲') {
    return {ingredients:[['千層餅皮',75,1.6],['鮮奶油',65,4],...additions.filter(([label]) => label !== '蛋奶配料')],kwh:0.14};
  }
  if (/^(?:豆花|仙草|薏仁湯|湯品|甜湯|冷熱仙草|湯圓|湯圓／芋圓|剉冰|挫冰)$/.test(category) &&
      /^(?:bean|directory-山裏山外)$/.test(shopId)) {
    const needsTopping = /^(?:湯品|甜湯|湯圓|湯圓／芋圓|剉冰|挫冰)$/.test(category);
    if (!additions.length && needsTopping && !/豆花|仙草/.test(name)) return null;
    const base = category === '豆花' ? [['豆花',180,1.4]] :
      /仙草/.test(category) ? [['仙草凍',180,1.5]] : [];
    const toppings = base.length ? additions.filter(([label])=>label !== base[0][0]) : additions.slice();
    if (category === '薏仁湯' && !/薏仁/.test(name)) toppings.push(['薏仁（乾重）',30,4]);
    if (/選芋圓或湯圓/.test(variant)) toppings.push(['芋圓或湯圓',65,2]);
    const draft = [...base,...toppings,['糖',25,1.5]];
    return {ingredients:draft,kwh:0.09};
  }
  if (shopId === 'directory-桐生日式可麗餅') {
    if (category === '冰淇淋加購') return {ingredients:[['冰淇淋',60,3]],kwh:0.03};
    if (category === '鹹味') {
      const fillings = namedIngredients(name,breakfastFillings);
      return fillings.length ? {ingredients:[['可麗餅皮',80,1.6],...fillings,['油與調味',15,2.6]],kwh:0.16} : null;
    }
    if (/^(?:布蕾|抹茶|聖代|布朗尼|薄巧聖代|水果聖代|優格|起司蛋糕|卡士達|經典|炙燒焦糖|桐生必點)$/.test(category)) {
      if (!additions.length && /桐生|曲奇/.test(name)) return null;
      const topping = /聖代/.test(category) ? ['冰淇淋',70,3] :
        /優格/.test(category) ? ['優格',70,3] : ['甜點餡料',55,3];
      return {ingredients:[['可麗餅皮',80,1.6],topping,...additions],kwh:0.14};
    }
  }
  return null;
}

const storefrontRecipeOverrides = {
  'directory-日日利海盜飯糰': {'辣腸加肉飯糰':'pirateRice'},
  'directory-和記傻瓜麵': {'招牌豆腐':'preservedEggTofu'}
};
function menuPortion(category, variant) {
  const ml = variant.match(/([\d,]+)\s*mL\b/i)?.[1];
  if (ml) {
    const volume = Number(ml.replaceAll(',',''));
    return {scale:volume / 500,note:'飲品以 500 mL 為基準，按菜單標示的 ' + volume + ' mL 換算。'};
  }
  const size = /^(?:冰|熱|溫)?[／\s]*([SML]|小|中|大)(?:份|杯|碗)?$/.exec(variant)?.[1];
  const drink = drinkCategories.test(category);
  const parts = /^(?:半份|半球)$/.test(variant) ? 0.5 : {S:0.7, M:1, L:1.4, 小:0.7, 中:1, 大:1.4}[size];
  return parts ? {scale:parts,note:drink ?
    '容量未標示，按杯型估算。小杯 350 mL、中杯 500 mL、大杯 700 mL。' :
    '份量未標示，半份以 0.5 倍、小份以 0.7 倍、大份以 1.4 倍換算。'} :
    {scale:1,note:drink ? '容量未標示，按一杯 500 mL 估算。' : ''};
}
function storefrontMealProfile(shopId, category, dish, linkedProfile, hasSpecificPortion = false) {
  const name = dish.name;
  const variant = dish.variant ?? '';
  const override = storefrontRecipeOverrides[shopId]?.[name];
  const profile = linkedProfile ?? (override ? mealProfiles[override] : null) ??
    storefrontDrinkProfile(shopId,category,name,variant) ??
    breakfastProfile(category,name,variant) ?? ramenProfile(shopId,category,name) ??
    sideProfile(category,name,variant) ?? mainProfile(category,name,variant) ??
    dessertProfile(shopId,category,name,variant);
  if (!profile) return null;
  const {scale,note} = hasSpecificPortion ? {scale:1} : menuPortion(category,variant);
  return {
    ingredients:profile.ingredients.map(([ingredient,grams,factor]) => [ingredient,Math.round(grams * scale * 100) / 100,factor]),
    kwh:Math.round(profile.kwh * scale * 10000) / 10000,
    notes:[profile.note,note].filter(Boolean)
  };
}

if (typeof module !== 'undefined') module.exports = {storefrontMealProfile, electricityFactor, storefrontMenus, roundTripDistance, seatingStudies, seatingFor, storeMenus, straightDistance, estimateSeats, restaurants, modes, features, mealProfiles, estimateMeal, emissions, selectRestaurants, mapEmbedUrl, googleDirectionsUrl, googleDirectionsEmbedUrl};

// Business hours: prior public-source review; no fixed closure defaults to daily display.
const businessHours = {
  "fried": {
    "days": "週一至週日",
    "hours": "週一至週五 15:00–23:00；週六、日 12:30–23:00",
    "closed": "無公休"
  },
  "ice": {
    "days": "週一至週日",
    "hours": "12:00–22:00",
    "closed": "無公休",
    "note": "公休及時間來源有差異"
  },
  "half": {
    "days": "週二至週日",
    "hours": "13:00–21:30",
    "closed": "週一公休"
  },
  "mung": {
    "days": "週一至週日",
    "hours": "10:00–22:00",
    "closed": "無公休"
  },
  "tea": {
    "days": "週一至週日",
    "hours": "11:00 起；打烊時間待確認",
    "closed": "無公休",
    "note": "不同來源打烊時間不一致"
  },
  "bean": {
    "days": "週一至週日",
    "hours": "12:00–22:00",
    "closed": "無公休"
  },
  "directory-一心古早味蛋餅": {
    "days": "週一至週日",
    "hours": "週一至週五 06:30–12:00；週六、日 07:00–12:00",
    "closed": "無公休"
  },
  "directory-OT蛋餅": {
    "days": "週二至週日",
    "hours": "06:30 起；打烊時間待確認",
    "closed": "週一公休"
  },
  "directory-一中街打餅舖烙餅": {
    "days": "週一至週日",
    "hours": "11:00–23:00",
    "closed": "無公休"
  },
  "directory-朝氣美濃商行": {
    "days": "週一至週日",
    "hours": "07:00–14:00",
    "closed": "無公休",
    "note": "外送接單時段，門市待確認"
  },
  "directory-晨家": {
    "days": "週一至週日",
    "hours": "06:30–13:45",
    "closed": "無公休",
    "note": "外送接單時段，門市待確認"
  },
  "directory-阿如早餐店": {
    "days": "週一至週日",
    "hours": "07:00–13:30",
    "closed": "無公休"
  },
  "directory-再睡5分鐘": {
    "days": "週一至週日",
    "hours": "11:05–22:00",
    "closed": "無公休",
    "note": "來源時段有差異"
  },
  "directory-多多茶坊": {
    "days": "週一至週日",
    "hours": "10:30–22:30",
    "closed": "無公休"
  },
  "directory-金色魔法紅茶": {
    "days": "週二至週六",
    "hours": "10:30–18:00",
    "closed": "週日、週一公休"
  },
  "directory-阿里山鐵道紅茶冰": {
    "days": "週一至週日",
    "hours": "待確認",
    "closed": "無公休"
  },
  "directory-山裏山外": {
    "days": "週一至週日",
    "hours": "10:30–21:50",
    "closed": "無公休",
    "note": "外送接單時段，門市待確認"
  },
  "directory-Q弟紅豆餅一中店": {
    "days": "週一至週日",
    "hours": "待確認",
    "closed": "無公休",
    "note": "先前查到的地址不同，暫不套用"
  },
  "directory-王子神谷日式厚鬆餅": {
    "days": "週一、週三至週日",
    "hours": "週一、五至日 13:30–21:30；週三 15:30–21:30；週四 14:00–21:30",
    "closed": "週二公休"
  },
  "directory-老窗白糖粿": {
    "days": "週一、週三至週日",
    "hours": "13:00–22:00",
    "closed": "週二公休"
  },
  "directory-第一名地瓜球": {
    "days": "週二至週日",
    "hours": "16:00–22:00（週日另有 15:00 開門紀錄）",
    "closed": "週一公休"
  },
  "directory-艾德咖啡": {
    "days": "週一至週日",
    "hours": "週日至週四 10:00–22:00；週五、六 10:00–22:40",
    "closed": "無公休"
  },
  "directory-和記傻瓜麵": {
    "days": "週一至週日",
    "hours": "10:30–19:30",
    "closed": "無公休"
  },
  "directory-王印製麵": {
    "days": "週一至週日",
    "hours": "11:00–21:30",
    "closed": "無公休"
  },
  "directory-九州拉麵": {
    "days": "週一至週日",
    "hours": "11:00–20:00",
    "closed": "無公休"
  },
  "directory-好吃河粉": {
    "days": "週二至週日",
    "hours": "10:30–20:30",
    "closed": "週一公休"
  },
  "directory-好犀利麻辣燙 愛廣場店": {
    "days": "週一至週日",
    "hours": "11:00–22:00",
    "closed": "無公休",
    "note": "商場時段，店家待確認"
  },
  "directory-泰丘鍋物": {
    "days": "週一至週日",
    "hours": "11:30–22:00（最後點餐 21:00）",
    "closed": "無公休"
  },
  "directory-那個鍋": {
    "days": "週一至週日",
    "hours": "11:30–23:00",
    "closed": "無公休"
  },
  "directory-全方位自助餐": {
    "days": "週一至週日",
    "hours": "待確認",
    "closed": "無公休"
  },
  "directory-古早味便當": {
    "days": "週一至週日",
    "hours": "11:30–20:00",
    "closed": "無公休",
    "note": "分店時間待確認"
  },
  "directory-阿六飯筒": {
    "days": "週一至週日",
    "hours": "待確認",
    "closed": "無公休"
  },
  "directory-求求辣年糕": {
    "days": "週一至週日",
    "hours": "週一至週四 11:30–15:00、17:00–21:00；週五至週日 11:30–15:00、17:00–21:30",
    "closed": "無公休"
  },
  "directory-日船章魚燒": {
    "days": "週一至週日",
    "hours": "16:00–23:00",
    "closed": "無公休"
  },
  "directory-品香滷味燙": {
    "days": "週一至週日",
    "hours": "11:30–22:00",
    "closed": "無公休",
    "note": "週六營業待確認"
  },
  "directory-微滷": {
    "days": "週一至週日",
    "hours": "11:30–20:00",
    "closed": "無公休"
  },
  "directory-日嚐拉麵館": {
    "days": "週一至週日",
    "hours": "週一至週五 11:00–14:00、16:00–21:00；週六、日 11:00–21:00",
    "closed": "無公休",
    "note": "週一營業待確認"
  },
  "directory-日日利海盜飯糰": {
    "days": "週一、週二、週四至週日",
    "hours": "06:31–12:00",
    "closed": "週三公休"
  },
  "directory-桐生日式可麗餅": {
    "days": "週一至週日",
    "hours": "14:00–21:00（售完可能提早打烊）",
    "closed": "無公休",
    "note": "實際休息依官方公告"
  },
  "directory-滷王滷味": {
    "days": "週一至週日",
    "hours": "待確認",
    "closed": "無公休"
  },
  "directory-JT燉飯": {
    "days": "週一至週日",
    "hours": "11:00–21:45",
    "closed": "無公休"
  },
  "directory-海底撈火鍋 中友店": {
    "days": "週一至週日",
    "hours": "11:00–翌日 04:00",
    "closed": "無公休"
  }
};
if (typeof module !== "undefined") module.exports.businessHours = businessHours;

// User-provided service and display-name corrections (2026-12-02).
const userServiceUpdates = {
  "fried": {
    "name": "一中豪大雞排",
    "services": ""
  },
  "ice": {
    "name": "一中豐仁冰",
    "services": "s"
  },
  "half": {
    "name": "盧の堡半月燒餡餅一中直營店",
    "services": ""
  },
  "mung": {
    "name": "豐味綠豆沙牛乳專門店一中支店",
    "services": "d"
  },
  "tea": {
    "name": "阿月紅茶冰",
    "services": "d"
  },
  "bean": {
    "name": "統元豆花一中門市",
    "services": "sad"
  },
  "directory-一心古早味蛋餅": {
    "name": "一心古早味蛋餅",
    "services": "sd"
  },
  "directory-OT蛋餅": {
    "name": "OT蛋餅一中大本營",
    "services": "sd"
  },
  "directory-一中街打餅舖烙餅": {
    "name": "一中街打餅舖烙餅",
    "services": ""
  },
  "directory-朝氣美濃商行": {
    "name": "酥力蛋餅五權店",
    "services": "sad"
  },
  "directory-晨家": {
    "name": "晨家早午餐",
    "services": "sad"
  },
  "directory-阿如早餐店": {
    "name": "阿如早餐店",
    "services": "sd"
  },
  "directory-再睡5分鐘": {
    "name": "再睡5分鐘 台中一中店",
    "services": "d"
  },
  "directory-多多茶坊": {
    "name": "多多茶坊",
    "services": "d"
  },
  "directory-金色魔法紅茶": {
    "name": "G COLOUR金色魔法紅茶館 一中店",
    "services": "d"
  },
  "directory-阿里山鐵道紅茶冰": {
    "name": "水云茶堂-阿里山鐵道紅茶(育才街)",
    "services": "d"
  },
  "directory-山裏山外": {
    "name": "山裏山外",
    "services": "sd"
  },
  "directory-Q弟紅豆餅一中店": {
    "name": "Q弟紅豆餅一中店",
    "services": "d"
  },
  "directory-王子神谷日式厚鬆餅": {
    "name": "王子神谷日式厚鬆餅",
    "services": "sad"
  },
  "directory-老窗白糖粿": {
    "name": "老窗白糖粿",
    "services": ""
  },
  "directory-第一名地瓜球": {
    "name": "第一名地瓜球",
    "services": ""
  },
  "directory-艾德咖啡": {
    "name": "艾得咖啡",
    "services": "d"
  },
  "directory-和記傻瓜麵": {
    "name": "和記傻瓜麵",
    "services": "s"
  },
  "directory-王印製麵": {
    "name": "王印製麵",
    "services": "s"
  },
  "directory-九州拉麵": {
    "name": "九州日式豚骨拉麵(一中店)",
    "services": "sad"
  },
  "directory-好吃河粉": {
    "name": "好吃河粉",
    "services": "sad"
  },
  "directory-好犀利麻辣燙 愛廣場店": {
    "name": "好犀利麻辣燙 愛廣場店",
    "services": "sa"
  },
  "directory-泰丘鍋物": {
    "name": "泰丘鍋物",
    "services": "sadw"
  },
  "directory-那個鍋": {
    "name": "那個鍋",
    "services": "sad"
  },
  "directory-全方位自助餐": {
    "name": "全方位自助餐",
    "services": "sad"
  },
  "directory-古早味便當": {
    "name": "陳古早味便當",
    "services": ""
  },
  "directory-阿六飯筒": {
    "name": "阿六飯筒",
    "services": "s"
  },
  "directory-求求辣年糕": {
    "name": "求求辣年糕",
    "services": "sad"
  },
  "directory-日船章魚燒": {
    "name": "日船章魚小丸子 一中店",
    "services": ""
  },
  "directory-品香滷味燙": {
    "name": "品香滷味燙",
    "services": "s"
  },
  "directory-微滷": {
    "name": "微滷",
    "services": "saw"
  },
  "directory-日嚐拉麵館": {
    "name": "日嚐拉麵館",
    "services": "sad"
  },
  "directory-日日利海盜飯糰": {
    "name": "日日利海盜飯糰",
    "services": "d"
  },
  "directory-桐生日式可麗餅": {
    "name": "桐生日式可麗餅 台中一中店",
    "services": "sad"
  },
  "directory-滷王滷味": {
    "name": "一中滷味王",
    "services": "s"
  },
  "directory-JT燉飯": {
    "name": "JT燉飯",
    "services": "sad"
  },
  "directory-海底撈火鍋 中友店": {
    "name": "海底撈火鍋中友店",
    "services": "sadwp"
  }
};
for (const shop of restaurants) {
  const update = userServiceUpdates[shop.id];
  const previousName = shop.name;
  shop.name = update.name;
  if (shop.name !== previousName) {
    for (const lookup of [storeMenus, shopPoints, seatingStudies]) {
      if (Object.prototype.hasOwnProperty.call(lookup, previousName)) lookup[shop.name] = lookup[previousName];
    }
  }
  const codes = { seats:"s", air:"a", drink:"d", wifi:"w", power:"p" };
  shop.amenities = Object.fromEntries(Object.entries(codes).map(([key, code]) => [key, update.services.includes(code)]));
  shop.facilityEvidence = Object.fromEntries(Object.entries(shop.amenities).map(([key, value]) => [key, [value, null, "使用者提供的店家服務資料"]]));
}

if (typeof module !== "undefined") module.exports = {roundTripDistance, seatingStudies, seatingFor, storeMenus, storefrontMenus, storefrontMealProfile, straightDistance, estimateSeats, restaurants, modes, features, mealProfiles, estimateMeal, emissions, selectRestaurants, mapEmbedUrl, googleDirectionsUrl, googleDirectionsEmbedUrl};
