import { Stem, Branch, Element } from '@/types/saju';

export const STEMS: Stem[] = [
  { index: 0, hanja: '甲', korean: '갑', pinyin: 'Jiǎ', yinYang: 'Yang', element: 'Wood' },
  { index: 1, hanja: '乙', korean: '을', pinyin: 'Yǐ', yinYang: 'Yin', element: 'Wood' },
  { index: 2, hanja: '丙', korean: '병', pinyin: 'Bǐng', yinYang: 'Yang', element: 'Fire' },
  { index: 3, hanja: '丁', korean: '정', pinyin: 'Dīng', yinYang: 'Yin', element: 'Fire' },
  { index: 4, hanja: '戊', korean: '무', pinyin: 'Wù', yinYang: 'Yang', element: 'Earth' },
  { index: 5, hanja: '己', korean: '기', pinyin: 'Jǐ', yinYang: 'Yin', element: 'Earth' },
  { index: 6, hanja: '庚', korean: '경', pinyin: 'Gēng', yinYang: 'Yang', element: 'Metal' },
  { index: 7, hanja: '辛', korean: '신', pinyin: 'Xīn', yinYang: 'Yin', element: 'Metal' },
  { index: 8, hanja: '壬', korean: '임', pinyin: 'Rén', yinYang: 'Yang', element: 'Water' },
  { index: 9, hanja: '癸', korean: '계', pinyin: 'Guǐ', yinYang: 'Yin', element: 'Water' },
];

export const BRANCHES: Branch[] = [
  { index: 0, hanja: '子', korean: '자', animal: 'Rat', element: 'Water', hiddenStems: [8] },
  { index: 1, hanja: '丑', korean: '축', animal: 'Ox', element: 'Earth', hiddenStems: [9, 7, 5] },
  { index: 2, hanja: '寅', korean: '인', animal: 'Tiger', element: 'Wood', hiddenStems: [0, 2, 4] },
  { index: 3, hanja: '卯', korean: '묘', animal: 'Rabbit', element: 'Wood', hiddenStems: [0, 1] },
  { index: 4, hanja: '辰', korean: '진', animal: 'Dragon', element: 'Earth', hiddenStems: [1, 9, 4] },
  { index: 5, hanja: '巳', korean: '사', animal: 'Snake', element: 'Fire', hiddenStems: [6, 8, 2] },
  { index: 6, hanja: '午', korean: '오', animal: 'Horse', element: 'Fire', hiddenStems: [3, 5] },
  { index: 7, hanja: '未', korean: '미', animal: 'Goat', element: 'Earth', hiddenStems: [1, 3, 5] },
  { index: 8, hanja: '申', korean: '신', animal: 'Monkey', element: 'Metal', hiddenStems: [8, 6, 4] },
  { index: 9, hanja: '酉', korean: '유', animal: 'Rooster', element: 'Metal', hiddenStems: [6, 7] },
  { index: 10, hanja: '戌', korean: '술', animal: 'Dog', element: 'Earth', hiddenStems: [7, 3, 4] },
  { index: 11, hanja: '亥', korean: '해', animal: 'Pig', element: 'Water', hiddenStems: [0, 8] },
];

// Element colors — hex values for inline styles
export const ELEMENT_COLORS: Record<Element, { bg: string; text: string; border: string; fill: string }> = {
  Wood:  { bg: '#5A8F5E', text: '#8FBF93', border: '#5A8F5E', fill: '#8FBF93' },
  Fire:  { bg: '#8B3A3A', text: '#C06060', border: '#8B3A3A', fill: '#C06060' },
  Earth: { bg: '#8A7040', text: '#BFA868', border: '#8A7040', fill: '#BFA868' },
  Metal: { bg: '#707080', text: '#A0A0B0', border: '#707080', fill: '#A0A0B0' },
  Water: { bg: '#2A4A6A', text: '#6090B0', border: '#2A4A6A', fill: '#6090B0' },
};

export const ELEMENT_LABELS: Record<Element, { kr: string; hanja: string; en: string }> = {
  Wood: { kr: '목(木)', hanja: '木', en: 'Wood' },
  Fire: { kr: '화(火)', hanja: '火', en: 'Fire' },
  Earth: { kr: '토(土)', hanja: '土', en: 'Earth' },
  Metal: { kr: '금(金)', hanja: '金', en: 'Metal' },
  Water: { kr: '수(水)', hanja: '水', en: 'Water' },
};

// Month stem start index based on year stem index (yearStemIdx % 5)
// Year stem 甲/己 → month 寅 starts from 丙 (idx 2)
// Year stem 乙/庚 → month 寅 starts from 戊 (idx 4)
// Year stem 丙/辛 → month 寅 starts from 庚 (idx 6)
// Year stem 丁/壬 → month 寅 starts from 壬 (idx 8)
// Year stem 戊/癸 → month 寅 starts from 甲 (idx 0)
export const MONTH_STEM_STARTS = [2, 4, 6, 8, 0]; // indexed by yearStemIndex % 5
