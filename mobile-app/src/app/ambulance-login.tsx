
import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';

export default function AmbulanceLoginScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();

  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [personnelId, setPersonnelId] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [colors] = useState(() => ({
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8FA5B5' : '#8296A7',
    card: isDark ? 'rgba(27,48,64,0.94)' : 'rgba(241,246,250,0.88)',
    input: isDark ? '#172A39' : 'rgba(255,255,255,0.82)',
    border: isDark ? '#304758' : '#C4D3DF',
    glass: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.52)',
    background: isDark
      ? ['#101D29', '#142635', '#172A39'] as const
      : ['#DCEAF3', '#C6D9E7', '#D5E6F0'] as const,
    accent: '#087F91',
  }));

  // Button animations
  const submitScale = useRef(new Animated.Value(1)).current;
  const backScale = useRef(new Animated.Value(1)).current;
  const themeScale = useRef(new Animated.Value(1)).current;

  const animatePress = (value: Animated.Value, scale: number) => {
    Animated.spring(value, {
      toValue: scale,
      speed: 25,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  };

  const handleSubmit = () => {
    if (!personnelId.trim() || !password.trim()) {
      Alert.alert(
        'Missing Information',
        'Please enter your personnel ID and password.'
      );
      return;
    }

    if (isSignUp) {
      if (!name.trim() || !vehicleNumber.trim() || !phone.trim()) {
        Alert.alert(
          'Missing Information',
          'Please complete all registration fields.'
        );
        return;
      }

      if (!/^\d{10}$/.test(phone.trim())) {
        Alert.alert(
          'Invalid Phone Number',
          'Enter a valid 10-digit phone number.'
        );
        return;
      }

      Alert.alert(
        'Demo Registration',
        'Your registration form has been validated. Real account creation will be available after backend integration.'
      );
      return;
    }

    // Demo login only - no real authentication
    router.replace('/ambulance-dashboard');
  };

  const renderInput = (
    label: string,
    value: string,
    setter: (value: string) => void,
    placeholder: string,
    icon: keyof typeof Ionicons.glyphMap,
    options?: {
      keyboardType?: 'default' | 'phone-pad';
    }
  ) => (
    <View style={styles.inputGroup}>
      <Text style={[styles.inputLabel, { color: colors.text }]}>
        {label}
      </Text>

      <View
        style={[
          styles.inputContainer,
          {
            backgroundColor: colors.input,
            borderColor: colors.border,
          },
        ]}
      >
        <Ionicons name={icon} size={20} color={colors.muted} />

        <TextInput
          value={value}
          onChangeText={setter}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          style={[styles.input, { color: colors.text }]}
          keyboardType={options?.keyboardType || 'default'}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
    </View>
  );

  return (
    <LinearGradient
      colors={colors.background}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top navigation */}
          <View style={styles.topBar}>
            <Pressable
              onPress={() => router.back()}
              onPressIn={() => animatePress(backScale, 0.9)}
              onPressOut={() => animatePress(backScale, 1)}
            >
              <Animated.View
                style={[
                  styles.iconButton,
                  {
                    backgroundColor: colors.glass,
                    borderColor: colors.border,
                    transform: [{ scale: backScale }],
                  },
                ]}
              >
                <Ionicons name="arrow-back" size={22} color={colors.text} />
              </Animated.View>
            </Pressable>

            <Pressable
              onPress={toggleTheme}
              onPressIn={() => animatePress(themeScale, 0.9)}
              onPressOut={() => animatePress(themeScale, 1)}
            >
              <Animated.View
                style={[
                  styles.iconButton,
                  {
                    backgroundColor: colors.glass,
                    borderColor: colors.border,
                    transform: [{ scale: themeScale }],
                  },
                ]}
              >
                <Ionicons
                  name={isDark ? 'sunny-outline' : 'moon-outline'}
                  size={22}
                  color={colors.text}
                />
              </Animated.View>
            </Pressable>
          </View>

          {/* Branding */}
          <View style={styles.brandSection}>
            <LinearGradient
              colors={['#087F91', '#15536D']}
              style={styles.logo}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Ionicons name="medkit" size={37} color="#FFFFFF" />
            </LinearGradient>

            <Text style={[styles.brandName, { color: colors.text }]}>
              Medi<Text style={{ color: '#087F91' }}>ResQ</Text>
            </Text>

            <Text style={[styles.brandSubtitle, { color: colors.secondary }]}>
              Emergency Response Platform
            </Text>

            <View style={styles.portalBadge}>
              <Ionicons name="shield-checkmark-outline" size={16} color="#087F91" />
              <Text style={styles.portalBadgeText}>
                AMBULANCE PERSONNEL PORTAL
              </Text>
            </View>
          </View>

          {/* Form Card */}
          <View
            style={[
              styles.formCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.glass,
              },
            ]}
          >
            <Text style={[styles.formTitle, { color: colors.text }]}>
              {isSignUp ? 'Join the Team' : 'Welcome Back'}
            </Text>

            <Text style={[styles.formSubtitle, { color: colors.secondary }]}>
              {isSignUp
                ? 'Register your ambulance personnel account.'
                : 'Sign in to manage your emergency response duties.'}
            </Text>

            {/* Sign In / Sign Up */}
            <View style={[styles.toggleContainer, { backgroundColor: colors.input }]}>
              <Pressable
                onPress={() => setIsSignUp(false)}
                style={[
                  styles.toggleButton,
                  !isSignUp && styles.activeToggle,
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    { color: !isSignUp ? '#FFFFFF' : colors.secondary },
                  ]}
                >
                  Sign In
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setIsSignUp(true)}
                style={[
                  styles.toggleButton,
                  isSignUp && styles.activeToggle,
                ]}
              >
                <Text
                  style={[
                    styles.toggleText,
                    { color: isSignUp ? '#FFFFFF' : colors.secondary },
                  ]}
                >
                  Sign Up
                </Text>
              </Pressable>
            </View>

            {/* Registration fields */}
            {isSignUp && (
              <>
                {renderInput(
                  'Full Name',
                  name,
                  setName,
                  'Enter your full name',
                  'person-outline'
                )}

                {renderInput(
                  'Vehicle Number',
                  vehicleNumber,
                  setVehicleNumber,
                  'e.g. PB10AB1234',
                  'car-outline'
                )}

                {renderInput(
                  'Phone Number',
                  phone,
                  setPhone,
                  'Enter 10-digit phone number',
                  'call-outline',
                  { keyboardType: 'phone-pad' }
                )}
              </>
            )}

            {renderInput(
              'Personnel ID',
              personnelId,
              setPersonnelId,
              'Enter your personnel ID',
              'id-card-outline'
            )}

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>
                Password
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={colors.muted}
                />

                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  style={[styles.input, { color: colors.text }]}
                />

                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  hitSlop={10}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={21}
                    color={colors.muted}
                  />
                </Pressable>
              </View>
            </View>

            {/* Forgot password */}
            {!isSignUp && (
              <Pressable
                onPress={() =>
                  Alert.alert(
                    'Forgot Password',
                    'Password recovery will be available after backend integration.'
                  )
                }
                style={styles.forgotButton}
              >
                <Text style={[styles.forgotText, { color: colors.accent }]}>
                  Forgot Password?
                </Text>
              </Pressable>
            )}

            {/* Submit button */}
            <Pressable
              onPress={handleSubmit}
              onPressIn={() => animatePress(submitScale, 0.97)}
              onPressOut={() => animatePress(submitScale, 1)}
              style={styles.submitButton}
            >
              <Animated.View style={{ transform: [{ scale: submitScale }] }}>
                <LinearGradient
                  colors={['#087F91', '#15536D']}
                  style={styles.submitGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  <Text style={styles.submitText}>
                    {isSignUp ? 'Register Account' : 'Sign In'}
                  </Text>

                  <Ionicons name="arrow-forward" size={20} color="#FFFFFF" />
                </LinearGradient>
              </Animated.View>
            </Pressable>

            {/* Demo notice */}
            <View style={styles.demoNotice}>
              <Ionicons
                name="information-circle-outline"
                size={17}
                color={colors.secondary}
              />

              <Text style={[styles.demoNoticeText, { color: colors.secondary }]}>
                Demo authentication. No real account is created or verified.
              </Text>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Ionicons
              name="shield-checkmark-outline"
              size={17}
              color={colors.secondary}
            />

            <Text style={[styles.footerText, { color: colors.secondary }]}>
              MediResQ Emergency Response System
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

  scrollContent: {
    paddingHorizontal: 23,
    paddingBottom: 35,
  },

  topBar: {
    paddingTop: 48,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  brandSection: {
    alignItems: 'center',
    marginTop: 29,
    marginBottom: 25,
  },

  logo: {
    width: 82,
    height: 82,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.8,
    borderColor: 'rgba(255,255,255,0.85)',
    elevation: 7,
    shadowColor: '#087F91',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  brandName: {
    fontSize: 30,
    fontWeight: '900',
    marginTop: 13,
    letterSpacing: -0.8,
  },

  brandSubtitle: {
    fontSize: 13,
    marginTop: 5,
  },

  portalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(8,127,145,0.10)',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 17,
  },

  portalBadgeText: {
    color: '#087F91',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  formCard: {
    borderRadius: 27,
    borderWidth: 1,
    padding: 22,
    elevation: 6,
    shadowColor: '#142635',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  formTitle: {
    fontSize: 25,
    fontWeight: '900',
  },

  formSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 21,
  },

  toggleContainer: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 20,
    marginBottom: 23,
  },

  toggleButton: {
    flex: 1,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
  },

  activeToggle: {
    backgroundColor: '#087F91',
    elevation: 3,
  },

  toggleText: {
    fontSize: 15,
    fontWeight: '800',
  },

  inputGroup: {
    marginBottom: 17,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 9,
  },

  inputContainer: {
    height: 57,
    borderRadius: 17,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 11,
  },

  input: {
    flex: 1,
    fontSize: 14,
    height: '100%',
  },

  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: -3,
    marginBottom: 20,
  },

  forgotText: {
    fontSize: 13,
    fontWeight: '800',
  },

  submitButton: {
    borderRadius: 22,
    marginTop: 9,
  },

  submitGradient: {
    height: 57,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    elevation: 4,
    shadowColor: '#087F91',
    shadowOpacity: 0.2,
    shadowRadius: 7,
    shadowOffset: { width: 0, height: 4 },
  },

  submitText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },

  demoNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 19,
  },

  demoNoticeText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 17,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 24,
  },

  footerText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
