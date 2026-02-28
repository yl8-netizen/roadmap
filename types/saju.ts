export type Element = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';
export type YinYang = 'Yang' | 'Yin';
export type Gender = 'male' | 'female';

export interface Stem {
  index: number;
  hanja: string;
  korean: string;
  pinyin: string;
  yinYang: YinYang;
  element: Element;
}

export interface Branch {
  index: number;
  hanja: string;
  korean: string;
  animal: string;
  element: Element;
  hiddenStems: number[]; // stem indices
}

export interface Pillar {
  stem: Stem;
  branch: Branch;
  label: string; // '년' | '월' | '일' | '시'
}

export interface SajuChart {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar | null; // null if time unknown
}

export interface Daewoon {
  index: number; // 1-based cycle number
  startAge: number; // age this daewoon begins
  startYear: number; // calendar year it begins
  pillar: Pillar;
}

export interface ElementCount {
  Wood: number;
  Fire: number;
  Earth: number;
  Metal: number;
  Water: number;
}

export interface BirthInput {
  date: string; // YYYY-MM-DD
  time: string | null; // HH:mm or null
  gender: Gender;
}
