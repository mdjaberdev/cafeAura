"use client";

import { useMemo, useState } from "react";
import {
  Coffee,
  Mail,
  MapPin,
  Phone,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { deleteRegisteredUser } from "@/data/adminAuth";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function getInitials(name, email) {
  const source = String(name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function formatDate(iso) {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "—";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function RegisteredUsersSection({ users, orders }) {
  const [searchQuery, setSearchQuery] = useState("");

  const userOrderStats = useMemo(() => {
    const map = new Map();
    for (const user of users) {
      const userEmail = String(user.email || "").trim().toLowerCase();
      const matchingOrders = orders.filter(
        (order) =>
          (order.userId && order.userId === user.id) ||
          (order.customerEmail &&
            String(order.customerEmail).trim().toLowerCase() === userEmail),
      );
      const totalSpent = matchingOrders
        .filter((order) => order.status !== "Cancelled")
        .reduce((sum, order) => sum + (Number(order.total) || 0), 0);

      map.set(user.id, {
        count: matchingOrders.length,
        totalSpent,
      });
    }
    return map;
  }, [users, orders]);

  const filteredUsers = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return users;

    return users.filter((user) =>
      [
        user.name,
        user.email,
        user.phone,
        user.address,
        user.city,
        user.favoriteCoffee,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    );
  }, [users, searchQuery]);

  function handleDeleteUser(user) {
    if (
      window.confirm(
        `Remove user "${user.name || user.email}" from localStorage?`,
      )
    ) {
      deleteRegisteredUser(user.id);
    }
  }

  return (
    <section
      aria-label="Registered users"
      className="mt-8 rounded-2xl border border-white/[0.08] bg-[#1B110A] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="rounded-xl bg-[#DE9E57]/10 p-2 text-[#DE9E57]">
              <Users size={18} aria-hidden="true" />
            </span>
            <h2 className="text-xl font-semibold text-[#F5EBE1]">
              Registered users
            </h2>
            <span className="rounded-full border border-[#DE9E57]/25 bg-[#DE9E57]/10 px-2.5 py-0.5 text-xs font-semibold text-[#DE9E57]">
              {users.length} total
            </span>
          </div>
          <p className="mt-1.5 text-sm text-[#9A8978]">
            Customer accounts created via Sign up and stored in browser
            localStorage.
          </p>
        </div>
      </div>

      <label className="relative mt-5 block">
        <span className="sr-only">Search registered users</span>
        <Search
          size={17}
          aria-hidden="true"
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9A8978]"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search user name, email, phone, or city..."
          className="w-full rounded-xl border border-white/10 bg-[#120B06] py-2.5 pl-10 pr-4 text-sm text-[#F5EBE1] outline-none placeholder:text-[#9A8978] focus:border-[#DE9E57]"
        />
      </label>

      {filteredUsers.length === 0 ? (
        <div className="mt-5 rounded-xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm text-[#B9A795]">
            {users.length === 0
              ? "No registered users yet. Accounts created on /signup will appear here."
              : "No users match your search."}
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {filteredUsers.map((user) => {
            const stats = userOrderStats.get(user.id) || {
              count: 0,
              totalSpent: 0,
            };
            const fullAddress = [user.address, user.city, user.postalCode]
              .filter(Boolean)
              .join(", ");

            return (
              <article
                key={user.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#120B06]/75 p-4 sm:p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#DE9E57]/25 bg-[#DE9E57]/10 font-serif text-sm font-semibold text-[#DE9E57]">
                      {getInitials(user.name, user.email)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#F5EBE1]">
                        {user.name || "Unnamed User"}
                      </p>
                      <p className="mt-0.5 inline-flex max-w-full items-center gap-1.5 truncate text-xs text-[#B9A795]">
                        <Mail size={12} className="shrink-0 text-[#DE9E57]" aria-hidden="true" />
                        <span className="truncate">{user.email}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDeleteUser(user)}
                    className="shrink-0 rounded-lg border border-white/10 p-2 text-[#B9A795] transition hover:border-red-400/40 hover:text-red-300"
                    aria-label={`Remove user ${user.name || user.email}`}
                    title="Remove user"
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </div>

                <div className="space-y-1.5 text-xs text-[#9A8978]">
                  {user.phone && (
                    <p className="flex items-center gap-2 text-[#C4B5A5]">
                      <Phone size={12} className="text-[#DE9E57]" aria-hidden="true" />
                      {user.phone}
                    </p>
                  )}
                  {fullAddress && (
                    <p className="flex items-start gap-2 text-[#C4B5A5]">
                      <MapPin size={12} className="mt-0.5 shrink-0 text-[#DE9E57]" aria-hidden="true" />
                      <span>{fullAddress}</span>
                    </p>
                  )}
                  {user.favoriteCoffee && (
                    <p className="flex items-center gap-2 text-[#DE9E57]/90">
                      <Coffee size={12} aria-hidden="true" />
                      Favorite: {user.favoriteCoffee}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
                  <span className="text-[#9A8978]">
                    Joined {formatDate(user.createdAt)}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[#C4B5A5]">
                      Orders:{" "}
                      <strong className="text-[#F5EBE1]">{stats.count}</strong>
                    </span>
                    <span className="font-mono font-semibold text-[#DE9E57]">
                      {currency.format(stats.totalSpent)}
                    </span>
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
