import { SignUp } from "@clerk/nextjs";

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect_url?: string }>;
}) {
  const { redirect_url: requestedUrl } = await searchParams;
  const isDashboardPath =
    requestedUrl === "/dashboard" ||
    requestedUrl?.startsWith("/dashboard/");
  const redirectUrl =
    isDashboardPath &&
    !requestedUrl?.startsWith("//") &&
    !requestedUrl?.includes("\\")
      ? requestedUrl
      : "/dashboard";

  return (
    <main style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090b' }}>
      <SignUp forceRedirectUrl={redirectUrl} />
    </main>
  );
}
