import Link from "next/link";
import PageShell from "@/components/site/PageShell";
import InfoNav from "@/components/site/InfoNav";
import s from "./info-page.module.css";

export default function InfoPage({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <PageShell>
      <div className={s.page}>
        <InfoNav />
        <div className={`ud-wrap ${s.inner}`}>
          <div className={s.panel}>
            <div className={s.actions}>
              <Link href="/contact" className={`ud-btn ud-btn-ghost ${s.back}`}>
                <span aria-hidden="true">&larr;</span> Back to Contact Page
              </Link>
            </div>

            <h1 className={`ud-display ${s.title}`}>{title}</h1>
            {intro && <p className={s.intro}>{intro}</p>}

            <div className={`ud-prose ${s.body}`}>{children}</div>
          </div>
        </div>
      </div>
    </PageShell>
  );
}

// A numbered part of a legal page, such as "1. General".
export function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="ud-info-section">
      <h2>{title}</h2>
      <p>{children}</p>
    </section>
  );
}
