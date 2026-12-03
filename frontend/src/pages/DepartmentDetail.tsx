import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Phone,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react';
import { DEPARTMENTS, HOSPITAL_INFO } from '../config/hospitalData';
import { MedicalSectionBackground } from '../components/MedicalSectionBackground';
import { ResponsiveImage } from '../components/ResponsiveImage';

export const DepartmentDetail: React.FC = () => {
  const { departmentId } = useParams<{ departmentId: string }>();
  const dept = DEPARTMENTS.find((d) => d.id === departmentId);

  useEffect(() => {
    if (dept) {
      document.title = `${dept.name} | Mahajan Multispecialist Hospital, Satara`;
    }
    return () => {
      document.title = 'Mahajan Multispecialist Hospital | Satara — Advancing Healthcare, Building Trust';
    };
  }, [dept]);

  if (!dept) {
    return (
      <div className="pt-28 pb-24 min-h-screen relative overflow-hidden bg-hospital-soft">
        <MedicalSectionBackground variant="wave" />
        <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center healthcare-card rounded-3xl p-8 sm:p-12">
          <h1 className="text-2xl sm:text-3xl font-bold text-hospital-navy">
            Department Not Found
          </h1>
          <p className="mt-3 text-sm sm:text-base text-hospital-muted">
            The clinical department you requested could not be found. Browse our active specialities below.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <Link
              to="/departments"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-hospital-navy text-white text-xs uppercase tracking-wider font-semibold hover:bg-hospital-accent-dark transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>View All Departments</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const relatedDepartments = DEPARTMENTS.filter((d) => d.id !== dept.id).slice(0, 3);

  return (
    <div className="pt-24 sm:pt-28 pb-20 bg-hospital-soft min-h-screen">
      {/* Light Healthcare Header Banner */}
      <section className="relative py-14 sm:py-20 border-b border-hospital-border overflow-hidden">
        <MedicalSectionBackground variant="wave" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/departments"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-hospital-accent hover:text-hospital-navy transition-colors mb-5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Departments</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-hospital-ice/70 text-hospital-navy border border-sky-200/80">
                Clinical Department
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-hospital-navy leading-tight">
                {dept.name}
              </h1>
              <p className="text-xs sm:text-sm uppercase tracking-wider font-semibold text-hospital-accent">
                {dept.tagline}
              </p>
              <p className="text-base sm:text-lg text-hospital-slate leading-relaxed">
                {dept.description}
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3.5">
                <Link
                  to={`/contact?department=${encodeURIComponent(dept.name)}#appointment-enquiry`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#4C2A75] hover:bg-[#3D1F5F] text-white text-xs uppercase tracking-wider font-semibold transition-all shadow-subtle"
                >
                  <Calendar className="w-4 h-4 text-sky-300" />
                  <span>Book an Appointment</span>
                </Link>
                <a
                  href={`tel:${HOSPITAL_INFO.contact.opdPhoneClean}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white border border-hospital-border text-hospital-navy text-xs uppercase tracking-wider font-semibold hover:bg-slate-50 transition-colors"
                >
                  <Phone className="w-4 h-4 text-hospital-accent" />
                  <span>Call {HOSPITAL_INFO.contact.opdPhone}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6">
              {dept.image ? (
                <div className="relative aspect-[3/2] rounded-2xl overflow-hidden healthcare-card">
                  <ResponsiveImage
                    src={dept.image}
                    alt={dept.imageAlt || `${dept.name} at Mahajan Multispecialist Hospital Satara`}
                    className="w-full h-full object-cover"
                    priority
                    sizes="(max-width: 1024px) 100vw, 640px"
                  />
                </div>
              ) : (
                <div className="relative aspect-[3/2] rounded-2xl overflow-hidden border border-hospital-border bg-gradient-to-br from-[#F7F9FC] via-[#EDF6FD] to-[#DCEFFA] p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-white/80 border border-sky-200/70 text-xs font-semibold text-hospital-navy">
                      Clinical Division
                    </span>
                    <Stethoscope className="w-7 h-7 text-hospital-accent/80" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-hospital-muted font-semibold mb-1">
                      Mahajan Multispecialist Hospital • Satara
                    </p>
                    <p className="text-xl font-bold text-hospital-navy">{dept.name}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Capabilities & Consultation Guidance */}
      <section className="relative py-16 sm:py-20 overflow-hidden">
        <MedicalSectionBackground variant="crosses" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-8 healthcare-card rounded-2xl p-6 sm:p-10">
            <span className="text-xs uppercase tracking-widest text-hospital-accent font-semibold">
              Clinical Scope
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-hospital-navy tracking-tight mt-1 mb-6">
              Key Procedures &amp; Medical Services
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {dept.details.map((detail, idx) => (
                <li
                  key={idx}
                  className="p-4 rounded-xl bg-hospital-soft border border-hospital-border flex items-start gap-3 text-sm text-hospital-navy font-medium"
                >
                  <div className="p-1 rounded-full bg-hospital-ice text-hospital-accent shrink-0 mt-0.5">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="healthcare-card rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-hospital-navy font-bold text-base">
                <Clock className="w-4 h-4 text-hospital-accent" />
                <span>OPD &amp; Support Hours</span>
              </div>
              <div className="text-xs sm:text-sm text-hospital-slate space-y-2 leading-relaxed">
                <p>
                  <strong className="text-hospital-navy">OPD Timings:</strong>
                  <br />
                  {HOSPITAL_INFO.timings.opd}
                </p>
                <p>
                  <strong className="text-hospital-navy">Emergency &amp; Trauma:</strong>
                  <br />
                  {HOSPITAL_INFO.timings.emergency} ({HOSPITAL_INFO.contact.emergencyPhone})
                </p>
              </div>
              <div className="pt-2 border-t border-hospital-border flex items-center gap-2 text-xs text-hospital-muted">
                <ShieldCheck className="w-4 h-4 text-hospital-accent shrink-0" />
                <span>Ethical, evidence-based specialist evaluation in Satara.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Departments */}
      <section className="relative py-14 border-t border-hospital-border overflow-hidden">
        <MedicalSectionBackground variant="ice" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-hospital-navy tracking-tight">
              Explore Other Specialities
            </h2>
            <Link
              to="/departments"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-hospital-accent hover:text-hospital-navy"
            >
              <span>View All Departments</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {relatedDepartments.map((rel) => (
              <Link
                key={rel.id}
                to={`/departments/${rel.id}`}
                className="group healthcare-card rounded-2xl overflow-hidden hover:border-sky-300 transition-all flex flex-col"
              >
                <div className="aspect-[16/10] w-full bg-hospital-soft overflow-hidden">
                  {rel.image ? (
                    <ResponsiveImage
                      src={rel.image}
                      alt={rel.imageAlt || rel.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 380px"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#F7F9FC] via-[#EDF6FD] to-[#DCEFFA] flex items-center justify-center">
                      <Stethoscope className="w-8 h-8 text-hospital-accent/70" />
                    </div>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-base font-bold text-hospital-navy group-hover:text-hospital-accent transition-colors">
                      {rel.name}
                    </h3>
                    <p className="mt-1.5 text-xs text-hospital-muted line-clamp-2">
                      {rel.description}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-hospital-navy">
                    View department <ArrowRight className="w-3 h-3 text-hospital-accent" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
