import { AuthShell } from "@/components/auth/auth-shell";
import { AuthTabs } from "@/components/auth/auth-tabs";

export default function LoginPage() {
  return (
    <AuthShell>
        <AuthTabs defaultTab="login" />
    </AuthShell>
  );
}