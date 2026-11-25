import { GOVERNMENT_SCHEMES, getSchemeById, filterSchemes } from '../data/governmentSchemes.js';
import { evaluateSchemeEligibility, evaluateAllSchemesForFarmer } from '../services/schemeEligibilityEngine.js';
import SchemeApplication from '../models/SchemeApplication.js';
import Kisan from '../models/Kisan.js';

export const getSchemes = async (req, res) => {
  try {
    const { category, search, lang = 'gu' } = req.query;
    const state = req.user?.state || 'Gujarat';

    const schemes = filterSchemes({ category, search, state });

    res.status(200).json({
      success: true,
      count: schemes.length,
      schemes,
      selectedLanguage: lang,
    });
  } catch (error) {
    console.error('Error in getSchemes:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve government schemes' });
  }
};

export const getSchemeDetails = async (req, res) => {
  try {
    const { schemeId } = req.params;
    const scheme = getSchemeById(schemeId);

    if (!scheme) {
      return res.status(404).json({ success: false, message: `Government scheme not found: ${schemeId}` });
    }

    let applicationData = null;
    if (req.user) {
      applicationData = await SchemeApplication.findOne({
        kisanId: req.user._id,
        schemeId: scheme.id,
      });
    }

    res.status(200).json({
      success: true,
      scheme,
      userTracking: applicationData || null,
    });
  } catch (error) {
    console.error('Error in getSchemeDetails:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve scheme details' });
  }
};

export const checkEligibility = async (req, res) => {
  try {
    const farmer = req.user;
    if (!farmer) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { schemeId, additionalInputs = {} } = req.body;

    if (schemeId) {
      const evaluation = evaluateSchemeEligibility(farmer, schemeId, additionalInputs);
      return res.status(200).json({
        success: true,
        evaluation,
      });
    }

    const allEvaluations = evaluateAllSchemesForFarmer(farmer, additionalInputs);
    res.status(200).json({
      success: true,
      count: allEvaluations.length,
      evaluations: allEvaluations,
    });
  } catch (error) {
    console.error('Error in checkEligibility:', error);
    res.status(500).json({ success: false, message: 'Failed to evaluate scheme eligibility' });
  }
};

export const toggleSaveScheme = async (req, res) => {
  try {
    const farmerId = req.user._id;
    const { schemeId, isSaved = true } = req.body;

    if (!schemeId) {
      return res.status(400).json({ success: false, message: 'schemeId is required' });
    }

    const scheme = getSchemeById(schemeId);
    if (!scheme) {
      return res.status(404).json({ success: false, message: 'Scheme not found in registry' });
    }

    let application = await SchemeApplication.findOne({ kisanId: farmerId, schemeId: scheme.id });

    if (!application) {
      
      const initialChecklist = (scheme.requiredDocuments || []).map((doc) => ({
        docId: doc.id,
        docName: doc.name,
        docNameGu: doc.nameGu,
        docNameHi: doc.nameHi,
        isCompleted: false,
        notes: '',
      }));

      application = new SchemeApplication({
        kisanId: farmerId,
        schemeId: scheme.id,
        schemeName: scheme.name,
        schemeCategory: scheme.category,
        isSaved: Boolean(isSaved),
        checklist: initialChecklist,
      });
    } else {
      application.isSaved = Boolean(isSaved);
      if (isSaved) {
        application.savedAt = new Date();
      }
    }

    await application.save();

    res.status(200).json({
      success: true,
      message: isSaved ? 'Scheme saved to your farmer desk' : 'Scheme removed from saved list',
      application,
    });
  } catch (error) {
    console.error('Error in toggleSaveScheme:', error);
    res.status(500).json({ success: false, message: 'Failed to save scheme' });
  }
};

export const getSavedSchemes = async (req, res) => {
  try {
    const farmerId = req.user._id;

    const applications = await SchemeApplication.find({
      kisanId: farmerId,
      isSaved: true,
    }).sort({ savedAt: -1 });

    const enriched = applications.map((app) => {
      const scheme = getSchemeById(app.schemeId);
      return {
        ...app.toObject(),
        schemeMetadata: scheme || null,
      };
    });

    res.status(200).json({
      success: true,
      count: enriched.length,
      savedSchemes: enriched,
    });
  } catch (error) {
    console.error('Error in getSavedSchemes:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve saved schemes' });
  }
};

export const updateApplicationNotes = async (req, res) => {
  try {
    const farmerId = req.user._id;
    const {
      schemeId,
      applicationStatus,
      portalReferenceNumber,
      farmerNotes,
      checklist,
    } = req.body;

    if (!schemeId) {
      return res.status(400).json({ success: false, message: 'schemeId is required' });
    }

    const scheme = getSchemeById(schemeId);
    if (!scheme) {
      return res.status(404).json({ success: false, message: 'Scheme not found' });
    }

    let application = await SchemeApplication.findOne({ kisanId: farmerId, schemeId });

    if (!application) {
      application = new SchemeApplication({
        kisanId: farmerId,
        schemeId: scheme.id,
        schemeName: scheme.name,
        schemeCategory: scheme.category,
        isSaved: true,
      });
    }

    if (applicationStatus) {
      application.applicationStatus = applicationStatus;
      if (applicationStatus === 'applied_on_portal' && !application.appliedDate) {
        application.appliedDate = new Date();
      }
    }

    if (portalReferenceNumber !== undefined) {
      application.portalReferenceNumber = String(portalReferenceNumber).trim();
    }

    if (farmerNotes !== undefined) {
      application.farmerNotes = String(farmerNotes).trim();
    }

    if (Array.isArray(checklist)) {
      application.checklist = checklist;
    }

    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application notes and checklist updated successfully',
      application,
    });
  } catch (error) {
    console.error('Error in updateApplicationNotes:', error);
    res.status(500).json({ success: false, message: 'Failed to update application notes' });
  }
};

export default {
  getSchemes,
  getSchemeDetails,
  checkEligibility,
  toggleSaveScheme,
  getSavedSchemes,
  updateApplicationNotes,
};
