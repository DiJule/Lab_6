import puppeteer from 'puppeteer';

describe('E2E User Scenarios for SauceDemo', () => {
  let browser;
  let page;
  const URL = 'https://www.saucedemo.com/';

  beforeAll(async () => {
    browser = await puppeteer.launch({
      headless: "new",
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });
    page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });
  }, 30000);

  afterAll(async () => {
    await browser.close();
  });

  test('Scenario 1: Successful Login and Logout', async () => {
    await page.goto(URL, { waitUntil: 'networkidle2' });
    await page.type('#user-name', 'standard_user');
    await page.type('#password', 'secret_sauce');
    await page.click('#login-button');

    await page.waitForSelector('.inventory_list');

    // Клік на меню та очікування анімації
    await page.click('#react-burger-menu-btn');
    const logoutLink = await page.waitForSelector('#logout_sidebar_link', { visible: true });

    // Невелика пауза для завершення анімації меню
    await new Promise(r => setTimeout(r, 500));
    await logoutLink.click();

    expect(await page.$('#login-button')).not.toBeNull();
  });

  test('Scenario 2: End-to-End Purchase Flow', async () => {
    await page.goto(URL, { waitUntil: 'networkidle2' });
    await page.type('#user-name', 'standard_user');
    await page.type('#password', 'secret_sauce');
    await page.click('#login-button');

    await page.waitForSelector('#add-to-cart-sauce-labs-backpack');
    await page.click('#add-to-cart-sauce-labs-backpack');

    await page.click('.shopping_cart_link');
    await page.waitForSelector('#checkout');
    await page.click('#checkout');

    await page.type('#first-name', 'Julia');
    await page.type('#last-name', 'Dushenko');
    await page.type('#postal-code', '76000');
    await page.click('#continue');

    // Очікуємо кнопку Finish
    await page.waitForSelector('#finish');
    await page.click('#finish');

    await page.waitForSelector('.complete-header');
    const successHeader = await page.$eval('.complete-header', el => el.textContent);
    expect(successHeader).toBe('Thank you for your order!');
  });

  test('Scenario 3: Add and Remove Item from Cart', async () => {
    await page.goto(URL, { waitUntil: 'networkidle2' });
    await page.type('#user-name', 'standard_user');
    await page.type('#password', 'secret_sauce');
    await page.click('#login-button');

    await page.click('#add-to-cart-sauce-labs-bolt-t-shirt');
    await page.click('.shopping_cart_link');

    await page.waitForSelector('.cart_item');
    await page.click('#remove-sauce-labs-bolt-t-shirt');

    // Чекаємо, поки елемент зникне з DOM
    await page.waitForSelector('.cart_item', { hidden: true });

    const cartItem = await page.$('.cart_item');
    expect(cartItem).toBeNull();
  });
});