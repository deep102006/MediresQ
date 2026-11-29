
import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  StatusBar,
  Animated,
  Easing,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';

export default function WelcomeScreen() {
  const router = useRouter();
  const { isDark, toggleTheme, colors } = useAppTheme();

  const userScale = useRef(new Animated.Value(1)).current;
  const ambulanceScale = useRef(new Animated.Value(1)).current;
  const hospitalScale = useRef(new Animated.Value(1)).current;

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(25)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 850,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 850,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const animatePress = (
    scale: Animated.Value,
    pressed: boolean
  ) => {
    Animated.spring(scale, {
      toValue: pressed ? 0.96 : 1,
      friction: 5,
      tension: 180,
      useNativeDriver: true,
    }).start();
  };

  // Role-based navigation
  const handleRole = (role: string) => {
    if (role === 'User') {
      router.push('/user-login');
    } else if (role === 'Ambulance') {
      router.push('/ambulance-login');
    } else if (role === 'Hospital') {
      router.push('/hospital-login');
    }
  };

  const backgroundColors: [string, string, ...string[]] = isDark
    ? ['#101D29', '#142635', '#172A39']
    : ['#DCEAF3', '#C6D9E7', '#D5E6F0'];

  const roles = [
    {
      title: 'User',
      subtitle: 'Request emergency help',
      icon: 'person-outline' as const,
      color: '#087F91',
      background: isDark ? '#174451' : '#D9EEF0',
      scale: userScale,
    },
    {
      title: 'Ambulance',
      subtitle: 'Emergency response team',
      icon: 'medkit-outline' as const,
      color: '#E65A62',
      background: isDark ? '#50313B' : '#FBE5E5',
      scale: ambulanceScale,
    },
    {
      title: 'Hospital',
      subtitle: 'Hospital management',
      icon: 'business-outline' as const,
      color: '#D58A19',
      background: isDark ? '#493D2B' : '#F8EDD9',
      scale: hospitalScale,
    },
  ];

  return (
    <LinearGradient
      colors={backgroundColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Theme Toggle */}
        <View style={styles.topBar}>
          <View style={styles.topBarSpacer} />

          <Pressable
            onPress={toggleTheme}
            style={[
              styles.themeButton,
              {
                borderColor: colors.border,
                backgroundColor: colors.backgroundElement,
              },
            ]}
          >
            <BlurView
              intensity={isDark ? 45 : 65}
              tint={isDark ? 'dark' : 'light'}
              style={styles.themeGlass}
            >
              <Ionicons
                name={isDark ? 'sunny-outline' : 'moon-outline'}
                size={21}
                color={isDark ? '#F0B34F' : '#142635'}
              />
            </BlurView>
          </Pressable>
        </View>

        {/* Main Content */}
        <Animated.View
          style={[
            styles.mainContent,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Logo */}
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={['#087F91', '#15536D']}
              style={styles.logo}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="add" size={42} color="#FFFFFF" />
            </LinearGradient>
          </View>

          {/* Branding */}
          <Text
            style={[
              styles.brandName,
              { color: colors.text },
            ]}
          >
            Medi<Text style={styles.brandAccent}>ResQ</Text>
          </Text>

          <Text
            style={[
              styles.tagline,
              { color: colors.textSecondary },
            ]}
          >
            Emergency care, connected.
          </Text>

          {/* Divider */}
          <View
            style={[
              styles.divider,
              {
                backgroundColor: isDark
                  ? 'rgba(255,255,255,0.15)'
                  : 'rgba(20,38,53,0.14)',
              },
            ]}
          />

          {/* Role Selection */}
          <View style={styles.roleSection}>
            <Text
              style={[
                styles.sectionTitle,
                { color: colors.text },
              ]}
            >
              Welcome aboard
            </Text>

            <Text
              style={[
                styles.sectionSubtitle,
                { color: colors.textSecondary },
              ]}
            >
              Select your role to continue
            </Text>

            <View style={styles.roleList}>
              {roles.map((role) => (
                <Animated.View
                  key={role.title}
                  style={{ transform: [{ scale: role.scale }] }}
                >
                  <Pressable
                    onPress={() => handleRole(role.title)}
                    onPressIn={() => animatePress(role.scale, true)}
                    onPressOut={() => animatePress(role.scale, false)}
                    style={[
                      styles.roleCard,
                      {
                        backgroundColor: isDark
                          ? 'rgba(27,48,64,0.94)'
                          : 'rgba(241,246,250,0.90)',
                        borderColor: isDark
                          ? 'rgba(255,255,255,0.13)'
                          : 'rgba(255,255,255,0.85)',
                      },
                    ]}
                  >
                    {/* Role Icon */}
                    <View
                      style={[
                        styles.roleIcon,
                        {
                          backgroundColor: role.background,
                          borderColor: `${role.color}40`,
                        },
                      ]}
                    >
                      <Ionicons
                        name={role.icon}
                        size={25}
                        color={role.color}
                      />
                    </View>

                    {/* Role Text */}
                    <View style={styles.roleTextContainer}>
                      <Text
                        style={[
                          styles.roleTitle,
                          { color: colors.text },
                        ]}
                      >
                        {role.title}
                      </Text>

                      <Text
                        style={[
                          styles.roleSubtitle,
                          { color: colors.textSecondary },
                        ]}
                      >
                        {role.subtitle}
                      </Text>
                    </View>

                    {/* Arrow */}
                    <View
                      style={[
                        styles.arrowContainer,
                        {
                          backgroundColor: isDark
                            ? 'rgba(255,255,255,0.08)'
                            : 'rgba(255,255,255,0.65)',
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name="arrow-forward"
                        size={19}
                        color={colors.textSecondary}
                      />
                    </View>
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <View style={styles.footerLine} />

          <Text
            style={[
              styles.footerText,
              { color: colors.textSecondary },
            ]}
          >
            SMART EMERGENCY RESPONSE PLATFORM
          </Text>

          <Text
            style={[
              styles.footerVersion,
              { color: colors.textSecondary },
            ]}
          >
            MediResQ • 2026
          </Text>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 25,
    paddingTop: 48,
    paddingBottom: 25,
    justifyContent: 'space-between',
  },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  topBarSpacer: {
    width: 42,
  },

  themeButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    overflow: 'hidden',
    borderWidth: 1,
    elevation: 4,
    shadowColor: '#142635',
    shadowOpacity: 0.10,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  themeGlass: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  mainContent: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 15,
  },

  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',

    // Thin white outline
    borderWidth: 1.8,
    borderColor: 'rgba(255,255,255,0.85)',

    elevation: 8,
    shadowColor: '#087F91',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },

  logoPlus: {
    position: 'absolute',
    right: 7,
    top: 7,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F04455',
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandName: {
    fontSize: 37,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -1.3,
  },

  brandAccent: {
    color: '#087F91',
  },

  tagline: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    marginTop: 7,
    letterSpacing: 0.3,
  },

  divider: {
    height: 1,
    marginTop: 29,
    marginBottom: 27,
    marginHorizontal: 15,
  },

  roleSection: {
    width: '100%',
  },

  sectionTitle: {
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.5,
  },

  sectionSubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 7,
    marginBottom: 23,
  },

  roleList: {
    gap: 13,
  },

  roleCard: {
    minHeight: 84,
    borderRadius: 21,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#142635',
    shadowOpacity: 0.09,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  roleIcon: {
    width: 49,
    height: 49,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },

  roleTextContainer: {
    flex: 1,
    marginLeft: 14,
  },

  roleTitle: {
    fontSize: 16,
    fontWeight: '800',
  },

  roleSubtitle: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },

  arrowContainer: {
    width: 35,
    height: 35,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  footer: {
    alignItems: 'center',
    marginTop: 30,
  },

  footerLine: {
    width: 35,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#F04455',
    marginBottom: 12,
  },

  footerText: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  footerVersion: {
    fontSize: 10,
    marginTop: 6,
    fontWeight: '500',
  },
});
