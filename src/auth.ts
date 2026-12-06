import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

function isWasedaEmail(email: string) {
    const domain = email.split("@")[1]?.toLowerCase();
    return domain === "waseda.jp" || domain?.endsWith(".waseda.jp") === true;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [Google],
    pages: {
        signIn: "/login",
        error: "/login",
    },
    callbacks: {
        async signIn({ profile }) {
            const email = profile?.email;
            if (!email || !isWasedaEmail(email)) return false;
            return true;
        },
    },
});