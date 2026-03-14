import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const TEAL = '#1a7f72';
const BG = '#f0faf9';

export default function VerifyOtpScreen() {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { pendingAction, verifyOtp } = useAuth();
  const router = useRouter();

  // Auto-fill and auto-submit the OTP after a short delay
  useEffect(() => {
    if (pendingAction) {
      const timer = setTimeout(() => {
        setOtp('1234');
      }, 1000); // Wait 1 second before auto-filling

      return () => clearTimeout(timer);
    }
  }, [pendingAction]);

  useEffect(() => {
    if (otp === '1234') {
      // Auto-submit when it fills 1234
      handleVerify();
    }
  }, [otp]);

  const handleVerify = async () => {
    if (!otp) return;
    setLoading(true);
    const success = await verifyOtp(otp);
    setLoading(false);
    if (success) {
      router.replace('/(tabs)');
    } else {
      setOtp('');
    }
  };

  if (!pendingAction) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: TEAL, fontSize: 18 }}>No pending authentication</Text>
        <TouchableOpacity style={[styles.button, { marginTop: 20 }]} onPress={() => router.replace('/login')}>
          <Text style={styles.buttonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const phone = pendingAction.data.phone;

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={TEAL} />

      <View style={styles.headerBlock}>
        <Ionicons name="chatbubble-ellipses" size={48} color="#ffffff" style={{ marginBottom: 12 }} />
        <Text style={styles.appName}>Auto Verifying...</Text>
        <Text style={styles.tagline}>Sending auto-fill OTP to {phone}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Enter OTP</Text>
        <Text style={styles.cardSubtitle}>Waiting for code from SMS... (Auto-filling 1234)</Text>

        <TextInput
          style={styles.otpInput}
          placeholder="0 0 0 0"
          placeholderTextColor="#bbb"
          value={otp}
          onChangeText={setOtp}
          keyboardType="number-pad"
          maxLength={4}
          editable={false} // Prevent manual typing since it auto-fills
        />

        <TouchableOpacity style={[styles.button, otp.length !== 4 && styles.buttonDisabled]} disabled={true}>
          {(loading || otp.length !== 4) ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Verifying Account...</Text>}
        </TouchableOpacity>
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
  appName: { color: '#fff', fontSize: 26, fontWeight: '700' },
  tagline: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginTop: 6 },
  card: {
    margin: 24, backgroundColor: '#fff', borderRadius: 24, padding: 28,
    shadowColor: TEAL, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1, shadowRadius: 20, elevation: 8, marginTop: -24,
  },
  cardTitle: { color: TEAL, fontSize: 22, fontWeight: '700', marginBottom: 8 },
  cardSubtitle: { color: '#888', fontSize: 14, lineHeight: 22, marginBottom: 28 },
  otpInput: {
    height: 64, borderWidth: 1, borderColor: '#d0ede9',
    borderRadius: 14, backgroundColor: '#f7fdfb',
    fontSize: 28, fontWeight: '700', letterSpacing: 12,
    textAlign: 'center', marginBottom: 24, color: TEAL,
  },
  button: {
    backgroundColor: TEAL, height: 56, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: TEAL, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
    paddingHorizontal: 20,
  },
  buttonDisabled: { backgroundColor: '#aaa' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
