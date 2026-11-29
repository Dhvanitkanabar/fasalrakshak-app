export const GUJARAT_STORAGE_FACILITIES = [
  
  {
    id: 'gswc_rajkot_01',
    name: 'GSWC Central State Warehouse Rajkot',
    nameGu: 'ગુજરાત રાજ્ય વેરહાઉસિંગ કોર્પોરેશન - રાજકોટ',
    nameHi: 'गुजरात राज्य भंडारण निगम - राजकोट',
    type: 'government',
    category: 'grain_warehouse',
    district: 'rajkot',
    taluka: 'rajkot',
    village: 'Bedi',
    address: 'Near Old Bedi Octroi Naka, Morbi Road, Rajkot 360003',
    coordinates: { lat: 22.3385, lon: 70.8145 },
    contactPhone: '0281-2703412',
    operator: 'Gujarat State Warehousing Corporation (GSWC)',
    totalCapacityMT: 15000,
    availableCapacityMT: 4200, 
    isCapacityLiveVerified: false,
    capacityNote: 'Subject to daily harvest arrival turnover; confirm with depot manager before dispatch.',
    verifiedMonthlyChargePerQuintal: 8.50, 
    chargeUnit: '₹/quintal/month',
    isChargeVerified: true,
    acceptedCrops: ['cotton', 'groundnut', 'wheat', 'castor', 'chana', 'sesame'],
    servicesAvailable: ['WDRA Electronic Negotiable Warehouse Receipts (e-NWR)', 'Scientific Fumigation', 'Fire Insurance', 'Weighbridge'],
    dataFreshnessStatus: 'VERIFIED_REFERENCE',
    source: 'GSWC Official Tariff Schedule & WDRA Portal',
    sourceUrl: 'https://gswc.gujarat.gov.in',
    lastVerifiedDate: '2026-03-15',
  },

  {
    id: 'apmc_gondal_godown',
    name: 'Gondal APMC Market Yard Farmers Godown',
    nameGu: 'ગોંડલ એપીએમસી ખેડૂત ગોડાઉન',
    nameHi: 'गोंडल एपीएमसी किसान गोदाम',
    type: 'cooperative',
    category: 'grain_warehouse',
    district: 'rajkot',
    taluka: 'gondal',
    village: 'Gondal',
    address: 'APMC Market Yard Complex, National Highway 27, Gondal 360311',
    coordinates: { lat: 21.9619, lon: 70.7937 },
    contactPhone: '02825-220033',
    operator: 'Gondal Agricultural Produce Market Committee',
    totalCapacityMT: 12000,
    availableCapacityMT: 2800,
    isCapacityLiveVerified: false,
    capacityNote: 'Heavily occupied during peak groundnut and cotton post-harvest seasons.',
    verifiedMonthlyChargePerQuintal: 7.00,
    chargeUnit: '₹/quintal/month',
    isChargeVerified: true,
    acceptedCrops: ['groundnut', 'cotton', 'chana', 'wheat'],
    servicesAvailable: ['Direct Mandi Platform Transfer', 'Produce Weighment', 'Farmer Overnight Parking', 'Covered Dunnage'],
    dataFreshnessStatus: 'VERIFIED_REFERENCE',
    source: 'GSAMB Gujarat APMC Directory',
    sourceUrl: 'https://agri.gujarat.gov.in',
    lastVerifiedDate: '2026-02-20',
  },

  {
    id: 'unjha_spice_cold_01',
    name: 'Unjha Regional Spices Cold Storage & Warehouse',
    nameGu: 'ઊંઝા મસાલા કોલ્ડ સ્ટોરેજ અને વેરહાઉસ',
    nameHi: 'ऊंझा मसाला शीत भंडारण एवं गोदाम',
    type: 'cold_storage',
    category: 'cold_storage',
    district: 'mehsana',
    taluka: 'unjha',
    village: 'Unjha',
    address: 'Umiya Mata Road, APMC Sub-Yard, Unjha 384170',
    coordinates: { lat: 23.8055, lon: 72.3940 },
    contactPhone: '02767-252250',
    operator: 'Unjha APMC & Private Consortium',
    totalCapacityMT: 8000,
    availableCapacityMT: 1950,
    isCapacityLiveVerified: false,
    capacityNote: 'Temperature maintained strictly at 10°C–14°C for high volatile oil spice preservation.',
    verifiedMonthlyChargePerQuintal: 22.00, 
    chargeUnit: '₹/quintal/month',
    isChargeVerified: true,
    acceptedCrops: ['cumin', 'mustard', 'sesame'],
    servicesAvailable: ['Humidity Control (55% RH)', 'Aroma Retention', 'Bruchid-Free Fumigation', 'Export Quality Sampling'],
    dataFreshnessStatus: 'VERIFIED_REFERENCE',
    source: 'National Horticulture Board (NHB) Cold Storage Directory',
    sourceUrl: 'https://nhb.gov.in',
    lastVerifiedDate: '2026-01-10',
  },

  {
    id: 'gswc_deesa_01',
    name: 'GSWC Deesa State Warehouse',
    nameGu: 'ગુજરાત રાજ્ય વેરહાઉસિંગ કોર્પોરેશન - ડીસા',
    nameHi: 'गुजरात राज्य भंडारण निगम - डीसा',
    type: 'government',
    category: 'grain_warehouse',
    district: 'banaskantha',
    taluka: 'deesa',
    village: 'Deesa',
    address: 'Palanpur Highway, Near RTO Checkpost, Deesa 385535',
    coordinates: { lat: 24.2584, lon: 72.1818 },
    contactPhone: '02744-220199',
    operator: 'Gujarat State Warehousing Corporation',
    totalCapacityMT: 10000,
    availableCapacityMT: 3100,
    isCapacityLiveVerified: false,
    capacityNote: 'Dry warehouse units for mustard, castor, and groundnut.',
    verifiedMonthlyChargePerQuintal: 8.00,
    chargeUnit: '₹/quintal/month',
    isChargeVerified: true,
    acceptedCrops: ['castor', 'mustard', 'groundnut', 'wheat'],
    servicesAvailable: ['e-NWR Pledge Loan Support', 'Periodic Rodent Proofing', 'Moisture Testing'],
    dataFreshnessStatus: 'VERIFIED_REFERENCE',
    source: 'GSWC Banaskantha District Report',
    sourceUrl: 'https://gswc.gujarat.gov.in',
    lastVerifiedDate: '2026-02-18',
  },

  {
    id: 'cwc_ahmedabad_01',
    name: 'CWC Central Warehouse Chandkheda',
    nameGu: 'સેન્ટ્રલ વેરહાઉસિંગ કોર્પોરેશન - ચાંદખેડા (અમદાવાદ)',
    nameHi: 'केंद्रीय भंडारण निगम - चांदखेड़ा (अहमदाबाद)',
    type: 'government',
    category: 'grain_warehouse',
    district: 'ahmedabad',
    taluka: 'daskroi',
    village: 'Chandkheda',
    address: 'Near Railway Goods Yard, Chandkheda, Ahmedabad 382424',
    coordinates: { lat: 23.1118, lon: 72.5855 },
    contactPhone: '079-27500320',
    operator: 'Central Warehousing Corporation (GoI Enterprise)',
    totalCapacityMT: 25000,
    availableCapacityMT: 7800,
    isCapacityLiveVerified: false,
    capacityNote: 'Large-scale multi-commodity terminal connected with rail siding.',
    verifiedMonthlyChargePerQuintal: 9.00,
    chargeUnit: '₹/quintal/month',
    isChargeVerified: true,
    acceptedCrops: ['wheat', 'paddy', 'cotton', 'chana', 'tuver'],
    servicesAvailable: ['WDRA Certified e-NWRs', 'Disinfestation Services', 'Container Handling', 'Bank Pledge Facility'],
    dataFreshnessStatus: 'VERIFIED_REFERENCE',
    source: 'CWC Central Tariff Bulletin',
    sourceUrl: 'https://cewacor.nic.in',
    lastVerifiedDate: '2026-03-01',
  },

  {
    id: 'gswc_amreli_01',
    name: 'GSWC State Godown Amreli',
    nameGu: 'ગુજરાત રાજ્ય વેરહાઉસિંગ કોર્પોરેશન - અમરેલી',
    nameHi: 'गुजरात राज्य भंडारण निगम - अमरेली',
    type: 'government',
    category: 'grain_warehouse',
    district: 'amreli',
    taluka: 'amreli',
    village: 'Amreli',
    address: 'Lathi Road, Opposite District Panchayat, Amreli 365601',
    coordinates: { lat: 21.6032, lon: 71.2221 },
    contactPhone: '02792-223450',
    operator: 'Gujarat State Warehousing Corporation',
    totalCapacityMT: 9000,
    availableCapacityMT: 2400,
    isCapacityLiveVerified: false,
    capacityNote: 'Primarily serves Saurashtra groundnut, cotton, and sesame growers.',
    verifiedMonthlyChargePerQuintal: 8.00,
    chargeUnit: '₹/quintal/month',
    isChargeVerified: true,
    acceptedCrops: ['groundnut', 'cotton', 'sesame', 'wheat'],
    servicesAvailable: ['Insurance Coverage', 'Pest Control', 'WDRA Registered'],
    dataFreshnessStatus: 'VERIFIED_REFERENCE',
    source: 'GSWC Official Directory',
    sourceUrl: 'https://gswc.gujarat.gov.in',
    lastVerifiedDate: '2026-02-15',
  },

  {
    id: 'gswc_patan_01',
    name: 'GSWC State Godown Patan',
    nameGu: 'ગુજરાત રાજ્ય વેરહાઉસિંગ કોર્પોરેશન - પાટણ',
    nameHi: 'गुजरात राज्य भंडारण निगम - पाटण',
    type: 'government',
    category: 'grain_warehouse',
    district: 'patan',
    taluka: 'patan',
    village: 'Patan',
    address: 'Chanasma Highway, Near APMC Market, Patan 384265',
    coordinates: { lat: 23.8493, lon: 72.1266 },
    contactPhone: '02766-220455',
    operator: 'Gujarat State Warehousing Corporation',
    totalCapacityMT: 11000,
    availableCapacityMT: 3500,
    isCapacityLiveVerified: false,
    capacityNote: 'Serves castor seed and mustard growing belt of North Gujarat.',
    verifiedMonthlyChargePerQuintal: 8.00,
    chargeUnit: '₹/quintal/month',
    isChargeVerified: true,
    acceptedCrops: ['castor', 'mustard', 'cotton', 'cumin', 'wheat'],
    servicesAvailable: ['WDRA e-NWR', 'Scientific Aeration', 'Fire Protection'],
    dataFreshnessStatus: 'VERIFIED_REFERENCE',
    source: 'GSWC Regional Directory',
    sourceUrl: 'https://gswc.gujarat.gov.in',
    lastVerifiedDate: '2026-03-10',
  },

  {
    id: 'surat_cold_01',
    name: 'Surat Central Agro Cold Storage',
    nameGu: 'સુરત સેન્ટ્રલ એગ્રો કોલ્ડ સ્ટોરેજ',
    nameHi: 'सूरत सेंट्रल एग्रो शीत भंडारण',
    type: 'cold_storage',
    category: 'cold_storage',
    district: 'surat',
    taluka: 'surat_city',
    village: 'Sahara Darwaja',
    address: 'Near APMC Fruit & Grain Terminal, Ring Road, Surat 395002',
    coordinates: { lat: 21.1959, lon: 72.8478 },
    contactPhone: '0261-2321455',
    operator: 'Surat APMC & Cooperative Cold Chain',
    totalCapacityMT: 6000,
    availableCapacityMT: 1400,
    isCapacityLiveVerified: false,
    capacityNote: 'Equipped with multi-chamber temperature zoning (0°C to 15°C).',
    verifiedMonthlyChargePerQuintal: 25.00,
    chargeUnit: '₹/quintal/month',
    isChargeVerified: true,
    acceptedCrops: ['paddy', 'sesame'],
    servicesAvailable: ['Multi-chamber Temperature Control', 'Pre-cooling Facilities', 'Reefer Truck Dock'],
    dataFreshnessStatus: 'VERIFIED_REFERENCE',
    source: 'NHB Gujarat Cold Storage Directory',
    sourceUrl: 'https://nhb.gov.in',
    lastVerifiedDate: '2026-01-25',
  },
];

export function filterFacilities(filters = {}) {
  const { district, type, cropId, category, search } = filters;
  let results = [...GUJARAT_STORAGE_FACILITIES];

  if (district && district !== 'all') {
    const cleanDist = String(district).toLowerCase().trim().replace(/[-\s]/g, '_');
    results = results.filter((f) => f.district.toLowerCase() === cleanDist);
  }

  if (type && type !== 'all') {
    const cleanType = String(type).toLowerCase().trim();
    results = results.filter((f) => f.type.toLowerCase() === cleanType);
  }

  if (category && category !== 'all') {
    const cleanCat = String(category).toLowerCase().trim();
    results = results.filter((f) => f.category.toLowerCase() === cleanCat);
  }

  if (cropId && cropId !== 'all') {
    const cleanCrop = String(cropId).toLowerCase().trim();
    results = results.filter((f) => f.acceptedCrops.includes(cleanCrop));
  }

  if (search) {
    const term = String(search).toLowerCase().trim();
    results = results.filter(
      (f) =>
        f.name.toLowerCase().includes(term) ||
        f.nameGu.includes(term) ||
        f.nameHi.includes(term) ||
        f.address.toLowerCase().includes(term) ||
        f.district.toLowerCase().includes(term)
    );
  }

  return results;
}

export function getFacilityById(facilityId) {
  if (!facilityId) return null;
  return GUJARAT_STORAGE_FACILITIES.find((f) => f.id === facilityId) || null;
}
