/**
 * SITE CONFIGURATION — THE BOOKING RANTHAMBORE
 *
 * Site owners: Replace all [PLACEHOLDER] contact values and integration flags below
 * once your genuine business details, email delivery, or authorized backend endpoints
 * have been configured and tested.
 */

export const SITE_CONFIG = {
  brandName: 'THE BOOKING RANTHAMBORE',
  independenceNotice:
    'Independent booking assistance. Safari permits, availability and final rules are governed by the Rajasthan Forest Department.',

  /**
   * Verified official Government of Rajasthan links
   */
  officialLinks: {
    rajasthanTourism: 'https://www.tourism.rajasthan.gov.in/ranthambore.html',
    fmdssPermitPortal:
      'https://fmdss.forest.rajasthan.gov.in/MiddleWare/SubModuleFMDSS1?linkparam=YdgSMPLU6mrPPz6aVjWElAjRGk9WE1sdwTdQCGGBVRxaZOjYqEOdEQ==',
    rajasthanSso: 'https://sso.rajasthan.gov.in/signin?ru=fmdss',
    fmdssInventoryReport: 'https://fmdss.forest.rajasthan.gov.in/home/InventoryReport',
  },

  /**
   * Verified destination facts (Rajasthan Tourism & Rajasthan Forest Department FMDSS)
   */
  verifiedFacts: {
    fmdssParkLabel: 'Ranthambhore National park - Sawai Madhopur',
    distanceFromSawaiMadhopurKm: 14,
    publishedSeason: 'October through June',
    gypsyMaxCapacity: 6,
    canterMaxCapacity: 20,
  },

  /**
   * CONFIGURABLE OWNER PLACEHOLDERS
   * Do not leave these placeholders live in production — replace with verified details.
   */
  contactPlaceholders: {
    isConfigured: false,
    phoneDisplay: '[SITE OWNER: Replace with verified phone number]',
    whatsappDisplay: '[SITE OWNER: Replace with verified WhatsApp number]',
    /**
     * SITE OWNER: Replace '91XXXXXXXXXX' with your real WhatsApp Business number
     * in international format without a plus (+) sign or spaces (e.g., '919829012345').
     * Leaving '91XXXXXXXXXX' or any non-numeric placeholder safely disables wa.me links
     * and shows a clear setup message instead of a broken link.
     */
    whatsappBusinessNumber: '91XXXXXXXXXX',
    emailDisplay: '[SITE OWNER: Replace with verified enquiry email]',
    privacyDeletionEmail: '[SITE OWNER: Replace with privacy / deletion contact email]',
    responseHours: '[SITE OWNER: Replace with operating hours, e.g., IST business hours]',
    registeredEntityNote:
      '[SITE OWNER: Insert your registered business name and local office address in Sawai Madhopur / Rajasthan]',
  },

  /**
   * INTEGRATION STATUS FLAGS
   * Keep these false until real server-side APIs/webhooks are implemented and tested.
   */
  integrations: {
    livePermitApiConfigured: false,
    emailDeliveryConfigured: false,
    whatsappApiConfigured: false,
    paymentGatewayConfigured: false,
    spamProtectionProviderConfigured: false,
    enquiryEndpointUrl: '', // e.g., '/api/safari-enquiry' once backend is wired
  },

  /**
   * Generated local editorial photography assets
   */
  images: {
    heroTiger: {
      src: '/src/assets/images/hero_ranthambore_tiger_1796838751817.jpg',
      alt: 'Wild Royal Bengal tiger walking calmly across a sunlit dry-deciduous forest trail in Ranthambore at early morning',
      caption: 'Dry-deciduous trails at first light. All wildlife sightings in Ranthambore are wild and never guaranteed.',
    },
    padamLake: {
      src: '/src/assets/images/ranthambore_padam_lake_1796838754323.jpg',
      alt: 'Misty jungle lake at sunrise surrounded by dry-deciduous hills and an ancient sandstone pavilion ruin in Ranthambore',
      caption: 'Lakes, hill reflections, and weathered heritage pavilions across the reserve landscape.',
    },
    fortRuins: {
      src: '/src/assets/images/ranthambore_fort_ruins_1796838753519.jpg',
      alt: 'Historic weathered sandstone fort ramparts overlooking an expansive dry-deciduous forest canopy in Ranthambore',
      caption: 'Historic sandstone ramparts overlooking the reserve canopy near Sawai Madhopur.',
    },
    safariGypsy: {
      src: '/src/assets/images/ranthambore_safari_gypsy_1796838754813.jpg',
      alt: 'Open-top olive safari vehicle moving quietly along a red-earth woodland track in warm afternoon light',
      caption: 'Open safari vehicles follow designated forest tracks governed by Rajasthan Forest Department guidelines.',
    },
    woodlandWildlife: {
      src: '/src/assets/images/ranthambore_birdlife_wetland_1796838756889.jpg',
      alt: 'Spotted chital deer grazing beside a calm forest waterhole under dappled morning light in Ranthambore woodland',
      caption: 'Spotted deer, diverse woodland birds, and tranquil waterholes across the dry-deciduous habitat.',
    },
  },
} as const;
