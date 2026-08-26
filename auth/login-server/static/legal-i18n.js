/*
 * EUXISS Legal Center internationalization (i18n) engine.
 * Full Multilingual Translation Engine for:
 * - Terms of Service (/legal/terms-of-service)
 * - Privacy Policy (/legal/privacy-policy)
 * - Cookie Policy (/legal/cookie-policy)
 * Across all 12 supported locales: en, zh, ja, ko, de, fr, ru, es, pt-br, it, tr, ar.
 */
(function () {
  "use strict";

  var SUPPORTED = ["en", "zh", "ja", "ko", "de", "fr", "ru", "es", "pt-br", "it", "tr", "ar"];
  var RTL = { ar: true };

  var UI_DICT = {
    zh: {
      "nav.home": "首页", "nav.keys": "密钥", "nav.download": "下载 APK", "nav.signIn": "登录", "nav.register": "注册",
      "legal.center": "法律中心", "legal.terms": "服务条款", "legal.privacy": "隐私政策", "legal.cookies": "Cookie 政策",
      "hero.eyebrow": "FreeFireServer 法律文档", "meta.effective": "生效日期", "meta.updated": "最后更新", "meta.readTime": "阅读时间",
      "action.print": "打印", "action.share": "分享", "action.copied": "链接已复制！", "toc.title": "本页目录", "toc.sections": "个章节",
      "toc.helpTitle": "需要帮助吗？", "toc.helpDesc": "对我们的法律条款或隐私政策有疑问？", "toc.helpDiscord": "加入我们的 Discord",
      "mobile.toc": "目录", "nav.prevDoc": "← 上一项政策", "nav.nextDoc": "下一项政策 →",
      "footer.desc": "专为 Free Fire 打造的高性能私人游戏服务器模拟器、匹配网络与身份验证系统。",
      "footer.portals": "门户", "footer.community": "社区", "footer.legal": "法律中心",
      "footer.homePortal": "主页门户", "footer.downloadClient": "下载客户端 APK", "footer.accessKeys": "访问密钥",
      "footer.playerSignIn": "玩家登录", "footer.registerAccount": "注册账户", "footer.officialDiscord": "官方 Discord",
      "footer.followX": "关注 X (@lonowin)", "footer.serverStatus": "服务器状态与常见问题", "footer.emailSupport": "邮件支持",
      "footer.privacyChoices": "隐私选择", "footer.returnLogin": "← 返回登录"
    },
    ja: {
      "nav.home": "ホーム", "nav.keys": "キー", "nav.download": "APK ダウンロード", "nav.signIn": "サインイン", "nav.register": "新規登録",
      "legal.center": "リーガルセンター", "legal.terms": "利用規約", "legal.privacy": "プライバシーポリシー", "legal.cookies": "Cookie ポリシー",
      "hero.eyebrow": "FreeFireServer 法的文書", "meta.effective": "発効日", "meta.updated": "最終更新日", "meta.readTime": "読了時間",
      "action.print": "印刷", "action.share": "共有", "action.copied": "リンクをコピーしました！", "toc.title": "目次", "toc.sections": "セクション",
      "toc.helpTitle": "サポートが必要ですか？", "toc.helpDesc": "利用規約やプライバシーポリシーについてご不明な点がありますか？", "toc.helpDiscord": "Discord に参加",
      "mobile.toc": "目次", "nav.prevDoc": "← 前のポリシー", "nav.nextDoc": "次のポリシー →",
      "footer.desc": "Free Fire 向けの高パフォーマンスなプライベートゲームサーバーエミュレータ、マッチメイキングおよび認証インフラ。",
      "footer.portals": "ポータル", "footer.community": "コミュニティ", "footer.legal": "リーガルセンター",
      "footer.homePortal": "ホームポータル", "footer.downloadClient": "クライアント APK をダウンロード", "footer.accessKeys": "アクセスキー",
      "footer.playerSignIn": "サインイン", "footer.registerAccount": "アカウント登録", "footer.officialDiscord": "公式 Discord",
      "footer.followX": "X でフォロー (@lonowin)", "footer.serverStatus": "サーバーステータス & FAQ", "footer.emailSupport": "メールサポート",
      "footer.privacyChoices": "プライバシーの選択", "footer.returnLogin": "← ログインに戻る"
    },
    ko: {
      "nav.home": "홈", "nav.keys": "키", "nav.download": "APK 다운로드", "nav.signIn": "로그인", "nav.register": "회원가입",
      "legal.center": "법적 센터", "legal.terms": "서비스 약관", "legal.privacy": "개인정보 처리방침", "legal.cookies": "쿠키 정책",
      "hero.eyebrow": "FreeFireServer 법적 문서", "meta.effective": "시행일", "meta.updated": "최종 수정일", "meta.readTime": "소요 시간",
      "action.print": "인쇄", "action.share": "공유", "action.copied": "링크 복사 완료!", "toc.title": "목차", "toc.sections": "개 섹션",
      "toc.helpTitle": "도움이 필요하신가요?", "toc.helpDesc": "이용약관 또는 개인정보 보호정책에 대해 문의사항이 있으신가요?", "toc.helpDiscord": "Discord 커뮤니티 참여",
      "mobile.toc": "목차", "nav.prevDoc": "← 이전 정책", "nav.nextDoc": "다음 정책 →",
      "footer.desc": "Free Fire를 위한 고성능 프라이빗 게임 서버 에뮬레이터, 매치메이킹 네트워크 및 인증 인프라.",
      "footer.portals": "포털", "footer.community": "커뮤니티", "footer.legal": "법적 센터",
      "footer.homePortal": "홈 포털", "footer.downloadClient": "클라이언트 APK 다운로드", "footer.accessKeys": "액세스 키",
      "footer.playerSignIn": "플레이어 로그인", "footer.registerAccount": "계정 등록", "footer.officialDiscord": "공식 Discord",
      "footer.followX": "X 팔로우 (@lonowin)", "footer.serverStatus": "서버 상태 및 FAQ", "footer.emailSupport": "이메일 지원",
      "footer.privacyChoices": "개인정보 설정", "footer.returnLogin": "← 로그인으로 돌아가기"
    },
    ar: {
      "nav.home": "الرئيسية", "nav.keys": "المفاتيح", "nav.download": "تحميل APK", "nav.signIn": "تسجيل الدخول", "nav.register": "إنشاء حساب",
      "legal.center": "المركز القانوني", "legal.terms": "شروط الخدمة", "legal.privacy": "سياسة الخصوصية", "legal.cookies": "سياسة ملفات تعريف الارتباط",
      "hero.eyebrow": "الوثائق القانونية لسيرفر FreeFireServer", "meta.effective": "تاريخ السريان", "meta.updated": "آخر تحديث", "meta.readTime": "وقت القراءة",
      "action.print": "طباعة", "action.share": "مشاركة", "action.copied": "تم نسخ الرابط!", "toc.title": "محتويات الصفحة", "toc.sections": "أقسام",
      "toc.helpTitle": "هل تحتاج إلى مساعدة؟", "toc.helpDesc": "هل لديك أي استفسار حول الشروط القانونية أو ممارسات الخصوصية؟", "toc.helpDiscord": "انضم إلى مجتمع Discord",
      "mobile.toc": "فهرس المحتويات", "nav.prevDoc": "← الوثيقة السابقة", "nav.nextDoc": "الوثيقة التالية →",
      "footer.desc": "محاكي سيرفر ألعاب خاص فائق الأداء وشبكة توافق وبنية مصادقة متطورة للعبة Free Fire.",
      "footer.portals": "البوابات", "footer.community": "المجتمع", "footer.legal": "المركز القانوني",
      "footer.homePortal": "بوابة الرئيسية", "footer.downloadClient": "تحميل عميل اللعبة APK", "footer.accessKeys": "مفاتيح الوصول",
      "footer.playerSignIn": "تسجيل دخول اللاعبين", "footer.registerAccount": "إنشاء حساب جديد", "footer.officialDiscord": "سيرفر Discord الرسمي",
      "footer.followX": "تابعنا على منصة X (@lonowin)", "footer.serverStatus": "حالة السيرفر والأسئلة الشائعة", "footer.emailSupport": "الدعم عبر البريد الإلكتروني",
      "footer.privacyChoices": "خيارات الخصوصية", "footer.returnLogin": "← العودة لتسجيل الدخول"
    },
    de: {
      "nav.home": "Startseite", "nav.keys": "Schlüssel", "nav.download": "APK herunterladen", "nav.signIn": "Anmelden", "nav.register": "Registrieren",
      "legal.center": "Rechtliches Zentrum", "legal.terms": "Nutzungsbedingungen", "legal.privacy": "Datenschutzerklärung", "legal.cookies": "Cookie-Richtlinie",
      "hero.eyebrow": "FreeFireServer Rechtliche Dokumentation", "meta.effective": "Gültig ab", "meta.updated": "Zuletzt aktualisiert", "meta.readTime": "Lesezeit",
      "action.print": "Drucken", "action.share": "Teilen", "action.copied": "Link kopiert!", "toc.title": "Auf dieser Seite", "toc.sections": "Abschnitte",
      "toc.helpTitle": "Brauchst du Hilfe?", "toc.helpDesc": "Fragen zu unseren Nutzungsbedingungen oder Datenschutzrichtlinien?", "toc.helpDiscord": "Unserem Discord beitreten",
      "mobile.toc": "Inhaltsverzeichnis", "nav.prevDoc": "← Vorherige Richtlinie", "nav.nextDoc": "Nächste Richtlinie →",
      "footer.desc": "Hochleistungsfähiger privater Spielserver-Emulator, Matchmaking-Netzwerk und Authentifizierungsinfrastruktur für Free Fire.",
      "footer.portals": "Portale", "footer.community": "Community", "footer.legal": "Rechtliches Zentrum",
      "footer.homePortal": "Startseiten-Portal", "footer.downloadClient": "Client-APK herunterladen", "footer.accessKeys": "Zugangsschlüssel",
      "footer.playerSignIn": "Spieler-Login", "footer.registerAccount": "Konto registrieren", "footer.officialDiscord": "Offizieller Discord",
      "footer.followX": "Auf X folgen (@lonowin)", "footer.serverStatus": "Serverstatus & FAQ", "footer.emailSupport": "E-Mail-Support",
      "footer.privacyChoices": "Datenschutzauswahl", "footer.returnLogin": "← Zurück zum Login"
    },
    fr: {
      "nav.home": "Accueil", "nav.keys": "Clés", "nav.download": "Télécharger APK", "nav.signIn": "Connexion", "nav.register": "Inscription",
      "legal.center": "Centre Juridique", "legal.terms": "Conditions d'utilisation", "legal.privacy": "Politique de confidentialité", "legal.cookies": "Politique des cookies",
      "hero.eyebrow": "Documentation juridique FreeFireServer", "meta.effective": "Date d'effet", "meta.updated": "Dernière mise à jour", "meta.readTime": "Temps de lecture",
      "action.print": "Imprimer", "action.share": "Partager", "action.copied": "Lien copié !", "toc.title": "Sur cette page", "toc.sections": "sections",
      "toc.helpTitle": "Besoin d'aide ?", "toc.helpDesc": "Des questions sur nos conditions ou notre politique de confidentialité ?", "toc.helpDiscord": "Rejoindre notre Discord",
      "mobile.toc": "Table des matières", "nav.prevDoc": "← Politique précédente", "nav.nextDoc": "Politique suivante →",
      "footer.desc": "Émulateur de serveur de jeu privé haute performance, réseau de matchmaking et infrastructure d'authentification pour Free Fire.",
      "footer.portals": "Portails", "footer.community": "Communauté", "footer.legal": "Centre Juridique",
      "footer.homePortal": "Portail d'accueil", "footer.downloadClient": "Télécharger l'APK Client", "footer.accessKeys": "Clés d'accès",
      "footer.playerSignIn": "Connexion joueur", "footer.registerAccount": "Créer un compte", "footer.officialDiscord": "Discord officiel",
      "footer.followX": "Suivre sur X (@lonowin)", "footer.serverStatus": "Statut du serveur et FAQ", "footer.emailSupport": "Support par e-mail",
      "footer.privacyChoices": "Choix de confidentialité", "footer.returnLogin": "← Retour à la connexion"
    },
    ru: {
      "nav.home": "Главная", "nav.keys": "Ключи", "nav.download": "Скачать APK", "nav.signIn": "Вход", "nav.register": "Регистрация",
      "legal.center": "Правовой центр", "legal.terms": "Условия использования", "legal.privacy": "Политика конфиденциальности", "legal.cookies": "Политика cookie",
      "hero.eyebrow": "Правовая документация FreeFireServer", "meta.effective": "Дата вступления", "meta.updated": "Обновлено", "meta.readTime": "Время чтения",
      "action.print": "Печать", "action.share": "Поделиться", "action.copied": "Ссылка скопирована!", "toc.title": "На этой странице", "toc.sections": "разделов",
      "toc.helpTitle": "Нужна помощь?", "toc.helpDesc": "Есть вопросы по нашим условиям или политике конфиденциальности?", "toc.helpDiscord": "Присоединиться к Discord",
      "mobile.toc": "Оглавление", "nav.prevDoc": "← Предыдущий документ", "nav.nextDoc": "Следующий документ →",
      "footer.desc": "Высокопроизводительный эмулятор приватного игрового сервера, система подбора игроков и инфраструктура аутентификации для Free Fire.",
      "footer.portals": "Порталы", "footer.community": "Сообщество", "footer.legal": "Правовой центр",
      "footer.homePortal": "Главный портал", "footer.downloadClient": "Скачать клиент APK", "footer.accessKeys": "Ключи доступа",
      "footer.playerSignIn": "Вход для игроков", "footer.registerAccount": "Регистрация аккаунта", "footer.officialDiscord": "Официальный Discord",
      "footer.followX": "Подписаться в X (@lonowin)", "footer.serverStatus": "Статус сервера и FAQ", "footer.emailSupport": "Служба поддержки",
      "footer.privacyChoices": "Настройки приватности", "footer.returnLogin": "← Вернуться к входу"
    },
    es: {
      "nav.home": "Inicio", "nav.keys": "Claves", "nav.download": "Descargar APK", "nav.signIn": "Iniciar sesión", "nav.register": "Registrarse",
      "legal.center": "Centro Legal", "legal.terms": "Términos de servicio", "legal.privacy": "Política de privacidad", "legal.cookies": "Política de cookies",
      "hero.eyebrow": "Documentación legal de FreeFireServer", "meta.effective": "Fecha de vigencia", "meta.updated": "Última actualización", "meta.readTime": "Tiempo de lectura",
      "action.print": "Imprimir", "action.share": "Compartir", "action.copied": "¡Enlace copiado!", "toc.title": "En esta página", "toc.sections": "secciones",
      "toc.helpTitle": "¿Necesitas ayuda?", "toc.helpDesc": "¿Tienes preguntas sobre nuestros términos o políticas de privacidad?", "toc.helpDiscord": "Únete a nuestro Discord",
      "mobile.toc": "Tabla de contenidos", "nav.prevDoc": "← Política anterior", "nav.nextDoc": "Siguiente política →",
      "footer.desc": "Emulador de servidor de juego privado de alto rendimiento, red de emparejamiento e infraestructura de autenticación para Free Fire.",
      "footer.portals": "Portales", "footer.community": "Comunidad", "footer.legal": "Centro Legal",
      "footer.homePortal": "Portal de Inicio", "footer.downloadClient": "Descargar APK del cliente", "footer.accessKeys": "Claves de acceso",
      "footer.playerSignIn": "Acceso de jugadores", "footer.registerAccount": "Registrar cuenta", "footer.officialDiscord": "Discord oficial",
      "footer.followX": "Seguir en X (@lonowin)", "footer.serverStatus": "Estado del servidor y FAQ", "footer.emailSupport": "Soporte por correo",
      "footer.privacyChoices": "Preferencias de privacidad", "footer.returnLogin": "← Volver al inicio"
    },
    "pt-br": {
      "nav.home": "Início", "nav.keys": "Chaves", "nav.download": "Baixar APK", "nav.signIn": "Entrar", "nav.register": "Cadastrar",
      "legal.center": "Centro Legal", "legal.terms": "Termos de Serviço", "legal.privacy": "Política de Privacidade", "legal.cookies": "Política de Cookies",
      "hero.eyebrow": "Documentação Legal do FreeFireServer", "meta.effective": "Data de vigência", "meta.updated": "Última atualização", "meta.readTime": "Tempo de leitura",
      "action.print": "Imprimir", "action.share": "Compartilhar", "action.copied": "Link copiado!", "toc.title": "Nesta página", "toc.sections": "seções",
      "toc.helpTitle": "Precisa de ajuda?", "toc.helpDesc": "Tem dúvidas sobre nossos termos ou práticas de privacidade?", "toc.helpDiscord": "Entrar no Discord",
      "mobile.toc": "Índice", "nav.prevDoc": "← Política anterior", "nav.nextDoc": "Próxima política →",
      "footer.desc": "Emulador de servidor de jogo privado de alto desempenho, rede de matchmaking e infraestrutura de autenticação para Free Fire.",
      "footer.portals": "Portais", "footer.community": "Comunidade", "footer.legal": "Centro Legal",
      "footer.homePortal": "Portal Inicial", "footer.downloadClient": "Baixar APK do Cliente", "footer.accessKeys": "Chaves de Acesso",
      "footer.playerSignIn": "Login de Jogador", "footer.registerAccount": "Criar Conta", "footer.officialDiscord": "Discord Oficial",
      "footer.followX": "Seguir no X (@lonowin)", "footer.serverStatus": "Status do Servidor e FAQ", "footer.emailSupport": "Suporte por E-mail",
      "footer.privacyChoices": "Preferências de Privacidade", "footer.returnLogin": "← Voltar ao Login"
    },
    it: {
      "nav.home": "Home", "nav.keys": "Chiavi", "nav.download": "Scarica APK", "nav.signIn": "Accedi", "nav.register": "Registrati",
      "legal.center": "Centro Legale", "legal.terms": "Termini di servizio", "legal.privacy": "Informativa sulla privacy", "legal.cookies": "Cookie policy",
      "hero.eyebrow": "Documentazione legale FreeFireServer", "meta.effective": "Data di entrata in vigore", "meta.updated": "Ultimo aggiornamento", "meta.readTime": "Tempo di lettura",
      "action.print": "Stampa", "action.share": "Condividi", "action.copied": "Link copiato!", "toc.title": "In questa pagina", "toc.sections": "sezioni",
      "toc.helpTitle": "Hai bisogno di assistenza?", "toc.helpDesc": "Hai domande sui nostri termini legali o sulla privacy?", "toc.helpDiscord": "Unisciti al nostro Discord",
      "mobile.toc": "Indice", "nav.prevDoc": "← Politica precedente", "nav.nextDoc": "Politica successiva →",
      "footer.desc": "Emulatore di server di gioco privato ad alte prestazioni, rete di matchmaking e infrastruttura di autenticazione per Free Fire.",
      "footer.portals": "Portali", "footer.community": "Community", "footer.legal": "Centro Legale",
      "footer.homePortal": "Portale Home", "footer.downloadClient": "Scarica APK Client", "footer.accessKeys": "Chiavi di accesso",
      "footer.playerSignIn": "Accesso giocatore", "footer.registerAccount": "Registra account", "footer.officialDiscord": "Discord Ufficiale",
      "footer.followX": "Segui su X (@lonowin)", "footer.serverStatus": "Stato del server e FAQ", "footer.emailSupport": "Supporto e-mail",
      "footer.privacyChoices": "Scelte di privacy", "footer.returnLogin": "← Torna al login"
    },
    tr: {
      "nav.home": "Ana Sayfa", "nav.keys": "Anahtarlar", "nav.download": "APK İndir", "nav.signIn": "Giriş Yap", "nav.register": "Kayıt Ol",
      "legal.center": "Yasal Merkez", "legal.terms": "Hizmet Koşulları", "legal.privacy": "Gizlilik Politikası", "legal.cookies": "Çerez Politikası",
      "hero.eyebrow": "FreeFireServer Yasal Belgeleri", "meta.effective": "Yürürlük Tarihi", "meta.updated": "Son Güncelleme", "meta.readTime": "Okuma Süresi",
      "action.print": "Yazdır", "action.share": "Paylaş", "action.copied": "Bağlantı kopyalandı!", "toc.title": "Bu Sayfada", "toc.sections": "bölüm",
      "toc.helpTitle": "Yardıma mı ihtiyacınız var?", "toc.helpDesc": "Yasal şartlarımız veya gizlilik politikamız hakkında sorularınız mı var?", "toc.helpDiscord": "Discord'umuza Katılın",
      "mobile.toc": "İçindekiler", "nav.prevDoc": "← Önceki Politika", "nav.nextDoc": "Sonraki Politika →",
      "footer.desc": "Free Fire için yüksek performanslı özel oyun sunucusu öykünücüsü, eşleştirme ağı ve kimlik doğrulama altyapısı.",
      "footer.portals": "Portallar", "footer.community": "Topluluk", "footer.legal": "Yasal Merkez",
      "footer.homePortal": "Ana Portal", "footer.downloadClient": "İstemci APK İndir", "footer.accessKeys": "Erişim Anahtarları",
      "footer.playerSignIn": "Oyuncu Girişi", "footer.registerAccount": "Kayıt Ol", "footer.officialDiscord": "Resmi Discord",
      "footer.followX": "X'te Takip Et (@lonowin)", "footer.serverStatus": "Sunucu Durumu ve SSS", "footer.emailSupport": "E-posta Desteği",
      "footer.privacyChoices": "Gizlilik Tercihleri", "footer.returnLogin": "← Girişe Dön"
    }
  };

  /* -------------------------------------------------------------------------- */
  /* Document Content Localizations                                             */
  /* -------------------------------------------------------------------------- */
  var DOC_DATA = {
    /* =========================== 日本語 (JA) =========================== */
    ja: {
      terms: {
        title: "利用規約",
        subtitle: "FreeFireServer のインフラストラクチャおよびクライアントソフトウェアへのアクセスおよび利用を規定する公式の法的規約。",
        summaryTitle: "規約の概要（わかりやすい解説）",
        summaryText: "FreeFireServer (EUXISS) は、研究、ネットワーク実験、コミュニティプレイのために作成された無料の非営利プライベートサーバーエミュレータです。本ポータルを利用し、クライアントをダウンロードし、キーを生成してプレイすることにより、フェアプレイ規則を遵守し、チートや不正行為を行わず、本プロジェクトが Garena とは無関係の独立したコミュニティプロジェクトであることを理解し同意したものとみなされます。",
        sections: [
          { id: "introduction", title: "1. はじめに＆概要", heading: "はじめに＆概要", html: "<p><strong>FreeFireServer</strong>（<strong>PROJECT EUXISS</strong> ブランドとして運営、以下「FreeFireServer」「EUXISS」「当方」といいます）へようこそ。本利用規約（以下「本規約」）は、お客様（「ユーザー」「プレイヤー」または「あなた」）と FreeFireServer 運営者との間で法的に拘束力を持つ合意を形成します。</p><p>本規約は、FreeFireServer に関連するすべてのウェブサイト、認証エンドポイント、アクセスキー生成システム、クライアントダウンロードリポジトリ、Discord ボット連携、およびリアルタイムゲームサーバーインフラストラクチャ（総称して「本サービス」）へのアクセスおよび利用に適用されます。</p><p>本サービスのいかなる部分にアクセスまたは利用する前にも、本規約を注意深くお読みください。本規約の条項に同意されない場合は、直ちにすべてのアクセスを停止し、関連するクライアントソフトウェアをアンインストールしてください。</p>" },
          { id: "acceptance", title: "2. 規約への同意", heading: "規約への同意", html: "<p>アカウントの作成、Discord OAuth2 による認証、アクセスキーの生成、ゲームパッチや APK ファイルのダウンロード、または当方の TCP/UDP サーバーアドレスへの接続を行うことにより、お客様は本規約、ならびに当方の<strong>プライバシーポリシー</strong>および <strong>Cookie ポリシー</strong>を読み、理解し、拘束されることに同意したものとみなされます。</p><p>本規約の改定が公開された後も継続して本サービスをご利用いただくことで、改定後の規約に同意したものとみなされます。</p>" },
          { id: "eligibility", title: "3. 利用資格と年齢制限", heading: "利用資格と年齢制限", html: "<p>本サービスを利用するには、13歳以上である必要があります。13歳以上かつ成年年齢未満である場合は、親権者または法定代理人が本規約を確認し同意していることを表明するものとします。</p>" },
          { id: "service-description", title: "4. サービスの説明", heading: "サービスの説明", html: "<p>FreeFireServer は、教育研究、遅延テスト、カスタムマッチのために互換性のあるクライアントと連携するよう設計された、独立したマルチプレイヤーゲームサーバー環境を提供します。</p><div class='callout-box info'><div class='callout-header'><span>非営利ポリシー：ゲーム内課金やサブスクリプションは一切ありません</span></div><p>FreeFireServer は完全な無料プレイモデルで運営されています。ダイヤや有料アイテムの金銭販売は一切行いません。</p></div>" },
          { id: "accounts-security", title: "5. アカウントとセキュリティ", heading: "アカウントとセキュリティ", html: "<p>認証情報の機密性を維持する責任はお客様にあります。ボットによる自動登録やアカウントの不正共有は固く禁止されています。</p>" },
          { id: "access-keys", title: "6. アクセスキーと認証", heading: "アクセスキーと認証", html: "<p>ゲームサバールームへのアクセスには、キーポータルで生成された有効なアクセスキーが必要です。キーの改ざんやバイパスは規約違反となります。</p>" },
          { id: "downloads-software", title: "7. ダウンロードとソフトウェア", heading: "ダウンロードとソフトウェア", html: "<p>安全性確保のため、クライアント APK/XAPK は必ず公式ポータルからのみダウンロードしてください。</p>" },
          { id: "fair-play", title: "8. フェアプレイと行動規範", heading: "フェアプレイと行動規範", html: "<p>すべてのプレイヤーに敬意を持って接し、暴言や嫌がらせを避け、フェアプレイの精神を保ってください。</p>" },
          { id: "prohibited-activities", title: "9. 禁止事項", heading: "禁止事項", html: "<p>エイムボットや加速等のチート使用、DDoS 攻撃、パケット改ざん、なりすましは即時永久 BAN の対象となります。</p>" },
          { id: "intellectual-property", title: "10. 知的財産権", heading: "知的財産権と非提携免責", html: "<p>FreeFireServer は独立した非営利プロジェクトであり、Garena International や Sea Limited とは一切関係ありません。「Free Fire」および「Garena」は Garena International の登録商標です。</p>" },
          { id: "service-availability", title: "11. 提供状況とメンテナンス", heading: "提供状況とメンテナンス", html: "<p>実験的なコミュニティサーバーのため、中断のない継続的な提供を保証するものではありません。</p>" },
          { id: "suspension-termination", title: "12. 停止および終了", heading: "停止および終了", html: "<p>規約違反やサーバー攻撃が確認された場合、予告なくアカウントの停止および IP の遮断を行います。</p>" },
          { id: "disclaimer-warranties", title: "13. 保証の否認", heading: "保証の否認", html: "<p>本サービスは「現状有姿」で提供され、いかなる明示または黙示の保証も行いません。</p>" },
          { id: "limitation-liability", title: "14. 責任の制限", heading: "責任の制限", html: "<p>本サービスは完全無料で提供されているため、運営者の損害賠償責任総額は 0 ドル（$0.00）とします。</p>" },
          { id: "indemnification", title: "15. 免責・補償", heading: "免責・補償", html: "<p>お客様の規約違反や不正行為に起因する損害について、当方を防御・補償することに同意するものとします。</p>" },
          { id: "governing-law", title: "16. 準拠法と紛争解決", heading: "準拠法と紛争解決", html: "<p>本規約は一般的な国際法原則に基づきます。紛争時はまず Discord やメールでの友好的解決を試みます。</p>" },
          { id: "changes-to-terms", title: "17. 規約の変更", heading: "規約の変更", html: "<p>当方は本規約を随時更新する権利を留保します。改定後も利用を継続することで同意とみなされます。</p>" },
          { id: "contact-information", title: "18. お問い合わせ", heading: "お問い合わせ", html: "<p>ご不明な点は公式 Discord またはメール（<code>support@11-eleven.xyz</code>）までお問い合わせください。</p>" }
        ]
      },
      privacy: {
        title: "プライバシーポリシー",
        subtitle: "FreeFireServer が厳格なデータ最小化の原則に基づいて情報をどのように処理、保護、保存するかをご確認ください。",
        summaryTitle: "プライバシーの概要",
        summaryText: "FreeFireServer はデータ最小化を徹底しています。アカウント登録、マッチメイキング接続、ボット対策に必要な最小限の技術識別子のみを収集します。個人データの販売、広告プロファイリング、支払情報の収集は一切行いません。",
        sections: [
          { id: "introduction", title: "1. はじめに＆プライバシー理念", heading: "はじめに＆プライバシー理念", html: "<p>FreeFireServer（PROJECT EUXISS）は、ユーザーのプライバシーを最優先事項として尊重し、マルチプレイヤー対戦とセキュリティに必要な最小限のデータのみを処理します。</p>" },
          { id: "information-collected", title: "2. 収集する情報", heading: "収集する情報", html: "<p>収集対象はユーザー名、暗号化パスワード、Discord ID、IP アドレス、接続ログなどの技術情報のみです。クレジットカードや個人識別番号などの機密情報は一切収集しません。</p>" },
          { id: "collection-methods", title: "3. データの収集方法", heading: "データの収集方法", html: "<p>ユーザーによる直接入力、Discord OAuth2 連携、およびゲームクライアントとサーバー間の自動通信を通じて収集されます。</p>" },
          { id: "purpose-of-processing", title: "4. 利用目的と法的根拠", heading: "利用目的と法的根拠", html: "<p>対戦マッチメイキングの提供、アカウント認証、不正ツール（チート）対策、およびサーバー攻撃からの保護のためにのみ使用されます。</p>" },
          { id: "security-measures", title: "5. セキュリティと暗号化", heading: "セキュリティと暗号化", html: "<p>すべての通信は TLS 1.2/1.3 で暗号化され、パスワードは強力なハッシュ化アルゴリズム（Bcrypt/Argon2）で保護されます。</p>" },
          { id: "data-retention", title: "6. データの保持と削除", heading: "データの保持と削除", html: "<p>一時トークンは10〜15分、アクセスキーは24時間、サーバーログは14〜30日で自動消去されます。アカウント削除要求には速やかに対応します。</p>" },
          { id: "cookies-storage", title: "7. Cookie とローカルストレージ", heading: "Cookie とローカルストレージ", html: "<p>ログインセッションの維持とテーマ設定の保存にのみ使用され、広告追跡 Cookie は一切使用しません。</p>" },
          { id: "third-party-services", title: "8. サードパーティサービス", heading: "サードパーティサービス", html: "<p>インフラ保護のために Cloudflare、ログイン認証のために Discord Inc. を利用しています。個人データを第三者へ販売することはありません。</p>" },
          { id: "international-transfers", title: "9. 国際データ転送", heading: "国際データ転送", html: "<p>世界中のプレイヤーの低遅延接続のため、グローバルサーバー上で通信が処理されます。</p>" },
          { id: "children-privacy", title: "10. お子様のプライバシー", heading: "お子様のプライバシー", html: "<p>13歳未満のお子様から故意に個人情報を収集することはありません。発見した場合は直ちに削除します。</p>" },
          { id: "user-rights", title: "11. お客様の権利と削除要求", heading: "お客様の権利と削除要求", html: "<p>登録データの確認やアカウントの完全削除をいつでもリクエストできます（宛先: <code>privacy@11-eleven.xyz</code>）。</p>" },
          { id: "policy-changes", title: "12. ポリシーの変更", heading: "ポリシーの変更", html: "<p>本ポリシーが変更された場合は、ページ上部の更新日を変更しコミュニティに通知します。</p>" },
          { id: "contact-privacy", title: "13. プライバシー窓口", heading: "プライバシー窓口", html: "<p>プライバシーに関するお問い合わせは <code>privacy@11-eleven.xyz</code> までご連絡ください。</p>" }
        ]
      },
      cookies: {
        title: "Cookie およびストレージポリシー",
        subtitle: "FreeFireServer がセッション保護と設定保存のために Cookie とストレージ技術を利用する方法の説明。",
        summaryTitle: "Cookie 利用の要点",
        summaryText: "FreeFireServer では、ログイン認証、セキュリティ検証、テーマ設定の保存に必要な Cookie およびブラウザのローカルストレージのみを使用します。広告追跡や営利目的のデータ収集は一切行いません。",
        sections: [
          { id: "what-are-cookies", title: "1. Cookie とストレージについて", heading: "Cookie と Web ストレージについて", html: "<p>Cookie やローカルストレージは、ウェブサイトを安全かつ効率的に動作させ、設定を記憶するために端末に保存される小さなデータです。</p>" },
          { id: "how-we-use-cookies", title: "2. ストレージ技術の利用方法", heading: "ストレージ技術の利用方法", html: "<p>ログイン状態の保持、CSRF や不正アクセスからの保護、およびダークモード設定の保存にのみ使用します。</p>" },
          { id: "cookie-inventory", title: "3. 有効な Cookie 一覧", heading: "有効な Cookie 一覧", html: "<p>セッショントークン（<code>token</code>）、同意設定（<code>site_cookie_consent</code>）、外観設定（<code>site_prefs</code>）、Cloudflare セキュリティトークン（<code>__cf_bm</code>）を使用しています。</p>" },
          { id: "cookie-categories", title: "4. Cookie の分類", heading: "Cookie の分類", html: "<p>必須 Cookie（常時有効）、機能 Cookie（設定保存）、およびセキュリティ保護 Cookie のみを使用し、広告 Cookie はゼロです。</p>" },
          { id: "managing-preferences", title: "5. 設定の管理", heading: "設定の管理", html: "<p>フッターの「プライバシーの選択」リンクから、いつでも Cookie の設定を変更できます。</p>" },
          { id: "browser-controls", title: "6. ブラウザによる管理", heading: "ブラウザによる管理", html: "<p>Chrome、Firefox、Safari 等のブラウザ設定から、Cookie の削除やブロックが可能です。</p>" },
          { id: "third-party-cookies", title: "7. サードパーティ技術", heading: "サードパーティ技術", html: "<p>Cloudflare のセキュリティ保護 Cookie および Discord 認証用 Cookie が含まれる場合があります。</p>" },
          { id: "retention-duration", title: "8. 保存期間と有効期限", heading: "保存期間と有効期限", html: "<p>セッション Cookie はブラウザ終了時に消去され、設定保存 Cookie は最大180日間保持されます。</p>" },
          { id: "changes-to-policy", title: "9. 本ポリシーの変更", heading: "本ポリシーの変更", html: "<p>技術仕様や法令の変更に応じて、本 Cookie ポリシーを改定することがあります。</p>" },
          { id: "contact-us", title: "10. お問い合わせ", heading: "お問い合わせ", html: "<p>Cookie に関するご質問は <code>privacy@11-eleven.xyz</code> までお気軽にお問い合わせください。</p>" }
        ]
      }
    },

    /* =========================== العربية (AR) =========================== */
    ar: {
      terms: {
        title: "شروط الخدمة",
        subtitle: "الشروط الرسمية التي تحكم حسابات اللاعبين، برمجيات العميل، معايير اللعب النظيف، واستخدام السيرفر عبر FreeFireServer.",
        summaryTitle: "ملخص الشروط بلغة مبسطة",
        summaryText: "سيرفر FreeFireServer (EUXISS) هو محاكي سيرفر خاص مجاني وغير تجاري تم إنشاؤه للأبحاث والتجارب الشبكية ولعب المجتمع. باستخدامك لبواباتنا، أو تحميل العميل، أو توليد المفاتيح، فإنك توافق على الالتزام بقواعد اللعب النظيف، وتجنب الغش، وتدرك أن هذا المشروع مستقل تماماً وغير تابع لشركة Garena.",
        sections: [
          { id: "introduction", title: "1. المقدمة ونظرة عامة", heading: "المقدمة ونظرة عامة", html: "<p>مرحباً بك في <strong>FreeFireServer</strong>. تحكم هذه الشروط وصولك واستخدامك لجميع المواقع الإلكترونية، والمصادقة، ومفاتيح الوصول، والبنية التحتية للسيرفر.</p>" },
          { id: "acceptance", title: "2. قبول الشروط", heading: "قبول الشروط", html: "<p>بإنشاء حساب أو الاتصال بخوادمنا، فإنك توافق على الالتزام بهذه الشروط وسياسات الخصوصية والكوكيز المرافقة لها.</p>" },
          { id: "eligibility", title: "3. الأهلية وسياسة العمر", heading: "الأهلية وسياسة العمر", html: "<p>يجب ألا يقل عمرك عن 13 عاماً لاستخدام الخدمة، ولا نجمع عمداً أي بيانات من أطفال دون هذا السن.</p>" },
          { id: "service-description", title: "4. وصف الخدمة", heading: "وصف الخدمة", html: "<p>يوفر FreeFireServer بيئة سيرفر مستقلة مجانية 100%، ولا نبيع أي عناصر أو جواهر مقابل أموال حقيقية.</p>" },
          { id: "accounts-security", title: "5. الحسابات وأمان المصادقة", heading: "الحسابات وأمان المصادقة", html: "<p>أنت مسؤول عن سرية بيانات حسابك، ويُحظر تماماً إنشاء حسابات وهمية عبر البوتات.</p>" },
          { id: "access-keys", title: "6. مفاتيح الوصول والتحقق", heading: "مفاتيح الوصول ونظام التحقق", html: "<p>يتطلب الدخول للسيرفر مفتاح وصول صالح يتم توليده عبر بوابة المفاتيح، وتجاوز التحقق يُعد مخالفة صريحة.</p>" },
          { id: "downloads-software", title: "7. تحميل العميل والبرمجيات", heading: "تحميل العميل والبرمجيات", html: "<p>احرص دائماً على تحميل ملفات APK الرسمية فقط من بواباتنا المعتمدة لضمان أمان جهازك.</p>" },
          { id: "fair-play", title: "8. اللعب النظيف وقواعد السلوك", heading: "اللعب النظيف وقواعد السلوك", html: "<p>التزم باحترام اللاعبين واللعب النظيف وتجنب الإساءة أو استغلال الثغرات البرمجية.</p>" },
          { id: "prohibited-activities", title: "9. الأنشطة المحظورة", heading: "الأنشطة المحظورة بشكل صارم", html: "<p>استخدام برامج الغش (الهكر)، أو شن هجمات حجب الخدمة (DDoS)، أو انتحال الشخصيات يعرضك للحظر النهائي.</p>" },
          { id: "intellectual-property", title: "10. الملكية الفكرية", heading: "الملكية الفكرية وعدم التبعية", html: "<p>FreeFireServer هو مشروع بحثي مجتمعي مستقل تماماً وغير تابع لشركة Garena International.</p>" },
          { id: "service-availability", title: "11. توفر الخدمة والصيانة", heading: "توفر الخدمة والتعديلات", html: "<p>الخدمة تجريبية وقد تخضع للتوقف المؤقت للصيانة أو التحديثات الأمنية دون إشعار مسبق.</p>" },
          { id: "suspension-termination", title: "12. التعليق وإنهاء الخدمة", heading: "التعليق وإنهاء الحساب", html: "<p>نحتفظ بحق حظر أي حساب أو IP ينتهك هذه الشروط أو يضر باستقرار السيرفر.</p>" },
          { id: "disclaimer-warranties", title: "13. إخلاء المسؤولية عن الضمانات", heading: "إخلاء المسؤولية عن الضمانات", html: "<p>تُقدم الخدمة 'كما هي' دون أي ضمانات صريحة أو ضمنية حول خلوها التام من الأخطاء.</p>" },
          { id: "limitation-liability", title: "14. حدود المسؤولية القانونية", heading: "حدود المسؤولية القانونية", html: "<p>نظراً لمجانية الخدمة، فإن إجمالي مسؤوليتنا القانونية عن أي أضرار لا يتجاوز 0.00 دولار.</p>" },
          { id: "indemnification", title: "15. التعويض", heading: "التعويض وإبراء الذمة", html: "<p>أنت توافق على تعويض السيرفر وفريق التطوير عن أي مطالبات ناشئة عن مخالفتك للشروط.</p>" },
          { id: "governing-law", title: "16. القانون المعمول به وحل النزاعات", heading: "القانون المعمول به وحل النزاعات", html: "<p>تخضع الشروط لمبادئ العقود الدولية، ويتم حل أي نزاع ودياً عبر الدعم الفني.</p>" },
          { id: "changes-to-terms", title: "17. تعديلات هذه الشروط", heading: "تعديلات هذه الشروط", html: "<p>قد نقوم بتحديث الشروط دورياً، ويعد استمرارك في اللعب موافقة على التحديثات.</p>" },
          { id: "contact-information", title: "18. معلومات التواصل", heading: "معلومات التواصل والدعم", html: "<p>للتواصل والدعم: <code>support@11-eleven.xyz</code> أو عبر سيرفر Discord الرسمي.</p>" }
        ]
      },
      privacy: {
        title: "سياسة الخصوصية",
        subtitle: "تعرف على كيفية معالجة وحماية وتخزين معلوماتك في FreeFireServer وفقاً لمبادئ تقليل البيانات الصارمة.",
        summaryTitle: "ملخص الخصوصية بإيجاز",
        summaryText: "يلتزم FreeFireServer بالحد الأدنى لجمع البيانات. نحن نجمع فقط المعرفات التقنية الضرورية لتسجيل حسابك وتوجيه اتصالات اللعبة ومنع البوتات وحماية السيرفر. نحن لا نبيع بياناتك ولا نقوم بالتتبع الإعلاني ولا نجمع أي معلومات دفع.",
        sections: [
          { id: "introduction", title: "1. المقدمة وفلسفة الخصوصية", heading: "المقدمة وفلسفة الخصوصية", html: "<p>نحن نعتبر الخصوصية حقاً أساسياً ونطبق مبدأ تقليل جمع البيانات إلى أقصى حد ممكن لضمان تجربة لعب آمنة.</p>" },
          { id: "information-collected", title: "2. المعلومات التي نجمعها", heading: "المعلومات التي نجمعها", html: "<p>نجمع فقط اسم المستخدم، وكلمة المرور المشفرة، ومعرف Discord، والـ IP لأغراض الحماية. لا نجمع أي بيانات مالية أو مصرفية إطلاقاً.</p>" },
          { id: "collection-methods", title: "3. كيف نجمع البيانات", heading: "كيف نجمع البيانات", html: "<p>يتم جمع البيانات عبر إدخال المستخدم، وربط Discord OAuth2، والاتصال التقني التلقائي بين اللعبة والسيرفر.</p>" },
          { id: "purpose-of-processing", title: "4. أغراض المعالجة والأسس القانونية", heading: "أغراض المعالجة والأسس القانونية", html: "<p>تُستخدم البيانات للمصادقة وتوجيه مباريات اللعبة، ومكافحة برامج الغش، والتصدي لهجمات حجب الخدمة (DDoS).</p>" },
          { id: "security-measures", title: "5. تدابير الأمان والتشفير", heading: "تدابير الأمان والتشفير", html: "<p>جميع الاتصالات مشفرة ببروتوكولات TLS 1.2/1.3 وكلمات المرور مشفرة بخوارزميات متقدمة (Argon2/Bcrypt).</p>" },
          { id: "data-retention", title: "6. الاحتفاظ بالبيانات وحذفها", heading: "الاحتفاظ بالبيانات وحذفها", html: "<p>يتم حذف رموز الجلسات خلال دقائق وسجلات السيرفر خلال 14-30 يوماً تلقائياً، مع إمكانية طلب حذف الحساب فوراً.</p>" },
          { id: "cookies-storage", title: "7. ملفات تعريف الارتباط والتخزين", heading: "ملفات تعريف الارتباط والتخزين", html: "<p>نستخدم الكوكيز الضرورية فقط لحفظ جلسة الدخول والمظهر الداكن دون أي تتبع إعلاني.</p>" },
          { id: "third-party-services", title: "8. خدمات الطرف الثالث", heading: "خدمات الطرف الثالث", html: "<p>نعتمد على Cloudflare للحماية وتوزيع المحتوى، وDiscord للمصادقة، دون بيع أي بيانات لأي جهة خارجية.</p>" },
          { id: "international-transfers", title: "9. النقل الدولي للبيانات", heading: "النقل الدولي للبيانات", html: "<p>تتم معالجة الاتصالات عبر خوادم عالمية لتوفير أقل بينج ممكن لجميع اللاعبين حول العالم.</p>" },
          { id: "children-privacy", title: "10. خصوصية الأطفال", heading: "خصوصية الأطفال", html: "<p>لا نجمع عمداً بيانات الأطفال دون 13 عاماً، ونقوم بحذف أي حساب يثبت تسجيله دون موافقة الوالدين.</p>" },
          { id: "user-rights", title: "11. حقوقك وحذف البيانات", heading: "حقوقك وحذف البيانات", html: "<p>يحق لك طلب نسخة من بياناتك أو طلب الحذف الكامل لحسابك عبر مراسلتنا على <code>privacy@11-eleven.xyz</code>.</p>" },
          { id: "policy-changes", title: "12. تغييرات السياسة", heading: "تغييرات السياسة", html: "<p>نقوم بتحديث السياسة عند الحاجة ونعرض تاريخ آخر تحديث في أعلى الصفحة.</p>" },
          { id: "contact-privacy", title: "13. التواصل بشأن الخصوصية", heading: "التواصل بشأن الخصوصية", html: "<p>لأي استفسار عن الخصوصية، يرجى مراسلة مسؤول حماية البيانات: <code>privacy@11-eleven.xyz</code>.</p>" }
        ]
      },
      cookies: {
        title: "سياسة ملفات تعريف الارتباط (الكوكيز)",
        subtitle: "بيان شامل حول كيفية استخدام FreeFireServer لملفات تعريف الارتباط وتقنيات التخزين المحلية لتأمين الجلسات وتفضيلات المستخدم.",
        summaryTitle: "ممارسات الكوكيز بإيجاز",
        summaryText: "يستخدم FreeFireServer فقط ملفات تعريف الارتباط وتخزين المتصفح المحلي الضرورية للمصادقة والتحقق الأمني وحفظ تفضيلات المظهر. لا نستخدم أي أدوات تتبع إعلانية أو كوكيز لجمع البيانات التجارية.",
        sections: [
          { id: "what-are-cookies", title: "1. ما هي ملفات الكوكيز والتخزين؟", heading: "ما هي ملفات الكوكيز وتقنيات التخزين؟", html: "<p>الكوكيز هي ملفات نصية صغيرة تُحفظ في متصفحك لجعل تجربة التصفح سلسة وآمنة وتذكر تفضيلاتك.</p>" },
          { id: "how-we-use-cookies", title: "2. كيف نستخدم تقنيات التخزين", heading: "كيف يستخدم FreeFireServer تقنيات التخزين", html: "<p>نستخدمها فقط للمصادقة وتأمين الجلسات ضد الهجمات وحفظ الوضع الليلي.</p>" },
          { id: "cookie-inventory", title: "3. قائمة الكوكيز النشطة", heading: "قائمة الكوكيز النشطة", html: "<p>تشمل رمز الجلسة (<code>token</code>)، وإعدادات الموافقة (<code>site_cookie_consent</code>)، وتفضيلات المظهر (<code>site_prefs</code>)، وتوكن الحماية (<code>__cf_bm</code>).</p>" },
          { id: "cookie-categories", title: "4. فئات ملفات تعريف الارتباط", heading: "فئات ملفات تعريف الارتباط", html: "<p>نستخدم الكوكيز الضرورية والأمنية فقط، ولا نستخدم أي كوكيز للتسويق أو التتبع الإعلاني.</p>" },
          { id: "managing-preferences", title: "5. إدارة التفضيلات", heading: "إدارة التفضيلات", html: "<p>يمكنك تخصيص وتعديل إعدادات الكوكيز في أي وقت عبر رابط 'خيارات الخصوصية' في أسفل الصفحة.</p>" },
          { id: "browser-controls", title: "6. التحكم عبر إعدادات المتصفح", heading: "التحكم عبر إعدادات المتصفح", html: "<p>يمكنك حظر أو مسح الكوكيز من إعدادات متصفحك (Chrome، Firefox، Safari... إلخ).</p>" },
          { id: "third-party-cookies", title: "7. تقنيات الطرف الثالث", heading: "تقنيات الطرف الثالث", html: "<p>تتضمن ملفات تعريف ارتباط أمنية من Cloudflare ومصادقة من Discord.</p>" },
          { id: "retention-duration", title: "8. مدة التخزين والانتهاء", heading: "مدة التخزين والانتهاء", html: "<p>تنتهي كوكيز الجلسة فور إغلاق المتصفح، بينما تُحفظ التفضيلات لمدة تصل إلى 180 يوماً.</p>" },
          { id: "changes-to-policy", title: "9. تغييرات هذه السياسة", heading: "تغييرات هذه السياسة", html: "<p>نقوم بتحديث هذه السياسة عند إجراء أي تعديل على التقنيات المستخدمة في الموقع.</p>" },
          { id: "contact-us", title: "10. معلومات التواصل", heading: "معلومات التواصل", html: "<p>للاستفسارات المتعلقة بالكوكيز: <code>privacy@11-eleven.xyz</code>.</p>" }
        ]
      }
    }
  };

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

  function getCurrentDocType() {
    var path = (location.pathname + location.search).toLowerCase();
    if (path.indexOf("privacy") !== -1) return "privacy";
    if (path.indexOf("cookie") !== -1) return "cookies";
    return "terms";
  }

  function translateFullDocument(locale) {
    var langData = DOC_DATA[locale];
    if (!langData) return;

    var docType = getCurrentDocType();
    var docInfo = langData[docType];
    if (!docInfo) return;

    // 1. Title and Subtitle
    var docTitle = document.querySelector(".doc-title");
    if (docTitle && docInfo.title) docTitle.textContent = docInfo.title;

    var docSub = document.querySelector(".doc-subtitle");
    if (docSub && docInfo.subtitle) docSub.textContent = docInfo.subtitle;

    // 2. Summary Callout Box
    var calloutHeader = document.querySelector(".callout-header span");
    if (calloutHeader && docInfo.summaryTitle) calloutHeader.textContent = docInfo.summaryTitle;

    var calloutP = document.querySelector(".callout-box.info p");
    if (calloutP && docInfo.summaryText) calloutP.textContent = docInfo.summaryText;

    // 3. Sections & TOC
    if (docInfo.sections && docInfo.sections.length) {
      docInfo.sections.forEach(function(sec) {
        // Desktop and Mobile TOC Links
        var dLinks = document.querySelectorAll("#desktopTocList a[href='#" + sec.id + "']");
        dLinks.forEach(function(a) { a.textContent = sec.title; });

        var mLinks = document.querySelectorAll("#mobileTocPanel a[href='#" + sec.id + "']");
        mLinks.forEach(function(a) { a.textContent = sec.title; });

        // Section Content
        var secElem = document.getElementById(sec.id);
        if (secElem) {
          var headingSpan = secElem.querySelector(".section-heading span:first-child");
          if (headingSpan && sec.heading) headingSpan.textContent = sec.heading;

          if (sec.html) {
            // Replace paragraphs / lists after the header-wrap
            var headerWrap = secElem.querySelector(".section-header-wrap");
            if (headerWrap) {
              var temp = document.createElement("div");
              temp.innerHTML = sec.html;

              while (headerWrap.nextSibling) {
                secElem.removeChild(headerWrap.nextSibling);
              }

              while (temp.firstChild) {
                secElem.appendChild(temp.firstChild);
              }
            }
          }
        }
      });
    }
  }

  function applyLegalTranslations(locale) {
    var dict = UI_DICT[locale] || UI_DICT["en"] || {};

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

    // Translate full document content (paragraphs, lists, and headings)
    translateFullDocument(locale);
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
