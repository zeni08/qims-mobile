import { useRouter } from 'expo-router'; // 1. Impor useRouter
import React, { useState } from 'react';
import { Alert, Button, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native';

const API_URL = 'http://192.168.254.113:8080'; // <-- PASTIKAN INI IP ANDA

export default function LoginScreen() {
  const router = useRouter(); // 2. Siapkan hook router
  const [username, setUsername] = useState('inspector01');
  const [password, setPassword] = useState('123456');

  const handleLogin = async () => {
    // ... (logika fetch tetap sama persis) ...
    try {
      const response = await fetch(`${API_URL}/api/v1/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: username,
          password: password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        // 3. JIKA SUKSES: Pindah halaman, bukan lagi alert
        router.replace('/dashboard'); 
      } else {
        Alert.alert('Login Gagal', data.message || 'Username atau password salah.');
      }
    } catch (error) {
      console.error(error);
      Alert.alert('Error Jaringan', 'Tidak dapat terhubung ke server.');
    }
  };

  return (
    // ... (bagian return JSX tetap sama persis) ...
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>QIMS Login</Text>
        <TextInput
          style={styles.input}
          placeholder="Username"
          value={username}
          onChangeText={setUsername}
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          secureTextEntry={true}
          value={password}
          onChangeText={setPassword}
        />
        <Button
          title="Login"
          onPress={handleLogin}
          color="#6200ee"
        />
      </View>
    </SafeAreaView>
  );
}

// ... (bagian styles tetap sama persis) ...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '80%',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  input: {
    height: 50,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 15,
    paddingHorizontal: 15,
    fontSize: 16,
    backgroundColor: '#fff',
  },
});