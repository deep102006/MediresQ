
import React from 'react';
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

export default function ProfileScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();

  const colors = {
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8297A8' : '#8194A5',
    card: isDark ? 'rgba(27,48,64,0.76)' : 'rgba(255,255,255,0.58)',
    border: isDark
      ? 'rgba(151,184,201,0.20)'
      : 'rgba(255,255,255,0.78)',
    selected: isDark ? '#35A9B8' : '#087F91',
    tag: isDark ? 'rgba(53,169,184,0.15)' : 'rgba(8,127,145,0.09)',
  };

  const backgroundColors: [string, string, ...string[]] = isDark
    ? ['#101D29', '#142635', '#172A39']
    : ['#C6D9E7', '#DCEAF3', '#EAF2F7'];

  const showComingSoon = (feature: string) => {
    Alert.alert(
      feature,
      `${feature} will be available after the backend integration.`,
      [{ text: 'OK' }]
    );
  };

  const menuItems = [
    {
      title: 'Personal Information',
      subtitle: 'Manage your personal details',
      icon: 'person-outline' as const,
      color: '#477CF5',
      action: () => showComingSoon('Personal Information'),
    },
    {
      title: 'Emergency Contacts',
      subtitle: 'Manage trusted contacts',
      icon: 'people-outline' as const,
      color: '#20A58A',
      action: () => showComingSoon('Emergency Contacts'),
    },
    {
      title: 'My Activity',
      subtitle: 'View your request history',
      icon: 'time-outline' as const,
      color: '#168FA1',
      action: () => router.push('/activity'),
    },
    {
      title: 'Hospital Directory',
      subtitle: 'Explore available hospitals',
      icon: 'business-outline' as const,
      color: '#D58A2F',
      action: () => router.push('/hospitals'),
    },
    {
      title: 'Ambulance Assistance',
      subtitle: 'Request emergency transport',
      icon: 'medkit-outline' as const,
      color: '#E0525C',
      action: () => router.push('/ambulance-request'),
    },
    {
      title: 'Help & Support',
      subtitle: 'Get assistance with MediResQ',
      icon: 'help-circle-outline' as const,
      color: '#477CF5',
      action: () => showComingSoon('Help & Support'),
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
        <Ionicons name="arrow-back" size={21} color={colors.text} />
      </Pressable>

      <View style={styles.headerCenter}>
        <Text style={[styles.headerBrand, { color: colors.text }]}>
          Medi<Text style={{ color: '#168FA1' }}>ResQ</Text>
        </Text>
        <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
          User Portal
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
          color={isDark ? '#FFD166' : colors.text}
        />
      </Pressable>
    </View>
  );

  const renderProfileCard = () => (
    <LinearGradient
      colors={
        isDark
          ? ['#176477', '#16465C', '#173B50']
          : ['#087F91', '#126C83', '#174D6B']
      }
      style={styles.profileCard}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <View style={styles.profileDecorationOne} />
      <View style={styles.profileDecorationTwo} />

      <View style={styles.profileTop}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={42} color="#FFFFFF" />
        </View>

        <View style={styles.verifiedBadge}>
          <Ionicons name="shield-checkmark" size={15} color="#FFFFFF" />
        </View>
      </View>

      <Text style={styles.profileName}>Demo User</Text>
      <Text style={styles.profileEmail}>user@example.com</Text>

      <View style={styles.profileDivider} />

      <View style={styles.profileMeta}>
        <View style={styles.metaItem}>
          <Ionicons name="person-outline" size={16} color="#D5F5F5" />
          <Text style={styles.metaText}>User Account</Text>
        </View>

        <View style={styles.metaItem}>
          <Ionicons
            name="checkmark-circle-outline"
            size={16}
            color="#B8F2E2"
          />
          <Text style={styles.metaText}>Demo Profile</Text>
        </View>
      </View>
    </LinearGradient>
  );

  const renderMenu = () => (
    <GlassCard>
      {menuItems.map((item, index) => (
        <React.Fragment key={item.title}>
          <Pressable
            onPress={item.action}
            style={({ pressed }) => [
              styles.menuItem,
              { opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <View
              style={[
                styles.menuIcon,
                { backgroundColor: `${item.color}19` },
              ]}
            >
              <Ionicons
                name={item.icon}
                size={22}
                color={item.color}
              />
            </View>

            <View style={styles.menuInfo}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                {item.title}
              </Text>

              <Text
                style={[styles.menuSubtitle, { color: colors.secondary }]}
              >
                {item.subtitle}
              </Text>
            </View>

            <View style={styles.menuChevron}>
              <Ionicons
                name="chevron-forward"
                size={17}
                color={colors.muted}
              />
            </View>
          </Pressable>

          {index !== menuItems.length - 1 && (
            <View
              style={[
                styles.divider,
                { backgroundColor: colors.border },
              ]}
            />
          )}
        </React.Fragment>
      ))}
    </GlassCard>
  );

  const renderAppearance = () => (
    <GlassCard>
      <View style={styles.appearanceInfo}>
        <View
          style={[
            styles.appearanceIcon,
            { backgroundColor: colors.tag },
          ]}
        >
          <Ionicons
            name={isDark ? 'moon' : 'sunny'}
            size={22}
            color={colors.selected}
          />
        </View>

        <View style={styles.appearanceText}>
          <Text style={[styles.menuTitle, { color: colors.text }]}>
            Appearance
          </Text>

          <Text style={[styles.menuSubtitle, { color: colors.secondary }]}>
            {isDark ? 'Dark mode enabled' : 'Light mode enabled'}
          </Text>
        </View>

        <Pressable
          onPress={toggleTheme}
          style={[
            styles.themeButton,
            { backgroundColor: colors.selected },
          ]}
        >
          <Text style={styles.themeButtonText}>
            {isDark ? 'Dark' : 'Light'}
          </Text>
        </Pressable>
      </View>
    </GlassCard>
  );

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out of MediResQ?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => router.replace('/'),
        },
      ]
    );
  };

  return (
    <LinearGradient
      colors={backgroundColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <View style={styles.backgroundOrbOne} />
      <View style={styles.backgroundOrbTwo} />

      {renderHeader()}

      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.pageHeading}>
          <View style={styles.eyebrow}>
            <Ionicons
              name="person-circle-outline"
              size={14}
              color={colors.selected}
            />
            <Text style={[styles.eyebrowText, { color: colors.selected }]}>
              YOUR ACCOUNT
            </Text>
          </View>

          <Text style={[styles.pageTitle, { color: colors.text }]}>
            My Profile
          </Text>

          <Text style={[styles.pageSubtitle, { color: colors.secondary }]}>
            Manage your account and preferences.
          </Text>
        </View>

        {renderProfileCard()}

        <View style={styles.sectionHeading}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Account Settings
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.secondary }]}>
              Your account and assistance
            </Text>
          </View>

          <Ionicons
            name="settings-outline"
            size={20}
            color={colors.secondary}
          />
        </View>

        {renderMenu()}

        <View style={styles.sectionHeading}>
          <View>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Preferences
            </Text>
            <Text style={[styles.sectionSubtitle, { color: colors.secondary }]}>
              Customize your experience
            </Text>
          </View>

          <Ionicons
            name="options-outline"
            size={20}
            color={colors.secondary}
          />
        </View>

        {renderAppearance()}

        <Pressable
          onPress={handleSignOut}
          style={({ pressed }) => [
            styles.signOutButton,
            { opacity: pressed ? 0.75 : 1 },
          ]}
        >
          <Ionicons name="log-out-outline" size={21} color="#E0525C" />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>

        <Text style={[styles.versionText, { color: colors.muted }]}>
          MediResQ • User Portal • Demo Version
        </Text>
      </ScrollView>

      {/* Bottom Navigation */}
      <View
        style={[
          styles.bottomNavigation,
          {
            backgroundColor: isDark
              ? 'rgba(16,29,41,0.94)'
              : 'rgba(241,246,250,0.92)',
            borderColor: colors.border,
          },
        ]}
      >
        <Pressable
          style={styles.navItem}
          onPress={() => router.replace('/dashboard')}
        >
          <Ionicons
            name="home-outline"
            size={22}
            color={colors.secondary}
          />
          <Text style={[styles.navLabel, { color: colors.secondary }]}>
            Home
          </Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push('/hospitals')}
        >
          <Ionicons
            name="business-outline"
            size={22}
            color={colors.secondary}
          />
          <Text style={[styles.navLabel, { color: colors.secondary }]}>
            Hospitals
          </Text>
        </Pressable>

        <Pressable
          style={styles.navItem}
          onPress={() => router.push('/activity')}
        >
          <Ionicons
            name="time-outline"
            size={22}
            color={colors.secondary}
          />
          <Text style={[styles.navLabel, { color: colors.secondary }]}>
            Activity
          </Text>
        </Pressable>

        <View style={styles.navItem}>
          <View
            style={[
              styles.activeNavIcon,
              { backgroundColor: colors.tag },
            ]}
          >
            <Ionicons
              name="person"
              size={21}
              color={colors.selected}
            />
          </View>
          <Text style={[styles.navLabel, { color: colors.selected, fontWeight: '800' }]}>
            Profile
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  backgroundOrbOne: {
    position: 'absolute',
    width: 230,
    height: 230,
    borderRadius: 115,
    backgroundColor: 'rgba(53,169,184,0.09)',
    top: 150,
    right: -125,
  },

  backgroundOrbTwo: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(71,124,245,0.07)',
    bottom: 100,
    left: -115,
  },

  header: {
    paddingHorizontal: 20,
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

  headerCenter: {
    alignItems: 'center',
  },

  headerBrand: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 2,
  },

  mainScroll: {
    flex: 1,
    width: '100%',
  },

  scrollContent: {
    width: '100%',
    paddingHorizontal: 19,
    paddingTop: 15,
    paddingBottom: 25,
    alignItems: 'stretch',
  },

  pageHeading: {
    marginBottom: 21,
  },

  eyebrow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 9,
  },

  eyebrowText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },

  pageTitle: {
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: -0.7,
  },

  pageSubtitle: {
    fontSize: 13,
    marginTop: 7,
    lineHeight: 20,
  },

  profileCard: {
    width: '100%',
    borderRadius: 24,
    padding: 22,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: '#087F91',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  profileDecorationOne: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    top: -90,
    right: -30,
  },

  profileDecorationTwo: {
    position: 'absolute',
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.10)',
    bottom: -70,
    left: -35,
  },

  profileTop: {
    alignSelf: 'center',
    marginBottom: 14,
  },

  avatar: {
    width: 84,
    height: 84,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.17)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  verifiedBadge: {
    position: 'absolute',
    right: -5,
    bottom: -3,
    width: 28,
    height: 28,
    borderRadius: 15,
    backgroundColor: '#20A58A',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  profileName: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
    textAlign: 'center',
  },

  profileEmail: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 5,
  },

  profileDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.23)',
    marginVertical: 19,
  },

  profileMeta: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
    gap: 12,
  },

  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  metaText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  sectionHeading: {
    marginTop: 27,
    marginBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '800',
  },

  sectionSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  glassWrapper: {
    width: '100%',
    borderRadius: 21,
    overflow: 'hidden',
  },

  blurFill: {
    width: '100%',
  },

  glassContent: {
    width: '100%',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderRadius: 21,
    borderWidth: 1,
  },

  menuItem: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },

  menuIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  menuInfo: {
    flex: 1,
    minWidth: 0,
  },

  menuTitle: {
    fontSize: 13,
    fontWeight: '800',
  },

  menuSubtitle: {
    fontSize: 11,
    marginTop: 5,
    lineHeight: 16,
  },

  menuChevron: {
    width: 27,
    height: 27,
    borderRadius: 9,
    backgroundColor: 'rgba(130,155,170,0.10)',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  divider: {
    height: 1,
  },

  appearanceInfo: {
    minHeight: 70,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  appearanceIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  appearanceText: {
    flex: 1,
    minWidth: 0,
  },

  themeButton: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 11,
    flexShrink: 0,
  },

  themeButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },

  signOutButton: {
    marginTop: 23,
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(224,82,92,0.25)',
    backgroundColor: 'rgba(224,82,92,0.08)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  signOutText: {
    color: '#E0525C',
    fontSize: 14,
    fontWeight: '800',
  },

  versionText: {
    textAlign: 'center',
    fontSize: 11,
    marginTop: 17,
    marginBottom: 5,
  },

  bottomNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 9,
    paddingBottom: 19,
    paddingHorizontal: 8,
    borderTopWidth: 1,
  },

  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  activeNavIcon: {
    width: 48,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },

  navLabel: {
    fontSize: 10,
    fontWeight: '600',
  },
});
