export const PRODUCTS_STORAGE_KEY = "cafe_aura_admin_products_v1";
export const ORDERS_STORAGE_KEY = "cafe_aura_admin_orders_v1";

export const DEFAULT_DEMO_ORDERS = [
  {
    id: "ORD-101",
    orderType: "Dine-in",
    customerName: "Ayaan Rahman",
    phone: "+880 1711-000101",
    tableNumber: "Table 04",
    itemsSummary: "Latte Supreme x1, Caramel Cloud x1",
    items: [
      {
        id: "latte-supreme",
        name: "Latte Supreme",
        quantity: 1,
        price: 12.99,
      },
      {
        id: "caramel-cloud",
        name: "Caramel Cloud",
        quantity: 1,
        price: 10.99,
      },
    ],
    subtotal: 23.98,
    discountAmount: 0,
    shippingCost: 0,
    total: 23.98,
    status: "Preparing",
    createdAt: "Just now (Demo)",
    isDemo: true,
  },
  {
    id: "ORD-102",
    orderType: "Dine-in",
    customerName: "Nadia Karim",
    phone: "+880 1811-000102",
    tableNumber: "Table 09",
    itemsSummary: "Ethiopian Yirgacheffe Diamond x2",
    items: [
      {
        id: "ethiopian-yirgacheffe-diamond",
        name: "Ethiopian Yirgacheffe Diamond",
        quantity: 2,
        price: 18.5,
      },
    ],
    subtotal: 37.0,
    discountAmount: 0,
    shippingCost: 0,
    total: 37.0,
    status: "Pending",
    createdAt: "5m ago (Demo)",
    isDemo: true,
  },
];

export function generateNextOrderId(orders = []) {
  const numericIds = (Array.isArray(orders) ? orders : [])
    .map((order) => {
      const match = String(order?.id || "").match(/^ORD-(\d+)$/i);
      return match ? Number(match[1]) : 0;
    })
    .filter((num) => Number.isFinite(num) && num > 0);

  const nextNumber = Math.max(102, ...numericIds) + 1;
  return `ORD-${nextNumber}`;
}

export function loadProductsFromStorage(fallbackCatalog = []) {
  if (typeof window === "undefined") return fallbackCatalog;
  try {
    const raw = window.localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        PRODUCTS_STORAGE_KEY,
        JSON.stringify(fallbackCatalog),
      );
      return fallbackCatalog;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallbackCatalog;
  } catch {
    return fallbackCatalog;
  }
}

export function saveProductsToStorage(products) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  } catch {}
}

export function loadOrdersFromStorage() {
  if (typeof window === "undefined") return DEFAULT_DEMO_ORDERS;
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        ORDERS_STORAGE_KEY,
        JSON.stringify(DEFAULT_DEMO_ORDERS),
      );
      return DEFAULT_DEMO_ORDERS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_DEMO_ORDERS;
  } catch {
    return DEFAULT_DEMO_ORDERS;
  }
}

export function saveOrdersToStorage(orders) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {}
}
