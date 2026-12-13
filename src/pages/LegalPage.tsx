import { PageHeading } from '../components/PageHeading';

interface Props {
  kind: 'terms' | 'privacy';
}

/**
 * 이용약관 / 개인정보처리방침 자리
 * 실제 서비스를 열기 전에 반드시 내용을 채워야 합니다.
 * (회원가입 화면의 필수 동의 항목이 이 페이지로 연결됩니다.)
 */
export function LegalPage({ kind }: Props) {
  const title = kind === 'terms' ? '이용약관' : '개인정보처리방침';

  return (
    <>
      <PageHeading eyebrow={kind === 'terms' ? 'Terms' : 'Privacy'} title={title} />
      <div className="max-w-2xl border-t border-stone-300 pb-16 pt-8">
        <p className="text-[1.0625rem] leading-[1.95] text-stone-700">{title} 내용을 준비하고 있어요.</p>
        {kind === 'privacy' && (
          <p className="mt-6 font-sans text-sm leading-relaxed text-stone-600">
            현재 회원가입 시 수집하는 정보: 이메일, 닉네임, 비밀번호(암호화되어 저장), 마케팅 수신 동의 여부, 마이페이지에서
            직접 입력한 커피 취향.
          </p>
        )}
      </div>
    </>
  );
}
