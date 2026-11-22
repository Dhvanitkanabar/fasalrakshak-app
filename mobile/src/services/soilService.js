import { apiClient } from './api';

export const soilService = {
  
  analyzeSoil: async (params) => {
    try {
      const response = await apiClient.post('/api/soil/analyze', params);
      if (response.data && response.data.success && response.data.analysis) {
        return response.data.analysis;
      }
      throw new Error(response.data?.message || 'Calculation service error');
    } catch (err) {
      console.warn('Soil analyze network call failed, computing via client engine:', err.message);
      
      return soilService.calculateLocalSoilHealth(params);
    }
  },

  saveSoilReport: async (reportData) => {
    const response = await apiClient.post('/api/soil/save', reportData);
    return response.data;
  },

  getSoilHistory: async () => {
    try {
      const response = await apiClient.get('/api/soil/history');
      if (response.data && response.data.success) {
        return response.data.reports || [];
      }
      return [];
    } catch (err) {
      console.warn('Failed to fetch soil report history:', err.message);
      return [];
    }
  },

  extractFromReport: async (rawText, fileName) => {
    try {
      const response = await apiClient.post('/api/soil/ocr', { rawText, fileName });
      if (response.data && response.data.success && response.data.extracted) {
        return response.data.extracted;
      }
      if (response.data && response.data.ocrSupported === false) {
        return null;
      }
      return null;
    } catch (err) {
      console.warn('OCR service error:', err.message);
      
      return soilService.parseRawTextFallback(rawText);
    }
  },

  calculateLocalSoilHealth: ({
    nitrogen = 220,
    phosphorus = 35,
    potassium = 190,
    pH = 7.1,
    organicCarbon = 0.65,
    moisture = 15,
    crop = 'General',
    soilType = 'Alluvial',
  }) => {
    const n = Number(nitrogen) || 220;
    const p = Number(phosphorus) || 35;
    const k = Number(potassium) || 190;
    const ph = Number(pH) || 7.1;
    const oc = Number(organicCarbon) || 0.65;
    const moist = Number(moisture) || 15;

    let nScore = 80;
    let nStatus = 'Optimal';
    if (n < 140) {
      nScore = Math.max(25, Math.round((n / 140) * 45));
      nStatus = 'Critically Low';
    } else if (n < 280) {
      nScore = Math.round(50 + ((n - 140) / 140) * 35);
      nStatus = 'Low';
    } else if (n <= 560) {
      nScore = Math.round(85 + (1 - Math.abs(n - 420) / 140) * 15);
      nStatus = 'Optimal';
    } else {
      nScore = Math.max(65, Math.round(100 - ((n - 560) / 200) * 25));
      nStatus = 'High';
    }

    let pScore = 80;
    let pStatus = 'Optimal';
    if (p < 12) {
      pScore = Math.max(25, Math.round((p / 12) * 45));
      pStatus = 'Critically Low';
    } else if (p < 23) {
      pScore = Math.round(50 + ((p - 12) / 11) * 35);
      pStatus = 'Low';
    } else if (p <= 56) {
      pScore = Math.round(85 + (1 - Math.abs(p - 39) / 17) * 15);
      pStatus = 'Optimal';
    } else {
      pScore = Math.max(70, Math.round(100 - ((p - 56) / 50) * 20));
      pStatus = 'High';
    }

    let kScore = 80;
    let kStatus = 'Optimal';
    if (k < 110) {
      kScore = Math.max(25, Math.round((k / 110) * 45));
      kStatus = 'Critically Low';
    } else if (k < 144) {
      kScore = Math.round(50 + ((k - 110) / 34) * 35);
      kStatus = 'Low';
    } else if (k <= 336) {
      kScore = Math.round(85 + (1 - Math.abs(k - 240) / 96) * 15);
      kStatus = 'Optimal';
    } else {
      kScore = Math.max(75, Math.round(100 - ((k - 336) / 150) * 20));
      kStatus = 'High';
    }

    let phScore = 90;
    let phStatus = 'Neutral';
    if (ph < 5.5) {
      phScore = 50;
      phStatus = 'Strongly Acidic';
    } else if (ph < 6.5) {
      phScore = 75;
      phStatus = 'Slightly Acidic';
    } else if (ph <= 7.5) {
      phScore = 98;
      phStatus = 'Ideal Neutral';
    } else if (ph <= 8.5) {
      phScore = 78;
      phStatus = 'Moderately Alkaline';
    } else {
      phScore = 48;
      phStatus = 'Strongly Alkaline';
    }

    let ocScore = 80;
    let ocStatus = 'Medium';
    if (oc < 0.4) {
      ocScore = 45;
      ocStatus = 'Low';
    } else if (oc <= 0.75) {
      ocScore = 80;
      ocStatus = 'Optimal Medium';
    } else {
      ocScore = 95;
      ocStatus = 'Rich';
    }

    const totalScore = Math.min(
      100,
      Math.max(
        15,
        Math.round(
          nScore * 0.25 +
          pScore * 0.20 +
          kScore * 0.20 +
          phScore * 0.20 +
          ocScore * 0.15
        )
      )
    );

    let status = 'Good';
    if (totalScore >= 80) status = 'Excellent';
    else if (totalScore >= 65) status = 'Good';
    else if (totalScore >= 50) status = 'Moderate';
    else status = 'Deficient';

    const deficiencies = [];
    if (n < 280) {
      deficiencies.push({
        nutrient: 'Nitrogen (N)',
        severity: n < 140 ? 'Critical' : 'Moderate',
        impact: 'Chlorosis in older lower leaves, stunted vegetative growth, reduced tillering.',
      });
    }
    if (p < 23) {
      deficiencies.push({
        nutrient: 'Phosphorus (P)',
        severity: p < 12 ? 'Critical' : 'Moderate',
        impact: 'Poor root anchoring, purplish discoloration along leaf margins, delayed flowering.',
      });
    }
    if (k < 144) {
      deficiencies.push({
        nutrient: 'Potassium (K)',
        severity: k < 110 ? 'Critical' : 'Moderate',
        impact: 'Marginal leaf scorch, weak stalk strength leading to crop lodging, lower pest immunity.',
      });
    }
    if (ph < 6.0) {
      deficiencies.push({
        nutrient: 'Soil pH (Acidic)',
        severity: 'Moderate',
        impact: 'Aluminum/iron toxicity risk, reduced phosphorus and molybdenum availability.',
      });
    } else if (ph > 8.0) {
      deficiencies.push({
        nutrient: 'Soil pH (Alkaline/Calcareous)',
        severity: 'Moderate',
        impact: 'Micronutrient lockup (zinc, iron, manganese), salt accumulation.',
      });
    }
    if (oc < 0.5) {
      deficiencies.push({
        nutrient: 'Organic Carbon (OC)',
        severity: 'Moderate',
        impact: 'Sub-optimal biological microbial activity, poor water retention in root zone.',
      });
    }

    const chemicalRecs = [];
    if (n < 280) {
      const ureaDose = Math.max(35, Math.round((280 - n) * 0.45 + 30));
      chemicalRecs.push({
        fertilizer: 'Urea (46% N)',
        dosage: `${ureaDose} kg/acre`,
        timing: 'Apply in 2 split doses: 50% at tillering and 50% at panicle initiation.',
        note: 'Apply during cool morning or evening hours with immediate light irrigation.',
      });
    }
    if (p < 23) {
      const dapDose = Math.max(30, Math.round((23 - p) * 1.1 + 25));
      chemicalRecs.push({
        fertilizer: 'DAP (18:46:0) or SSP (16% P2O5)',
        dosage: `${dapDose} kg DAP or 100 kg SSP per acre`,
        timing: 'Apply 100% as basal dose placed 4-5 cm below seed during field preparation.',
        note: 'DAP provides starter nitrogen along with bio-available water-soluble phosphate.',
      });
    }
    if (k < 144) {
      const mopDose = Math.max(20, Math.round((144 - k) * 0.35 + 20));
      chemicalRecs.push({
        fertilizer: 'MOP (Muriate of Potash 60% K2O)',
        dosage: `${mopDose} kg/acre`,
        timing: 'Apply at sowing or root crown stage.',
        note: 'Crucial for grain filling, drought resistance, and stalk stiffness.',
      });
    }
    if (ph < 6.2) {
      chemicalRecs.push({
        fertilizer: 'Agricultural Lime (CaCO3)',
        dosage: '150 - 200 kg/acre',
        timing: 'Broadcast and plow 3 weeks before seed sowing.',
        note: 'Neutralizes soil acidity and unlocks fixed phosphorus.',
      });
    } else if (ph > 8.0) {
      chemicalRecs.push({
        fertilizer: 'Agricultural Gypsum (CaSO4·2H2O)',
        dosage: '100 - 150 kg/acre',
        timing: 'Broadcast evenly followed by deep leaching irrigation.',
        note: 'Displaces excess exchangeable sodium and improves soil drainage.',
      });
    }

    const organicRecs = [
      {
        input: 'Well-Decomposed Farmyard Manure (FYM)',
        dosage: '4 to 5 tonnes/acre',
        benefit: 'Replenishes soil organic carbon, improves moisture-holding capacity, and builds balanced slow-release NPK.',
      },
      {
        input: 'Enriched Vermicompost with Azotobacter & PSB',
        dosage: '1.5 to 2.0 tonnes/acre',
        benefit: 'Supplies bio-available plant nutrients with active beneficial rhizosphere microbial populations.',
      },
      {
        input: 'Neem Seed Cake',
        dosage: '100 kg/acre',
        benefit: 'Acts as a natural nitrification inhibitor to prevent nitrogen leaching while controlling soil-borne nematodes.',
      },
    ];

    if (p < 23) {
      organicRecs.push({
        input: 'Rock Phosphate + Phosphate Solubilizing Bacteria (PSB)',
        dosage: '50 kg Rock Phosphate + 500g PSB/acre',
        benefit: 'PSB secretes organic acids that solubilize insoluble rock phosphate into plant-absorbable orthophosphate.',
      });
    }

    if (k < 144) {
      organicRecs.push({
        input: 'Bio-Potash (Frateuria aurantia) & Hardwood Ash',
        dosage: '500 ml liquid bio-potash + 80 kg clean wood ash/acre',
        benefit: 'Mobilizes insoluble potash minerals locked in soil clay lattices without chemical salt buildup.',
      });
    }

    return {
      score: totalScore,
      status,
      parameters: {
        nitrogen: { value: n, unit: 'kg/ha', status: nStatus, score: nScore, optimalRange: '280 - 560' },
        phosphorus: { value: p, unit: 'kg/ha', status: pStatus, score: pScore, optimalRange: '23 - 56' },
        potassium: { value: k, unit: 'kg/ha', status: kStatus, score: kScore, optimalRange: '144 - 336' },
        pH: { value: ph, unit: 'pH', status: phStatus, score: phScore, optimalRange: '6.5 - 7.5' },
        organicCarbon: { value: oc, unit: '%', status: ocStatus, score: ocScore, optimalRange: '0.50 - 0.75' },
        moisture: { value: moist, unit: '%', optimalRange: '15 - 25' },
      },
      crop,
      soilType,
      deficiencies,
      recommendations: {
        chemical: chemicalRecs,
        organic: organicRecs,
      },
    };
  },

  parseRawTextFallback: (text = '') => {
    if (!text || typeof text !== 'string') return null;
    const extractVal = (regexes) => {
      for (const rx of regexes) {
        const match = text.match(rx);
        if (match && match[1] && !isNaN(parseFloat(match[1]))) {
          return parseFloat(match[1]);
        }
      }
      return null;
    };

    const nitrogen = extractVal([
      /(?:Available\s+)?Nitrogen(?:\s*\([A-Za-z]+\))?[\s:=]+(\d+\.?\d*)/i,
      /\bN(?:\s*\(Available\))?[\s:=]+(\d+\.?\d*)/i,
      /\bN[\s:=]+(\d+\.?\d*)/i,
    ]);
    const phosphorus = extractVal([
      /(?:Available\s+)?Phosphorus(?:\s*\([A-Za-z0-9]+\))?[\s:=]+(\d+\.?\d*)/i,
      /\bP(?:2O5)?(?:\s*\(Available\))?[\s:=]+(\d+\.?\d*)/i,
      /\bP[\s:=]+(\d+\.?\d*)/i,
    ]);
    const potassium = extractVal([
      /(?:Available\s+)?Potassium(?:\s*\([A-Za-z0-9]+\))?[\s:=]+(\d+\.?\d*)/i,
      /\bK(?:2O)?(?:\s*\(Available\))?[\s:=]+(\d+\.?\d*)/i,
      /\bK[\s:=]+(\d+\.?\d*)/i,
    ]);
    const pH = extractVal([
      /(?:Soil\s*Reaction|pH)(?:\s*\([^)]*\))?[\s:=]+(\d+\.?\d*)/i,
      /\bpH[\s:=]+(\d+\.?\d*)/i,
    ]);
    const organicCarbon = extractVal([
      /(?:Organic\s*Carbon|OC)(?:\s*\([^)]*\))?[\s:=]+(\d+\.?\d*)/i,
      /\bOC[\s:=]+(\d+\.?\d*)/i,
    ]);
    const moisture = extractVal([
      /Moisture(?:\s*\([^)]*\))?[\s:=]+(\d+\.?\d*)/i,
    ]);

    if ([nitrogen, phosphorus, potassium, pH, organicCarbon, moisture].every((v) => v === null)) {
      return null;
    }

    return {
      ...(nitrogen !== null ? { nitrogen } : {}),
      ...(phosphorus !== null ? { phosphorus } : {}),
      ...(potassium !== null ? { potassium } : {}),
      ...(pH !== null ? { pH } : {}),
      ...(organicCarbon !== null ? { organicCarbon } : {}),
      ...(moisture !== null ? { moisture } : {}),
    };
  },
};

export default soilService;
