import { useProfile } from "../hooks/useAi";
import ProfileCard from "../components/profile/ProfileCard";
import Completeness from "../components/profile/Completeness";
import TargetsCard from "../components/profile/TargetsCard";
import CvReviewCard from "../components/profile/CvReviewCard";
import SkillsCard from "../components/profile/SkillsCard";
import CvTextCard from "../components/profile/CvTextCard";
import { ui } from "../lib/ui";

export default function ProfilePage() {
  const { data: profile, isPending, isError, error } = useProfile();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">Profile & CV</h1>
        <p className="mt-1 text-sm text-muted">Who you are and what you're looking for. The AI uses it everywhere.</p>
      </div>

      {isError && <p className={ui.alert}>{error.message}</p>}

      {isPending && (
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-2xl bg-surface-2/60" />
          <div className="h-80 animate-pulse rounded-2xl bg-surface-2/60 lg:col-span-2" />
        </div>
      )}

      {profile && (
        <div className="grid items-start gap-4 lg:grid-cols-3">
          {/* Left: identity */}
          <div className="space-y-4">
            <ProfileCard profile={profile} />
            <Completeness profile={profile} />
            <TargetsCard profile={profile} />
          </div>

          {/* Right: the CV and what the AI makes of it */}
          <div className="space-y-4 lg:col-span-2">
            <CvReviewCard profile={profile} />
            <SkillsCard profile={profile} />
            <CvTextCard profile={profile} />
          </div>
        </div>
      )}
    </div>
  );
}
