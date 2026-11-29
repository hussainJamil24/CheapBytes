
import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

const COLORS = {
  background: '#FCF9F3',
  white: '#FFFFFF',
  primary: '#A94300',
  text: '#171714',
  secondary: '#68736C',
  green: '#164D35',
  lightGreen: '#E5EADD',
  border: '#F0ECE5',
  placeholder: '#B9C4BB',
};

const CITIES = [
  'Nicosia',
  'Limassol',
  'Larnaca',
  'Paphos',
  'Famagusta',
  'Kyrenia',
];

export default function RegisterScreen() {
  const router = useRouter();

  const { role: selectedRole } = useLocalSearchParams<{
    role?: string;
  }>();

  const [role, setRole] = useState<'customer' | 'merchant'>(
    selectedRole === 'merchant' ? 'merchant' : 'customer'
  );

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [cityModal, setCityModal] = useState(false);

  const passwordValid = password.length >= 8;
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  const handleRegister = () => {
    if (!fullName.trim()) {
      Alert.alert('Required', 'Please enter your full name.');
      return;
    }

    if (!/^\d{8}$/.test(phone)) {
      Alert.alert(
        'Invalid phone number',
        'Enter your 8-digit Cyprus mobile number.'
      );
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    if (!city) {
      Alert.alert('Required', 'Please select your primary rescue city.');
      return;
    }

    if (!passwordValid || !hasNumber || !hasSymbol) {
      Alert.alert(
        'Weak password',
        'Your password must contain at least 8 characters, a number and a symbol.'
      );
      return;
    }

    if (!acceptedTerms) {
      Alert.alert(
        'Terms required',
        'Please accept the Terms of Service and Privacy Policy.'
      );
      return;
    }

    Alert.alert(
      'Registration form complete',
      'Connect this handler to Supabase Auth to create your account.'
    );
  };

  const FieldLabel = ({
    title,
    hint,
  }: {
    title: string;
    hint?: string;
  }) => (
    <View style={styles.labelRow}>
      <Text style={styles.label}>{title}</Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.close}>×</Text>
            </TouchableOpacity>

            <View style={styles.headerCenter}>
              <Text style={styles.brandSmall}>CHEAPBYTES</Text>
              <Text style={styles.headerTitle}>
                {role === 'customer' ? 'Customer Register' : 'Merchant Register'}
              </Text>
            </View>

            <View style={{ width: 25 }} />
          </View>

          {/* Logo and Introduction */}
          <View style={styles.intro}>
            <View style={styles.logoContainer}>
              <Text style={styles.logoText}>CHEAPBYTES</Text>
            </View>

            <Text style={styles.heading}>
              {role === 'customer'
                ? 'Create CheapBytes Account'
                : 'Register Your Business'}
            </Text>

            <Text style={styles.description}>
              {role === 'customer'
                ? 'Save delicious food from local Cypriot bakeries and taverns at great discounts.'
                : 'Join CheapBytes and turn your surplus food into opportunities for your business.'}
            </Text>

            <View style={styles.communityBadge}>
              <Text style={styles.badgeText}>
                {role === 'customer'
                  ? '◉  Join 8,400+ food rescuers across Cyprus'
                  : '◉  Join the CheapBytes merchant community'}
              </Text>
            </View>
          </View>

          {/* Account Type */}
          <View style={styles.roleSelector}>
            <TouchableOpacity
              style={[
                styles.roleButton,
                role === 'customer' && styles.activeRole,
              ]}
              onPress={() => setRole('customer')}
            >
              <Text
                style={[
                  styles.roleText,
                  role === 'customer' && styles.activeRoleText,
                ]}
              >
                ♧  Customer / Rescuer
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.roleButton,
                role === 'merchant' && styles.activeRole,
              ]}
              onPress={() => setRole('merchant')}
            >
              <Text
                style={[
                  styles.roleText,
                  role === 'merchant' && styles.activeRoleText,
                ]}
              >
                ▣  Merchant / Baker
              </Text>
            </TouchableOpacity>
          </View>

          {/* Full Name */}
          <View style={styles.field}>
            <FieldLabel title={role === 'customer' ? 'Full Name' : 'Business / Contact Person Name'} hint="Required" />
            <TextInput
              style={styles.input}
              placeholder="Elena Michaelides"
              placeholderTextColor={COLORS.placeholder}
              value={fullName}
              onChangeText={setFullName}
              autoCapitalize="words"
            />
          </View>

          {/* Phone Number */}
          <View style={styles.field}>
            <FieldLabel
              title="Cyprus Mobile Number"
              hint="For SMS pickup alerts"
            />

            <View style={styles.phoneRow}>
              <View style={styles.countryCode}>
                <Text style={styles.countryText}>🇨🇾  +357</Text>
              </View>

              <TextInput
                style={[styles.input, styles.phoneInput]}
                placeholder="99123456"
                placeholderTextColor={COLORS.placeholder}
                keyboardType="phone-pad"
                maxLength={8}
                value={phone}
                onChangeText={setPhone}
              />
            </View>
          </View>

          {/* Email */}
          <View style={styles.field}>
            <FieldLabel title="Email Address" />

            <TextInput
              style={styles.input}
              placeholder="elena@example.com"
              placeholderTextColor={COLORS.placeholder}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
            />
          </View>

          {/* City */}
          <View style={styles.field}>
            <FieldLabel
              title={role === 'customer' ? 'Primary Rescue City' : 'Business Location City'}
              hint={role === 'customer' ? 'Local offers first' : 'Business operating area'}
            />

            <TouchableOpacity
              style={styles.input}
              onPress={() => setCityModal(true)}
            >
              <Text
                style={[
                  styles.cityText,
                  !city && { color: COLORS.text },
                ]}
              >
                {city || 'Select your city in Cyprus'}
              </Text>
              <Text style={styles.dropdownArrow}>⌄</Text>
            </TouchableOpacity>
          </View>

          {/* Password */}
          <View style={styles.field}>
            <FieldLabel title="Create Password" />

            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="At least 8 characters"
                placeholderTextColor={COLORS.placeholder}
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
              />

              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
              >
                <Text style={styles.eye}>
                  {showPassword ? '◉' : '◎'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.passwordRules}>
              <Text style={styles.rule}>
                {passwordValid ? '●' : '○'}  8+ chars
              </Text>
              <Text style={styles.rule}>
                {hasNumber ? '●' : '○'}  Numbers
              </Text>
              <Text style={styles.rule}>
                {hasSymbol ? '●' : '○'}  Symbols
              </Text>
            </View>
          </View>

          {/* Terms and Conditions */}
          <TouchableOpacity
            style={styles.termsRow}
            onPress={() => setAcceptedTerms(!acceptedTerms)}
          >
            <View
              style={[
                styles.checkbox,
                acceptedTerms && styles.checkboxActive,
              ]}
            >
              {acceptedTerms && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </View>

            <Text style={styles.termsText}>
              I agree to the{' '}
              <Text style={styles.termsLink}>Terms of Service</Text>
              {' '}and{' '}
              <Text style={styles.termsLink}>Privacy Policy</Text>
              , helping reduce Cypriot food waste.
            </Text>
          </TouchableOpacity>

          {/* Create Account */}
          <TouchableOpacity
            style={styles.createButton}
            onPress={handleRegister}
          >
            <Text style={styles.createButtonText}>
              {role === 'customer' ? '♙  Create Account' : '♙  Register Business'}
            </Text>
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.line} />
            <Text style={styles.dividerText}>
              ❀  OR JOIN WITH  ❀
            </Text>
            <View style={styles.line} />
          </View>

          {/* Apple */}
          <TouchableOpacity
            style={styles.appleButton}
            onPress={() =>
              Alert.alert('Apple Sign In', 'Apple authentication needs configuration.')
            }
          >
            <Text style={styles.appleText}>
              ●  Continue with Apple
            </Text>
          </TouchableOpacity>

          {/* Google */}
          <TouchableOpacity
            style={styles.googleButton}
            onPress={() =>
              Alert.alert('Google Sign In', 'Google authentication needs configuration.')
            }
          >
            <Text style={styles.googleText}>
              🌐  Continue with Google
            </Text>
          </TouchableOpacity>

          {/* Login */}
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>
              Already have an account?{' '}
            </Text>

            <TouchableOpacity
              onPress={() => router.push('/login')}
            >
              <Text style={styles.loginLink}>Sign In →</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* City Selection Modal */}
        <Modal
          visible={cityModal}
          transparent
          animationType="slide"
          onRequestClose={() => setCityModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>
                Select Your City
              </Text>

              {CITIES.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={styles.cityOption}
                  onPress={() => {
                    setCity(item);
                    setCityModal(false);
                  }}
                >
                  <Text style={styles.cityOptionText}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}

              <TouchableOpacity
                onPress={() => setCityModal(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    paddingHorizontal: 22,
    paddingBottom: 35,
  },
  header: {
    height: 65,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  close: {
    fontSize: 32,
    color: COLORS.text,
  },
  headerCenter: {
    alignItems: 'center',
  },
  brandSmall: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: '700',
    color: COLORS.text,
  },
  intro: {
    alignItems: 'center',
    paddingTop: 22,
    paddingBottom: 32,
  },
  logoContainer: {
    width: 85,
    height: 85,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    elevation: 2,
  },
  logoText: {
    color: COLORS.primary,
    fontSize: 9,
    fontWeight: '800',
  },
  heading: {
    fontSize: 27,
    fontWeight: '700',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 18,
    lineHeight: 27,
    color: '#333C36',
    textAlign: 'center',
  },
  communityBadge: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: 25,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginTop: 16,
  },
  badgeText: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: '700',
  },
  roleSelector: {
    flexDirection: 'row',
    backgroundColor: '#EAE6DF',
    padding: 5,
    borderRadius: 35,
    marginBottom: 28,
  },
  roleButton: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderRadius: 30,
  },
  activeRole: {
    backgroundColor: COLORS.white,
  },
  roleText: {
    color: '#38443E',
    fontWeight: '600',
    fontSize: 14,
  },
  activeRoleText: {
    color: COLORS.primary,
  },
  field: {
    marginBottom: 22,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 9,
  },
  label: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '600',
  },
  hint: {
    color: COLORS.green,
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    height: 61,
    backgroundColor: COLORS.white,
    borderRadius: 17,
    paddingHorizontal: 18,
    fontSize: 17,
    color: COLORS.text,
    elevation: 1,
  },
  phoneRow: {
    flexDirection: 'row',
    gap: 10,
  },
  countryCode: {
    width: 125,
    height: 61,
    backgroundColor: COLORS.white,
    borderRadius: 17,
    justifyContent: 'center',
    paddingHorizontal: 13,
    elevation: 1,
  },
  countryText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  phoneInput: {
    flex: 1,
  },
  cityText: {
    fontSize: 17,
    color: COLORS.text,
  },
  dropdownArrow: {
    position: 'absolute',
    right: 18,
    top: 14,
    fontSize: 24,
    color: COLORS.secondary,
  },
  passwordContainer: {
    height: 61,
    backgroundColor: COLORS.white,
    borderRadius: 17,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    elevation: 1,
  },
  passwordInput: {
    flex: 1,
    fontSize: 17,
    color: COLORS.text,
  },
  eye: {
    fontSize: 25,
    color: '#34433A',
  },
  passwordRules: {
    backgroundColor: '#F4F1EA',
    borderRadius: 12,
    padding: 13,
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  rule: {
    fontSize: 12,
    color: COLORS.secondary,
    fontWeight: '600',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
    marginBottom: 32,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: COLORS.secondary,
    borderRadius: 3,
    marginRight: 13,
    marginTop: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkmark: {
    color: COLORS.white,
    fontWeight: '700',
  },
  termsText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 25,
    color: COLORS.text,
  },
  termsLink: {
    color: COLORS.primary,
    textDecorationLine: 'underline',
  },
  createButton: {
    height: 66,
    borderRadius: 35,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
  },
  createButtonText: {
    color: COLORS.white,
    fontSize: 19,
    fontWeight: '700',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 30,
    gap: 12,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: '#DDD8CF',
  },
  dividerText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  appleButton: {
    height: 58,
    backgroundColor: '#302F2C',
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 13,
  },
  appleText: {
    color: COLORS.white,
    fontSize: 17,
    fontWeight: '700',
  },
  googleButton: {
    height: 58,
    backgroundColor: COLORS.white,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
  },
  googleText: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '600',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 45,
  },
  loginText: {
    color: COLORS.text,
    fontSize: 16,
  },
  loginLink: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 25,
    paddingBottom: 35,
  },
  modalTitle: {
    fontSize: 21,
    fontWeight: '700',
    marginBottom: 15,
    color: COLORS.text,
  },
  cityOption: {
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  cityOptionText: {
    fontSize: 17,
    color: COLORS.text,
  },
  cancelText: {
    textAlign: 'center',
    color: COLORS.primary,
    fontWeight: '700',
    marginTop: 20,
    fontSize: 16,
  },
});
