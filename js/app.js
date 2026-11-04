
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const minPriceInput = document.getElementById("minPrice");
const maxPriceInput = document.getElementById("maxPrice");
const sortFilter = document.getElementById("sortFilter");
const resetButton = document.getElementById("resetButton");

const productList = document.getElementById("productList");
const resultCount = document.getElementById("resultCount");
const message = document.getElementById("message");
const cartAddedDialog = document.getElementById("cartAddedDialog");
const cartAddedImage = document.getElementById("cartAddedImage");
const cartAddedName = document.getElementById("cartAddedName");
const cartAddedPrice = document.getElementById("cartAddedPrice");
const cartAddedQuantity = document.getElementById("cartAddedQuantity");
const closeCartAddedDialogButton = document.getElementById("closeCartAddedDialog");
const continueShoppingButton = document.getElementById("continueShoppingButton");
const viewCartButton = document.getElementById("viewCartButton");

let products = getProducts();

function formatPrice(price) {
  return price.toLocaleString("vi-VN") + " đ";
}

function renderProducts(items) {
  productList.replaceChildren();

  resultCount.textContent = `${items.length} sản phẩm`;
  message.textContent = "";

  if (items.length === 0) {
    message.textContent = "Không tìm thấy sản phẩm phù hợp.";
    updateCartCount();
    return;
  }

  items.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";

    const visual = document.createElement("div");
    visual.className = "product-visual";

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
}

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("p");
    category.className = "product-category";
    category.textContent = product.category;

    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const stock = document.createElement("p");
    stock.className = "product-stock";
    stock.textContent = product.stock > 0
      ? `Còn ${product.stock} sản phẩm`
      : "Hết hàng";

    const addButton = document.createElement("button");
    addButton.type = "button";
    addButton.className = "add-cart-button";
    addButton.textContent = product.stock > 0
      ? "Thêm vào giỏ"
      : "Hết hàng";
    addButton.disabled = product.stock <= 0;

    addButton.addEventListener("click", () => {
      addToCart(product.id);
    });

    info.append(category, name, price, stock, addButton);
    card.append(visual, info);
    productList.appendChild(card);
  });

  updateCartCount();
}

function filterProducts() {
  const keyword = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const minText = minPriceInput.value.trim();
  const maxText = maxPriceInput.value.trim();

  const minPrice = minText === "" ? null : Number(minText);
  const maxPrice = maxText === "" ? null : Number(maxText);

  if (
    (minPrice !== null &&
      (!Number.isFinite(minPrice) || minPrice < 0)) ||
    (maxPrice !== null &&
      (!Number.isFinite(maxPrice) || maxPrice < 0))
  ) {
    productList.replaceChildren();
    resultCount.textContent = "0 sản phẩm";
    message.textContent = "Giá phải là số không âm.";
    return;
  }

  if (
    minPrice !== null &&
    maxPrice !== null &&
    minPrice > maxPrice
  ) {
    productList.replaceChildren();
    resultCount.textContent = "0 sản phẩm";
    message.textContent =
      "Giá thấp nhất không được lớn hơn giá cao nhất.";
    return;
  }

  let result = products.filter(product => {
    const matchesName = product.name
      .toLowerCase()
      .includes(keyword);

    const matchesCategory =
      category === "all" || product.category === category;

    const matchesMin =
      minPrice === null || product.price >= minPrice;

    const matchesMax =
      maxPrice === null || product.price <= maxPrice;

    return (
      matchesName &&
      matchesCategory &&
      matchesMin &&
      matchesMax
    );
  });

  if (sortFilter.value === "asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortFilter.value === "desc") {
    result.sort((a, b) => b.price - a.price);
  }

  renderProducts(result);
}

function resetFilters() {
  searchInput.value = "";
  categoryFilter.value = "all";
  minPriceInput.value = "";
  maxPriceInput.value = "";
  sortFilter.value = "default";

  filterProducts();
}
const CART_KEY = "stylezone_cart";

function getCart() {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || "[]");
    return Array.isArray(cart) ? cart : [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
}

function updateCartCount() {
  const cartCount = document.getElementById("cartCount");

  if (!cartCount) return;

  const totalQuantity = getCart().reduce(
    (total, item) => total + item.quantity,
    0
  );

  cartCount.textContent = totalQuantity;
}

function showCartAddedDialog(product, quantity) {
  cartAddedName.textContent = product.name;
  cartAddedPrice.textContent = formatPrice(product.price);
  cartAddedQuantity.textContent = `Số lượng trong giỏ: ${quantity}`;
  cartAddedImage.replaceChildren();

  if (product.image) {
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = "";
    image.addEventListener("error", () => {
      image.remove();
      cartAddedImage.textContent = "empty";
    }, { once: true });
    cartAddedImage.appendChild(image);
  } else {
    cartAddedImage.textContent = product.symbol || "empty";
  }

  cartAddedDialog.showModal();
  closeCartAddedDialogButton.focus();
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);

  if (!product || product.stock <= 0) {
    alert("Sản phẩm không tồn tại hoặc đã hết hàng.");
    return;
  }

  const cart = getCart();
  const existingItem = cart.find(item => item.productId === productId);
  const currentQuantity = existingItem ? existingItem.quantity : 0;

  if (currentQuantity >= product.stock) {
    alert("Số lượng trong giỏ đã đạt mức tồn kho.");
    return;
  }

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      productId: product.id,
      quantity: 1
    });
  }

  saveCart(cart);
  updateCartCount();

  showCartAddedDialog(product, currentQuantity + 1);
}

updateCartCount();

searchInput.addEventListener("input", filterProducts);
categoryFilter.addEventListener("change", filterProducts);
minPriceInput.addEventListener("input", filterProducts);
maxPriceInput.addEventListener("input", filterProducts);
sortFilter.addEventListener("change", filterProducts);
resetButton.addEventListener("click", resetFilters);
closeCartAddedDialogButton.addEventListener("click", () => {
  cartAddedDialog.close();
});
continueShoppingButton.addEventListener("click", () => {
  cartAddedDialog.close();
});
viewCartButton.addEventListener("click", () => {
  cartAddedDialog.close();
});
cartAddedDialog.addEventListener("click", event => {
  if (event.target === cartAddedDialog) {
    cartAddedDialog.close();
  }
});

renderProducts(products);
