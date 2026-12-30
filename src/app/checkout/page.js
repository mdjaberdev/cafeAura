"use client";

import React, { Suspense, useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeft, ArrowRight, Check, Coffee, MapPin, Truck, User } from "lucide-react";
import { Container } from "@/components/ui/Container";
import {
  clearCart,
  selectCartItems,
  selectCartSubtotal,
  selectCartTableNumber,
  selectCartTotalItems,
  setTableNumber,
} from "@/redux/features/cart/cartSlice";
import { addAdminOrder } from "@/store/adminSlice";
import { generateNextOrderId } from "@/data/adminStorage";
import {
  getUserSessionSnapshot,
  subscribeToAdminSession,
} from "@/data/adminAuth";

const formatPrice = (amount) => `$${amount.toFixed(2)}`;

function CheckoutContent() {
  const dispatch = useDispatch();
  const searchParams = useSearchParams();
  const items = useSelector(selectCartItems);
  const totalItems = useSelector(selectCartTotalItems);
  const subtotal = useSelector(selectCartSubtotal);
  const tableNumber = useSelector(selectCartTableNumber);
  const existingOrders = useSelector((state) => state.admin.orders);
  const rawUserSession = useSyncExternalStore(
    subscribeToAdminSession,
    getUserSessionSnapshot,
    () => null,
  );
  const userSession = useMemo(() => {
    if (!rawUserSession) return null;
    try {
      const parsed = JSON.parse(rawUserSession);
      return parsed?.email ? parsed : null;
    } catch {
      return null;
    }
  }, [rawUserSession]);

  const initialPromo = searchParams.get("promo") || "";
  const [orderType, setOrderType] = useState(null);
  const [customer, setCustomer] = useState({
    name: "",
    email: userSession?.email || "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
    notes: "",
  });
  const [errors, setErrors] = useState({});
  const [promoCode, setPromoCode] = useState(initialPromo);
  const [appliedPromo, setAppliedPromo] = useState(
    initialPromo.trim().toUpperCase() === "AURA10",
  );
  const [promoMessage, setPromoMessage] = useState(
    initialPromo.trim().toUpperCase() === "AURA10"
      ? "Coupon AURA10 applied: 10% discount added!"
      : "",
  );
  const [submittedOrder, setSubmittedOrder] = useState(null);

  const isDineIn = orderType ? orderType === "dine-in" : Boolean(tableNumber);
  const discountPercent = appliedPromo ? 10 : 0;
  const discountAmount = (subtotal * discountPercent) / 100;
  const shippingCost =
    isDineIn || subtotal >= 40 || subtotal === 0 ? 0 : 5;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingCost);

  const updateCustomer = (event) => {
    const { name, value } = event.target;
    setCustomer((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  };

  const applyPromo = () => {
    if (promoCode.trim().toUpperCase() === "AURA10") {
      setAppliedPromo(true);
      setPromoMessage("Coupon AURA10 applied: 10% discount added!");
    } else {
      setAppliedPromo(false);
      setPromoMessage("Invalid promo code. Try 'AURA10'.");
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const nextErrors = {};
    if (!customer.name.trim()) {
      nextErrors.name = "Enter your name.";
    }

    const customerEmail = userSession?.email || customer.email.trim();
    if (!customerEmail) {
      nextErrors.email = "Enter your email address.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    const phoneDigits = customer.phone.replace(/\D/g, "");
    if (!phoneDigits) {
      nextErrors.phone = "Enter your phone number.";
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      nextErrors.phone = "Enter a valid phone number.";
    }

    if (isDineIn && !tableNumber) {
      nextErrors.tableNumber = "Enter your table number.";
    }

    if (!isDineIn) {
      if (!customer.address.trim()) {
        nextErrors.address = "Enter your delivery address.";
      }
      if (!customer.city.trim()) {
        nextErrors.city = "Enter your city.";
      }
      if (!customer.postalCode.trim()) {
        nextErrors.postalCode = "Enter your postal code.";
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const orderId = generateNextOrderId(existingOrders);
    const resolvedOrderType = isDineIn ? "Dine-in" : "Delivery";
    const orderPayload = {
      id: orderId,
      userId: userSession?.id || "",
      customerEmail: customerEmail.toLowerCase(),
      orderType: resolvedOrderType,
      customerName: customer.name.trim(),
      phone: customer.phone.trim(),
      tableNumber: isDineIn ? tableNumber : "",
      address: isDineIn ? "" : customer.address.trim(),
      city: isDineIn ? "" : customer.city.trim(),
      postalCode: isDineIn ? "" : customer.postalCode.trim(),
      notes: customer.notes.trim(),
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        size: item.size || "",
        grind: item.grind || "",
        quantity: item.quantity,
        price: Number(item.price) || 0,
      })),
      subtotal,
      discountAmount,
      shippingCost,
      promoCode: appliedPromo ? "AURA10" : "",
      total: grandTotal,
    };

    dispatch(addAdminOrder(orderPayload));

    setSubmittedOrder({
      id: orderId,
      customerName: orderPayload.customerName,
      orderType: resolvedOrderType,
      tableNumber: isDineIn ? tableNumber : "",
      itemCount: totalItems,
      total: grandTotal,
    });
    dispatch(clearCart());
    dispatch(setTableNumber(""));
  };

  const renderError = (field) =>
    errors[field] ? (
      <p id={`${field}-error`} role="alert" className="mt-1 text-xs text-red-400">
        {errors[field]}
      </p>
    ) : null;

  const inputClass =
    "w-full rounded-xl border border-[#302014] bg-[#120B06] px-4 py-3 text-sm text-[#F5EBE1] placeholder-[#7A6A5E] outline-none transition-colors focus:border-[#DE9E57]";

  return (
    <main className="min-h-screen bg-[#120B06] py-10 text-[#F5EBE1] sm:py-16">
      <div className="pointer-events-none absolute right-10 top-20 -z-0 h-80 w-80 rounded-full bg-[#DE9E57]/10 blur-[140px]" />
      <Container className="relative z-10">
        <nav className="mb-6 flex items-center gap-2 text-xs text-[#8A7868]">
          <Link href="/" className="transition-colors hover:text-[#DE9E57]">
            Home
          </Link>
          <span>/</span>
          <Link href="/cart" className="transition-colors hover:text-[#DE9E57]">
            Cart
          </Link>
          <span>/</span>
          <span className="font-medium text-[#DE9E57]">Checkout</span>
        </nav>

        {submittedOrder ? (
          <section className="mx-auto my-12 max-w-xl rounded-3xl border border-[#3E2718] bg-[#180E07] px-6 py-14 text-center shadow-2xl sm:px-10">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full border border-[#DE9E57] bg-[#DE9E57]/20 text-[#DE9E57]">
              <Check className="h-8 w-8 stroke-[2.5]" />
            </div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#DE9E57]">
              Order placed · {submittedOrder.id}
            </p>
            <h1 className="font-serif text-3xl font-bold text-white">
              Thank you, {submittedOrder.customerName}!
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#C4B5A5]">
              Your {submittedOrder.orderType.toLowerCase()} order
              {submittedOrder.tableNumber
                ? ` for Table ${submittedOrder.tableNumber}`
                : ""}{" "}
              has been confirmed and recorded for our team.
            </p>
            <div className="mt-6 rounded-2xl border border-[#302014] bg-[#120B06] p-4 text-sm">
              <div className="flex justify-between text-[#A89A8D]">
                <span>Order ID</span>
                <span className="font-mono text-white">{submittedOrder.id}</span>
              </div>
              <div className="mt-2 flex justify-between text-[#A89A8D]">
                <span>Items</span>
                <span className="text-white">{submittedOrder.itemCount}</span>
              </div>
              <div className="mt-3 flex justify-between border-t border-[#2A1B11] pt-3 font-semibold text-white">
                <span>Order total</span>
                <span className="font-mono text-[#DE9E57]">
                  {formatPrice(submittedOrder.total)}
                </span>
              </div>
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/coffee"
                className="inline-flex items-center gap-2 rounded-full bg-[#DE9E57] px-6 py-3 text-sm font-semibold text-[#120B06] transition-colors hover:bg-[#EBB36F]"
              >
                Back to menu <ArrowRight className="h-4 w-4" />
              </Link>
              {userSession && (
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-2 rounded-full border border-[#3E2718] bg-[#271910] px-6 py-3 text-sm font-semibold text-[#F5EBE1] transition-colors hover:border-[#DE9E57] hover:text-[#DE9E57]"
                >
                  View my orders
                </Link>
              )}
            </div>
          </section>
        ) : items.length === 0 ? (
          <section className="my-12 rounded-3xl border border-dashed border-[#3E2718] bg-[#160D07]/60 px-6 py-16 text-center">
            <Coffee className="mx-auto mb-4 h-10 w-10 text-[#8A7868]" />
            <h1 className="font-serif text-2xl font-semibold text-white">
              Your cart is empty
            </h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#A89A8D]">
              Add something from our coffee menu before continuing to checkout.
            </p>
            <Link
              href="/coffee"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#DE9E57] px-6 py-3 text-sm font-semibold text-[#120B06] hover:bg-[#EBB36F]"
            >
              Browse menu <ArrowRight className="h-4 w-4" />
            </Link>
          </section>
        ) : (
          <>
            <header className="mb-8 border-b border-[#2A1B11] pb-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#DE9E57]">
                Almost ready
              </p>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-white sm:text-5xl">
                Checkout
              </h1>
              <p className="mt-2 text-sm text-[#A89A8D]">
                Choose how you&apos;d like to enjoy your Café Aura order.
              </p>
            </header>

            <form
              onSubmit={handleSubmit}
              noValidate
              className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10"
            >
              <div className="space-y-6 lg:col-span-7">
                <section className="rounded-2xl border border-[#3E2718] bg-[#180E07] p-5 sm:p-7">
                  <h2 className="mb-4 font-serif text-xl font-semibold text-white">
                    Order type
                  </h2>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                        isDineIn
                          ? "border-[#DE9E57] bg-[#271910]"
                          : "border-[#302014] bg-[#120B06] hover:border-[#6B452A]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="orderType"
                        value="dine-in"
                        checked={isDineIn}
                        onChange={() => setOrderType("dine-in")}
                        className="mt-1 accent-[#DE9E57]"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-white">
                          Dine in
                        </span>
                        <span className="mt-1 block text-xs text-[#A89A8D]">
                          Enjoy your order at the café table.
                        </span>
                      </span>
                    </label>
                    <label
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                        !isDineIn
                          ? "border-[#DE9E57] bg-[#271910]"
                          : "border-[#302014] bg-[#120B06] hover:border-[#6B452A]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="orderType"
                        value="delivery"
                        checked={!isDineIn}
                        onChange={() => setOrderType("delivery")}
                        className="mt-1 accent-[#DE9E57]"
                      />
                      <span>
                        <span className="block text-sm font-semibold text-white">
                          Delivery
                        </span>
                        <span className="mt-1 block text-xs text-[#A89A8D]">
                          Have your order delivered to your address.
                        </span>
                      </span>
                    </label>
                  </div>
                </section>

                <section className="space-y-5 rounded-2xl border border-[#3E2718] bg-[#180E07] p-5 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-white">
                        Your details
                      </h2>
                      <p className="mt-1 text-xs text-[#8A7868]">
                        We&apos;ll use these details for this demo order.
                      </p>
                    </div>
                    {userSession && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomer((current) => ({
                            ...current,
                            name: userSession.name || current.name,
                            email: userSession.email || current.email,
                            phone: userSession.phone || current.phone,
                            address: userSession.address || current.address,
                            city: userSession.city || current.city,
                            postalCode:
                              userSession.postalCode || current.postalCode,
                          }));
                          setErrors({});
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#DE9E57]/35 bg-[#DE9E57]/10 px-3 py-1.5 text-xs font-medium text-[#DE9E57] transition hover:bg-[#DE9E57] hover:text-[#120B06]"
                      >
                        <User className="h-3.5 w-3.5" />
                        Fill from profile
                      </button>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="customer-name"
                      className="mb-1.5 block text-xs font-medium text-[#C4B5A5]"
                    >
                      Full name
                    </label>
                    <input
                      id="customer-name"
                      name="name"
                      autoComplete="name"
                      value={customer.name}
                      onChange={updateCustomer}
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? "name-error" : undefined}
                      placeholder="Your name"
                      className={inputClass}
                    />
                    {renderError("name")}
                  </div>

                  <div>
                    <label
                      htmlFor="customer-email"
                      className="mb-1.5 block text-xs font-medium text-[#C4B5A5]"
                    >
                      Email address
                    </label>
                    <input
                      id="customer-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={userSession?.email || customer.email}
                      onChange={updateCustomer}
                      readOnly={Boolean(userSession)}
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      placeholder="you@example.com"
                      className={`${inputClass} ${
                        userSession ? "cursor-not-allowed opacity-70" : ""
                      }`}
                    />
                    {renderError("email")}
                  </div>

                  <div>
                    <label
                      htmlFor="customer-phone"
                      className="mb-1.5 block text-xs font-medium text-[#C4B5A5]"
                    >
                      Phone number
                    </label>
                    <input
                      id="customer-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={customer.phone}
                      onChange={updateCustomer}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? "phone-error" : undefined}
                      placeholder="+880 1XXX-XXXXXX"
                      className={inputClass}
                    />
                    {renderError("phone")}
                  </div>

                  {isDineIn ? (
                    <div>
                      <label
                        htmlFor="checkout-table-number"
                        className="mb-1.5 flex items-center gap-2 text-xs font-medium text-[#C4B5A5]"
                      >
                        <MapPin className="h-4 w-4 text-[#DE9E57]" />
                        Table number
                      </label>
                      <input
                        id="checkout-table-number"
                        type="text"
                        inputMode="numeric"
                        maxLength={3}
                        value={tableNumber}
                        onChange={(event) =>
                          dispatch(setTableNumber(event.target.value))
                        }
                        aria-invalid={Boolean(errors.tableNumber)}
                        aria-describedby={
                          errors.tableNumber ? "tableNumber-error" : undefined
                        }
                        placeholder="Enter your table number"
                        className={inputClass}
                      />
                      {renderError("tableNumber")}
                    </div>
                  ) : (
                    <>
                      <div>
                        <label
                          htmlFor="delivery-address"
                          className="mb-1.5 block text-xs font-medium text-[#C4B5A5]"
                        >
                          Delivery address
                        </label>
                        <input
                          id="delivery-address"
                          name="address"
                          autoComplete="street-address"
                          value={customer.address}
                          onChange={updateCustomer}
                          aria-invalid={Boolean(errors.address)}
                          aria-describedby={
                            errors.address ? "address-error" : undefined
                          }
                          placeholder="Street address and house number"
                          className={inputClass}
                        />
                        {renderError("address")}
                      </div>
                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="delivery-city"
                            className="mb-1.5 block text-xs font-medium text-[#C4B5A5]"
                          >
                            City
                          </label>
                          <input
                            id="delivery-city"
                            name="city"
                            autoComplete="address-level2"
                            value={customer.city}
                            onChange={updateCustomer}
                            aria-invalid={Boolean(errors.city)}
                            aria-describedby={
                              errors.city ? "city-error" : undefined
                            }
                            placeholder="City"
                            className={inputClass}
                          />
                          {renderError("city")}
                        </div>
                        <div>
                          <label
                            htmlFor="delivery-postal-code"
                            className="mb-1.5 block text-xs font-medium text-[#C4B5A5]"
                          >
                            Postal code
                          </label>
                          <input
                            id="delivery-postal-code"
                            name="postalCode"
                            autoComplete="postal-code"
                            value={customer.postalCode}
                            onChange={updateCustomer}
                            aria-invalid={Boolean(errors.postalCode)}
                            aria-describedby={
                              errors.postalCode
                                ? "postalCode-error"
                                : undefined
                            }
                            placeholder="Postal code"
                            className={inputClass}
                          />
                          {renderError("postalCode")}
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label
                      htmlFor="order-notes"
                      className="mb-1.5 block text-xs font-medium text-[#C4B5A5]"
                    >
                      Order notes <span className="text-[#8A7868]">(optional)</span>
                    </label>
                    <textarea
                      id="order-notes"
                      name="notes"
                      rows={3}
                      value={customer.notes}
                      onChange={updateCustomer}
                      placeholder="Any special instructions?"
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </section>
              </div>

              <aside className="lg:sticky lg:top-28 lg:col-span-5">
                <div className="space-y-5 rounded-2xl border border-[#3E2718] bg-[#180E07] p-5 shadow-2xl sm:p-7">
                  <h2 className="border-b border-[#2A1B11] pb-4 font-serif text-xl font-semibold text-white">
                    Order summary
                  </h2>

                  <div className="max-h-72 space-y-4 overflow-y-auto">
                    {items.map((item) => (
                      <div
                        key={item.cartItemId || item.id}
                        className="flex items-center gap-3"
                      >
                        <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#3E2718] bg-[#120B06]">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="56px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-white">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[#8A7868]">
                            Qty {item.quantity}
                          </p>
                        </div>
                        <span className="text-sm font-mono text-[#C4B5A5]">
                          {formatPrice((Number(item.price) || 0) * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="border-y border-[#2A1B11] py-4">
                    <label
                      htmlFor="checkout-promo"
                      className="mb-2 block text-xs font-medium text-[#C4B5A5]"
                    >
                      Promo code
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="checkout-promo"
                        value={promoCode}
                        onChange={(event) => {
                          setPromoCode(event.target.value);
                          setAppliedPromo(false);
                          setPromoMessage("");
                        }}
                        placeholder="Try AURA10"
                        className="min-w-0 flex-1 rounded-xl border border-[#302014] bg-[#120B06] px-3 py-2.5 text-xs text-[#F5EBE1] placeholder-[#7A6A5E] outline-none focus:border-[#DE9E57]"
                      />
                      <button
                        type="button"
                        onClick={applyPromo}
                        className="rounded-xl border border-[#3E2718] bg-[#2D1D12] px-4 text-xs font-semibold text-[#DE9E57] transition-colors hover:bg-[#DE9E57] hover:text-[#120B06]"
                      >
                        Apply
                      </button>
                    </div>
                    {promoMessage && (
                      <p
                        role="status"
                        className={`mt-2 text-[11px] ${
                          appliedPromo ? "text-[#8E9A74]" : "text-red-400"
                        }`}
                      >
                        {promoMessage}
                      </p>
                    )}
                  </div>

                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-[#A89A8D]">
                      <span>Items ({totalItems})</span>
                      <span className="font-mono text-white">
                        {formatPrice(subtotal)}
                      </span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-[#DE9E57]">
                        <span>Discount (10%)</span>
                        <span className="font-mono">
                          -{formatPrice(discountAmount)}
                        </span>
                      </div>
                    )}
                    <div className="flex justify-between text-[#A89A8D]">
                      <span>{isDineIn ? "Dine-in" : "Delivery"}</span>
                      <span className="font-mono text-white">
                        {isDineIn ? (
                          "At your table"
                        ) : shippingCost === 0 ? (
                          <span className="text-[#8E9A74]">Free</span>
                        ) : (
                          formatPrice(shippingCost)
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#2A1B11] pt-4 text-base font-bold text-white">
                      <span>Total</span>
                      <span className="font-mono text-lg text-[#DE9E57]">
                        {formatPrice(grandTotal)}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#302014] bg-[#120B06] p-3 text-xs text-[#A89A8D]">
                    <div className="flex items-center gap-2 text-[#C4B5A5]">
                      {isDineIn ? (
                        <Coffee className="h-4 w-4 text-[#DE9E57]" />
                      ) : (
                        <Truck className="h-4 w-4 text-[#DE9E57]" />
                      )}
                      <span>
                        {isDineIn
                          ? "Payment at the café counter"
                          : "Payment on delivery"}
                      </span>
                    </div>
                    <p className="mt-2">
                      Demo checkout only. No payment will be collected.
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#DE9E57] py-3.5 text-sm font-semibold text-[#120B06] shadow-xl shadow-[#DE9E57]/15 transition-colors hover:bg-[#EBB36F]"
                  >
                    {isDineIn ? "Place Table Order" : "Place Delivery Order"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <Link
                    href="/cart"
                    className="flex items-center justify-center gap-2 text-xs text-[#8A7868] transition-colors hover:text-[#DE9E57]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to cart
                  </Link>
                </div>
              </aside>
            </form>
          </>
        )}
      </Container>
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center bg-[#120B06]">
          <span className="h-8 w-8 animate-spin rounded-full border-2 border-[#DE9E57] border-t-transparent" />
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
