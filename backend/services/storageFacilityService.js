import StorageFacility from '../models/StorageFacility.js';
import { GUJARAT_STORAGE_FACILITIES, getFacilityById } from '../data/gujaratStorageFacilities.js';
import { calculateHaversineDistanceKm } from './marketComparisonService.js';
import { DISTRICT_COORDS } from './cropRiskEngine.js';

export async function seedStorageFacilitiesIfNeeded() {
  try {
    const count = await StorageFacility.countDocuments();
    if (count === 0) {
      console.log('Seeding Gujarat warehousing and cold storage facilities into MongoDB...');
      const docs = GUJARAT_STORAGE_FACILITIES.map((f) => ({
        facilityId: f.id,
        name: f.name,
        nameGu: f.nameGu,
        nameHi: f.nameHi,
        type: f.type,
        category: f.category,
        district: f.district,
        taluka: f.taluka,
        village: f.village,
        address: f.address,
        coordinates: f.coordinates,
        contactPhone: f.contactPhone,
        operator: f.operator,
        totalCapacityMT: f.totalCapacityMT,
        availableCapacityMT: f.availableCapacityMT,
        isCapacityLiveVerified: f.isCapacityLiveVerified,
        capacityNote: f.capacityNote,
        verifiedMonthlyChargePerQuintal: f.verifiedMonthlyChargePerQuintal,
        chargeUnit: f.chargeUnit,
        isChargeVerified: f.isChargeVerified,
        acceptedCrops: f.acceptedCrops,
        servicesAvailable: f.servicesAvailable,
        dataFreshnessStatus: f.dataFreshnessStatus,
        source: f.source,
        sourceUrl: f.sourceUrl,
        lastVerifiedDate: f.lastVerifiedDate,
      }));
      await StorageFacility.insertMany(docs, { ordered: false });
      console.log(`Successfully seeded ${docs.length} storage facilities.`);
    }
  } catch (error) {
    if (error.code !== 11000) {
      console.warn('Storage facility seeding notice:', error.message);
    }
  }
}

export async function discoverStorageFacilities(filters = {}) {
  await seedStorageFacilitiesIfNeeded();

  const {
    district,
    type,
    category,
    cropId,
    search,
    farmerDistrict,
    farmerCoords,
  } = filters;

  let refLat = null;
  let refLon = null;

  if (farmerCoords && farmerCoords.lat && farmerCoords.lon) {
    refLat = Number(farmerCoords.lat);
    refLon = Number(farmerCoords.lon);
  } else if (farmerDistrict) {
    const cleanDist = String(farmerDistrict).toLowerCase().trim().replace(/[-\s]/g, '_');
    const dCoords = DISTRICT_COORDS[cleanDist];
    if (dCoords) {
      refLat = dCoords.lat;
      refLon = dCoords.lon;
    }
  }

  const query = {};
  if (district && district !== 'all') {
    query.district = String(district).toLowerCase().trim().replace(/[-\s]/g, '_');
  }
  if (type && type !== 'all') {
    query.type = String(type).toLowerCase().trim();
  }
  if (category && category !== 'all') {
    query.category = String(category).toLowerCase().trim();
  }
  if (cropId && cropId !== 'all') {
    query.acceptedCrops = String(cropId).toLowerCase().trim();
  }
  if (search) {
    const term = String(search).trim();
    query.$or = [
      { name: { $regex: term, $options: 'i' } },
      { nameGu: { $regex: term, $options: 'i' } },
      { nameHi: { $regex: term, $options: 'i' } },
      { address: { $regex: term, $options: 'i' } },
      { district: { $regex: term, $options: 'i' } },
    ];
  }

  let dbFacilities = await StorageFacility.find(query).lean();

  if (dbFacilities.length === 0) {
    dbFacilities = GUJARAT_STORAGE_FACILITIES.map((f) => ({
      facilityId: f.id,
      ...f,
    }));
  }

  const enriched = dbFacilities.map((fac) => {
    let distanceKm = null;
    if (refLat && refLon && fac.coordinates && fac.coordinates.lat && fac.coordinates.lon) {
      distanceKm = calculateHaversineDistanceKm(
        refLat,
        refLon,
        fac.coordinates.lat,
        fac.coordinates.lon
      );
    }

    return {
      ...fac,
      distanceKm,
      hasReliableDistance: distanceKm !== null,
    };
  });

  enriched.sort((a, b) => {
    if (a.distanceKm !== null && b.distanceKm !== null) {
      return a.distanceKm - b.distanceKm;
    }
    if (a.distanceKm !== null) return -1;
    if (b.distanceKm !== null) return 1;
    return b.totalCapacityMT - a.totalCapacityMT;
  });

  return {
    success: true,
    count: enriched.length,
    referenceCoordsAvailable: refLat !== null,
    farmerDistrict: farmerDistrict || null,
    facilities: enriched,
  };
}

export async function getFacilityDetails(facilityId, farmerDistrict) {
  await seedStorageFacilitiesIfNeeded();

  let facility = await StorageFacility.findOne({ facilityId }).lean();
  if (!facility) {
    const staticFac = getFacilityById(facilityId);
    if (!staticFac) return null;
    facility = { facilityId: staticFac.id, ...staticFac };
  }

  let distanceKm = null;
  if (farmerDistrict) {
    const cleanDist = String(farmerDistrict).toLowerCase().trim().replace(/[-\s]/g, '_');
    const dCoords = DISTRICT_COORDS[cleanDist];
    if (dCoords && facility.coordinates && facility.coordinates.lat) {
      distanceKm = calculateHaversineDistanceKm(
        dCoords.lat,
        dCoords.lon,
        facility.coordinates.lat,
        facility.coordinates.lon
      );
    }
  }

  return {
    ...facility,
    distanceKm,
    hasReliableDistance: distanceKm !== null,
  };
}
