
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  StatusBar,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Alert,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';

export default function HospitalLoginScreen() {
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();
  const { width } = useWindowDimensions();

  const [isSignUp, setIsSignUp] = useState(false);
  const [hospitalId, setHospitalId] = useState('');
  const [hospitalName, setHospitalName] = useState('');
  const [staffName, setStaffName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Animations
  const toggleAnimation = useRef(new Animated.Value(0)).current;
  const formAnimation = useRef(new Animated.Value(1)).current;
  const submitScale = useRef(new Animated.Value(1)).current;
  const backScale = useRef(new Animated.Value(1)).current;
  const themeScale = useRef(new Animated.Value(1)).current;

  const toggleWidth = Math.max(0, (width - 96) / 2);

  const colors = {
    background: isDark
      ? ['#101D29', '#142635', '#172A39'] as const
      : ['#DCEAF3', '#C6D9E7', '#D5E6F0'] as const,
    card: isDark ? 'rgba(27,48,64,0.94)' : 'rgba(241,246,250,0.88)',
    text: isDark ? '#F3F7FA' : '#142635',
    secondary: isDark ? '#A9BBC9' : '#52677A',
    muted: isDark ? '#8FA5B5' : '#8296A7',
    border: isDark ? '#304758' : '#C4D3DF',
    input: isDark ? '#172A39' : 'rgba(255,255,255,0.82)',
    glass: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.52)',
    accent: '#087F91',
  };

  const animatePress = (value: Animated.Value, scale: number) => {
    Animated.spring(value, {
      toValue: scale,
      speed: 25,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    Animated.spring(toggleAnimation, {
      toValue: isSignUp ? 1 : 0,
      useNativeDriver: true,
      friction: 8,
      tension: 65,
    }).start();

    formAnimation.setValue(0);

    Animated.timing(formAnimation, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
  }, [isSignUp, toggleAnimation, formAnimation]);

  const switchMode = (signup: boolean) => {
    if (signup !== isSignUp) {
      setIsSignUp(signup);
    }
  };

  const handleSubmit = () => {
    if (!hospitalId.trim() || !password.trim()) {
      Alert.alert(
        'Missing details',
        'Please enter your Hospital ID and password.'
      );
      return;
    }

    if (isSignUp) {
      if (!hospitalName.trim() || !staffName.trim() || !phone.trim()) {
        Alert.alert(
          'Missing details',
          'Please complete all registration fields.'
        );
        return;
      }

      if (!/^\d{10}$/.test(phone.trim())) {
        Alert.alert(
          'Invalid phone number',
          'Enter a valid 10-digit phone number.'
        );
        return;
      }

      if (password.length < 6) {
        Alert.alert(
          'Weak password',
          'Password must contain at least 6 characters.'
        );
        return;
      }

      Alert.alert(
        'Registration submitted',
        'Demo registration completed. Hospital account verification will be added with backend integration.',
        [{ text: 'Continue', onPress: () => switchMode(false) }]
      );
      return;
    }

    if (password.length < 6) {
      Alert.alert('Invalid password', 'Please enter a valid password.');
      return;
    }

    // Demo login only
    router.replace('/hospital-dashboard');
  };

  const renderInput = (
    label: string,
    placeholder: string,
    value: string,
    onChangeText: (value: string) => void,
    icon: keyof typeof Ionicons.glyphMap,
    keyboardType: 'default' | 'phone-pad' = 'default'
  ) => (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.text }]}>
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
        <Ionicons name={icon} size={19} color={colors.muted} />

        <TextInput
          style={[styles.input, { color: colors.text }]}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
    </View>
  );

  const translateX = toggleAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, toggleWidth],
  });

  const formTranslateY = formAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  });

  return (
    <LinearGradient
      colors={colors.background}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <View style={styles.header}>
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
              <Ionicons name="business" size={34} color="#FFFFFF" />
            </LinearGradient>

            <Text style={[styles.brandTitle, { color: colors.text }]}>
              Medi<Text style={{ color: '#087F91' }}>ResQ</Text>
            </Text>

            <Text style={[styles.brandSubtitle, { color: colors.secondary }]}>
              Hospital Staff Portal
            </Text>

            <View style={styles.portalBadge}>
              <Ionicons
                name="shield-checkmark-outline"
                size={14}
                color="#087F91"
              />
              <Text style={styles.portalBadgeText}>HOSPITAL ACCESS</Text>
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
            <Text style={[styles.welcomeTitle, { color: colors.text }]}>
              {isSignUp ? 'Register Hospital' : 'Welcome Back'}
            </Text>

            <Text style={[styles.welcomeSubtitle, { color: colors.secondary }]}>
              {isSignUp
                ? 'Create your hospital staff account'
                : 'Sign in to manage emergency coordination'}
            </Text>

            {/* Toggle */}
            <View
              style={[
                styles.toggleContainer,
                { backgroundColor: colors.input },
              ]}
            >
              <Animated.View
                style={[
                  styles.toggleIndicator,
                  {
                    width: toggleWidth,
                    transform: [{ translateX }],
                  },
                ]}
              />

              <Pressable
                style={styles.toggleButton}
                onPress={() => switchMode(false)}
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
                style={styles.toggleButton}
                onPress={() => switchMode(true)}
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

            <Animated.View
              style={{
                opacity: formAnimation,
                transform: [{ translateY: formTranslateY }],
              }}
            >
              {/* Registration fields */}
              {isSignUp && (
                <>
                  {renderInput(
                    'Hospital Name',
                    'Enter hospital name',
                    hospitalName,
                    setHospitalName,
                    'business-outline'
                  )}

                  {renderInput(
                    'Staff Name',
                    'Enter your full name',
                    staffName,
                    setStaffName,
                    'person-outline'
                  )}

                  {renderInput(
                    'Phone Number',
                    '10-digit mobile number',
                    phone,
                    setPhone,
                    'call-outline',
                    'phone-pad'
                  )}
                </>
              )}

              {renderInput(
                'Hospital ID',
                'Enter your hospital ID',
                hospitalId,
                setHospitalId,
                'id-card-outline'
              )}

              {/* Password */}
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.text }]}>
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
                    size={19}
                    color={colors.muted}
                  />

                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Enter your password"
                    placeholderTextColor={colors.muted}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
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

              {/* Submit */}
              <Pressable
                onPress={handleSubmit}
                onPressIn={() => animatePress(submitScale, 0.97)}
                onPressOut={() => animatePress(submitScale, 1)}
                style={styles.submitWrapper}
              >
                <Animated.View style={{ transform: [{ scale: submitScale }] }}>
                  <LinearGradient
                    colors={['#087F91', '#15536D']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.submitButton}
                  >
                    <Text style={styles.submitText}>
                      {isSignUp ? 'Create Account' : 'Sign In'}
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={20}
                      color="#FFFFFF"
                    />
                  </LinearGradient>
                </Animated.View>
              </Pressable>
            </Animated.View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Ionicons
              name="medical-outline"
              size={16}
              color={colors.secondary}
            />

            <Text style={[styles.footerText, { color: colors.secondary }]}>
              Coordinating hospitals. Saving lives.
            </Text>
          </View>

          <Text style={[styles.versionText, { color: colors.secondary }]}>
            MediResQ · Demo Version
          </Text>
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
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 35,
    flexGrow: 1,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 23,
  },

  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  brandSection: {
    alignItems: 'center',
    marginBottom: 27,
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.8,
    borderColor: 'rgba(255,255,255,0.85)',
    marginBottom: 12,
    elevation: 7,
    shadowColor: '#087F91',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
  },

  brandTitle: {
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: -0.8,
  },

  brandSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },

  portalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(8,127,145,0.10)',
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
    marginTop: 13,
  },

  portalBadgeText: {
    color: '#087F91',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
  },

  formCard: {
    borderRadius: 27,
    padding: 22,
    borderWidth: 1,
    elevation: 6,
    shadowColor: '#142635',
    shadowOpacity: 0.08,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 5 },
  },

  welcomeTitle: {
    fontSize: 25,
    fontWeight: '900',
  },

  welcomeSubtitle: {
    fontSize: 13,
    marginTop: 6,
    marginBottom: 23,
    lineHeight: 19,
  },

  toggleContainer: {
    height: 53,
    borderRadius: 20,
    flexDirection: 'row',
    padding: 4,
    marginBottom: 24,
    position: 'relative',
  },

  toggleIndicator: {
    position: 'absolute',
    left: 4,
    top: 4,
    bottom: 4,
    backgroundColor: '#087F91',
    borderRadius: 16,
  },

  toggleButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },

  toggleText: {
    fontSize: 14,
    fontWeight: '800',
  },

  field: {
    marginBottom: 17,
  },

  label: {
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
    height: '100%',
    fontSize: 14,
    fontWeight: '600',
  },

  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: -3,
    marginBottom: 21,
  },

  forgotText: {
    fontSize: 13,
    fontWeight: '800',
  },

  submitWrapper: {
    marginTop: 7,
  },

  submitButton: {
    height: 57,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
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

  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 7,
    marginTop: 28,
  },

  footerText: {
    fontSize: 13,
    fontWeight: '600',
  },

  versionText: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 12,
  },
});
