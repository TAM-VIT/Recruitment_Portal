"use client";

import React, { useState, useEffect, Suspense, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { api, setToken, errorText, isMockMode, STUDENT_EMAIL_DOMAIN, Domain, DomainInfo } from "@/lib/client";
import { useSession } from "@/lib/session";
import { SIGNUP_NEEDS_DOMAIN, getDomainLabel } from "@/lib/config";
import { GoogleSignInButton } from "@/components/GoogleSignInButton";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

// Students sign in with their VIT Google account. A student who is new here then finishes a short details form.
function LoginScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refresh } = useSession();

  const [step, setStep] = useState<"signin" | "details">("signin");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // what Google told us about a new student, and the short-lived pass to finish signing up
  const [signupToken, setSignupToken] = useState("");
  const [googleEmail, setGoogleEmail] = useState("");

  // details form
  const [availableDomains, setAvailableDomains] = useState<DomainInfo[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [regNumber, setRegNumber] = useState("");
  const [selectedDomains, setSelectedDomains] = useState<Domain[]>([]);

  const nextUrl = searchParams.get("next");
  const domainParam = searchParams.get("domain") as Domain | null;

  // where to go after signing in
  const getDestinationUrl = useCallback(() => {
    if (nextUrl && nextUrl !== "/login" && nextUrl !== "/") {
      if (domainParam && !nextUrl.includes("domain=")) {
        return `${nextUrl}${nextUrl.includes("?") ? "&" : "?"}domain=${domainParam}`;
      }
      return nextUrl;
    }
    return "/desk/form";
  }, [nextUrl, domainParam]);

  // show an error passed in the address (for example "session expired")
  useEffect(() => {
    const urlErr = searchParams.get("error");
    if (urlErr) setError(decodeURIComponent(urlErr));
  }, [searchParams]);

  // already signed in: go straight on
  useEffect(() => {
    if (user) router.replace(getDestinationUrl());
  }, [user, router, getDestinationUrl]);

  // tick the division from the address if there is one
  useEffect(() => {
    const valid = ["DESIGN", "MARKETING", "R_AND_D", "MANAGEMENT", "EDITORIAL", "TECHNICAL"];
    if (domainParam && valid.includes(domainParam)) {
      setSelectedDomains((prev) => (prev.includes(domainParam) ? prev : [...prev, domainParam]));
    }
  }, [domainParam]);

  useEffect(() => {
    api.domains().then((res) => setAvailableDomains(res.domains)).catch(() => {});
  }, []);

  const toggleDomain = (dom: Domain) =>
    setSelectedDomains((cur) => (cur.includes(dom) ? cur.filter((d) => d !== dom) : [...cur, dom]));

  // Google gave us a credential: the backend checks it
  const handleCredential = useCallback(
    async (credential: string) => {
      setError(null);
      setLoading(true);
      try {
        const res = await api.googleSignIn(credential);
        if (res.needsProfile) {
          setSignupToken(res.signupToken);
          setGoogleEmail(res.profile.email);
          setName(res.profile.name);
          setStep("details");
          return;
        }
        setToken(res.token);
        await refresh();
        try {
          sessionStorage.removeItem("tam.justSignedUp");
        } catch {}
        router.push(getDestinationUrl());
      } catch (err) {
        setError(errorText(err));
      } finally {
        setLoading(false);
      }
    },
    [refresh, router, getDestinationUrl]
  );

  const handleFinishSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError("Full name is required.");
    if (!phone.trim()) return setError("Contact phone number is required.");
    if (!regNumber.trim()) return setError("Student registration number is required.");
    if (SIGNUP_NEEDS_DOMAIN && selectedDomains.length === 0) {
      return setError("Select at least one division you are curious about.");
    }

    setLoading(true);
    try {
      const res = await api.googleSignup({
        signupToken,
        name: name.trim(),
        phone: phone.trim(),
        regNumber: regNumber.trim().toUpperCase(),
        domains: SIGNUP_NEEDS_DOMAIN ? selectedDomains : [],
      });
      setToken(res.token);
      await refresh();
      try {
        sessionStorage.setItem("tam.justSignedUp", "1");
      } catch {}
      router.push("/");
    } catch (err) {
      setError(errorText(err));
    } finally {
      setLoading(false);
    }
  };

  const startOver = () => {
    setStep("signin");
    setSignupToken("");
    setError(null);
  };

  return (
    <div
      className="paper"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 16px",
        boxSizing: "border-box",
      }}
    >
      {/* the club logo sits at the left corner, the masthead below stays centred */}
      <div style={{ width: "100%", maxWidth: "600px", marginBottom: "10px", lineHeight: 0 }}>
        <Image
          src="/images/logo.png"
          alt="The AI & ML Club logo"
          width={135}
          height={131}
          priority
          style={{ height: "58px", width: "auto", objectFit: "contain", mixBlendMode: "multiply", opacity: 0.95 }}
        />
      </div>

      {/* Newspaper Header */}
      <div style={{ textAlign: "center", maxWidth: "600px", width: "100%", marginBottom: "20px" }}>
        <h1
          className="font-masthead"
          style={{ fontSize: "clamp(2.8rem, 6vw, 4.2rem)", lineHeight: 1, margin: 0, color: "var(--ink)" }}
        >
          The TAM Times
        </h1>
        <p
          className="font-label"
          style={{ fontSize: "0.82rem", fontStyle: "italic", letterSpacing: "0.08em", color: "var(--ink-soft)", margin: "6px 0 2px 0" }}
        >
          &ldquo;It&apos;s a place for everyone to learn&rdquo;
        </p>
        <div
          className="font-label"
          style={{ fontSize: "0.68rem", letterSpacing: "0.18em", color: "var(--stamp)", marginTop: "4px", textTransform: "uppercase" }}
        >
          SUBSCRIBER&apos;S DESK · CANDIDATE ENROLMENT
        </div>
        <hr className="rule-double" style={{ margin: "10px 0 0 0" }} />
        <Link
          href="/"
          className="font-label"
          style={{
            display: "inline-block",
            marginTop: "10px",
            fontSize: "0.72rem",
            letterSpacing: "0.14em",
            color: "var(--stamp)",
            textTransform: "uppercase",
            textDecoration: "underline",
          }}
        >
          SUBSCRIBER&apos;S DESK · CANDIDATE ENROLMENT
        </div>
        <hr className="rule-double" style={{ margin: "10px 0 0 0" }} />
        {/* Anyone can read the newspaper before signing in */}
        <Link
          href="/"
          className="font-label"
          style={{
            display: "inline-block",
            marginTop: "10px",
            fontSize: "0.72rem",
            letterSpacing: "0.14em",
            color: "var(--stamp)",
            textTransform: "uppercase",
            textDecoration: "underline",
          }}
        >
          Read the newspaper first &rarr;
        </Link>
      </div>

      {/* Classified-Ad Style Card */}
      <div
        className="desk-card"
        style={{
          maxWidth: "520px",
          width: "100%",
          padding: "24px 22px",
          backgroundColor: "var(--paper)",
          border: "2px solid var(--ink)",
          boxShadow: "3px 3px 0 var(--ink)",
          position: "relative",
        }}
      >
        <div style={{ borderBottom: "1px dashed var(--ink)", paddingBottom: "8px", marginBottom: "16px", textAlign: "center" }}>
          <span className="font-label" style={{ fontSize: "0.66rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--ink-soft)" }}>
            ✦ OFFICIAL CLASSIFIED NOTICE · NO. 1442 ✦
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="font-body"
            style={{
              border: "1.5px solid var(--stamp)",
              backgroundColor: "rgba(139, 30, 30, 0.1)",
              color: "var(--stamp)",
              padding: "10px 12px",
              marginBottom: "16px",
              fontSize: "0.82rem",
            }}
          >
            {error}
          </div>
        )}

        {/* STEP 1: sign in with Google */}
        {step === "signin" && (
          <div style={{ textAlign: "center" }}>
            <h2 className="font-headline" style={{ fontSize: "1.5rem", margin: "0 0 6px 0" }}>
              SIGN IN TO THE DESK
            </h2>
            <p className="font-body" style={{ fontSize: "0.85rem", color: "var(--ink-soft)", lineHeight: 1.5, margin: "0 0 16px 0" }}>
              Use your VIT Google account (<strong>@{STUDENT_EMAIL_DOMAIN}</strong>). New here? The next step takes a minute:
              you add your phone number, registration number and the divisions you want to apply to.
            </p>

            {loading ? (
              <div className="font-label" style={{ fontSize: "0.78rem", letterSpacing: "0.1em", padding: "14px 0" }}>
                CHECKING YOUR SIGN-IN…
              </div>
            ) : isMockMode ? (
              <button
                type="button"
                onClick={() => handleCredential("demo-credential")}
                className="btn-oxblood"
                style={{ width: "100%", textAlign: "center", fontSize: "0.88rem", padding: "10px 0" }}
              >
                CONTINUE AS DEMO STUDENT ➔
              </button>
            ) : GOOGLE_CLIENT_ID ? (
              <GoogleSignInButton
                clientId={GOOGLE_CLIENT_ID}
                hostedDomain={STUDENT_EMAIL_DOMAIN}
                onCredential={handleCredential}
                onError={(m) => setError(m)}
              />
            ) : (
              <div className="font-body" role="alert" style={{ fontSize: "0.8rem", color: "var(--stamp)" }}>
                Google sign-in is not set up on this site yet (NEXT_PUBLIC_GOOGLE_CLIENT_ID is missing).
              </div>
            )}

            <p className="font-body" style={{ fontSize: "0.7rem", color: "var(--ink-soft)", margin: "14px 0 0 0", lineHeight: 1.5 }}>
              If Google says it can&apos;t sign you in, make sure you picked your @{STUDENT_EMAIL_DOMAIN} account and not a
              personal one.
            </p>
          </div>
        )}

        {/* STEP 2: a new student finishes their details */}
        {step === "details" && (
          <form onSubmit={handleFinishSignup}>
            <h2 className="font-headline" style={{ fontSize: "1.4rem", margin: "0 0 4px 0", textAlign: "center" }}>
              ALMOST DONE
            </h2>
            <p className="font-body" style={{ fontSize: "0.8rem", color: "var(--ink-soft)", textAlign: "center", margin: "0 0 14px 0" }}>
              Signed in as <strong>{googleEmail}</strong>.{" "}
              <button
                type="button"
                onClick={startOver}
                style={{ background: "none", border: "none", padding: 0, cursor: "pointer", color: "var(--stamp)", textDecoration: "underline", fontSize: "inherit", fontFamily: "inherit" }}
              >
                Not you?
              </button>
            </p>

            <div style={{ marginBottom: "12px" }}>
              <label htmlFor="profile-name" className="font-label" style={{ display: "block", fontSize: "0.72rem", marginBottom: "2px", fontWeight: 700 }}>
                FULL NAME
              </label>
              <input
                id="profile-name"
                name="name"
                autoComplete="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                style={{ width: "100%", padding: "7px 10px", fontSize: "0.82rem" }}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
              <div>
                <label htmlFor="profile-phone" className="font-label" style={{ display: "block", fontSize: "0.72rem", marginBottom: "2px", fontWeight: 700 }}>
                  PHONE NUMBER
                </label>
                <div className="font-body" style={{ fontSize: "0.68rem", color: "var(--ink-soft)", marginBottom: "3px" }}>
                  10-digit mobile number
                </div>
                <input
                  id="profile-phone"
                  name="phone"
                  autoComplete="tel"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="input-field"
                  style={{ width: "100%", padding: "7px 10px", fontSize: "0.82rem" }}
                />
              </div>
              <div>
                <label htmlFor="profile-reg" className="font-label" style={{ display: "block", fontSize: "0.72rem", marginBottom: "2px", fontWeight: 700 }}>
                  REGISTRATION NO.
                </label>
                <div className="font-body" style={{ fontSize: "0.68rem", color: "var(--ink-soft)", marginBottom: "3px" }}>
                  As written on your college ID
                </div>
                <input
                  id="profile-reg"
                  name="regNumber"
                  autoComplete="off"
                  type="text"
                  required
                  value={regNumber}
                  onChange={(e) => setRegNumber(e.target.value)}
                  className="input-field"
                  style={{ width: "100%", padding: "7px 10px", fontSize: "0.82rem" }}
                />
              </div>
            </div>

            {SIGNUP_NEEDS_DOMAIN && (
              <div style={{ borderTop: "1px dashed var(--ink)", paddingTop: "12px", marginBottom: "16px" }}>
                <div className="font-label" style={{ fontSize: "0.72rem", fontWeight: 700, marginBottom: "2px", color: "var(--ink)" }}>
                  Divisions you are curious about (you can add more later)
                </div>
                <div className="font-body" style={{ fontSize: "0.68rem", color: "var(--ink-soft)", marginBottom: "8px" }}>
                  Select at least one department to initialize your candidate dossier:
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
                  {availableDomains.map((d) => {
                    const checked = selectedDomains.includes(d.domain);
                    return (
                      <label
                        key={d.domain}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          fontSize: "0.75rem",
                          cursor: "pointer",
                          padding: "4px 6px",
                          backgroundColor: checked ? "rgba(139, 30, 30, 0.08)" : "transparent",
                          border: checked ? "1px solid var(--stamp)" : "1px solid rgba(28, 22, 19, 0.2)",
                        }}
                      >
                        <input id={`profile-domain-${d.domain}`} type="checkbox" checked={checked} onChange={() => toggleDomain(d.domain)} />
                        <span className="font-label" style={{ fontWeight: checked ? 700 : 400 }}>
                          {getDomainLabel(d.domain)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-oxblood"
              style={{ width: "100%", textAlign: "center", fontSize: "0.88rem", padding: "10px 0" }}
            >
              {loading ? "SEALING CANDIDACY..." : "COMPLETE REGISTRATION ➔"}
            </button>
          </form>
        )}

        {/* Card Footer Note */}
        <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px dashed var(--ink)", textAlign: "center" }}>
          <span className="font-body" style={{ fontSize: "0.7rem", color: "var(--ink-soft)" }}>
            Need help with your enrollment? Inquiries may be addressed to{" "}
            <span style={{ textDecoration: "underline" }}>tam@vitstudent.ac.in</span>
          </span>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="paper" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div className="font-masthead" style={{ fontSize: "2rem" }}>
            The TAM Times
          </div>
        </div>
      }
    >
      <LoginScreen />
    </Suspense>
  );
}
