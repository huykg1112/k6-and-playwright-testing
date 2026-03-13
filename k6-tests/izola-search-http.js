// http test script for izola.vn
import http from 'k6/http';
import { check, sleep } from 'k6';
// Danh sách từ khóa ngẫu nhiên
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
  'Smart TV',
  'Tủ đông',
];

function randomKeyword() {
  return KEYWORDS[Math.floor(Math.random() * KEYWORDS.length)];
}

export const options = {
  stages: [
    { duration: '10s', target: 3 },  // Tăng dần lên 3 VU
    { duration: '20s', target: 3 },  // Giữ 3 VU
    { duration: '10s', target: 0 },  // Giảm về 0
  ],
  thresholds: {
    http_req_duration: ['p(95)<8000'],  // 95% request < 8 giây (izola.vn thực tế ~5s)
    http_req_failed: ['rate<0.05'],     // Tỷ lệ lỗi < 5%
  },
};

// Headers giả lập browser thông thường
const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Accept-Language': 'vi-VN,vi;q=0.9,en-US;q=0.8,en;q=0.7',
};

// -------------------------------------------------------
// Test chính
// -------------------------------------------------------
export default function () {
  const keyword = randomKeyword();
  const encodedKeyword = encodeURIComponent(keyword);

  // Bước 1: Truy cập trang chủ
  const homepageRes = http.get('https://izola.vn/', { headers: HEADERS });

  check(homepageRes, {
    'Trang chủ: status 200': (r) => r.status === 200,
    'Trang chủ: có nội dung': (r) => r.body.length > 1000,
    'Trang chủ: là izola.vn': (r) => r.body.includes('izola') || r.body.includes('iZola'),
  });

  sleep(1);

  // Bước 2: Gọi URL tìm kiếm
  const searchUrl = `https://izola.vn/search?query=${encodedKeyword}`;
  console.log(`[VU ${__VU}] Tìm kiếm: "${keyword}" → ${searchUrl}`);

  const searchRes = http.get(searchUrl, { headers: HEADERS });

  check(searchRes, {
    'Kết quả tìm kiếm: status 200': (r) => r.status === 200,
    'Kết quả tìm kiếm: có nội dung': (r) => r.body.length > 500,
    'Kết quả tìm kiếm: không có lỗi 5xx': (r) => r.status < 500,
  });

  sleep(1);
}
