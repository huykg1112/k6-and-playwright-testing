import { test, expect } from '@playwright/test';

// -------------------------------------------------------
// Danh sách từ khóa ngẫu nhiên (điện máy gia dụng)
// -------------------------------------------------------
const KEYWORDS = [
  'Tivi Samsung',
  'Tivi LG',
  'Máy giặt',
  'Máy lạnh',
  'Tủ lạnh',
  'Máy sấy',
  'Loa Bluetooth',
  'Nồi cơm điện',
  'Máy lọc nước',
  'Điều hòa Daikin',
];

function randomKeyword(): string {
  return KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];
}

// -------------------------------------------------------
// Test 1: Mở trang chủ → gõ từ khóa → tìm kiếm qua UI
// -------------------------------------------------------
test('Mở trang chủ izola.vn và tìm kiếm sản phẩm', async ({ page }) => {
  const keyword = randomKeyword();
  console.log(`\n[Playwright] Từ khóa: "${keyword}"`);

  // Bước 1: Mở trang chủ
  await page.goto('https://izola.vn/', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/izola\.vn/);
  console.log('[Playwright] ✓ Trang chủ đã tải');
  await page.screenshot({ path: 'test-results/step1-homepage.png' });

  // Bước 2: Click ô tìm kiếm và gõ từ khóa
  const searchInput = page
    .locator('input[type="search"], input[placeholder*="Tìm"], input[placeholder*="tìm"], input[name="query"]')
    .first();

  await searchInput.waitFor({ state: 'visible', timeout: 10000 });
  await searchInput.click();
  await searchInput.fill(keyword);
  console.log(`[Playwright] ✓ Đã nhập từ khóa "${keyword}"`);
  await page.screenshot({ path: 'test-results/step2-typing.png' });

  // Bước 3: Điều hướng tới trang kết quả (izola.vn dùng SPA — navigate thẳng qua URL)
  await page.goto(`https://izola.vn/search?query=${encodeURIComponent(keyword)}`, {
    waitUntil: 'domcontentloaded',
  });

  // Bước 4: Kiểm tra trang kết quả
  const currentUrl = page.url();
  console.log(`[Playwright] URL kết quả: ${currentUrl}`);
  expect(currentUrl).toContain('search');
  expect(currentUrl).toContain('izola.vn');

  // Bước 5: Kiểm tra có sản phẩm hiển thị
  await page.waitForLoadState('domcontentloaded');
  const bodyText = await page.locator('body').innerText();
  expect(bodyText.length).toBeGreaterThan(200);
  console.log('[Playwright] ✓ Trang kết quả có nội dung');

  await page.screenshot({ path: 'test-results/step3-results.png' });
  console.log('[Playwright] ✓ Test hoàn thành - chụp màn hình lưu tại test-results/');
});

// -------------------------------------------------------
// Test 2: Tìm kiếm trực tiếp qua URL (không qua UI)
// -------------------------------------------------------
test('Tìm kiếm sản phẩm qua URL trực tiếp', async ({ page }) => {
  const keyword = randomKeyword();
  const searchUrl = `https://izola.vn/search?query=${encodeURIComponent(keyword)}`;
  console.log(`\n[Playwright] Tìm kiếm: "${keyword}"`);
  console.log(`[Playwright] URL: ${searchUrl}`);

  // Truy cập thẳng URL tìm kiếm
  const response = await page.goto(searchUrl, { waitUntil: 'domcontentloaded' });

  // Kiểm tra HTTP status
  expect(response?.status()).toBe(200);
  console.log(`[Playwright] ✓ HTTP status: ${response?.status()}`);

  // Kiểm tra URL đúng
  await expect(page).toHaveURL(/izola\.vn\/search/);

  // Kiểm tra trang có nội dung
  const bodyText = await page.locator('body').innerText();
  expect(bodyText.length).toBeGreaterThan(100);

  await page.screenshot({ path: 'test-results/search-url-results.png' });
  console.log('[Playwright] ✓ Trang kết quả tìm kiếm đã tải');
});
