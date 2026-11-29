
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';
import { useAmbulanceTrip } from './ambulance-trip-context';

type AmbulanceType = 'Basic Life Support' | 'Advanced Life Support';

const emergencyTypes = [
  'Accident',
  'Breathing Problem',
  'Cardiac Emergency',
  'Injury',
  'Other',
];

export default function AmbulanceRequestScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();
  const { createSOSRequest } = useAmbulanceTrip();

  const [location, setLocation] = useState('');
  const [ambulanceType, setAmbulanceType] =
    useState<AmbulanceType>('Basic Life Support');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [phone, setPhone] = useState('');
  const [emergencyType, setEmergencyType] = useState('Accident');
  const [notes, setNotes] = useState('');

  const colors = {
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8298A9' : '#8295A5',
    primary: isDark ? '#35A9B8' : '#087F91',
    card: isDark ? 'rgba(27,48,64,0.76)' : 'rgba(255,255,255,0.58)',
    input: isDark ? 'rgba(16,29,41,0.65)' : 'rgba(255,255,255,0.48)',
    border: isDark
      ? 'rgba(151,184,201,0.20)'
      : 'rgba(255,255,255,0.78)',
    selected: isDark
      ? 'rgba(53,169,184,0.17)'
      : 'rgba(8,127,145,0.10)',
  };

  const backgroundColors: [string, string, ...string[]] = isDark
    ? ['#101D29', '#142635', '#172A39']
    : ['#C6D9E7', '#DCEAF3', '#D5E6F0'];

  const handleSubmit = () => {
  if (
    !location.trim() ||
    !patientName.trim() ||
    !patientAge.trim() ||
    !phone.trim()
  ) {
    Alert.alert(
      'Missing Information',
      'Please fill in your location and all required patient details.'
    );
    return;
  }

  if (!/^\d{10}$/.test(phone.trim())) {
    Alert.alert(
      'Invalid Phone Number',
      'Please enter a valid 10-digit phone number.'
    );
    return;
  }

  if (
    !/^\d{1,3}$/.test(patientAge.trim()) ||
    Number(patientAge) < 1 ||
    Number(patientAge) > 120
  ) {
    Alert.alert('Invalid Age', 'Please enter a valid patient age.');
    return;
  }

  const request = createSOSRequest({
    patientName: patientName.trim(),
    patientAge: patientAge.trim(),
    phone: phone.trim(),
    location: location.trim(),
    emergencyType,
    ambulanceType:
      ambulanceType === 'Basic Life Support' ? 'BLS' : 'ALS',
    notes: notes.trim(),
    priority: 'High',
    userName: patientName.trim(),
    hospitalName: 'City Hospital',
  });

  Alert.alert(
    '🚨 SOS Request Created',
    `Your demo emergency request has been created successfully.\n\nRequest ID: ${request.id}\n\nThe request is now visible in the Ambulance Portal.`,
    [
      {
        text: 'OK',
        onPress: () => router.back(),
      },
    ]
  );
};

  const GlassCard = ({
    children,
    style,
  }: {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
  }) => (
    <View style={[styles.glassWrapper, style]}>
      <BlurView
        intensity={isDark ? 34 : 48}
        tint={isDark ? 'dark' : 'light'}
        style={styles.blurFill}
      >
        <View
          style={[
            styles.glassContent,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );

  const SectionHeading = ({
    title,
    subtitle,
    icon,
  }: {
    title: string;
    subtitle?: string;
    icon: keyof typeof Ionicons.glyphMap;
  }) => (
    <View style={styles.sectionHeading}>
      <View style={styles.sectionHeadingTop}>
        <View
          style={[
            styles.sectionIcon,
            { backgroundColor: `${colors.primary}18` },
          ]}
        >
          <Ionicons name={icon} size={19} color={colors.primary} />
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {title}
        </Text>
      </View>

      {subtitle ? (
        <Text style={[styles.sectionSubtitle, { color: colors.secondary }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );

  const Field = ({
    label,
    placeholder,
    value,
    onChangeText,
    keyboardType,
    multiline = false,
  }: {
    label: string;
    placeholder: string;
    value: string;
    onChangeText: (text: string) => void;
    keyboardType?: 'default' | 'numeric' | 'phone-pad';
    multiline?: boolean;
  }) => (
    <View style={styles.fieldContainer}>
      <Text style={[styles.fieldLabel, { color: colors.text }]}>
        {label}
      </Text>

      <TextInput
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.input,
            borderColor: colors.border,
          },
          multiline && styles.multilineInput,
        ]}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
      />
    </View>
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <Pressable
        onPress={() => router.back()}
        style={[
          styles.headerButton,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons name="arrow-back" size={22} color={colors.text} />
      </Pressable>

      <View style={styles.headerBrandContainer}>
        <Text style={[styles.headerBrand, { color: colors.text }]}>
          Medi<Text style={{ color: '#168FA1' }}>ResQ</Text>
        </Text>

        <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
          Emergency Services
        </Text>
      </View>

      <Pressable
        onPress={toggleTheme}
        style={[
          styles.headerButton,
          {
            backgroundColor: colors.card,
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons
          name={isDark ? 'sunny-outline' : 'moon-outline'}
          size={21}
          color={colors.text}
        />
      </Pressable>
    </View>
  );

  const renderLocation = () => (
    <GlassCard>
      <SectionHeading
        title="Pickup Location"
        subtitle="Where should the ambulance arrive?"
        icon="location-outline"
      />

      <View
        style={[
          styles.locationInputContainer,
          {
            backgroundColor: colors.input,
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons name="location" size={21} color={colors.primary} />

        <TextInput
          style={[styles.locationInput, { color: colors.text }]}
          placeholder="Enter pickup address or landmark"
          placeholderTextColor={colors.muted}
          value={location}
          onChangeText={setLocation}
        />
      </View>

      <Pressable
        onPress={() =>
          Alert.alert(
            'Location Demo',
            'Automatic GPS location detection will be integrated with the backend later. Please enter your pickup address manually for now.'
          )
        }
        style={styles.currentLocationButton}
      >
        <Ionicons name="navigate-outline" size={17} color={colors.primary} />

        <Text style={[styles.currentLocationText, { color: colors.primary }]}>
          Use current location
        </Text>

        <Ionicons name="arrow-forward" size={15} color={colors.primary} />
      </Pressable>
    </GlassCard>
  );

  const renderAmbulanceTypes = () => {
    const types: {
      title: AmbulanceType;
      subtitle: string;
      description: string;
      icon: keyof typeof Ionicons.glyphMap;
      color: string;
    }[] = [
      {
        title: 'Basic Life Support',
        subtitle: 'BLS',
        description: 'Standard emergency transport',
        icon: 'medical-outline',
        color: '#168FA1',
      },
      {
        title: 'Advanced Life Support',
        subtitle: 'ALS',
        description: 'Advanced medical support',
        icon: 'heart-outline',
        color: '#E0525C',
      },
    ];

    return (
      <GlassCard>
        <SectionHeading
          title="Ambulance Type"
          subtitle="Choose the required medical support"
          icon="car-outline"
        />

        {types.map((type) => {
          const selected = ambulanceType === type.title;

          return (
            <Pressable
              key={type.title}
              onPress={() => setAmbulanceType(type.title)}
              style={[
                styles.ambulanceOption,
                {
                  backgroundColor: selected ? colors.selected : colors.input,
                  borderColor: selected ? colors.primary : colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.ambulanceIcon,
                  { backgroundColor: `${type.color}18` },
                ]}
              >
                <Ionicons name={type.icon} size={25} color={type.color} />
              </View>

              <View style={styles.ambulanceInfo}>
                <View style={styles.ambulanceTitleRow}>
                  <Text
                    style={[
                      styles.ambulanceTitle,
                      { color: colors.text },
                    ]}
                  >
                    {type.title}
                  </Text>

                  <View
                    style={[
                      styles.typeTag,
                      { backgroundColor: `${type.color}18` },
                    ]}
                  >
                    <Text style={[styles.typeTagText, { color: type.color }]}>
                      {type.subtitle}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[
                    styles.ambulanceSubtitle,
                    { color: colors.secondary },
                  ]}
                >
                  {type.description}
                </Text>
              </View>

              <Ionicons
                name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                size={23}
                color={selected ? colors.primary : colors.muted}
              />
            </Pressable>
          );
        })}
      </GlassCard>
    );
  };

  const renderPatientDetails = () => (
    <GlassCard>
      <SectionHeading
        title="Patient Details"
        subtitle="Enter the patient's basic information"
        icon="person-outline"
      />

      <Field
        label="Patient Name *"
        placeholder="Enter full name"
        value={patientName}
        onChangeText={setPatientName}
      />

      <View style={styles.twoColumn}>
        <View style={{ flex: 0.8, minWidth: 0 }}>
          <Field
            label="Age *"
            placeholder="Age"
            value={patientAge}
            onChangeText={setPatientAge}
            keyboardType="numeric"
          />
        </View>

        <View style={{ flex: 1.2, minWidth: 0 }}>
          <Field
            label="Phone Number *"
            placeholder="10-digit number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>
      </View>
    </GlassCard>
  );

  const renderEmergencyDetails = () => (
    <GlassCard>
      <SectionHeading
        title="Emergency Details"
        subtitle="Select the reason for assistance"
        icon="alert-circle-outline"
      />

      <View style={styles.emergencyGrid}>
        {emergencyTypes.map((type) => {
          const selected = emergencyType === type;

          return (
            <Pressable
              key={type}
              onPress={() => setEmergencyType(type)}
              style={[
                styles.emergencyChip,
                {
                  backgroundColor: selected ? colors.primary : colors.input,
                  borderColor: selected ? colors.primary : colors.border,
                },
              ]}
            >
              {selected && (
                <Ionicons name="checkmark" size={14} color="#FFFFFF" />
              )}

              <Text
                style={[
                  styles.emergencyChipText,
                  { color: selected ? '#FFFFFF' : colors.text },
                ]}
              >
                {type}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: 22 }}>
        <Field
          label="Additional Notes"
          placeholder="Describe the emergency or any special instructions..."
          value={notes}
          onChangeText={setNotes}
          multiline
        />
      </View>
    </GlassCard>
  );

  return (
    <LinearGradient
      colors={backgroundColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {renderHeader()}

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.pageHeading}>
            <View style={styles.pageHeadingText}>
              <View style={styles.eyebrow}>
                <View style={styles.eyebrowDot} />

                <Text style={[styles.eyebrowText, { color: colors.primary }]}>
                  EMERGENCY RESPONSE
                </Text>
              </View>

              <Text style={[styles.pageTitle, { color: colors.text }]}>
                Ambulance Assistance
              </Text>

              <Text
                style={[styles.pageDescription, { color: colors.secondary }]}
              >
                Request emergency medical transport.
              </Text>
            </View>

            <View
              style={[
                styles.pageIcon,
                { backgroundColor: `${colors.primary}18` },
              ]}
            >
              <Ionicons name="car-sport" size={27} color={colors.primary} />
            </View>
          </View>

          {renderLocation()}
          {renderAmbulanceTypes()}
          {renderPatientDetails()}
          {renderEmergencyDetails()}

          <Pressable
            onPress={handleSubmit}
            style={({ pressed }) => [
              styles.requestButton,
              { opacity: pressed ? 0.88 : 1 },
            ]}
          >
            <LinearGradient
              colors={['#F16B70', '#E0525C', '#C9364E']}
              style={styles.requestGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <View style={styles.requestIcon}>
                <Ionicons name="car-sport" size={22} color="#FFFFFF" />
              </View>

              <Text style={styles.requestButtonText}>
                REQUEST AMBULANCE
              </Text>

              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </LinearGradient>
          </Pressable>

          <View style={styles.disclaimer}>
            <Ionicons
              name="information-circle-outline"
              size={17}
              color={colors.secondary}
            />

            <Text
              style={[styles.disclaimerText, { color: colors.secondary }]}
            >
              Demo interface only. No real ambulance will be dispatched.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  header: {
    paddingHorizontal: 21,
    paddingTop: 52,
    paddingBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerBrandContainer: {
    alignItems: 'center',
  },

  headerBrand: {
    fontSize: 22,
    fontWeight: '900',
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },

  scrollContent: {
    paddingHorizontal: 19,
    paddingTop: 13,
    paddingBottom: 40,
    alignItems: 'stretch',
  },

  pageHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 22,
    gap: 12,
  },

  pageHeadingText: {
    flex: 1,
    minWidth: 0,
  },

  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 9,
  },

  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#E0525C',
  },

  eyebrowText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
  },

  pageTitle: {
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -0.7,
  },

  pageDescription: {
    fontSize: 13,
    marginTop: 7,
    lineHeight: 19,
  },

  pageIcon: {
    width: 53,
    height: 53,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  glassWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: 23,
    overflow: 'hidden',
    marginBottom: 17,
    elevation: 3,
    shadowColor: '#17394B',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },

  blurFill: {
    width: '100%',
  },

  glassContent: {
    width: '100%',
    padding: 18,
    borderWidth: 1,
    borderRadius: 23,
  },

  sectionHeading: {
    marginBottom: 17,
  },

  sectionHeadingTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },

  sectionSubtitle: {
    fontSize: 12,
    marginTop: 7,
    lineHeight: 18,
  },

  locationInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 13,
    minHeight: 54,
    gap: 10,
  },

  locationInput: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    paddingVertical: 12,
  },

  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 14,
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },

  currentLocationText: {
    fontSize: 13,
    fontWeight: '800',
  },

  ambulanceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.3,
    borderRadius: 17,
    padding: 12,
    marginTop: 10,
    minHeight: 78,
    gap: 10,
  },

  ambulanceIcon: {
    width: 45,
    height: 45,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  ambulanceInfo: {
    flex: 1,
    minWidth: 0,
  },

  ambulanceTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },

  ambulanceTitle: {
    fontSize: 14,
    fontWeight: '800',
  },

  typeTag: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },

  typeTagText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  ambulanceSubtitle: {
    fontSize: 11,
    marginTop: 5,
    lineHeight: 16,
  },

  fieldContainer: {
    marginBottom: 17,
    minWidth: 0,
  },

  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },

  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 13,
    fontSize: 13,
    width: '100%',
  },

  multilineInput: {
    minHeight: 105,
    paddingTop: 13,
  },

  twoColumn: {
    flexDirection: 'row',
    gap: 11,
    width: '100%',
  },

  emergencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },

  emergencyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },

  emergencyChipText: {
    fontSize: 12,
    fontWeight: '700',
  },

  requestButton: {
    marginTop: 3,
    borderRadius: 17,
    overflow: 'hidden',
    elevation: 7,
    shadowColor: '#E0525C',
    shadowOpacity: 0.25,
    shadowRadius: 11,
    shadowOffset: { width: 0, height: 4 },
  },

  requestGradient: {
    minHeight: 61,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 14,
  },

  requestIcon: {
    width: 35,
    height: 35,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  requestButtonText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  disclaimer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 17,
    paddingHorizontal: 8,
  },

  disclaimerText: {
    fontSize: 11,
    textAlign: 'center',
    flexShrink: 1,
    lineHeight: 18,
  },
});
