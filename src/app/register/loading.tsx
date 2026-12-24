import { PageLoading } from "@/components/page-loading";
import { AuthFrame } from "@/features/auth/auth-page";

export default function Loading() {
  return (
    <AuthFrame>
      <PageLoading label="Loading the sign-up page" padded={false} />
    </AuthFrame>
  );
}
