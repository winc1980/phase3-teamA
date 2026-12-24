# 早大単位ナビ（早稲田大学特化型 単位レビューサイト）

> phase3の進め方は [docs/README.md](docs/README.md) を見てください。

## このサイトについて

### 何を作るか（1文）
早稲田の授業の口コミ・評価を、つぶやくくらいの軽さで見たり書いたりできるWebアプリ。

### 誰が使うか
- 履修登録の前に、どの授業を取るか迷っている早大生（特に知り合いが少なく、先輩に聞けない1年生）
- 取った授業の感想を気軽に残したい早大生
- サークル単位で協力して授業の口コミを集めたい団体・代表者

### MVP（phase3の間に作りきる最小の姿）
1. 学部・学期・曜日・時限などのカテゴリや、キーワードで授業を探せる
2. 授業の詳細と、3軸評価（単位の取りやすさ・授業の面白さ・成績の良さ）・コメントを**ログインなしで**見られる
3. ログインした早大生が、評価・コメントを投稿できる
4. 自分の投稿を編集・削除できる

### やらないこと
1. 口コミへの画像・動画のアップロード、および外部ストレージを使う大容量ファイル保存（※サークルアイコンのみブラウザ側で軽量圧縮してDB保存）
2. 早稲田生以外の投稿（投稿は早稲田メールのアカウントに限る）
3. シラバスの自動取り込み（規約を確認するまでは、授業データは手動または承認制で登録する）

---

## 実装済みの主な機能

- **授業検索・詳細・ランキング**
  - 学部・学期・曜日時限・キーワードでの絞り込み、開講学期・抽選バッジ表示
  - **3軸評価**：単位の取りやすさ（★）／授業の面白さ（♥）／成績の良さ（👑）
  - 口コミの投稿・編集・削除・通報、未登録授業のリクエスト
- **マイページ（`/mypage`）**
  - 所属サークルの達成率・残り件数プログレスバー表示
  - 投稿済み口コミの管理、お気に入り授業＆履修メモ管理
- **サークルチーム＆目標レビュー数管理（`/circles`, `/join/[code]`）**
  - 代表者申請 → 管理者承認で専用招待URL（`/join/[code]`）を発行（兼サー対応）
  - 本文10文字以上の有効口コミを自動集計し、メンバー別ランキングを表示
  - 招待URLコピー＆進捗入り「LINE共有文」コピー、代表者によるサークルアイコン設定（自動クロップ＆圧縮）
  - 登録・申請中サークルの検索、一般メンバーの2段階確認付き脱退
- **管理者ダッシュボード（`/admin`）**
  - 申請中サークルの検索・承認（招待URL有効化＆代表者へ自動通知）／見送り
  - 未達成フィルタ・達成率ソート・目標レビュー数＆締切日のインライン編集
  - 代表者／メンバー全員へのアプリ内通知（ヘッダー未読バッジ表示）＋ 任意で **Discord Webhook** 同時送信
  - 画面上からの管理者権限の付与・解除

---

## 環境構築（はじめて触る人向け）

### 1. 依存パッケージのインストール
```bash
bun install
```

### 2. 環境変数の設定
`.env.example` をコピーして `.env.local` を作成し、必要な値を入力します（`.env.local` は絶対に Git にコミットしないでください）。

```bash
cp .env.example .env.local
```

```env
# Neon（PostgreSQL）の接続URL
DATABASE_URL="postgresql://..."

# Auth.js 認証設定（.env.example の Google OAuth 関連キーも合わせて設定）
AUTH_SECRET="..."

# 固定管理者にする早稲田メールアドレス（カンマ区切りで複数指定可）
ADMIN_EMAILS="admin1@waseda.jp,admin2@waseda.jp"
```

### 3. DBスキーマの反映と起動
```bash
bunx drizzle-kit push
bun run dev
```

ブラウザで `http://localhost:3000` を開けば動作確認できます。

---

## 技術スタックと選定理由

| 部分 | 採用 | 理由 |
|---|---|---|
| 言語 | TypeScript | 型があるので書き間違いに早く気づける |
| ランタイム / パッケージ管理 | Bun | インストールやコマンド実行が高速 |
| フロントエンド／バックエンド | Next.js（App Router） | 画面と裏側の処理（Server Components / Server Actions）を1つにまとめて管理を楽にする |
| スタイリング / UI | Tailwind CSS / Lucide / Sonner | 一貫したデザイン・アイコン・トースト通知を素早く組める |
| データベース | PostgreSQL（Neon） | 表の形でデータを扱う定番。DBだけのサービスなので、ログインや権限の仕組みを自分たちで書いて理解できる |
| DB操作 | Drizzle ORM | TypeScriptでDBを扱え、表の設計をファイルでGit管理できる |
| ログイン | Auth.js | Googleログイン＋メールアドレスの確認で、早稲田生だけが投稿できるようにする |
| Linter / Formatter | Biome | コードの書き方やアクセシビリティのルールを自動チェックできる |
| 公開 | Vercel | GitHubにpushするだけで公開できる |

**採用しなかったもの**：
- **Supabase**：ログイン・権限の肩代わりが多く、仕組みが見えにくいため
- **Cloudflare R2 / S3**：口コミに画像・動画アップロードがなく、サークルアイコンも軽量圧縮してDB保存できるため
- **CDN**：Vercelに内蔵されているため

---

## このサイトの仕組み（全体像）

1. **データの読み取り（Server Components）**  
   各ページの `page.tsx` はサーバー側で実行され、`getDb()`（Drizzle ORM）で Neon から直接データを取得します。認証や DB 取得を行う動的エリアは `<Suspense>` でラップして Partial Prerender に対応させています。
2. **画面の操作（Client Components）**  
   検索フォーム・モーダル・ボタン操作などブラウザ上で動く部品だけ、ファイル先頭に `"use client"` を書いて `src/components/` に切り出しています。
3. **データの書き込み（Server Actions）**  
   口コミ投稿・サークル申請・承認・通知送信などの DB 更新処理は、`src/app/actions/` に `"use server"` 付きの関数としてまとめています。更新後に `revalidatePath()` を呼ぶことで画面が最新表示に切り替わります。
4. **ログインと管理者権限**  
   `src/auth.ts` で早稲田メール認証を行い、管理者操作は毎回サーバー側の `requireAdminUser()` で検証します。
5. **サークルアイコンの保存**  
   `CircleAvatar.tsx` 内で画像を `160×160px` の正方形に自動トリミング・圧縮し、サーバー側で形式とサイズを検証したうえで DB（`circles.icon_url`）に保存しています。

---

## フォルダ構成＆逆引きガイド

まずは次の **4つの箱** だけ覚えればコード全体を追えます。

- **`src/app/`**：URLと1対1で対応する「ページ画面」＋「データ更新処理（`actions/`）」
- **`src/components/`**：検索欄・モーダル・ボタンなどの「UI部品」
- **`src/db/`**：データベースの表定義（`schema.ts`）と接続（`index.ts`）
- **`src/lib/`・`src/auth.ts`**：ログイン判定や集計など、裏側で使う共通ロジック

### やりたいこと別：最初に開くファイル逆引き表

| やりたいこと | 最初に見るファイル |
| :--- | :--- |
| ヘッダー・フッター・全ページ共通レイアウトを変えたい | `src/app/layout.tsx` / `src/app/globals.css` |
| トップページの検索やランキングを直したい | `src/app/page.tsx` → `TopCourseExplorer.tsx` / `SearchSection.tsx` / `RankingSection.tsx` |
| 授業詳細・口コミ投稿まわりを直したい | `src/app/courses/[id]/` / `src/app/class-detail/[id]/` / `ReviewModal.tsx` / `ReviewListClient.tsx` |
| マイページの表示やタブを変えたい | `src/app/mypage/page.tsx` → `src/components/MypageTabs.tsx` |
| サークル申請・進捗・アイコン機能を触りたい | `src/app/circles/page.tsx` / `src/components/CirclesClient.tsx` / `src/app/actions/circles.ts` |
| 管理者画面（承認・通知・権限）を触りたい | `src/app/admin/page.tsx` / `src/components/AdminDashboardClient.tsx` |
| DBに新しいカラムやテーブルを足したい | `src/db/schema.ts`（編集後に `bunx drizzle-kit push`） |
| 早稲田メール認証・ログイン周りを変えたい | `src/auth.ts` / `src/app/login/` / `src/app/api/` |

### ディレクトリ全体マップ

```text
.
├── docs/                       # プロジェクトの進め方・設計メモ
├── public/                     # 画像などの静的ファイル
├── drizzle.config.ts           # Drizzle Kit 設定
├── components.json             # UIコンポーネント設定
├── .env.example                # 環境変数の見本
└── src/
    ├── auth.ts                 # Auth.js ログイン認証設定
    │
    ├── app/                    # 【画面（URL）とサーバー処理】
    │   ├── layout.tsx          # 全ページ共通の枠（ヘッダー・未読通知バッジ・管理導線・フッター）
    │   ├── globals.css         # 全体CSS（Tailwind CSS）
    │   ├── page.tsx            # トップページ（ / ）
    │   │
    │   ├── courses/[id]/       # 授業詳細ページ（ /courses/123 ）
    │   ├── class-detail/[id]/  # 授業詳細ルート（ /class-detail/123 ）
    │   ├── rankings/           # ランキング一覧（ /rankings ）
    │   ├── mypage/             # マイページ（ /mypage ）
    │   ├── login/              # ログイン画面（ /login ）
    │   ├── register/           # 新規登録画面（ /register ）
    │   │
    │   ├── circles/            # サークル進捗・申請・検索（ /circles ）
    │   ├── join/[code]/        # 招待リンク参加画面（ /join/xxxx ）
    │   ├── admin/              # 管理者ダッシュボード（ /admin ）
    │   │
    │   ├── actions/            # Server Actions（DB更新処理）
    │   │   └── circles.ts      # サークル申請・参加・脱退・承認・通知・権限管理
    │   └── api/                # API Routes（Auth.js コールバック等）
    │
    ├── components/             # 【UI部品】（※実際は直下に配置）
    │   ├── ui/                 # 共通UIパーツ（Sonner トースト通知等）
    │   │
    │   │ # --- ヘッダー・トップ・検索・ランキング ---
    │   ├── HeaderSearch.tsx        # ヘッダー検索バー
    │   ├── TopCourseExplorer.tsx   # トップページの検索〜一覧の親
    │   ├── SearchSection.tsx       # 学部・曜日時限・キーワード絞り込み
    │   ├── RankingSection.tsx      # 人気・楽単・面白さランキング
    │   │
    │   │ # --- 授業詳細・評価・口コミ ---
    │   ├── CourseQuickActions.tsx  # お気に入り等のクイック操作
    │   ├── CourseRequestModal.tsx  # 未登録授業のリクエストモーダル
    │   ├── SemesterBadge.tsx       # 学期・抽選バッジ
    │   ├── ReviewButton.tsx        # 口コミ投稿モーダルを開くボタン
    │   ├── ReviewModal.tsx         # 口コミの新規投稿・編集フォーム
    │   ├── ReviewListClient.tsx    # 口コミ一覧表示
    │   ├── ReportButton.tsx        # 口コミ通報ボタン
    │   ├── PopupButton.tsx         # ポップアップ用ボタン
    │   ├── stars.tsx               # ★（単位の取りやすさ）表示
    │   ├── hearts.tsx              # ♥（授業の面白さ）表示
    │   ├── crowns.tsx              # 👑（成績の良さ）表示
    │   ├── fav.tsx                 # お気に入りボタン
    │   │
    │   │ # --- マイページ ---
    │   ├── MypageTabs.tsx          # マイページのタブ切り替え
    │   │
    │   │ # --- サークル・管理者画面 ---
    │   ├── CirclesClient.tsx       # サークル一覧・申請フォーム・検索UI
    │   ├── CircleAvatar.tsx        # サークルアイコン表示＆自動圧縮アップローダー
    │   ├── JoinCircleButton.tsx    # 招待参加ボタン
    │   └── AdminDashboardClient.tsx# 管理者ダッシュボード（進捗・承認・権限）
    │
    ├── db/                     # 【データベース関連】
    │   ├── index.ts            # Neon への接続関数 getDb()
    │   └── schema.ts           # テーブル定義（users, courses, reviews, circles 等）
    │
    ├── lib/                    # 【共通ロジック】
    │   └── circles.ts          # 管理者判定（requireAdminUser）・サークル進捗集計
    │
    └── data/                   # 開発・初期シード用データ
```

---

## データベース設計（主要テーブル）

| テーブル名 | 役割 | 主なカラム |
|---|---|---|
| `users` | ユーザー・権限管理 | `id`, `name`, `email`, `role`（`user` / `admin`） |
| `courses` | 授業マスタ | `id`, `name`, `faculty`, `semester`, `day`, `period`, `teacher` |
| `reviews` | 授業口コミ・3軸評価 | `id`, `courseId`, `userId`, `easy`, `interesting`, `gradeScore`, `text`, `tags`, `helpful` |
| `favorites` | お気に入り＆履修メモ | `id`, `courseId`, `userId`, `memo` |
| `circles` | サークルチーム定義 | `id`, `name`, `description`, `status`, `inviteCode`, `targetReviews`, `deadline`, `leaderUserId`, `iconUrl`, `webhookUrl` |
| `circle_members` | サークル所属関係 | `id`, `circleId`, `userId`, `role`（`circleId` + `userId` でユニーク制約） |
| `notifications` | アプリ内通知・未読管理 | `id`, `userId`, `circleId`, `title`, `body`, `isRead`, `createdAt` |

---

## 開発ルール・作業フロー

### 機能を追加・修正するときの基本ルール
1. **表示（Server）と操作（Client）を分ける**  
   DB取得は `page.tsx` 側で行い、props で `src/components/` の Client Component に渡します。認証や DB 参照を含む非同期コンポーネントは `<Suspense>` で囲みます。
2. **DB を変えたら必ず反映する**  
   `src/db/schema.ts` を編集したら、忘れずに `bunx drizzle-kit push` を実行します。
3. **コミット・PR 前の確認コマンド**  
   作業が終わったら、本番ビルドが通ることを確認してから push してください。
   ```bash
   bun run build
   ```

### 管理者権限の増やし方
- **通常メンバーを管理者に追加・解除する（推奨）**  
  対象者に一度早稲田メールでログインしてもらった後、管理者が `/admin` の「権限管理」タブから **「管理者にする／解除」** をクリックします。
- **固定管理者を設定する（解除不可・事前設定向け）**  
  `.env.local`（本番環境では Vercel の環境変数）の `ADMIN_EMAILS` にメールアドレスをカンマ区切りで追記し、開発サーバー再起動または再デプロイします。

---

## よくあるつまずき・対処法

- **新しく作ったファイルが VS Code で「モジュールが見つかりません」と赤波線になる**  
  `bun run build` が通っていればパスは正常です。VS Code で `Ctrl + Shift + P` → `TypeScript: TS サーバーを再起動` を実行すると解消します。
- **`.env.local` を書き換えたのに管理者ボタンが出ない**  
  環境変数の変更は起動中のサーバーには即反映されません。ターミナルで `Ctrl + C` して `bun run dev` をやり直してください。
- **Biome で `<label>` のエラーが出る**  
  フォームの `<label>` と `<input>` は必ず `htmlFor` と `id` で紐づけるルールになっています（入力欄と無関係な見出しには `<p>` を使います）。
