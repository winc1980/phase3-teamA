import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";

export function LoginForm() {
	return (
		/*ユーザー名入力、パスワード入力、パスワードをお忘れですか？、ログインするボタン*/
		<form className="space-y-6">
			<div className="space-y-2">
				<Label htmlFor="login-username">
					ユーザー名  
				</Label>      
				<Input
					className="h-10"
					id="login-username"
					type="text"
					placeholder="ユーザー名を入力"
				/>
			</div>
			
			<div className="space-y-2">
				<Label htmlFor="login-password">
					パスワード
				</Label>
				<Input
					className="h-10"
					id="login-password"
					type="password"
					placeholder="パスワードを入力"
				/>
			</div>
			
			<Link href="#" className="block text-right text-sm text-primary">
				パスワードをお忘れですか？
			</Link>

			<Button type="submit" className="h-10 w-full">
				ログインする
			</Button>

		</form>
  );
}