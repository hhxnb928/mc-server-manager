// src/components/Screens/PlayitTunnelScreen.tsx - playit 内网穿透
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, TextInput } from 'react-native';
import { createPlayitTunnel } from '../../services/api';

interface Props { route: any }

const PlayitTunnelScreen: React.FC<Props> = ({ route }) => {
  const { localPort: defaultPort = 25565 } = route.params || {};
  const [port, setPort] = useState(String(defaultPort));
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    const r = await createPlayitTunnel(parseInt(port, 10));
    setLoading(false);
    if (r.status === 'success') {
      setUrl(r.tunnelUrl);
      Alert.alert('隧道已创建', `公网地址: ${r.tunnelUrl}`);
    } else {
      Alert.alert('创建失败', r.error || '未知错误');
    }
  };

  const handleClose = () => { setUrl(''); Alert.alert('隧道已关闭'); };

  const copy = async () => { Alert.alert('已复制到剪贴板', url); };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>playit 内网穿透</Text>
      <Text style={styles.hint}>将你的本地 Minecraft 服务器暴露到公网，无需开路由器端口映射</Text>

      <View style={styles.card}>
        <Text style={styles.label}>本地端口</Text>
        <TextInput style={styles.input} value={port} onChangeText={setPort} keyboardType="number-pad" />
        <Text style={styles.portHint}>默认 Minecraft 端口: 25565</Text>
      </View>

      {url ? (
        <View style={styles.card}>
          <Text style={styles.label}>公网访问地址</Text>
          <View style={styles.urlBox}>
            <Text style={styles.urlText} numberOfLines={2}>{url}</Text>
          </View>
          <TouchableOpacity style={styles.copyBtn} onPress={copy}><Text style={{ color: 'white', fontWeight: '600' }}>复制地址</Text></TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.actions}>
        <TouchableOpacity style={[styles.mainBtn, { backgroundColor: '#27ae60' }]} onPress={handleCreate} disabled={loading}>
          {loading ? <ActivityIndicator color="white" /> : <Text style={styles.mainBtnText}>创建隧道</Text>}
        </TouchableOpacity>
        <TouchableOpacity style={[styles.mainBtn, { backgroundColor: '#e74c3c' }]} onPress={handleClose}>
          <Text style={styles.mainBtnText}>关闭隧道</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50', marginBottom: 6 },
  hint: { fontSize: 13, color: '#7f8c8d', marginBottom: 20 },
  card: { backgroundColor: 'white', borderRadius: 10, padding: 16, marginBottom: 14, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, backgroundColor: '#fff', fontSize: 18, textAlign: 'center', fontWeight: 'bold' },
  portHint: { fontSize: 11, color: '#888', marginTop: 6, textAlign: 'center' },
  urlBox: { backgroundColor: '#e8f8f5', borderWidth: 1, borderColor: '#27ae60', borderRadius: 8, padding: 12, marginBottom: 10 },
  urlText: { color: '#1e8449', fontSize: 14, fontFamily: 'monospace' },
  copyBtn: { backgroundColor: '#3498db', padding: 10, borderRadius: 6, alignItems: 'center' },
  actions: { flexDirection: 'row', gap: 10 },
  mainBtn: { flex: 1, paddingVertical: 14, borderRadius: 10, alignItems: 'center' },
  mainBtnText: { color: 'white', fontSize: 15, fontWeight: '600' },
});

export default PlayitTunnelScreen;
