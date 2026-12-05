import Header from "@/components/Header";
import Footer from "@/components/Footer";
import s from "./site.module.css";

// Every page but home: header, the page's content, footer. `main` carries the id
// the header's skip link jumps to.
export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100svh", display: "flex", flexDirection: "column" }}>
      <Header />
      <main id="main" style={{ flex: 1 }}>
        {children}
      </main>
      <Footer />
    </div>
  );
}

// The big italic page title with a small label above it, e.g. "(Help)" / "Contact"
export function PageHead({
  label,
  title,
  intro,
  aside,
}: {
  label: string;
  title: React.ReactNode;
  intro?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <div className={s.pageHead}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
        <span className="ud-label ud-label-ink">{label}</span>
        {aside && <span className="ud-label">{aside}</span>}
      </div>
      <h1 className={`ud-display ${s.pageTitle}`}>{title}</h1>
      {intro && <p className={s.pageIntro}>{intro}</p>}
    </div>
  );
}
