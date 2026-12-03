const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require(process.env.ECOMAP_PLAYWRIGHT || 'playwright');
const fs = require('node:fs/promises');

async function run() {
  const browser = await chromium.launch({executablePath:process.env.ECOMAP_BROWSER});
  try {
    const url = new URL(process.env.ECOMAP_URL ?? pathToFileURL(path.resolve(__dirname,'../index.html')));
    const context = await browser.newContext({viewport:{width:1440,height:1000},offline:url.protocol === 'file:'});
    if (url.protocol !== 'file:') {
      await context.route('**/*',route => new URL(route.request().url()).origin === url.origin
        ? route.continue() : route.abort());
    }
    await context.addInitScript(() => {
      navigator.geolocation.watchPosition = success => {
        setTimeout(() => success({coords:{latitude:24.14754,longitude:120.68437}}),0);
        return 1;
      };
      navigator.geolocation.clearWatch = () => {};
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url.href);
    await fs.mkdir(path.resolve(__dirname,'../qa'),{recursive:true});
    await page.screenshot({path:path.resolve(__dirname,'../qa/desktop.png'),fullPage:true});
    const cards = page.locator('.card');
    const dialog = page.locator('#detail');
    const storeIds = new Set();
    for (const [index,count] of [10,10,10,10,2].entries()) {
      assert.equal(await cards.count(),count);
      assert.match(await page.locator('#page-info').textContent(),new RegExp('第 '+(index+1)+' / 5 頁 · 共 42 家'));
      for (const card of await cards.all()) {
        storeIds.add(await card.getAttribute('data-store'));
        const image = card.locator('img');
        assert.equal(await image.evaluate(async photo => {
          photo.loading = 'eager';
          await photo.decode();
          return photo.naturalWidth > 0 && photo.src.includes('/assets/shops/');
        }),true);
        await card.getByRole('button',{name:/查看店家/}).click();
        assert.ok(await dialog.getByLabel('估算品項').locator('option').count());
        assert.equal(await dialog.locator('iframe').count(),1);
        await page.keyboard.press('Escape');
        assert.equal(await dialog.isVisible(),false);
      }
      if (index < 4) await page.locator('#page-next').click();
    }
    assert.equal(storeIds.size,42);
    assert.equal(await page.locator('#page-next').isDisabled(),true);

    const query = page.locator('#query');
    await query.fill('不存在的店名');
    assert.equal(await cards.count(),0);
    assert.equal(await page.locator('#pagination').isVisible(),false);
    await page.locator('#reset').click();
    assert.equal(await cards.count(),10);

    await query.fill('一中豪大雞排');
    const detail = cards.getByRole('button',{name:'查看店家 一中豪大雞排'});
    await detail.focus();
    await page.keyboard.press('Enter');
    const menu = dialog.getByLabel('估算品項');
    const chicken = menu.locator('option').filter({hasText:'招牌大雞排'}).first();
    await menu.selectOption(await chicken.getAttribute('value'));
    assert.match(await dialog.locator('[data-emission="meal"]').textContent(),/^\d+\.\d{3} kg CO₂e$/);
    await dialog.getByLabel('份數').fill('2');
    assert.match(await dialog.locator('.purchase-subtotal').textContent(),/NT\$180/);
    await dialog.getByRole('button',{name:'確認購買'}).click();
    assert.match(await page.locator('#purchase-total').textContent(),/NT\$180/);
    await dialog.getByLabel('交通方式').selectOption('bike');
    assert.equal(await dialog.locator('[data-emission="traffic"]').textContent(),'0.000 kg CO₂e');
    await dialog.getByLabel('交通方式').selectOption('transit');
    assert.equal(new URL(await dialog.locator('iframe').getAttribute('src')).searchParams.get('dirflg'),'r');
    assert.match(await dialog.locator('[data-emission="traffic"]').textContent(),/僅提供餐點估算/);

    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth),true);
    assert.equal(await dialog.evaluate(node=>node.scrollWidth <= node.clientWidth),true);
    await page.keyboard.press('Escape');
    assert.equal(await dialog.isVisible(),false);
    assert.equal(await detail.evaluate(node=>node===document.activeElement),true);
    await page.screenshot({path:path.resolve(__dirname,'../qa/mobile.png'),fullPage:true});
    await page.reload();
    assert.equal(await page.locator('#purchase-total').isVisible(),false);
    await page.locator('#my-location').click();
    await page.waitForFunction(()=>document.querySelector('#sort').value === 'location');
    await page.locator('#reset-origin').click();
    assert.equal(await page.locator('#sort').inputValue(),'near');
    assert.deepEqual(errors,[]);
  } finally {
    await browser.close();
  }
}
run().catch(error => { console.error(error); process.exitCode=1; });
