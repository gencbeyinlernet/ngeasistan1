import { MindMapData } from "../types";
import { INITIAL_DATA } from "../constants";

const STORAGE_KEY = 'cagri_merkezi_data_v1';

export const saveMindMapData = (data: MindMapData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Veri kaydedilirken hata oluştu:", error);
  }
};

export const loadMindMapData = (): MindMapData => {
  try {
    const storedData = localStorage.getItem(STORAGE_KEY);
    if (storedData) {
      return JSON.parse(storedData);
    }
  } catch (error) {
    console.error("Veri okunurken hata oluştu:", error);
  }
  return INITIAL_DATA;
};

export const clearMindMapData = (): void => {
    localStorage.removeItem(STORAGE_KEY);
}
