import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useState, useEffect } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View, Modal, Platform } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useReports } from '../../context/ReportsContext';

const TEAL = '#1a7f72';
const TEAL_DARK = '#145f56';
const TEAL_LIGHT = '#5bbdae';
const ORANGE = '#f4783a';
const BG = '#f0faf9';
const CARD = '#ffffff';
const CARD_BORDER = '#d0ede9';

// Mock AI report names and summaries
const MOCK_SUMMARIES = [
  { name: 'Blood Panel Report – March 2026', summary: 'Haemoglobin: Normal. Platelet count slightly elevated. Cholesterol: borderline high. Recommend dietary changes.' },
  { name: 'Chest X-Ray Report – March 2026', summary: 'No consolidation or pleural effusion detected. Lungs clear. Heart size normal.' },
  { name: 'Liver Function Test – March 2026', summary: 'ALT and AST mildly elevated, suggesting early non-alcoholic fatty liver. Physician consultation advised.' },
  { name: 'Thyroid Profile – March 2026', summary: 'TSH: 5.2 mIU/L (slightly high). T3/T4 within normal range. Monitor for hypothyroidism.' },
];

export default function HomeScreen() {
  const { user } = useAuth();
  const { addReport, reports } = useReports();
  const router = useRouter();
  const [uploadLoading, setUploadLoading] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState<'food' | 'prescription' | null>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  const handleUploadReport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const asset = result.assets[0];
      setUploadLoading(true);

      // Simulate AI processing delay
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Pick a random mock summary
      const mock = MOCK_SUMMARIES[Math.floor(Math.random() * MOCK_SUMMARIES.length)];

      const newReport = {
        id: Date.now().toString(),
        name: mock.name,
        fileName: asset.name,
        uri: asset.uri,
        mimeType: asset.mimeType || 'application/octet-stream',
        size: asset.size || 0,
        uploadedAt: new Date().toISOString(),
        summary: mock.summary,
      };

      await addReport(newReport);
      setUploadLoading(false);

      Alert.alert(
        '✅ Report Uploaded!',
        `AI Generated Title:\n"${newReport.name}"\n\nSummary:\n${newReport.summary}`,
        [{ text: 'Done' }]
      );
    } catch (err) {
      setUploadLoading(false);
      Alert.alert('Error', 'Could not open file picker.');
    }
  };


  // --- MOCK STATES ---
  const [medicines, setMedicines] = useState([
    { id: '1', time: '08:00 AM - After breakfast', name: 'Amoxicillin 500mg', status: 'taken', isUpcoming: false },
    { id: '2', time: '01:00 PM - After lunch', name: 'Vitamin D3', status: 'pending', isUpcoming: true },
    { id: '3', time: '08:00 PM - After dinner', name: 'Atorvastatin', status: 'pending', isUpcoming: true },
  ]);

  const [consistencyFilter, setConsistencyFilter] = useState<'today' | 'weekly' | 'monthly'>('monthly');

  const [caloryTracking, setCaloryTracking] = useState([
    { day: 'Mon', status: 'green' },
    { day: 'Tus', status: 'orange' },
    { day: 'Wed', status: 'red' },
    { day: 'Thur', status: 'empty' },
    { day: 'Fri', status: 'empty' },
    { day: 'Sat', status: 'empty' },
    { day: 'Sun', status: 'empty' },
  ]);

  const handleUpdateMedicine = (id: string, status: string) => {
    setMedicines(prev => prev.map(m => m.id === id ? { ...m, status, isUpcoming: false } : m));
  };

  const handleShareQR = () => {
    if (!reports || reports.length === 0) {
      Alert.alert('No Documents Found', 'Please upload at least one medical document before sharing.');
      return;
    }
    Alert.alert('Share Documents', 'Do you want to share all your medical documents?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Share All', style: 'default', onPress: shareAllDocuments }
    ]);
  };

  const shareAllDocuments = async () => {
    if (!reports || reports.length === 0) {
      Alert.alert('No Documents', 'There are no documents to share.');
      return;
    }

    setShareLoading(true);
    try {
      const formData = new FormData();
      reports.forEach((report) => {
        formData.append('files', {
          uri: report.uri,
          name: report.fileName,
          type: report.mimeType || 'application/pdf',
        } as any);
      });

      const response = await fetch('http://localhost:3000/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();

      const url = data.url || data.shareUrl || `http://localhost:3000/share/${data.id || data.shareId}`;
      setShareUrl(url);
      setQrModalVisible(true);
    } catch (e) {
      console.error('Share error:', e);
      Alert.alert('Error', 'Failed to generate a share link.');
    } finally {
      setShareLoading(false);
    }
  };

  const handleCaloryDayClick = (dayStr: string, status: string) => {
    if (status === 'empty') {
      Alert.alert(dayStr, 'No meals tracked yet today.');
    } else {
      Alert.alert(`${dayStr} Breakdown`, 'Calories: 2,100 kcal\nProteins: 120g\nCarbs: 200g\nSugars: 50g (High)\n\nAI Tip: Cut down on sugar to improve consistency.');
    }
  };

  const performImageAnalysis = async (type: 'food' | 'prescription') => {
    Alert.alert(
      `Upload ${type === 'food' ? 'Food Image' : 'Prescription'}`,
      'Choose image source',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Camera',
          onPress: async () => {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) { alert('Camera permission required.'); return; }
            launchPicker(ImagePicker.launchCameraAsync, type);
          }
        },
        {
          text: 'Gallery',
          onPress: async () => {
            const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permission.granted) { alert('Gallery permission required.'); return; }
            launchPicker(ImagePicker.launchImageLibraryAsync, type);
          }
        }
      ]
    );
  };

  const launchPicker = async (launcher: any, type: 'food' | 'prescription') => {
    try {
      const result = await launcher({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      const uri = result.assets[0].uri;
      uploadAndAnalyze(uri, type);
    } catch (e) {
      alert('Error selecting image');
      console.error(e);
    }
  };

  const uploadAndAnalyze = async (uri: string, type: 'food' | 'prescription') => {
    if (type === 'prescription') {
      await uploadPrescription(uri);
      return;
    }

    // ── FOOD analysis (unchanged) ──
    setAnalysisLoading('food');
    try {
      const filename = uri.split('/').pop() || 'image.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const fileType = match ? `image/${match[1]}` : `image`;

      const fetchFormData = new FormData();
      fetchFormData.append('file', { uri, name: filename, type: fileType } as any);

      const response = await fetch('https://image-analysis-4l6m.onrender.com/analysis', {
        method: 'POST',
        body: fetchFormData,
      });

      if (!response.ok) throw new Error(`Server returned ${response.status}`);

      const responseData = await response.json();
      const rawText = responseData?.data || responseData?.analysis || responseData?.result || responseData?.text || JSON.stringify(responseData);

      const formatFoodAnalysis = (text: string): string => {
        try {
          const parsed = typeof text === 'string' ? JSON.parse(text) : text;
          const lines: string[] = [];
          if (parsed['Food Items'] && Array.isArray(parsed['Food Items'])) {
            lines.push('🍽️  Food Items Detected:\n');
            parsed['Food Items'].forEach((item: any, i: number) => {
              lines.push(`${i + 1}. ${item.Name || item.name}`);
              if (item.Quantity || item.quantity) lines.push(`   Quantity: ${item.Quantity || item.quantity}`);
              if (item.Calories || item.calories) lines.push(`   Calories: ${item.Calories || item.calories}`);
              lines.push('');
            });
          }
          if (parsed['Total Calories'] || parsed.totalCalories) {
            lines.push(`🔥 Total Calories: ${parsed['Total Calories'] || parsed.totalCalories}`);
          }
          ['Proteins', 'Carbs', 'Fats', 'Sugars', 'Fiber'].forEach(key => {
            if (parsed[key] !== undefined) lines.push(`• ${key}: ${parsed[key]}`);
          });
          if (lines.length === 0) {
            Object.entries(parsed).forEach(([k, v]) => {
              if (typeof v !== 'object') lines.push(`• ${k}: ${v}`);
            });
          }
          return lines.join('\n').trim() || text;
        } catch {
          return typeof text === 'string' ? text : JSON.stringify(text);
        }
      };

      const safeMessage = formatFoodAnalysis(typeof rawText === 'string' ? rawText : JSON.stringify(rawText));
      Alert.alert('AI Nutritional Analysis', safeMessage);
    } catch (err: any) {
      console.error('Food Analysis Error:', err.message);
      Alert.alert('Analysis Failed', err.message || 'Could not reach the AI analysis server.');
    } finally {
      setAnalysisLoading(null);
    }
  };

  /** Upload prescription image to the new API and update Treatment Pipeline */
  const uploadPrescription = async (uri: string) => {
    setAnalysisLoading('prescription');
    try {
      const filename = uri.split('/').pop() || 'prescription.jpg';
      const match = /\.(\w+)$/.exec(filename);
      const fileType = match ? `image/${match[1]}` : 'image/jpeg';

      const formData = new FormData();
      formData.append('file', { uri, name: filename, type: fileType } as any);

      const { data } = await axios.post(
        'https://data-extraction-from-prescription-genai.onrender.com/analysis',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120000 }
      );

      // The API returns an object like:
      // { "Morning (08:00 AM): MedName": "Dosage - Before/After Food", ... }
      const newMedList: typeof medicines = [];
      let idx = 0;

      for (const [key, value] of Object.entries(data)) {
        // key example: "Morning (08:00 AM): Amoxicillin 500mg"
        // value example: "1 tablet - After Food"
        const timeMatch = key.match(/\(([^)]+)\)/);          // extract "08:00 AM"
        const nameMatch = key.match(/:\s*(.+)$/);            // extract medicine name after colon
        const time = timeMatch ? timeMatch[1] : '08:00 AM';
        const name = nameMatch ? nameMatch[1].trim() : key;
        const note  = typeof value === 'string' ? value : '';

        newMedList.push({
          id: `rx-${Date.now()}-${idx++}`,
          time: `${time}${note ? ' - ' + note : ''}`,
          name,
          status: 'pending',
          isUpcoming: true,
        });
      }

      if (newMedList.length === 0) {
        Alert.alert('No Medicines Found', 'The prescription could not be parsed. Please try a clearer image.');
        return;
      }

      setMedicines(newMedList);
      Alert.alert('✅ Prescription Analysed', `Found ${newMedList.length} medicine${newMedList.length > 1 ? 's' : ''}. Your Treatment Pipeline has been updated!`);
    } catch (err: any) {
      console.error('Prescription API Error:', err.response?.data || err.message);
      const msg = err.response?.data?.error || err.response?.data?.message || err.message || 'Could not reach the prescription analysis server.';
      Alert.alert('Analysis Failed', typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setAnalysisLoading(null);
    }
  };

  const handleFoodUpload = () => performImageAnalysis('food');
  const handleUploadPrescription = () => performImageAnalysis('prescription');

  const handleBloodRequest = () => {
    Alert.alert('Searching Donors...', 'Found 3 matching donors in your region. Would you like to share your contact details with them?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Yes, Share Contact', style: 'default', onPress: () => Alert.alert('Shared', 'Donors have been notified and will contact you shortly.') }
    ]);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'green':
      case 'taken': return '#34d399';
      case 'red':
      case 'skipped': return '#ef4444';
      case 'orange':
      case 'remind_later': return '#f59e0b';
      default: return 'transparent';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerGreeting}>Good morning 👋</Text>
            <Text style={styles.headerTitle}>ArrogyaConnect</Text>
          </View>
          <View style={styles.logoContainer}>
            <Image
              source={require('@/assets/images/logo.png')}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </View>

        {/* QUICK LINKS SECTION */}
        <View style={styles.quickLinksRow}>
          <TouchableOpacity style={styles.squareCard} onPress={handleUploadReport} disabled={uploadLoading}>
            <View style={styles.iconBox}>
              {uploadLoading
                ? <ActivityIndicator size="large" color={TEAL} />
                : <Ionicons name="document-text" size={36} color={TEAL} />
              }
            </View>
            <Text style={styles.cardText}>{uploadLoading ? 'Processing...' : 'Upload'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.squareCard} onPress={handleShareQR} disabled={shareLoading}>
            <View style={styles.iconBox}>
              {shareLoading ? (
                <ActivityIndicator size="large" color={TEAL} />
              ) : (
                <Ionicons name="qr-code" size={36} color={TEAL} />
              )}
            </View>
            <Text style={styles.cardText}>{shareLoading ? 'Generating...' : 'Share QR'}</Text>
          </TouchableOpacity>
        </View>

        {/* VIEW DOCUMENTS BUTTON */}
        <TouchableOpacity style={styles.primaryButton} onPress={() => router.push('/(tabs)/documents')}>
          <Text style={styles.primaryButtonText}>View Documents</Text>
        </TouchableOpacity>

        {/* TODAY'S TREATMENT PIPELINE */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitleBold}>Today's Treatment Pipeline</Text>

          {medicines.map((med) => (
            <View key={med.id} style={styles.medItemContainer}>
              <View style={styles.medItemHeader}>
                <View style={styles.medTextContainer}>
                  <Text style={styles.medTime}>{med.time}</Text>
                  <Text style={styles.medNameLight}>{med.name}</Text>
                </View>
                {!med.isUpcoming ? (
                  <View style={[styles.statusCircle, { backgroundColor: getStatusColor(med.status), borderColor: getStatusColor(med.status) }]} />
                ) : (
                  <Text style={styles.upcomingBadge}>Upcoming</Text>
                )}
              </View>

              {med.isUpcoming && (
                <View style={styles.actionRow}>
                  <TouchableOpacity onPress={() => handleUpdateMedicine(med.id, 'taken')}>
                    <Text style={[styles.actionBtn, { color: '#34d399' }]}>Taken</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleUpdateMedicine(med.id, 'skipped')}>
                    <Text style={[styles.actionBtn, { color: '#ef4444' }]}>Skip</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleUpdateMedicine(med.id, 'remind_later')}>
                    <Text style={[styles.actionBtn, { color: '#f59e0b' }]}>Remind later</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          ))}
        </View>

        {/* UPLOAD RECENT PRESCRIPTION BUTTON */}
        <TouchableOpacity style={styles.outlineButtonCentered} onPress={handleUploadPrescription} disabled={analysisLoading === 'prescription'}>
          {analysisLoading === 'prescription' ? (
            <ActivityIndicator color={TEAL} />
          ) : (
            <Text style={styles.outlineButtonText}>Upload Recent Prescription</Text>
          )}
        </TouchableOpacity>

        {/* STATUS OF YOUR CONSISTENCY */}
        <View style={styles.sectionCard}>
          <View style={styles.consistencyHeader}>
            <View style={styles.radioGroup}>
              {(['today', 'weekly', 'monthly'] as const).map((filter) => (
                <TouchableOpacity 
                  key={filter} 
                  style={styles.radioRow} 
                  onPress={() => setConsistencyFilter(filter)}
                >
                  <View style={[styles.radioCircle, consistencyFilter === filter && styles.radioCircleActive]} />
                  <Text style={[styles.radioLabel, consistencyFilter === filter && styles.radioLabelActive]}>
                    {filter.charAt(0).toUpperCase() + filter.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.pieChartContainer}>
              {/* Dynamic Pie Chart Mock calculation based on medicines */}
              {(() => {
                const total = medicines.filter(m => !m.isUpcoming && m.status !== 'remind_later').length;
                const taken = medicines.filter(m => m.status === 'taken').length;
                const score = total === 0 ? 0 : Math.round((taken / total) * 100);
                
                return (
                  <View style={[styles.dynamicPieChart, { borderColor: score >= 80 ? TEAL_LIGHT : (score >= 50 ? ORANGE : '#ef4444') }]}>
                    <Text style={[styles.dynamicPieText, { color: score >= 80 ? TEAL : (score >= 50 ? ORANGE : '#ef4444') }]}>{score}%</Text>
                  </View>
                );
              })()}
            </View>
          </View>
          <Text style={styles.consistencyTitle}>Status of your consistency</Text>
          <Text style={styles.consistencyFeedback}>
            {(() => {
                const total = medicines.filter(m => !m.isUpcoming && m.status !== 'remind_later').length;
                const taken = medicines.filter(m => m.status === 'taken').length;
                const score = total === 0 ? 0 : Math.round((taken / total) * 100);
                
                if (consistencyFilter === 'today') {
                  if (total === 0) return "No medicines scheduled or logged yet today.";
                  if (score === 100) return "Perfect! You've taken all your medicines today.";
                  if (score >= 50) return `You missed some doses today (${score}% taken). Try to stick to the schedule for better results.`;
                  return `Poor consistency today (${score}% taken). Please set reminders and take your medication on time!`;
                } else {
                  return "Solid progress - you're taking 85% of your dosage on time. Keep it up!";
                }
            })()}
          </Text>
        </View>

        {/* CALORIE TRACKER */}
        <Text style={styles.trackerTitle}>Calory Tracker</Text>
        <View style={styles.trackerCard}>
          <View style={styles.timelineLine} />
          <View style={styles.timelineRow}>
            {caloryTracking.map((day, index) => (
              <View key={index} style={styles.timelineNode}>
                <TouchableOpacity
                  style={[styles.timelineCircle, { backgroundColor: getStatusColor(day.status) }]}
                  onPress={() => handleCaloryDayClick(day.day, day.status)}
                />
                <Text style={styles.timelineText}>{day.day}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* UPLOAD FOOD IMAGE */}
        {/* UPLOAD FOOD IMAGE */}
        <TouchableOpacity style={styles.outlineButtonCentered} onPress={handleFoodUpload} disabled={analysisLoading === 'food'}>
          {analysisLoading === 'food' ? (
            <ActivityIndicator color={TEAL} />
          ) : (
            <Text style={styles.outlineButtonText}>Upload Food Image</Text>
          )}
        </TouchableOpacity>

        {/* BOTTOM SECTION (Blood / Prescription) */}
        <View style={styles.bottomRow}>
          <View style={styles.bottomCol}>
            <Text style={styles.bottomTitle}>Blood needed</Text>
            <TouchableOpacity style={styles.actionBlock} onPress={handleBloodRequest}>
              <Text style={styles.actionBlockText}>Request for Blood</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.bottomCol}>
            <Text style={styles.bottomTitle}>Prescription Analysis</Text>
            <TouchableOpacity style={styles.actionBlock} onPress={handleUploadPrescription} disabled={analysisLoading === 'prescription'}>
              {analysisLoading === 'prescription' ? (
                <ActivityIndicator color="#1a1a1a" />
              ) : (
                <Text style={styles.actionBlockText}>Upload to analyze</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* SHARING MODAL */}
      <Modal visible={qrModalVisible} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Scan to view reports</Text>
            {shareUrl ? (
              <View style={styles.qrWrapper}>
                <QRCode value={shareUrl} size={200} />
              </View>
            ) : null}
            <Text style={styles.modalSubtitle}>Link expires in 24 hours</Text>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setQrModalVisible(false)}>
              <Text style={styles.modalCloseText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
    marginTop: 8,
  },
  headerGreeting: {
    color: '#888',
    fontSize: 14,
    marginBottom: 2,
  },
  headerTitle: {
    color: TEAL,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  logoContainer: {
    width: 56,
    height: 56,
    backgroundColor: '#ffffff',
    borderRadius: 28,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  quickLinksRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  squareCard: {
    alignItems: 'center',
  },
  iconBox: {
    width: 100,
    height: 100,
    borderWidth: 1.5,
    borderColor: CARD_BORDER,
    backgroundColor: CARD,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardText: {
    color: TEAL,
    fontSize: 15,
    fontWeight: '600',
  },
  primaryButton: {
    backgroundColor: TEAL,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
  },
  sectionCard: {
    borderWidth: 1.5,
    borderColor: CARD_BORDER,
    backgroundColor: CARD,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitleBold: {
    color: TEAL,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 18,
  },
  medItemContainer: {
    marginBottom: 16,
  },
  medItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  medTextContainer: {
    flex: 1,
    paddingRight: 8,
  },
  medTime: {
    color: '#333',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
  },
  medNameLight: {
    color: '#88a39e',
    fontSize: 11,
    fontWeight: '500',
  },
  statusCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: CARD_BORDER,
  },
  upcomingBadge: {
    color: TEAL,
    fontSize: 11,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionBtn: {
    fontSize: 12,
    fontWeight: '700',
  },
  consistencyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  radioGroup: {
    flex: 1,
  },
  radioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioCircle: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#aaa',
    marginRight: 6,
  },
  radioCircleActive: {
    borderColor: TEAL,
    backgroundColor: TEAL,
    borderWidth: 4,
  },
  radioLabel: {
    fontSize: 13,
    color: '#666',
  },
  radioLabelActive: {
    color: TEAL,
    fontWeight: '700',
  },
  consistencyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: TEAL,
    marginBottom: 6,
    lineHeight: 22,
  },
  consistencyFeedback: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  pieChartContainer: {
    paddingLeft: 16,
  },
  dynamicPieChart: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  dynamicPieText: {
    fontSize: 16,
    fontWeight: '800',
  },
  trackerTitle: {
    color: TEAL,
    fontSize: 15,
    textAlign: 'center',
    fontWeight: '700',
    marginBottom: 10,
  },
  trackerCard: {
    borderWidth: 1.5,
    borderColor: CARD_BORDER,
    backgroundColor: CARD,
    borderRadius: 16,
    paddingVertical: 22,
    paddingHorizontal: 16,
    marginBottom: 20,
    position: 'relative',
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  timelineLine: {
    position: 'absolute',
    top: 32,
    left: 40,
    right: 40,
    height: 2,
    backgroundColor: CARD_BORDER,
  },
  timelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timelineNode: {
    alignItems: 'center',
    width: 38,
  },
  timelineCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: CARD_BORDER,
    backgroundColor: BG,
    marginBottom: 8,
    zIndex: 1,
  },
  timelineText: {
    color: '#666',
    fontSize: 12,
    fontWeight: '500',
  },
  outlineButtonCentered: {
    borderWidth: 1.5,
    borderColor: TEAL,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    alignSelf: 'stretch',
    marginBottom: 28,
  },
  outlineButtonText: {
    color: TEAL,
    fontSize: 15,
    fontWeight: '700',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  bottomCol: {
    flex: 1,
    alignItems: 'center',
  },
  bottomTitle: {
    color: '#333',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
  },
  actionBlock: {
    borderWidth: 1.5,
    borderColor: ORANGE,
    backgroundColor: '#fff7f3',
    borderRadius: 14,
    width: '100%',
    paddingVertical: 18,
    alignItems: 'center',
    shadowColor: ORANGE,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  actionBlockText: {
    color: ORANGE,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalOverlay: { 
    flex: 1, 
    backgroundColor: 'rgba(0,0,0,0.5)', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  modalContent: { 
    width: '80%', 
    backgroundColor: '#fff', 
    borderRadius: 20, 
    padding: 24, 
    alignItems: 'center' 
  },
  modalTitle: { 
    fontSize: 20, 
    fontWeight: '700', 
    color: TEAL, 
    marginBottom: 20 
  },
  qrWrapper: { 
    padding: 16, 
    backgroundColor: '#fff', 
    borderRadius: 12, 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 }, 
    shadowOpacity: 0.1, 
    shadowRadius: 8, 
    elevation: 4, 
    marginBottom: 20 
  },
  modalSubtitle: { 
    fontSize: 13, 
    color: '#666', 
    marginBottom: 24 
  },
  modalCloseBtn: { 
    backgroundColor: TEAL, 
    paddingVertical: 12, 
    paddingHorizontal: 32, 
    borderRadius: 10 
  },
  modalCloseText: { 
    color: '#fff', 
    fontSize: 16, 
    fontWeight: '600' 
  },
});

