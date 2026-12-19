import { UserProfileView } from "@/components/profile/UserProfileView";

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  return <UserProfileView handle={handle} />;
}
