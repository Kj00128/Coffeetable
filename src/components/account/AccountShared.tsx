import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { LOGIN_HREF, MY_HREF, SIGNUP_HREF } from '../../hooks/useRoute';
import { PageHeading } from '../PageHeading';

/** 왼쪽 라벨 + 오른쪽 내용의 섹션 (마이페이지 계열 공통) */
export function AccountSection({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="grid scroll-mt-6 gap-5 border-t border-stone-300 py-10 lg:grid-cols-[9rem_minmax(0,1fr)] lg:gap-8"
    >
      <h2 id={`${id}-title`} className="eyebrow pt-1 font-semibold text-ink">
        {label}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

export function BackToMyPage() {
  return (
    <a
      href={MY_HREF}
      className="mt-6 inline-flex items-center gap-2 py-2 font-mono text-xs uppercase tracking-[0.18em] text-stone-600 hover:text-ink sm:mt-8"
    >
      <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
      마이페이지
    </a>
  );
}

export function LoginButtons() {
  return (
    <div className="flex flex-wrap gap-3">
      <a
        href={LOGIN_HREF}
        className="bg-ink px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] text-paper hover:bg-ink/85"
      >
        로그인
      </a>
      <a
        href={SIGNUP_HREF}
        className="border border-ink px-6 py-3.5 font-mono text-xs uppercase tracking-[0.18em] hover:bg-ink hover:text-paper"
      >
        회원가입
      </a>
    </div>
  );
}

/** 로그인해야 볼 수 있는 페이지를 감쌉니다. */
export function SignInRequired({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) {
  const { status } = useAuth();

  if (status === 'loading') return <div className="mt-14 h-96 bg-sand/50" aria-busy="true" aria-label="불러오는 중" />;
  if (status === 'signedOut') {
    return (
      <>
        <PageHeading eyebrow={eyebrow} title={title} description="로그인하면 볼 수 있어요." />
        <div className="pb-16">
          <LoginButtons />
        </div>
      </>
    );
  }
  return <>{children}</>;
}
