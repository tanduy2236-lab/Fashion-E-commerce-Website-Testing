
const CART_KEY = "stylezone_cart";
const APPLIED_VOUCHER_KEY = "stylezone_applied_voucher";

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

const cartItemsContainer = document.getElementById("cartItems");
const cartContent = document.getElementById("cartContent");
const emptyCart = document.getElementById("emptyCart");
const cartMessage = document.getElementById("cartMessage");
const cartCount = document.getElementById("cartCount");

const summaryQuantity = document.getElementById("summaryQuantity");
const subtotalElement = document.getElementById("subtotal");
const totalElement = document.getElementById("total");
const checkoutButton = document.getElementById("checkoutButton");

const voucherInput = document.getElementById("voucherInput");
const applyVoucherButton = document.getElementById("applyVoucherButton");
const removeVoucherButton = document.getElementById("removeVoucherButton");
const voucherMessage = document.getElementById("voucherMessage");
const discountRow = document.getElementById("discountRow");
const discountAmount = document.getElementById("discountAmount");

const products = getProducts();

function formatPrice(price) {
  return price.toLocaleString("vi-VN") + " đ";
}

function getCart() {
  try {
    const data = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Không đọc được giỏ hàng:", error);
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function getToday() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function isVoucherExpired(voucher) {
  return getToday() > voucher.expiresAt;
}

function findVoucher(code) {
  const normalizedCode = code.trim().toUpperCase();

  return VOUCHERS.find(
    voucher => voucher.code === normalizedCode
  );
}
function calculateDiscount(voucher, subtotal) {
  if (!voucher || subtotal < voucher.minSubtotal) {
    return 0;
  }

  let discount = 0;

  if (voucher.type === "percent") {
    discount = Math.round(subtotal * voucher.value / 100);
  } else if (voucher.type === "fixed") {
    discount = voucher.value;
  }

  return Math.min(discount, subtotal);
}

function updateCartCount(cart) {
  const count = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  cartCount.textContent = count;
}

function showVoucherMessage(message, type = "") {
  voucherMessage.textContent = message;
  voucherMessage.className = "voucher-message";

  if (type) {
    voucherMessage.classList.add(type);
  }
}

function renderVoucherSummary(subtotal) {
  const appliedCode = localStorage.getItem(APPLIED_VOUCHER_KEY);
  const voucher = appliedCode ? findVoucher(appliedCode) : null;

  let discount = 0;

  discountRow.hidden = true;
  removeVoucherButton.hidden = true;

  if (!voucher) {
    if (appliedCode) {
      localStorage.removeItem(APPLIED_VOUCHER_KEY);
      showVoucherMessage("Mã giảm giá không còn hợp lệ.", "error");
    } else {
      showVoucherMessage("");
    }

    discountAmount.textContent = formatPrice(0);
    totalElement.textContent = formatPrice(subtotal);
    return;
  }

  if (isVoucherExpired(voucher)) {
    localStorage.removeItem(APPLIED_VOUCHER_KEY);
    voucherInput.value = "";
    showVoucherMessage(
      `Mã ${voucher.code} đã hết hạn.`,
      "error"
    );

    discountAmount.textContent = formatPrice(0);
    totalElement.textContent = formatPrice(subtotal);
    return;
  }

  discountRow.hidden = false;
  removeVoucherButton.hidden = false;
  voucherInput.value = voucher.code;

  if (subtotal < voucher.minSubtotal) {
    showVoucherMessage(
      `Đơn hàng cần đạt ${formatPrice(voucher.minSubtotal)} để sử dụng mã này.`,
      "error"
    );
  } else {
    discount = calculateDiscount(voucher, subtotal);
    showVoucherMessage(
      `Đã áp dụng mã ${voucher.code}.`,
      "success"
    );
  }

  discountAmount.textContent = "-" + formatPrice(discount);
  totalElement.textContent = formatPrice(
    Math.max(0, subtotal - discount)
  );
}

function applyVoucher() {
  const code = voucherInput.value.trim();

  if (!code) {
    showVoucherMessage("Vui lòng nhập mã giảm giá.", "error");
    return;
  }

  const voucher = findVoucher(code);

  if (!voucher) {
    showVoucherMessage(
      "Mã giảm giá không tồn tại.",
      "error"
    );
    return;
  }

  if (isVoucherExpired(voucher)) {
    showVoucherMessage(
      `Mã ${voucher.code} đã hết hạn.`,
      "error"
    );
    return;
  }

  const cart = getCart();

  const subtotal = cart.reduce((total, item) => {
    const product = products.find(
      product => product.id === item.productId
    );

    return product
      ? total + product.price * item.quantity
      : total;
  }, 0);

  if (subtotal < voucher.minSubtotal) {
    showVoucherMessage(
      `Đơn hàng tối thiểu ${formatPrice(voucher.minSubtotal)} để dùng mã ${voucher.code}.`,
      "error"
    );
    return;
  }

  localStorage.setItem(APPLIED_VOUCHER_KEY, voucher.code);

  renderCart();

  showVoucherMessage(
    `Áp dụng mã ${voucher.code} thành công!`,
    "success"
  );
}

function removeVoucher() {
  localStorage.removeItem(APPLIED_VOUCHER_KEY);
  voucherInput.value = "";

  renderCart();

  showVoucherMessage(
    "Đã xóa mã giảm giá.",
    "success"
  );
}

function renderCart() {
  const cart = getCart();
  const validCart = cart.filter(item => {
    const product = products.find(
      product => product.id === item.productId
    );

    return (
      product &&
      Number.isInteger(item.quantity) &&
      item.quantity > 0
    );
  });

  if (validCart.length !== cart.length) {
    saveCart(validCart);
  }

  cartItemsContainer.replaceChildren();
  cartMessage.textContent = "";
  updateCartCount(validCart);

  if (validCart.length === 0) {
    cartContent.hidden = true;
    emptyCart.hidden = false;

    summaryQuantity.textContent = "0";
    subtotalElement.textContent = formatPrice(0);

    renderVoucherSummary(0);
    return;
  }

  cartContent.hidden = false;
  emptyCart.hidden = true;

  let totalQuantity = 0;
  let subtotal = 0;

  validCart.forEach(item => {
    const product = products.find(
      product => product.id === item.productId
    );

    if (!product) return;

    const itemTotal = product.price * item.quantity;

    totalQuantity += item.quantity;
    subtotal += itemTotal;

    const card = document.createElement("article");
    card.className = "cart-item";

    
    const visual = document.createElement("div");
    visual.className = "cart-item-visual";

    if (product.image) {
      const image = document.createElement("img");

      image.src = product.image;
      image.alt = product.name;
      image.loading = "lazy";

      image.addEventListener("error", () => {
        visual.replaceChildren();
        visual.textContent = product.symbol || "empty";
        visual.classList.add("image-fallback");
      }, { once: true });

      visual.appendChild(image);
    } else {
      visual.textContent = product.symbol || "empty";
      visual.classList.add("image-fallback");
    }


    const info = document.createElement("div");
    info.className = "cart-item-info";

    const name = document.createElement("h3");
    name.textContent = product.name;

    const category = document.createElement("p");
    category.className = "cart-item-category";
    category.textContent = product.category;

    const price = document.createElement("p");
    price.className = "cart-item-price";
    price.textContent = formatPrice(product.price);

    const quantityControl = document.createElement("div");
    quantityControl.className = "quantity-control";

    const decreaseButton = document.createElement("button");
    decreaseButton.type = "button";
    decreaseButton.textContent = "−";
    decreaseButton.setAttribute(
      "aria-label",
      `Giảm số lượng ${product.name}`
    );
    decreaseButton.disabled = item.quantity <= 1;
    decreaseButton.addEventListener("click", () => {
      changeQuantity(product.id, -1);
    });

    const quantityValue = document.createElement("span");
    quantityValue.className = "quantity-value";
    quantityValue.textContent = item.quantity;

    const increaseButton = document.createElement("button");
    increaseButton.type = "button";
    increaseButton.textContent = "+";
    increaseButton.setAttribute(
      "aria-label",
      `Tăng số lượng ${product.name}`
    );
    increaseButton.disabled = item.quantity >= product.stock;
    increaseButton.addEventListener("click", () => {
      changeQuantity(product.id, 1);
    });

    quantityControl.append(
      decreaseButton,
      quantityValue,
      increaseButton
    );

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-button";
    removeButton.textContent = "Xóa sản phẩm";
    removeButton.addEventListener("click", () => {
      removeFromCart(product.id);
    });

    info.append(
      name,
      category,
      price,
      quantityControl,
      removeButton
    );

    const itemTotalElement = document.createElement("div");
    itemTotalElement.className = "cart-item-total";
    itemTotalElement.textContent = formatPrice(itemTotal);

    card.append(visual, info, itemTotalElement);
    cartItemsContainer.appendChild(card);
  });

  summaryQuantity.textContent = totalQuantity;
  subtotalElement.textContent = formatPrice(subtotal);

  renderVoucherSummary(subtotal);
}

function changeQuantity(productId, amount) {
  const cart = getCart();

  const item = cart.find(
    item => item.productId === productId
  );

  const product = products.find(
    product => product.id === productId
  );

  if (!item || !product) return;

  const newQuantity = item.quantity + amount;

  if (newQuantity < 1) {
    cartMessage.textContent =
      "Số lượng tối thiểu là 1. Hãy dùng nút Xóa sản phẩm nếu muốn xóa.";
    return;
  }

  if (newQuantity > product.stock) {
    cartMessage.textContent =
      "Số lượng không được vượt quá tồn kho.";
    return;
  }

  item.quantity = newQuantity;

  saveCart(cart);
  renderCart();
}

function removeFromCart(productId) {
  const cart = getCart().filter(
    item => item.productId !== productId
  );

  saveCart(cart);
  renderCart();
}

applyVoucherButton.addEventListener("click", applyVoucher);

voucherInput.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    applyVoucher();
  }
});

removeVoucherButton.addEventListener("click", removeVoucher);

checkoutButton.addEventListener("click", () => {
  const cart = getCart();

  if (cart.length === 0) {
    cartMessage.textContent = "Giỏ hàng đang trống.";
    return;
  }

  window.location.href = "checkout.html";
});

renderCart();
