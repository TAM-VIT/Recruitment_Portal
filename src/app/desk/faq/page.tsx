"use client";

import React from "react";
import { AuthGuard } from "@/components/AuthGuard";
import { FAQ_CONTACT_EMAIL, FAQ_SECTIONS } from "@/content/faq";

export default function FaqPage() {
  // section headings only make sense when there is more than one section
  const showSectionTitles = FAQ_SECTIONS.length > 1;

  return (
    <AuthGuard>
      {/* the little arrow turns when a question is open */}
      <style>{`
        .faq-item > summary { list-style: none; cursor: pointer; display: flex; gap: 10px; align-items: baseline; }
        .faq-item > summary::-webkit-details-marker { display: none; }
        .faq-item .faq-arrow { display: inline-block; transition: transform 0.15s ease; color: var(--stamp); }
        .faq-item[open] .faq-arrow { transform: rotate(90deg); }
        .faq-item > summary:focus-visible { outline: 2px solid var(--stamp); outline-offset: 3px; }
      `}</style>

      <div className="anim-paper-slide-up" style={{ maxWidth: "760px", margin: "0 auto" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div className="kicker">READER&apos;S DESK</div>
          <h1 className="font-headline" style={{ fontSize: "clamp(2rem, 4.5vw, 2.8rem)", marginTop: "2px" }}>
            FREQUENTLY ASKED QUESTIONS
          </h1>
          <p className="deck" style={{ fontSize: "clamp(0.75rem, 1.4vw, 0.88rem)", marginTop: "2px" }}>
            Quick answers about signing up, the application form, results and interviews.
          </p>
          <hr className="rule-double" style={{ margin: "10px 0" }} />
        </div>

        {FAQ_SECTIONS.map((section) => (
          <section key={section.title} style={{ marginBottom: "22px" }}>
            {showSectionTitles && (
              <h2 className="font-headline" style={{ fontSize: "1.35rem", marginBottom: "8px" }}>
                {section.title.toUpperCase()}
              </h2>
            )}
            <div className="desk-card" style={{ padding: "4px 18px" }}>
              {section.items.map((item, i) => (
                <details
                  key={item.q}
                  className="faq-item"
                  style={{
                    padding: "14px 0",
                    borderTop: i === 0 ? "none" : "1px dashed var(--ink-soft)",
                  }}
                >
                  <summary>
                    <span className="faq-arrow" aria-hidden="true">
                      ▸
                    </span>
                    <span className="font-body" style={{ fontWeight: 700, fontSize: "1rem", color: "var(--ink)" }}>
                      {item.q}
                    </span>
                  </summary>
                  <div
                    className="font-body"
                    style={{ margin: "10px 0 0 22px", fontSize: "0.92rem", lineHeight: 1.6, color: "var(--ink-soft)" }}
                  >
                    {item.a.split("\n\n").map((para, k) => (
                      <p key={k} style={{ margin: k === 0 ? 0 : "8px 0 0 0" }}>
                        {para}
                      </p>
                    ))}
                  </div>
                </details>
              ))}
            </div>
          </section>
        ))}

        {/* Still stuck */}
        <div className="desk-card" style={{ padding: "18px 20px", textAlign: "center" }}>
          <div className="kicker">STILL STUCK?</div>
          <p className="font-body" style={{ margin: "6px 0 10px 0", fontSize: "0.92rem", color: "var(--ink-soft)" }}>
            Write to us and we will get back to you.
          </p>
          <a href={`mailto:${FAQ_CONTACT_EMAIL}`} className="btn-outline" style={{ fontSize: "0.75rem", padding: "6px 16px" }}>
            {FAQ_CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </AuthGuard>
  );
}
