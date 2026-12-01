import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Link from "next/link";

export function AuthShell({ children, active }: { children: React.ReactNode; active: "login" | "register" }) {

	return(
		<div className="min-h-screen flex items-center justify-center p-4">
			<div className="w-full max-w-md">
				<Link href="/" className="block text-sm text-muted-foreground mb-4">
					← 授業一覧に戻る
		  		</Link>
				<Card className="w-full">
					<CardContent>
						<div className=" flex mb-4">
							<Link href="/login" className= {(active === "login") ? ("border-primary font-bold text-primary text-center flex-1 border-b-2 py-2") : ("border-transparent text-muted-foreground hover:text-primary text-center flex-1 border-b-2 py-2")}>
								ログイン
							</Link>
							<Link href="/register" className={(active === "register") ? ("border-primary font-bold text-primary text-center flex-1 border-b-2 py-2") : ("border-transparent text-muted-foreground hover:text-primary text-center flex-1 border-b-2 py-2")}>
								新規登録
							</Link>
						</div>

						{children}
					</CardContent>
				</Card>
			</div>
		</div>
	)
}