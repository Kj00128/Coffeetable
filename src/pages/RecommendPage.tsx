import { useMemo } from 'react';
import { BeanCard } from '../components/BeanCard';
import { AccountSection, BackToMyPage, SignInRequired } from '../components/account/AccountShared';
import { TasteForm } from '../components/account/TasteForm';
import { PageHeading } from '../components/PageHeading';
import { useAuth } from '../hooks/useAuth';
import { hasTaste, recommendBeans } from '../lib/taste';
import type { BeanWithRoastery } from '../types';

interface Props {
  beans: BeanWithRoastery[];
  loading: boolean;
}

function Recommendations({ beans, loading }: Props) {
  const { profile } = useAuth();
  const recommended = useMemo(
    () => (profile && hasTaste(profile) ? recommendBeans(beans, profile, 6) : []),
    [beans, profile],
  );

  if (loading || !profile) return <div className="h-48 bg-sand/50" aria-busy="true" aria-label="불러오는 중" />;

  if (!hasTaste(profile)) {
    return (
      <p className="max-w-2xl text-[16px] leading-[1.9] text-stone-700">
        아직 고른 취향이 없어요. 아래에서 좋아하는 커피를 골라 저장하면 여기에 맞춤 원두가 나타나요.
      </p>
    );
  }
  if (recommended.length === 0) {
    return (
      <p className="max-w-2xl text-[16px] leading-[1.9] text-stone-700">
        지금은 고른 취향에 맞는 원두가 없어요. 취향을 조금 넓혀 보거나, 새 원두가 들어오면 다시 확인해 주세요.
      </p>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
      {recommended.map((bean) => (
        <li key={bean.id} className="flex">
          <BeanCard bean={bean} compact />
        </li>
      ))}
    </ul>
  );
}

/** 추천 원두 (#/my/recommend): 맞춤 추천 + 취향 고르기 */
export function RecommendPage(props: Props) {
  const { profile } = useAuth();

  return (
    <SignInRequired eyebrow="For you" title="추천 원두">
      <BackToMyPage />
      <PageHeading
        eyebrow="For you"
        title="추천 원두"
        description="고른 취향에 맞춰 판매 중인 원두를 골랐어요. 취향을 바꿔 저장하면 추천도 바로 바뀌어요."
      />

      <AccountSection id="recommend-list" label="맞춤 추천">
        <Recommendations {...props} />
      </AccountSection>

      <AccountSection id="recommend-taste" label="내 취향">
        {profile ? <TasteForm key={profile.id} /> : <div className="h-40 bg-sand/50" aria-busy="true" />}
      </AccountSection>
    </SignInRequired>
  );
}
