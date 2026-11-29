
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');

  const handleReset = () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      Alert.alert('Missing email', 'Please enter your email address.');
      return;
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail);

    if (!emailValid) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    Alert.alert(
      'Almost there!',
      'Your email is valid. Password-reset emails will be enabled when we connect Supabase.',
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>

            <Text style={styles.brand}>CHEAPBYTES</Text>
          </View>

          {/* Illustration */}
          <View style={styles.illustration}>
            <Text style={styles.lockIcon}>🔐</Text>
          </View>

          {/* Heading */}
          <Text style={styles.title}>Forgot Password?</Text>

          <Text style={styles.description}>
            Don't worry! It happens to everyone. Enter the email address
            associated with your account and we'll help you reset your password.
          </Text>

          {/* Form */}
          <View style={styles.formCard}>
            <Text style={styles.label}>Email Address</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>@</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter your email address"
                placeholderTextColor="#A0A49F"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <TouchableOpacity
              style={styles.resetButton}
              onPress={handleReset}
              activeOpacity={0.85}
            >
              <Text style={styles.resetButtonText}>Reset Password</Text>
              <Text style={styles.arrow}>→</Text>
            </TouchableOpacity>

            <View style={styles.helpContainer}>
              <Text style={styles.helpText}>
                Remember your password?
              </Text>

              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.loginLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Need help? Contact the CheapBytes support team.
            </Text>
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
  keyboard: {
    flex: 1,
  },
  container: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 35,
  },
  header: {
    height: 75,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButton: {
    position: 'absolute',
    left: 0,
    width: 45,
    height: 45,
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 32,
    color: '#171717',
  },
  brand: {
    fontSize: 18,
    fontWeight: '800',
    color: '#A9440C',
    letterSpacing: 1,
  },
  illustration: {
    width: 125,
    height: 125,
    borderRadius: 63,
    backgroundColor: '#F6E9B8',
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 65,
    marginBottom: 32,
  },
  lockIcon: {
    fontSize: 55,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#171717',
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#59635C',
    lineHeight: 25,
    textAlign: 'center',
    marginTop: 15,
    marginBottom: 35,
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 22,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#39453D',
    marginBottom: 12,
  },
  inputContainer: {
    height: 62,
    borderRadius: 14,
    backgroundColor: '#F5F1E9',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 17,
  },
  inputIcon: {
    color: '#758079',
    fontSize: 24,
    marginRight: 13,
  },
  input: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    color: '#252525',
  },
  resetButton: {
    height: 65,
    backgroundColor: '#FF812C',
    borderRadius: 35,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 28,
    elevation: 3,
  },
  resetButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  arrow: {
    color: '#FFFFFF',
    fontSize: 25,
    marginLeft: 12,
  },
  helpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
    marginTop: 28,
  },
  helpText: {
    color: '#59635C',
    fontSize: 15,
  },
  loginLink: {
    color: '#984416',
    fontSize: 16,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  footer: {
    marginTop: 40,
    alignItems: 'center',
  },
  footerText: {
    color: '#858B85',
    fontSize: 13,
    textAlign: 'center',
  },
});
