import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import foodItems from "../data/foodItems";

const slides = ["Burgers", "Pizza", "Desi", "Desserts"].map((category) =>
  foodItems.find((item) => item.category === category)
);

export default function HeroBackground() {
  const [index, setIndex] = useState(0);
  const total = slides.length;

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((current) => (current + 1) % total);
    }, 5000);
    return () => clearInterval(timer);
  }, [total]);

  const previous = () => setIndex((current) => (current - 1 + total) % total);
  const next = () => setIndex((current) => (current + 1) % total);

  return (
    <div className="absolute inset-0 overflow-hidden bg-night">
      {slides.map((slide, slideIndex) => (
        <img
          key={slide.id}
          src={slide.image}
          alt=""
          draggable={false}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
            slideIndex === index ? "opacity-100" : "opacity-0"
          }`}
        />
      ))}

      <div className="absolute inset-0 bg-gradient-to-r from-night/95 via-night/80 to-night/35" />
      <div className="absolute inset-0 bg-gradient-to-t from-night/75 via-transparent to-night/10" />

      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
        <button
          type="button"
          onClick={previous}
          aria-label="Previous food image"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-night/60 text-white transition hover:bg-leaf"
        >
          <ChevronLeft size={20} />
        </button>
        <div className="flex items-center gap-2" aria-label="Hero slides">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setIndex(slideIndex)}
              aria-label={`Show food image ${slideIndex + 1}`}
              aria-pressed={slideIndex === index}
              className={`h-2 rounded-full transition-all duration-300 ${
                slideIndex === index ? "w-7 bg-sage" : "w-2 bg-white/55"
              }`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={next}
          aria-label="Next food image"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-night/60 text-white transition hover:bg-leaf"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
  );
}
