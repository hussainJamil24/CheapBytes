
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

type LoginRole = 'customer' | 'merchant';

export default function LoginScreen() {
  const router = useRouter();

  const [role, setRole] = useState<LoginRole>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

    const handleLogin = () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert(
            'Missing information',
            role === 'customer'
                ? 'Please enter your email/mobile and password.'
                : 'Please enter your business email/mobile and password.'
            );
            return;
        }

        const loginValue = email.trim();
        const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginValue);

        const isCyprusMobile = /^(\+357)?[259]\d{7}$/.test(
            loginValue.replace(/[\s-]/g, '')
        );

        if (!isEmail && !isCyprusMobile) {
            Alert.alert(
            'Invalid information',
            'Please enter a valid email address or Cyprus mobile number.'
            );
            return;
        }

        if (role === 'merchant') {
            Alert.alert(
            'Merchant Login Ready',
            'Your merchant login interface is ready. Business authentication will be connected when Supabase is configured.'
            );
        } else {
            Alert.alert(
            'Customer Login Ready',
            'Your customer login interface is ready. Authentication will be connected when Supabase is configured.'
            );
        }
    };

  const handleForgotPassword = () => {
    // Alert.alert(
    //   'Forgot Password',
    //   'Password reset will be available after Supabase integration.',
    // );

    router.push('/forgot-password');
  };

  const handleBiometricLogin = () => {
    Alert.alert(
      'Biometric Login',
      'Face ID / Touch ID will be configured later.',
    );
  };

  const handleSocialLogin = (provider: string) => {
    Alert.alert(
      `${provider} Login`,
      `${provider} authentication will be configured later.`,
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => router.replace('/')}
            >
              <Text style={styles.closeText}>×</Text>
            </TouchableOpacity>

            <View style={styles.headerBrand}>
              <View style={styles.leafCircle}>
                <Text style={styles.leafIcon}>◩</Text>
              </View>

              <View>
                <Text style={styles.brandName}>CHEAPBYTES</Text>
                <Text style={styles.headerTitle}>
                  {role === 'customer' ? 'Customer Login' : 'Merchant Portal'}
                </Text>
              </View>
            </View>
          </View>

          {/* Welcome section */}
          <View style={styles.welcomeSection}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoLeaf}>❋</Text>
              <Text style={styles.logoText}>CHEAPBYTES</Text>

              <View style={styles.smallLeafCircle}>
                <Text style={styles.smallLeaf}>◩</Text>
              </View>
            </View>

            <Text style={styles.welcomeTitle}>
                {role === 'customer' ? 'Welcome Back' : 'Welcome, Merchant'}
            </Text>

            <Text style={styles.welcomeDescription}>
              {role === 'customer'
                ? 'Sign in to discover and rescue surplus food across Cyprus.'
                : 'Sign in to manage your business and surplus food listings.'}
            </Text>
          </View>

          {/* Customer / Merchant selector */}
          <View style={styles.roleSelector}>
            <Pressable
              style={[
                styles.roleButton,
                role === 'customer' && styles.activeRoleButton,
              ]}
              onPress={() => setRole('customer')}
            >
              <Text
                style={[
                  styles.roleText,
                  role === 'customer' && styles.activeRoleText,
                ]}
              >
                ♧ Customer Login
              </Text>
            </Pressable>

            <Pressable
              style={[
                styles.roleButton,
                role === 'merchant' && styles.activeRoleButton,
              ]}
              onPress={() => setRole('merchant')}
            >
              <Text
                style={[
                  styles.roleText,
                  role === 'merchant' && styles.activeRoleText,
                ]}
              >
                ▤ Merchant Portal
              </Text>
            </Pressable>
          </View>

          {/* Login form */}
          <View style={styles.formCard}>
            {/* Email / Mobile */}
            <View style={styles.labelRow}>
              <Text style={styles.inputLabel}>
                 {role === 'customer'
                    ? 'Email or Cyprus Mobile'
                    : 'Business Email or Registered Mobile'}
              </Text>

              {role === 'customer' && (
                <Text style={styles.supportedText}>+357 supported</Text>
              )}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>@</Text>

              <TextInput
                style={styles.textInput}
                placeholder={role === 'customer' ? 'e.g. maria@bytes.cy or 99123456' 
                    : 'e.g. business@company.cy'
                }
                placeholderTextColor="#A0A49F"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Password */}
            <Text style={[styles.inputLabel, styles.passwordLabel]}>
              Password
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>♙</Text>

              <TextInput
                style={styles.textInput}
                placeholder="Enter your password"
                placeholderTextColor="#A0A49F"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Text style={styles.eyeIcon}>
                  {showPassword ? '◉' : '◎'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Remember me / Forgot password */}
            <View style={styles.optionsRow}>
              <Pressable
                style={styles.rememberContainer}
                onPress={() => setRememberMe(!rememberMe)}
              >
                <View
                  style={[
                    styles.checkbox,
                    rememberMe && styles.checkboxActive,
                  ]}
                >
                  {rememberMe && (
                    <Text style={styles.checkmark}>✓</Text>
                  )}
                </View>

                <Text style={styles.rememberText}>Remember me</Text>
              </Pressable>

              <TouchableOpacity onPress={handleForgotPassword}>
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>

            {/* Sign in */}
            <TouchableOpacity
              style={styles.signInButton}
              onPress={handleLogin}
              activeOpacity={0.85}
            >
              <Text style={styles.signInText}>
                {role === 'customer' ? 'Sign In' : 'Access Merchant Portal'}
              </Text>
              <Text style={styles.arrowIcon}>→</Text>
            </TouchableOpacity>

            {/* Biometric login */}
            <TouchableOpacity
              style={styles.biometricButton}
              onPress={handleBiometricLogin}
            >
              <Text style={styles.biometricIcon}>◎</Text>
              <Text style={styles.biometricText}>
                Face ID / Touch ID Login
              </Text>
            </TouchableOpacity>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.divider} />
              <Text style={styles.dividerText}>Or Continue With</Text>
              <View style={styles.divider} />
            </View>

            {/* Social login */}
            <View style={styles.socialRow}>
              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => handleSocialLogin('Apple ID')}
              >
                <Text style={styles.appleIcon}>●</Text>
                <Text style={styles.socialText}>Apple ID</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.socialButton}
                onPress={() => handleSocialLogin('Google')}
              >
                <Text style={styles.googleIcon}>G</Text>
                <Text style={styles.socialText}>Google</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Available today */}
          <TouchableOpacity
            style={styles.availableCard}
            onPress={() => router.push('/(tabs)/explore')}
          >
            <View style={styles.availableIconContainer}>
              <Text style={styles.availableIcon}>♧</Text>
            </View>

            <View style={styles.availableInfo}>
              <Text style={styles.availableTitle}>Available Today</Text>
              <Text style={styles.availableDescription}>
                Discover surplus food in Cyprus
              </Text>
            </View>

            <Text style={styles.availableArrow}>›</Text>
          </TouchableOpacity>

          {/* Register link */}
          <View style={styles.registerRow}>
            <Text style={styles.registerText}>
               {role === 'customer'
                    ? "Don't have a customer account?"
                    : "Don't have a merchant account?"}
            </Text>

            <TouchableOpacity
              onPress={() =>
                    router.push({
                        pathname: '/register',
                        params: {
                        role: role,
                        },
                    })
                }
            >
              <Text style={styles.registerLink}>
                {role === 'customer' ? 'Register now' : 'Register your business'}
              </Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FCF9F1',
  },

  keyboardView: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 35,
  },

  // Header
  header: {
    minHeight: 85,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#FCF9F1',
  },

  closeButton: {
    position: 'absolute',
    left: 22,
    width: 40,
    height: 45,
    justifyContent: 'center',
  },

  closeText: {
    fontSize: 43,
    color: '#171717',
    fontWeight: '300',
  },

  headerBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  leafCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#86AC94',
    justifyContent: 'center',
    alignItems: 'center',
  },

  leafIcon: {
    color: '#164D36',
    fontSize: 25,
  },

  brandName: {
    color: '#A9440C',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  headerTitle: {
    fontSize: 24,
    color: '#171717',
    fontWeight: '700',
  },

  // Welcome
  welcomeSection: {
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingTop: 32,
    paddingBottom: 28,
  },

  logoContainer: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: '#F6E9B8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },

  logoLeaf: {
    fontSize: 28,
    color: '#88A98D',
  },

  logoText: {
    color: '#D74B05',
    fontSize: 15,
    fontWeight: '700',
  },

  smallLeafCircle: {
    position: 'absolute',
    right: -12,
    bottom: -10,
    backgroundColor: '#86AC94',
    width: 45,
    height: 45,
    borderRadius: 23,
    justifyContent: 'center',
    alignItems: 'center',
  },

  smallLeaf: {
    color: '#164D36',
    fontSize: 22,
  },

  welcomeTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#171717',
    textAlign: 'center',
  },

  welcomeDescription: {
    fontSize: 20,
    color: '#414A43',
    textAlign: 'center',
    lineHeight: 29,
    marginTop: 10,
  },

  // Role selector
  roleSelector: {
    flexDirection: 'row',
    backgroundColor: '#EBE7E0',
    borderRadius: 40,
    padding: 6,
    marginHorizontal: 28,
    marginBottom: 28,
  },

  roleButton: {
    flex: 1,
    minHeight: 53,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },

  activeRoleButton: {
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.07,
    shadowRadius: 4,
  },

  roleText: {
    color: '#414A43',
    fontSize: 15,
    fontWeight: '600',
  },

  activeRoleText: {
    color: '#171717',
  },

  // Form
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 23,
    marginHorizontal: 22,
    padding: 22,
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.10,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    flexWrap: 'wrap',
  },

  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#39453D',
    flexShrink: 1,
  },

  supportedText: {
    fontSize: 14,
    color: '#A64C1D',
  },

  inputContainer: {
    height: 67,
    borderRadius: 15,
    backgroundColor: '#F5F1E9',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
  },

  inputIcon: {
    color: '#758079',
    fontSize: 25,
    fontWeight: '600',
    marginRight: 13,
  },

  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#252525',
    height: '100%',
  },

  passwordLabel: {
    marginTop: 28,
    marginBottom: 12,
  },

  eyeButton: {
    padding: 6,
  },

  eyeIcon: {
    fontSize: 25,
    color: '#758079',
  },

  // Options
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 30,
    marginBottom: 34,
  },

  rememberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F0ECE5',
    justifyContent: 'center',
    alignItems: 'center',
  },

  checkboxActive: {
    backgroundColor: '#86AC94',
  },

  checkmark: {
    color: '#FFFFFF',
    fontSize: 21,
    fontWeight: '700',
  },

  rememberText: {
    fontSize: 15,
    color: '#39453D',
  },

  forgotText: {
    color: '#984416',
    fontSize: 15,
    fontWeight: '700',
  },

  // Sign in
  signInButton: {
    height: 72,
    backgroundColor: '#FF812C',
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.13,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 3 },
  },

  signInText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },

  arrowIcon: {
    color: '#FFFFFF',
    fontSize: 28,
    marginLeft: 15,
  },

  // Biometric
  biometricButton: {
    height: 65,
    backgroundColor: '#F6F2EA',
    borderRadius: 35,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 27,
    gap: 13,
  },

  biometricIcon: {
    fontSize: 26,
    color: '#426D55',
  },

  biometricText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#171717',
  },

  // Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 25,
    gap: 14,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#DDD8CE',
  },

  dividerText: {
    color: '#7A837C',
    fontSize: 15,
  },

  // Social
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },

  socialButton: {
    flex: 1,
    height: 62,
    borderRadius: 14,
    backgroundColor: '#F2EEE7',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  appleIcon: {
    fontSize: 22,
    color: '#111111',
  },

  googleIcon: {
    fontSize: 23,
    color: '#4285F4',
    fontWeight: '800',
  },

  socialText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#171717',
  },

  // Available today
  availableCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F2E9',
    borderRadius: 22,
    marginHorizontal: 22,
    marginTop: 27,
    padding: 15,
  },

  availableIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#CEDACB',
    justifyContent: 'center',
    alignItems: 'center',
  },

  availableIcon: {
    color: '#426D55',
    fontSize: 27,
  },

  availableInfo: {
    flex: 1,
    marginLeft: 13,
  },

  availableTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#171717',
  },

  availableDescription: {
    fontSize: 14,
    color: '#59635C',
    marginTop: 3,
  },

  availableArrow: {
    color: '#788078',
    fontSize: 30,
    marginHorizontal: 5,
  },

  // Register
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: 43,
    gap: 8,
    paddingHorizontal: 15,
  },

  registerText: {
    color: '#414A43',
    fontSize: 16,
  },

  registerLink: {
    color: '#984416',
    fontSize: 17,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
