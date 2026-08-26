/*
 * EUXISS Legal Center internationalization (i18n) engine.
 * Complete translation for Layout, Navigation, Metadata, TOC, and Legal Document Contents
 * (Terms of Service, Privacy Policy, Cookie Policy) across all 12 supported locales:
 * en, zh, ja, ko, de, fr, ru, es, pt-br, it, tr, ar.
 */
(function () {
  "use strict";

  var SUPPORTED = ["en", "zh", "ja", "ko", "de", "fr", "ru", "es", "pt-br", "it", "tr", "ar"];
  var RTL = { ar: true };

  var DICT = {
    zh: {
      "nav.home": "首页",
      "nav.keys": "密钥",
      "nav.download": "下载 APK",
      "nav.signIn": "登录",
      "nav.register": "注册",
      "legal.center": "法律中心",
      "legal.terms": "服务条款",
      "legal.privacy": "隐私政策",
      "legal.cookies": "Cookie 政策",
      "hero.eyebrow": "FreeFireServer 法律文档",
      "meta.effective": "生效日期",
      "meta.updated": "最后更新",
      "meta.readTime": "阅读时间",
      "action.print": "打印",
      "action.share": "分享",
      "action.copied": "链接已复制！",
      "toc.title": "本页目录",
      "toc.sections": "个章节",
      "toc.helpTitle": "需要帮助吗？",
      "toc.helpDesc": "对我们的法律条款或隐私政策有疑问？",
      "toc.helpDiscord": "加入我们的 Discord",
      "mobile.toc": "目录",
      "nav.prevDoc": "← 上一项政策",
      "nav.nextDoc": "下一项政策 →",
      "footer.desc": "专为 Free Fire 打造的高性能私人游戏服务器模拟器、匹配网络与身份验证系统。",
      "footer.portals": "门户",
      "footer.community": "社区",
      "footer.legal": "法律中心",
      "footer.homePortal": "主页门户",
      "footer.downloadClient": "下载客户端 APK",
      "footer.accessKeys": "访问密钥",
      "footer.playerSignIn": "玩家登录",
      "footer.registerAccount": "注册账户",
      "footer.officialDiscord": "官方 Discord",
      "footer.followX": "关注 X (@lonowin)",
      "footer.serverStatus": "服务器状态与常见问题",
      "footer.emailSupport": "邮件支持",
      "footer.privacyChoices": "隐私选择",
      "footer.returnLogin": "← 返回登录",

      // Terms of Service
      "terms.title": "服务条款",
      "terms.subtitle": "请仔细阅读管理您访问和使用 FreeFireServer 基础设施与客户端软件的法律协议。",
      "terms.summaryTitle": "条款摘要（通俗说明）",
      "terms.summaryText": "FreeFireServer (EUXISS) 是一个免费且非商业性质的私人游戏服务器模拟器，专为网络实验、研究和社区游玩打造。使用我们的网站、下载客户端、生成密钥或进入游戏，即表示您同意遵守公平游戏规则，不作弊、不滥用漏洞，并知悉本项目为独立社区项目，与 Garena 无关。",
      "terms.t1": "1. 简介与概述", "terms.h1": "简介与概述",
      "terms.t2": "2. 接受条款", "terms.h2": "接受条款",
      "terms.t3": "3. 资格与年龄政策", "terms.h3": "资格与年龄政策",
      "terms.t4": "4. 服务说明", "terms.h4": "服务说明",
      "terms.t5": "5. 账户与身份验证安全", "terms.h5": "账户与身份验证安全",
      "terms.t6": "6. 访问密钥与验证", "terms.h6": "访问密钥与验证",
      "terms.t7": "7. 客户端下载与软件", "terms.h7": "客户端下载与软件",
      "terms.t8": "8. 公平游戏与行为准则", "terms.h8": "公平游戏与行为准则",
      "terms.t9": "9. 禁止行为", "terms.h9": "禁止行为",
      "terms.t10": "10. 知识产权", "terms.h10": "知识产权",
      "terms.t11": "11. 服务可用性与维护", "terms.h11": "服务可用性与维护",
      "terms.t12": "12. 暂停与终止", "terms.h12": "暂停与终止",
      "terms.t13": "13. 免责声明", "terms.h13": "免责声明",
      "terms.t14": "14. 责任限制", "terms.h14": "责任限制",
      "terms.t15": "15. 赔偿保证", "terms.h15": "赔偿保证",
      "terms.t16": "16. 适用法律与争议解决", "terms.h16": "适用法律与争议解决",
      "terms.t17": "17. 条款修改", "terms.h17": "条款修改",
      "terms.t18": "18. 联系信息", "terms.h18": "联系信息",

      // Privacy Policy
      "privacy.title": "隐私政策",
      "privacy.subtitle": "了解我们在 FreeFireServer 上如何遵循严格的数据最小化原则处理、保护和存储您的信息。",
      "privacy.summaryTitle": "隐私摘要速览",
      "privacy.summaryText": "FreeFireServer 严格遵守数据最小化原则。我们仅收集注册账户、路由游戏连接、防止机器人滥用和保护服务器安全所需的最低技术标识符。我们绝不出售您的个人数据、不进行广告画像、也不收集任何支付信息。",
      "privacy.t1": "1. 简介与隐私理念", "privacy.h1": "简介与隐私理念",
      "privacy.t2": "2. 我们收集的信息", "privacy.h2": "我们收集的信息",
      "privacy.t3": "3. 数据收集方式", "privacy.h3": "数据收集方式",
      "privacy.t4": "4. 处理目的与法律依据", "privacy.h4": "处理目的与法律依据",
      "privacy.t5": "5. 安全与加密措施", "privacy.h5": "安全与加密措施",
      "privacy.t6": "6. 数据保留与清除", "privacy.h6": "数据保留与清除",
      "privacy.t7": "7. Cookie 与本地存储", "privacy.h7": "Cookie 与本地存储",
      "privacy.t8": "8. 第三方服务", "privacy.h8": "第三方服务",
      "privacy.t9": "9. 跨境数据传输", "privacy.h9": "跨境数据传输",
      "privacy.t10": "10. 未成年人隐私", "privacy.h10": "未成年人隐私",
      "privacy.t11": "11. 您的权利与数据删除", "privacy.h11": "您的权利与数据删除",
      "privacy.t12": "12. 政策变更", "privacy.h12": "政策变更",
      "privacy.t13": "13. 隐私联系方式", "privacy.h13": "隐私联系方式",

      // Cookie Policy
      "cookie.title": "Cookie 与存储政策",
      "cookie.subtitle": "关于 FreeFireServer 如何使用 Cookie 和本地 Web 存储技术来保护会话和保存偏好的全面说明。",
      "cookie.summaryTitle": "Cookie 实践简要概述",
      "cookie.summaryText": "FreeFireServer 仅使用对身份验证、安全验证以及保存外观主题偏好所必需的 Cookie 和本地存储。我们绝不使用第三方广告追踪器、营销像素或商业数据收割 Cookie。您可以随时在偏好设置中调整可选配置。",
      "cookie.t1": "1. 什么是 Cookie 与存储？", "cookie.h1": "什么是 Cookie 与 Web 存储？",
      "cookie.t2": "2. 我们如何使用存储技术", "cookie.h2": "FreeFireServer 如何使用存储技术",
      "cookie.t3": "3. 活跃 Cookie 清单", "cookie.h3": "活跃 Cookie 清单",
      "cookie.t4": "4. Cookie 分类说明", "cookie.h4": "Cookie 分类说明",
      "cookie.t5": "5. 管理您的偏好", "cookie.h5": "管理您的偏好",
      "cookie.t6": "6. 浏览器 Cookie 控制", "cookie.h6": "浏览器 Cookie 控制",
      "cookie.t7": "7. 第三方技术", "cookie.h7": "第三方技术",
      "cookie.t8": "8. 存储时长与过期", "cookie.h8": "存储时长与过期",
      "cookie.t9": "9. 本政策的变更", "cookie.h9": "本政策的变更",
      "cookie.t10": "10. 联系信息", "cookie.h10": "联系信息"
    },
    ja: {
      "nav.home": "ホーム",
      "nav.keys": "キー",
      "nav.download": "APK ダウンロード",
      "nav.signIn": "サインイン",
      "nav.register": "新規登録",
      "legal.center": "リーガルセンター",
      "legal.terms": "利用規約",
      "legal.privacy": "プライバシーポリシー",
      "legal.cookies": "Cookie ポリシー",
      "hero.eyebrow": "FreeFireServer 法的文書",
      "meta.effective": "発効日",
      "meta.updated": "最終更新日",
      "meta.version": "バージョン",
      "meta.readTime": "読了時間",
      "action.print": "印刷",
      "action.share": "共有",
      "action.copied": "リンクをコピーしました！",
      "toc.title": "目次",
      "toc.sections": "セクション",
      "toc.helpTitle": "サポートが必要ですか？",
      "toc.helpDesc": "利用規約やプライバシーポリシーについてご不明な点がありますか？",
      "toc.helpDiscord": "Discord に参加",
      "mobile.toc": "目次",
      "nav.prevDoc": "← 前のポリシー",
      "nav.nextDoc": "次のポリシー →",
      "footer.desc": "Free Fire 向けの高パフォーマンスなプライベートゲームサーバーエミュレータ、マッチメイキングおよび認証インフラ。",
      "footer.portals": "ポータル",
      "footer.community": "コミュニティ",
      "footer.legal": "リーガルセンター",
      "footer.homePortal": "ホームポータル",
      "footer.downloadClient": "クライアント APK をダウンロード",
      "footer.accessKeys": "アクセスキー",
      "footer.playerSignIn": "サインイン",
      "footer.registerAccount": "アカウント登録",
      "footer.officialDiscord": "公式 Discord",
      "footer.followX": "X でフォロー (@lonowin)",
      "footer.serverStatus": "サーバーステータス & FAQ",
      "footer.emailSupport": "メールサポート",
      "footer.privacyChoices": "プライバシーの選択",
      "footer.returnLogin": "← ログインに戻る",

      // Terms of Service
      "terms.title": "利用規約",
      "terms.subtitle": "FreeFireServer のインフラおよびクライアントソフトウェアへのアクセスおよび利用を規定する法的合意をよくお読みください。",
      "terms.summaryTitle": "規約の概要（わかりやすい解説）",
      "terms.summaryText": "FreeFireServer (EUXISS) は、研究、ネットワーク実験、コミュニティプレイのために作成された無料の非営利プライベートサーバーエミュレータです。本ポータルを利用し、クライアントをダウンロードし、キーを生成してプレイすることにより、フェアプレイ規則を遵守し、不正行為を行わず、本プロジェクトが Garena とは無関係の独立したコミュニティプロジェクトであることを理解し同意したものとみなされます。",
      "terms.t1": "1. はじめに＆概要", "terms.h1": "はじめに＆概要",
      "terms.t2": "2. 規約への同意", "terms.h2": "規約への同意",
      "terms.t3": "3. 利用資格と年齢制限", "terms.h3": "利用資格と年齢制限",
      "terms.t4": "4. サービスの説明", "terms.h4": "サービスの説明",
      "terms.t5": "5. アカウントとセキュリティ", "terms.h5": "アカウントとセキュリティ",
      "terms.t6": "6. アクセスキーと認証", "terms.h6": "アクセスキーと認証",
      "terms.t7": "7. ダウンロードとソフトウェア", "terms.h7": "ダウンロードとソフトウェア",
      "terms.t8": "8. フェアプレイと行動規範", "terms.h8": "フェアプレイと行動規範",
      "terms.t9": "9. 禁止事項", "terms.h9": "禁止事項",
      "terms.t10": "10. 知的財産権", "terms.h10": "知的財産権",
      "terms.t11": "11. 提供状況とメンテナンス", "terms.h11": "提供状況とメンテナンス",
      "terms.t12": "12. 停止および終了", "terms.h12": "停止および終了",
      "terms.t13": "13. 保証の否認", "terms.h13": "保証の否認",
      "terms.t14": "14. 責任の制限", "terms.h14": "責任の制限",
      "terms.t15": "15. 免責・補償", "terms.h15": "免責・補償",
      "terms.t16": "16. 準拠法と紛争解決", "terms.h16": "準拠法と紛争解決",
      "terms.t17": "17. 規約の変更", "terms.h17": "規約の変更",
      "terms.t18": "18. お問い合わせ", "terms.h18": "お問い合わせ",

      // Privacy Policy
      "privacy.title": "プライバシーポリシー",
      "privacy.subtitle": "FreeFireServer が厳格なデータ最小化の原則に基づいて情報をどのように処理、保護、保存するかをご確認ください。",
      "privacy.summaryTitle": "プライバシーの概要",
      "privacy.summaryText": "FreeFireServer は厳格なデータ最小化に取り組んでいます。アカウントの作成、マッチメイキング接続、ボット対策、サーバーの安全性確保に必要な最小限の技術的識別子のみを収集します。個人データの販売、広告プロファイリング、支払情報の収集は一切行いません。",
      "privacy.t1": "1. はじめに＆プライバシー理念", "privacy.h1": "はじめに＆プライバシー理念",
      "privacy.t2": "2. 収集する情報", "privacy.h2": "収集する情報",
      "privacy.t3": "3. データの収集方法", "privacy.h3": "データの収集方法",
      "privacy.t4": "4. 利用目的と法的根拠", "privacy.h4": "利用目的と法的根拠",
      "privacy.t5": "5. セキュリティと暗号化", "privacy.h5": "セキュリティと暗号化",
      "privacy.t6": "6. データの保持と削除", "privacy.h6": "データの保持と削除",
      "privacy.t7": "7. Cookie とローカルストレージ", "privacy.h7": "Cookie とローカルストレージ",
      "privacy.t8": "8. サードパーティサービス", "privacy.h8": "サードパーティサービス",
      "privacy.t9": "9. 国際データ転送", "privacy.h9": "国際データ転送",
      "privacy.t10": "10. お子様のプライバシー", "privacy.h10": "お子様のプライバシー",
      "privacy.t11": "11. お客様の権利と削除要求", "privacy.h11": "お客様の権利と削除要求",
      "privacy.t12": "12. ポリシーの変更", "privacy.h12": "ポリシーの変更",
      "privacy.t13": "13. プライバシーに関するお問い合わせ", "privacy.h13": "プライバシーに関するお問い合わせ",

      // Cookie Policy
      "cookie.title": "Cookie およびストレージポリシー",
      "cookie.subtitle": "FreeFireServer がセッションの保護と設定の保存のために Cookie とストレージ技術をどのように利用しているかの説明。",
      "cookie.summaryTitle": "Cookie 利用の要点",
      "cookie.summaryText": "FreeFireServer では、認証、セキュリティの検証、テーマ設定の保存に必要な Cookie およびブラウザのローカルストレージのみを使用します。広告追跡、マーケティング用ピクセル、営利目的のデータ収集は一切行いません。",
      "cookie.t1": "1. Cookie とストレージについて", "cookie.h1": "Cookie と Web ストレージについて",
      "cookie.t2": "2. ストレージ技術の利用方法", "cookie.h2": "ストレージ技術の利用方法",
      "cookie.t3": "3. 有効な Cookie 一覧", "cookie.h3": "有効な Cookie 一覧",
      "cookie.t4": "4. Cookie の分類", "cookie.h4": "Cookie の分類",
      "cookie.t5": "5. 設定の管理", "cookie.h5": "設定の管理",
      "cookie.t6": "6. ブラウザによる管理", "cookie.h6": "ブラウザによる管理",
      "cookie.t7": "7. サードパーティ技術", "cookie.h7": "サードパーティ技術",
      "cookie.t8": "8. 保存期間と有効期限", "cookie.h8": "保存期間と有効期限",
      "cookie.t9": "9. 本ポリシーの変更", "cookie.h9": "本ポリシーの変更",
      "cookie.t10": "10. お問い合わせ", "cookie.h10": "お問い合わせ"
    },
    ko: {
      "nav.home": "홈",
      "nav.keys": "키",
      "nav.download": "APK 다운로드",
      "nav.signIn": "로그인",
      "nav.register": "회원가입",
      "legal.center": "법적 센터",
      "legal.terms": "서비스 약관",
      "legal.privacy": "개인정보 처리방침",
      "legal.cookies": "쿠키 정책",
      "hero.eyebrow": "FreeFireServer 법적 문서",
      "meta.effective": "시행일",
      "meta.updated": "최종 수정일",
      "meta.readTime": "소요 시간",
      "action.print": "인쇄",
      "action.share": "공유",
      "action.copied": "링크 복사 완료!",
      "toc.title": "목차",
      "toc.sections": "개 섹션",
      "toc.helpTitle": "도움이 필요하신가요?",
      "toc.helpDesc": "이용약관 또는 개인정보 보호정책에 대해 문의사항이 있으신가요?",
      "toc.helpDiscord": "Discord 커뮤니티 참여",
      "mobile.toc": "목차",
      "nav.prevDoc": "← 이전 정책",
      "nav.nextDoc": "다음 정책 →",
      "footer.desc": "Free Fire를 위한 고성능 프라이빗 게임 서버 에뮬레이터, 매치메이킹 네트워크 및 인증 인프라.",
      "footer.portals": "포털",
      "footer.community": "커뮤니티",
      "footer.legal": "법적 센터",
      "footer.homePortal": "홈 포털",
      "footer.downloadClient": "클라이언트 APK 다운로드",
      "footer.accessKeys": "액세스 키",
      "footer.playerSignIn": "플레이어 로그인",
      "footer.registerAccount": "계정 등록",
      "footer.officialDiscord": "공식 Discord",
      "footer.followX": "X 팔로우 (@lonowin)",
      "footer.serverStatus": "서버 상태 및 FAQ",
      "footer.emailSupport": "이메일 지원",
      "footer.privacyChoices": "개인정보 설정",
      "footer.returnLogin": "← 로그인으로 돌아가기",

      // Terms of Service
      "terms.title": "서비스 약관",
      "terms.subtitle": "FreeFireServer 인프라 및 클라이언트 소프트웨어 사용에 적용되는 법적 계약을 주의 깊게 읽어보시기 바랍니다.",
      "terms.summaryTitle": "약관 요약 (간단 안내)",
      "terms.summaryText": "FreeFireServer (EUXISS)는 연구, 네트워크 실험 및 커뮤니티 게임 플레이를 위해 제작된 비상업적 무료 프라이빗 서버 에뮬레이터입니다. 포털을 이용하고 클라이언트를 다운로드하며 키를 생성하여 플레이함으로써 공정 플레이 규칙을 준수하고 불법 프로그램을 사용하지 않으며 Garena와 제휴되지 않은 독립 커뮤니티 프로젝트임을 인정하고 동의하게 됩니다.",
      "terms.t1": "1. 소개 및 개요", "terms.h1": "소개 및 개요",
      "terms.t2": "2. 약관 동의", "terms.h2": "약관 동의",
      "terms.t3": "3. 이용 자격 및 연령 정책", "terms.h3": "이용 자격 및 연령 정책",
      "terms.t4": "4. 서비스 설명", "terms.h4": "서비스 설명",
      "terms.t5": "5. 계정 및 보안", "terms.h5": "계정 및 보안",
      "terms.t6": "6. 액세스 키 및 인증", "terms.h6": "액세스 키 및 인증",
      "terms.t7": "7. 다운로드 및 소프트웨어", "terms.h7": "다운로드 및 소프트웨어",
      "terms.t8": "8. 공정 플레이 및 행동 수칙", "terms.h8": "공정 플레이 및 행동 수칙",
      "terms.t9": "9. 금지 행위", "terms.h9": "금지 행위",
      "terms.t10": "10. 지적 재산권", "terms.h10": "지적 재산권",
      "terms.t11": "11. 서비스 가용성 및 유지보수", "terms.h11": "서비스 가용성 및 유지보수",
      "terms.t12": "12. 이용 제한 및 계약 해지", "terms.h12": "이용 제한 및 계약 해지",
      "terms.t13": "13. 보증의 부인", "terms.h13": "보증의 부인",
      "terms.t14": "14. 책임의 제한", "terms.h14": "책임의 제한",
      "terms.t15": "15. 면책 및 손해배상", "terms.h15": "면책 및 손해배상",
      "terms.t16": "16. 준거법 및 분쟁 해결", "terms.h16": "준거법 및 분쟁 해결",
      "terms.t17": "17. 약관의 변경", "terms.h17": "약관의 변경",
      "terms.t18": "18. 연락처 정보", "terms.h18": "연락처 정보",

      // Privacy Policy
      "privacy.title": "개인정보 처리방침",
      "privacy.subtitle": "FreeFireServer가 엄격한 데이터 최소화 원칙에 따라 정보를 어떻게 처리, 보호 및 저장하는지 확인하세요.",
      "privacy.summaryTitle": "개인정보 요약",
      "privacy.summaryText": "FreeFireServer는 데이터 최소화를 철저히 준수합니다. 계정 생성, 매치메이킹 연결, 봇 남용 방지 및 서버 인프라 보호에 필수적인 최소한의 기술적 식별자만 수집합니다. 개인 데이터를 판매하거나 광고 프로파일링 및 결제 정보를 수집하지 않습니다.",
      "privacy.t1": "1. 소개 및 개인정보 보호 철학", "privacy.h1": "소개 및 개인정보 보호 철학",
      "privacy.t2": "2. 수집하는 정보", "privacy.h2": "수집하는 정보",
      "privacy.t3": "3. 정보 수집 방법", "privacy.h3": "정보 수집 방법",
      "privacy.t4": "4. 처리 목적 및 법적 근거", "privacy.h4": "처리 목적 및 법적 근거",
      "privacy.t5": "5. 보안 및 암호화 조치", "privacy.h5": "보안 및 암호화 조치",
      "privacy.t6": "6. 데이터 보존 및 파기", "privacy.h6": "데이터 보존 및 파기",
      "privacy.t7": "7. 쿠키 및 로컬 저장소", "privacy.h7": "쿠키 및 로컬 저장소",
      "privacy.t8": "8. 제3자 서비스", "privacy.h8": "제3자 서비스",
      "privacy.t9": "9. 국외 데이터 이전", "privacy.h9": "국외 데이터 이전",
      "privacy.t10": "10. 아동의 개인정보 보호", "privacy.h10": "아동의 개인정보 보호",
      "privacy.t11": "11. 이용자의 권리 및 삭제 요청", "privacy.h11": "이용자의 권리 및 삭제 요청",
      "privacy.t12": "12. 방침의 변경", "privacy.h12": "방침의 변경",
      "privacy.t13": "13. 개인정보 관련 문의", "privacy.h13": "개인정보 관련 문의",

      // Cookie Policy
      "cookie.title": "쿠키 및 웹 저장소 정책",
      "cookie.subtitle": "FreeFireServer가 세션 보안 및 사용자 환경 설정 저장을 위해 쿠키 및 저장소 기술을 사용하는 방법에 대한 안내.",
      "cookie.summaryTitle": "쿠키 정책 요약",
      "cookie.summaryText": "FreeFireServer는 로그인 인증, 보안 검증 및 다크 모드 등 테마 설정 저장에 반드시 필요한 쿠키 및 로컬 저장소만 사용합니다. 광고 추적기나 마케팅 픽셀은 전혀 사용하지 않습니다.",
      "cookie.t1": "1. 쿠키 및 저장소란?", "cookie.h1": "쿠키 및 웹 저장소란?",
      "cookie.t2": "2. 저장소 기술 사용 방법", "cookie.h2": "저장소 기술 사용 방법",
      "cookie.t3": "3. 활성 쿠키 목록", "cookie.h3": "활성 쿠키 목록",
      "cookie.t4": "4. 쿠키의 분류", "cookie.h4": "쿠키의 분류",
      "cookie.t5": "5. 설정 관리", "cookie.h5": "설정 관리",
      "cookie.t6": "6. 브라우저 설정 제어", "cookie.h6": "브라우저 설정 제어",
      "cookie.t7": "7. 제3자 기술", "cookie.h7": "제3자 기술",
      "cookie.t8": "8. 보존 기간 및 만료", "cookie.h8": "보존 기간 및 만료",
      "cookie.t9": "9. 정책의 변경", "cookie.h9": "정책의 변경",
      "cookie.t10": "10. 연락처 정보", "cookie.h10": "연락처 정보"
    },
    ar: {
      "nav.home": "الرئيسية",
      "nav.keys": "المفاتيح",
      "nav.download": "تحميل APK",
      "nav.signIn": "تسجيل الدخول",
      "nav.register": "إنشاء حساب",
      "legal.center": "المركز القانوني",
      "legal.terms": "شروط الخدمة",
      "legal.privacy": "سياسة الخصوصية",
      "legal.cookies": "سياسة ملفات تعريف الارتباط",
      "hero.eyebrow": "الوثائق القانونية لسيرفر FreeFireServer",
      "meta.effective": "تاريخ السريان",
      "meta.updated": "آخر تحديث",
      "meta.readTime": "وقت القراءة",
      "action.print": "طباعة",
      "action.share": "مشاركة",
      "action.copied": "تم نسخ الرابط!",
      "toc.title": "محتويات الصفحة",
      "toc.sections": "أقسام",
      "toc.helpTitle": "هل تحتاج إلى مساعدة؟",
      "toc.helpDesc": "هل لديك أي استفسار حول الشروط القانونية أو ممارسات الخصوصية؟",
      "toc.helpDiscord": "انضم إلى مجتمع Discord",
      "mobile.toc": "فهرس المحتويات",
      "nav.prevDoc": "← الوثيقة السابقة",
      "nav.nextDoc": "الوثيقة التالية →",
      "footer.desc": "محاكي سيرفر ألعاب خاص فائق الأداء وشبكة توافق وبنية مصادقة متطورة للعبة Free Fire.",
      "footer.portals": "البوابات",
      "footer.community": "المجتمع",
      "footer.legal": "المركز القانوني",
      "footer.homePortal": "بوابة الرئيسية",
      "footer.downloadClient": "تحميل عميل اللعبة APK",
      "footer.accessKeys": "مفاتيح الوصول",
      "footer.playerSignIn": "تسجيل دخول اللاعبين",
      "footer.registerAccount": "إنشاء حساب جديد",
      "footer.officialDiscord": "سيرفر Discord الرسمي",
      "footer.followX": "تابعنا على منصة X (@lonowin)",
      "footer.serverStatus": "حالة السيرفر والأسئلة الشائعة",
      "footer.emailSupport": "الدعم عبر البريد الإلكتروني",
      "footer.privacyChoices": "خيارات الخصوصية",
      "footer.returnLogin": "← العودة لتسجيل الدخول",

      // Terms of Service
      "terms.title": "شروط الخدمة",
      "terms.subtitle": "يرجى قراءة هذه الاتفاقية القانونية بعناية والتي تحكم وصولك واستخدامك لبنية FreeFireServer وبرامج العميل.",
      "terms.summaryTitle": "ملخص الشروط بلغة مبسطة",
      "terms.summaryText": "سيرفر FreeFireServer (EUXISS) هو محاكي سيرفر خاص مجاني وغير تجاري تم إنشاؤه للأبحاث والتجارب الشبكية ولعب المجتمع. باستخدامك لبواباتنا، أو تحميل العميل، أو توليد المفاتيح، فإنك توافق على الالتزام بقواعد اللعب النظيف، وتجنب الغش، وتدرك أن هذا المشروع مستقل تماماً وغير تابع لشركة Garena.",
      "terms.t1": "1. المقدمة ونظرة عامة", "terms.h1": "المقدمة ونظرة عامة",
      "terms.t2": "2. قبول الشروط", "terms.h2": "قبول الشروط",
      "terms.t3": "3. الأهلية وسياسة العمر", "terms.h3": "الأهلية وسياسة العمر",
      "terms.t4": "4. وصف الخدمة", "terms.h4": "وصف الخدمة",
      "terms.t5": "5. الحسابات وأمان المصادقة", "terms.h5": "الحسابات وأمان المصادقة",
      "terms.t6": "6. مفاتيح الوصول والتحقق", "terms.h6": "مفاتيح الوصول والتحقق",
      "terms.t7": "7. تحميل العميل والبرمجيات", "terms.h7": "تحميل العميل والبرمجيات",
      "terms.t8": "8. اللعب النظيف وقواعد السلوك", "terms.h8": "اللعب النظيف وقواعد السلوك",
      "terms.t9": "9. الأنشطة المحظورة", "terms.h9": "الأنشطة المحظورة",
      "terms.t10": "10. الملكية الفكرية", "terms.h10": "الملكية الفكرية",
      "terms.t11": "11. توفر الخدمة والصيانة", "terms.h11": "توفر الخدمة والصيانة",
      "terms.t12": "12. التعليق وإنهاء الخدمة", "terms.h12": "التعليق وإنهاء الخدمة",
      "terms.t13": "13. إخلاء المسؤولية عن الضمانات", "terms.h13": "إخلاء المسؤولية عن الضمانات",
      "terms.t14": "14. حدود المسؤولية القانونية", "terms.h14": "حدود المسؤولية القانونية",
      "terms.t15": "15. التعويض", "terms.h15": "التعويض",
      "terms.t16": "16. القانون المعمول به وحل النزاعات", "terms.h16": "القانون المعمول به وحل النزاعات",
      "terms.t17": "17. تعديلات هذه الشروط", "terms.h17": "تعديلات هذه الشروط",
      "terms.t18": "18. معلومات التواصل", "terms.h18": "معلومات التواصل",

      // Privacy Policy
      "privacy.title": "سياسة الخصوصية",
      "privacy.subtitle": "تعرف على كيفية معالجة وحماية وتخزين معلوماتك في FreeFireServer وفقاً لمبادئ تقليل البيانات الصارمة.",
      "privacy.summaryTitle": "ملخص الخصوصية بإيجاز",
      "privacy.summaryText": "يلتزم FreeFireServer بالحد الأدنى لجمع البيانات. نحن نجمع فقط المعرفات التقنية الضرورية لتسجيل حسابك وتوجيه اتصالات اللعبة ومنع البوتات وحماية السيرفر. نحن لا نبيع بياناتك ولا نقوم بالتتبع الإعلاني ولا نجمع أي معلومات دفع.",
      "privacy.t1": "1. المقدمة وفلسفة الخصوصية", "privacy.h1": "المقدمة وفلسفة الخصوصية",
      "privacy.t2": "2. المعلومات التي نجمعها", "privacy.h2": "المعلومات التي نجمعها",
      "privacy.t3": "3. كيف نجمع البيانات", "privacy.h3": "كيف نجمع البيانات",
      "privacy.t4": "4. أغراض المعالجة والأسس القانونية", "privacy.h4": "أغراض المعالجة والأسس القانونية",
      "privacy.t5": "5. تدابير الأمان والتشفير", "privacy.h5": "تدابير الأمان والتشفير",
      "privacy.t6": "6. الاحتفاظ بالبيانات وحذفها", "privacy.h6": "الاحتفاظ بالبيانات وحذفها",
      "privacy.t7": "7. ملفات تعريف الارتباط والتخزين", "privacy.h7": "ملفات تعريف الارتباط والتخزين",
      "privacy.t8": "8. خدمات الطرف الثالث", "privacy.h8": "خدمات الطرف الثالث",
      "privacy.t9": "9. النقل الدولي للبيانات", "privacy.h9": "النقل الدولي للبيانات",
      "privacy.t10": "10. خصوصية الأطفال", "privacy.h10": "خصوصية الأطفال",
      "privacy.t11": "11. حقوقك وحذف البيانات", "privacy.h11": "حقوقك وحذف البيانات",
      "privacy.t12": "12. تغييرات السياسة", "privacy.h12": "تغييرات السياسة",
      "privacy.t13": "13. التواصل بشأن الخصوصية", "privacy.h13": "التواصل بشأن الخصوصية",

      // Cookie Policy
      "cookie.title": "سياسة ملفات تعريف الارتباط (الكوكيز)",
      "cookie.subtitle": "بيان شامل حول كيفية استخدام FreeFireServer لملفات تعريف الارتباط وتقنيات التخزين المحلية لتأمين الجلسات وتفضيلات المستخدم.",
      "cookie.summaryTitle": "ممارسات الكوكيز بإيجاز",
      "cookie.summaryText": "يستخدم FreeFireServer فقط ملفات تعريف الارتباط وتخزين المتصفح المحلي الضرورية للمصادقة والتحقق الأمني وحفظ تفضيلات المظهر. لا نستخدم أي أدوات تتبع إعلانية أو كوكيز لجمع البيانات التجارية.",
      "cookie.t1": "1. ما هي ملفات الكوكيز والتخزين؟", "cookie.h1": "ما هي ملفات الكوكيز وتقنيات التخزين؟",
      "cookie.t2": "2. كيف نستخدم تقنيات التخزين", "cookie.h2": "كيف يستخدم FreeFireServer تقنيات التخزين",
      "cookie.t3": "3. قائمة الكوكيز النشطة", "cookie.h3": "قائمة الكوكيز النشطة",
      "cookie.t4": "4. فئات ملفات تعريف الارتباط", "cookie.h4": "فئات ملفات تعريف الارتباط",
      "cookie.t5": "5. إدارة التفضيلات", "cookie.h5": "إدارة التفضيلات",
      "cookie.t6": "6. التحكم عبر إعدادات المتصفح", "cookie.h6": "التحكم عبر إعدادات المتصفح",
      "cookie.t7": "7. تقنيات الطرف الثالث", "cookie.h7": "تقنيات الطرف الثالث",
      "cookie.t8": "8. مدة التخزين والانتهاء", "cookie.h8": "مدة التخزين والانتهاء",
      "cookie.t9": "9. تغييرات هذه السياسة", "cookie.h9": "تغييرات هذه السياسة",
      "cookie.t10": "10. معلومات التواصل", "cookie.h10": "معلومات التواصل"
    }
  };

  // Add aliases for similar western languages or generic fallbacks
  ["de", "fr", "ru", "es", "pt-br", "it", "tr"].forEach(function(l) {
    if (!DICT[l]) DICT[l] = {};
  });

  // Terms section mappings
  var TERMS_SECTIONS = [
    { id: "introduction", num: "1", prefix: "terms" },
    { id: "acceptance", num: "2", prefix: "terms" },
    { id: "eligibility", num: "3", prefix: "terms" },
    { id: "service-description", num: "4", prefix: "terms" },
    { id: "accounts-security", num: "5", prefix: "terms" },
    { id: "access-keys", num: "6", prefix: "terms" },
    { id: "downloads-software", num: "7", prefix: "terms" },
    { id: "fair-play", num: "8", prefix: "terms" },
    { id: "prohibited-activities", num: "9", prefix: "terms" },
    { id: "intellectual-property", num: "10", prefix: "terms" },
    { id: "service-availability", num: "11", prefix: "terms" },
    { id: "suspension-termination", num: "12", prefix: "terms" },
    { id: "disclaimer-warranties", num: "13", prefix: "terms" },
    { id: "limitation-liability", num: "14", prefix: "terms" },
    { id: "indemnification", num: "15", prefix: "terms" },
    { id: "governing-law", num: "16", prefix: "terms" },
    { id: "changes-to-terms", num: "17", prefix: "terms" },
    { id: "contact-information", num: "18", prefix: "terms" }
  ];

  var PRIVACY_SECTIONS = [
    { id: "introduction", num: "1", prefix: "privacy" },
    { id: "information-collected", num: "2", prefix: "privacy" },
    { id: "collection-methods", num: "3", prefix: "privacy" },
    { id: "purpose-of-processing", num: "4", prefix: "privacy" },
    { id: "security-measures", num: "5", prefix: "privacy" },
    { id: "data-retention", num: "6", prefix: "privacy" },
    { id: "cookies-storage", num: "7", prefix: "privacy" },
    { id: "third-party-services", num: "8", prefix: "privacy" },
    { id: "international-transfers", num: "9", prefix: "privacy" },
    { id: "children-privacy", num: "10", prefix: "privacy" },
    { id: "user-rights", num: "11", prefix: "privacy" },
    { id: "policy-changes", num: "12", prefix: "privacy" },
    { id: "contact-privacy", num: "13", prefix: "privacy" }
  ];

  var COOKIE_SECTIONS = [
    { id: "what-are-cookies", num: "1", prefix: "cookie" },
    { id: "how-we-use-cookies", num: "2", prefix: "cookie" },
    { id: "cookie-inventory", num: "3", prefix: "cookie" },
    { id: "cookie-categories", num: "4", prefix: "cookie" },
    { id: "managing-preferences", num: "5", prefix: "cookie" },
    { id: "browser-controls", num: "6", prefix: "cookie" },
    { id: "third-party-cookies", num: "7", prefix: "cookie" },
    { id: "retention-duration", num: "8", prefix: "cookie" },
    { id: "changes-to-policy", num: "9", prefix: "cookie" },
    { id: "contact-us", num: "10", prefix: "cookie" }
  ];

  function normalizeLocale(loc) {
    if (!loc) return "";
    loc = String(loc).toLowerCase().trim();
    if (loc === "zh-cn" || loc === "zh-hans" || loc === "zh_cn") return "zh";
    if (loc === "pt" || loc === "pt-pt" || loc === "pt_br") return "pt-br";
    return loc;
  }

  function resolveLocale() {
    var seg = (location.pathname || "/").toLowerCase().split("/")[1] || "";
    seg = normalizeLocale(seg);
    if (SUPPORTED.indexOf(seg) !== -1) return seg;

    var params = new URLSearchParams(location.search || "");
    var byQuery = normalizeLocale(params.get("lang") || "");
    if (SUPPORTED.indexOf(byQuery) !== -1) return byQuery;

    var saved = "";
    try { saved = normalizeLocale(localStorage.getItem("euxiss_lang") || ""); } catch (e) {}
    if (SUPPORTED.indexOf(saved) !== -1) return saved;

    return "en";
  }

  function translateDocumentBody(dict) {
    var path = location.pathname.toLowerCase();
    var isTerms = path.indexOf("term") !== -1 || (!path.indexOf("privacy") && !path.indexOf("cookie"));
    var isPrivacy = path.indexOf("privacy") !== -1;
    var isCookie = path.indexOf("cookie") !== -1;

    var sections = isCookie ? COOKIE_SECTIONS : (isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS);
    var prefix = isCookie ? "cookie" : (isPrivacy ? "privacy" : "terms");

    // Title & subtitle
    var docTitle = document.querySelector(".doc-title");
    if (docTitle && dict[prefix + ".title"]) docTitle.textContent = dict[prefix + ".title"];

    var docSub = document.querySelector(".doc-subtitle");
    if (docSub && dict[prefix + ".subtitle"]) docSub.textContent = dict[prefix + ".subtitle"];

    // Summary callout
    var calloutHeader = document.querySelector(".callout-header span");
    if (calloutHeader && dict[prefix + ".summaryTitle"]) calloutHeader.textContent = dict[prefix + ".summaryTitle"];

    var calloutP = document.querySelector(".callout-box.info p");
    if (calloutP && dict[prefix + ".summaryText"]) calloutP.textContent = dict[prefix + ".summaryText"];

    // Sidebar & Mobile TOC links and Section Headings
    sections.forEach(function(sec) {
      var tKey = sec.prefix + ".t" + sec.num;
      var hKey = sec.prefix + ".h" + sec.num;

      // TOC links
      if (dict[tKey]) {
        var desktopLinks = document.querySelectorAll("#desktopTocList a[href='#" + sec.id + "']");
        desktopLinks.forEach(function(a) { a.textContent = dict[tKey]; });

        var mobileLinks = document.querySelectorAll("#mobileTocPanel a[href='#" + sec.id + "']");
        mobileLinks.forEach(function(a) { a.textContent = dict[tKey]; });
      }

      // Section Headings
      if (dict[hKey]) {
        var sectionHeading = document.querySelector("#" + sec.id + " .section-heading span:first-child");
        if (sectionHeading) sectionHeading.textContent = dict[hKey];
      }
    });
  }

  function applyLegalTranslations(locale) {
    var dict = DICT[locale];
    if (!dict) return;

    // Topbar Nav items
    var navItems = document.querySelectorAll(".topbar-nav .nav-item span");
    if (navItems.length >= 5) {
      if (dict["nav.home"]) navItems[0].textContent = dict["nav.home"];
      if (dict["nav.keys"]) navItems[1].textContent = dict["nav.keys"];
      if (dict["nav.download"]) navItems[2].textContent = dict["nav.download"];
      if (dict["nav.signIn"]) navItems[3].textContent = dict["nav.signIn"];
      if (dict["nav.register"]) navItems[4].textContent = dict["nav.register"];
    }

    // Mobile drawer items
    var mItems = document.querySelectorAll(".mobile-menu-drawer a");
    if (mItems.length >= 8) {
      if (dict["footer.homePortal"] || dict["nav.home"]) mItems[0].textContent = dict["footer.homePortal"] || dict["nav.home"];
      if (dict["footer.accessKeys"] || dict["nav.keys"]) mItems[1].textContent = dict["footer.accessKeys"] || dict["nav.keys"];
      if (dict["nav.download"]) mItems[2].textContent = dict["nav.download"];
      if (dict["nav.signIn"]) mItems[3].textContent = dict["nav.signIn"];
      if (dict["footer.registerAccount"] || dict["nav.register"]) mItems[4].textContent = dict["footer.registerAccount"] || dict["nav.register"];
      if (dict["legal.terms"]) mItems[5].textContent = dict["legal.terms"];
      if (dict["legal.privacy"]) mItems[6].textContent = dict["legal.privacy"];
      if (dict["legal.cookies"]) mItems[7].textContent = dict["legal.cookies"];
    }

    // Legal Nav Strip
    var badge = document.querySelector(".legal-nav-badge span");
    if (badge && dict["legal.center"]) badge.textContent = dict["legal.center"];

    var tabLabels = document.querySelectorAll(".legal-tab-pill span");
    if (tabLabels.length >= 3) {
      if (dict["legal.terms"]) tabLabels[0].textContent = dict["legal.terms"];
      if (dict["legal.privacy"]) tabLabels[1].textContent = dict["legal.privacy"];
      if (dict["legal.cookies"]) tabLabels[2].textContent = dict["legal.cookies"];
    }

    // Hero eyebrow
    var eyebrow = document.querySelector(".doc-eyebrow span");
    if (eyebrow && dict["hero.eyebrow"]) eyebrow.textContent = dict["hero.eyebrow"];

    // Meta labels
    var metaItems = document.querySelectorAll(".doc-meta-item span");
    metaItems.forEach(function (el) {
      var t = el.textContent.trim().toLowerCase();
      if (t.indexOf("effective:") !== -1 && dict["meta.effective"]) {
        var str = el.querySelector("strong") ? el.querySelector("strong").textContent : "";
        el.innerHTML = dict["meta.effective"] + ": <strong>" + str + "</strong>";
      } else if (t.indexOf("last updated:") !== -1 && dict["meta.updated"]) {
        var str2 = el.querySelector("strong") ? el.querySelector("strong").textContent : "";
        el.innerHTML = dict["meta.updated"] + ": <strong>" + str2 + "</strong>";
      }
    });

    // Action buttons
    var printBtn = document.querySelector(".doc-actions button[onclick*='print'] span");
    if (printBtn && dict["action.print"]) printBtn.textContent = dict["action.print"];
    var shareBtn = document.getElementById("copyLinkText");
    if (shareBtn && dict["action.share"]) shareBtn.textContent = dict["action.share"];

    // TOC Headings
    var tocTitle = document.querySelector(".toc-title span:first-child");
    if (tocTitle && dict["toc.title"]) tocTitle.textContent = dict["toc.title"];

    var helpTitle = document.querySelector(".sidebar-help-card h4");
    if (helpTitle && dict["toc.helpTitle"]) helpTitle.textContent = dict["toc.helpTitle"];

    var helpDesc = document.querySelector(".sidebar-help-card p");
    if (helpDesc && dict["toc.helpDesc"]) helpDesc.textContent = dict["toc.helpDesc"];

    var helpDiscord = document.querySelector(".sidebar-help-card a span");
    if (helpDiscord && dict["toc.helpDiscord"]) helpDiscord.textContent = dict["toc.helpDiscord"];

    // Mobile TOC trigger
    var mobileTocText = document.getElementById("mobileTocCurrentSection");
    if (mobileTocText && dict["mobile.toc"]) {
      var count = document.querySelectorAll("#desktopTocList li").length;
      mobileTocText.textContent = dict["mobile.toc"] + (count ? " (" + count + " " + (dict["toc.sections"] || "") + ")" : "");
    }

    // Pagination / Next-Prev Cards
    var prevDocLabel = document.querySelector(".doc-nav-card:first-child .doc-nav-label");
    if (prevDocLabel && dict["nav.prevDoc"]) prevDocLabel.textContent = dict["nav.prevDoc"];

    var nextDocLabel = document.querySelector(".doc-nav-card:last-child .doc-nav-label");
    if (nextDocLabel && dict["nav.nextDoc"]) nextDocLabel.textContent = dict["nav.nextDoc"];

    // Footer
    var footerBrandDesc = document.querySelector(".footer-brand-desc");
    if (footerBrandDesc && dict["footer.desc"]) footerBrandDesc.textContent = dict["footer.desc"];

    var footerCols = document.querySelectorAll(".footer-col h5");
    if (footerCols.length >= 3) {
      if (dict["footer.portals"]) footerCols[0].textContent = dict["footer.portals"];
      if (dict["footer.community"]) footerCols[1].textContent = dict["footer.community"];
      if (dict["footer.legal"]) footerCols[2].textContent = dict["footer.legal"];
    }

    var footerLinks = document.querySelectorAll(".footer-links a");
    var fLinkKeys = [
      "footer.homePortal", "footer.downloadClient", "footer.accessKeys", "footer.playerSignIn", "footer.registerAccount",
      "footer.officialDiscord", "footer.followX", "footer.serverStatus", "footer.emailSupport",
      "legal.terms", "legal.privacy", "legal.cookies", "footer.privacyChoices"
    ];
    for (var j = 0; j < footerLinks.length && j < fLinkKeys.length; j++) {
      var key = fLinkKeys[j];
      if (key && dict[key] && footerLinks[j]) {
        footerLinks[j].textContent = dict[key];
      }
    }

    var returnLogin = document.querySelector(".footer-bottom div a");
    if (returnLogin && dict["footer.returnLogin"]) returnLogin.textContent = dict["footer.returnLogin"];

    // Translate Document Body, Sections, and TOCs
    translateDocumentBody(dict);
  }

  function init() {
    var locale = resolveLocale();
    var html = document.documentElement;

    html.setAttribute("lang", locale === "pt-br" ? "pt-BR" : locale);
    html.setAttribute("dir", RTL[locale] ? "rtl" : "ltr");

    if (locale !== "en") {
      applyLegalTranslations(locale);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", init);
})();
