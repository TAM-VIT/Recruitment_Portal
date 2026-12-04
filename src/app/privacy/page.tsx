import Link from "next/link";

export const metadata = { title: "Privacy Policy | The TAM Times" };

const UPDATED = "4 December 2026";
const CONTACT = "tam@vitstudent.ac.in";

const SECTIONS: { title: string; paras?: string[]; bullets?: string[] }[] = [
  {
    title: "Who runs this website",
    paras: [
      `This website is run by The AI & ML Club (TAM) at VIT Vellore to manage the club's recruitment. If you have any question about your information, write to ${CONTACT}.`,
    ],
  },
  {
    title: "What we collect",
    paras: [
      "When you sign in with Google, Google tells us your name, your @vitstudent.ac.in email address and your profile picture. We never see your Google password.",
    ],
    bullets: [
      "Details you give us: your phone number, registration number and the divisions you apply to.",
      "Your application: your answers to the application questions and your interview slot bookings.",
      "Our review: the scores and comments our recruitment team records about your application.",
      "A sign-in token kept in your browser, so you stay signed in.",
    ],
  },
  {
    title: "How we use it",
    bullets: [
      "To confirm that you are a VIT student and to recognise you when you return.",
      "To let each division's team read and score applications and decide who is invited to interview.",
      "To schedule interviews and show you your results on this website.",
      "We do not sell your information, and we do not use it for advertising.",
    ],
  },
  {
    title: "Who can see it",
    paras: [
      "Your information is visible to you and to the club's recruitment team (division heads and administrators). It is stored with the cloud services that run this website, such as Vercel, Railway and MongoDB Atlas, and used only to operate it. We do not share it with anyone else.",
    ],
  },
  {
    title: "Google user data",
    paras: [
      "We use Google sign-in only to confirm your VIT account. The name, email address and picture we receive from Google are used only for this recruitment website, are not shared outside the club's team and the services above, and are never used for advertising.",
    ],
  },
  {
    title: "Keeping and deleting your information",
    paras: [
      `We keep your information for as long as it is needed for recruitment and the club's records. You can ask us to correct or delete it at any time by writing to ${CONTACT}.`,
    ],
  },
  {
    title: "Changes",
    paras: ["If we change this policy, we will update the date at the top of this page."],
  },
];

export default function PrivacyPage() {
  return (
    <div className="paper" style={{ minHeight: "100vh", padding: "32px 16px", boxSizing: "border-box" }}>
      <div style={{ maxWidth: "720px", margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "18px" }}>
          <Link href="/" style={{ textDecoration: "none", color: "var(--ink)" }}>
            <span className="font-masthead" style={{ fontSize: "clamp(2.2rem, 5vw, 3rem)", display: "block", lineHeight: 1 }}>
              The TAM Times
            </span>
          </Link>
          <div className="kicker" style={{ marginTop: "6px" }}>
            THE AI &amp; ML CLUB · VIT VELLORE
          </div>
          <hr className="rule-double" style={{ margin: "10px 0" }} />
          <h1 className="font-headline" style={{ fontSize: "clamp(1.8rem, 4vw, 2.4rem)", margin: "6px 0 2px" }}>
            PRIVACY POLICY
          </h1>
          <p className="font-label" style={{ fontSize: "0.72rem", letterSpacing: "0.1em", color: "var(--ink-soft)", margin: 0 }}>
            LAST UPDATED {UPDATED.toUpperCase()}
          </p>
        </div>

        <div className="desk-card" style={{ padding: "8px 22px 18px" }}>
          {SECTIONS.map((s) => (
            <section key={s.title} style={{ marginTop: "16px" }}>
              <h2 className="font-headline" style={{ fontSize: "1.2rem", margin: "0 0 6px" }}>
                {s.title.toUpperCase()}
              </h2>
              {s.paras?.map((p) => (
                <p key={p} className="font-body" style={{ margin: "0 0 8px", fontSize: "0.92rem", lineHeight: 1.6, color: "var(--ink-soft)" }}>
                  {p}
                </p>
              ))}
              {s.bullets && (
                <ul className="font-body" style={{ margin: "0 0 4px", paddingLeft: "20px", fontSize: "0.92rem", lineHeight: 1.6, color: "var(--ink-soft)" }}>
                  {s.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        <div style={{ textAlign: "center", marginTop: "18px" }}>
          <Link href="/login" className="font-label" style={{ fontSize: "0.75rem", letterSpacing: "0.1em", color: "var(--stamp)", textDecoration: "underline" }}>
            BACK TO SIGN IN
          </Link>
        </div>
      </div>
    </div>
  );
}
