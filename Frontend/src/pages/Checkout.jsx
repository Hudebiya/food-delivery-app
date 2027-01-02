import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Banknote, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../context/auth-context";
import { createOrder } from "../services/orderService";

const inputBase =
  "w-full bg-surface border border-white/15 rounded-2xl px-4 py-3 text-ink outline-none transition focus:ring-2 focus:ring-sage/20";

function Field({ id, label, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium mb-1.5">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="text-xs text-red-300 mt-1.5">{error}</p>}
    </div>
  );
}

export default function Checkout() {
  const { cart, cartTotal, clearCart, removeFromCart, isBusy } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const accountId = String(user?._id ?? user?.id ?? user?.email ?? "authenticated");

  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  const shipping = cartTotal >= 25 ? 0 : 2.99;
  const total = cartTotal + shipping;
  const hasUnavailableItems = cart.some((item) => item.isAvailable === false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // likhte waqt us field ka error hat jaye
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 3) e.name = "Enter your full name (at least 3 characters).";
    if (!/^\+?\d{10,15}$/.test(form.phone.replace(/[\s-]/g, "")))
      e.phone = "Enter a valid phone number (10 to 15 digits).";
    if (form.address.trim().length < 10) e.address = "Enter a complete address (at least 10 characters).";
    return e;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (submitLockRef.current || isSubmitting || isBusy) return;
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    submitLockRef.current = true;
    setIsSubmitting(true);
    try {
      const order = createOrder({
        accountId,
        customer: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          email: user?.email || "",
        },
        items: cart,
        subtotal: cartTotal,
        shipping,
        total,
      });

      let cartClearFailed = false;
      for (const item of cart) {
        if (!(await removeFromCart(item._id))) cartClearFailed = true;
      }
      clearCart();
      if (cartClearFailed) {
        showToast("Order placed, but some items could not be removed from your cart.", "error");
      }
      navigate("/order-success", {
        state: {
          orderId: order._id,
          total: order.totalAmount,
          name: form.name.trim(),
        },
      });
    } catch (error) {
      showToast(error.message || "Unable to place your order.", "error");
    } finally {
      submitLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const border = (name) =>
    errors[name] ? "border-red-400 focus:border-red-500" : "border-sage/40 focus:border-leaf";

  if (isBusy && cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center" role="status">
        Loading your cart...
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <span className="inline-flex w-24 h-24 rounded-full bg-sage/20 text-sage items-center justify-center">
          <ShoppingBag size={44} />
        </span>
        <h2 className="font-display text-3xl font-bold mt-6">Nothing to checkout</h2>
        <p className="text-ink/60 mt-2">Add something delicious to your order.</p>
        <Link
          to="/"
          className="inline-block mt-8 bg-deep text-white px-8 py-3 rounded-full hover:bg-leaf transition"
        >
          Browse the menu
        </Link>
      </div>
    );
  }

  if (hasUnavailableItems) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 text-center">
        <h2 className="font-display text-3xl font-bold">An item is unavailable</h2>
        <p className="mt-2 text-ink/60">Remove unavailable items from your cart before checking out.</p>
        <Link
          to="/cart"
          className="mt-8 inline-block rounded-full bg-deep px-8 py-3 text-white transition hover:bg-leaf"
        >
          Return to cart
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-sm text-ink/70 hover:text-sage transition mb-6"
      >
        <ArrowLeft size={16} /> Back to cart
      </Link>

      <h1 className="font-display text-4xl font-bold mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} noValidate className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-surface rounded-3xl border border-white/10 p-6">
            <h2 className="font-display text-2xl font-bold mb-5">Delivery Details</h2>

            <div className="grid sm:grid-cols-2 gap-5">
              <Field id="name" label="Full Name" error={errors.name}>
                <input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ayesha Khan"
                  autoComplete="name"
                  required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  disabled={isSubmitting}
                  className={`${inputBase} ${border("name")}`}
                />
              </Field>

              <Field id="phone" label="Phone" error={errors.phone}>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="03001234567"
                  autoComplete="tel"
                  required
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  disabled={isSubmitting}
                  className={`${inputBase} ${border("phone")}`}
                />
              </Field>
            </div>

            <div className="mt-5">
              <Field id="address" label="Address" error={errors.address}>
                <textarea
                  id="address"
                  name="address"
                  rows={3}
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House no, street, area"
                  autoComplete="street-address"
                  required
                  aria-invalid={Boolean(errors.address)}
                  aria-describedby={errors.address ? "address-error" : undefined}
                  disabled={isSubmitting}
                  className={`${inputBase} ${border("address")} resize-none`}
                />
              </Field>
            </div>
          </div>

          <div className="bg-surface rounded-3xl border border-white/10 p-6">
            <h2 className="font-display text-2xl font-bold mb-5">Payment Method</h2>

            <div className="flex items-center gap-4 rounded-2xl border-2 border-leaf bg-mist p-4">
              <Banknote size={22} className="text-sage" />
              <div>
                <p className="font-semibold text-sm">Cash on Delivery</p>
                <p className="text-xs text-ink/60">Pay when your order arrives</p>
              </div>
            </div>
          </div>
        </div>

        <div className="h-fit bg-night text-white rounded-3xl p-6 lg:sticky lg:top-24">
          <h3 className="font-display text-2xl font-bold mb-5">Your Order</h3>

          <div className="space-y-4 max-h-64 overflow-y-auto pr-1">
            {cart.map((it) => (
              <div key={it._id} className="flex items-center gap-3">
                <img
                  src={it.image}
                  alt={it.name}
                  className="w-14 h-14 object-contain bg-white/10 rounded-xl p-1"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm line-clamp-1">{it.name}</p>
                  <p className="text-xs text-white/60">Qty: {it.qty}</p>
                </div>
                <p className="text-sm font-semibold">${(it.price * it.qty).toFixed(2)}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3 text-sm text-white/80 mt-6 pt-5 border-t border-white/15">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{shipping === 0 ? "Free" : `$${shipping.toFixed(2)}`}</span>
            </div>
          </div>

          <div className="flex justify-between text-lg font-bold mt-5 pt-5 border-t border-white/15">
            <span>Total</span>
            <span className="text-sage">${total.toFixed(2)}</span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting || isBusy}
            className="w-full mt-6 bg-sage text-night font-semibold py-3.5 rounded-full hover:bg-amber-200 transition disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Placing Order..." : "Place Order"}
          </button>
        </div>
      </form>
    </div>
  );
}