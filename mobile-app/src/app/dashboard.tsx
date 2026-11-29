
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Animated,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';
import { useAmbulanceTrip } from './ambulance-trip-context';

export default function UserDashboard() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();

  const {
    createSOSRequest,
    incomingRequest,
    acceptedRequest,
  } = useAmbulanceTrip();

  // SOS animations
  const sosScale = useRef(new Animated.Value(1)).current;
  const sosGlow = useRef(new Animated.Value(0.2)).current;
  const tapScale = useRef(new Animated.Value(1)).current;
  const rippleScale = useRef(new Animated.Value(0.7)).current;
  const rippleOpacity = useRef(new Animated.Value(0)).current;
  const isAnimatingSOS = useRef(false);

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(sosScale, {
            toValue: 1.07,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(sosGlow, {
            toValue: 0.85,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(sosScale, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(sosGlow, {
            toValue: 0.2,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ])
    );

    pulse.start();
    return () => pulse.stop();
  }, [sosScale, sosGlow]);

  const colors = {
    text: isDark ? '#F3F8FC' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8196A8' : '#8296A8',
    card: isDark ? 'rgba(27,48,64,0.78)' : 'rgba(255,255,255,0.55)',
    border: isDark
      ? 'rgba(255,255,255,0.13)'
      : 'rgba(255,255,255,0.78)',
    primary: '#087F91',
    accent: '#168FA1',
  };

  const backgroundColors: [string, string, ...string[]] = isDark
    ? ['#101D29', '#142635', '#172A39']
    : ['#DCEAF3', '#C6D9E7', '#D5E6F0'];

  // CREATE SOS REQUEST
  const showSOSConfirmation = () => {
    if (incomingRequest || acceptedRequest) {
      Alert.alert(
        'Emergency Already Active',
        incomingRequest
          ? `You already have a pending SOS request: ${incomingRequest.id}`
          : `Your ambulance request ${acceptedRequest?.id} is already accepted.`
      );
      return;
    }

    Alert.alert(
      'Emergency Assistance',
      'Are you sure you want to create an emergency SOS request? This is a simulated demonstration and will not contact real emergency services.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm SOS',
          style: 'destructive',
          onPress: () => {
            const request = createSOSRequest({
              patientName: 'Demo Patient',
              patientAge: '19',
              phone: 'Not provided',
              location: 'Demo Location - GPS not connected',
              emergencyType: 'Medical Emergency',
              ambulanceType: 'ALS',
              notes: 'Emergency initiated using the dashboard SOS button.',
              priority: 'High',
              userName: 'Demo User',
              hospitalName: 'City Hospital',
            });

            Alert.alert(
              'SOS Request Created',
              `Your demonstration emergency request has been created successfully.\n\nRequest ID: ${request.id}\n\nThe request is now available to the Ambulance Portal.`,
              [{ text: 'OK' }]
            );
          },
        },
      ]
    );
  };

  // SOS BUTTON ANIMATION
  const handleSOSTap = () => {
    if (isAnimatingSOS.current) return;

    isAnimatingSOS.current = true;

    tapScale.setValue(1);
    rippleScale.setValue(0.7);
    rippleOpacity.setValue(0.65);

    Animated.parallel([
      Animated.sequence([
        Animated.timing(tapScale, {
          toValue: 0.88,
          duration: 100,
          useNativeDriver: true,
        }),
        Animated.spring(tapScale, {
          toValue: 1,
          speed: 16,
          bounciness: 12,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(rippleScale, {
          toValue: 1.8,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(rippleOpacity, {
          toValue: 0,
          duration: 650,
          useNativeDriver: true,
        }),
      ]),
    ]).start(({ finished }) => {
      isAnimatingSOS.current = false;
      if (finished) showSOSConfirmation();
    });
  };

  const quickActions: {
    title: string;
    subtitle: string;
    icon: keyof typeof Ionicons.glyphMap;
    color: string;
    background: string;
    route: Href;
  }[] = [
    {
      title: 'Find Hospitals',
      subtitle: 'Explore nearby hospitals',
      icon: 'business-outline',
      color: '#087F91',
      background: isDark ? 'rgba(8,127,145,0.25)' : '#D6F0F2',
      route: '/hospitals',
    },
    {
      title: 'Ambulance',
      subtitle: 'Emergency transport',
      icon: 'medkit-outline',
      color: '#168A5B',
      background: isDark ? 'rgba(22,138,91,0.25)' : '#DDF4E9',
      route: '/ambulance-request',
    },
    {
      title: 'My Activity',
      subtitle: 'View request history',
      icon: 'time-outline',
      color: '#8061C9',
      background: isDark ? 'rgba(128,97,201,0.25)' : '#ECE5FA',
      route: '/activity',
    },
    {
      title: 'Emergency Contacts',
      subtitle: 'Manage trusted contacts',
      icon: 'people-outline',
      color: '#D4862C',
      background: isDark ? 'rgba(212,134,44,0.22)' : '#FFF0D9',
      route: '/profile',
    },
  ];

  const tabs: {
    name: string;
    icon: keyof typeof Ionicons.glyphMap;
    activeIcon: keyof typeof Ionicons.glyphMap;
    route: Href;
  }[] = [
    {
      name: 'Home',
      icon: 'home-outline',
      activeIcon: 'home',
      route: '/dashboard',
    },
    {
      name: 'Hospitals',
      icon: 'business-outline',
      activeIcon: 'business',
      route: '/hospitals',
    },
    {
      name: 'Activity',
      icon: 'time-outline',
      activeIcon: 'time',
      route: '/activity',
    },
    {
      name: 'Profile',
      icon: 'person-outline',
      activeIcon: 'person',
      route: '/profile',
    },
  ];

  const GlassCard = ({
    children,
    style,
  }: {
    children: React.ReactNode;
    style?: object;
  }) => (
    <View style={[styles.glassWrapper, style]}>
      <BlurView
        intensity={isDark ? 28 : 38}
        tint={isDark ? 'dark' : 'light'}
        style={styles.glassBlur}
      >
        <View
          style={[
            styles.glassOverlay,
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

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.brandContainer}>
        <LinearGradient
          colors={['#087F91', '#15536D']}
          style={styles.smallLogo}
        >
          <Ionicons name="heart" size={21} color="#FFFFFF" />
        </LinearGradient>

        <View>
          <Text style={[styles.headerBrand, { color: colors.text }]}>
            Medi<Text style={styles.brandAccent}>ResQ</Text>
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
            Your health companion
          </Text>
        </View>
      </View>

      <View style={styles.headerActions}>
        <Pressable
          onPress={() =>
            Alert.alert('Notifications', 'No new notifications.')
          }
          style={styles.headerButton}
        >
          <BlurView
            intensity={35}
            tint={isDark ? 'dark' : 'light'}
            style={styles.headerButtonBlur}
          >
            <Ionicons
              name="notifications-outline"
              size={22}
              color={colors.text}
            />
          </BlurView>
        </Pressable>

        <Pressable onPress={toggleTheme} style={styles.headerButton}>
          <BlurView
            intensity={35}
            tint={isDark ? 'dark' : 'light'}
            style={styles.headerButtonBlur}
          >
            <Ionicons
              name={isDark ? 'sunny-outline' : 'moon-outline'}
              size={21}
              color={isDark ? '#FFD166' : '#087F91'}
            />
          </BlurView>
        </Pressable>
      </View>
    </View>
  );

  const renderSOS = () => (
    <View style={styles.sosSection}>
      <GlassCard style={styles.emergencyCard}>
        <View style={styles.sosHeading}>
          <View style={{ flex: 1 }}>
            <View style={styles.emergencyTag}>
              <View style={styles.emergencyDot} />
              <Text style={styles.emergencyTagText}>EMERGENCY SERVICES</Text>
            </View>

            <Text style={[styles.sosTitle, { color: colors.text }]}>
              Need medical help?
            </Text>

            <Text style={[styles.sosSubtitle, { color: colors.secondary }]}>
              Get emergency assistance with one tap.
            </Text>
          </View>

          <View style={styles.emergencyIcon}>
            <Ionicons name="medical" size={24} color="#E44F60" />
          </View>
        </View>

        <View style={styles.sosButtonArea}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.sosOuterGlow,
              {
                opacity: sosGlow,
                transform: [{ scale: sosScale }],
              },
            ]}
          />

          <Animated.View
            pointerEvents="none"
            style={[
              styles.tapRipple,
              {
                opacity: rippleOpacity,
                transform: [{ scale: rippleScale }],
              },
            ]}
          />

          <Animated.View
            style={{
              transform: [
                { scale: Animated.multiply(sosScale, tapScale) },
              ],
            }}
          >
            <Pressable onPress={handleSOSTap} style={styles.sosButton}>
              <LinearGradient
                colors={['#FF7882', '#ED5265', '#C92F4C']}
                style={styles.sosGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.sosShine} />
                <Ionicons
                  name="warning"
                  size={36}
                  color="#FFFFFF"
                  style={{ marginBottom: 3 }}
                />
                <Text style={styles.sosButtonText}>SOS</Text>
                <Text style={styles.sosButtonCaption}>TAP FOR HELP</Text>
              </LinearGradient>
            </Pressable>
          </Animated.View>
        </View>

        <View style={styles.sosInfo}>
          <Ionicons
            name="shield-checkmark-outline"
            size={17}
            color={colors.secondary}
          />
          <Text style={[styles.sosInfoText, { color: colors.secondary }]}>
            Emergency assistance demonstration
          </Text>
        </View>
      </GlassCard>
    </View>
  );

  const renderQuickActions = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Quick Actions
          </Text>
          <Text style={[styles.sectionHint, { color: colors.secondary }]}>
            Everything you need, in one place
          </Text>
        </View>
        <View style={styles.sectionIcon}>
          <Ionicons name="apps-outline" size={20} color={colors.primary} />
        </View>
      </View>

      <View style={styles.quickGrid}>
        {quickActions.map((item) => (
          <Pressable
            key={item.title}
            onPress={() => router.push(item.route)}
            style={({ pressed }) => [
              styles.quickCard,
              {
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <BlurView
              intensity={isDark ? 26 : 40}
              tint={isDark ? 'dark' : 'light'}
              style={styles.quickBlur}
            >
              <View
                style={[
                  styles.quickCardInner,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.quickIcon,
                    { backgroundColor: item.background },
                  ]}
                >
                  <Ionicons
                    name={item.icon}
                    size={26}
                    color={item.color}
                  />
                </View>

                <View style={styles.quickTextArea}>
                  <Text
                    style={[styles.quickTitle, { color: colors.text }]}
                  >
                    {item.title}
                  </Text>

                  <Text
                    style={[
                      styles.quickSubtitle,
                      { color: colors.secondary },
                    ]}
                  >
                    {item.subtitle}
                  </Text>
                </View>

                <View
                  style={[
                    styles.quickArrow,
                    { backgroundColor: item.background },
                  ]}
                >
                  <Ionicons
                    name="arrow-forward"
                    size={15}
                    color={item.color}
                  />
                </View>
              </View>
            </BlurView>
          </Pressable>
        ))}
      </View>
    </View>
  );

  const renderRecentActivity = () => (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <View>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recent Activity
          </Text>
          <Text style={[styles.sectionHint, { color: colors.secondary }]}>
            Keep track of your requests
          </Text>
        </View>

        <Pressable
          onPress={() => router.push('/activity')}
          style={styles.seeAllButton}
        >
          <Text style={styles.seeAll}>See all</Text>
          <Ionicons name="chevron-forward" size={15} color="#087F91" />
        </Pressable>
      </View>

      <Pressable onPress={() => router.push('/activity')}>
        <GlassCard style={styles.activityCard}>
          <View style={styles.activityContent}>
            <View style={styles.activityIcon}>
              <LinearGradient
                colors={['#168FA1', '#087F91']}
                style={styles.activityIconGradient}
              >
                <Ionicons
                  name="clipboard-outline"
                  size={27}
                  color="#FFFFFF"
                />
              </LinearGradient>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No recent activity
              </Text>
              <Text
                style={[
                  styles.emptySubtitle,
                  { color: colors.secondary },
                ]}
              >
                Your emergency requests and history will appear here.
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color={colors.muted}
            />
          </View>
        </GlassCard>
      </Pressable>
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

      {/* Decorative background shapes */}
      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbOne,
          { backgroundColor: isDark ? '#087F91' : '#A6DFE5' },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbTwo,
          { backgroundColor: isDark ? '#6952A5' : '#C7B9E9' },
        ]}
      />

      {renderHeader()}

      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
        showsVerticalScrollIndicator={false}
      >
        {renderSOS()}
        {renderQuickActions()}
        {renderRecentActivity()}
      </ScrollView>

      {/* Glass bottom navigation */}
      <View style={styles.bottomNavWrapper}>
        <BlurView
          intensity={isDark ? 35 : 50}
          tint={isDark ? 'dark' : 'light'}
          style={styles.bottomNavigation}
        >
          <View
            style={[
              styles.bottomNavInner,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            {tabs.map((tab) => {
              const selected = tab.name === 'Home';

              return (
                <Pressable
                  key={tab.name}
                  onPress={() => router.push(tab.route)}
                  style={styles.navItem}
                >
                  <View
                    style={[
                      styles.navIconContainer,
                      selected && styles.navIconSelected,
                    ]}
                  >
                    <Ionicons
                      name={selected ? tab.activeIcon : tab.icon}
                      size={22}
                      color={selected ? '#FFFFFF' : colors.secondary}
                    />
                  </View>

                  <Text
                    style={[
                      styles.navLabel,
                      {
                        color: selected ? colors.primary : colors.secondary,
                        fontWeight: selected ? '800' : '600',
                      },
                    ]}
                  >
                    {tab.name}
                  </Text>
                </Pressable>
              );
            })}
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

  backgroundOrb: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 120,
    opacity: 0.15,
  },

  orbOne: {
    top: 130,
    right: -120,
  },

  orbTwo: {
    top: 490,
    left: -145,
  },

  header: {
    paddingHorizontal: 22,
    paddingTop: 52,
    paddingBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  smallLogo: {
    width: 43,
    height: 43,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.8)',
  },

  headerBrand: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.8,
  },

  brandAccent: {
    color: '#168FA1',
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 1,
    fontWeight: '600',
  },

  headerActions: {
    flexDirection: 'row',
    gap: 9,
  },

  headerButton: {
    width: 43,
    height: 43,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
  },

  headerButtonBlur: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    flex: 1,
  },

  contentContainer: {
    paddingHorizontal: 19,
    paddingTop: 12,
    paddingBottom: 25,
  },

  glassWrapper: {
    borderRadius: 25,
    overflow: 'hidden',
  },

  glassBlur: {
    borderRadius: 25,
  },

  glassOverlay: {
    borderWidth: 1,
    borderRadius: 25,
  },

  sosSection: {
    marginBottom: 28,
  },

  emergencyCard: {
    borderRadius: 28,
  },

  sosHeading: {
    paddingHorizontal: 19,
    paddingTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  emergencyTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },

  emergencyDot: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: '#E44F60',
  },

  emergencyTagText: {
    color: '#E44F60',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },

  sosTitle: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  sosSubtitle: {
    fontSize: 13,
    marginTop: 6,
    lineHeight: 19,
  },

  emergencyIcon: {
    width: 47,
    height: 47,
    borderRadius: 17,
    backgroundColor: 'rgba(230,75,96,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sosButtonArea: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 220,
  },

  sosOuterGlow: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 100,
    borderWidth: 5,
    borderColor: 'rgba(230,61,85,0.32)',
    backgroundColor: 'rgba(230,61,85,0.10)',
  },

  tapRipple: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 5,
    borderColor: '#FF7882',
    backgroundColor: 'rgba(255,101,117,0.12)',
  },

  sosButton: {
    width: 160,
    height: 160,
    borderRadius: 85,
    overflow: 'hidden',
    borderWidth: 5,
    borderColor: 'rgba(255,255,255,0.8)',
    elevation: 13,
    shadowColor: '#E43D55',
    shadowOpacity: 0.38,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 7 },
  },

  sosGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  sosShine: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -48,
    right: -15,
  },

  sosButtonText: {
    color: '#FFFFFF',
    fontSize: 39,
    fontWeight: '900',
    letterSpacing: 1,
  },

  sosButtonCaption: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.6,
    marginTop: 3,
  },

  sosInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingBottom: 17,
  },

  sosInfoText: {
    fontSize: 11,
    fontWeight: '600',
  },

  section: {
    marginBottom: 28,
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  sectionHint: {
    fontSize: 12,
    marginTop: 4,
  },

  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: 'rgba(8,127,145,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 13,
  },

  quickCard: {
    width: '48.3%',
    borderRadius: 23,
    overflow: 'hidden',
  },

  quickBlur: {
    borderRadius: 23,
  },

  quickCardInner: {
    minHeight: 165,
    borderRadius: 23,
    borderWidth: 1,
    padding: 14,
    justifyContent: 'space-between',
  },

  quickIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },

  quickTextArea: {
    paddingRight: 2,
  },

  quickTitle: {
    fontSize: 15,
    fontWeight: '900',
    lineHeight: 20,
  },

  quickSubtitle: {
    fontSize: 11,
    marginTop: 5,
    lineHeight: 16,
  },

  quickArrow: {
    position: 'absolute',
    top: 15,
    right: 13,
    width: 27,
    height: 27,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },

  seeAll: {
    color: '#087F91',
    fontSize: 13,
    fontWeight: '900',
  },

  activityCard: {
    borderRadius: 23,
  },

  activityContent: {
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },

  activityIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    overflow: 'hidden',
  },

  activityIconGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: '900',
  },

  emptySubtitle: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 5,
  },

  bottomNavWrapper: {
    paddingHorizontal: 13,
    paddingBottom: 9,
    paddingTop: 5,
  },

  bottomNavigation: {
    borderRadius: 25,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.65)',
  },

  bottomNavInner: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 9,
    paddingBottom: 11,
    paddingHorizontal: 5,
    borderWidth: 1,
    borderRadius: 25,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  navIconContainer: {
    width: 47,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navIconSelected: {
    backgroundColor: '#087F91',
  },

  navLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
});
