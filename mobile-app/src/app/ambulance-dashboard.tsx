
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Switch,
  Alert,
  Modal,
  Vibration,
  Animated,
  Dimensions,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';
import { useAmbulanceTrip } from './ambulance-trip-context';

const { width } = Dimensions.get('window');

type RequestStatus = 'pending' | 'accepted' | 'declined' | 'expired';

export default function AmbulanceDashboard() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();

  const {
    incomingRequest,
    acceptedRequest,
    acceptRequest: saveAcceptedRequest,
    declineRequest: discardIncomingRequest,
  } = useAmbulanceTrip();

  const [isOnline, setIsOnline] = useState(true);
  const [requestVisible, setRequestVisible] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [requestStatus, setRequestStatus] =
    useState<RequestStatus>('pending');

  // Keeps request details visible even after the request expires.
  const [displayRequest, setDisplayRequest] = useState(incomingRequest);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const orbAnim = useRef(new Animated.Value(0)).current;

  const colors = {
    background: isDark ? '#101D29' : '#C6D9E7',
    card: isDark ? 'rgba(27,48,64,0.78)' : 'rgba(255,255,255,0.57)',
    cardInner: isDark
      ? 'rgba(27,48,64,0.52)'
      : 'rgba(255,255,255,0.36)',
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    border: isDark
      ? 'rgba(151,184,201,0.20)'
      : 'rgba(255,255,255,0.78)',
    primary: isDark ? '#35A9B8' : '#087F91',
    backgroundElement: isDark ? '#172A39' : '#EFF5F9',
  };

  // BACKGROUND ORB ANIMATION
  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(orbAnim, {
          toValue: 1,
          duration: 5000,
          useNativeDriver: true,
        }),
        Animated.timing(orbAnim, {
          toValue: 0,
          duration: 5000,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [orbAnim]);

  // RECEIVE REAL SHARED SOS REQUEST
  useEffect(() => {
    if (!incomingRequest || !isOnline) return;

    setDisplayRequest(incomingRequest);
    setTimeLeft(30);
    setRequestStatus('pending');
    setRequestVisible(true);

    Vibration.vibrate([0, 500, 300, 500]);

    return () => {
      Vibration.cancel();
    };
  }, [incomingRequest?.id, isOnline]);

  // REQUEST COUNTDOWN
  useEffect(() => {
    if (!requestVisible || requestStatus !== 'pending') return;

    if (timeLeft <= 0) {
      setRequestStatus('expired');
      discardIncomingRequest();
      Vibration.cancel();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [
    requestVisible,
    requestStatus,
    timeLeft,
    discardIncomingRequest,
  ]);

  // SIREN ANIMATION
  useEffect(() => {
    if (!requestVisible || requestStatus !== 'pending') {
      pulseAnim.setValue(1);
      return;
    }

    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.18,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();
    return () => animation.stop();
  }, [requestVisible, requestStatus, pulseAnim]);

  // OPEN PENDING REQUEST
  const openIncomingRequest = () => {
    if (!isOnline) {
      Alert.alert(
        'You are Offline',
        'Go online to receive emergency requests.'
      );
      return;
    }

    if (!incomingRequest) {
      Alert.alert(
        'No Incoming Requests',
        'There are currently no pending SOS requests from the User Portal.'
      );
      return;
    }

    setDisplayRequest(incomingRequest);
    setTimeLeft(30);
    setRequestStatus('pending');
    setRequestVisible(true);
    Vibration.vibrate([0, 500, 300, 500]);
  };

  // ACCEPT REQUEST
  const handleAcceptRequest = () => {
    if (!incomingRequest) return;

    saveAcceptedRequest(incomingRequest);

    setRequestStatus('accepted');
    setRequestVisible(false);
    Vibration.cancel();

    router.push('/ambulance-trip');
  };

  // DECLINE REQUEST
  const handleDeclineRequest = () => {
    if (!incomingRequest) return;

    const requestId = incomingRequest.id;

    discardIncomingRequest();

    setRequestStatus('declined');
    setRequestVisible(false);
    Vibration.cancel();

    Alert.alert(
      'Request Declined',
      `Emergency request ${requestId} has been declined.`
    );
  };

  // CLOSE EXPIRED REQUEST
  const closeExpiredRequest = () => {
    setRequestVisible(false);
    Vibration.cancel();
  };

  // DEMO ACTIONS
  const showDemoMessage = (title: string) => {
    Alert.alert(
      title,
      'This feature will be connected during further demo integration.'
    );
  };

  // GLASS CARD
  const GlassCard = ({
    children,
    style,
    contentStyle,
  }: {
    children: React.ReactNode;
    style?: StyleProp<ViewStyle>;
    contentStyle?: StyleProp<ViewStyle>;
  }) => (
    <View style={[styles.glassWrapper, style]}>
      <BlurView
        intensity={isDark ? 35 : 55}
        tint={isDark ? 'dark' : 'light'}
        style={styles.glassBlur}
      >
        <View
          style={[
            styles.glassContent,
            {
              backgroundColor: colors.cardInner,
              borderColor: colors.border,
            },
            contentStyle,
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );

  const quickActions = [
    {
      title: 'Incoming Requests',
      subtitle: 'View emergency calls',
      icon: 'notifications-outline' as const,
      color: '#477CF5',
      background: isDark ? '#20394A' : '#E7F0FF',
      action: openIncomingRequest,
    },
    {
      title: 'Active Trip',
      subtitle: 'Manage current trip',
      icon: 'navigate-outline' as const,
      color: '#20A58A',
      background: isDark ? '#164D47' : '#E1F7EF',
      action: () => {
        if (acceptedRequest) {
          router.push('/ambulance-trip');
        } else {
          showDemoMessage('No Active Trip');
        }
      },
    },
    {
      title: 'Trip History',
      subtitle: 'View completed trips',
      icon: 'time-outline' as const,
      color: '#9569E8',
      background: isDark ? '#42336F' : '#F0EAFE',
      action: () => router.push('/ambulance-history'),
    },
    {
      title: 'My Profile',
      subtitle: 'Personnel information',
      icon: 'person-outline' as const,
      color: '#E58A38',
      background: isDark ? '#59402C' : '#FFF1E2',
      action: () => router.push('/ambulance-profile'),
    },
  ];

  const orbTranslate = orbAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 28],
  });

  const requestPriority = displayRequest?.priority ?? 'Normal';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* BACKGROUND */}
      <LinearGradient
        colors={
          isDark
            ? ['#101D29', '#142635', '#172A39']
            : ['#DCEAF3', '#C6D9E7', '#D5E6F0']
        }
        style={StyleSheet.absoluteFill}
      />

      <Animated.View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbOne,
          {
            backgroundColor: isDark
              ? 'rgba(53,169,184,0.10)'
              : 'rgba(8,127,145,0.12)',
            transform: [{ translateY: orbTranslate }],
          },
        ]}
      />

      <Animated.View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbTwo,
          {
            backgroundColor: isDark
              ? 'rgba(71,124,245,0.10)'
              : 'rgba(71,124,245,0.09)',
            transform: [{ translateY: Animated.multiply(orbTranslate, -1) }],
          },
        ]}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <LinearGradient
              colors={['#087F91', '#15536D']}
              style={styles.brandIcon}
            >
              <Ionicons name="medkit" size={23} color="#FFFFFF" />
            </LinearGradient>

            <View>
              <Text style={[styles.brandName, { color: colors.text }]}>
                MediResQ
              </Text>
              <Text style={[styles.brandSubtitle, { color: colors.secondary }]}>
                Ambulance Personnel
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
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
                size={20}
                color={colors.text}
              />
            </Pressable>

            <Pressable
              onPress={() => showDemoMessage('Notifications')}
              style={[
                styles.headerButton,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="notifications-outline"
                size={20}
                color={colors.text}
              />
            </Pressable>
          </View>
        </View>

        {/* HEADING */}
        <View style={styles.headingSection}>
          <Text style={[styles.heading, { color: colors.text }]}>
            Ambulance Dashboard
          </Text>
          <Text style={[styles.headingSubtitle, { color: colors.secondary }]}>
            Manage your duty and emergency responses.
          </Text>
        </View>

        {/* DUTY STATUS */}
        <LinearGradient
          colors={
            isOnline
              ? ['#087F91', '#168A5B']
              : ['#64748B', '#475569']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.dutyCard}
        >
          <View style={styles.dutyTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.dutyLabel}>YOUR DUTY STATUS</Text>
              <Text style={styles.dutyTitle}>
                {isOnline ? 'You are Online' : 'You are Offline'}
              </Text>
              <Text style={styles.dutySubtitle}>
                {isOnline
                  ? 'Ready to receive emergency requests'
                  : 'You will not receive new requests'}
              </Text>
            </View>

            <View style={styles.dutyIcon}>
              <Ionicons
                name={isOnline ? 'radio-outline' : 'power-outline'}
                size={29}
                color="#FFFFFF"
              />
            </View>
          </View>

          <View style={styles.dutyDivider} />

          <View style={styles.dutyBottom}>
            <View style={styles.statusIndicator}>
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isOnline ? '#B8FFE5' : '#E2E8F0',
                  },
                ]}
              />
              <Text style={styles.dutyStatusText}>
                {isOnline ? 'ACTIVE DUTY' : 'OFF DUTY'}
              </Text>
            </View>

            <View style={styles.switchContainer}>
              <Text style={styles.switchText}>
                Go {isOnline ? 'Offline' : 'Online'}
              </Text>
              <Switch
                value={isOnline}
                onValueChange={setIsOnline}
                trackColor={{
                  false: '#94A3B8',
                  true: '#B8FFE5',
                }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>
        </LinearGradient>

        {/* OVERVIEW */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Overview
          </Text>
          <Text style={[styles.demoLabel, { color: colors.secondary }]}>
            DEMO DATA
          </Text>
        </View>

        <View style={styles.statsRow}>
          <GlassCard style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#E7F0FF' }]}>
              <Ionicons
                name="notifications-outline"
                size={21}
                color="#477CF5"
              />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {incomingRequest ? '01' : '00'}
            </Text>
            <Text style={[styles.statLabel, { color: colors.secondary }]}>
              New Requests
            </Text>
          </GlassCard>

          <GlassCard style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#E1F7EF' }]}>
              <Ionicons
                name="checkmark-circle-outline"
                size={21}
                color="#168A5B"
              />
            </View>
            <Text style={[styles.statNumber, { color: colors.text }]}>12</Text>
            <Text style={[styles.statLabel, { color: colors.secondary }]}>
              Completed Trips
            </Text>
          </GlassCard>
        </View>

        {/* INCOMING REQUESTS */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Incoming Requests
          </Text>
          <Pressable onPress={openIncomingRequest}>
            <Text style={[styles.viewAll, { color: colors.primary }]}>
              View all
            </Text>
          </Pressable>
        </View>

        <Pressable onPress={openIncomingRequest} style={styles.simulateButton}>
          <LinearGradient
            colors={['#E0525C', '#C93D52']}
            style={styles.simulateGradient}
          >
            <Ionicons name="alert-circle-outline" size={20} color="#FFFFFF" />
            <Text style={styles.simulateButtonText}>
              View Incoming SOS Request
            </Text>
          </LinearGradient>
        </Pressable>

        <GlassCard style={styles.requestCard}>
          {incomingRequest ? (
            <>
              <View style={styles.requestTop}>
                <View style={styles.emergencyTag}>
                  <View style={styles.emergencyDot} />
                  <Text style={styles.emergencyText}>
                    {requestPriority.toUpperCase()} PRIORITY
                  </Text>
                </View>
                <Text style={[styles.requestTime, { color: colors.secondary }]}>
                  New SOS
                </Text>
              </View>

              <Text style={[styles.requestTitle, { color: colors.text }]}>
                {incomingRequest.emergencyType}
              </Text>

              <View style={styles.requestInfo}>
                <Ionicons name="location-outline" size={17} color={colors.secondary} />
                <Text style={[styles.requestLocation, { color: colors.secondary }]}>
                  {incomingRequest.location}
                </Text>
              </View>

              <View style={styles.requestFooter}>
                <Text style={[styles.requestId, { color: colors.secondary }]}>
                  Request #{incomingRequest.id}
                </Text>

                <Pressable
                  onPress={openIncomingRequest}
                  style={styles.acceptButton}
                >
                  <Text style={styles.acceptButtonText}>View Request</Text>
                  <Ionicons name="arrow-forward" size={15} color="#FFFFFF" />
                </Pressable>
              </View>
            </>
          ) : (
            <View style={styles.emptyRequest}>
              <Ionicons
                name="checkmark-circle-outline"
                size={30}
                color="#168A5B"
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No Incoming Requests
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.secondary }]}>
                New SOS requests will appear here automatically.
              </Text>
            </View>
          )}
        </GlassCard>

        {/* ACTIVE TRIP */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Active Trip
          </Text>
        </View>

        <GlassCard style={styles.activeTripCard}>
          <View style={styles.activeTripHeader}>
            <View style={styles.tripIcon}>
              <Ionicons name="navigate" size={21} color="#087F91" />
            </View>

            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.tripTitle, { color: colors.text }]}>
                {acceptedRequest
                  ? acceptedRequest.patientName
                  : 'No Active Trip'}
              </Text>
              <Text style={[styles.tripSubtitle, { color: colors.secondary }]}>
                {acceptedRequest
                  ? `${acceptedRequest.emergencyType} • ${acceptedRequest.id}`
                  : 'Your current trip will appear here.'}
              </Text>
            </View>

            <View
              style={[
                styles.availableBadge,
                acceptedRequest && styles.busyBadge,
              ]}
            >
              <Text
                style={[
                  styles.availableText,
                  acceptedRequest && styles.busyText,
                ]}
              >
                {acceptedRequest ? 'On Trip' : 'Available'}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => {
              if (acceptedRequest) {
                router.push('/ambulance-trip');
              } else {
                showDemoMessage('No Active Trip');
              }
            }}
            style={[styles.tripButton, { borderTopColor: colors.border }]}
          >
            <Text style={[styles.tripButtonText, { color: colors.primary }]}>
              Open Trip Details
            </Text>
            <Ionicons name="chevron-forward" size={18} color={colors.primary} />
          </Pressable>
        </GlassCard>

        {/* QUICK ACTIONS */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Quick Actions
          </Text>
        </View>

        <View style={styles.actionsGrid}>
          {quickActions.map((item) => (
            <Pressable
              key={item.title}
              onPress={item.action}
              style={styles.actionCardWrapper}
            >
              <GlassCard style={styles.actionCard}>
                <View
                  style={[
                    styles.actionIcon,
                    { backgroundColor: item.background },
                  ]}
                >
                  <Ionicons name={item.icon} size={23} color={item.color} />
                </View>

                <Text style={[styles.actionTitle, { color: colors.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.actionSubtitle, { color: colors.secondary }]}>
                  {item.subtitle}
                </Text>
              </GlassCard>
            </Pressable>
          ))}
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.secondary }]}>
            MediResQ • Ambulance Personnel Portal
          </Text>
          <Text style={[styles.footerDemo, { color: colors.secondary }]}>
            Frontend demonstration • Not connected to live dispatch
          </Text>
        </View>
      </ScrollView>

      {/* EMERGENCY REQUEST MODAL */}
      <Modal
        visible={requestVisible}
        animationType="fade"
        transparent={false}
        statusBarTranslucent
        onRequestClose={() => {}}
      >
        <View style={styles.popupContainer}>
          <LinearGradient
            colors={['#102B3A', '#172D3B', '#241F38']}
            style={styles.popupBackground}
          >
            <View style={styles.popupTop}>
              <View style={styles.alertBadge}>
                <View style={styles.alertDot} />
                <Text style={styles.alertBadgeText}>
                  INCOMING EMERGENCY
                </Text>
              </View>

              {requestStatus === 'pending' ? (
                <>
                  <Text style={styles.timerLabel}>RESPONSE WINDOW</Text>
                  <Text style={styles.timer}>
                    00:{String(timeLeft).padStart(2, '0')}
                  </Text>
                </>
              ) : (
                <Text style={styles.timerLabel}>REQUEST STATUS</Text>
              )}
            </View>

            <View style={styles.popupMiddle}>
              <Animated.View
                style={[
                  styles.sirenCircle,
                  { transform: [{ scale: pulseAnim }] },
                ]}
              >
                <Ionicons
                  name={
                    requestStatus === 'expired'
                      ? 'time-outline'
                      : 'alert'
                  }
                  size={43}
                  color="#FFFFFF"
                />
              </Animated.View>

              <Text style={styles.popupTitle}>
                {requestStatus === 'expired'
                  ? 'Request Expired'
                  : 'Emergency Request'}
              </Text>

              <Text style={styles.popupSubtitle}>
                {requestStatus === 'expired'
                  ? 'The response window has ended.'
                  : 'A new emergency requires your response'}
              </Text>

              <View style={styles.priorityBadge}>
                <Text style={styles.priorityText}>
                  {requestPriority.toUpperCase()} PRIORITY
                </Text>
              </View>
            </View>

            <View style={styles.detailsCard}>
              <Text style={styles.detailsHeading}>REQUEST DETAILS</Text>

              <View style={styles.detailRow}>
                <Ionicons name="location" size={21} color="#72C8D1" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Pickup Location</Text>
                  <Text style={styles.detailValue}>
                    {displayRequest?.location ?? 'Location unavailable'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="medkit" size={21} color="#FF858A" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Emergency Type</Text>
                  <Text style={styles.detailValue}>
                    {displayRequest?.emergencyType ?? 'Emergency'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="person" size={21} color="#B49AFF" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Patient Details</Text>
                  <Text style={styles.detailValue}>
                    {displayRequest?.patientName ?? 'Unknown Patient'} • Age{' '}
                    {displayRequest?.patientAge ?? 'N/A'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="call" size={21} color="#65DDB8" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Contact Number</Text>
                  <Text style={styles.detailValue}>
                    {displayRequest?.phone ?? 'N/A'}
                  </Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <Ionicons name="car" size={21} color="#72C8D1" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Required Ambulance</Text>
                  <Text style={styles.detailValue}>
                    {displayRequest?.ambulanceType ?? 'Not specified'}
                  </Text>
                </View>
              </View>

              <View style={[styles.detailRow, { marginBottom: 0 }]}>
                <Ionicons name="document-text" size={21} color="#65DDB8" />
                <View style={styles.detailText}>
                  <Text style={styles.detailLabel}>Request ID</Text>
                  <Text style={styles.detailValue}>
                    {displayRequest?.id ?? 'N/A'}
                  </Text>
                </View>
              </View>
            </View>

            {requestStatus === 'pending' ? (
              <View style={styles.popupButtons}>
                <Pressable
                  onPress={handleAcceptRequest}
                  style={styles.popupAcceptButton}
                >
                  <Ionicons
                    name="checkmark-circle"
                    size={22}
                    color="#FFFFFF"
                  />
                  <Text style={styles.popupAcceptText}>
                    ACCEPT REQUEST
                  </Text>
                </Pressable>

                <Pressable
                  onPress={handleDeclineRequest}
                  style={styles.popupDeclineButton}
                >
                  <Ionicons
                    name="close-circle-outline"
                    size={22}
                    color="#FF9298"
                  />
                  <Text style={styles.popupDeclineText}>
                    DECLINE REQUEST
                  </Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={closeExpiredRequest}
                style={styles.popupAcceptButton}
              >
                <Text style={styles.popupAcceptText}>CLOSE ALERT</Text>
              </Pressable>
            )}

            <Text style={styles.popupFooter}>
              MediResQ • Emergency Response System
            </Text>
          </LinearGradient>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },

  backgroundOrb: {
    position: 'absolute',
    borderRadius: 999,
  },

  orbOne: {
    width: width * 0.85,
    height: width * 0.85,
    top: 100,
    right: -width * 0.45,
  },

  orbTwo: {
    width: width * 0.75,
    height: width * 0.75,
    top: 480,
    left: -width * 0.45,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 40,
    alignItems: 'stretch',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  brandIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandName: {
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  brandSubtitle: {
    fontSize: 11,
    marginTop: 3,
    fontWeight: '600',
  },

  headerActions: {
    flexDirection: 'row',
    gap: 9,
  },

  headerButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    overflow: 'hidden',
  },

  headingSection: {
    marginTop: 30,
    marginBottom: 21,
  },

  heading: {
    fontSize: 25,
    fontWeight: '900',
    letterSpacing: -0.7,
  },

  headingSubtitle: {
    fontSize: 13,
    marginTop: 7,
  },

  glassWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: 21,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.30)',
  },

  glassBlur: {
    width: '100%',
    overflow: 'hidden',
  },

  glassContent: {
    width: '100%',
    padding: 17,
    borderWidth: 1,
    borderRadius: 20,
  },

  dutyCard: {
    borderRadius: 23,
    padding: 20,
    elevation: 5,
    shadowColor: '#087F91',
    shadowOpacity: 0.20,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  dutyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },

  dutyLabel: {
    color: '#D5FFF2',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.1,
  },

  dutyTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 7,
  },

  dutySubtitle: {
    color: '#E2FFF5',
    fontSize: 12,
    marginTop: 5,
  },

  dutyIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  dutyDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginVertical: 17,
  },

  dutyBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  dutyStatusText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  switchText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },

  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 14,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
  },

  demoLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

  statsRow: {
    flexDirection: 'row',
    gap: 13,
  },

  statCard: {
    flex: 1,
    minWidth: 0,
  },

  statIcon: {
    width: 41,
    height: 41,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },

  statNumber: {
    fontSize: 27,
    fontWeight: '900',
  },

  statLabel: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },

  viewAll: {
    fontSize: 13,
    fontWeight: '800',
  },

  simulateButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 14,
  },

  simulateGradient: {
    paddingVertical: 15,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  simulateButtonText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 14,
  },

  requestCard: {
    marginBottom: 2,
  },

  requestTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },

  emergencyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF0F0',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },

  emergencyDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#E0525C',
  },

  emergencyText: {
    color: '#D94D55',
    fontSize: 10,
    fontWeight: '900',
  },

  requestTime: {
    fontSize: 11,
    fontWeight: '600',
  },

  requestTitle: {
    fontSize: 17,
    fontWeight: '900',
    marginTop: 15,
  },

  requestInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },

  requestLocation: {
    fontSize: 12,
    fontWeight: '600',
    flexShrink: 1,
  },

  requestFooter: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(151,184,201,0.3)',
    marginTop: 16,
    paddingTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  requestId: {
    fontSize: 10,
    fontWeight: '700',
    flexShrink: 1,
  },

  acceptButton: {
    backgroundColor: '#087F91',
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  emptyRequest: {
    alignItems: 'center',
    paddingVertical: 12,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: '900',
    marginTop: 10,
  },

  emptySubtitle: {
    fontSize: 11,
    marginTop: 5,
    textAlign: 'center',
    lineHeight: 17,
  },

  activeTripCard: {
    padding: 0,
  },

  activeTripHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  tripIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#DCEAF3',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tripTitle: {
    fontSize: 15,
    fontWeight: '900',
  },

  tripSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  availableBadge: {
    backgroundColor: '#E1F7EF',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },

  availableText: {
    color: '#138B6B',
    fontSize: 10,
    fontWeight: '900',
  },

  busyBadge: {
    backgroundColor: '#FFF1E2',
  },

  busyText: {
    color: '#C16B24',
  },

  tripButton: {
    borderTopWidth: 1,
    marginTop: 16,
    paddingTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  tripButtonText: {
    fontSize: 13,
    fontWeight: '800',
  },

  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },

  actionCardWrapper: {
    width: '48%',
    flexGrow: 1,
    minWidth: 0,
    alignSelf: 'flex-start',
  },

  actionCard: {
    minHeight: 145,
  },

  actionIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  actionTitle: {
    fontSize: 13,
    fontWeight: '900',
  },

  actionSubtitle: {
    fontSize: 11,
    marginTop: 5,
  },

  footer: {
    alignItems: 'center',
    marginTop: 30,
  },

  footerText: {
    fontSize: 11,
    fontWeight: '700',
  },

  footerDemo: {
    fontSize: 10,
    marginTop: 6,
    textAlign: 'center',
  },

  popupContainer: {
    flex: 1,
    backgroundColor: '#102B3A',
  },

  popupBackground: {
    flex: 1,
    paddingHorizontal: 25,
    paddingTop: 65,
    paddingBottom: 30,
    justifyContent: 'space-between',
  },

  popupTop: {
    alignItems: 'center',
  },

  alertBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#542B3B',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },

  alertDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#FF727A',
  },

  alertBadgeText: {
    color: '#FF9298',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },

  timerLabel: {
    color: '#B9CBD0',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 22,
    letterSpacing: 1.5,
  },

  timer: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '900',
    marginTop: 3,
  },

  popupMiddle: {
    alignItems: 'center',
    marginVertical: 12,
  },

  sirenCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: '#E0525C',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 12,
    shadowColor: '#FF5968',
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
  },

  popupTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '900',
    marginTop: 22,
    textAlign: 'center',
  },

  popupSubtitle: {
    color: '#C6D5D7',
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },

  priorityBadge: {
    backgroundColor: '#542B3B',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 10,
    marginTop: 16,
  },

  priorityText: {
    color: '#FF9298',
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 1,
  },

  detailsCard: {
    backgroundColor: '#1D3A48',
    borderRadius: 22,
    padding: 19,
    borderWidth: 1,
    borderColor: '#3C5B67',
  },

  detailsHeading: {
    color: '#AEBFC8',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.3,
    marginBottom: 17,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 15,
  },

  detailText: {
    flex: 1,
    minWidth: 0,
  },

  detailLabel: {
    color: '#AEBFC8',
    fontSize: 11,
    fontWeight: '600',
  },

  detailValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
  },

  popupButtons: {
    gap: 12,
  },

  popupAcceptButton: {
    backgroundColor: '#168A5B',
    minHeight: 58,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  popupAcceptText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  popupDeclineButton: {
    backgroundColor: '#492B3A',
    minHeight: 54,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#754052',
  },

  popupDeclineText: {
    color: '#FF9298',
    fontSize: 14,
    fontWeight: '800',
  },

  popupFooter: {
    color: '#A9BBC9',
    textAlign: 'center',
    fontSize: 10,
    marginTop: 10,
  },
});
