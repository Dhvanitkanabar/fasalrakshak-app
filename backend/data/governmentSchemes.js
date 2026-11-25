export const GOVERNMENT_SCHEMES = [
  {
    id: 'pm_kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    nameGu: 'પીએમ-કિસાન (પ્રધાનમંત્રી કિસાન સન્માન નિધિ)',
    nameHi: 'पीएम-किसान (प्रधानमंत्री किसान सम्मान निधि)',
    category: 'central',
    targetBeneficiary: 'All Landholder Farmer Families',
    department: {
      en: 'Department of Agriculture and Farmers Welfare, Ministry of Agriculture, Govt of India',
      gu: 'કૃષિ અને ખેડૂત કલ્યાણ વિભાગ, કૃષિ મંત્રાલય, ભારત સરકાર',
      hi: 'कृषि एवं किसान कल्याण विभाग, कृषि मंत्रालय, भारत सरकार',
    },
    shortDescription: {
      en: 'Income support of ₹6,000 per year in three equal installments of ₹2,000 directly into bank accounts.',
      gu: 'ખેડૂત પરિવારોને વાર્ષિક ₹૬,૦૦૦ ની સહાય ત્રણ સમાન હપ્તામાં (₹૨,૦૦૦) સીધા બેંક ખાતામાં (DBT).',
      hi: 'किसान परिवारों को ₹6,000 प्रति वर्ष की आय सहायता, ₹2,000 की तीन किस्तों में सीधे बैंक खाते में।',
    },
    benefits: {
      en: '₹6,000 per annum paid in three installments of ₹2,000 every 4 months via Direct Benefit Transfer (Aadhaar linked bank account). Helps cover initial cultivation and input purchase expenses.',
      gu: 'વાર્ષિક ₹૬,૦૦૦ ત્રણ હપ્તામાં દર ૪ મહિને આધાર લિંક્ડ બેંક ખાતામાં જમા થાય છે. બિયારણ, ખાતર જેવી ખેતી વિષયક ખરીદીમાં સહાયરૂપ બને છે.',
      hi: 'प्रति वर्ष ₹6,000 तीन किस्तों में प्रत्येक 4 माह पर आधार लिंक बैंक खाते में डीबीटी द्वारा दिए जाते हैं।',
    },
    financialAssistance: '₹6,000 / year (₹2,000 × 3 installments)',
    eligibilityCriteria: {
      requiresLandOwnership: true,
      minLandAcres: 0.01,
      maxLandAcres: null, 
      stateRequired: null, 
      exclusions: [
        'Institutional landholders',
        'Farmer families with members holding constitutional posts or retired govt servants (Class I/II/III)',
        'Income tax payees in the previous assessment year',
        'Professionals like Doctors, Engineers, Lawyers, Chartered Accountants',
      ],
      rules: {
        mustHaveAadhaar: true,
        mustHaveBankAadhaarSeeded: true,
        mustHaveLandRecord712: true,
      },
    },
    requiredDocuments: [
      {
        id: 'doc_aadhaar',
        name: 'Aadhaar Card (Linked with Mobile & Bank)',
        nameGu: 'આધાર કાર્ડ (મોબાઇલ અને બેંક સાથે લિંક)',
        nameHi: 'आधार कार्ड (मोबाइल और बैंक से लिंक)',
        isMandatory: true,
      },
      {
        id: 'doc_land_record',
        name: 'Land Record Extract (7/12 & 8A / RoR)',
        nameGu: 'જમીનના દસ્તાવેજ (૭/૧૨ અને ૮-અ ઉતારો)',
        nameHi: 'जमीन का रिकॉर्ड (7/12 और 8A नकल)',
        isMandatory: true,
      },
      {
        id: 'doc_bank_passbook',
        name: 'Bank Passbook / Account Details (NPCI Aadhaar Seeded)',
        nameGu: 'બેંક પાસબુક (NPCI આધાર સીડેડ બેંક ખાતું)',
        nameHi: 'बैंक पासबुक (NPCI आधार सीडेड बैंक खाता)',
        isMandatory: true,
      },
    ],
    applicationProcess: {
      en: '1. Register online at pmkisan.gov.in under "New Farmer Registration" or visit nearest CSC (Common Service Centre).\n2. Enter Rural/Urban status, Aadhaar number, mobile, and state.\n3. Enter land Khata/Survey number from 7/12 extract.\n4. Complete e-KYC using OTP or biometric verification.\n5. Verification is approved by District Nodal Officer / Talati.',
      gu: '૧. pmkisan.gov.in પોર્ટલ પર "New Farmer Registration" માં જાઓ અથવા નજીકના CSC સેન્ટરની મુલાકાત લો.\n૨. આધાર નંબર અને મોબાઇલ નંબર દાખલ કરો.\n૩. ૭/૧૨ ઉતારા મુજબ જમીનની વિગત (ખાતા નંબર, સર્વે નંબર) ભરો.\n૪. ઓટીપી અથવા બાયોમેટ્રિક દ્વારા e-KYC પૂર્ણ કરો.\n૫. તલાટી / જિલ્લા નોડલ અધિકારી દ્વારા ચકાસણી બાદ મંજૂરી મળશે.',
      hi: '1. pmkisan.gov.in पर "नया किसान पंजीकरण" पर जाएं या नजदीकी सीएससी केंद्र पर जाएं।\n2. आधार और मोबाइल नंबर दर्ज करें।\n3. जमीन के 7/12 रिकॉर्ड से खाता/खसरा संख्या दर्ज करें।\n4. ओटीपी या बायोमेट्रिक से ई-केवाईसी पूरा करें।\n5. सत्यापन के बाद लाभ मिलना शुरू होगा।',
    },
    officialPortalUrl: 'https://pmkisan.gov.in',
    officialContact: {
      helplinePhone: '155261 / 1800-11-5526 / 011-24300606',
      email: 'pmkisan-ict@gov.in',
      nodalOffice: 'District Agriculture Office / e-Gram Panchayat',
    },
    verifiedDeadline: null, 
    lastVerifiedDate: '2026-03-01',
    isVerifiedOfficial: true,
  },
  {
    id: 'kcc_credit_card',
    name: 'KCC (Kisan Credit Card Scheme)',
    nameGu: 'કેસીસી (કિસાન ક્રેડિટ કાર્ડ યોજના)',
    nameHi: 'केसीसी (किसान क्रेडिट कार्ड योजना)',
    category: 'credit',
    targetBeneficiary: 'All Cultivators, Tenant Farmers, Animal Husbandry & Fishery Farmers',
    department: {
      en: 'Department of Agriculture & Department of Financial Services (NABARD / RBI)',
      gu: 'કૃષિ વિભાગ અને નાણાકીય સેવા વિભાગ (નાબાર્ડ / આરબીઆઇ)',
      hi: 'कृषि विभाग एवं वित्तीय सेवाएं विभाग (नाबार्ड / आरबीआई)',
    },
    shortDescription: {
      en: 'Concessional crop loan up to ₹3 Lakh at effective 4% interest rate (with 3% prompt repayment incentive).',
      gu: 'રૂ. ૩ લાખ સુધીનું પાક ધિરાણ સમયસર ચૂકવણી પર માત્ર ૪% રાહત દરે વ્યાજ સહાય સાથે.',
      hi: '₹3 लाख तक का रियायती फसल ऋण समय पर भुगतान करने पर मात्र 4% प्रभावी ब्याज दर पर।',
    },
    benefits: {
      en: 'Institutional credit for crop cultivation, seeds, fertilizers, and harvesting. Collateral-free limit up to ₹1.60 Lakh (extended to ₹2 Lakh for tie-up arrangements). 7% base interest rate with 3% prompt repayment incentive brings net interest to only 4%. Inbuilt personal accident insurance up to ₹50,000.',
      gu: 'બિયારણ, ખાતર અને પાક ઉત્પાદન માટે સસ્તું ધિરાણ. રૂ. ૧.૬૦ લાખ સુધી કોઈપણ ગીરો (કોલેટરલ) વગર લોન. ૭% વ્યાજ દર સામે નિયમિત ભરપાઈ કરનાર ખેડૂતને ૩% વ્યાજ માફી સાથે ચોખ્ખું ૪% વ્યાજ. રૂ. ૫૦,૦૦૦ સુધીનું અકસ્માત વીમા કવચ.',
      hi: 'फसल उत्पादन, बीज और खाद के लिए सस्ता संस्थागत ऋण। ₹1.60 लाख तक बिना किसी बंधक (गारंटी) के लोन। समय पर चुकाने पर मात्र 4% ब्याज दर।',
    },
    financialAssistance: 'Credit limit up to ₹3 Lakh @ 4% net interest rate',
    eligibilityCriteria: {
      requiresLandOwnership: false, 
      minLandAcres: null,
      maxLandAcres: null,
      stateRequired: null,
      exclusions: ['Defaulters of previous agricultural institutional loans'],
      rules: {
        mustHaveIdentityProof: true,
        mustHaveCultivationProof: true,
      },
    },
    requiredDocuments: [
      {
        id: 'doc_aadhaar',
        name: 'Aadhaar Card / Voter ID',
        nameGu: 'આધાર કાર્ડ / ચૂંટણી કાર્ડ',
        nameHi: 'आधार कार्ड / पहचान पत्र',
        isMandatory: true,
      },
      {
        id: 'doc_land_712',
        name: 'Land Record (7/12 & 8A) or Crop Cultivation Certificate',
        nameGu: 'જમીન ઉતારો (૭/૧૨, ૮-અ) અથવા વાવણી દાખલો',
        nameHi: 'जमीन रिकॉर्ड (7/12, 8A) या फसल बुवाई प्रमाण पत्र',
        isMandatory: true,
      },
      {
        id: 'doc_pan_card',
        name: 'PAN Card or Form 60',
        nameGu: 'પાન કાર્ડ અથવા ફોર્મ ૬૦',
        nameHi: 'पैन कार्ड या फॉर्म 60',
        isMandatory: true,
      },
      {
        id: 'doc_photo',
        name: 'Passport Size Photograph (2 copies)',
        nameGu: 'પાસપોર્ટ સાઇઝ ફોટોગ્રાફ (૨ નકલ)',
        nameHi: 'पासपोर्ट साइज फोटो (2 प्रतियां)',
        isMandatory: true,
      },
    ],
    applicationProcess: {
      en: '1. Download simplified one-page KCC application form from myscheme.gov.in or obtain from nearest cooperative/nationalized bank.\n2. Attach 7/12 land extract and crop cultivation details.\n3. Submit to bank branch where farmer holds savings account.\n4. Bank is mandated to sanction/issue KCC card within 14 working days.',
      gu: '૧. myscheme.gov.in પરથી અથવા નજીકની બેંક/સહકારી મંડળીમાંથી એક પાનાનું સરળ કેસીસી ફોર્મ મેળવો.\n૨. જમીનનો ૭/૧૨ અને વાવેતરની વિગત જોડો.\n૩. બેંક શાખામાં જમા કરો.\n૪. બેંક ૧૪ દિવસમાં કિસાન ક્રેડિટ કાર્ડ મંજૂર કરવા બંધાયેલ છે.',
      hi: '1. myscheme.gov.in या नजदीकी बैंक शाखा से एक पेज का केसीसी फॉर्म प्राप्त करें।\n2. जमीन के दस्तावेज और फसल का विवरण संलग्न करें।\n3. बैंक शाखा में जमा करें।\n4. बैंक 14 दिनों के भीतर केसीसी जारी करता है।',
    },
    officialPortalUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    officialContact: {
      helplinePhone: '1800-180-1551 (Kisan Call Centre) / State Bank / District Cooperative Bank',
      email: 'agri-banking@nabard.org',
      nodalOffice: 'Primary Agricultural Credit Society (PACS) / Lead Bank Manager',
    },
    verifiedDeadline: null,
    lastVerifiedDate: '2026-03-01',
    isVerifiedOfficial: true,
  },
  {
    id: 'pmfby_crop_insurance',
    name: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    nameGu: 'પીએમએફબીવાય (પ્રધાનમંત્રી ફસલ બીમા યોજના)',
    nameHi: 'पीएमएफबीवाई (प्रधानमंत्री फसल बीमा योजना)',
    category: 'insurance',
    targetBeneficiary: 'All Farmers Growing Notified Crops in Notified Insurance Units',
    department: {
      en: 'Ministry of Agriculture & Farmers Welfare, Govt of India',
      gu: 'કૃષિ અને ખેડૂત કલ્યાણ મંત્રાલય, ભારત સરકાર',
      hi: 'कृषि एवं किसान कल्याण मंत्रालय, भारत सरकार',
    },
    shortDescription: {
      en: 'Comprehensive crop insurance against natural calamities: only 2% premium for Kharif, 1.5% for Rabi crops.',
      gu: 'કુદરતી આપત્તિ સામે સંપૂર્ણ પાક વીમા કવચ: ખરીફ માટે માત્ર ૨% અને રવી પાક માટે ૧.૫% પ્રીમિયમ.',
      hi: 'प्राकृतिक आपदाओं के खिलाफ व्यापक फसल बीमा: खरीफ के लिए केवल 2% और रबी फसलों के लिए 1.5% प्रीमियम।',
    },
    benefits: {
      en: 'Complete coverage from pre-sowing to post-harvest losses caused by drought, flood, inundation, pests, unseasonal cyclone, or hailstorm. Minimal farmer premium: 2% for Kharif crops (cotton, groundnut, paddy), 1.5% for Rabi crops (wheat, cumin, mustard), and 5% for commercial/horticultural crops. Balance premium subsidized by Central & State governments.',
      gu: 'દુષ્કાળ, અતિવૃષ્ટિ, પૂર, રોગ-જીવાત કે કમોસમી વરસાદ સામે વાવણીથી લઈને લણણી પછીના નુકસાન સામે સુરક્ષા. ખેડૂત પ્રીમિયમ: ખરીફ પાકો (કપાસ, મગફળી, ડાંગર) માટે ૨%, રવી પાકો (ઘઉં, જીરું, રાયડો) માટે ૧.૫% અને બાગાયતી માટે ૫%. બાકીનું પ્રીમિયમ સરકાર ભોગવે છે.',
      hi: 'सूखा, बाढ़, कीट प्रकोप या बेमौसम बारिश से नुकसान की स्थिति में पूर्ण आर्थिक सुरक्षा। किसान प्रीमियम: खरीफ के लिए 2%, रबी के लिए 1.5% और वाणिज्यिक फसलों के लिए 5%।',
    },
    financialAssistance: 'Sum Insured determined by District Level Technical Committee (DLTC) per hectare',
    eligibilityCriteria: {
      requiresLandOwnership: false,
      minLandAcres: 0.01,
      maxLandAcres: null,
      stateRequired: null,
      applicableCrops: ['cotton', 'groundnut', 'wheat', 'cumin', 'paddy', 'castor', 'mustard', 'pulses'],
      rules: {
        cropMustBeNotified: true,
        mustApplyWithinCutoffDate: true,
      },
    },
    requiredDocuments: [
      {
        id: 'doc_aadhaar',
        name: 'Aadhaar Card',
        nameGu: 'આધાર કાર્ડ',
        nameHi: 'आधार कार्ड',
        isMandatory: true,
      },
      {
        id: 'doc_land_712',
        name: '7/12 & 8A Land Extract / Sowing Declaration (Vavani Dakhlo)',
        nameGu: '૭/૧૨ અને ૮-અ ઉતારો / વાવણી પ્રમાણપત્ર',
        nameHi: '7/12 और 8A नकल / फसल बुवाई घोषणा पत्र',
        isMandatory: true,
      },
      {
        id: 'doc_bank_passbook',
        name: 'Bank Passbook / Cancelled Cheque (Active IFSC)',
        nameGu: 'બેંક પાસબુક અથવા રદ કરેલ ચેક',
        nameHi: 'बैंक पासबुक या रद्द चेक',
        isMandatory: true,
      },
      {
        id: 'doc_crop_sowing',
        name: 'Crop Sowing Certificate from Talati / Gram Sevak',
        nameGu: 'તલાટી મંત્રી / ગ્રામ સેવકનો વાવણી દાખલો',
        nameHi: 'पटवारी / ग्राम सेवक का बुवाई प्रमाण पत्र',
        isMandatory: true,
      },
    ],
    applicationProcess: {
      en: '1. Access pmfby.gov.in or download Crop Insurance App or visit local CSC / Bank / Post Office.\n2. Select State, Season (Kharif/Rabi), Year, and Scheme (PMFBY).\n3. Enter Survey number, Crop type, and sown acreage.\n4. Upload 7/12 extract and sowing certificate.\n5. Pay the nominal farmer share of premium online or at branch and collect insurance receipt with Application Policy Number.\n6. In case of crop loss, intimate claim within 72 hours via Crop Insurance App or 1800-180-1551.',
      gu: '૧. pmfby.gov.in પોર્ટલ અથવા Crop Insurance App ખોલો અથવા નજીકના CSC/બેંકમાં જાઓ.\n૨. રાજ્ય, મોસમ (ખરીફ/રવી) અને પાક પસંદ કરો.\n૩. સર્વે નંબર અને વાવેતર કરેલ જમીનનું ક્ષેત્રફળ દાખલ કરો.\n૪. ૭/૧૨ ઉતારો અને વાવણી દાખલો અપલોડ કરો.\n૫. પ્રીમિયમ રકમ ભરી વીમા પહોંચ મેળવો.\n૬. નુકસાન થાય તો ૭૨ કલાકમાં એપ અથવા ૧૮૦૦-૧૮૦-૧૫૫૧ પર ફરિયાદ નોંધાવવી.',
      hi: '1. pmfby.gov.in या क्रॉप इंश्योरेंस ऐप पर जाएं।\n2. राज्य, मौसम और फसल का चयन करें।\n3. खसरा संख्या और बोया गया रकबा भरें।\n4. दस्तावेज अपलोड करें और प्रीमियम राशि का भुगतान करें।\n5. फसल नुकसान होने पर 72 घंटे के भीतर ऐप पर सूचना देना अनिवार्य है।',
    },
    officialPortalUrl: 'https://pmfby.gov.in',
    officialContact: {
      helplinePhone: '14447 (Kisan Helpline) / 1800-200-5142 / Crop Insurance App',
      email: 'help.agri-insurance@gov.in',
      nodalOffice: 'District Agriculture Office / Authorized Insurance Company Representative',
    },
    verifiedDeadline: 'Kharif: July 31 | Rabi: December 31 (Notified by State Govt annually)',
    lastVerifiedDate: '2026-03-01',
    isVerifiedOfficial: true,
  },
  {
    id: 'ikhedut_tractor_mechanization',
    name: 'Gujarat i-Khedut Farm Mechanization (Tractor & Implements Subsidy)',
    nameGu: 'ગુજરાત આઇ-ખેડૂત કૃષિ યાંત્રિકીકરણ (ટ્રેક્ટર અને કૃષિ ઓજારો સહાય)',
    nameHi: 'गुजरात आई-खेड़ूत कृषि यंत्रीकरण (ट्रैक्टर एवं कृषि यंत्र सब्सिडी)',
    category: 'state_gujarat',
    targetBeneficiary: 'Agricultural Landholders of Gujarat (Priority to Small, Marginal, SC/ST, Women Farmers)',
    department: {
      en: 'Directorate of Agriculture, Agriculture & Farmers Welfare Dept, Government of Gujarat',
      gu: 'ખેતી નિયામકની કચેરી, કૃષિ અને ખેડૂત કલ્યાણ વિભાગ, ગુજરાત સરકાર',
      hi: 'कृषि निदेशालय, कृषि एवं किसान कल्याण विभाग, गुजरात सरकार',
    },
    shortDescription: {
      en: 'Subsidy up to ₹45,000–₹60,000 on purchase of tractors and 40–50% subsidy on rotavators, cultivators, and seed drills.',
      gu: 'ટ્રેક્ટરની ખરીદી પર ₹૪૫,૦૦૦ થી ₹૬૦,૦૦૦ સુધી અને રોટાવેટર, કલ્ટીવેટર, ઓટોમેટિક ઓરિણી પર ૪૦% થી ૫૦% સબસિડી સહાય.',
      hi: 'ट्रैक्टर खरीद पर ₹45,000 से ₹60,000 तक और रोटावेटर, कल्टीवेटर, बीज ड्रिल पर 40-50% तक की सरकारी सब्सिडी।',
    },
    benefits: {
      en: 'Financial subsidy on purchasing new agricultural machinery from authorized manufacturers: Tractors (up to 40 PTO HP or above): ₹45,000 for general category and ₹60,000 for SC/ST/Small/Marginal/Women farmers. Rotavators, MB Ploughs, Seed Drills, Power Tillers: 40% to 50% of cost capped at government rate.',
      gu: 'અધિકૃત ડીલર પાસેથી નવા કૃષિ સાધનો ખરીદવા પર સીધી સહાય: ટ્રેક્ટર પર સામાન્ય ખેડૂતોને ₹૪૫,૦૦૦ અને અનુસૂચિત જાતિ/જનજાતિ/નાના/સીમાંત ખેડૂતોને ₹૬૦,૦૦૦ સુધી સહાય. રોટાવેટર, ઓટોમેટિક ઓરિણી, કલ્ટીવેટર પર ૪૦% થી ૫૦% સુધી સબસિડી.',
      hi: 'नए कृषि उपकरण खरीदने पर सीधी सब्सिडी: ट्रैक्टर पर ₹45,000 से ₹60,000 और रोटावेटर, कल्टीवेटर आदि पर 40% से 50% तक वित्तीय सहायता।',
    },
    financialAssistance: 'Tractor: ₹45,000–₹60,000 | Implements: 40%–50% cost subsidy',
    eligibilityCriteria: {
      requiresLandOwnership: true,
      minLandAcres: 0.1,
      maxLandAcres: null,
      stateRequired: 'Gujarat',
      exclusions: [
        'Farmers who have already availed tractor subsidy under government schemes in the last 10 years',
        'Non-agricultural landholders',
      ],
      rules: {
        mustBeGujaratResident: true,
        mustHoldValid712: true,
        mustPurchaseFromAuthorizedDealer: true,
      },
    },
    requiredDocuments: [
      {
        id: 'doc_aadhaar',
        name: 'Aadhaar Card of Landholder',
        nameGu: 'જમીનદારનું આધાર કાર્ડ',
        nameHi: 'जमीन धारक का आधार कार्ड',
        isMandatory: true,
      },
      {
        id: 'doc_land_712',
        name: 'Updated 7/12 & 8A Land Extract (Gujarat)',
        nameGu: 'ગુજરાત ૭/૧૨ અને ૮-અ નો અદ્યતન ઉતારો',
        nameHi: 'गुजरात 7/12 एवं 8A का नवीनतम रिकॉर्ड',
        isMandatory: true,
      },
      {
        id: 'doc_bank_passbook',
        name: 'Bank Passbook with clear IFSC code',
        nameGu: 'IFSC કોડ દર્શાવતી બેંક પાસબુક',
        nameHi: 'आईएफएससी कोड वाली बैंक पासबुक',
        isMandatory: true,
      },
      {
        id: 'doc_caste_cert',
        name: 'Caste Certificate (For SC/ST farmers seeking higher subsidy)',
        nameGu: 'જાતિનો દાખલો (SC/ST ખેડૂતો માટે વધુ સહાય મેળવવા)',
        nameHi: 'जाति प्रमाण पत्र (एससी/एसटी किसानों हेतु)',
        isMandatory: false,
      },
      {
        id: 'doc_dealer_quotation',
        name: 'Quotation / Bill from Approved Manufacturer/Dealer',
        nameGu: 'અધિકૃત ડીલર પાસેથી સાધનની કિંમતનું ક્વોટેશન / બિલ',
        nameHi: 'अधिकृत विक्रेता से कोटेशन या पक्का बिल',
        isMandatory: true,
      },
    ],
    applicationProcess: {
      en: '1. Visit ikhedut.gujarat.gov.in during the annual portal opening window (typically announced in May–July).\n2. Select "Khetiwadi ni Yojanao" (Agricultural Schemes) -> "Tractor / Farm Implements".\n3. Enter Aadhaar, Bank details, and Gujarat Taluka/Village/Survey number.\n4. Submit online and print application receipt.\n5. Submit physical printout along with 7/12 copy to Gram Sevak or Taluka Panchayat Agriculture Officer.\n6. After pre-sanction approval, purchase implement within specified days and upload tax invoice for DBT release.',
      gu: '૧. જ્યારે પોર્ટલ ખુલ્લું મુકાય ત્યારે ikhedut.gujarat.gov.in પોર્ટલ પર જાઓ.\n૨. "ખેતીવાડીની યોજનાઓ" પસંદ કરી "ટ્રેક્ટર / કૃષિ યાંત્રીકીકરણ" પર ક્લિક કરો.\n૩. આધાર નંબર, બેંક વિગત અને જમીનનો સર્વે નંબર ભરી ઓનલાઇન અરજી કરો.\n૪. અરજીની પ્રિન્ટ કાઢી ૭/૧૨ અને આધાર સાથે ગ્રામ સેવક અથવા તાલુકા પંચાયત કચેરીએ જમા કરાવો.\n૫. પૂર્વ મંજૂરી (પ્રી-સેંક્શન) મળ્યા બાદ અધિકૃત ડીલર પાસેથી સાધન ખરીદી જીએસટી બિલ રજૂ કરો જેથી સહાય સીધી ખાતામાં જમા થશે.',
      hi: '1. ikhedut.gujarat.gov.in पोर्टल पर जाएं।\n2. "खेतीवाड़ी की योजनाएं" -> ट्रैक्टर / कृषि उपकरण चुनें।\n3. आधार, बैंक और 7/12 रिकॉर्ड भरें और आवेदन सबमिट करें।\n4. आवेदन की प्रति ग्राम सेवक या ब्लॉक कृषि अधिकारी को जमा कराएं।\n5. पूर्व-स्वीकृति मिलने पर अधिकृत विक्रेता से खरीद कर बिल अपलोड करें।',
    },
    officialPortalUrl: 'https://ikhedut.gujarat.gov.in',
    officialContact: {
      helplinePhone: '079-23256114 / 079-23256115 (Directorate of Agriculture, Gandhinagar)',
      email: 'agri-director@gujarat.gov.in',
      nodalOffice: 'District Agriculture Officer (DAO) / Taluka Panchayat Agriculture Extension Officer',
    },
    verifiedDeadline: 'i-Khedut window opens periodically per government notification',
    lastVerifiedDate: '2026-03-01',
    isVerifiedOfficial: true,
  },
  {
    id: 'ggrc_micro_irrigation',
    name: 'Gujarat Micro Irrigation Scheme (GGRC / PMKSY Drip & Sprinkler)',
    nameGu: 'ગુજરાત માઇક્રો ઇરીગેશન યોજના (જીજીઆરસી / પીએમકેએસવાય ટપક અને ફુવારા પદ્ધતિ)',
    nameHi: 'गुजरात सूक्ष्म सिंचाई योजना (जीजीआरसी / पीएमकेएसवाई ड्रिप एवं फव्वारा सिंचाई)',
    category: 'state_gujarat',
    targetBeneficiary: 'Farmers with Assured Water Source in Gujarat',
    department: {
      en: 'Gujarat Green Revolution Company Ltd. (GGRC) & Govt of Gujarat',
      gu: 'ગુજરાત ગ્રીન રિવોલ્યુશન કંપની લિ. (GGRC) અને ગુજરાત સરકાર',
      hi: 'गुजरात ग्रीन रिवोल्यूशन कंपनी लिमिटेड (जीजीआरसी) एवं गुजरात सरकार',
    },
    shortDescription: {
      en: '70% subsidy for small/marginal farmers and 50% for general farmers to install Drip or Sprinkler irrigation.',
      gu: 'ટપક અને ફુવારા પદ્ધતિ બેસાડવા નાના/સીમાંત ખેડૂતોને ૭૦% અને સામાન્ય ખેડૂતોને ૫૦% સુધીની સરકારી સહાય.',
      hi: 'ड्रिप एवं स्प्रिंकलर सिंचाई लगाने हेतु छोटे किसानों को 70% और सामान्य किसानों को 50% सरकारी अनुदान।',
    },
    benefits: {
      en: 'Saves 40%–60% irrigation water, increases crop yield by 20%–35%, and reduces weed growth and labor. Government provides 70% capital subsidy (up to ₹85,000 per hectare) for Small and Marginal farmers, and 50% subsidy for other landholders. Operates round the year via GGRC and registered system suppliers.',
      gu: '૪૦% થી ૬૦% પાણીની બચત અને ઉત્પાદનમાં ૨૦% થી ૩૫% નો વધારો. નાના અને સીમાંત ખેડૂતોને ૭૦% અને સામાન્ય ખેડૂતોને ૫૦% સબસિડી સીધી સિસ્ટમ સપ્લાયર મારફત ખેડૂતના લાભાર્થે આપવામાં આવે છે. ખાતર ટપકમાં આપી શકાતું હોવાથી ખાતરનો બગાડ અટકે છે.',
      hi: 'पानी की 50% तक बचत और उपज में वृद्धि। छोटे किसानों को 70% तथा अन्य किसानों को 50% तक वित्तीय सब्सिडी दी जाती है।',
    },
    financialAssistance: '70% subsidy for Small/Marginal; 50% for General (capped by area matrix)',
    eligibilityCriteria: {
      requiresLandOwnership: true,
      minLandAcres: 0.25,
      maxLandAcres: null,
      stateRequired: 'Gujarat',
      rules: {
        mustHaveWaterSource: true, 
        mustBeGujaratResident: true,
      },
    },
    requiredDocuments: [
      {
        id: 'doc_aadhaar',
        name: 'Aadhaar Card',
        nameGu: 'આધાર કાર્ડ',
        nameHi: 'आधार कार्ड',
        isMandatory: true,
      },
      {
        id: 'doc_land_712',
        name: '7/12 & 8A Land Record and Village Map (Naksho)',
        nameGu: '૭/૧૨ અને ૮-અ ઉતારો તથા ગામનો નકશો',
        nameHi: '7/12 और 8A नकल तथा खेत का नक्शा',
        isMandatory: true,
      },
      {
        id: 'doc_water_source',
        name: 'Water Source Proof (Electricity bill of tube well, or NOC from canal/well co-sharer)',
        nameGu: 'પાણીના સ્ત્રોતનો પુરાવો (બોરવેલ લાઇટ બિલ અથવા સંયુક્ત કૂવાની સંમતિ)',
        nameHi: 'पानी के स्रोत का प्रमाण (ट्यूबवेल बिजली बिल या सहमति पत्र)',
        isMandatory: true,
      },
      {
        id: 'doc_bank_passbook',
        name: 'Bank Passbook Copy',
        nameGu: 'બેંક પાસબુક નકલ',
        nameHi: 'बैंक पासबुक की प्रति',
        isMandatory: true,
      },
    ],
    applicationProcess: {
      en: '1. Apply online at ggrc.co.in or ikhedut.gujarat.gov.in, or approach any authorized GGRC micro-irrigation system supplier (Jain, Netafim, EPC, etc.).\n2. Technical survey engineer visits your farm to survey land contours and water discharge.\n3. GGRC issues Work Order and calculates farmer contribution after deducting government subsidy.\n4. Farmer pays only the balance net contribution.\n5. Supplier installs system; GGRC conducts third-party field inspection before final payment release.',
      gu: '૧. ggrc.co.in પોર્ટલ અથવા માન્યતા પ્રાપ્ત કંપની (જેમ કે જૈન, નેટાફિમ વગેરે) ના ડીલરનો સંપર્ક કરો.\n૨. એન્જિનિયર તમારા ખેતરની મુલાકાત લઈ નકશો અને પાણીની ઉપલબ્ધતા ચકાસશે.\n૩. સબસિડી બાદ કરતાં ખેડૂતે માત્ર પોતાનો હિસ્સો (ફાળો) જ ભરવાનો રહે છે.\n૪. સિસ્ટમ ઇન્સ્ટોલ થયા બાદ જીજીઆરસી દ્વારા ચકાસણી કરવામાં આવે છે.',
      hi: '1. ggrc.co.in या अधिकृत ड्रिप विक्रेता के माध्यम से आवेदन करें।\n2. कंपनी का इंजीनियर खेत का तकनीकी सर्वे करेगा।\n3. सरकारी सब्सिडी घटाकर किसान को केवल अपना अंशदान जमा करना होता है।\n4. सिस्टम लगाने के बाद भौतिक सत्यापन किया जाता है।',
    },
    officialPortalUrl: 'https://ggrc.co.in',
    officialContact: {
      helplinePhone: '1800-233-2652 (GGRC Toll Free)',
      email: 'info@ggrc.co.in',
      nodalOffice: 'Gujarat Green Revolution Company, Fertilizer Nagar, Vadodara',
    },
    verifiedDeadline: null, 
    lastVerifiedDate: '2026-03-01',
    isVerifiedOfficial: true,
  },
  {
    id: 'pm_kusum_solar_pump',
    name: 'PM-KUSUM Component-B / Suryashakti Kisan Yojana (Solar Water Pump)',
    nameGu: 'પીએમ-કુસુમ / સૂર્યશક્તિ કિસાન યોજના (સોલર કૃષિ પંપ સહાય)',
    nameHi: 'पीएम-कुसुम / सूर्यशक्ति किसान योजना (सौर कृषि पंप योजना)',
    category: 'state_gujarat',
    targetBeneficiary: 'Farmers with Groundwater Source but lacking Electric Grid Connection',
    department: {
      en: 'Ministry of New & Renewable Energy (MNRE) & Gujarat Energy Development Agency (GEDA) / GUVNL',
      gu: 'નવી અને નવીનીકરણીય ઉર્જા મંત્રાલય (MNRE) અને ગુજરાત ઉર્જા વિકાસ એજન્સી (GEDA)',
      hi: 'नवीन और नवीकरणीय ऊर्जा मंत्रालय (एमएनआरई) एवं गुजरात ऊर्जा विकास एजेंसी (गेडा)',
    },
    shortDescription: {
      en: 'Up to 60% capital subsidy on installation of 3 HP to 7.5 HP standalone solar irrigation water pumps.',
      gu: 'ખેતરમાં ૩ એચપી થી ૭.૫ એચપી સોલર વોટર પંપ બેસાડવા ૬૦% સુધીની માતબર સરકારી સબસિડી.',
      hi: 'खेत में 3 एचपी से 7.5 एचपी तक सोलर पंप लगाने के लिए 60% तक की भारी सरकारी सब्सिडी।',
    },
    benefits: {
      en: 'Enables reliable daytime irrigation without dependence on electrical grid lines or costly diesel pumps. Central Government provides 30% subsidy, Gujarat Government provides 30% subsidy, and the farmer pays only 40% (bank loan up to 30% available). Includes 5 years comprehensive warranty and remote monitoring.',
      gu: 'વીજળી કે ડીઝલ વગર દિવસે પણ વિશ્વાસપાત્ર સિંચાઈ. ૩૦% કેન્દ્ર સરકાર + ૩૦% રાજ્ય સરકાર = ૬૦% સબસિડી. ખેડૂતે માત્ર ૧૦% થી ૪૦% રકમ જ ભરવાની રહે છે. ૫ વર્ષની ફ્રી સર્વિસ અને વોરંટી મળે છે.',
      hi: 'दिन के समय बिना बिजली और डीजल के सिंचाई की सुविधा। केंद्र (30%) + राज्य (30%) = 60% तक सब्सिडी। 5 वर्ष की निशुल्क वारंटी।',
    },
    financialAssistance: '60% Capital Subsidy on 3 HP to 7.5 HP AC/DC Solar Pumps',
    eligibilityCriteria: {
      requiresLandOwnership: true,
      minLandAcres: 0.5,
      maxLandAcres: null,
      stateRequired: 'Gujarat',
      rules: {
        mustHaveWaterSource: true,
        mustNotHaveGridElectricPump: true, 
      },
    },
    requiredDocuments: [
      {
        id: 'doc_aadhaar',
        name: 'Aadhaar Card',
        nameGu: 'આધાર કાર્ડ',
        nameHi: 'आधार कार्ड',
        isMandatory: true,
      },
      {
        id: 'doc_land_712',
        name: '7/12 & 8A Land Extract showing ownership',
        nameGu: 'જમીનનો ૭/૧૨ અને ૮-અ ઉતારો',
        nameHi: 'जमीन का 7/12 और 8A नकल',
        isMandatory: true,
      },
      {
        id: 'doc_water_bore_proof',
        name: 'Certificate of Open Well / Borewell Water Availability',
        nameGu: 'બોરવેલ અથવા કૂવામાં પાણી હોવાનો દાખલો / પ્રમાણપત્ર',
        nameHi: 'बोरवेल या कुएं में पानी होने का प्रमाण पत्र',
        isMandatory: true,
      },
      {
        id: 'doc_bank_passbook',
        name: 'Bank Passbook / Details',
        nameGu: 'બેંક પાસબુક વિગત',
        nameHi: 'बैंक पासबुक विवरण',
        isMandatory: true,
      },
    ],
    applicationProcess: {
      en: '1. Register online on pmkusum.mnre.gov.in or ikhedut.gujarat.gov.in under Solar Pump scheme.\n2. Choose pump capacity (3 HP, 5 HP, or 7.5 HP Surface/Submersible) according to water table depth.\n3. GEDA / DISCOM verifies site feasibility and water depth.\n4. Deposit farmer share through bank challan or portal gateway.\n5. Authorized empaneled vendor installs solar PV array and pump within 90 days.',
      gu: '૧. ikhedut.gujarat.gov.in અથવા pmkusum.mnre.gov.in પોર્ટલ પર અરજી કરો.\n૨. પાણીના સ્તર મુજબ પંપની ક્ષમતા (૩ એચપી, ૫ એચપી અથવા ૭.૫ એચપી) પસંદ કરો.\n૩. અધિકારી દ્વારા સ્થળ તપાસ બાદ મંજૂરી મળશે.\n૪. ખેડૂત હિસ્સાની રકમ જમા કરાવ્યા બાદ ૯૦ દિવસમાં સોલર પેનલ અને પંપ લગાવી અપાશે.',
      hi: '1. ikhedut पोर्टल या pmkusum पोर्टल पर आवेदन करें।\n2. पानी की गहराई के अनुसार पंप क्षमता (3/5/7.5 HP) का चयन करें।\n3. स्थल सत्यापन के बाद किसान अंशदान जमा करें।\n4. 90 दिनों के भीतर सोलर पंप स्थापित कर दिया जाता है।',
    },
    officialPortalUrl: 'https://pmkusum.mnre.gov.in',
    officialContact: {
      helplinePhone: '1800-180-3333 (MNRE Toll Free) / 079-23257010 (GEDA Gandhinagar)',
      email: 'kusum-mnre@gov.in',
      nodalOffice: 'Gujarat Energy Development Agency (GEDA), Gandhinagar / DISCOM (UGVCL/PGVCL/DGVCL/MGVCL)',
    },
    verifiedDeadline: 'Annual application cycle notified on i-Khedut portal',
    lastVerifiedDate: '2026-03-01',
    isVerifiedOfficial: true,
  },
  {
    id: 'prakrutik_kheti_gujarat',
    name: 'Gujarat Natural Farming Desi Cow Maintenance Subsidy (Prakrutik Kheti)',
    nameGu: 'ગુજરાત પ્રાકૃતિક ખેતી દેશી ગાય નિભાવ ખર્ચ સહાય યોજના',
    nameHi: 'गुजरात प्राकृतिक खेती देसी गाय रखरखाव सहायता योजना',
    category: 'state_gujarat',
    targetBeneficiary: 'Farmers Practicing Natural/Cow-Based Farming in Gujarat',
    department: {
      en: 'Department of Agriculture, Farmers Welfare & Co-operation, Govt of Gujarat',
      gu: 'કૃષિ, ખેડૂત કલ્યાણ અને સહકાર વિભાગ, ગુજરાત સરકાર',
      hi: 'कृषि, किसान कल्याण एवं सहकारिता विभाग, गुजरात सरकार',
    },
    shortDescription: {
      en: 'Financial assistance of ₹900 per month (₹10,800/year) for maintaining an indigenous Desi cow to prepare Jeevamrit.',
      gu: 'જીવામૃત અને બીજામૃત બનાવવા માટે દેશી ગાય રાખતા પ્રાકૃતિક ખેડૂતને દર મહિને ₹૯૦૦ (વાર્ષિક ₹૧૦,૮૦૦) ની સહાય.',
      hi: 'जीवामृत और प्राकृतिक खेती हेतु देसी गाय रखने वाले किसानों को ₹900 प्रति माह (₹10,800 प्रति वर्ष) की सहायता।',
    },
    benefits: {
      en: 'Assistance of ₹900 per month directly deposited into the farmer’s bank account for cow fodder and care expenses. Promotes preparation of Jeevamrit, Ghanjeevamrit, and Beejamrit to eliminate synthetic chemical fertilizer and pesticide usage. Additionally provides subsidy on natural farming input kit (200L drums, strainer).',
      gu: 'દેશી ગાયના ઘાસચારા અને નિભાવ માટે પ્રતિ માસ ₹૯૦૦ (વાર્ષિક ₹૧૦,૮૦૦) સીધા ખાતામાં. દેશી ગાયના છાણ-ગૌમૂત્રમાંથી જીવામૃત, ઘનજીવામૃત અને નીમાસ્ત્ર બનાવી ઝેરમુક્ત ખેતીને પ્રોત્સાહન. પ્રાકૃતિક ખેતી કીટ (ડ્રમ, ચાળણી) માટે પણ સહાય મળે છે.',
      hi: 'देसी गाय के भरण-पोषण हेतु ₹900 मासिक (₹10,800 वार्षिक) डीबीटी द्वारा सीधे खाते में। रसायन मुक्त प्राकृतिक खेती को बढ़ावा।',
    },
    financialAssistance: '₹900 / month (₹10,800 / year via DBT)',
    eligibilityCriteria: {
      requiresLandOwnership: true,
      minLandAcres: 0.1,
      maxLandAcres: null,
      stateRequired: 'Gujarat',
      requiresDesiCow: true,
      rules: {
        mustHaveIndigenousCow: true,
        mustHaveInaphTag: true, 
        mustPracticeNaturalFarming: true,
      },
    },
    requiredDocuments: [
      {
        id: 'doc_aadhaar',
        name: 'Aadhaar Card',
        nameGu: 'આધાર કાર્ડ',
        nameHi: 'आधार कार्ड',
        isMandatory: true,
      },
      {
        id: 'doc_land_712',
        name: '7/12 & 8A Land Records',
        nameGu: '૭/૧૨ અને ૮-અ જમીન ઉતારો',
        nameHi: '7/12 और 8A नकल',
        isMandatory: true,
      },
      {
        id: 'doc_inaph_tag',
        name: 'Indigenous Cow INAPH Ear Tag Registration Number & Certificate',
        nameGu: 'દેશી ગાયનો INAPH કાનમાં લગાવેલ ટેગ નંબર અને પશુપાલન પ્રમાણપત્ર',
        nameHi: 'देसी गाय का इनाफ (INAPH) ईयर टैग नंबर एवं प्रमाण पत्र',
        isMandatory: true,
      },
      {
        id: 'doc_natural_training',
        name: 'Natural Farming Training Attendance Certificate (KVK / Master Trainer)',
        nameGu: 'પ્રાકૃતિક ખેતી તાલીમ લીધાનું પ્રમાણપત્ર (KVK / આત્મા)',
        nameHi: 'प्राकृतिक खेती प्रशिक्षण प्रमाण पत्र (केवीके / आत्मा)',
        isMandatory: false,
      },
      {
        id: 'doc_bank_passbook',
        name: 'Bank Account Passbook (Aadhaar Seeded)',
        nameGu: 'બેંક પાસબુક (આધાર લિંક્ડ)',
        nameHi: 'बैंक पासबुक (आधार लिंक)',
        isMandatory: true,
      },
    ],
    applicationProcess: {
      en: '1. Register indigenous cow with Veterinary Officer / Animal Husbandry Department and obtain yellow INAPH tag.\n2. Apply online at ikhedut.gujarat.gov.in under "Prakrutik Kheti Yojanao".\n3. Enter INAPH tag number, 7/12 land details, and Aadhaar.\n4. Gram Sevak / ATMA Project Director verifies cow presence at farm.\n5. ₹900 per month is disbursed quarterly via DBT.',
      gu: '૧. પશુ ચિકિત્સક પાસે જઈ દેશી ગાયના કાનમાં પીળો INAPH ટેગ લગડાવી નોંધણી કરાવો.\n૨. ikhedut.gujarat.gov.in પોર્ટલ પર "પ્રાકૃતિક ખેતી યોજનાઓ" માં અરજી કરો.\n૩. ટેગ નંબર, જમીન અને આધાર વિગત ભરો.\n૪. ગ્રામ સેવક / આત્મા પ્રોજેક્ટ અધિકારી દ્વારા ખેતરે આવી ગાયની સ્થળ તપાસ કરાશે.\n૫. મંજૂરી બાદ દર મહિને ₹૯૦૦ સહાય સીધી બેંક ખાતામાં જમા થશે.',
      hi: '1. पशुपालन विभाग से देसी गाय को इनाफ (INAPH) टैग लगवाएं।\n2. ikhedut पोर्टल पर प्राकृतिक खेती अनुभाग में आवेदन करें।\n3. टैग नंबर और 7/12 रिकॉर्ड दर्ज करें।\n4. ग्राम सेवक द्वारा भौतिक सत्यापन के बाद ₹900 प्रतिमाह डीबीटी द्वारा मिलेंगे।',
    },
    officialPortalUrl: 'https://ikhedut.gujarat.gov.in',
    officialContact: {
      helplinePhone: '079-23256114 / Local ATMA Project Director Office',
      email: 'director-atma@gujarat.gov.in',
      nodalOffice: 'District ATMA Office / Veterinary Dispensary',
    },
    verifiedDeadline: 'Open per i-Khedut window notifications',
    lastVerifiedDate: '2026-03-01',
    isVerifiedOfficial: true,
  },
  {
    id: 'soil_health_card_scheme',
    name: 'Soil Health Card Scheme (Mridaparikshan)',
    nameGu: 'સોઇલ હેલ્થ કાર્ડ યોજના (જમીન ચકાસણી)',
    nameHi: 'मृदा स्वास्थ्य कार्ड योजना (मिट्टी जांच)',
    category: 'central',
    targetBeneficiary: 'All Farmers across India',
    department: {
      en: 'Department of Agriculture and Farmers Welfare, Govt of India',
      gu: 'કૃષિ અને ખેડૂત કલ્યાણ વિભાગ, ભારત સરકાર',
      hi: 'कृषि एवं किसान कल्याण विभाग, भारत सरकार',
    },
    shortDescription: {
      en: 'Free laboratory soil nutrient testing (12 parameters: N, P, K, pH, EC, micronutrients) with customized crop fertilizer recommendations.',
      gu: '૧૨ પોષક તત્વોની (NPK, સૂક્ષ્મ તત્વો) વિનામૂલ્યે જમીન ચકાસણી અને પાકવાર સંતુલિત ખાતરની ભલામણ.',
      hi: '12 पोषक तत्वों की निशुल्क मिट्टी जांच और फसलवार संतुलित उर्वरक सिफारिशें।',
    },
    benefits: {
      en: 'Soil testing report covering 12 vital parameters: Macronutrients (N, P, K), Secondary nutrients (S), Micronutrients (Zn, Fe, Cu, Mn, Bo), and Physical parameters (pH, EC, Organic Carbon). Prevents excessive fertilizer expenditure and improves soil fertility and long-term crop yields.',
      gu: 'જમીનની ફળદ્રુપતા અને ખામીઓ જાણવા ૧૨ પેરામીટરની ચકાસણી. વધુ પડતા રાસાયણિક ખાતરોનો ખર્ચ અટકાવે છે અને જમીનનું બંધારણ સુધારે છે. દર ૩ વર્ષે નવું કાર્ડ ઉપલબ્ધ કરાય છે.',
      hi: 'मिट्टी के 12 महत्वपूर्ण मापदंडों की जांच रिपोर्ट। रासायनिक खादों के अनावश्यक खर्च में बचत और भूमि की उर्वरता में सुधार।',
    },
    financialAssistance: 'Free Government Soil Testing & Advisory Card',
    eligibilityCriteria: {
      requiresLandOwnership: true,
      minLandAcres: null,
      maxLandAcres: null,
      stateRequired: null,
      rules: {
        mustHaveAgriculturalLand: true,
      },
    },
    requiredDocuments: [
      {
        id: 'doc_aadhaar',
        name: 'Aadhaar Card',
        nameGu: 'આધાર કાર્ડ',
        nameHi: 'आधार कार्ड',
        isMandatory: true,
      },
      {
        id: 'doc_land_712',
        name: '7/12 & 8A / Land Survey Number Details',
        nameGu: '૭/૧૨ અને ૮-અ સર્વે નંબર વિગત',
        nameHi: '7/12 और 8A नकल / खसरा संख्या',
        isMandatory: true,
      },
    ],
    applicationProcess: {
      en: '1. Contact village Gram Sevak or visit nearest Soil Testing Laboratory (STL) / KVK.\n2. Collect soil sample following "V" shaped method at 15 cm depth across 8–10 spots in field.\n3. Hand over composite sample (500g) with Survey number and crop history.\n4. Download generated Soil Health Card from soilhealth.dac.gov.in using Survey number.',
      gu: '૧. ગ્રામ સેવક અથવા નજીકની કિસાન વિજ્ઞાન કેન્દ્ર (KVK) ની માટી પરીક્ષણ પ્રયોગશાળાનો સંપર્ક કરો.\n૨. ખેતરના ૮-૧૦ અલગ સ્થળોએથી "V" આકારે ૧૫ સે.મી. ઊંડેથી માટીનો નમૂનો એકઠો કરો.\n૩. ૫૦૦ ગ્રામ માટીનો નમૂનો ખાતા નંબર સાથે જમા કરો.\n૪. ચકાસણી બાદ soilhealth.dac.gov.in પરથી સોઇલ હેલ્થ કાર્ડ ડાઉનલોડ કરો.',
      hi: '1. ग्राम सेवक या नजदीकी केवीके मृदा जांच प्रयोगशाला से संपर्क करें।\n2. खेत से वैज्ञानिक तरीके से मिट्टी का नमूना लें।\n3. प्रयोगशाला में नमूना जमा करें।\n4. soilhealth.dac.gov.in से अपना मृदा स्वास्थ्य कार्ड डाउनलोड करें।',
    },
    officialPortalUrl: 'https://soilhealth.dac.gov.in',
    officialContact: {
      helplinePhone: '1800-180-1551 (Kisan Call Centre)',
      email: 'helpdesk-soil@gov.in',
      nodalOffice: 'District Soil Testing Laboratory / KVK',
    },
    verifiedDeadline: null,
    lastVerifiedDate: '2026-03-01',
    isVerifiedOfficial: true,
  },
];

export const getSchemeById = (schemeId) => {
  if (!schemeId) return null;
  const normId = String(schemeId).trim().toLowerCase();
  return GOVERNMENT_SCHEMES.find((s) => s.id.toLowerCase() === normId) || null;
};

export const filterSchemes = ({ category, search, state = 'Gujarat' }) => {
  return GOVERNMENT_SCHEMES.filter((scheme) => {
    
    if (category && category !== 'all') {
      if (category === 'state_gujarat' && scheme.category !== 'state_gujarat') return false;
      if (category === 'central' && scheme.category !== 'central') return false;
      if (category === 'insurance' && scheme.category !== 'insurance') return false;
      if (category === 'credit' && scheme.category !== 'credit') return false;
    }

    if (scheme.eligibilityCriteria.stateRequired && state) {
      if (scheme.eligibilityCriteria.stateRequired.toLowerCase() !== state.toLowerCase()) {
        return false;
      }
    }

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      const inEnName = scheme.name.toLowerCase().includes(q);
      const inGuName = scheme.nameGu.toLowerCase().includes(q);
      const inHiName = scheme.nameHi.toLowerCase().includes(q);
      const inDesc = scheme.shortDescription.en.toLowerCase().includes(q) ||
                     scheme.shortDescription.gu.toLowerCase().includes(q) ||
                     scheme.shortDescription.hi.toLowerCase().includes(q);
      if (!inEnName && !inGuName && !inHiName && !inDesc) {
        return false;
      }
    }

    return true;
  });
};

export default {
  GOVERNMENT_SCHEMES,
  getSchemeById,
  filterSchemes,
};
