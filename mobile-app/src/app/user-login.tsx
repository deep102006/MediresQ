
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  Animated,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../constants/theme-context';

export default function UserLoginScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { isDark, toggleTheme } = useAppTheme();

  const [isSignUp, setIsSignUp] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Animations
  const togglePosition = useRef(new Animated.Value(0)).current;
  const formOpacity = useRef(new Animated.Value(1)).current;
  const formY = useRef(new Animated.Value(0)).current;

  const loginScale = useRef(new Animated.Value(1)).current;
  const backScale = useRef(new Animated.Value(1)).current;
  const themeScale = useRef(new Animated.Value(1)).current;

  // Toggle indicator width
  const toggleWidth = Math.max(0, (width - 96) / 2);

  // Theme colours
  const colors = isDark
    ? {
        text: '#F3F7FA',
        secondary: '#A9BBC9',
        muted: '#8FA5B5',
        card: 'rgba(27,48,64,0.94)',
        input: '#172A39',
        inputBorder: '#304758',
        glass: 'rgba(255,255,255,0.08)',
        border: 'rgba(255,255,255,0.14)',
        background: ['#101D29', '#142635', '#172A39'] as const,
        toggle: '#172A39',
        accent: '#55B9C5',
      }
    : {
        text: '#142635',
        secondary: '#52677A',
        muted: '#8296A7',
        card: 'rgba(241,246,250,0.88)',
        input: 'rgba(255,255,255,0.82)',
        inputBorder: '#C4D3DF',
        glass: 'rgba(255,255,255,0.52)',
        border: 'rgba(255,255,255,0.82)',
        background: ['#DCEAF3', '#C6D9E7', '#D5E6F0'] as const,
        toggle: '#DCEAF3',
        accent: '#087F91',
      };

  // Animate toggle and form when switching modes
  useEffect(() => {
    Animated.parallel([
      Animated.spring(togglePosition, {
        toValue: isSignUp ? toggleWidth : 0,
        speed: 18,
        bounciness: 5,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(formOpacity, {
          toValue: 0,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.parallel([
          Animated.timing(formOpacity, {
            toValue: 1,
            duration: 260,
            useNativeDriver: true,
          }),
          Animated.spring(formY, {
            toValue: 0,
            speed: 16,
            bounciness: 4,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ]).start();
  }, [
    isSignUp,
    toggleWidth,
    togglePosition,
    formOpacity,
    formY,
  ]);

  const switchMode = (signup: boolean) => {
    if (signup === isSignUp) return;

    formOpacity.setValue(1);
    formY.setValue(12);
    setIsSignUp(signup);
  };

  // Reusable button animation
  const animatePress = (
    value: Animated.Value,
    scale: number
  ) => {
    Animated.spring(value, {
      toValue: scale,
      speed: 25,
      bounciness: 5,
      useNativeDriver: true,
    }).start();
  };

  // Form validation
  const handleSubmit = () => {
    if (isSignUp) {
      if (
        !fullName.trim() ||
        !email.trim() ||
        !password ||
        !confirmPassword
      ) {
        Alert.alert('Missing details', 'Please complete all fields.');
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        Alert.alert('Invalid email', 'Please enter a valid email address.');
        return;
      }

      if (password.length < 6) {
        Alert.alert(
          'Weak password',
          'Your password must contain at least 6 characters.'
        );
        return;
      }

      if (password !== confirmPassword) {
        Alert.alert('Password mismatch', 'Your passwords do not match.');
        return;
      }

      router.replace('/dashboard');
      return;
    }

    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Please enter your email and password.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    router.replace('/dashboard');
  };

  const handleForgotPassword = () => {
    Alert.alert(
      'Forgot password?',
      'Password recovery will be available when authentication is connected.'
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
      />

      <LinearGradient
        colors={colors.background}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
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
                <Ionicons
                  name="arrow-back"
                  size={23}
                  color={colors.text}
                />
              </Animated.View>
            </Pressable>

            {/* Glassy user portal badge */}
            <View
              style={[
                styles.portalBadge,
                {
                  backgroundColor: colors.glass,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={15}
                color={colors.accent}
              />

              <Text
                style={[
                  styles.topLabel,
                  { color: colors.text },
                ]}
              >
                USER PORTAL
              </Text>
            </View>

            {/* Theme toggle */}
            <Pressable
              onPress={toggleTheme}
              onPressIn={() => animatePress(themeScale, 0.88)}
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
            <Text style={styles.logo}>
              <Text style={{ color: '#087F91' }}>Medi</Text>
              <Text style={{ color: '#15536D' }}>ResQ</Text>
            </Text>

            <View
              style={[
                styles.userIcon,
                {
                  backgroundColor: colors.glass,
                  borderColor: colors.border,
                },
              ]}
            >
              <Ionicons
                name="person"
                size={35}
                color="#087F91"
              />
            </View>

            <Text
              style={[
                styles.heading,
                { color: colors.text },
              ]}
            >
              {isSignUp ? 'Create account' : 'Welcome back'}
            </Text>

            <Text
              style={[
                styles.subtitle,
                { color: colors.secondary },
              ]}
            >
              {isSignUp
                ? 'Join MediResQ and stay connected to emergency assistance.'
                : 'Sign in to access emergency assistance and manage your requests.'}
            </Text>
          </View>

          {/* Login / Signup card */}
          <View
            style={[
              styles.loginCard,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
              },
            ]}
          >
            {/* Animated segmented toggle */}
            <View
              style={[
                styles.toggleContainer,
                { backgroundColor: colors.toggle },
              ]}
            >
              <Animated.View
                style={[
                  styles.toggleIndicator,
                  {
                    width: toggleWidth,
                    transform: [
                      { translateX: togglePosition },
                    ],
                  },
                ]}
              />

              <Pressable
                style={styles.toggleOption}
                onPress={() => switchMode(false)}
              >
                <Text
                  style={[
                    styles.toggleText,
                    {
                      color: !isSignUp
                        ? '#FFFFFF'
                        : colors.secondary,
                    },
                  ]}
                >
                  Sign In
                </Text>
              </Pressable>

              <Pressable
                style={styles.toggleOption}
                onPress={() => switchMode(true)}
              >
                <Text
                  style={[
                    styles.toggleText,
                    {
                      color: isSignUp
                        ? '#FFFFFF'
                        : colors.secondary,
                    },
                  ]}
                >
                  Sign Up
                </Text>
              </Pressable>
            </View>

            {/* Animated form */}
            <Animated.View
              style={{
                opacity: formOpacity,
                transform: [{ translateY: formY }],
              }}
            >
              <Text
                style={[
                  styles.cardTitle,
                  { color: colors.text },
                ]}
              >
                {isSignUp ? 'Get started' : 'Sign in'}
              </Text>

              <Text
                style={[
                  styles.cardSubtitle,
                  { color: colors.secondary },
                ]}
              >
                {isSignUp
                  ? 'Create your account in a few simple steps'
                  : 'Enter your account details below'}
              </Text>

              {/* Full name - signup only */}
              {isSignUp && (
                <>
                  <Text
                    style={[
                      styles.inputLabel,
                      { color: colors.text },
                    ]}
                  >
                    Full name
                  </Text>

                  <View
                    style={[
                      styles.inputContainer,
                      {
                        backgroundColor: colors.input,
                        borderColor: colors.inputBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name="person-outline"
                      size={21}
                      color={colors.muted}
                    />

                    <TextInput
                      style={[
                        styles.input,
                        { color: colors.text },
                      ]}
                      placeholder="Enter your full name"
                      placeholderTextColor={colors.muted}
                      value={fullName}
                      onChangeText={setFullName}
                      autoCapitalize="words"
                    />
                  </View>
                </>
              )}

              {/* Email */}
              <Text
                style={[
                  styles.inputLabel,
                  { color: colors.text },
                ]}
              >
                Email address
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.inputBorder,
                  },
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={21}
                  color={colors.muted}
                />

                <TextInput
                  style={[
                    styles.input,
                    { color: colors.text },
                  ]}
                  placeholder="Enter your email"
                  placeholderTextColor={colors.muted}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              {/* Password */}
              <Text
                style={[
                  styles.inputLabel,
                  { color: colors.text },
                ]}
              >
                Password
              </Text>

              <View
                style={[
                  styles.inputContainer,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.inputBorder,
                  },
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={21}
                  color={colors.muted}
                />

                <TextInput
                  style={[
                    styles.input,
                    { color: colors.text },
                  ]}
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
                    name={
                      showPassword
                        ? 'eye-off-outline'
                        : 'eye-outline'
                    }
                    size={22}
                    color={colors.muted}
                  />
                </Pressable>
              </View>

              {/* Confirm password - signup only */}
              {isSignUp && (
                <>
                  <Text
                    style={[
                      styles.inputLabel,
                      { color: colors.text },
                    ]}
                  >
                    Confirm password
                  </Text>

                  <View
                    style={[
                      styles.inputContainer,
                      {
                        backgroundColor: colors.input,
                        borderColor: colors.inputBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name="shield-checkmark-outline"
                      size={21}
                      color={colors.muted}
                    />

                    <TextInput
                      style={[
                        styles.input,
                        { color: colors.text },
                      ]}
                      placeholder="Re-enter your password"
                      placeholderTextColor={colors.muted}
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                    />
                  </View>
                </>
              )}

              {/* Forgot password */}
              {!isSignUp && (
                <Pressable
                  style={styles.forgotButton}
                  onPress={handleForgotPassword}
                >
                  <Text
                    style={[
                      styles.forgotText,
                      { color: colors.accent },
                    ]}
                  >
                    Forgot password?
                  </Text>
                </Pressable>
              )}

              {/* Submit button */}
              <Pressable
                onPress={handleSubmit}
                onPressIn={() => animatePress(loginScale, 0.97)}
                onPressOut={() => animatePress(loginScale, 1)}
                style={{
                  marginTop: isSignUp ? 25 : 4,
                }}
              >
                <Animated.View
                  style={{
                    transform: [{ scale: loginScale }],
                  }}
                >
                  <LinearGradient
                    colors={['#087F91', '#15536D']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.loginButton}
                  >
                    <Text style={styles.loginButtonText}>
                      {isSignUp ? 'Create account' : 'Sign in'}
                    </Text>

                    <Ionicons
                      name="arrow-forward"
                      size={21}
                      color="#FFFFFF"
                    />
                  </LinearGradient>
                </Animated.View>
              </Pressable>

              <Text
                style={[
                  styles.bottomNote,
                  { color: colors.secondary },
                ]}
              >
                {isSignUp
                  ? 'By creating an account, you agree to our terms and privacy policy.'
                  : 'Your emergency support, all in one place.'}
              </Text>
            </Animated.View>
          </View>

          {/* Emergency assistance */}
          <Pressable
            style={[
              styles.emergencyCard,
              {
                backgroundColor: colors.glass,
                borderColor: colors.border,
              },
            ]}
            onPress={() =>
              Alert.alert(
                'Emergency assistance',
                'This is a frontend demo. No emergency request will be sent.'
              )
            }
          >
            <View style={styles.emergencyIcon}>
              <Ionicons
                name="call"
                size={21}
                color="#E9435D"
              />
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={[
                  styles.emergencyTitle,
                  { color: colors.text },
                ]}
              >
                Need emergency help?
              </Text>

              <Text
                style={[
                  styles.emergencySubtitle,
                  { color: colors.secondary },
                ]}
              >
                Access the emergency assistance option
              </Text>
            </View>

            <Ionicons
              name="chevron-forward"
              size={20}
              color="#E9435D"
            />
          </Pressable>

          {/* Footer */}
          <Text
            style={[
              styles.footer,
              { color: colors.secondary },
            ]}
          >
            MEDIRESQ  •  EMERGENCY COORDINATION PLATFORM
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#C6D9E7',
  },

  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 23,
    paddingBottom: 22,
  },

  // Top navigation
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },

  iconButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Glassy portal badge
  portalBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: 24,
    borderWidth: 1,
    elevation: 3,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 7,
  },

  topLabel: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.3,
  },

  // Branding
  brandSection: {
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 25,
  },

  logo: {
    fontSize: 35,
    fontWeight: '900',
    letterSpacing: -1.7,
  },

  userIcon: {
    width: 72,
    height: 72,
    borderRadius: 25,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 15,
  },

  heading: {
    fontSize: 30,
    fontWeight: '900',
    letterSpacing: -1,
  },

  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 21,
    marginTop: 9,
    maxWidth: 300,
  },

  // Login card
  loginCard: {
    borderRadius: 27,
    padding: 21,
    borderWidth: 1,
    elevation: 6,
    shadowColor: '#64748B',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },

  // Sign in / Sign up toggle
  toggleContainer: {
    height: 53,
    borderRadius: 20,
    padding: 4,
    flexDirection: 'row',
    position: 'relative',
    marginBottom: 25,
  },

  toggleIndicator: {
    position: 'absolute',
    top: 4,
    left: 4,
    bottom: 4,
    borderRadius: 16,
    backgroundColor: '#087F91',
  },

  toggleOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },

  toggleText: {
    fontSize: 15,
    fontWeight: '900',
  },

  // Form typography
  cardTitle: {
    fontSize: 23,
    fontWeight: '900',
  },

  cardSubtitle: {
    fontSize: 13,
    marginTop: 5,
    marginBottom: 17,
  },

  inputLabel: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 9,
    marginTop: 13,
  },

  // Input fields
  inputContainer: {
    height: 57,
    borderRadius: 17,
    borderWidth: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    gap: 11,
  },

  input: {
    flex: 1,
    fontSize: 15,
    height: '100%',
  },

  // Forgot password
  forgotButton: {
    alignSelf: 'flex-end',
    marginTop: 14,
    marginBottom: 22,
    paddingVertical: 4,
  },

  forgotText: {
    fontSize: 13,
    fontWeight: '800',
  },

  // Main submit button
  loginButton: {
    height: 57,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    elevation: 4,
    shadowColor: '#087F91',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 7,
  },

  loginButtonText: {
    fontSize: 17,
    fontWeight: '900',
    color: '#FFFFFF',
  },

  bottomNote: {
    textAlign: 'center',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 19,
  },

  // Emergency assistance card
  emergencyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 19,
    padding: 15,
    marginTop: 19,
    borderWidth: 1,
  },

  emergencyIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#FFE8EC',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emergencyTitle: {
    fontSize: 14,
    fontWeight: '900',
  },

  emergencySubtitle: {
    fontSize: 11,
    marginTop: 4,
  },

  // Footer
  footer: {
    textAlign: 'center',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 25,
  },
});
