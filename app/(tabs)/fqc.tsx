import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity } from 'react-native';

// PASTIKAN INI ADALAH ALAMAT IP KOMPUTER ANDA
const API_URL = 'http://192.168.254.113:8080'; 

// Definisikan tipe data untuk satu item inspeksi FQC
type FqcInspection = {
  id: number;
  batch_number: string;
  part_id: number;
  status: string;
};

export default function FqcScreen() {
  const [inspections, setInspections] = useState<FqcInspection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInspections();
  }, []);

  const fetchInspections = async () => {
    try {
      // Memanggil endpoint untuk FQC
      const response = await fetch(`${API_URL}/api/v1/inspections/fqc`);
      const data = await response.json();
      setInspections(data || []);
    } catch (error) {
      console.error("Gagal mengambil data inspeksi FQC:", error);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }: { item: FqcInspection }) => (
    <Link
      href={{
        pathname: "/fqc-inspections/[id]",
        params: { id: item.id },
      }}
      asChild
    >
      <TouchableOpacity style={styles.itemContainer}>
        <Text style={styles.itemText}>Batch: {item.batch_number}</Text>
        <Text style={styles.itemText}>Part ID: {item.part_id}</Text>
        <Text style={styles.itemStatus}>{item.status}</Text>
      </TouchableOpacity>
    </Link>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Daftar Inspeksi FQC</Text>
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
  itemText: {
    fontSize: 16,
    fontWeight: '500',
  },
  itemStatus: {
    fontSize: 14,
    color: '#f57c00', // Warna oranye untuk status 'pending' FQC
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});