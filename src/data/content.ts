import { SITE_CONFIG } from '../config/siteConfig';

export interface FaqItem {
  id: string;
  category: 'permits' | 'vehicles' | 'visit';
  categoryLabel: string;
  question: string;
  answer: string;
  officialLinkLabel?: string;
  officialLinkHref?: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'gypsy-vs-canter',
    category: 'vehicles',
    categoryLabel: 'Vehicles & Shifts',
    question: 'What is the difference between a Gypsy and a Canter?',
    answer:
      'Both are open safari vehicles authorized by the Rajasthan Forest Department. The official FMDSS portal lists Gypsy capacity up to 6 visitors and Canter capacity up to 20 visitors. Exact fees, shifts, and allocation rules are controlled by the Forest Department.',
    officialLinkLabel: 'Check FMDSS permit availability',
    officialLinkHref: SITE_CONFIG.officialLinks.fmdssInventoryReport,
  },
  {
    id: 'official-permit-process',
    category: 'permits',
    categoryLabel: 'Permits & Official Portal',
    question: 'Is a WhatsApp booking request a confirmed government safari permit?',
    answer:
      'No. Sending a request on WhatsApp starts independent booking assistance only and is not a confirmed permit or proof of payment. Official wildlife permits are issued solely through the Rajasthan Forest Department FMDSS portal (selecting "Ranthambhore National park - Sawai Madhopur"). We mark a booking "Permit confirmed" only after the real permit is issued.',
    officialLinkLabel: 'Open Rajasthan Forest Department FMDSS portal',
    officialLinkHref: SITE_CONFIG.officialLinks.fmdssPermitPortal,
  },
  {
    id: 'visitor-id',
    category: 'permits',
    categoryLabel: 'Permits & Official Portal',
    question: 'What visitor identification is required, and what should I avoid sharing online?',
    answer:
      'Carry the valid original identification required by your official permit at park entry and confirm exact accepted ID documents on the official FMDSS portal. Never send Aadhaar or passport numbers, ID scans, payment card details, passwords, or Rajasthan SSO credentials through this website or WhatsApp.',
    officialLinkLabel: 'Verify rules on Rajasthan SSO / FMDSS',
    officialLinkHref: SITE_CONFIG.officialLinks.rajasthanSso,
  },
  {
    id: 'zones-and-season',
    category: 'visit',
    categoryLabel: 'Visit & Wildlife',
    question: 'When is Ranthambore open and can I choose a specific zone?',
    answer:
      'Rajasthan Tourism publishes the season as October through June, and lists Ranthambore as 14 km from Sawai Madhopur. However, actual opening dates, shift timings, and zone allotment are controlled by the Forest Department and can change. Check live FMDSS availability before noting a zone preference.',
    officialLinkLabel: 'View live FMDSS permit availability',
    officialLinkHref: SITE_CONFIG.officialLinks.fmdssInventoryReport,
  },
  {
    id: 'cancellations-refunds',
    category: 'permits',
    categoryLabel: 'Permits & Official Portal',
    question: 'What are the cancellation and refund rules?',
    answer:
      'Official permit cancellations, modifications, and refund policies are governed strictly by the Rajasthan Forest Department on FMDSS. Any independent booking-assistance service charge is disclosed upfront before confirmation.',
    officialLinkLabel: 'Review rules on the FMDSS portal',
    officialLinkHref: SITE_CONFIG.officialLinks.fmdssPermitPortal,
  },
  {
    id: 'wildlife-sightings',
    category: 'visit',
    categoryLabel: 'Visit & Wildlife',
    question: 'Are tiger sightings guaranteed on a safari?',
    answer:
      'No. Ranthambore National Park is a free-roaming wild reserve. Sightings of tigers, leopards, sloth bears, deer, crocodiles, and birds are possible, never guaranteed.',
  },
];

export type PolicyKey = 'about' | 'privacy' | 'terms' | 'cancellation';
