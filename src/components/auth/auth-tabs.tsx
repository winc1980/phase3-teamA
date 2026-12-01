"use client"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { LoginForm } from "@/components/auth/login-form"
import { RegisterForm } from "@/components/auth/register-form"

export function AuthTabs({ defaultTab }: { defaultTab: "login" | "register" }) {
	return(
		
		<Tabs className="gap-4" defaultValue={defaultTab}>
			<TabsList className="w-full">
				<TabsTrigger value="login" className="data-active:text-primary after:bg-primary">
					ログイン
				</TabsTrigger>
				<TabsTrigger value="register" className="data-active:text-primary after:bg-primary">
					新規登録
				</TabsTrigger>
			</TabsList>
			<TabsContent value="login">
				<LoginForm />
			</TabsContent>
			<TabsContent value="register">
				<RegisterForm />
			</TabsContent>
		</Tabs>
		
	)
}