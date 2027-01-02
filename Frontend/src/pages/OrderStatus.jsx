import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Circle, PackageCheck } from "lucide-react";
import { getOrderById } from "../services/orderService";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/auth-context";

const steps = ["Pending", "Preparing", "Out for delivery", "Delivered"];

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleString();
}

function getStepIndex(status) {
  const normalizedStatus = String(status || "pending")
    .replace(/[_-]/g, " ")
    .toLowerCase();
  const index = steps.findIndex((step) => step.toLowerCase() === normalizedStatus);
  return index === -1 ? 0 : index;
}

export default function OrderStatus() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const accountId = String(user?._id ?? user?.id ?? user?.email ?? "authenticated");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const refreshOrder = () => {
      try {
        setOrder(getOrderById(orderId, accountId));
        setError("");
      } catch (loadError) {
        setOrder(null);
        setError(loadError.message || "Unable to load this order.");
      } finally {
        setIsLoading(false);
      }
    };
    const refreshStorage = (event) => {
      if (!event.key || event.key.startsWith("foodOrders:")) refreshOrder();
    };

    refreshOrder();
    window.addEventListener("food-orders:updated", refreshOrder);
    window.addEventListener("storage", refreshStorage);
    window.addEventListener("focus", refreshOrder);
    return () => {
      window.removeEventListener("food-orders:updated", refreshOrder);
      window.removeEventListener("storage", refreshStorage);
      window.removeEventListener("focus", refreshOrder);
    };
  }, [accountId, orderId]);

  useEffect(() => {
    if (error) showToast(error, "error");
  }, [error, showToast]);

  if (isLoading) {
    return <p className="py-24 text-center text-ink/60" role="status">Loading order status...</p>;
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold">
          {error ? "Unable to load order" : "Order not found"}
        </h1>
        <p className="mt-3 text-ink/60">
          {error || "This order may have been removed from this device."}
        </p>
        <Link
          to="/orders"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-deep px-7 py-3 text-white transition hover:bg-leaf"
        >
          <ArrowLeft size={17} /> Back to My Orders
        </Link>
      </div>
    );
  }

  const activeStep = getStepIndex(order.status);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <Link
        to="/orders"
        className="mb-6 inline-flex items-center gap-2 text-sm text-ink/70 transition hover:text-sage"
      >
        <ArrowLeft size={16} /> My Orders
      </Link>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-sage">
            Order status
          </p>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">
            Order #{order._id}
          </h1>
          <p className="mt-2 text-sm text-ink/60">Placed {formatDate(order.createdAt)}</p>
        </div>
        <span className="rounded-full bg-amber-950/60 px-4 py-2 text-sm font-semibold text-amber-200">
          {steps[activeStep]}
        </span>
      </div>

      <section
        aria-label="Order status steps"
        className="rounded-3xl border border-white/10 bg-surface p-6 sm:p-8"
      >
        <ol className="grid gap-5 sm:grid-cols-4">
          {steps.map((step, index) => {
            const isComplete = index < activeStep;
            const isCurrent = index === activeStep;

            return (
              <li key={step} className="flex items-center gap-3 sm:flex-col sm:items-start">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${
                    isComplete || isCurrent
                      ? "border-sage bg-sage text-night"
                      : "border-white/20 text-white/40"
                  }`}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {isComplete ? <Check size={19} /> : isCurrent ? <PackageCheck size={19} /> : <Circle size={17} />}
                </span>
                <span className={isComplete || isCurrent ? "font-semibold text-ink" : "text-ink/50"}>
                  {step}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-6 border-t border-white/10 pt-5 text-sm text-ink/60">
          We’ll keep this page updated as your order moves through each step.
        </p>
      </section>

      <section className="mt-6 rounded-3xl border border-white/10 bg-surface p-6">
        <h2 className="font-display text-xl font-bold">Delivery details</h2>
        <p className="mt-3 font-medium">{order.shippingAddress?.name}</p>
        <p className="mt-1 text-sm text-ink/70">{order.shippingAddress?.address}</p>
        <p className="mt-1 text-sm text-ink/60">{order.shippingAddress?.phone}</p>
        <p className="mt-4 text-sm text-ink/70">{order.paymentMethod || "Cash on Delivery"}</p>
        <div className="mt-5 flex justify-between border-t border-sage/20 pt-4 font-semibold">
          <span>Total</span>
          <span className="text-sage">${Number(order.totalAmount).toFixed(2)}</span>
        </div>
      </section>
    </div>
  );
}
