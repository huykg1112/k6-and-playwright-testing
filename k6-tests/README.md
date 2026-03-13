# K6 Tests — izola.vn

Thư mục này chứa các test K6 cho trang [https://izola.vn/](https://izola.vn/).

---

## K6 là gì?

**K6** là công cụ kiểm thử hiệu năng (performance testing) mã nguồn mở do Grafana Labs phát triển. Điểm mạnh của K6:

- Viết script bằng **JavaScript** (ES6+)
- Hỗ trợ **HTTP/1.1, HTTP/2, WebSocket, gRPC**
- Có **k6/browser** để kiểm thử dựa trên Chromium (giống Playwright)
- Tích hợp tốt với CI/CD (GitHub Actions, GitLab CI, ...)
- Xuất metrics ra Grafana, Prometheus, InfluxDB

---

## Cài đặt K6

### Windows (Winget)
```powershell
winget install k6 --source winget
```

### Windows (Chocolatey)
```powershell
choco install k6
```

### macOS
```bash
brew install k6
```

### Docker
```bash
docker pull grafana/k6
```

---

## Các file test

| File | Mô tả | Cần browser? |
|------|-------|:---:|
| `izola-search-http.js` | HTTP test — tìm kiếm qua URL trực tiếp | Không |
| `izola-search.js` | Browser test — mô phỏng thao tác người dùng | Có (Chromium) |

---

## Cách chạy

### 1. HTTP Test (đơn giản, không cần browser)

```powershell
# Chạy cơ bản
k6 run k6-tests/izola-search-http.js

# Load test: 10 VU trong 30 giây
k6 run --vus 10 --duration 30s k6-tests/izola-search-http.js
```

### 2. Browser Test (mô phỏng trình duyệt)

> Yêu cầu K6 v0.46+ với extension browser

```powershell
# Chạy ở chế độ ẩn (headless)
k6 run k6-tests/izola-search.js

# Chạy có hiển thị trình duyệt (xem trực tiếp)
$env:K6_BROWSER_HEADLESS="false"; k6 run k6-tests/izola-search.js
```

---

## Giải thích kết quả

Sau khi chạy, K6 hiển thị các chỉ số:

```
✓ Trang chủ: status 200
✓ Kết quả tìm kiếm: status 200

http_req_duration............: avg=312ms  p(95)=890ms
http_req_failed..............: 0.00%
vus..........................: 3
```

| Chỉ số | Ý nghĩa |
|--------|---------|
| `http_req_duration` | Thời gian phản hồi HTTP |
| `p(95)` | 95% request hoàn thành trong thời gian này |
| `http_req_failed` | Tỷ lệ request thất bại |
| `vus` | Số người dùng ảo đang chạy |

---

## Thư mục screenshots

Browser test tự động chụp màn hình vào `k6-tests/screenshots/`:
- `homepage.png` — Trang chủ sau khi tải
- `search-typing.png` — Sau khi nhập từ khóa
- `search-results.png` — Trang kết quả tìm kiếm
- `error.png` — Chụp khi có lỗi
