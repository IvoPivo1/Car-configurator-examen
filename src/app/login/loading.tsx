import { PageLoading } from "@/components/page-loading";
import { AuthFrame } from "@/features/auth/auth-page";

export default function Loading() {
  return (
    <AuthFrame>
      <PageLoading label="Loading the login page" padded={false} />
    </AuthFrame>
  );
}
