# StyleZone

StyleZone là website thương mại điện tử thời trang được xây dựng bằng HTML, CSS và JavaScript thuần. Dự án mô phỏng quy trình mua sắm, giỏ hàng, áp dụng mã giảm giá, đặt hàng và quản lý trạng thái đơn hàng.

Đây là dự án thực hành kiểm thử phần mềm; dữ liệu được lưu trên `localStorage` của trình duyệt thay vì gửi đến máy chủ backend.

## Tính năng

- Danh sách sản phẩm với tìm kiếm, lọc danh mục, lọc khoảng giá và sắp xếp.
- Giỏ hàng hỗ trợ thêm, tăng, giảm, xóa sản phẩm và kiểm tra tồn kho.
- Mã giảm giá với điều kiện giá trị đơn hàng và ngày hết hạn.
- Biểu mẫu đặt hàng có kiểm tra họ tên, số điện thoại, email và địa chỉ.
- Mô phỏng thanh toán COD và chuyển khoản ngân hàng.
- Trang xác nhận với thông tin đơn hàng.
- Trang quản trị tìm kiếm, lọc đơn hàng, xem chi tiết và cập nhật trạng thái.
- Kiểm tra hành vi trên dữ liệu sản phẩm, giỏ hàng và đơn hàng không hợp lệ.

## Trang trong dự án

| Trang | Tệp | Chức năng |
| --- | --- | --- |
| Cửa hàng | `index.html` | Xem, tìm kiếm, lọc và thêm sản phẩm vào giỏ |
| Giỏ hàng | `cart.html` | Quản lý giỏ hàng và mã giảm giá |
| Thanh toán | `checkout.html` | Nhập thông tin người nhận và đặt hàng |
| Xác nhận | `order-success.html` | Hiển thị đơn hàng vừa tạo |
| Quản trị | `admin-orders.html` | Tìm kiếm, xem và cập nhật đơn hàng |

## Công nghệ

- HTML5
- CSS3
- JavaScript
- LocalStorage
- Node.js
- Playwright Test
- http-server

## Yêu cầu môi trường

- Node.js khuyến nghị từ 18 trở lên.
- npm đi kèm với Node.js.
- Git nếu cần clone mã nguồn.

## Cài đặt

Clone repository và cài đặt các package:

```bash
git clone <địa-chỉ-repository>
cd StyleZone
npm install
```

Cài trình duyệt cho Playwright nếu máy chưa có:

```bash
npx playwright install
```

## Chạy website

Khởi động máy chủ tĩnh từ thư mục gốc:

```bash
npx http-server . -p 4173 -c-1
```

Sau đó mở:

- Cửa hàng: `http://127.0.0.1:4173/index.html`
- Giỏ hàng: `http://127.0.0.1:4173/cart.html`
- Thanh toán: `http://127.0.0.1:4173/checkout.html`
- Quản lý đơn hàng: `http://127.0.0.1:4173/admin-orders.html`

## Chạy kiểm thử Playwright

Chạy toàn bộ test:

```bash
npx playwright test
```

Chạy test trên Chromium:

```bash
npx playwright test --project=chromium
```

Chạy một file test cụ thể:

```bash
npx playwright test tests/cart.spec.js
```

Mở báo cáo HTML sau khi chạy test:

```bash
npx playwright show-report
```

Mở giao diện chạy test:

```bash
npx playwright test --ui
```

Cấu hình kiểm thử nằm trong `playwright.config.js`. Máy chủ test sẽ tự động chạy tại `http://127.0.0.1:4173`.

## Bằng chứng kiểm thử

- [Tổng hợp bằng chứng test](TEST_EVIDENCE.md)
- [Báo cáo Playwright HTML](playwright-report/index.html)
- [Kết quả chạy gần nhất](test-results/.last-run.json)

## Nhóm kiểm thử

- `product.spec.js`: hiển thị, tìm kiếm, lọc, sắp xếp và khoảng giá.
- `cart.spec.js`: thêm, đổi số lượng, xóa và tính tổng giỏ hàng.
- `voucher.spec.js`: áp dụng, xóa và kiểm tra điều kiện mã giảm giá.
- `checkout.spec.js`: biểu mẫu đặt hàng, thanh toán và trang xác nhận.
- `admin-orders.spec.js`: danh sách, tìm kiếm, lọc, chi tiết và trạng thái đơn hàng.
- `exploratory.spec.js`: dữ liệu biên, dữ liệu trùng lặp hoặc dữ liệu không hợp lệ.

## Mã giảm giá thử nghiệm

| Mã | Giảm giá | Điều kiện | Hạn sử dụng |
| --- | --- | --- | --- |
| `STYLE10` | 10% | Đơn tối thiểu 200.000 đ | 31/12/2027 |
| `FREESHIP50` | 50.000 đ | Đơn tối thiểu 500.000 đ | 31/12/2027 |
| `EXPIRED20` | 20% | Đơn tối thiểu 100.000 đ | Đã hết hạn |

Voucher được lưu trong LocalStorage với khóa `stylezone_applied_voucher`.

## Dữ liệu LocalStorage

| Khóa | Nội dung |
| --- | --- |
| `stylezone_products` | Danh sách sản phẩm |
| `stylezone_cart` | Giỏ hàng |
| `stylezone_applied_voucher` | Mã giảm giá đang áp dụng |
| `stylezone_orders` | Danh sách đơn hàng |
| `stylezone_last_order` | Đơn hàng gần nhất |

Xóa dữ liệu của website trong DevTools để đặt lại trạng thái ban đầu:

1. Mở DevTools bằng `F12`.
2. Chọn tab **Application**.
3. Chọn **Local Storage** cho địa chỉ `http://127.0.0.1:4173`.
4. Xóa dữ liệu hoặc chạy `localStorage.clear()` trong Console.

## Cấu trúc thư mục

```text
StyleZone/
├── index.html
├── cart.html
├── checkout.html
├── order-success.html
├── admin-orders.html
├── css/
│   └── style.css
├── js/
│   ├── products.js
│   ├── app.js
│   ├── cart.js
│   ├── checkout.js
│   ├── order-success.js
│   └── admin-orders.js
├── images/
├── tests/
├── playwright.config.js
├── package.json
└── README.md
```

## Trạng thái đơn hàng

Trạng thái hiện có và các bước chuyển đổi được phép:

- `PENDING` — Chờ xác nhận
- `CONFIRMED` — Đã xác nhận
- `SHIPPING` — Đang giao hàng
- `COMPLETED` — Đã giao thành công
- `CANCELLED` — Đã hủy

Luồng chuyển trạng thái:

```text
PENDING -> CONFIRMED -> SHIPPING -> COMPLETED
PENDING -> CANCELLED
CONFIRMED -> CANCELLED
```

Đơn đã hoàn thành hoặc đã hủy không thể chuyển sang trạng thái khác.

## Ghi chú

- Dữ liệu chỉ tồn tại trong trình duyệt và không được đồng bộ giữa máy hoặc trình duyệt khác.
- Đây là website mô phỏng, không xử lý thanh toán thực hoặc gọi API nhà cung cấp.
- Dự án phù hợp để thực hành kiểm thử chức năng, kiểm thử biên và kiểm thử tự động bằng Playwright.
