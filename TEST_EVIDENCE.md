# Bằng chứng kiểm thử Playwright

Tổng hợp bằng chứng cho các test chức năng chính. Các test trong `exploratory.spec.js` và `example.spec.js` không thuộc phạm vi tài liệu này.

## Kết quả chạy gần nhất

Thực hiện:

```bash
npx playwright test tests/product.spec.js tests/cart.spec.js tests/voucher.spec.js tests/checkout.spec.js tests/admin-orders.spec.js
```

| Chỉ số | Kết quả |
| --- | --- |
| Test case duy nhất | 59 |
| Môi trường chạy (Chromium, Firefox, WebKit) | 177 lượt |
| Kết quả lần chạy đầu | 176 passed, 1 failed |
| Test WebKit ORD-09 chạy lại | 1 passed |
| Trạng thái | Không còn lỗi sau lần chạy lại |

Trường hợp ORD-09 trên WebKit thất bại do race điều kiện navigation khi đọc localStorage, với thông báo `Execution context was destroyed`. Chạy lại riêng test này đã pass. Bằng chứng HTML: [playwright-report/index.html](playwright-report/index.html). Dữ liệu chạy gần nhất: [test-results/.last-run.json](test-results/.last-run.json).

## Sản phẩm

Tệp test: [tests/product.spec.js](tests/product.spec.js)

| ID | Nội dung kiểm thử | Mã nguồn |
| --- | --- | --- |
| TC01 | Hiển thị đủ 8 sản phẩm và giá chính xác | [Mã nguồn](tests/product.spec.js#L28) |
| TC02 | Tìm kiếm Áo thun Basic | [Mã nguồn](tests/product.spec.js#L50) |
| TC03 | Tìm kiếm XYZ123 | [Mã nguồn](tests/product.spec.js#L60) |
| TC04 | Lọc sản phẩm thuộc danh mục Áo | [Mã nguồn](tests/product.spec.js#L73) |
| TC05 | Lọc sản phẩm theo khoảng giá | [Mã nguồn](tests/product.spec.js#L84) |
| TC06 | Giá thấp nhất lớn hơn giá cao nhất | [Mã nguồn](tests/product.spec.js#L103) |
| TC07 | Nhập giá thấp nhất là số âm | [Mã nguồn](tests/product.spec.js#L114) |
| TC08 | Sắp xếp sản phẩm theo giá tăng dần | [Mã nguồn](tests/product.spec.js#L124) |
| TC09 | Xóa bộ lọc và hiển thị lại 8 sản phẩm | [Mã nguồn](tests/product.spec.js#L144) |

## Giỏ hàng

Tệp test: [tests/cart.spec.js](tests/cart.spec.js)

| ID | Nội dung kiểm thử | Mã nguồn |
| --- | --- | --- |
| CART-01 | Thêm một sản phẩm vào giỏ hàng | [Mã nguồn](tests/cart.spec.js#L69) |
| CART-02 | Thêm cùng sản phẩm hai lần | [Mã nguồn](tests/cart.spec.js#L85) |
| CART-03 | Tăng số lượng sản phẩm | [Mã nguồn](tests/cart.spec.js#L102) |
| CART-04 | Giảm số lượng sản phẩm | [Mã nguồn](tests/cart.spec.js#L120) |
| CART-05 | Nút giảm bị vô hiệu hóa khi số lượng bằng 1 | [Mã nguồn](tests/cart.spec.js#L138) |
| CART-06 | Không thể thêm sản phẩm hết hàng | [Mã nguồn](tests/cart.spec.js#L154) |
| CART-07 | Không cho tăng số lượng vượt tồn kho | [Mã nguồn](tests/cart.spec.js#L174) |
| CART-08 | Xóa sản phẩm khỏi giỏ hàng | [Mã nguồn](tests/cart.spec.js#L202) |
| CART-09 | Xóa sản phẩm cuối cùng và hiển thị giỏ hàng trống | [Mã nguồn](tests/cart.spec.js#L225) |
| CART-10 | Giỏ hàng vẫn giữ số lượng sau khi tải lại trang | [Mã nguồn](tests/cart.spec.js#L242) |
| CART-11 | Tổng tiền bằng tổng giá nhân số lượng | [Mã nguồn](tests/cart.spec.js#L261) |

## Mã giảm giá

Tệp test: [tests/voucher.spec.js](tests/voucher.spec.js)

| ID | Nội dung kiểm thử | Mã nguồn |
| --- | --- | --- |
| VOU-01 | Áp dụng STYLE10 thành công | [Mã nguồn](tests/voucher.spec.js#L50) |
| VOU-02 | Mã STYLE10 không phân biệt chữ hoa chữ thường | [Mã nguồn](tests/voucher.spec.js#L65) |
| VOU-03 | Nhập mã không tồn tại | [Mã nguồn](tests/voucher.spec.js#L76) |
| VOU-04 | Nhập mã giảm giá hết hạn | [Mã nguồn](tests/voucher.spec.js#L87) |
| VOU-05 | STYLE10 khi đơn hàng dưới 200.000 đ | [Mã nguồn](tests/voucher.spec.js#L98) |
| VOU-06 | Áp dụng FREESHIP50 thành công | [Mã nguồn](tests/voucher.spec.js#L113) |
| VOU-07 | Xóa mã giảm giá đã áp dụng | [Mã nguồn](tests/voucher.spec.js#L127) |
| VOU-08 | Tính lại tiền giảm khi tăng số lượng | [Mã nguồn](tests/voucher.spec.js#L153) |
| VOU-09 | Mã không còn đủ điều kiện sau khi xóa sản phẩm | [Mã nguồn](tests/voucher.spec.js#L172) |
| VOU-10 | Mã giảm giá vẫn được lưu sau khi tải lại trang | [Mã nguồn](tests/voucher.spec.js#L200) |

## Thanh toán và đơn hàng

Tệp test: [tests/checkout.spec.js](tests/checkout.spec.js)

| ID | Nội dung kiểm thử | Mã nguồn |
| --- | --- | --- |
| ORD-01 | Đặt hàng với thông tin hợp lệ | [Mã nguồn](tests/checkout.spec.js#L96) |
| ORD-02 | Để trống họ tên | [Mã nguồn](tests/checkout.spec.js#L116) |
| ORD-03 | Họ tên chỉ có 1 ký tự | [Mã nguồn](tests/checkout.spec.js#L134) |
| ORD-04 | Nhập số điện thoại sai định dạng | [Mã nguồn](tests/checkout.spec.js#L149) |
| ORD-05 | Nhập email sai định dạng | [Mã nguồn](tests/checkout.spec.js#L164) |
| ORD-06 | Địa chỉ không hợp lệ | [Mã nguồn](tests/checkout.spec.js#L179) |
| ORD-07 | Đặt hàng bằng phương thức COD | [Mã nguồn](tests/checkout.spec.js#L206) |
| ORD-08 | Đặt hàng bằng chuyển khoản ngân hàng | [Mã nguồn](tests/checkout.spec.js#L225) |
| ORD-09 | Đặt hàng có voucher STYLE10 | [Mã nguồn](tests/checkout.spec.js#L245) |
| ORD-10 | Không thể đặt hàng khi giỏ trống | [Mã nguồn](tests/checkout.spec.js#L274) |
| ORD-11 | Giỏ hàng và voucher được xóa sau khi đặt hàng | [Mã nguồn](tests/checkout.spec.js#L284) |
| ORD-12 | Thông tin đơn hàng vẫn hiển thị sau khi tải lại | [Mã nguồn](tests/checkout.spec.js#L309) |
| ORD-13 | Đặt hàng khi ghi chú để trống | [Mã nguồn](tests/checkout.spec.js#L330) |
| ORD-14 | Hiển thị trạng thái giỏ hàng trống | [Mã nguồn](tests/checkout.spec.js#L346) |
| ORD-15 | Tổng tiền trang xác nhận khớp với checkout | [Mã nguồn](tests/checkout.spec.js#L363) |

## Quản trị đơn hàng

Tệp test: [tests/admin-orders.spec.js](tests/admin-orders.spec.js)

| ID | Nội dung kiểm thử | Mã nguồn |
| --- | --- | --- |
| ADM-01 | Hiển thị danh sách đơn hàng | [Mã nguồn](tests/admin-orders.spec.js#L170) |
| ADM-02 | Tìm kiếm theo mã đơn hàng | [Mã nguồn](tests/admin-orders.spec.js#L187) |
| ADM-03 | Tìm kiếm theo tên người nhận | [Mã nguồn](tests/admin-orders.spec.js#L202) |
| ADM-04 | Tìm kiếm theo số điện thoại | [Mã nguồn](tests/admin-orders.spec.js#L217) |
| ADM-05 | Lọc đơn hàng chờ xác nhận | [Mã nguồn](tests/admin-orders.spec.js#L232) |
| ADM-06 | Xem chi tiết đơn hàng | [Mã nguồn](tests/admin-orders.spec.js#L250) |
| ADM-07 | Chuyển đơn từ PENDING sang CONFIRMED | [Mã nguồn](tests/admin-orders.spec.js#L280) |
| ADM-08 | Chuyển đơn từ CONFIRMED sang SHIPPING | [Mã nguồn](tests/admin-orders.spec.js#L301) |
| ADM-09 | Chuyển đơn từ SHIPPING sang COMPLETED | [Mã nguồn](tests/admin-orders.spec.js#L321) |
| ADM-10 | Hủy đơn hàng đang chờ xác nhận | [Mã nguồn](tests/admin-orders.spec.js#L341) |
| ADM-11 | Không cho phép sửa trạng thái đơn đã hoàn tất | [Mã nguồn](tests/admin-orders.spec.js#L359) |
| ADM-12 | Trạng thái đơn hàng vẫn được lưu sau khi tải lại trang | [Mã nguồn](tests/admin-orders.spec.js#L375) |
| ADM-13 | Hiển thị thông báo khi không tìm thấy đơn hàng | [Mã nguồn](tests/admin-orders.spec.js#L395) |
| ADM-14 | Hiển thị trạng thái chưa có đơn hàng | [Mã nguồn](tests/admin-orders.spec.js#L411) |

## Cách xem bằng chứng

- Mở [playwright-report/index.html](playwright-report/index.html) bằng trình duyệt để xem báo cáo tương tác.
- Ảnh chụp màn hình được Playwright đính kèm vào từng test và lưu trong thư mục `test-results/`.
- Duyệt mã nguồn từng test qua liên kết trong bảng trên.
