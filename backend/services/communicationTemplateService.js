import CommunicationTemplate from '../models/CommunicationTemplate.js';

export const DEFAULT_COMMUNICATION_TEMPLATES = [
  {
    templateKey: 'crop_disease_risk_alert',
    category: 'crop_risk',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'service_implicit',
    isEmergencyEligible: true,
    placeholders: ['cropName', 'riskLevel', 'advisoryNote'],
    whatsappConfig: {
      templateName: 'kisandost_crop_disease_risk_alert',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Crop Disease Risk Alert: {cropName}',
        body: 'Hello Farmer,\n\nA crop disease risk has been identified for your {cropName} crop.\n\nRisk level: {riskLevel}.\n\n{advisoryNote} Please inspect your crop and review the detailed advisory in KisanDost.',
        footer: 'KisanDost Agri Intelligence',
      },
      hi: {
        title: 'फसल रोग जोखिम चेतावनी: {cropName}',
        body: 'नमस्ते किसान मित्र,\n\nआपकी {cropName} की फसल में रोग का खतरा पाया गया है।\n\nजोखिम स्तर: {riskLevel}\n\n{advisoryNote} कृपया फसल का निरीक्षण करें और किसान दोस्त ऐप में विस्तृत सलाह देखें।',
        footer: 'किसान दोस्त कृषि सलाह',
      },
      gu: {
        title: 'પાક રોગ જોખમ ચેતવણી: {cropName}',
        body: 'નમસ્તે ખેડૂત મિત્ર,\n\nતમારા {cropName} ના પાક માટે રોગનું જોખમ નોંધાયું છે.\n\nજોખમનું સ્તર: {riskLevel}\n\n{advisoryNote} કૃપા કરીને પાકનું નિરીક્ષણ કરો અને કિસાન દોસ્ત એપમાં વિગતવાર સલાહ જુઓ.',
        footer: 'કિસાન દોસ્ત કૃષિ માર્ગદર્શન',
      },
    },
  },
  {
    templateKey: 'severe_weather_warning',
    category: 'weather',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'service_implicit',
    isEmergencyEligible: true,
    placeholders: ['district', 'condition', 'recommendedAction'],
    whatsappConfig: {
      templateName: 'kisandost_severe_weather_warning',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Severe Weather Advisory ({district})',
        body: 'Weather Alert for {district}: {condition}. {recommendedAction} Check 7-day forecast in KisanDost.',
        footer: 'Weather & Spray Advisory',
      },
      hi: {
        title: 'गंभीर मौसम चेतावनी ({district})',
        body: '{district} के लिए मौसम चेतावनी: {condition}। {recommendedAction} किसान दोस्त ऐप में 7-दिन का पूर्वानुमान देखें।',
        footer: 'मौसम एवं छिड़काव सलाह',
      },
      gu: {
        title: 'ગંભીર હવામાન ચેતવણી ({district})',
        body: '{district} માટે હવામાન ચેતવણી: {condition}. {recommendedAction} કિસાન દોસ્ત એપમાં 7 દિવસની આગાહી તપાસો.',
        footer: 'હવામાન અને છંટકાવ સલાહ',
      },
    },
  },
  {
    templateKey: 'nutrient_deficiency_critical',
    category: 'crop_risk',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'service_implicit',
    isEmergencyEligible: false,
    placeholders: ['cropName', 'nutrientName', 'soilScore'],
    whatsappConfig: {
      templateName: 'kisandost_nutrient_deficiency',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Soil Nutrient Deficiency Alert ({cropName})',
        body: 'Soil Health Report indicates low {nutrientName} (Soil Score: {soilScore}/100) for {cropName}. Open KisanDost Soil Hub for ICAR-aligned NPK dosage guidance.',
        footer: 'Soil Health Intelligence',
      },
      hi: {
        title: 'मृदा पोषक तत्व कमी चेतावनी ({cropName})',
        body: 'मृदा रिपोर्ट में {cropName} के लिए {nutrientName} की कमी (स्कोर: {soilScore}/100) दर्ज हुई है। ICAR अनुशंसित खाद योजना के लिए किसान दोस्त देखें।',
        footer: 'मृदा स्वास्थ्य सलाह',
      },
      gu: {
        title: 'જમીન પોષક તત્વ ઉણપ ચેતવણી ({cropName})',
        body: 'જમીન પરીક્ષણ રિપોર્ટમાં {cropName} માટે {nutrientName} ની ઉણપ (સ્કોર: {soilScore}/100) નોંધાઈ છે. ICAR ખાતર આયોજન માટે કિસાન દોસ્ત જુઓ.',
        footer: 'જમીન સ્વાસ્થ્ય માર્ગદર્શન',
      },
    },
  },
  {
    templateKey: 'mandi_price_threshold_alert',
    category: 'mandi_price',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'service_explicit',
    isEmergencyEligible: false,
    placeholders: ['commodity', 'mandiName', 'currentPrice', 'targetPrice'],
    whatsappConfig: {
      templateName: 'kisandost_mandi_price_alert',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Mandi Price Target Reached: {commodity}',
        body: 'Watchlist update: {commodity} at {mandiName} APMC reached Rs {currentPrice}/q (target: Rs {targetPrice}/q). Compare transport & net return in KisanDost.',
        footer: 'KisanDost Mandi Bhav',
      },
      hi: {
        title: 'मंडी भाव लक्ष्य पहुंचा: {commodity}',
        body: 'वॉचलिस्ट अपडेट: {mandiName} मंडी में {commodity} का भाव रु {currentPrice}/क्विंटल पहुंचा (लक्ष्य: रु {targetPrice}/क्विंटल)। किसान दोस्त में शुद्ध लाभ की तुलना करें।',
        footer: 'किसान दोस्त मंडी भाव',
      },
      gu: {
        title: 'બજાર ભાવ લક્ષ્ય પહોંચ્યો: {commodity}',
        body: 'વૉચલિસ્ટ અપડેટ: {mandiName} યાર્ડમાં {commodity} નો ભાવ ₹{currentPrice}/ક્વિન્ટલ પહોંચ્યો છે (લક્ષ્ય: ₹{targetPrice}/ક્વિન્ટલ). કિસાન દોસ્તમાં ચોખ્ખી ઉપજ તપાસો.',
        footer: 'કિસાન દોસ્ત બજાર ભાવ',
      },
    },
  },
  {
    templateKey: 'mandi_freshness_warning',
    category: 'mandi_price',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'service_implicit',
    isEmergencyEligible: false,
    placeholders: ['commodity', 'mandiName', 'freshnessStatus'],
    whatsappConfig: {
      templateName: 'kisandost_mandi_freshness_notice',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Market Data Freshness Notice: {mandiName}',
        body: 'Price data for {commodity} at {mandiName} is currently {freshnessStatus}. Verify live auction rates with APMC before dispatching produce.',
        footer: 'Market Data Transparency',
      },
      hi: {
        title: 'मंडी डेटा ताजगी सूचना: {mandiName}',
        body: '{mandiName} में {commodity} के भाव की जानकारी वर्तमान में {freshnessStatus} है। उपज भेजने से पहले APMC से लाइव भाव सत्यापित करें।',
        footer: 'मंडी सूचना पारदर्शिता',
      },
      gu: {
        title: 'બજાર માહિતી તાજગી નોંધ: {mandiName}',
        body: '{mandiName} યાર્ડમાં {commodity} ના ભાવ હાલમાં {freshnessStatus} સ્થિતિમાં છે. માલ મોકલતા પહેલાં APMC ખાતે લાઈવ ભાવ ચકાસો.',
        footer: 'બજાર માહિતી પારદર્શિતા',
      },
    },
  },
  {
    templateKey: 'storage_moisture_hazard',
    category: 'storage_logistics',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'service_implicit',
    isEmergencyEligible: true,
    placeholders: ['cropName', 'moisturePercent', 'safeLimitPercent'],
    whatsappConfig: {
      templateName: 'kisandost_storage_moisture_alert',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Storage Moisture Safety Warning: {cropName}',
        body: 'Recorded moisture {moisturePercent}% for harvested {cropName} exceeds safe limit ({safeLimitPercent}%). Sun-dry produce before sealing in bags to prevent mould and heat damage.',
        footer: 'Smart Storage Advisor',
      },
      hi: {
        title: 'भंडारण नमी चेतावनी: {cropName}',
        body: 'कटाई किए गए {cropName} में नमी {moisturePercent}% सुरक्षित सीमा ({safeLimitPercent}%) से अधिक है। फफूंद से बचाव के लिए बोरी बंद करने से पहले धूप में सुखाएं।',
        footer: 'स्मार्ट भंडारण सलाह',
      },
      gu: {
        title: 'સંગ્રહ ભેજ સુરક્ષા ચેતવણી: {cropName}',
        body: 'લણણી કરેલ {cropName} માં ભેજ {moisturePercent}% સુરક્ષિત મર્યાદા ({safeLimitPercent}%) કરતાં વધારે છે. ફૂગથી બચવા માટે કોથળા બંધ કરતાં પહેલાં તડકામાં સૂકવો.',
        footer: 'સ્માર્ટ સ્ટોરેજ સલાહ',
      },
    },
  },
  {
    templateKey: 'storage_inventory_aging',
    category: 'storage_logistics',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'service_implicit',
    isEmergencyEligible: false,
    placeholders: ['cropName', 'lotNumber', 'daysStored', 'availableQuintals'],
    whatsappConfig: {
      templateName: 'kisandost_inventory_aging_notice',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Stored Inventory Inspection Reminder: {lotNumber}',
        body: '{cropName} lot {lotNumber} ({availableQuintals} Qtl) has been in storage for {daysStored} days. Inspect grain quality and compare current APMC rates in KisanDost.',
        footer: 'Inventory Lifecycle Alert',
      },
      hi: {
        title: 'भंडारित स्टॉक जांच सूचना: {lotNumber}',
        body: '{cropName} लॉट {lotNumber} ({availableQuintals} क्विंटल) को भंडारण में {daysStored} दिन हो चुके हैं। अनाज की गुणवत्ता जांचें और मंडी भाव की तुलना करें।',
        footer: 'भंडारण निगरानी',
      },
      gu: {
        title: 'સંગ્રહિત સ્ટોક તપાસ યાદ: {lotNumber}',
        body: '{cropName} લોટ {lotNumber} ({availableQuintals} ક્વિન્ટલ) સંગ્રહમાં {daysStored} દિવસથી છે. દાણાની ગુણવત્તા તપાસો અને આજના બજાર ભાવ સરખાવો.',
        footer: 'સ્ટોક દેખરેખ ચેતવણી',
      },
    },
  },
  {
    templateKey: 'produce_dispatch_confirmation',
    category: 'storage_logistics',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'transactional',
    isEmergencyEligible: false,
    placeholders: ['cropName', 'dispatchedQuintals', 'destination', 'remainingQuintals'],
    whatsappConfig: {
      templateName: 'kisandost_dispatch_confirmation',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Produce Dispatch Recorded: {cropName}',
        body: 'Dispatch confirmed: {dispatchedQuintals} Qtl of {cropName} to {destination}. Remaining stored balance: {remainingQuintals} Qtl. View movement ledger in KisanDost.',
        footer: 'Dispatch Audit Ledger',
      },
      hi: {
        title: 'उपज निकासी दर्ज: {cropName}',
        body: 'निकासी की पुष्टि: {dispatchedQuintals} क्विंटल {cropName} को {destination} भेजा गया। शेष भंडारित स्टॉक: {remainingQuintals} क्विंटल।',
        footer: 'रवानगी रिकॉर्ड',
      },
      gu: {
        title: 'ઉપજ નિકાસ નોંધાયેલ: {cropName}',
        body: 'નિકાસ નોંધાઈ: {dispatchedQuintals} ક્વિન્ટલ {cropName} ({destination} માટે). બાકી સંગ્રહિત જથ્થો: {remainingQuintals} ક્વિન્ટલ. કિસાન દોસ્તમાં ઇતિહાસ જુઓ.',
        footer: 'નિકાસ ઓડિટ નોંધ',
      },
    },
  },
  {
    templateKey: 'scheme_deadline_reminder',
    category: 'govt_scheme',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'service_implicit',
    isEmergencyEligible: false,
    placeholders: ['schemeName', 'statusLabel', 'actionRequired'],
    whatsappConfig: {
      templateName: 'kisandost_scheme_reminder',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Government Scheme Reminder: {schemeName}',
        body: 'Scheme update for {schemeName} (Status: {statusLabel}). {actionRequired} Review official portal steps and document checklist inside KisanDost.',
        footer: 'Farmer Schemes Desk',
      },
      hi: {
        title: 'सरकारी योजना अनुस्मारक: {schemeName}',
        body: '{schemeName} योजना अपडेट (स्थिति: {statusLabel})। {actionRequired} आधिकारिक पोर्टल विवरण और दस्तावेज़ सूची किसान दोस्त में देखें।',
        footer: 'किसान योजना सहायता',
      },
      gu: {
        title: 'સરકારી યોજના યાદ: {schemeName}',
        body: '{schemeName} યોજના અપડેટ (સ્થિતિ: {statusLabel}). {actionRequired} અધિકૃત પોર્ટલ અને જરૂરી દસ્તાવેજોની યાદી કિસાન દોસ્તમાં જુઓ.',
        footer: 'ખેડૂત યોજના ડેસ્ક',
      },
    },
  },
  {
    templateKey: 'input_verification_update',
    category: 'input_verification',
    metaTemplateCategory: 'UTILITY',
    dltClassification: 'transactional',
    isEmergencyEligible: false,
    placeholders: ['productName', 'verificationStatus', 'guidanceNote'],
    whatsappConfig: {
      templateName: 'kisandost_input_verification',
      approvalStatus: 'DRAFT_LOCAL_ONLY',
      languageMapping: { en: 'en', hi: 'hi', gu: 'gu' },
    },
    smsConfig: {
      approvalStatus: 'PENDING_DLT_REGISTRATION',
    },
    content: {
      en: {
        title: 'Agricultural Input Check: {productName}',
        body: 'Input verification result for {productName}: {verificationStatus}. {guidanceNote}',
        footer: 'Input Authenticity Reference',
      },
      hi: {
        title: 'कृषि आदान जांच परिणाम: {productName}',
        body: '{productName} की पंजीकरण जांच स्थिति: {verificationStatus}। {guidanceNote}',
        footer: 'कृषि आदान संदर्भ',
      },
      gu: {
        title: 'કૃષિ ઇનપુટ ચકાસણી પરિણામ: {productName}',
        body: '{productName} માટે નોંધણી ચકાસણી પરિણામ: {verificationStatus}. {guidanceNote}',
        footer: 'કૃષિ ઇનપુટ સંદર્ભ',
      },
    },
  },
];

function sanitizeTemplateValue(val) {
  if (val === undefined || val === null) return '';
  return String(val)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[<>]/g, '')
    .trim()
    .slice(0, 240);
}

export async function seedDefaultTemplatesIfNeeded() {
  for (const tpl of DEFAULT_COMMUNICATION_TEMPLATES) {
    const exists = await CommunicationTemplate.findOne({ templateKey: tpl.templateKey }).lean();
    if (!exists) {
      await CommunicationTemplate.create(tpl);
    }
  }
}

export async function listTemplates(filters = {}) {
  await seedDefaultTemplatesIfNeeded();
  const query = { active: true };
  if (filters.category) query.category = filters.category;
  return CommunicationTemplate.find(query).sort({ category: 1, templateKey: 1 }).lean();
}

export async function getTemplateByKey(templateKey) {
  await seedDefaultTemplatesIfNeeded();
  return CommunicationTemplate.findOne({ templateKey, active: true }).lean();
}

export function renderTemplateContent(template, language = 'gu', params = {}) {
  const safeLang = ['en', 'hi', 'gu'].includes(language) ? language : 'gu';
  const entry = template?.content?.[safeLang] || template?.content?.en;
  if (!entry) {
    return { title: 'KisanDost Alert', body: '' };
  }

  const replacePlaceholders = (text) =>
    String(text).replace(/\{([a-zA-Z0-9_]+)\}/g, (_, key) => {
      const val = params[key];
      return val !== undefined && val !== null && String(val).trim() !== ''
        ? sanitizeTemplateValue(val)
        : '—';
    });

  return {
    title: replacePlaceholders(entry.title),
    body: replacePlaceholders(entry.body),
    footer: entry.footer ? replacePlaceholders(entry.footer) : '',
  };
}

export function renderAllLanguages(template, params = {}) {
  return {
    en: {
      title: renderTemplateContent(template, 'en', params).title,
      body: renderTemplateContent(template, 'en', params).body,
    },
    hi: {
      title: renderTemplateContent(template, 'hi', params).title,
      body: renderTemplateContent(template, 'hi', params).body,
    },
    gu: {
      title: renderTemplateContent(template, 'gu', params).title,
      body: renderTemplateContent(template, 'gu', params).body,
    },
  };
}

export function validateTemplateComplianceForChannel(template, channel, language = 'gu', options = {}) {
  if (!template) {
    return { valid: false, reasonCode: 'TEMPLATE_NOT_FOUND', message: 'Communication template does not exist' };
  }

  if (channel === 'whatsapp') {
    const within24HourWindow = Boolean(options.within24HourWindow);
    const approvalStatus = template.whatsappConfig?.approvalStatus || 'DRAFT_LOCAL_ONLY';
    const allowSandboxOverride = Boolean(options.allowSandboxTemplateOverride);

    if (!within24HourWindow && approvalStatus !== 'APPROVED' && !allowSandboxOverride) {
      return {
        valid: false,
        reasonCode: 'SKIPPED_UNAPPROVED_TEMPLATE',
        approvalStatus,
        message: `WhatsApp template "${template.templateKey}" has status "${approvalStatus}" and cannot be sent as a business-initiated template outside the 24-hour window without Meta approval.`,
      };
    }

    return {
      valid: true,
      templateName: template.whatsappConfig?.templateName || template.templateKey,
      languageCode: template.whatsappConfig?.languageMapping?.[language] || language,
      category: template.metaTemplateCategory,
      approvalStatus,
    };
  }

  if (channel === 'sms') {
    const envPeId = options.dltEntityId || process.env.SMS_DLT_PE_ID || '';
    const envSenderId = options.senderId || process.env.SMS_SENDER_ID || '';
    const dltTemplateId = options.dltTemplateId || template.smsConfig?.dltTemplateId || '';
    const approvalStatus = template.smsConfig?.approvalStatus || 'PENDING_DLT_REGISTRATION';
    const allowSandboxOverride = Boolean(options.allowSandboxTemplateOverride);

    if (
      (!envPeId || !envSenderId || !dltTemplateId || approvalStatus !== 'APPROVED') &&
      !allowSandboxOverride
    ) {
      return {
        valid: false,
        reasonCode: 'DLT_REGISTRATION_INCOMPLETE',
        approvalStatus,
        message: `Indian TRAI DLT compliance incomplete for SMS template "${template.templateKey}": PE ID, approved 6-char Sender ID, and DLT Content Template ID are required.`,
      };
    }

    return {
      valid: true,
      dltEntityId: envPeId,
      senderId: envSenderId,
      dltTemplateId,
      classification: template.dltClassification,
      approvalStatus,
    };
  }

  return { valid: true };
}
