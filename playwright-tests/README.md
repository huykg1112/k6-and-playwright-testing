# Playwright Tests for izola.vn

## Mục tiêu

Bộ test này dùng Playwright để mô phỏng thao tác người dùng trên izola.vn và xác minh chức năng tìm kiếm sản phẩm với từ khóa ngẫu nhiên.

## Công nghệ

- Playwright Test
- TypeScript
- Chromium browser

## Cấu trúc thư mục

- tests: chứa file test
- playwright.config.ts: cấu hình test runner
- test-results: ảnh chụp, video, trace khi chạy test
- playwright-report: báo cáo HTML sau khi chạy

## Test đã có

File test chính: tests/izola-search.spec.ts

Kịch bản:
- Test 1: mở trang chủ, nhập từ khóa ngẫu nhiên vào ô tìm kiếm, điều hướng trang kết quả và kiểm tra nội dung.
- Test 2: gọi trực tiếp URL search với query ngẫu nhiên, kiểm tra status và nội dung trang.

## Yêu cầu môi trường

- Node.js 18 trở lên
- npm

## Cài đặt

Chạy tại thư mục Test/playwright-tests:

```powershell
npm install
npx playwright install chromium --with-deps
```

## Cách chạy

Chạy toàn bộ test (headless):

```powershell
npx playwright test
```

Chạy có giao diện trình duyệt:

```powershell
npx playwright test --headed
```

Chạy riêng file izola search:

```powershell
npx playwright test tests/izola-search.spec.ts
```

## Xem báo cáo

```powershell
npx playwright show-report
```

## Tiêu chí pass

- Điều hướng được vào izola.vn
- URL tìm kiếm hợp lệ
- HTTP status trang kết quả là 200
- Trang có nội dung hiển thị
- Test không bị lỗi assertion

## Ghi chú

- Từ khóa tìm kiếm được chọn ngẫu nhiên từ danh sách trong file test.
- Artifact debug được lưu trong thư mục test-results.
- Nếu site chậm, có thể tăng timeout trong playwright.config.ts.
