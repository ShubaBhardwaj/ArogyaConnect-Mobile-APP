import React, { createContext, useContext, useState } from 'react';
import * as FileSystem from 'expo-file-system/legacy';

export type MedicalReport = {
  id: string;
  name: string;
  fileName: string;
  uri: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
  summary: string;
};

type ReportsContextType = {
  reports: MedicalReport[];
  addReport: (report: MedicalReport) => Promise<void>;
  deleteReport: (id: string) => Promise<void>;
  loadReports: () => Promise<void>;
};

const REPORTS_FILE = FileSystem.documentDirectory + 'arogya_reports.json';

const ReportsContext = createContext<ReportsContextType>({
  reports: [],
  addReport: async () => {},
  deleteReport: async () => {},
  loadReports: async () => {},
});

async function saveToFile(data: MedicalReport[]) {
  try {
    await FileSystem.writeAsStringAsync(REPORTS_FILE, JSON.stringify(data));
  } catch (e) {
    console.error('ReportsContext: failed to save', e);
  }
}

async function readFromFile(): Promise<MedicalReport[]> {
  try {
    const info = await FileSystem.getInfoAsync(REPORTS_FILE);
    if (!info.exists) return [];
    const content = await FileSystem.readAsStringAsync(REPORTS_FILE);
    return JSON.parse(content);
  } catch (e) {
    return [];
  }
}

export function ReportsProvider({ children }: { children: React.ReactNode }) {
  const [reports, setReports] = useState<MedicalReport[]>([]);

  const loadReports = async () => {
    const data = await readFromFile();
    setReports(data);
  };

  const addReport = async (report: MedicalReport) => {
    const updated = [report, ...reports];
    setReports(updated);
    await saveToFile(updated);
  };

  const deleteReport = async (id: string) => {
    const updated = reports.filter(r => r.id !== id);
    setReports(updated);
    await saveToFile(updated);
  };

  return (
    <ReportsContext.Provider value={{ reports, addReport, deleteReport, loadReports }}>
      {children}
    </ReportsContext.Provider>
  );
}

export const useReports = () => useContext(ReportsContext);
