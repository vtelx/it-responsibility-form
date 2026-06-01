import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert, Image } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase';
import Campo from '../components/Campo';
import Boton from '../components/Boton';
import { COLORS, SPACING, RADIUS } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Campos requeridos', 'Ingresa tu correo y contraseña.');
      return;
    }
    try {
      setLoading(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (e) {
      const msgs = {
        'auth/invalid-credential': 'Correo o contraseña incorrectos.',
        'auth/user-not-found': 'No existe una cuenta con ese correo.',
        'auth/wrong-password': 'Contraseña incorrecta.',
        'auth/too-many-requests': 'Demasiados intentos fallidos. Intenta más tarde.',
      };
      Alert.alert('Error al iniciar sesión', msgs[e.code] || e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logoArea}>
          <View style={styles.logoCircle}>
            <Ionicons name="hardware-chip-outline" size={52} color="#fff" />
          </View>
          <Text style={styles.appName}>TI Responsivas</Text>
          <Text style={styles.tagline}>Control digital de equipos electrónicos</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.titulo}>Iniciar sesión</Text>
          <Campo
            label="Correo electrónico"
            value={email}
            onChangeText={setEmail}
            placeholder="admin@empresa.com"
            keyboardType="email-address"
            autoCapitalize="none"
            required
          />
          <Campo
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            placeholder="••••••••"
            secureTextEntry
            required
          />
          <Boton title="Iniciar sesión" onPress={handleLogin} loading={loading} style={styles.boton} />
        </View>

        <Text style={styles.footer}>Sistema de Responsivas TI · v1.0</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.primary },
  container: { flexGrow: 1, padding: SPACING.lg, justifyContent: 'center' },
  logoArea: { alignItems: 'center', marginBottom: SPACING.xl },
  logoCircle: {
    width: 100, height: 100, borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.md,
  },
  appName: { fontSize: 28, fontWeight: '800', color: '#fff', marginBottom: 4 },
  tagline: { fontSize: 14, color: 'rgba(255,255,255,0.75)' },
  card: {
    backgroundColor: '#fff',
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  titulo: { fontSize: 20, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.lg },
  boton: { marginTop: SPACING.sm },
  footer: { textAlign: 'center', color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: SPACING.xl },
});
