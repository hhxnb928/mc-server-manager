// src/components/Cards/ServerCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface Props {
  server: { id: string; name: string; version: string; status: 'stopped'|'running' };
  onStart: () => void;
  onStop: () => void;
  onDelete?: () => void;
}

const ServerCard: React.FC<Props> = ({ server, onStart, onStop }) => (
  <TouchableOpacity style={styles.container} onPress={onStart}>
    <View style={[styles.dot, server.status === 'running' ? { backgroundColor: '#27ae60' } : { backgroundColor: '#e74c3c' }]} />
    <View style={styles.info}>
      <Text style={styles.name}>{server.name}</Text>
      <Text style={styles.version}>版本: {server.version}</Text>
    </View>
    <View style={styles.btns}>
      <TouchableOpacity style={[styles.btn, { backgroundColor: '#27ae60' }]} onPress={onStart}>
        <Text style={styles.btnText}>启动</Text>
      </TouchableOpacity>
      <TouchableOpacity style={[styles.btn, { backgroundColor: '#e74c3c' }]} onPress={onStop}>
        <Text style={styles.btnText}>停止</Text>
      </TouchableOpacity>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { backgroundColor: 'white', padding: 15, borderRadius: 10, marginBottom: 10, flexDirection: 'row', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4 },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 10 },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
  version: { fontSize: 12, color: '#7f8c8d', marginTop: 2 },
  btns: { flexDirection: 'row', gap: 5 },
  btn: { padding: 6, borderRadius: 5, marginLeft: 4 },
  btnText: { color: 'white', fontSize: 11 },
});

export default ServerCard;
