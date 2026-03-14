import React, { useState } from 'react';
import { StyleSheet, TextInput, View, TouchableOpacity, Text, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';

const TEAL = '#1a7f72';
const ORANGE = '#f4783a';
const BG = '#f0faf9';

export default function SignupScreen() {
  const [username, setUsername] = useState('');
  const [gender, setGender] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { requestSignupOtp } = useAuth();
  const router = useRouter();

  const handleSignup = async () => {
    if (!username || !gender || !age || !phone) {
      alert('Please fill in all fields');
      return;
    }
    if (isNaN(Number(age))) {
      alert('Please enter a valid age');
      return;
    }
    setLoading(true);
    const success = await requestSignupOtp(username, gender, age, phone.trim());
    setLoading(false);
    if (success) {
      router.push('/verify-otp');
    }
  };

  const renderGenderButton = (value: string) => {
    const isSelected = gender === value;
    return (
      <TouchableOpacity
        key={value}
        style={[styles.genderButton, isSelected && styles.genderButtonSelected]}
        onPress={() => setGender(value)}
      >
        <Text style={[styles.genderButtonText, isSelected && styles.genderButtonTextSelected]}>{value}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor={TEAL} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Teal Header */}
        <View style={styles.headerBlock}>
          <Ionicons name="person-add" size={40} color="#ffffff" style={{ marginBottom: 10 }} />
          <Text style={styles.appName}>Create Account</Text>
          <Text style={styles.tagline}>Join ArrogyaConnect today</Text>
        </View>

        {/* White Card */}
        <View style={styles.card}>
          <View style={styles.inputWrapper}>
            <Ionicons name="person-outline" size={20} color={TEAL} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Username"
              placeholderTextColor="#aaa"
              value={username}
              onChangeText={setUsername}
            />
          </View>

          <Text style={styles.fieldLabel}>Gender</Text>
          <View style={styles.genderRow}>
            {['Male', 'Female', 'Other'].map(renderGenderButton)}
          </View>

          <View style={styles.inputWrapper}>
            <Ionicons name="calendar-outline" size={20} color={TEAL} style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Age"
              placeholderTextColor="#aaa"
              value={age}
              onChangeText={setAge}
              keyboardType="number-pad"
              maxLength={3}
            />
          </View>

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

          <TouchableOpacity style={styles.signupButton} onPress={handleSignup} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.signupButtonText}>Send OTP</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => router.replace('/login')}>
              <Text style={styles.loginLink}>Log In</Text>
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scrollContent: { flexGrow: 1 },
  headerBlock: {
    backgroundColor: TEAL,
    paddingTop: 70,
    paddingBottom: 44,
    alignItems: 'center',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  appName: { color: '#fff', fontSize: 26, fontWeight: '700', letterSpacing: 0.5 },
  tagline: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 6 },
  card: {
    margin: 24,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 24,
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
    marginTop: -20,
  },
  fieldLabel: { color: TEAL, fontSize: 13, fontWeight: '600', marginBottom: 8, marginTop: 4 },
  genderRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  genderButton: {
    flex: 1, height: 44, borderRadius: 12,
    borderWidth: 1, borderColor: '#d0ede9',
    backgroundColor: '#f7fdfb',
    justifyContent: 'center', alignItems: 'center',
  },
  genderButtonSelected: { backgroundColor: TEAL, borderColor: TEAL },
  genderButtonText: { color: '#555', fontSize: 14, fontWeight: '500' },
  genderButtonTextSelected: { color: '#fff', fontWeight: '700' },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#f7fdfb', borderWidth: 1,
    borderColor: '#d0ede9', borderRadius: 14, marginBottom: 14,
  },
  inputIcon: { paddingLeft: 16, paddingRight: 10 },
  input: { height: 52, fontSize: 16, color: '#1a1a1a', flex: 1, paddingRight: 16 },
  signupButton: {
    backgroundColor: TEAL, height: 54, borderRadius: 14,
    justifyContent: 'center', alignItems: 'center', marginTop: 10,
    shadowColor: TEAL, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  signupButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 20 },
  footerText: { color: '#888', fontSize: 14 },
  loginLink: { color: ORANGE, fontWeight: '700', fontSize: 14 },
});
