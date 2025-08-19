import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, View } from 'react-native';

const API_URL = 'http://192.168.254.113:8080'; // <-- PASTIKAN INI IP ANDA

// Tipe data baru untuk menampung response lengkap
type FqcChecklistItem = {
  id: number;
  criteria_name: string;
};
type FqcDetail = {
  inspection_details: {
    id: number;
    batch_number: string;
    part_id: number;
  };
  checklist: FqcChecklistItem[];
};

export default function FqcDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  
  const [detail, setDetail] = useState<FqcDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    if (id) fetchFqcDetail();
  }, [id]);

  const fetchFqcDetail = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/inspections/fqc/${id}`);
      const data = await response.json();
      setDetail(data);
    } catch (error) {
      Alert.alert("Error", "Gagal mengambil detail FQC.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (status: 'passed' | 'failed') => {
    setIsUpdating(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/inspections/fqc/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: status, notes: `Status diubah menjadi ${status} via mobile` }),
      });
      if (response.ok) {
        Alert.alert("Sukses", `Inspeksi ditandai sebagai ${status}.`);
        router.back(); // Kembali ke daftar FQC
      } else {
        Alert.alert("Error", "Gagal memperbarui status.");
      }
    } catch (error) {
      Alert.alert("Error Jaringan", "Tidak dapat terhubung ke server.");
    } finally {
      setIsUpdating(false);
    }
  };
  
  if (loading) {
    return <ActivityIndicator size="large" color="#6200ee" style={styles.container} />;
  }

  if (!detail) {
    return <View style={styles.container}><Text>Data inspeksi tidak ditemukan.</Text></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Final Inspection #{detail.inspection_details.id}</Text>
      <Text style={styles.subHeader}>Batch: {detail.inspection_details.batch_number}</Text>
      
      <View style={styles.checklistContainer}>
        <Text style={styles.checklistTitle}>Final Checklist</Text>
        {detail.checklist.map((item) => (
          <View key={item.id} style={styles.checklistItem}>
            <Text style={styles.criteriaName}>- {item.criteria_name}</Text>
          </View>
        ))}
      </View>
      
      <View style={styles.buttonContainer}>
        <Button title={isUpdating ? "Menyimpan..." : "Lulus (Passed)"} onPress={() => handleUpdateStatus('passed')} color="#4caf50" disabled={isUpdating} />
        <View style={{ marginVertical: 10 }} />
        <Button title={isUpdating ? "Menyimpan..." : "Gagal (Failed)"} onPress={() => handleUpdateStatus('failed')} color="#f44336" disabled={isUpdating} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  header: { fontSize: 24, fontWeight: 'bold', paddingHorizontal: 20, paddingTop: 20, textAlign: 'center' },
  subHeader: { fontSize: 18, color: '#666', paddingHorizontal: 20, marginBottom: 20, textAlign: 'center' },
  checklistContainer: {
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    elevation: 2,
  },
  checklistTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  checklistItem: { paddingVertical: 8 },
  criteriaName: { fontSize: 16 },
  buttonContainer: { margin: 20, marginTop: 40 },
});