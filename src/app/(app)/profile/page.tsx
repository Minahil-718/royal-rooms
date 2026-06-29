import { getProfile } from "@/lib/auth";
import { ProfileClient } from "@/components/profile/profile-client";

export default async function ProfilePage() {
  const profile = await getProfile();
  if (!profile) return null;

  return <ProfileClient profile={profile} />;
}
