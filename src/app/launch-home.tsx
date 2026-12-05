import Landing from "@/components/landing/Landing";
import { ProductProvider } from "@/lib/product-context";
import { products } from "@/lib/product-data";

// The home page after launch: the lead product as an editorial landing page. Kept
// in its own server component so page.tsx can load it lazily, which keeps product
// data out of the coming soon page's scripts.
export default function LaunchHome() {
  return (
    <ProductProvider initialProducts={products}>
      <Landing slug={products[0].slug} />
    </ProductProvider>
  );
}
