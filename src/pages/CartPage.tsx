import { BEANS_HREF, MY_HREF } from '../hooks/useRoute';
import { PageHeading } from '../components/PageHeading';

/** 장바구니 (#/cart). 사이트 안 결제를 시작하면 이 페이지를 실제 장바구니로 교체합니다. */
export function CartPage() {
  return (
    <>
      <PageHeading
        eyebrow="Cart · 준비 중"
        title="장바구니"
        description="지금은 각 원두 페이지의 버튼을 눌러 로스터리 공식몰에서 구매할 수 있어요. 이 사이트에서 바로 주문하는 기능은 준비하고 있어요."
      />
      <p className="flex flex-wrap gap-x-6 gap-y-2 border-t border-stone-300 pb-16 pt-6 font-mono text-xs uppercase tracking-[0.18em]">
        <a href={MY_HREF} className="text-link">
          찜한 원두 보기
        </a>
        <a href={BEANS_HREF} className="text-link">
          원두 둘러보기
        </a>
      </p>
    </>
  );
}
