// src/components/Screens/CreateServerScreen.tsx - 创建新服务器
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ScrollView, Alert, TextInput, ActivityIndicator } from 'react-native';
import { fetchAvailableVersions, createNewServer } from '../../services/api';
import { LOADERS, LoaderType } from '../../types';

const MEMORY_OPTIONS = ['512M', '1G', '2G', '4G', '8G'];
const LOADER_LABELS: Record<LoaderType, string> = { vanilla: '原版', forge: 'Forge', fabric: 'Fabric', paper: 'Paper', spigot: 'Spigot' };

interface Props { navigation: any }

const CreateServerScreen: React.FC<Props> = ({ navigation }) => {
  const [name, setName] = useState('我的MC服务器');
  const [versions, setVersions] = useState<any[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<string>('');
  const [loader, setLoader] = useState<LoaderType>('paper');
  const [memory, setMemory] = useState('2G');
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchAvailableVersions().then(v => { setVersions(v); if (v.length) setSelectedVersion(v[0].id); }); }, []);

  const handleCreate = async () => {
    if (!name || !selectedVersion) return Alert.alert('请填写完整信息');
    setLoading(true);
    const r = await createNewServer({ name, version: selectedVersion, loader, memory });
    setLoading(false);
    if (r.success) {
      Alert.alert('创建成功', `服务器 ${name} 已创建`, [{ text: '好的', onPress: () => navigation.goBack() }]);
    } else {
      Alert.alert('创建失败', r.error || '未知错误');
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>创建新服务器</Text>

      <View style={styles.section}>
        <Text style={styles.label}>服务器名称</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="我的MC服务器" placeholderTextColor="#999" />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>游戏版本</Text>
        <FlatList
          data={versions} keyExtractor={i => i.id} scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity style={[styles.optRow, selectedVersion === item.id && styles.optActive]} onPress={() => setSelectedVersion(item.id)}>
              <Text style={[styles.optText, selectedVersion === item.id && { color: 'white' }]}>{item.id}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ gap: 4 }}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>模组加载器</Text>
        <FlatList
          data={LOADERS} keyExtractor={i => i} scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity style={[styles.optRow, loader === item && styles.optActive]} onPress={() => setLoader(item)}>
              <Text style={[styles.optText, loader === item && { color: 'white' }]}>{LOADER_LABELS[item]}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ gap: 4 }}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>分配内存</Text>
        <FlatList
          data={MEMORY_OPTIONS} keyExtractor={i => i} scrollEnabled={false}
          numColumns={3}
          renderItem={({ item }) => (
            <TouchableOpacity style={[styles.memTile, memory === item && { backgroundColor: '#27ae60' }]} onPress={() => setMemory(item)}>
              <Text style={[styles.memText, memory === item && { color: 'white' }]}>{item}</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={{ gap: 6 }}
        />
      </View>

      <TouchableOpacity style={styles.createBtn} onPress={handleCreate} disabled={loading}>
        {loading ? <ActivityIndicator color="white" /> : <Text style={styles.createBtnText}>创建服务器</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', color: '#2c3e50', marginBottom: 15 },
  section: { marginBottom: 18 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ddd', borderRadius: 8, padding: 10, backgroundColor: 'white' },
  optRow: { padding: 10, borderRadius: 6, backgroundColor: '#ecf0f1' },
  optActive: { backgroundColor: '#3498db' },
  optText: { fontSize: 14, color: '#2c3e50' },
  memTile: { flex: 1, paddingVertical: 14, borderRadius: 8, backgroundColor: '#ecf0f1', alignItems: 'center' },
  memText: { fontSize: 14, fontWeight: '600', color: '#2c3e50' },
  createBtn: { backgroundColor: '#27ae60', padding: 16, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  createBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});

export default CreateServerScreen;
