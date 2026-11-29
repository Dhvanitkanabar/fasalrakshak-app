export const VEHICLE_CATEGORIES = [
  {
    id: 'tractor_trolley',
    name: 'Tractor Trolley',
    nameGu: 'ટ્રેક્ટર ટ્રોલી',
    nameHi: 'ट्रैक्टर ट्रॉली',
    typicalPayloadQuintals: { min: 25, max: 45, standard: 35 },
    maxPayloadTonnes: 4.5,
    operationalRadiusKm: { min: 3, max: 35, optimal: 20 },
    baseRatePerKm: 38.0, 
    minimumHireCharge: 600, 
    standardHandlingRatePerQuintal: 18.0, 
    suitableFor: 'Short rural haul from farm gate to local village godown or nearby taluka APMC',
    fuelType: 'Diesel',
  },
  {
    id: 'pickup_vehicle',
    name: 'Pickup Vehicle (e.g. Bolero Maxi Truck)',
    nameGu: 'બોલેરો પિકઅપ',
    nameHi: 'बोलेरो पिकअप',
    typicalPayloadQuintals: { min: 12, max: 20, standard: 16 },
    maxPayloadTonnes: 2.0,
    operationalRadiusKm: { min: 10, max: 80, optimal: 45 },
    baseRatePerKm: 28.0, 
    minimumHireCharge: 750,
    standardHandlingRatePerQuintal: 16.0,
    suitableFor: 'Fast transit for high-value spices (cumin/sesame) or urgent small-lot market delivery',
    fuelType: 'Diesel',
  },
  {
    id: 'mini_truck',
    name: 'Mini Truck (e.g. Tata Ace / Chhota Hathi)',
    nameGu: 'ટાટા એસ / છોટા હાથી',
    nameHi: 'टाटा ऐस / छोटा हाथी',
    typicalPayloadQuintals: { min: 8, max: 14, standard: 10 },
    maxPayloadTonnes: 1.2,
    operationalRadiusKm: { min: 5, max: 50, optimal: 25 },
    baseRatePerKm: 22.0, 
    minimumHireCharge: 500,
    standardHandlingRatePerQuintal: 15.0,
    suitableFor: 'Small marginal farmer lots, seed bags, or narrow village approach roads',
    fuelType: 'Diesel / CNG',
  },
  {
    id: 'medium_truck',
    name: 'Medium Commercial Truck (6-Wheeler Eicher / Tata 1109)',
    nameGu: '૬-વ્હીલર આઇશર ટ્રક',
    nameHi: '६-पहिया आयशर ट्रक',
    typicalPayloadQuintals: { min: 60, max: 100, standard: 80 },
    maxPayloadTonnes: 9.0,
    operationalRadiusKm: { min: 30, max: 250, optimal: 120 },
    baseRatePerKm: 48.0, 
    minimumHireCharge: 2200,
    standardHandlingRatePerQuintal: 15.0,
    suitableFor: 'Inter-district transport from farm cluster to regional warehouse or major APMC (e.g. Rajkot/Gondal)',
    fuelType: 'Diesel',
  },
  {
    id: 'heavy_truck',
    name: 'Heavy Commercial Truck (10/12-Wheeler)',
    nameGu: '૧૦/૧૨-વ્હીલર હેવી ટ્રક',
    nameHi: '१०/१२-पहिया भारी ट्रक',
    typicalPayloadQuintals: { min: 160, max: 260, standard: 200 },
    maxPayloadTonnes: 25.0,
    operationalRadiusKm: { min: 80, max: 600, optimal: 300 },
    baseRatePerKm: 75.0, 
    minimumHireCharge: 4500,
    standardHandlingRatePerQuintal: 14.0,
    suitableFor: 'Bulk consignment pooling by Farmer Producer Organizations (FPOs) to port terminals or central warehouses',
    fuelType: 'Diesel',
  },
];

export function getVehicleConfig(vehicleId) {
  if (!vehicleId) return VEHICLE_CATEGORIES[0];
  const clean = String(vehicleId).toLowerCase().trim();
  return (
    VEHICLE_CATEGORIES.find(
      (v) => v.id === clean || v.name.toLowerCase().includes(clean)
    ) || VEHICLE_CATEGORIES[0]
  );
}
