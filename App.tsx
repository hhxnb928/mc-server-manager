/**
 * McServerManager - 我的世界服务器管理APP
 * 功能：版本下载 / CurseForge+Modrinth模组 / playit穿透 / 日志实时流 / 自动备份 / Discord通知
 */
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import HomeScreen from './src/components/Screens/HomeScreen';
import CreateServerScreen from './src/components/Screens/CreateServerScreen';
import ServerDetailScreen from './src/components/Screens/ServerDetailScreen';
import ModManagerScreen from './src/components/Screens/ModManagerScreen';
import PlayitTunnelScreen from './src/components/Screens/PlayitTunnelScreen';

const Stack = createNativeStackNavigator();

const App: React.FC = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#2c3e50' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
          headerBackTitleVisible: false,
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'MC服务器管理' }} />
        <Stack.Screen name="CreateServer" component={CreateServerScreen} options={{ title: '创建服务器' }} />
        <Stack.Screen name="ServerDetail" component={ServerDetailScreen} options={{ title: '服务器详情' }} />
        <Stack.Screen name="ModManager" component={ModManagerScreen} options={{ title: '模组管理' }} />
        <Stack.Screen name="PlayitTunnel" component={PlayitTunnelScreen} options={{ title: 'playit 内网穿透' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;
