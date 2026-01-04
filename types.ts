
export interface PixelData {
  pixels: string[]; // Flat array of 100 hex strings
  objectName: string;
}

export interface HistoryItem {
  id: string;
  pixels: string[];
  prompt: string;
  timestamp: number;
}
