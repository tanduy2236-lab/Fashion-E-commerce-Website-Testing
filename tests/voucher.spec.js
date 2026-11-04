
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

async function setupCart(page, items) {
  await page.goto("/cart.html");

  await page.evaluate(
    ({ cartKey, voucherKey, cartItems }) => {
      localStorage.setItem(cartKey, JSON.stringify(cartItems));
      localStorage.removeItem(voucherKey);
    },
    {
      cartKey: CART_KEY,
      voucherKey: VOUCHER_KEY,
      cartItems: items,
    }
  );

  await page.reload();
}


async function applyVoucher(page, code) {
  await page.locator("#voucherInput").fill(code);
  await page.locator("#applyVoucherButton").click();
}

function getCartItem(page, productName) {
  return page.locator(".cart-item").filter({
    hasText: productName,
  });
}

test("VOU-01 - Áp dụng STYLE10 thành công", async ({ page }) => {
  await setupCart(page, [
    { productId: 5, quantity: 1 },
  ]);

  await applyVoucher(page, "STYLE10");

  await expect(page.locator("#subtotal")).toContainText("250.000");
  await expect(page.locator("#discountAmount")).toContainText("25.000");
  await expect(page.locator("#total")).toContainText("225.000");

  await expect(page.locator("#voucherMessage"))
    .toContainText("thành công");
});

test("VOU-02 - Mã STYLE10 không phân biệt chữ hoa chữ thường", async ({ page }) => {
  await setupCart(page, [
    { productId: 5, quantity: 1 },
  ]);

  await applyVoucher(page, "style10");

  await expect(page.locator("#discountAmount")).toContainText("25.000");
  await expect(page.locator("#total")).toContainText("225.000");
});

test("VOU-03 - Nhập mã không tồn tại", async ({ page }) => {
  await setupCart(page, [
    { productId: 5, quantity: 1 },
  ]);

  await applyVoucher(page, "ABC123");

  await expect(page.locator("#voucherMessage"))
    .toHaveText("Mã giảm giá không tồn tại.");
});

test("VOU-04 - Nhập mã giảm giá hết hạn", async ({ page }) => {
  await setupCart(page, [
    { productId: 5, quantity: 1 },
  ]);

  await applyVoucher(page, "EXPIRED20");

  await expect(page.locator("#voucherMessage"))
    .toContainText("đã hết hạn");
});

test("VOU-05 - STYLE10 khi đơn hàng dưới 200.000đ", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 1 },
  ]);

  await applyVoucher(page, "STYLE10");

  await expect(page.locator("#subtotal")).toContainText("150.000");
  await expect(page.locator("#voucherMessage"))
    .toContainText("200.000");

  await expect(page.locator("#discountRow")).toBeHidden();
  await expect(page.locator("#total")).toContainText("150.000");
});

test("VOU-06 - Áp dụng FREESHIP50 thành công", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 1 },
    { productId: 2, quantity: 1 },
    { productId: 6, quantity: 1 },
  ]);

  await applyVoucher(page, "FREESHIP50");

  await expect(page.locator("#subtotal")).toContainText("660.000");
  await expect(page.locator("#discountAmount")).toContainText("50.000");
  await expect(page.locator("#total")).toContainText("610.000");
});

test("VOU-07 - Xóa mã giảm giá đã áp dụng", async ({ page }) => {
  await setupCart(page, [
    { productId: 5, quantity: 1 },
  ]);

  await applyVoucher(page, "STYLE10");

  await expect(page.locator("#total")).toContainText("225.000");

  await page.locator("#removeVoucherButton").click();

  await expect(page.locator("#discountRow")).toBeHidden();
  await expect(page.locator("#discountAmount")).toContainText("0 đ");
  await expect(page.locator("#total")).toContainText("250.000");

  await expect(page.locator("#voucherMessage"))
    .toHaveText("Đã xóa mã giảm giá.");

  const savedVoucher = await page.evaluate(
    (key) => localStorage.getItem(key),
    VOUCHER_KEY
  );

  expect(savedVoucher).toBeNull();
});

test("VOU-08 - Tính lại tiền giảm khi tăng số lượng", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 2 },
  ]);

  await applyVoucher(page, "STYLE10");

  await expect(page.locator("#discountAmount")).toContainText("30.000");
  await expect(page.locator("#total")).toContainText("270.000");

  const product = getCartItem(page, "Áo thun Basic");

  await product.locator(".quantity-control button").nth(1).click();

  await expect(page.locator("#subtotal")).toContainText("450.000");
  await expect(page.locator("#discountAmount")).toContainText("45.000");
  await expect(page.locator("#total")).toContainText("405.000");
});

test("VOU-09 - Mã không còn đủ điều kiện sau khi xóa sản phẩm", async ({ page }) => {
  await setupCart(page, [
    { productId: 5, quantity: 1 },
    { productId: 1, quantity: 1 },
  ]);

  await applyVoucher(page, "STYLE10");
  await expect(page.locator("#discountAmount")).toContainText("40.000");
  await expect(page.locator("#total")).toContainText("360.000");

  await getCartItem(page, "Áo sơ mi trắng")
    .locator(".remove-button")
    .click();

  await expect(page.locator("#subtotal")).toContainText("150.000");
  await expect(page.locator("#discountAmount")).toHaveText("-0 đ");
  await expect(page.locator("#total")).toContainText("150.000");

  await expect(page.locator("#voucherMessage"))
    .toContainText("200.000");
  const savedVoucher = await page.evaluate(
    (key) => localStorage.getItem(key),
    VOUCHER_KEY
  );

  expect(savedVoucher).toBe("STYLE10");
});

test("VOU-10 - Mã giảm giá vẫn được lưu sau khi tải lại trang", async ({ page }) => {
  await setupCart(page, [
    { productId: 5, quantity: 1 },
  ]);

  await applyVoucher(page, "STYLE10");

  await expect(page.locator("#total")).toContainText("225.000");

  await page.reload();

  await expect(page.locator("#voucherInput")).toHaveValue("STYLE10");
  await expect(page.locator("#discountAmount")).toContainText("25.000");
  await expect(page.locator("#total")).toContainText("225.000");

  const savedVoucher = await page.evaluate(
    (key) => localStorage.getItem(key),
    VOUCHER_KEY
  );

  expect(savedVoucher).toBe("STYLE10");
});
