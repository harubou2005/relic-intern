# それ、ホント？ — AI見極め力育成プロジェクト

AIの「もっともらしいウソ」を **疑う → 調べる → 説明する** の3ステップで見抜く、小学生向けのWeb教材です。
先生用の画面には、クラス全員の思考プロセスがリアルタイムに集まり、45分授業の進行・ふり返り・観点別評価に使えます。

## 3つのレベル

| レベル | 内容 | ひらく条件 |
| --- | --- | --- |
| 1 | 用意されたクイズでまちがいを見ぬく | 最初から |
| 2 | 自分で質問を作り、AIの答え（正しいことも、まちがいのこともある）を確かめる | レベル1を2問クリア |
| 3 | AIと会話し、どこかに1つまざるまちがいを見つけて調べる | レベル2を1回クリア |

条件は `src/lib/levels.ts` の `NEED` で変えられます。
レベル2・3は、APIキーを設定すると本物のAI（Claude）が答えます。キーがないときは `src/data/mock/aiTopics.ts` の台本で動きます。

## 公開する（おためし版）

Netlify でこのリポジトリを読み込むと、`netlify.toml` の設定で公開される。AIは台本で動き、記録は開いた人のブラウザの中だけに残る（端末どうしの同期には Supabase が必要）。

## AIにつなぐ

1. [Claude Console](https://platform.claude.com/) でAPIキーを作る（有料。使いすぎを防ぐため、利用額の上限も設定する）
2. `.env.example` を `.env.local` という名前でコピーし、`ANTHROPIC_API_KEY=` のあとにキーを貼る
3. `npm run dev` を起動し直す

| 場面 | AIがすること |
| --- | --- |
| レベル2の質問 | 3〜4文で答える。約半分の回で、1文だけまちがいをまぜる |
| レベル3の会話 | 4回答える。2回目以降のどこかで1回まちがえる |
| 調べる | Web検索で事実を確かめ、実在ページの要約と答え合わせを作る。練習用の架空の投稿も1つ加える |

- 処理は `server/ai.ts`、つなぎこみは `server/vite-plugin.ts`。キーはサーバー側だけで使い、ブラウザには渡さない
- 健康・安全に関わる話題には、まちがいを入れないよう指示している
- `/api/ai` は手元の開発用。`npm run build` の成果物には含まれない。公開するときは、ログイン確認と回数制限を付けて Supabase Edge Functions などに置く
- StackBlitz などの公開プロジェクトにはキーを書かない
- 使用モデル Claude Opus 5.6 は、送信内容が30日間保存される。児童の入力が外部に送られるため、学校で使う前に規約と個人情報の扱いを確認する

データはモックで、ブラウザの localStorage に保存されます。

## 動かし方

```bash
npm install
```

```bash
npm run dev
```

- 児童：クラスコード `5210` → 番号を選ぶ
- 先生：ログイン画面でそのまま「ログイン」
- 同じブラウザの2つのタブで児童と先生を開くと、操作がすぐに反映されます
- 先生画面のメニュー →「デモデータを初期化」で最初の状態にもどせます

## 技術スタック

| 用途 | 採用 |
| --- | --- |
| UI | React 18 + TypeScript |
| ビルド | Vite 6（Bolt でそのまま動く構成） |
| スタイル | Tailwind CSS 3 |
| UI部品 | shadcn/ui 方式（Radix UI）、lucide-react、sonner |
| ルーティング | React Router 7 |
| サーバーデータ | TanStack Query 5 |
| 端末ごとの状態 | Zustand 5（ログイン中の児童、ふりがな、電子黒板モード） |
| フォント | BIZ UDPゴシック、M PLUS Rounded 1c（アプリに同梱。外部通信なし） |
| AI | Claude API（`@anthropic-ai/sdk`、Web検索つき） |
| バックエンド | 今後 Supabase（Auth / Postgres / Realtime） |

## サイトマップ

```text
/                               トップ（体験つきの紹介、児童・先生の入口）
├─ /join                        クラスコード入力 → 番号を選ぶ
├─ /play                        ミッションえらび（今日の授業 + 自主学習）
│  ├─ /play/ask                 レベル2：自分の質問をAIに聞く
│  ├─ /play/chat                レベル3：会話の話題をえらぶ
│  ├─ /play/:missionId          疑う → 調べる → 説明する
│  ├─ /play/:missionId/result   結果・答え合わせ
│  └─ /play/notebook            見ぬきノート（自分の説明、先生のコメント）
├─ /teacher/login               先生用ログイン
└─ /teacher                     ホーム（授業の状況、クラスコード、これまでの授業）
   ├─ /teacher/lesson           授業の進行（45分タイマー、全員の進み具合）
   ├─ /teacher/review/:lessonId ふり返り（どこを疑った・何で調べた・どう説明した）
   ├─ /teacher/students         児童の記録（評価一覧、CSV書き出し）
   │  └─ /teacher/students/:id  思考プロセスの詳細と観点別評価
   └─ /teacher/missions         教材（答えと解説、授業をはじめる）
```

## 構成

```text
src/
  types/domain.ts       テーブルと対応する型（snake_case）
  data/repository.ts    画面とデータの境界になるインターフェース
  data/index.ts         使うリポジトリの切り替え
  data/mock/            教材、モックデータ、クラスメイトの自動進行
  hooks/                TanStack Query のフック
  store/session.ts      端末ごとの状態
  components/ layouts/ pages/
```

## Supabase への移行

1. `types/domain.ts` をもとにテーブルを作る
   `classes` / `students` / `missions` / `mission_segments` / `mission_sources` / `mission_answers` / `source_answers` / `lessons` / `attempts` / `doubts` / `source_views` / `explanations` / `evaluations`
2. `Repository` を満たす `supabaseRepository` を作り、`data/index.ts` で差し替える（`subscribe` は Realtime の `postgres_changes`）
3. `store/session.ts` の `studentId` / `teacherSignedIn` / `TEACHER_CLASS_ID` を Supabase Auth のセッションに置き換える
4. `TeacherLayout.tsx` の `startClassroomDemo` と `resetDemo`、`data/mock/` を外す
5. `server/ai.ts` の `handleAi` を Edge Function に移し、返事と正解データはサーバー側で `missions` などに保存する（会話は `chat_messages`）

RLS で必ず守ること：

- `mission_answers` と `source_answers` は、先生と提出済みの児童だけが読める（現在のモックでは正解もブラウザに含まれるため、開発者ツールで見えます）
- 児童は自分の `attempts` とその子テーブルだけを読み書きでき、`evaluations` は書きこめない
- 先生は自分のクラスのデータだけを読める

## 教材について

資料の本文は、公開されている事実をもとに授業用に書きおこした要約で、各機関の文章の引用ではありません。授業で使う前に、内容を確認してください。
