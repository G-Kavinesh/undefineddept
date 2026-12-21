import type { Metadata } from "next";
import Link from "next/link";
import PageShell from "@/components/site/PageShell";
import { COMING_SOON } from "@/lib/site";
import { CONTACT_EMAIL, instagramUrl, SOCIALS } from "@/lib/socials";
import AboutStory from "./AboutStory";
import s from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "Undefined Department is a clothing label and a growing community from Colombo, Sri Lanka, here to inspire people to do great things and to give back.",
  alternates: { canonical: "/about" },
};

// Who we are and what we want to build, in the label's own words: the idea behind the
// name, the community, doing great things, giving back, and where it's headed.
export default function AboutPage() {
  return (
    <PageShell>
      <section className={s.hero} aria-labelledby="about-title">
        <div className={`ud-wrap ${s.heroInner}`}>
          <p className={s.kicker}>About / Colombo, Sri Lanka</p>
          <h1 id="about-title" className={`ud-display ${s.title}`}>
            Building a culture{" "}
            <span>with no boundaries.</span>
          </h1>
          <div className={s.heroIntro}>
            <a className={s.storyLink} href="#our-story">
              Read our story <span aria-hidden="true">&darr;</span>
            </a>
          </div>
        </div>
      </section>

      <div id="our-story" className={s.story}>
        <AboutStory>
          <section className={s.chapter}>
            <h2>Why &ldquo;undefined&rdquo;?</h2>
            <div className={s.chapterCopy}>
              <p>
                Most of us grew up hearing some version of the same thing: pick something, stick to it,
                be one thing. We never really bought that.
              </p>
              <p>
                You can be a student who designs on the side, a footballer who takes photos, or someone
                pulling long shifts with a business plan sitting in their notes app. You can be all of
                that at once, and you can change your mind halfway through. That&apos;s what undefined
                means to us.
              </p>
              <p>
                The &ldquo;department&rdquo; is just everyone who wears it. There&apos;s no sign-up and
                no club rules. If this sounds like you, you&apos;re already in.
              </p>
            </div>
          </section>

          <section className={s.chapter}>
            <h2>More than a brand</h2>
            <div className={s.chapterCopy}>
              <p>
                What we really want is to get people who make things into the same room. That means
                musicians, artists, filmmakers, cooks, people starting businesses and people building
                teams, finding each other, helping each other out and growing together.
              </p>
              <p>
                Right now it&apos;s small. It&apos;s DMs, and two strangers turning up in the same tee.
                Maybe someone spots the print across the road and ends up meeting their next
                collaborator. Later on we&apos;d love it to grow into meetups, collabs and events that
                pull people in from all over Colombo and the rest of the island.
              </p>
              <p>
                It doesn&apos;t matter where you&apos;re from, what you do or whether you&apos;re just
                getting started. All we ask is that you bring something with you and look out for the
                people around you.
              </p>
            </div>
          </section>

          <section className={`${s.chapter} ${s.feature}`}>
            <h2>Go do something great</h2>
            <div className={s.chapterCopy}>
              <p>
                Sri Lanka has so many people with big ideas, and not nearly enough people telling them
                to go for it. We want to be some of the people who do.
              </p>
              <p>
                So wear it to the interview or the studio session. Wear it to your first market stall,
                your first day at a new job, or that late night working on something nobody asked you
                to make. We&apos;d love this to be the tee you had on when something good happened.
              </p>
              <p>
                And when it does, tell us. We want to share those stories, especially from people doing
                quiet, brilliant work that usually goes unnoticed. If someone reads it and thinks
                &ldquo;wait, I could do that too,&rdquo; that&apos;s exactly the point.
              </p>
            </div>
          </section>

          <section className={s.chapter}>
            <h2>Giving back</h2>
            <div className={s.chapterCopy}>
              <p>This is home, and we want whatever we build to give something back to it.</p>
              <p>
                As we grow, part of what we make will go back into the community. That means helping
                young creatives get their first break, supporting local causes that actually matter to
                people here, and opening some of the doors we wish had been open for us.
              </p>
              <p>
                We&apos;re starting small, and we&apos;ll be straight with you about that. Whenever we
                commit to something, we&apos;ll tell you exactly what it is and show you where the
                money went.
              </p>
            </div>
          </section>

          <section className={s.chapter}>
            <h2>Where this is headed</h2>
            <div className={s.chapterCopy}>
              <p>
                We&apos;re right at the start. We&apos;d much rather grow slowly and do it properly than
                blow up fast and be forgotten in a year. We want to make clothes that last, work with
                people we respect and build something you&apos;re proud to be part of. Ideally it&apos;s
                still around ten years from now, with a lot more people in it.
              </p>
              <p>
                Got an idea, want to work with us, or just want to say hi? Seriously, hit us up.{" "}
                {/* The contact page is closed until launch */}
                {COMING_SOON ? (
                  <a href={`mailto:${CONTACT_EMAIL}`}>Get in touch</a>
                ) : (
                  <Link href="/contact">Get in touch</Link>
                )}
              </p>
              <div className={s.actions}>
                <Link href="/" className={`ud-btn ${s.primary}`}>
                  {COMING_SOON ? "Back to home" : "See the first drop"} <span className="ud-arrow">→</span>
                </Link>
                {SOCIALS.instagram && (
                  <a href={instagramUrl()} target="_blank" rel="noopener noreferrer" className="ud-btn ud-btn-ghost">
                    Instagram
                  </a>
                )}
              </div>
            </div>
          </section>

       </AboutStory>
      </div>
    </PageShell>
  );
}
