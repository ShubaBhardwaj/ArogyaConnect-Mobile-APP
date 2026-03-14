import React, { useState } from 'react';
import { StyleSheet, TextInput, View, TouchableOpacity, Text, KeyboardAvoidingView, Platform, ActivityIndicator, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const TEAL = '#1a7f72';
const ORANGE = '#f4783a';
const BG = '#f0faf9';

export default function LoginScreen() {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const { requestLoginOtp } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    if (!phone) {
      alert('Please enter your phone number');
      return;
    }
    setLoading(true);
    const success = await requestLoginOtp(phone.trim());
    setLoading(false);
    if (success) {
      router.push('/verify-otp');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor={TEAL} />

      {/* Teal Header Block */}
      <View style={styles.headerBlock}>
        <Ionicons name="medkit" size={52} color="#ffffff" style={{ marginBottom: 12 }} />
        <Text style={styles.appName}>ArrogyaConnect</Text>
        <Text style={styles.tagline}>Your health, connected.</Text>
      </View>

      {/* White Card Body */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sign In</Text>

        <View style={styles.inputWrapper}>
          <Ionicons name="call-outline" size={20} color={TEAL} style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Phone number"
            placeholderTextColor="#aaa"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginButtonText}>Send OTP</Text>}
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push('/signup')}>
            <Text style={styles.signupLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  headerBlock: {
    backgroundColor: TEAL, paddingTop: 80, paddingBottom: 50,
    alignItems: 'center', borderBottomLeftRadius: 36, borderBottomRightRadius: 36,
  },
  appName: { color: '#ffffff', fontSize: 28, fontWeight: '700', letterSpacing: 0.5 },
  tagline: { color: 'rgba(255,255,255,0.7)', fontSize: 15, marginTop: 6 },
  card: {
    margin: 24, backgroundColor: '#ffffff', borderRadius: 24, padding: 28,
    shadowColor: TEAL, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1, shadowRadius: 20, elevation: 8, marginTop: -24,
  },
  cardTitle: { color: TEAL, fontSize: 22, fontWeight: '700', marginBottom: 24 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#f7fdfb',
    borderWidth: 1, borderColor: '#d0ede9', borderRadius: 14, marginBottom: 16,
  },
  inputIcon: { paddingLeft: 16, paddingRight: 10 },
  input: { height: 54, fontSize: 16, color: '#1a1a1a', flex: 1, paddingRight: 16 },
  loginButton: {
    backgroundColor: TEAL, height: 56, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center', marginTop: 8,
    shadowColor: TEAL, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  loginButtonText: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: '#888', fontSize: 14 },
  signupLink: { color: ORANGE, fontWeight: '700', fontSize: 14 },
});
