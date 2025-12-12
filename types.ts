export interface MindMapData {
  id: string;
  name: string;
  children?: MindMapData[];
  collapsed?: boolean; // Visual state for the graph
  isEditing?: boolean; // UI state for the editor
  color?: string; // Hex code or generic color name
}

export interface Point {
  x: number;
  y: number;
}

export type UserRole = 'admin' | 'user';

export interface User {
  username: string;
  role: UserRole;
}
