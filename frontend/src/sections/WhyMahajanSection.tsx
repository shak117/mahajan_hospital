import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Users, HeartHandshake, Scale, ShieldAlert } from 'lucide-react';
import { WHY_MAHAJAN_POINTS } from '../config/hospitalData';
import { MedicalSectionBackground } from '../components/MedicalSectionBackground';

export const WhyMahajanSection: React.FC = () => {
  const icons = [Cpu, Users, HeartHandshake, Scale, ShieldAlert];

  return (
    <section className="py-12 sm:py-16 lg:py-20 border-t border-hospital-border relative overflow-hidden">
      <MedicalSectionBackground variant="ice" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mb-10 sm:mb-12">
          <p className="text-xs uppercase tracking-widest text-hospital-accent font-semibold mb-3">
            Why Choose Mahajan Hospital
          </p>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-hospital-navy">
            Technology meets the human touch.
          </h2>
          <p className="mt-4 text-base sm:text-lg text-hospital-slate leading-relaxed">
            Healthcare built on clinical rigor, sophisticated surgical infrastructure, and an empathetic doctor-patient relationship.
          </p>
        </div>

        {/* 5 Points Minimalist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {WHY_MAHAJAN_POINTS.map((point, index) => {
            const Icon = icons[index % icons.length];
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-8 rounded-2xl healthcare-card hover:border-sky-300/80 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-hospital-navy flex items-center justify-center text-sky-300 mb-6 shadow-subtle">
                    <Icon className="w-6 h-6" />
                  </div>

                  <h3 className="text-xl font-bold text-hospital-navy tracking-tight mb-3">
                    {point.title}
                  </h3>

                  <p className="text-sm text-hospital-slate leading-relaxed">
                    {point.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
