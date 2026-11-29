
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  StatusBar,
  Switch,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';

export default function AmbulanceProfileScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();

  const [isOnline, setIsOnline] = useState(true);

  const colors = {
    background: isDark ? '#101D29' : '#C6D9E7',
    card: isDark ? 'rgba(27,48,64,0.78)' : 'rgba(255,255,255,0.57)',
    cardInner: isDark ? 'rgba(27,48,64,0.48)' : 'rgba(255,255,255,0.35)',
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    border: isDark
      ? 'rgba(151,184,201,0.20)'
      : 'rgba(255,255,255,0.78)',
    primary: isDark ? '#35A9B8' : '#087F91',
    danger: isDark ? '#FF6371' : '#E0525C',
  };

  const showDemoAlert = (title: string) => {
    Alert.alert(
      title,
      'This setting will be available after backend integration.'
    );
  };

  const menuItems = [
    {
      title: 'Personal Information',
      subtitle: 'View and update your details',
      icon: 'person-outline' as const,
      color: '#477CF5',
      background: isDark ? '#20394A' : '#E7F0FF',
    },
    {
      title: 'Vehicle Information',
      subtitle: 'Ambulance registration and details',
      icon: 'car-outline' as const,
      color: '#20A58A',
      background: isDark ? '#164D47' : '#E1F7EF',
    },
    {
      title: 'Emergency Preferences',
      subtitle: 'Manage response preferences',
      icon: 'medical-outline' as const,
      color: '#D58A2F',
      background: isDark ? '#59402C' : '#FFF1E2',
    },
    {
      title: 'Help & Support',
      subtitle: 'Get assistance with your account',
      icon: 'help-circle-outline' as const,
      color: '#9569E8',
      background: isDark ? '#42336F' : '#F0EAFE',
    },
  ];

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

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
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

      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbOne,
          {
            backgroundColor: isDark
              ? 'rgba(53,169,184,0.10)'
              : 'rgba(8,127,145,0.11)',
          },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbTwo,
          {
            backgroundColor: isDark
              ? 'rgba(71,124,245,0.10)'
              : 'rgba(71,124,245,0.09)',
          },
        ]}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* HEADER */}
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
            <Ionicons name="arrow-back" size={21} color={colors.text} />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              My Profile
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
              Ambulance personnel account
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
              size={20}
              color={colors.text}
            />
          </Pressable>
        </View>

        {/* PROFILE IDENTITY */}
        <LinearGradient
          colors={['#087F91', '#15536D', '#173F58']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.profileCard}
        >
          <View style={styles.profileDecorOne} />
          <View style={styles.profileDecorTwo} />

          <View style={styles.avatar}>
            <Ionicons name="person" size={38} color="#FFFFFF" />
          </View>

          <Text style={styles.profileName}>Demo Personnel</Text>
          <Text style={styles.profileRole}>Ambulance Personnel</Text>

          <View style={styles.idBadge}>
            <Ionicons
              name="shield-checkmark"
              size={14}
              color="#FFFFFF"
            />
            <Text style={styles.idText}>Personnel ID: AMB-2048</Text>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.profileStats}>
            <View style={styles.statItem}>
              <Text style={styles.statValue}>12</Text>
              <Text style={styles.statLabel}>Trips completed</Text>
            </View>

            <View style={styles.statSeparator} />

            <View style={styles.statItem}>
              <Text style={styles.statValue}>4.8</Text>
              <Text style={styles.statLabel}>Demo rating</Text>
            </View>
          </View>
        </LinearGradient>

        {/* DUTY STATUS */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionIcon}>
              <Ionicons name="radio-outline" size={17} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Duty Status
            </Text>
          </View>
        </View>

        <GlassCard>
          <View style={styles.dutyCard}>
            <View style={styles.dutyLeft}>
              <View
                style={[
                  styles.dutyIcon,
                  {
                    backgroundColor: isOnline ? '#E1F7EF' : '#FFF0F0',
                  },
                ]}
              >
                <Ionicons
                  name={isOnline ? 'radio-outline' : 'power-outline'}
                  size={23}
                  color={isOnline ? '#168A5B' : '#E0525C'}
                />
              </View>

              <View style={styles.dutyTextContainer}>
                <Text style={[styles.dutyTitle, { color: colors.text }]}>
                  {isOnline ? 'Available for duty' : 'Currently offline'}
                </Text>
                <Text style={[styles.dutySubtitle, { color: colors.secondary }]}>
                  {isOnline
                    ? 'You can receive demo requests'
                    : 'You will not receive demo requests'}
                </Text>
              </View>
            </View>

            <Switch
              value={isOnline}
              onValueChange={setIsOnline}
              trackColor={{ false: '#AAB2C0', true: '#72C99A' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </GlassCard>

        {/* ASSIGNED VEHICLE */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionIcon}>
              <Ionicons name="car-outline" size={17} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Assigned Vehicle
            </Text>
          </View>
        </View>

        <GlassCard>
          <View style={styles.vehicleTop}>
            <LinearGradient
              colors={['#087F91', '#168A5B']}
              style={styles.vehicleIcon}
            >
              <Ionicons name="medical" size={26} color="#FFFFFF" />
            </LinearGradient>

            <View style={styles.vehicleHeading}>
              <Text style={[styles.vehicleName, { color: colors.text }]}>
                Emergency Ambulance
              </Text>
              <Text style={[styles.vehicleSubtitle, { color: colors.secondary }]}>
                Basic Life Support (BLS)
              </Text>
            </View>

            <View style={styles.activeBadge}>
              <View style={styles.activeDot} />
              <Text style={styles.activeBadgeText}>Assigned</Text>
            </View>
          </View>

          <View
            style={[
              styles.vehicleDivider,
              { backgroundColor: colors.border },
            ]}
          />

          <View style={styles.vehicleInfoRow}>
            <Text style={[styles.infoLabel, { color: colors.secondary }]}>
              Registration Number
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              PB-08-AB-2048
            </Text>
          </View>

          <View style={styles.vehicleInfoRow}>
            <Text style={[styles.infoLabel, { color: colors.secondary }]}>
              Base Location
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              Phagwara
            </Text>
          </View>
        </GlassCard>

        {/* ACCOUNT SETTINGS */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionIcon}>
              <Ionicons name="settings-outline" size={17} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Account Settings
            </Text>
          </View>
        </View>

        <GlassCard contentStyle={styles.menuContent}>
          {menuItems.map((item, index) => (
            <Pressable
              key={item.title}
              onPress={() => showDemoAlert(item.title)}
              style={[
                styles.menuItem,
                index !== menuItems.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.menuIcon,
                  { backgroundColor: item.background },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={item.color}
                />
              </View>

              <View style={styles.menuText}>
                <Text style={[styles.menuTitle, { color: colors.text }]}>
                  {item.title}
                </Text>
                <Text style={[styles.menuSubtitle, { color: colors.secondary }]}>
                  {item.subtitle}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward"
                size={19}
                color={colors.secondary}
              />
            </Pressable>
          ))}
        </GlassCard>

        {/* APPEARANCE */}
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionIcon}>
              <Ionicons name="color-palette-outline" size={17} color={colors.primary} />
            </View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Appearance
            </Text>
          </View>
        </View>

        <GlassCard>
          <View style={styles.appearanceRow}>
            <View
              style={[
                styles.appearanceIcon,
                { backgroundColor: isDark ? '#34475B' : '#E7F0FF' },
              ]}
            >
              <Ionicons
                name={isDark ? 'moon' : 'sunny'}
                size={21}
                color={colors.primary}
              />
            </View>

            <View style={styles.appearanceText}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                Dark Mode
              </Text>
              <Text style={[styles.menuSubtitle, { color: colors.secondary }]}>
                Change your app appearance
              </Text>
            </View>

            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: '#AAB2C0', true: '#35A9B8' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </GlassCard>

        {/* SIGN OUT */}
        <Pressable
          onPress={() => {
            Alert.alert(
              'Sign Out',
              'Are you sure you want to sign out?',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Sign Out',
                  style: 'destructive',
                  onPress: () => router.replace('/'),
                },
              ]
            );
          }}
          style={styles.signOutWrapper}
        >
          <LinearGradient
            colors={
              isDark
                ? ['#492B3A', '#3A222B']
                : ['#FFF0F0', '#FDECEE']
            }
            style={styles.signOutButton}
          >
            <Ionicons
              name="log-out-outline"
              size={21}
              color={colors.danger}
            />
            <Text style={[styles.signOutText, { color: colors.danger }]}>
              Sign Out
            </Text>
          </LinearGradient>
        </Pressable>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.secondary }]}>
            MediResQ Ambulance Portal
          </Text>
          <Text style={[styles.footerNote, { color: colors.secondary }]}>
            Demo Version • Emergency Response System
          </Text>
        </View>
      </ScrollView>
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
    width: 310,
    height: 310,
    top: 150,
    right: -170,
  },

  orbTwo: {
    width: 280,
    height: 280,
    top: 680,
    left: -170,
  },

  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 55,
    paddingBottom: 40,
    alignItems: 'stretch',
  },

  // HEADER

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 25,
  },

  headerButton: {
    width: 43,
    height: 43,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerText: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 21,
    fontWeight: '900',
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  // GLASS CARD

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
    borderRadius: 20,
    borderWidth: 1,
  },

  // PROFILE CARD

  profileCard: {
    borderRadius: 25,
    padding: 23,
    alignItems: 'center',
    overflow: 'hidden',
    elevation: 5,
    shadowColor: '#087F91',
    shadowOpacity: 0.22,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 6 },
  },

  profileDecorOne: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -100,
    right: -60,
  },

  profileDecorTwo: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.06)',
    bottom: -90,
    left: -50,
  },

  avatar: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },

  profileName: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
  },

  profileRole: {
    color: '#D9F1F3',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 5,
  },

  idBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 14,
  },

  idText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },

  profileDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.30)',
    width: '100%',
    marginVertical: 20,
  },

  profileStats: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
  },

  statItem: {
    alignItems: 'center',
    flex: 1,
  },

  statValue: {
    fontSize: 23,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#D9F1F3',
    marginTop: 5,
  },

  statSeparator: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },

  // SECTION HEADERS

  sectionHeader: {
    marginTop: 28,
    marginBottom: 13,
  },

  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  sectionIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(8,127,145,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: '900',
  },

  // DUTY STATUS

  dutyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },

  dutyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },

  dutyIcon: {
    width: 47,
    height: 47,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  dutyTextContainer: {
    marginLeft: 12,
    flex: 1,
    minWidth: 0,
  },

  dutyTitle: {
    fontSize: 14,
    fontWeight: '900',
  },

  dutySubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  // VEHICLE

  vehicleTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  vehicleIcon: {
    width: 49,
    height: 49,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  vehicleHeading: {
    flex: 1,
    minWidth: 0,
  },

  vehicleName: {
    fontSize: 14,
    fontWeight: '900',
  },

  vehicleSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  activeBadge: {
    backgroundColor: '#E1F7EF',
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 4,
    backgroundColor: '#168A5B',
  },

  activeBadgeText: {
    color: '#168A5B',
    fontSize: 10,
    fontWeight: '900',
  },

  vehicleDivider: {
    height: 1,
    marginVertical: 17,
  },

  vehicleInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginBottom: 13,
  },

  infoLabel: {
    fontSize: 12,
    flexShrink: 1,
  },

  infoValue: {
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'right',
  },

  // ACCOUNT SETTINGS

  menuContent: {
    paddingHorizontal: 15,
    paddingVertical: 3,
  },

  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 12,
  },

  menuIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  menuText: {
    flex: 1,
    minWidth: 0,
  },

  menuTitle: {
    fontSize: 13,
    fontWeight: '900',
  },

  menuSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  // APPEARANCE

  appearanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  appearanceIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  appearanceText: {
    flex: 1,
    minWidth: 0,
  },

  // SIGN OUT

  signOutWrapper: {
    marginTop: 27,
    borderRadius: 17,
    overflow: 'hidden',
  },

  signOutButton: {
    height: 54,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  signOutText: {
    fontSize: 15,
    fontWeight: '900',
  },

  // FOOTER

  footer: {
    alignItems: 'center',
    marginTop: 23,
  },

  footerText: {
    fontSize: 11,
    fontWeight: '800',
  },

  footerNote: {
    fontSize: 10,
    marginTop: 6,
  },
});
