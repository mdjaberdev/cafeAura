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
  Heart,
  KeyRound,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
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
    return orders.filter(
      (order) =>
        (order.userId && order.userId === userSession.id) ||
        (order.customerEmail &&
          String(order.customerEmail).trim().toLowerCase() === userEmail),
    );
  }, [orders, userSession.email, userSession.id]);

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
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/coffee"
            className="inline-flex items-center gap-2 text-sm text-[#B9A795] transition hover:text-[#DE9E57]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Browse coffee menu
          </Link>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#DE9E57]/30 bg-[#DE9E57]/15 font-serif text-xl font-semibold text-[#DE9E57]">
              {getInitials(userSession.name, userSession.email)}
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DE9E57]">
                Member Profile
              </p>
              <h1 className="mt-1 font-serif text-2xl font-medium text-[#F5EBE1] sm:text-3xl">
                {userSession.name || "Café Aura Member"}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#9A8978]">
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
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#1B110A] px-4 py-2 text-xs font-medium text-[#E8D8C7] transition hover:border-red-400/40 hover:text-red-300"
        >
          <LogOut size={14} aria-hidden="true" />
          Sign out
        </button>
      </div>

      {/* Quick Summary Cards */}
      <section
        aria-label="Account summary"
        className="mt-8 grid gap-4 sm:grid-cols-3"
      >
        <article className="rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[#B9A795]">My orders</p>
              <p className="mt-2 text-3xl font-semibold text-[#F5EBE1]">
                {userOrders.length}
              </p>
              <p className="mt-1 text-xs text-[#9A8978]">
                Saved order history in browser
              </p>
            </div>
            <span className="rounded-xl bg-[#DE9E57]/10 p-3 text-[#DE9E57]">
              <ShoppingBag size={20} aria-hidden="true" />
            </span>
          </div>
        </article>

        <Link
          href="/cart"
          className="rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 transition hover:border-[#DE9E57]/40"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[#B9A795]">Cart items</p>
              <p className="mt-2 text-3xl font-semibold text-[#F5EBE1]">
                {cartCount}
              </p>
              <p className="mt-1 text-xs text-[#DE9E57]">
                Go to shopping cart →
              </p>
            </div>
            <span className="rounded-xl bg-[#DE9E57]/10 p-3 text-[#DE9E57]">
              <Coffee size={20} aria-hidden="true" />
            </span>
          </div>
        </Link>

        <Link
          href="/wishlist"
          className="rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 transition hover:border-[#DE9E57]/40"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-[#B9A795]">Wishlist</p>
              <p className="mt-2 text-3xl font-semibold text-[#F5EBE1]">
                {wishlistCount}
              </p>
              <p className="mt-1 text-xs text-[#DE9E57]">
                View saved favorites →
              </p>
            </div>
            <span className="rounded-xl bg-[#DE9E57]/10 p-3 text-[#DE9E57]">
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
              Track the live status of orders placed while signed in.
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

              return (
                <article
                  key={order.id}
                  className="rounded-xl border border-white/[0.08] bg-[#120B06]/75 p-4"
                >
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
                        {isDineIn ? (
                          <MapPin size={11} aria-hidden="true" />
                        ) : (
                          <Truck size={11} aria-hidden="true" />
                        )}
                        {isDineIn
                          ? order.tableNumber || "Dine-in"
                          : "Delivery"}
                      </span>
                    </div>
                    <span className="text-xs text-[#9A8978]">
                      {order.createdAt}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[#D6C5B3]">
                    {order.itemsSummary}
                  </p>

                  <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3 text-sm">
                    <span className="text-xs text-[#9A8978]">Order total</span>
                    <span className="font-mono font-semibold text-[#DE9E57]">
                      {currency.format(Number(order.total) || 0)}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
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
