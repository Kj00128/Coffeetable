import { AccountSection, BackToMyPage, SignInRequired } from '../components/account/AccountShared';
import { PasswordForm } from '../components/account/PasswordForm';
import { ProfileForm } from '../components/account/ProfileForm';
import { DemoNotice, SecondaryButton } from '../components/FormControls';
import { PageHeading } from '../components/PageHeading';
import { useAuth } from '../hooks/useAuth';
import { HOME_HREF, navigate } from '../hooks/useRoute';

/** 계정 관리 (#/my/account): 회원정보 수정, 비밀번호 변경, 탈퇴 안내 */
export function AccountPage() {
  const { profile, isDemo, signOut } = useAuth();

  const onSignOut = async () => {
    await signOut();
    navigate(HOME_HREF);
  };

  return (
    <SignInRequired eyebrow="Account" title="계정 관리">
      <BackToMyPage />
      <PageHeading
        eyebrow="Account"
        title="계정 관리"
        aside={<SecondaryButton onClick={onSignOut}>로그아웃</SecondaryButton>}
      />

      {isDemo && (
        <div className="mb-8 max-w-2xl">
          <DemoNotice />
        </div>
      )}

      <AccountSection id="account-info" label="회원정보 수정">
        {profile ? <ProfileForm key={profile.id} /> : <div className="h-40 bg-sand/50" aria-busy="true" />}
      </AccountSection>

      <AccountSection id="account-password" label="비밀번호 변경">
        <PasswordForm />
      </AccountSection>

      <AccountSection id="account-delete" label="회원 탈퇴">
        <p className="max-w-md font-sans text-sm leading-relaxed text-stone-600">
          회원 탈퇴 기능은 준비 중이에요. 탈퇴하면 찜과 취향 정보가 함께 삭제됩니다.
        </p>
      </AccountSection>
    </SignInRequired>
  );
}
