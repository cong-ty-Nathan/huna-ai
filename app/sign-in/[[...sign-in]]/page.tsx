import { SignIn } from "@clerk/nextjs";

export default async function SignInPage({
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
    requestedUrl &&
    !requestedUrl.startsWith("//") &&
    !requestedUrl.includes("\\")
      ? requestedUrl
      : "/dashboard";

  return (
    <main style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: '#09090b' }}>
      <SignIn forceRedirectUrl={redirectUrl} />
    </main>
  );
}
