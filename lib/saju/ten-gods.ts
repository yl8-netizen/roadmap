import { STEMS } from './constants';

/**
 * 십신 (Ten Gods / Ten Relationships)
 *
 * Based on the relationship between the day master (일간) and another stem.
 *
 * Five element production cycle: Wood → Fire → Earth → Metal → Water → Wood
 * Five element control cycle: Wood → Earth → Water → Fire → Metal → Wood
 */

const ELEMENT_ORDER = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];

// Production: element at index i produces element at index (i+1)%5
// Control: element at index i controls element at index (i+2)%5

function getElementIdx(element: string): number {
  return ELEMENT_ORDER.indexOf(element);
}

export interface TenGodResult {
  kr: string;
  hanja: string;
  en: string;
}

const TEN_GODS: Record<string, TenGodResult> = {
  '비견': { kr: '비견', hanja: '比肩', en: 'Peer' },
  '겁재': { kr: '겁재', hanja: '劫財', en: 'Rob Wealth' },
  '식신': { kr: '식신', hanja: '食神', en: 'Eating God' },
  '상관': { kr: '상관', hanja: '傷官', en: 'Hurting Officer' },
  '편재': { kr: '편재', hanja: '偏財', en: 'Indirect Wealth' },
  '정재': { kr: '정재', hanja: '正財', en: 'Direct Wealth' },
  '편관': { kr: '편관', hanja: '偏官', en: 'Indirect Officer' },
  '정관': { kr: '정관', hanja: '正官', en: 'Direct Officer' },
  '편인': { kr: '편인', hanja: '偏印', en: 'Indirect Seal' },
  '정인': { kr: '정인', hanja: '正印', en: 'Direct Seal' },
};

/**
 * Calculate the 십신 (Ten God) relationship between the day master and another stem.
 *
 * Rules:
 * - Same element, same yin/yang = 비견
 * - Same element, diff yin/yang = 겁재
 * - Day master produces, same yin/yang = 식신
 * - Day master produces, diff yin/yang = 상관
 * - Day master controls, same yin/yang = 편재
 * - Day master controls, diff yin/yang = 정재
 * - Controls day master, same yin/yang = 편관(七殺)
 * - Controls day master, diff yin/yang = 정관
 * - Produces day master, same yin/yang = 편인
 * - Produces day master, diff yin/yang = 정인
 */
export function getTenGod(dayMasterIdx: number, targetStemIdx: number): TenGodResult {
  const dm = STEMS[dayMasterIdx];
  const target = STEMS[targetStemIdx];

  const dmEl = getElementIdx(dm.element);
  const tEl = getElementIdx(target.element);
  const samePolarity = dm.yinYang === target.yinYang;

  // Same element
  if (dmEl === tEl) {
    return samePolarity ? TEN_GODS['비견'] : TEN_GODS['겁재'];
  }

  // Day master produces target: dm → (dm+1)%5 = target
  if ((dmEl + 1) % 5 === tEl) {
    return samePolarity ? TEN_GODS['식신'] : TEN_GODS['상관'];
  }

  // Day master controls target: dm → (dm+2)%5 = target
  if ((dmEl + 2) % 5 === tEl) {
    return samePolarity ? TEN_GODS['편재'] : TEN_GODS['정재'];
  }

  // Target controls day master: target → (target+2)%5 = dm
  if ((tEl + 2) % 5 === dmEl) {
    return samePolarity ? TEN_GODS['편관'] : TEN_GODS['정관'];
  }

  // Target produces day master: target → (target+1)%5 = dm
  if ((tEl + 1) % 5 === dmEl) {
    return samePolarity ? TEN_GODS['편인'] : TEN_GODS['정인'];
  }

  // Fallback (shouldn't happen)
  return TEN_GODS['비견'];
}

/**
 * Get 십신 label for a stem index relative to day master.
 * Returns short Korean label (e.g., "비견", "정관").
 */
export function getTenGodLabel(dayMasterIdx: number, targetStemIdx: number): string {
  return getTenGod(dayMasterIdx, targetStemIdx).kr;
}
