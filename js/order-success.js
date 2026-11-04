
const LAST_ORDER_KEY = "stylezone_last_order";

const successContent = document.getElementById("successContent");
const orderNotFound = document.getElementById("orderNotFound");
const orderIdElement = document.getElementById("orderId");
const orderDetails = document.getElementById("orderDetails");

function formatPrice(price) {
  return Number(price).toLocaleString("vi-VN") + " đ";
}

function addDetail(label, value) {
  const row = document.createElement("p");

  const labelElement = document.createElement("strong");
  labelElement.textContent = `${label}: `;

  const valueElement = document.createElement("span");
  valueElement.textContent = value;

  row.append(labelElement, valueElement);
  orderDetails.appendChild(row);
}

function renderOrderSuccess() {
  let order;

  try {
    order = JSON.parse(localStorage.getItem(LAST_ORDER_KEY) || "null");
  } catch {
    order = null;
  }

  if (!order || !order.id || !order.customer) {
    successContent.hidden = true;
    orderNotFound.hidden = false;
    return;
  }

  successContent.hidden = false;
  orderNotFound.hidden = true;

  orderIdElement.textContent = order.id;

  const date = new Date(order.createdAt);
  const formattedDate = Number.isNaN(date.getTime())
    ? "Không xác định"
    : date.toLocaleString("vi-VN");

  const paymentName = order.paymentMethod === "COD"
    ? "Thanh toán khi nhận hàng (COD)"
    : "Chuyển khoản ngân hàng (mô phỏng)";

  addDetail("Ngày đặt", formattedDate);
  addDetail("Người nhận", order.customer.fullName);
  addDetail("Số điện thoại", order.customer.phone);
  addDetail("Địa chỉ", order.customer.address);
  addDetail("Thanh toán", paymentName);
  addDetail("Trạng thái", "Chờ xác nhận");
  addDetail("Tạm tính", formatPrice(order.subtotal));
  addDetail("Giảm giá", formatPrice(order.discount));
  addDetail("Phí vận chuyển", formatPrice(order.shippingFee));
  addDetail("Tổng thanh toán", formatPrice(order.total));

  if (order.voucherCode) {
    addDetail("Mã giảm giá", order.voucherCode);
  }

  if (order.customer.note) {
    addDetail("Ghi chú", order.customer.note);
  }
}

renderOrderSuccess();
