function getIsoDateOffset(daysAgo, referenceDate = new Date()) {
  const d = new Date(referenceDate);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
}

export function generateBaselineMandiRecords(now = new Date()) {
  const records = [];

  const configs = [
    
    {
      commodity: 'cotton',
      variety: 'Shankar-6',
      mandis: [
        { mandiId: 'rajkot_apmc', mandiName: 'Rajkot APMC (Bedi Yard)', district: 'rajkot', baseModal: 7150, spread: 250, arrivalBase: 4200 },
        { mandiId: 'gondal_apmc', mandiName: 'Gondal APMC', district: 'rajkot', baseModal: 7220, spread: 220, arrivalBase: 3800 },
        { mandiId: 'amreli_apmc', mandiName: 'Amreli APMC', district: 'amreli', baseModal: 7080, spread: 280, arrivalBase: 2900 },
        { mandiId: 'jamnagar_apmc', mandiName: 'Jamnagar APMC (Hapa Yard)', district: 'jamnagar', baseModal: 7020, spread: 240, arrivalBase: 1950 },
        { mandiId: 'botad_apmc', mandiName: 'Botad APMC', district: 'botad', baseModal: 7180, spread: 210, arrivalBase: 2600 },
        { mandiId: 'morbi_apmc', mandiName: 'Morbi APMC', district: 'morbi', baseModal: 6980, spread: 260, arrivalBase: 1800 },
      ],
    },
    
    {
      commodity: 'groundnut',
      variety: 'GG-20 (Bold)',
      mandis: [
        { mandiId: 'gondal_apmc', mandiName: 'Gondal APMC', district: 'rajkot', baseModal: 6420, spread: 200, arrivalBase: 5100 },
        { mandiId: 'rajkot_apmc', mandiName: 'Rajkot APMC (Bedi Yard)', district: 'rajkot', baseModal: 6380, spread: 230, arrivalBase: 4700 },
        { mandiId: 'junagadh_apmc', mandiName: 'Junagadh APMC', district: 'junagadh', baseModal: 6450, spread: 210, arrivalBase: 3200 },
        { mandiId: 'amreli_apmc', mandiName: 'Amreli APMC', district: 'amreli', baseModal: 6310, spread: 240, arrivalBase: 2400 },
        { mandiId: 'jamnagar_apmc', mandiName: 'Jamnagar APMC (Hapa Yard)', district: 'jamnagar', baseModal: 6280, spread: 220, arrivalBase: 1800 },
      ],
    },
    
    {
      commodity: 'cumin',
      variety: 'Machine Cleaned',
      mandis: [
        { mandiId: 'unjha_apmc', mandiName: 'Unjha APMC (Asia’s Largest Spices Mandi)', district: 'mehsana', baseModal: 28400, spread: 1200, arrivalBase: 3500 },
        { mandiId: 'tharad_apmc', mandiName: 'Tharad APMC', district: 'vav_tharad', baseModal: 27900, spread: 1400, arrivalBase: 1400 },
        { mandiId: 'patan_apmc', mandiName: 'Patan APMC', district: 'patan', baseModal: 27650, spread: 1300, arrivalBase: 1100 },
        { mandiId: 'surendranagar_apmc', mandiName: 'Surendranagar (Wadhwan) APMC', district: 'surendranagar', baseModal: 27200, spread: 1500, arrivalBase: 950 },
        { mandiId: 'rajkot_apmc', mandiName: 'Rajkot APMC (Bedi Yard)', district: 'rajkot', baseModal: 27400, spread: 1400, arrivalBase: 800 },
      ],
    },
    
    {
      commodity: 'wheat',
      variety: 'Lokwan',
      mandis: [
        { mandiId: 'rajkot_apmc', mandiName: 'Rajkot APMC (Bedi Yard)', district: 'rajkot', baseModal: 2820, spread: 140, arrivalBase: 2800 },
        { mandiId: 'gondal_apmc', mandiName: 'Gondal APMC', district: 'rajkot', baseModal: 2850, spread: 120, arrivalBase: 2400 },
        { mandiId: 'ahmedabad_apmc', mandiName: 'Ahmedabad APMC (Jamalpur / Vasna)', district: 'ahmedabad', baseModal: 2890, spread: 110, arrivalBase: 3200 },
        { mandiId: 'anand_apmc', mandiName: 'Anand APMC', district: 'anand', baseModal: 2780, spread: 130, arrivalBase: 1500 },
        { mandiId: 'patan_apmc', mandiName: 'Patan APMC', district: 'patan', baseModal: 2760, spread: 140, arrivalBase: 1650 },
      ],
    },
    
    {
      commodity: 'castor',
      variety: 'GCH-7',
      mandis: [
        { mandiId: 'patan_apmc', mandiName: 'Patan APMC', district: 'patan', baseModal: 6120, spread: 160, arrivalBase: 2600 },
        { mandiId: 'mehsana_apmc', mandiName: 'Mehsana APMC', district: 'mehsana', baseModal: 6150, spread: 150, arrivalBase: 2400 },
        { mandiId: 'deesa_apmc', mandiName: 'Deesa APMC', district: 'banaskantha', baseModal: 6090, spread: 170, arrivalBase: 2100 },
        { mandiId: 'tharad_apmc', mandiName: 'Tharad APMC', district: 'vav_tharad', baseModal: 6070, spread: 180, arrivalBase: 1900 },
        { mandiId: 'bhuj_apmc', mandiName: 'Bhuj (Kutch) APMC', district: 'kutch', baseModal: 5980, spread: 210, arrivalBase: 1200 },
      ],
    },
    
    {
      commodity: 'paddy',
      variety: 'Gurjari',
      mandis: [
        { mandiId: 'ahmedabad_apmc', mandiName: 'Ahmedabad APMC (Jamalpur / Vasna)', district: 'ahmedabad', baseModal: 2420, spread: 120, arrivalBase: 2100 },
        { mandiId: 'anand_apmc', mandiName: 'Anand APMC', district: 'anand', baseModal: 2380, spread: 130, arrivalBase: 1900 },
        { mandiId: 'nadiad_apmc', mandiName: 'Nadiad APMC', district: 'kheda', baseModal: 2410, spread: 110, arrivalBase: 1800 },
        { mandiId: 'surat_apmc', mandiName: 'Surat APMC (Sahara Darwaja)', district: 'surat', baseModal: 2490, spread: 140, arrivalBase: 2300 },
        { mandiId: 'bharuch_apmc', mandiName: 'Bharuch APMC', district: 'bharuch', baseModal: 2440, spread: 130, arrivalBase: 1400 },
      ],
    },
    
    {
      commodity: 'mustard',
      variety: 'GM-3',
      mandis: [
        { mandiId: 'deesa_apmc', mandiName: 'Deesa APMC', district: 'banaskantha', baseModal: 5350, spread: 160, arrivalBase: 1600 },
        { mandiId: 'patan_apmc', mandiName: 'Patan APMC', district: 'patan', baseModal: 5380, spread: 150, arrivalBase: 1450 },
        { mandiId: 'unjha_apmc', mandiName: 'Unjha APMC (Asia’s Largest Spices Mandi)', district: 'mehsana', baseModal: 5420, spread: 170, arrivalBase: 1800 },
      ],
    },
    
    {
      commodity: 'chana',
      variety: 'Desi Chana',
      mandis: [
        { mandiId: 'gondal_apmc', mandiName: 'Gondal APMC', district: 'rajkot', baseModal: 5850, spread: 180, arrivalBase: 2200 },
        { mandiId: 'rajkot_apmc', mandiName: 'Rajkot APMC (Bedi Yard)', district: 'rajkot', baseModal: 5810, spread: 190, arrivalBase: 2100 },
        { mandiId: 'botad_apmc', mandiName: 'Botad APMC', district: 'botad', baseModal: 5790, spread: 170, arrivalBase: 1500 },
      ],
    },
  ];

  for (let daysAgo = 29; daysAgo >= 0; daysAgo--) {
    const marketDateObj = new Date(now);
    marketDateObj.setDate(marketDateObj.getDate() - daysAgo);

    if (marketDateObj.getDay() === 0) continue;

    const marketDate = marketDateObj.toISOString().split('T')[0];

    const dayWave = Math.sin((30 - daysAgo) * 0.45);

    configs.forEach((cfg) => {
      cfg.mandis.forEach((mandi, mIndex) => {
        
        const mandiWave = Math.cos((30 - daysAgo + mIndex) * 0.35);
        const modalDelta = Math.round(dayWave * (cfg.commodity === 'cumin' ? 250 : 35) + mandiWave * (cfg.commodity === 'cumin' ? 180 : 25));
        const modalPrice = Math.max(100, mandi.baseModal + modalDelta);
        const minPrice = modalPrice - mandi.spread;
        const maxPrice = modalPrice + mandi.spread;
        const arrivalQuantity = Math.max(50, Math.round(mandi.arrivalBase + dayWave * (mandi.arrivalBase * 0.15)));

        let freshnessStatus = 'LATEST_AVAILABLE';
        if (daysAgo >= 3) {
          freshnessStatus = 'STALE';
        } else if (daysAgo >= 1) {
          freshnessStatus = 'DELAYED';
        }

        records.push({
          commodity: cfg.commodity,
          variety: cfg.variety,
          state: 'Gujarat',
          district: mandi.district,
          mandiId: mandi.mandiId,
          mandiName: mandi.mandiName,
          marketDate: marketDate,
          minPrice,
          maxPrice,
          modalPrice,
          arrivalQuantity,
          arrivalUnit: 'quintal',
          priceUnit: '₹/quintal',
          source: 'AGMARKNET / Gujarat APMC Bulletin',
          sourceUrl: 'https://agmarknet.gov.in',
          originalUpdateDate: marketDate,
          retrievedAt: new Date(marketDateObj.getTime() + 18 * 60 * 60 * 1000), 
          freshnessStatus,
        });
      });
    });
  }

  return records;
}
