import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, SPACING, FONT_SIZES, BORDER_RADIUS, SHADOWS } from '../../constants/theme';
import { useLanguage } from '../../contexts/LanguageContext';

export const WEATHER_LAYERS = [
  { id: 'radar', name: 'Live Radar', icon: 'radio-outline', unit: 'dBZ / Rain Rate' },
  { id: 'temp', name: 'Temperature', icon: 'thermometer-outline', unit: '°C' },
  { id: 'precip', name: 'Rainfall', icon: 'rainy-outline', unit: 'mm / hr' },
  { id: 'wind', name: 'Wind Speed', icon: 'speedometer-outline', unit: 'km / h' },
  { id: 'clouds', name: 'Cloud Cover', icon: 'cloud-outline', unit: '%' },
];

export const WeatherMap = ({
  latitude = 22.5525,
  longitude = 72.9552,
  locationName = 'Farm Location',
  onLocationSelect,
  style,
}) => {
  const { t } = useLanguage();
  const webViewRef = useRef(null);
  const [activeLayer, setActiveLayer] = useState('radar');
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [radarTimestamp, setRadarTimestamp] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchRadarInfo() {
      try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        const data = await res.json();
        if (isMounted && data.radar && data.radar.past && data.radar.past.length > 0) {
          const latest = data.radar.past[data.radar.past.length - 1];
          setRadarTimestamp(latest.path || latest.time);
        }
      } catch (err) {
        console.warn('Could not fetch RainViewer timestamp:', err.message);
      }
    }
    fetchRadarInfo();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (isMapLoaded && webViewRef.current) {
      const script = `
        if (window.updateMapLocation) {
          window.updateMapLocation(${latitude}, ${longitude}, "${locationName.replace(/"/g, '')}");
        }
      `;
      webViewRef.current.injectJavaScript(script);
    }
  }, [latitude, longitude, locationName, isMapLoaded]);

  const handleLayerChange = (layerId) => {
    setActiveLayer(layerId);
    if (webViewRef.current) {
      const script = `
        if (window.setWeatherLayer) {
          window.setWeatherLayer("${layerId}");
        }
      `;
      webViewRef.current.injectJavaScript(script);
    }
  };

  const handleCenterMap = () => {
    if (webViewRef.current) {
      const script = `
        if (window.recenterMap) {
          window.recenterMap();
        }
      `;
      webViewRef.current.injectJavaScript(script);
    }
  };

  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'MAP_CLICKED' && onLocationSelect) {
        onLocationSelect(data.lat, data.lng);
      } else if (data.type === 'MAP_READY') {
        setIsMapLoaded(true);
      }
    } catch (e) {
      
    }
  };

  const mapHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css" />
      <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js"></script>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body, #map { width: 100%; height: 100%; background: #F8FAF8; overflow: hidden; }
        .custom-pin {
          width: 32px;
          height: 32px;
          border-radius: 16px;
          background: #16A34A;
          border: 3px solid #BBF7D0;
          box-shadow: 0 4px 12px rgba(22, 163, 74, 0.35);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 16px;
        }
        .pin-radar-ring {
          position: absolute;
          width: 48px;
          height: 48px;
          border-radius: 24px;
          border: 2px solid rgba(74, 222, 128, 0.6);
          animation: ringPulse 2s infinite ease-out;
          top: -8px;
          left: -8px;
          pointer-events: none;
        }
        @keyframes ringPulse {
          0% { transform: scale(0.6); opacity: 1; }
          100% { transform: scale(1.6); opacity: 0; }
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var currentLat = ${latitude};
        var currentLon = ${longitude};
        var currentLayerId = "${activeLayer}";
        var radarPath = "${radarTimestamp || ''}";
        var map = L.map('map', {
          zoomControl: false,
          attributionControl: false
        }).setView([currentLat, currentLon], 10);
        var osmBase = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 18,
          minZoom: 4
        }).addTo(map);
        var weatherLayers = {};
        if (radarPath) {
          weatherLayers['radar'] = L.tileLayer('https://tilecache.rainviewer.com/v2/radar/' + radarPath + '/512/{z}/{x}/{y}/2/1_1.png', {
            opacity: 0.75,
            zIndex: 10
          });
          weatherLayers['radar'].addTo(map);
        }
        weatherLayers['temp'] = L.tileLayer('https://tile.openweathermap.org/map/temp_new/{z}/{x}/{y}.png?appid=9aaeda92fc69f24e5f44ea47a3948c37', {
          opacity: 0.65,
          zIndex: 10
        });
        weatherLayers['precip'] = L.tileLayer('https://tile.openweathermap.org/map/precipitation_new/{z}/{x}/{y}.png?appid=9aaeda92fc69f24e5f44ea47a3948c37', {
          opacity: 0.75,
          zIndex: 10
        });
        weatherLayers['wind'] = L.tileLayer('https://tile.openweathermap.org/map/wind_new/{z}/{x}/{y}.png?appid=9aaeda92fc69f24e5f44ea47a3948c37', {
          opacity: 0.7,
          zIndex: 10
        });
        weatherLayers['clouds'] = L.tileLayer('https://tile.openweathermap.org/map/clouds_new/{z}/{x}/{y}.png?appid=9aaeda92fc69f24e5f44ea47a3948c37', {
          opacity: 0.7,
          zIndex: 10
        });
        var customIcon = L.divIcon({
          className: 'marker-container',
          html: '<div style="position:relative;"><div class="pin-radar-ring"></div><div class="custom-pin">🌾</div></div>',
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        var marker = L.marker([currentLat, currentLon], { icon: customIcon }).addTo(map);
        map.on('click', function(e) {
          var lat = Number(e.latlng.lat.toFixed(4));
          var lng = Number(e.latlng.lng.toFixed(4));
          marker.setLatLng([lat, lng]);
          if (window.ReactNativeWebView) {
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'MAP_CLICKED',
              lat: lat,
              lng: lng
            }));
          }
        });
        window.updateMapLocation = function(lat, lon, label) {
          currentLat = lat;
          currentLon = lon;
          marker.setLatLng([lat, lon]);
          map.flyTo([lat, lon], 10, { duration: 1.2 });
        };

        window.recenterMap = function() {
          map.flyTo([currentLat, currentLon], 10, { duration: 0.8 });
        };

        window.setWeatherLayer = function(layerId) {
          Object.keys(weatherLayers).forEach(function(k) {
            if (map.hasLayer(weatherLayers[k])) {
              map.removeLayer(weatherLayers[k]);
            }
          });
          if (weatherLayers[layerId]) {
            weatherLayers[layerId].addTo(map);
          }
        };
        if (window.ReactNativeWebView) {
          window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'MAP_READY' }));
        }
      </script>
    </body>
    </html>
  `;

  const activeLayerInfo = WEATHER_LAYERS.find((l) => l.id === activeLayer) || WEATHER_LAYERS[0];

  return (
    <View style={[styles.container, style]}>
      
      <View style={styles.layerSelectorBar}>
        {WEATHER_LAYERS.map((layer) => {
          const isActive = activeLayer === layer.id;
          return (
            <TouchableOpacity
              key={layer.id}
              style={[styles.layerChip, isActive && styles.layerChipActive]}
              onPress={() => handleLayerChange(layer.id)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={layer.icon}
                size={13}
                color={isActive ? COLORS.primaryDark : COLORS.secondaryText}
              />
              <Text style={[styles.layerChipText, isActive && styles.layerChipTextActive]}>
                {layer.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.mapFrame}>
        <WebView
          ref={webViewRef}
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          style={styles.webView}
          onMessage={handleMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          scrollEnabled={false}
          bounces={false}
          androidLayerType="hardware"
        />

        <TouchableOpacity
          style={styles.recenterBtn}
          onPress={handleCenterMap}
          activeOpacity={0.8}
          accessibilityLabel="Recenter Map"
        >
          <Ionicons name="locate" size={20} color={COLORS.primary} />
        </TouchableOpacity>

        <View style={styles.mapTapHintPill}>
          <Ionicons name="finger-print" size={13} color="#4ADE80" />
          <Text style={styles.mapTapHintText}>Tap map anywhere to inspect village weather</Text>
        </View>

        <View style={styles.legendCard}>
          <View style={styles.legendHeader}>
            <Ionicons name={activeLayerInfo.icon} size={14} color={COLORS.primary} />
            <Text style={styles.legendTitle}>{activeLayerInfo.name} ({activeLayerInfo.unit})</Text>
          </View>
          <View style={styles.legendBar}>
            <View style={[styles.legendStop, { backgroundColor: '#38BDF8' }]} />
            <View style={[styles.legendStop, { backgroundColor: '#4ADE80' }]} />
            <View style={[styles.legendStop, { backgroundColor: '#FCD34D' }]} />
            <View style={[styles.legendStop, { backgroundColor: '#F87171' }]} />
            <View style={[styles.legendStop, { backgroundColor: '#C084FC' }]} />
          </View>
          <View style={styles.legendLabels}>
            <Text style={styles.legendMin}>Low / Moderate</Text>
            <Text style={styles.legendMax}>Heavy / Critical</Text>
          </View>
        </View>
      </View>

      <View style={styles.attributionRow}>
        <Ionicons name="information-circle-outline" size={12} color={COLORS.secondaryText} />
        <Text style={styles.attributionText}>
          Map: © OpenStreetMap | Radar: RainViewer Doppler | Forecast: Open-Meteo
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: SPACING.xs,
  },
  layerSelectorBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: SPACING.sm,
  },
  layerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceWarm,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
  },
  layerChipActive: {
    backgroundColor: '#DCFCE7',
    borderColor: '#4ADE80',
  },
  layerChipText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  layerChipTextActive: {
    color: COLORS.primaryDark,
    fontWeight: '800',
  },
  mapFrame: {
    height: 320,
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: '#D1FAE5',
    backgroundColor: '#E8F5EC',
    position: 'relative',
    ...SHADOWS.card,
  },
  webView: {
    flex: 1,
    backgroundColor: '#F8FAF8',
  },
  recenterBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  mapTapHintPill: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(13, 40, 30, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BORDER_RADIUS.full,
    gap: 5,
  },
  mapTapHintText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  legendCard: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: BORDER_RADIUS.md,
    padding: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.subtle,
  },
  legendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 4,
  },
  legendTitle: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  legendBar: {
    flexDirection: 'row',
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  legendStop: {
    flex: 1,
    height: '100%',
  },
  legendLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  legendMin: {
    fontSize: 9,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  legendMax: {
    fontSize: 9,
    color: COLORS.secondaryText,
    fontWeight: '600',
  },
  attributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    gap: 4,
  },
  attributionText: {
    fontSize: 10,
    color: COLORS.secondaryText,
    fontWeight: '500',
  },
});

export default WeatherMap;
