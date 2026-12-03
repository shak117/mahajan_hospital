import React from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  HeartHandshake, 
  Microscope, 
  Clock, 
  ArrowRight,
  Calendar
} from 'lucide-react';
import { HOSPITAL_HIGHLIGHTS, HOSPITAL_GALLERY } from '../config/hospitalData';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { MedicalSectionBackground } from '../components/MedicalSectionBackground';

export const About: React.FC = () => {
  const values = [
    {
      title: "Trust & Transparency",
      desc: "Ethical medical counseling where patients and families are fully informed about diagnostic rationale and treatment trajectories.",
      icon: ShieldCheck
    },
    {
      title: "Surgical Precision",
      desc: "Harnessing cutting-edge robotic joint systems and optical microsurgery to ensure consistent, anatomically perfect outcomes.",
      icon: Microscope
    },
    {
      title: "Compassionate Healing",
      desc: "Providing dignified, empathetic bedside nursing and physician care that honors the human element in every patient interaction.",
      icon: HeartHandshake
    },
    {
      title: "Continuous Emergency Readiness",
      desc: "24/7 casualty presence, on-site ICU intensivists, and immediate golden-hour polytrauma resuscitation infrastructure.",
      icon: Clock
    }
  ];

  return (
    <div className="pt-20 sm:pt-24 pb-20 bg-hospital-soft min-h-screen">
      {/* Main About Us Content — immediately below global header */}
      <section className="py-8 sm:py-10 relative overflow-hidden">
        <MedicalSectionBackground variant="crosses" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="text-xs uppercase tracking-widest text-hospital-accent font-semibold">
              About Mahajan Multispecialist Hospital
            </span>
            <h1 className="text-2xl sm:text-4xl font-bold text-hospital-navy tracking-tight leading-snug">
              Elevating local healthcare with global surgical standards.
            </h1>
            <p className="text-sm sm:text-base text-hospital-slate leading-relaxed">
              Founded at Powai Naka, Mahajan Multispecialist Hospital has emerged as a cornerstone of advanced orthopaedics, emergency trauma management, and critical care in Maharashtra. Recognizing that patients previously had to travel to larger metros for complex joint reconstructions or neuro-trauma stabilization, the hospital brought cutting-edge medical technologies directly to Satara.
            </p>
            <p className="text-sm sm:text-base text-hospital-slate leading-relaxed">
              Today, with robotic joint replacement platforms, laminar airflow modular operating suites, a 24/7 trauma casualty, and our team of medical specialists across multidisciplinary departments, we deliver seamless treatment from emergency triage to rehabilitation.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/contact#appointment-enquiry"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-emerald-600 text-white text-xs uppercase tracking-wider font-semibold hover:bg-emerald-700 transition-colors"
              >
                <Calendar className="w-4 h-4" />
                <span>Book an Appointment</span>
              </Link>
              <Link
                to="/directors"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-hospital-navy text-white text-xs uppercase tracking-wider font-semibold hover:bg-hospital-charcoal transition-colors"
              >
                <span>Meet Our Doctors</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/departments"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white text-hospital-navy border border-hospital-border text-xs uppercase tracking-wider font-semibold hover:bg-hospital-ice/60 transition-colors"
              >
                <span>Explore Departments</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden healthcare-card">
              <ResponsiveImage
                src="/assets/hospital/hospital-building-1400w.webp"
                alt="Mahajan Multispecialist Hospital Building Exterior Satara"
                className="w-full h-full object-cover [object-position:center_30%]"
                priority
                sizes="(max-width: 1024px) 100vw, 560px"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {HOSPITAL_GALLERY.slice(0, 2).map((photo) => (
                <div
                  key={photo.id}
                  className="relative aspect-[3/2] rounded-2xl overflow-hidden shadow-subtle border border-hospital-border bg-slate-100 group"
                >
                  <ResponsiveImage
                    src={photo.image}
                    alt={photo.alt}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 640px) 50vw, 280px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-hospital-navy/85 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-sky-300 block">
                      {photo.category}
                    </span>
                    <span className="text-xs font-bold leading-snug block">
                      {photo.title}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Verified Highlights Strip */}
      <section className="bg-white py-10 border-y border-hospital-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {HOSPITAL_HIGHLIGHTS.map((item, idx) => (
              <div key={idx} className="border-l-2 border-hospital-navy/20 pl-4">
                <span className="text-3xl sm:text-5xl font-bold text-hospital-navy tracking-tight">
                  {item.value}
                </span>
                <span className="block text-xs sm:text-sm font-bold text-hospital-charcoal mt-1">
                  {item.label}
                </span>
                <span className="block text-[11px] text-hospital-muted mt-0.5">
                  {item.sublabel}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values Grid */}
      <section className="py-20 bg-hospital-soft border-t border-hospital-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <span className="text-xs uppercase tracking-widest text-hospital-accent font-semibold">
              Guiding Principles
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-hospital-navy tracking-tight mt-1">
              Our Core Institutional Values
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((val, idx) => {
              const Icon = val.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-white border border-hospital-border shadow-subtle flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-sky-50 text-hospital-accent flex items-center justify-center mb-5">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-base font-bold text-hospital-navy tracking-tight mb-2">
                      {val.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-hospital-slate leading-relaxed">
                      {val.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Call to action strip */}
      <section className="py-16 bg-white border-t border-hospital-border text-center relative overflow-hidden">
        <MedicalSectionBackground variant="ice" />
        <div className="relative z-10 max-w-4xl mx-auto px-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-hospital-navy">
            Consult our medical specialists in Satara.
          </h2>
          <p className="mt-3 text-sm text-hospital-slate max-w-xl mx-auto">
            Our outpatient departments are open Monday to Saturday from 9 AM to 8 PM, with continuous 24/7 emergency casualty readiness.
          </p>
          <div className="mt-8">
            <Link
              to="/contact#appointment-enquiry"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#4C2A75] hover:bg-[#3D1F5F] text-white font-semibold text-xs uppercase tracking-wider transition-colors shadow-subtle"
            >
              <span>Book an Appointment</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
