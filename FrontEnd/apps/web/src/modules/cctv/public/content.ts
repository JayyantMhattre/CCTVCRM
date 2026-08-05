/**
 * Public website copy — Aarvii brand on SafeCam (HTML Codex) theme layout.
 */

export const PUBLIC_BRAND = {
  name: 'AARVII',
  nameAccent: 'VII',
  legalName: 'Aarvii Enterprises',
  tagline: 'Secure Your World with AARVII — professional CCTV security solutions, installation, and maintenance.',
  phone: '+91 84250 90217',
  /** Primary contact email shown in UI. */
  email: 'aarvienterprises@outlook.com',
  /** Additional contact emails. */
  emails: ['aarvienterprises@outlook.com', 'gavatesuvarna04@gmail.com'] as const,
  website: 'aarvii.in',
  websiteUrl: 'https://aarvii.in',
  address: 'B702, SM Vision, Plot no 166, Sector 9, Ulwe, Raigad 410206',
} as const;

export const PUBLIC_HERO_SLIDES = [
  {
    image: '/theme/img/carousel-1.jpg',
    eyebrow: 'Best Security Services',
    title: 'Safe & Secure Solutions For Your Business',
  },
  {
    image: '/theme/img/carousel-2.jpg',
    eyebrow: 'Professional CCTV',
    title: 'Installation, AMC & 24/7 Support',
  },
  {
    image: '/theme/img/carousel-3.jpg',
    eyebrow: 'Trusted Partner',
    title: 'Reliable Surveillance You Can Depend On',
  },
] as const;

export const PUBLIC_STATS = [
  { value: '500+', label: 'Installations' },
  { value: '24/7', label: 'Support' },
  { value: '5+', label: 'Years experience' },
  { value: '100%', label: 'Customer satisfaction' },
] as const;

export const PUBLIC_WHY_CHOOSE = [
  {
    title: 'Expert installation',
    description: 'Professional technicians ensure optimal camera placement and system configuration for AHD and IP systems.',
  },
  {
    title: 'Quick response',
    description: 'Fast emergency response and unlimited service calls for AMC plans.',
  },
  {
    title: 'Advanced technology',
    description: 'Latest AHD and IP camera technology for crystal-clear surveillance.',
  },
] as const;

export const PUBLIC_SERVICES = [
  {
    title: 'CCTV Installation',
    subtitle: 'Installation',
    icon: 'flaticon-cctv',
    description: 'Professional installation of AHD and IP cameras with optimal positioning for maximum coverage.',
  },
  {
    title: 'AMC Services',
    subtitle: 'Maintenance',
    icon: 'flaticon-camera',
    description: 'Comprehensive annual maintenance contracts with flexible plans and 24/7 support.',
  },
  {
    title: '24/7 Support',
    subtitle: 'Support',
    icon: 'flaticon-surveillance',
    description: 'Round-the-clock technical support and emergency response for registered customers.',
  },
  {
    title: 'System Upgrades',
    subtitle: 'Upgrades',
    icon: 'flaticon-setup',
    description: 'Camera additions, storage upgrades, and network hardening for growing sites.',
  },
] as const;

export const PUBLIC_AMC_PLANS = [
  {
    code: 'BASIC',
    name: 'Basic AMC',
    visits: '2 visits / year',
    highlights: ['Scheduled preventive visits', 'Remote support', 'Standard SLA'],
  },
  {
    code: 'STANDARD',
    name: 'Standard AMC',
    visits: '4 visits / year',
    highlights: ['Quarterly preventive visits', 'Priority support', 'Health report after each visit'],
  },
  {
    code: 'PREMIUM',
    name: 'Premium AMC',
    visits: '6 visits / year',
    highlights: ['Bi-monthly visits', 'Critical SLA', 'Dedicated account coordinator'],
  },
] as const;

export const PUBLIC_TESTIMONIALS = [
  {
    quote: 'Aarvii keeps our warehouse cameras online year-round. Their AMC visits are always on schedule.',
    author: 'Operations Manager',
    company: 'Logistics client, Pune',
    image: '/theme/img/testimonial-1.jpg',
  },
  {
    quote: 'Responsive team — from installation to ticket resolution, we have full visibility through the portal.',
    author: 'IT Head',
    company: 'Manufacturing client',
    image: '/theme/img/testimonial-2.jpg',
  },
  {
    quote: 'Professional engineers and clear service reports after every visit. Highly recommended.',
    author: 'Facility Admin',
    company: 'Retail chain',
    image: '/theme/img/testimonial-3.jpg',
  },
] as const;

export const PUBLIC_GALLERY = [
  { caption: 'Multi-camera NVR deployment', category: 'Installation', image: '/theme/img/carousel-1.jpg' },
  { caption: 'Preventive maintenance visit', category: 'AMC', image: '/theme/img/about.jpg' },
  { caption: 'Retail store coverage layout', category: 'Design', image: '/theme/img/carousel-2.jpg' },
  { caption: 'Warehouse perimeter monitoring', category: 'Installation', image: '/theme/img/carousel-3.jpg' },
  { caption: 'Control room setup', category: 'Installation', image: '/theme/img/blog-1.jpg' },
  { caption: 'Engineer on-site service', category: 'AMC', image: '/theme/img/blog-2.jpg' },
] as const;
