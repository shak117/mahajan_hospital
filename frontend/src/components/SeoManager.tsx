import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { DEPARTMENTS } from '../config/hospitalData';

const CANONICAL_ORIGIN = 'https://www.mahajanhealthcare.com';

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Mahajan Multispecialist Hospital | Satara — Advancing Healthcare, Building Trust',
    description:
      'Mahajan Multispecialist Hospital in Satara, Maharashtra offers multidisciplinary healthcare, robotic joint surgery, 24/7 trauma & emergency, ultramodern ICU, and compassionate care.',
  },
  '/about': {
    title: 'About Us | Mahajan Multispecialist Hospital, Satara',
    description:
      'Learn about Mahajan Multispecialist Hospital at Powai Naka, Satara — robotic surgical capabilities, 24/7 trauma casualty, and compassionate patient-first care.',
  },
  '/departments': {
    title: 'Our Departments | Mahajan Multispecialist Hospital, Satara',
    description:
      'Explore specialized clinical, surgical, and diagnostic departments including Trauma & Emergency and Orthopaedics & Robotic Joint Replacement in Satara.',
  },
  '/facilities': {
    title: 'Hospital Facilities & Services | Mahajan Multispecialist Hospital, Satara',
    description:
      'Explore ultramodern ICU, Modular Laminar Air Flow OT, Joint Replacement Robot, 24/7 Pharmacy, Pathology Lab, Digital X-ray, and patient rooms in Satara.',
  },
  '/directors': {
    title: 'Our Directors | Mahajan Multispecialist Hospital, Satara',
    description:
      'Meet Managing Director Dr. Abhishek Suresh Mahajan and Dr. Mugdha Abhishek Mahajan at Mahajan Multispecialist Hospital, Satara.',
  },
  '/contact': {
    title: 'Contact & Appointment Enquiry | Mahajan Multispecialist Hospital, Satara',
    description:
      'Contact Mahajan Multispecialist Hospital, Powai Naka, Satara via WhatsApp (+91 9075023025) or 24/7 Emergency Casualty (02162 232299).',
  },
};

export const SeoManager: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
    const deptMatch = cleanPath.startsWith('/departments/')
      ? DEPARTMENTS.find((d) => `/departments/${d.id}` === cleanPath)
      : undefined;

    const meta = deptMatch
      ? {
          title: `${deptMatch.name} | Mahajan Multispecialist Hospital, Satara`,
          description: deptMatch.description,
        }
      : ROUTE_META[cleanPath] || ROUTE_META['/'];

    document.title = meta.title;

    const canonicalUrl = `${CANONICAL_ORIGIN}${cleanPath}`;
    const canonicalEl = document.querySelector('link[rel="canonical"]');
    if (canonicalEl) {
      canonicalEl.setAttribute('href', canonicalUrl);
    }

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', meta.description);
    }

    const ogUrlEl = document.querySelector('meta[property="og:url"]');
    if (ogUrlEl) {
      ogUrlEl.setAttribute('content', canonicalUrl);
    }
  }, [pathname]);

  return null;
};
