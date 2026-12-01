import { AuthShell } from "@/components/auth/auth-shell";
import { AuthTabs } from "@/components/auth/auth-tabs";

export default function RegisterPage() {
    return (
        <AuthShell>
            <AuthTabs defaultTab="register" />
        </AuthShell>
    );
}




