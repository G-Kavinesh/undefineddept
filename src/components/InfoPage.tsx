import PageShell, { PageHead } from "@/components/site/PageShell";
import InfoNav from "@/components/site/InfoNav";

// Contact, order status and the legal pages: the page title, the help pages listed
// down the left, and the content on the right.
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
      <PageHead label="(Help)" title={title} intro={intro} />
      <div className="ud-wrap ud-info">
        <InfoNav />
        <div className="ud-prose">{children}</div>
      </div>
    </PageShell>
  );
}

// A numbered part of a legal page: "1. General"
export function InfoSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="ud-info-section">
      <h2>{title}</h2>
      <p>{children}</p>
    </section>
  );
}
