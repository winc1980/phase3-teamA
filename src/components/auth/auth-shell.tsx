import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

export function AuthShell({ children }: { children: React.ReactNode }) {

	return(
		<div className="min-h-screen flex justify-center px-4 pb-4 pt-10">
			<div className="w-full max-w-md">
				<Link href="/" className="block text-sm text-muted-foreground mb-4">
					← 授業一覧に戻る
		  		</Link>
				<Card className="w-full">
					<CardContent>
						{children}
					</CardContent>
				</Card>
			</div>
		</div>
	)
}