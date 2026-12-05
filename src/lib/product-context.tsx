"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import type { Product } from "./products";

type ProductContextType = {
  products: Product[];
  updateProduct: (slug: string, updates: Partial<Product>) => void;
  addProduct: (product: Product) => void;
  deleteProduct: (slug: string) => void;
  getProduct: (slug: string) => Product | undefined;
  resetProducts: () => void;
};

const ProductContext = createContext<ProductContextType | null>(null);

// The fields the admin dashboard edits; everything else comes from lib/product-data
const EDITABLE = ["name", "price", "category", "description", "sizes", "preorder", "preorderNote"] as const;

function pickEditable(p: Partial<Product>): Partial<Product> {
  return Object.fromEntries(EDITABLE.filter((k) => k in p).map((k) => [k, p[k]]));
}

// Renamed when the product line-up changes: browsers save the whole list here, and
// an old saved list would bring removed products back as admin-added extras.
const STORAGE_KEY = "udfdpt-products";

// The server passes in the product list (from lib/product-data), so it only reaches
// the browser on pages that actually render the shop.
export function ProductProvider({
  children,
  initialProducts: defaultProducts,
}: {
  children: ReactNode;
  initialProducts: Product[];
}) {
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Product[];
        // Merge: a saved copy keeps only what the admin can edit. Photos and
        // colours always come from the code, so a browser that saved an older
        // line-up still shows the current one.
        const merged = defaultProducts.map((dp) => {
          const override = parsed.find((p) => p.slug === dp.slug);
          return override ? { ...dp, ...pickEditable(override) } : dp;
        });
        // Add any extra products that were added via admin
        const extras = parsed.filter(
          (p) => !defaultProducts.some((dp) => dp.slug === p.slug)
        );
        setProducts([...merged, ...extras]);
      }
    } catch {}
    setLoaded(true);
  }, [defaultProducts]);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    }
  }, [products, loaded]);

  const updateProduct = useCallback((slug: string, updates: Partial<Product>) => {
    setProducts((prev) =>
      prev.map((p) => (p.slug === slug ? { ...p, ...updates } : p))
    );
  }, []);

  const addProduct = useCallback((product: Product) => {
    setProducts((prev) => {
      if (prev.some((p) => p.slug === product.slug)) return prev;
      return [...prev, product];
    });
  }, []);

  const deleteProduct = useCallback((slug: string) => {
    setProducts((prev) => prev.filter((p) => p.slug !== slug));
  }, []);

  const getProduct = useCallback(
    (slug: string) => products.find((p) => p.slug === slug),
    [products]
  );

  const resetProducts = useCallback(() => {
    setProducts(defaultProducts);
    localStorage.removeItem(STORAGE_KEY);
  }, [defaultProducts]);

  return (
    <ProductContext.Provider value={{ products, updateProduct, addProduct, deleteProduct, getProduct, resetProducts }}>
      {children}
    </ProductContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductContext);
  if (!ctx) throw new Error("useProducts must be used within ProductProvider");
  return ctx;
}
