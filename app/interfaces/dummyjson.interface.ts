export interface DummyProduct {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  rating: number;
  stock: number;
  thumbnail: string;
}

export interface ProductList {
  products: DummyProduct[];
  total: number;
}

export interface ProductInput {
  title: string;
  description: string;
  category: string;
  price: number;
  stock: number;
}

export interface DummyCategory {
  slug: string;
  name: string;
  url: string;
}

export interface CartProduct {
  id: number;
  title: string;
  quantity: number;
}

export interface DummyCart {
  id: number;
  userId: number;
  total: number;
  discountedTotal: number;
  totalProducts: number;
  totalQuantity: number;
  products: CartProduct[];
}

export interface CartList {
  carts: DummyCart[];
  total: number;
}

export interface DummyUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  username: string;
  age: number;
  gender: string;
}

export interface UserList {
  users: DummyUser[];
  total: number;
}

export interface CustomerOverview {
  users: DummyUser[];
  userTotal: number;
  carts: DummyCart[];
  orderTotal: number;
}

export interface ReportSummary {
  productTotal: number;
  categoryTotal: number;
  orderTotal: number;
  sampleSales: number;
  categoryCounts: Array<{ category: string; count: number }>;
  loadedProductCount: number;
  loadedCartCount: number;
}

export interface DashboardSummary {
  productCount: number;
  categoryCount: number;
  orderCount: number;
  completedOrderCount: number;
  pendingOrderCount: number;
  inProgressOrderCount: number;
}
