import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Phone, MessageCircle } from 'lucide-react';
import { INSURANCE_PARTNERS_CANDIDATES, HOSPITAL_INFO } from '../config/hospitalData';
import { MedicalSectionBackground } from '../components/MedicalSectionBackground';

export const InsurancePartnersSection: React.FC = () => {
  // Strictly publish verified partner logos confirmed by hospital management
  const verifiedPartners = INSURANCE_PARTNERS_CANDIDATES.filter((partner) => partner.verified);

  // Target ~1 second per logo position for smooth, unhurried left-to-right motion
  const durationSeconds = Math.max(verifiedPartners.length, 8);

  return (
    <section
      id="insurance-partners-section"
      aria-labelledby="insurance-partners-heading"
      className="py-20 sm:py-28 border-t border-hospital-border relative overflow-hidden"
    >
      <MedicalSectionBackground variant="ice" />
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
          <p className="text-xs uppercase tracking-widest text-hospital-accent font-semibold mb-3">
            Cashless &amp; Billing Coordination
          </p>
          <h2
            id="insurance-partners-heading"
            className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-hospital-navy"
          >
            Insurance &amp; TPA Partners
          </h2>
          <p className="mt-4 text-base sm:text-lg text-hospital-slate leading-relaxed">
            We work with leading health insurance providers and third-party administrators to help patients access eligible healthcare services.
          </p>
        </div>

        {verifiedPartners.length > 0 ? (
          <div className="relative">
            {/* Subtle edge fades */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 bg-gradient-to-r from-white to-transparent z-10" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 bg-gradient-to-l from-white to-transparent z-10" />

            {/* Accessible marquee viewport supporting hover-pause and mobile touch scroll */}
            <div
              className="insurance-marquee-viewport py-2"
              aria-label="Verified Insurance and TPA Partner Logos"
            >
              <div
                className="insurance-marquee-track"
                style={{ '--marquee-duration': `${durationSeconds}s` } as React.CSSProperties}
              >
                {/* Primary track */}
                <ul className="flex items-center gap-4 sm:gap-6 pr-4 sm:pr-6">
                  {verifiedPartners.map((partner) => (
                    <li
                      key={partner.id}
                      className="w-40 sm:w-48 h-24 rounded-2xl bg-hospital-soft/60 border border-hospital-border/80 px-5 py-4 flex items-center justify-center shrink-0 hover:bg-white hover:shadow-subtle transition-all duration-200"
                    >
                      <img
                        src={partner.logo}
                        alt={partner.alt}
                        loading="lazy"
                        decoding="async"
                        className="max-h-12 max-w-full w-auto h-auto object-contain select-none"
                      />
                    </li>
                  ))}
                </ul>

                {/* Duplicate track for seamless left-to-right loop without empty gaps */}
                <ul className="flex items-center gap-4 sm:gap-6 pr-4 sm:pr-6" aria-hidden="true">
                  {verifiedPartners.map((partner) => (
                    <li
                      key={`dup-${partner.id}`}
                      className="w-40 sm:w-48 h-24 rounded-2xl bg-hospital-soft/60 border border-hospital-border/80 px-5 py-4 flex items-center justify-center shrink-0"
                    >
                      <img
                        src={partner.logo}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="max-h-12 max-w-full w-auto h-auto object-contain select-none"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          /* Safe pre-verification state: zero unverified insurer claims published */
          <div className="max-w-3xl mx-auto rounded-3xl border border-hospital-border bg-hospital-soft/60 p-6 sm:p-10 text-center space-y-5 shadow-subtle">
            <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 text-hospital-accent flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-xl font-bold text-hospital-navy tracking-tight">
                Verify Your Health Insurance &amp; TPA Eligibility
              </h3>
              <p className="text-sm text-hospital-slate max-w-xl mx-auto leading-relaxed">
                Our billing and TPA coordination desk assists patients and families with policy eligibility verification, cashless pre-authorization guidance, and reimbursement documentation prior to admission or planned surgery.
              </p>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <a
                href={`tel:${HOSPITAL_INFO.contact.opdPhoneClean}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-hospital-navy text-white text-xs uppercase tracking-wider font-semibold hover:bg-hospital-charcoal transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-sky-400" />
                <span>Call Billing / TPA Desk</span>
              </a>

              <Link
                to="/contact#appointment-enquiry"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-hospital-border text-hospital-navy text-xs uppercase tracking-wider font-semibold hover:bg-slate-50 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                <span>Enquire on WhatsApp</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
