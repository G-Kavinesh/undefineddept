import type { Metadata } from "next";
import Link from "next/link";
import PageShell, { PageHead } from "@/components/site/PageShell";
import { instagramUrl, SOCIALS } from "@/lib/socials";
import { DELIVERY_NOTE, DROP_LIMIT, PAYMENT_NOTE } from "@/lib/site";
import s from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "Undefined Department is a clothing label and a growing community from Colombo, Sri Lanka, here to inspire people to do great things and to give back.",
  alternates: { canonical: "/about" },
};

// Who we are and what we want to build: the idea behind the name, the community, doing
// great things, giving back, and where it goes from here. Then the way into the shop.
export default function AboutPage() {
  return (
    <PageShell>
      <PageHead label="(About)" title="Building a culture with no boundaries." />
      <div className="ud-wrap" style={{ paddingTop: "clamp(32px, 4vw, 56px)", paddingBottom: "clamp(64px, 9vw, 128px)" }}>
        <div className={s.story}>
          <p className={s.lead}>
            Undefined Department is a clothing label from Colombo, Sri Lanka. We make everyday
            clothing, but clothing was never the whole point. The point is the people who wear it,
            and what they go on to do.
          </p>

          <h2>Why &ldquo;undefined&rdquo;</h2>
          <p>
            Too many of us grow up being told who we&apos;re supposed to be. Pick one path, stay in
            one lane, be one thing. Undefined is our answer to that. It means you don&apos;t have to
            fit inside a single scene, style or job title.
          </p>
          <p>
            You can be a student and a designer, a footballer and a photographer, someone working
            long shifts with a business plan saved in their notes app. You&apos;re allowed to be more
            than one thing, and you&apos;re allowed to change your mind.
          </p>
          <p>
            The department is everyone who wears it. There&apos;s no membership and no gatekeeping.
            If the idea speaks to you, you&apos;re already part of it.
          </p>

          <h2>A community, not a customer list</h2>
          <p>
            We want to build something bigger than a label: a community of people who make things.
            Music, art, films, food, businesses, teams, careers. A place where those people can find
            each other, back each other and grow together.
          </p>
          <p>
            It starts small. Conversations in our messages. People turning up somewhere in the same
            tee. Someone meeting a future collaborator because they recognised the print from across
            the road. Over time, we want it to grow into meetups, collaborations, events and projects
            that bring people from across Colombo, and the rest of the island, into the same room.
          </p>
          <p>
            Everyone is welcome here, wherever you&apos;re from, whatever you do and however far
            along you are. The only thing we ask is that you bring something to it and lift other
            people up while you&apos;re at it.
          </p>

          <h2>Go do great things</h2>
          <p>
            Sri Lanka is full of people with big ideas, and not enough people telling them to go for
            it. We want to be one of the voices that does.
          </p>
          <p>
            Wear it to the interview. To the studio session, the first market stall, the first day
            at the new job, the late night finishing a project nobody asked you to start. We&apos;d
            love this to be the tee you were wearing when something good happened.
          </p>
          <p>
            And when it does, tell us. We want to share the stories of people in the department,
            especially the ones doing quiet, brilliant work that doesn&apos;t always get seen. If
            someone sees what you&apos;ve done and thinks &ldquo;I could do that too&rdquo;, that&apos;s
            the whole idea working.
          </p>

          <h2>Giving back</h2>
          <p>
            We&apos;re from here, and we want what we build to give something back here.
          </p>
          <p>
            As the label grows, we want part of what we make to go back into the community:
            supporting young creatives who need a first break, backing local causes that matter to
            the people around us, and opening doors that we wish had been open for us when we
            started.
          </p>
          <p>
            We&apos;re starting small, and we&apos;ll be honest about it. When we commit to something,
            we&apos;ll tell you exactly what it is and show you where it went. Every piece you buy
            helps make that possible.
          </p>

          <h2>Where we&apos;re going</h2>
          <p>
            This is the very beginning. One tee, three colours, {DROP_LIMIT} pieces. Everything we
            learn from this drop goes into the next one, and into the community we&apos;re building
            around it.
          </p>
          <p>
            We&apos;d rather grow slowly and properly than fast and forgettable. We want to make
            clothes that last, work with people we respect, and build something you&apos;re proud to
            be part of. Something that&apos;s still here in ten years, bigger and better, with more
            people in it.
          </p>
          <p>
            If you&apos;ve got an idea, want to work with us, or just want to say hello, we&apos;d
            genuinely love to hear from you. <Link href="/contact">Get in touch</Link>.
          </p>

          <h2>The first drop</h2>
          <p>
            <strong>Undefined Tee 001</strong>: a 280gsm interlocked oversize tee with
            &ldquo;undefined&rdquo; arched across the back, in beige, black and white. {DROP_LIMIT}{" "}
            pieces across all three colours. Made in Colombo. {DELIVERY_NOTE},{" "}
            {PAYMENT_NOTE.toLowerCase()}.
          </p>
        </div>

        <div className={s.actions}>
          <Link href="/" className="ud-btn">
            See the first drop <span className="ud-arrow">→</span>
          </Link>
          {SOCIALS.instagram && (
            <a href={instagramUrl()} target="_blank" rel="noopener noreferrer" className="ud-btn ud-btn-ghost">
              Instagram
            </a>
          )}
        </div>
      </div>
    </PageShell>
  );
}
