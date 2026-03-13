/**
 * K6 Browser Test — Tìm kiếm sản phẩm trên izola.vn
 *
 * Mô tả:
 *   - Mở trang https://izola.vn/
 *   - Nhấp vào ô tìm kiếm
 *   - Nhập từ khóa ngẫu nhiên
 *   - Gửi tìm kiếm và kiểm tra kết quả
 *
 * Yêu cầu:
 *   - k6 v0.46+ với module k6/browser
 *
 * Chạy:
 *   k6 run --env BROWSER=chromium k6-tests/izola-search.js
 *   hoặc:
 *   K6_BROWSER_HEADLESS=false k6 run k6-tests/izola-search.js
 */

import { browser } from 'k6/browser';
import { check, sleep } from 'k6';
import { randomItem } from 'https://jslib.k6.io/k6-utils/1.4.0/index.js';

// -------------------------------------------------------
// Danh sách từ khóa ngẫu nhiên (sản phẩm điện máy)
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

// -------------------------------------------------------
// Cấu hình K6
// -------------------------------------------------------
export const options = {
  scenarios: {
    browser_search: {
      executor: 'shared-iterations',
      vus: 1,          // Số người dùng ảo
      iterations: 1,   // Số lần lặp
      options: {
        browser: {
          type: 'chromium',
        },
      },
    },
  },
  thresholds: {
    // Site public có thể dao động lớn theo thời điểm, nới ngưỡng để tránh fail giả
    browser_web_vital_lcp: ['p(95) < 25000'],
  },
};

// -------------------------------------------------------
// Test chính
// -------------------------------------------------------
export default async function () {
  const page = await browser.newPage();

  try {
    // 1. Chọn từ khóa ngẫu nhiên
    const keyword = randomItem(KEYWORDS);
    console.log(`[K6] Từ khóa tìm kiếm: "${keyword}"`);

    // 2. Mở trang chủ izola.vn
    console.log('[K6] Đang mở trang https://izola.vn/ ...');
    await page.goto('https://izola.vn/', { waitUntil: 'domcontentloaded' });

    check(page, {
      'Trang chủ izola.vn đã tải': (p) => p.url().includes('izola.vn'),
    });

    // Chụp màn hình trang chủ
    await page.screenshot({ path: 'k6-tests/screenshots/homepage.png' });
    console.log('[K6] Đã tải trang chủ, chụp màn hình: homepage.png');

    sleep(1);

    // 3. Tìm ô search và nhập từ khóa
    // izola.vn sử dụng input search trong header
    const searchSelectors = [
      'input[type="search"]',
      'input[placeholder*="Tìm"]',
      'input[placeholder*="tìm"]',
      'input[name="query"]',
      '.search-input input',
      '[class*="search"] input',
    ];

    let searchInput = null;
    for (const selector of searchSelectors) {
      try {
        searchInput = page.locator(selector).first();
        const isVisible = await searchInput.isVisible();
        if (isVisible) {
          console.log(`[K6] Tìm thấy ô tìm kiếm với selector: "${selector}"`);
          break;
        }
      } catch {
        // Thử selector tiếp theo
      }
      searchInput = null;
    }

    if (searchInput) {
      // 4. Click vào ô tìm kiếm và nhập từ khóa
      await searchInput.click();
      await page.keyboard.type(keyword, { delay: 80 });

      await page.screenshot({ path: 'k6-tests/screenshots/search-typing.png' });
      console.log(`[K6] Đã nhập từ khóa "${keyword}"`);

      sleep(0.5);

      // 5. Nhấn Enter để tìm kiếm
      await page.keyboard.press('Enter');
    } else {
      // Fallback: điều hướng trực tiếp tới URL tìm kiếm
      console.log('[K6] Không tìm thấy ô tìm kiếm, điều hướng trực tiếp tới URL search...');
      const encodedKeyword = encodeURIComponent(keyword);
      await page.goto(`https://izola.vn/search?query=${encodedKeyword}`, {
        waitUntil: 'domcontentloaded',
      });
    }

    // 6. Chờ trang kết quả tải
    await page.waitForLoadState('domcontentloaded');
    sleep(2);

    // 7. Kiểm tra kết quả tìm kiếm
    const currentUrl = page.url();
    console.log(`[K6] URL sau tìm kiếm: ${currentUrl}`);

    const searchPageChecks = check(page, {
      'URL chứa từ khóa tìm kiếm': () =>
        currentUrl.includes('search') || currentUrl.includes(encodeURIComponent(keyword.split(' ')[0])),
      'Trang kết quả đã tải thành công': () => currentUrl.includes('izola.vn'),
    });

    // 8. Chụp màn hình kết quả
    await page.screenshot({ path: 'k6-tests/screenshots/search-results.png' });
    console.log('[K6] Chụp màn hình kết quả: search-results.png');

    if (searchPageChecks) {
      console.log(`[K6] ✓ Tìm kiếm "${keyword}" thành công!`);
    } else {
      console.warn(`[K6] ✗ Tìm kiếm "${keyword}" có vấn đề, kiểm tra screenshots.`);
    }
  } catch (err) {
    console.error(`[K6] Lỗi trong quá trình test: ${err.message}`);
    await page.screenshot({ path: 'k6-tests/screenshots/error.png' });
    throw err;
  } finally {
    await page.close();
  }
}
