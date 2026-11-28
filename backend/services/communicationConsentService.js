import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Kisan from '../models/Kisan.js';
import CommunicationPreference from '../models/CommunicationPreference.js';
import CommunicationConsent from '../models/CommunicationConsent.js';

export const CURRENT_CONSENT_VERSION = 'v1.0-gujarat-agri-2026';

const verifyPinFailures = new Map();

export function normalizeIndianMobile(phone) {
  if (!phone) return '';
  const cleaned = String(phone).trim().replace(/[\s\-()]/g, '').replace(/^\+?91/, '');
  if (!/^[6-9]\d{9}$/.test(cleaned)) {
    return '';
  }
  return cleaned;
}

export function toWhatsAppE164Digits(phone) {
  const clean = normalizeIndianMobile(phone);
  return clean ? `91${clean}` : '';
}

export function maskPhoneNumber(phone) {
  const clean = normalizeIndianMobile(phone);
  if (!clean) return '******';
  return `******${clean.slice(-4)}`;
}

async function syncPreferenceToKisan(kisanId, pref) {
  const kisan = await Kisan.findById(kisanId);
  if (!kisan) return null;

  kisan.preferredLanguage = pref.preferredLanguage;
  if (!kisan.communication) kisan.communication = {};

  kisan.communication.preferredLanguage = pref.preferredLanguage;
  kisan.communication.preferredPrimaryChannel = pref.preferredPrimaryChannel;
  kisan.communication.alertCategories = {
    weatherAlerts: Boolean(pref.alertCategories?.weatherAlerts),
    pestDiseaseAlerts: Boolean(pref.alertCategories?.pestDiseaseAlerts),
    mandiPriceAlerts: Boolean(pref.alertCategories?.mandiPriceAlerts),
    govtSchemesAlerts: Boolean(pref.alertCategories?.govtSchemesAlerts),
  };
  kisan.communication.quietHours = {
    enabled: Boolean(pref.quietHours?.enabled),
    start: pref.quietHours?.start || '21:00',
    end: pref.quietHours?.end || '07:00',
  };

  kisan.markModified('communication');
  await kisan.save();
  return kisan;
}

export async function getOrInitializePreferences(kisanId) {
  const kisan = await Kisan.findById(kisanId);
  if (!kisan) {
    throw new Error('Farmer account not found');
  }

  let pref = await CommunicationPreference.findOne({ kisanId: kisan._id });
  if (!pref) {
    const kc = kisan.communication || {};
    pref = await CommunicationPreference.create({
      kisanId: kisan._id,
      whatsappNumber: '',
      mobileVerified: false,
      whatsappNumberVerified: false,
      preferredLanguage: kisan.preferredLanguage || kc.preferredLanguage || 'gu',
      preferredPrimaryChannel: kc.preferredPrimaryChannel || 'push',
      channelPreferences: {
        push: { enabled: kc.channels?.push?.enabled ?? true },
        whatsapp: { enabled: Boolean(kc.channels?.whatsapp?.consented && kc.channels?.whatsapp?.enabled) },
        sms: {
          enabled: Boolean(kc.channels?.sms?.consented && kc.channels?.sms?.enabled),
          fallbackEnabled: false,
        },
        voice: { enabled: Boolean(kc.channels?.voice?.consented && kc.channels?.voice?.enabled) },
      },
      alertCategories: {
        weatherAlerts: kc.alertCategories?.weatherAlerts ?? true,
        pestDiseaseAlerts: kc.alertCategories?.pestDiseaseAlerts ?? true,
        mandiPriceAlerts: kc.alertCategories?.mandiPriceAlerts ?? false,
        govtSchemesAlerts: kc.alertCategories?.govtSchemesAlerts ?? false,
        storageAlerts: true,
        inputVerificationAlerts: true,
        advisoryAlerts: true,
      },
      quietHours: {
        enabled: Boolean(kc.quietHours?.enabled),
        start: kc.quietHours?.start || '21:00',
        end: kc.quietHours?.end || '07:00',
        timezone: 'Asia/Kolkata',
      },
    });
  }

  const consents = await CommunicationConsent.find({ kisanId: kisan._id })
    .sort({ createdAt: -1 })
    .lean();

  return {
    kisan: {
      id: kisan._id,
      mobileMasked: maskPhoneNumber(kisan.mobile),
      registeredMobile: kisan.mobile,
      preferredLanguage: kisan.preferredLanguage,
      deviceType: kisan.deviceType,
      devicePushPermission: kisan.devicePushPermission,
    },
    preferences: pref,
    activeConsents: consents.filter((c) => c.isActive && c.consentStatus === 'GRANTED'),
    consentHistory: consents,
  };
}

export async function updatePreferences(kisanId, updates = {}) {
  const { preferences: pref } = await getOrInitializePreferences(kisanId);

  if (updates.whatsappNumber !== undefined) {
    const rawWa = String(updates.whatsappNumber).trim();
    if (rawWa === '') {
      pref.whatsappNumber = '';
      pref.whatsappNumberVerified = false;
      pref.whatsappVerifiedAt = null;
    } else {
      const normalized = normalizeIndianMobile(rawWa);
      if (!normalized) {
        throw new Error('WhatsApp number must be a valid 10-digit Indian mobile number');
      }
      if (normalized !== pref.whatsappNumber) {
        pref.whatsappNumber = normalized;
        pref.whatsappNumberVerified = false;
        pref.whatsappVerifiedAt = null;
      }
    }
  }

  if (updates.preferredLanguage && ['gu', 'hi', 'en'].includes(updates.preferredLanguage)) {
    pref.preferredLanguage = updates.preferredLanguage;
  }

  if (updates.preferredPrimaryChannel && ['push', 'whatsapp', 'sms', 'voice'].includes(updates.preferredPrimaryChannel)) {
    pref.preferredPrimaryChannel = updates.preferredPrimaryChannel;
  }

  if (updates.alertCategories && typeof updates.alertCategories === 'object') {
    const cats = pref.alertCategories || {};
    for (const key of [
      'weatherAlerts',
      'pestDiseaseAlerts',
      'mandiPriceAlerts',
      'govtSchemesAlerts',
      'storageAlerts',
      'inputVerificationAlerts',
      'advisoryAlerts',
    ]) {
      if (updates.alertCategories[key] !== undefined) {
        cats[key] = Boolean(updates.alertCategories[key]);
      }
    }
    pref.alertCategories = cats;
  }

  if (updates.quietHours && typeof updates.quietHours === 'object') {
    const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
    const nextStart = updates.quietHours.start || pref.quietHours.start || '21:00';
    const nextEnd = updates.quietHours.end || pref.quietHours.end || '07:00';
    if (!timeRegex.test(nextStart) || !timeRegex.test(nextEnd)) {
      throw new Error('Quiet hours start/end must follow 24-hour HH:MM format');
    }
    pref.quietHours = {
      enabled: updates.quietHours.enabled !== undefined ? Boolean(updates.quietHours.enabled) : pref.quietHours.enabled,
      start: nextStart,
      end: nextEnd,
      timezone: 'Asia/Kolkata',
    };
  }

  if (updates.emergencyCommunication && typeof updates.emergencyCommunication === 'object') {
    pref.emergencyCommunication = {
      criticalWeatherOverride:
        updates.emergencyCommunication.criticalWeatherOverride !== undefined
          ? Boolean(updates.emergencyCommunication.criticalWeatherOverride)
          : pref.emergencyCommunication.criticalWeatherOverride,
      criticalCropOutbreakOverride:
        updates.emergencyCommunication.criticalCropOutbreakOverride !== undefined
          ? Boolean(updates.emergencyCommunication.criticalCropOutbreakOverride)
          : pref.emergencyCommunication.criticalCropOutbreakOverride,
      criticalStorageHazardOverride:
        updates.emergencyCommunication.criticalStorageHazardOverride !== undefined
          ? Boolean(updates.emergencyCommunication.criticalStorageHazardOverride)
          : pref.emergencyCommunication.criticalStorageHazardOverride,
      legalNote: pref.emergencyCommunication.legalNote,
    };
  }

  if (updates.channelPreferences && typeof updates.channelPreferences === 'object') {
    
    if (updates.channelPreferences.push?.enabled !== undefined) {
      pref.channelPreferences.push.enabled = Boolean(updates.channelPreferences.push.enabled);
    }
    if (updates.channelPreferences.sms?.fallbackEnabled !== undefined) {
      pref.channelPreferences.sms.fallbackEnabled = Boolean(updates.channelPreferences.sms.fallbackEnabled);
      pref.smsFallbackEligible = Boolean(updates.channelPreferences.sms.fallbackEnabled);
    }
    for (const ch of ['whatsapp', 'sms', 'voice']) {
      if (updates.channelPreferences[ch]?.enabled !== undefined) {
        const wantEnable = Boolean(updates.channelPreferences[ch].enabled);
        if (wantEnable) {
          
          const activeGrant = await CommunicationConsent.findOne({
            kisanId,
            channel: ch,
            consentStatus: 'GRANTED',
            isActive: true,
            revocationTimestamp: null,
          });
          if (!activeGrant) {
            throw new Error(`Explicit opt-in consent is required before enabling ${ch} notifications`);
          }
        }
        pref.channelPreferences[ch].enabled = wantEnable;
      }
    }
  }

  if (updates.smsFallbackEligible !== undefined) {
    pref.smsFallbackEligible = Boolean(updates.smsFallbackEligible);
    pref.channelPreferences.sms.fallbackEnabled = Boolean(updates.smsFallbackEligible);
  }

  if (updates.frequencyControls && typeof updates.frequencyControls === 'object') {
    if (updates.frequencyControls.maxDailyNonCritical !== undefined) {
      pref.frequencyControls.maxDailyNonCritical = Math.min(50, Math.max(1, Number(updates.frequencyControls.maxDailyNonCritical)));
    }
    if (updates.frequencyControls.cooldownHours !== undefined) {
      pref.frequencyControls.cooldownHours = Math.min(72, Math.max(1, Number(updates.frequencyControls.cooldownHours)));
    }
    if (updates.frequencyControls.priceAlertChangePercentThreshold !== undefined) {
      pref.frequencyControls.priceAlertChangePercentThreshold = Math.min(
        50,
        Math.max(1, Number(updates.frequencyControls.priceAlertChangePercentThreshold))
      );
    }
  }

  await pref.save();
  await syncPreferenceToKisan(kisanId, pref);

  return getOrInitializePreferences(kisanId);
}

export async function verifyContactNumber(kisanId, { targetType = 'mobile', phoneNumber, pin }) {
  const kisan = await Kisan.findById(kisanId);
  if (!kisan) throw new Error('Farmer account not found');

  const key = String(kisanId);
  const failState = verifyPinFailures.get(key);
  if (failState && failState.count >= 5) {
    const elapsed = Date.now() - failState.lastAttempt;
    if (elapsed < 30 * 60 * 1000) {
      const err = new Error('Too many failed PIN attempts. Please try verifying again after 30 minutes.');
      err.status = 429;
      throw err;
    }
    verifyPinFailures.delete(key);
  }

  if (!pin || !/^\d{4}$/.test(String(pin).trim())) {
    throw new Error('4-digit account security PIN confirmation is required to verify contact numbers');
  }

  const pinMatch = await bcrypt.compare(String(pin).trim(), kisan.pin);
  if (!pinMatch) {
    const nextCount = (verifyPinFailures.get(key)?.count || 0) + 1;
    verifyPinFailures.set(key, { count: nextCount, lastAttempt: Date.now() });
    const err = new Error(
      nextCount >= 5
        ? 'Incorrect 4-digit security PIN. Verification temporarily locked for 30 minutes.'
        : 'Incorrect 4-digit security PIN'
    );
    err.status = nextCount >= 5 ? 429 : 401;
    throw err;
  }

  verifyPinFailures.delete(key);

  const { preferences: pref } = await getOrInitializePreferences(kisanId);

  if (targetType === 'whatsapp') {
    const candidate = normalizeIndianMobile(phoneNumber || pref.whatsappNumber || kisan.mobile);
    if (!candidate) {
      throw new Error('Valid 10-digit WhatsApp mobile number is required');
    }
    pref.whatsappNumber = candidate;
    pref.whatsappNumberVerified = true;
    pref.whatsappVerifiedAt = new Date();
  } else {
    pref.mobileVerified = true;
    pref.mobileVerifiedAt = new Date();
    pref.mobileVerificationMethod = 'pin_session_verified';
  }

  await pref.save();
  return getOrInitializePreferences(kisanId);
}

export async function grantConsent(
  kisanId,
  {
    channel,
    purpose = 'agricultural_advisory',
    consentSource = 'mobile_preferences_screen',
    consentVersion = CURRENT_CONSENT_VERSION,
    requireVerifiedNumber = true,
  }
) {
  if (!['whatsapp', 'sms', 'voice', 'push'].includes(channel)) {
    throw new Error('Invalid communication channel specified');
  }
  if (!['agricultural_advisory', 'transactional_service', 'critical_alerts', 'promotional'].includes(purpose)) {
    throw new Error('Invalid consent purpose specified');
  }

  const kisan = await Kisan.findById(kisanId);
  if (!kisan) throw new Error('Farmer account not found');
  const { preferences: pref } = await getOrInitializePreferences(kisanId);

  let targetNumber = kisan.mobile;
  let isNumberVerified = pref.mobileVerified;
  if (channel === 'whatsapp') {
    targetNumber = pref.whatsappNumber || kisan.mobile;
    isNumberVerified = Boolean(pref.whatsappNumberVerified || (targetNumber === kisan.mobile && pref.mobileVerified));
  } else if (channel === 'push') {
    isNumberVerified = true;
  }

  if (requireVerifiedNumber && channel !== 'push' && !isNumberVerified) {
    const err = new Error(
      `Cannot enable ${channel} consent before verifying your ${channel === 'whatsapp' ? 'WhatsApp' : 'mobile'} number.`
    );
    err.status = 400;
    err.code = 'UNVERIFIED_PHONE_NUMBER';
    throw err;
  }

  await CommunicationConsent.updateMany(
    { kisanId, channel, purpose, isActive: true },
    { $set: { isActive: false } }
  );

  const now = new Date();
  const consentDoc = await CommunicationConsent.create({
    kisanId,
    channel,
    purpose,
    consentStatus: 'GRANTED',
    consentTimestamp: now,
    consentSource,
    consentVersion,
    revocationTimestamp: null,
    revocationSource: '',
    verificationStatus: isNumberVerified ? 'VERIFIED' : 'PENDING_VERIFICATION',
    targetNumberMasked: channel === 'push' ? 'in_app_device' : maskPhoneNumber(targetNumber),
    isActive: true,
    auditTrail: [
      {
        status: 'GRANTED',
        timestamp: now,
        source: consentSource,
        consentVersion,
        reason: `Explicit farmer opt-in for ${channel} (${purpose})`,
      },
    ],
  });

  if (!pref.channelPreferences[channel]) pref.channelPreferences[channel] = {};
  pref.channelPreferences[channel].enabled = true;
  if (channel === 'sms' && purpose === 'critical_alerts') {
    pref.channelPreferences.sms.fallbackEnabled = true;
    pref.smsFallbackEligible = true;
  }
  await pref.save();

  if (!kisan.communication) kisan.communication = {};
  if (!kisan.communication.channels) kisan.communication.channels = {};
  kisan.communication.channels[channel] = {
    enabled: true,
    consented: true,
    consentTimestamp: now,
    consentSource,
    optOutTimestamp: null,
  };
  kisan.markModified('communication');
  await kisan.save();

  return consentDoc;
}

export async function revokeConsent(
  kisanId,
  { consentId, channel, purpose, revocationSource = 'mobile_opt_out', reason = 'Farmer requested opt-out' }
) {
  const query = { kisanId, consentStatus: 'GRANTED', isActive: true };
  if (consentId) {
    if (!mongoose.Types.ObjectId.isValid(consentId)) {
      const err = new Error('Invalid consent identifier');
      err.status = 400;
      throw err;
    }
    query._id = consentId;
  } else {
    if (!channel) throw new Error('Consent ID or channel is required to revoke consent');
    query.channel = channel;
    if (purpose) query.purpose = purpose;
  }

  const matchingDocs = await CommunicationConsent.find(query);
  if (matchingDocs.length === 0) {
    const err = new Error('Active consent record not found or already revoked');
    err.status = 404;
    throw err;
  }

  const now = new Date();
  const affectedChannels = new Set();

  for (const doc of matchingDocs) {
    doc.consentStatus = 'REVOKED';
    doc.revocationTimestamp = now;
    doc.revocationSource = revocationSource;
    doc.isActive = false;
    doc.auditTrail.push({
      status: 'REVOKED',
      timestamp: now,
      source: revocationSource,
      consentVersion: doc.consentVersion,
      reason,
    });
    await doc.save();
    affectedChannels.add(doc.channel);
  }

  const { preferences: pref } = await getOrInitializePreferences(kisanId);
  const kisan = await Kisan.findById(kisanId);

  for (const ch of affectedChannels) {
    const remainingActive = await CommunicationConsent.findOne({
      kisanId,
      channel: ch,
      consentStatus: 'GRANTED',
      isActive: true,
      revocationTimestamp: null,
    });

    if (!remainingActive) {
      if (pref.channelPreferences?.[ch]) {
        pref.channelPreferences[ch].enabled = false;
      }
      if (ch === 'sms') {
        pref.smsFallbackEligible = false;
        if (pref.channelPreferences?.sms) pref.channelPreferences.sms.fallbackEnabled = false;
      }
      if (kisan?.communication?.channels?.[ch]) {
        const existingTs = kisan.communication.channels[ch].consentTimestamp || null;
        const existingSrc = kisan.communication.channels[ch].consentSource || '';
        kisan.communication.channels[ch] = {
          enabled: false,
          consented: false,
          consentTimestamp: existingTs,
          consentSource: existingSrc,
          optOutTimestamp: now,
        };
      }
    }
  }

  await pref.save();
  if (kisan) {
    kisan.markModified('communication');
    await kisan.save();
  }

  return matchingDocs;
}

export async function checkChannelEligibility(
  kisanId,
  { channel, purpose = 'agricultural_advisory', category = 'advisoryAlerts', isPromotional = false }
) {
  const { kisan, preferences: pref, activeConsents } = await getOrInitializePreferences(kisanId);

  if (isPromotional) {
    const promoConsent = activeConsents.find((c) => c.channel === channel && c.purpose === 'promotional');
    if (!promoConsent) {
      return {
        eligible: false,
        reasonCode: 'NO_PROMOTIONAL_CONSENT',
        reason: 'Promotional messages require explicit promotional opt-in consent',
      };
    }
  }

  if (category && pref.alertCategories && pref.alertCategories[category] === false) {
    return {
      eligible: false,
      reasonCode: 'CATEGORY_DISABLED',
      reason: `Farmer disabled notifications for category "${category}"`,
    };
  }

  if (channel === 'push') {
    if (pref.channelPreferences?.push?.enabled === false) {
      return {
        eligible: false,
        reasonCode: 'PUSH_DISABLED_IN_PREFS',
        reason: 'Farmer disabled app notification alerts',
      };
    }
    return { eligible: true, reasonCode: 'ELIGIBLE', targetNumber: '', preferences: pref };
  }

  if (pref.channelPreferences?.[channel]?.enabled !== true && !(channel === 'sms' && pref.smsFallbackEligible)) {
    return {
      eligible: false,
      reasonCode: 'CHANNEL_DISABLED_IN_PREFS',
      reason: `Channel ${channel} is not enabled in farmer communication preferences`,
    };
  }

  const activeConsent = activeConsents.find(
    (c) =>
      c.channel === channel &&
      (c.purpose === purpose || c.purpose === 'agricultural_advisory' || c.purpose === 'critical_alerts' || c.purpose === 'transactional_service') &&
      !c.revocationTimestamp
  );

  if (!activeConsent) {
    return {
      eligible: false,
      reasonCode: 'SKIPPED_NO_CONSENT',
      reason: `No active non-revoked consent exists for channel "${channel}"`,
    };
  }

  const targetNumber = channel === 'whatsapp' ? (pref.whatsappNumber || kisan.registeredMobile) : kisan.registeredMobile;
  const normalized = normalizeIndianMobile(targetNumber);
  if (!normalized) {
    return {
      eligible: false,
      reasonCode: 'MISSING_VALID_PHONE',
      reason: `No valid 10-digit mobile number available for channel "${channel}"`,
    };
  }

  const isVerified =
    channel === 'whatsapp'
      ? Boolean(pref.whatsappNumberVerified || (normalized === kisan.registeredMobile && pref.mobileVerified))
      : Boolean(pref.mobileVerified);

  if (!isVerified && activeConsent.verificationStatus !== 'VERIFIED') {
    return {
      eligible: false,
      reasonCode: 'SKIPPED_UNVERIFIED_NUMBER',
      reason: `Target number for ${channel} must be verified before external dispatch`,
    };
  }

  return {
    eligible: true,
    reasonCode: 'ELIGIBLE',
    targetNumber: normalized,
    targetMasked: maskPhoneNumber(normalized),
    activeConsent,
    preferences: pref,
  };
}
