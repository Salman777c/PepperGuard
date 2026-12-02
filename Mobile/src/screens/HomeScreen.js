import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import { API } from '../api';
import { useAuth } from '../context/AuthContext';

const COLORS = {
  bg: '#F0F0F5',
  beige: '#F5E6D0',
  green: '#D6EDD6',
  blue: '#3A5BCD',
  blueOutline: '#4A6AE0',
  dark: '#1A1A2E',
  gray: '#888',
  resultBg: '#E8F5E9',
};

const TOOLS = [
  {
    name: 'Fertilizer\nCalculator',
    icon: '🧪',
    screen: 'FertilizerCalculator',
    bg: '#E8F5E9',
    isNew: false,
  },
  {
    name: 'Pesticide\nCalculator',
    icon: '🌿',
    screen: 'PesticideCalculator',
    bg: '#E3F2FD',
    isNew: true,
  },
  {
    name: 'Farming\nCalculator',
    icon: '🌾',
    screen: 'FarmingCalculator',
    bg: '#FFF3E0',
    isNew: true,
  },
];

const PEPPER_IMAGES = [
  {
    source: require('../../assets/images/pepper_plant.jpg'),
    caption: 'Black Pepper Plant',
  },
  {
    source: require('../../assets/images/pepper_leaves.jpg'),
    caption: 'Pepper Leaves & Berries',
  },
  {
    source: require('../../assets/images/pepper_berries.jpg'),
    caption: 'Black Pepper Berries',
  },
];

const DISEASES = [
  {
    id: 'footrot',
    name: 'Foot Rot',
    emoji: '🍂',
    severityColor: '#F44336',
    severityBg: '#FFEBEE',
    severity: 'High Risk',
    cause: 'Caused by the oomycete pathogen Phytophthora capsici. It thrives in waterlogged soils and warm, humid conditions. The pathogen spreads through infected soil, water runoff, and contaminated tools.',
    symptoms: [
      'Yellowing and wilting of lower leaves',
      'Dark brown to black rotting at the base of the stem',
      'Collar region shows dark water-soaked lesions',
      'Entire vine collapses rapidly in severe cases',
      'Infected berries turn black and drop prematurely',
    ],
    prevention: [
      'Ensure proper field drainage — avoid waterlogging',
      'Use raised beds or mounds for planting',
      'Apply Bordeaux mixture (1%) as preventive spray',
      'Avoid working in fields when wet to prevent spread',
      'Remove and destroy infected plant material immediately',
    ],
    treatment: 'Apply Metalaxyl + Mancozeb (Ridomil Gold) as soil drench and foliar spray. Use copper oxychloride 0.2% spray on affected vines. Repeat every 15 days during monsoon season.',
    season: 'Monsoon (June–Sep)',
    spreadRate: 'Very Fast',
    yieldLoss: 'Up to 90%',
  },
  {
    id: 'pollution',
    name: 'Pollution Disease',
    emoji: '🟤',
    severityColor: '#FF9800',
    severityBg: '#FFF3E0',
    severity: 'Moderate Risk',
    cause: 'Caused by the fungus Colletotrichum gloeosporioides (Pollu disease). Fungal spores spread through rain splash, wind, and infected planting material. High humidity and warm temperatures favor disease development.',
    symptoms: [
      'Shriveled, dark-colored immature berries',
      'Premature shedding of berries before maturity',
      'Circular dark brown spots on leaves with yellow halos',
      'Black discoloration inside infected berries',
      'Spike (flower stalk) dieback in severe infections',
    ],
    prevention: [
      'Spray Bordeaux mixture at berry formation stage',
      'Collect and destroy fallen infected berries',
      'Maintain proper shade and air circulation',
      'Use healthy, certified disease-free planting material',
      'Avoid excessive nitrogen fertilization',
    ],
    treatment: 'Apply Carbendazim 0.1% or Copper oxychloride 0.3% at 2-week intervals during berry development (July–October). Mancozeb 0.25% can also be used as an alternative.',
    season: 'Berry Dev (Jul–Oct)',
    spreadRate: 'Moderate',
    yieldLoss: 'Up to 50%',
  },
  {
    id: 'slow_decline',
    name: 'Slow Decline',
    emoji: '🥀',
    severityColor: '#9C27B0',
    severityBg: '#F3E5F5',
    severity: 'Chronic Risk',
    cause: 'A complex disease caused by a combination of nematode infestation (Radopholus similis, Meloidogyne incognita), fungal root rots (Fusarium, Pythium), and nutritional deficiencies. Poor soil health and continuous monoculture worsen the condition.',
    symptoms: [
      'Gradual yellowing starting from lower leaves moving upward',
      'Progressive leaf drop over months or years',
      'Stunted growth with reduced new shoot production',
      'Sparse foliage and reduced berry production',
      'Root system shows brown discoloration and rotting',
      'Vine becomes unproductive over 2–5 years',
    ],
    prevention: [
      'Apply Carbofuran or Phorate granules for nematode control',
      'Use nematode-free planting material',
      'Incorporate organic matter (compost/FYM) to improve soil health',
      'Practice crop rotation or intercropping',
      'Maintain balanced NPK nutrition',
      'Apply biofertilizers like Trichoderma and Pseudomonas',
    ],
    treatment: 'Apply Carbofuran 3G (30g/vine) in soil around root zone. Drench soil with Carbendazim 0.1% for fungal component. Foliar spray of micronutrients (Zinc, Boron) to recover vine health. Regular application of Trichoderma viride helps suppress soil pathogens.',
    season: 'Year-round',
    spreadRate: 'Slow (Chronic)',
    yieldLoss: 'Up to 70%',
  },
];

const getSprayingCondition = (temp, humidity, windSpeed) => {
  if (humidity > 85 || windSpeed > 20) return 'Poor';
  if (humidity > 70 || windSpeed > 10 || temp > 35) return 'Moderate';
  return 'Good';
};

const getSprayingColor = (condition) => {
  if (condition === 'Good') return '#4CAF50';
  if (condition === 'Moderate') return '#FF9800';
  return '#F44336';
};

const formatDate = (date) => {
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
};

const getRiskColor = (label) => {
  if (!label || label === 'No Risk') return '#4CAF50';
  if (label === 'Low') return '#8BC34A';
  if (label === 'Moderate') return '#FF9800';
  if (label === 'High') return '#FF5722';
  return '#F44336';
};

export default function HomeScreen() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [expandedDisease, setExpandedDisease] = useState(null);

  // Location and weather
  const [weather, setWeather] = useState(null);
  const [placeName, setPlaceName] = useState(null);
  const [locationCoords, setLocationCoords] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationGranted, setLocationGranted] = useState(false);

  const { user, token } = useAuth();
  const navigation = useNavigation();

  // Display messages correctly on Web and Mobile
  const showMessage = (title, message) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // Weather and location
  const fetchWeatherAndLocation = async (lat, lon) => {
    try {
      const geocode = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lon,
      });

      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        const name =
          place.city ||
          place.district ||
          place.subregion ||
          place.region ||
          'Unknown';

        setPlaceName(name);
      }

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m&timezone=auto`
      );

      if (!weatherRes.ok) {
        throw new Error('Weather API request failed');
      }

      const weatherData = await weatherRes.json();
      const current = weatherData.current;

      if (current) {
        setWeather({
          temperature: Math.round(current.temperature_2m),
          humidity: Math.round(current.relative_humidity_2m),
          rainfall: Math.round(current.rain),
          windSpeed: Math.round(current.wind_speed_10m),
        });
      }
    } catch (e) {
      console.error('Weather fetch error:', e);
    }
  };

  const requestLocation = async () => {
    setLocationLoading(true);

    try {
      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        showMessage(
          'Permission Denied',
          'Location permission is required to show weather information.'
        );
        return;
      }

      setLocationGranted(true);

      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setLocationCoords({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      await fetchWeatherAndLocation(
        loc.coords.latitude,
        loc.coords.longitude
      );
    } catch (e) {
      console.error('Location error:', e);
      showMessage(
        'Location Error',
        'Could not get location. Please try again.'
      );
    } finally {
      setLocationLoading(false);
    }
  };

  // Camera
  const takePhoto = async () => {
    try {
      const { status } =
        await ImagePicker.requestCameraPermissionsAsync();

      if (status !== 'granted') {
        showMessage(
          'Permission Needed',
          'Camera permission is required.'
        );
        return;
      }

      const res = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });

      if (!res.canceled) {
        setImage(res.assets[0].uri);
        setResult(null);
      }
    } catch (error) {
      console.error('Camera error:', error);
      showMessage('Camera Error', 'Unable to open camera.');
    }
  };

  // Browse images
  const browseFiles = async () => {
    try {
      const { status } =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (status !== 'granted') {
        showMessage(
          'Permission Needed',
          'Media library permission is required.'
        );
        return;
      }

      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.8,
      });

      if (!res.canceled) {
        setImage(res.assets[0].uri);
        setResult(null);
      }
    } catch (error) {
      console.error('Image Picker Error:', error);
      showMessage('Image Error', 'Unable to select image.');
    }
  };

  // Prediction
  const predict = async () => {
    if (loading) return;

    if (!image) {
      showMessage(
        'No Image',
        'Please take or select a pepper leaf image first.'
      );
      return;
    }

    if (!token) {
      showMessage(
        'Login Required',
        'Your login session is missing. Please logout and login again.'
      );
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      console.log('Starting prediction...');
      console.log('Image URI:', image);
      console.log('User:', user);
      console.log('Token available:', !!token);

      const data = await API.predict(
        image,
        user?.phone,
        locationCoords,
        token
      );

      console.log('Prediction API response:', data);

      if (!data || data.error || data.success === false) {
        showMessage(
          'Prediction Failed',
          data?.message ||
            data?.error ||
            'Unable to process the selected image.'
        );
        return;
      }

      if (!data.prediction) {
        console.error('Unexpected prediction response:', data);

        showMessage(
          'Prediction Error',
          'The server response did not contain a prediction. Check the backend response.'
        );
        return;
      }

      setResult(data);
    } catch (error) {
      console.error('Prediction error:', error);

      showMessage(
        'Connection Error',
        'Could not connect to the prediction server. Check whether Flask is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  const sprayingCondition = weather
    ? getSprayingCondition(
        weather.temperature,
        weather.humidity,
        weather.windSpeed
      )
    : 'Moderate';

  return (
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Header */}
      <Text style={styles.title}>Pepper Guard</Text>

      {/* Weather Cards */}
      <View style={styles.weatherRow}>
        <View style={styles.weatherCard}>
          <Text style={styles.weatherDate}>
            {formatDate(new Date())}
          </Text>

          {locationLoading ? (
            <ActivityIndicator
              color={COLORS.dark}
              style={{ marginTop: 8 }}
            />
          ) : weather ? (
            <>
              <Text style={styles.weatherTemp}>
                {weather.temperature}°C
              </Text>
              <Text style={styles.weatherSub}>
                💧 {weather.humidity}% humidity
              </Text>
            </>
          ) : (
            <Text style={styles.weatherTemp}>—°C</Text>
          )}
        </View>

        <View style={styles.weatherCard}>
          <Text style={styles.weatherLabel}>
            {placeName ? `📍 ${placeName}` : 'Spraying conditions'}
          </Text>

          {locationLoading ? (
            <ActivityIndicator
              color={COLORS.dark}
              style={{ marginTop: 8 }}
            />
          ) : (
            <Text
              style={[
                styles.weatherValue,
                weather && {
                  color: getSprayingColor(sprayingCondition),
                },
              ]}
            >
              {sprayingCondition}
            </Text>
          )}

          {weather && (
            <Text style={styles.weatherSub}>
              💨 {weather.windSpeed} km/h wind
            </Text>
          )}
        </View>
      </View>

      {/* Location Bar */}
      {!locationGranted && (
        <View style={styles.locationBar}>
          <Text style={styles.locationText}>
            Allow location access to see weather info
          </Text>

          <TouchableOpacity
            onPress={requestLocation}
            disabled={locationLoading}
          >
            <Text style={styles.allowBtn}>
              {locationLoading ? '...' : 'Allow'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Camera Card */}
      <View style={styles.cameraCard}>
        {image ? (
          <Image
            source={{ uri: image }}
            style={styles.previewImage}
          />
        ) : (
          <>
            <Text style={styles.cameraIcon}>📷</Text>
            <Text style={styles.cameraTitle}>Take a picture</Text>
          </>
        )}

        <TouchableOpacity
          style={styles.btnFilled}
          onPress={takePhoto}
        >
          <Text style={styles.btnFilledText}>
            Take a picture
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btnOutline}
          onPress={browseFiles}
        >
          <Text style={styles.btnOutlineText}>
            Browse from files
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.btnFilled,
            loading && { opacity: 0.7 },
          ]}
          onPress={predict}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnFilledText}>
              Predict
            </Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Result Card */}
      {result && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>
            🔬 Detection Result
          </Text>

          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Prediction:</Text>
            <Text style={styles.resultValue}>
              {result.prediction ?? '—'}
            </Text>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Confidence:</Text>
            <Text style={styles.resultValue}>
              {result.confidence !== undefined
                ? (result.confidence * 100).toFixed(1) + '%'
                : '—'}
            </Text>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Risk Score:</Text>
            <Text style={styles.resultValue}>
              {result.risk ?? 0} / 10
            </Text>
          </View>

          <View style={styles.resultRow}>
            <Text style={styles.resultLabel}>Risk Level:</Text>
            <Text
              style={[
                styles.resultValue,
                {
                  color: getRiskColor(result.risk_label),
                  fontWeight: '800',
                },
              ]}
            >
              {result.risk_label ?? 'No Risk'}
            </Text>
          </View>

          {result.temperature !== undefined && (
            <View style={styles.weatherResultRow}>
              <Text style={styles.weatherResultItem}>
                🌡️ {result.temperature}°C
              </Text>
              <Text style={styles.weatherResultItem}>
                💧 {result.humidity}%
              </Text>
              <Text style={styles.weatherResultItem}>
                🌧️ {result.rainfall}mm
              </Text>
              <Text style={styles.weatherResultItem}>
                💨 {result.wind_speed}km/h
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Tools Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tools</Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.toolsRow}
        >
          {TOOLS.map((tool) => (
            <TouchableOpacity
              key={tool.screen}
              style={[
                styles.toolCard,
                { backgroundColor: tool.bg },
              ]}
              onPress={() => navigation.navigate(tool.screen)}
              activeOpacity={0.85}
            >
              {tool.isNew && (
                <View style={styles.newBadge}>
                  <Text style={styles.newBadgeText}>New</Text>
                </View>
              )}

              <View style={styles.toolIconCircle}>
                <Text style={styles.toolIcon}>{tool.icon}</Text>
              </View>

              <Text style={styles.toolName}>{tool.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* About Black Pepper */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          About Black Pepper 🌿
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.imageRow}
        >
          {PEPPER_IMAGES.map((img, index) => (
            <View key={index} style={styles.imageCard}>
              <Image
                source={img.source}
                style={styles.pepperImage}
                resizeMode="cover"
              />
              <Text style={styles.imageCaption}>
                {img.caption}
              </Text>
            </View>
          ))}
        </ScrollView>

        <View style={styles.descCard}>
          <Text style={styles.descTitle}>
            Piper nigrum — The King of Spices 👑
          </Text>

          <Text style={styles.descText}>
            Black pepper (Piper nigrum) is a flowering vine in the family Piperaceae, cultivated for its fruit — the peppercorn. It is one of the most traded spices in the world and has been used as a spice and medicine since ancient times.
          </Text>

          <View style={styles.factRow}>
            <View style={styles.factCard}>
              <Text style={styles.factIcon}>🌍</Text>
              <Text style={styles.factLabel}>Origin</Text>
              <Text style={styles.factValue}>Kerala, India</Text>
            </View>

            <View style={styles.factCard}>
              <Text style={styles.factIcon}>📏</Text>
              <Text style={styles.factLabel}>Vine Height</Text>
              <Text style={styles.factValue}>Up to 10 m</Text>
            </View>

            <View style={styles.factCard}>
              <Text style={styles.factIcon}>🌡️</Text>
              <Text style={styles.factLabel}>Ideal Temp</Text>
              <Text style={styles.factValue}>20–30°C</Text>
            </View>
          </View>

          <View style={styles.factRow}>
            <View style={styles.factCard}>
              <Text style={styles.factIcon}>💧</Text>
              <Text style={styles.factLabel}>Rainfall</Text>
              <Text style={styles.factValue}>1250–2000 mm</Text>
            </View>

            <View style={styles.factCard}>
              <Text style={styles.factIcon}>🌱</Text>
              <Text style={styles.factLabel}>Lifespan</Text>
              <Text style={styles.factValue}>15–20 years</Text>
            </View>

            <View style={styles.factCard}>
              <Text style={styles.factIcon}>📅</Text>
              <Text style={styles.factLabel}>Harvest</Text>
              <Text style={styles.factValue}>Nov – Jan</Text>
            </View>
          </View>

          <Text style={styles.descSubTitle}>
            🌱 Growing Conditions
          </Text>

          <Text style={styles.descText}>
            Black pepper thrives in tropical climates with high humidity and well-distributed rainfall. It prefers well-drained, humus-rich laterite soils with a pH of 5.5–6.5. The vine requires a support tree (standard) to climb and grows best at altitudes of 0–1500 m above sea level.
          </Text>

          <Text style={styles.descSubTitle}>
            🍃 Leaf Characteristics
          </Text>

          <Text style={styles.descText}>
            The leaves are broad, ovate to ovate-oblong, dark green and glossy on the upper surface. They are 10–15 cm long and 5–10 cm wide with 5–7 prominent veins. Healthy pepper leaves are deep green, firm, and free from spots or discoloration.
          </Text>

          <Text style={styles.descSubTitle}>
            💰 Economic Importance
          </Text>

          <Text style={styles.descText}>
            India is the largest producer and exporter of black pepper. Kerala contributes over 95% of India's pepper production. A healthy vine can yield 2–4 kg of dry pepper per year. Current market price ranges from ₹350–500 per kg of dry pepper, making it one of the most valuable spice crops.
          </Text>
        </View>
      </View>

      {/* Disease Guide */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>
          Disease Guide 🔬
        </Text>

        <Text style={styles.sectionSub}>
          Tap each disease to learn more
        </Text>

        {DISEASES.map((disease) => (
          <TouchableOpacity
            key={disease.id}
            style={styles.diseaseCard}
            onPress={() =>
              setExpandedDisease(
                expandedDisease === disease.id
                  ? null
                  : disease.id
              )
            }
            activeOpacity={0.9}
          >
            <View style={styles.diseaseHeader}>
              <Text style={styles.diseaseEmoji}>
                {disease.emoji}
              </Text>

              <View style={{ flex: 1 }}>
                <Text style={styles.diseaseName}>
                  {disease.name}
                </Text>

                <View
                  style={[
                    styles.severityBadge,
                    { backgroundColor: disease.severityBg },
                  ]}
                >
                  <View
                    style={[
                      styles.severityDot,
                      { backgroundColor: disease.severityColor },
                    ]}
                  />

                  <Text
                    style={[
                      styles.severityText,
                      { color: disease.severityColor },
                    ]}
                  >
                    {disease.severity}
                  </Text>
                </View>
              </View>

              <Text style={styles.chevron}>
                {expandedDisease === disease.id ? '▲' : '▼'}
              </Text>
            </View>

            {expandedDisease === disease.id && (
              <View style={styles.diseaseBody}>
                <View style={styles.statsRow}>
                  <View
                    style={[
                      styles.statChip,
                      { backgroundColor: disease.severityBg },
                    ]}
                  >
                    <Text style={styles.statChipLabel}>Season</Text>
                    <Text
                      style={[
                        styles.statChipValue,
                        { color: disease.severityColor },
                      ]}
                    >
                      {disease.season}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statChip,
                      { backgroundColor: disease.severityBg },
                    ]}
                  >
                    <Text style={styles.statChipLabel}>Spread</Text>
                    <Text
                      style={[
                        styles.statChipValue,
                        { color: disease.severityColor },
                      ]}
                    >
                      {disease.spreadRate}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.statChip,
                      { backgroundColor: disease.severityBg },
                    ]}
                  >
                    <Text style={styles.statChipLabel}>Yield Loss</Text>
                    <Text
                      style={[
                        styles.statChipValue,
                        { color: disease.severityColor },
                      ]}
                    >
                      {disease.yieldLoss}
                    </Text>
                  </View>
                </View>

                <View style={styles.diseaseSection}>
                  <Text style={styles.diseaseSectionTitle}>
                    🦠 Cause
                  </Text>
                  <Text style={styles.diseaseSectionText}>
                    {disease.cause}
                  </Text>
                </View>

                <View style={styles.diseaseSection}>
                  <Text style={styles.diseaseSectionTitle}>
                    🔍 Symptoms
                  </Text>

                  {disease.symptoms.map((s, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <Text
                        style={[
                          styles.bullet,
                          { color: disease.severityColor },
                        ]}
                      >
                        •
                      </Text>
                      <Text style={styles.bulletText}>{s}</Text>
                    </View>
                  ))}
                </View>

                <View style={styles.diseaseSection}>
                  <Text style={styles.diseaseSectionTitle}>
                    🛡️ Prevention
                  </Text>

                  {disease.prevention.map((p, i) => (
                    <View key={i} style={styles.bulletRow}>
                      <Text
                        style={[
                          styles.bullet,
                          { color: '#4CAF50' },
                        ]}
                      >
                        ✓
                      </Text>
                      <Text style={styles.bulletText}>{p}</Text>
                    </View>
                  ))}
                </View>

                <View
                  style={[
                    styles.diseaseSection,
                    styles.treatmentBox,
                  ]}
                >
                  <Text style={styles.diseaseSectionTitle}>
                    💊 Treatment
                  </Text>
                  <Text style={styles.diseaseSectionText}>
                    {disease.treatment}
                  </Text>
                </View>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 16,
  },

  title: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.dark,
    marginTop: 16,
    marginBottom: 16,
  },

  weatherRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },

  weatherCard: {
    flex: 1,
    backgroundColor: COLORS.beige,
    borderRadius: 16,
    padding: 16,
    minHeight: 90,
  },

  weatherDate: {
    fontSize: 14,
    color: COLORS.gray,
    marginBottom: 4,
  },

  weatherTemp: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.dark,
  },

  weatherLabel: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 4,
  },

  weatherValue: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.dark,
  },

  weatherSub: {
    fontSize: 11,
    color: COLORS.gray,
    marginTop: 4,
  },

  locationBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  locationText: {
    fontSize: 13,
    color: COLORS.gray,
    flex: 1,
  },

  allowBtn: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.blue,
    marginLeft: 8,
  },

  cameraCard: {
    backgroundColor: COLORS.green,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    gap: 14,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 4,
  },

  cameraIcon: {
    fontSize: 64,
    marginBottom: 4,
  },

  cameraTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.dark,
    marginBottom: 8,
  },

  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
    marginBottom: 8,
  },

  btnFilled: {
    backgroundColor: COLORS.blue,
    borderRadius: 30,
    paddingVertical: 16,
    paddingHorizontal: 20,
    width: '100%',
    alignItems: 'center',
  },

  btnFilledText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },

  btnOutline: {
    borderColor: COLORS.blueOutline,
    borderWidth: 2,
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 20,
    width: '100%',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },

  btnOutlineText: {
    color: COLORS.blueOutline,
    fontWeight: '700',
    fontSize: 16,
  },

  resultCard: {
    backgroundColor: COLORS.resultBg,
    borderRadius: 16,
    padding: 20,
    marginTop: 16,
    gap: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#4CAF50',
  },

  resultTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.dark,
    marginBottom: 4,
  },

  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  resultLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.dark,
    width: 110,
  },

  resultValue: {
    fontSize: 15,
    color: COLORS.dark,
    fontWeight: '500',
    flexShrink: 1,
  },

  weatherResultRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#C8E6C9',
  },

  weatherResultItem: {
    fontSize: 12,
    color: '#555',
    fontWeight: '600',
  },

  section: {
    marginTop: 28,
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.dark,
    marginBottom: 4,
  },

  sectionSub: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 14,
  },

  toolsRow: {
    gap: 12,
    paddingRight: 4,
    paddingTop: 12,
    paddingBottom: 4,
  },

  toolCard: {
    width: 130,
    borderRadius: 18,
    padding: 16,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },

  newBadge: {
    position: 'absolute',
    top: -1,
    right: -1,
    backgroundColor: '#CE93D8',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },

  newBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#fff',
  },

  toolIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  toolIcon: {
    fontSize: 24,
  },

  toolName: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.dark,
    lineHeight: 18,
  },

  imageRow: {
    gap: 12,
    paddingTop: 12,
    paddingBottom: 4,
  },

  imageCard: {
    width: 200,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },

  pepperImage: {
    width: 200,
    height: 140,
  },

  imageCaption: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.gray,
    padding: 10,
    textAlign: 'center',
  },

  descCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginTop: 14,
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  descTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.dark,
  },

  descSubTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.dark,
    marginTop: 4,
  },

  descText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 21,
  },

  factRow: {
    flexDirection: 'row',
    gap: 8,
  },

  factCard: {
    flex: 1,
    backgroundColor: '#F8F9FF',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 4,
  },

  factIcon: {
    fontSize: 20,
  },

  factLabel: {
    fontSize: 10,
    color: COLORS.gray,
    fontWeight: '600',
  },

  factValue: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.dark,
    textAlign: 'center',
  },

  diseaseCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },

  diseaseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  diseaseEmoji: {
    fontSize: 32,
  },

  diseaseName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.dark,
    marginBottom: 6,
  },

  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },

  severityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  severityText: {
    fontSize: 11,
    fontWeight: '700',
  },

  chevron: {
    fontSize: 12,
    color: '#aaa',
  },

  diseaseBody: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F5',
    paddingTop: 14,
    gap: 14,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },

  statChip: {
    flex: 1,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
    gap: 4,
  },

  statChipLabel: {
    fontSize: 10,
    color: COLORS.gray,
    fontWeight: '600',
  },

  statChipValue: {
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },

  diseaseSection: {
    gap: 8,
  },

  diseaseSectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.dark,
  },

  diseaseSectionText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },

  bulletRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
  },

  bullet: {
    fontWeight: '800',
    fontSize: 14,
    marginTop: 2,
  },

  bulletText: {
    fontSize: 13,
    color: '#555',
    flex: 1,
    lineHeight: 20,
  },

  treatmentBox: {
    backgroundColor: '#F0FFF4',
    borderRadius: 14,
    padding: 14,
    borderLeftWidth: 3,
    borderLeftColor: '#4CAF50',
  },
});