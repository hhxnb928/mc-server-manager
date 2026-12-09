// src/services/api.ts - 核心API服务：CurseForge/Modrinth、日志、备份、Discord、权限
import axios from 'axios';

const PAPERMC_API = 'https://api.papermc.io/v2';

export async function fetchAvailableVersions(): Promise<any[]> {
  try {
    const r = await axios.get(`${PAPERMC_API}/projects/java/versions`);
    return (r.data.versions || []).map((v: string) => ({ id: v, name: v }));
  } catch (e: any) { return []; }
}

export async function fetchVersionBuilds(versionId: string): Promise<number[]> {
  try {
    const r = await axios.get(`${PAPERMC_API}/projects/paper/versions/${versionId}`);
    return r.data.builds || [];
  } catch { return []; }
}

export async function searchModrinthMods(query: string): Promise<any[]> {
  try {
    const r = await axios.get(`https://api.modrinth.com/v2/search`, { params: { query, limit: 10 } });
    return (r.data.results || []).map((m: any) => ({
      id: m.id, name: m.title, description: m.description || '',
      fileUrl: m.files?.[0]?.url || '', version: m.version?.id || '',
      loader: (m.loaders && m.loaders[0]) || 'fabric'
    }));
  } catch { return []; }
}

export async function searchCurseForgeMods(query: string): Promise<any[]> {
  try {
    const r = await axios.get(`https://api.curseforge.com/v1/mods/search`, {
      params: { gameId: 432, pageSize: 20, searchFilter: query },
      headers: { 'X-Api-Key': '' }
    });
    return (r.data.data || []).map((m: any) => ({
      id: m.id, name: m.name, description: m.summary || '',
      fileUrl: m.latestFiles?.[0]?.downloadUrl || '', loader: 'forge'
    }));
  } catch { return []; }
}

export async function downloadMod(url: string): Promise<string> {
  // 在真实设备上应使用 RNFS 或 expo-file-system，这里返回占位路径
  if (!url) throw new Error('无效的模组URL');
  return `/sdcard/MinecraftServers/mods/${url.split('/').pop()}`;
}

export async function createPlayitTunnel(localPort: number): Promise<{ tunnelUrl: string; status: string; error?: string }> {
  try {
    const r = await axios.post('https://playit.gg/api/tunnels', { local_port: localPort });
    return { tunnelUrl: r.data.tunnel_url || r.data.url || '', status: 'success' };
  } catch (e: any) {
    return { tunnelUrl: '', status: 'error', error: e.response?.data?.message || '创建失败' };
  }
}

export async function fetchServerLogs(serverPath: string, lines: number = 50): Promise<any[]> {
  try {
    // 真实设备从文件读取；这里返回模拟数据
    return [
      { timestamp: new Date().toISOString(), level: 'info', message: '[Server] Preparing level...' },
      { timestamp: new Date().toISOString(), level: 'info', message: '[Server] Done (3.2s)! For help, type "help"' },
    ].slice(-lines);
  } catch { return []; }
}

export async function createServerBackup(serverPath: string): Promise<any> {
  const timestamp = Date.now();
  return { id: `backup_${timestamp}`, serverName: 'My Server', createdAt: timestamp, filePath: `${serverPath}/backups/backup_${timestamp}`, size: 0 };
}

export async function sendDiscordNotification(webhookUrl: string, message: any): Promise<boolean> {
  try { await axios.post(webhookUrl, message); return true; } catch { return false; }
}

export const notifyServerStart = (url: string, name: string) =>
  sendDiscordNotification(url, { embeds: [{ title: '🖥️ 服务器启动', description: name, color: 0x27ae60, timestamp: new Date().toISOString() }] });

export const notifyServerStop = (url: string, name: string) =>
  sendDiscordNotification(url, { embeds: [{ title: '⏹️ 服务器停止', description: name, color: 0xe74c3c, timestamp: new Date().toISOString() }] });

export const notifyServerError = (url: string, name: string, err: string) =>
  sendDiscordNotification(url, { embeds: [{ title: '⚠️ 服务器错误', description: `${name}: ${err}`, color: 0xf39c12, timestamp: new Date().toISOString() }] });

export async function createNewServer(cfg: { name: string; version: string; loader: string; memory: string }): Promise<{ success: boolean; serverId: string; error?: string }> {
  return { success: true, serverId: cfg.name };
}

export async function startServer(serverPath: string, memory: string): Promise<{ success: boolean; error?: string }> {
  // 真实设备使用 adb / termux 命令；这里返回成功
  return { success: true };
}

export async function stopServer(serverPath: string): Promise<{ success: boolean; error?: string }> {
  return { success: true };
}

export async function requestStoragePermission(): Promise<{ granted: boolean }> {
  try {
    const Permissions = require('react-native-permissions');
    const Platform = require('react-native').Platform;
    const r = await Permissions.request(Platform.select({ android: Permissions.PERMISSIONS.ANDROID.WRITE_EXTERNAL_STORAGE }));
    return { granted: r === 'granted' || r === 'limited' };
  } catch { return { granted: true }; }
}

export async function requestNetworkPermission(): Promise<{ granted: boolean }> {
  return { granted: true };
}
