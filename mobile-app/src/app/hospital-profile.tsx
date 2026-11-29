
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../constants/theme-context';

const ACCENTS = {
  teal: '#168FA1',
  green: '#20A58A',
  blue: '#477CF5',
  amber: '#D58A2F',
  red: '#E0525C',
  violet: '#9569E8',
};

type GlassCardProps = {
  children: React.ReactNode;
  isDark: boolean;
  style?: object;
  contentStyle?: object;
};

function GlassCard({
  children,
  isDark,
  style,
  contentStyle,
}: GlassCardProps) {
  return (
    <View style={[styles.glassWrapper, style]}>
      <BlurView
        intensity={isDark ? 32 : 48}
        tint={isDark ? 'dark' : 'light'}
        style={styles.blurFill}
      >
        <View
          style={[
            styles.glassContent,
            {
              backgroundColor: isDark
                ? 'rgba(27,48,64,0.80)'
                : 'rgba(255,255,255,0.78)',
              borderColor: isDark
                ? 'rgba(125,165,190,0.18)'
                : 'rgba(255,255,255,0.88)',
            },
            contentStyle,
          ]}
        >
          {children}
        </View>
      </BlurView>
    </View>
  );
}

type SettingItemProps = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle: string;
  color: string;
  onPress: () => void;
  isLast?: boolean;
  isDark: boolean;
  textColor: string;
  secondaryColor: string;
  borderColor: string;
};

function SettingItem({
  icon,
  title,
  subtitle,
  color,
  onPress,
  isLast,
  isDark,
  textColor,
  secondaryColor,
  borderColor,
}: SettingItemProps) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.settingItem,
        !isLast && { borderBottomWidth: 1, borderBottomColor: borderColor },
      ]}
    >
      <View
        style={[
          styles.settingIcon,
          { backgroundColor: `${color}20` },
        ]}
      >
        <Ionicons name={icon} size={21} color={color} />
      </View>

      <View style={styles.settingTextContainer}>
        <Text style={[styles.settingTitle, { color: textColor }]}>
          {title}
        </Text>
        <Text style={[styles.settingSubtitle, { color: secondaryColor }]}>
          {subtitle}
        </Text>
      </View>

      <Ionicons
        name="chevron-forward"
        size={19}
        color={secondaryColor}
      />
    </Pressable>
  );
}

type ServiceItemProps = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  value: boolean;
  onChange: (value: boolean) => void;
  isLast?: boolean;
  textColor: string;
  secondaryColor: string;
  borderColor: string;
};

function ServiceItem({
  title,
  subtitle,
  icon,
  value,
  onChange,
  isLast,
  textColor,
  secondaryColor,
  borderColor,
}: ServiceItemProps) {
  return (
    <View
      style={[
        styles.serviceItem,
        !isLast && { borderBottomWidth: 1, borderBottomColor: borderColor },
      ]}
    >
      <View style={styles.serviceLeft}>
        <View style={styles.serviceIcon}>
          <Ionicons name={icon} size={21} color={ACCENTS.green} />
        </View>

        <View style={styles.serviceTextContainer}>
          <Text style={[styles.serviceTitle, { color: textColor }]}>
            {title}
          </Text>
          <Text style={[styles.serviceSubtitle, { color: secondaryColor }]}>
            {subtitle}
          </Text>
        </View>
      </View>

      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#AAB2C0', true: '#72C99A' }}
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

export default function HospitalProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isDark, toggleTheme } = useAppTheme();

  const [emergencyEnabled, setEmergencyEnabled] = useState(true);
  const [ambulanceEnabled, setAmbulanceEnabled] = useState(true);
  const [icuEnabled, setIcuEnabled] = useState(true);

  const colors = {
    background: isDark ? '#101D29' : '#C6D9E7',
    card: isDark ? '#1B3040' : '#F1F6FA',
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    border: isDark ? '#304758' : '#C4D3DF',
    primary: isDark ? '#35A9B8' : '#087F91',
  };

  const showDemo = (title: string) => {
    Alert.alert(
      title,
      'This feature will be available after backend integration.'
    );
  };

  const hospitalInfo = [
    {
      label: 'Hospital Name',
      value: 'City Hospital',
      icon: 'business-outline' as const,
    },
    {
      label: 'Hospital ID',
      value: 'HSP-2048',
      icon: 'id-card-outline' as const,
    },
    {
      label: 'Registration Number',
      value: 'REG-PB-2026-001',
      icon: 'document-text-outline' as const,
    },
    {
      label: 'Location',
      value: 'Phagwara, Punjab',
      icon: 'location-outline' as const,
    },
    {
      label: 'Contact Number',
      value: '+91 98765 43210',
      icon: 'call-outline' as const,
    },
    {
      label: 'Email',
      value: 'cityhospital@example.com',
      icon: 'mail-outline' as const,
    },
  ];

  const departments = [
    {
      name: 'General Ward',
      icon: 'bed-outline' as const,
      beds: '70 Beds',
      color: ACCENTS.blue,
    },
    {
      name: 'Intensive Care Unit',
      icon: 'heart-outline' as const,
      beds: '20 Beds',
      color: ACCENTS.red,
    },
    {
      name: 'Emergency Ward',
      icon: 'medical-outline' as const,
      beds: '20 Beds',
      color: ACCENTS.amber,
    },
    {
      name: 'Private Ward',
      icon: 'home-outline' as const,
      beds: '10 Beds',
      color: ACCENTS.violet,
    },
  ];

  const accountSettings = [
    {
      icon: 'person-circle-outline' as const,
      title: 'Staff Accounts',
      subtitle: 'Manage hospital personnel',
      color: ACCENTS.blue,
      onPress: () => showDemo('Staff Accounts'),
    },
    {
      icon: 'lock-closed-outline' as const,
      title: 'Security & Password',
      subtitle: 'Manage account security',
      color: ACCENTS.amber,
      onPress: () => showDemo('Security & Password'),
    },
    {
      icon: 'notifications-outline' as const,
      title: 'Notification Preferences',
      subtitle: 'Configure alerts',
      color: ACCENTS.violet,
      onPress: () => showDemo('Notifications'),
    },
    {
      icon: 'help-circle-outline' as const,
      title: 'Help & Support',
      subtitle: 'Get assistance',
      color: ACCENTS.green,
      onPress: () => showDemo('Help & Support'),
    },
  ];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.background },
      ]}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      {/* Background decoration */}
      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbOne,
          { backgroundColor: isDark ? '#087F9130' : '#FFFFFF55' },
        ]}
      />

      <View
        pointerEvents="none"
        style={[
          styles.backgroundOrb,
          styles.orbTwo,
          { backgroundColor: isDark ? '#35A9B820' : '#168FA120' },
        ]}
      />

      <ScrollView
        style={styles.mainScroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 12) + 12,
            paddingBottom: Math.max(insets.bottom, 20) + 25,
          },
        ]}
      >
        {/* Header */}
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

          <View style={styles.headerTitleContainer}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Hospital Profile
            </Text>
            <Text style={[styles.headerSubtitle, { color: colors.secondary }]}>
              Hospital identity and settings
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

        {/* Hospital identity */}
        <LinearGradient
          colors={
            isDark
              ? ['#164454', '#17364A', '#1D3448']
              : ['#087F91', '#126D83', '#174F6A']
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.profileCard}
        >
          <View style={styles.profileGlow} />

          <View style={styles.hospitalAvatar}>
            <Ionicons name="business" size={39} color="#FFFFFF" />
          </View>

          <Text style={styles.hospitalName}>City Hospital</Text>
          <Text style={styles.hospitalType}>
            Multi-Speciality Hospital
          </Text>

          <View style={styles.verifiedBadge}>
            <Ionicons
              name="shield-checkmark"
              size={14}
              color="#FFFFFF"
            />
            <Text style={styles.verifiedText}>
              DEMO HOSPITAL ACCOUNT
            </Text>
          </View>

          <View style={styles.profileDivider} />

          <View style={styles.profileStats}>
            <View style={styles.profileStat}>
              <Text style={styles.statValue}>120</Text>
              <Text style={styles.statLabel}>Total Beds</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.profileStat}>
              <Text style={styles.statValue}>04</Text>
              <Text style={styles.statLabel}>Departments</Text>
            </View>

            <View style={styles.statDivider} />

            <View style={styles.profileStat}>
              <Text style={styles.statValue}>24/7</Text>
              <Text style={styles.statLabel}>Emergency</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Hospital information */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              ORGANIZATION
            </Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Hospital Information
            </Text>
          </View>

          <Pressable
            onPress={() => showDemo('Edit Hospital Information')}
            style={styles.editButton}
          >
            <Ionicons
              name="create-outline"
              size={16}
              color={colors.primary}
            />
            <Text style={[styles.editText, { color: colors.primary }]}>
              Edit
            </Text>
          </Pressable>
        </View>

        <GlassCard isDark={isDark} contentStyle={styles.infoCardContent}>
          {hospitalInfo.map((item, index) => (
            <View
              key={item.label}
              style={[
                styles.infoItem,
                index !== hospitalInfo.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View style={styles.infoIcon}>
                <Ionicons
                  name={item.icon}
                  size={19}
                  color={colors.primary}
                />
              </View>

              <View style={styles.infoTextContainer}>
                <Text style={[styles.infoLabel, { color: colors.secondary }]}>
                  {item.label}
                </Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>
                  {item.value}
                </Text>
              </View>
            </View>
          ))}
        </GlassCard>

        {/* Emergency services */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              AVAILABILITY
            </Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Emergency Services
            </Text>
          </View>
        </View>

        <GlassCard isDark={isDark} contentStyle={styles.servicesCardContent}>
          <ServiceItem
            title="Emergency Department"
            subtitle="24/7 emergency care"
            icon="medical-outline"
            value={emergencyEnabled}
            onChange={setEmergencyEnabled}
            textColor={colors.text}
            secondaryColor={colors.secondary}
            borderColor={colors.border}
          />

          <ServiceItem
            title="Ambulance Reception"
            subtitle="Accept incoming ambulances"
            icon="car-outline"
            value={ambulanceEnabled}
            onChange={setAmbulanceEnabled}
            textColor={colors.text}
            secondaryColor={colors.secondary}
            borderColor={colors.border}
          />

          <ServiceItem
            title="ICU Services"
            subtitle="Intensive care availability"
            icon="heart-outline"
            value={icuEnabled}
            onChange={setIcuEnabled}
            isLast
            textColor={colors.text}
            secondaryColor={colors.secondary}
            borderColor={colors.border}
          />
        </GlassCard>

        {/* Departments */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              FACILITIES
            </Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Departments
            </Text>
          </View>

          <Text style={[styles.sectionMeta, { color: colors.secondary }]}>
            4 Units
          </Text>
        </View>

        <GlassCard isDark={isDark} contentStyle={styles.departmentCardContent}>
          {departments.map((department, index) => (
            <View
              key={department.name}
              style={[
                styles.departmentItem,
                index !== departments.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                },
              ]}
            >
              <View
                style={[
                  styles.departmentIcon,
                  { backgroundColor: `${department.color}20` },
                ]}
              >
                <Ionicons
                  name={department.icon}
                  size={21}
                  color={department.color}
                />
              </View>

              <View style={styles.departmentTextContainer}>
                <Text
                  style={[styles.departmentName, { color: colors.text }]}
                >
                  {department.name}
                </Text>
                <Text
                  style={[
                    styles.departmentSubtitle,
                    { color: colors.secondary },
                  ]}
                >
                  Hospital department
                </Text>
              </View>

              <View
                style={[
                  styles.bedsBadge,
                  { backgroundColor: `${department.color}18` },
                ]}
              >
                <Text
                  style={[
                    styles.departmentBeds,
                    { color: department.color },
                  ]}
                >
                  {department.beds}
                </Text>
              </View>
            </View>
          ))}
        </GlassCard>

        {/* Account settings */}
        <View style={styles.sectionHeader}>
          <View>
            <Text style={[styles.eyebrow, { color: colors.primary }]}>
              PREFERENCES
            </Text>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Account Settings
            </Text>
          </View>
        </View>

        <GlassCard isDark={isDark} contentStyle={styles.settingsCardContent}>
          {accountSettings.map((item, index) => (
            <SettingItem
              key={item.title}
              icon={item.icon}
              title={item.title}
              subtitle={item.subtitle}
              color={item.color}
              onPress={item.onPress}
              isLast={index === accountSettings.length - 1}
              isDark={isDark}
              textColor={colors.text}
              secondaryColor={colors.secondary}
              borderColor={colors.border}
            />
          ))}
        </GlassCard>

        {/* Appearance */}
        <GlassCard
          isDark={isDark}
          style={styles.appearanceCard}
          contentStyle={styles.appearanceContent}
        >
          <View style={styles.appearanceLeft}>
            <View style={styles.appearanceIcon}>
              <Ionicons
                name="color-palette-outline"
                size={22}
                color={colors.primary}
              />
            </View>

            <View style={styles.appearanceTextContainer}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                Appearance
              </Text>
              <Text style={[styles.settingSubtitle, { color: colors.secondary }]}>
                {isDark ? 'Dark mode enabled' : 'Light mode enabled'}
              </Text>
            </View>
          </View>

          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: '#AAB2C0', true: '#72C99A' }}
            thumbColor="#FFFFFF"
          />
        </GlassCard>

        {/* Sign out */}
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
          style={styles.signOutButton}
        >
          <Ionicons
            name="log-out-outline"
            size={21}
            color={ACCENTS.red}
          />
          <Text style={styles.signOutText}>Sign Out</Text>
        </Pressable>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={[styles.footerText, { color: colors.secondary }]}>
            MediResQ Hospital Portal
          </Text>
          <Text style={[styles.footerSubtext, { color: colors.secondary }]}>
            Hospital Profile · Demo Version
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
  },

  mainScroll: {
    flex: 1,
    width: '100%',
  },

  scrollContent: {
    width: '100%',
    paddingHorizontal: 19,
    alignItems: 'stretch',
  },

  backgroundOrb: {
    position: 'absolute',
    borderRadius: 999,
  },

  orbOne: {
    width: 230,
    height: 230,
    top: 100,
    right: -130,
  },

  orbTwo: {
    width: 190,
    height: 190,
    top: 580,
    left: -120,
  },

  // Glass card layout
  glassWrapper: {
    width: '100%',
    alignSelf: 'stretch',
    minWidth: 0,
    borderRadius: 21,
    overflow: 'hidden',
  },

  blurFill: {
    width: '100%',
    overflow: 'hidden',
  },

  glassContent: {
    width: '100%',
    minWidth: 0,
    borderWidth: 1,
    borderRadius: 21,
  },

  // Header
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 26,
  },

  headerButton: {
    width: 44,
    height: 44,
    flexShrink: 0,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  headerTitleContainer: {
    flex: 1,
    minWidth: 0,
  },

  headerTitle: {
    fontSize: 19,
    fontWeight: '900',
  },

  headerSubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  // Hospital identity
  profileCard: {
    width: '100%',
    borderRadius: 25,
    padding: 21,
    alignItems: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.20)',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.13,
    shadowRadius: 13,
    shadowOffset: { width: 0, height: 5 },
  },

  profileGlow: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 100,
    top: -90,
    right: -60,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  hospitalAvatar: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.38)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },

  hospitalName: {
    fontSize: 23,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  hospitalType: {
    fontSize: 12,
    color: '#D9EDF3',
    marginTop: 5,
    textAlign: 'center',
  },

  verifiedBadge: {
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 18,
    marginTop: 15,
  },

  verifiedText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.7,
    flexShrink: 1,
  },

  profileDivider: {
    height: 1,
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.28)',
    marginVertical: 20,
  },

  profileStats: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  profileStat: {
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },

  statValue: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  statLabel: {
    fontSize: 10,
    color: '#D9EDF3',
    marginTop: 5,
    textAlign: 'center',
  },

  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },

  // Section headings
  sectionHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 29,
    marginBottom: 14,
    gap: 10,
  },

  eyebrow: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 5,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: '900',
  },

  sectionMeta: {
    fontSize: 11,
    fontWeight: '800',
  },

  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: 'rgba(22,143,161,0.10)',
  },

  editText: {
    fontSize: 12,
    fontWeight: '900',
  },

  // Hospital information
  infoCardContent: {
    paddingHorizontal: 15,
  },

  infoItem: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 15,
  },

  infoIcon: {
    width: 37,
    height: 37,
    flexShrink: 0,
    borderRadius: 12,
    backgroundColor: 'rgba(22,143,161,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  infoTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  infoLabel: {
    fontSize: 10,
    fontWeight: '700',
  },

  infoValue: {
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '800',
    marginTop: 4,
  },

  // Emergency services
  servicesCardContent: {
    paddingHorizontal: 15,
  },

  serviceItem: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 9,
    paddingVertical: 16,
  },

  serviceLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  serviceIcon: {
    width: 39,
    height: 39,
    flexShrink: 0,
    borderRadius: 12,
    backgroundColor: 'rgba(32,165,138,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  serviceTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  serviceTitle: {
    fontSize: 12,
    fontWeight: '900',
  },

  serviceSubtitle: {
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },

  // Departments
  departmentCardContent: {
    paddingHorizontal: 15,
  },

  departmentItem: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 14,
  },

  departmentIcon: {
    width: 42,
    height: 42,
    flexShrink: 0,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  departmentTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  departmentName: {
    fontSize: 12,
    fontWeight: '900',
  },

  departmentSubtitle: {
    fontSize: 10,
    marginTop: 4,
  },

  bedsBadge: {
    flexShrink: 0,
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 10,
  },

  departmentBeds: {
    fontSize: 10,
    fontWeight: '900',
  },

  // Account settings
  settingsCardContent: {
    paddingHorizontal: 15,
  },

  settingItem: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 15,
  },

  settingIcon: {
    width: 42,
    height: 42,
    flexShrink: 0,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  settingTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  settingTitle: {
    fontSize: 12,
    fontWeight: '900',
  },

  settingSubtitle: {
    fontSize: 10,
    lineHeight: 15,
    marginTop: 4,
  },

  // Appearance
  appearanceCard: {
    marginTop: 19,
  },

  appearanceContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: 15,
  },

  appearanceLeft: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },

  appearanceIcon: {
    width: 42,
    height: 42,
    flexShrink: 0,
    borderRadius: 13,
    backgroundColor: 'rgba(22,143,161,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  appearanceTextContainer: {
    flex: 1,
    minWidth: 0,
  },

  // Sign out
  signOutButton: {
    width: '100%',
    minHeight: 53,
    borderRadius: 16,
    backgroundColor: 'rgba(224,82,92,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(224,82,92,0.18)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginTop: 25,
  },

  signOutText: {
    color: ACCENTS.red,
    fontSize: 14,
    fontWeight: '900',
  },

  // Footer
  footer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 23,
  },

  footerLine: {
    width: 45,
    height: 3,
    borderRadius: 5,
    backgroundColor: '#168FA1',
    marginBottom: 13,
  },

  footerText: {
    fontSize: 11,
    fontWeight: '900',
  },

  footerSubtext: {
    fontSize: 10,
    marginTop: 4,
  },
});
