
const { test, expect } = require("@playwright/test");

test.afterEach(async ({ page }, testInfo) => {
  const screenshotPath = testInfo.outputPath("screenshot.png");

  await page.screenshot({
    path: screenshotPath,
    fullPage: true,
  });

  await testInfo.attach("Ảnh kết quả kiểm thử", {
    path: screenshotPath,
    contentType: "image/png",
  });
});
const CART_KEY = "stylezone_cart";
const VOUCHER_KEY = "stylezone_applied_voucher";
const ORDERS_KEY = "stylezone_orders";
const LAST_ORDER_KEY = "stylezone_last_order";
const PRODUCTS_KEY = "stylezone_products";

const validCustomer = {
  fullName: "Nguyen Van An",
  phone: "0912345678",
  email: "an@example.com",
  address: "123 Duong Nguyen Trai, Quan 1",
};

// Chuẩn bị dữ liệu trước mỗi bài kiểm thử
async function setupCheckout(page, items = [], voucher = null) {
  await page.goto("/checkout.html");

  // Xóa dữ liệu sản phẩm cũ để sử dụng danh sách mặc định
  await page.evaluate((productsKey) => {
    localStorage.removeItem(productsKey);
  }, PRODUCTS_KEY);

  await page.reload();

  // Chuẩn bị giỏ hàng và dữ liệu đơn hàng
  await page.evaluate(
    ({ cartKey, voucherKey, ordersKey, lastOrderKey, cartItems, voucherCode }) => {
      localStorage.setItem(cartKey, JSON.stringify(cartItems));

      if (voucherCode) {
        localStorage.setItem(voucherKey, voucherCode);
      } else {
        localStorage.removeItem(voucherKey);
      }

      localStorage.removeItem(ordersKey);
      localStorage.removeItem(lastOrderKey);
    },
    {
      cartKey: CART_KEY,
      voucherKey: VOUCHER_KEY,
      ordersKey: ORDERS_KEY,
      lastOrderKey: LAST_ORDER_KEY,
      cartItems: items,
      voucherCode: voucher,
    }
  );

  await page.reload();
}

// Điền thông tin hợp lệ
async function fillValidCustomer(page) {
  await page.locator("#fullName").fill(validCustomer.fullName);
  await page.locator("#phone").fill(validCustomer.phone);
  await page.locator("#email").fill(validCustomer.email);
  await page.locator("#address").fill(validCustomer.address);
}

// Gửi đơn hàng
async function placeOrder(page) {
  await page.locator("#placeOrderButton").click();
}

// Đọc đơn hàng gần nhất trong localStorage
async function getLastOrder(page) {
  return page.evaluate((key) => {
    return JSON.parse(localStorage.getItem(key) || "null");
  }, LAST_ORDER_KEY);
}

// Đọc danh sách đơn hàng
async function getOrders(page) {
  return page.evaluate((key) => {
    return JSON.parse(localStorage.getItem(key) || "[]");
  }, ORDERS_KEY);
}

// ORD-01: Đặt hàng với thông tin hợp lệ
test("ORD-01 - Đặt hàng với thông tin hợp lệ", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);
  await placeOrder(page);

  await expect(page).toHaveURL(/order-success\.html/);
  await expect(page.locator("#orderId")).not.toBeEmpty();

  const order = await getLastOrder(page);

  expect(order).not.toBeNull();
  expect(order.customer.fullName).toBe(validCustomer.fullName);
  expect(order.customer.phone).toBe(validCustomer.phone);
  expect(order.customer.email).toBe(validCustomer.email);
  expect(order.customer.address).toBe(validCustomer.address);
  expect(order.status).toBe("PENDING");
});

// ORD-02: Để trống họ tên
test("ORD-02 - Để trống họ tên", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);
  await page.locator("#fullName").fill("");

  await placeOrder(page);

  await expect(page.locator("#fullNameError"))
    .toHaveText("Họ tên phải có ít nhất 2 ký tự.");

  await expect(page.locator("#checkoutMessage"))
    .toContainText("Vui lòng kiểm tra");

  expect(await getOrders(page)).toHaveLength(0);
});

// ORD-03: Họ tên chỉ có 1 ký tự
test("ORD-03 - Họ tên chỉ có 1 ký tự", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);
  await page.locator("#fullName").fill("A");

  await placeOrder(page);

  await expect(page.locator("#fullNameError"))
    .toHaveText("Họ tên phải có ít nhất 2 ký tự.");

  expect(await getOrders(page)).toHaveLength(0);
});

// ORD-04: Số điện thoại sai định dạng
test("ORD-04 - Nhập số điện thoại sai định dạng", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);
  await page.locator("#phone").fill("123456");

  await placeOrder(page);

  await expect(page.locator("#phoneError"))
    .toContainText("Số điện thoại không hợp lệ");

  expect(await getOrders(page)).toHaveLength(0);
});

// ORD-05: Email sai định dạng
test("ORD-05 - Nhập email sai định dạng", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);
  await page.locator("#email").fill("email-khong-hop-le");

  await placeOrder(page);

  await expect(page.locator("#emailError"))
    .toHaveText("Vui lòng nhập email hợp lệ.");

  expect(await getOrders(page)).toHaveLength(0);
});

// ORD-06: Địa chỉ trống hoặc quá ngắn
test("ORD-06 - Địa chỉ không hợp lệ", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);

  // Trường hợp 1: Địa chỉ quá ngắn
  await page.locator("#address").fill("123");

  await placeOrder(page);

  await expect(page.locator("#addressError"))
    .toHaveText("Địa chỉ phải có ít nhất 8 ký tự.");

  expect(await getOrders(page)).toHaveLength(0);

  // Trường hợp 2: Địa chỉ để trống
  await page.locator("#address").fill("");

  await placeOrder(page);

  await expect(page.locator("#addressError"))
    .toHaveText("Địa chỉ phải có ít nhất 8 ký tự.");

  expect(await getOrders(page)).toHaveLength(0);
});

// ORD-07: Đặt hàng bằng COD
test("ORD-07 - Đặt hàng bằng phương thức COD", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);

  await expect(
    page.locator('input[name="paymentMethod"][value="COD"]')
  ).toBeChecked();

  await placeOrder(page);

  await expect(page).toHaveURL(/order-success\.html/);

  const order = await getLastOrder(page);

  expect(order.paymentMethod).toBe("COD");
});

// ORD-08: Chuyển khoản ngân hàng
test("ORD-08 - Đặt hàng bằng chuyển khoản ngân hàng", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);

  await page.locator(
    'input[name="paymentMethod"][value="BANK_TRANSFER"]'
  ).check();

  await placeOrder(page);

  await expect(page).toHaveURL(/order-success\.html/);

  const order = await getLastOrder(page);

  expect(order.paymentMethod).toBe("BANK_TRANSFER");
  expect(order.paymentStatus).toBe("UNPAID");
});

// ORD-09: Đặt hàng có voucher STYLE10
test("ORD-09 - Đặt hàng có voucher STYLE10", async ({ page }) => {
  await setupCheckout(
    page,
    [{ productId: 5, quantity: 1 }],
    "STYLE10"
  );

  await fillValidCustomer(page);

  await expect(page.locator("#checkoutSubtotal"))
    .toContainText("250.000");

  await expect(page.locator("#checkoutDiscount"))
    .toContainText("25.000");

  await expect(page.locator("#checkoutTotal"))
    .toContainText("225.000");

  await placeOrder(page);

  const order = await getLastOrder(page);

  expect(order.voucherCode).toBe("STYLE10");
  expect(order.subtotal).toBe(250000);
  expect(order.discount).toBe(25000);
  expect(order.total).toBe(225000);
});

// ORD-10: Đặt hàng khi giỏ trống
test("ORD-10 - Không thể đặt hàng khi giỏ trống", async ({ page }) => {
  await setupCheckout(page, []);

  await expect(page.locator("#emptyCheckout")).toBeVisible();
  await expect(page.locator("#checkoutContent")).toBeHidden();

  expect(await getOrders(page)).toHaveLength(0);
});

// ORD-11: Đặt hàng thành công rồi kiểm tra giỏ
test("ORD-11 - Giỏ hàng và voucher được xóa sau khi đặt hàng", async ({ page }) => {
  await setupCheckout(
    page,
    [{ productId: 5, quantity: 1 }],
    "STYLE10"
  );

  await fillValidCustomer(page);
  await placeOrder(page);

  await expect(page).toHaveURL(/order-success\.html/);

  const cart = await page.evaluate((key) => {
    return JSON.parse(localStorage.getItem(key) || "[]");
  }, CART_KEY);

  const voucher = await page.evaluate((key) => {
    return localStorage.getItem(key);
  }, VOUCHER_KEY);

  expect(cart).toHaveLength(0);
  expect(voucher).toBeNull();
});

// ORD-12: Tải lại trang kết quả
test("ORD-12 - Thông tin đơn hàng vẫn hiển thị sau khi tải lại", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);
  await placeOrder(page);

  await expect(page).toHaveURL(/order-success\.html/);

  const orderBeforeReload = await getLastOrder(page);

  await page.reload();

  await expect(page.locator("#successContent")).toBeVisible();
  await expect(page.locator("#orderId"))
    .toHaveText(orderBeforeReload.id);

  await expect(page.locator("#orderDetails"))
    .toContainText(validCustomer.fullName);
});

// ORD-13: Ghi chú để trống
test("ORD-13 - Đặt hàng khi ghi chú để trống", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);
  await page.locator("#note").fill("");

  await placeOrder(page);

  await expect(page).toHaveURL(/order-success\.html/);

  const order = await getLastOrder(page);

  expect(order.customer.note).toBe("");
});

// ORD-14: Mở checkout khi không có sản phẩm
test("ORD-14 - Hiển thị trạng thái giỏ hàng trống", async ({ page }) => {
  await setupCheckout(page, []);

  await expect(page.locator("#emptyCheckout")).toBeVisible();

  await expect(
    page.locator("#emptyCheckout")
  ).toContainText("Chưa có sản phẩm để đặt hàng");

  await expect(
    page.locator('#emptyCheckout a[href="index.html"]')
  ).toBeVisible();

  await expect(page.locator("#checkoutForm")).toBeHidden();
});

// ORD-15: Kiểm tra tổng tiền ở trang xác nhận
test("ORD-15 - Tổng tiền trang xác nhận khớp với checkout", async ({ page }) => {
  await setupCheckout(page, [{ productId: 5, quantity: 1 }]);

  await fillValidCustomer(page);

  const checkoutTotal = await page.locator("#checkoutTotal").textContent();

  await placeOrder(page);

  await expect(page).toHaveURL(/order-success\.html/);

  const order = await getLastOrder(page);

  await expect(page.locator("#orderDetails"))
    .toContainText("Tổng thanh toán");

  await expect(page.locator("#orderDetails"))
    .toContainText(checkoutTotal.trim());

  expect(order.total).toBe(250000);
});
