import { Link } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, TouchableOpacity } from 'react-native';

// PASTIKAN INI ADALAH ALAMAT IP KOMPUTER ANDA
const API_URL = 'http://192.168.254.113:8080'; 

// Definisikan tipe data untuk satu item inspeksi IPQC
type IpqcInspection = {
  id: number;
  production_line_id: number;
  part_id: number;
  status: string;
};

export default function IpqcScreen() {
  const [inspections, setInspections] = useState<IpqcInspection[]>([]);
  const [loading, setLoading] = useState(true);

  // useEffect akan berjalan otomatis saat komponen pertama kali dimuat
  useEffect(() => {
    fetchInspections();
  }, []);

  const fetchInspections = async () => {
    try {
      // Memanggil endpoint untuk IPQC
      const response = await fetch(`${API_URL}/api/v1/inspections/ipqc`);
      const data = await response.json();
      setInspections(data || []); // Pastikan data adalah array
    } catch (error) {
      console.error("Gagal mengambil data inspeksi IPQC:", error);
    } finally {
      setLoading(false); // Hentikan loading, baik sukses maupun gagal
    }
  };

  // Komponen untuk merender satu item dalam daftar, sekarang dengan Link
  const renderItem = ({ item }: { item: IpqcInspection }) => (
    <Link
      href={{
        pathname: "/ipqc-inspections/[id]",
        params: { id: item.id },
      }}
      asChild
    >
      <TouchableOpacity style={styles.itemContainer}>
        <Text style={styles.itemText}>Inspeksi ID: {item.id}</Text>
        <Text style={styles.itemText}>Part ID: {item.part_id}</Text>
        <Text style={styles.itemStatus}>{item.status}</Text>
      </TouchableOpacity>
    </Link>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Daftar Inspeksi IPQC</Text>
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
    elevation: 2, // Shadow untuk Android
  },
  itemText: {
    fontSize: 16,
    fontWeight: '500',
  },
  itemStatus: {
    fontSize: 14,
    color: '#1e88e5', // Warna biru untuk status 'in-progress'
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});