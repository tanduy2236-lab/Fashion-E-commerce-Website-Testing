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

const productCards = ".product-card";
const cartItems = ".cart-item";

// Chuẩn bị dữ liệu trước mỗi test
test.beforeEach(async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    localStorage.removeItem("stylezone_cart");
    localStorage.removeItem("stylezone_applied_voucher");
  });
});

// Tạo giỏ hàng với dữ liệu kiểm thử
async function setupCart(page, items) {
  await page.evaluate(({ cartKey, voucherKey, cart }) => {
    localStorage.setItem(cartKey, JSON.stringify(cart));
    localStorage.removeItem(voucherKey);
  }, {
    cartKey: CART_KEY,
    voucherKey: VOUCHER_KEY,
    cart: items
  });

  await page.goto("/cart.html");
}

// Lấy một sản phẩm trong giỏ hàng theo tên
function getCartItem(page, productName) {
  return page.locator(cartItems).filter({
    has: page.locator(".cart-item-info h3", {
      hasText: productName
    })
  });
}

// Thêm sản phẩm từ trang chủ
async function addProductFromHome(page, productName) {
  const product = page.locator(productCards).filter({
    has: page.locator(".product-name", {
      hasText: productName
    })
  });

  await product.locator(".add-cart-button").click();

  // Đóng thông báo thêm vào giỏ hàng
  await page.locator("#continueShoppingButton").click();
}

// CART-01 - Thêm một sản phẩm
test("CART-01 - Thêm một sản phẩm vào giỏ hàng", async ({ page }) => {
  await addProductFromHome(page, "Áo thun Basic");

  await page.goto("/cart.html");

  await expect(page.locator(cartItems)).toHaveCount(1);

  const item = getCartItem(page, "Áo thun Basic");

  await expect(item.locator(".quantity-value")).toHaveText("1");

  await expect(page.locator("#summaryQuantity")).toHaveText("1");
  await expect(page.locator("#subtotal")).toHaveText("150.000 đ");
});

// CART-02 - Thêm cùng sản phẩm hai lần
test("CART-02 - Thêm cùng sản phẩm hai lần", async ({ page }) => {
  await addProductFromHome(page, "Áo thun Basic");
  await addProductFromHome(page, "Áo thun Basic");

  await page.goto("/cart.html");

  await expect(page.locator(cartItems)).toHaveCount(1);

  const item = getCartItem(page, "Áo thun Basic");

  await expect(item.locator(".quantity-value")).toHaveText("2");

  await expect(page.locator("#summaryQuantity")).toHaveText("2");
  await expect(page.locator("#subtotal")).toHaveText("300.000 đ");
});

// CART-03 - Tăng số lượng
test("CART-03 - Tăng số lượng sản phẩm", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 1 }
  ]);

  const item = getCartItem(page, "Áo thun Basic");

  await item.locator('button[aria-label="Tăng số lượng Áo thun Basic"]')
    .click();

  await expect(item.locator(".quantity-value")).toHaveText("2");

  await expect(page.locator("#summaryQuantity")).toHaveText("2");
  await expect(page.locator("#subtotal")).toHaveText("300.000 đ");
  await expect(page.locator("#total")).toHaveText("300.000 đ");
});

// CART-04 - Giảm số lượng
test("CART-04 - Giảm số lượng sản phẩm", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 2 }
  ]);

  const item = getCartItem(page, "Áo thun Basic");

  await item.locator('button[aria-label="Giảm số lượng Áo thun Basic"]')
    .click();

  await expect(item.locator(".quantity-value")).toHaveText("1");

  await expect(page.locator("#summaryQuantity")).toHaveText("1");
  await expect(page.locator("#subtotal")).toHaveText("150.000 đ");
  await expect(page.locator("#total")).toHaveText("150.000 đ");
});

// CART-05 - Giảm khi số lượng bằng 1
test("CART-05 - Nút giảm bị vô hiệu hóa khi số lượng bằng 1", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 1 }
  ]);

  const item = getCartItem(page, "Áo thun Basic");

  const decreaseButton = item.locator(
    'button[aria-label="Giảm số lượng Áo thun Basic"]'
  );

  await expect(item.locator(".quantity-value")).toHaveText("1");
  await expect(decreaseButton).toBeDisabled();
});

// CART-06 - Thêm sản phẩm hết hàng
test("CART-06 - Không thể thêm sản phẩm hết hàng", async ({ page }) => {
  const product = page.locator(productCards).filter({
    has: page.locator(".product-name", {
      hasText: "Áo khoác Denim"
    })
  });

  const addButton = product.locator(".add-cart-button");

  await expect(addButton).toBeDisabled();
  await expect(addButton).toHaveText("Hết hàng");

  const cart = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem("stylezone_cart") || "[]");
  });

  expect(cart).toHaveLength(0);
});

// CART-07 - Không cho vượt quá tồn kho
test("CART-07 - Không cho tăng số lượng vượt tồn kho", async ({ page }) => {
  // Áo thun Basic có tồn kho 10
  await setupCart(page, [
    { productId: 1, quantity: 9 }
  ]);

  const item = getCartItem(page, "Áo thun Basic");

  const increaseButton = item.locator(
    'button[aria-label="Tăng số lượng Áo thun Basic"]'
  );

  // Tăng từ 9 lên 10
  await increaseButton.click();

  await expect(item.locator(".quantity-value")).toHaveText("10");

  // Không cho tăng tiếp
  await expect(increaseButton).toBeDisabled();

  const cart = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem("stylezone_cart") || "[]");
  });

  expect(cart[0].quantity).toBe(10);
});

// CART-08 - Xóa sản phẩm
test("CART-08 - Xóa sản phẩm khỏi giỏ hàng", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 2 },
    { productId: 2, quantity: 1 }
  ]);

  await expect(page.locator(cartItems)).toHaveCount(2);

  const item = getCartItem(page, "Áo thun Basic");

  await item.locator(".remove-button").click();

  await expect(page.locator(cartItems)).toHaveCount(1);

  await expect(getCartItem(page, "Áo thun Basic")).toHaveCount(0);

  await expect(getCartItem(page, "Quần jean xanh")).toHaveCount(1);

  await expect(page.locator("#summaryQuantity")).toHaveText("1");
  await expect(page.locator("#subtotal")).toHaveText("320.000 đ");
});

// CART-09 - Xóa sản phẩm cuối cùng
test("CART-09 - Xóa sản phẩm cuối cùng và hiển thị giỏ hàng trống", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 1 }
  ]);

  const item = getCartItem(page, "Áo thun Basic");

  await item.locator(".remove-button").click();

  await expect(page.locator("#cartContent")).toBeHidden();
  await expect(page.locator("#emptyCart")).toBeVisible();

  await expect(page.locator("#summaryQuantity")).toHaveText("0");
  await expect(page.locator("#subtotal")).toHaveText("0 đ");
});

// CART-10 - Tải lại trang
test("CART-10 - Giỏ hàng vẫn giữ số lượng sau khi tải lại trang", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 3 }
  ]);

  await expect(page.locator("#summaryQuantity")).toHaveText("3");

  // Tải lại trang
  await page.reload();

  const item = getCartItem(page, "Áo thun Basic");

  await expect(item.locator(".quantity-value")).toHaveText("3");

  await expect(page.locator("#summaryQuantity")).toHaveText("3");
  await expect(page.locator("#subtotal")).toHaveText("450.000 đ");
});

// CART-11 - Kiểm tra tổng tiền
test("CART-11 - Tổng tiền bằng tổng giá sản phẩm nhân số lượng", async ({ page }) => {
  await setupCart(page, [
    { productId: 1, quantity: 2 },
    { productId: 2, quantity: 1 },
    { productId: 4, quantity: 1 }
  ]);

  // Áo thun Basic: 150.000 x 2 = 300.000
  // Quần jean xanh: 320.000 x 1 = 320.000
  // Váy hoa: 280.000 x 1 = 280.000
  // Tổng: 900.000
  const expectedTotal = 150000 * 2 + 320000 * 1 + 280000 * 1;

  await expect(page.locator(cartItems)).toHaveCount(3);

  await expect(page.locator("#summaryQuantity")).toHaveText("4");

  await expect(page.locator("#subtotal")).toHaveText(
    expectedTotal.toLocaleString("vi-VN") + " đ"
  );

  await expect(page.locator("#total")).toHaveText(
    expectedTotal.toLocaleString("vi-VN") + " đ"
  );
});