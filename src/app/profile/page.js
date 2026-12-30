"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  Calendar,
  Check,
  Coffee,
  Crown,
  Heart,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  User,
} from "lucide-react";
import {
  getAdminSessionSnapshot,
  getUserSessionSnapshot,
  logoutUser,
  subscribeToAdminSession,
  updateUserPassword,
  updateUserProfile,
} from "@/data/adminAuth";
import { selectCartTotalItems } from "@/redux/features/cart/cartSlice";
import { selectWishlistTotalItems } from "@/redux/features/wishlist/wishlistSlice";

const STATUS_BADGE_STYLES = {
  Pending: "border-amber-500/25 bg-amber-500/10 text-amber-300",
  Preparing: "border-sky-500/25 bg-sky-500/10 text-sky-300",
  Ready: "border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  Completed: "border-white/10 bg-white/[0.06] text-[#D6C5B3]",
  Cancelled: "border-red-500/25 bg-red-500/10 text-red-300",
};

const ORDER_PROGRESS_STATUSES = ["Pending", "Preparing", "Ready", "Completed"];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const inputClassName =
  "mt-2 w-full rounded-xl border border-white/10 bg-[#120B06] px-4 py-3 text-sm text-[#F5EBE1] outline-none transition placeholder:text-[#9A8978] focus:border-[#DE9E57]";

const subscribeToHydration = () => () => {};
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

function getInitials(name, email) {
  const source = String(name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatJoinedDate(iso) {
  if (!iso) return "Café Aura Member";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "Café Aura Member";
  return `Joined ${parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })}`;
}

function getOrderTimestamp(order) {
  const timestamp = Date.parse(order.createdAtIso || order.createdAt || "");
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

function getOrderDateLabel(order) {
  const timestamp = getOrderTimestamp(order);
  if (!timestamp) return order.createdAt || "Order placed";
  return new Date(timestamp).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function ProfilePanelContent({ userSession }) {
  const router = useRouter();
  const orders = useSelector((state) => state.admin.orders);
  const cartCount = useSelector(selectCartTotalItems);
  const wishlistCount = useSelector(selectWishlistTotalItems);

  const [name, setName] = useState(userSession.name || "");
  const [phone, setPhone] = useState(userSession.phone || "");
  const [address, setAddress] = useState(userSession.address || "");
  const [city, setCity] = useState(userSession.city || "");
  const [postalCode, setPostalCode] = useState(userSession.postalCode || "");
  const [favoriteCoffee, setFavoriteCoffee] = useState(
    userSession.favoriteCoffee || "",
  );
  const [profileStatus, setProfileStatus] = useState({ type: "", text: "" });

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordStatus, setPasswordStatus] = useState({ type: "", text: "" });

  const userOrders = useMemo(() => {
    const userEmail = String(userSession.email || "").trim().toLowerCase();
    return orders
      .filter(
        (order) =>
          (order.userId && order.userId === userSession.id) ||
          (order.customerEmail &&
            String(order.customerEmail).trim().toLowerCase() === userEmail),
      )
      .sort((a, b) => getOrderTimestamp(b) - getOrderTimestamp(a));
  }, [orders, userSession.email, userSession.id]);

  const totalSpent = userOrders.reduce(
    (total, order) => total + (Number(order.total) || 0),
    0,
  );
  const completedOrders = userOrders.filter(
    (order) => (order.status || "Pending") === "Completed",
  ).length;
  const activeOrders = userOrders.filter((order) =>
    ["Pending", "Preparing", "Ready"].includes(order.status || "Pending"),
  ).length;

  function handleSaveProfile(event) {
    event.preventDefault();
    setProfileStatus({ type: "", text: "" });

    const result = updateUserProfile({
      userId: userSession.id,
      name,
      phone,
      address,
      city,
      postalCode,
      favoriteCoffee,
    });

    if (!result.ok) {
      setProfileStatus({ type: "error", text: result.error });
      return;
    }

    setProfileStatus({
      type: "success",
      text: "Your profile details have been saved to localStorage.",
    });
  }

  async function handleChangePassword(event) {
    event.preventDefault();
    setPasswordStatus({ type: "", text: "" });

    if (newPassword !== confirmPassword) {
      setPasswordStatus({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    const result = await updateUserPassword({
      userId: userSession.id,
      currentPassword,
      newPassword,
    });

    if (!result.ok) {
      setPasswordStatus({ type: "error", text: result.error });
      return;
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordStatus({
      type: "success",
      text: "Password updated successfully.",
    });
  }

  function handleSignOut() {
    logoutUser();
    router.push("/login");
  }

  return (
    <main className="relative min-h-[70vh] overflow-hidden py-10 sm:py-14">
      <div className="pointer-events-none absolute right-[-8rem] top-[-8rem] h-80 w-80 rounded-full bg-[#DE9E57]/10 blur-[120px]" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/coffee"
          className="inline-flex items-center gap-2 text-sm text-[#B9A795] transition hover:text-[#DE9E57]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Browse coffee menu
        </Link>

        <section className="mt-6 grid gap-5 lg:grid-cols-[1.55fr_0.75fr]">
          <div className="relative overflow-hidden rounded-[28px] border border-[#DE9E57]/20 bg-[linear-gradient(135deg,#24170e_0%,#171009_55%,#21150d_100%)] p-6 shadow-2xl shadow-black/20 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-20 h-52 w-52 rounded-full border border-[#DE9E57]/10" />
            <div className="pointer-events-none absolute -right-7 -top-11 h-36 w-36 rounded-full border border-[#DE9E57]/10" />

            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 sm:gap-5">
                <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[#DE9E57]/50 bg-[#120B06] font-serif text-2xl font-semibold text-[#EAB978] shadow-[0_0_35px_rgba(222,158,87,0.12)] sm:h-24 sm:w-24">
                  {getInitials(userSession.name, userSession.email)}
                  <span className="absolute -bottom-1 -right-1 grid h-7 w-7 place-items-center rounded-full border-4 border-[#21150d] bg-[#DE9E57] text-[#120B06]">
                    <Check size={12} strokeWidth={3} aria-hidden="true" />
                  </span>
                </div>
                <div>
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#DE9E57]">
                    <Crown size={14} aria-hidden="true" />
                    Café Aura Member
                  </p>
                  <h1 className="mt-2 font-serif text-3xl font-medium text-white sm:text-4xl">
                    {userSession.name || "Welcome back"}
                  </h1>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#B9A795]">
                    <span className="inline-flex items-center gap-1.5">
                      <Mail size={13} className="text-[#DE9E57]" aria-hidden="true" />
                      {userSession.email}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={13} className="text-[#DE9E57]" aria-hidden="true" />
                      {formatJoinedDate(userSession.createdAt)}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-full border border-white/10 bg-black/10 px-4 py-2 text-xs font-medium text-[#E8D8C7] transition hover:border-red-400/40 hover:text-red-300"
              >
                <LogOut size={14} aria-hidden="true" />
                Sign out
              </button>
            </div>
          </div>

          <aside className="relative overflow-hidden rounded-[28px] border border-[#E0B06E]/25 bg-[linear-gradient(145deg,#DDAF70_0%,#C69052_100%)] p-6 text-[#1A1008] shadow-2xl shadow-black/20">
            <div className="absolute -right-9 -top-9 h-32 w-32 rounded-full border border-[#201308]/10" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]">
                  <Star size={15} fill="currentColor" aria-hidden="true" />
                  Gold Member
                </span>
                <Coffee size={28} strokeWidth={1.5} aria-hidden="true" />
              </div>
              <p className="mt-8 text-xs font-semibold uppercase tracking-[0.16em] opacity-70">
                Lifetime coffee spend
              </p>
              <p className="mt-1 font-serif text-4xl font-semibold">
                {currency.format(totalSpent)}
              </p>
              <div className="mt-6">
                <div className="mb-2 flex justify-between text-xs font-semibold">
                  <span>{completedOrders} completed</span>
                  <span>{activeOrders} active</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#1A1008]/15">
                  <div
                    className="h-full rounded-full bg-[#1A1008]"
                    style={{
                      width: `${Math.min(
                        100,
                        (completedOrders / Math.max(1, completedOrders + activeOrders)) * 100,
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </aside>
        </section>

        <section aria-label="Account summary" className="mt-5 grid gap-4 sm:grid-cols-3">
          <article className="rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-[#B9A795]">My orders</p>
                <p className="mt-2 text-3xl font-semibold text-[#F5EBE1]">{userOrders.length}</p>
                <p className="mt-1 text-xs text-[#9A8978]">{activeOrders} currently in progress</p>
              </div>
              <span className="rounded-xl border border-[#DE9E57]/15 bg-[#DE9E57]/10 p-3 text-[#DE9E57]">
                <ShoppingBag size={20} aria-hidden="true" />
              </span>
            </div>
          </article>

          <Link href="/cart" className="group rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 transition hover:border-[#DE9E57]/40">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-[#B9A795]">Cart items</p>
                <p className="mt-2 text-3xl font-semibold text-[#F5EBE1]">{cartCount}</p>
                <p className="mt-1 text-xs text-[#DE9E57]">Continue shopping →</p>
              </div>
              <span className="rounded-xl border border-[#DE9E57]/15 bg-[#DE9E57]/10 p-3 text-[#DE9E57]">
                <Coffee size={20} aria-hidden="true" />
              </span>
            </div>
          </Link>

          <Link href="/wishlist" className="group rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 transition hover:border-[#DE9E57]/40">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-[#B9A795]">Wishlist</p>
                <p className="mt-2 text-3xl font-semibold text-[#F5EBE1]">{wishlistCount}</p>
                <p className="mt-1 text-xs text-[#DE9E57]">View saved favorites →</p>
              </div>
              <span className="rounded-xl border border-[#DE9E57]/15 bg-[#DE9E57]/10 p-3 text-[#DE9E57]">
                <Heart size={20} aria-hidden="true" />
              </span>
            </div>
          </Link>
        </section>

      {/* Profile Details & Password */}
      <section className="mt-8 grid items-start gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-[#DE9E57]/10 p-2.5 text-[#DE9E57]">
              <User size={19} aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-semibold text-[#F5EBE1]">
                Personal details
              </h2>
              <p className="mt-0.5 text-sm text-[#9A8978]">
                Manage your contact and delivery info for faster checkout.
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-[#E8D8C7]">
              Full name
              <input
                required
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  setProfileStatus({ type: "", text: "" });
                }}
                placeholder="Your full name"
                className={inputClassName}
              />
            </label>

            <label className="block text-sm text-[#E8D8C7]">
              Email address
              <input
                type="email"
                value={userSession.email}
                readOnly
                className={`${inputClassName} cursor-not-allowed opacity-70`}
              />
            </label>

            <label className="block text-sm text-[#E8D8C7]">
              Phone number
              <input
                type="tel"
                value={phone}
                onChange={(event) => {
                  setPhone(event.target.value);
                  setProfileStatus({ type: "", text: "" });
                }}
                placeholder="+880 1XXX-XXXXXX"
                className={inputClassName}
              />
            </label>

            <label className="block text-sm text-[#E8D8C7]">
              Favorite roast / drink
              <input
                value={favoriteCoffee}
                onChange={(event) => {
                  setFavoriteCoffee(event.target.value);
                  setProfileStatus({ type: "", text: "" });
                }}
                placeholder="e.g. Latte Supreme, Medium Roast"
                className={inputClassName}
              />
            </label>
          </div>

          <label className="mt-4 block text-sm text-[#E8D8C7]">
            Default delivery address
            <input
              value={address}
              onChange={(event) => {
                setAddress(event.target.value);
                setProfileStatus({ type: "", text: "" });
              }}
              placeholder="Street address and house number"
              className={inputClassName}
            />
          </label>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-[#E8D8C7]">
              City
              <input
                value={city}
                onChange={(event) => {
                  setCity(event.target.value);
                  setProfileStatus({ type: "", text: "" });
                }}
                placeholder="City"
                className={inputClassName}
              />
            </label>

            <label className="block text-sm text-[#E8D8C7]">
              Postal code
              <input
                value={postalCode}
                onChange={(event) => {
                  setPostalCode(event.target.value);
                  setProfileStatus({ type: "", text: "" });
                }}
                placeholder="Postal code"
                className={inputClassName}
              />
            </label>
          </div>

          {profileStatus.text && (
            <p
              role={profileStatus.type === "error" ? "alert" : "status"}
              className={`mt-4 flex items-center gap-2 text-sm ${
                profileStatus.type === "error"
                  ? "text-red-300"
                  : "text-emerald-300"
              }`}
            >
              {profileStatus.type === "success" && (
                <Check size={16} aria-hidden="true" />
              )}
              {profileStatus.text}
            </p>
          )}

          <button
            type="submit"
            className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#DE9E57] px-5 text-sm font-semibold text-[#1B110A] transition hover:bg-[#EBB36F]"
          >
            Save profile details
          </button>
        </form>

        {/* Saved Snapshot + Change Password */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-[#F5EBE1]">
              Account summary
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-3">
                <dt className="inline-flex items-center gap-2 text-[#9A8978]">
                  <User size={14} className="text-[#DE9E57]" aria-hidden="true" />
                  Name
                </dt>
                <dd className="text-right font-medium text-[#F5EBE1]">
                  {userSession.name || "Not set"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-3">
                <dt className="inline-flex items-center gap-2 text-[#9A8978]">
                  <Phone size={14} className="text-[#DE9E57]" aria-hidden="true" />
                  Phone
                </dt>
                <dd className="text-right text-[#E8D8C7]">
                  {userSession.phone || "Not added"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-3">
                <dt className="inline-flex items-center gap-2 text-[#9A8978]">
                  <MapPin size={14} className="text-[#DE9E57]" aria-hidden="true" />
                  Address
                </dt>
                <dd className="max-w-56 text-right text-[#E8D8C7]">
                  {[userSession.address, userSession.city, userSession.postalCode]
                    .filter(Boolean)
                    .join(", ") || "Not added"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="inline-flex items-center gap-2 text-[#9A8978]">
                  <Coffee size={14} className="text-[#DE9E57]" aria-hidden="true" />
                  Favorite
                </dt>
                <dd className="text-right text-[#DE9E57]">
                  {userSession.favoriteCoffee || "Not set"}
                </dd>
              </div>
            </dl>
          </div>

          <form
            onSubmit={handleChangePassword}
            className="rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 sm:p-6"
          >
            <div className="flex items-center gap-3">
              <span className="rounded-xl bg-[#DE9E57]/10 p-2 text-[#DE9E57]">
                <KeyRound size={17} aria-hidden="true" />
              </span>
              <h2 className="text-lg font-semibold text-[#F5EBE1]">
                Change password
              </h2>
            </div>

            <div className="mt-4 space-y-3">
              <label className="block text-xs text-[#E8D8C7]">
                Current password
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  placeholder="••••••••"
                  className={inputClassName}
                />
              </label>

              <label className="block text-xs text-[#E8D8C7]">
                New password
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  placeholder="At least 8 characters"
                  className={inputClassName}
                />
              </label>

              <label className="block text-xs text-[#E8D8C7]">
                Confirm new password
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter new password"
                  className={inputClassName}
                />
              </label>
            </div>

            {passwordStatus.text && (
              <p
                role={passwordStatus.type === "error" ? "alert" : "status"}
                className={`mt-3 text-xs ${
                  passwordStatus.type === "error"
                    ? "text-red-300"
                    : "text-emerald-300"
                }`}
              >
                {passwordStatus.text}
              </p>
            )}

            <button
              type="submit"
              className="mt-4 inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-[#DE9E57]/40 bg-[#DE9E57]/15 px-4 text-xs font-semibold text-[#DE9E57] transition hover:bg-[#DE9E57] hover:text-[#120B06]"
            >
              Update password
            </button>
          </form>
        </div>
      </section>

      {/* User Order History */}
      <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[#F5EBE1]">
              My order history
            </h2>
            <p className="mt-1 text-sm text-[#9A8978]">
              Your recent orders, item details, and preparation progress.
            </p>
          </div>
          <Link
            href="/coffee"
            className="rounded-xl border border-white/10 px-3.5 py-2 text-xs font-medium text-[#DE9E57] transition hover:border-[#DE9E57]"
          >
            Order coffee
          </Link>
        </div>

        {userOrders.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-white/10 p-8 text-center">
            <p className="text-sm text-[#B9A795]">
              You haven&apos;t placed any orders under this account yet.
            </p>
            <p className="mt-1 text-xs text-[#827365]">
              Orders placed with {userSession.email} will appear here.
            </p>
            <Link
              href="/coffee"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#DE9E57] px-5 py-2.5 text-xs font-semibold text-[#120B06] transition hover:bg-[#EBB36F]"
            >
              Explore the menu
            </Link>
          </div>
        ) : (
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            {userOrders.map((order) => {
              const status = order.status || "Pending";
              const badgeClass =
                STATUS_BADGE_STYLES[status] ||
                "border-white/10 bg-white/5 text-[#E8D8C7]";
              const isDineIn =
                order.orderType === "Dine-in" || Boolean(order.tableNumber);
              const progressIndex = ORDER_PROGRESS_STATUSES.indexOf(status);
              const hasItems = Array.isArray(order.items) && order.items.length > 0;

              return (
                <article
                  key={order.id}
                  className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#120B06]/75"
                >
                  <div className="p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-semibold text-[#F5EBE1]">
                            {order.id}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeClass}`}
                          >
                            {status}
                          </span>
                        </div>
                        <span className="mt-2 inline-flex items-center gap-1.5 text-xs text-[#9A8978]">
                          <Calendar size={12} aria-hidden="true" />
                          {getOrderDateLabel(order)}
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DE9E57]/20 bg-[#DE9E57]/10 px-3 py-1 text-[11px] text-[#DE9E57]">
                        {isDineIn ? (
                          <MapPin size={12} aria-hidden="true" />
                        ) : (
                          <Truck size={12} aria-hidden="true" />
                        )}
                        {isDineIn
                          ? order.tableNumber || "Dine-in"
                          : "Delivery"}
                      </span>
                    </div>

                    {hasItems ? (
                      <ul className="mt-4 space-y-2 border-t border-white/[0.06] pt-4">
                        {order.items.map((item, index) => (
                          <li
                            key={`${order.id}-${item.id || index}`}
                            className="flex items-start justify-between gap-3 text-sm"
                          >
                            <span className="min-w-0 text-[#D6C5B3]">
                              <span className="mr-2 font-mono text-xs text-[#DE9E57]">
                                {Number(item.quantity) || 1}x
                              </span>
                              {item.name || "Coffee"}
                              {(item.size || item.grind) && (
                                <span className="mt-0.5 block pl-7 text-xs text-[#8A7868]">
                                  {[item.size, item.grind].filter(Boolean).join(" · ")}
                                </span>
                              )}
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
                      <p className="mt-4 border-t border-white/[0.06] pt-4 text-sm text-[#D6C5B3]">
                        {order.itemsSummary || "Coffee order"}
                      </p>
                    )}

                    <div className="mt-4 flex items-center justify-between border-t border-white/[0.06] pt-3">
                      <span className="text-xs text-[#9A8978]">Order total</span>
                      <span className="font-mono text-base font-semibold text-[#DE9E57]">
                        {currency.format(Number(order.total) || 0)}
                      </span>
                    </div>
                  </div>

                  {status === "Cancelled" ? (
                    <div className="border-t border-red-400/10 bg-red-500/[0.04] px-4 py-3 text-xs text-red-300 sm:px-5">
                      This order was cancelled.
                    </div>
                  ) : (
                    <div
                      aria-label={`Order progress: ${status}`}
                      className="border-t border-white/[0.06] bg-white/[0.02] px-4 py-3 sm:px-5"
                    >
                      <div className="grid grid-cols-4 gap-2">
                        {ORDER_PROGRESS_STATUSES.map((step, index) => {
                          const isComplete =
                            progressIndex >= 0 && index <= progressIndex;
                          return (
                            <div key={step} className="min-w-0">
                              <div
                                className={`mb-2 h-1 rounded-full ${
                                  isComplete ? "bg-[#DE9E57]" : "bg-white/10"
                                }`}
                              />
                              <span
                                className={`block truncate text-[10px] ${
                                  isComplete ? "text-[#DE9E57]" : "text-[#74675B]"
                                }`}
                              >
                                {step}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
      </div>
    </main>
  );
}

export default function ProfilePage() {
  const isClientHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const rawUserSession = useSyncExternalStore(
    subscribeToAdminSession,
    getUserSessionSnapshot,
    () => null,
  );
  const rawAdminSession = useSyncExternalStore(
    subscribeToAdminSession,
    getAdminSessionSnapshot,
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

  const adminSession = useMemo(() => {
    if (!rawAdminSession) return null;
    try {
      const parsed = JSON.parse(rawAdminSession);
      return parsed?.role === "admin" && parsed?.email ? parsed : null;
    } catch {
      return null;
    }
  }, [rawAdminSession]);

  if (!isClientHydrated) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-sm text-[#B9A795]" role="status">
          Loading your profile…
        </p>
      </main>
    );
  }

  if (adminSession && !userSession) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#1B110A] p-7 text-center shadow-2xl">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DE9E57]/15 text-[#DE9E57]">
            <ShieldCheck size={24} aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-medium text-[#F5EBE1]">
            Signed in as Admin
          </h1>
          <p className="mt-2 text-sm text-[#B9A795]">
            You are currently signed in with your administrator account (
            {adminSession.email}).
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/admin"
              className="rounded-xl bg-[#DE9E57] px-5 py-2.5 text-sm font-semibold text-[#120B06] transition hover:bg-[#EBB36F]"
            >
              Open Admin Dashboard
            </Link>
            <button
              type="button"
              onClick={logoutUser}
              className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-[#E8D8C7] transition hover:border-red-400/40 hover:text-red-300"
            >
              Sign out
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!userSession) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-4 py-14 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-3xl border border-white/[0.08] bg-[#1B110A] p-7 text-center shadow-2xl">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DE9E57]/15 text-[#DE9E57]">
            <User size={24} aria-hidden="true" />
          </span>
          <h1 className="mt-4 font-serif text-2xl font-medium text-[#F5EBE1]">
            Sign in to view your profile
          </h1>
          <p className="mt-2 text-sm text-[#B9A795]">
            Access your saved personal details, delivery address, and Café Aura
            order history.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="rounded-xl bg-[#DE9E57] px-5 py-2.5 text-sm font-semibold text-[#120B06] transition hover:bg-[#EBB36F]"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-xl border border-white/10 px-5 py-2.5 text-sm font-medium text-[#E8D8C7] transition hover:border-[#DE9E57] hover:text-[#DE9E57]"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return <ProfilePanelContent key={userSession.id} userSession={userSession} />;
}
