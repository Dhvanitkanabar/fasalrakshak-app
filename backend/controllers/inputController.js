import { verifyAgriculturalInput } from '../services/inputVerificationEngine.js';
import InputVerification from '../models/InputVerification.js';
import InputComplaint from '../models/InputComplaint.js';
import { INPUT_REGISTRIES } from '../data/inputRegistry.js';
import { emitInputVerificationNotification } from '../services/notificationEventService.js';

export const verifyInput = async (req, res) => {
  try {
    const farmerId = req.user._id;
    const {
      category,
      productName,
      manufacturer,
      batchNumber,
      registrationNumber,
      barcode,
    } = req.body;

    if (!category) {
      return res.status(400).json({ success: false, message: 'Product category is required (seed, fertilizer, pesticide)' });
    }

    if (!productName && !registrationNumber && !batchNumber && !barcode) {
      return res.status(400).json({
        success: false,
        message: 'At least one identifier (product name, registration number, or batch number) is required for verification',
      });
    }

    const result = verifyAgriculturalInput({
      category,
      productName,
      manufacturer,
      batchNumber,
      registrationNumber,
      barcode,
    });

    const record = new InputVerification({
      kisanId: farmerId,
      category,
      productName: productName || 'Unnamed Product',
      manufacturer: manufacturer || '',
      batchNumber: batchNumber || '',
      registrationNumber: registrationNumber || '',
      barcode: barcode || '',
      verificationStatus: result.verificationStatus,
      statusTitle: result.statusTitle,
      statusExplanation: result.statusExplanation,
      matchingFields: result.matchingFields,
      discrepancies: result.discrepancies,
      sourceReference: result.sourceReference,
      verifiedAt: new Date(result.verifiedAt),
    });

    await record.save();

    emitInputVerificationNotification(farmerId, record).catch(() => {});

    res.status(200).json({
      success: true,
      verificationId: record._id,
      result,
      record,
      disclaimer: {
        en: 'CRITICAL NOTICE: A verified reference status confirms that the submitted registration credentials and manufacturer licenses match government regulatory databases (CIBRC / FCO / GSSCA). It does NOT constitute a 100% physical guarantee of chemical purity, active ingredient potency, or absence of tampering. For suspected adulteration, send a sealed composite sample to a notified Government Quality Control Laboratory.',
        gu: 'મહત્વપૂર્ણ ચેતવણી: ચકાસાયેલ સંદર્ભ દરજ્જો એ સાબિત કરે છે કે નોંધણી વિગત અને ઉત્પાદક લાયસન્સ સરકારી રજિસ્ટ્રી સાથે મળે છે. તે ૧૦૦% રાસાયણિક શુદ્ધતા અથવા ભેળસેળ ન હોવાની બાંયધરી આપતું નથી. શંકાસ્પદ ઉત્પાદન માટે સરકારી લેબોરેટરીમાં પૃથક્કરણ કરાવો.',
        hi: 'महत्वपूर्ण सूचना: सत्यापित संदर्भ स्थिति यह पुष्टि करती है कि पंजीकरण विवरण सरकारी डेटाबेस से मेल खाते हैं। यह रासायनिक शुद्धता या मिलावट न होने की 100% गारंटी नहीं देता है। संदिग्ध उत्पाद की जांच सरकारी प्रयोगशाला से कराएं।',
      },
    });
  } catch (error) {
    console.error('Error in verifyInput:', error);
    res.status(500).json({ success: false, message: 'Failed to complete input verification' });
  }
};

export const getVerificationById = async (req, res) => {
  try {
    const farmerId = req.user._id;
    const { id } = req.params;

    const mongoose = (await import('mongoose')).default;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid verification ID format' });
    }

    const record = await InputVerification.findOne({
      _id: id,
      kisanId: farmerId, 
    });

    if (!record) {
      return res.status(404).json({ success: false, message: 'Verification record not found or access denied' });
    }

    res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    console.error('Error in getVerificationById:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve verification record' });
  }
};

export const getVerifications = async (req, res) => {
  try {
    const farmerId = req.user._id;
    const records = await InputVerification.find({ kisanId: farmerId }).sort({ verifiedAt: -1 }).limit(50);

    res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    console.error('Error in getVerifications:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve verification history' });
  }
};

export const getInputSources = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      sources: [
        {
          category: 'Seeds',
          regulatoryAct: 'Seeds Act, 1966 & Seeds (Control) Order, 1983',
          authority: 'Gujarat State Seed Certification Agency (GSSCA) & National Seeds Corporation',
          portalUrl: 'https://gssca.gujarat.gov.in',
          guidance: 'Certified seeds carry a blue tag with GSSCA lot serial. Foundation seeds carry a white tag.',
        },
        {
          category: 'Fertilizers',
          regulatoryAct: 'Fertiliser (Control) Order, 1985 under Essential Commodities Act, 1955',
          authority: 'Department of Fertilizers, Ministry of Chemicals & Fertilizers',
          portalUrl: 'https://urvarak.nic.in',
          guidance: 'Neem Coated Urea is standard 45 kg bag; DAP and NPK grades are standard 50 kg bags. MRP and batch must be printed.',
        },
        {
          category: 'Pesticides',
          regulatoryAct: 'Insecticides Act, 1968 & Insecticides Rules, 1971',
          authority: 'Central Insecticides Board & Registration Committee (CIBRC)',
          portalUrl: 'http://cibrc.nic.in',
          guidance: 'Every legal pesticide must bear a CIR registration number (e.g. CIR-XXXXX/Year/Chemical-XXX) and statutory toxicity diamond.',
        },
      ],
      helplines: {
        kisanCallCentre: '1800-180-1551',
        nationalConsumerHelpline: '1915',
        gujaratAgriDirectorate: '079-23256114',
      },
    });
  } catch (error) {
    console.error('Error in getInputSources:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve input sources' });
  }
};

export const recordComplaint = async (req, res) => {
  try {
    const farmerId = req.user._id;
    const {
      category,
      productName,
      brandOrManufacturer,
      batchNumber,
      sellerName,
      sellerAddressOrVillage,
      purchaseDate,
      billNumber,
      issueType,
      description,
      photographUrl,
      verificationId,
    } = req.body;

    if (!category || !productName || !issueType || !description) {
      return res.status(400).json({
        success: false,
        message: 'Category, product name, issue type, and description are required',
      });
    }

    if (description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Description must be at least 10 characters detailing the issue',
      });
    }

    const complaint = new InputComplaint({
      kisanId: farmerId,
      verificationId: verificationId || null,
      category,
      productName: productName.trim(),
      brandOrManufacturer: brandOrManufacturer ? brandOrManufacturer.trim() : '',
      batchNumber: batchNumber ? batchNumber.trim() : '',
      sellerName: sellerName ? sellerName.trim() : '',
      sellerAddressOrVillage: sellerAddressOrVillage ? sellerAddressOrVillage.trim() : '',
      purchaseDate: purchaseDate ? new Date(purchaseDate) : null,
      billNumber: billNumber ? billNumber.trim() : '',
      issueType,
      description: description.trim(),
      photographUrl: photographUrl || '',
      status: 'recorded_locally',
    });

    await complaint.save();

    res.status(201).json({
      success: true,
      message: 'Complaint record saved in your personal farm diary',
      complaintId: complaint._id,
      complaint,
      officialGrievanceNotice: {
        en: 'Note: This record is logged in your KisanDost farm diary. KisanDost does not automatically submit complaints to government enforcement agencies without your physical presence. To lodge a formal statutory case against a fraudulent dealer, submit a copy of this report with your original purchase bill to the District Agriculture Officer (DAO) at your District Panchayat.',
        gu: 'નોંધ: આ ફરિયાદ તમારા ખેડૂત રેકોર્ડમાં સંગ્રહિત થઈ છે. કાનૂની પગલાં લેવા માટે તમારા ખરીદી બિલ અને નમૂના સાથે જિલ્લા પંચાયતના જિલ્લા ખેતીવાડી અધિકારી (DAO) સમક્ષ લેખિત ફરિયાદ નોંધાવો.',
        hi: 'नोट: यह शिकायत आपके किसान रिकॉर्ड में सुरक्षित है। कानूनी कार्रवाई के लिए अपने बिल के साथ जिला कृषि अधिकारी (DAO) को लिखित शिकायत दें।',
      },
    });
  } catch (error) {
    console.error('Error in recordComplaint:', error);
    res.status(500).json({ success: false, message: 'Failed to record complaint' });
  }
};

export const getComplaints = async (req, res) => {
  try {
    const farmerId = req.user._id;
    const complaints = await InputComplaint.find({ kisanId: farmerId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: complaints.length,
      complaints,
    });
  } catch (error) {
    console.error('Error in getComplaints:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve complaints' });
  }
};

export default {
  verifyInput,
  getVerificationById,
  getVerifications,
  getInputSources,
  recordComplaint,
  getComplaints,
};
