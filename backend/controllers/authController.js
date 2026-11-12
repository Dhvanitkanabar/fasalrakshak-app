import Kisan from '../models/Kisan.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { calculateCropStage } from '../data/cropRegistry.js';
import { getJwtSecret } from '../config/jwtSecret.js';

const generateToken = (payload) => {
  return jwt.sign(payload, getJwtSecret(), {
    expiresIn: '30d',
  });
};

const getCookieOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 30 * 24 * 60 * 60 * 1000, 
});

const failedAttempts = new Map();

export const formatUserResponse = (kisan) => {
  return {
    id: kisan._id,
    name: kisan.name,
    mobile: kisan.mobile,
    gender: kisan.gender,
    village: kisan.village,
    district: kisan.district,
    taluka: kisan.taluka || '',
    state: kisan.state || 'Gujarat',
    pincode: kisan.pincode || '',
    landSize: kisan.landSize || '',
    cropTypes: kisan.cropTypes || [],
    irrigationMethod: kisan.irrigationMethod || '',
    farmingType: kisan.farmingType || '',
    profilePhoto: kisan.profilePhoto || '',
    preferredLanguage: kisan.preferredLanguage || 'gu',
    deviceType: kisan.deviceType || 'smartphone',
    devicePushPermission: kisan.devicePushPermission || 'prompt',
    communication: kisan.communication || {},
    activeCrops: kisan.activeCrops || [],
    totalScans: kisan.totalScans || 0,
    createdAt: kisan.createdAt,
    lastLoginAt: kisan.lastLoginAt,
    loginTime: new Date().toISOString(),
  };
};

export const signup = async (req, res) => {
  try {
    const {
      name,
      mobile,
      pin,
      gender,
      village,
      district,
      taluka,
      state,
      pincode,
      cropTypes,
      landSize,
      deviceType,
      preferredLanguage,
    } = req.body;

    if (!name || !mobile || !pin || !gender || !village || !district) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided' });
    }

    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      return res.status(400).json({ success: false, message: 'Invalid 10-digit mobile number' });
    }

    if (!/^\d{4}$/.test(pin.toString().trim())) {
      return res.status(400).json({ success: false, message: 'Security PIN must be exactly 4 digits' });
    }

    const cleanPincode = pincode !== undefined && pincode !== null ? String(pincode).trim() : '';
    if (cleanPincode !== '' && !/^\d{6}$/.test(cleanPincode)) {
      return res.status(400).json({ success: false, message: 'PIN code must be a valid 6-digit postal code' });
    }

    const existingKisan = await Kisan.findOne({ mobile: mobile.trim() });
    if (existingKisan) {
      return res.status(409).json({ success: false, message: 'Mobile number already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPin = await bcrypt.hash(pin.toString().trim(), salt);

    const kisan = await Kisan.create({
      name: name.trim(),
      mobile: mobile.trim(),
      pin: hashedPin,
      gender,
      village: village.trim(),
      district: district.trim(),
      taluka: taluka ? taluka.trim() : '',
      state: state ? state.trim() : 'Gujarat',
      pincode: cleanPincode,
      cropTypes: Array.isArray(cropTypes) ? cropTypes : [],
      landSize: landSize ? landSize.toString().trim() : '',
      deviceType: deviceType || 'smartphone',
      devicePushPermission: 'prompt',
      preferredLanguage: preferredLanguage || 'gu',
      communication: {
        preferredLanguage: preferredLanguage || 'gu',
        preferredPrimaryChannel: 'push',
        deviceType: deviceType || 'smartphone',
        alertCategories: {
          weatherAlerts: true,
          pestDiseaseAlerts: true,
          mandiPriceAlerts: false,
          govtSchemesAlerts: false,
        },
        quietHours: {
          enabled: false,
          start: '21:00',
          end: '07:00',
        },
        channels: {
          push: {
            enabled: true,
            consented: false,
            consentTimestamp: null,
            consentSource: '',
            optOutTimestamp: null,
          },
          whatsapp: {
            enabled: false,
            consented: false,
            consentTimestamp: null,
            consentSource: '',
            optOutTimestamp: null,
          },
          sms: {
            enabled: false,
            consented: false,
            consentTimestamp: null,
            consentSource: '',
            optOutTimestamp: null,
          },
          voice: {
            enabled: false,
            consented: false,
            consentTimestamp: null,
            consentSource: '',
            optOutTimestamp: null,
          },
        },
      },
    });

    const token = generateToken({ id: kisan._id, name: kisan.name, mobile: kisan.mobile, gender: kisan.gender });

    res.cookie('fasal_token', token, getCookieOptions());

    res.status(201).json({
      success: true,
      token,
      user: formatUserResponse(kisan),
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error during signup' });
  }
};

export const login = async (req, res) => {
  try {
    const { mobile, pin } = req.body;

    if (!mobile || !pin) {
      return res.status(400).json({ success: false, message: 'Mobile and PIN are required' });
    }

    const cleanMobile = mobile.toString().trim();
    const cleanPin = pin.toString().trim();

    const attemptsInfo = failedAttempts.get(cleanMobile);
    if (attemptsInfo && attemptsInfo.count >= 5) {
      const timeSinceLastAttempt = Date.now() - attemptsInfo.lastAttempt;
      if (timeSinceLastAttempt < 30 * 60 * 1000) {
        return res.status(429).json({
          success: false,
          message: 'Too many failed attempts. Please try after 30 minutes.',
        });
      } else {
        failedAttempts.delete(cleanMobile);
      }
    }

    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      return res.status(400).json({ success: false, message: 'Invalid mobile number format' });
    }

    const kisan = await Kisan.findOne({ mobile: cleanMobile });
    if (!kisan) {
      return res.status(404).json({ success: false, message: 'User not found. Please register first.' });
    }

    const isMatch = await bcrypt.compare(cleanPin, kisan.pin);
    if (!isMatch) {
      const attempts = (failedAttempts.get(cleanMobile)?.count || 0) + 1;
      failedAttempts.set(cleanMobile, { count: attempts, lastAttempt: Date.now() });

      return res.status(401).json({ success: false, message: 'Incorrect mobile or PIN. Please try again.' });
    }

    failedAttempts.delete(cleanMobile);

    kisan.lastLoginAt = Date.now();
    await kisan.save();

    const token = generateToken({ id: kisan._id, name: kisan.name, mobile: kisan.mobile, gender: kisan.gender });

    res.cookie('fasal_token', token, getCookieOptions());

    res.status(200).json({
      success: true,
      token,
      user: formatUserResponse(kisan),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login' });
  }
};

export const getMe = async (req, res) => {
  try {
    let token = req.cookies?.fasal_token;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }

    const decoded = jwt.verify(token, getJwtSecret());

    const kisan = await Kisan.findById(decoded.id).select('-pin');

    if (!kisan) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    res.status(200).json({
      success: true,
      user: formatUserResponse(kisan),
    });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const kisanId = req.user?._id;
    if (!kisanId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const {
      name,
      village,
      district,
      taluka,
      state,
      pincode,
      landSize,
      cropTypes,
      irrigationMethod,
      farmingType,
      preferredLanguage,
      deviceType,
    } = req.body;

    const kisan = await Kisan.findById(kisanId);
    if (!kisan) {
      return res.status(404).json({ success: false, message: 'Farmer record not found' });
    }

    if (name !== undefined) {
      if (!name.trim() || name.trim().length < 2) {
        return res.status(400).json({ success: false, message: 'Full name must have at least 2 characters' });
      }
      kisan.name = name.trim();
    }

    if (village !== undefined) kisan.village = village.trim();
    if (district !== undefined) kisan.district = district.trim();
    if (taluka !== undefined) kisan.taluka = taluka.trim();
    if (state !== undefined) kisan.state = state.trim();

    if (pincode !== undefined) {
      const cleanPincode = pincode !== null ? String(pincode).trim() : '';
      if (cleanPincode !== '' && !/^\d{6}$/.test(cleanPincode)) {
        return res.status(400).json({ success: false, message: 'PIN code must be a valid 6-digit postal code' });
      }
      kisan.pincode = cleanPincode;
    }

    if (landSize !== undefined) kisan.landSize = landSize.toString().trim();
    if (cropTypes !== undefined && Array.isArray(cropTypes)) kisan.cropTypes = cropTypes;
    if (irrigationMethod !== undefined) kisan.irrigationMethod = irrigationMethod.trim();
    if (farmingType !== undefined) kisan.farmingType = farmingType.trim();

    if (preferredLanguage !== undefined) {
      if (['gu', 'hi', 'en'].includes(preferredLanguage)) {
        kisan.preferredLanguage = preferredLanguage;
        if (kisan.communication) {
          kisan.communication.preferredLanguage = preferredLanguage;
        }
      }
    }

    if (deviceType !== undefined) {
      if (['smartphone', 'basic_phone', 'shared_phone'].includes(deviceType)) {
        kisan.deviceType = deviceType;
        if (kisan.communication) {
          kisan.communication.deviceType = deviceType;
        }
      }
    }

    await kisan.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: formatUserResponse(kisan),
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error updating profile' });
  }
};

export const updateCommunicationPreferences = async (req, res) => {
  try {
    const kisanId = req.user?._id;
    if (!kisanId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const kisan = await Kisan.findById(kisanId);
    if (!kisan) {
      return res.status(404).json({ success: false, message: 'Farmer record not found' });
    }

    const {
      preferredLanguage,
      preferredPrimaryChannel,
      deviceType,
      alertCategories,
      quietHours,
      channels,
      consentSource,
      devicePushPermission,
    } = req.body;

    if (!kisan.communication) {
      kisan.communication = {};
    }

    if (devicePushPermission && ['granted', 'denied', 'prompt', 'not_supported'].includes(devicePushPermission)) {
      kisan.devicePushPermission = devicePushPermission;
    }

    if (preferredLanguage && ['gu', 'hi', 'en'].includes(preferredLanguage)) {
      kisan.communication.preferredLanguage = preferredLanguage;
      kisan.preferredLanguage = preferredLanguage;
    }
    if (preferredPrimaryChannel && ['push', 'whatsapp', 'sms', 'voice'].includes(preferredPrimaryChannel)) {
      kisan.communication.preferredPrimaryChannel = preferredPrimaryChannel;
    }
    if (deviceType && ['smartphone', 'basic_phone', 'shared_phone'].includes(deviceType)) {
      kisan.communication.deviceType = deviceType;
      kisan.deviceType = deviceType;
    }

    if (alertCategories && typeof alertCategories === 'object') {
      kisan.communication.alertCategories = {
        weatherAlerts: alertCategories.weatherAlerts !== undefined ? Boolean(alertCategories.weatherAlerts) : kisan.communication.alertCategories?.weatherAlerts ?? true,
        pestDiseaseAlerts: alertCategories.pestDiseaseAlerts !== undefined ? Boolean(alertCategories.pestDiseaseAlerts) : kisan.communication.alertCategories?.pestDiseaseAlerts ?? true,
        mandiPriceAlerts: alertCategories.mandiPriceAlerts !== undefined ? Boolean(alertCategories.mandiPriceAlerts) : kisan.communication.alertCategories?.mandiPriceAlerts ?? false,
        govtSchemesAlerts: alertCategories.govtSchemesAlerts !== undefined ? Boolean(alertCategories.govtSchemesAlerts) : kisan.communication.alertCategories?.govtSchemesAlerts ?? false,
      };
    }

    if (quietHours && typeof quietHours === 'object') {
      kisan.communication.quietHours = {
        enabled: quietHours.enabled !== undefined ? Boolean(quietHours.enabled) : kisan.communication.quietHours?.enabled ?? false,
        start: quietHours.start || kisan.communication.quietHours?.start || '21:00',
        end: quietHours.end || kisan.communication.quietHours?.end || '07:00',
      };
    }

    if (channels && typeof channels === 'object') {
      const channelNames = ['push', 'whatsapp', 'sms', 'voice'];
      if (!kisan.communication.channels) {
        kisan.communication.channels = {};
      }

      for (const ch of channelNames) {
        if (channels[ch] !== undefined) {
          const incoming = channels[ch];
          const current = kisan.communication.channels?.[ch] || {
            enabled: false,
            consented: false,
            consentTimestamp: null,
            consentSource: '',
            optOutTimestamp: null,
          };

          if (incoming.consented !== undefined) {
            const requestedConsent = Boolean(incoming.consented);
            if (requestedConsent) {
              
              kisan.communication.channels[ch] = {
                enabled: incoming.enabled !== undefined ? Boolean(incoming.enabled) : true,
                consented: true,
                consentTimestamp: new Date(),
                consentSource: consentSource || incoming.consentSource || 'mobile_settings_optin',
                optOutTimestamp: null,
              };
            } else {
              
              kisan.communication.channels[ch] = {
                enabled: incoming.enabled !== undefined ? Boolean(incoming.enabled) : false,
                consented: false,
                consentTimestamp: current.consentTimestamp, 
                consentSource: current.consentSource,
                optOutTimestamp: new Date(),
              };
            }
          } else if (incoming.enabled !== undefined) {
            
            kisan.communication.channels[ch] = {
              enabled: Boolean(incoming.enabled),
              consented: current.consented, 
              consentTimestamp: current.consentTimestamp,
              consentSource: current.consentSource,
              optOutTimestamp: current.optOutTimestamp,
            };
          }
        }
      }
    }

    kisan.markModified('communication');
    await kisan.save();

    res.status(200).json({
      success: true,
      message: 'Communication preferences updated successfully',
      devicePushPermission: kisan.devicePushPermission,
      communication: kisan.communication,
      user: formatUserResponse(kisan),
    });
  } catch (error) {
    console.error('Update communication error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error updating communication preferences' });
  }
};

export const addActiveCrop = async (req, res) => {
  try {
    const kisanId = req.user?._id;
    if (!kisanId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const {
      cropName,
      variety,
      sowingDate,
      acreage,
      soilType,
      irrigationType,
      estimatedStage,
      farmerConfirmedStage,
    } = req.body;

    if (!cropName || !cropName.trim()) {
      return res.status(400).json({ success: false, message: 'Crop name is required' });
    }

    const parsedAcreage = Number(acreage);
    if (isNaN(parsedAcreage) || parsedAcreage <= 0) {
      return res.status(400).json({ success: false, message: 'Acreage must be a number greater than 0' });
    }

    if (!sowingDate) {
      return res.status(400).json({ success: false, message: 'Sowing date is required' });
    }

    const parsedDate = new Date(sowingDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid sowing date format' });
    }

    const maxFutureAllowed = new Date(Date.now() + 24 * 60 * 60 * 1000); 
    if (parsedDate > maxFutureAllowed) {
      return res.status(400).json({ success: false, message: 'Sowing date cannot be in the future' });
    }

    const kisan = await Kisan.findById(kisanId);
    if (!kisan) {
      return res.status(404).json({ success: false, message: 'Farmer record not found' });
    }

    let initialEstimatedStage = estimatedStage ? estimatedStage.trim() : '';
    if (!initialEstimatedStage) {
      const stageInfo = calculateCropStage(cropName.trim(), parsedDate);
      initialEstimatedStage = stageInfo.estimatedStage?.name || 'Vegetative Growth';
    }

    const newCrop = {
      cropId: new Date().getTime().toString() + Math.random().toString(36).substring(2, 6),
      cropName: cropName.trim(),
      variety: variety ? variety.trim() : '',
      sowingDate: parsedDate,
      acreage: parsedAcreage,
      soilType: soilType ? soilType.trim() : '',
      irrigationType: irrigationType ? irrigationType.trim() : '',
      estimatedStage: initialEstimatedStage,
      farmerConfirmedStage: farmerConfirmedStage ? farmerConfirmedStage.trim() : '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    kisan.activeCrops.push(newCrop);
    await kisan.save();

    res.status(201).json({
      success: true,
      message: 'Active crop added successfully',
      crop: newCrop,
      activeCrops: kisan.activeCrops,
    });
  } catch (error) {
    console.error('Add crop error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error adding active crop' });
  }
};

export const updateActiveCrop = async (req, res) => {
  try {
    const kisanId = req.user?._id;
    if (!kisanId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { cropId } = req.params;
    const {
      cropName,
      variety,
      sowingDate,
      acreage,
      soilType,
      irrigationType,
      estimatedStage,
      farmerConfirmedStage,
    } = req.body;

    const kisan = await Kisan.findById(kisanId);
    if (!kisan) {
      return res.status(404).json({ success: false, message: 'Farmer record not found' });
    }

    const cropIndex = kisan.activeCrops.findIndex(
      (c) => c.cropId === cropId || c._id?.toString() === cropId
    );

    if (cropIndex === -1) {
      return res.status(404).json({ success: false, message: 'Active crop record not found' });
    }

    const crop = kisan.activeCrops[cropIndex];

    if (cropName !== undefined) {
      if (!cropName.trim()) {
        return res.status(400).json({ success: false, message: 'Crop name cannot be empty' });
      }
      crop.cropName = cropName.trim();
    }

    if (acreage !== undefined) {
      const parsedAcreage = Number(acreage);
      if (isNaN(parsedAcreage) || parsedAcreage <= 0) {
        return res.status(400).json({ success: false, message: 'Acreage must be greater than 0' });
      }
      crop.acreage = parsedAcreage;
    }

    if (sowingDate !== undefined) {
      const parsedDate = new Date(sowingDate);
      if (isNaN(parsedDate.getTime())) {
        return res.status(400).json({ success: false, message: 'Invalid sowing date format' });
      }
      const maxFutureAllowed = new Date(Date.now() + 24 * 60 * 60 * 1000);
      if (parsedDate > maxFutureAllowed) {
        return res.status(400).json({ success: false, message: 'Sowing date cannot be in the future' });
      }
      crop.sowingDate = parsedDate;
    }

    if (variety !== undefined) crop.variety = variety.trim();
    if (soilType !== undefined) crop.soilType = soilType.trim();
    if (irrigationType !== undefined) crop.irrigationType = irrigationType.trim();
    if (estimatedStage !== undefined) crop.estimatedStage = estimatedStage.trim();
    if (farmerConfirmedStage !== undefined) crop.farmerConfirmedStage = farmerConfirmedStage.trim();

    crop.updatedAt = new Date();

    await kisan.save();

    res.status(200).json({
      success: true,
      message: 'Active crop updated successfully',
      crop,
      activeCrops: kisan.activeCrops,
    });
  } catch (error) {
    console.error('Update crop error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error updating crop' });
  }
};

export const deleteActiveCrop = async (req, res) => {
  try {
    const kisanId = req.user?._id;
    if (!kisanId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { cropId } = req.params;

    const kisan = await Kisan.findById(kisanId);
    if (!kisan) {
      return res.status(404).json({ success: false, message: 'Farmer record not found' });
    }

    const initialCount = kisan.activeCrops.length;
    kisan.activeCrops = kisan.activeCrops.filter(
      (c) => c.cropId !== cropId && c._id?.toString() !== cropId
    );

    if (kisan.activeCrops.length === initialCount) {
      return res.status(404).json({ success: false, message: 'Active crop record not found' });
    }

    await kisan.save();

    res.status(200).json({
      success: true,
      message: 'Active crop removed successfully',
      activeCrops: kisan.activeCrops,
    });
  } catch (error) {
    console.error('Delete crop error:', error);
    res.status(500).json({ success: false, message: error.message || 'Server error deleting crop' });
  }
};

export const logout = async (req, res) => {
  res.cookie('fasal_token', 'none', {
    expires: new Date(0),
    httpOnly: true,
  });

  res.status(200).json({ success: true, message: 'Logged out successfully' });
};
