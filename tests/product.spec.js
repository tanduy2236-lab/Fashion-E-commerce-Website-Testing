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
// Chuẩn bị dữ liệu mặc định trước mỗi test
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem("stylezone_products");
    localStorage.removeItem("stylezone_cart");
  });

  await page.goto("/");
});

const productCards = "#productList .product-card";

// TC01 - Hiển thị danh sách sản phẩm
test("TC01 - Hiển thị đủ 8 sản phẩm và giá chính xác", async ({ page }) => {
  await expect(page.locator(productCards)).toHaveCount(8);

  await expect(page.locator("#resultCount")).toHaveText("8 sản phẩm");

  const firstProduct = page.locator(productCards).filter({
    hasText: "Áo thun Basic"
  });

  await expect(firstProduct).toHaveCount(1);
  await expect(firstProduct.locator(".product-price"))
    .toHaveText(/150\.000.*đ/);

  const secondProduct = page.locator(productCards).filter({
    hasText: "Quần jean xanh"
  });

  await expect(secondProduct.locator(".product-price"))
    .toHaveText(/320\.000.*đ/);
});

// TC02 - Tìm kiếm Áo thun Basic
test("TC02 - Tìm kiếm Áo thun Basic", async ({ page }) => {
  await page.locator("#searchInput").fill("Áo thun Basic");

  await expect(page.locator(productCards)).toHaveCount(1);

  await expect(page.locator(productCards).first())
    .toContainText("Áo thun Basic");
});

// TC03 - Tìm kiếm sản phẩm không tồn tại
test("TC03 - Tìm kiếm XYZ123", async ({ page }) => {
  await page.locator("#searchInput").fill("XYZ123");

  await expect(page.locator(productCards)).toHaveCount(0);

  await expect(page.locator("#message"))
    .toHaveText("Không tìm thấy sản phẩm phù hợp.");

  await expect(page.locator("#resultCount"))
    .toHaveText("0 sản phẩm");
});

// TC04 - Lọc danh mục Áo
test("TC04 - Lọc sản phẩm thuộc danh mục Áo", async ({ page }) => {
  await page.locator("#categoryFilter").selectOption("Áo");

  await expect(page.locator(productCards)).toHaveCount(2);

  const categories = await page.locator(".product-category").allTextContents();

  expect(categories.every(category => category === "Áo")).toBeTruthy();
});

// TC05 - Lọc giá từ 200000 đến 400000
test("TC05 - Lọc sản phẩm theo khoảng giá", async ({ page }) => {
  await page.locator("#minPrice").fill("200000");
  await page.locator("#maxPrice").fill("400000");

  await expect(page.locator(productCards)).toHaveCount(4);

  const expectedProducts = [
    "Áo sơ mi trắng",
    "Váy hoa",
    "Quần jean xanh",
    "Váy công sở"
  ];

  const actualProducts = await page.locator(".product-name").allTextContents();

  expect(actualProducts.sort()).toEqual(expectedProducts.sort());
});

// TC06 - Nhập khoảng giá không hợp lệ
test("TC06 - Giá thấp nhất lớn hơn giá cao nhất", async ({ page }) => {
  await page.locator("#minPrice").fill("500000");
  await page.locator("#maxPrice").fill("100000");

  await expect(page.locator("#message"))
    .toHaveText("Giá thấp nhất không được lớn hơn giá cao nhất.");

  await expect(page.locator(productCards)).toHaveCount(0);
});

// TC07 - Nhập giá thấp nhất âm
test("TC07 - Nhập giá thấp nhất là số âm", async ({ page }) => {
  await page.locator("#minPrice").fill("-100000");

  await expect(page.locator("#message"))
    .toHaveText("Giá phải là số không âm.");

  await expect(page.locator(productCards)).toHaveCount(0);
});

// TC08 - Sắp xếp giá tăng dần
test("TC08 - Sắp xếp sản phẩm theo giá tăng dần", async ({ page }) => {
  await page.locator("#sortFilter").selectOption("asc");

  const actualProducts = await page.locator(".product-name").allTextContents();

  const expectedProducts = [
    "Áo thun Basic",
    "Quần short kaki",
    "Áo sơ mi trắng",
    "Váy hoa",
    "Quần jean xanh",
    "Váy công sở",
    "Áo khoác Denim",
    "Áo khoác gió"
  ];

  expect(actualProducts).toEqual(expectedProducts);
});

// TC09 - Xóa bộ lọc
test("TC09 - Xóa bộ lọc và hiển thị lại 8 sản phẩm", async ({ page }) => {
  // Thực hiện một số bộ lọc
  await page.locator("#searchInput").fill("Áo thun Basic");
  await page.locator("#categoryFilter").selectOption("Áo");
  await page.locator("#minPrice").fill("100000");
  await page.locator("#maxPrice").fill("300000");
  await page.locator("#sortFilter").selectOption("asc");

  // Nhấn nút Xóa bộ lọc
  await page.locator("#resetButton").click();

  // Kiểm tra các trường đã trở về mặc định
  await expect(page.locator("#searchInput")).toHaveValue("");
  await expect(page.locator("#categoryFilter")).toHaveValue("all");
  await expect(page.locator("#minPrice")).toHaveValue("");
  await expect(page.locator("#maxPrice")).toHaveValue("");
  await expect(page.locator("#sortFilter")).toHaveValue("default");

  // Kiểm tra danh sách sản phẩm
  await expect(page.locator(productCards)).toHaveCount(8);
  await expect(page.locator("#resultCount")).toHaveText("8 sản phẩm");
});