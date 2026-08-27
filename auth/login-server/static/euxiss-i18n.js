/*
 * EUXISS landing-page internationalization (i18n) engine.
 *
 * How it works
 * ------------
 * The English markup in euxiss/index.html is the single source of truth. This
 * engine ONLY mutates the DOM when the active locale is NOT English, applying
 * translations from DICT to a fixed set of CSS-selector rules (RULES). That
 * keeps every English animation / decorative markup untouched and makes the
 * whole thing additive and low-risk.
 *
 * Locale resolution order:  URL path (/zh/, /pt-br/ ...)  ->  ?lang=xx
 *                           ->  localStorage "euxiss_lang"  ->  "en"
 *
 * To add a string: give it a key here, add translations under each locale in
 * DICT, and add one entry to RULES pointing a CSS selector at that key.
 */
(function () {
  "use strict";

  var SUPPORTED = ["en", "zh", "ja", "ko", "de", "fr", "ru", "es", "pt-br", "it", "tr", "ar"];
  var RTL = { ar: true };

  /* ---------------------------------------------------------------------- */
  /* Translations. English is intentionally omitted (the DOM already is EN). */
  /* ---------------------------------------------------------------------- */
  var DICT = {
    /* =========================== 简体中文 =========================== */
    zh: {
      "meta.title": "EUXISS 我的世界 — Free Fire 私人服务器 | 官方 Free Fire 私服门户",
      "meta.description": "EUXISS Free Fire 私人服务器 — 下载 Free Fire 私服客户端，享受无限钻石与免费访问密钥。下载官方游戏客户端 APK/XAPK，生成访问密钥，加入低延迟对战。",
      "nav.home": "首页",
      "nav.keys": "密钥",
      "nav.download": "下载",
      "nav.signIn": "登录",
      "nav.register": "注册",
      "nav.features": "功能",
      "nav.faq": "常见问题",
      "nav.privacy": "隐私",
      "nav.terms": "条款",
      "nav.downloadApk": "下载 APK",
      "nav.changeLang": "更改语言",
      "hero.tagline": "Free Fire 私人服务器 — 官方门户",
      "hero.title": "EUXISS 服务器。极致游戏体验，巅峰性能。",
      "hero.downloadApk": "下载游戏 APK",
      "hero.createAccount": "创建免费账户",
      "hero.instant": "即时",
      "about.kicker": "为什么选择 EUXISS 服务器？",
      "about.heading": "EUXISS 打造高性能的 Free Fire 私服基础设施，专为超低延迟、最高数据保护、专属锦标赛以及无与伦比的游戏体验而生 — 对所有玩家完全免费。",
      "cap.title": "只需 4 个简单步骤即可畅玩 EUXISS 服务器",
      "cap.lead": "注册账户 → 生成密钥 → 下载游戏 → 连接并开战",
      "cap.step1": "1. 在 auth.11-eleven.xyz 创建账户",
      "cap.step2": "2. 在密钥门户生成访问密钥",
      "cap.step3": "3. 下载 EUXISS Free Fire APK 安装包",
      "cap.step4": "4. 启动游戏，畅享超低延迟",
      "cap.registerFree": "免费注册",
      "testimonial.heading": "超过 <span style='color: var(--coral)'>10,000+</span> 名活跃玩家<br><span style='white-space: nowrap'>信赖 EUXISS Free Fire 服务器</span>",
      "testimonial.createAccount": "创建账户",
      "stats.title": "数字见证 EUXISS 服务器",
      "stats.activePlayers": "活跃玩家",
      "stats.uptime": "服务器在线率",
      "stats.fee": "订阅费用（100% 免费）",
      "stats.support": "全天候服务器支持",
      "stats.platform": "多平台兼容",
      "stats.downloadApkArrow": "下载 APK →",
      "stats.playNow": "立即游玩",
      "newsletter.title": "EUXISS 服务器公告",
      "newsletter.desc": "第一时间获取即将举办的服务器锦标赛、自定义活动、更新以及维护计划的通知。",
      "newsletter.subscribe": "订阅",
      "faq.title": "EUXISS 服务器常见问题解答",
      "faq.q1": "什么是 EUXISS 服务器？",
      "faq.a1": "EUXISS 是一个专属的 Free Fire 私人服务器，提供流畅、独特且增强的游戏体验，拥有低延迟、自定义房间和专属锦标赛功能。",
      "faq.q2": "EUXISS 是免费的吗？",
      "faq.a2": "是的！EUXISS 100% 免费畅玩。没有任何强制订阅或隐藏费用。只需注册账户、获取访问密钥并下载游戏 APK 即可。",
      "faq.q3": "我该如何开始游玩？",
      "faq.a3": "1. 在 <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a> 创建免费账户。<br>2. 在 <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a> 生成访问密钥。<br>3. 从 <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a> 下载游戏客户端。<br>4. 打开游戏，验证密钥，即可畅玩！",
      "faq.q4": "支持哪些平台和模拟器？",
      "faq.a4": "EUXISS 支持所有现代 Android 手机和平板（Android 7 及以上）。在 PC 上，你可以使用 BlueStacks、LDPlayer、Nox 或任何标准 Android 模拟器游玩。",
      "faq.q5": "什么是访问密钥？为什么我需要它？",
      "faq.a5": "访问密钥是唯一的身份验证令牌，可将你的游戏客户端安全连接到 EUXISS 服务器网络。你可以随时在密钥门户生成或续期密钥。",
      "faq.q6": "我的玩家账户和数据安全吗？",
      "faq.a6": "安全。我们为身份验证和账户管理采用了强大的加密协议。你的账户数据始终安全并受到保护。",
      "footer.tagline": "EUXISS Free Fire 私人服务器官方门户 — 提供高性能、可靠性与安全性。",
      "footer.portals": "门户",
      "footer.platforms": "平台",
      "footer.community": "社区",
      "footer.legal": "法律",
      "footer.downloadApk": "下载 APK",
      "footer.accessKeys": "访问密钥",
      "footer.signIn": "登录",
      "footer.registerAccount": "注册账户",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks（PC）",
      "footer.ldplayer": "LDPlayer（PC）",
      "footer.discord": "Discord 社区",
      "footer.faqHelp": "常见问题与帮助",
      "footer.keyMgmt": "密钥管理",
      "footer.privacy": "隐私政策",
      "footer.terms": "服务条款",
      "footer.cookies": "Cookie 政策",
      "footer.privacyChoices": "隐私选择",
      "footer.builtOpen": "开放构建"
    },

    /* =========================== 日本語 =========================== */
    ja: {
      "meta.title": "EUXISS Free Fire — Free Fire プライベートサーバー | 公式 Free Fire プライベートサーバー",
      "meta.description": "EUXISS Free Fire プライベートサーバー — 無制限のダイヤと無料アクセスキーで Free Fire プライベートサーバークライアントをダウンロード。公式ゲームクライアント APK/XAPK を入手し、アクセスキーを生成して低遅延マッチに参加しよう。",
      "nav.home": "ホーム",
      "nav.keys": "キー",
      "nav.download": "ダウンロード",
      "nav.signIn": "ログイン",
      "nav.register": "登録",
      "nav.features": "機能",
      "nav.faq": "よくある質問",
      "nav.privacy": "プライバシー",
      "nav.terms": "規約",
      "nav.downloadApk": "APK をダウンロード",
      "nav.changeLang": "言語を変更",
      "hero.tagline": "Free Fire プライベートサーバー — 公式ポータル",
      "hero.title": "EUXISS SERVER。最高のパフォーマンスで究極のゲーム体験を。",
      "hero.downloadApk": "ゲーム APK をダウンロード",
      "hero.createAccount": "無料アカウントを作成",
      "hero.instant": "即時",
      "about.kicker": "なぜ EUXISS サーバーなのか？",
      "about.heading": "EUXISS は、超低遅延・最大限のデータ保護・限定トーナメント、そして比類なきゲーム体験のために構築された高性能な Free Fire プライベートサーバー基盤を提供します — すべてのプレイヤーに完全無料で。",
      "cap.title": "4 つの簡単なステップで EUXISS サーバーを始めよう",
      "cap.lead": "アカウント登録 → キー生成 → ゲームをダウンロード → 接続してバトル",
      "cap.step1": "1. auth.11-eleven.xyz でアカウントを作成",
      "cap.step2": "2. キーポータルでアクセスキーを生成",
      "cap.step3": "3. EUXISS Free Fire APK ビルドをダウンロード",
      "cap.step4": "4. ゲームを起動し、超低遅延を楽しもう",
      "cap.registerFree": "無料で登録",
      "testimonial.heading": "<span style='color: var(--coral)'>10,000+</span> 人以上のアクティブプレイヤーが<br><span style='white-space: nowrap'>EUXISS Free Fire サーバーを信頼</span>",
      "testimonial.createAccount": "アカウントを作成",
      "stats.title": "数字で見る EUXISS サーバー",
      "stats.activePlayers": "アクティブプレイヤー",
      "stats.uptime": "サーバー稼働率",
      "stats.fee": "月額料金（100% 無料）",
      "stats.support": "24時間365日サーバーサポート",
      "stats.platform": "マルチプラットフォーム対応",
      "stats.downloadApkArrow": "APK をダウンロード →",
      "stats.playNow": "今すぐプレイ",
      "newsletter.title": "EUXISS サーバーのお知らせ",
      "newsletter.desc": "今後のサーバートーナメント、カスタムイベント、アップデート、メンテナンス予定の通知を受け取りましょう。",
      "newsletter.subscribe": "登録する",
      "faq.title": "EUXISS サーバー FAQ — よくある質問",
      "faq.q1": "EUXISS サーバーとは何ですか？",
      "faq.a1": "EUXISS は専用の Free Fire プライベートサーバーで、低 ping・カスタムルーム・専用トーナメント機能を備え、スムーズで限定的、かつ強化されたゲーム体験を提供します。",
      "faq.q2": "EUXISS は無料でプレイできますか？",
      "faq.a2": "はい！EUXISS は 100% 無料でプレイできます。必須のサブスクリプションや隠れた料金は一切ありません。アカウントを登録し、アクセスキーを取得して、ゲーム APK をダウンロードするだけです。",
      "faq.q3": "どうやって始めればいいですか？",
      "faq.a3": "1. <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a> で無料アカウントを作成します。<br>2. <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a> でアクセスキーを生成します。<br>3. <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a> からゲームクライアントをダウンロードします。<br>4. ゲームを開き、キーを認証してプレイ！",
      "faq.q4": "対応しているプラットフォームやエミュレーターは？",
      "faq.a4": "EUXISS は最新の Android スマートフォンとタブレット（Android 7 以降）すべてに対応しています。PC では BlueStacks、LDPlayer、Nox などの標準的な Android エミュレーターでプレイできます。",
      "faq.q5": "アクセスキーとは何ですか？なぜ必要なのですか？",
      "faq.a5": "アクセスキーは、ゲームクライアントを EUXISS サーバーネットワークに安全に接続する固有の認証トークンです。キーポータルでいつでも生成・更新できます。",
      "faq.q6": "プレイヤーアカウントとデータは安全ですか？",
      "faq.a6": "はい。認証とアカウント管理に堅牢な暗号化プロトコルを採用しています。あなたのアカウントデータは安全に保護されます。",
      "footer.tagline": "EUXISS Free Fire プライベートサーバーの公式ポータル — 高いパフォーマンス、信頼性、セキュリティをお届けします。",
      "footer.portals": "ポータル",
      "footer.platforms": "プラットフォーム",
      "footer.community": "コミュニティ",
      "footer.legal": "法的情報",
      "footer.downloadApk": "APK をダウンロード",
      "footer.accessKeys": "アクセスキー",
      "footer.signIn": "ログイン",
      "footer.registerAccount": "アカウント登録",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks（PC）",
      "footer.ldplayer": "LDPlayer（PC）",
      "footer.discord": "Discord コミュニティ",
      "footer.faqHelp": "FAQ・ヘルプ",
      "footer.keyMgmt": "キー管理",
      "footer.privacy": "プライバシーポリシー",
      "footer.terms": "利用規約",
      "footer.cookies": "Cookie ポリシー",
      "footer.privacyChoices": "プライバシー設定",
      "footer.builtOpen": "オープンに開発"
    },

    /* =========================== 한국어 =========================== */
    ko: {
      "meta.title": "EUXISS Free Fire — Free Fire 프라이빗 서버 | 공식 Free Fire 프라이빗 서버",
      "meta.description": "EUXISS Free Fire 프라이빗 서버 — 무제한 다이아와 무료 액세스 키로 Free Fire 프라이빗 서버 클라이언트를 다운로드하세요. 공식 게임 클라이언트 APK/XAPK를 받고, 액세스 키를 생성해 저지연 매치에 참여하세요.",
      "nav.home": "홈",
      "nav.keys": "키",
      "nav.download": "다운로드",
      "nav.signIn": "로그인",
      "nav.register": "회원가입",
      "nav.features": "기능",
      "nav.faq": "자주 묻는 질문",
      "nav.privacy": "개인정보",
      "nav.terms": "약관",
      "nav.downloadApk": "APK 다운로드",
      "nav.changeLang": "언어 변경",
      "hero.tagline": "Free Fire 프라이빗 서버 — 공식 포털",
      "hero.title": "EUXISS SERVER. 최고의 성능으로 완성한 궁극의 게임 경험.",
      "hero.downloadApk": "게임 APK 다운로드",
      "hero.createAccount": "무료 계정 만들기",
      "hero.instant": "즉시",
      "about.kicker": "왜 EUXISS 서버일까요?",
      "about.heading": "EUXISS는 초저지연, 최고 수준의 데이터 보호, 독점 토너먼트, 그리고 비할 데 없는 게임 경험을 위해 구축된 고성능 Free Fire 프라이빗 서버 인프라를 제공합니다 — 모든 플레이어에게 완전 무료입니다.",
      "cap.title": "4단계로 간단하게 EUXISS 서버를 시작하세요",
      "cap.lead": "계정 등록 → 키 생성 → 게임 다운로드 → 접속 후 전투",
      "cap.step1": "1. auth.11-eleven.xyz에서 계정을 만드세요",
      "cap.step2": "2. 키 포털에서 액세스 키를 생성하세요",
      "cap.step3": "3. EUXISS Free Fire APK 빌드를 다운로드하세요",
      "cap.step4": "4. 게임을 실행하고 초저지연을 즐기세요",
      "cap.registerFree": "무료 가입",
      "testimonial.heading": "<span style='color: var(--coral)'>10,000+</span>명 이상의 활성 플레이어가<br><span style='white-space: nowrap'>EUXISS Free Fire 서버를 신뢰합니다</span>",
      "testimonial.createAccount": "계정 만들기",
      "stats.title": "숫자로 보는 EUXISS 서버",
      "stats.activePlayers": "활성 플레이어",
      "stats.uptime": "서버 가동률",
      "stats.fee": "구독료 (100% 무료)",
      "stats.support": "연중무휴 서버 지원",
      "stats.platform": "멀티 플랫폼 호환",
      "stats.downloadApkArrow": "APK 다운로드 →",
      "stats.playNow": "지금 플레이",
      "newsletter.title": "EUXISS 서버 공지",
      "newsletter.desc": "예정된 서버 토너먼트, 맞춤 이벤트, 업데이트 및 점검 일정에 대한 알림을 받아보세요.",
      "newsletter.subscribe": "구독",
      "faq.title": "EUXISS 서버 FAQ — 자주 묻는 질문",
      "faq.q1": "EUXISS 서버란 무엇인가요?",
      "faq.a1": "EUXISS는 낮은 핑, 커스텀 룸, 전용 토너먼트 기능을 갖춰 매끄럽고 독점적이며 향상된 게임 경험을 제공하는 전용 Free Fire 프라이빗 서버입니다.",
      "faq.q2": "EUXISS는 무료로 즐길 수 있나요?",
      "faq.a2": "네! EUXISS는 100% 무료입니다. 필수 구독이나 숨겨진 요금이 전혀 없습니다. 계정을 등록하고 액세스 키를 받은 뒤 게임 APK를 다운로드하기만 하면 됩니다.",
      "faq.q3": "어떻게 시작하나요?",
      "faq.a3": "1. <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a>에서 무료 계정을 만드세요.<br>2. <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a>에서 액세스 키를 생성하세요.<br>3. <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a>에서 게임 클라이언트를 다운로드하세요.<br>4. 게임을 열고 키를 인증한 뒤 플레이하세요!",
      "faq.q4": "어떤 플랫폼과 에뮬레이터를 지원하나요?",
      "faq.a4": "EUXISS는 모든 최신 Android 스마트폰과 태블릿(Android 7 이상)을 지원합니다. PC에서는 BlueStacks, LDPlayer, Nox 또는 표준 Android 에뮬레이터로 플레이할 수 있습니다.",
      "faq.q5": "액세스 키란 무엇이며 왜 필요한가요?",
      "faq.a5": "액세스 키는 게임 클라이언트를 EUXISS 서버 네트워크에 안전하게 연결하는 고유 인증 토큰입니다. 키 포털에서 언제든지 생성하거나 갱신할 수 있습니다.",
      "faq.q6": "제 플레이어 계정과 데이터는 안전한가요?",
      "faq.a6": "네. 인증과 계정 관리를 위해 강력한 암호화 프로토콜을 적용합니다. 귀하의 계정 데이터는 안전하게 보호됩니다.",
      "footer.tagline": "EUXISS Free Fire 프라이빗 서버 공식 포털 — 높은 성능, 안정성, 보안을 제공합니다.",
      "footer.portals": "포털",
      "footer.platforms": "플랫폼",
      "footer.community": "커뮤니티",
      "footer.legal": "법적 고지",
      "footer.downloadApk": "APK 다운로드",
      "footer.accessKeys": "액세스 키",
      "footer.signIn": "로그인",
      "footer.registerAccount": "계정 등록",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Discord 커뮤니티",
      "footer.faqHelp": "FAQ 및 도움말",
      "footer.keyMgmt": "키 관리",
      "footer.privacy": "개인정보 처리방침",
      "footer.terms": "서비스 약관",
      "footer.cookies": "쿠키 정책",
      "footer.privacyChoices": "개인정보 선택",
      "footer.builtOpen": "오픈으로 제작"
    },

    /* =========================== Deutsch =========================== */
    de: {
      "meta.title": "EUXISS Free Fire — Free Fire Privater Server | Offizieller Free Fire Privatserver",
      "meta.description": "EUXISS Free Fire Privatserver — Lade den Free-Fire-Privatserver-Client mit unbegrenzten Diamanten und kostenlosen Zugangsschlüsseln herunter. Lade den offiziellen Spiel-Client als APK/XAPK, generiere Zugangsschlüssel und tritt Matches mit geringer Latenz bei.",
      "nav.home": "Startseite",
      "nav.keys": "Schlüssel",
      "nav.download": "Download",
      "nav.signIn": "Anmelden",
      "nav.register": "Registrieren",
      "nav.features": "Funktionen",
      "nav.faq": "FAQ",
      "nav.privacy": "Datenschutz",
      "nav.terms": "AGB",
      "nav.downloadApk": "APK herunterladen",
      "nav.changeLang": "Sprache ändern",
      "hero.tagline": "Free Fire Privatserver — Offizielles Portal",
      "hero.title": "EUXISS SERVER. Das ultimative Spielerlebnis mit Spitzenleistung.",
      "hero.downloadApk": "Spiel-APK herunterladen",
      "hero.createAccount": "Kostenloses Konto erstellen",
      "hero.instant": "Sofort",
      "about.kicker": "Warum EUXISS Server?",
      "about.heading": "EUXISS liefert eine leistungsstarke Free-Fire-Privatserver-Infrastruktur, gebaut für ultraniedrige Latenz, maximalen Datenschutz, exklusive Turniere und ein unvergleichliches Spielerlebnis — völlig kostenlos für alle Spieler.",
      "cap.title": "Starte in 4 einfachen Schritten auf dem EUXISS Server",
      "cap.lead": "Konto registrieren → Schlüssel generieren → Spiel herunterladen → Verbinden & Kämpfen",
      "cap.step1": "1. Erstelle dein Konto auf auth.11-eleven.xyz",
      "cap.step2": "2. Generiere deinen Zugangsschlüssel im Schlüssel-Portal",
      "cap.step3": "3. Lade die EUXISS Free Fire APK herunter",
      "cap.step4": "4. Starte das Spiel und genieße ultraniedriges Ping",
      "cap.registerFree": "Kostenlos registrieren",
      "testimonial.heading": "Über <span style='color: var(--coral)'>10.000+</span> aktive Spieler<br><span style='white-space: nowrap'>vertrauen dem EUXISS Free Fire Server</span>",
      "testimonial.createAccount": "Konto erstellen",
      "stats.title": "EUXISS Server in Zahlen",
      "stats.activePlayers": "Aktive Spieler",
      "stats.uptime": "Server-Verfügbarkeit",
      "stats.fee": "Abogebühr (100 % kostenlos)",
      "stats.support": "24/7 Server-Support",
      "stats.platform": "Plattformübergreifende Kompatibilität",
      "stats.downloadApkArrow": "APK herunterladen →",
      "stats.playNow": "Jetzt spielen",
      "newsletter.title": "EUXISS Server-Ankündigungen",
      "newsletter.desc": "Lass dich über kommende Server-Turniere, individuelle Events, Updates und Wartungspläne benachrichtigen.",
      "newsletter.subscribe": "Abonnieren",
      "faq.title": "EUXISS Server FAQ — Häufig gestellte Fragen",
      "faq.q1": "Was ist der EUXISS Server?",
      "faq.a1": "EUXISS ist ein dedizierter Free-Fire-Privatserver, der ein reibungsloses, exklusives und verbessertes Spielerlebnis mit niedrigem Ping, individuellen Räumen und speziellen Turnierfunktionen bietet.",
      "faq.q2": "Ist EUXISS kostenlos spielbar?",
      "faq.a2": "Ja! EUXISS ist zu 100 % kostenlos spielbar. Es gibt keine verpflichtenden Abos oder versteckten Gebühren. Registriere einfach ein Konto, hole dir deinen Zugangsschlüssel und lade die Spiel-APK herunter.",
      "faq.q3": "Wie fange ich an zu spielen?",
      "faq.a3": "1. Erstelle ein kostenloses Konto auf <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a>.<br>2. Generiere einen Zugangsschlüssel auf <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a>.<br>3. Lade den Spiel-Client von <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a> herunter.<br>4. Öffne das Spiel, authentifiziere deinen Schlüssel und spiele!",
      "faq.q4": "Welche Plattformen und Emulatoren werden unterstützt?",
      "faq.a4": "EUXISS unterstützt alle modernen Android-Smartphones und -Tablets (Android 7+). Auf dem PC kannst du mit BlueStacks, LDPlayer, Nox oder jedem gängigen Android-Emulator spielen.",
      "faq.q5": "Was sind Zugangsschlüssel und warum brauche ich einen?",
      "faq.a5": "Zugangsschlüssel sind einzigartige Authentifizierungs-Tokens, die deinen Spiel-Client sicher mit dem EUXISS-Servernetzwerk verbinden. Du kannst deinen Schlüssel jederzeit im Schlüssel-Portal generieren oder erneuern.",
      "faq.q6": "Sind mein Spielerkonto und meine Daten sicher?",
      "faq.a6": "Ja. Wir setzen robuste Verschlüsselungsprotokolle für Authentifizierung und Kontoverwaltung ein. Deine Kontodaten bleiben sicher und geschützt.",
      "footer.tagline": "Offizielles Portal für den EUXISS Free Fire Privatserver — für hohe Leistung, Zuverlässigkeit und Sicherheit.",
      "footer.portals": "Portale",
      "footer.platforms": "Plattformen",
      "footer.community": "Community",
      "footer.legal": "Rechtliches",
      "footer.downloadApk": "APK herunterladen",
      "footer.accessKeys": "Zugangsschlüssel",
      "footer.signIn": "Anmelden",
      "footer.registerAccount": "Konto registrieren",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Discord-Community",
      "footer.faqHelp": "FAQ & Hilfe",
      "footer.keyMgmt": "Schlüsselverwaltung",
      "footer.privacy": "Datenschutzrichtlinie",
      "footer.terms": "Nutzungsbedingungen",
      "footer.cookies": "Cookie-Richtlinie",
      "footer.privacyChoices": "Datenschutz-Einstellungen",
      "footer.builtOpen": "Offen entwickelt"
    },

    /* =========================== Français =========================== */
    fr: {
      "meta.title": "EUXISS Free Fire — Serveur privé Free Fire | Serveur privé Free Fire officiel",
      "meta.description": "Serveur privé EUXISS Free Fire — Téléchargez le client du serveur privé Free Fire avec des diamants illimités et des clés d'accès gratuites. Téléchargez le client de jeu officiel APK/XAPK, générez des clés d'accès et rejoignez des parties à faible latence.",
      "nav.home": "Accueil",
      "nav.keys": "Clés",
      "nav.download": "Télécharger",
      "nav.signIn": "Connexion",
      "nav.register": "S'inscrire",
      "nav.features": "Fonctionnalités",
      "nav.faq": "FAQ",
      "nav.privacy": "Confidentialité",
      "nav.terms": "Conditions",
      "nav.downloadApk": "Télécharger l'APK",
      "nav.changeLang": "Changer de langue",
      "hero.tagline": "Serveur privé Free Fire — Portail officiel",
      "hero.title": "EUXISS SERVER. L'expérience de jeu ultime avec des performances de pointe.",
      "hero.downloadApk": "Télécharger l'APK du jeu",
      "hero.createAccount": "Créer un compte gratuit",
      "hero.instant": "Instantané",
      "about.kicker": "Pourquoi le serveur EUXISS ?",
      "about.heading": "EUXISS offre une infrastructure de serveur privé Free Fire haute performance, conçue pour une latence ultra-faible, une protection maximale des données, des tournois exclusifs et une expérience de jeu inégalée — entièrement gratuite pour tous les joueurs.",
      "cap.title": "Lancez-vous sur le serveur EUXISS en 4 étapes simples",
      "cap.lead": "Créer un compte → Générer une clé → Télécharger le jeu → Se connecter et jouer",
      "cap.step1": "1. Créez votre compte sur auth.11-eleven.xyz",
      "cap.step2": "2. Générez votre clé d'accès dans le portail des clés",
      "cap.step3": "3. Téléchargez l'APK EUXISS Free Fire",
      "cap.step4": "4. Lancez le jeu et profitez d'un ping ultra-faible",
      "cap.registerFree": "Inscription gratuite",
      "testimonial.heading": "Plus de <span style='color: var(--coral)'>10 000+</span> joueurs actifs<br><span style='white-space: nowrap'>font confiance au serveur EUXISS Free Fire</span>",
      "testimonial.createAccount": "Créer un compte",
      "stats.title": "Le serveur EUXISS en chiffres",
      "stats.activePlayers": "Joueurs actifs",
      "stats.uptime": "Disponibilité du serveur",
      "stats.fee": "Frais d'abonnement (100 % gratuit)",
      "stats.support": "Support serveur 24h/24 et 7j/7",
      "stats.platform": "Compatibilité multiplateforme",
      "stats.downloadApkArrow": "Télécharger l'APK →",
      "stats.playNow": "Jouer maintenant",
      "newsletter.title": "Annonces du serveur EUXISS",
      "newsletter.desc": "Soyez informé des prochains tournois du serveur, des événements personnalisés, des mises à jour et des calendriers de maintenance.",
      "newsletter.subscribe": "S'abonner",
      "faq.title": "FAQ du serveur EUXISS — Questions fréquentes",
      "faq.q1": "Qu'est-ce que le serveur EUXISS ?",
      "faq.a1": "EUXISS est un serveur privé Free Fire dédié offrant une expérience de jeu fluide, exclusive et améliorée, avec un faible ping, des salles personnalisées et des fonctionnalités de tournoi spécialisées.",
      "faq.q2": "EUXISS est-il gratuit ?",
      "faq.a2": "Oui ! EUXISS est 100 % gratuit. Il n'y a aucun abonnement obligatoire ni frais cachés. Il suffit de créer un compte, d'obtenir votre clé d'accès et de télécharger l'APK du jeu.",
      "faq.q3": "Comment commencer à jouer ?",
      "faq.a3": "1. Créez un compte gratuit sur <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a>.<br>2. Générez une clé d'accès sur <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a>.<br>3. Téléchargez le client de jeu depuis <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a>.<br>4. Ouvrez le jeu, authentifiez votre clé et jouez !",
      "faq.q4": "Quelles plateformes et quels émulateurs sont pris en charge ?",
      "faq.a4": "EUXISS prend en charge tous les smartphones et tablettes Android modernes (Android 7+). Sur PC, vous pouvez jouer avec BlueStacks, LDPlayer, Nox ou tout émulateur Android standard.",
      "faq.q5": "Qu'est-ce qu'une clé d'accès et pourquoi en ai-je besoin ?",
      "faq.a5": "Les clés d'accès sont des jetons d'authentification uniques qui connectent en toute sécurité votre client de jeu au réseau du serveur EUXISS. Vous pouvez générer ou renouveler votre clé à tout moment dans le portail des clés.",
      "faq.q6": "Mon compte joueur et mes données sont-ils sécurisés ?",
      "faq.a6": "Oui. Nous mettons en œuvre des protocoles de chiffrement robustes pour l'authentification et la gestion des comptes. Vos données de compte restent sécurisées et protégées.",
      "footer.tagline": "Portail officiel du serveur privé EUXISS Free Fire — pour des performances élevées, une fiabilité et une sécurité optimales.",
      "footer.portals": "Portails",
      "footer.platforms": "Plateformes",
      "footer.community": "Communauté",
      "footer.legal": "Mentions légales",
      "footer.downloadApk": "Télécharger l'APK",
      "footer.accessKeys": "Clés d'accès",
      "footer.signIn": "Connexion",
      "footer.registerAccount": "Créer un compte",
      "footer.androidApk": "APK Android",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Communauté Discord",
      "footer.faqHelp": "FAQ et aide",
      "footer.keyMgmt": "Gestion des clés",
      "footer.privacy": "Politique de confidentialité",
      "footer.terms": "Conditions d'utilisation",
      "footer.cookies": "Politique relative aux cookies",
      "footer.privacyChoices": "Choix de confidentialité",
      "footer.builtOpen": "Développé en open source"
    },

    /* =========================== Русский =========================== */
    ru: {
      "meta.title": "EUXISS Free Fire — Приватный сервер Free Fire | Официальный приватный сервер Free Fire",
      "meta.description": "Приватный сервер EUXISS Free Fire — скачайте клиент приватного сервера Free Fire с безлимитными алмазами и бесплатными ключами доступа. Загрузите официальный игровой клиент APK/XAPK, создавайте ключи доступа и присоединяйтесь к матчам с низкой задержкой.",
      "nav.home": "Главная",
      "nav.keys": "Ключи",
      "nav.download": "Скачать",
      "nav.signIn": "Войти",
      "nav.register": "Регистрация",
      "nav.features": "Возможности",
      "nav.faq": "ЧаВо",
      "nav.privacy": "Конфиденциальность",
      "nav.terms": "Условия",
      "nav.downloadApk": "Скачать APK",
      "nav.changeLang": "Сменить язык",
      "hero.tagline": "Приватный сервер Free Fire — официальный портал",
      "hero.title": "EUXISS SERVER. Максимальный игровой опыт с пиковой производительностью.",
      "hero.downloadApk": "Скачать APK игры",
      "hero.createAccount": "Создать бесплатный аккаунт",
      "hero.instant": "Мгновенно",
      "about.kicker": "Почему сервер EUXISS?",
      "about.heading": "EUXISS предоставляет высокопроизводительную инфраструктуру приватного сервера Free Fire, созданную для сверхнизкой задержки, максимальной защиты данных, эксклюзивных турниров и непревзойдённого игрового опыта — абсолютно бесплатно для всех игроков.",
      "cap.title": "Начните играть на сервере EUXISS за 4 простых шага",
      "cap.lead": "Регистрация аккаунта → Создание ключа → Загрузка игры → Подключение и битва",
      "cap.step1": "1. Создайте аккаунт на auth.11-eleven.xyz",
      "cap.step2": "2. Создайте ключ доступа в портале ключей",
      "cap.step3": "3. Скачайте сборку EUXISS Free Fire APK",
      "cap.step4": "4. Запустите игру и наслаждайтесь сверхнизким пингом",
      "cap.registerFree": "Бесплатная регистрация",
      "testimonial.heading": "Более <span style='color: var(--coral)'>10 000+</span> активных игроков<br><span style='white-space: nowrap'>доверяют серверу EUXISS Free Fire</span>",
      "testimonial.createAccount": "Создать аккаунт",
      "stats.title": "Сервер EUXISS в цифрах",
      "stats.activePlayers": "Активные игроки",
      "stats.uptime": "Время работы сервера",
      "stats.fee": "Плата за подписку (100 % бесплатно)",
      "stats.support": "Поддержка сервера 24/7",
      "stats.platform": "Кроссплатформенная совместимость",
      "stats.downloadApkArrow": "Скачать APK →",
      "stats.playNow": "Играть сейчас",
      "newsletter.title": "Объявления сервера EUXISS",
      "newsletter.desc": "Получайте уведомления о предстоящих турнирах сервера, кастомных событиях, обновлениях и графиках технического обслуживания.",
      "newsletter.subscribe": "Подписаться",
      "faq.title": "ЧаВо сервера EUXISS — часто задаваемые вопросы",
      "faq.q1": "Что такое сервер EUXISS?",
      "faq.a1": "EUXISS — это выделенный приватный сервер Free Fire, предлагающий плавный, эксклюзивный и улучшенный игровой опыт с низким пингом, кастомными комнатами и специальными турнирными функциями.",
      "faq.q2": "Можно ли играть в EUXISS бесплатно?",
      "faq.a2": "Да! EUXISS на 100 % бесплатный. Нет обязательных подписок или скрытых платежей. Просто зарегистрируйте аккаунт, получите ключ доступа и скачайте APK игры.",
      "faq.q3": "Как начать играть?",
      "faq.a3": "1. Создайте бесплатный аккаунт на <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a>.<br>2. Создайте ключ доступа на <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a>.<br>3. Скачайте игровой клиент с <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a>.<br>4. Откройте игру, авторизуйте ключ и играйте!",
      "faq.q4": "Какие платформы и эмуляторы поддерживаются?",
      "faq.a4": "EUXISS поддерживает все современные смартфоны и планшеты на Android (Android 7+). На ПК вы можете играть через BlueStacks, LDPlayer, Nox или любой стандартный Android-эмулятор.",
      "faq.q5": "Что такое ключи доступа и зачем они нужны?",
      "faq.a5": "Ключи доступа — это уникальные токены аутентификации, которые безопасно подключают ваш игровой клиент к сети серверов EUXISS. Вы можете создать или обновить ключ в любое время в портале ключей.",
      "faq.q6": "В безопасности ли мой аккаунт и данные?",
      "faq.a6": "Да. Мы используем надёжные протоколы шифрования для аутентификации и управления аккаунтами. Данные вашего аккаунта остаются в безопасности и под защитой.",
      "footer.tagline": "Официальный портал приватного сервера EUXISS Free Fire — высокая производительность, надёжность и безопасность.",
      "footer.portals": "Порталы",
      "footer.platforms": "Платформы",
      "footer.community": "Сообщество",
      "footer.legal": "Правовая информация",
      "footer.downloadApk": "Скачать APK",
      "footer.accessKeys": "Ключи доступа",
      "footer.signIn": "Войти",
      "footer.registerAccount": "Регистрация аккаунта",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (ПК)",
      "footer.ldplayer": "LDPlayer (ПК)",
      "footer.discord": "Сообщество Discord",
      "footer.faqHelp": "ЧаВо и помощь",
      "footer.keyMgmt": "Управление ключами",
      "footer.privacy": "Политика конфиденциальности",
      "footer.terms": "Условия использования",
      "footer.cookies": "Политика использования файлов cookie",
      "footer.privacyChoices": "Настройки конфиденциальности",
      "footer.builtOpen": "Разработано открыто"
    },

    /* =========================== Español =========================== */
    es: {
      "meta.title": "EUXISS Free Fire — Servidor privado de Free Fire | Servidor privado oficial de Free Fire",
      "meta.description": "Servidor privado EUXISS Free Fire — Descarga el cliente del servidor privado de Free Fire con diamantes ilimitados y claves de acceso gratuitas. Descarga el cliente oficial del juego APK/XAPK, genera claves de acceso y únete a partidas de baja latencia.",
      "nav.home": "Inicio",
      "nav.keys": "Claves",
      "nav.download": "Descargar",
      "nav.signIn": "Iniciar sesión",
      "nav.register": "Registrarse",
      "nav.features": "Características",
      "nav.faq": "Preguntas frecuentes",
      "nav.privacy": "Privacidad",
      "nav.terms": "Términos",
      "nav.downloadApk": "Descargar APK",
      "nav.changeLang": "Cambiar idioma",
      "hero.tagline": "Servidor privado de Free Fire — Portal oficial",
      "hero.title": "EUXISS SERVER. La experiencia de juego definitiva con máximo rendimiento.",
      "hero.downloadApk": "Descargar APK del juego",
      "hero.createAccount": "Crear cuenta gratis",
      "hero.instant": "Instantáneo",
      "about.kicker": "¿Por qué el servidor EUXISS?",
      "about.heading": "EUXISS ofrece una infraestructura de servidor privado de Free Fire de alto rendimiento, creada para una latencia ultrabaja, máxima protección de datos, torneos exclusivos y una experiencia de juego inigualable, completamente gratis para todos los jugadores.",
      "cap.title": "Empieza en el servidor EUXISS en 4 sencillos pasos",
      "cap.lead": "Registrar cuenta → Generar clave → Descargar juego → Conectar y luchar",
      "cap.step1": "1. Crea tu cuenta en auth.11-eleven.xyz",
      "cap.step2": "2. Genera tu clave de acceso en el portal de claves",
      "cap.step3": "3. Descarga la APK de EUXISS Free Fire",
      "cap.step4": "4. Inicia el juego y disfruta de un ping ultrabajo",
      "cap.registerFree": "Regístrate gratis",
      "testimonial.heading": "Más de <span style='color: var(--coral)'>10 000+</span> jugadores activos<br><span style='white-space: nowrap'>confían en el servidor EUXISS Free Fire</span>",
      "testimonial.createAccount": "Crear cuenta",
      "stats.title": "El servidor EUXISS en cifras",
      "stats.activePlayers": "Jugadores activos",
      "stats.uptime": "Tiempo de actividad del servidor",
      "stats.fee": "Cuota de suscripción (100 % gratis)",
      "stats.support": "Soporte del servidor 24/7",
      "stats.platform": "Compatibilidad multiplataforma",
      "stats.downloadApkArrow": "Descargar APK →",
      "stats.playNow": "Jugar ahora",
      "newsletter.title": "Anuncios del servidor EUXISS",
      "newsletter.desc": "Recibe notificaciones sobre próximos torneos del servidor, eventos personalizados, actualizaciones y calendarios de mantenimiento.",
      "newsletter.subscribe": "Suscribirse",
      "faq.title": "Preguntas frecuentes del servidor EUXISS",
      "faq.q1": "¿Qué es el servidor EUXISS?",
      "faq.a1": "EUXISS es un servidor privado de Free Fire dedicado que ofrece una experiencia de juego fluida, exclusiva y mejorada, con ping bajo, salas personalizadas y funciones de torneo especializadas.",
      "faq.q2": "¿EUXISS es gratis?",
      "faq.a2": "¡Sí! EUXISS es 100 % gratuito. No hay suscripciones obligatorias ni tarifas ocultas. Solo tienes que registrar una cuenta, obtener tu clave de acceso y descargar la APK del juego.",
      "faq.q3": "¿Cómo empiezo a jugar?",
      "faq.a3": "1. Crea una cuenta gratuita en <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a>.<br>2. Genera una clave de acceso en <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a>.<br>3. Descarga el cliente del juego desde <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a>.<br>4. ¡Abre el juego, autentica tu clave y juega!",
      "faq.q4": "¿Qué plataformas y emuladores son compatibles?",
      "faq.a4": "EUXISS es compatible con todos los smartphones y tablets Android modernos (Android 7+). En PC, puedes jugar con BlueStacks, LDPlayer, Nox o cualquier emulador de Android estándar.",
      "faq.q5": "¿Qué son las claves de acceso y por qué necesito una?",
      "faq.a5": "Las claves de acceso son tokens de autenticación únicos que conectan de forma segura tu cliente de juego a la red de servidores EUXISS. Puedes generar o renovar tu clave en cualquier momento en el portal de claves.",
      "faq.q6": "¿Están seguros mi cuenta y mis datos de jugador?",
      "faq.a6": "Sí. Implementamos protocolos de cifrado robustos para la autenticación y la gestión de cuentas. Los datos de tu cuenta permanecen seguros y protegidos.",
      "footer.tagline": "Portal oficial del servidor privado EUXISS Free Fire — ofreciendo alto rendimiento, fiabilidad y seguridad.",
      "footer.portals": "Portales",
      "footer.platforms": "Plataformas",
      "footer.community": "Comunidad",
      "footer.legal": "Legal",
      "footer.downloadApk": "Descargar APK",
      "footer.accessKeys": "Claves de acceso",
      "footer.signIn": "Iniciar sesión",
      "footer.registerAccount": "Registrar cuenta",
      "footer.androidApk": "APK de Android",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Comunidad de Discord",
      "footer.faqHelp": "Preguntas frecuentes y ayuda",
      "footer.keyMgmt": "Gestión de claves",
      "footer.privacy": "Política de privacidad",
      "footer.terms": "Términos de servicio",
      "footer.cookies": "Política de cookies",
      "footer.privacyChoices": "Opciones de privacidad",
      "footer.builtOpen": "Desarrollado en abierto"
    },

    /* ======================= Português (Brasil) ======================= */
    "pt-br": {
      "meta.title": "EUXISS Free Fire — Servidor privado de Free Fire | Servidor privado oficial de Free Fire",
      "meta.description": "Servidor privado EUXISS Free Fire — Baixe o cliente do servidor privado de Free Fire com diamantes ilimitados e chaves de acesso gratuitas. Baixe o cliente oficial do jogo em APK/XAPK, gere chaves de acesso e entre em partidas de baixa latência.",
      "nav.home": "Início",
      "nav.keys": "Chaves",
      "nav.download": "Baixar",
      "nav.signIn": "Entrar",
      "nav.register": "Cadastrar",
      "nav.features": "Recursos",
      "nav.faq": "Perguntas frequentes",
      "nav.privacy": "Privacidade",
      "nav.terms": "Termos",
      "nav.downloadApk": "Baixar APK",
      "nav.changeLang": "Alterar idioma",
      "hero.tagline": "Servidor privado de Free Fire — Portal oficial",
      "hero.title": "EUXISS SERVER. A experiência de jogo definitiva com desempenho máximo.",
      "hero.downloadApk": "Baixar APK do jogo",
      "hero.createAccount": "Criar conta grátis",
      "hero.instant": "Instantâneo",
      "about.kicker": "Por que o servidor EUXISS?",
      "about.heading": "O EUXISS oferece uma infraestrutura de servidor privado de Free Fire de alto desempenho, construída para latência ultrabaixa, máxima proteção de dados, torneios exclusivos e uma experiência de jogo incomparável — totalmente grátis para todos os jogadores.",
      "cap.title": "Comece no servidor EUXISS em 4 passos simples",
      "cap.lead": "Cadastrar conta → Gerar chave → Baixar o jogo → Conectar e batalhar",
      "cap.step1": "1. Crie sua conta em auth.11-eleven.xyz",
      "cap.step2": "2. Gere sua chave de acesso no portal de chaves",
      "cap.step3": "3. Baixe o APK do EUXISS Free Fire",
      "cap.step4": "4. Inicie o jogo e aproveite o ping ultrabaixo",
      "cap.registerFree": "Cadastre-se grátis",
      "testimonial.heading": "Mais de <span style='color: var(--coral)'>10.000+</span> jogadores ativos<br><span style='white-space: nowrap'>confiam no servidor EUXISS Free Fire</span>",
      "testimonial.createAccount": "Criar conta",
      "stats.title": "O servidor EUXISS em números",
      "stats.activePlayers": "Jogadores ativos",
      "stats.uptime": "Tempo de atividade do servidor",
      "stats.fee": "Taxa de assinatura (100% grátis)",
      "stats.support": "Suporte do servidor 24/7",
      "stats.platform": "Compatibilidade multiplataforma",
      "stats.downloadApkArrow": "Baixar APK →",
      "stats.playNow": "Jogar agora",
      "newsletter.title": "Anúncios do servidor EUXISS",
      "newsletter.desc": "Seja notificado sobre os próximos torneios do servidor, eventos personalizados, atualizações e cronogramas de manutenção.",
      "newsletter.subscribe": "Inscrever-se",
      "faq.title": "Perguntas frequentes do servidor EUXISS",
      "faq.q1": "O que é o servidor EUXISS?",
      "faq.a1": "O EUXISS é um servidor privado de Free Fire dedicado que oferece uma experiência de jogo fluida, exclusiva e aprimorada, com ping baixo, salas personalizadas e recursos de torneio especializados.",
      "faq.q2": "O EUXISS é gratuito?",
      "faq.a2": "Sim! O EUXISS é 100% gratuito. Não há assinaturas obrigatórias nem taxas ocultas. Basta cadastrar uma conta, obter sua chave de acesso e baixar o APK do jogo.",
      "faq.q3": "Como começo a jogar?",
      "faq.a3": "1. Crie uma conta gratuita em <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a>.<br>2. Gere uma chave de acesso em <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a>.<br>3. Baixe o cliente do jogo em <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a>.<br>4. Abra o jogo, autentique sua chave e jogue!",
      "faq.q4": "Quais plataformas e emuladores são compatíveis?",
      "faq.a4": "O EUXISS é compatível com todos os smartphones e tablets Android modernos (Android 7+). No PC, você pode jogar usando BlueStacks, LDPlayer, Nox ou qualquer emulador Android padrão.",
      "faq.q5": "O que são chaves de acesso e por que preciso de uma?",
      "faq.a5": "As chaves de acesso são tokens de autenticação exclusivos que conectam com segurança o cliente do jogo à rede de servidores EUXISS. Você pode gerar ou renovar sua chave a qualquer momento no portal de chaves.",
      "faq.q6": "Minha conta e meus dados de jogador estão seguros?",
      "faq.a6": "Sim. Implementamos protocolos de criptografia robustos para autenticação e gerenciamento de contas. Os dados da sua conta permanecem seguros e protegidos.",
      "footer.tagline": "Portal oficial do servidor privado EUXISS Free Fire — entregando alto desempenho, confiabilidade e segurança.",
      "footer.portals": "Portais",
      "footer.platforms": "Plataformas",
      "footer.community": "Comunidade",
      "footer.legal": "Jurídico",
      "footer.downloadApk": "Baixar APK",
      "footer.accessKeys": "Chaves de acesso",
      "footer.signIn": "Entrar",
      "footer.registerAccount": "Cadastrar conta",
      "footer.androidApk": "APK Android",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Comunidade no Discord",
      "footer.faqHelp": "Perguntas frequentes e ajuda",
      "footer.keyMgmt": "Gerenciamento de chaves",
      "footer.privacy": "Política de privacidade",
      "footer.terms": "Termos de serviço",
      "footer.cookies": "Política de cookies",
      "footer.privacyChoices": "Opções de privacidade",
      "footer.builtOpen": "Desenvolvido de forma aberta"
    },

    /* =========================== Italiano =========================== */
    it: {
      "meta.title": "EUXISS Free Fire — Server privato di Free Fire | Server privato ufficiale di Free Fire",
      "meta.description": "Server privato EUXISS Free Fire — Scarica il client del server privato di Free Fire con diamanti illimitati e chiavi di accesso gratuite. Scarica il client di gioco ufficiale APK/XAPK, genera chiavi di accesso e partecipa a partite a bassa latenza.",
      "nav.home": "Home",
      "nav.keys": "Chiavi",
      "nav.download": "Scarica",
      "nav.signIn": "Accedi",
      "nav.register": "Registrati",
      "nav.features": "Funzionalità",
      "nav.faq": "FAQ",
      "nav.privacy": "Privacy",
      "nav.terms": "Termini",
      "nav.downloadApk": "Scarica APK",
      "nav.changeLang": "Cambia lingua",
      "hero.tagline": "Server privato di Free Fire — Portale ufficiale",
      "hero.title": "EUXISS SERVER. L'esperienza di gioco definitiva con prestazioni al top.",
      "hero.downloadApk": "Scarica l'APK del gioco",
      "hero.createAccount": "Crea un account gratuito",
      "hero.instant": "Immediato",
      "about.kicker": "Perché il server EUXISS?",
      "about.heading": "EUXISS offre un'infrastruttura di server privato di Free Fire ad alte prestazioni, costruita per latenza ultra-bassa, massima protezione dei dati, tornei esclusivi e un'esperienza di gioco impareggiabile — completamente gratuita per tutti i giocatori.",
      "cap.title": "Inizia sul server EUXISS in 4 semplici passaggi",
      "cap.lead": "Registra account → Genera chiave → Scarica il gioco → Connettiti e combatti",
      "cap.step1": "1. Crea il tuo account su auth.11-eleven.xyz",
      "cap.step2": "2. Genera la tua chiave di accesso nel portale delle chiavi",
      "cap.step3": "3. Scarica l'APK di EUXISS Free Fire",
      "cap.step4": "4. Avvia il gioco e goditi un ping ultra-basso",
      "cap.registerFree": "Registrati gratis",
      "testimonial.heading": "Oltre <span style='color: var(--coral)'>10.000+</span> giocatori attivi<br><span style='white-space: nowrap'>si fidano del server EUXISS Free Fire</span>",
      "testimonial.createAccount": "Crea account",
      "stats.title": "Il server EUXISS in numeri",
      "stats.activePlayers": "Giocatori attivi",
      "stats.uptime": "Tempo di attività del server",
      "stats.fee": "Costo dell'abbonamento (100% gratis)",
      "stats.support": "Supporto server 24/7",
      "stats.platform": "Compatibilità multipiattaforma",
      "stats.downloadApkArrow": "Scarica APK →",
      "stats.playNow": "Gioca ora",
      "newsletter.title": "Annunci del server EUXISS",
      "newsletter.desc": "Ricevi notifiche sui prossimi tornei del server, eventi personalizzati, aggiornamenti e calendari di manutenzione.",
      "newsletter.subscribe": "Iscriviti",
      "faq.title": "FAQ del server EUXISS — Domande frequenti",
      "faq.q1": "Cos'è il server EUXISS?",
      "faq.a1": "EUXISS è un server privato di Free Fire dedicato che offre un'esperienza di gioco fluida, esclusiva e potenziata, con ping basso, stanze personalizzate e funzionalità di torneo specializzate.",
      "faq.q2": "EUXISS è gratuito?",
      "faq.a2": "Sì! EUXISS è gratuito al 100%. Non ci sono abbonamenti obbligatori né costi nascosti. Basta registrare un account, ottenere la chiave di accesso e scaricare l'APK del gioco.",
      "faq.q3": "Come inizio a giocare?",
      "faq.a3": "1. Crea un account gratuito su <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a>.<br>2. Genera una chiave di accesso su <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a>.<br>3. Scarica il client di gioco da <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a>.<br>4. Apri il gioco, autentica la tua chiave e gioca!",
      "faq.q4": "Quali piattaforme ed emulatori sono supportati?",
      "faq.a4": "EUXISS supporta tutti i moderni smartphone e tablet Android (Android 7+). Su PC puoi giocare usando BlueStacks, LDPlayer, Nox o qualsiasi emulatore Android standard.",
      "faq.q5": "Cosa sono le chiavi di accesso e perché ne ho bisogno?",
      "faq.a5": "Le chiavi di accesso sono token di autenticazione unici che collegano in modo sicuro il tuo client di gioco alla rete di server EUXISS. Puoi generare o rinnovare la tua chiave in qualsiasi momento nel portale delle chiavi.",
      "faq.q6": "Il mio account giocatore e i miei dati sono al sicuro?",
      "faq.a6": "Sì. Adottiamo robusti protocolli di crittografia per l'autenticazione e la gestione degli account. I dati del tuo account restano sicuri e protetti.",
      "footer.tagline": "Portale ufficiale del server privato EUXISS Free Fire — per prestazioni elevate, affidabilità e sicurezza.",
      "footer.portals": "Portali",
      "footer.platforms": "Piattaforme",
      "footer.community": "Community",
      "footer.legal": "Note legali",
      "footer.downloadApk": "Scarica APK",
      "footer.accessKeys": "Chiavi di accesso",
      "footer.signIn": "Accedi",
      "footer.registerAccount": "Registra account",
      "footer.androidApk": "APK Android",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Community Discord",
      "footer.faqHelp": "FAQ e aiuto",
      "footer.keyMgmt": "Gestione chiavi",
      "footer.privacy": "Informativa sulla privacy",
      "footer.terms": "Termini di servizio",
      "footer.cookies": "Informativa sui cookie",
      "footer.privacyChoices": "Preferenze sulla privacy",
      "footer.builtOpen": "Sviluppato in modo aperto"
    },

    /* =========================== Türkçe =========================== */
    tr: {
      "meta.title": "EUXISS Free Fire — Free Fire Özel Sunucu | Resmi Free Fire Özel Sunucusu",
      "meta.description": "EUXISS Free Fire Özel Sunucu — Sınırsız elmas ve ücretsiz erişim anahtarlarıyla Free Fire özel sunucu istemcisini indirin. Resmi oyun istemcisini APK/XAPK olarak indirin, erişim anahtarları oluşturun ve düşük gecikmeli maçlara katılın.",
      "nav.home": "Ana Sayfa",
      "nav.keys": "Anahtarlar",
      "nav.download": "İndir",
      "nav.signIn": "Giriş Yap",
      "nav.register": "Kayıt Ol",
      "nav.features": "Özellikler",
      "nav.faq": "SSS",
      "nav.privacy": "Gizlilik",
      "nav.terms": "Koşullar",
      "nav.downloadApk": "APK İndir",
      "nav.changeLang": "Dili değiştir",
      "hero.tagline": "Free Fire Özel Sunucu — Resmi Portal",
      "hero.title": "EUXISS SERVER. Zirve performansla nihai oyun deneyimi.",
      "hero.downloadApk": "Oyun APK'sını İndir",
      "hero.createAccount": "Ücretsiz Hesap Oluştur",
      "hero.instant": "Anında",
      "about.kicker": "Neden EUXISS Sunucusu?",
      "about.heading": "EUXISS; ultra düşük gecikme, en üst düzey veri koruması, özel turnuvalar ve benzersiz bir oyun deneyimi için oluşturulmuş yüksek performanslı bir Free Fire özel sunucu altyapısı sunar — tüm oyuncular için tamamen ücretsiz.",
      "cap.title": "EUXISS sunucusunda 4 basit adımda başlayın",
      "cap.lead": "Hesap Oluştur → Anahtar Üret → Oyunu İndir → Bağlan ve Savaş",
      "cap.step1": "1. auth.11-eleven.xyz üzerinde hesabınızı oluşturun",
      "cap.step2": "2. Anahtar portalında erişim anahtarınızı üretin",
      "cap.step3": "3. EUXISS Free Fire APK sürümünü indirin",
      "cap.step4": "4. Oyunu başlatın ve ultra düşük gecikmenin keyfini çıkarın",
      "cap.registerFree": "Ücretsiz Kayıt Ol",
      "testimonial.heading": "<span style='color: var(--coral)'>10.000+</span> aktif oyuncu<br><span style='white-space: nowrap'>EUXISS Free Fire Sunucusuna güveniyor</span>",
      "testimonial.createAccount": "Hesap Oluştur",
      "stats.title": "Rakamlarla EUXISS Sunucusu",
      "stats.activePlayers": "Aktif Oyuncu",
      "stats.uptime": "Sunucu Çalışma Süresi",
      "stats.fee": "Abonelik Ücreti (%100 Ücretsiz)",
      "stats.support": "7/24 Sunucu Desteği",
      "stats.platform": "Çoklu Platform Uyumluluğu",
      "stats.downloadApkArrow": "APK İndir →",
      "stats.playNow": "Şimdi Oyna",
      "newsletter.title": "EUXISS Sunucu Duyuruları",
      "newsletter.desc": "Yaklaşan sunucu turnuvaları, özel etkinlikler, güncellemeler ve bakım takvimleri hakkında bildirim alın.",
      "newsletter.subscribe": "Abone Ol",
      "faq.title": "EUXISS Sunucu SSS — Sıkça Sorulan Sorular",
      "faq.q1": "EUXISS Sunucusu nedir?",
      "faq.a1": "EUXISS; düşük ping, özel odalar ve özel turnuva özellikleriyle akıcı, ayrıcalıklı ve geliştirilmiş bir oyun deneyimi sunan özel bir Free Fire özel sunucusudur.",
      "faq.q2": "EUXISS ücretsiz mi?",
      "faq.a2": "Evet! EUXISS %100 ücretsizdir. Zorunlu abonelik veya gizli ücret yoktur. Sadece bir hesap oluşturun, erişim anahtarınızı alın ve oyun APK'sını indirin.",
      "faq.q3": "Nasıl oynamaya başlarım?",
      "faq.a3": "1. <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a> üzerinde ücretsiz bir hesap oluşturun.<br>2. <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a> üzerinde bir erişim anahtarı üretin.<br>3. Oyun istemcisini <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a> adresinden indirin.<br>4. Oyunu açın, anahtarınızı doğrulayın ve oynayın!",
      "faq.q4": "Hangi platformlar ve emülatörler destekleniyor?",
      "faq.a4": "EUXISS tüm modern Android telefon ve tabletleri (Android 7+) destekler. PC'de BlueStacks, LDPlayer, Nox veya herhangi bir standart Android emülatörünü kullanarak oynayabilirsiniz.",
      "faq.q5": "Erişim anahtarları nedir ve neden gerekir?",
      "faq.a5": "Erişim anahtarları, oyun istemcinizi EUXISS sunucu ağına güvenli şekilde bağlayan benzersiz kimlik doğrulama belirteçleridir. Anahtarınızı istediğiniz zaman Anahtarlar portalında üretebilir veya yenileyebilirsiniz.",
      "faq.q6": "Oyuncu hesabım ve verilerim güvende mi?",
      "faq.a6": "Evet. Kimlik doğrulama ve hesap yönetimi için güçlü şifreleme protokolleri uyguluyoruz. Hesap verileriniz güvende ve korunmuş kalır.",
      "footer.tagline": "EUXISS Free Fire özel sunucusunun resmi portalı — yüksek performans, güvenilirlik ve güvenlik sunar.",
      "footer.portals": "Portallar",
      "footer.platforms": "Platformlar",
      "footer.community": "Topluluk",
      "footer.legal": "Yasal",
      "footer.downloadApk": "APK İndir",
      "footer.accessKeys": "Erişim Anahtarları",
      "footer.signIn": "Giriş Yap",
      "footer.registerAccount": "Hesap Oluştur",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Discord Topluluğu",
      "footer.faqHelp": "SSS ve Yardım",
      "footer.keyMgmt": "Anahtar Yönetimi",
      "footer.privacy": "Gizlilik Politikası",
      "footer.terms": "Hizmet Koşulları",
      "footer.cookies": "Çerez Politikası",
      "footer.privacyChoices": "Gizlilik Tercihleri",
      "footer.builtOpen": "Açık şekilde geliştirildi"
    },

    /* =========================== العربية =========================== */
    ar: {
      "meta.title": "EUXISS فري فاير — سيرفر فري فاير الخاص | السيرفر الخاص الرسمي لفري فاير",
      "meta.description": "سيرفر EUXISS فري فاير الخاص — حمّل عميل السيرفر الخاص لفري فاير مع جواهر غير محدودة ومفاتيح دخول مجانية. حمّل عميل اللعبة الرسمي APK/XAPK، وأنشئ مفاتيح الدخول، وانضم إلى مباريات بزمن استجابة منخفض.",
      "nav.home": "الرئيسية",
      "nav.keys": "المفاتيح",
      "nav.download": "تحميل",
      "nav.signIn": "تسجيل الدخول",
      "nav.register": "إنشاء حساب",
      "nav.features": "المميزات",
      "nav.faq": "الأسئلة الشائعة",
      "nav.privacy": "الخصوصية",
      "nav.terms": "الشروط",
      "nav.downloadApk": "تحميل APK",
      "nav.changeLang": "تغيير اللغة",
      "hero.tagline": "سيرفر فري فاير الخاص — البوابة الرسمية",
      "hero.title": "سيرفر EUXISS. تجربة اللعب المثالية بأداء في القمة.",
      "hero.downloadApk": "تحميل APK اللعبة",
      "hero.createAccount": "إنشاء حساب مجاني",
      "hero.instant": "فوري",
      "about.kicker": "لماذا سيرفر EUXISS؟",
      "about.heading": "يقدّم EUXISS بنية تحتية عالية الأداء لسيرفر فري فاير الخاص، مصمّمة لزمن استجابة منخفض للغاية، وأقصى حماية للبيانات، وبطولات حصرية، وتجربة لعب لا مثيل لها — مجانية تمامًا لجميع اللاعبين.",
      "cap.title": "ابدأ على سيرفر EUXISS في 4 خطوات بسيطة",
      "cap.lead": "أنشئ حسابًا ← ولّد مفتاحًا ← حمّل اللعبة ← اتصل وابدأ القتال",
      "cap.step1": "1. أنشئ حسابك على auth.11-eleven.xyz",
      "cap.step2": "2. ولّد مفتاح الدخول من بوابة المفاتيح",
      "cap.step3": "3. حمّل نسخة EUXISS فري فاير APK",
      "cap.step4": "4. شغّل اللعبة واستمتع بزمن استجابة منخفض للغاية",
      "cap.registerFree": "سجّل مجانًا",
      "testimonial.heading": "أكثر من <span style='color: var(--coral)'>10,000+</span> لاعب نشط<br><span style='white-space: nowrap'>يثقون بسيرفر EUXISS فري فاير</span>",
      "testimonial.createAccount": "إنشاء حساب",
      "stats.title": "سيرفر EUXISS بالأرقام",
      "stats.activePlayers": "لاعبون نشطون",
      "stats.uptime": "زمن تشغيل السيرفر",
      "stats.fee": "رسوم الاشتراك (مجاني 100%)",
      "stats.support": "دعم السيرفر على مدار الساعة",
      "stats.platform": "توافق متعدد المنصات",
      "stats.downloadApkArrow": "تحميل APK ←",
      "stats.playNow": "العب الآن",
      "newsletter.title": "إعلانات سيرفر EUXISS",
      "newsletter.desc": "احصل على إشعارات بشأن بطولات السيرفر القادمة، والفعاليات المخصّصة، والتحديثات، ومواعيد الصيانة.",
      "newsletter.subscribe": "اشترك",
      "faq.title": "الأسئلة الشائعة حول سيرفر EUXISS",
      "faq.q1": "ما هو سيرفر EUXISS؟",
      "faq.a1": "EUXISS هو سيرفر فري فاير خاص ومخصّص يقدّم تجربة لعب سلسة وحصرية ومحسّنة، مع بينغ منخفض، وغرف مخصّصة، وميزات بطولات متخصّصة.",
      "faq.q2": "هل EUXISS مجاني للعب؟",
      "faq.a2": "نعم! EUXISS مجاني 100%. لا توجد اشتراكات إلزامية ولا رسوم خفية. ما عليك سوى إنشاء حساب، والحصول على مفتاح الدخول، وتحميل APK اللعبة.",
      "faq.q3": "كيف أبدأ اللعب؟",
      "faq.a3": "1. أنشئ حسابًا مجانيًا على <a href='https://auth.11-eleven.xyz/register' style='color: var(--coral)'>auth.11-eleven.xyz/register</a>.<br>2. ولّد مفتاح دخول على <a href='https://auth.11-eleven.xyz/keys' style='color: var(--coral)'>auth.11-eleven.xyz/keys</a>.<br>3. حمّل عميل اللعبة من <a href='https://download.11-eleven.xyz' style='color: var(--coral)'>download.11-eleven.xyz</a>.<br>4. افتح اللعبة، وثبّت مفتاحك، والعب!",
      "faq.q4": "ما المنصات والمحاكيات المدعومة؟",
      "faq.a4": "يدعم EUXISS جميع هواتف وأجهزة Android اللوحية الحديثة (Android 7 فأحدث). على الحاسوب، يمكنك اللعب باستخدام BlueStacks أو LDPlayer أو Nox أو أي محاكي Android قياسي.",
      "faq.q5": "ما هي مفاتيح الدخول ولماذا أحتاجها؟",
      "faq.a5": "مفاتيح الدخول هي رموز مصادقة فريدة تربط عميل لعبتك بشبكة سيرفرات EUXISS بأمان. يمكنك توليد مفتاحك أو تجديده في أي وقت من بوابة المفاتيح.",
      "faq.q6": "هل حساب اللاعب وبياناتي آمنة؟",
      "faq.a6": "نعم. نطبّق بروتوكولات تشفير قوية للمصادقة وإدارة الحسابات. تبقى بيانات حسابك آمنة ومحمية.",
      "footer.tagline": "البوابة الرسمية لسيرفر EUXISS فري فاير الخاص — تقدّم أداءً عاليًا وموثوقية وأمانًا.",
      "footer.portals": "البوابات",
      "footer.platforms": "المنصات",
      "footer.community": "المجتمع",
      "footer.legal": "قانوني",
      "footer.downloadApk": "تحميل APK",
      "footer.accessKeys": "مفاتيح الدخول",
      "footer.signIn": "تسجيل الدخول",
      "footer.registerAccount": "إنشاء حساب",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (حاسوب)",
      "footer.ldplayer": "LDPlayer (حاسوب)",
      "footer.discord": "مجتمع Discord",
      "footer.faqHelp": "الأسئلة الشائعة والمساعدة",
      "footer.keyMgmt": "إدارة المفاتيح",
      "footer.privacy": "سياسة الخصوصية",
      "footer.terms": "شروط الخدمة",
      "footer.cookies": "سياسة ملفات تعريف الارتباط",
      "footer.privacyChoices": "خيارات الخصوصية",
      "footer.builtOpen": "مبني بشكل مفتوح"
    }
  };

  /* ---------------------------------------------------------------------- */
  /* Selector rules. mode: text | html | label | attr.                      */
  /*  - text : element.textContent = value                                  */
  /*  - html : element.innerHTML  = value (values are author-trusted)       */
  /*  - label: replace the last non-empty direct text node (icon + label)   */
  /*  - attr : set element[attr] (needs `attr`, may be comma list)          */
  /* Use `key` for a single element, or `keys` (array) applied by DOM order  */
  /* across all matches of `sel`.                                           */
  /* ---------------------------------------------------------------------- */
  var RULES = [
    { sel: "title", mode: "text", key: "meta.title" },
    { sel: 'meta[name="description"]', mode: "attr", attr: "content", key: "meta.description" },

    // Navigation
    { sel: ".nav-links .nav-link", mode: "label", keys: [
      "nav.home", "nav.keys", "nav.download", "nav.signIn", "nav.register",
      "nav.features", "nav.faq", "nav.privacy", "nav.terms"
    ] },
    { sel: ".nav-cta.ghost", mode: "label", key: "nav.downloadApk" },
    { sel: "summary.nav-locale-trigger", mode: "attr", attr: "aria-label,title", key: "nav.changeLang" },

    // Hero
    { sel: ".hero-title-position", mode: "html", key: "hero.tagline" },
    { sel: ".hero-title-main", mode: "html", key: "hero.title" },
    { sel: ".hm-dl-hero", mode: "label", key: "hero.downloadApk" },
    { sel: ".hero-community-cta", mode: "label", key: "hero.createAccount" },
    { sel: ".hero-community-perk", mode: "text", key: "hero.instant" },

    // About
    { sel: ".about-kicker", mode: "text", key: "about.kicker" },
    { sel: ".about-reveal-text", mode: "html", key: "about.heading", show: true },

    // Capabilities / steps
    { sel: ".capabilities-head h2", mode: "text", key: "cap.title" },
    { sel: ".lead-pipeline", mode: "text", key: "cap.lead" },
    { sel: ".cap-step-label", mode: "text", keys: ["cap.step1", "cap.step2", "cap.step3", "cap.step4"] },
    { sel: ".cap-steps-link a.btn", mode: "label", key: "cap.registerFree" },

    // Testimonial
    { sel: ".testimonial-copy h2", mode: "html", key: "testimonial.heading" },
    { sel: ".testimonial-copy .cta-pair a.btn-ghost", mode: "label", key: "testimonial.createAccount" },

    // Stats
    { sel: ".work-stats-title", mode: "text", key: "stats.title" },
    { sel: ".work-stats-grid .stat-label", mode: "text", keys: [
      "stats.activePlayers", "stats.uptime", "stats.fee",
      "stats.support", "stats.platform", "stats.downloadApkArrow"
    ] },
    { sel: ".stat-card-cta .stat-num", mode: "text", key: "stats.playNow" },

    // Newsletter
    { sel: ".newsletter-title", mode: "text", key: "newsletter.title" },
    { sel: ".newsletter-desc", mode: "text", key: "newsletter.desc" },
    { sel: ".newsletter-submit", mode: "text", key: "newsletter.subscribe" },

    // FAQ
    { sel: ".faq-title-zh", mode: "text", key: "faq.title" },
    { sel: ".faq-q", mode: "text", keys: ["faq.q1", "faq.q2", "faq.q3", "faq.q4", "faq.q5", "faq.q6"] },
    { sel: ".faq-a", mode: "text", keys: ["faq.a1", "faq.a2", null, "faq.a4", "faq.a5", "faq.a6"] },
    { sel: ".faq-list li:nth-child(3) .faq-a", mode: "html", key: "faq.a3" },

    // Footer
    { sel: ".sub-footer-col p", mode: "text", key: "footer.tagline" },
    { sel: ".sub-footer-col h5", mode: "text", keys: [
      "footer.portals", "footer.platforms", "footer.community", "footer.legal"
    ] },
    { sel: ".sub-footer-col ul li a", mode: "label", keys: [
      "footer.downloadApk", "footer.accessKeys", "footer.signIn", "footer.registerAccount",
      "footer.androidApk", "footer.bluestacks", "footer.ldplayer",
      "footer.discord", "footer.faqHelp", "footer.keyMgmt",
      "footer.privacy", "footer.terms", "footer.cookies", "footer.privacyChoices"
    ] },
    { sel: ".foot-bar-left span", mode: "label", key: "footer.builtOpen" }
  ];

  /* ------------------------------- helpers ------------------------------ */
  function normalizeLocale(raw) {
    if (!raw) return "";
    raw = String(raw).toLowerCase().trim();
    if (raw === "zh-cn" || raw === "zh-hans" || raw === "zh_cn") return "zh";
    if (raw === "pt" || raw === "pt-pt" || raw === "pt_br") return "pt-br";
    return raw;
  }

  function localeFromPath() {
    // First path segment, e.g. /zh/ , /pt-br/ , /ar
    var seg = (location.pathname || "/").toLowerCase().split("/")[1] || "";
    seg = normalizeLocale(seg);
    return SUPPORTED.indexOf(seg) !== -1 ? seg : "";
  }

  function resolveLocale() {
    var byPath = localeFromPath();
    if (byPath) return byPath;

    var params = new URLSearchParams(location.search || "");
    var byQuery = normalizeLocale(params.get("lang") || "");
    if (SUPPORTED.indexOf(byQuery) !== -1) return byQuery;

    var saved = "";
    try { saved = normalizeLocale(localStorage.getItem("euxiss_lang") || ""); } catch (e) {}
    if (SUPPORTED.indexOf(saved) !== -1) return saved;

    return "en";
  }

  function setLabelText(el, str) {
    // Replace the last non-empty DIRECT child text node, preserving the
    // surrounding whitespace so icon + spacing layout stays intact.
    var target = null;
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.textContent.trim()) target = n;
    }
    if (target) {
      var lead = (target.textContent.match(/^\s*/) || [""])[0];
      var trail = (target.textContent.match(/\s*$/) || [""])[0];
      target.textContent = lead + str + trail;
    } else {
      el.textContent = str;
    }
  }

  function applyRule(rule, dict) {
    var nodes = document.querySelectorAll(rule.sel);
    if (!nodes.length) return;

    for (var i = 0; i < nodes.length; i++) {
      var key = rule.keys ? rule.keys[i] : rule.key;
      if (!key) continue; // null in a keys[] array -> skip this index
      var value = dict[key];
      if (value == null) continue; // no translation -> leave English

      var el = nodes[i];
      switch (rule.mode) {
        case "attr":
          rule.attr.split(",").forEach(function (a) { el.setAttribute(a.trim(), value); });
          break;
        case "html":
          el.innerHTML = value;
          if (rule.show) { el.style.opacity = "1"; el.style.filter = "none"; }
          break;
        case "label":
          setLabelText(el, value);
          break;
        default: // text
          el.textContent = value;
      }
    }
  }

  function translate(locale) {
    var dict = DICT[locale];
    if (!dict) return; // en or unknown -> DOM already correct
    for (var i = 0; i < RULES.length; i++) {
      try { applyRule(RULES[i], dict); } catch (e) { /* never let one rule break the page */ }
    }
  }

  function setDocLang(locale) {
    var html = document.documentElement;
    html.setAttribute("lang", locale === "pt-br" ? "pt-BR" : locale);
    html.setAttribute("dir", RTL[locale] ? "rtl" : "ltr");
  }

  // Expose for the language menu / debugging.
  window.EuxissI18n = {
    supported: SUPPORTED,
    resolve: resolveLocale,
    apply: function () {
      var loc = resolveLocale();
      setDocLang(loc);
      translate(loc);
      try {
        window.dispatchEvent(new CustomEvent("i18n:langchange", { detail: { lang: loc } }));
        if (window.CookieConsent && window.CookieConsent.setLanguage) {
          window.CookieConsent.setLanguage(loc);
        }
      } catch (e) {}
      return loc;
    }
  };

  function run() { window.EuxissI18n.apply(); }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
  // Re-apply after full load in case late scripts re-rendered any node.
  window.addEventListener("load", run);
})();
