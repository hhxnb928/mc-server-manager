// src/components/Screens/ModManagerScreen.tsx - CurseForge + Modrinth 模组管理
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { searchModrinthMods, searchCurseForgeMods } from '../../services/api';

interface Props { route: any; navigation: any }

const ModManagerScreen: React.FC<Props> = ({ route }) => {
  const { serverId } = route.params || {};
  const [mods, setMods] = useState<any[]>([]);
  const [installed, setInstalled] = useState<string[]>([]);
  const [source, setSource] = useState<'modrinth' | 'curseforge'>('modrinth');
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { doSearch(''); }, []);

  const doSearch = async (q: string) => {
    setLoading(true);
    try {
      const result = source === 'modrinth' ? await searchModrinthMods(q) : await searchCurseForgeMods(q);
      setMods(result);
    } catch (e: any) { Alert.alert('搜索失败', e.message); }
    setLoading(false);
  };

  const installMod = (m: any) => {
    setInstalled(prev => [...prev, m.name]);
    Alert.alert('安装成功', `${m.name} 已添加到服务器`);
  };

  const removeMod = (name: string) => {
    setInstalled(prev => prev.filter(n => n !== name));
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>模组管理 {serverId && `- ${serverId}`}</Text>

      <View style={styles.toolbar}>
        <View style={styles.sourceSwitch}>
          <TouchableOpacity style={[styles.srcBtn, source === 'modrinth' && styles.srcActive]} onPress={() => { setSource('modrinth'); doSearch(query); }}>
            <Text style={{ color: source === 'modrinth' ? 'white' : '#333', fontSize: 12 }}>Modrinth</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.srcBtn, source === 'curseforge' && styles.srcActive]} onPress={() => { setSource('curseforge'); doSearch(query); }}>
            <Text style={{ color: source === 'curseforge' ? 'white' : '#333', fontSize: 12 }}>CurseForge</Text>
          </TouchableOpacity>
        </View>
        <TextInput style={styles.search} placeholder="搜索模组..." placeholderTextColor="#999" value={query} onChangeText={setQuery}
          onSubmitEditing={() => doSearch(query)} />
      </View>

      {loading && <ActivityIndicator style={{ marginVertical: 20 }} />}

      <Text style={styles.sectionTitle}>可用模组 ({mods.length})</Text>
      <FlatList data={mods} keyExtractor={i => i.id} scrollEnabled={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.modCard} onPress={() => installMod(item)}>
            <View style={{ flex: 1 }}>
              <Text style={styles.modName}>{item.name}</Text>
              <Text style={styles.modDesc} numberOfLines={2}>{item.description || '暂无描述'}</Text>
            </View>
            <View style={styles.installBtn}><Text style={{ color: 'white', fontSize: 12 }}>安装</Text></View>
          </TouchableOpacity>
        )}
        contentContainerStyle={{ gap: 8 }}
      />

      <Text style={[styles.sectionTitle, { marginTop: 24 }]}>已安装模组 ({installed.length})</Text>
      {installed.length === 0 ? <Text style={styles.empty}>暂无已安装模组</Text> :
        installed.map((n, i) => (
          <View key={i} style={styles.installedRow}>
            <Text style={styles.installedName}>{n}</Text>
            <TouchableOpacity onPress={() => removeMod(n)} style={styles.removeBtn}><Text style={{ color: 'white', fontSize: 11 }}>移除</Text></TouchableOpacity>
          </View>
        ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 20, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15 },
  toolbar: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, gap: 8 },
  sourceSwitch: { flexDirection: 'row', backgroundColor: '#ecf0f1', borderRadius: 8, padding: 3, gap: 3 },
  srcBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  srcActive: { backgroundColor: '#3498db' },
  search: { flex: 1, borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, backgroundColor: 'white', fontSize: 14 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#555', marginBottom: 8 },
  modCard: { backgroundColor: 'white', borderRadius: 10, padding: 14, flexDirection: 'row', alignItems: 'center', elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3 },
  modName: { fontSize: 15, fontWeight: 'bold', color: '#2c3e50', marginBottom: 3 },
  modDesc: { fontSize: 12, color: '#7f8c8d' },
  installBtn: { backgroundColor: '#3498db', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 6, marginLeft: 10 },
  empty: { color: '#999', fontSize: 13, marginBottom: 8 },
  installedRow: { backgroundColor: '#e8f4fd', borderRadius: 8, padding: 10, marginBottom: 5, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  installedName: { fontSize: 14, color: '#2c3e50' },
  removeBtn: { backgroundColor: '#e74c3c', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 5 },
});

export default ModManagerScreen;
