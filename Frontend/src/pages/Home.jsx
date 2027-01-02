import { useMemo, useRef, useState } from "react";
import { ArrowRight, Search, ShoppingBag, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import ProductCard from "../components/ProductCard";
import HeroBackground from "../components/HeroBackground";
import { useMenuItems } from "../services/menuService";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function Home() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const heroRef = useRef(null);
  const menuGridRef = useRef(null);
  const hasAnimatedCards = useRef(false);
  const foodItems = useMenuItems();
  const categories = useMemo(
    () => ["All", ...new Set(foodItems.map((item) => item.category))],
    [foodItems]
  );

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    return foodItems.filter((item) => {
      const matchesCategory = category === "All" || item.category === category;
      const matchesSearch =
        !query ||
        `${item.name} ${item.description} ${item.category}`
          .toLowerCase()
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [category, foodItems, search]);

  const keepMenuCardsVisible = () => {
    hasAnimatedCards.current = true;
    if (!menuGridRef.current) return;

    const cards = gsap.utils.toArray(".food-card", menuGridRef.current);
    gsap.killTweensOf(cards);
    gsap.set(cards, {
      autoAlpha: 1,
      y: 0,
      clearProps: "opacity,visibility,transform",
    });
  };

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(
          "[data-hero-first-line], [data-hero-second-line], [data-hero-paragraph]",
          {
            y: -24,
            autoAlpha: 0,
            duration: 1.5,
            ease: "power3.out",
          }
        );
      });
      return () => media.revert();
    },
    { scope: heroRef }
  );

  useGSAP(
    () => {
      if (!menuGridRef.current) return;
      const cards = gsap.utils.toArray(".food-card", menuGridRef.current);
      if (cards.length === 0) return;

      if (hasAnimatedCards.current) {
        gsap.set(cards, {
          autoAlpha: 1,
          y: 0,
          clearProps: "opacity,visibility,transform",
        });
        return;
      }

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(cards, { autoAlpha: 0, y: 18 });
        ScrollTrigger.create({
          trigger: menuGridRef.current,
          start: "top 85%",
          once: true,
          onEnter: () => {
            gsap.to(cards, {
              autoAlpha: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.08,
              ease: "power2.out",
              onComplete: () => {
                hasAnimatedCards.current = true;
                gsap.set(cards, { clearProps: "opacity,visibility,transform" });
              },
            });
          },
        });
      });

      return () => media.revert();
    },
    {
      scope: menuGridRef,
      dependencies: [filteredItems],
      revertOnUpdate: true,
    }
  );

  return (
    <div>
      <section className="relative isolate min-h-[560px] overflow-hidden bg-night text-white sm:min-h-[620px]">
        <HeroBackground />
        <div className="relative z-10 mx-auto flex min-h-[560px] max-w-7xl items-center px-5 py-20 sm:min-h-[620px] sm:px-8">
          <div ref={heroRef} className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-amber-200 backdrop-blur">
              <Sparkles size={16} />
              Good food, great mood
            </span>
            <h1 className="mt-7 font-display text-5xl font-bold leading-[1.08] sm:text-6xl md:text-7xl">
              <span data-hero-first-line className="inline-block">Your next</span>
              <br />
              <span data-hero-second-line className="inline-block">
                <span className="text-amber-300">favorite bite</span>
                <br />
                is right here.
              </span>
            </h1>
            <p data-hero-paragraph className="mt-6 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">
              From comfort-food classics to little sweet treats, find something
              delicious for every kind of craving.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#menu"
                className="inline-flex items-center gap-2 rounded-full bg-leaf px-7 py-3.5 font-semibold text-white transition hover:bg-orange-500"
              >
                Explore the menu <ArrowRight size={18} />
              </a>
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                <ShoppingBag size={18} /> Your cart
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/75">
              <span>Freshly made</span>
              <span>Local favorites</span>
              <span>Delivered with love</span>
            </div>
          </div>
        </div>
      </section>

      <section
        id="menu"
        className="mx-auto max-w-7xl px-4 py-16 sm:px-8 sm:py-20"
      >
        <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sage">
              Made for your cravings
            </p>
            <h2 className="mt-2 font-display text-4xl font-bold sm:text-5xl">
              Find your flavor
            </h2>
          </div>
          <label className="relative block w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/45"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                keepMenuCardsVisible();
                setSearch(event.target.value);
              }}
              placeholder="Search the menu..."
              className="w-full rounded-full border border-white/15 bg-surface py-3 pl-11 pr-4 outline-none transition placeholder:text-ink/40 focus:border-sage focus:ring-2 focus:ring-sage/20"
            />
          </label>
        </div>

        <div
          className="mb-8 flex gap-2 overflow-x-auto pb-2"
          aria-label="Food categories"
        >
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                keepMenuCardsVisible();
                setCategory(item);
              }}
              aria-pressed={category === item}
              className={`shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                category === item
                  ? "bg-deep text-white shadow-md shadow-deep/15"
                  : "border border-white/15 bg-surface text-ink/70 hover:border-sage hover:text-sage"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-ink/55">
            {filteredItems.length} {filteredItems.length === 1 ? "dish" : "dishes"}
          </p>
          {category !== "All" && (
            <button
              type="button"
              onClick={() => {
                keepMenuCardsVisible();
                setCategory("All");
              }}
              className="text-sm font-semibold text-sage hover:text-amber-200"
            >
              Show all
            </button>
          )}
        </div>

        {filteredItems.length > 0 ? (
          <div
            ref={menuGridRef}
            className="grid scroll-mt-24 grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {filteredItems.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-white/10 bg-surface px-6 py-16 text-center">
            <h3 className="font-display text-2xl font-bold">Nothing on the menu</h3>
            <p className="mt-2 text-ink/60">Try another search or category.</p>
            <button
              type="button"
              onClick={() => {
                keepMenuCardsVisible();
                setCategory("All");
                setSearch("");
              }}
              className="mt-5 rounded-full bg-deep px-6 py-3 font-semibold text-white transition hover:bg-leaf"
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
