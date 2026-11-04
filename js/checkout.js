
const CART_KEY = "stylezone_cart";
const APPLIED_VOUCHER_KEY = "stylezone_applied_voucher";
const ORDERS_KEY = "stylezone_orders";
const LAST_ORDER_KEY = "stylezone_last_order";

const checkoutForm = document.getElementById("checkoutForm");
const checkoutContent = document.getElementById("checkoutContent");
const emptyCheckout = document.getElementById("emptyCheckout");
const checkoutMessage = document.getElementById("checkoutMessage");
const placeOrderButton = document.getElementById("placeOrderButton");

const checkoutItems = document.getElementById("checkoutItems");
const checkoutQuantity = document.getElementById("checkoutQuantity");
const checkoutSubtotal = document.getElementById("checkoutSubtotal");
const checkoutDiscountRow = document.getElementById("checkoutDiscountRow");
const checkoutDiscount = document.getElementById("checkoutDiscount");
const checkoutTotal = document.getElementById("checkoutTotal");

const products = getProducts();

const VOUCHERS = [
  {
    code: "STYLE10",
    type: "percent",
    value: 10,
    minSubtotal: 200000,
    expiresAt: "2027-12-31"
  },
  {
    code: "FREESHIP50",
    type: "fixed",
    value: 50000,
    minSubtotal: 500000,
    expiresAt: "2027-12-31"
  },
  {
    code: "EXPIRED20",
    type: "percent",
    value: 20,
    minSubtotal: 100000,
    expiresAt: "2025-12-31"
  }
];

function formatPrice(price) {
  return price.toLocaleString("vi-VN") + " đ";
}

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function getToday() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0")
  ].join("-");
}

function calculateOrder() {
  const cart = getCart();
  let quantity = 0;
  let subtotal = 0;
  const items = [];

  for (const cartItem of cart) {
    const product = products.find(
      item => item.id === cartItem.productId
    );

    if (
      !product ||
      !Number.isInteger(cartItem.quantity) ||
      cartItem.quantity < 1
    ) {
      return {
        valid: false,
        message: "Giỏ hàng có dữ liệu không hợp lệ. Vui lòng kiểm tra lại."
      };
    }

    if (cartItem.quantity > product.stock) {
      return {
        valid: false,
        message: `Sản phẩm "${product.name}" không đủ số lượng trong kho.`
      };
    }

    quantity += cartItem.quantity;
    subtotal += product.price * cartItem.quantity;

    items.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: cartItem.quantity,
      lineTotal: product.price * cartItem.quantity
    });
  }

  if (items.length === 0) {
    return {
      valid: false,
      message: "Giỏ hàng đang trống. Vui lòng chọn sản phẩm trước."
    };
  }

  let discount = 0;
  let voucherCode = null;
  const savedCode = localStorage.getItem(APPLIED_VOUCHER_KEY);

  if (savedCode) {
    const voucher = VOUCHERS.find(
      item => item.code === savedCode
    );

    if (
      voucher &&
      getToday() <= voucher.expiresAt &&
      subtotal >= voucher.minSubtotal
    ) {
      voucherCode = voucher.code;

      if (voucher.type === "percent") {
        discount = Math.round(subtotal * voucher.value / 100);
      } else {
        discount = voucher.value;
      }

      discount = Math.min(discount, subtotal);
    }
  }

  return {
    valid: true,
    items,
    quantity,
    subtotal,
    discount,
    total: Math.max(0, subtotal - discount),
    voucherCode
  };
}

function renderOrderSummary() {
  const order = calculateOrder();

  checkoutItems.replaceChildren();

  if (!order.valid) {
    checkoutContent.hidden = true;
    emptyCheckout.hidden = false;
    checkoutMessage.textContent = order.message;
    return;
  }

  checkoutContent.hidden = false;
  emptyCheckout.hidden = true;
  checkoutMessage.textContent = "";

  order.items.forEach(item => {
    const row = document.createElement("div");
    row.className = "checkout-item";

    const name = document.createElement("div");
    name.className = "checkout-item-name";
    name.textContent = item.name;

    const detail = document.createElement("small");
    detail.textContent =
      `${formatPrice(item.price)} × ${item.quantity}`;

    name.appendChild(detail);

    const price = document.createElement("div");
    price.className = "checkout-item-price";
    price.textContent = formatPrice(item.lineTotal);

    row.append(name, price);
    checkoutItems.appendChild(row);
  });

  checkoutQuantity.textContent = order.quantity;
  checkoutSubtotal.textContent = formatPrice(order.subtotal);

  checkoutDiscountRow.hidden = order.discount <= 0;
  checkoutDiscount.textContent = "-" + formatPrice(order.discount);
  checkoutTotal.textContent = formatPrice(order.total);
}

function clearErrors() {
  document.querySelectorAll(".field-error").forEach(element => {
    element.textContent = "";
  });

  document.querySelectorAll("#checkoutForm input, #checkoutForm textarea")
    .forEach(element => {
      element.removeAttribute("aria-invalid");
    });
}

function showFieldError(fieldId, message) {
  const errorElement = document.getElementById(`${fieldId}Error`);
  const field = document.getElementById(fieldId);

  if (errorElement) {
    errorElement.textContent = message;
  }

  if (field) {
    field.setAttribute("aria-invalid", "true");
  }
}

function validateForm() {
  clearErrors();

  let valid = true;

  const fullName = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();

  if (fullName.length < 2) {
    showFieldError("fullName", "Họ tên phải có ít nhất 2 ký tự.");
    valid = false;
  }

  // Chấp nhận số điện thoại Việt Nam dạng 0xxxxxxxxx hoặc +84xxxxxxxxx
  const phonePattern = /^(0\d{9}|\+84\d{9})$/;

  if (!phonePattern.test(phone)) {
    showFieldError(
      "phone",
      "Số điện thoại không hợp lệ. Ví dụ: 0912345678."
    );
    valid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailPattern.test(email)) {
    showFieldError("email", "Vui lòng nhập email hợp lệ.");
    valid = false;
  }

  if (address.length < 8) {
    showFieldError(
      "address",
      "Địa chỉ phải có ít nhất 8 ký tự."
    );
    valid = false;
  }

  return valid;
}

function getOrders() {
  try {
    const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    return Array.isArray(orders) ? orders : [];
  } catch {
    return [];
  }
}

function createOrderId() {
  const time = Date.now().toString().slice(-8);
  const random = Math.floor(1000 + Math.random() * 9000);

  return `SZ-${time}-${random}`;
}

checkoutForm.addEventListener("submit", event => {
  event.preventDefault();

  if (!validateForm()) {
    checkoutMessage.textContent =
      "Vui lòng kiểm tra và sửa các thông tin chưa hợp lệ.";
    return;
  }

  const order = calculateOrder();

  if (!order.valid) {
    checkoutMessage.textContent = order.message;
    renderOrderSummary();
    return;
  }

  const fullName = document.getElementById("fullName").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();
  const note = document.getElementById("note").value.trim();

  const paymentMethod = document.querySelector(
    'input[name="paymentMethod"]:checked'
  ).value;

  const newOrder = {
    id: createOrderId(),
    createdAt: new Date().toISOString(),
    status: "PENDING",
    paymentStatus: "UNPAID",
    customer: {
      fullName,
      phone,
      email,
      address,
      note
    },
    paymentMethod,
    items: order.items,
    quantity: order.quantity,
    subtotal: order.subtotal,
    voucherCode: order.voucherCode,
    discount: order.discount,
    shippingFee: 0,
    total: order.total
  };

  // Lưu đơn trước; chỉ xóa giỏ nếu lưu thành công
  try {
    const orders = getOrders();
    orders.push(newOrder);

    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
    localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(newOrder));

    localStorage.removeItem(CART_KEY);
    localStorage.removeItem(APPLIED_VOUCHER_KEY);

    window.location.href = "order-success.html";
  } catch (error) {
    console.error("Không thể lưu đơn hàng:", error);

    checkoutMessage.textContent =
      "Không thể lưu đơn hàng trên trình duyệt. Vui lòng thử lại.";

    placeOrderButton.disabled = false;
  }
});

renderOrderSummary();
