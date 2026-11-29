import { GOVERNMENT_SCHEMES, getSchemeById } from '../data/governmentSchemes.js';

export const EVALUATION_STATUS = {
  POTENTIALLY_ELIGIBLE: 'POTENTIALLY_ELIGIBLE',
  MORE_INFO_REQUIRED: 'MORE_INFO_REQUIRED',
  NOT_ELIGIBLE: 'NOT_ELIGIBLE',
};

export const evaluateSchemeEligibility = (farmer, schemeId, additionalInputs = {}) => {
  const scheme = typeof schemeId === 'string' ? getSchemeById(schemeId) : schemeId;
  if (!scheme) {
    return {
      status: EVALUATION_STATUS.NOT_ELIGIBLE,
      reason: 'Scheme not found in active government registry',
      matchedConditions: [],
      missingInformation: [],
      disqualifyingReasons: ['Unknown scheme ID'],
    };
  }

  const crit = scheme.eligibilityCriteria;
  const matchedConditions = [];
  const missingInformation = [];
  const disqualifyingReasons = [];

  let parsedLandAcres = null;
  if (farmer?.landSize !== undefined && farmer?.landSize !== null && String(farmer.landSize).trim() !== '') {
    const num = parseFloat(String(farmer.landSize).replace(/[^0-9.]/g, ''));
    if (!isNaN(num)) {
      parsedLandAcres = num;
    }
  }

  if (crit.stateRequired) {
    const farmerState = farmer?.state ? String(farmer.state).trim().toLowerCase() : '';
    const reqState = crit.stateRequired.toLowerCase();
    if (farmerState && farmerState === reqState) {
      matchedConditions.push({
        field: 'state',
        label: `Resident of ${crit.stateRequired}`,
        satisfied: true,
      });
    } else if (farmerState && farmerState !== reqState) {
      disqualifyingReasons.push(`Scheme is exclusively for agricultural landholders in ${crit.stateRequired}. Your profile state is ${farmer.state || 'outside Gujarat'}.`);
    } else {
      missingInformation.push({
        key: 'state',
        question: `Confirm whether your agricultural land is situated within ${crit.stateRequired}.`,
      });
    }
  }

  if (crit.requiresLandOwnership) {
    if (parsedLandAcres !== null && parsedLandAcres > 0) {
      matchedConditions.push({
        field: 'landSize',
        label: `Landholder with ${parsedLandAcres} acres recorded in profile`,
        satisfied: true,
      });
    } else if (parsedLandAcres === 0) {
      disqualifyingReasons.push('Scheme requires agricultural land ownership. Profile records 0 acres.');
    } else {
      missingInformation.push({
        key: 'landSize',
        question: 'Enter your total cultivable land area in acres from 7/12 & 8A extract.',
      });
    }
  }

  switch (scheme.id) {
    case 'pm_kisan': {
      
      if (additionalInputs.paysIncomeTax === true) {
        disqualifyingReasons.push('Exclusion rule applies: Individuals who paid Income Tax in the previous assessment year are not eligible for PM-KISAN.');
      } else if (additionalInputs.paysIncomeTax === undefined) {
        missingInformation.push({
          key: 'paysIncomeTax',
          question: 'Did any member of your immediate farmer family pay Income Tax in the previous financial year?',
          options: ['No (Eligible)', 'Yes (Excluded)'],
        });
      } else {
        matchedConditions.push({
          field: 'taxExclusion',
          label: 'Non-income tax payee confirmed',
          satisfied: true,
        });
      }
      break;
    }

    case 'kcc_credit_card': {
      if (additionalInputs.hasLoanDefault === true) {
        disqualifyingReasons.push('Farmers with unregularized defaults on existing institutional agricultural credit are disqualified until settled.');
      } else if (additionalInputs.hasLoanDefault === undefined) {
        missingInformation.push({
          key: 'hasLoanDefault',
          question: 'Do you have any past due / defaulted agricultural loans with cooperative or commercial banks?',
          options: ['No defaults', 'Yes, active default'],
        });
      } else {
        matchedConditions.push({
          field: 'creditHistory',
          label: 'Clean institutional credit record declared',
          satisfied: true,
        });
      }
      break;
    }

    case 'pmfby_crop_insurance': {
      
      const farmerCrops = [
        ...(Array.isArray(farmer?.cropTypes) ? farmer.cropTypes : []),
        ...(Array.isArray(farmer?.activeCrops) ? farmer.activeCrops.map((c) => c.cropName) : []),
      ].map((c) => String(c).toLowerCase());

      const notified = ['cotton', 'groundnut', 'wheat', 'cumin', 'paddy', 'castor', 'mustard', 'tur', 'bajra'];
      const hasNotifiedCrop = farmerCrops.some((fc) => notified.some((nc) => fc.includes(nc)));

      if (hasNotifiedCrop) {
        matchedConditions.push({
          field: 'cropTypes',
          label: 'Cultivating notified agricultural crop in Gujarat',
          satisfied: true,
        });
      } else if (farmerCrops.length > 0) {
        missingInformation.push({
          key: 'notifiedCropConfirmation',
          question: 'Verify if your specific crop and taluka is notified under the current PMFBY Gazette notification for this season.',
        });
      } else {
        missingInformation.push({
          key: 'cropTypes',
          question: 'Select the crop you are currently cultivating in your farm profile.',
        });
      }
      break;
    }

    case 'ikhedut_tractor_mechanization': {
      if (additionalInputs.availedTractorSubsidyPast10Years === true) {
        disqualifyingReasons.push('Under Gujarat government guidelines, tractor purchase subsidy can only be availed once in 10 years per 7/12 Khata.');
      } else if (additionalInputs.availedTractorSubsidyPast10Years === undefined) {
        missingInformation.push({
          key: 'availedTractorSubsidyPast10Years',
          question: 'Have you or any co-holder in your 7/12 khata received a government tractor subsidy within the past 10 years?',
          options: ['No (Eligible)', 'Yes (Excluded)'],
        });
      } else {
        matchedConditions.push({
          field: 'subsidyInterval',
          label: 'No tractor subsidy received in past 10 years',
          satisfied: true,
        });
      }
      break;
    }

    case 'ggrc_micro_irrigation': {
      if (additionalInputs.hasAssuredWaterSource === true || farmer?.irrigationMethod) {
        matchedConditions.push({
          field: 'waterSource',
          label: 'Assured farm water source (borewell, well, canal) confirmed',
          satisfied: true,
        });
      } else if (additionalInputs.hasAssuredWaterSource === false) {
        disqualifyingReasons.push('Micro-irrigation systems require an active well, borewell, or pressurized farm pond source.');
      } else {
        missingInformation.push({
          key: 'hasAssuredWaterSource',
          question: 'Do you have an assured irrigation water source (borewell, open well, or farm pond) with an electric or solar connection?',
          options: ['Yes', 'No'],
        });
      }
      break;
    }

    case 'pm_kusum_solar_pump': {
      if (additionalInputs.hasGridElectricityOnBore === true) {
        disqualifyingReasons.push('Component-B standalone solar pumps are meant exclusively for unelectrified borewells / open wells without existing grid power.');
      } else if (additionalInputs.hasGridElectricityOnBore === false) {
        matchedConditions.push({
          field: 'offGridStatus',
          label: 'Unelectrified irrigation source confirmed for off-grid solar pump',
          satisfied: true,
        });
      } else {
        missingInformation.push({
          key: 'hasGridElectricityOnBore',
          question: 'Does your target well or borewell already have an operational agricultural electricity grid connection?',
          options: ['No (Eligible for Solar Pump)', 'Yes (Already electrified)'],
        });
      }
      break;
    }

    case 'prakrutik_kheti_gujarat': {
      if (additionalInputs.hasDesiCowWithTag === true) {
        matchedConditions.push({
          field: 'desiCow',
          label: 'Indigenous (Desi) cow with INAPH ear tag confirmed',
          satisfied: true,
        });
      } else if (additionalInputs.hasDesiCowWithTag === false) {
        disqualifyingReasons.push('Scheme requires maintenance of an indigenous (Desi) cow registered with the Animal Husbandry Department (INAPH ear tag).');
      } else {
        missingInformation.push({
          key: 'hasDesiCowWithTag',
          question: 'Do you maintain an indigenous (Desi) cow with an official yellow INAPH ear tag on your farm?',
          options: ['Yes', 'No'],
        });
      }
      break;
    }

    default:
      break;
  }

  let finalStatus;
  let summaryTitle = { en: '', gu: '', hi: '' };
  let summaryExplanation = { en: '', gu: '', hi: '' };

  if (disqualifyingReasons.length > 0) {
    finalStatus = EVALUATION_STATUS.NOT_ELIGIBLE;
    summaryTitle = {
      en: 'Appears Not Eligible Based on Current Details',
      gu: 'હાલની વિગતો મુજબ અપાત્ર જણાય છે',
      hi: 'वर्तमान जानकारी के अनुसार अपात्र प्रतीत होते हैं',
    };
    summaryExplanation = {
      en: `Based on your profile, the following criteria disqualify this application: ${disqualifyingReasons.join(' ')}`,
      gu: `તમારી વિગતો મુજબ નીચેના કારણોસર આ યોજનામાં પાત્રતા બનતી નથી: ${disqualifyingReasons.join(' ')}`,
      hi: `आपकी जानकारी के अनुसार निम्नलिखित कारणों से इस योजना में पात्रता नहीं बनती: ${disqualifyingReasons.join(' ')}`,
    };
  } else if (missingInformation.length > 0) {
    finalStatus = EVALUATION_STATUS.MORE_INFO_REQUIRED;
    summaryTitle = {
      en: 'More Information Required to Assess Eligibility',
      gu: 'પાત્રતા ચકાસવા વધુ વિગત જરૂરી છે',
      hi: 'पात्रता जांचने हेतु अतिरिक्त जानकारी आवश्यक है',
    };
    summaryExplanation = {
      en: `Some necessary criteria could not be confirmed from your profile. Please provide the missing details below.`,
      gu: `તમારી પ્રોફાઇલમાંથી કેટલીક જરૂરી માહિતી મળી નથી. કૃપા કરીને નીચે પૂછેલી વિગતો પૂર્ણ કરો.`,
      hi: `आपकी प्रोफाइल से कुछ आवश्यक जानकारी उपलब्ध नहीं है। कृपया नीचे पूछे गए विवरण प्रदान करें।`,
    };
  } else {
    finalStatus = EVALUATION_STATUS.POTENTIALLY_ELIGIBLE;
    summaryTitle = {
      en: 'Potentially Eligible (Preliminary Assessment)',
      gu: 'સંભવિત પાત્ર (પ્રારંભિક મૂલ્યાંકન)',
      hi: 'संभावित पात्र (प्रारंभिक मूल्यांकन)',
    };
    summaryExplanation = {
      en: `Your profile satisfies all primary baseline conditions for ${scheme.name}. You may proceed to prepare documents and submit formal application.`,
      gu: `${scheme.nameGu} માટે તમારી પ્રોફાઇલ પ્રાથમિક શરતો પૂર્ણ કરે છે. તમે દસ્તાવેજો તૈયાર કરી સત્તાવાર પોર્ટલ પર અરજી કરી શકો છો.`,
      hi: `${scheme.nameHi} के लिए आपकी प्रोफाइल प्राथमिक शर्तों को पूरा करती है। आप दस्तावेज तैयार कर आवेदन कर सकते हैं।`,
    };
  }

  return {
    schemeId: scheme.id,
    schemeName: scheme.name,
    status: finalStatus,
    summaryTitle,
    summaryExplanation,
    matchedConditions,
    missingInformation,
    disqualifyingReasons,
    requiredDocuments: scheme.requiredDocuments,
    officialPortalUrl: scheme.officialPortalUrl,
    officialContact: scheme.officialContact,
    lastVerifiedDate: scheme.lastVerifiedDate,
    disclaimer: {
      en: 'IMPORTANT LEGAL DISCLAIMER: This eligibility assessment is an automated informational guide based strictly on farmer-reported data. It does not constitute official approval, guarantee sanction of subsidy, or ensure insurance claim acceptance. Final eligibility and sanctioning decisions rest solely with the designated government department upon submission and physical document verification.',
      gu: 'મહત્વપૂર્ણ અસ્વીકરણ: આ પાત્રતા મૂલ્યાંકન માત્ર માર્ગદર્શન માટે છે. તે સરકારી મંજૂરી કે સબસિડી મળવાની બાંયધરી આપતું નથી. અંતિમ નિર્ણય સંબંધિત સરકારી કચેરી દ્વારા દસ્તાવેજ ચકાસણી બાદ લેવામાં આવે છે.',
      hi: 'महत्वपूर्ण अस्वीकरण: यह पात्रता मूल्यांकन केवल मार्गदर्शन के लिए है। यह किसी भी प्रकार की सरकारी मंजूरी या सब्सिडी मिलने की गारंटी नहीं देता है। अंतिम निर्णय संबंधित सरकारी विभाग द्वारा दस्तावेज सत्यापन के बाद लिया जाता है।',
    },
  };
};

export const evaluateAllSchemesForFarmer = (farmer, additionalInputsMap = {}) => {
  return GOVERNMENT_SCHEMES.map((scheme) => {
    const extra = additionalInputsMap[scheme.id] || {};
    return evaluateSchemeEligibility(farmer, scheme, extra);
  });
};

export default {
  EVALUATION_STATUS,
  evaluateSchemeEligibility,
  evaluateAllSchemesForFarmer,
};
