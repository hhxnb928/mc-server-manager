// src/types/index.ts
export interface ServerConfig {
  id: string; name: string; version: string; loader: 'vanilla'|'forge'|'fabric'|'paper'|'spigot';
  memory: string; path: string; mods: string[]; eulaAccepted: boolean; createdAt: number; port?: number;
}
export interface VersionInfo { id: string; name: string; type?: string; }
export interface ModInfo { id: string; name: string; description: string; fileUrl: string; version: string; loader?: string; }
export type LoaderType = 'vanilla'|'forge'|'fabric'|'paper'|'spigot';
export const LOADERS: LoaderType[] = ['vanilla','forge','fabric','paper','spigot'];
