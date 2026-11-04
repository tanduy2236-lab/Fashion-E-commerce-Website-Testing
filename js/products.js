
const PRODUCTS_KEY = "stylezone_products";

const defaultProducts = [
  {
    id: 1,
    name: "Áo thun Basic",
    category: "Áo",
    price: 150000,
    stock: 10,
    image: "images/ao-thun-basic.jpg"
  },
  {
    id: 2,
    name: "Quần jean xanh",
    category: "Quần",
    price: 320000,
    stock: 5,
    image: "images/quan-jean-xanh.jpg"
  },
  {
    id: 3,
    name: "Áo khoác Denim",
    category: "Áo khoác",
    price: 450000,
    stock: 0,
    image: "images/ao-khoac-denim.jpg"
  },
  {
    id: 4,
    name: "Váy hoa",
    category: "Váy",
    price: 280000,
    stock: 8,
    image: "images/vay-hoa.jpg"
  },
  {
    id: 5,
    name: "Áo sơ mi trắng",
    category: "Áo",
    price: 250000,
    stock: 12,
    image: "images/ao-so-mi-trang.jpg"
  },
  {
    id: 6,
    name: "Quần short kaki",
    category: "Quần",
    price: 190000,
    stock: 7,
    image: "images/quan-short-kaki.jpg"
  },
  {
    id: 7,
    name: "Váy công sở",
    category: "Váy",
    price: 390000,
    stock: 4,
    image: "images/vay-cong-so.jpg"
  },
  {
    id: 8,
    name: "Áo khoác gió",
    category: "Áo khoác",
    price: 520000,
    stock: 6,
    image: "images/ao-khoac-gio.jpg"
  }
];

function getProducts() {
  const savedProducts = localStorage.getItem(PRODUCTS_KEY);

  if (savedProducts === null) {
    saveProducts(defaultProducts);
    return defaultProducts.map(product => ({ ...product }));
  }

  try {
    const products = JSON.parse(savedProducts);

    if (!Array.isArray(products)) {
      throw new Error("Dữ liệu sản phẩm không hợp lệ.");
    }

    return products.map(product => {
      const defaultProduct = defaultProducts.find(
        item => item.id === product.id
      );

      return {
        ...product,
        image: product.image || defaultProduct?.image || ""
      };
    });
  } catch (error) {
    console.error("Không thể đọc dữ liệu sản phẩm:", error);
    return defaultProducts.map(product => ({ ...product }));
  }
}

function saveProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}