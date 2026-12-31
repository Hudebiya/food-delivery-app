import { Link } from "react-router-dom";
import { UtensilsCrossed } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-night text-white/75 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-14 grid gap-10 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-leaf to-sage flex items-center justify-center">
              <UtensilsCrossed size={20} className="text-night" />
            </span>
            <span className="font-display text-2xl font-bold text-white">
              Crave<span className="text-sage">.</span>
            </span>
          </div>
          <p className="text-sm leading-relaxed">
            Big flavor, fresh ingredients, and feel-good food delivered right to your door.
          </p>
        </div>

        <div>
  <h4 className="text-white font-semibold mb-3">Quick Links</h4>
  <ul className="space-y-2 text-sm">
    <li>
      <Link
        to="/"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="hover:text-sage transition"
      >
        Home
      </Link>
    </li>
    <li>
      <Link
        to="/cart"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="hover:text-sage transition"
      >
        Cart
      </Link>
    </li>
    <li>
      <a
        href="mailto:hello@crave.com"
        className="hover:text-sage transition"
      >
        Contact
      </a>
    </li>
  </ul>
</div>

        <div>
          <h4 className="text-white font-semibold mb-3">Get the good stuff</h4>
          <div className="flex rounded-full bg-white/10 p-1">
            <input
              type="email"
              placeholder="Your email"
              className="flex-1 bg-transparent px-4 text-sm outline-none placeholder:text-white/40"
            />
            <button className="bg-leaf hover:bg-sage hover:text-night text-white text-sm font-medium px-5 py-2 rounded-full transition">
              Join
            </button>
          </div>
        </div>
      </div>

      <p className="text-center text-xs py-5 border-t border-white/10">
        © 2026 Crave. Made with an appetite.
      </p>
    </footer>
  );
}