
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../constants/theme-context';

const incomingRequests = [
  {
    id: 'MRQ-2048',
    patient: 'Patient A',
    emergency: 'Road Traffic Accident',
    location: 'Model Town, Phagwara',
    eta: '5 min',
    priority: 'Critical',
  },
  {
    id: 'MRQ-2051',
    patient: 'Patient B',
    emergency: 'Cardiac Emergency',
    location: 'Bus Stand, Phagwara',
    eta: '8 min',
    priority: 'High',
  },
];

const patients = [
  {
    id: 'PT-101',
    name: 'Patient A',
    condition: 'Accident injury',
    status: 'Under treatment',
    color: '#D4862C',
  },
  {
    id: 'PT-102',
    name: 'Patient B',
    condition: 'Cardiac observation',
    status: 'Admitted',
    color: '#3985C9',
  },
];

export default function HospitalDashboardScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark, toggleTheme } = useAppTheme();

  const [activeTab, setActiveTab] = useState('Overview');

  const c = {
    text: isDark ? '#F3F8FC' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8196A8' : '#8296A8',
    card: isDark
      ? 'rgba(27,48,64,0.88)'
      : 'rgba(255,255,255,0.66)',
    border: isDark
      ? 'rgba(255,255,255,0.14)'
      : 'rgba(255,255,255,0.82)',
    teal: '#087F91',
  };

  const showDemo = (title: string) => {
    Alert.alert(
      title,
      'This feature will be connected during backend integration.'
    );
  };

  const handleRequest = (
    id: string,
    action: 'Accept' | 'Decline'
  ) => {
    Alert.alert(
      `${action} Request`,
      `${id}: This is a demo request. No actual ambulance coordination will take place.`,
      [{ text: 'OK' }]
    );
  };

  const navigateTo = (title: string) => {
    setActiveTab(title);

    switch (title) {
      case 'Overview':
        router.replace('/hospital-dashboard');
        break;
      case 'Requests':
        router.push('/hospital-requests');
        break;
      case 'Patients':
        router.push('/hospital-patients');
        break;
      case 'Profile':
        router.push('/hospital-profile');
        break;
    }
  };

  const quickActions = [
    {
      title: 'Manage Beds',
      subtitle: 'Update bed availability',
      icon: 'bed-outline' as const,
      color: '#168A5B',
      action: () => router.push('/hospital-beds'),
    },
    {
      title: 'Patient Records',
      subtitle: 'Manage emergency patients',
      icon: 'clipboard-outline' as const,
      color: '#3985C9',
      action: () => router.push('/hospital-patients'),
    },
    {
      title: 'Ambulance Requests',
      subtitle: 'Review incoming requests',
      icon: 'car-outline' as const,
      color: '#D4862C',
      action: () => router.push('/hospital-requests'),
    },
    {
      title: 'Hospital Profile',
      subtitle: 'Hospital settings and details',
      icon: 'business-outline' as const,
      color: '#8061C9',
      action: () => router.push('/hospital-profile'),
    },
  ];

  const statCards = [
    {
      title: 'Total Beds',
      value: '120',
      subtitle: 'Hospital capacity',
      icon: 'bed-outline' as const,
      color: '#3985C9',
      bg: '#DDEEFF',
    },
    {
      title: 'Available',
      value: '34',
      subtitle: 'Beds available',
      icon: 'checkmark-circle-outline' as const,
      color: '#168A5B',
      bg: '#DDF4E9',
    },
    {
      title: 'Occupied',
      value: '86',
      subtitle: 'Currently occupied',
      icon: 'people-outline' as const,
      color: '#D4862C',
      bg: '#FFF0D9',
    },
    {
      title: 'Incoming',
      value: '02',
      subtitle: 'Ambulance requests',
      icon: 'car-outline' as const,
      color: '#D94D59',
      bg: '#FDECEE',
    },
  ];

  const tabs = [
    { title: 'Overview', icon: 'grid-outline' as const },
    { title: 'Requests', icon: 'car-outline' as const },
    { title: 'Patients', icon: 'people-outline' as const },
    { title: 'Profile', icon: 'person-outline' as const },
  ];

  // Glass wrapper: width and padding are deliberately separated.
  const GlassCard = ({
    children,
    style,
    contentStyle,
  }: {
    children: React.ReactNode;
    style?: object;
    contentStyle?: object;
  }) => (
    <View style={[styles.glassWrapper, style]}>
      <BlurView
        intensity={isDark ? 27 : 40}
        tint={isDark ? 'dark' : 'light'}
        style={styles.blurFill}
      >
        <View
          style={[
            styles.glassContent,
            {
              backgroundColor: c.card,
              borderColor: c.border,
            },
            contentStyle,
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );

  return (
    <LinearGradient
      colors={
        isDark
          ? ['#101D29', '#142635', '#172A39']
          : ['#DCEAF3', '#C6D9E7', '#D5E6F0']
      }
      style={styles.container}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />

      {/* BACKGROUND DECORATION */}
      <View
        pointerEvents="none"
        style={[
          styles.orb,
          styles.orbOne,
          {
            backgroundColor: isDark ? '#087F91' : '#A6DFE5',
          },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.orb,
          styles.orbTwo,
          {
            backgroundColor: isDark ? '#6952A5' : '#C7B9E9',
          },
        ]}
      />

      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scroll,
          {
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + 190,
          },
        ]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <LinearGradient
              colors={['#087F91', '#15536D']}
              style={styles.logo}
            >
              <Ionicons
                name="business"
                size={23}
                color="#FFFFFF"
              />
            </LinearGradient>

            <View>
              <Text style={[styles.brandName, { color: c.text }]}>
                MediResQ
              </Text>
              <Text
                style={[
                  styles.headerSubtitle,
                  { color: c.secondary },
                ]}
              >
                Hospital Portal
              </Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            <Pressable
              onPress={() => showDemo('Notifications')}
              style={styles.headerButton}
            >
              <BlurView
                intensity={35}
                tint={isDark ? 'dark' : 'light'}
                style={styles.headerButtonInner}
              >
                <Ionicons
                  name="notifications-outline"
                  size={21}
                  color={c.text}
                />
                <View style={styles.notificationDot} />
              </BlurView>
            </Pressable>

            <Pressable
              onPress={toggleTheme}
              style={styles.headerButton}
            >
              <BlurView
                intensity={35}
                tint={isDark ? 'dark' : 'light'}
                style={styles.headerButtonInner}
              >
                <Ionicons
                  name={isDark ? 'sunny-outline' : 'moon-outline'}
                  size={21}
                  color={c.text}
                />
              </BlurView>
            </Pressable>
          </View>
        </View>

        {/* HOSPITAL INFORMATION */}
        <View style={styles.hospitalHeading}>
          <View style={styles.hospitalInfo}>
            <Text style={[styles.welcomeLabel, { color: c.teal }]}>
              HOSPITAL OVERVIEW
            </Text>

            <Text style={[styles.hospitalName, { color: c.text }]}>
              City Hospital
            </Text>

            <View style={styles.locationRow}>
              <Ionicons
                name="location-outline"
                size={15}
                color={c.secondary}
              />
              <Text
                style={[
                  styles.locationText,
                  { color: c.secondary },
                ]}
              >
                Phagwara, Punjab
              </Text>
            </View>
          </View>

          <View style={styles.verifiedBadge}>
            <Ionicons
              name="shield-checkmark"
              size={14}
              color="#168A5B"
            />
            <Text style={styles.verifiedText}>Demo</Text>
          </View>
        </View>

        {/* EMERGENCY COORDINATION */}
        <Pressable onPress={() => router.push('/hospital-requests')}>
          <LinearGradient
            colors={['#E0525C', '#C83C58']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.emergencyBanner}
          >
            <View style={styles.emergencyIcon}>
              <Ionicons
                name="alert-circle"
                size={27}
                color="#FFFFFF"
              />
            </View>

            <View style={styles.emergencyContent}>
              <Text style={styles.emergencyTitle}>
                Emergency Coordination
              </Text>
              <Text style={styles.emergencySubtitle}>
                2 sample ambulance requests need attention
              </Text>
            </View>

            <View style={styles.emergencyCount}>
              <Text style={styles.emergencyCountText}>2</Text>
            </View>
          </LinearGradient>
        </Pressable>

        {/* STATISTICS */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>
            Hospital Overview
          </Text>
          <Text style={[styles.demoLabel, { color: c.muted }]}>
            SAMPLE DATA
          </Text>
        </View>

        <View style={styles.statsGrid}>
          {statCards.map((item) => (
            <GlassCard
              key={item.title}
              style={styles.statCardWrapper}
              contentStyle={styles.statCardContent}
            >
              <View
                style={[
                  styles.statIcon,
                  { backgroundColor: item.bg },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={item.color}
                />
              </View>

              <Text style={[styles.statValue, { color: c.text }]}>
                {item.value}
              </Text>

              <Text style={[styles.statTitle, { color: c.text }]}>
                {item.title}
              </Text>

              <Text
                style={[
                  styles.statSubtitle,
                  { color: c.secondary },
                ]}
              >
                {item.subtitle}
              </Text>
            </GlassCard>
          ))}
        </View>

        {/* BED AVAILABILITY */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>
            Bed Availability
          </Text>

          <Pressable onPress={() => router.push('/hospital-beds')}>
            <Text style={styles.viewAll}>Manage Beds →</Text>
          </Pressable>
        </View>

        <GlassCard contentStyle={styles.bedCardContent}>
          <View style={styles.bedTop}>
            <View>
              <Text style={[styles.bedNumber, { color: c.text }]}>
                34 / 120
              </Text>
              <Text
                style={[
                  styles.bedCaption,
                  { color: c.secondary },
                ]}
              >
                Available beds
              </Text>
            </View>

            <View style={styles.bedPercentage}>
              <Text style={styles.bedPercentageText}>28.3%</Text>
            </View>
          </View>

          <View
            style={[
              styles.progressTrack,
              {
                backgroundColor: isDark ? '#304758' : '#D8E5EC',
              },
            ]}
          >
            <View style={styles.progressFill} />
          </View>

          <View style={styles.bedLegend}>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: '#168A5B' },
                ]}
              />
              <Text
                style={[
                  styles.legendText,
                  { color: c.secondary },
                ]}
              >
                Available 34
              </Text>
            </View>

            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendDot,
                  { backgroundColor: '#3985C9' },
                ]}
              />
              <Text
                style={[
                  styles.legendText,
                  { color: c.secondary },
                ]}
              >
                Occupied 86
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* INCOMING AMBULANCES */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>
            Incoming Ambulances
          </Text>

          <Pressable onPress={() => router.push('/hospital-requests')}>
            <Text style={styles.viewAll}>View All →</Text>
          </Pressable>
        </View>

        {incomingRequests.map((request) => (
          <GlassCard
            key={request.id}
            style={styles.requestCardWrapper}
            contentStyle={styles.requestCardContent}
          >
            <View style={styles.requestTop}>
              <View style={styles.requestIcon}>
                <Ionicons
                  name="medical"
                  size={22}
                  color="#D94D59"
                />
              </View>

              <View style={styles.requestInfo}>
                <Text style={[styles.requestId, { color: c.text }]}>
                  {request.id}
                </Text>
                <Text
                  style={[
                    styles.requestEmergency,
                    { color: c.secondary },
                  ]}
                >
                  {request.emergency}
                </Text>
              </View>

              <View style={styles.priorityBadge}>
                <Text style={styles.priorityText}>
                  {request.priority}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.requestDetails,
                { borderTopColor: c.border },
              ]}
            >
              <View style={styles.detailRow}>
                <Ionicons
                  name="person-outline"
                  size={17}
                  color={c.secondary}
                />
                <Text style={[styles.detailText, { color: c.text }]}>
                  {request.patient}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons
                  name="location-outline"
                  size={17}
                  color={c.secondary}
                />
                <Text style={[styles.detailText, { color: c.text }]}>
                  {request.location}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <Ionicons
                  name="time-outline"
                  size={17}
                  color={c.secondary}
                />
                <Text style={[styles.detailText, { color: c.text }]}>
                  Estimated arrival: {request.eta}
                </Text>
              </View>
            </View>

            <View style={styles.requestActions}>
              <Pressable
                onPress={() => handleRequest(request.id, 'Decline')}
                style={styles.declineButton}
              >
                <Text style={styles.declineText}>Decline</Text>
              </Pressable>

              <Pressable
                onPress={() => handleRequest(request.id, 'Accept')}
                style={styles.acceptButton}
              >
                <Text style={styles.acceptText}>Accept Request</Text>
              </Pressable>
            </View>
          </GlassCard>
        ))}

        {/* EMERGENCY PATIENTS */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>
            Emergency Patients
          </Text>

          <Pressable onPress={() => router.push('/hospital-patients')}>
            <Text style={styles.viewAll}>View All →</Text>
          </Pressable>
        </View>

        {patients.map((patient) => (
          <Pressable
            key={patient.id}
            onPress={() => router.push('/hospital-patients')}
            style={styles.patientPressable}
          >
            <BlurView
              intensity={isDark ? 27 : 40}
              tint={isDark ? 'dark' : 'light'}
              style={styles.patientBlur}
            >
              <View
                style={[
                  styles.patientCardContent,
                  {
                    backgroundColor: c.card,
                    borderColor: c.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.patientAvatar,
                    { backgroundColor: patient.color + '20' },
                  ]}
                >
                  <Ionicons
                    name="person"
                    size={23}
                    color={patient.color}
                  />
                </View>

                <View style={styles.patientInfo}>
                  <Text
                    style={[styles.patientName, { color: c.text }]}
                  >
                    {patient.name}
                  </Text>

                  <Text
                    style={[
                      styles.patientCondition,
                      { color: c.secondary },
                    ]}
                  >
                    {patient.condition}
                  </Text>
                </View>

                <View style={styles.patientStatus}>
                  <Text style={styles.patientStatusText}>
                    {patient.status}
                  </Text>
                </View>

                <Ionicons
                  name="chevron-forward"
                  size={20}
                  color={c.secondary}
                />
              </View>
            </BlurView>
          </Pressable>
        ))}

        {/* QUICK ACTIONS */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: c.text }]}>
            Quick Actions
          </Text>
        </View>

        <View style={styles.quickGrid}>
          {quickActions.map((item) => (
            <Pressable
              key={item.title}
              onPress={item.action}
              style={styles.quickCard}
            >
              <BlurView
                intensity={isDark ? 25 : 38}
                tint={isDark ? 'dark' : 'light'}
                style={styles.quickBlur}
              >
                <View
                  style={[
                    styles.quickInner,
                    {
                      backgroundColor: c.card,
                      borderColor: c.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.quickIcon,
                      { backgroundColor: item.color + '20' },
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={24}
                      color={item.color}
                    />
                  </View>

                  <Text
                    style={[styles.quickTitle, { color: c.text }]}
                  >
                    {item.title}
                  </Text>

                  <Text
                    style={[
                      styles.quickSubtitle,
                      { color: c.secondary },
                    ]}
                  >
                    {item.subtitle}
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={16}
                    color={item.color}
                    style={styles.quickArrow}
                  />
                </View>
              </BlurView>
            </Pressable>
          ))}
        </View>

        {/* SIGN OUT */}
        <Pressable
          onPress={() =>
            Alert.alert(
              'Sign Out',
              'Return to the welcome screen?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Sign Out',
                  style: 'destructive',
                  onPress: () => router.replace('/'),
                },
              ]
            )
          }
          style={styles.logoutButton}
        >
          <Ionicons
            name="log-out-outline"
            size={19}
            color="#D94D59"
          />
          <Text style={styles.logoutText}>Sign Out</Text>
        </Pressable>

        <Text style={[styles.footerText, { color: c.secondary }]}>
          MediResQ Hospital Portal · Demo Version
        </Text>
      </ScrollView>

      {/* BOTTOM NAVIGATION */}
      <View
        style={[
          styles.navWrapper,
          { bottom: Math.max(insets.bottom, 8) + 5 },
        ]}
      >
        <BlurView
          intensity={isDark ? 35 : 50}
          tint={isDark ? 'dark' : 'light'}
          style={styles.bottomNav}
        >
          <View
            style={[
              styles.navInner,
              {
                backgroundColor: c.card,
                borderColor: c.border,
              },
            ]}
          >
            {tabs.map((item) => (
              <Pressable
                key={item.title}
                onPress={() => navigateTo(item.title)}
                style={styles.navItem}
              >
                <View
                  style={[
                    styles.navIconWrap,
                    activeTab === item.title && styles.navSelected,
                  ]}
                >
                  <Ionicons
                    name={item.icon}
                    size={21}
                    color={
                      activeTab === item.title
                        ? '#FFFFFF'
                        : c.secondary
                    }
                  />
                </View>

                <Text
                  style={[
                    styles.navText,
                    {
                      color:
                        activeTab === item.title
                          ? c.teal
                          : c.secondary,
                    },
                  ]}
                >
                  {item.title}
                </Text>
              </Pressable>
            ))}
          </View>
        </BlurView>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  mainScroll: {
    flex: 1,
    width: '100%',
  },

  orb: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 120,
    opacity: 0.14,
  },

  orbOne: {
    top: 170,
    right: -120,
  },

  orbTwo: {
    top: 600,
    left: -145,
  },

  scroll: {
    width: '100%',
    paddingHorizontal: 19,
    flexGrow: 1,
    alignItems: 'stretch',
  },

  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 27,
  },

  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  logo: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.8)',
  },

  brandName: {
    fontSize: 20,
    fontWeight: '900',
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 3,
    fontWeight: '600',
  },

  headerActions: {
    flexDirection: 'row',
    gap: 9,
  },

  headerButton: {
    width: 43,
    height: 43,
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
  },

  headerButtonInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  notificationDot: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E0525C',
    top: 9,
    right: 10,
  },

  hospitalHeading: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 21,
    gap: 10,
  },

  hospitalInfo: {
    flex: 1,
  },

  welcomeLabel: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 7,
  },

  hospitalName: {
    fontSize: 27,
    fontWeight: '900',
  },

  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },

  locationText: {
    fontSize: 12,
    fontWeight: '600',
  },

  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DDF4E9',
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 13,
  },

  verifiedText: {
    color: '#168A5B',
    fontSize: 11,
    fontWeight: '900',
  },

  emergencyBanner: {
    width: '100%',
    borderRadius: 22,
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    elevation: 5,
    shadowColor: '#D94D59',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  emergencyIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.17)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emergencyContent: {
    flex: 1,
  },

  emergencyTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  emergencySubtitle: {
    fontSize: 11,
    color: '#FFE2E5',
    marginTop: 4,
  },

  emergencyCount: {
    width: 33,
    height: 33,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emergencyCountText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },

  sectionHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 26,
    marginBottom: 13,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
  },

  demoLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

  viewAll: {
    color: '#087F91',
    fontSize: 12,
    fontWeight: '900',
  },

  /* GLASS WRAPPER */

  glassWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    minWidth: 0,
    borderRadius: 21,
    overflow: 'hidden',
  },

  blurFill: {
    width: '100%',
    alignSelf: 'stretch',
  },

  glassContent: {
    width: '100%',
    alignSelf: 'stretch',
    borderRadius: 21,
    borderWidth: 1,
    minWidth: 0,
  },

  /* STATISTICS */

  statsGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  statCardWrapper: {
    width: '48%',
    flexGrow: 0,
    flexShrink: 0,
  },

  statCardContent: {
    padding: 14,
  },

  statIcon: {
    width: 41,
    height: 41,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },

  statValue: {
    fontSize: 25,
    fontWeight: '900',
  },

  statTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginTop: 4,
  },

  statSubtitle: {
    fontSize: 10,
    marginTop: 4,
  },

  /* BED AVAILABILITY */

  bedCardContent: {
    width: '100%',
    padding: 18,
  },

  bedTop: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  bedNumber: {
    fontSize: 26,
    fontWeight: '900',
  },

  bedCaption: {
    fontSize: 12,
    marginTop: 4,
  },

  bedPercentage: {
    backgroundColor: '#DDF4E9',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },

  bedPercentageText: {
    fontSize: 12,
    color: '#168A5B',
    fontWeight: '900',
  },

  progressTrack: {
    width: '100%',
    height: 11,
    borderRadius: 10,
    overflow: 'hidden',
    marginTop: 19,
  },

  progressFill: {
    height: '100%',
    width: '28.3%',
    backgroundColor: '#168A5B',
    borderRadius: 10,
  },

  bedLegend: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 20,
    rowGap: 9,
    marginTop: 15,
  },

  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },

  legendText: {
    fontSize: 11,
    fontWeight: '600',
  },

  /* INCOMING AMBULANCES */

  requestCardWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    marginBottom: 12,
    flexGrow: 0,
    flexShrink: 0,
  },

  requestCardContent: {
    width: '100%',
    padding: 15,
  },

  requestTop: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  requestIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#FDECEE',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  requestInfo: {
    flex: 1,
    minWidth: 0,
  },

  requestId: {
    fontSize: 13,
    fontWeight: '900',
  },

  requestEmergency: {
    fontSize: 11,
    marginTop: 4,
  },

  priorityBadge: {
    backgroundColor: '#FDECEE',
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 9,
    flexShrink: 0,
  },

  priorityText: {
    color: '#D94D59',
    fontSize: 10,
    fontWeight: '900',
  },

  requestDetails: {
    width: '100%',
    borderTopWidth: 1,
    marginTop: 14,
    paddingTop: 13,
    gap: 10,
  },

  detailRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  detailText: {
    flex: 1,
    minWidth: 0,
    fontSize: 12,
    fontWeight: '600',
  },

  requestActions: {
    width: '100%',
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },

  declineButton: {
    flex: 1,
    minWidth: 0,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#FDECEE',
    justifyContent: 'center',
    alignItems: 'center',
  },

  declineText: {
    color: '#D94D59',
    fontSize: 13,
    fontWeight: '900',
  },

  acceptButton: {
    flex: 1.5,
    minWidth: 0,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#087F91',
    justifyContent: 'center',
    alignItems: 'center',
  },

  acceptText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },

  /* EMERGENCY PATIENTS */

  patientPressable: {
    width: '100%',
    alignSelf: 'stretch',
    marginBottom: 12,
    borderRadius: 19,
    overflow: 'hidden',
  },

  patientBlur: {
    width: '100%',
    alignSelf: 'stretch',
  },

  patientCardContent: {
    width: '100%',
    minHeight: 82,
    paddingHorizontal: 13,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderRadius: 19,
  },

  patientAvatar: {
    width: 45,
    height: 45,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  patientInfo: {
    flex: 1,
    minWidth: 0,
  },

  patientName: {
    fontSize: 14,
    fontWeight: '900',
  },

  patientCondition: {
    fontSize: 11,
    marginTop: 4,
  },

  patientStatus: {
    backgroundColor: '#DDEEFF',
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 9,
    flexShrink: 0,
  },

  patientStatusText: {
    color: '#3985C9',
    fontSize: 10,
    fontWeight: '900',
  },

  /* QUICK ACTIONS */

  quickGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },

  quickCard: {
    width: '48%',
    flexGrow: 0,
    flexShrink: 0,
    borderRadius: 20,
    overflow: 'hidden',
  },

  quickBlur: {
    width: '100%',
  },

  quickInner: {
    width: '100%',
    minHeight: 145,
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
  },

  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  quickTitle: {
    fontSize: 13,
    fontWeight: '900',
  },

  quickSubtitle: {
    fontSize: 10,
    marginTop: 5,
  },

  quickArrow: {
    position: 'absolute',
    top: 14,
    right: 13,
  },

  /* SIGN OUT */

  logoutButton: {
    width: '100%',
    height: 51,
    marginTop: 26,
    borderRadius: 16,
    backgroundColor: '#FDECEE',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  logoutText: {
    color: '#D94D59',
    fontSize: 14,
    fontWeight: '900',
  },

  footerText: {
    textAlign: 'center',
    fontSize: 10,
    marginTop: 16,
  },

  /* BOTTOM NAVIGATION */

  navWrapper: {
    position: 'absolute',
    left: 12,
    right: 12,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
  },

  bottomNav: {
    width: '100%',
    borderRadius: 24,
    overflow: 'hidden',
  },

  navInner: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 9,
    paddingBottom: 10,
    paddingHorizontal: 5,
    borderWidth: 1,
    borderRadius: 24,
  },

  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    flex: 1,
  },

  navIconWrap: {
    width: 43,
    height: 31,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navSelected: {
    backgroundColor: '#087F91',
  },

  navText: {
    fontSize: 10,
    fontWeight: '800',
  },
});
