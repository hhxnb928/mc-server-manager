// src/components/Screens/ServerDetailScreen.tsx - 服务器详情（含日志流、备份、Discord通知）
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ScrollView, Alert, ActivityIndicator, Button, TextInput } from 'react-native';
import { startServer, stopServer, fetchServerLogs, createServerBackup, notifyServerStart, notifyServerStop } from '../../services/api';

interface Props { route: any; navigation: any }

const ServerDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { serverId } = route.params;
  const [server] = useState({ id: serverId, name: serverId, version: '1.21.4', loader: 'paper', memory: '2G', status: 'stopped' as const, path: `/sdcard/MinecraftServers/${serverId}`, mods: [] as string[] });
  const [running, setRunning] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [webhookUrl, setWebhookUrl] = useState('');
  const logTimerRef = useRef<number | null>(null);

  useEffect(() => {
    fetchLogs();
    logTimerRef.current = setInterval(fetchLogs, 3000) as unknown as number;
    return () => { if (logTimerRef.current) clearInterval(logTimerRef.current); };
  }, []);

  const fetchLogs = async () => {
    const result = await fetchServerLogs(server.path, 50);
    setLogs(prev => {
      const merged = [...prev, ...result];
      const seen = new Set<string>();
      return merged.filter(l => { const k = l.timestamp + l.message; if (seen.has(k)) return false; seen.add(k); return true; }).slice(-100);
    });
  };

  const toggle = async () => {
    if (running) {
      await stopServer(server.path);
      setRunning(false);
      if (webhookUrl) notifyServerStop(webhookUrl, server.name);
      Alert.alert('已停止', `${server.name} 已停止`);
    } else {
      const r = await startServer(server.path, server.memory);
      if (r.success) {
        setRunning(true);
        if (webhookUrl) notifyServerStart(webhookUrl, server.name);
        Alert.alert('已启动', `${server.name} 正在运行`);
      } else {
        Alert.alert('启动失败', r.error || '未知错误');
      }
    }
  };

  const handleBackup = async () => {
    const b = await createServerBackup(server.path);
    Alert.alert('备份完成', `备份ID: ${b.id}`);
  };

  const logColor = (lv: string) => lv === 'error' ? '#e74c3c' : lv === 'warn' ? '#f39c12' : '#2c3e50';

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{server.name}</Text>
        <Text style={styles.headerSub}>{server.version} · {server.loader.toUpperCase()} · {server.memory}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>服务器状态</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: running ? '#27ae60' : '#e74c3c', marginRight: 8 }} />
          <Text style={{ color: running ? '#27ae60' : '#e74c3c', marginRight: 10 }}>{running ? '运行中' : '已停止'}</Text>
          <Button title={running ? '停止' : '启动'} onPress={toggle} color={running ? '#e74c3c' : '#27ae60'} />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>服务器日志（实时更新）</Text>
        <View style={styles.logBox}>
          {logs.length === 0 ? <Text style={{ color: '#999', fontSize: 12 }}>暂无日志...</Text> :
            logs.map((l, i) => (
              <Text key={i} style={[styles.logLine, { color: logColor(l.level) }]}>
                [{l.timestamp?.substring(11, 19) || ''}] {l.message}
              </Text>
            ))}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>自动备份</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={handleBackup}>
          <Text style={styles.primaryBtnText}>立即备份</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Discord 通知</Text>
        <TextInput
          style={styles.input}
          placeholder="Webhook URL"
          placeholderTextColor="#999"
          value={webhookUrl}
          onChangeText={setWebhookUrl}
          autoCapitalize="none"
        />
        <Text style={styles.hint}>启动/停止时自动发送到 Discord</Text>
      </View>

      <View style={styles.row}>
        <TouchableOpacity style={styles.rowBtn} onPress={() => navigation.navigate('ModManager', { serverId })}>
          <Text style={styles.rowBtnText}>📦 模组管理</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.rowBtn} onPress={() => navigation.navigate('PlayitTunnel', { localPort: 25565 })}>
          <Text style={styles.rowBtnText}>🌐 playit 穿透</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 40 },
  header: { backgroundColor: '#3498db', padding: 20, marginHorizontal: -20, marginTop: -20 },
  headerTitle: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  headerSub: { color: '#e0f0ff', fontSize: 12, marginTop: 4 },
  card: { backgroundColor: 'white', borderRadius: 10, padding: 16, marginTop: 12, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3, elevation: 2 },
  cardTitle: { fontSize: 15, fontWeight: '600', color: '#2c3e50', marginBottom: 10 },
  logBox: { backgroundColor: '#1e1e1e', borderRadius: 8, padding: 10, maxHeight: 180 },
  logLine: { fontFamily: 'monospace', fontSize: 11, marginBottom: 3 },
  primaryBtn: { backgroundColor: '#3498db', padding: 12, borderRadius: 8, alignItems: 'center' },
  primaryBtnText: { color: 'white', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, fontSize: 13 },
  hint: { fontSize: 11, color: '#888', marginTop: 6 },
  row: { flexDirection: 'row', gap: 10, marginTop: 12 },
  rowBtn: { flex: 1, backgroundColor: '#34495e', padding: 14, borderRadius: 10, alignItems: 'center' },
  rowBtnText: { color: 'white', fontSize: 14, fontWeight: '600' },
});

export default ServerDetailScreen;
