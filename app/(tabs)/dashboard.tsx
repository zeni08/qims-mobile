import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity } from 'react-native';

const API_URL = 'http://192.168.254.113:8080'; // <-- PASTIKAN INI IP ANDA

// Definisikan tipe data untuk satu item inspeksi
type Inspection = {
  id: number;
  po_number: string;
  status: string;
};

export default function DashboardScreen() {
  // ... (kode useEffect dan fetchInspections tetap sama) ...
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInspections();
  }, []);

  const fetchInspections = async () => {
    try {
      const response = await fetch(`${API_URL}/api/v1/inspections/iqc`);
      const data = await response.json();
      setInspections(data || []);
    } catch (error) {
      console.error("Gagal mengambil data inspeksi:", error);
    } finally {
      setLoading(false);
    }
  };

  // 2. Perbarui fungsi renderItem
const renderItem = ({ item }: { item: Inspection }) => (
    <Link
      href={{
        pathname: "/inspections/[id]",
        params: { id: item.id.toString() },
      }}
      asChild
    >
      <TouchableOpacity style={styles.itemContainer}>
        <Text style={styles.itemPoNumber}>{item.po_number}</Text>
        <Text style={styles.itemStatus}>{item.status}</Text>
      </TouchableOpacity>
    </Link>
  );

  return (
    // ... (bagian return JSX tetap sama) ...
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Daftar Inspeksi IQC</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#6200ee" />
      ) : (
        <FlatList
          data={inspections}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

// ... (bagian styles tetap sama) ...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    padding: 20,
    textAlign: 'center',
    backgroundColor: '#fff',
  },
  list: {
    paddingHorizontal: 10,
  },
  itemContainer: {
    backgroundColor: '#fff',
    padding: 20,
    marginVertical: 8,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  itemPoNumber: {
    fontSize: 16,
    fontWeight: '500',
  },
  itemStatus: {
    fontSize: 14,
    color: '#ffa000',
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});
