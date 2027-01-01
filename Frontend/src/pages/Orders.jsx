import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { getOrders } from "../services/orderService";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/auth-context";

const statusStyles = {
  pending: "bg-amber-950/60 text-amber-200",
  preparing: "bg-orange-950/60 text-orange-200",
  "out for delivery": "bg-blue-950/60 text-blue-200",
  delivered: "bg-green-950/60 text-green-300",
};

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

export default function Orders() {
  const { showToast } = useToast();
  const { user } = useAuth();
  const accountId = String(user?._id ?? user?.id ?? user?.email ?? "authenticated");
  const { orders, error } = useMemo(() => {
    try {
      return { orders: getOrders(accountId), error: "" };
    } catch (loadError) {
      return {
        orders: [],
        error: loadError.message || "Unable to load your orders.",
      };
    }
  }, [accountId]);

  useEffect(() => {
    if (error) showToast(error, "error");
  }, [error, showToast]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="font-display text-4xl font-bold mb-8">My Orders</h1>

      {error ? (
        <p className="text-center py-16 text-red-300">{error}</p>
      ) : orders.length === 0 ? (
        <p className="text-center py-16 text-ink/60">You have no orders yet.</p>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const status = String(order.status || "pending").toLowerCase();
            const badgeStyle = statusStyles[status] || statusStyles.pending;

            return (
              <article
                key={order._id}
                className="bg-surface rounded-3xl border border-white/10 p-6"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Link
                      to={`/orders/${encodeURIComponent(order._id)}`}
                      className="font-semibold hover:text-sage"
                    >
                      Order #{order._id}
                    </Link>
                    <p className="text-sm text-ink/60 mt-1">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${badgeStyle}`}
                  >
                    {status}
                  </span>
                </div>

                <div className="divide-y divide-sage/20 mt-5">
                  {(Array.isArray(order.items) ? order.items : []).map((item, index) => (
                    <div
                      key={`${item.product || item.name}-${index}`}
                      className="flex flex-wrap justify-between gap-3 py-3"
                    >
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-ink/60">
                          Quantity: {item.quantity} · ${Number(item.price).toFixed(2)} each
                        </p>
                      </div>
                      <p className="font-semibold">
                        ${(Number(item.price) * Number(item.quantity)).toFixed(2)}
                      </p>
                    </div>
                  ))}
                </div>

                {order.declineReason && (
                  <p className="mt-4 rounded-xl bg-red-950/50 px-4 py-3 text-sm text-red-200">
                    <span className="font-semibold">Decline reason:</span>{" "}
                    {order.declineReason}
                  </p>
                )}

                <div className="flex justify-between border-t border-sage/30 mt-4 pt-4">
                  <span className="font-semibold">Total</span>
                  <span className="font-bold text-sage">
                    ${Number(order.totalAmount).toFixed(2)}
                  </span>
                </div>
                <Link
                  to={`/orders/${encodeURIComponent(order._id)}`}
                  className="mt-4 inline-flex text-sm font-semibold text-sage hover:text-amber-200"
                >
                  Track order
                </Link>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
