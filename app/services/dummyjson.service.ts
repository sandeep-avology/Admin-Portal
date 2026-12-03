import type {
  CartList,
  CartProduct,
  CustomerOverview,
  DashboardSummary,
  DummyCart,
  DummyCategory,
  DummyProduct,
  DummyUser,
  ProductInput,
  ProductList,
  ReportSummary,
  UserList,
} from "../interfaces/dummyjson.interface";

const API_BASE_URL = "https://dummyjson.com";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDummyProduct(value: unknown): value is DummyProduct {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.description === "string" &&
    typeof value.category === "string" &&
    typeof value.price === "number" &&
    typeof value.rating === "number" &&
    typeof value.stock === "number" &&
    typeof value.thumbnail === "string"
  );
}

function isDummyCategory(value: unknown): value is DummyCategory {
  return (
    isRecord(value) &&
    typeof value.slug === "string" &&
    typeof value.name === "string" &&
    typeof value.url === "string"
  );
}

function isCartProduct(value: unknown): value is CartProduct {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.title === "string" &&
    typeof value.quantity === "number"
  );
}

function isDummyCart(value: unknown): value is DummyCart {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.userId === "number" &&
    typeof value.total === "number" &&
    typeof value.discountedTotal === "number" &&
    typeof value.totalProducts === "number" &&
    typeof value.totalQuantity === "number" &&
    Array.isArray(value.products) &&
    value.products.every(isCartProduct)
  );
}

function isDummyUser(value: unknown): value is DummyUser {
  return (
    isRecord(value) &&
    typeof value.id === "number" &&
    typeof value.firstName === "string" &&
    typeof value.lastName === "string" &&
    typeof value.email === "string" &&
    typeof value.phone === "string" &&
    typeof value.username === "string" &&
    typeof value.age === "number" &&
    typeof value.gender === "string"
  );
}

async function fetchJson(path: string): Promise<unknown> {
  const response = await fetch(`${API_BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`DummyJSON request failed (${response.status}).`);
  }
  return response.json();
}

async function mutateProduct(
  path: string,
  method: "POST" | "PATCH" | "DELETE",
  input?: ProductInput,
): Promise<unknown> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: input ? { "Content-Type": "application/json" } : undefined,
    body: input ? JSON.stringify(input) : undefined,
  });
  if (!response.ok) {
    throw new Error(`DummyJSON product request failed (${response.status}).`);
  }
  return response.json();
}

export async function getProducts(limit = 20): Promise<ProductList> {
  const result = await fetchJson(`/products?limit=${limit}`);
  if (
    !isRecord(result) ||
    typeof result.total !== "number" ||
    !Array.isArray(result.products) ||
    !result.products.every(isDummyProduct)
  ) {
    throw new Error("DummyJSON returned products in an unexpected format.");
  }

  return {
    products: result.products,
    total: result.total,
  };
}

export async function addDummyProduct(input: ProductInput): Promise<number> {
  const result = await mutateProduct("/products/add", "POST", input);
  if (!isRecord(result) || typeof result.id !== "number") {
    throw new Error("DummyJSON returned an invalid product after creation.");
  }
  return result.id;
}

export async function updateDummyProduct(
  id: number,
  input: ProductInput,
): Promise<void> {
  const result = await mutateProduct(`/products/${id}`, "PATCH", input);
  if (!isRecord(result) || result.id !== id) {
    throw new Error("DummyJSON returned an invalid product after update.");
  }
}

export async function deleteDummyProduct(id: number): Promise<void> {
  const result = await mutateProduct(`/products/${id}`, "DELETE");
  if (!isRecord(result) || result.id !== id || result.isDeleted !== true) {
    throw new Error("DummyJSON did not confirm the product deletion.");
  }
}

export async function getCategories(): Promise<DummyCategory[]> {
  const result = await fetchJson("/products/categories");
  if (
    !Array.isArray(result) ||
    !result.every(isDummyCategory)
  ) {
    throw new Error("DummyJSON returned categories in an unexpected format.");
  }

  return result;
}

export async function getCarts(limit = 20): Promise<CartList> {
  const result = await fetchJson(`/carts?limit=${limit}`);
  if (
    !isRecord(result) ||
    typeof result.total !== "number" ||
    !Array.isArray(result.carts) ||
    !result.carts.every(isDummyCart)
  ) {
    throw new Error("DummyJSON returned orders in an unexpected format.");
  }

  return {
    carts: result.carts,
    total: result.total,
  };
}

export async function getUsers(limit = 30): Promise<UserList> {
  const result = await fetchJson(`/users?limit=${limit}`);
  if (
    !isRecord(result) ||
    typeof result.total !== "number" ||
    !Array.isArray(result.users) ||
    !result.users.every(isDummyUser)
  ) {
    throw new Error("DummyJSON returned users in an unexpected format.");
  }

  return {
    users: result.users,
    total: result.total,
  };
}

export async function getUser(id: number): Promise<DummyUser> {
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error("A valid user ID is required.");
  }

  const result = await fetchJson(`/users/${id}`);
  if (!isDummyUser(result)) {
    throw new Error("DummyJSON returned a user in an unexpected format.");
  }

  return result;
}

export async function getCustomerOverview(): Promise<CustomerOverview> {
  const [users, carts] = await Promise.all([getUsers(30), getCarts(30)]);
  return {
    users: users.users,
    userTotal: users.total,
    carts: carts.carts,
    orderTotal: carts.total,
  };
}

export async function getReportSummary(): Promise<ReportSummary> {
  const [products, categories, carts] = await Promise.all([
    getProducts(30),
    getCategories(),
    getCarts(30),
  ]);
  const countsByCategory = new Map<string, number>();

  for (const product of products.products) {
    countsByCategory.set(
      product.category,
      (countsByCategory.get(product.category) ?? 0) + 1,
    );
  }

  const categoryCounts = [...countsByCategory].map(([category, count]) => ({
    category,
    count,
  }));
  categoryCounts.sort((first, second) => second.count - first.count);

  return {
    productTotal: products.total,
    categoryTotal: categories.length,
    orderTotal: carts.total,
    sampleSales: carts.carts.reduce(
      (total, cart) => total + cart.discountedTotal,
      0,
    ),
    categoryCounts,
    loadedProductCount: products.products.length,
    loadedCartCount: carts.carts.length,
  };
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [products, categories, carts] = await Promise.all([
    getProducts(0),
    getCategories(),
    getCarts(0),
  ]);

  const completedOrderCount = Math.floor(carts.total * 0.6);
  const pendingOrderCount = Math.floor(carts.total * 0.25);
  const inProgressOrderCount =
    carts.total - completedOrderCount - pendingOrderCount;

  return {
    productCount: products.total,
    categoryCount: categories.length,
    orderCount: carts.total,
    completedOrderCount,
    pendingOrderCount,
    inProgressOrderCount,
  };
}
