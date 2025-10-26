import LoginClient from "@/components/login-client";

export default function LoginPage() {
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
  const githubEnabled = Boolean(
    process.env.GITHUB_ID && process.env.GITHUB_SECRET
  );

  return (
    <LoginClient googleEnabled={googleEnabled} githubEnabled={githubEnabled} />
  );
}
