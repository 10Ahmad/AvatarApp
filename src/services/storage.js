import 'react-native-get-random-values';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { v4 as uuidv4 } from 'uuid';

const STORAGE_KEY = 'savedTalks';

export async function getSavedTalks() {
  try {
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    return json ? JSON.parse(json) : [];
  } catch (e) {
    return [];
  }
}

export async function saveTalk({ text, language, remoteVideoUrl }) {
  const id = uuidv4();
  const fileName = `${id}.mp4`;
  const localUri = FileSystem.documentDirectory + fileName;

  // Download remote video to local app storage
  await FileSystem.downloadAsync(remoteVideoUrl, localUri);

  const newItem = {
    id,
    text,
    language,
    localUri,
    createdAt: Date.now(),
  };

  const current = await getSavedTalks();
  const next = [newItem, ...current];
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  return newItem;
}

export async function deleteTalk(id) {
  try {
    const current = await getSavedTalks();
    const filtered = current.filter(item => item.id !== id);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    
    // Also delete the local video file
    const itemToDelete = current.find(item => item.id === id);
    if (itemToDelete?.localUri) {
      try {
        await FileSystem.deleteAsync(itemToDelete.localUri, { idempotent: true });
      } catch (e) {
        console.warn('Failed to delete video file:', e);
      }
    }
    
    return true;
  } catch (e) {
    console.error('Failed to delete talk:', e);
    return false;
  }
}

export async function updateTalk(id, newText) {
  try {
    const current = await getSavedTalks();
    const updated = current.map(item => 
      item.id === id ? { ...item, text: newText } : item
    );
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated.find(item => item.id === id);
  } catch (e) {
    console.error('Failed to update talk:', e);
    return null;
  }
}

