import crypto from 'crypto';
import VoiceCallSession from '../models/VoiceCallSession.js';
import Kisan from '../models/Kisan.js';
import StorageInventory from '../models/StorageInventory.js';
import HarvestRecord from '../models/HarvestRecord.js';
import { normalizeIndianMobile, maskPhoneNumber } from './communicationConsentService.js';
import { getLatestMarketPrices } from './marketDataService.js';
import { fetchHyperlocalWeather, evaluateCropRisk } from './cropRiskEngine.js';
import { evaluateAllSchemesForFarmer } from './schemeEligibilityEngine.js';
import { evaluateStorageSuitability } from './storageAdvisorEngine.js';

export const LOCALE_MAP = {
  gu: 'gu-IN',
  hi: 'hi-IN',
  en: 'en-IN',
};

export function getVoiceConfigStatus(configOverride = {}) {
  const provider = configOverride.provider || process.env.VOICE_PROVIDER || 'exotel_voice';
  const accountSid = configOverride.accountSid || process.env.VOICE_ACCOUNT_SID || '';
  const apiKey = configOverride.apiKey || process.env.VOICE_API_KEY || '';
  const authToken = configOverride.authToken || process.env.VOICE_AUTH_TOKEN || '';
  const callerId = configOverride.callerId || process.env.VOICE_CALLER_ID || '';
  const webhookSecret = configOverride.webhookSecret || process.env.VOICE_WEBHOOK_SECRET || '';
  const apiBaseUrl =
    configOverride.apiBaseUrl ||
    process.env.VOICE_API_BASE_URL ||
    (provider === 'twilio_voice'
      ? `https://api.twilio.com/2010-04-01/Accounts/${accountSid}`
      : `https://api.in.exotel.com/v1/Accounts/${accountSid}`);

  const missingFields = [];
  if (!accountSid) missingFields.push('VOICE_ACCOUNT_SID');
  if (!authToken) missingFields.push('VOICE_AUTH_TOKEN');
  if (provider === 'exotel_voice' && !apiKey) missingFields.push('VOICE_API_KEY');
  if (!callerId) missingFields.push('VOICE_CALLER_ID');

  const configured =
    provider === 'twilio_voice'
      ? Boolean(accountSid && authToken && callerId)
      : Boolean(accountSid && apiKey && authToken && callerId);

  return {
    provider,
    apiBaseUrl,
    callerIdConfigured: Boolean(callerId),
    webhookSecretConfigured: Boolean(webhookSecret),
    configured,
    missingFields,
    supportedLocales: Object.values(LOCALE_MAP),
    modeLabel: configured ? 'PRODUCTION_LIVE' : 'UNCONFIGURED',
    note: configured
      ? `Telephony voice adapter (${provider}) configured.`
      : 'Configuration pending: telephony credentials (Exotel / Twilio India) required for outbound/inbound PSTN calls. In-app grounded voice workflow remains accessible.',
  };
}

export function validateVoiceWebhookSignature(
  { provider = 'exotel_voice', rawBody, signatureHeader, fullUrl = '', formParams = {} },
  secretOverride = ''
) {
  const secret = secretOverride || process.env.VOICE_WEBHOOK_SECRET || process.env.VOICE_AUTH_TOKEN || '';
  if (!secret) {
    return { valid: false, reason: 'VOICE_WEBHOOK_SECRET / VOICE_AUTH_TOKEN is not configured' };
  }
  if (!signatureHeader || typeof signatureHeader !== 'string') {
    return { valid: false, reason: 'Missing voice webhook signature header' };
  }

  if (provider === 'twilio_voice') {
    
    let dataToSign = String(fullUrl || '');
    const sortedKeys = Object.keys(formParams || {}).sort();
    for (const k of sortedKeys) {
      dataToSign += k + String(formParams[k] ?? '');
    }
    const expectedB64 = crypto.createHmac('sha1', secret).update(dataToSign, 'utf8').digest('base64');
    const inBuf = Buffer.from(signatureHeader, 'utf8');
    const exBuf = Buffer.from(expectedB64, 'utf8');
    const valid = inBuf.length === exBuf.length && crypto.timingSafeEqual(inBuf, exBuf);
    return { valid, reason: valid ? 'Valid X-Twilio-Signature' : 'Twilio signature mismatch' };
  }

  if (!rawBody) {
    return { valid: false, reason: 'Raw webhook body required for signature verification' };
  }
  const normalizedIncoming = signatureHeader.startsWith('sha256=')
    ? signatureHeader.slice(7)
    : signatureHeader;
  const expectedHex = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const inBuf = Buffer.from(normalizedIncoming, 'utf8');
  const exBuf = Buffer.from(expectedHex, 'utf8');
  const valid = inBuf.length === exBuf.length && crypto.timingSafeEqual(inBuf, exBuf);
  return {
    valid,
    reason: valid ? 'Valid voice webhook signature' : 'Voice webhook HMAC-SHA256 mismatch',
  };
}

export function buildVoiceTwimlResponse({ text, language = 'gu', gatherActionUrl = '' }) {
  const safeLang = ['gu', 'hi', 'en'].includes(language) ? language : 'gu';
  const locale = LOCALE_MAP[safeLang] || 'gu-IN';
  const escaped = String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  if (gatherActionUrl) {
    return `<?xml version="1.0" encoding="UTF-8"?><Response><Gather input="dtmf speech" language="${locale}" action="${gatherActionUrl}" method="POST" timeout="6"><Say language="${locale}">${escaped}</Say></Gather></Response>`;
  }
  return `<?xml version="1.0" encoding="UTF-8"?><Response><Say language="${locale}">${escaped}</Say></Response>`;
}

export function mapVoiceCallStatus(rawStatus) {
  const s = String(rawStatus || '').trim().toLowerCase();
  if (['initiated', 'queued'].includes(s)) return 'INITIATED';
  if (['ringing'].includes(s)) return 'RINGING';
  if (['in-progress', 'answered', 'in_progress'].includes(s)) return 'IN_PROGRESS';
  if (['completed'].includes(s)) return 'COMPLETED';
  if (['no-answer', 'no_answer'].includes(s)) return 'NO_ANSWER';
  if (['busy'].includes(s)) return 'BUSY';
  if (['canceled', 'cancelled'].includes(s)) return 'CANCELED';
  return 'FAILED';
}

export async function initiateOutboundVoiceCall(
  {
    toNumber,
    language = 'gu',
    scriptText,
    webhookUrl = '',
  },
  options = {}
) {
  const configOverride = options.configOverride || {};
  const config = getVoiceConfigStatus(configOverride);
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  const cleanMobile = normalizeIndianMobile(toNumber);
  if (!cleanMobile) {
    return {
      success: false,
      deliveryStatus: 'REJECTED',
      callStatus: 'FAILED',
      isPermanentFailure: true,
      retryEligible: false,
      failureCode: 'INVALID_VOICE_MOBILE',
      failureReason: 'Recipient number must be a valid 10-digit Indian number',
      provider: config.provider,
      providerMode: config.modeLabel,
    };
  }

  if (!config.configured) {
    return {
      success: false,
      deliveryStatus: 'PENDING_PROVIDER_CONFIG',
      callStatus: 'PENDING_PROVIDER_CONFIG',
      isPermanentFailure: false,
      retryEligible: false,
      failureCode: 'VOICE_PROVIDER_UNCONFIGURED',
      failureReason: `Telephony provider credentials missing: ${config.missingFields.join(', ')}`,
      provider: config.provider,
      providerMode: 'UNCONFIGURED',
      recipientMasked: maskPhoneNumber(cleanMobile),
      missingFields: config.missingFields,
    };
  }

  const accountSid = configOverride.accountSid || process.env.VOICE_ACCOUNT_SID;
  const authToken = configOverride.authToken || process.env.VOICE_AUTH_TOKEN;
  const apiKey = configOverride.apiKey || process.env.VOICE_API_KEY;
  const callerId = configOverride.callerId || process.env.VOICE_CALLER_ID;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs || 8000);
    let response;

    if (config.provider === 'twilio_voice') {
      const endpoint = `${config.apiBaseUrl}/Calls.json`;
      const twiml = buildVoiceTwimlResponse({ text: scriptText, language, gatherActionUrl: webhookUrl });
      const formBody = new URLSearchParams({
        To: `+91${cleanMobile}`,
        From: callerId,
        Twiml: twiml,
      });
      if (webhookUrl) {
        formBody.append('StatusCallback', webhookUrl);
      }

      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
        signal: controller.signal,
      });
    } else {
      
      const endpoint = `${config.apiBaseUrl}/Calls/connect.json`;
      const formBody = new URLSearchParams({
        From: `0${cleanMobile}`,
        CallerId: callerId,
        Url: webhookUrl || `${process.env.VOICE_WEBHOOK_BASE_URL || ''}/api/communication/webhooks/voice/interact`,
      });

      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${apiKey}:${authToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
        signal: controller.signal,
      });
    }

    clearTimeout(timer);
    const data = await response.json().catch(() => ({}));
    const callSid = data?.Call?.Sid || data?.sid || data?.call_sid || '';

    if (response.ok && callSid) {
      return {
        success: true,
        deliveryStatus: 'ACCEPTED',
        callStatus: 'INITIATED',
        provider: config.provider,
        providerMode: options.providerMode || config.modeLabel,
        providerMessageId: String(callSid),
        providerCallSid: String(callSid),
        recipientMasked: maskPhoneNumber(cleanMobile),
      };
    }

    const isRateLimit = response.status === 429;
    const isPermanent = !isRateLimit && [400, 401, 403].includes(response.status);

    return {
      success: false,
      deliveryStatus: isPermanent ? 'REJECTED' : 'FAILED',
      callStatus: 'FAILED',
      isPermanentFailure: isPermanent,
      retryEligible: !isPermanent,
      failureCode: `VOICE_${response.status}`,
      failureReason: data?.message || data?.RestException?.Message || `Telephony API returned HTTP ${response.status}`,
      provider: config.provider,
      providerMode: options.providerMode || config.modeLabel,
      recipientMasked: maskPhoneNumber(cleanMobile),
    };
  } catch (err) {
    return {
      success: false,
      deliveryStatus: 'FAILED',
      callStatus: 'FAILED',
      isPermanentFailure: false,
      retryEligible: true,
      failureCode: err.name === 'AbortError' ? 'VOICE_TIMEOUT' : 'VOICE_NETWORK_ERROR',
      failureReason: err.message || 'Telephony network error',
      provider: config.provider,
      providerMode: options.providerMode || config.modeLabel,
      recipientMasked: maskPhoneNumber(cleanMobile),
    };
  }
}

export async function startVoiceSession(kisanId, { language = 'gu', direction = 'INBOUND', consentVerified = false } = {}) {
  const kisan = await Kisan.findById(kisanId).lean();
  if (!kisan) throw new Error('Farmer account not found');

  const safeLang = ['gu', 'hi', 'en'].includes(language) ? language : kisan.preferredLanguage || 'gu';
  const cfg = getVoiceConfigStatus();
  const sessionCode = `VCS-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const greetings = {
    gu: 'નમસ્તે ખેડૂત મિત્ર, કિસાન દોસ્ત વૉઇસ સહાયમાં આપનું સ્વાગત છે. તમે બજાર ભાવ (1), હવામાન (2), પાક રોગ જોખમ (3), સંગ્રહ સલાહ (4), અથવા સરકારી યોજનાઓ (5) વિશે પૂછી શકો છો.',
    hi: 'नमस्ते किसान मित्र, किसान दोस्त वॉयस सहायता में आपका स्वागत है। आप मंडी भाव (1), मौसम (2), फसल रोग जोखिम (3), भंडारण सलाह (4), या सरकारी योजनाओं (5) के बारे में पूछ सकते हैं।',
    en: 'Hello farmer friend, welcome to KisanDost Voice Assistant. Ask about Mandi Prices (1), Weather Advisory (2), Crop Disease Risk (3), Storage Guidance (4), or Government Schemes (5).',
  };

  const session = await VoiceCallSession.create({
    kisanId,
    sessionCode,
    direction,
    provider: cfg.provider,
    providerMode: cfg.configured ? cfg.modeLabel : 'IN_APP_SCRIPTED',
    language: safeLang,
    localeTag: LOCALE_MAP[safeLang] || 'gu-IN',
    recipientMasked: maskPhoneNumber(kisan.mobile),
    consentVerified: Boolean(consentVerified),
    status: 'IN_PROGRESS',
    turns: [
      {
        speaker: 'assistant',
        inputType: 'system',
        query: '',
        intent: 'greeting',
        responseText: greetings[safeLang],
        dataSources: ['KisanDost Localization Service'],
        escalationScreen: 'VoiceAssistant',
      },
    ],
    startedAt: new Date(),
  });

  return { session, greeting: greetings[safeLang], voiceConfig: cfg };
}

export async function processVoiceTurn(kisanId, sessionId, { query = '', dtmfDigit = '', inputType = 'text', language } = {}) {
  const session = await VoiceCallSession.findOne({ _id: sessionId, kisanId });
  if (!session) throw new Error('Voice call session not found or unauthorized');
  if (session.status === 'ENDED' || session.status === 'COMPLETED') {
    throw new Error('Voice session has already ended');
  }

  const kisan = await Kisan.findById(kisanId).lean();
  if (!kisan) throw new Error('Farmer account not found');

  const safeLang = ['gu', 'hi', 'en'].includes(language) ? language : session.language || 'gu';
  const rawQuery = String(query || '').trim();
  const qLower = rawQuery.toLowerCase();

  let intent = 'unsupported_or_general';
  let responseText = '';
  let dataSources = [];
  let uncertaintyNotice = '';
  let escalationScreen = 'Home';

  if (/(chemical dose|spray ml|poison|pesticide dose|જંતુનાશક કેટલી|દવા કેટલી છાંટવી|कीटनाशक मात्रा)/i.test(qLower)) {
    intent = 'safety_escalation_chemical';
    escalationScreen = 'CropIntelligence';
    dataSources = ['Agronomic Safety Guardrail', 'Kisan Call Centre 1800-180-1551'];
    uncertaintyNotice = 'Safe chemical dosages depend on crop growth stage, sprayer calibration, and CIBRC label claims.';
    const texts = {
      gu: 'સુરક્ષા નિયમ મુજબ વૉઇસ દ્વારા જંતુનાશક કે રસાયણની ચોક્કસ માત્રા નક્કી કરી શકાતી નથી. કૃપા કરીને પાક સંરક્ષણ સ્ક્રીન પર પર્ણનું AI સ્કેન કરો અથવા કૃષિ વિજ્ઞાન કેન્દ્ર (1800-180-1551) નો સંપર્ક કરો.',
      hi: 'सुरक्षा नियमों के अनुसार वॉयस के माध्यम से कीटनाशक की सटीक मात्रा निर्धारित नहीं की जा सकती। कृपया किसान दोस्त स्कैनर या किसान कॉल सेंटर (1800-180-1551) से सलाह लें।',
      en: 'For safety compliance, exact pesticide dosages are not prescribed over automated voice. Use the KisanDost AI Leaf Scanner or call Kisan Call Center (1800-180-1551) to consult a certified agronomist.',
    };
    responseText = texts[safeLang];
  } else if (dtmfDigit === '1' || /(mandi|price|bhav|rate|બજાર|ભાવ|મંડી|કપાસ|મગફળી|મંડિ|मंडी|भाव|कपास)/i.test(qLower)) {
    intent = 'mandi_price';
    escalationScreen = 'MarketDashboard';
    let commodity = 'cotton';
    if (/(groundnut|મગફળી|मूंगफली)/i.test(qLower)) commodity = 'groundnut';
    else if (/(cumin|jeera|જીરું|જીરૂ|जीरा)/i.test(qLower)) commodity = 'cumin';
    else if (/(wheat|ઘઉં|गेहूं)/i.test(qLower)) commodity = 'wheat';
    else if (/(castor|દિવેલા|अरंडी)/i.test(qLower)) commodity = 'castor';

    const priceRes = await getLatestMarketPrices({ commodity, district: kisan.district });
    const top = priceRes?.prices?.[0] || (await getLatestMarketPrices({ commodity })).prices?.[0];
    dataSources = ['Gujarat APMC Market Service'];
    uncertaintyNotice = 'Reported modal auction prices depend on market arrival quality and freshness date; future prices are never guaranteed.';

    if (top) {
      const texts = {
        gu: `તમારા પસંદ કરેલા ${kisan.district || 'ગુજરાત'} વિસ્તારની નજીક ${top.mandiName} યાર્ડમાં ઉપલબ્ધ ${top.commodityNameGu || top.commodityName} ના છેલ્લા નોંધાયેલા ભાવ આ પ્રમાણે છે: સરેરાશ ભાવ ₹${top.modalPrice} પ્રતિ ક્વિન્ટલ (તારીખ ${top.marketDate}, સ્થિતિ: ${top.freshnessStatus}). ભવિષ્યના ભાવની કોઈ ગેરંટી નથી. સંપૂર્ણ ખર્ચ ગણતરી માટે બજાર ભાવ સ્ક્રીન જુઓ.`,
        hi: `${top.mandiName} मंडी में ${top.commodityNameHi || top.commodityName} के अंतिम उपलब्ध भाव इस प्रकार हैं: मॉडल भाव रु ${top.modalPrice} प्रति क्विंटल (दिनांक ${top.marketDate}, स्थिति: ${top.freshnessStatus})। भविष्य के भाव की कोई गारंटी नहीं है। शुद्ध लाभ गणना के लिए मंडी डैशबोर्ड देखें।`,
        en: `Latest recorded ${top.commodityName} price at ${top.mandiName} APMC: Modal ₹${top.modalPrice} per quintal (Date: ${top.marketDate}, Freshness: ${top.freshnessStatus}). Future market rates are not guaranteed; review net return after transport in Market Intelligence.`,
      };
      responseText = texts[safeLang];
    } else {
      responseText =
        safeLang === 'gu'
          ? 'આ પાક માટે હાલમાં મંડી ભાવ ઉપલબ્ધ નથી. બજાર ભાવ સ્ક્રીન પર અન્ય યાર્ડ તપાસો.'
          : safeLang === 'hi'
          ? 'इस फसल के लिए अभी मंडी भाव उपलब्ध नहीं हैं। मंडी डैशबोर्ड पर अन्य बाज़ार देखें।'
          : 'No current APMC rate record found for that commodity right now. Open Market Dashboard to explore nearby mandis.';
    }
  } else if (dtmfDigit === '2' || /(weather|rain|spray|wind|હવામાન|વરસાદ|પવન|मौसम|बारिश)/i.test(qLower)) {
    intent = 'weather_advisory';
    escalationScreen = 'Weather';
    const w = await fetchHyperlocalWeather(kisan.district || 'ahmedabad');
    dataSources = ['Open-Meteo Hyperlocal Weather Service'];
    uncertaintyNotice = 'Meteorological forecasts represent numerical model guidance, not absolute rainfall certainty.';

    if (w?.isAvailable && w?.current) {
      const texts = {
        gu: `${kisan.district || 'તમારા'} વિસ્તારમાં હાલનું તાપમાન ${w.current.temperature}°C, ભેજ ${w.current.humidity}% અને પવનની ઝડપ ${w.current.windSpeed} કિમી/કલાક છે. આ આગાહી મોડેલ આધારિત છે; દવા છંટકાવ માટે હવામાન સ્ક્રીન જુઓ.`,
        hi: `${kisan.district || 'आपके'} क्षेत्र में वर्तमान तापमान ${w.current.temperature}°C, आर्द्रता ${w.current.humidity}% और हवा की गति ${w.current.windSpeed} किमी/घंटा है। छिड़काव अनुकूलता के लिए मौसम स्क्रीन देखें।`,
        en: `Current weather in ${kisan.district || 'Gujarat'}: ${w.current.temperature}°C, relative humidity ${w.current.humidity}%, wind ${w.current.windSpeed} km/h. Forecasts are guidance-only; check Weather screen for hourly spray timing.`,
      };
      responseText = texts[safeLang];
    } else {
      responseText =
        safeLang === 'gu'
          ? 'લાઈવ હવામાન સેવા હાલમાં ઉપલબ્ધ નથી. થોડી વાર પછી પ્રયાસ કરો.'
          : safeLang === 'hi'
          ? 'लाइव मौसम डेटा अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद प्रयास करें।'
          : 'Live weather telemetry is temporarily unavailable. Check back shortly on the Weather tab.';
    }
  } else if (dtmfDigit === '3' || /(crop|disease|risk|pest|રોગ|જીવાત|પાક|फसल|रोग|कीट)/i.test(qLower)) {
    intent = 'crop_risk';
    escalationScreen = 'CropIntelligence';
    dataSources = ['Crop Risk Engine (ICAR/SAU Rules)'];
    uncertaintyNotice = 'Weather-based risk indicates favorable conditions for pathogens, not confirmed visual diagnosis.';

    const activeCrops = kisan.activeCrops || [];
    if (activeCrops.length > 0) {
      const w = await fetchHyperlocalWeather(kisan.district || 'ahmedabad');
      const evalRes = evaluateCropRisk({
        cropRecord: activeCrops[0],
        farmerDistrict: kisan.district || 'Ahmedabad',
        farmerTaluka: kisan.taluka || '',
        weatherData: w,
      });
      const highRisks = (evalRes.risks || []).filter((r) => ['high', 'critical'].includes(r.riskLevel));
      const stageName = evalRes.stageInfo?.estimatedStage?.name || 'Vegetative';
      const texts = {
        gu: `તમારા ${activeCrops[0].cropName} ના પાકનો અંદાજિત તબક્કો ${stageName} (${evalRes.stageInfo?.daysAfterSowing || 0} દિવસ) છે. હાલમાં ${highRisks.length} ગંભીર હવામાન આધારિત જોખમ નોંધાયા છે. ચોક્કસ તપાસ માટે AI પાંદડા સ્કેનર અને પાક બુદ્ધિમત્તા સ્ક્રીન જુઓ.`,
        hi: `आपकी ${activeCrops[0].cropName} फसल की अनुमानित अवस्था ${stageName} (${evalRes.stageInfo?.daysAfterSowing || 0} दिन) है। वर्तमान में ${highRisks.length} उच्च मौसम-आधारित रोग जोखिम दर्ज हैं। सटीक जांच के लिए पत्तियों का AI स्कैन करें।`,
        en: `Your registered ${activeCrops[0].cropName} crop is in estimated ${stageName} stage (${evalRes.stageInfo?.daysAfterSowing || 0} days after sowing) with ${highRisks.length} high weather-favorability warning(s). Inspect leaves visually or run an AI Scan.`,
      };
      responseText = texts[safeLang];
    } else {
      const texts = {
        gu: 'તમારી પ્રોફાઇલમાં કોઈ સક્રિય પાક નોંધાયેલ નથી. વ્યક્તિગત રોગ ચેતવણી મેળવવા માટે પ્રોફાઇલમાં પાક ઉમેરો.',
        hi: 'आपकी प्रोफ़ाइल में कोई सक्रिय फसल दर्ज नहीं है। जोखिम सलाह के लिए प्रोफ़ाइल में अपनी फसल जोड़ें।',
        en: 'No active field crop is recorded in your profile yet. Add a crop in Profile to receive stage-specific risk advisories.',
      };
      responseText = texts[safeLang];
    }
  } else if (dtmfDigit === '4' || /(storage|moisture|warehouse|godown|ભેજ|સંગ્રહ|ગોદામ|भंडारण|नमी|गोदाम)/i.test(qLower)) {
    intent = 'storage_guidance';
    escalationScreen = 'StorageLogisticsDashboard';
    dataSources = ['Storage Inventory & ICAR-CIPHET Advisor'];

    const harvests = await HarvestRecord.find({ kisanId }).sort({ harvestDate: -1 }).limit(1).lean();
    const inventories = await StorageInventory.find({ kisanId, status: { $ne: 'COMPLETELY_DISPATCHED' } }).lean();
    const totalAvail = inventories.reduce((sum, item) => sum + (item.availableQuantityQuintals || 0), 0);

    let moistureMsg = '';
    if (harvests[0]?.cropId && harvests[0]?.moisturePercentage != null) {
      const adv = evaluateStorageSuitability({
        cropId: harvests[0].cropId,
        moisturePercentage: harvests[0].moisturePercentage,
      });
      moistureMsg = adv.moistureEvaluation?.message || '';
    }

    const texts = {
      gu: `તમારી પાસે ${inventories.length} સક્રિય સંગ્રહ લોટમાં ${totalAvail} ક્વિન્ટલ સ્ટોક ઉપલબ્ધ છે. ${moistureMsg ? 'તાજેતરની નોંધ: ' + moistureMsg : ''} સલામત ભેજ મર્યાદા અને નજીકના GSWC ગોદામ માટે સ્માર્ટ સંગ્રહ સ્ક્રીન જુઓ.`,
      hi: `आपके पास ${inventories.length} सक्रिय भंडारण लॉट में ${totalAvail} क्विंटल स्टॉक उपलब्ध है। सुरक्षित नमी सीमा और नजदीकी GSWC/CWC गोदाम देखने के लिए स्मार्ट भंडारण केंद्र खोलें।`,
      en: `You currently track ${inventories.length} active storage lot(s) (${totalAvail} Qtl available). ${moistureMsg || 'Check ICAR-CIPHET safe moisture limits and GSWC/CWC warehouses in Smart Storage & Logistics.'}`,
    };
    responseText = texts[safeLang];
  } else if (dtmfDigit === '5' || /(scheme|subsidy|insurance|pm-kisan|ikhedut|યોજના|સબસિડી|વિમા|योजना|सब्सिडी)/i.test(qLower)) {
    intent = 'govt_schemes';
    escalationScreen = 'GovernmentSchemes';
    dataSources = ['Scheme Eligibility Guidance Engine'];
    uncertaintyNotice = 'Preliminary profile check only; statutory approval rests with government portals (i-Khedut / PM-KISAN / PMFBY).';

    const results = evaluateAllSchemesForFarmer(kisan).slice(0, 3);
    const schemeTitles = results.map((s) => s.schemeName).join(', ');
    const texts = {
      gu: `તમારી પ્રોફાઇલ માટે ઉપલબ્ધ યોજના માર્ગદર્શન (મંજૂરીની ગેરંટી નથી): ${schemeTitles}. દસ્તાવેજોની યાદી અને સત્તાવાર પોર્ટલ માટે સરકારી યોજના સ્ક્રીન જુઓ.`,
      hi: `आपकी प्रोफ़ाइल के आधार पर प्रमुख योजनाएं (आधिकारिक अनुमोदन नहीं): ${schemeTitles}। दस्तावेज़ सूची और पोर्टल के लिए सरकारी योजनाएं स्क्रीन खोलें।`,
      en: `Relevant scheme guidance based on your profile (indicative only, not official approval): ${schemeTitles}. Open Government Schemes in KisanDost for documents & official portal links.`,
    };
    responseText = texts[safeLang];
  } else {
    intent = 'escalate_unsupported';
    escalationScreen = 'Home';
    dataSources = ['KisanDost Safe Escalation Handler'];
    uncertaintyNotice = 'Automated voice supports Mandi Prices, Weather, Crop Risk, Storage, and Schemes.';
    const texts = {
      gu: 'આ પ્રશ્ન માટે ઓટોમેટેડ વૉઇસ સિસ્ટમ પાસે સંપૂર્ણ માહિતી નથી. કૃપા કરીને બજાર ભાવ (1), હવામાન (2), પાક રોગ (3), સંગ્રહ (4), અથવા યોજના (5) પસંદ કરો, અથવા ટોલ-ફ્રી કિસાન કૉલ સેન્ટર 1800-180-1551 પર વાત કરો.',
      hi: 'इस प्रश्न के लिए स्वचालित वॉयस सहायता उपलब्ध नहीं है। कृपया मंडी भाव (1), मौसम (2), फसल जोखिम (3), भंडारण (4) या योजना (5) चुनें, या किसान कॉल सेंटर 1800-180-1551 पर संपर्क करें।',
      en: 'This query is outside automated voice scope. Ask about Mandi Prices (1), Weather (2), Crop Risk (3), Storage (4), Schemes (5), or contact the Toll-Free Kisan Call Center at 1800-180-1551.',
    };
    responseText = texts[safeLang];
  }

  session.turns.push({
    speaker: 'farmer',
    inputType,
    query: rawQuery || `DTMF:${dtmfDigit}`,
    intent,
    timestamp: new Date(),
  });
  session.turns.push({
    speaker: 'assistant',
    inputType: 'system',
    query: '',
    intent,
    responseText,
    dataSources,
    uncertaintyNotice,
    escalationScreen,
    timestamp: new Date(),
  });
  await session.save();

  return {
    intent,
    responseText,
    dataSources,
    uncertaintyNotice,
    escalationScreen,
    localeTag: LOCALE_MAP[safeLang] || 'gu-IN',
    twimlPreview: buildVoiceTwimlResponse({ text: responseText, language: safeLang }),
    session,
  };
}

export async function endVoiceSession(kisanId, sessionId, terminationReason = 'Farmer ended session') {
  const session = await VoiceCallSession.findOne({ _id: sessionId, kisanId });
  if (!session) throw new Error('Voice call session not found or unauthorized');

  const now = new Date();
  session.status = 'ENDED';
  session.endedAt = now;
  session.terminationReason = terminationReason;
  session.durationSeconds = Math.max(1, Math.round((now.getTime() - new Date(session.startedAt).getTime()) / 1000));
  await session.save();
  return session;
}
