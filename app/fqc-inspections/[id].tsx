import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Button, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

const API_URL = 'http://192.168.254.113:8080'; // <-- PASTIKAN INI IP ANDA

// --- Tipe Data ---
type ChecklistItem = {
  id: number;
  criteria_name: string;
  nominal_value: number;
  upper_tolerance: number;
  lower_tolerance: number;
  unit: string;
};
type InspectionDetail = {
  inspection_details: { id: number; po_number: string; part_id: number; };
  checklist: ChecklistItem[];
};
type ResultsState = { [key: number]: string };

// --- Komponen Utama ---
export default function InspectionDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [detail, setDetail] = useState<InspectionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<ResultsState>({});
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (id) fetchInspectionDetail();
  }, [id]);

  const fetchInspectionDetail = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/v1/inspections/iqc/${id}`);
      const data = await response.json();
      setDetail(data);
    } catch (error) {
      console.error("Gagal mengambil detail inspeksi:", error);
      Alert.alert("Error", "Gagal mengambil detail inspeksi.");
    } finally {
      setLoading(false);
    }
  };

  const handleResultChange = (criteriaId: number, value: string) => {
    setResults(prev => ({ ...prev, [criteriaId]: value }));
  };

  const handleSubmit = async () => {
    if (!detail) return;
    const submissionData = detail.checklist.map(item => {
      const measuredValueStr = results[item.id] || "";
      const measuredValue = parseFloat(measuredValueStr);
      let status = 'pass';
      if (item.unit !== 'visual' && !isNaN(measuredValue)) {
        const lowerBound = item.nominal_value - item.lower_tolerance;
        const upperBound = item.nominal_value + item.upper_tolerance;
        if (measuredValue < lowerBound || measuredValue > upperBound) {
          status = 'fail';
        }
      }
      return { criteria_id: item.id, measured_value: measuredValueStr, result_status: status };
    });

    try {
      const response = await fetch(`${API_URL}/api/v1/inspections/iqc/${id}/results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData),
      });
      if (response.ok) {
        Alert.alert("Sukses", "Hasil inspeksi berhasil disimpan.");
        router.back();
      } else {
        Alert.alert("Error", "Gagal menyimpan hasil.");
      }
    } catch (error) {
      Alert.alert("Error Jaringan", "Tidak dapat terhubung ke server.");
    }
  };

  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Izin dibutuhkan", "Anda perlu memberikan izin akses galeri.");
      return;
    }
    const pickerResult = await ImagePicker.launchImageLibraryAsync({ allowsEditing: true, aspect: [4, 3], quality: 0.5 });
    if (pickerResult.canceled === true) return;
    uploadImage(pickerResult.assets[0].uri);
  };

  const uploadImage = async (uri: string) => {
    setIsUploading(true);
    const formData = new FormData();
    const uriParts = uri.split('/');
    const fileName = uriParts[uriParts.length - 1];
    formData.append('attachment', { uri: uri, name: fileName, type: 'image/jpeg' } as any);
    formData.append('description', 'Foto bukti inspeksi dari mobile');
    try {
      const response = await fetch(`${API_URL}/api/v1/inspections/iqc/${id}/attachments`, {
        method: 'POST',
        body: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (response.ok) {
        Alert.alert("Sukses", "Foto berhasil diunggah.");
      } else {
        const errText = await response.text();
        Alert.alert("Error", `Gagal mengunggah foto: ${errText}`);
      }
    } catch (error) {
      console.error(error);
      Alert.alert("Error Jaringan", "Gagal terhubung ke server.");
    } finally {
      setIsUploading(false);
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#6200ee" style={styles.container} />;
  if (!detail) return <View style={styles.container}><Text>Data inspeksi tidak ditemukan.</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Detail Inspeksi #{detail.inspection_details.id}</Text>
      <Text style={styles.subHeader}>PO: {detail.inspection_details.po_number}</Text>
      <Text style={styles.checklistTitle}>Checklist Pemeriksaan</Text>
      {detail.checklist.map((item) => (
        <View key={item.id} style={styles.checklistItem}>
          <View>
            <Text style={styles.criteriaName}>{item.criteria_name}</Text>
            {item.unit !== 'visual' && <Text style={styles.spec}>Spek: {item.nominal_value} ± {item.upper_tolerance} {item.unit}</Text>}
          </View>
          <TextInput
            style={styles.input}
            placeholder={item.unit === 'visual' ? 'OK/NG' : '...'}
            keyboardType={item.unit === 'visual' ? 'default' : 'numeric'}
            onChangeText={(text) => handleResultChange(item.id, text)}
            value={results[item.id] || ''}
          />
        </View>
      ))}
      <View style={styles.uploadContainer}>
        <Button title={isUploading ? "Mengunggah..." : "Unggah Foto Bukti"} onPress={handlePickImage} disabled={isUploading} />
        {isUploading && <ActivityIndicator style={{ marginTop: 10 }} />}
      </View>
      <View style={styles.buttonContainer}>
        <Button title="Submit Hasil Inspeksi" onPress={handleSubmit} color="#6200ee"/>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  header: { fontSize: 24, fontWeight: 'bold', paddingHorizontal: 20, paddingTop: 20, textAlign: 'center' },
  subHeader: { fontSize: 18, color: '#666', paddingHorizontal: 20, marginBottom: 20, textAlign: 'center' },
  checklistTitle: { fontSize: 20, fontWeight: 'bold', paddingHorizontal: 20, marginTop: 10, marginBottom: 10, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 20 },
  checklistItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#eee' },
  criteriaName: { fontSize: 16, fontWeight: '500' },
  spec: { fontSize: 12, color: 'gray', paddingTop: 4 },
  input: { height: 40, width: 100, borderColor: 'gray', borderWidth: 1, borderRadius: 5, paddingHorizontal: 10, textAlign: 'right' },
  uploadContainer: { marginHorizontal: 20, marginTop: 20, paddingTop: 20, borderTopWidth: 1, borderTopColor: '#eee' },
  buttonContainer: { marginHorizontal: 20, marginTop: 20, marginBottom: 40 },
});