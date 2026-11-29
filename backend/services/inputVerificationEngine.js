import { INPUT_REGISTRIES } from '../data/inputRegistry.js';

export const VERIFICATION_STATUS = {
  VERIFIED_REFERENCE: 'VERIFIED_REFERENCE',
  INFORMATION_MISMATCH: 'INFORMATION_MISMATCH',
  NOT_FOUND: 'NOT_FOUND',
  UNABLE_TO_VERIFY: 'UNABLE_TO_VERIFY',
};

export const verifyAgriculturalInput = ({
  category,
  productName,
  manufacturer,
  batchNumber,
  registrationNumber,
  barcode,
}) => {
  const normCat = String(category || '').trim().toLowerCase();
  const normProd = String(productName || '').trim();
  const normMfg = String(manufacturer || '').trim();
  const normBatch = String(batchNumber || '').trim();
  const normReg = String(registrationNumber || '').trim();
  const normBarcode = String(barcode || '').trim();

  const nowIso = new Date().toISOString();

  if (!normProd && !normReg && !normBatch && !normBarcode) {
    return {
      verificationStatus: VERIFICATION_STATUS.UNABLE_TO_VERIFY,
      statusTitle: {
        en: 'Insufficient Information to Verify',
        gu: 'ચકાસણી માટે અપૂરતી માહિતી',
        hi: 'सत्यापन हेतु अपर्याप्त जानकारी',
      },
      statusExplanation: {
        en: 'Please provide at least a Product Name, Registration Number, or Batch/Lot Number to cross-reference with official registries.',
        gu: 'કૃપા કરીને સત્તાવાર રજિસ્ટ્રી સાથે ચકાસવા માટે ઓછામાં ઓછું ઉત્પાદન નામ, નોંધણી નંબર અથવા બેચ નંબર દાખલ કરો.',
        hi: 'कृपया आधिकारिक रजिस्ट्री से मिलान करने के लिए कम से कम उत्पाद का नाम, पंजीकरण संख्या या बैच नंबर दर्ज करें।',
      },
      matchingFields: [],
      discrepancies: ['No verifiable identification fields provided'],
      sourceReference: {
        name: 'Central & State Regulatory Portals',
        organization: 'CIBRC / FCO / GSSCA',
        regulatoryAct: 'Statutory Agricultural Acts of India',
        officialPortalUrl: 'https://agricoop.nic.in',
        lastVerifiedDate: '2026-03-01',
      },
      verifiedAt: nowIso,
    };
  }

  if (normCat === 'seed') {
    const registry = INPUT_REGISTRIES.seeds;
    const matchingSeed = registry.find((s) => {
      const q = normProd.toLowerCase();
      return (
        s.varietyName.toLowerCase().includes(q) ||
        s.crop.toLowerCase().includes(q) ||
        (normReg && s.officialNotificationNumber.toLowerCase().includes(normReg.toLowerCase()))
      );
    });

    if (!matchingSeed) {
      return {
        verificationStatus: VERIFICATION_STATUS.NOT_FOUND,
        statusTitle: {
          en: 'No Matching Certified Seed Record Found',
          gu: 'પ્રમાણિત બિયારણની કોઈ નોંધ મળી નથી',
          hi: 'प्रमाणित बीज का कोई रिकॉर्ड नहीं मिला',
        },
        statusExplanation: {
          en: `The seed variety "${normProd}" could not be matched against the Gujarat State Seed Certification Agency (GSSCA) gazetted notifications list.`,
          gu: `બિયારણ "${normProd}" ની ગુજરાત રાજ્ય બિયારણ પ્રમાણન એજન્સી (GSSCA) ના સત્તાવાર ગેઝેટમાં કોઈ નોંધ મળી નથી.`,
          hi: `बीज "${normProd}" का गुजरात राज्य बीज प्रमाणन एजेंसी (GSSCA) की सूची में कोई रिकॉर्ड नहीं मिला।`,
        },
        matchingFields: [],
        discrepancies: ['Variety or notification number absent from official certified registry'],
        sourceReference: {
          name: 'Gujarat State Seed Certification Agency Registry',
          organization: 'GSSCA, Government of Gujarat',
          regulatoryAct: 'Seeds Act, 1966 & Seeds (Control) Order, 1983',
          officialPortalUrl: 'https://gssca.gujarat.gov.in',
          lastVerifiedDate: '2026-03-01',
        },
        verifiedAt: nowIso,
      };
    }

    const matchingFields = [`Crop Variety: ${matchingSeed.varietyName}`, `Certifying Agency: ${matchingSeed.certifyingAgency}`];
    const discrepancies = [];

    if (normReg && matchingSeed.officialNotificationNumber.toLowerCase().includes(normReg.toLowerCase())) {
      matchingFields.push(`Official Notification: ${matchingSeed.officialNotificationNumber}`);
    }

    let hasBatchMismatch = false;
    if (normBatch) {
      const matchesPrefix = matchingSeed.validLotPrefixes.some((pfx) => normBatch.toUpperCase().startsWith(pfx));
      if (matchesPrefix) {
        matchingFields.push(`Valid GSSCA Lot Number Format: ${normBatch}`);
      } else {
        discrepancies.push(`Submitted lot/tag number "${normBatch}" does not match GSSCA approved lot format (${matchingSeed.validLotPrefixes.join(', ')})`);
        hasBatchMismatch = true;
      }
    }

    if (normMfg) {
      const isApprovedProducer = matchingSeed.authorizedProducers.some((p) => p.toLowerCase().includes(normMfg.toLowerCase()));
      if (isApprovedProducer) {
        matchingFields.push(`Authorized Seed Producer: ${normMfg}`);
      } else {
        discrepancies.push(`Producer "${normMfg}" is not listed as a recognized institutional multiplier for ${matchingSeed.varietyName}`);
      }
    }

    const isMismatch = hasBatchMismatch;
    const finalStatus = isMismatch ? VERIFICATION_STATUS.INFORMATION_MISMATCH : VERIFICATION_STATUS.VERIFIED_REFERENCE;

    return {
      verificationStatus: finalStatus,
      statusTitle: isMismatch
        ? {
            en: 'Seed Reference Mismatch Detected',
            gu: 'બિયારણ વિગતમાં વિસંગતતા જણાઈ',
            hi: 'बीज विवरण में विसंगति पाई गई',
          }
        : {
            en: 'Verified Reference: GSSCA Certified Seed',
            gu: 'ચકાસાયેલ સંદર્ભ: GSSCA પ્રમાણિત બિયારણ',
            hi: 'सत्यापित संदर्भ: GSSCA प्रमाणित बीज',
          },
      statusExplanation: isMismatch
        ? {
            en: `The variety is registered, but the lot sequence or producer information contradicts GSSCA statutory certification standards.`,
            gu: `જાત નોંધાયેલ છે, પરંતુ લોટ નંબર અથવા ઉત્પાદકની વિગતમાં સત્તાવાર ધોરણો મુજબ તફાવત જણાય છે.`,
            hi: `किस्म पंजीकृत है, लेकिन लॉट नंबर या उत्पादक की जानकारी में सरकारी मानकों से विसंगति है।`,
          }
        : {
            en: `Matching certified seed record confirmed in GSSCA registry for ${matchingSeed.crop} (${matchingSeed.varietyName}). Minimum germination standard: ${matchingSeed.minimumGerminationPercent}%.`,
            gu: `${matchingSeed.crop} (${matchingSeed.varietyName}) માટે GSSCA રજિસ્ટ્રીમાં માન્ય પ્રમાણિત બિયારણની નોંધ મળી છે. ન્યૂનતમ ઉગાવો ધોરણ: ${matchingSeed.minimumGerminationPercent}%.`,
            hi: `${matchingSeed.crop} (${matchingSeed.varietyName}) के लिए GSSCA में प्रमाणित बीज रिकॉर्ड मिला। न्यूनतम अंकुरण मानक: ${matchingSeed.minimumGerminationPercent}%।`,
          },
      matchingFields,
      discrepancies,
      sourceReference: {
        name: 'GSSCA State Seed Certification Database',
        organization: matchingSeed.certifyingAgency,
        regulatoryAct: matchingSeed.statutoryAct,
        officialPortalUrl: matchingSeed.officialPortalUrl,
        lastVerifiedDate: '2026-03-01',
      },
      verifiedAt: nowIso,
    };
  }

  if (normCat === 'fertilizer') {
    const registry = INPUT_REGISTRIES.fertilizers;
    const matchingFert = registry.find((f) => {
      const q = normProd.toLowerCase();
      return (
        f.productName.toLowerCase().includes(q) ||
        f.commonName.toLowerCase().includes(q) ||
        (q.includes('urea') && f.id === 'fert_neem_coated_urea') ||
        (q.includes('dap') && f.id === 'fert_dap_18_46_0') ||
        (q.includes('mop') && f.id === 'fert_mop_0_0_60') ||
        (q.includes('npk') && f.id === 'fert_npk_12_32_16')
      );
    });

    if (!matchingFert) {
      return {
        verificationStatus: VERIFICATION_STATUS.NOT_FOUND,
        statusTitle: {
          en: 'No Matching FCO Schedule Grade Found',
          gu: 'FCO શેડ્યૂલમાં માન્ય ખાતર મળ્યું નથી',
          hi: 'एफसीओ अनुसूची में कोई पंजीकृत उर्वरक नहीं मिला',
        },
        statusExplanation: {
          en: `"${normProd}" does not correspond to an approved fertilizer grade under Schedule I of the Fertiliser (Control) Order, 1985.`,
          gu: `"${normProd}" ખાતર નિયંત્રણ હુકમ (FCO ૧૯૮૫) ના શેડ્યૂલ ૧ માં માન્ય ગ્રેડ તરીકે નોંધાયેલ નથી.`,
          hi: `"${normProd}" उर्वरक नियंत्रण आदेश (FCO 1985) की अनुसूची 1 के तहत स्वीकृत ग्रेड से मेल नहीं खाता।`,
        },
        matchingFields: [],
        discrepancies: ['Unregistered chemical fertilizer grade under FCO 1985'],
        sourceReference: {
          name: 'Fertiliser (Control) Order 1985 Schedule I Database',
          organization: 'Department of Fertilizers, Ministry of Chemicals & Fertilizers',
          regulatoryAct: 'Essential Commodities Act, 1955',
          officialPortalUrl: 'https://urvarak.nic.in',
          lastVerifiedDate: '2026-03-01',
        },
        verifiedAt: nowIso,
      };
    }

    const matchingFields = [`FCO Standard Grade: ${matchingFert.fcoScheduleStandard}`, `Product: ${matchingFert.productName}`];
    const discrepancies = [];

    let hasMfgMismatch = false;
    if (normMfg) {
      const matchedMfg = matchingFert.approvedManufacturers.find((m) =>
        m.name.toLowerCase().includes(normMfg.toLowerCase()) || normMfg.toLowerCase().includes(m.name.toLowerCase().split(' ')[0])
      );
      if (matchedMfg) {
        matchingFields.push(`Authorized Manufacturer: ${matchedMfg.name} (${matchedMfg.manufacturingUnit})`);
        if (normReg && normReg.toUpperCase().startsWith(matchedMfg.licensePrefix)) {
          matchingFields.push(`Valid Manufacturing License Prefix: ${normReg}`);
        }
      } else {
        discrepancies.push(`Manufacturer "${normMfg}" is not an empaneled primary producer of ${matchingFert.commonName} under Gujarat state allocations`);
        hasMfgMismatch = true;
      }
    }

    const isMismatch = hasMfgMismatch;
    const finalStatus = isMismatch ? VERIFICATION_STATUS.INFORMATION_MISMATCH : VERIFICATION_STATUS.VERIFIED_REFERENCE;

    return {
      verificationStatus: finalStatus,
      statusTitle: isMismatch
        ? {
            en: 'Fertilizer License Mismatch',
            gu: 'ખાતર ઉત્પાદક લાયસન્સમાં વિસંગતતા',
            hi: 'उर्वरक लाइसेंस में विसंगति',
          }
        : {
            en: 'Verified Reference: FCO Approved Fertilizer Grade',
            gu: 'ચકાસાયેલ સંદર્ભ: FCO માન્ય ખાતર ગ્રેડ',
            hi: 'सत्यापित संदर्भ: FCO स्वीकृत उर्वरक ग्रेड',
          },
      statusExplanation: isMismatch
        ? {
            en: `The fertilizer grade exists under FCO, but the claimed manufacturer or licensing credential does not match authorized production units.`,
            gu: `આ ખાતર ગ્રેડ FCO માં ઉપલબ્ધ છે પરંતુ ઉત્પાદક અથવા લાયસન્સની વિગતો અધિકૃત એકમો સાથે મેળ ખાતી નથી.`,
            hi: `उर्वरक ग्रेड एफसीओ में मौजूद है परंतु उत्पादक या लाइसेंस का विवरण अधिकृत इकाइयों से मेल नहीं खाता।`,
          }
        : {
            en: `Valid specification match under Fertiliser (Control) Order, 1985 (${matchingFert.fcoScheduleStandard}). Standard bag weight: ${matchingFert.standardBagWeightKg} kg.`,
            gu: `ખાતર નિયંત્રણ હુકમ (FCO ૧૯૮૫) ના ધોરણો મુજબ માન્ય ખાતર નોંધાયેલ છે. પ્રમાણિત બેગ વજન: ${matchingFert.standardBagWeightKg} કિ.ગ્રા.`,
            hi: `उर्वरक नियंत्रण आदेश (FCO 1985) के तहत मानक विनिर्देश सत्यापित हैं। मानक बोरी वजन: ${matchingFert.standardBagWeightKg} किग्रा।`,
          },
      matchingFields,
      discrepancies,
      sourceReference: {
        name: 'Urvarak National Fertilizer Database & FCO 1985',
        organization: 'Department of Fertilizers, Govt of India',
        regulatoryAct: matchingFert.statutoryAct,
        officialPortalUrl: matchingFert.officialPortalUrl,
        lastVerifiedDate: '2026-03-01',
      },
      verifiedAt: nowIso,
    };
  }

  if (normCat === 'pesticide') {
    const registry = INPUT_REGISTRIES.pesticides;
    const matchingPest = registry.find((p) => {
      const q = normProd.toLowerCase();
      const inChemical = p.chemicalName.toLowerCase().includes(q);
      const inBrand = p.brandNames.some((b) => b.toLowerCase().includes(q) || q.includes(b.toLowerCase()));
      const inCir = normReg && p.cibrcRegistrationNumber.toLowerCase().includes(normReg.toLowerCase());
      return inChemical || inBrand || inCir;
    });

    if (!matchingPest) {
      return {
        verificationStatus: VERIFICATION_STATUS.NOT_FOUND,
        statusTitle: {
          en: 'No Matching CIBRC Pesticide Registration Found',
          gu: 'CIBRC પોર્ટલ પર જંતુનાશકની કોઈ નોંધ મળી નથી',
          hi: 'सीआईबीआरसी पोर्टल पर कीटनाशक का कोई रिकॉर्ड नहीं मिला',
        },
        statusExplanation: {
          en: `"${normProd}" could not be matched against the Central Insecticides Board & Registration Committee (CIBRC) approved formulations list. Beware of spurious or unregistered chemical formulations.`,
          gu: `"${normProd}" ની સેન્ટ્રલ ઇન્સેક્ટીસાઇડ્સ બોર્ડ (CIBRC) ના માન્ય લિસ્ટમાં કોઈ નોંધ મળી નથી. નકલી અથવા બિન-નોંધાયેલ દવાથી સાવધાન રહો.`,
          hi: `"${normProd}" का केंद्रीय कीटनाशक बोर्ड (CIBRC) की सूची में कोई रिकॉर्ड नहीं मिला। नकली या गैर-पंजीकृत दवाओं से सावधान रहें।`,
        },
        matchingFields: [],
        discrepancies: ['Unregistered pesticide formulation or invalid CIR number under Insecticides Act 1968'],
        sourceReference: {
          name: 'CIBRC National Pesticide Registration Database',
          organization: 'Central Insecticides Board & Registration Committee (DPPQS)',
          regulatoryAct: 'Insecticides Act, 1968 & Rules, 1971',
          officialPortalUrl: 'http://cibrc.nic.in',
          lastVerifiedDate: '2026-03-01',
        },
        verifiedAt: nowIso,
      };
    }

    const matchingFields = [`Approved Chemical Active: ${matchingPest.chemicalName}`, `Toxicity Classification: ${matchingPest.toxicityColorCode}`];
    const discrepancies = [];

    let hasCirMismatch = false;
    if (normReg) {
      const isCirValid = matchingPest.validCirPrefixes.some((pfx) => normReg.toUpperCase().startsWith(pfx)) ||
                         matchingPest.cibrcRegistrationNumber.toLowerCase() === normReg.toLowerCase();
      if (isCirValid) {
        matchingFields.push(`Valid CIBRC CIR Number: ${normReg}`);
      } else {
        discrepancies.push(`Submitted registration number "${normReg}" does not match approved CIBRC CIR sequence (${matchingPest.cibrcRegistrationNumber})`);
        hasCirMismatch = true;
      }
    }

    if (normMfg) {
      const isApprovedRegistrant = matchingPest.licensedRegistrants.some((r) =>
        r.name.toLowerCase().includes(normMfg.toLowerCase()) || normMfg.toLowerCase().includes(r.name.toLowerCase().split(' ')[0])
      );
      if (isApprovedRegistrant) {
        matchingFields.push(`Licensed Chemical Formulator: ${normMfg}`);
      } else {
        discrepancies.push(`Manufacturer "${normMfg}" is not listed as an authorized primary CIBRC registrant for ${matchingPest.chemicalName}`);
      }
    }

    const isMismatch = hasCirMismatch;
    const finalStatus = isMismatch ? VERIFICATION_STATUS.INFORMATION_MISMATCH : VERIFICATION_STATUS.VERIFIED_REFERENCE;

    return {
      verificationStatus: finalStatus,
      statusTitle: isMismatch
        ? {
            en: 'CIBRC Registration Discrepancy',
            gu: 'CIBRC નોંધણી નંબરમાં વિસંગતતા',
            hi: 'सीआईबीआरसी पंजीकरण में विसंगति',
          }
        : {
            en: 'Verified Reference: CIBRC Registered Formulation',
            gu: 'ચકાસાયેલ સંદર્ભ: CIBRC માન્ય જંતુનાશક દવા',
            hi: 'सत्यापित संदर्भ: CIBRC पंजीकृत कीटनाशक दवा',
          },
      statusExplanation: isMismatch
        ? {
            en: `The active ingredient is registered with CIBRC, but the submitted CIR registration number or manufacturer does not match approved statutory records.`,
            gu: `આ કેમિકલ ઘટક CIBRC માં નોંધાયેલ છે પરંતુ સબમિટ કરેલ નોંધણી નંબર અથવા કંપનીની વિગત સરકારી રેકોર્ડ સાથે મળતી આવતી નથી.`,
            hi: `सक्रिय घटक सीआईबीआरसी में पंजीकृत है लेकिन प्रस्तुत पंजीकरण संख्या या कंपनी का विवरण मेल नहीं खाता।`,
          }
        : {
            en: `Matching regulatory entry verified with Central Insecticides Board (CIR No: ${matchingPest.cibrcRegistrationNumber}). Approved crops include: ${matchingPest.approvedTargetCrops.join(', ')}.`,
            gu: `સેન્ટ્રલ ઇન્સેક્ટીસાઇડ્સ બોર્ડ (CIBRC) માં માન્ય નોંધણી નં. ${matchingPest.cibrcRegistrationNumber} સાથે મેળ મળ્યો છે. માન્ય પાકો: ${matchingPest.approvedTargetCrops.join(', ')}.`,
            hi: `केंद्रीय कीटनाशक बोर्ड में वैध पंजीकरण (CIR No: ${matchingPest.cibrcRegistrationNumber}) सत्यापित हुआ है। अनुशंसित फसलें: ${matchingPest.approvedTargetCrops.join(', ')}।`,
          },
      matchingFields,
      discrepancies,
      sourceReference: {
        name: 'CIBRC Official Pesticides Registry',
        organization: 'Directorate of Plant Protection, Quarantine & Storage, Ministry of Agriculture',
        regulatoryAct: matchingPest.statutoryAct,
        officialPortalUrl: matchingPest.cibrcPortalUrl,
        lastVerifiedDate: '2026-03-01',
      },
      verifiedAt: nowIso,
    };
  }

  return {
    verificationStatus: VERIFICATION_STATUS.UNABLE_TO_VERIFY,
    statusTitle: {
      en: 'Unrecognized Product Category',
      gu: 'અજાણ્યો ઉત્પાદન પ્રકાર',
      hi: 'अपरिचित उत्पाद श्रेणी',
    },
    statusExplanation: {
      en: 'Please select category as Seed, Fertilizer, or Pesticide.',
      gu: 'કૃપા કરીને બિયારણ, ખાતર અથવા દવા શ્રેણી પસંદ કરો.',
      hi: 'कृपया बीज, खाद या कीटनाशक श्रेणी का चयन करें।',
    },
    matchingFields: [],
    discrepancies: ['Invalid category specified'],
    sourceReference: {
      name: 'Central Agricultural Database',
      organization: 'Ministry of Agriculture',
      regulatoryAct: 'Statutory Standards',
      officialPortalUrl: 'https://agricoop.nic.in',
      lastVerifiedDate: '2026-03-01',
    },
    verifiedAt: nowIso,
  };
};

export default {
  VERIFICATION_STATUS,
  verifyAgriculturalInput,
};
