import { useEffect, useMemo, useState } from "react";
import { useToast } from "../context/ToastContext";
import {
  createMenuItemId,
  saveMenuItems,
  useMenuItems,
} from "../services/menuService";
import { getAllOrders, updateOrderStatus } from "../services/orderService";

const statuses = ["pending", "preparing", "out for delivery", "delivered"];
const statusLabels = {
  pending: "Pending",
  preparing: "Preparing",
  "out for delivery": "Out for delivery",
  delivered: "Delivered",
};
const statusStyles = {
  pending: "bg-amber-950/60 text-amber-200",
  preparing: "bg-orange-950/60 text-orange-200",
  "out for delivery": "bg-blue-950/60 text-blue-200",
  delivered: "bg-green-950/60 text-green-300",
};
const emptyItem = {
  name: "",
  description: "",
  price: "",
  category: "",
  image: "",
  isAvailable: true,
};

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

function formatPrice(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? `$${amount.toFixed(2)}` : "$0.00";
}

export default function Admin() {
  const { showToast } = useToast();
  const menuItems = useMenuItems();
  const [activeTab, setActiveTab] = useState("overview");
  const [orders, setOrders] = useState([]);
  const [ordersError, setOrdersError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [itemForm, setItemForm] = useState(emptyItem);

  useEffect(() => {
    const refreshOrders = () => {
      try {
        setOrders(getAllOrders());
        setOrdersError("");
      } catch (error) {
        setOrdersError(error.message || "Unable to load saved orders.");
      }
    };
    const refreshStorage = (event) => {
      if (!event.key || event.key.startsWith("foodOrders:")) refreshOrders();
    };

    refreshOrders();
    window.addEventListener("food-orders:updated", refreshOrders);
    window.addEventListener("storage", refreshStorage);
    return () => {
      window.removeEventListener("food-orders:updated", refreshOrders);
      window.removeEventListener("storage", refreshStorage);
    };
  }, []);

  const pendingCount = useMemo(
    () => orders.filter((order) => order.status === "pending").length,
    [orders]
  );
  const revenue = useMemo(
    () => orders.reduce((total, order) => total + (Number(order.totalAmount) || 0), 0),
    [orders]
  );

  const handleStatusChange = (orderId, status) => {
    try {
      const updatedOrder = updateOrderStatus(orderId, status);
      setOrders((current) =>
        current.map((order) => (order._id === orderId ? updatedOrder : order))
      );
      showToast(`Order status changed to ${statusLabels[status]}.`);
    } catch (error) {
      showToast(error.message || "Unable to update order status.", "error");
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setItemForm(emptyItem);
  };

  const handleMenuSubmit = (event) => {
    event.preventDefault();
    const price = Number(itemForm.price);
    if (
      !itemForm.name.trim() ||
      !itemForm.description.trim() ||
      !itemForm.category.trim() ||
      !itemForm.image.trim() ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      showToast("Enter all item details and a valid non-negative price.", "error");
      return;
    }

    const item = {
      ...itemForm,
      name: itemForm.name.trim(),
      description: itemForm.description.trim(),
      category: itemForm.category.trim(),
      image: itemForm.image.trim(),
      price,
    };

    try {
      const nextItems = editingId
        ? menuItems.map((menuItem) =>
            menuItem.id === editingId ? { ...menuItem, ...item } : menuItem
          )
        : [{ ...item, id: createMenuItemId() }, ...menuItems];
      saveMenuItems(nextItems);
      showToast(editingId ? "Menu item updated." : "Menu item added.");
      resetForm();
    } catch (error) {
      showToast(error.message || "Unable to save menu item.", "error");
    }
  };

  const editMenuItem = (item) => {
    setEditingId(item.id);
    setItemForm({
      name: item.name,
      description: item.description,
      price: String(item.price),
      category: item.category,
      image: item.image,
      isAvailable: item.isAvailable,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const removeMenuItem = (item) => {
    if (!window.confirm(`Delete ${item.name} from the menu?`)) return;
    try {
      saveMenuItems(menuItems.filter((menuItem) => menuItem.id !== item.id));
      if (editingId === item.id) resetForm();
      showToast("Menu item deleted.");
    } catch (error) {
      showToast(error.message || "Unable to delete menu item.", "error");
    }
  };

  const toggleAvailability = (item) => {
    try {
      saveMenuItems(
        menuItems.map((menuItem) =>
          menuItem.id === item.id
            ? { ...menuItem, isAvailable: !menuItem.isAvailable }
            : menuItem
        )
      );
      showToast(`${item.name} is now ${item.isAvailable ? "unavailable" : "available"}.`);
    } catch (error) {
      showToast(error.message || "Unable to update availability.", "error");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
      <div className="mb-8">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-sage">Admin</p>
        <h1 className="font-display text-4xl font-bold">Dashboard</h1>
      </div>

      <div className="mb-8 flex flex-wrap gap-2" aria-label="Admin sections">
        {["overview", "orders", "menu"].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            aria-pressed={activeTab === tab}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold capitalize transition ${
              activeTab === tab
                ? "bg-deep text-white"
                : "border border-white/15 bg-surface text-ink/70 hover:border-sage hover:text-sage"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <section>
          <h2 className="sr-only">Overview</h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Total orders", value: orders.length },
              { label: "Pending orders", value: pendingCount },
              { label: "Revenue", value: formatPrice(revenue) },
              { label: "Menu items", value: menuItems.length },
            ].map(({ label, value }) => (
              <article key={label} className="rounded-3xl border border-white/10 bg-surface p-6">
                <p className="text-sm font-medium text-ink/60">{label}</p>
                <p className="mt-3 font-display text-3xl font-bold text-sage">{value}</p>
              </article>
            ))}
          </div>
          {ordersError && <p className="mt-5 text-sm text-red-300">{ordersError}</p>}
        </section>
      )}

      {activeTab === "orders" && (
        <section>
          <h2 className="mb-5 font-display text-2xl font-bold">All browser orders</h2>
          {ordersError ? (
            <p className="rounded-2xl border border-red-400/20 bg-red-950/30 p-5 text-red-200">{ordersError}</p>
          ) : orders.length === 0 ? (
            <p className="rounded-3xl border border-white/10 bg-surface px-6 py-16 text-center text-ink/70">
              No orders have been saved in this browser.
            </p>
          ) : (
            <div className="space-y-5">
              {orders.map((order) => {
                const status = statuses.includes(order.status) ? order.status : "pending";
                return (
                  <article key={`${order.accountId}-${order._id}`} className="rounded-3xl border border-white/10 bg-surface p-5 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold">Order #{order._id}</p>
                        <p className="mt-1 text-sm text-ink/60">{formatDate(order.createdAt)}</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}>
                        {statusLabels[status]}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-5 border-t border-sage/20 pt-5 sm:grid-cols-2">
                      <section>
                        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/50">Customer</h3>
                        <p>{order.shippingAddress?.name || "Unknown customer"}</p>
                        <p className="break-all text-sm text-ink/60">
                          {order.customerEmail || "Email not available"}
                        </p>
                      </section>
                      <section>
                        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink/50">Delivery address</h3>
                        <p>{order.shippingAddress?.address || "—"}</p>
                        <p className="text-sm text-ink/60">{order.shippingAddress?.phone || "No phone provided"}</p>
                      </section>
                    </div>

                    <ul className="mt-5 divide-y divide-sage/20 border-t border-sage/20 pt-2">
                      {(Array.isArray(order.items) ? order.items : []).map((item, index) => (
                        <li key={`${item.name}-${index}`} className="flex justify-between gap-4 py-2 text-sm">
                          <span>{item.name} × {item.quantity}</span>
                          <span className="shrink-0 text-ink/60">
                            {formatPrice(Number(item.price) * Number(item.quantity))}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-sage/20 pt-4">
                      <p className="font-semibold">Total <span className="ml-2 text-sage">{formatPrice(order.totalAmount)}</span></p>
                      <label className="flex items-center gap-3 text-sm font-medium">
                        Update status
                        <select
                          value={status}
                          onChange={(event) => handleStatusChange(order._id, event.target.value)}
                          className="rounded-xl border border-white/15 bg-night px-3 py-2 text-ink outline-none focus:border-sage"
                        >
                          {statuses.map((value) => (
                            <option key={value} value={value}>{statusLabels[value]}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === "menu" && (
        <section className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <form onSubmit={handleMenuSubmit} className="space-y-4 rounded-3xl border border-white/10 bg-surface p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold">{editingId ? "Edit menu item" : "Add menu item"}</h2>
            {[
              ["name", "Name", "text"],
              ["description", "Description", "textarea"],
              ["price", "Price", "number"],
              ["category", "Category", "text"],
              ["image", "Image URL", "url"],
            ].map(([field, label, type]) => (
              <label key={field} className="block text-sm font-medium">
                {label}
                {type === "textarea" ? (
                  <textarea
                    value={itemForm[field]}
                    onChange={(event) => setItemForm((current) => ({ ...current, [field]: event.target.value }))}
                    rows={3}
                    required
                    className="mt-1.5 w-full resize-y rounded-xl border border-white/15 bg-night px-4 py-3 text-ink outline-none focus:border-sage"
                  />
                ) : (
                  <input
                    type={type}
                    value={itemForm[field]}
                    onChange={(event) => setItemForm((current) => ({ ...current, [field]: event.target.value }))}
                    min={type === "number" ? "0" : undefined}
                    step={type === "number" ? "0.01" : undefined}
                    required
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-night px-4 py-3 text-ink outline-none focus:border-sage"
                  />
                )}
              </label>
            ))}
            <label className="flex items-center gap-3 text-sm font-medium">
              <input
                type="checkbox"
                checked={itemForm.isAvailable}
                onChange={(event) => setItemForm((current) => ({ ...current, isAvailable: event.target.checked }))}
                className="h-4 w-4 accent-orange-400"
              />
              Available to order
            </label>
            <div className="flex flex-wrap gap-3 pt-2">
              <button type="submit" className="rounded-full bg-sage px-5 py-2.5 font-semibold text-night transition hover:bg-amber-200">
                {editingId ? "Save changes" : "Add item"}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="rounded-full border border-white/20 px-5 py-2.5 font-semibold text-ink/80 transition hover:border-sage">
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div>
            <h2 className="mb-4 font-display text-2xl font-bold">Menu ({menuItems.length})</h2>
            <div className="space-y-3">
              {menuItems.map((item) => (
                <article key={item.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-surface p-4">
                  <img src={item.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{item.name}</p>
                    <p className="text-sm text-ink/60">{item.category} · {formatPrice(item.price)}</p>
                    <p className={`mt-1 text-xs font-semibold ${item.isAvailable ? "text-green-300" : "text-red-300"}`}>
                      {item.isAvailable ? "Available" : "Unavailable"}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => toggleAvailability(item)} className="rounded-full border border-white/15 px-3 py-2 text-xs font-semibold transition hover:border-sage hover:text-sage">
                      {item.isAvailable ? "Disable" : "Enable"}
                    </button>
                    <button type="button" onClick={() => editMenuItem(item)} className="rounded-full border border-white/15 px-3 py-2 text-xs font-semibold transition hover:border-sage hover:text-sage">
                      Edit
                    </button>
                    <button type="button" onClick={() => removeMenuItem(item)} className="rounded-full border border-red-400/40 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-950/50">
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
