"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Product } from "@/types";
import { ShoppingCart, Check } from "lucide-react";
import { useCart } from "./CartContext";

// Sheet cells come back as strings and may be empty, so only treat an
// explicit 0 (or less) as sold out.
function isSoldOut(product: Product): boolean {
  const raw = product.Stock_Quantity as unknown;
  if (raw === undefined || raw === null || String(raw).trim() === "") {
    return false;
  }
  return Number(raw) <= 0;
}

// True on phones/tablets where there is no real hover (touch only)
function isTouchDevice(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(hover: none)").matches
  );
}

export function ProductShowcase({
  showAll = false,
  hideBlazers = false,
}: {
  showAll?: boolean;
  hideBlazers?: boolean;
}) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Card that just had an item added (drives the "Added" button state)
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  // Card whose add panel is open on touch screens (the tap version of hover)
  const [openId, setOpenId] = useState<string | null>(null);
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { addItem } = useCart();

  useEffect(() => {
    async function loadProducts() {
      try {
        const response = await fetch("/api/products");
        const data = await response.json();
        if (data.success) {
          setProducts(data.data);
        }
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    }

    loadProducts();

    return () => {
      if (addedTimer.current) clearTimeout(addedTimer.current);
    };
  }, []);

  // Close the open panel when the user taps outside that card or presses Escape
  useEffect(() => {
    if (!openId) return;

    const onPointerDown = (e: PointerEvent) => {
      const tile = (e.target as HTMLElement).closest<HTMLElement>(
        "[data-tile]",
      );
      if (tile?.dataset.tile !== openId) setOpenId(null);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openId]);

  // Tapping the product image opens/closes its add panel on touch screens.
  // On desktop, hover/focus handles it, so clicks do nothing here.
  const handleTileTap = (productId: string) => {
    if (!isTouchDevice()) return;
    setOpenId((prev) => (prev === productId ? null : productId));
  };

  const handleAddToCart = (product: Product) => {
    addItem(product, 1, "One Size");

    setJustAddedId(product.Product_ID);
    if (addedTimer.current) clearTimeout(addedTimer.current);
    addedTimer.current = setTimeout(() => {
      setJustAddedId(null);
      // On touch screens, tuck the panel away once the confirmation has shown
      if (isTouchDevice()) setOpenId(null);
    }, 1500);
  };

  return (
    <section
      id="showcase"
      className="mx-auto max-w-[1400px] px-4 py-20 sm:px-6 lg:px-10"
    >
      {/* Header: left aligned, bold, minimal */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            Explore Luxury
          </p>
          <h2 className="font-sans text-4xl font-extrabold uppercase leading-none tracking-tight text-primary sm:text-5xl md:text-6xl">
            Our Collection
          </h2>
        </div>
        {!loading && products.length > 0 && (
          <p className="text-sm font-medium text-foreground/60">
            {products.length} {products.length === 1 ? "product" : "products"}
          </p>
        )}
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-2 gap-x-2 gap-y-10 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i}>
              <div className="aspect-[4/5] animate-pulse bg-[#f5f5f5]" />
              <div className="mt-3 h-4 w-2/3 animate-pulse bg-[#f5f5f5]" />
              <div className="mt-2 h-4 w-1/4 animate-pulse bg-[#f5f5f5]" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-16 text-center text-foreground/60">
          <p>
            Products will appear here. Start by adding products in the admin
            dashboard.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-x-2 gap-y-10 lg:grid-cols-3">
          {(showAll ? products : products.slice(0, 3)).map((product, index) => {
            const id = product.Product_ID;
            const added = justAddedId === id;
            const soldOut = isSoldOut(product);
            const open = openId === id;
            const blazers = (product.Matching_Blazers || []) as string[];

            return (
              <motion.article
                key={id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{
                  duration: 0.6,
                  ease: [0.22, 1, 0.36, 1],
                  delay: (index % 3) * 0.08,
                }}
                className="group"
              >
                {/* Image tile: tap to reveal the add panel on touch screens */}
                <div
                  data-tile={id}
                  onClick={() => handleTileTap(id)}
                  className="relative aspect-[4/5] overflow-hidden bg-[#f5f5f5] flex"
                >
                  <div className="flex-1 h-full relative">
                    {product.Tie_Image_URL ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.Tie_Image_URL}
                        alt={product.Product_Name}
                        className={`h-full w-full object-contain p-4 mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-105 sm:p-8 ${
                          soldOut ? "opacity-50" : ""
                        }`}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <p className="text-xs text-foreground/40">No Image</p>
                      </div>
                    )}
                  </div>

                  {blazers.length > 0 && !hideBlazers && (
                    <div className="flex flex-col h-full w-[25%]">
                      {blazers.map((url, i) => (
                        <div key={i} className="flex-1 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={url}
                            alt={`Match ${i + 1} for ${product.Product_Name}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {soldOut && (
                    <span className="absolute left-3 top-3 z-10 bg-white px-2.5 py-1 text-xs font-semibold text-foreground">
                      Sold out
                    </span>
                  )}

                  {/* Quick add: hidden by default everywhere.Explore Luxury
                      Desktop: slides up on hover/focus.
                      Touch: slides up when the tile is tapped. */}
                  {!soldOut && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className={`absolute inset-x-2 bottom-2 rounded-xl bg-white/95 p-3 shadow-lg backdrop-blur transition-all duration-300 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100 md:group-hover:translate-y-0 md:group-hover:opacity-100 z-20 ${
                        open
                          ? "translate-y-0 opacity-100"
                          : "pointer-events-none translate-y-[120%] opacity-0 md:pointer-events-auto"
                      }`}
                    >
                      <button
                        onClick={() => handleAddToCart(product)}
                        aria-live="polite"
                        className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {added ? (
                          <>
                            <Check className="h-4 w-4" />
                            Added to cart
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="h-4 w-4" />
                            Add to cart
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="mt-3 px-1">
                  <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-foreground">
                    {product.Product_Name}
                  </h3>
                  <p className="mt-2 text-[15px] font-semibold text-foreground">
                    GHS {product.Price.toFixed(2)}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {!showAll && !loading && products.length > 3 && (
        <div className="mt-12 flex justify-center">
          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            View Full Collection
          </Link>
        </div>
      )}
    </section>
  );
}
