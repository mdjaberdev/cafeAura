"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronRight,
  ClipboardList,
  Coffee,
  DollarSign,
  Eye,
  EyeOff,
  FileText,
  ImageOff,
  KeyRound,
  LayoutGrid,
  List,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  TrendingUp,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { coffeeProducts, categories } from "@/data/products";
import {
  getAdminSessionSnapshot,
  getUsersSnapshot,
  logoutAdmin,
  subscribeToAdminSession,
  subscribeToUsers,
  updateAdminCredentials,
} from "@/data/adminAuth";
import { HOME_SECTION_META } from "@/data/siteContentStorage";
import { AdminLoginGate } from "@/components/admin/AdminLoginGate";
import { OrderManagementSection } from "@/components/admin/OrderManagementSection";
import { RegisteredUsersSection } from "@/components/admin/RegisteredUsersSection";
import { SiteContentManagerSection } from "@/components/admin/SiteContentManagerSection";
import {
  addAdminProduct,
  deleteAdminProduct,
  resetProductsToCatalog,
  toggleProductStock,
} from "@/store/adminSlice";

/* ------------------------------------------------------------------ */
/* Shared styles                                                       */
/* ------------------------------------------------------------------ */

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const inputClassName =
  "mt-1.5 w-full rounded-xl border border-white/10 bg-[#120B06] px-3.5 py-2.5 text-sm text-[#F5EBE1] outline-none transition placeholder:text-[#7F6F60] focus:border-[#DE9E57] focus:ring-2 focus:ring-[#DE9E57]/20";

const focusRing =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DE9E57]";

const ghostButton = `inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#1B110A] px-3.5 text-sm font-medium text-[#E8D8C7] transition hover:border-[#DE9E57]/40 hover:text-[#DE9E57] ${focusRing}`;

const primaryButton = `inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#DE9E57] px-4 text-sm font-semibold text-[#1B110A] transition hover:bg-[#EBB36F] ${focusRing}`;

const subscribeToHydration = () => () => {};
const getClientHydrationSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

const TABS = [
  {
    id: "orders",
    label: "Orders",
    icon: ClipboardList,
    title: "Orders",
    subtitle: "Confirm, prepare and complete what customers have ordered.",
  },
  {
    id: "customers",
    label: "Customers",
    icon: Users,
    title: "Customers",
    subtitle: "People who have created an account with you.",
  },
  {
    id: "products",
    label: "Menu",
    icon: Coffee,
    title: "Menu",
    subtitle: "Add items, and switch them off when they sell out.",
  },
  {
    id: "content",
    label: "Homepage",
    icon: FileText,
    title: "Homepage content",
    subtitle: "Edit what visitors see on the storefront.",
  },
];

const SORT_OPTIONS = [
  { value: "default", label: "Menu order" },
  { value: "name", label: "Name A–Z" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/* ------------------------------------------------------------------ */
/* Small components                                                    */
/* ------------------------------------------------------------------ */

function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  highlight = false,
  onClick,
}) {
  const className = `group w-full rounded-2xl border p-4 text-left transition duration-300 ${
    highlight
      ? "border-[#DE9E57]/50 bg-[linear-gradient(135deg,rgba(222,158,87,0.16),rgba(27,17,10,0.92))]"
      : "border-white/[0.08] bg-[linear-gradient(145deg,#20140d,#191009)]"
  } ${onClick ? "hover:-translate-y-0.5 hover:border-[#DE9E57]/40 hover:shadow-xl hover:shadow-black/10" : ""} ${focusRing}`;

  const body = (
    <>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2 text-[#B9A795]">
          <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
              highlight ? "bg-[#DE9E57]/20" : "bg-white/[0.06]"
            }`}
          >
            <Icon size={16} className="text-[#DE9E57]" aria-hidden="true" />
          </span>
          <p className="truncate text-sm">{label}</p>
        </div>
        {onClick && (
          <ChevronRight
            size={16}
            aria-hidden="true"
            className="shrink-0 text-[#7F6F60] transition group-hover:translate-x-0.5 group-hover:text-[#DE9E57]"
          />
        )}
      </div>
      <p className="mt-3 truncate text-2xl font-semibold text-[#F5EBE1] sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-xs leading-snug text-[#9A8978]">{detail}</p>
    </>
  );

  return onClick ? (
    <button type="button" onClick={onClick} className={className}>
      {body}
    </button>
  ) : (
    <article className={className}>{body}</article>
  );
}

function Field({ label, hint, children }) {
  return (
    <label className="block text-sm text-[#E8D8C7]">
      <span>
        {label}
        {hint && <span className="ml-1.5 text-xs text-[#9A8978]">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function StockSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`inline-flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-xs font-medium transition ${focusRing} ${
        checked
          ? "bg-emerald-500/10 text-emerald-300"
          : "bg-red-400/10 text-red-300"
      }`}
    >
      <span
        className={`relative h-5 w-9 rounded-full transition ${
          checked ? "bg-emerald-500/60" : "bg-white/15"
        }`}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${
            checked ? "left-[18px]" : "left-0.5"
          }`}
        />
      </span>
      {checked ? "In stock" : "Sold out"}
    </button>
  );
}

function ProductThumb({ src, alt, className = "h-14 w-14 rounded-xl" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <span
        className={`grid shrink-0 place-items-center bg-[#120B06] text-[#7F6F60] ${className}`}
      >
        <ImageOff size={18} aria-hidden="true" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
      className={`shrink-0 object-cover ${className}`}
    />
  );
}

function DeleteControl({ product, confirming, onAsk, onConfirm, onCancel }) {
  if (confirming) {
    return (
      <div className="inline-flex items-center gap-2">
        <button
          type="button"
          onClick={onConfirm}
          className={`min-h-9 rounded-lg bg-red-500/90 px-3 text-xs font-semibold text-white hover:bg-red-500 ${focusRing}`}
        >
          Delete
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={`min-h-9 rounded-lg border border-white/10 px-3 text-xs text-[#E8D8C7] ${focusRing}`}
        >
          Keep
        </button>
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onAsk}
      aria-label={`Delete ${product.name}`}
      className={`grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-[#B9A795] transition hover:border-red-400/40 hover:text-red-300 ${focusRing}`}
    >
      <Trash2 size={15} aria-hidden="true" />
    </button>
  );
}

function Modal({ titleId, onClose, children }) {
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/65"
      />
      <div className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-white/10 bg-[#1B110A] p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function AdminPage() {
  const dispatch = useDispatch();
  const { products, orders, hydrated } = useSelector((state) => state.admin);
  const isClientHydrated = useSyncExternalStore(
    subscribeToHydration,
    getClientHydrationSnapshot,
    getServerHydrationSnapshot,
  );
  const rawAdminSession = useSyncExternalStore(
    subscribeToAdminSession,
    getAdminSessionSnapshot,
    () => null,
  );
  const rawRegisteredUsers = useSyncExternalStore(
    subscribeToUsers,
    getUsersSnapshot,
    () => "[]",
  );

  const adminSession = useMemo(() => {
    if (!rawAdminSession) return null;
    try {
      const parsed = JSON.parse(rawAdminSession);
      return parsed?.role === "admin" && parsed?.email ? parsed : null;
    } catch {
      return null;
    }
  }, [rawAdminSession]);

  const registeredUsers = useMemo(() => {
    try {
      const parsed = JSON.parse(rawRegisteredUsers);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((user) => ({
        id: user.id,
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        address: user.address || "",
        city: user.city || "",
        postalCode: user.postalCode || "",
        favoriteCoffee: user.favoriteCoffee || "",
        createdAt: user.createdAt || "",
      }));
    } catch {
      return [];
    }
  }, [rawRegisteredUsers]);

  // Navigation + feedback
  const [activeTab, setActiveTab] = useState("orders");
  const [toast, setToast] = useState("");

  const showToast = useCallback((text) => {
    setToast(text);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  // Account modal
  const [accountOpen, setAccountOpen] = useState(false);
  const [showPasswords, setShowPasswords] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [credentialsMessage, setCredentialsMessage] = useState({
    type: "",
    text: "",
  });

  // Add-product drawer
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("Signature Blends");
  const [origin, setOrigin] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");

  // Product list controls
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("all");
  const [sortBy, setSortBy] = useState("default");
  const [viewMode, setViewMode] = useState("grid");
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const searchRef = useRef(null);

  const closeAccount = useCallback(() => setAccountOpen(false), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  // Drawer: close on Escape
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  // Press "/" to jump to menu search
  useEffect(() => {
    if (activeTab !== "products") return undefined;
    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (event.key !== "/" || tag === "INPUT" || tag === "TEXTAREA") return;
      event.preventDefault();
      searchRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab]);

  const filteredProducts = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    const list = products.filter((product) => {
      if (categoryFilter !== "All" && product.category !== categoryFilter) {
        return false;
      }
      const inStock = product.inStock !== false;
      if (stockFilter === "in" && !inStock) return false;
      if (stockFilter === "out" && inStock) return false;
      if (!term) return true;
      return [product.name, product.category, product.origin]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(term));
    });
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "price-asc") {
      return [...list].sort(
        (a, b) => (Number(a.price) || 0) - (Number(b.price) || 0),
      );
    }
    if (sortBy === "price-desc") {
      return [...list].sort(
        (a, b) => (Number(b.price) || 0) - (Number(a.price) || 0),
      );
    }
    return list;
  }, [products, searchQuery, categoryFilter, stockFilter, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    categoryFilter !== "All" ||
    stockFilter !== "all";

  const inStockCount = products.filter(
    (product) => product.inStock !== false,
  ).length;
  const soldOutCount = products.length - inStockCount;
  const newOrdersCount = orders.filter(
    (order) => order.status === "Pending",
  ).length;
  const preparingCount = orders.filter(
    (order) => order.status === "Preparing",
  ).length;
  const pendingOrdersCount = newOrdersCount + preparingCount;
  const dineInOrdersCount = orders.filter(
    (order) => order.orderType === "Dine-in" || Boolean(order.tableNumber),
  ).length;
  const deliveryOrdersCount = orders.length - dineInOrdersCount;
  const activeRevenue = orders
    .filter((order) => order.status !== "Cancelled")
    .reduce((sum, order) => sum + (Number(order.total) || 0), 0);
  const completedOrdersCount = orders.filter(
    (order) => order.status === "Completed",
  ).length;

  const tabCounts = {
    orders: pendingOrdersCount,
    customers: registeredUsers.length,
    products: products.length,
    content: HOME_SECTION_META.length,
  };

  const currentTab = TABS.find((tab) => tab.id === activeTab) || TABS[0];

  function resetFilters() {
    setSearchQuery("");
    setCategoryFilter("All");
    setStockFilter("all");
  }

  function resetProductForm() {
    setName("");
    setPrice("");
    setCategory("Signature Blends");
    setOrigin("");
    setNotesInput("");
    setImage("");
    setDescription("");
    setFormError("");
  }

  function openAccount() {
    setCredentialsMessage({ type: "", text: "" });
    setAccountOpen(true);
  }

  function handleAddProduct(event) {
    event.preventDefault();
    setFormError("");

    const numericPrice = Number(price);
    if (!name.trim()) {
      setFormError("Enter a product name.");
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError("Enter a price greater than zero.");
      return;
    }

    const trimmedImage = image.trim();
    if (!trimmedImage) {
      setFormError("Add a product image URL.");
      return;
    }

    try {
      const imageUrl = new URL(trimmedImage);
      if (imageUrl.protocol !== "https:" || trimmedImage.length > 1000) {
        setFormError("Use an HTTPS image link under 1,000 characters.");
        return;
      }
    } catch {
      setFormError("Enter a valid HTTPS image link.");
      return;
    }

    const parsedNotes = notesInput
      .split(",")
      .map((note) => note.trim())
      .filter(Boolean);

    dispatch(
      addAdminProduct({
        name: name.trim(),
        category,
        price: numericPrice,
        origin: origin.trim() || "Specialty Estate",
        notes: parsedNotes.length > 0 ? parsedNotes : undefined,
        image: trimmedImage,
        description:
          description.trim() ||
          "Small-batch Café Aura specialty coffee crafted for rich aroma and balance.",
        inStock: true,
      }),
    );

    showToast(`Added “${name.trim()}” to the menu.`);
    resetProductForm();
    setDrawerOpen(false);
  }

  function handleDeleteProduct(product) {
    dispatch(deleteAdminProduct(product.id));
    setPendingDeleteId(null);
    showToast(`Deleted “${product.name}”.`);
  }

  function handleToggleStock(product) {
    dispatch(toggleProductStock(product.id));
    showToast(
      product.inStock !== false
        ? `${product.name} marked sold out.`
        : `${product.name} is back in stock.`,
    );
  }

  function handleResetCatalog() {
    if (window.confirm("Restore the original Café Aura coffee menu?")) {
      dispatch(resetProductsToCatalog(coffeeProducts));
      resetFilters();
      showToast("Menu restored to the original products.");
    }
  }

  async function handleUpdateCredentials(event) {
    event.preventDefault();
    setCredentialsMessage({ type: "", text: "" });

    const result = await updateAdminCredentials({
      currentPassword,
      newEmail: newAdminEmail || adminSession?.email || "",
      newPassword: newAdminPassword,
    });

    if (!result.ok) {
      setCredentialsMessage({ type: "error", text: result.error });
      return;
    }

    setCurrentPassword("");
    setNewAdminPassword("");
    setNewAdminEmail("");
    setAccountOpen(false);
    showToast("Login details updated.");
  }

  /* ---------------------------------------------------------------- */
  /* Early states                                                      */
  /* ---------------------------------------------------------------- */

  if (!isClientHydrated || !hydrated) {
    return (
      <main className="mx-auto min-h-[70vh] max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="animate-pulse space-y-4" role="status">
          <div className="h-8 w-56 rounded-lg bg-white/10" />
          <div className="h-4 w-80 max-w-full rounded bg-white/[0.06]" />
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-28 rounded-2xl bg-white/[0.06]" />
            ))}
          </div>
          <span className="sr-only">Loading admin dashboard…</span>
        </div>
      </main>
    );
  }

  if (!adminSession) {
    return <AdminLoginGate />;
  }

  /* ---------------------------------------------------------------- */
  /* Render                                                            */
  /* ---------------------------------------------------------------- */

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/[0.08] bg-[linear-gradient(180deg,#1C1109,#120B07)] lg:flex">
        <div className="flex items-center gap-3 px-5 py-6">
          <span className="relative grid h-11 w-11 place-items-center rounded-2xl border border-[#DE9E57]/30 bg-[linear-gradient(145deg,#DE9E57,#B97332)] text-[#1B110A] shadow-lg shadow-[#DE9E57]/10">
            <Coffee size={21} aria-hidden="true" />
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-[#1C1109] bg-emerald-400" />
          </span>

          <div className="min-w-0">
            <Link href="/">
              <p className="truncate font-serif text-lg font-medium leading-tight text-[#F5EBE1]">
                Café Aura
              </p>
              <p className="text-xs text-[#9A8978]">Admin</p>
            </Link>
          </div>
        </div>

        <nav aria-label="Admin sections" className="flex-1 space-y-1 px-3">
          {TABS.map(({ id, label, icon: Icon }) => {
            const selected = activeTab === id;
            const needsAttention = id === "orders" && tabCounts.orders > 0;
            return (
              <button
                key={id}
                type="button"
                aria-current={selected ? "page" : undefined}
                onClick={() => setActiveTab(id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${focusRing} ${
                  selected
                    ? "border border-[#DE9E57]/20 bg-[linear-gradient(90deg,rgba(222,158,87,0.18),rgba(222,158,87,0.05))] text-[#F5EBE1] shadow-lg shadow-black/10"
                    : "text-[#B9A795] hover:bg-white/[0.04] hover:text-[#F5EBE1]"
                }`}
              >
                <Icon
                  size={18}
                  aria-hidden="true"
                  className={selected ? "text-[#DE9E57]" : ""}
                />
                <span className="flex-1 text-left">{label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    needsAttention
                      ? "bg-[#DE9E57] font-semibold text-[#1B110A]"
                      : "bg-white/10 text-[#B9A795]"
                  }`}
                >
                  {tabCounts[id]}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/[0.08] p-3">
          <Link
            href="/"
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#B9A795] transition hover:bg-white/[0.04] hover:text-[#DE9E57] ${focusRing}`}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            Back to storefront
          </Link>
          <button
            type="button"
            onClick={openAccount}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-[#E8D8C7] transition hover:bg-white/[0.04] ${focusRing}`}
          >
            <UserCircle
              size={20}
              aria-hidden="true"
              className="shrink-0 text-[#DE9E57]"
            />
            <span className="min-w-0 flex-1">
              <span className="block truncate">{adminSession.email}</span>
              <span className="block text-xs text-[#9A8978]">
                Account and sign out
              </span>
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#150D07]/95 px-4 py-3 backdrop-blur lg:hidden">
        <Link
          href="/"
          aria-label="Back to storefront"
          className={`grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-[#B9A795] ${focusRing}`}
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </Link>
        <p className="font-serif text-lg font-medium text-[#F5EBE1]">
          Café Aura admin
        </p>
        <button
          type="button"
          onClick={openAccount}
          aria-label="Account"
          className={`grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-[#DE9E57] ${focusRing}`}
        >
          <UserCircle size={20} aria-hidden="true" />
        </button>
      </header>

      {/* Main */}
      <main className="px-4 pb-28 pt-6 sm:px-6 sm:pt-8 lg:ml-64 lg:px-10 lg:pb-16 lg:pt-10">
        <div className="mx-auto max-w-6xl">
          {/* Page header */}
          <section className="relative overflow-hidden rounded-[26px] border border-[#DE9E57]/15 bg-[linear-gradient(135deg,#23170e_0%,#181009_58%,#21150d_100%)] px-5 py-5 shadow-2xl shadow-black/10 sm:px-7 sm:py-6">
            <div className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full border border-[#DE9E57]/10" />
            <div className="pointer-events-none absolute -right-7 -top-11 h-32 w-32 rounded-full border border-[#DE9E57]/10" />
            <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                {activeTab === "orders" && (
                  <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#DE9E57]">
                    <Sparkles size={13} aria-hidden="true" />
                    {getGreeting()}, Administrator
                  </p>
                )}
                <h1 className="font-serif text-3xl font-medium text-[#F5EBE1] sm:text-4xl">
                  {currentTab.title}
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#B9A795]">
                  {currentTab.subtitle}
                </p>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/[0.07] bg-black/10 px-3 py-1 text-[11px] text-[#9A8978]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Browser storage synced
                </p>
              </div>
              {activeTab === "products" && (
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className={`${primaryButton} self-start shadow-lg shadow-[#DE9E57]/10 sm:self-auto`}
                >
                  <Plus size={17} aria-hidden="true" />
                  Add product
                </button>
              )}
              {activeTab === "orders" && (
                <div className="hidden min-w-44 rounded-2xl border border-[#DE9E57]/20 bg-[#120B06]/45 p-4 sm:block">
                  <div className="flex items-center gap-2 text-xs text-[#B9A795]">
                    <TrendingUp size={14} className="text-[#DE9E57]" aria-hidden="true" />
                    Active revenue
                  </div>
                  <p className="mt-2 font-serif text-2xl font-semibold text-[#EAB978]">
                    {currency.format(activeRevenue)}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Orders overview */}
          {activeTab === "orders" && (
            <>
              {pendingOrdersCount > 0 ? (
                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-[#DE9E57]/40 bg-[#DE9E57]/[0.1] p-4">
                  <AlertCircle
                    size={20}
                    className="shrink-0 text-[#DE9E57]"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-[#F5EBE1]">
                    {newOrdersCount > 0 && (
                      <>
                        <strong className="font-semibold">
                          {newOrdersCount} new{" "}
                          {newOrdersCount === 1 ? "order is" : "orders are"}{" "}
                          waiting
                        </strong>
                        {preparingCount > 0 ? ", and " : "."}
                      </>
                    )}
                    {preparingCount > 0 && (
                      <>{preparingCount} being prepared.</>
                    )}
                  </p>
                </div>
              ) : (
                <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/[0.06] p-4">
                  <Check
                    size={20}
                    className="shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-emerald-100">
                    All caught up. No orders need your attention.
                  </p>
                </div>
              )}

              <section
                aria-label="Store overview"
                className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
              >
                <StatCard
                  icon={ShoppingBag}
                  label="Total orders"
                  value={orders.length}
                  detail={`${dineInOrdersCount} dine-in, ${deliveryOrdersCount} delivery`}
                />
                <StatCard
                  icon={DollarSign}
                  label="Revenue"
                  value={currency.format(activeRevenue)}
                  detail={`${completedOrdersCount} completed, cancelled excluded`}
                />
                <StatCard
                  icon={Users}
                  label="Customers"
                  value={registeredUsers.length}
                  detail="Registered accounts"
                  onClick={() => setActiveTab("customers")}
                />
                <StatCard
                  icon={Coffee}
                  label="Menu items"
                  value={products.length}
                  detail={`${inStockCount} in stock, ${soldOutCount} sold out`}
                  highlight={soldOutCount > 0}
                  onClick={() => setActiveTab("products")}
                />
              </section>
            </>
          )}

          {/* Orders */}
          {activeTab === "orders" && (
            <div id="panel-orders">
              <OrderManagementSection orders={orders} />
            </div>
          )}

          {/* Customers */}
          {activeTab === "customers" && (
            <div id="panel-customers">
              <RegisteredUsersSection users={registeredUsers} orders={orders} />
            </div>
          )}

          {/* Products */}
          {activeTab === "products" && (
            <section
              id="panel-products"
              className="mt-6 rounded-2xl border border-white/[0.08] bg-[#1B110A] p-4 sm:p-6"
            >
              {/* Summary + secondary action */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-[#B9A795]">
                  <span className="font-semibold text-[#F5EBE1]">
                    {products.length}
                  </span>{" "}
                  items,{" "}
                  <span className="text-emerald-300">
                    {inStockCount} in stock
                  </span>
                  {soldOutCount > 0 && (
                    <>
                      ,{" "}
                      <span className="text-red-300">
                        {soldOutCount} sold out
                      </span>
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={handleResetCatalog}
                  className={ghostButton}
                >
                  <RotateCcw size={15} aria-hidden="true" />
                  Restore original menu
                </button>
              </div>

              {/* Filters */}
              <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
                <label className="relative block">
                  <span className="sr-only">Search products</span>
                  <Search
                    size={17}
                    aria-hidden="true"
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9A8978]"
                  />
                  <input
                    ref={searchRef}
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search by name, category or origin  ( / )"
                    className="w-full rounded-xl border border-white/10 bg-[#120B06] py-2.5 pl-10 pr-4 text-sm text-[#F5EBE1] outline-none placeholder:text-[#7F6F60] focus:border-[#DE9E57] focus:ring-2 focus:ring-[#DE9E57]/20"
                  />
                </label>

                <label className="block">
                  <span className="sr-only">Sort products</span>
                  <select
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#120B06] px-3.5 py-2.5 text-sm text-[#F5EBE1] outline-none focus:border-[#DE9E57] md:w-auto"
                  >
                    {SORT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div
                  role="group"
                  aria-label="Layout"
                  className="hidden grid-cols-2 rounded-xl border border-white/10 bg-[#120B06] p-1 md:grid"
                >
                  {[
                    ["grid", "Grid view", LayoutGrid],
                    ["list", "List view", List],
                  ].map(([value, label, Icon]) => (
                    <button
                      key={value}
                      type="button"
                      aria-label={label}
                      aria-pressed={viewMode === value}
                      onClick={() => setViewMode(value)}
                      className={`grid place-items-center rounded-lg px-3 transition ${focusRing} ${
                        viewMode === value
                          ? "bg-[#DE9E57] text-[#1B110A]"
                          : "text-[#B9A795] hover:text-[#F5EBE1]"
                      }`}
                    >
                      <Icon size={16} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Category chips */}
              <div
                role="group"
                aria-label="Filter by category"
                className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1"
              >
                {categories.map((item) => {
                  const active = categoryFilter === item;
                  const count =
                    item === "All"
                      ? products.length
                      : products.filter((p) => p.category === item).length;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategoryFilter(item)}
                      className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${focusRing} ${
                        active
                          ? "border-[#DE9E57] bg-[#DE9E57] text-[#1B110A]"
                          : "border-white/10 text-[#B9A795] hover:border-[#DE9E57]/40 hover:text-[#F5EBE1]"
                      }`}
                    >
                      {item === "All" ? "All" : item}
                      <span
                        className={`ml-1.5 ${
                          active ? "text-[#1B110A]/70" : "text-[#7F6F60]"
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Stock filter */}
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  aria-label="Filter by stock"
                  className="inline-grid grid-cols-3 rounded-xl border border-white/10 bg-[#120B06] p-1 text-sm"
                >
                  {[
                    ["all", "All"],
                    ["in", "In stock"],
                    ["out", "Sold out"],
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={stockFilter === value}
                      onClick={() => setStockFilter(value)}
                      className={`rounded-lg px-3 py-1.5 text-xs transition sm:text-sm ${focusRing} ${
                        stockFilter === value
                          ? "bg-white/15 font-semibold text-[#F5EBE1]"
                          : "text-[#B9A795] hover:text-[#F5EBE1]"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <p className="text-xs text-[#9A8978]" aria-live="polite">
                  Showing {filteredProducts.length} of {products.length}
                  {hasActiveFilters && (
                    <>
                      {" "}
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="ml-1 text-[#DE9E57] underline-offset-2 hover:underline"
                      >
                        Clear filters
                      </button>
                    </>
                  )}
                </p>
              </div>

              {/* Grid view (list view on mobile always) */}
              {viewMode === "grid" ? (
                <ul className="mt-5 hidden grid-cols-2 gap-4 md:grid xl:grid-cols-3">
                  {filteredProducts.map((product) => {
                    const isInStock = product.inStock !== false;
                    const confirming = pendingDeleteId === product.id;
                    return (
                      <li
                        key={product.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#120B06]"
                      >
                        <div className="relative">
                          <ProductThumb
                            src={product.image}
                            alt=""
                            className="aspect-[4/3] w-full rounded-none"
                          />
                          {!isInStock && (
                            <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-medium text-red-300">
                              Sold out
                            </span>
                          )}
                        </div>
                        <div className="flex flex-1 flex-col p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p
                                className={`truncate font-medium ${
                                  isInStock
                                    ? "text-[#F5EBE1]"
                                    : "text-[#9A8978]"
                                }`}
                              >
                                {product.name}
                              </p>
                              <p className="mt-0.5 truncate text-xs text-[#9A8978]">
                                {product.category}
                                {product.origin ? `, ${product.origin}` : ""}
                              </p>
                            </div>
                            <p className="shrink-0 text-sm font-semibold text-[#DE9E57]">
                              {currency.format(Number(product.price) || 0)}
                            </p>
                          </div>
                          <div className="mt-4 flex items-center justify-between gap-2">
                            <StockSwitch
                              checked={isInStock}
                              onChange={() => handleToggleStock(product)}
                              label={`${product.name}: ${
                                isInStock ? "in stock" : "sold out"
                              }. Toggle availability`}
                            />
                            <DeleteControl
                              product={product}
                              confirming={confirming}
                              onAsk={() => setPendingDeleteId(product.id)}
                              onConfirm={() => handleDeleteProduct(product)}
                              onCancel={() => setPendingDeleteId(null)}
                            />
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : null}

              {/* List view (also used on mobile) */}
              <ul
                className={`mt-4 divide-y divide-white/[0.06] ${
                  viewMode === "grid" ? "md:hidden" : ""
                }`}
              >
                {filteredProducts.map((product) => {
                  const isInStock = product.inStock !== false;
                  const confirming = pendingDeleteId === product.id;
                  return (
                    <li
                      key={product.id}
                      className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4"
                    >
                      <ProductThumb src={product.image} alt="" />
                      <div className="min-w-0 flex-1 basis-40">
                        <p
                          className={`truncate font-medium ${
                            isInStock ? "text-[#F5EBE1]" : "text-[#9A8978]"
                          }`}
                        >
                          {product.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#9A8978]">
                          {product.category}
                          {product.origin ? `, ${product.origin}` : ""}
                        </p>
                      </div>
                      <p className="w-20 text-sm font-medium text-[#E8D8C7] sm:text-right">
                        {currency.format(Number(product.price) || 0)}
                      </p>
                      <StockSwitch
                        checked={isInStock}
                        onChange={() => handleToggleStock(product)}
                        label={`${product.name}: ${
                          isInStock ? "in stock" : "sold out"
                        }. Toggle availability`}
                      />
                      <DeleteControl
                        product={product}
                        confirming={confirming}
                        onAsk={() => setPendingDeleteId(product.id)}
                        onConfirm={() => handleDeleteProduct(product)}
                        onCancel={() => setPendingDeleteId(null)}
                      />
                    </li>
                  );
                })}
              </ul>

              {filteredProducts.length === 0 && (
                <div className="py-14 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-white/[0.06] text-[#9A8978]">
                    <Coffee size={22} aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-sm text-[#E8D8C7]">
                    {products.length === 0
                      ? "Your menu is empty."
                      : "No products match these filters."}
                  </p>
                  <button
                    type="button"
                    onClick={
                      products.length === 0
                        ? () => setDrawerOpen(true)
                        : resetFilters
                    }
                    className={`${primaryButton} mt-4`}
                  >
                    {products.length === 0
                      ? "Add your first product"
                      : "Clear filters"}
                  </button>
                </div>
              )}
            </section>
          )}

          {/* Content */}
          {activeTab === "content" && (
            <div id="panel-content">
              <SiteContentManagerSection />
            </div>
          )}
        </div>
      </main>

      {/* Mobile bottom navigation */}
      <nav
        aria-label="Admin sections"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-[#DE9E57]/10 bg-[#150D07]/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_35px_rgba(0,0,0,0.25)] backdrop-blur-xl lg:hidden"
      >
        {TABS.map(({ id, label, icon: Icon }) => {
          const selected = activeTab === id;
          const needsAttention = id === "orders" && tabCounts.orders > 0;
          return (
            <button
              key={id}
              type="button"
              aria-current={selected ? "page" : undefined}
              onClick={() => setActiveTab(id)}
              className={`relative flex flex-col items-center gap-1 px-2 py-2.5 text-xs font-medium transition ${focusRing} ${
                selected ? "text-[#DE9E57]" : "text-[#9A8978]"
              }`}
            >
              <span className="relative">
                <Icon size={20} aria-hidden="true" />
                {needsAttention && (
                  <span className="absolute -right-2.5 -top-1.5 min-w-[18px] rounded-full bg-[#DE9E57] px-1 text-center text-[10px] font-bold leading-[18px] text-[#1B110A]">
                    {tabCounts.orders}
                  </span>
                )}
              </span>
              {label}
              {selected && (
                <span className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-[#DE9E57]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Account modal */}
      {accountOpen && (
        <Modal titleId="account-title" onClose={closeAccount}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="account-title"
                className="text-lg font-semibold text-[#F5EBE1]"
              >
                Your account
              </h2>
              <p className="mt-1 truncate text-sm text-[#9A8978]">
                Signed in as {adminSession.email}
              </p>
            </div>
            <button
              type="button"
              onClick={closeAccount}
              aria-label="Close"
              className={`rounded-lg p-1.5 text-[#9A8978] hover:text-[#F5EBE1] ${focusRing}`}
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleUpdateCredentials} className="mt-5 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-[#E8D8C7]">
              <KeyRound
                size={16}
                className="text-[#DE9E57]"
                aria-hidden="true"
              />
              Change login details
            </div>
            <p className="-mt-2 text-xs text-[#9A8978]">
              Enter your current password to confirm. Leave the email or new
              password blank to keep them.
            </p>

            <Field label="Current password">
              <input
                type={showPasswords ? "text" : "password"}
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(event) => setCurrentPassword(event.target.value)}
                className={inputClassName}
              />
            </Field>
            <Field label="Admin email">
              <input
                type="email"
                autoComplete="username"
                value={newAdminEmail}
                onChange={(event) => setNewAdminEmail(event.target.value)}
                placeholder={adminSession.email}
                className={inputClassName}
              />
            </Field>
            <Field label="New password" hint="At least 6 characters">
              <input
                type={showPasswords ? "text" : "password"}
                minLength={6}
                autoComplete="new-password"
                value={newAdminPassword}
                onChange={(event) => setNewAdminPassword(event.target.value)}
                className={inputClassName}
              />
            </Field>

            {credentialsMessage.text && (
              <p
                role={credentialsMessage.type === "error" ? "alert" : "status"}
                className={`text-sm ${
                  credentialsMessage.type === "error"
                    ? "text-red-300"
                    : "text-emerald-300"
                }`}
              >
                {credentialsMessage.text}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                onClick={() => setShowPasswords((prev) => !prev)}
                className={`inline-flex items-center gap-2 self-start rounded text-sm text-[#B9A795] hover:text-[#F5EBE1] ${focusRing}`}
              >
                {showPasswords ? (
                  <EyeOff size={15} aria-hidden="true" />
                ) : (
                  <Eye size={15} aria-hidden="true" />
                )}
                {showPasswords ? "Hide passwords" : "Show passwords"}
              </button>
              <button
                type="submit"
                className={`${primaryButton} w-full sm:w-auto`}
              >
                Save changes
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-white/[0.08] pt-5">
            <button
              type="button"
              onClick={logoutAdmin}
              className={`${ghostButton} w-full hover:!border-red-400/40 hover:!text-red-300`}
            >
              <LogOut size={15} aria-hidden="true" />
              Sign out
            </button>
          </div>
        </Modal>
      )}

      {/* Add product drawer */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-product-title"
        >
          <button
            type="button"
            aria-label="Close add product panel"
            onClick={closeDrawer}
            className="absolute inset-0 cursor-default bg-black/60"
          />
          <form
            onSubmit={handleAddProduct}
            className="relative flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#1B110A] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] p-5">
              <div>
                <h2
                  id="add-product-title"
                  className="text-lg font-semibold text-[#F5EBE1]"
                >
                  Add a product
                </h2>
                <p className="mt-1 text-sm text-[#9A8978]">
                  It appears on the storefront right away.
                </p>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close"
                className={`rounded-lg p-1.5 text-[#9A8978] hover:text-[#F5EBE1] ${focusRing}`}
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <Field label="Product name">
                <input
                  required
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={inputClassName}
                  placeholder="Honeycomb Latte"
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Price (USD)">
                  <input
                    required
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    step="0.01"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    className={inputClassName}
                    placeholder="12.99"
                  />
                </Field>
                <Field label="Category">
                  <select
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className={inputClassName}
                  >
                    {categories
                      .filter((item) => item !== "All")
                      .map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                  </select>
                </Field>
              </div>

              <Field label="Image link" hint="HTTPS only">
                <input
                  required
                  type="url"
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                  className={inputClassName}
                  placeholder="https://example.com/coffee.jpg"
                />
              </Field>
              {image.trim().startsWith("https://") && (
                <div className="flex items-center gap-3 rounded-xl bg-[#120B06] p-3">
                  <ProductThumb
                    key={image}
                    src={image.trim()}
                    alt="Preview of the product image"
                  />
                  <p className="text-xs text-[#9A8978]">
                    Preview. If you see an empty box, the link isn’t a direct
                    image.
                  </p>
                </div>
              )}

              <Field label="Origin" hint="Optional">
                <input
                  value={origin}
                  onChange={(event) => setOrigin(event.target.value)}
                  className={inputClassName}
                  placeholder="Huila, Colombia"
                />
              </Field>

              <Field label="Tasting notes" hint="Separate with commas">
                <input
                  value={notesInput}
                  onChange={(event) => setNotesInput(event.target.value)}
                  className={inputClassName}
                  placeholder="Chocolate, caramel, almond"
                />
              </Field>

              <Field label="Description" hint="Optional">
                <textarea
                  rows={3}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  className={`${inputClassName} resize-y`}
                  placeholder="Describe the flavor and character of this coffee."
                />
              </Field>
            </div>

            <div className="border-t border-white/[0.08] p-5">
              {formError && (
                <p className="mb-3 text-sm text-red-300" role="alert">
                  {formError}
                </p>
              )}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={closeDrawer}
                  className={`${ghostButton} flex-1`}
                >
                  Cancel
                </button>
                <button type="submit" className={`${primaryButton} flex-[2]`}>
                  <Plus size={17} aria-hidden="true" />
                  Add product
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className="fixed inset-x-4 bottom-20 z-[60] mx-auto flex max-w-sm items-center gap-2.5 rounded-xl border border-[#DE9E57]/30 bg-[#2A1A0E] px-4 py-3 text-sm text-[#F5EBE1] shadow-xl lg:bottom-6"
        >
          <Check
            size={16}
            className="shrink-0 text-emerald-300"
            aria-hidden="true"
          />
          <span className="min-w-0 flex-1">{toast}</span>
        </div>
      )}
    </div>
  );
}
