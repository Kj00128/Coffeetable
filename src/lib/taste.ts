import { getFlavorFamily } from './flavorTheme';
import type { BeanWithRoastery, Profile } from '../types';

/** 마이페이지 '커피 취향'에서 고르는 추출 도구 */
export const BREW_METHODS = ['핸드드립', '에스프레소', '모카포트', '에어로프레스', '프렌치프레스', '콜드브루', '캡슐'];

export function hasTaste(profile: Profile | null): boolean {
  if (!profile) return false;
  return (
    profile.preferred_roast_levels.length + profile.preferred_processes.length + profile.preferred_flavors.length > 0
  );
}

/**
 * 취향에 맞는 원두 고르기 (간단한 점수 방식)
 *  - 배전도 일치 2점, 가공 일치 2점, 좋아하는 플레이버 계열 노트 1개당 1점
 *  - 판매 중인 원두만, 점수가 1점 이상인 것 중 높은 순
 */
export function recommendBeans(beans: BeanWithRoastery[], profile: Profile, limit = 3): BeanWithRoastery[] {
  const roast = new Set(profile.preferred_roast_levels);
  const process = new Set(profile.preferred_processes);
  const flavors = new Set(profile.preferred_flavors);

  return beans
    .filter((b) => b.is_available)
    .map((bean) => {
      let score = 0;
      if (roast.has(bean.roast_level)) score += 2;
      if (process.has(bean.process)) score += 2;
      bean.flavor_notes.forEach((note) => {
        const family = getFlavorFamily(note);
        if (family && flavors.has(family)) score += 1;
      });
      return { bean, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.bean);
}
