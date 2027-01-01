import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export default function OrderSuccess() {
  const { state } = useLocation();

  // seedha link khol dene par (bina order ke)
  if (!state) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="text-ink/60 mb-6">Koi order nahi mila.</p>
        <Link to="/" className="bg-deep text-white px-8 py-3 rounded-full hover:bg-leaf transition">
          Go Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-24 text-center">
      <motion.span
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 14 }}
        className="inline-flex w-24 h-24 rounded-full bg-leaf text-white items-center justify-center shadow-xl shadow-leaf/30"
      >
        <Check size={48} strokeWidth={3} />
      </motion.span>

      <h1 className="font-display text-4xl md:text-5xl font-bold mt-8">
        Order Placed!
      </h1>
      <p className="text-ink/70 mt-4">
        Thanks! <span className="font-semibold">{state.name}</span>, Your Order is Successfully Added.
      </p>

      <div className="bg-surface rounded-3xl border border-white/10 p-6 mt-8 text-left space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-ink/60">Order ID</span>
          <span className="font-semibold">{state.orderId}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-ink/60">Payment</span>
          <span className="font-semibold">Cash on Delivery</span>
        </div>
        <div className="flex justify-between pt-3 border-t border-sage/30">
          <span className="font-semibold">Total</span>
          <span className="font-bold text-sage text-lg">${state.total.toFixed(2)}</span>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link
          to={`/orders/${encodeURIComponent(state.orderId)}`}
          className="inline-block rounded-full bg-sage px-8 py-3.5 font-semibold text-night transition hover:bg-amber-200"
        >
          Track Order
        </Link>
        <Link
          to="/"
          className="inline-block rounded-full bg-deep px-8 py-3.5 text-white transition hover:bg-leaf"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}