export const STORAGE_STANDARDS = [
  {
    cropId: 'cotton',
    cropName: 'Cotton (Kapas & Seed)',
    cropNameGu: 'કપાસ અને કપાસિયા',
    cropNameHi: 'कपास एवं बिनौला',
    safeMoistureMaxPercent: 9.0, 
    criticalMoistureThreshold: 11.0, 
    optimalTempRangeC: { min: 15, max: 28 },
    optimalRelativeHumidityMax: 65,
    recommendedStorageMethods: [
      {
        method: 'Covered Dry Godown with Wooden Dunnage',
        methodGu: 'લાકડાના પાયા (ડનેજ) સાથે પાકો કવર્ડ ગોડાઉન',
        methodHi: 'लकड़ी के डनेज युक्त पक्का सूखा गोदाम',
        description: 'Store loosely packed dry kapas or pressed bales on elevated wooden pallets at least 15 cm above ground and 60 cm away from walls.',
      },
      {
        method: 'Ventilated Bale Stacking',
        methodGu: 'હવાની અવરજવર વાળી ગાંસડી થપ્પી',
        methodHi: 'हवादार गांठों की चट्टी',
        description: 'Stack compressed lint bales up to maximum 5-6 tier height with alleyways for fire safety and aeration.',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Pink Bollworm surviving larvae in seed', type: 'Insect Pest', riskLevel: 'High' },
      { name: 'Aspergillus niger / Rhizopus (Lint Staining)', type: 'Fungal Rot', riskLevel: 'Critical if wet' },
      { name: 'Red Flour Beetle (Tribolium castaneum) in seed', type: 'Storage Pest', riskLevel: 'Moderate' },
    ],
    preventiveGuidelines: [
      'Dry harvested kapas in shade or gentle morning sun until moisture falls below 9%.',
      'Never store damp kapas directly picked after dewy morning or rain showers.',
      'Ensure godown has working ridge ventilators and moisture-proof damp-proof flooring.',
      'Maintain 1.5 meter clear inspection alleys between stacks for fire control.',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 3 months (Well maintained in farm shed)',
      mediumTerm: '3 to 6 months (Licensed APMC / GSWC godown)',
      longTerm: '6 to 12 months (Requires moisture <8.5% and periodic insect screening)',
    },
  },
  {
    cropId: 'groundnut',
    cropName: 'Groundnut (Pod & Kernel)',
    cropNameGu: 'મગફળી (ડોડવા અને દાણા)',
    cropNameHi: 'मूंगफली (फलियां व दाना)',
    safeMoistureMaxPercent: 8.0, 
    criticalMoistureThreshold: 9.5, 
    optimalTempRangeC: { min: 18, max: 26 },
    optimalRelativeHumidityMax: 65,
    recommendedStorageMethods: [
      {
        method: 'Double-sewn Gunny / Burlap Bags on Raised Dunnage',
        methodGu: 'લાકડાના પાટિયા પર શણના કોથળાની થપ્પી',
        methodHi: 'उठे हुए डनेज पर जूट के बोरों की चट्टी',
        description: 'Keep dried pods in sound jute bags stacked up to 8-10 bags high with polythene sheeting beneath wooden pallets to block soil dampness.',
      },
      {
        method: 'Hermetic Storage Bags (Purdue / GrainPro)',
        methodGu: 'હવાચુસ્ત હર્મેટિક બેગ',
        methodHi: 'हवाबंद हर् Hermetic बैग',
        description: 'Air-tight triple-layer bags protect seed kernels from bruchid beetles and atmospheric humidity for high-value sowing seeds.',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Aspergillus flavus (Aflatoxin B1 Carcinogen)', type: 'Fungal Poisoning', riskLevel: 'Critical above 8.5% moisture' },
      { name: 'Groundnut Bruchid (Caryedon serratus)', type: 'Boring Beetle', riskLevel: 'High in Saurashtra' },
      { name: 'Rust-Red Flour Beetle', type: 'Storage Pest', riskLevel: 'Moderate' },
    ],
    preventiveGuidelines: [
      'Thoroughly sun-dry pods on tarpaulins for 4-6 days until pod shells rattle cleanly.',
      'Reject and segregate immature, damaged, or discolored pods before bagging.',
      'Maintain relative humidity strictly below 70% in the storage warehouse.',
      'Dust exterior of gunny bags with malathion 5% dust on dunnage (never mix directly with edible pods).',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 2 months (Unsorted farm pods in dry conditions)',
      mediumTerm: '3 to 6 months (Clean pods in well-ventilated dry godown)',
      longTerm: '6 to 9 months (Cold storage @ 10-15°C for seed kernel preservation)',
    },
  },
  {
    cropId: 'wheat',
    cropName: 'Wheat Grain',
    cropNameGu: 'ઘઉં',
    cropNameHi: 'गेहूं',
    safeMoistureMaxPercent: 12.0, 
    criticalMoistureThreshold: 14.0, 
    optimalTempRangeC: { min: 15, max: 25 },
    optimalRelativeHumidityMax: 70,
    recommendedStorageMethods: [
      {
        method: 'Metallic Grain Bins / PUSA Bins',
        methodGu: 'ગેલ્વેનાઈઝ્ડ લોખંડની કોઠી / પુસા કોઠી',
        methodHi: 'जीआई धातु की कोठी / पूसा बिन',
        description: 'Galvanized iron air-tight bins or mud-brick PUSA bins with LDPE film lining to prevent rodent and insect attack at farm level.',
      },
      {
        method: 'Standard Warehouse Bag Stacking',
        methodGu: 'વેરહાઉસ બેગ સ્ટેકિંગ (૧૨-૧૪ થપ્પી)',
        methodHi: 'गोदाम बोरा चट्टी (12-14 बोरे ऊंचाई)',
        description: '50kg gunny bags on wooden crates with 1 meter gangway around stack for regular aeration and inspection.',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Lesser Grain Borer (Rhyzopertha dominica)', type: 'Internal Feeder', riskLevel: 'High' },
      { name: 'Rice Weevil (Sitophilus oryzae)', type: 'Primary Pest', riskLevel: 'High' },
      { name: 'Khapra Beetle (Trogoderma granarium)', type: 'Drought-hardy Pest', riskLevel: 'Severe' },
    ],
    preventiveGuidelines: [
      'Clean grain of chaff, broken kernels, and weed seeds before filling storage bins.',
      'Mix dry neem leaves (Azadirachta indica) @ 2 kg per 100 kg grain for farm-level protection.',
      'Ensure bin lid is tightly sealed with clay or rubber gasket to preserve carbon dioxide build-up.',
      'Check top layers monthly for web formation or temperature rise (hotspots).',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 4 months (Airtight metal bin)',
      mediumTerm: '6 to 9 months (WDRA certified warehouse with periodic fumigation)',
      longTerm: '12 to 24 months (Silo storage with aeration & moisture <11%)',
    },
  },
  {
    cropId: 'cumin',
    cropName: 'Cumin Seed (Jeera)',
    cropNameGu: 'જીરું',
    cropNameHi: 'जीरा',
    safeMoistureMaxPercent: 8.0, 
    criticalMoistureThreshold: 9.5, 
    optimalTempRangeC: { min: 10, max: 20 },
    optimalRelativeHumidityMax: 60,
    recommendedStorageMethods: [
      {
        method: 'Multi-layer Polylined Jute Bags / Cold Storage',
        methodGu: 'પ્લાસ્ટિક લાઇનિંગ વાળા શણના કોથળા / કોલ્ડ સ્ટોરેજ',
        methodHi: 'पॉली-लाइन वाले जूट के बोरे / कोल्ड स्टोरेज',
        description: 'Polythene-lined bags preserve volatile cumin aldehyde oils and prevent dark brown discoloration.',
      },
      {
        method: 'Dedicated Temperature-Controlled Spices Warehouse (10-15°C)',
        methodGu: 'તાપમાન-નિયંત્રિત મસાલા કોલ્ડ ગોડાઉન',
        methodHi: 'तापमान-नियंत्रित मसाला शीत गोदाम',
        description: 'Maintains export-grade greenish hue and essential oil levels (>2.5%) for North Gujarat spice markets (Unjha/Tharad).',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Cigarette Beetle (Lasioderma serricorne)', type: 'Spice Pest', riskLevel: 'High' },
      { name: 'Drugstore Beetle (Stegobium paniceum)', type: 'Boring Pest', riskLevel: 'Moderate' },
      { name: 'Penicillium / Aspergillus mold (Odor loss)', type: 'Fungus', riskLevel: 'High if humid' },
    ],
    preventiveGuidelines: [
      'Dry thoroughly on clean drying floors; never bag warm seeds directly from hot afternoon sun.',
      'Store in cool, dark godowns as direct sunlight causes bleaching and aroma degradation.',
      'Avoid storing near pungent fertilizers, onions, or fuel drums due to flavor taint absorption.',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 3 months (Dry dark farm room in polylined bags)',
      mediumTerm: '4 to 8 months (Commercial warehouse with humidity <60%)',
      longTerm: '12 to 18 months (Cold storage @ 10-12°C with 55% RH)',
    },
  },
  {
    cropId: 'castor',
    cropName: 'Castor Seed (Divela)',
    cropNameGu: 'એરંડા / દિવેલા',
    cropNameHi: 'अरंडी (रेंडी)',
    safeMoistureMaxPercent: 7.0, 
    criticalMoistureThreshold: 8.5, 
    optimalTempRangeC: { min: 18, max: 28 },
    optimalRelativeHumidityMax: 65,
    recommendedStorageMethods: [
      {
        method: 'Well-ventilated Dry Godown in Clean Gunny Bags',
        methodGu: 'હવા-ઉજાસ વાળા પાકા ગોડાઉનમાં કોથળાની થપ્પી',
        methodHi: 'हवादार सूखे गोदाम में नए बोरों की चट्टी',
        description: 'New clean gunny bags stacked up to 8 tiers on wooden pallets away from roof leaks.',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Sawtoothed Grain Beetle (Oryzaephilus surinamensis)', type: 'Secondary Pest', riskLevel: 'Moderate' },
      { name: 'Free Fatty Acid (FFA) Chemical Hydrolysis', type: 'Quality Deterioration', riskLevel: 'High if wet' },
    ],
    preventiveGuidelines: [
      'Thresh only fully mature dried spikes to prevent soft immature seeds from crushing and releasing oil.',
      'Keep seeds free from castor shell debris which attracts moisture.',
      'Never allow standing water or roof drip on bags as high FFA reduces commercial crush value.',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 3 months (Dry farm godown)',
      mediumTerm: '4 to 8 months (GSWC / APMC warehouse)',
      longTerm: '9 to 12 months (Requires seed moisture <6.5%)',
    },
  },
  {
    cropId: 'paddy',
    cropName: 'Paddy Grain (Dhan)',
    cropNameGu: 'ડાંગર',
    cropNameHi: 'धान (चावल)',
    safeMoistureMaxPercent: 13.0, 
    criticalMoistureThreshold: 15.0, 
    optimalTempRangeC: { min: 18, max: 28 },
    optimalRelativeHumidityMax: 70,
    recommendedStorageMethods: [
      {
        method: 'Cap Storage / Covered Aerated Godown',
        methodGu: 'કેપ સ્ટોરેજ / વેન્ટિલેટેડ ગોડાઉન',
        methodHi: 'कैप स्टोरेज / हवादार गोदाम',
        description: 'Bags placed on wooden dunnage with polyethylene tarpaulin covers or aerated bulk bins.',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Angoumois Grain Moth (Sitotroga cerealella)', type: 'Primary Pest', riskLevel: 'High in paddy' },
      { name: 'Rice Weevil', type: 'Primary Pest', riskLevel: 'High' },
    ],
    preventiveGuidelines: [
      'Reduce grain moisture gradually to 13% before stacking to prevent sun-cracking and broken rice.',
      'Clean floor with malathion wash prior to intake.',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 3 months',
      mediumTerm: '4 to 8 months',
      longTerm: '12 months',
    },
  },
  {
    cropId: 'mustard',
    cropName: 'Mustard Seed (Raydo)',
    cropNameGu: 'રાયડો / રાઈ',
    cropNameHi: 'सरसों / राई',
    safeMoistureMaxPercent: 8.0,
    criticalMoistureThreshold: 9.5,
    optimalTempRangeC: { min: 15, max: 26 },
    optimalRelativeHumidityMax: 65,
    recommendedStorageMethods: [
      {
        method: 'Dry Gunny Bags with Inner Liner',
        methodGu: 'પ્લાસ્ટિક લાઇનિંગ વાળા કોથળા',
        methodHi: 'भीतरी लाइनिंग युक्त सूखे बोरे',
        description: 'Moisture-proof lining blocks humidity and preserves pungency (allyl isothiocyanate) and oil content.',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Fungal heating and cake formation', type: 'Enzymatic Heating', riskLevel: 'High' },
    ],
    preventiveGuidelines: [
      'Ensure seed temperature is cooled before storing in airtight liners.',
      'Store in clean, moisture-free godowns.',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 3 months',
      mediumTerm: '4 to 8 months',
      longTerm: '9 to 12 months',
    },
  },
  {
    cropId: 'sesame',
    cropName: 'Sesame Seed (Til)',
    cropNameGu: 'તલ (સફેદ/કાળા)',
    cropNameHi: 'तिल (सफेद/काला)',
    safeMoistureMaxPercent: 6.0, 
    criticalMoistureThreshold: 8.0, 
    optimalTempRangeC: { min: 12, max: 22 },
    optimalRelativeHumidityMax: 55,
    recommendedStorageMethods: [
      {
        method: 'Hermetic Grain Bags / Cold Warehouse',
        methodGu: 'હર્મેટિક એર-ટાઈટ બેગ્સ / કોલ્ડ ગોડાઉન',
        methodHi: 'हवाबंद बैग / शीत गोदाम',
        description: 'Prevents oil oxidation and retains export pearly white color.',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Red Flour Beetle', type: 'Storage Pest', riskLevel: 'High' },
      { name: 'Oxidative Rancidity', type: 'Chemical Spoilage', riskLevel: 'Critical if hot' },
    ],
    preventiveGuidelines: [
      'Sun-dry till moisture drops to ≤6%.',
      'Store away from light in cool environment.',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 3 months',
      mediumTerm: '4 to 6 months',
      longTerm: '12 months (Cold storage @ 10-15°C)',
    },
  },
  {
    cropId: 'chana',
    cropName: 'Gram / Chickpea (Chana)',
    cropNameGu: 'ચણા',
    cropNameHi: 'चना',
    safeMoistureMaxPercent: 9.5,
    criticalMoistureThreshold: 11.5,
    optimalTempRangeC: { min: 15, max: 25 },
    optimalRelativeHumidityMax: 65,
    recommendedStorageMethods: [
      {
        method: 'Airtight Bin with Inert Sand Layer or Hermetic Bag',
        methodGu: 'હવાચુસ્ત કોઠી અથવા હર્મેટિક બેગ',
        methodHi: 'हवाबंद कोठी या हर्बेटिक बैग',
        description: 'A 5 cm clean dry sand layer on top of grain creates an oxygen barrier against pulse beetles.',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Pulse Beetle (Callosobruchus chinensis)', type: 'Boring Bruchid', riskLevel: 'Severe' },
    ],
    preventiveGuidelines: [
      'Coat grains with edible vegetable oil (mustard/linseed @ 5ml/kg) for farm storage seed preservation.',
      'Inspect weekly for exit holes (circular round windows).',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 3 months',
      mediumTerm: '4 to 8 months',
      longTerm: '12 months (Warehouse fumigation)',
    },
  },
  {
    cropId: 'tuver',
    cropName: 'Pigeon Pea (Tuver)',
    cropNameGu: 'તુવેર',
    cropNameHi: 'तुअर (अरहर)',
    safeMoistureMaxPercent: 10.0,
    criticalMoistureThreshold: 12.0,
    optimalTempRangeC: { min: 16, max: 26 },
    optimalRelativeHumidityMax: 65,
    recommendedStorageMethods: [
      {
        method: 'Hermetic Bag / Metal Silo with Neem Dusting',
        methodGu: 'હર્મેટિક બેગ / લીમડાના પાઉડર સાથે મેટલ સિલો',
        methodHi: 'हवाबंद बैग / नीम चूर्ण युक्त धातु की कोठी',
        description: 'Prevents Callosobruchus maculatus larvae development.',
      },
    ],
    primaryPestsAndFungi: [
      { name: 'Pulse Beetle (Callosobruchus maculatus)', type: 'Bruchid', riskLevel: 'Severe' },
    ],
    preventiveGuidelines: [
      'Sun-dry thoroughly until grains produce a sharp cracking sound when bitten.',
      'Clean godowns of old pulse debris before filling.',
    ],
    safeDurationConsiderations: {
      shortTerm: '1 to 3 months',
      mediumTerm: '4 to 8 months',
      longTerm: '12 months',
    },
  },
];

export function getStorageStandardForCrop(cropId) {
  if (!cropId) return null;
  const clean = String(cropId).toLowerCase().trim();
  return (
    STORAGE_STANDARDS.find(
      (s) =>
        s.cropId === clean ||
        s.cropName.toLowerCase().includes(clean) ||
        s.cropNameGu.includes(clean) ||
        s.cropNameHi.includes(clean)
    ) || null
  );
}
