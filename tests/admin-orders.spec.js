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
const ORDERS_KEY = "stylezone_orders";

const sampleOrders = [
  {
    id: "SZ-10000001-1234",
    createdAt: "2026-10-28T08:00:00.000Z",
    status: "PENDING",
    paymentStatus: "UNPAID",
    customer: {
      fullName: "Nguyen Van An",
      phone: "0912345678",
      email: "an@example.com",
      address: "123 Nguyen Trai, Quan 1",
      note: "Giao giờ hành chính"
    },
    paymentMethod: "COD",
    items: [
      {
        productId: 5,
        name: "Áo sơ mi trắng",
        price: 250000,
        quantity: 2,
        lineTotal: 500000
      }
    ],
    quantity: 2,
    subtotal: 500000,
    voucherCode: "STYLE10",
    discount: 50000,
    shippingFee: 0,
    total: 450000
  },
  {
    id: "SZ-10000002-5678",
    createdAt: "2026-10-29T09:00:00.000Z",
    status: "CONFIRMED",
    paymentStatus: "UNPAID",
    customer: {
      fullName: "Tran Thi Binh",
      phone: "0987654321",
      email: "binh@example.com",
      address: "456 Le Loi, Quan 3",
      note: ""
    },
    paymentMethod: "BANK_TRANSFER",
    items: [
      {
        productId: 1,
        name: "Áo thun Basic",
        price: 150000,
        quantity: 1,
        lineTotal: 150000
      }
    ],
    quantity: 1,
    subtotal: 150000,
    voucherCode: null,
    discount: 0,
    shippingFee: 0,
    total: 150000
  },
  {
    id: "SZ-10000003-9012",
    createdAt: "2026-10-30T10:00:00.000Z",
    status: "SHIPPING",
    paymentStatus: "UNPAID",
    customer: {
      fullName: "Le Van Cuong",
      phone: "0909123456",
      email: "cuong@example.com",
      address: "789 Vo Van Tan, Quan 5",
      note: ""
    },
    paymentMethod: "COD",
    items: [
      {
        productId: 2,
        name: "Quần jean xanh",
        price: 320000,
        quantity: 1,
        lineTotal: 320000
      }
    ],
    quantity: 1,
    subtotal: 320000,
    voucherCode: null,
    discount: 0,
    shippingFee: 0,
    total: 320000
  },
  {
    id: "SZ-10000004-3456",
    createdAt: "2026-10-31T11:00:00.000Z",
    status: "COMPLETED",
    paymentStatus: "UNPAID",
    customer: {
      fullName: "Pham Thi Dung",
      phone: "0933123456",
      email: "dung@example.com",
      address: "10 Hai Ba Trung, Quan 1",
      note: ""
    },
    paymentMethod: "COD",
    items: [
      {
        productId: 4,
        name: "Váy hoa",
        price: 280000,
        quantity: 1,
        lineTotal: 280000
      }
    ],
    quantity: 1,
    subtotal: 280000,
    voucherCode: null,
    discount: 0,
    shippingFee: 0,
    total: 280000
  }
];

// Chuẩn bị dữ liệu đơn hàng trước mỗi bài kiểm thử
async function setupAdminOrders(page, orders = sampleOrders) {
  await page.goto("/admin-orders.html");

  await page.evaluate(
    ({ key, data }) => {
      localStorage.setItem(key, JSON.stringify(data));
    },
    {
      key: ORDERS_KEY,
      data: orders
    }
  );

  await page.reload();
}

// Lấy dữ liệu đơn hàng từ localStorage
async function getOrdersFromStorage(page) {
  return page.evaluate((key) => {
    return JSON.parse(localStorage.getItem(key) || "[]");
  }, ORDERS_KEY);
}

// Tìm trạng thái của một đơn hàng
function getStatusSelect(page, orderId) {
  return page.getByRole("combobox", {
    name: `Trạng thái đơn hàng ${orderId}`
  });
}

test.describe("Kiểm thử chức năng quản lý đơn hàng - Admin", () => {

  // ADM-01: Xem danh sách đơn hàng
  test("ADM-01 - Hiển thị danh sách đơn hàng", async ({ page }) => {
    await setupAdminOrders(page);

    await expect(page.locator("#orderTableBody tr")).toHaveCount(4);

    await expect(page.locator("#totalOrders")).toHaveText("4");

    await expect(
      page.locator("#orderTableBody")
    ).toContainText("SZ-10000001-1234");

    await expect(
      page.locator("#orderTableBody")
    ).toContainText("Nguyen Van An");
  });

  // ADM-02: Tìm bằng mã đơn hàng
  test("ADM-02 - Tìm kiếm theo mã đơn hàng", async ({ page }) => {
    await setupAdminOrders(page);

    await page.locator("#orderSearch").fill("SZ-10000001");

    await expect(page.locator("#orderTableBody tr")).toHaveCount(1);

    await expect(page.locator("#orderTableBody"))
      .toContainText("SZ-10000001-1234");

    await expect(page.locator("#orderTableBody"))
      .not.toContainText("SZ-10000002-5678");
  });

  // ADM-03: Tìm bằng tên người nhận
  test("ADM-03 - Tìm kiếm theo tên người nhận", async ({ page }) => {
    await setupAdminOrders(page);

    await page.locator("#orderSearch").fill("Tran Thi Binh");

    await expect(page.locator("#orderTableBody tr")).toHaveCount(1);

    await expect(page.locator("#orderTableBody"))
      .toContainText("SZ-10000002-5678");

    await expect(page.locator("#orderTableBody"))
      .not.toContainText("Nguyen Van An");
  });

  // ADM-04: Tìm bằng số điện thoại
  test("ADM-04 - Tìm kiếm theo số điện thoại", async ({ page }) => {
    await setupAdminOrders(page);

    await page.locator("#orderSearch").fill("0909123456");

    await expect(page.locator("#orderTableBody tr")).toHaveCount(1);

    await expect(page.locator("#orderTableBody"))
      .toContainText("Le Van Cuong");

    await expect(page.locator("#orderTableBody"))
      .toContainText("SZ-10000003-9012");
  });

  // ADM-05: Lọc đơn chờ xác nhận
  test("ADM-05 - Lọc đơn hàng chờ xác nhận", async ({ page }) => {
    await setupAdminOrders(page);

    await page.locator("#statusFilter").selectOption("PENDING");

    await expect(page.locator("#orderTableBody tr")).toHaveCount(1);

    await expect(page.locator("#orderTableBody"))
      .toContainText("SZ-10000001-1234");

    await expect(page.locator("#orderTableBody"))
      .not.toContainText("SZ-10000002-5678");

    await expect(page.locator("#orderResultCount"))
      .toHaveText("1 / 4 đơn hàng");
  });

  // ADM-06: Xem chi tiết đơn hàng
  test("ADM-06 - Xem chi tiết đơn hàng", async ({ page }) => {
    await setupAdminOrders(page);

    await page.getByRole("button", {
      name: "SZ-10000001-1234"
    }).click();

    await expect(page.locator("#orderDetailSection"))
      .toBeVisible();

    await expect(page.locator("#detailOrderId"))
      .toHaveText("SZ-10000001-1234");

    const detail = page.locator("#orderDetailContent");

    await expect(detail).toContainText("Nguyen Van An");
    await expect(detail).toContainText("0912345678");
    await expect(detail).toContainText("an@example.com");
    await expect(detail).toContainText("123 Nguyen Trai, Quan 1");

    await expect(detail).toContainText("Áo sơ mi trắng");
    await expect(detail).toContainText("250.000");
    await expect(detail).toContainText("STYLE10");

    await expect(detail).toContainText("500.000");
    await expect(detail).toContainText("50.000");
    await expect(detail).toContainText("450.000");
  });

  // ADM-07: Xác nhận đơn hàng
  test("ADM-07 - Chuyển đơn từ PENDING sang CONFIRMED", async ({ page }) => {
    await setupAdminOrders(page);

    const orderId = "SZ-10000001-1234";
    const statusSelect = getStatusSelect(page, orderId);

    await expect(statusSelect).toHaveValue("PENDING");

    await statusSelect.selectOption("CONFIRMED");

    await expect(getStatusSelect(page, orderId))
      .toHaveValue("CONFIRMED");

    const orders = await getOrdersFromStorage(page);
    const order = orders.find(item => item.id === orderId);

    expect(order.status).toBe("CONFIRMED");
    expect(order.updatedAt).toBeTruthy();
  });

  // ADM-08: Chuyển sang đang giao
  test("ADM-08 - Chuyển đơn từ CONFIRMED sang SHIPPING", async ({ page }) => {
    await setupAdminOrders(page);

    const orderId = "SZ-10000002-5678";
    const statusSelect = getStatusSelect(page, orderId);

    await expect(statusSelect).toHaveValue("CONFIRMED");

    await statusSelect.selectOption("SHIPPING");

    await expect(getStatusSelect(page, orderId))
      .toHaveValue("SHIPPING");

    const orders = await getOrdersFromStorage(page);
    const order = orders.find(item => item.id === orderId);

    expect(order.status).toBe("SHIPPING");
  });

  // ADM-09: Hoàn tất giao hàng
  test("ADM-09 - Chuyển đơn từ SHIPPING sang COMPLETED", async ({ page }) => {
    await setupAdminOrders(page);

    const orderId = "SZ-10000003-9012";
    const statusSelect = getStatusSelect(page, orderId);

    await expect(statusSelect).toHaveValue("SHIPPING");

    await statusSelect.selectOption("COMPLETED");

    await expect(getStatusSelect(page, orderId))
      .toHaveValue("COMPLETED");

    const orders = await getOrdersFromStorage(page);
    const order = orders.find(item => item.id === orderId);

    expect(order.status).toBe("COMPLETED");
  });

  // ADM-10: Hủy đơn đang chờ xác nhận
  test("ADM-10 - Hủy đơn hàng đang chờ xác nhận", async ({ page }) => {
    await setupAdminOrders(page);

    const orderId = "SZ-10000001-1234";
    const statusSelect = getStatusSelect(page, orderId);

    await statusSelect.selectOption("CANCELLED");

    await expect(getStatusSelect(page, orderId))
      .toHaveValue("CANCELLED");

    const orders = await getOrdersFromStorage(page);
    const order = orders.find(item => item.id === orderId);

    expect(order.status).toBe("CANCELLED");
  });

  // ADM-11: Không sửa đơn đã hoàn tất
  test("ADM-11 - Không cho phép sửa trạng thái đơn đã hoàn tất", async ({ page }) => {
    await setupAdminOrders(page);

    const orderId = "SZ-10000004-3456";
    const statusSelect = getStatusSelect(page, orderId);

    await expect(statusSelect).toHaveValue("COMPLETED");
    await expect(statusSelect).toBeDisabled();

    const orders = await getOrdersFromStorage(page);
    const order = orders.find(item => item.id === orderId);

    expect(order.status).toBe("COMPLETED");
  });

  // ADM-12: Tải lại trang quản trị
  test("ADM-12 - Trạng thái đơn hàng vẫn được lưu sau khi tải lại trang", async ({ page }) => {
    await setupAdminOrders(page);

    const orderId = "SZ-10000001-1234";

    await getStatusSelect(page, orderId)
      .selectOption("CONFIRMED");

    await page.reload();

    await expect(getStatusSelect(page, orderId))
      .toHaveValue("CONFIRMED");

    const orders = await getOrdersFromStorage(page);
    const order = orders.find(item => item.id === orderId);

    expect(order.status).toBe("CONFIRMED");
  });

  // ADM-13: Tìm kiếm không có kết quả
  test("ADM-13 - Hiển thị thông báo khi không tìm thấy đơn hàng", async ({ page }) => {
    await setupAdminOrders(page);

    await page.locator("#orderSearch").fill("DONHANG_KHONG_TON_TAI");

    await expect(page.locator("#orderTableBody tr"))
      .toHaveCount(1);

    await expect(page.locator("#orderTableBody"))
      .toContainText("Không tìm thấy đơn hàng phù hợp.");

    await expect(page.locator("#orderResultCount"))
      .toHaveText("0 / 4 đơn hàng");
  });

  // ADM-14: Mở trang khi chưa có đơn hàng
  test("ADM-14 - Hiển thị trạng thái chưa có đơn hàng", async ({ page }) => {
    await setupAdminOrders(page, []);

    await expect(page.locator("#emptyOrders"))
      .toBeVisible();

    await expect(page.locator("#emptyOrders"))
      .toContainText("Chưa có đơn hàng");

    await expect(page.locator("#orderTableBody tr"))
      .toHaveCount(0);

    await expect(page.locator("#totalOrders"))
      .toHaveText("0");

    await expect(page.locator("#orderResultCount"))
      .toHaveText("0 / 0 đơn hàng");
  });

});