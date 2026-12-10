// src/components/Screens/HomeScreen.tsx - 主页（服务器列表+权限检查）
import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, RefreshControl, ActivityIndicator, Alert, Modal } from 'react-native';
import ServerCard from '../Cards/ServerCard';
import { requestStoragePermission, requestNetworkPermission } from '../../services/api';

const KEY = 'mc_servers';

const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [servers, setServers] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showPermModal, setShowPermModal] = useState(false);

  useEffect(() => {
    checkPermissions();
    loadServers();
  }, []);

  const checkPermissions = async () => {
    const [s, n] = await Promise.all([requestStoragePermission(), requestNetworkPermission()]);
    if (!s.granted || !n.granted) setShowPermModal(true);
  };

  const loadServers = async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      const list = raw ? JSON.parse(raw) : [
        { id: 's1', name: '生存服务器', version: '1.21.4', status: 'stopped', memory: '2G', loader: 'paper', path: '/sdcard/MinecraftServers/s1' },
        { id: 's2', name: '创造服务器', version: '1.20.1', status: 'running', memory: '4G', loader: 'forge', path: '/sdcard/MinecraftServers/s2' },
      ];
      setServers(list);
    } catch { setServers([]); }
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>我的世界服务器管理</Text>
      <Text style={styles.subtitle}>共 {servers.length} 个服务器</Text>

      <FlatList
        data={servers}
        keyExtractor={(i) => i.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadServers(); }} />}
        renderItem={({ item }) => (
          <ServerCard server={item}
            onStart={() => navigation.navigate('ServerDetail', { serverId: item.id })}
            onStop={() => Alert.alert('停止', `${item.name} 已停止`)}
          />
        )}
        ListEmptyComponent={<Text style={styles.empty}>暂无服务器，点击下方按钮创建</Text>}
      />

      <View style={styles.actions}>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#27ae60' }]} onPress={() => navigation.navigate('CreateServer')}>
          <Text style={styles.actionBtnText}>+ 创建新服务器</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#9b59b6' }]} onPress={() => navigation.navigate('PlayitTunnel', { localPort: 25565 })}>
          <Text style={styles.actionBtnText}>🌐 内网穿透</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showPermModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>权限申请</Text>
            <Text style={styles.modalText}>需要存储和网络权限才能管理服务器</Text>
            <TouchableOpacity onPress={() => setShowPermModal(false)} style={styles.modalBtn}>
              <Text style={styles.modalBtnText}>我知道了</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa', padding: 20 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#2c3e50' },
  subtitle: { fontSize: 13, color: '#7f8c8d', marginBottom: 15 },
  empty: { textAlign: 'center', color: '#95a5a6', marginTop: 40 },
  actions: { flexDirection: 'row', gap: 10, marginTop: 20 },
  actionBtn: { flex: 1, padding: 14, borderRadius: 10, alignItems: 'center' },
  actionBtnText: { color: 'white', fontSize: 14, fontWeight: '600' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modal: { backgroundColor: 'white', padding: 28, borderRadius: 14, width: 280, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 8 },
  modalText: { fontSize: 14, color: '#555', textAlign: 'center', marginBottom: 20 },
  modalBtn: { backgroundColor: '#3498db', paddingHorizontal: 30, paddingVertical: 10, borderRadius: 6 },
  modalBtnText: { color: 'white', fontSize: 14 },
});

export default HomeScreen;
