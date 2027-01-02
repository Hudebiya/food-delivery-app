import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Minus, Plus, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import { useMenuItems } from "../services/menuService";

export default function ProductDetail() {
  const { id } = useParams();
  const { addToCart, cart, isBusy } = useCart();
  const foodItems = useMenuItems();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const product = foodItems.find((item) => item.id === id);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  if (!product) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center">
        <p className="mb-6 text-ink/65">We couldn't find that dish.</p>
        <Link
          to="/"
          className="rounded-full bg-deep px-8 py-3 text-white transition hover:bg-leaf"
        >
          Back to the menu
        </Link>
      </div>
    );
  }

  const cartQty = cart.find((item) => item._id === product.id)?.qty || 0;
  const available = product.isAvailable;
  const related = foodItems
    .filter((item) => item.id !== product.id && item.category === product.category)
    .slice(0, 4);

  const handleAdd = async () => {
    const addedToCart = await addToCart(product, qty);
    if (addedToCart) {
      setAdded(true);
      window.setTimeout(() => setAdded(false), 1800);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8 sm:py-12">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-ink/70 transition hover:text-sage"
      >
        <ArrowLeft size={16} /> Back to menu
      </Link>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-surface">
          <img
            src={product.image}
            alt={product.name}
            className="aspect-square h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-center py-2">
          <span className="w-fit rounded-full border border-orange-400/20 bg-orange-950/70 px-4 py-1.5 text-sm font-semibold text-orange-200">
            {product.category}
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl">
            {product.name}
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ink/65">
            {product.description}
          </p>
          <p className="mt-6 text-3xl font-bold text-sage">
            ${product.price.toFixed(2)}
          </p>

          {!available && (
            <p className="mt-4 text-sm font-semibold text-red-300">
              This dish is currently unavailable.
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-surface p-1.5">
              <button
                type="button"
                onClick={() => setQty((current) => Math.max(1, current - 1))}
                disabled={isBusy || qty <= 1}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-mist transition hover:bg-leaf disabled:opacity-40"
              >
                <Minus size={16} />
              </button>
              <span className="w-6 text-center font-semibold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((current) => current + 1)}
                disabled={isBusy || !available}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-mist transition hover:bg-leaf disabled:opacity-40"
              >
                <Plus size={16} />
              </button>
            </div>
            <button
              type="button"
              onClick={handleAdd}
              disabled={isBusy || !available}
              className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full px-6 font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                added ? "bg-green-700" : "bg-deep hover:bg-leaf"
              }`}
            >
              <ShoppingBag size={18} />
              {added
                ? "Added to cart!"
                : available
                  ? `Add ${qty} to cart`
                  : "Unavailable"}
            </button>
          </div>
          {cartQty > 0 && (
            <p className="mt-3 text-sm text-ink/55">
              {cartQty} already in your cart
            </p>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16 sm:mt-20">
          <h2 className="mb-6 font-display text-3xl font-bold">
            More {product.category.toLowerCase()} favorites
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
