export interface ElementCP {
  id: string;
  element: string;
  cpText: string;
}

export interface Identity {
  schoolName: string;
  phase: string;
  grade: string;
  subject: string;
  element: string; // legacy support
  semester: string;
  cpText: string;  // legacy support
  elementCPs: ElementCP[];
}

export interface TP {
  id: string;
  elemen?: string;
  kko: string;
  materi: string;
  text: string;
}

export interface ATP extends TP {
  jp: number;
  strategi: string;
  sarpras: string;
}

export interface KKTP {
  tpId: string;
  indikator?: string[];
  baruBerkembang: string;
  layak: string;
  cakap: string;
  mahir: string;
}

export interface AppState {
  identity: Identity;
  tps: TP[];
  atps: ATP[];
  kktps: Record<string, KKTP>;
}
