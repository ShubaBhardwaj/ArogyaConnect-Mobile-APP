import React, { useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, TouchableOpacity, Alert, StatusBar, Linking } from 'react-native';
import { useReports, MedicalReport } from '../../context/ReportsContext';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const TEAL = '#1a7f72';
const ORANGE = '#f4783a';
const BG = '#f0faf9';
const CARD_BORDER = '#d0ede9';

function formatBytes(bytes: number) {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith('image/')) return 'image-outline';
  if (mimeType === 'application/pdf') return 'document-text-outline';
  return 'document-outline';
}

export default function DocumentsScreen() {
  const { reports, deleteReport, loadReports } = useReports();
  const router = useRouter();

  useEffect(() => {
    loadReports();
  }, []);

  const handleViewReport = (report: MedicalReport) => {
    Alert.alert(
      report.name,
      `📂 File: ${report.fileName}\n📅 Uploaded: ${formatDate(report.uploadedAt)}\n📁 Size: ${formatBytes(report.size)}\n\n📋 AI Summary:\n${report.summary}`,
      [
        { text: 'Close' },
        {
          text: 'Open File',
          onPress: () => Linking.openURL(report.uri).catch(() =>
            Alert.alert('Cannot Open', 'This file cannot be previewed directly on device.')
          ),
        },
      ]
    );
  };

  const handleDeleteReport = (report: MedicalReport) => {
    Alert.alert('Delete Report', `Are you sure you want to delete "${report.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => await deleteReport(report.id),
      },
    ]);
  };

  const renderItem = ({ item }: { item: MedicalReport }) => (
    <TouchableOpacity style={styles.card} onPress={() => handleViewReport(item)} activeOpacity={0.75}>
      <View style={styles.cardLeft}>
        <View style={styles.iconCircle}>
          <Ionicons name={getFileIcon(item.mimeType)} size={28} color={TEAL} />
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.cardFile} numberOfLines={1}>📂 {item.fileName}</Text>
        <View style={styles.cardMeta}>
          <Text style={styles.cardDate}>📅 {formatDate(item.uploadedAt)}</Text>
          <Text style={styles.cardSize}>{formatBytes(item.size)}</Text>
        </View>
        <Text style={styles.cardSummary} numberOfLines={2}>🤖 {item.summary}</Text>
      </View>
      <TouchableOpacity onPress={() => handleDeleteReport(item)} style={styles.deleteButton}>
        <Ionicons name="trash-outline" size={20} color="#ef4444" />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={TEAL} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#ffffff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Documents</Text>
        <View style={{ width: 40 }} />
      </View>

      {reports.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="folder-open-outline" size={80} color={TEAL} style={{ opacity: 0.4, marginBottom: 20 }} />
          <Text style={styles.emptyTitle}>No Documents Yet</Text>
          <Text style={styles.emptySubtitle}>Upload your medical reports from the Home screen to see them here.</Text>
        </View>
      ) : (
        <FlatList
          data={reports}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={styles.listHeader}>{reports.length} document{reports.length > 1 ? 's' : ''} uploaded</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BG },
  header: {
    backgroundColor: TEAL,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  backButton: {
    width: 40, height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center', alignItems: 'center',
  },
  headerTitle: { color: '#ffffff', fontSize: 20, fontWeight: '700' },
  list: { padding: 20 },
  listHeader: {
    color: '#888',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: CARD_BORDER,
    padding: 16,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    shadowColor: TEAL,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  cardLeft: { marginRight: 14 },
  iconCircle: {
    width: 52, height: 52,
    borderRadius: 26,
    backgroundColor: '#f0faf9',
    borderWidth: 1.5,
    borderColor: CARD_BORDER,
    justifyContent: 'center', alignItems: 'center',
  },
  cardBody: { flex: 1 },
  cardName: {
    color: '#1a1a1a', fontSize: 15, fontWeight: '700', marginBottom: 4,
  },
  cardFile: {
    color: '#888', fontSize: 12, marginBottom: 6,
  },
  cardMeta: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8,
  },
  cardDate: { color: '#aaa', fontSize: 12 },
  cardSize: { color: '#aaa', fontSize: 12 },
  cardSummary: {
    color: '#555', fontSize: 12, lineHeight: 18,
    backgroundColor: '#f8fffe',
    borderLeftWidth: 3, borderLeftColor: TEAL,
    paddingHorizontal: 8, paddingVertical: 6,
    borderRadius: 4,
  },
  deleteButton: {
    padding: 8, marginLeft: 4,
    justifyContent: 'flex-start',
  },
  emptyContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40,
  },
  emptyTitle: { color: TEAL, fontSize: 22, fontWeight: '700', marginBottom: 10 },
  emptySubtitle: { color: '#888', fontSize: 15, textAlign: 'center', lineHeight: 24 },
});
