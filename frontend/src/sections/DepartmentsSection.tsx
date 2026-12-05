import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ArrowRight, Stethoscope } from 'lucide-react';
import { DEPARTMENTS } from '../config/hospitalData';
import { ResponsiveImage } from '../components/ResponsiveImage';
import { MedicalSectionBackground } from '../components/MedicalSectionBackground';

export const DepartmentsSection: React.FC = () => {
  return (
    <section id="departments-section" className="py-12 sm:py-16 lg:py-20 relative overflow-hidden border-t border-hospital-border scroll-mt-20">
      <MedicalSectionBackground variant="crosses" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-14 sm:mb-18">
          <p className="text-xs uppercase tracking-widest text-hospital-accent font-semibold mb-3">
            Clinical Disciplines
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-hospital-navy">
            Expertise across every speciality.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-hospital-slate leading-relaxed">
            Coordinated medical and surgical divisions providing continuous, precision healthcare under one roof in Satara.
          </p>
        </div>

        {/* Departments Editorial Grid with Direct Visible Images */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {DEPARTMENTS.map((dept, index) => (
            <motion.div
              key={dept.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: (index % 3) * 0.08 }}
            >
              <Link
                to={`/departments/${dept.id}`}
                className="group healthcare-card rounded-2xl overflow-hidden hover:border-sky-300/80 hover:shadow-premium transition-all duration-300 flex flex-col h-full"
              >
                {/* Directly Visible Department Photo (or consistent neutral healthcare placeholder) */}
                <div className="relative aspect-[16/10] w-full bg-hospital-soft overflow-hidden border-b border-hospital-border/70">
                  {dept.image ? (
                    <ResponsiveImage
                      src={dept.image}
                      alt={dept.imageAlt || `${dept.name} at Mahajan Multispecialist Hospital Satara`}
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#F7F9FC] via-[#EDF6FD] to-[#DCEFFA] p-5 flex flex-col justify-between">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-widest text-hospital-accent font-semibold bg-white/80 px-2.5 py-1 rounded-full border border-sky-200/70">
                          Clinical Speciality
                        </span>
                        <Stethoscope className="w-5 h-5 text-hospital-accent/80" />
                      </div>
                      <p className="text-sm font-semibold text-hospital-navy/80">
                        Specialized Medical Care
                      </p>
                    </div>
                  )}
                </div>

                {/* Card Content */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-hospital-navy tracking-tight group-hover:text-hospital-accent transition-colors leading-snug">
                          {dept.name}
                        </h3>
                        <p className="text-[11px] uppercase tracking-wider text-hospital-muted font-medium mt-1">
                          {dept.tagline}
                        </p>
                      </div>
                      <span
                        aria-hidden="true"
                        className="p-1.5 rounded-full bg-hospital-soft text-hospital-muted group-hover:bg-hospital-navy group-hover:text-white transition-all shrink-0 mt-0.5"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>

                    <p className="mt-3 text-xs sm:text-sm text-hospital-slate line-clamp-2 leading-relaxed">
                      {dept.description}
                    </p>
                  </div>

                  {/* Secondary Navigation Indicator */}
                  <div className="mt-5 pt-4 border-t border-hospital-border/70">
                    <span className="text-[11px] font-semibold text-hospital-navy inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      View clinical scope &amp; details <ArrowRight className="w-3 h-3 text-hospital-accent" />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        {/* Dedicated Page & Booking CTAs */}
        <div className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/departments"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-hospital-navy text-white text-xs uppercase tracking-wider font-semibold hover:bg-hospital-accent-dark transition-all shadow-subtle"
          >
            <span>Explore Departments</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/contact#appointment-enquiry"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#4C2A75] hover:bg-[#3D1F5F] text-white text-xs uppercase tracking-wider font-semibold transition-all shadow-subtle"
          >
            <span>Book an Appointment</span>
          </Link>
        </div>
      </div>
    </section>
  );
};
