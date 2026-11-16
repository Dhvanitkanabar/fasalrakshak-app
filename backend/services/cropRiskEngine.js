import { calculateCropStage } from '../data/cropRegistry.js';
import { getAdvisoriesForCrop } from '../data/advisoryLibrary.js';

export const DISTRICT_COORDS = {
  ahmedabad: { lat: 23.0225, lon: 72.5714 },
  amreli: { lat: 21.6032, lon: 71.2221 },
  anand: { lat: 22.5645, lon: 72.9289 },
  aravalli: { lat: 23.4608, lon: 73.3228 },
  banaskantha: { lat: 24.1724, lon: 72.4346 },
  vav_tharad: { lat: 24.3941, lon: 71.6267 },
  bharuch: { lat: 21.7051, lon: 72.9959 },
  bhavnagar: { lat: 21.7645, lon: 72.1519 },
  botad: { lat: 22.1704, lon: 71.6663 },
  chhota_udepur: { lat: 22.3082, lon: 74.0128 },
  dahod: { lat: 22.8378, lon: 74.2536 },
  dang: { lat: 20.7600, lon: 73.7000 },
  devbhumi_dwarka: { lat: 22.2442, lon: 68.9685 },
  gandhinagar: { lat: 23.2156, lon: 72.6369 },
  gir_somnath: { lat: 20.9000, lon: 70.3700 },
  jamnagar: { lat: 22.4707, lon: 70.0577 },
  junagadh: { lat: 21.5222, lon: 70.4579 },
  kheda: { lat: 22.7500, lon: 72.6833 },
  kutch: { lat: 23.2420, lon: 69.6669 },
  mahisagar: { lat: 23.1415, lon: 73.6166 },
  mehsana: { lat: 23.5880, lon: 72.3693 },
  morbi: { lat: 22.8120, lon: 70.8377 },
  narmada: { lat: 21.8700, lon: 73.5000 },
  navsari: { lat: 20.9467, lon: 72.9520 },
  panchmahal: { lat: 22.7758, lon: 73.6149 },
  patan: { lat: 23.8493, lon: 72.1266 },
  porbandar: { lat: 21.6417, lon: 69.6293 },
  rajkot: { lat: 22.3039, lon: 70.8022 },
  sabarkantha: { lat: 23.6038, lon: 72.9644 },
  surat: { lat: 21.1702, lon: 72.8311 },
  surendranagar: { lat: 22.7278, lon: 71.6372 },
  tapi: { lat: 21.2464, lon: 73.3934 },
  vadodara: { lat: 22.3072, lon: 73.1812 },
  valsad: { lat: 20.5992, lon: 72.9342 },
};

const weatherCache = new Map();
const CACHE_TTL_MS = 30 * 60 * 1000; 

export const fetchHyperlocalWeather = async (districtId, lat, lon) => {
  const normDist = districtId ? String(districtId).trim().toLowerCase() : 'ahmedabad';
  const coords = lat && lon ? { lat, lon } : (DISTRICT_COORDS[normDist] || DISTRICT_COORDS.ahmedabad);
  const cacheKey = `${coords.lat.toFixed(2)}_${coords.lon.toFixed(2)}`;

  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return { ...cached.data, fromCache: true, stale: false, cachedAt: new Date(cached.timestamp).toISOString() };
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max&forecast_days=7&timezone=auto`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Open-Meteo returned status ${response.status}`);
    }

    const raw = await response.json();

    const dailyMaxTemps = Array.isArray(raw.daily?.temperature_2m_max)
      ? raw.daily.temperature_2m_max.slice(0, 2).filter((v) => typeof v === 'number')
      : [];
    const dailyMinTemps = Array.isArray(raw.daily?.temperature_2m_min)
      ? raw.daily.temperature_2m_min.slice(0, 2).filter((v) => typeof v === 'number')
      : [];
    const dailyPrecip = Array.isArray(raw.daily?.precipitation_sum)
      ? raw.daily.precipitation_sum.slice(0, 2).filter((v) => typeof v === 'number')
      : [];
    const dailyPrecipProb = Array.isArray(raw.daily?.precipitation_probability_max)
      ? raw.daily.precipitation_probability_max.slice(0, 2).filter((v) => typeof v === 'number')
      : [];
    const dailyWind = Array.isArray(raw.daily?.wind_speed_10m_max)
      ? raw.daily.wind_speed_10m_max.slice(0, 2).filter((v) => typeof v === 'number')
      : [];
    const hourlyHumidity48 = Array.isArray(raw.hourly?.relative_humidity_2m)
      ? raw.hourly.relative_humidity_2m.slice(0, 48).filter((v) => typeof v === 'number')
      : [];

    const nowIso = new Date().toISOString();

    const data = {
      isAvailable: true,
      offline: false,
      latitude: coords.lat,
      longitude: coords.lon,
      districtId: normDist,
      source: 'Open-Meteo Meteorological API',
      fetchedAt: nowIso,
      observationTimestamp: raw.current?.time ? new Date(raw.current.time).toISOString() : nowIso,
      forecastPeriod: {
        type: '48_hour_forecast',
        startDate: raw.daily?.time?.[0] || null,
        endDate: raw.daily?.time?.[1] || null,
        label: 'Next 48 Hours',
      },
      current: {
        temp: typeof raw.current?.temperature_2m === 'number' ? raw.current.temperature_2m : null,
        humidity: typeof raw.current?.relative_humidity_2m === 'number' ? raw.current.relative_humidity_2m : null,
        windSpeed: typeof raw.current?.wind_speed_10m === 'number' ? raw.current.wind_speed_10m : null,
        precipitation: typeof raw.current?.precipitation === 'number' ? raw.current.precipitation : null,
        weatherCode: typeof raw.current?.weather_code === 'number' ? raw.current.weather_code : null,
      },
      forecast48h: {
        isAvailable: dailyMaxTemps.length > 0,
        maxTemp: dailyMaxTemps.length > 0 ? Math.max(...dailyMaxTemps) : null,
        minTemp: dailyMinTemps.length > 0 ? Math.min(...dailyMinTemps) : null,
        totalPrecipitation: dailyPrecip.length > 0 ? dailyPrecip.reduce((a, b) => a + b, 0) : null,
        maxPrecipitationProb: dailyPrecipProb.length > 0 ? Math.max(...dailyPrecipProb) : null,
        maxWindSpeed: dailyWind.length > 0 ? Math.max(...dailyWind) : null,
        avgHumidity: hourlyHumidity48.length > 0 ? hourlyHumidity48.reduce((a, b) => a + b, 0) / hourlyHumidity48.length : null,
        maxHumidity: hourlyHumidity48.length > 0 ? Math.max(...hourlyHumidity48) : null,
      },
    };

    weatherCache.set(cacheKey, { timestamp: Date.now(), data });
    return { ...data, fromCache: false, stale: false, cachedAt: data.fetchedAt };
  } catch (err) {
    
    if (cached) {
      return { ...cached.data, fromCache: true, stale: true, cachedAt: new Date(cached.timestamp).toISOString() };
    }

    return {
      isAvailable: false,
      offline: true,
      message: 'Hyperlocal weather service currently unavailable. Live risk evaluation paused.',
      latitude: coords.lat,
      longitude: coords.lon,
      districtId: normDist,
      current: null,
      forecast48h: null,
      source: 'Weather Service Unavailable',
      fetchedAt: new Date().toISOString(),
      observationTimestamp: null,
      forecastPeriod: null,
    };
  }
};

export const evaluateCropRisk = ({
  cropRecord,
  farmerDistrict = 'ahmedabad',
  farmerTaluka = '',
  weatherData,
}) => {
  const risks = [];
  const now = new Date();

  const stageInfo = calculateCropStage(cropRecord.cropName || cropRecord.cropId, cropRecord.sowingDate);
  const activeStageId = cropRecord.farmerConfirmedStage || stageInfo.estimatedStage?.id || 'vegetative';
  const activeStageName = stageInfo.estimatedStage?.name || 'Vegetative Growth';
  const cropId = stageInfo.crop?.id || String(cropRecord.cropName || 'crop').toLowerCase();

  if (!weatherData || weatherData.isAvailable === false || weatherData.offline === true || !weatherData.forecast48h) {
    return {
      stageInfo,
      risks: [],
      advisories: getAdvisoriesForCrop({
        cropId,
        stageId: activeStageId,
        districtId: farmerDistrict,
        limit: 3,
      }),
      weatherEvaluationStatus: {
        evaluated: false,
        reason: 'Live forecast data unavailable. Risk evaluation skipped to prevent fabricated alerts.',
      },
    };
  }

  const f48 = weatherData.forecast48h;

  if (
    cropId === 'wheat' &&
    (activeStageId === 'grain_filling' || activeStageId === 'heading_flowering') &&
    typeof f48.maxTemp === 'number'
  ) {
    if (f48.maxTemp >= 32) {
      const isCritical = f48.maxTemp >= 35;
      risks.push({
        cropId: cropRecord.cropId || cropRecord._id,
        cropName: cropRecord.cropName,
        riskCategory: 'weather',
        riskTitle: {
          en: 'Terminal Heat Stress Risk during Wheat Grain Filling',
          gu: 'ઘઉંમાં દાણા ભરાતી વખતે ગરમીનું જોખમ',
          hi: 'गेहूं में दाना भरने के दौरान तापमान वृद्धि का खतरा',
        },
        riskLevel: isCritical ? 'critical' : 'high',
        explanation: {
          en: `Forecast maximum temperature of ${f48.maxTemp.toFixed(1)}°C exceeds the critical 32°C threshold during wheat grain filling. Prolonged daytime temperatures above 32°C impair starch accumulation and shorten the grain filling period.`,
          gu: `ઘઉંમાં દાણા ભરાવાની અવસ્થાએ તાપમાન ${f48.maxTemp.toFixed(1)}° સે. રહેવાની આગાહી છે જે ૩૨° સે.ની મર્યાદા કરતાં વધુ છે. તેનાથી દાણા વહેલા સુકાઈને ચીમળાઈ જવાનું જોખમ રહે છે.`,
          hi: `गेहूं में दाना भरते समय तापमान ${f48.maxTemp.toFixed(1)}°C रहने का अनुमान है जो 32°C की सीमा से अधिक है। इससे दाना समय से पहले सूखकर सिकुड़ सकता है।`,
        },
        weatherObservations: {
          forecastMaxTemp: f48.maxTemp,
          thresholdTemp: 32,
          unit: '°C',
        },
        forecastPeriod: 'Next 48 Hours',
        affectedStage: activeStageName,
        recommendedAction: {
          en: 'Apply light and frequent evening irrigation. Spray 1.5% Potassium Nitrate (13:0:45) (150g in 10L water) to enhance heat tolerance.',
          gu: 'સાંજના સમયે હળવું પિયત આપવું. ગરમી સામે પ્રતિકારકતા માટે પોટેશિયમ નાઈટ્રેટ (૧૩:૦:૪૫) ૧.૫% (૧૫૦ ગ્રામ/૧૦ લિટર) છાંટવું.',
          hi: 'शाम के समय हल्का पानी लगाएं। 13:0:45 पोटेशियम नाइट्रेट 1.5% का पर्णीय छिड़काव करें।',
        },
        source: 'Anand Agricultural University (AAU) Directorate of Research & ICAR-IIWBR',
        sourceDate: '2024-02-15',
        officialReferenceUrl: 'https://iiwbr.icar.gov.in',
        evaluationTimestamp: now.toISOString(),
        classification: 'Forecast Risk',
        verificationStatus: 'VERIFIED',
      });
    }
  }

  if (
    cropId === 'cumin' &&
    (activeStageId === 'flowering' || activeStageId === 'seed_formation') &&
    typeof f48.avgHumidity === 'number'
  ) {
    const isHumid = f48.avgHumidity >= 75 || (typeof f48.maxHumidity === 'number' && f48.maxHumidity >= 85);
    const hasMoisture = (typeof f48.totalPrecipitation === 'number' && f48.totalPrecipitation > 0.5) ||
                        (typeof f48.maxPrecipitationProb === 'number' && f48.maxPrecipitationProb > 40);

    if (isHumid && hasMoisture) {
      risks.push({
        cropId: cropRecord.cropId || cropRecord._id,
        cropName: cropRecord.cropName,
        riskCategory: 'disease_risk',
        riskTitle: {
          en: 'Weather Conducive to Alternaria Blight (Kalio) in Cumin',
          gu: 'જીરુંમાં કાળીયો (ચરમી) રોગ માટે અનુકૂળ વાતાવરણની ચેતવણી',
          hi: 'जीरे में झुलसा (कालिया) रोग के अनुकूल मौसम की चेतावनी',
        },
        riskLevel: (typeof f48.totalPrecipitation === 'number' && f48.totalPrecipitation >= 5) ? 'critical' : 'high',
        explanation: {
          en: `Average humidity of ${Math.round(f48.avgHumidity)}% with rain probability during flowering creates atmospheric conditions favorable for Alternaria blight spore germination. Note: This is an environmental risk forecast, not an observed outbreak.`,
          gu: `ફૂલ અવસ્થાએ સરેરાશ ભેજ ${Math.round(f48.avgHumidity)}% અને વરસાદની શક્યતા કાળીયો (ચરમી) ફૂગના ફેલાવા માટે અનુકૂળ વાતાવરણ બનાવે છે. આ હવામાન આધારિત સંભવિત જોખમ છે.`,
          hi: `फूल आने की अवस्था में औसत नमी ${Math.round(f48.avgHumidity)}% और बारिश की संभावना झुलसा रोग के प्रसार के अनुकूल है। यह मौसम आधारित पूर्वानुमान जोखिम है।`,
        },
        weatherObservations: {
          forecastAvgHumidity: Math.round(f48.avgHumidity),
          totalPrecipitation: typeof f48.totalPrecipitation === 'number' ? f48.totalPrecipitation : 0,
          maxPrecipitationProb: typeof f48.maxPrecipitationProb === 'number' ? f48.maxPrecipitationProb : 0,
        },
        forecastPeriod: 'Next 48 Hours',
        affectedStage: activeStageName,
        recommendedAction: {
          en: 'Avoid irrigation. Apply preventive spray of Mancozeb 75 WP @ 30g per 15L water before overcast conditions spread.',
          gu: 'પિયત આપવું નહીં. અગમચેતીરૂપે મેન્કોઝેબ ૭૫ વે.પા. ૩૦ ગ્રામ પ્રતિ ૧૫ લિટર પાણીમાં ઓગાળી છંટકાવ કરવો.',
          hi: 'सिंचाई रोकें। एहतियात के तौर पर मैंकोजेब 75 WP (30 ग्राम/15 लीटर) का छिड़काव करें।',
        },
        source: 'Sardarkrushinagar Dantiwada Agricultural University (SDAU) Seed Spice Advisory',
        sourceDate: '2024-01-12',
        officialReferenceUrl: 'http://www.sdau.edu.in',
        evaluationTimestamp: now.toISOString(),
        classification: 'Forecast Risk',
        verificationStatus: 'PARTIALLY_VERIFIED',
      });
    }
  }

  if (
    cropId === 'cotton' &&
    (activeStageId === 'squaring' || activeStageId === 'flowering_boll') &&
    typeof f48.totalPrecipitation === 'number'
  ) {
    if (f48.totalPrecipitation >= 50) {
      risks.push({
        cropId: cropRecord.cropId || cropRecord._id,
        cropName: cropRecord.cropName,
        riskCategory: 'weather',
        riskTitle: {
          en: 'Excess Rainfall & Water Stagnation Hazard in Cotton',
          gu: 'ભારે વરસાદથી કપાસમાં પાણી ભરાવો અને ચાંપવા ખરવાની સાવચેતી',
          hi: 'भारी बारिश से कपास में जलभराव एवं कली गिरने की चेतावनी',
        },
        riskLevel: f48.totalPrecipitation >= 75 ? 'critical' : 'high',
        explanation: {
          en: `Forecast cumulative rainfall of ${f48.totalPrecipitation.toFixed(1)} mm in 48 hours presents waterlogging risk in poorly drained black soils. Water stagnation for >24 hours triggers root hypoxia and ethylene-induced square/boll shedding. Note: Well-drained soils are unaffected.`,
          gu: `આગામી ૪૮ કલાકમાં ${f48.totalPrecipitation.toFixed(1)} મિ.મી. ભારે વરસાદની આગાહીથી કાળી જમીનમાં પાણી ભરાઈ રહેવાનું જોખમ છે. ૨૪ કલાકથી વધુ પાણી ભરાયેલું રહે તો જ ચાંપવા-ઝીંડવા ખરી પડે છે. નિતારવાળી જમીનમાં જોખમ રહેતું નથી.`,
          hi: `अगले 48 घंटों में ${f48.totalPrecipitation.toFixed(1)} मिमी भारी वर्षा से जलभराव की स्थिति बन सकती है। 24 घंटे से अधिक पानी रुकने पर ही कलियां गिरने का खतरा होता है। उत्तम जल निकासी वाले खेतों में नुकसान नहीं होता।`,
        },
        weatherObservations: {
          forecastPrecipitation48h: f48.totalPrecipitation,
          thresholdPrecipitation: 50,
          unit: 'mm',
        },
        forecastPeriod: 'Next 48 Hours',
        affectedStage: activeStageName,
        recommendedAction: {
          en: 'Open drainage channels immediately to prevent water stagnating around crop roots for more than 24 hours.',
          gu: 'ખેતરમાંથી વધારાના વરસાદી પાણીના નિકાલ માટે તાત્કાલિક નીક-કાંસ ખુલ્લા કરવા જેથી ૨૪ કલાકથી વધુ પાણી ભરાઈ ન રહે.',
          hi: 'खेत से अतिरिक्त पानी की निकासी की व्यवस्था करें ताकि 24 घंटे से अधिक समय तक पानी जमा न रहे।',
        },
        source: 'Junagadh Agricultural University (JAU) & ICAR-CICR Package of Practices',
        sourceDate: '2024-08-15',
        officialReferenceUrl: 'https://cicr.icar.gov.in',
        evaluationTimestamp: now.toISOString(),
        classification: 'Forecast Risk',
        verificationStatus: 'PARTIALLY_VERIFIED',
      });
    }
  }

  if (
    cropId === 'groundnut' &&
    (activeStageId === 'pod_development' || activeStageId === 'flowering_pegging') &&
    typeof f48.avgHumidity === 'number' &&
    typeof f48.maxTemp === 'number'
  ) {
    if (f48.avgHumidity >= 80 && f48.maxTemp >= 22 && f48.maxTemp <= 32) {
      risks.push({
        cropId: cropRecord.cropId || cropRecord._id,
        cropName: cropRecord.cropName,
        riskCategory: 'disease_risk',
        riskTitle: {
          en: 'High Humidity Weather Favoring Tikka (Leaf Spot) in Groundnut',
          gu: 'મગફળીમાં ભેજવાળા હવામાનથી ટીક્કા રોગની અનુકૂળતા',
          hi: 'मूंगफली में अधिक आर्द्रता से टिक्का रोग के अनुकूल मौसम',
        },
        riskLevel: 'moderate',
        explanation: {
          en: `Prolonged relative humidity of ${Math.round(f48.avgHumidity)}% with moderate temperatures (${f48.maxTemp.toFixed(1)}°C) provides optimal microclimate for Cercospora fungal reproduction on lower leaves.`,
          gu: `${Math.round(f48.avgHumidity)}% જેટલો ઊંચો ભેજ અને ${f48.maxTemp.toFixed(1)}° સે. તાપમાન નીચેના પાન પર ટીક્કા રોગના ફેલાવા માટે અનુકૂળ માહોલ બનાવે છે.`,
          hi: `${Math.round(f48.avgHumidity)}% आर्द्रता और ${f48.maxTemp.toFixed(1)}°C तापमान मूंगफली में टिक्का रोग के कवक प्रसार के अनुकूल है।`,
        },
        weatherObservations: {
          forecastAvgHumidity: Math.round(f48.avgHumidity),
          forecastMaxTemp: f48.maxTemp,
        },
        forecastPeriod: 'Next 48 Hours',
        affectedStage: activeStageName,
        recommendedAction: {
          en: 'Scout lower canopy leaves. If dark brown spots are spotted, spray Mancozeb 75 WP @ 30g per 15L water.',
          gu: 'નીચેના પાનનું નિરીક્ષણ કરવું. ટપકાં દેખાય તો મેન્કોઝેબ ૭૫ વે.પા. ૩૦ ગ્રામ/૧૫ લિટરમાં છાંટવું.',
          hi: 'निचली पत्तियों की जांच करें। धब्बे दिखने पर मैंकोजेब 75 WP (30 ग्राम/15 लीटर) का छिड़काव करें।',
        },
        source: 'ICAR - Directorate of Groundnut Research (ICAR-DGR) Junagadh',
        sourceDate: '2024-08-28',
        officialReferenceUrl: 'https://dgr.icar.gov.in',
        evaluationTimestamp: now.toISOString(),
        classification: 'Forecast Risk',
        verificationStatus: 'VERIFIED',
      });
    }
  }

  if (
    cropId === 'paddy' &&
    (activeStageId === 'panicle_initiation' || activeStageId === 'tillering') &&
    typeof f48.maxHumidity === 'number' &&
    typeof f48.minTemp === 'number'
  ) {
    if (f48.maxHumidity >= 85 && f48.minTemp >= 18 && f48.minTemp <= 24) {
      risks.push({
        cropId: cropRecord.cropId || cropRecord._id,
        cropName: cropRecord.cropName,
        riskCategory: 'disease_risk',
        riskTitle: {
          en: 'Cloudy & Cool Night Microclimate: Paddy Blast Alert',
          gu: 'ડાંગરમાં વાદળછાયું અને ઠંડી રાત્રિનું હવામાન: બ્લાસ્ટ રોગની ચેતવણી',
          hi: 'धान में ठंडी रात एवं बादलों का मौसम: ब्लास्ट रोग की चेतावनी',
        },
        riskLevel: 'high',
        explanation: {
          en: `Night temperature of ${f48.minTemp.toFixed(1)}°C coupled with high peak humidity (${Math.round(f48.maxHumidity)}%) increases risk of leaf blast (Pyricularia oryzae) infection in puddled fields.`,
          gu: `રાત્રિનું તાપમાન ${f48.minTemp.toFixed(1)}° સે. અને મહત્તમ ભેજ ${Math.round(f48.maxHumidity)}% રહેવાની આગાહીથી ડાંગરમાં બ્લાસ્ટ રોગનું જોખમ વધે છે.`,
          hi: `रात का तापमान ${f48.minTemp.toFixed(1)}°C और उच्च आर्द्रता (${Math.round(f48.maxHumidity)}%) धान में ब्लास्ट रोग के संक्रमण का जोखिम बढ़ाती है।`,
        },
        weatherObservations: {
          forecastMinTemp: f48.minTemp,
          forecastMaxHumidity: Math.round(f48.maxHumidity),
        },
        forecastPeriod: 'Next 48 Hours',
        affectedStage: activeStageName,
        recommendedAction: {
          en: 'Suspend extra nitrogen/urea application. Spray Tricyclazole 75 WP @ 10g in 15L water if spindle-shaped lesions appear.',
          gu: 'વધારાનો યુરિયા ખાતર આપવો નહીં. ત્રાંસા ડાઘા દેખાય તો ટ્રાયસાયક્લાઝોલ ૭૫ વે.પા. ૧૦ ગ્રામ/૧૫ લિટરમાં છાંટવું.',
          hi: 'यूरिया का अतिरिक्त छिड़काव रोकें। लक्षण दिखने पर ट्राइसाइक्लाजोल 75 WP (10 ग्राम/15 लीटर) का छिड़काव करें।',
        },
        source: 'Navsari Agricultural University (NAU) Rice Research Station Vyara',
        sourceDate: '2024-09-18',
        officialReferenceUrl: 'https://nau.in',
        evaluationTimestamp: now.toISOString(),
        classification: 'Forecast Risk',
        verificationStatus: 'VERIFIED',
      });
    }
  }

  if (typeof f48.maxWindSpeed === 'number' && f48.maxWindSpeed >= 18) {
    risks.push({
      cropId: cropRecord.cropId || cropRecord._id,
      cropName: cropRecord.cropName,
      riskCategory: 'operational',
      riskTitle: {
        en: 'High Wind Velocity Warning: Unsuitable for Foliar Spray',
        gu: 'પવનની તેજ ગતિની ચેતવણી: છંટકાવ માટે પ્રતિકૂળ હવામાન',
        hi: 'तेज हवा की चेतावनी: छिड़काव के लिए प्रतिकूल मौसम',
      },
      riskLevel: f48.maxWindSpeed >= 25 ? 'high' : 'moderate',
      explanation: {
        en: `Forecast wind speed of ${f48.maxWindSpeed.toFixed(1)} km/h causes severe spray droplet drift, pesticide wastage, and uneven chemical coverage.`,
        gu: `પવનની ગતિ ${f48.maxWindSpeed.toFixed(1)} કિ.મી./કલાક રહેવાની શક્યતા હોવાથી દવાના ટીપાં ઉડી જશે અને દવાનો બગાડ થશે.`,
        hi: `हवा की गति ${f48.maxWindSpeed.toFixed(1)} किमी/घंटा रहने से कीटनाशक का बहाव होगा और दवा बेकार जाएगी।`,
      },
      weatherObservations: {
        forecastWindSpeed: f48.maxWindSpeed,
        thresholdWindSpeed: 18,
        unit: 'km/h',
      },
      forecastPeriod: 'Next 24 Hours',
      affectedStage: activeStageName,
      recommendedAction: {
        en: 'Postpone pesticide, fungicide, and foliar fertilizer sprays until wind drops below 15 km/h (typically early morning hours).',
        gu: 'પવનની ગતિ ૧૫ કિ.મી./કલાકથી ઘટે ત્યાં સુધી (સામાન્ય રીતે વહેલી સવારે) કોઈપણ છંટકાવ મોકૂફ રાખવો.',
        hi: 'हवा की गति 15 किमी/घंटा से कम होने तक (आमतौर पर सुबह के समय) किसी भी प्रकार का छिड़काव न करें।',
      },
      source: 'Central Insecticides Board & Registration Committee (CIBRC) Spray Safety Standards',
      sourceDate: '2024-01-01',
      officialReferenceUrl: 'https://cibrc.gov.in',
      evaluationTimestamp: now.toISOString(),
      classification: 'Forecast Risk',
      verificationStatus: 'VERIFIED',
    });
  }

  return {
    stageInfo,
    risks,
    advisories: getAdvisoriesForCrop({
      cropId,
      stageId: activeStageId,
      districtId: farmerDistrict,
      limit: 3,
    }),
    weatherEvaluationStatus: {
      evaluated: true,
      timestamp: now.toISOString(),
    },
  };
};

export default {
  DISTRICT_COORDS,
  fetchHyperlocalWeather,
  evaluateCropRisk,
};
