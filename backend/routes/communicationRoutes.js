import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimitMiddleware.js';
import {
  getPreferences,
  putPreferences,
  verifyChannelPhone,
  getConsents,
  createConsent,
  deleteConsentById,
  getNotifications,
  getNotificationById,
  markRead,
  markAllRead,
  triggerIntelligenceEvaluation,
  getCommunicationHistory,
  getTemplates,
  getProvidersStatus,
  createVoiceSession,
  postVoiceSessionTurn,
  terminateVoiceSession,
} from '../controllers/communicationController.js';
import {
  handleWhatsAppVerifyChallenge,
  handleWhatsAppWebhook,
  handleSmsStatusWebhook,
  handleVoiceStatusWebhook,
  handleVoiceInteractWebhook,
} from '../controllers/webhookController.js';

const router = express.Router();

export function createCommunicationRouter(options = {}) {
  const r = express.Router();
  const apiRateLimiter = createRateLimiter({
    windowMs: options.windowMs || 60 * 1000,
    max: options.maxRequests || 100,
    message: 'Communication API rate limit exceeded. Please retry later.',
  });

  const webhookRateLimiter = createRateLimiter({
    windowMs: options.windowMs || 60 * 1000,
    max: options.maxWebhookRequests || 240,
    message: 'Webhook rate limit exceeded.',
  });

  const verifyPinRateLimiter = createRateLimiter({
    windowMs: options.windowMs || 60 * 1000,
    max: options.maxVerifyRequests || 20,
    message: 'Too many contact verification attempts. Please wait and retry.',
  });

  r.get('/webhooks/whatsapp', webhookRateLimiter, handleWhatsAppVerifyChallenge);
  r.post('/webhooks/whatsapp', webhookRateLimiter, handleWhatsAppWebhook);
  r.post('/webhooks/sms/status', webhookRateLimiter, handleSmsStatusWebhook);
  r.post('/webhooks/voice/status', webhookRateLimiter, handleVoiceStatusWebhook);
  r.post('/webhooks/voice/interact', webhookRateLimiter, handleVoiceInteractWebhook);

  r.use(protect, apiRateLimiter);

  r.get('/preferences', getPreferences);
  r.put('/preferences', putPreferences);
  r.post('/verify-number', verifyPinRateLimiter, verifyChannelPhone);

  r.get('/consent', getConsents);
  r.post('/consent', createConsent);
  r.delete('/consent/:id', deleteConsentById);

  r.get('/notifications', getNotifications);
  r.put('/notifications/read-all', markAllRead);
  r.post('/notifications/evaluate', triggerIntelligenceEvaluation);
  r.get('/notifications/:id', getNotificationById);
  r.put('/notifications/:id/read', markRead);

  r.get('/history', getCommunicationHistory);
  r.get('/templates', getTemplates);
  r.get('/providers/status', getProvidersStatus);

  r.post('/voice/session', createVoiceSession);
  r.post('/voice/session/end', terminateVoiceSession);
  r.post('/voice/session/:id/turn', postVoiceSessionTurn);
  r.post('/voice/session/:id/end', terminateVoiceSession);

  return r;
}

export default createCommunicationRouter();
