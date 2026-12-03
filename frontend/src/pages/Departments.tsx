import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check, ArrowRight, ArrowUpRight, Search, Stethoscope } from 'lucide-react';
import { DEPARTMENTS } from '../config/hospitalData';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { MedicalSectionBackground } from '../components/MedicalSectionBackground';

export const Departments: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = DEPARTMENTS.filter((dept) =>
    dept.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
    dept.details.some(d => d.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="pt-24 sm:pt-28 pb-20 bg-hospital-soft min-h-screen">
      {/* Light Healthcare Header Banner */}
      <section className="py-16 sm:py-20 border-b border-hospital-border relative overflow-hidden">
        <MedicalSectionBackground variant="wave" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-hospital-ice/80 text-hospital-navy border border-sky-200/70 mb-4">
              Comprehensive Medical Scope
            </span>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight text-hospital-navy leading-tight">
              Specialized Medical Departments.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-hospital-slate leading-relaxed max-w-2xl">
              From round-the-clock emergency casualty and robotic joint restoration to laparoscopic surgery, clinical dermatology, and diagnostic imaging.
            </p>
          </div>
        </div>
      </section>

      {/* Search Bar */}
      <section className="py-8 bg-white border-b border-hospital-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:max-w-lg">
              <Search className="w-4 h-4 text-hospital-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search speciality (e.g. Orthopaedics & Robotic Joint Replacement, Trauma)..."
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-hospital-border bg-hospital-soft text-xs sm:text-sm text-hospital-navy focus:outline-none focus:ring-2 focus:ring-hospital-accent focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Departments Grid */}
      <section className="py-16 relative overflow-hidden">
        <MedicalSectionBackground variant="crosses" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filtered.map((dept, idx) => (
              <motion.div
                key={dept.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: (idx % 3) * 0.08 }}
                className="healthcare-card rounded-2xl overflow-hidden hover:border-sky-300/80 hover:shadow-premium transition-all flex flex-col justify-between"
              >
                {/* Directly Visible Department Thumbnail (or consistent neutral healthcare placeholder) */}
                <Link to={`/departments/${dept.id}`} className="block relative aspect-[16/10] w-full bg-hospital-soft overflow-hidden border-b border-hospital-border/70 group">
                  {dept.image ? (
                    <ResponsiveImage
                      src={dept.image}
                      alt={dept.imageAlt || `${dept.name} at Mahajan Multispecialist Hospital Satara`}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, 420px"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#F7F9FC] via-[#EDF6FD] to-[#DCEFFA] p-6 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-widest text-hospital-accent font-semibold bg-white/80 px-2.5 py-1 rounded-full border border-sky-200/70">
                          Clinical Speciality
                        </span>
                        <Stethoscope className="w-5 h-5 text-hospital-accent/80" />
                      </div>
                      <p className="text-base font-bold tracking-tight text-hospital-navy leading-snug">
                        {dept.name}
                      </p>
                    </div>
                  )}
                </Link>

                {/* Department Info */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link to={`/departments/${dept.id}`} className="hover:text-hospital-accent transition-colors">
                        <h3 className="text-xl font-bold text-hospital-navy tracking-tight">
                          {dept.name}
                        </h3>
                      </Link>
                      <Link
                        to={`/departments/${dept.id}`}
                        aria-label={`View ${dept.name} details`}
                        className="p-1.5 rounded-full bg-hospital-soft text-hospital-muted hover:bg-hospital-navy hover:text-white transition-colors shrink-0"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                    <p className="text-xs uppercase tracking-wider text-hospital-accent font-semibold mt-1">
                      {dept.tagline}
                    </p>
                    <p className="mt-3 text-xs sm:text-sm text-hospital-slate leading-relaxed">
                      {dept.description}
                    </p>

                    {/* Procedures Checklist */}
                    <div className="mt-5 pt-4 border-t border-hospital-border">
                      <span className="text-[11px] uppercase tracking-wider font-bold text-hospital-navy block mb-2">
                        Key Clinical Focus:
                      </span>
                      <ul className="space-y-1.5">
                        {dept.details.map((detail, dIdx) => (
                          <li key={dIdx} className="flex items-start gap-2 text-xs text-hospital-navy">
                            <Check className="w-3.5 h-3.5 text-hospital-accent shrink-0 mt-0.5" />
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-hospital-border flex items-center gap-2.5">
                    <Link
                      to={`/departments/${dept.id}`}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-hospital-soft hover:bg-slate-200/70 text-hospital-navy font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      to={`/contact?department=${encodeURIComponent(dept.name)}#appointment-enquiry`}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#4C2A75] hover:bg-[#3D1F5F] text-white font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-1 transition-colors"
                    >
                      <span>Book Slot</span>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
