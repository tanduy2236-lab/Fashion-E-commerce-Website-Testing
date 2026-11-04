
import { test, expect } from '@playwright/test';
test.afterEach(async ({ page }, testInfo) => {
  if (!page.isClosed()) {
    const screenshotPath = testInfo.outputPath("screenshot.png");

    await page.screenshot({
      path: screenshotPath,
      fullPage: true,
    });

    await testInfo.attach("Ảnh kết quả kiểm thử", {
      path: screenshotPath,
      contentType: "image/png",
    });
  }
});
// Các bài kiểm thử thử nghiệm nhằm tìm lỗi tiềm ẩn.
// Một bài kiểm thử thất bại là dấu hiệu cần kiểm tra thêm,
// chưa thể kết luận ngay đó là lỗi của phần mềm.

test.describe('Exploratory Testing - StyleZone', () => {

  // --------------------------------------------------
  // NHÓM 1: KIỂM TRA GIỎ HÀNG
  // --------------------------------------------------

  test('EXP-01: Giỏ hàng xử lý được dữ liệu JSON không hợp lệ', async ({ page }) => {
    await page.goto('/');

    await page.evaluate(() => {
      localStorage.setItem('stylezone_cart', '{invalid-json');
    });

    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    await page.goto('/cart.html');

    await expect(page.locator('body')).toBeVisible();
    expect(errors).toHaveLength(0);
  });


  test('EXP-02: Giỏ hàng xử lý sản phẩm không tồn tại', async ({ page }) => {
    await page.goto('/');

    await page.evaluate(() => {
      localStorage.setItem(
        'stylezone_cart',
        JSON.stringify([
          { productId: 9999, quantity: 1 }
        ])
      );
    });

    await page.goto('/cart.html');

    // Sản phẩm không tồn tại không được hiển thị như một sản phẩm hợp lệ.
    await expect(page.locator('.cart-item')).toHaveCount(0);
    await expect(page.locator('#emptyCart')).toBeVisible();
  });


  test('EXP-03: Giỏ hàng không cho đặt hàng vượt quá tồn kho', async ({ page }) => {
    await page.goto('/');

    await page.evaluate(() => {
      // Sản phẩm ID 1 có tồn kho mặc định là 10.
      localStorage.setItem(
        'stylezone_cart',
        JSON.stringify([
          { productId: 1, quantity: 15 }
        ])
      );
    });

    await page.goto('/cart.html');

    // Kiểm tra website có hiển thị dữ liệu vượt tồn kho hay không.
    const quantity = page.locator('.quantity-value');

    if (await quantity.count() > 0) {
      console.log('Số lượng hiển thị:', await quantity.first().innerText());
    }

    // Tiếp tục thử chuyển sang trang thanh toán.
    await page.locator('#checkoutButton').click();

    await expect(page).toHaveURL(/checkout\.html/);

    // Đơn hàng không hợp lệ phải bị chặn tại bước thanh toán.
    await expect(page.locator('#emptyCheckout')).toBeVisible();
  });


  test('EXP-04: Giỏ hàng xử lý số lượng bằng 0', async ({ page }) => {
    await page.goto('/');

    await page.evaluate(() => {
      localStorage.setItem(
        'stylezone_cart',
        JSON.stringify([
          { productId: 1, quantity: 0 }
        ])
      );
    });

    await page.goto('/cart.html');

    await expect(page.locator('.cart-item')).toHaveCount(0);
    await expect(page.locator('#emptyCart')).toBeVisible();
  });


  // --------------------------------------------------
  // NHÓM 2: KIỂM TRA MÃ GIẢM GIÁ
  // --------------------------------------------------

  test('EXP-05: Mã giảm giá có khoảng trắng ở hai đầu', async ({ page }) => {
    await page.goto('/');

    await page.evaluate(() => {
      localStorage.setItem(
        'stylezone_cart',
        JSON.stringify([
          { productId: 1, quantity: 2 }
        ])
      );
    });

    await page.goto('/cart.html');

    await page.locator('#voucherInput').fill('  STYLE10  ');
    await page.locator('#applyVoucherButton').click();

    // STYLE10 hợp lệ và có thể được chuẩn hóa khoảng trắng.
    await expect(page.locator('#discountRow')).toBeVisible();
  });


  test('EXP-06: Mã giảm giá tại đúng mức đơn hàng tối thiểu', async ({ page }) => {
    await page.goto('/');

    await page.evaluate(() => {
      // 150.000 x 2 = 300.000, cao hơn mức tối thiểu STYLE10.
      localStorage.setItem(
        'stylezone_cart',
        JSON.stringify([
          { productId: 1, quantity: 2 }
        ])
      );
    });

    await page.goto('/cart.html');

    await page.locator('#voucherInput').fill('STYLE10');
    await page.locator('#applyVoucherButton').click();

    await expect(page.locator('#discountRow')).toBeVisible();
  });


  // --------------------------------------------------
  // NHÓM 3: KIỂM TRA DỮ LIỆU ĐƠN HÀNG TRONG ADMIN
  // --------------------------------------------------

  test('EXP-07: Trang quản lý đơn hàng xử lý JSON không hợp lệ', async ({ page }) => {
    await page.goto('/');

    await page.evaluate(() => {
      localStorage.setItem('stylezone_orders', '{invalid-json');
    });

    const errors = [];
    page.on('pageerror', error => errors.push(error.message));

    await page.goto('/admin-orders.html');

    await expect(page.locator('body')).toBeVisible();
    expect(errors).toHaveLength(0);
  });


  
test('EXP-08: Trang quản lý đơn hàng xử lý phần tử null', async ({ page }) => {
  await page.goto('/');

  // Chuẩn bị dữ liệu lỗi
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_orders',
      JSON.stringify([null])
    );
  });

  // Ghi nhận lỗi JavaScript
  let errorMessage = '';

  page.on('pageerror', error => {
    errorMessage = error.message;
  });

  // Mở trang quản lý đơn hàng
  await page.goto('/admin-orders.html');

  // Chờ một chút để lỗi xuất hiện
  await page.waitForTimeout(1000);

  // In lỗi ra Terminal
  console.log('LỖI PHÁT HIỆN:', errorMessage);

  // Giữ trình duyệt mở để chụp ảnh
  await page.pause();

  expect(errorMessage).toBe('');
});

test('EXP-09: Giỏ hàng xử lý số lượng vượt quá tồn kho', async ({ page }) => {
  await page.goto('/');

  // Đưa dữ liệu bất thường vào giỏ hàng
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_cart',
      JSON.stringify([
        { productId: 1, quantity: 15 }
      ])
    );
  });

  // Mở trang giỏ hàng
  await page.goto('/cart.html');

  // Kiểm tra số lượng thực tế
  const quantity = await page.locator('.quantity-value').first().innerText();

  console.log('Số lượng hiển thị:', quantity);
  console.log('Tồn kho:', 10);

  // Tạm dừng trình duyệt để chụp ảnh
  await page.pause();

  // Kiểm tra điều kiện
  expect(Number(quantity)).toBeLessThanOrEqual(10);
});
test('EXP-10: Kiểm tra gửi biểu mẫu đặt hàng nhiều lần', async ({ page }) => {
  await page.goto('/');

  // Chuẩn bị giỏ hàng
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_cart',
      JSON.stringify([{ productId: 1, quantity: 1 }])
    );

    localStorage.removeItem('stylezone_applied_voucher');
    localStorage.removeItem('stylezone_orders');
    localStorage.removeItem('stylezone_last_order');
  });

  await page.goto('/checkout.html');

  // Điền thông tin khách hàng
  await page.locator('#fullName').fill('Nguyen Van A');
  await page.locator('#phone').fill('0912345678');
  await page.locator('#email').fill('test@example.com');
  await page.locator('#address').fill('123 Nguyen Trai, Quan 1');

  // Gửi biểu mẫu nhiều lần liên tiếp
  await page.evaluate(() => {
    const form = document.getElementById('checkoutForm');

    form.dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));

    form.dispatchEvent(new Event('submit', {
      bubbles: true,
      cancelable: true
    }));
  });

  // Đợi xử lý hoàn tất
  await page.waitForTimeout(500);

  // Kiểm tra số đơn hàng được tạo
  const orderCount = await page.evaluate(() => {
    const orders = JSON.parse(
      localStorage.getItem('stylezone_orders') || '[]'
    );

    return orders.length;
  });

  console.log('Số đơn hàng được tạo:', orderCount);

  await page.pause();

  expect(orderCount).toBe(1);
});
test('EXP-12: Kiểm tra voucher hết hạn khi thanh toán', async ({ page }) => {
  // Mở trang chủ
  await page.goto('/');

  // Chuẩn bị giỏ hàng và voucher hết hạn
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_cart',
      JSON.stringify([{ productId: 1, quantity: 2 }])
    );

    localStorage.setItem(
      'stylezone_applied_voucher',
      'EXPIRED20'
    );
  });

  // Mở trang thanh toán
  await page.goto('/checkout.html');

  // Kiểm tra tổng tiền và giảm giá
  const discountRow = page.locator('#checkoutDiscountRow');
  const discount = await discountRow.isHidden();

  const subtotal = await page.locator('#checkoutSubtotal').innerText();
  const total = await page.locator('#checkoutTotal').innerText();

  console.log('Tạm tính:', subtotal);
  console.log('Tổng thanh toán:', total);
  console.log('Dòng giảm giá bị ẩn:', discount);

  // Voucher hết hạn không được áp dụng
  expect(discount).toBe(true);
  expect(total).toBe(subtotal);

  await page.pause();
});
test('EXP-13: Kiểm tra voucher khi giỏ hàng giảm dưới mức tối thiểu', async ({ page }) => {
  await page.goto('/');

  // Chuẩn bị giỏ hàng có giá trị 300.000đ
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_cart',
      JSON.stringify([{ productId: 1, quantity: 2 }])
    );

    localStorage.setItem(
      'stylezone_applied_voucher',
      'STYLE10'
    );
  });

  await page.goto('/checkout.html');

  // Kiểm tra trạng thái ban đầu
  const initialSubtotal = await page.locator('#checkoutSubtotal').innerText();
  const initialDiscount = await page.locator('#checkoutDiscount').innerText();
  const initialTotal = await page.locator('#checkoutTotal').innerText();

  console.log('--- Trước khi thay đổi giỏ hàng ---');
  console.log('Tạm tính:', initialSubtotal);
  console.log('Giảm giá:', initialDiscount);
  console.log('Tổng thanh toán:', initialTotal);

  // Giảm số lượng xuống 1, tương ứng 150.000đ
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_cart',
      JSON.stringify([{ productId: 1, quantity: 1 }])
    );
  });

  // Tải lại trang thanh toán
  await page.reload();

  // Kiểm tra kết quả sau khi thay đổi
  const finalSubtotal = await page.locator('#checkoutSubtotal').innerText();
  const finalTotal = await page.locator('#checkoutTotal').innerText();
  const discountHidden = await page.locator('#checkoutDiscountRow').isHidden();

  console.log('--- Sau khi thay đổi giỏ hàng ---');
  console.log('Tạm tính:', finalSubtotal);
  console.log('Tổng thanh toán:', finalTotal);
  console.log('Dòng giảm giá bị ẩn:', discountHidden);

  await page.pause();

  // STYLE10 yêu cầu giá trị giỏ hàng tối thiểu 200.000đ
  expect(finalSubtotal).toBe('150.000 đ');
  expect(finalTotal).toBe('150.000 đ');
  expect(discountHidden).toBe(true);
});
test('EXP-15: Kiểm tra sản phẩm thiếu thông tin', async ({ page }) => {
  await page.goto('/');

  // Chuẩn bị dữ liệu sản phẩm thiếu thông tin
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_products',
      JSON.stringify([
        {
          id: 1,
          name: '',
          price: 150000,
          stock: 10,
          category: 'Áo'
        }
      ])
    );
  });

  const errors = [];

  page.on('pageerror', error => {
    errors.push(error.message);
  });

  // Mở lại trang chủ
  await page.goto('/');

  await page.waitForTimeout(500);

  console.log('Lỗi JavaScript:', errors);
  console.log(
    'Số sản phẩm hiển thị:',
    await page.locator('.product-card').count()
  );

  await page.pause();

  // Ghi nhận nếu website phát sinh lỗi JavaScript
  expect(errors).toHaveLength(0);
});
test('EXP-16: Kiểm tra sản phẩm có giá trị âm', async ({ page }) => {
  await page.goto('/');

  // Chuẩn bị dữ liệu sản phẩm có giá âm
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_products',
      JSON.stringify([
        {
          id: 1,
          name: 'Áo thun Basic',
          price: -50000,
          stock: 10,
          category: 'Áo',
          image: 'images/ao-thun-basic.jpg'
        }
      ])
    );
  });

  const errors = [];

  page.on('pageerror', error => {
    errors.push(error.message);
  });

  // Tải lại trang chủ
  await page.goto('/');

  await page.waitForTimeout(500);

  // Lấy thông tin sản phẩm đang hiển thị
  const product = page.locator('.product-card').first();
  const productText = await product.innerText();

  console.log('Thông tin sản phẩm:', productText);
  console.log('Lỗi JavaScript:', errors);

  await page.pause();

  // Giá sản phẩm không được hiển thị dưới dạng giá âm
  expect(productText).not.toContain('-50.000');
});
test('EXP-17: Kiểm tra sản phẩm có giá bằng 0', async ({ page }) => {
  await page.goto('/');

  // Chuẩn bị sản phẩm có giá bằng 0
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_products',
      JSON.stringify([
        {
          id: 1,
          name: 'Áo thun Basic',
          price: 0,
          stock: 10,
          category: 'Áo',
          image: 'images/ao-thun-basic.jpg'
        }
      ])
    );

    localStorage.removeItem('stylezone_cart');
  });

  const errors = [];

  page.on('pageerror', error => {
    errors.push(error.message);
  });

  // Tải lại trang chủ
  await page.goto('/');

  const product = page.locator('.product-card').first();

  console.log('Thông tin sản phẩm:');
  console.log(await product.innerText());

  // Thử thêm sản phẩm vào giỏ hàng
  await product.getByRole('button', {
    name: 'Thêm vào giỏ'
  }).click();

  // Kiểm tra dữ liệu giỏ hàng
  const cart = await page.evaluate(() => {
    return JSON.parse(
      localStorage.getItem('stylezone_cart') || '[]'
    );
  });

  console.log('Dữ liệu giỏ hàng:', cart);
  console.log('Lỗi JavaScript:', errors);

  await page.pause();

  expect(errors).toHaveLength(0);
});
test('EXP-18: Kiểm tra sản phẩm có tồn kho âm', async ({ page }) => {
  await page.goto('/');

  // Chuẩn bị sản phẩm có tồn kho âm
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_products',
      JSON.stringify([
        {
          id: 1,
          name: 'Áo thun Basic',
          price: 150000,
          stock: -5,
          category: 'Áo',
          image: 'images/ao-thun-basic.jpg'
        }
      ])
    );

    localStorage.removeItem('stylezone_cart');
  });

  const errors = [];

  page.on('pageerror', error => {
    errors.push(error.message);
  });

  await page.goto('/');

  const product = page.locator('.product-card').first();

  console.log('Thông tin sản phẩm:');
  console.log(await product.innerText());

  // Kiểm tra trạng thái hết hàng
  await expect(product).toContainText('Hết hàng');

  // Kiểm tra không có nút thêm vào giỏ
  await expect(
    product.getByRole('button', { name: 'Thêm vào giỏ' })
  ).toHaveCount(0);

  // Kiểm tra giỏ hàng không có sản phẩm
  const cart = await page.evaluate(() => {
    return JSON.parse(
      localStorage.getItem('stylezone_cart') || '[]'
    );
  });

  console.log('Dữ liệu giỏ hàng:', cart);
  console.log('Lỗi JavaScript:', errors);

  await page.pause();

  expect(cart).toHaveLength(0);
  expect(errors).toHaveLength(0);
});
test('EXP-19: Kiểm tra giỏ hàng chứa sản phẩm trùng ID', async ({ page }) => {
  await page.goto('/');

  // Chuẩn bị hai bản ghi cùng ID sản phẩm
  await page.evaluate(() => {
    localStorage.setItem(
      'stylezone_cart',
      JSON.stringify([
        { productId: 1, quantity: 2 },
        { productId: 1, quantity: 3 }
      ])
    );
  });

  const errors = [];

  page.on('pageerror', error => {
    errors.push(error.message);
  });

  await page.goto('/cart.html');

  // Kiểm tra số dòng sản phẩm
  const productCount = await page.locator('.cart-item').count();

  // Kiểm tra số lượng từng dòng
  const quantities = await page.locator('.quantity-value').allInnerTexts();

  console.log('Số dòng sản phẩm:', productCount);
  console.log('Số lượng từng dòng:', quantities);

  // Kiểm tra tổng số lượng trong giỏ
  const cart = await page.evaluate(() => {
    return JSON.parse(
      localStorage.getItem('stylezone_cart') || '[]'
    );
  });

  const totalQuantity = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  console.log('Tổng số lượng:', totalQuantity);
  console.log('Lỗi JavaScript:', errors);

  await page.pause();

  expect(errors).toHaveLength(0);
});

test("EXP-21 - Giỏ hàng xử lý sản phẩm đã bị xóa khỏi danh sách sản phẩm", async ({ page }) => {
  const errors = [];

  page.on("pageerror", (error) => {
    errors.push(error.message);
  });

  // Chuẩn bị dữ liệu ban đầu
  await page.addInitScript(() => {
    localStorage.setItem(
      "stylezone_products",
      JSON.stringify([
        {
          id: 1,
          name: "Áo thun Basic",
          price: 150000,
          stock: 10,
          category: "Áo",
          image: "images/ao-thun-basic.jpg",
        },
      ])
    );

    localStorage.setItem("stylezone_cart", JSON.stringify([]));
  });

  // Mở trang chủ
  await page.goto("/");

  // Thêm sản phẩm vào giỏ hàng
  await page.getByRole("button", { name: /thêm vào giỏ/i }).first().click();

  // Kiểm tra dữ liệu giỏ hàng sau khi thêm
  let cart = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem("stylezone_cart") || "[]");
  });

  console.log("Giỏ hàng sau khi thêm:", cart);

  // Xóa sản phẩm khỏi danh sách sản phẩm
  // nhưng giữ nguyên dữ liệu trong giỏ hàng
  await page.evaluate(() => {
    localStorage.setItem("stylezone_products", JSON.stringify([]));
  });

  // Mở trang giỏ hàng
  await page.goto("/cart.html");

  // Lấy thông tin hiển thị
  const productRows = await page.locator(".cart-item").count();
  const cartText = await page.locator("body").innerText();

  const totalText = await page
    .locator("#cartTotal")
    .innerText()
    .catch(() => "Không tìm thấy");

  // Lấy dữ liệu giỏ hàng sau khi tải lại
  cart = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem("stylezone_cart") || "[]");
  });

  console.log("Số dòng sản phẩm:", productRows);
  console.log("Nội dung giỏ hàng:", cartText);
  console.log("Tổng tiền:", totalText);
  console.log("Dữ liệu stylezone_cart:", cart);
  console.log("Lỗi JavaScript:", errors);

  // Kiểm tra không phát sinh lỗi JavaScript
  expect(errors).toEqual([]);

  // Tạm dừng để quan sát giao diện
  await page.pause();
});

test("EXP-22 - Giỏ hàng xử lý khi tồn kho giảm sau khi thêm sản phẩm", async ({ page }) => {
  const errors = [];

  page.on("pageerror", (error) => {
    errors.push(error.message);
  });

  // Chuẩn bị dữ liệu ban đầu
  await page.addInitScript(() => {
    localStorage.setItem(
      "stylezone_products",
      JSON.stringify([
        {
          id: 1,
          name: "Áo thun Basic",
          price: 150000,
          stock: 10,
          category: "Áo",
          image: "images/ao-thun-basic.jpg",
        },
      ])
    );

    localStorage.setItem(
      "stylezone_cart",
      JSON.stringify([])
    );
  });

  // Mở trang chủ
  await page.goto("/");

  // Thêm sản phẩm vào giỏ hàng 2 lần
  const addButton = page.getByRole("button", {
    name: /thêm vào giỏ/i,
  }).first();

  await addButton.click();
  await addButton.click();

  // Kiểm tra giỏ hàng sau khi thêm
  let cart = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem("stylezone_cart") || "[]");
  });

  console.log("Giỏ hàng ban đầu:", cart);

  // Giảm tồn kho từ 10 xuống 1
  await page.evaluate(() => {
    const products = JSON.parse(
      localStorage.getItem("stylezone_products") || "[]"
    );

    products[0].stock = 1;

    localStorage.setItem(
      "stylezone_products",
      JSON.stringify(products)
    );
  });

  // Mở lại trang giỏ hàng
  await page.goto("/cart.html");
  console.log("Đã chuyển sang giỏ hàng");
  console.log("Trang đã đóng:", page.isClosed());
  console.log("URL hiện tại:", page.url());
  // Lấy số lượng hiển thị
  const quantityTexts = await page
    .locator(".quantity-value")
    .allTextContents();

  const productRows = await page.locator(".cart-item").count();

  // Lấy tổng tiền
  const totalText = await page
    .locator("#cartTotal")
    .innerText()
    .catch(() => "Không tìm thấy");

  // Lấy dữ liệu sau khi tải lại
  cart = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem("stylezone_cart") || "[]");
  });

  console.log("Số dòng sản phẩm:", productRows);
  console.log("Số lượng hiển thị:", quantityTexts);
  console.log("Tổng tiền:", totalText);
  console.log("Dữ liệu giỏ hàng:", cart);

  // Thử tăng số lượng
  const increaseButton = page
    .locator(".cart-item")
    .first()
    .locator("button")
    .filter({ hasText: "+" });

  if (await increaseButton.count() > 0) {
    await increaseButton.click();
  }

  const cartAfterIncrease = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem("stylezone_cart") || "[]");
  });

  console.log("Giỏ hàng sau khi tăng:", cartAfterIncrease);

  // Thử tiến hành thanh toán
  const checkoutButton = page.getByRole("button", {
    name: /thanh toán|tiến hành đặt hàng/i,
  });

  if (await checkoutButton.count() > 0) {
    await checkoutButton.first().click();
  }

  console.log("URL sau khi thử thanh toán:", page.url());
  console.log("Lỗi JavaScript:", errors);

  expect(errors).toEqual([]);
});

});

test("EXP-23 - Bỏ qua phần tử null trong dữ liệu giỏ hàng", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    localStorage.setItem("stylezone_cart", JSON.stringify([null]));
  });

  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  await page.goto("/cart.html");

  expect(errors).toHaveLength(0);
  await expect(page.locator("#emptyCart")).toBeVisible();
});

test("EXP-24 - Gộp các dòng giỏ hàng trùng sản phẩm", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    localStorage.setItem(
      "stylezone_cart",
      JSON.stringify([
        { productId: 1, quantity: 2 },
        { productId: 1, quantity: 3 }
      ])
    );
  });

  await page.goto("/cart.html");

  await expect(page.locator(".cart-item")).toHaveCount(1);
  await expect(page.locator(".quantity-value")).toHaveText("5");
});

test("EXP-25 - Chặn thanh toán khi số lượng trong giỏ vượt tồn kho", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    localStorage.setItem(
      "stylezone_cart",
      JSON.stringify([{ productId: 1, quantity: 15 }])
    );
  });

  await page.goto("/cart.html");

  await expect(page.locator("#checkoutButton")).toBeDisabled();
});

test("EXP-26 - Không cho bán sản phẩm có giá âm", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    localStorage.setItem(
      "stylezone_products",
      JSON.stringify([
        {
          id: 1,
          name: "Áo thun Basic",
          price: -50000,
          stock: 10,
          category: "Áo",
          image: "images/ao-thun-basic.jpg"
        }
      ])
    );
  });

  await page.goto("/");

  const product = page.locator(".product-card").first();
  await expect(product.locator(".add-cart-button")).toBeDisabled();
});

test("EXP-27 - Trang quản trị xử lý đơn hàng null mà không lỗi", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    localStorage.setItem("stylezone_orders", JSON.stringify([null]));
  });

  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  await page.goto("/admin-orders.html");

  await expect(page.locator("body")).toBeVisible();
  expect(errors).toHaveLength(0);
});

test("EXP-28 - Trang chủ không lỗi khi sản phẩm có giá null", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    localStorage.setItem(
      "stylezone_products",
      JSON.stringify([
        {
          id: 1,
          name: "Áo thun Basic",
          price: null,
          stock: 10,
          category: "Áo"
        }
      ])
    );
  });

  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  await page.reload();

  await expect(page.locator("body")).toBeVisible();
  expect(errors).toHaveLength(0);
});

test("EXP-29 - Tìm kiếm xử lý an toàn sản phẩm thiếu tên", async ({ page }) => {
  await page.goto("/");

  await page.evaluate(() => {
    localStorage.setItem(
      "stylezone_products",
      JSON.stringify([
        {
          id: 1,
          name: null,
          price: 150000,
          stock: 10,
          category: "Áo"
        }
      ])
    );
  });

  await page.reload();

  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  await page.locator("#searchInput").fill("áo");

  expect(errors).toHaveLength(0);
  await expect(page.locator("#resultCount")).toHaveText("0 sản phẩm");
});

test("EXP-30 - Chi tiết đơn hàng không lỗi khi có dòng sản phẩm null", async ({ page }) => {
  const orderId = "SZ-NULL-ITEM";

  await page.goto("/");
  await page.evaluate(id => {
    localStorage.setItem(
      "stylezone_orders",
      JSON.stringify([
        {
          id,
          createdAt: "2026-11-01T00:00:00.000Z",
          status: "PENDING",
          paymentStatus: "UNPAID",
          customer: { fullName: "Khách hàng kiểm thử" },
          items: [null],
          subtotal: 0,
          discount: 0,
          shippingFee: 0,
          total: 0
        }
      ])
    );
  }, orderId);

  const errors = [];
  page.on("pageerror", error => errors.push(error.message));

  await page.goto("/admin-orders.html");
  await page.locator(".order-id-button").click();

  expect(errors).toHaveLength(0);
  await expect(page.locator("#orderDetailSection")).toBeVisible();
});

test("EXP-31 - Không tạo đơn hàng có giá sản phẩm âm", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    localStorage.setItem(
      "stylezone_products",
      JSON.stringify([
        {
          id: 1,
          name: "Áo thun Basic",
          price: -50000,
          stock: 10,
          category: "Áo"
        }
      ])
    );
    localStorage.setItem(
      "stylezone_cart",
      JSON.stringify([{ productId: 1, quantity: 1 }])
    );
  });

  await page.goto("/checkout.html");
  await page.locator("#fullName").fill("Nguyen Van A");
  await page.locator("#phone").fill("0912345678");
  await page.locator("#email").fill("test@example.com");
  await page.locator("#address").fill("123 Nguyen Trai, Quan 1");
  await page.locator("#placeOrderButton").click();

  await expect(page).toHaveURL(/order-success\.html/);

  const order = await page.evaluate(() => {
    return JSON.parse(localStorage.getItem("stylezone_last_order") || "null");
  });

  expect(order.items[0].price).toBeGreaterThanOrEqual(0);
  expect(order.total).toBe(order.subtotal - order.discount);
});

test("EXP-32 - Không báo thất bại sau khi trạng thái đơn đã được lưu", async ({ page }) => {
  const orderId = "SZ-STATUS-TEST";

  await page.goto("/");
  await page.evaluate(id => {
    localStorage.setItem(
      "stylezone_orders",
      JSON.stringify([
        {
          id,
          createdAt: "2026-11-01T00:00:00.000Z",
          status: "PENDING",
          paymentStatus: "UNPAID",
          customer: { fullName: "Khách hàng kiểm thử" },
          items: [],
          subtotal: 0,
          discount: 0,
          shippingFee: 0,
          total: 0
        }
      ])
    );
    localStorage.setItem("stylezone_last_order", "{invalid-json");
  }, orderId);

  await page.goto("/admin-orders.html");
  await page.getByRole("combobox", {
    name: `Trạng thái đơn hàng ${orderId}`
  }).selectOption("CONFIRMED");

  await expect(page.locator("#adminMessage"))
    .toContainText("Đã cập nhật đơn");
});
