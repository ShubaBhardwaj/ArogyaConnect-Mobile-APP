import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert, StatusBar } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

const TEAL = '#1a7f72';
const ORANGE = '#f4783a';
const BG = '#f0faf9';

export default function ProfileScreen() {
  const { user, updateProfile, logout } = useAuth();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editName, setEditName] = useState(user?.username || '');
  const [editAge, setEditAge] = useState(user?.age || '');

  const handleSaveProfile = async () => {
    if (!editName || !editAge) { Alert.alert('Error', 'Name and Age cannot be empty.'); return; }
    const success = await updateProfile(editName, editAge);
    if (success) { setIsEditingProfile(false); Alert.alert('Success', 'Profile updated!'); }
    else { Alert.alert('Error', 'Failed to update profile.'); }
  };

  const handleLogout = async () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: async () => await logout() }
    ]);
  };

  if (!user) return null;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={TEAL} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scrollContent}>  

          {/* Teal Header */}
          <View style={styles.headerBlock}>
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitial}>{user.username?.[0]?.toUpperCase() || '?'}</Text>
            </View>
            <Text style={styles.headerName}>{user.username}</Text>
            <Text style={styles.headerEmail}>{user.phone}</Text>
          </View>

          {/* Personal Info Card */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Personal Info</Text>

            <View style={styles.infoRow}>
              <Ionicons name="call-outline" size={18} color={TEAL} style={styles.infoIcon} />
              <Text style={styles.infoLabel}>Phone</Text>
              <Text style={styles.infoValue}>{user.phone}</Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="transgender-outline" size={18} color={TEAL} style={styles.infoIcon} />
              <Text style={styles.infoLabel}>Gender</Text>
              <Text style={styles.infoValue}>{user.gender}</Text>
            </View>

            {isEditingProfile ? (
              <View>
                <Text style={styles.fieldLabel}>Username</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={18} color={TEAL} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="Username"
                    placeholderTextColor="#aaa"
                  />
                </View>
                <Text style={styles.fieldLabel}>Age</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="calendar-outline" size={18} color={TEAL} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={editAge}
                    onChangeText={setEditAge}
                    keyboardType="numeric"
                    placeholder="Age"
                    placeholderTextColor="#aaa"
                  />
                </View>
                <View style={styles.actionButtons}>
                  <TouchableOpacity style={[styles.btn, styles.cancelBtn]} onPress={() => setIsEditingProfile(false)}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.btn, styles.saveBtn]} onPress={handleSaveProfile}>
                    <Text style={styles.saveBtnText}>Save</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <>
                <View style={styles.infoRow}>
                  <Ionicons name="person-outline" size={18} color={TEAL} style={styles.infoIcon} />
                  <Text style={styles.infoLabel}>Username</Text>
                  <Text style={styles.infoValue}>{user.username}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Ionicons name="calendar-outline" size={18} color={TEAL} style={styles.infoIcon} />
                  <Text style={styles.infoLabel}>Age</Text>
                  <Text style={styles.infoValue}>{user.age}</Text>
                </View>
                <TouchableOpacity style={styles.outlineButton} onPress={() => { setEditName(user.username); setEditAge(user.age); setIsEditingProfile(true); }}>
                  <Ionicons name="pencil-outline" size={16} color={TEAL} style={{ marginRight: 8 }} />
                  <Text style={styles.outlineButtonText}>Edit Profile</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          {/* Logout */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={22} color="#fff" style={{ marginRight: 10 }} />
            <Text style={styles.logoutButtonText}>Log Out</Text>
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  scrollContent: { paddingBottom: 20 },
  headerBlock: {
    backgroundColor: TEAL, paddingTop: 30, paddingBottom: 40,
    alignItems: 'center', borderBottomLeftRadius: 36, borderBottomRightRadius: 36,
  },
  avatarCircle: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: ORANGE, justifyContent: 'center', alignItems: 'center',
    marginBottom: 12, borderWidth: 3, borderColor: 'rgba(255,255,255,0.6)',
  },
  avatarInitial: { color: '#fff', fontSize: 36, fontWeight: '700' },
  headerName: { color: '#fff', fontSize: 22, fontWeight: '700' },
  headerEmail: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 4 },
  card: {
    margin: 20, marginTop: 16, backgroundColor: '#fff', borderRadius: 20,
    padding: 20, shadowColor: TEAL, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08, shadowRadius: 12, elevation: 4,
  },
  sectionTitle: { color: TEAL, fontSize: 17, fontWeight: '700', marginBottom: 16 },
  infoRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: '#f0f0f0',
  },
  infoIcon: { marginRight: 10 },
  infoLabel: { flex: 1, fontSize: 14, color: '#888', fontWeight: '500' },
  infoValue: { fontSize: 15, color: '#1a1a1a', fontWeight: '500' },
  fieldLabel: { color: TEAL, fontSize: 13, fontWeight: '600', marginTop: 12, marginBottom: 6 },
  inputWrapper: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#f7fdfb',
    borderWidth: 1, borderColor: '#d0ede9', borderRadius: 12, marginBottom: 10,
  },
  inputIcon: { paddingLeft: 14, paddingRight: 8 },
  input: { height: 48, fontSize: 15, color: '#1a1a1a', flex: 1, paddingRight: 14 },
  actionButtons: { flexDirection: 'row', gap: 12, marginTop: 12 },
  btn: { flex: 1, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cancelBtn: { backgroundColor: '#f0f0f0' },
  cancelBtnText: { color: '#555', fontWeight: '600', fontSize: 15 },
  saveBtn: { backgroundColor: TEAL },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  outlineButton: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: TEAL, height: 46, borderRadius: 12, marginTop: 14,
  },
  outlineButtonText: { color: TEAL, fontWeight: '600', fontSize: 15 },
  logoutButton: {
    flexDirection: 'row', backgroundColor: ORANGE, height: 56, borderRadius: 16,
    justifyContent: 'center', alignItems: 'center', marginHorizontal: 20, marginTop: 8,
    shadowColor: ORANGE, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  logoutButtonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
});
