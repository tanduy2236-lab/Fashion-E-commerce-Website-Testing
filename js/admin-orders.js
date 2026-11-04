
const ORDERS_KEY = "stylezone_orders";

const totalOrdersElement = document.getElementById("totalOrders");
const pendingOrdersElement = document.getElementById("pendingOrders");
const shippingOrdersElement = document.getElementById("shippingOrders");
const completedOrdersElement = document.getElementById("completedOrders");

const orderSearch = document.getElementById("orderSearch");
const statusFilter = document.getElementById("statusFilter");
const orderTableBody = document.getElementById("orderTableBody");
const orderResultCount = document.getElementById("orderResultCount");
const emptyOrders = document.getElementById("emptyOrders");
const adminMessage = document.getElementById("adminMessage");
const refreshButton = document.getElementById("refreshButton");

const orderDetailSection = document.getElementById("orderDetailSection");
const detailOrderId = document.getElementById("detailOrderId");
const orderDetailContent = document.getElementById("orderDetailContent");
const closeDetailButton = document.getElementById("closeDetailButton");

const STATUS_LABELS = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  SHIPPING: "Đang giao hàng",
  COMPLETED: "Đã giao thành công",
  CANCELLED: "Đã hủy"
};

// Các bước chuyển trạng thái được phép
const ALLOWED_TRANSITIONS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["SHIPPING", "CANCELLED"],
  SHIPPING: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: []
};

function formatPrice(price) {
  return Number(price || 0).toLocaleString("vi-VN") + " đ";
}

function formatDate(dateString) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Không xác định";
  }

  return date.toLocaleString("vi-VN");
}

function getOrders() {
  try {
    const data = JSON.parse(localStorage.getItem(ORDERS_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Không đọc được danh sách đơn hàng:", error);
    return [];
  }
}

function saveOrders(orders) {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
}

function showMessage(message, isError = false) {
  adminMessage.textContent = message;
  adminMessage.style.color = isError ? "#b33b35" : "";
}

function updateStatistics(orders) {
  totalOrdersElement.textContent = orders.length;

  pendingOrdersElement.textContent = orders.filter(
    order => order.status === "PENDING"
  ).length;

  shippingOrdersElement.textContent = orders.filter(
    order => order.status === "SHIPPING"
  ).length;

  completedOrdersElement.textContent = orders.filter(
    order => order.status === "COMPLETED"
  ).length;
}

function getFilteredOrders() {
  const orders = getOrders();
  const keyword = orderSearch.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;

  return orders
    .filter(order => {
      const customer = order.customer || {};

      const matchesKeyword =
        String(order.id || "").toLowerCase().includes(keyword) ||
        String(customer.fullName || "").toLowerCase().includes(keyword) ||
        String(customer.phone || "").toLowerCase().includes(keyword);

      const matchesStatus =
        selectedStatus === "ALL" ||
        order.status === selectedStatus;

      return matchesKeyword && matchesStatus;
    })
    .sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime() || 0;
      const dateB = new Date(b.createdAt).getTime() || 0;

      return dateB - dateA;
    });
}

function createCell(text, className = "") {
  const cell = document.createElement("td");
  cell.textContent = text;

  if (className) {
    cell.className = className;
  }

  return cell;
}

function renderStatusSelect(order) {
  const select = document.createElement("select");
  select.className = "order-status-select";
  select.setAttribute(
    "aria-label",
    `Trạng thái đơn hàng ${order.id}`
  );

  const currentStatus = order.status || "PENDING";
  const allowedStatuses = ALLOWED_TRANSITIONS[currentStatus] || [];

  const currentOption = document.createElement("option");
  currentOption.value = currentStatus;
  currentOption.textContent =
    STATUS_LABELS[currentStatus] || currentStatus;

  select.appendChild(currentOption);

  allowedStatuses.forEach(status => {
    const option = document.createElement("option");
    option.value = status;
    option.textContent = STATUS_LABELS[status];
    select.appendChild(option);
  });

  select.value = currentStatus;
  select.disabled = allowedStatuses.length === 0;

  select.addEventListener("change", () => {
    updateOrderStatus(order.id, select.value);
  });

  return select;
}

function renderOrders() {
  const allOrders = getOrders();
  const filteredOrders = getFilteredOrders();

  updateStatistics(allOrders);
  orderTableBody.replaceChildren();

  orderResultCount.textContent =
    `${filteredOrders.length} / ${allOrders.length} đơn hàng`;

  emptyOrders.hidden = allOrders.length > 0;

  if (allOrders.length === 0) {
    orderTableBody.replaceChildren();
    orderDetailSection.hidden = true;
    return;
  }

  if (filteredOrders.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 6;
    cell.textContent = "Không tìm thấy đơn hàng phù hợp.";
    cell.style.textAlign = "center";
    cell.style.padding = "28px";

    row.appendChild(cell);
    orderTableBody.appendChild(row);
    return;
  }

  filteredOrders.forEach(order => {
    const row = document.createElement("tr");

    const idCell = document.createElement("td");
    const idButton = document.createElement("button");

    idButton.type = "button";
    idButton.className = "order-id-button";
    idButton.textContent = order.id;
    idButton.addEventListener("click", () => {
      showOrderDetails(order.id);
    });

    idCell.appendChild(idButton);

    const customerCell = document.createElement("td");
    const customerName = document.createElement("div");
    customerName.className = "order-customer-name";
    customerName.textContent = order.customer?.fullName || "Chưa có tên";

    const customerPhone = document.createElement("div");
    customerPhone.className = "order-customer-phone";
    customerPhone.textContent = order.customer?.phone || "Chưa có số điện thoại";

    customerCell.append(customerName, customerPhone);

    const dateCell = createCell(formatDate(order.createdAt));
    const totalCell = createCell(
      formatPrice(order.total),
      "order-total-cell"
    );

    const paymentCell = createCell(
      order.paymentMethod === "COD"
        ? "COD"
        : order.paymentMethod === "BANK_TRANSFER"
          ? "Chuyển khoản"
          : "Không xác định"
    );

    const statusCell = document.createElement("td");
    statusCell.appendChild(renderStatusSelect(order));

    row.append(
      idCell,
      customerCell,
      dateCell,
      totalCell,
      paymentCell,
      statusCell
    );

    orderTableBody.appendChild(row);
  });
}

function updateOrderStatus(orderId, newStatus) {
  const orders = getOrders();
  const order = orders.find(item => item.id === orderId);

  if (!order) {
    showMessage("Không tìm thấy đơn hàng.", true);
    renderOrders();
    return;
  }

  const currentStatus = order.status || "PENDING";
  const allowedStatuses = ALLOWED_TRANSITIONS[currentStatus] || [];

  if (!allowedStatuses.includes(newStatus)) {
    showMessage(
      "Không thể chuyển đơn hàng sang trạng thái này.",
      true
    );
    renderOrders();
    return;
  }

  order.status = newStatus;
  order.updatedAt = new Date().toISOString();

  try {
    saveOrders(orders);

    // Đồng bộ trạng thái với bản ghi đơn hàng gần nhất
    const lastOrder = JSON.parse(
      localStorage.getItem("stylezone_last_order") || "null"
    );

    if (lastOrder && lastOrder.id === orderId) {
      lastOrder.status = newStatus;
      lastOrder.updatedAt = order.updatedAt;

      localStorage.setItem(
        "stylezone_last_order",
        JSON.stringify(lastOrder)
      );
    }

    showMessage(
      `Đã cập nhật đơn ${orderId}: ${STATUS_LABELS[newStatus]}.`
    );

    renderOrders();

    // Làm mới phần chi tiết nếu đang mở đơn vừa cập nhật
    if (
      !orderDetailSection.hidden &&
      detailOrderId.textContent === orderId
    ) {
      showOrderDetails(orderId);
    }
  } catch (error) {
    console.error("Không thể cập nhật đơn hàng:", error);
    showMessage(
      "Không thể lưu thay đổi. Vui lòng thử lại.",
      true
    );
    renderOrders();
  }
}

function appendDetailLine(container, label, value) {
  const paragraph = document.createElement("p");

  const strong = document.createElement("strong");
  strong.textContent = `${label}: `;

  const span = document.createElement("span");
  span.textContent = value ?? "Không có";

  paragraph.append(strong, span);
  container.appendChild(paragraph);
}

function createDetailCard(title) {
  const card = document.createElement("section");
  card.className = "order-detail-card";

  const heading = document.createElement("h3");
  heading.textContent = title;

  card.appendChild(heading);

  return card;
}

function showOrderDetails(orderId) {
  const order = getOrders().find(item => item.id === orderId);

  if (!order) {
    showMessage("Không tìm thấy đơn hàng cần xem.", true);
    return;
  }

  detailOrderId.textContent = order.id;
  orderDetailContent.replaceChildren();

  const grid = document.createElement("div");
  grid.className = "order-detail-grid";

  // Thông tin người nhận
  const customerCard = createDetailCard("Thông tin người nhận");
  const customer = order.customer || {};

  appendDetailLine(customerCard, "Họ tên", customer.fullName);
  appendDetailLine(customerCard, "Số điện thoại", customer.phone);
  appendDetailLine(customerCard, "Email", customer.email);
  appendDetailLine(customerCard, "Địa chỉ", customer.address);
  appendDetailLine(customerCard, "Ghi chú", customer.note || "Không có");

  // Thông tin đơn hàng
  const infoCard = createDetailCard("Thông tin đơn hàng");

  appendDetailLine(infoCard, "Ngày đặt", formatDate(order.createdAt));
  appendDetailLine(
    infoCard,
    "Trạng thái",
    STATUS_LABELS[order.status] || order.status
  );
  appendDetailLine(
    infoCard,
    "Phương thức thanh toán",
    order.paymentMethod === "COD"
      ? "Thanh toán khi nhận hàng"
      : "Chuyển khoản ngân hàng (mô phỏng)"
  );
  appendDetailLine(
    infoCard,
    "Trạng thái thanh toán",
    order.paymentStatus === "PAID" ? "Đã thanh toán" : "Chưa thanh toán"
  );
  appendDetailLine(infoCard, "Mã voucher", order.voucherCode || "Không dùng");

  // Chi tiết sản phẩm
  const itemsCard = createDetailCard("Sản phẩm trong đơn hàng");
  itemsCard.classList.add("order-detail-items");

  const tableWrapper = document.createElement("div");
  tableWrapper.className = "admin-table-wrapper";

  const table = document.createElement("table");
  const thead = document.createElement("thead");
  const headerRow = document.createElement("tr");

  ["Sản phẩm", "Đơn giá", "Số lượng", "Thành tiền"].forEach(label => {
    const th = document.createElement("th");
    th.textContent = label;
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);

  const tbody = document.createElement("tbody");

  (Array.isArray(order.items) ? order.items : []).forEach(item => {
    const row = document.createElement("tr");

    [
      item.name,
      formatPrice(item.price),
      String(item.quantity),
      formatPrice(item.lineTotal ?? item.price * item.quantity)
    ].forEach(value => {
      const td = document.createElement("td");
      td.textContent = value ?? "";
      row.appendChild(td);
    });

    tbody.appendChild(row);
  });

  table.append(thead, tbody);
  tableWrapper.appendChild(table);
  itemsCard.appendChild(tableWrapper);

  appendDetailLine(infoCard, "Tạm tính", formatPrice(order.subtotal));
  appendDetailLine(infoCard, "Giảm giá", formatPrice(order.discount));
  appendDetailLine(infoCard, "Phí vận chuyển", formatPrice(order.shippingFee));

  const totalLine = document.createElement("p");
  totalLine.className = "order-detail-total";

  const totalLabel = document.createElement("strong");
  totalLabel.textContent = "Tổng thanh toán: ";

  const totalValue = document.createElement("span");
  totalValue.textContent = formatPrice(order.total);

  totalLine.append(totalLabel, totalValue);
  infoCard.appendChild(totalLine);

  grid.append(customerCard, infoCard, itemsCard);
  orderDetailContent.appendChild(grid);

  orderDetailSection.hidden = false;
  orderDetailSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

orderSearch.addEventListener("input", renderOrders);
statusFilter.addEventListener("change", renderOrders);

refreshButton.addEventListener("click", () => {
  renderOrders();
  showMessage("Đã làm mới danh sách đơn hàng.");
});

closeDetailButton.addEventListener("click", () => {
  orderDetailSection.hidden = true;
});

renderOrders();
