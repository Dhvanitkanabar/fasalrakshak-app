import mongoose from 'mongoose';

const voiceTurnSchema = new mongoose.Schema(
  {
    speaker: {
      type: String,
      enum: ['farmer', 'assistant'],
      required: true,
    },
    inputType: {
      type: String,
      enum: ['speech', 'dtmf', 'text', 'system'],
      default: 'text',
    },
    query: {
      type: String,
      default: '',
    },
    intent: {
      type: String,
      default: '',
    },
    responseText: {
      type: String,
      default: '',
    },
    dataSources: {
      type: [String],
      default: [],
    },
    uncertaintyNotice: {
      type: String,
      default: '',
    },
    escalationScreen: {
      type: String,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const voiceCallSessionSchema = new mongoose.Schema(
  {
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: [true, 'Farmer Kisan ID is required'],
      index: true,
    },
    sessionCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    direction: {
      type: String,
      enum: ['INBOUND', 'OUTBOUND'],
      default: 'INBOUND',
    },
    provider: {
      type: String,
      default: 'exotel_voice',
      trim: true,
    },
    providerMode: {
      type: String,
      enum: ['PRODUCTION_LIVE', 'SANDBOX_TEST', 'HTTP_MOCK', 'UNCONFIGURED', 'IN_APP_SCRIPTED'],
      default: 'UNCONFIGURED',
    },
    providerCallSid: {
      type: String,
      default: '',
      index: true,
    },
    language: {
      type: String,
      enum: ['gu', 'hi', 'en'],
      default: 'gu',
    },
    localeTag: {
      type: String,
      enum: ['gu-IN', 'hi-IN', 'en-IN'],
      default: 'gu-IN',
    },
    recipientMasked: {
      type: String,
      default: '',
    },
    consentVerified: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: [
        'INITIATED',
        'PENDING_PROVIDER_CONFIG',
        'RINGING',
        'IN_PROGRESS',
        'COMPLETED',
        'FAILED',
        'NO_ANSWER',
        'BUSY',
        'CANCELED',
        'ENDED',
      ],
      default: 'INITIATED',
      index: true,
    },
    linkedNotificationEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NotificationEvent',
      default: null,
    },
    turns: {
      type: [voiceTurnSchema],
      default: [],
    },
    durationSeconds: {
      type: Number,
      default: 0,
      min: 0,
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    endedAt: {
      type: Date,
      default: null,
    },
    terminationReason: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

voiceCallSessionSchema.index({ kisanId: 1, startedAt: -1 });

const VoiceCallSession = mongoose.model('VoiceCallSession', voiceCallSessionSchema);

export default VoiceCallSession;
