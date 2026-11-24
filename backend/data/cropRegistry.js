export const CROP_REGISTRY = [
  {
    id: 'cotton',
    name: 'Cotton',
    nameGu: 'કપાસ',
    nameHi: 'कपास',
    scientificName: 'Gossypium hirsutum / Gossypium herbaceum',
    aliases: ['bt cotton', 'kapas', 'કપાસ', 'कपास'],
    category: 'fiber',
    season: 'kharif',
    totalDurationDays: 180,
    varieties: [
      { name: 'G.Cot.Hy-8', type: 'Hybrid', developedBy: 'Main Cotton Research Station, Surat (NAU)' },
      { name: 'G.Cot.Hy-10', type: 'Hybrid', developedBy: 'Main Cotton Research Station, Surat (NAU)' },
      { name: 'G.Cot-16', type: 'Desi Variety', developedBy: 'Cotton Research Station, Bharuch (AAU)' },
      { name: 'G.Cot-23', type: 'Herbaceum Variety', developedBy: 'Cotton Research Station, Viramgam (AAU)' },
      { name: 'BG-II Bt Cotton', type: 'Transgenic Hybrid', developedBy: 'Approved GEAC Commercial Hybrids for Central Zone' },
      { name: 'RCH-2 Bt', type: 'Transgenic Hybrid', developedBy: 'Rasi Seeds (Approved for Gujarat)' },
    ],
    sources: [
      { organization: 'ICAR - Central Institute for Cotton Research (CICR)', publication: 'Cotton Package of Practices for Gujarat', year: 2024, url: 'https://cicr.icar.gov.in' },
      { organization: 'Anand Agricultural University (AAU)', publication: 'Agromet Advisory Services & Crop Calendar', year: 2024, url: 'http://www.aau.in' },
      { organization: 'Junagadh Agricultural University (JAU)', publication: 'South Saurashtra Cotton Production Guide', year: 2024, url: 'http://www.jau.in' },
    ],
    stages: [
      { id: 'germination', name: 'Germination & Emergence', nameGu: 'ઉગાવો અને શરૂઆત', nameHi: 'अंकुरण एवं उद्भव', startDay: 0, endDay: 12, description: 'Cotyledons emerge above soil; sensitive to crusting and seed-borne damping off.' },
      { id: 'vegetative', name: 'Early Vegetative', nameGu: 'વાનસ્પતિક વૃદ્ધિ', nameHi: 'વાનસ્પતિક વૃદ્ધિ', startDay: 13, endDay: 35, description: 'True leaves develop, main stem elongation; critical window for sucking pest monitoring.' },
      { id: 'squaring', name: 'Square Formation', nameGu: 'ચાંપવા બેસવા', nameHi: 'फूल की कली (स्क्वायर) बनना', startDay: 36, endDay: 55, description: 'Floral buds (squares) develop; highly sensitive to moisture stress and early bollworm activity.' },
      { id: 'flowering_boll', name: 'Flowering & Boll Setting', nameGu: 'ફૂલ અને ઝીંડવા બેસવા', nameHi: 'फूल आना एवं गूलर बनना', startDay: 56, endDay: 105, description: 'Peak water and nutrient uptake; vulnerable to heavy rain shedding and boll rot.' },
      { id: 'boll_maturation', name: 'Boll Maturation & Bursting', nameGu: 'ઝીંડવા પાકવા અને ખૂલવા', nameHi: 'गूलर पकना एवं खिलना', startDay: 106, endDay: 150, description: 'Bolls mature and begin cracking open; dry weather required for clean lint quality.' },
      { id: 'harvest', name: 'Picking & Harvest', nameGu: 'કપાસ વીણણી', nameHi: 'कपास की चुनाई', startDay: 151, endDay: 180, description: 'Multi-pass picking of opened clean bolls in morning dry conditions.' },
    ],
  },
  {
    id: 'groundnut',
    name: 'Groundnut',
    nameGu: 'મગફળી',
    nameHi: 'मूंगफली',
    scientificName: 'Arachis hypogaea',
    aliases: ['peanut', 'magfali', 'મગફળી', 'मूंगफली'],
    category: 'oilseed',
    season: 'kharif',
    totalDurationDays: 125,
    varieties: [
      { name: 'GG-20', type: 'Semi-spreading', developedBy: 'Main Oilseeds Research Station, Junagadh (JAU)' },
      { name: 'GG-2', type: 'Bunch', developedBy: 'Main Oilseeds Research Station, Junagadh (JAU)' },
      { name: 'GG-7', type: 'Spanish Bunch', developedBy: 'Main Oilseeds Research Station, Junagadh (JAU)' },
      { name: 'GG-11', type: 'Spreading', developedBy: 'Main Oilseeds Research Station, Junagadh (JAU)' },
      { name: 'GJG-9', type: 'Bunch', developedBy: 'Junagadh Agricultural University (JAU)' },
      { name: 'GAUG-10', type: 'Virginia Bunch', developedBy: 'Anand Agricultural University (AAU)' },
      { name: 'TG-37A', type: 'Semi-dwarf Bunch', developedBy: 'BARC / Released for Saurashtra' },
      { name: 'Kadiri-6', type: 'Bunch Variety', developedBy: 'ARS Kadiri (Adopted in North Gujarat)' },
    ],
    sources: [
      { organization: 'ICAR - Directorate of Groundnut Research (ICAR-DGR)', publication: 'Good Agricultural Practices for Groundnut in Saurashtra', year: 2024, url: 'https://dgr.icar.gov.in' },
      { organization: 'Junagadh Agricultural University (JAU)', publication: 'Crop Calendar & Advisory Bulletin for Groundnut', year: 2024, url: 'http://www.jau.in' },
    ],
    stages: [
      { id: 'germination', name: 'Germination & Emergence', nameGu: 'બીજ ઉગાવો', nameHi: 'अंकुरण', startDay: 0, endDay: 8, description: 'Radicle and plumule emerge; susceptible to collar rot in waterlogged soils.' },
      { id: 'vegetative', name: 'Early Vegetative', nameGu: 'વાનસ્પતિક વિકાસ', nameHi: 'વાનસ્પતિક વિકાસ', startDay: 9, endDay: 25, description: 'Primary and secondary branch formation; rhizobium nodule initiation.' },
      { id: 'flowering_pegging', name: 'Flowering & Pegging', nameGu: 'ફૂલ આવવા અને સુયા બેસવા', nameHi: 'फूल आना एवं सूइयां बनना', startDay: 26, endDay: 50, description: 'Yellow flowers open; pegs penetrate soil. Critical soil moisture period: do NOT disturb soil.' },
      { id: 'pod_development', name: 'Pod Development', nameGu: 'ડોડવા બેસવા અને ભરાવા', nameHi: 'फलियां बनना एवं दाना भरना', startDay: 51, endDay: 80, description: 'Underground pods expand; calcium and gypsum absorption stage. Susceptible to Tikka leaf spot.' },
      { id: 'pod_maturation', name: 'Pod Maturation', nameGu: 'ડોડવા પાકવા', nameHi: 'फलियां पकना', startDay: 81, endDay: 110, description: 'Internal pericarp turns brown/black; kernels achieve full oil content.' },
      { id: 'harvest', name: 'Harvesting & Drying', nameGu: 'ઉપાડણી અને સૂકવણી', nameHi: 'खुदाई एवं सुखाना', startDay: 111, endDay: 125, description: 'Uprooting vines, sun drying pods to <8% moisture to prevent aflatoxin contamination.' },
    ],
  },
  {
    id: 'wheat',
    name: 'Wheat',
    nameGu: 'ઘઉં',
    nameHi: 'गेहूं',
    scientificName: 'Triticum aestivum / Triticum durum',
    aliases: ['gehun', 'ghau', 'ઘઉં', 'गेहूं'],
    category: 'cereal',
    season: 'rabi',
    totalDurationDays: 120,
    varieties: [
      { name: 'GW-496', type: 'Bread Wheat', developedBy: 'Wheat Research Station, Vijapur (SDAU)' },
      { name: 'Lok-1', type: 'Bread Wheat', developedBy: 'Commercial Selection (Cultivated widely in Gujarat)' },
      { name: 'GW-322', type: 'Bread Wheat', developedBy: 'Wheat Research Station, Vijapur (SDAU)' },
      { name: 'GW-366', type: 'Bread Wheat', developedBy: 'Wheat Research Station, Vijapur (SDAU)' },
      { name: 'GW-173', type: 'Late Sown Bread Wheat', developedBy: 'Wheat Research Station, Vijapur (SDAU)' },
      { name: 'GW-11', type: 'Durum Wheat', developedBy: 'Regional Research Station, Arnej (AAU)' },
      { name: 'HI-8759', type: 'Durum Wheat', developedBy: 'ICAR-IARI Regional Station, Indore (Central Zone)' },
    ],
    sources: [
      { organization: 'ICAR - Indian Institute of Wheat and Barley Research (ICAR-IIWBR)', publication: 'Wheat Production and Climate Risk Mitigation', year: 2024, url: 'https://iiwbr.icar.gov.in' },
      { organization: 'Anand Agricultural University (AAU)', publication: 'Package of Practices for Rabi Crops', year: 2024, url: 'http://www.aau.in' },
      { organization: 'Sardarkrushinagar Dantiwada Agricultural University (SDAU)', publication: 'Wheat Agronomy in North Gujarat', year: 2024, url: 'http://www.sdau.edu.in' },
    ],
    stages: [
      { id: 'cri', name: 'Crown Root Initiation (CRI)', nameGu: 'મૂળિયાં ફૂટવા (CRI)', nameHi: 'ताज जड़ दीक्षा (CRI)', startDay: 0, endDay: 22, description: 'Critical first irrigation stage (20–25 DAS); adventitious root system develops.' },
      { id: 'tillering', name: 'Tillering', nameGu: 'ફૂટ આવવી', nameHi: 'कल्ले फूटना', startDay: 23, endDay: 45, description: 'Side shoots form; nitrogen top-dressing required for vigorous shoot architecture.' },
      { id: 'jointing_booting', name: 'Jointing & Booting', nameGu: 'ગાંઠો બેસવી અને પોંગ અવસ્થા', nameHi: 'गांठ बनना एवं बूट अवस्था', startDay: 46, endDay: 65, description: 'Stem elongation and flag leaf emergence; head swells within sheath.' },
      { id: 'heading_flowering', name: 'Heading & Anthesis', nameGu: 'ડૂંડી નીકળવી અને ફૂલ', nameHi: 'बाली निकलना एवं फूल', startDay: 66, endDay: 80, description: 'Ears emerge from flag leaf; pollen shed. Extremely vulnerable to frost or warm dry winds.' },
      { id: 'grain_filling', name: 'Grain Filling (Milking/Dough)', nameGu: 'દાણા ભરાવા (દૂધિયા/ચીકાશ)', nameHi: 'दाना भरना (दूधिया/कड़ा)', startDay: 81, endDay: 105, description: 'Starch accumulates in kernels. Terminal heat (>32°C) causes premature desiccation and shriveling.' },
      { id: 'maturity_harvest', name: 'Maturity & Harvest', nameGu: 'પાક પરિપક્વતા અને લણણી', nameHi: 'परिपक्वता एवं कटाई', startDay: 106, endDay: 120, description: 'Straw turns golden-yellow; grains become hard (grain moisture <12%).' },
    ],
  },
  {
    id: 'cumin',
    name: 'Cumin',
    nameGu: 'જીરું',
    nameHi: 'जीरा',
    scientificName: 'Cuminum cyminum',
    aliases: ['jeera', 'zeera', 'જીરું', 'जीरा'],
    category: 'spice',
    season: 'rabi',
    totalDurationDays: 110,
    varieties: [
      { name: 'GC-4', type: 'Pureline Selection', developedBy: 'Centre for Seed Spices Research, Jagudan (SDAU)' },
      { name: 'GC-3', type: 'Variety', developedBy: 'Centre for Seed Spices Research, Jagudan (SDAU)' },
      { name: 'GC-2', type: 'Variety', developedBy: 'Centre for Seed Spices Research, Jagudan (SDAU)' },
      { name: 'GC-1', type: 'Variety', developedBy: 'Centre for Seed Spices Research, Jagudan (SDAU)' },
      { name: 'RZ-19', type: 'Variety', developedBy: 'SKNAU Jobner (Cultivated in North Gujarat)' },
    ],
    sources: [
      { organization: 'Sardarkrushinagar Dantiwada Agricultural University (SDAU)', publication: 'Spice Research Station Jagudan: Cumin Cultivation Guide', year: 2024, url: 'http://www.sdau.edu.in' },
      { organization: 'Junagadh Agricultural University (JAU)', publication: 'Rabi Cumin Disease & Weather Advisory Bulletin', year: 2024, url: 'http://www.jau.in' },
      { organization: 'ICAR - National Research Centre on Seed Spices (NRCSS)', publication: 'Good Agricultural Practices for Seed Spices', year: 2024, url: 'https://nrcss.icar.gov.in' },
    ],
    stages: [
      { id: 'germination', name: 'Germination & Emergence', nameGu: 'બીજ ઉગાવો', nameHi: 'अंकुरण', startDay: 0, endDay: 18, description: 'Slow and delicate germination (10–14 days); light irrigation required to keep topsoil soft.' },
      { id: 'early_vegetative', name: 'Vegetative & Branching', nameGu: 'શરૂઆતની વૃદ્ધિ અને ડાળીઓ', nameHi: 'वानस्पतिक शाखाएं निकलना', startDay: 19, endDay: 45, description: 'Foliage expands; weed control and aphid monitoring are critical.' },
      { id: 'flowering', name: 'Flowering', nameGu: 'ફૂલ બેસવા', nameHi: 'फूल आना', startDay: 46, endDay: 75, description: 'Umbels bloom with white/pink flowers. High humidity (>80%) + cloudy weather causes severe Blight & Powdery Mildew.' },
      { id: 'seed_formation', name: 'Seed Setting & Maturity', nameGu: 'જીરાના દાણા ભરાવા અને પાકવા', nameHi: 'बीज बनना एवं पकना', startDay: 76, endDay: 100, description: 'Seeds solidify and aromatic oil accumulates; clear bright sunshine essential.' },
      { id: 'harvest', name: 'Harvesting', nameGu: 'લણણી અને થ્રેસિંગ', nameHi: 'कटाई एवं मड़ाई', startDay: 101, endDay: 110, description: 'Plants harvested early morning when dew prevents seed shattering.' },
    ],
  },
  {
    id: 'castor',
    name: 'Castor',
    nameGu: 'દિવેલા',
    nameHi: 'अरंडी',
    scientificName: 'Ricinus communis',
    aliases: ['divela', 'arandi', 'દિવેલા', 'એરંડા', 'अरंडी'],
    category: 'oilseed',
    season: 'kharif',
    totalDurationDays: 180,
    varieties: [
      { name: 'GCH-7', type: 'Hybrid', developedBy: 'Main Castor-Mustard Research Station, Sardarkrushinagar (SDAU)' },
      { name: 'GCH-8', type: 'Hybrid', developedBy: 'Main Castor-Mustard Research Station, Sardarkrushinagar (SDAU)' },
      { name: 'GCH-9', type: 'Wilt Resistant Hybrid', developedBy: 'Main Castor-Mustard Research Station, Sardarkrushinagar (SDAU)' },
      { name: 'GCH-4', type: 'Hybrid', developedBy: 'Main Castor-Mustard Research Station, Sardarkrushinagar (SDAU)' },
      { name: 'GCH-5', type: 'Early Hybrid', developedBy: 'Main Castor-Mustard Research Station, Sardarkrushinagar (SDAU)' },
    ],
    sources: [
      { organization: 'Sardarkrushinagar Dantiwada Agricultural University (SDAU)', publication: 'Main Castor-Mustard Research Station: Castor Production Technology', year: 2024, url: 'http://www.sdau.edu.in' },
      { organization: 'Anand Agricultural University (AAU)', publication: 'Castor Advisory in Central Gujarat', year: 2024, url: 'http://www.aau.in' },
    ],
    stages: [
      { id: 'seedling', name: 'Seedling & Establishment', nameGu: 'ધરૂ અવસ્થા', nameHi: 'पौध अवस्था', startDay: 0, endDay: 25, description: 'Taproot develops rapidly; seedling blight monitoring.' },
      { id: 'vegetative', name: 'Vegetative Branching', nameGu: 'ડાળીઓનો વિકાસ', nameHi: 'વાનસ્પતિક વિકાસ', startDay: 26, endDay: 60, description: 'Large palmate leaves expand; semilooper and tobacco caterpillar scout window.' },
      { id: 'primary_spike', name: 'Primary Spike Flowering', nameGu: 'મુખ્ય માળ બેસવી અને ફૂલ', nameHi: 'मुख्य बाली एवं फूल', startDay: 61, endDay: 90, description: 'Primary central spike sets female flowers; highest yield-bearing spike.' },
      { id: 'secondary_spikes', name: 'Secondary & Tertiary Spikes', nameGu: 'ગૌણ માળોનો વિકાસ', nameHi: 'द्वितीयक बालियां', startDay: 91, endDay: 135, description: 'Lateral branches develop consecutive spike flushes; moisture stress reduces capsule count.' },
      { id: 'capsule_picking', name: 'Capsule Maturation & Picking', nameGu: 'માળો પાકવી અને વીણણી', nameHi: 'बाली पकना एवं चुनाई', startDay: 136, endDay: 180, description: 'Staggered picking of dried spikes as capsules turn pale yellow to brown.' },
    ],
  },
  {
    id: 'paddy',
    name: 'Paddy',
    nameGu: 'ડાંગર',
    nameHi: 'धान',
    scientificName: 'Oryza sativa',
    aliases: ['rice', 'dangar', 'ડાંગર', 'धान', 'चावल'],
    category: 'cereal',
    season: 'kharif',
    totalDurationDays: 135,
    varieties: [
      { name: 'Gurjari', type: 'Semi-dwarf High Yielding', developedBy: 'Main Rice Research Station, Nawagam (AAU)' },
      { name: 'GR-11', type: 'Fine Grain Variety', developedBy: 'Main Rice Research Station, Nawagam (AAU)' },
      { name: 'GR-12', type: 'Medium Slender', developedBy: 'Main Rice Research Station, Nawagam (AAU)' },
      { name: 'GAR-13', type: 'Blast Tolerant Variety', developedBy: 'Main Rice Research Station, Nawagam (AAU)' },
      { name: 'Jaya', type: 'Semi-dwarf Coarse', developedBy: 'AICRP on Rice (Widely grown in South Gujarat)' },
      { name: 'Dandi', type: 'Salinity Tolerant', developedBy: 'Coastal Salinity Research Station, Danti (NAU)' },
    ],
    sources: [
      { organization: 'Anand Agricultural University (AAU)', publication: 'Main Rice Research Station Nawagam: Rice Production Manual', year: 2024, url: 'http://www.aau.in' },
      { organization: 'Navsari Agricultural University (NAU)', publication: 'South Gujarat Rice Cultivation and Disease Management', year: 2024, url: 'https://nau.in' },
      { organization: 'ICAR - National Rice Research Institute (NRRI)', publication: 'Rice Knowledge Management Portal', year: 2024, url: 'https://icar-nrri.in' },
    ],
    stages: [
      { id: 'nursery', name: 'Nursery & Seedling', nameGu: 'ધરૂવાડીયું', nameHi: 'पौधशाला (नर्सरी)', startDay: 0, endDay: 25, description: 'Wet nursery preparation, seedling raising; transplanting at 21–25 days.' },
      { id: 'tillering', name: 'Tillering', nameGu: 'ફૂટ અવસ્થા', nameHi: 'कल्ले फूटना', startDay: 26, endDay: 50, description: 'Active vegetative tillering; critical water depth (2–3 cm) and nitrogen application.' },
      { id: 'panicle_initiation', name: 'Panicle Initiation & Booting', nameGu: 'કણસલા ગર્ભમાં આવવા (ગાભ અવસ્થા)', nameHi: 'बाली बनना (गाभ अवस्था)', startDay: 51, endDay: 75, description: 'Panicle primordia form inside stem. Susceptible to stem borer and blast in cloudy weather.' },
      { id: 'flowering_anthesis', name: 'Flowering & Anthesis', nameGu: 'ફૂલ ખીલવા અને પરાગનયન', nameHi: 'फूल खिलना एवं परागण', startDay: 76, endDay: 95, description: 'Spikelets open and fertilize in morning hours; extreme sensitivity to water deficit.' },
      { id: 'milking_dough', name: 'Milking & Dough Stage', nameGu: 'દૂધિયા અને કડક દાણા ભરાવા', nameHi: 'दूधिया एवं कड़ा दाना भरना', startDay: 96, endDay: 115, description: 'Kernel starch solidifies. Maintain soil moisture until dough stage.' },
      { id: 'maturity_harvest', name: 'Maturity & Harvesting', nameGu: 'પાક પરિપક્વતા અને લણણી', nameHi: 'परिपक्वता एवं कटाई', startDay: 116, endDay: 135, description: '80% of grains in panicles turn golden yellow. Drain water 7–10 days before harvest.' },
    ],
  },
];

export const getCropById = (query) => {
  if (!query) return null;
  const q = String(query).trim().toLowerCase();

  return (
    CROP_REGISTRY.find(
      (c) =>
        c.id === q ||
        c.name.toLowerCase() === q ||
        c.aliases.some((alias) => alias.toLowerCase() === q) ||
        q.includes(c.id) ||
        c.id.includes(q)
    ) || null
  );
};

export const calculateCropStage = (cropIdOrName, sowingDate) => {
  const crop = getCropById(cropIdOrName);
  const now = new Date();
  const sowing = new Date(sowingDate);

  if (!sowingDate || isNaN(sowing.getTime())) {
    return {
      daysAfterSowing: 0,
      isFutureSowingDate: false,
      isInvalidDate: true,
      estimatedStage: {
        id: 'invalid_date',
        name: 'Invalid Sowing Date',
        nameGu: 'અમાન્ય વાવણી તારીખ',
        nameHi: 'अमान्य बुवाई तारीख',
        startDay: 0,
        endDay: 0,
        description: 'Sowing date is invalid or missing. Please set a valid sowing date in profile.',
      },
      stageProgressPercent: 0,
      allStages: [],
      cropFound: Boolean(crop),
      isGenericFallback: !crop,
      isScientificallyValidated: false,
      crop,
    };
  }

  const nowUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const sowingUtc = Date.UTC(sowing.getFullYear(), sowing.getMonth(), sowing.getDate());
  const diffCalendarDays = Math.round((nowUtc - sowingUtc) / (24 * 60 * 60 * 1000));

  if (diffCalendarDays < 0) {
    return {
      daysAfterSowing: 0,
      isFutureSowingDate: true,
      isInvalidDate: false,
      estimatedStage: {
        id: 'pre_sowing',
        name: 'Pre-Sowing (Future Sowing Date)',
        nameGu: 'વાવણી પૂર્વે (ભવિષ્યની વાવણી તારીખ)',
        nameHi: 'बुवाई पूर्व (भविष्य की बुवाई तारीख)',
        startDay: 0,
        endDay: 0,
        description: 'The specified sowing date is in the future. Growth stage tracking will activate on the sowing date.',
      },
      stageProgressPercent: 0,
      allStages: crop ? crop.stages.map((st) => ({ ...st, isCurrent: false, isCompleted: false })) : [],
      totalDurationDays: crop ? crop.totalDurationDays : 0,
      cropFound: Boolean(crop),
      isGenericFallback: !crop,
      isScientificallyValidated: Boolean(crop),
      crop,
    };
  }

  const daysAfterSowing = diffCalendarDays;

  if (!crop) {
    const genericStages = [
      { id: 'germination', name: 'Germination', nameGu: 'ઉગાવો', nameHi: 'अंकुरण', startDay: 0, endDay: 15 },
      { id: 'vegetative', name: 'Vegetative Growth', nameGu: 'વાનસ્પતિક વૃદ્ધિ', nameHi: 'वानस्पतिक वृद्धि', startDay: 16, endDay: 50 },
      { id: 'flowering', name: 'Flowering & Fruiting', nameGu: 'ફૂલ અને ફળ', nameHi: 'फूल एवं फल', startDay: 51, endDay: 90 },
      { id: 'maturity', name: 'Maturity & Harvest', nameGu: 'પાકવું અને લણણી', nameHi: 'परिपक्वता एवं कटाई', startDay: 91, endDay: 130 },
    ];

    let current = genericStages[genericStages.length - 1];
    for (const st of genericStages) {
      if (daysAfterSowing >= st.startDay && daysAfterSowing <= st.endDay) {
        current = st;
        break;
      }
    }

    const progress = Math.min(100, Math.round((daysAfterSowing / 130) * 100));

    return {
      daysAfterSowing,
      isFutureSowingDate: false,
      isInvalidDate: false,
      estimatedStage: current,
      stageProgressPercent: progress,
      allStages: genericStages.map((s) => ({
        ...s,
        isCurrent: s.id === current.id,
        isCompleted: daysAfterSowing > s.endDay,
      })),
      totalDurationDays: 130,
      cropFound: false,
      isGenericFallback: true,
      isScientificallyValidated: false,
      validationNotice: 'Generic agricultural growth stage timeline. Specific scientific calendar not yet registered for this crop.',
    };
  }

  let currentStage = crop.stages[crop.stages.length - 1];
  for (const st of crop.stages) {
    if (daysAfterSowing >= st.startDay && daysAfterSowing <= st.endDay) {
      currentStage = st;
      break;
    }
  }

  const stageProgressPercent = Math.min(100, Math.round((daysAfterSowing / crop.totalDurationDays) * 100));

  const allStages = crop.stages.map((st) => ({
    ...st,
    isCurrent: st.id === currentStage.id,
    isCompleted: daysAfterSowing > st.endDay,
  }));

  return {
    daysAfterSowing,
    isFutureSowingDate: false,
    isInvalidDate: false,
    estimatedStage: currentStage,
    stageProgressPercent,
    allStages,
    totalDurationDays: crop.totalDurationDays,
    cropFound: true,
    isGenericFallback: false,
    isScientificallyValidated: true,
    sources: crop.sources,
    crop,
  };
};

export const getAllSupportedCrops = () => {
  return CROP_REGISTRY.map((c) => ({
    id: c.id,
    name: c.name,
    nameGu: c.nameGu,
    nameHi: c.nameHi,
    scientificName: c.scientificName,
    category: c.category,
    season: c.season,
    totalDurationDays: c.totalDurationDays,
    varieties: c.varieties,
    stageCount: c.stages.length,
    sources: c.sources,
  }));
};

export default {
  CROP_REGISTRY,
  getCropById,
  calculateCropStage,
  getAllSupportedCrops,
};
