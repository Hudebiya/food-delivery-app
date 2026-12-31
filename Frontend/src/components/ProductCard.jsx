import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { useCart } from "../context/CartContext";
import { motion } from "framer-motion";

export default function ProductCard({ product }) {
  const { addToCart, cart, isBusy } = useCart();
  const productId = product.id ?? product._id;
  const cartQty = cart.find((item) => item._id === productId)?.qty || 0;
  const outOfStock =
    product.isAvailable === false ||
    (Number.isFinite(product.stock) && cartQty >= product.stock);

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35 }}
      whileHover={{ y: -5 }}
      className="group overflow-hidden rounded-3xl border border-white/10 bg-surface shadow-sm transition-shadow hover:shadow-xl hover:shadow-black/30"
    >
      <Link
        to={`/product/${productId}`}
        className="relative block aspect-[4/3] overflow-hidden bg-orange-50"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-night/90 px-3 py-1 text-xs font-semibold text-sage shadow-sm">
          {product.category}
        </span>
        {product.isAvailable === false && (
          <span className="absolute inset-0 flex items-center justify-center bg-night/70 text-sm font-semibold text-white">
            Currently unavailable
          </span>
        )}
      </Link>

      <div className="p-4 sm:p-5">
        <Link to={`/product/${productId}`}>
          <h3 className="line-clamp-1 font-display text-xl font-bold hover:text-sage transition">
            {product.name}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-ink/60">
          {product.description ?? product.desc}
        </p>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-xl font-bold text-sage">
            ${Number(product.price).toFixed(2)}
          </span>
          <button
            type="button"
            onClick={() => addToCart({ ...product, _id: productId })}
            disabled={isBusy || outOfStock}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-deep px-4 text-sm font-semibold text-white transition hover:bg-leaf disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={`Add ${product.name} to cart`}
          >
            <Plus size={17} />
            Add
          </button>
        </div>
      </div>
    </motion.article>
  );
}
