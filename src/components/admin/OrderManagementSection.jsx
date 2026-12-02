"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  User,
} from "lucide-react";
import { useDispatch } from "react-redux";
import {
  clearCompletedOrders,
  deleteAdminOrder,
  resetOrdersToDemo,
  updateDemoOrderStatus,
} from "@/store/adminSlice";

export const ORDER_STATUSES = [
  "Pending",
  "Preparing",
  "Ready",
  "Completed",
  "Cancelled",
];

const STATUS_BADGE_STYLES = {
  Pending: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  Preparing: "border-sky-500/25 bg-sky-500/10 text-sky-300",
  Ready: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  Completed: "border-white/10 bg-white/[0.06] text-[#D6C5B3]",
  Cancelled: "border-red-500/25 bg-red-500/10 text-red-300",
};

const NEXT_STATUS_ACTION = {
  Pending: { nextStatus: "Preparing", label: "Start preparing" },
  Preparing: { nextStatus: "Ready", label: "Mark ready" },
  Ready: { nextStatus: "Completed", label: "Complete order" },
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function inferOrderType(order) {
  if (order.orderType) return order.orderType;
  return order.tableNumber ? "Dine-in" : "Delivery";
}

export function OrderManagementSection({ orders }) {
  const dispatch = useDispatch();
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const statusCounts = useMemo(() => {
    const counts = { All: orders.length };
    for (const status of ORDER_STATUSES) {
      counts[status] = 0;
    }
    for (const order of orders) {
      const status = order.status || "Pending";
      counts[status] = (counts[status] || 0) + 1;
    }
    return counts;
  }, [orders]);

  const finishedCount =
    (statusCounts.Completed || 0) + (statusCounts.Cancelled || 0);

  const filteredOrders = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();

    return orders.filter((order) => {
      const orderStatus = order.status || "Pending";
      if (statusFilter !== "All" && orderStatus !== statusFilter) {
        return false;
      }

      const orderType = inferOrderType(order);
      if (typeFilter !== "All" && orderType !== typeFilter) {
        return false;
      }

      if (!term) return true;

      return [
        order.id,
        order.customerName,
        order.phone,
        order.tableNumber,
        order.address,
        order.city,
        order.itemsSummary,
        order.notes,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term));
    });
  }, [orders, statusFilter, typeFilter, searchQuery]);

  function handleDeleteOrder(order) {
    if (window.confirm(`Delete order ${order.id} from local storage?`)) {
      dispatch(deleteAdminOrder(order.id));
    }
  }

  function handleClearFinished() {
    if (finishedCount === 0) return;
    if (
      window.confirm(
        `Remove ${finishedCount} completed or cancelled order(s)?`,
      )
    ) {
      dispatch(clearCompletedOrders());
    }
  }

  function handleResetDemoOrders() {
    if (
      window.confirm(
        "Reset orders in local storage back to the default demo orders?",
      )
    ) {
      dispatch(resetOrdersToDemo());
      setStatusFilter("All");
      setTypeFilter("All");
      setSearchQuery("");
    }
  }

  return (
    <section
      aria-label="Order management"
      className="mt-8 rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-[#DE9E57]/10 p-2 text-[#DE9E57]">
              <ShoppingBag size={18} aria-hidden="true" />
            </span>
            <h2 className="text-xl font-semibold text-[#F5EBE1]">
              Order management
            </h2>
          </div>
          <p className="mt-1.5 text-sm text-[#9A8978]">
            Manage dine-in and delivery orders placed at checkout. All updates
            save automatically to browser localStorage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleClearFinished}
            disabled={finishedCount === 0}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-medium text-[#B9A795] transition hover:border-[#DE9E57]/40 hover:text-[#DE9E57] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <CheckCircle2 size={14} aria-hidden="true" />
            Clear finished ({finishedCount})
          </button>
          <button
            type="button"
            onClick={handleResetDemoOrders}
            className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/10 px-3 text-xs font-medium text-[#B9A795] transition hover:border-[#DE9E57]/40 hover:text-[#DE9E57]"
          >
            <RotateCcw size={14} aria-hidden="true" />
            Reset demo orders
          </button>
        </div>
      </div>

      {/* Status Filter Pills */}
      <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Filter orders by status">
        {["All", ...ORDER_STATUSES].map((status) => {
          const isActive = statusFilter === status;
          const count = statusCounts[status] || 0;
          return (
            <button
              key={status}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setStatusFilter(status)}
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                isActive
                  ? "border-[#DE9E57] bg-[#DE9E57] text-[#120B06]"
                  : "border-white/10 bg-[#120B06]/70 text-[#C4B5A5] hover:border-[#DE9E57]/40 hover:text-[#F5EBE1]"
              }`}
            >
              <span>{status}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold ${
                  isActive
                    ? "bg-[#120B06]/15 text-[#120B06]"
                    : "bg-white/[0.06] text-[#9A8978]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search and Order Type Filter */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search orders</span>
          <Search
            size={17}
            aria-hidden="true"
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A8978]"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Search order ID, customer, phone, table, or coffee..."
            className="w-full rounded-xl border border-white/10 bg-[#120B06] py-2.5 pl-10 pr-4 text-sm text-[#F5EBE1] outline-none placeholder:text-[#9A8978] focus:border-[#DE9E57]"
          />
        </label>

        <label className="sm:w-44">
          <span className="sr-only">Filter by order type</span>
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="w-full rounded-xl border border-white/10 bg-[#120B06] px-3.5 py-2.5 text-sm text-[#F5EBE1] outline-none focus:border-[#DE9E57]"
          >
            <option value="All">All types</option>
            <option value="Dine-in">Dine-in</option>
            <option value="Delivery">Delivery</option>
          </select>
        </label>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm text-[#B9A795]">
            {orders.length === 0
              ? "No orders yet. Place an order from Checkout to manage it here."
              : "No orders match the selected filters."}
          </p>
          {(statusFilter !== "All" || typeFilter !== "All" || searchQuery) && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter("All");
                setTypeFilter("All");
                setSearchQuery("");
              }}
              className="mt-3 text-xs font-medium text-[#DE9E57] hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {filteredOrders.map((order) => {
            const orderType = inferOrderType(order);
            const status = order.status || "Pending";
            const badgeClass =
              STATUS_BADGE_STYLES[status] ||
              "border-white/10 bg-white/5 text-[#E8D8C7]";
            const nextAction = NEXT_STATUS_ACTION[status];
            const hasItemList =
              Array.isArray(order.items) && order.items.length > 0;

            return (
              <article
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#120B06]/75 p-4 sm:p-5"
              >
                <div className="space-y-3">
                  {/* Top Row: ID, Type, Status, Time */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold text-[#F5EBE1]">
                        {order.id}
                      </span>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeClass}`}
                      >
                        {status}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#DE9E57]/20 bg-[#DE9E57]/10 px-2.5 py-0.5 text-[11px] text-[#DE9E57]">
                        {orderType === "Dine-in" ? (
                          <MapPin size={11} aria-hidden="true" />
                        ) : (
                          <Truck size={11} aria-hidden="true" />
                        )}
                        {orderType === "Dine-in"
                          ? order.tableNumber || "Dine-in"
                          : "Delivery"}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1 text-xs text-[#9A8978]">
                      <Clock size={12} aria-hidden="true" />
                      {order.createdAt || "Just now"}
                    </span>
                  </div>

                  {/* Customer & Address Details */}
                  {(order.customerName || order.phone || order.address) && (
                    <div className="space-y-1 rounded-lg border border-white/[0.05] bg-[#1B110A]/70 px-3 py-2.5 text-xs text-[#C4B5A5]">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        {order.customerName && (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#F5EBE1]">
                            <User size={12} className="text-[#DE9E57]" aria-hidden="true" />
                            {order.customerName}
                          </span>
                        )}
                        {order.phone && (
                          <span className="inline-flex items-center gap-1.5 text-[#B9A795]">
                            <Phone size={12} className="text-[#DE9E57]" aria-hidden="true" />
                            {order.phone}
                          </span>
                        )}
                      </div>
                      {orderType === "Delivery" && order.address && (
                        <p className="text-[#9A8978]">
                          {[order.address, order.city, order.postalCode]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                      {order.notes && (
                        <p className="italic text-[#DE9E57]/90">
                          Note: {order.notes}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Items Breakdown */}
                  <div className="space-y-1.5">
                    {hasItemList ? (
                      <ul className="space-y-1 text-sm">
                        {order.items.map((item, idx) => (
                          <li
                            key={`${order.id}-${item.id || idx}`}
                            className="flex items-center justify-between gap-2 text-[#D6C5B3]"
                          >
                            <span className="min-w-0 truncate">
                              <span className="font-mono text-xs text-[#DE9E57]">
                                {item.quantity}x
                              </span>{" "}
                              {item.name}
                              {item.size ? (
                                <span className="text-xs text-[#9A8978]">
                                  {" "}
                                  ({item.size})
                                </span>
                              ) : null}
                            </span>
                            <span className="shrink-0 font-mono text-xs text-[#B9A795]">
                              {currency.format(
                                (Number(item.price) || 0) *
                                  (Number(item.quantity) || 1),
                              )}
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-[#B9A795]">
                        {order.itemsSummary}
                      </p>
                    )}

                    {(order.discountAmount > 0 || order.shippingCost > 0) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-[11px] text-[#9A8978]">
                        {order.discountAmount > 0 && (
                          <span className="text-emerald-300/90">
                            Promo {order.promoCode || "applied"}: -
                            {currency.format(order.discountAmount)}
                          </span>
                        )}
                        {order.shippingCost > 0 && (
                          <span>
                            Delivery fee: {currency.format(order.shippingCost)}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Controls: Total, Quick Advance, Status Select, Delete */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3">
                  <div>
                    <span className="block text-[11px] uppercase tracking-wider text-[#9A8978]">
                      Total
                    </span>
                    <span className="font-mono text-base font-semibold text-[#DE9E57]">
                      {currency.format(Number(order.total) || 0)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {nextAction && (
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(
                            updateDemoOrderStatus({
                              orderId: order.id,
                              status: nextAction.nextStatus,
                            }),
                          )
                        }
                        className="rounded-lg bg-[#DE9E57]/15 px-3 py-2 text-xs font-semibold text-[#DE9E57] transition hover:bg-[#DE9E57] hover:text-[#120B06]"
                      >
                        {nextAction.label}
                      </button>
                    )}

                    <label>
                      <span className="sr-only">Status for {order.id}</span>
                      <select
                        value={status}
                        onChange={(event) =>
                          dispatch(
                            updateDemoOrderStatus({
                              orderId: order.id,
                              status: event.target.value,
                            }),
                          )
                        }
                        className="rounded-lg border border-white/10 bg-[#1B110A] px-2.5 py-2 text-xs text-[#F5EBE1] outline-none focus:border-[#DE9E57]"
                      >
                        {!ORDER_STATUSES.includes(status) && (
                          <option value={status}>{status}</option>
                        )}
                        {ORDER_STATUSES.map((optionStatus) => (
                          <option key={optionStatus} value={optionStatus}>
                            {optionStatus}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(order)}
                      className="rounded-lg border border-white/10 p-2 text-[#B9A795] transition hover:border-red-400/40 hover:text-red-300"
                      aria-label={`Delete order ${order.id}`}
                      title="Delete order"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
