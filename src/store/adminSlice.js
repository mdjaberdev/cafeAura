import { createSlice } from "@reduxjs/toolkit";
import {
  DEFAULT_DEMO_ORDERS,
  generateNextOrderId,
  loadOrdersFromStorage,
  loadProductsFromStorage,
  saveOrdersToStorage,
  saveProductsToStorage,
} from "../data/adminStorage";

const initialState = {
  products: [],
  orders: DEFAULT_DEMO_ORDERS,
  hydrated: false,
};

function formatTableLabel(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^table\b/i.test(trimmed)) return trimmed;
  return `Table ${trimmed.padStart(2, "0")}`;
}

const adminSlice = createSlice({
  name: "admin",
  initialState,
  reducers: {
    hydrateAdminState(state, action) {
      const catalogFallback = action.payload?.catalogFallback || [];
      const loaded = loadProductsFromStorage(catalogFallback);
      state.products =
        Array.isArray(loaded) && loaded.length > 0 ? loaded : catalogFallback;
      state.orders = loadOrdersFromStorage();
      state.hydrated = true;
    },
    syncOrdersFromStorage(state) {
      state.orders = loadOrdersFromStorage();
    },
    addAdminProduct(state, action) {
      const payload = action.payload || {};
      const slugBase = (payload.name || "custom-coffee")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");

      const newProduct = {
        id: `${slugBase || "coffee"}-${Date.now()}`,
        name: payload.name,
        category: payload.category || "Signature Blends",
        roast: payload.roast || "Medium Roast",
        roastLevel: Number(payload.roastLevel) || 3,
        price: Number(payload.price) || 12.99,
        rating: 4.8,
        reviews: 1,
        badge: payload.badge || "New Roast",
        origin: payload.origin || "Specialty Micro-Lot",
        altitude: payload.altitude || "1,750m",
        process: payload.process || "Washed",
        notes:
          Array.isArray(payload.notes) && payload.notes.length > 0
            ? payload.notes
            : ["Caramel", "Roasted Nut", "Smooth Finish"],
        image: payload.image,
        description:
          payload.description ||
          "Small-batch Café Aura specialty coffee crafted for rich aroma and balance.",
        inStock: payload.inStock !== false,
      };

      const currentList = Array.isArray(state.products) ? state.products : [];
      state.products = [newProduct, ...currentList];
      saveProductsToStorage(state.products);
    },
    toggleProductStock(state, action) {
      const id = action.payload;
      const target = state.products.find((item) => item.id === id);
      if (target) {
        target.inStock = target.inStock === false ? true : false;
        saveProductsToStorage(state.products);
      }
    },
    deleteAdminProduct(state, action) {
      const id = action.payload;
      state.products = state.products.filter((item) => item.id !== id);
      saveProductsToStorage(state.products);
    },
    resetProductsToCatalog(state, action) {
      const catalogFallback = action.payload || [];
      state.products = [...catalogFallback];
      saveProductsToStorage(state.products);
    },
    updateDemoOrderStatus(state, action) {
      const { orderId, status } = action.payload;
      const order = state.orders.find((o) => o.id === orderId);
      if (order) {
        order.status = status;
        order.updatedAtIso = new Date().toISOString();
        saveOrdersToStorage(state.orders);
      }
    },
    addAdminOrder(state, action) {
      const payload = action.payload || {};
      const currentOrders = Array.isArray(state.orders) ? state.orders : [];
      const items = Array.isArray(payload.items)
        ? payload.items.map((item) => ({
            id: item.id,
            name: item.name || "Artisanal Coffee",
            size: item.size || "",
            grind: item.grind || "",
            quantity: Math.max(1, Number(item.quantity) || 1),
            price: Number(item.price) || 0,
          }))
        : [];

      const itemsSummary =
        payload.itemsSummary ||
        items.map((item) => `${item.name} x${item.quantity}`).join(", ") ||
        "Custom order";

      const isDineIn =
        payload.orderType === "Dine-in" || Boolean(payload.tableNumber);
      const orderType = payload.orderType || (isDineIn ? "Dine-in" : "Delivery");
      const nowIso = payload.createdAtIso || new Date().toISOString();

      const newOrder = {
        id: payload.id || generateNextOrderId(currentOrders),
        userId: payload.userId || "",
        customerEmail: payload.customerEmail || "",
        orderType,
        customerName: String(payload.customerName || "Guest").trim(),
        phone: String(payload.phone || "").trim(),
        tableNumber:
          orderType === "Dine-in" ? formatTableLabel(payload.tableNumber) : "",
        address:
          orderType === "Delivery" ? String(payload.address || "").trim() : "",
        city: orderType === "Delivery" ? String(payload.city || "").trim() : "",
        postalCode:
          orderType === "Delivery"
            ? String(payload.postalCode || "").trim()
            : "",
        notes: String(payload.notes || "").trim(),
        items,
        itemsSummary,
        subtotal: Number(payload.subtotal) || 0,
        discountAmount: Number(payload.discountAmount) || 0,
        shippingCost: Number(payload.shippingCost) || 0,
        promoCode: payload.promoCode || "",
        total: Number(payload.total) || 0,
        status: payload.status || "Pending",
        createdAt:
          payload.createdAt ||
          new Date(nowIso).toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
          }),
        createdAtIso: nowIso,
      };

      state.orders = [newOrder, ...currentOrders];
      saveOrdersToStorage(state.orders);
    },
    deleteAdminOrder(state, action) {
      const orderId = action.payload;
      state.orders = state.orders.filter((order) => order.id !== orderId);
      saveOrdersToStorage(state.orders);
    },
    clearCompletedOrders(state) {
      state.orders = state.orders.filter(
        (order) => order.status !== "Completed" && order.status !== "Cancelled",
      );
      saveOrdersToStorage(state.orders);
    },
    resetOrdersToDemo(state) {
      state.orders = DEFAULT_DEMO_ORDERS.map((order) => ({ ...order }));
      saveOrdersToStorage(state.orders);
    },
  },
});

export const {
  hydrateAdminState,
  syncOrdersFromStorage,
  addAdminProduct,
  toggleProductStock,
  deleteAdminProduct,
  resetProductsToCatalog,
  updateDemoOrderStatus,
  addAdminOrder,
  deleteAdminOrder,
  clearCompletedOrders,
  resetOrdersToDemo,
} = adminSlice.actions;

export default adminSlice.reducer;
