import mongoose from 'mongoose';
import {
  getOrInitializePreferences,
  updatePreferences,
  verifyContactNumber,
  grantConsent,
  revokeConsent,
  checkChannelEligibility,
} from '../services/communicationConsentService.js';
import { listTemplates } from '../services/communicationTemplateService.js';
import { getWhatsAppConfigStatus } from '../services/whatsappProviderService.js';
import { getSmsConfigStatus } from '../services/smsProviderService.js';
import {
  getVoiceConfigStatus,
  startVoiceSession,
  processVoiceTurn,
  endVoiceSession,
  initiateOutboundVoiceCall,
} from '../services/voiceProviderService.js';
import { getFarmerDeliveryHistory } from '../services/deliveryTrackingService.js';
import {
  evaluateAllFarmerIntelligenceEvents,
  getFarmerNotifications,
  getNotificationDetailsForFarmer,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/notificationEventService.js';
import VoiceCallSession from '../models/VoiceCallSession.js';

export async function getPreferences(req, res) {
  try {
    const data = await getOrInitializePreferences(req.user._id);
    res.status(200).json({
      success: true,
      ...data,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load preferences' });
  }
}

export async function putPreferences(req, res) {
  try {
    const updated = await updatePreferences(req.user._id, req.body || {});
    res.status(200).json({
      success: true,
      message: 'Communication preferences updated successfully',
      ...updated,
    });
  } catch (error) {
    res.status(error.status || 400).json({
      success: false,
      message: error.message || 'Failed to update preferences',
    });
  }
}

export async function verifyChannelPhone(req, res) {
  try {
    const { targetType = 'mobile', phoneNumber, pin } = req.body || {};
    const updated = await verifyContactNumber(req.user._id, { targetType, phoneNumber, pin });
    res.status(200).json({
      success: true,
      message: `${targetType === 'whatsapp' ? 'WhatsApp' : 'Mobile'} number verified via account security PIN`,
      ...updated,
    });
  } catch (error) {
    res.status(error.status || 400).json({
      success: false,
      message: error.message || 'Failed to verify contact number',
    });
  }
}

export async function getConsents(req, res) {
  try {
    const data = await getOrInitializePreferences(req.user._id);
    res.status(200).json({
      success: true,
      activeConsents: data.activeConsents,
      consentHistory: data.consentHistory,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to fetch consent records' });
  }
}

export async function createConsent(req, res) {
  try {
    const {
      channel,
      purpose = 'agricultural_advisory',
      consentSource = 'mobile_preferences_screen',
      consentVersion,
    } = req.body || {};

    if (!channel) {
      return res.status(400).json({ success: false, message: 'Channel is required (whatsapp, sms, voice, push)' });
    }

    const consent = await grantConsent(req.user._id, {
      channel,
      purpose,
      consentSource,
      consentVersion,
      requireVerifiedNumber: req.body?.requireVerifiedNumber !== false,
    });

    res.status(201).json({
      success: true,
      message: `Consent recorded for ${channel}`,
      consent,
    });
  } catch (error) {
    res.status(error.status || 400).json({
      success: false,
      code: error.code || 'CONSENT_ERROR',
      message: error.message || 'Failed to record consent',
    });
  }
}

export async function deleteConsentById(req, res) {
  try {
    const { id } = req.params;
    const revoked = await revokeConsent(req.user._id, {
      consentId: id,
      revocationSource: req.body?.revocationSource || 'mobile_opt_out',
      reason: req.body?.reason || 'Farmer revoked channel consent',
    });

    res.status(200).json({
      success: true,
      message: 'Consent revoked immediately and channel disabled',
      revokedCount: revoked.length,
      revoked,
    });
  } catch (error) {
    res.status(error.status || 404).json({
      success: false,
      message: error.message || 'Failed to revoke consent',
    });
  }
}

export async function getNotifications(req, res) {
  try {
    const { page, limit, category, unreadOnly, severity } = req.query;
    const result = await getFarmerNotifications(req.user._id, {
      page,
      limit,
      category,
      unreadOnly,
      severity,
    });
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to load notifications' });
  }
}

export async function getNotificationById(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification identifier' });
    }
    const details = await getNotificationDetailsForFarmer(req.user._id, req.params.id);
    if (!details) {
      return res.status(404).json({ success: false, message: 'Notification not found or access denied' });
    }
    res.status(200).json({
      success: true,
      notification: details.event,
      deliveries: details.deliveries,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Invalid notification identifier' });
  }
}

export async function markRead(req, res) {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: 'Invalid notification identifier' });
    }
    const updated = await markNotificationRead(req.user._id, req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Notification not found or access denied' });
    }
    res.status(200).json({
      success: true,
      notification: updated,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Failed to mark notification read' });
  }
}

export async function markAllRead(req, res) {
  try {
    const result = await markAllNotificationsRead(req.user._id);
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to mark notifications read' });
  }
}

export async function triggerIntelligenceEvaluation(req, res) {
  try {
    const result = await evaluateAllFarmerIntelligenceEvents(req.user._id, {
      skipDispatch: Boolean(req.body?.skipDispatch),
    });
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Failed to evaluate farm alerts' });
  }
}

export async function getCommunicationHistory(req, res) {
  try {
    const { page, limit, channel, status } = req.query;
    const deliveryHistory = await getFarmerDeliveryHistory(req.user._id, {
      page,
      limit,
      channel,
      status,
    });
    const voiceSessions = await VoiceCallSession.find({ kisanId: req.user._id })
      .sort({ startedAt: -1 })
      .limit(10)
      .lean();

    res.status(200).json({
      success: true,
      deliveries: deliveryHistory.items,
      pagination: deliveryHistory.pagination,
      voiceSessions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load communication history' });
  }
}

export async function getTemplates(req, res) {
  try {
    const templates = await listTemplates({ category: req.query.category });
    res.status(200).json({
      success: true,
      count: templates.length,
      templates,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load templates' });
  }
}

export async function getProvidersStatus(req, res) {
  try {
    res.status(200).json({
      success: true,
      providers: {
        whatsapp: getWhatsAppConfigStatus(),
        sms: getSmsConfigStatus(),
        voice: getVoiceConfigStatus(),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to load provider status' });
  }
}

export async function createVoiceSession(req, res) {
  try {
    const { language, direction = 'INBOUND', placeOutboundCall = false } = req.body || {};
    let consentVerified = false;
    let outboundResult = null;

    if (direction === 'OUTBOUND' || placeOutboundCall) {
      const eligibility = await checkChannelEligibility(req.user._id, {
        channel: 'voice',
        category: 'advisoryAlerts',
      });
      if (!eligibility.eligible) {
        return res.status(403).json({
          success: false,
          code: eligibility.reasonCode,
          message: eligibility.reason,
        });
      }
      consentVerified = true;
      if (placeOutboundCall) {
        outboundResult = await initiateOutboundVoiceCall({
          toNumber: eligibility.targetNumber,
          language: language || req.user.preferredLanguage || 'gu',
          scriptText: 'Namaste from KisanDost Voice Assistance.',
        });
      }
    }

    const result = await startVoiceSession(req.user._id, {
      language: language || req.user.preferredLanguage || 'gu',
      direction,
      consentVerified,
    });

    if (outboundResult?.providerCallSid) {
      result.session.providerCallSid = outboundResult.providerCallSid;
      await result.session.save();
    }

    res.status(201).json({
      success: true,
      ...result,
      outboundCallStatus: outboundResult,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Failed to start voice session' });
  }
}

export async function postVoiceSessionTurn(req, res) {
  try {
    const sessionId = req.params.id || req.body?.sessionId;
    if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ success: false, message: 'Valid sessionId is required' });
    }
    const { query, dtmfDigit, inputType, language } = req.body || {};
    const outcome = await processVoiceTurn(req.user._id, sessionId, {
      query,
      dtmfDigit,
      inputType,
      language,
    });
    res.status(200).json({
      success: true,
      ...outcome,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Failed to process voice turn' });
  }
}

export async function terminateVoiceSession(req, res) {
  try {
    const sessionId = req.params.id || req.body?.sessionId;
    if (!sessionId || !mongoose.Types.ObjectId.isValid(sessionId)) {
      return res.status(400).json({ success: false, message: 'Valid sessionId is required' });
    }
    const session = await endVoiceSession(
      req.user._id,
      sessionId,
      req.body?.terminationReason || 'Farmer ended voice session'
    );
    res.status(200).json({
      success: true,
      session,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message || 'Failed to end voice session' });
  }
}
