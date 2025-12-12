import { MindMapData } from './types';

export const INITIAL_DATA: MindMapData = {
  id: 'root-1',
  name: 'Müşteri Karşılama',
  collapsed: false,
  color: '#4f46e5', // Indigo
  children: [
    {
      id: 'c-1',
      name: 'Selamlama',
      collapsed: false,
      color: '#10b981', // Emerald
      children: [
        { id: 'c-1-1', name: 'Kurumsal Giriş', color: '#34d399' },
        { id: 'c-1-2', name: 'İsim Sorma', color: '#34d399' },
      ],
    },
    {
      id: 'c-2',
      name: 'Sorun Analizi',
      collapsed: false,
      color: '#f59e0b', // Amber
      children: [
        { id: 'c-2-1', name: 'Dinleme', color: '#fbbf24' },
        { id: 'c-2-2', name: 'Not Alma', color: '#fbbf24' },
      ],
    },
    {
      id: 'c-3',
      name: 'Çözüm Önerisi',
      collapsed: false,
      color: '#ec4899', // Pink
      children: [
        { id: 'c-3-1', name: 'Alternatif Sun', color: '#f472b6' },
      ],
    },
  ],
};

// Preset colors for the picker
export const NODE_COLORS = [
  '#ef4444', // Red
  '#f97316', // Orange
  '#f59e0b', // Amber
  '#84cc16', // Lime
  '#10b981', // Emerald
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#6366f1', // Indigo
  '#8b5cf6', // Violet
  '#d946ef', // Fuchsia
  '#ec4899', // Pink
  '#64748b', // Slate
];
