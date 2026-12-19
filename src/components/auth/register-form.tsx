import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterForm() {
    return(
        /* ユーザー名、所属学部、パスワード、アカウント作成ボタン */
        <form className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="register-username">
                    ユーザー名
                </Label>      
                <Input
                    className="h-10"
                    id="register-username"
                    type="text"
                    placeholder="ユーザー名を入力"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="register-faculty">
                    所属学部（任意）
                </Label>
                <Input
                    className="h-10"
                    id="register-faculty"
                    type="text"
                    placeholder="所属学部を入力"
                />
            </div>

            <div className="space-y-2">
                <Label htmlFor="register-password">
                    パスワード
                </Label>
                <Input
                    className="h-10"
                    id="register-password"
                    type="password"
                    placeholder="パスワードを入力"
                />
            </div>

            <Button type="submit" className="h-10 w-full">
                アカウントを新規作成
            </Button>
        </form>
    )
}