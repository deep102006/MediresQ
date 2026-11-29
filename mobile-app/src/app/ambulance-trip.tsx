
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';

const tripStages = [
  {
    title: 'Request Accepted',
    description: 'Emergency request accepted',
    icon: 'checkmark-circle-outline' as const,
  },
  {
    title: 'Reached Pickup',
    description: 'Arrived at the patient location',
    icon: 'location-outline' as const,
  },
  {
    title: 'Patient Onboard',
    description: 'Patient safely onboarded',
    icon: 'medkit-outline' as const,
  },
  {
    title: 'Reached Hospital',
    description: 'Arrived at destination hospital',
    icon: 'business-outline' as const,
  },
  {
    title: 'Trip Completed',
    description: 'Patient handover completed',
    icon: 'flag-outline' as const,
  },
];

export default function AmbulanceTripScreen() {
  const router = useRouter();
  const { isDark } = useAppTheme();

  const [currentStage, setCurrentStage] = useState(0);

  const colors = {
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8298A9' : '#8295A5',
    primary: isDark ? '#35A9B8' : '#087F91',
    surface: isDark
      ? 'rgba(27,48,64,0.78)'
      : 'rgba(255,255,255,0.62)',
    border: isDark
      ? 'rgba(151,184,201,0.20)'
      : 'rgba(255,255,255,0.78)',
    input: isDark
      ? 'rgba(16,29,41,0.55)'
      : 'rgba(255,255,255,0.48)',
  };

  const backgroundColors: [string, string, ...string[]] = isDark
    ? ['#101D29', '#142635', '#172A39']
    : ['#C6D9E7', '#DCEAF3', '#D5E6F0'];

  const isCompleted = currentStage === tripStages.length - 1;

  const GlassCard = ({
    children,
    style,
  }: {
    children: React.ReactNode;
    style?: object;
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
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );

  const handleNextStage = () => {
    if (currentStage < tripStages.length - 1) {
      const nextStage = currentStage + 1;
      setCurrentStage(nextStage);

      if (nextStage === tripStages.length - 1) {
        Alert.alert(
          'Trip Completed!',
          'The demo emergency trip has been successfully completed.',
          [
            {
              text: 'Back to Dashboard',
              onPress: () => router.replace('/ambulance-dashboard'),
            },
          ]
        );
      }
    }
  };

  const getNextButtonText = () => {
    switch (currentStage) {
      case 0:
        return 'Mark Arrived at Pickup';
      case 1:
        return 'Confirm Patient Onboard';
      case 2:
        return 'Mark Arrived at Hospital';
      case 3:
        return 'Complete Trip';
      default:
        return 'Trip Completed';
    }
  };

  const SectionHeading = ({
    title,
    right,
  }: {
    title: string;
    right?: React.ReactNode;
  }) => (
    <View style={styles.sectionHeader}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>
        {title}
      </Text>
      {right}
    </View>
  );

  return (
    <LinearGradient
      colors={backgroundColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={[
              styles.backButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
              },
            ]}
          >
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Active Trip
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
              Ambulance response
            </Text>
          </View>

          <View
            style={[
              styles.liveBadge,
              {
                backgroundColor: isCompleted
                  ? 'rgba(32,165,138,0.15)'
                  : 'rgba(32,165,138,0.13)',
              },
            ]}
          >
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>
              {isCompleted ? 'COMPLETED' : 'ACTIVE'}
            </Text>
          </View>
        </View>

        {/* EMERGENCY SUMMARY */}
        <LinearGradient
          colors={['#E0525C', '#C9364E']}
          style={styles.emergencyCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <View style={styles.emergencyTop}>
            <View>
              <Text style={styles.emergencyLabel}>EMERGENCY REQUEST</Text>
              <Text style={styles.emergencyId}>MRQ-1024</Text>
            </View>

            <View style={styles.emergencyIcon}>
              <Ionicons name="medkit" size={25} color="#FFFFFF" />
            </View>
          </View>

          <View style={styles.emergencyDivider} />

          <View style={styles.emergencyBottom}>
            <View style={{ flex: 1 }}>
              <Text style={styles.emergencySmall}>Emergency Type</Text>
              <Text style={styles.emergencyValue}>Medical Emergency</Text>
            </View>

            <View style={styles.priorityBadge}>
              <Text style={styles.priorityText}>HIGH PRIORITY</Text>
            </View>
          </View>
        </LinearGradient>

        {/* CURRENT STATUS */}
        <GlassCard style={styles.currentStatusCard}>
          <View style={styles.currentStatusRow}>
            <View style={styles.currentStatusIcon}>
              <Ionicons
                name={tripStages[currentStage].icon}
                size={23}
                color="#FFFFFF"
              />
            </View>

            <View style={styles.currentStatusInfo}>
              <Text style={[styles.currentStatusLabel, { color: colors.secondary }]}>
                CURRENT TRIP STATUS
              </Text>
              <Text style={[styles.currentStatusTitle, { color: colors.text }]}>
                {tripStages[currentStage].title}
              </Text>
              <Text style={[styles.currentStatusDescription, { color: colors.secondary }]}>
                {tripStages[currentStage].description}
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* ROUTE OVERVIEW */}
        <SectionHeading
          title="Route Overview"
          right={
            <View style={styles.demoBadge}>
              <Text style={styles.demoBadgeText}>DEMO MAP</Text>
            </View>
          }
        />

        <GlassCard>
          <LinearGradient
            colors={
              isDark
                ? ['#253B4C', '#1B3040']
                : ['#E5F0F5', '#D7E9E8']
            }
            style={styles.mapPlaceholder}
          >
            <View style={styles.mapRoadHorizontal} />
            <View style={styles.mapRoadVertical} />
            <View style={styles.mapRouteLine} />

            <View style={styles.mapPickup}>
              <Ionicons name="location" size={22} color="#087F91" />
            </View>

            <View style={styles.mapHospital}>
              <Ionicons name="business" size={22} color="#20A58A" />
            </View>

            <View style={styles.mapLabelPickup}>
              <Text style={styles.mapLabelText}>PICKUP</Text>
            </View>

            <View style={styles.mapLabelHospital}>
              <Text style={styles.mapLabelText}>HOSPITAL</Text>
            </View>

            <View style={styles.mapCenterIcon}>
              <Ionicons name="navigate" size={21} color="#FFFFFF" />
            </View>
          </LinearGradient>

          <Text style={[styles.mapNote, { color: colors.secondary }]}>
            Illustrative route only. Live navigation will be integrated later.
          </Text>
        </GlassCard>

        {/* LOCATIONS */}
        <SectionHeading title="Trip Locations" />

        <GlassCard>
          <View style={styles.locationRow}>
            <View style={styles.locationIconBlue}>
              <Ionicons name="location" size={20} color="#087F91" />
            </View>

            <View style={styles.locationInfo}>
              <Text style={[styles.locationLabel, { color: colors.muted }]}>
                PICKUP LOCATION
              </Text>
              <Text style={[styles.locationName, { color: colors.text }]}>
                Model Town, Phagwara
              </Text>
              <Text style={[styles.locationDescription, { color: colors.secondary }]}>
                Patient's reported location
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.locationConnector,
              { borderColor: colors.muted },
            ]}
          />

          <View style={styles.locationRow}>
            <View style={styles.locationIconGreen}>
              <Ionicons name="business" size={20} color="#20A58A" />
            </View>

            <View style={styles.locationInfo}>
              <Text style={[styles.locationLabel, { color: colors.muted }]}>
                DESTINATION HOSPITAL
              </Text>
              <Text style={[styles.locationName, { color: colors.text }]}>
                City Hospital, Phagwara
              </Text>
              <Text style={[styles.locationDescription, { color: colors.secondary }]}>
                Example destination
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* PATIENT DETAILS */}
        <SectionHeading title="Patient Information" />

        <GlassCard>
          <View style={styles.patientCard}>
            <View style={styles.patientIcon}>
              <Ionicons name="person" size={25} color="#087F91" />
            </View>

            <View style={styles.patientInfo}>
              <Text style={[styles.patientName, { color: colors.text }]}>
                Demo Patient
              </Text>
              <Text style={[styles.patientDescription, { color: colors.secondary }]}>
                Patient information is sample data
              </Text>
            </View>

            <Pressable
              onPress={() =>
                Alert.alert(
                  'Contact Patient',
                  'Calling will be available after backend integration.'
                )
              }
              style={styles.callButton}
            >
              <Ionicons name="call-outline" size={19} color="#FFFFFF" />
            </Pressable>
          </View>
        </GlassCard>

        {/* TRIP PROGRESS */}
        <SectionHeading
          title="Trip Progress"
          right={
            <Text style={[styles.progressCount, { color: colors.primary }]}>
              {currentStage + 1}/{tripStages.length}
            </Text>
          }
        />

        <GlassCard>
          {tripStages.map((stage, index) => {
            const completed = index < currentStage;
            const active = index === currentStage;

            return (
              <View key={stage.title} style={styles.progressRow}>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressIcon,
                      {
                        backgroundColor: completed
                          ? '#20A58A'
                          : active
                            ? colors.primary
                            : isDark
                              ? '#304758'
                              : '#E2EBF0',
                      },
                    ]}
                  >
                    <Ionicons
                      name={completed ? 'checkmark' : stage.icon}
                      size={18}
                      color={completed || active ? '#FFFFFF' : colors.muted}
                    />
                  </View>

                  {index !== tripStages.length - 1 && (
                    <View
                      style={[
                        styles.progressLine,
                        {
                          backgroundColor: completed
                            ? '#20A58A'
                            : isDark
                              ? '#304758'
                              : '#E2EBF0',
                        },
                      ]}
                    />
                  )}
                </View>

                <View style={styles.progressContent}>
                  <Text
                    style={[
                      styles.progressTitle,
                      {
                        color: completed || active
                          ? colors.text
                          : colors.muted,
                      },
                    ]}
                  >
                    {stage.title}
                  </Text>

                  <Text
                    style={[
                      styles.progressDescription,
                      { color: colors.secondary },
                    ]}
                  >
                    {stage.description}
                  </Text>

                  {active && (
                    <Text style={[styles.currentStep, { color: colors.primary }]}>
                      CURRENT STEP
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </GlassCard>

        {/* ACTION BUTTON */}
        {!isCompleted ? (
          <Pressable
            onPress={handleNextStage}
            style={({ pressed }) => [
              styles.primaryButton,
              { opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <LinearGradient
              colors={['#168FA1', '#087F91', '#15536D']}
              style={styles.primaryButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.primaryButtonText}>
                {getNextButtonText()}
              </Text>
              <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
            </LinearGradient>
          </Pressable>
        ) : (
          <View style={styles.completedCard}>
            <Ionicons name="checkmark-circle" size={24} color="#20A58A" />
            <Text style={styles.completedText}>
              Emergency Trip Completed
            </Text>
          </View>
        )}

        <Text style={[styles.footer, { color: colors.secondary }]}>
          MediResQ • Ambulance Personnel Portal
        </Text>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    paddingHorizontal: 19,
    paddingTop: 52,
    paddingBottom: 40,
    alignItems: 'stretch',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 5,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 3,
  },

  liveBadge: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#20A58A',
  },

  liveText: {
    color: '#20A58A',
    fontSize: 9,
    fontWeight: '900',
  },

  emergencyCard: {
    borderRadius: 22,
    padding: 19,
    marginTop: 22,
    elevation: 4,
    shadowColor: '#E0525C',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },

  emergencyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  emergencyLabel: {
    color: '#FFE0E2',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },

  emergencyId: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 6,
  },

  emergencyIcon: {
    width: 49,
    height: 49,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emergencyDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginVertical: 16,
  },

  emergencyBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  emergencySmall: {
    color: '#FFE0E2',
    fontSize: 11,
  },

  emergencyValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 5,
  },

  priorityBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
  },

  priorityText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },

  glassWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: 21,
    overflow: 'hidden',
    marginBottom: 17,
    elevation: 3,
    shadowColor: '#17394B',
    shadowOpacity: 0.07,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },

  blurFill: {
    width: '100%',
  },

  glassContent: {
    width: '100%',
    padding: 17,
    borderWidth: 1,
    borderRadius: 21,
  },

  currentStatusCard: {
    marginTop: 17,
  },

  currentStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  currentStatusIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#168FA1',
    alignItems: 'center',
    justifyContent: 'center',
  },

  currentStatusInfo: {
    flex: 1,
    minWidth: 0,
  },

  currentStatusLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  currentStatusTitle: {
    fontSize: 15,
    fontWeight: '900',
    marginTop: 4,
  },

  currentStatusDescription: {
    fontSize: 11,
    marginTop: 3,
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    marginBottom: 12,
    gap: 10,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
  },

  demoBadge: {
    backgroundColor: 'rgba(8,127,145,0.12)',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
  },

  demoBadgeText: {
    color: '#168FA1',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  mapPlaceholder: {
    height: 185,
    borderRadius: 15,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },

  mapRoadHorizontal: {
    position: 'absolute',
    width: '120%',
    height: 23,
    backgroundColor: 'rgba(255,255,255,0.48)',
    transform: [{ rotate: '-18deg' }],
  },

  mapRoadVertical: {
    position: 'absolute',
    width: 21,
    height: '130%',
    backgroundColor: 'rgba(255,255,255,0.42)',
    transform: [{ rotate: '35deg' }],
  },

  mapRouteLine: {
    position: 'absolute',
    width: 115,
    height: 4,
    backgroundColor: '#087F91',
    transform: [{ rotate: '-32deg' }],
  },

  mapPickup: {
    position: 'absolute',
    left: '16%',
    top: '23%',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  mapHospital: {
    position: 'absolute',
    right: '16%',
    bottom: '18%',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  mapLabelPickup: {
    position: 'absolute',
    left: '9%',
    top: '48%',
    backgroundColor: '#087F91',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },

  mapLabelHospital: {
    position: 'absolute',
    right: '6%',
    bottom: '6%',
    backgroundColor: '#168A5B',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },

  mapLabelText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
  },

  mapCenterIcon: {
    width: 37,
    height: 37,
    borderRadius: 19,
    backgroundColor: '#142635',
    alignItems: 'center',
    justifyContent: 'center',
  },

  mapNote: {
    fontSize: 10,
    marginTop: 11,
    textAlign: 'center',
    lineHeight: 16,
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  locationInfo: {
    flex: 1,
    minWidth: 0,
  },

  locationIconBlue: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(8,127,145,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  locationIconGreen: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: 'rgba(32,165,138,0.13)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  locationLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  locationName: {
    fontSize: 14,
    fontWeight: '900',
    marginTop: 4,
  },

  locationDescription: {
    fontSize: 11,
    marginTop: 4,
  },

  locationConnector: {
    height: 24,
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    marginLeft: 20,
    marginVertical: 6,
  },

  patientCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  patientIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: 'rgba(8,127,145,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  patientInfo: {
    flex: 1,
    minWidth: 0,
  },

  patientName: {
    fontSize: 15,
    fontWeight: '900',
  },

  patientDescription: {
    fontSize: 10,
    marginTop: 4,
  },

  callButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#20A58A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  progressCount: {
    fontSize: 13,
    fontWeight: '900',
  },

  progressRow: {
    flexDirection: 'row',
    minHeight: 77,
  },

  progressTrack: {
    alignItems: 'center',
    width: 39,
  },

  progressIcon: {
    width: 35,
    height: 35,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  progressLine: {
    width: 2,
    flex: 1,
    minHeight: 30,
    marginVertical: 4,
  },

  progressContent: {
    flex: 1,
    minWidth: 0,
    paddingLeft: 12,
    paddingTop: 2,
  },

  progressTitle: {
    fontSize: 14,
    fontWeight: '900',
  },

  progressDescription: {
    fontSize: 11,
    marginTop: 5,
  },

  currentStep: {
    fontSize: 9,
    fontWeight: '900',
    marginTop: 6,
    letterSpacing: 0.7,
  },

  primaryButton: {
    borderRadius: 17,
    overflow: 'hidden',
    marginTop: 8,
    elevation: 4,
    shadowColor: '#087F91',
    shadowOpacity: 0.2,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 4 },
  },

  primaryButtonGradient: {
    minHeight: 59,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 15,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
  },

  completedCard: {
    backgroundColor: 'rgba(32,165,138,0.14)',
    minHeight: 59,
    borderRadius: 16,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  completedText: {
    color: '#20A58A',
    fontSize: 14,
    fontWeight: '900',
  },

  footer: {
    textAlign: 'center',
    fontSize: 10,
    marginTop: 25,
  },
});
