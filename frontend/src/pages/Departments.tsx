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
    <div className="pt-20 sm:pt-24 pb-20 bg-hospital-soft min-h-screen">
      {/* Slim Page Title & Search Bar */}
      <section className="py-4 sm:py-5 bg-white/90 border-b border-hospital-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-hospital-navy">
              Our Departments
            </h1>
            <div className="relative w-full md:w-80 lg:w-96 shrink-0">
              <Search className="w-4 h-4 text-hospital-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search speciality (e.g. Orthopaedics, Trauma)..."
                aria-label="Search medical departments"
                className="w-full pl-10 pr-4 py-2.5 rounded-full border border-hospital-border bg-hospital-soft text-xs sm:text-sm text-hospital-navy focus:outline-none focus:ring-2 focus:ring-hospital-accent focus:bg-white transition-colors"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Departments Grid — immediately visible */}
      <section className="py-8 sm:py-10 relative overflow-hidden">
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
