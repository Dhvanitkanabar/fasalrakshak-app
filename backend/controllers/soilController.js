import SoilReport from '../models/SoilReport.js';

export const calculateSoilHealth = ({
  nitrogen = 220,
  phosphorus = 35,
  potassium = 190,
  pH = 7.1,
  organicCarbon = 0.65,
  moisture = 15,
  crop = 'General',
  soilType = 'Alluvial',
}) => {
  const n = Number(nitrogen);
  const p = Number(phosphorus);
  const k = Number(potassium);
  const ph = Number(pH);
  const oc = Number(organicCarbon);
  const moist = Number(moisture);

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
      timing: 'Apply in 2 split doses: 50% at 21 days after sowing (tillering) and 50% at panicle initiation.',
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
      practice: 'Well-Decomposed Farmyard Manure (FYM)',
      input: 'Well-Decomposed Farmyard Manure (FYM)',
      dosage: '4 to 5 tonnes/acre',
      timing: 'Incorporate 3 weeks before sowing during primary tillage',
      benefit: 'Replenishes soil organic carbon, improves moisture-holding capacity, and builds balanced slow-release NPK.',
    },
    {
      practice: 'Enriched Vermicompost with Azotobacter & PSB',
      input: 'Enriched Vermicompost with Azotobacter & PSB',
      dosage: '1.5 to 2.0 tonnes/acre',
      timing: 'Apply at sowing in seed furrow or as root-zone dressing',
      benefit: 'Supplies bio-available plant nutrients with active beneficial rhizosphere microbial populations.',
    },
    {
      practice: 'Neem Seed Cake',
      input: 'Neem Seed Cake',
      dosage: '100 kg/acre',
      timing: 'Mix with basal fertilizer or compost at field preparation',
      benefit: 'Acts as a natural nitrification inhibitor to prevent nitrogen leaching while controlling soil-borne nematodes.',
    },
  ];

  if (p < 23) {
    organicRecs.push({
      practice: 'Rock Phosphate + Phosphate Solubilizing Bacteria (PSB)',
      input: 'Rock Phosphate + Phosphate Solubilizing Bacteria (PSB)',
      dosage: '50 kg Rock Phosphate + 500g PSB/acre',
      timing: 'Incorporate during field preparation',
      benefit: 'PSB secretes organic acids that solubilize insoluble rock phosphate into plant-absorbable orthophosphate.',
    });
  }

  if (k < 144) {
    organicRecs.push({
      practice: 'Bio-Potash (Frateuria aurantia) & Hardwood Ash',
      input: 'Bio-Potash (Frateuria aurantia) & Hardwood Ash',
      dosage: '500 ml liquid bio-potash + 80 kg clean wood ash/acre',
      timing: 'Apply around root zone at flowering or early fruit stage',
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
};

export const analyzeSoil = async (req, res) => {
  try {
    const {
      nitrogen = 220,
      phosphorus = 35,
      potassium = 190,
      pH = 7.1,
      organicCarbon = 0.65,
      moisture = 15,
      crop = 'General',
      soilType = 'Alluvial',
    } = req.body || {};

    const analysis = calculateSoilHealth({
      nitrogen,
      phosphorus,
      potassium,
      pH,
      organicCarbon,
      moisture,
      crop,
      soilType,
    });

    return res.status(200).json({
      success: true,
      analysis,
    });
  } catch (err) {
    console.error('Soil Analysis Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to process soil analysis calculation.',
    });
  }
};

export const saveSoilReport = async (req, res) => {
  try {
    const kisanId = req.user?._id;
    if (!kisanId) {
      return res.status(401).json({ success: false, message: 'Authentication required to save soil report' });
    }

    const {
      sampleName = 'Farm Plot A',
      crop = 'Wheat',
      soilType = 'Alluvial',
      parameters,
      score,
      status,
      deficiencies = [],
      recommendations = { chemical: [], organic: [] },
      reportSource = 'manual',
    } = req.body;

    if (!parameters || score === undefined) {
      return res.status(400).json({ success: false, message: 'Missing parameters or calculated score' });
    }

    const report = new SoilReport({
      kisanId,
      sampleName,
      crop,
      soilType,
      parameters: {
        nitrogen: Number(parameters.nitrogen?.value || parameters.nitrogen || 220),
        phosphorus: Number(parameters.phosphorus?.value || parameters.phosphorus || 35),
        potassium: Number(parameters.potassium?.value || parameters.potassium || 190),
        pH: Number(parameters.pH?.value || parameters.pH || 7.0),
        organicCarbon: Number(parameters.organicCarbon?.value || parameters.organicCarbon || 0.65),
        moisture: Number(parameters.moisture?.value || parameters.moisture || 15),
      },
      score: Number(score),
      status: status || 'Good',
      deficiencies,
      recommendations,
      reportSource,
    });

    const saved = await report.save();

    return res.status(201).json({
      success: true,
      message: 'Soil report saved to farm archive successfully.',
      report: saved,
    });
  } catch (err) {
    console.error('Save Soil Report Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Database error saving soil report.',
    });
  }
};

export const getSoilHistory = async (req, res) => {
  try {
    const kisanId = req.user?._id;
    if (!kisanId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const reports = await SoilReport.find({ kisanId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    return res.status(200).json({
      success: true,
      reports,
      total: reports.length,
    });
  } catch (err) {
    console.error('Get Soil History Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve soil report history.',
    });
  }
};

export const ocrExtract = async (req, res) => {
  try {
    const { rawText = '', fileName = 'report.pdf' } = req.body || {};

    if (!rawText || typeof rawText !== 'string' || rawText.trim().length < 5) {
      return res.status(200).json({
        success: false,
        ocrSupported: false,
        extracted: null,
        fileName,
        message: 'No readable report text supplied. Automated binary PDF/image OCR is not enabled on this server; please enter values manually.',
      });
    }

    const text = rawText;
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

    const parsedAny = [nitrogen, phosphorus, potassium, pH, organicCarbon, moisture].some(
      (v) => v !== null
    );

    if (!parsedAny) {
      return res.status(200).json({
        success: false,
        ocrSupported: false,
        extracted: null,
        fileName,
        message: 'Could not detect NPK, pH, or Organic Carbon values in the text. Binary PDF/image OCR is not enabled; please enter values manually.',
      });
    }

    const extracted = {
      ...(nitrogen !== null ? { nitrogen } : {}),
      ...(phosphorus !== null ? { phosphorus } : {}),
      ...(potassium !== null ? { potassium } : {}),
      ...(pH !== null ? { pH } : {}),
      ...(organicCarbon !== null ? { organicCarbon } : {}),
      ...(moisture !== null ? { moisture } : {}),
    };

    return res.status(200).json({
      success: true,
      ocrSupported: true,
      extracted,
      fileName,
    });
  } catch (err) {
    console.error('OCR Extraction Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Could not extract soil values from text input.',
    });
  }
};
