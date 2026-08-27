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
      "terms": {
        "title": "شروط الخدمة",
        "subtitle": "الشروط الرسمية التي تحكم حسابات اللاعبين، برمجيات العميل، معايير اللعب النظيف، واستخدام السيرفر عبر FreeFireServer.",
        "summaryTitle": "ملخص الشروط بلغة مبسطة",
        "summaryText": "سيرفر FreeFireServer (EUXISS) هو محاكي سيرفر خاص مجاني وغير تجاري تم إنشاؤه للأبحاث، والتجارب الشبكية، ولعب المجتمع. باستخدامك لبواباتنا، أو تحميلك لملفات العميل، أو توليد مفاتيح الوصول، أو الانضمام إلى المباريات، فإنك توافق على الالتزام بقواعد اللعب النظيف، وتجنب الغش أو استغلال الثغرات، وتدرك أن هذا المشروع مجتمعي مستقل تماماً وغير تابع لشركة Garena.",
        "sections": [
          {
            "id": "introduction",
            "title": "1. المقدمة ونظرة عامة",
            "heading": "المقدمة ونظرة عامة",
            "html": "<p>مرحباً بك في <strong>FreeFireServer</strong> (الذي يعمل تحت العلامة التجارية <strong>PROJECT EUXISS</strong>، والمشار إليه هنا بـ \"FreeFireServer\" أو \"EUXISS\" أو \"نحن\"). تشكل شروط الخدمة هذه (\"الشروط\") اتفاقية ملزمة قانونياً بينك (\"المستخدم\" أو \"اللاعب\" أو \"أنت\") وبين مشغلي FreeFireServer.</p><p>تحكم هذه الشروط وصولك واستخدامك لجميع المواقع الإلكترونية، ونقاط نهاية المصادقة، وأنظمة توليد مفاتيح الوصول، ومستودعات تحميل العميل، وتكاملات بوت Discord، وبنية خوادم الألعاب الفورية المرتبطة بـ FreeFireServer (يُشار إليها مجتمعة باسم \"الخدمة\").</p><p>يرجى قراءة هذه الشروط بعناية قبل الوصول إلى أي جزء من الخدمة أو استخدامه. إذا كنت لا توافق على أي بند وارد هنا، فيجب عليك التوقف فوراً عن كل وصول وإلغاء تثبيت أي برنامج عميل مرتبط.</p>"
          },
          {
            "id": "acceptance",
            "title": "2. قبول الشروط",
            "heading": "قبول الشروط",
            "html": "<p>من خلال إنشاء حساب، أو المصادقة عبر Discord OAuth2، أو إنشاء مفاتيح الوصول، أو تنزيل تصحيحات اللعبة أو ملفات APK، أو توصيل عميل اللعبة بعناوين خوادم TCP/UDP الخاصة بنا، فإنك تقر بأنك قد قرأت وفهمت ووافقت على الالتزام بهذه الشروط وبـ <a href=\"/legal/privacy-policy\">سياسة الخصوصية</a> و <a href=\"/legal/cookie-policy\">سياسة ملفات تعريف الارتباط</a> المرافقة لها.</p><p>يُعد استمرارك في التفاعل مع الخدمة بعد نشر أي تعديلات على هذه الشروط بمثابة موافقتك الصريحة والكاملة على تلك الشروط المعدلة.</p>"
          },
          {
            "id": "eligibility",
            "title": "3. الأهلية وسياسة العمر",
            "heading": "الأهلية وسياسة العمر",
            "html": "<p>يجب ألا يقل عمرك عن 13 عاماً (أو الحد الأدنى للسن القانوني المطلوب في بلد إقامتك للموافقة على الخدمات الرقمية عبر الإنترنت) لاستخدام الخدمة. إذا كان عمرك بين 13 عاماً وسن الرشد القانوني في ولايتك القضائية، فإنك تقر بأن والدك أو ولي أمرك القانوني قد راجع ووافق على هذه الشروط نيابة عنك.</p><p>الخدمة غير مخصصة للأطفال دون سن 13 عاماً، ونحن لا نسمح عن علم بإنشاء حسابات أو جمع معلومات من أفراد دون هذا السن.</p>"
          },
          {
            "id": "service-description",
            "title": "4. وصف الخدمة",
            "heading": "وصف الخدمة",
            "html": "<p>يوفر FreeFireServer بيئة خادم ألعاب متعددة اللاعبين مستقلة وطبقة ترجمة بروتوكول مصممة للتفاعل مع إصدارات العميل المتوافقة للأبحاث التعليمية، واختبار زمن الوصول (البينج)، ومباريات الألعاب المخصصة. تشمل ميزات الخدمة:</p><ul><li><strong>مصادقة الحساب والاقتران:</strong> التسجيل عبر الويب، والتحقق من بيانات الاعتماد، وربط حساب Discord OAuth.</li><li><strong>دورة حياة مفتاح الوصول:</strong> التحقق من المسار وإنشاء مفاتيح مؤقتة للسماح بدخول جلسات الخادم.</li><li><strong>المطابقة واللعب المباشر:</strong> توجيه المباريات عبر Protobuf، وإدارة غرف الانتظار (Lobby)، وإنشاء الغرف، ونقل اللعب عبر TCP/UDP.</li><li><strong>توزيع العميل:</strong> حزم تنزيل APK/XAPK مهيأة للاتصال بالسيرفر الخاص.</li></ul><div class=\"callout-box info\"><div class=\"callout-header\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><line x1=\"12\" y1=\"16\" x2=\"12\" y2=\"12\"></line><line x1=\"12\" y1=\"8\" x2=\"12.01\" y2=\"8\"></line></svg><span>سياسة غير تجارية: لا توجد مشتريات داخل اللعبة أو اشتراكات</span></div><p>يعمل FreeFireServer حصرياً على أساس مجاني وغير تجاري. نحن لا نبيع عملات داخل اللعبة، أو جواهر افتراضية، أو بطاقات اشتراك، أو امتيازات مدفوعة مقابل أموال حقيقية. أي موقع أو فرد يدعي بيع عناصر مدفوعة نيابة عن FreeFireServer هو جهة احتيالية.</p></div>"
          },
          {
            "id": "accounts-security",
            "title": "5. الحسابات وأمان المصادقة",
            "heading": "الحسابات وأمان الحساب",
            "html": "<p>للوصول إلى ميزات معينة في الخدمة، قد يُطلب منك تسجيل حساب باستخدام اسم مستخدم وكلمة مرور فريدين أو المصادقة باستخدام حساب Discord الخاص بك.</p><ul><li><strong>سرية بيانات الاعتماد:</strong> أنت مسؤول وحدك عن الحفاظ على سرية بيانات الاعتماد، ورموز المصادقة، ومفاتيح الجلسة الخاصة بك. وتوافق على عدم مشاركة بيانات حسابك مع أي طرف ثالث.</li><li><strong>نشاط الحساب:</strong> تتحمل المسؤولية الكاملة عن جميع الإجراءات، والمباريات الملعوبة، ورسائل الدردشة التي يتم إنشاؤها بموجب بيانات حسابك.</li><li><strong>سياسة الحسابات المتعددة والبوتات:</strong> يُحظر تماماً إنشاء الحسابات الآلية، وحشو بيانات الاعتماد، ونصوص تسجيل البوتات، وسيؤدي ذلك إلى حظر فوري لعنوان الـ IP والشبكة الفرعية.</li><li><strong>الحسابات المخترقة:</strong> إذا كنت تشك في وصول غير مصرح به إلى حسابك أو رمز جلستك، فيجب عليك إبلاغ فريق الإشراف لدينا فوراً عبر سيرفر Discord الرسمي.</li></ul>"
          },
          {
            "id": "access-keys",
            "title": "6. مفاتيح الوصول والتحقق",
            "heading": "مفاتيح الوصول ونظام التحقق",
            "html": "<p>قد يتطلب الوصول إلى غرف خادم ألعاب معينة، أو غرف الانتظار، أو الميزات المتقدمة <strong>مفتاح وصول نشط</strong> يتم إنشاؤه من خلال بوابة المفاتيح الخاصة بنا.</p><ul><li>المفاتيح مشفرة رقمياً، وغير قابلة للتحويل، وصالحة فقط للمدة المحددة أو لعدد الجلسات المعين.</li><li>تجاوز آلية التحقق من مفتاح الوصول، أو انتحالها، أو جمعها آلياً، أو هندستها عكسياً يُعد انتهاكاً مباشراً لهذه الشروط.</li><li>نحتفظ بالحق في إلغاء مفاتيح الوصول أو إنهائها أو إعادة إنشائها وفقاً لتقديرنا الخاص للحفاظ على استقرار الخادم وأمانه.</li></ul>"
          },
          {
            "id": "downloads-software",
            "title": "7. تحميل العميل والبرمجيات",
            "heading": "تنزيل العميل وسلامة البرمجيات",
            "html": "<p>قد نوفر إمكانية الوصول إلى حزم العميل (مثل ملفات APK أو XAPK) المهيأة مسبقاً مع تجاوزات عنوان الخادم لتمكين الاتصال ببنيتنا التحتية.</p><ul><li>يتم توفير حزم العميل فقط للتوافق مع FreeFireServer وللترفيه الشخصي غير التجاري.</li><li>أنت توافق على تثبيت ملفات العميل فقط من بواباتنا الرسمية (مثل <code>download.11-eleven.xyz</code>) لضمان سلامتها وتجنب مخاطر البرمجيات الخبيثة.</li><li>أنت تقر بأن تشغيل حزم التطبيقات المعدلة على جهاز Android أو المحاكي الخاص بك يتم على مسؤوليتك وتقديرك الخاص.</li></ul>"
          },
          {
            "id": "fair-play",
            "title": "8. اللعب النظيف وقواعد السلوك",
            "heading": "اللعب النظيف وسلوك المجتمع",
            "html": "<p>يلتزم FreeFireServer بتوفير بيئة تنافسية وممتعة ومحترمة لجميع اللاعبين. عند التواصل في غرف الانتظار، أو الدردشة داخل اللعبة، أو قنوات Discord المجتمعية، فإنك توافق على:</p><ul><li>معاملة جميع اللاعبين والمشرفين وفريق العمل بلباقة واحترام.</li><li>الامتناع عن خطاب الكراهية، أو المضايقة، أو التمييز، أو التنمر، أو التهديد، أو السلوك المسيء.</li><li>الحفاظ على أخلاقيات اللعب النظيف أثناء المطابقة وبطولات الغرف المخصصة.</li><li>الإبلاغ الفوري لفريق التطوير عن أي أخطاء برمجية أو ثغرات غير مقصودة بدلاً من استغلالها في المباريات المباشرة.</li></ul>"
          },
          {
            "id": "prohibited-activities",
            "title": "9. الأنشطة المحظورة",
            "heading": "الأنشطة المحظورة بشكل صارم",
            "html": "<p>الانخراط في أي من الأنشطة التالية سيؤدي إلى إنهاء حسابك فوراً وبشكل دائم، وإلغاء مفاتيح الوصول، وإدراج جهازك/عنوان IP الخاص بك في القائمة السوداء:</p><ul><li><strong>الغش وحقن الذاكرة:</strong> استخدام برامج Aimbot، أو Wallhack، أو تعديلات السرعة، أو الطيران، أو إطلاق النار التلقائي على الرأس، أو أدوات حقن الذاكرة (مثل GameGuardian أو ملفات libil2cpp المعدلة)، أو النصوص المخصصة التي تغير ميكانيكا اللعبة.</li><li><strong>الهجمات على البنية التحتية:</strong> شن أو المساعدة في أو المشاركة في هجمات حجب الخدمة (DoS/DDoS)، أو هجمات الإغراق، أو استنزاف المنافذ التي تستهدف منافذ الخادم (بما في ذلك 19132، 19133، 19134، 8084، أو نقاط نهاية API للويب).</li><li><strong>إساءة استخدام البروتوكول وحقن الحزم:</strong> صياغة حزم protobuf احتيالية، أو تزوير معرفات اللاعبين، أو تزييف نتائج المباريات، أو استغلال اتصالات مقابس TCP/UDP.</li><li><strong>الانتحال والهندسة الاجتماعية:</strong> انتحال صفة مسؤولي FreeFireServer، أو المطورين، أو المشرفين، أو موظفي Garena.</li><li><strong>الاستغلال التجاري:</strong> بيع أو تأجير أو ترخيص من الباطن أو تحقيق الدخل من مفاتيح الوصول أو الحسابات أو أدوات الخادم الخاص لتحقيق مكاسب مالية.</li><li><strong>التوزيع الضار:</strong> توزيع إصدارات ألعاب مصابة، أو برامج طروادة، أو برامج فدية، أو مسجلات لوحة المفاتيح مدمجة مع أدوات العميل الخاصة بنا.</li></ul>"
          },
          {
            "id": "intellectual-property",
            "title": "10. الملكية الفكرية",
            "heading": "الملكية الفكرية وإخلاء مسؤولية عدم التبعية",
            "html": "<div class=\"callout-box warning\"><div class=\"callout-header\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z\"></path><line x1=\"12\" y1=\"9\" x2=\"12\" y2=\"13\"></line><line x1=\"12\" y1=\"17\" x2=\"12.01\" y2=\"17\"></line></svg><span>إشعار العلامات التجارية الرسمي وحقوق الطرف الثالث</span></div><p><strong>FreeFireServer (PROJECT EUXISS) هو مشروع بحثي مستقل وغير تجاري.</strong> وهو غير تابع أو مصرح به أو مدعوم أو معتمد أو متصل بأي شكل من الأشكال بشركة <strong>Garena International I Private Limited</strong> أو <strong>Sea Limited</strong> أو أي من الشركات التابعة لها.</p></div><p>إن \"Free Fire\" و \"Garena\" وجميع عناوين الألعاب والشعارات ونماذج الشخصيات والأصول الصوتية والرسوم المتحركة والأعمال الفنية المرئية المرتبطة بها هي علامات تجارية مسجلة ومواد محمية بحقوق الطبع والنشر مملوكة حصرياً لشركة Garena International ومرخصيها المعنيين.</p><p>تظل جميع منطق خادم الخلفية المخصص، وتطبيقات ترجمة البروتوكول، وبنى التوافق، وبوابات الويب، والوثائق التي كتبها مجتمع FreeFireServer ملكية فكرية للمساهمين في المشروع ويتم توزيعها بموجب مبادئ المجتمع المفتوح.</p>"
          },
          {
            "id": "service-availability",
            "title": "11. توفر الخدمة والصيانة",
            "heading": "توفر الخدمة والتعديلات",
            "html": "<p>بينما نسعى جاهدين لتحقيق وقت تشغيل عالٍ وزمن وصول منخفض للخادم، يتم توفير FreeFireServer على أساس مجتمعي تجريبي. نحن لا نضمن توفر الخدمة دون انقطاع أو خلوها من الأخطاء أو استمرارها بشكل دائم.</p><p>نحتفظ بالحق في تعديل أو تعليق أو خفض سرعة أو إعادة تشغيل أو التوقف نهائياً عن أي ميزة أو عقدة خادم أو الخدمة بأكملها في أي وقت، مع أو بدون إشعار مسبق، لأسباب تشمل على سبيل المثال لا الحصر الصيانة أو تحديثات البروتوكول أو ترحيل البنية التحتية أو التعزيز الأمني.</p>"
          },
          {
            "id": "suspension-termination",
            "title": "12. التعليق وإنهاء الخدمة",
            "heading": "تعليق الحساب وإنهاء الخدمة",
            "html": "<p>نحتفظ بالحق في تعليق حسابك مؤقتاً أو إنهائه نهائياً، وحظر معرف اللاعب (UID) الخاص بك، وإلغاء مفاتيح الوصول النشطة، وحظر عنوان IP الخاص بشبكتك في أي وقت دون أي مسؤولية قانونية، إذا:</p><ul><li>انتهكت أي بند من بنود هذه الشروط أو السياسات المرافقة لها.</li><li>تسببت حركة مرور شبكتك في عدم استقرار أو فقدان كبير للحزم أو اضطرابات في الخادم.</li><li>حاولت استغلال ثغرات أمنية أو تجاوز آليات مكافحة الغش.</li><li>طُلب ذلك من قِبل جهات إنفاذ القانون أو بموجب طلبات قانونية مشروعة.</li></ul><p>يمكنك إنهاء اتفاقيتك مع FreeFireServer في أي وقت عن طريق التوقف عن استخدام الخدمة وطلب حذف سجل حسابك من خلال فريق الدعم لدينا.</p>"
          },
          {
            "id": "disclaimer-warranties",
            "title": "13. إخلاء المسؤولية عن الضمانات",
            "heading": "إخلاء المسؤولية عن الضمانات",
            "html": "<p>إلى أقصى حد يسمح به القانون المعمول به، يتم توفير الخدمة، بما في ذلك جميع البرمجيات ومفاتيح الوصول والخوادم والمحتوى، بشكل صارم على أساس <strong>\"كما هي\" (AS IS)</strong> و <strong>\"كما هي متوفرة\" (AS AVAILABLE)</strong>، دون أي ضمانات من أي نوع، سواء كانت صريحة أو ضمنية أو قانونية أو غير ذلك.</p><p>نحن نخلي مسؤوليتنا صراحةً عن جميع الضمانات المتعلقة بصلاحية العرض في السوق، والملاءمة لغرض معين، والملكية، والدقة، والأمان، والتكامل النظامي، وعدم الانتهاك. نحن لا نضمن أن الخدمة ستلبي متطلباتك، أو تعمل دون انقطاع، أو تخلو من الأخطاء، أو تتوافق مع كل جهاز Android أو محاكي.</p>"
          },
          {
            "id": "limitation-liability",
            "title": "14. حدود المسؤولية القانونية",
            "heading": "حدود المسؤولية القانونية",
            "html": "<p>إلى أقصى حد يسمح به القانون المعمول به، لن يتحمل المشغلون أو المطورون أو المشرفون أو المساهمون أو مزودو الاستضافة لـ FreeFireServer بأي حال من الأحوال المسؤولية عن أي أضرار غير مباشرة أو عرضية أو خاصة أو تبعية أو تحذيرية، بما في ذلك على سبيل المثال لا الحصر:</p><ul><li>فقدان تقدم اللعبة، أو التصنيفات، أو الإحصائيات الافتراضية، أو مفاتيح التنشيط.</li><li>أعطال الأجهزة، أو انهيار نظام التشغيل، أو تلف البيانات.</li><li>الوصول غير المصرح به أو التغيير أو الاعتراض لعمليات الإرسال أو بيانات حسابك.</li><li>انقطاع الخدمة أو بطء الشبكة أو توقف الخادم.</li></ul><p>نظراً لأن الخدمة تُقدم مجاناً بنسبة 100%، فإن إجمالي مسؤوليتنا الإجمالية الناشئة عن هذه الشروط أو المتعلقة بها أو استخدامك للخدمة لن يتجاوز الصفر دولار أمريكي (0.00 دولار أمريكي).</p>"
          },
          {
            "id": "indemnification",
            "title": "15. التعويض",
            "heading": "التعويض وإبراء الذمة",
            "html": "<p>أنت توافق على الدفاع عن FreeFireServer ومسؤوليه ومطوريه ومتطوعي المجتمع وتعويضهم وحمايتهم من وضد أي مطالبات ومسؤوليات وأضرار وخسائر وتكاليف ونفقات (بما في ذلك الرسوم القانونية وأتعاب المحاماة المعقولة) الناشئة عن أو المرتبطة بأي شكل من الأشكال بـ:</p><ul><li>وصولك إلى الخدمة أو استخدامك لها؛</li><li>انتهاكك لأي بند من بنود هذه الشروط؛</li><li>انتهاكك لأي حقوق ملكية فكرية أو خصوصية لطرف ثالث؛ أو</li><li>أي سلوك ضار أو نشر لبرامج غش أو تعطيل للبنية التحتية ناجم عن جلسة العميل الخاصة بك.</li></ul>"
          },
          {
            "id": "governing-law",
            "title": "16. القانون المعمول به وحل النزاعات",
            "heading": "القانون المعمول به وحل النزاعات",
            "html": "<p>يتم تفسير هذه الشروط وتطبيقها وفقاً للمبادئ الدولية العامة لقانون العقود وأعراف مجتمع البرمجيات مفتوحة المصدر، دون تطبيق أي قواعد لتنازع القوانين.</p><p>في حالة حدوث أي نزاع أو خلاف أو مطالبة تنشأ عن الخدمة أو تتعلق بها، فإنك توافق على محاولة الحل الودي أولاً عن طريق إرسال وصف مفصل للشكوى إلى فريق الإشراف والإدارة لدينا عبر Discord أو البريد الإلكتروني.</p>"
          },
          {
            "id": "changes-to-terms",
            "title": "17. تعديلات هذه الشروط",
            "heading": "تعديلات هذه الشروط",
            "html": "<p>نحتفظ بالحق في مراجعة هذه الشروط أو تحديثها أو تعديلها وفقاً لتقديرنا. عند إجراء أي تغييرات، سنقوم بتحديث تاريخ \"آخر تحديث\" في أعلى هذه الصفحة. بالنسبة للتعديلات الجوهرية، قد نقدم إشعاراً بارزاً على بوابة الويب الخاصة بنا أو خادم Discord المجتمعي.</p><p>إن استمرارك في استخدام الخدمة بعد نشر الشروط المحدثة يؤكد موافقتك الملزمة على التعديلات.</p>"
          },
          {
            "id": "contact-information",
            "title": "18. معلومات التواصل",
            "heading": "معلومات الاتصال والدعم",
            "html": "<p>إذا كانت لديك أي أسئلة أو إشعارات قانونية أو ملاحظات بخصوص شروط الخدمة هذه، يرجى التواصل مع فريقنا عبر قنواتنا الرسمية:</p><ul><li><strong>بريد الدعم الرسمي:</strong> <code>support@11-eleven.xyz</code></li><li><strong>الاستفسارات القانونية والانتهاكات:</strong> <code>legal@11-eleven.xyz</code></li><li><strong>سيرفر Discord المجتمعي:</strong> <a href=\"https://discord.gg/lonowin\" target=\"_blank\" rel=\"noopener noreferrer\">https://discord.gg/lonowin</a></li></ul>"
          }
        ]
      },
      "privacy": {
        "title": "سياسة الخصوصية",
        "subtitle": "تعرف على كيفية جمع وحماية ومعالجة FreeFireServer للبيانات التقنية وبيانات اعتماد اللاعب وبيانات قياس اتصال السيرفر.",
        "summaryTitle": "ملخص الخصوصية في لمحة سريعة",
        "summaryText": "يلتزم FreeFireServer بمبدأ تقليل جمع البيانات الصارم. نحن نجمع فقط المعرفات التقنية الضرورية لتسجيل حسابك، وتوجيه اتصالات التوافق الخاصة بك، ومنع إساءة استخدام البوتات، وحماية بنية الخادم التحتية. نحن لا نبيع بياناتك الشخصية، ولا نقوم بالتوصيف الإعلاني، ولا نجمع معلومات الدفع.",
        "sections": [
          {
            "id": "introduction",
            "title": "1. المقدمة وفلسفة الخصوصية",
            "heading": "المقدمة وفلسفة الخصوصية",
            "html": "<p>توضح سياسة الخصوصية هذه كيف يقوم <strong>FreeFireServer</strong> (الذي يعمل باسم <strong>PROJECT EUXISS</strong>، والمشار إليه بـ \"نحن\") بمعالجة وحماية وتخزين المعلومات الشخصية والتقنية التي يتم جمعها عند وصولك إلى بوابات المصادقة، وخدمات مفاتيح الوصول، ومستودعات تحميل العميل، وتكاملات Discord، وخوادم الألعاب الفورية.</p><p>نحن نؤمن بأن الخصوصية معيار أساسي. تم تصميم بنية خادمنا الخلفية وفقاً لمبادئ <em>الخصوصية حسب التصميم</em>: فنحن نجمع فقط البيانات المطلوبة بشكل صارم لتوفير محاكاة خادم ألعاب متعددة اللاعبين موثوقة، وفرض نزاهة مكافحة الغش، والتخفيف من تهديدات حجب الخدمة.</p>"
          },
          {
            "id": "information-collected",
            "title": "2. المعلومات التي نجمعها",
            "heading": "المعلومات التي نجمعها",
            "html": "<p>نحن لا نجمع بيانات ديموغرافية حساسة، أو بطاقات هوية حكومية، أو عناوين فعلية، أو بيانات مالية. تندرج المعلومات التي نعالجها ضمن ثلاث فئات متميزة:</p><h3>أ. المعلومات التي تقدمها طواعية</h3><ul><li><strong>بيانات اعتماد الحساب:</strong> عند التسجيل المباشر، نجمع اسم المستخدم الذي اخترته، واللقب داخل اللعبة، وكلمة المرور المشفرة رقمياً مع ملح التشفير (Salt). نحن لا نخزن كلمات المرور كنص صريح أبداً.</li><li><strong>بيانات ملف تعريف Discord OAuth:</strong> إذا اخترت الربط أو المصادقة عبر Discord OAuth2، فإننا نتلقى معرف مستخدم Discord الخاص بك، واسم المستخدم/الصورة الرمزية، وعنوان البريد الإلكتروني المؤكد فقط لإنشاء حساب اللاعب واقترانه.</li><li><strong>مراسلات الدعم المجتمعي:</strong> إذا اتصلت بفريقنا عبر Discord أو البريد الإلكتروني، فإننا نحتفظ بسجل رسائلك وعنوان الاتصال لحل استفسارك.</li></ul><h3>ب. المعلومات التقنية والبنية التحتية</h3><ul><li><strong>معرفات الشبكة:</strong> عنوان بروتوكول الإنترنت (IP)، وأرقام المنافذ، والطوابع الزمنية للاتصال، وقياسات زمن الوصول/البينج المسجلة أثناء مصافحة مقابس TCP/UDP.</li><li><strong>البيانات الوصفية للعميل والبروتوكول:</strong> معرف إصدار العميل (مثل <code>1.70.x</code>)، ورموز تسلسل الحزم، وترويسات بنية الجهاز المقدمة بواسطة ملف اللعبة أثناء التفاوض مع الخادم.</li><li><strong>سجلات أمان الخادم:</strong> عدادات تقييد المعدل، وتوقيعات طلبات HTTP، وتشخيصات الأخطاء التي تم إنشاؤها لاكتشاف حمولات الاستغلال أو هجمات إعادة الإرسال أو إغراق المنافذ.</li></ul><h3>ج. بيانات مفاتيح الوصول والتحقق</h3><ul><li><strong>تجزئات مفاتيح الوصول:</strong> تجزئات مفاتيح أبجدية رقمية مؤقتة يتم إنشاؤها عبر بوابة المفاتيح، ومرتبطة بالطوابع الزمنية للتنشيط وحالة التحقق من إكمال المسار.</li></ul><div class=\"callout-box warning\"><div class=\"callout-header\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/></svg><span>لا يتم جمع أي معلومات مالية أو متعلقة بالدفع</span></div><p>لا يقوم FreeFireServer بمعالجة بطاقات الائتمان أو بطاقات الخصم أو الحسابات المصرفية أو المحافظ الرقمية. نحن لا نبيع عناصر افتراضية أو اشتراكات، ولن نطلب منك أبداً تفاصيلك المالية أو بيانات الدفع.</p></div>"
          },
          {
            "id": "collection-methods",
            "title": "3. كيف نجمع المعلومات",
            "heading": "كيف نجمع المعلومات",
            "html": "<p>يتم جمع المعلومات من خلال الآليات التالية:</p><ul><li><strong>إدخال المستخدم المباشر:</strong> عند إرسال النماذج على بوابة التسجيل الخاصة بنا أو إدخال مفاتيح الوصول.</li><li><strong>تكاملات واجهة برمجة تطبيقات OAuth2:</strong> يتم استلامها من Discord Inc. عندما تسمح لتطبيق FreeFireServer OAuth.</li><li><strong>اتصالات الشبكة التلقائية:</strong> يتم إرسالها تلقائياً بواسطة متصفحك أو تطبيق عميل اللعبة عند التواصل مع نقاط نهاية REST وخوادم الوكيل العكسي وخوادم المطابقة.</li></ul>"
          },
          {
            "id": "purpose-of-processing",
            "title": "4. أغراض المعالجة والأسس القانونية",
            "heading": "أغراض المعالجة والأسس القانونية",
            "html": "<p>نحن نعالج بياناتك بدقة بموجب الأغراض المشروعة التالية:</p><ul><li><strong>توفير اللعب والمطابقة:</strong> مصادقة جلسة اللاعب، والتحقق من أذونات الوصول، وإقران غرف الانتظار، وبث مواقع اللاعبين وحالة اللعبة عبر المباريات.</li><li><strong>أمان الحساب:</strong> التحقق من بيانات الاعتماد، وإدارة انتهاء صلاحية الرموز، ومنع هجمات حشو بيانات الاعتماد.</li><li><strong>مكافحة الغش وفرض اللعب النظيف:</strong> تحليل بنية الحزم وتسويات المباريات لاكتشاف خطافات aimbot وحقن الذاكرة وتعديلات السرعة والتلاعب غير المصرح به بالبروتوكول.</li><li><strong>الدفاع عن الشبكة والاستقرار:</strong> فرض تقييد المعدل، والتخفيف من هجمات حجب الخدمة الموزعة (DDoS)، وحل مشكلات تعطل الخادم.</li></ul>"
          },
          {
            "id": "security-measures",
            "title": "5. تدابير الأمان والتشفير",
            "heading": "تدابير الأمان والتشفير",
            "html": "<p>نحن نطبق ضوابط إدارية وتقنية وتشفيرية قوية لحماية بياناتك من الوصول غير المصرح به أو الفقدان أو التغيير:</p><ul><li><strong>التشفير أثناء النقل:</strong> يتم تشفير جميع زيارات الويب واتصالات API بشكل صارم باستخدام بروتوكولات TLS 1.2 و TLS 1.3 مع مجموعات تشفير حديثة.</li><li><strong>التجزئة التشفيرية لكلمات المرور:</strong> يتم تحويل كلمات المرور باستخدام خوارزميات تجزئة مملحة متوافقة مع معايير الصناعة (Bcrypt/Argon2). نحن لا نخزن كلمات المرور الأصلية أبداً.</li><li><strong>أمان الرموز والحماية من إعادة الإرسال:</strong> يتم توقيع رموز الجلسات ومعرفات الاقتران رقمياً باستخدام أسرار HMAC-SHA256 مع فترات انتهاء صلاحية قصيرة وحماية من هجمات إعادة الإرسال.</li><li><strong>عزل قواعد البيانات:</strong> يتم عزل جداول المصادقة داخل مخططات مخصصة ومجموعات قواعد بيانات معزولة مع وصول مقيد للشبكة.</li></ul>"
          },
          {
            "id": "data-retention",
            "title": "6. الاحتفاظ بالبيانات وحذفها",
            "heading": "جدول الاحتفاظ بالبيانات والتطهير",
            "html": "<p>نحن لا نحتفظ بالمعلومات لفترة أطول من اللازم لتحقيق الأغراض الموضحة في هذه السياسة. يتم تنظيم الجداول الزمنية لدورة حياة البيانات على النحو التالي:</p><div class=\"table-container\"><table class=\"legal-table\"><thead><tr><th>نوع البيانات</th><th>الغرض</th><th>فترة الاحتفاظ</th><th>آلية التطهير</th></tr></thead><tbody><tr><td><strong>ملف تعريف الحساب (UID، اسم المستخدم، معرف Discord)</strong></td><td>مصادقة اللاعب والمخزون</td><td>مدة وجود الحساب النشط</td><td>يتم الحذف عند طلب حذف المستخدم المؤكد</td></tr><tr><td><strong>رموز الاقتران والتحقق المؤقتة</strong></td><td>اقتران الحساب واسترداد المفاتيح</td><td>من 10 إلى 15 دقيقة</td><td>انتهاء صلاحية Redis TTL التلقائي</td></tr><tr><td><strong>تجزئات مفاتيح الوصول</strong></td><td>ترخيص دخول الجلسة</td><td>مدة صلاحية المفتاح (عادة 24 ساعة)</td><td>إلغاء التنشيط التلقائي وتدوير قاعدة البيانات</td></tr><tr><td><strong>سجلات تشخيص الخادم والأخطاء</strong></td><td>التخفيف من DDoS وتصحيح الأعطال</td><td>من 14 إلى 30 يوماً</td><td>التدوير الدوري للسجلات والحذف الدائم</td></tr><tr><td><strong>تجزئات IP لتقييد المعدل ومكافحة الإساءة</strong></td><td>الحماية من الإغراق والقوة الغاشمة</td><td>من 1 إلى 24 ساعة</td><td>إخلاء الذاكرة المؤقتة التلقائي</td></tr></tbody></table></div>"
          },
          {
            "id": "cookies-storage",
            "title": "7. ملفات تعريف الارتباط والتخزين",
            "heading": "ملفات تعريف الارتباط والتخزين المحلي",
            "html": "<p>نحن نستخدم ملفات تعريف الارتباط الأساسية للمتصفح ورموز التخزين المحلي للحفاظ على جلسة تسجيل الدخول الخاصة بك، ومنع تزوير الطلبات عبر المواقع (CSRF)، وحفظ تفضيلات مظهر واجهة المستخدم الخاصة بك.</p><p>للحصول على تفصيل مفصل لكل ملف تعريف ارتباط ومدته ومزوده وفئته، يرجى مراجعة <a href=\"/legal/cookie-policy\">سياسة ملفات تعريف الارتباط</a> الشاملة الخاصة بنا.</p><div class=\"pref-action-card\"><div><strong style=\"color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;\">إدارة تفضيلات ملفات تعريف الارتباط والخصوصية</strong><p style=\"margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);\">يمكنك مراجعة تفضيلات ملفات تعريف الارتباط الخاصة بك أو تعديلها أو سحبها في أي وقت.</p></div><button class=\"pref-action-btn\" type=\"button\" onclick=\"window.CookieConsent && window.CookieConsent.openPreferences()\"><svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"3\"></circle><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z\"></path></svg><span>خيارات الخصوصية</span></button></div>"
          },
          {
            "id": "third-party-services",
            "title": "8. خدمات الطرف الثالث",
            "heading": "خدمات الطرف الثالث والبنية التحتية",
            "html": "<p>للحفاظ على الأداء والأمان والمصادقة، فإننا نتعامل مع عدد محدود من مزودي الخدمات الموثوقين:</p><ul><li><strong>Discord Inc. (مزود OAuth 2.0):</strong> يسهل تسجيل الدخول الموحد اللامركزي واقتران هوية المجتمع. يخضع لـ <a href=\"https://discord.com/privacy\" target=\"_blank\" rel=\"noopener noreferrer\">سياسة خصوصية Discord</a>.</li><li><strong>Cloudflare Inc. (الأمان و DNS و CDN):</strong> يوفر التخفيف من DDoS، والتخزين المؤقت، وجدار حماية تطبيقات الويب (WAF)، وإنهاء SSL. يخضع لـ <a href=\"https://www.cloudflare.com/privacypolicy/\" target=\"_blank\" rel=\"noopener noreferrer\">سياسة خصوصية Cloudflare</a>.</li><li><strong>Agora.io (حزمة SDK الصوتية الاختيارية داخل اللعبة):</strong> في حالة تمكين الدردشة الصوتية أثناء المباريات، يتم إرسال حزم البث الصوتي عبر قنوات Agora RTC المشفرة.</li><li><strong>شركاء التحقق من مسار المفاتيح / الاختصار:</strong> التحقق من الرموز المؤقتة أثناء إنشاء مفتاح الوصول.</li></ul><p>نحن لا نبيع أو نؤجر أو نشارك معلومات اللاعبين مع وسطاء البيانات أو المسوقين أو المعلنين التابعين لجهات خارجية تحت أي ظرف من الظروف.</p>"
          },
          {
            "id": "international-transfers",
            "title": "9. النقل الدولي للبيانات",
            "heading": "النقل الدولي للبيانات",
            "html": "<p>يقوم FreeFireServer بتشغيل خوادم ألعاب عالمية وعقد تسليم محتوى عبر مناطق جغرافية متعددة لتقليل زمن الوصول للاعبين في جميع أنحاء العالم. قد تتم معالجة معلومات الاتصال التقنية الخاصة بك على خوادم موجودة خارج بلد إقامتك.</p><p>بغض النظر عن موقع الخادم، تعمل جميع العقد وفقاً لمعايير التشفير والاحتفاظ الموحدة المفصلة في هذه السياسة.</p>"
          },
          {
            "id": "children-privacy",
            "title": "10. خصوصية الأطفال",
            "heading": "حماية خصوصية الأطفال",
            "html": "<p>تعد حماية خصوصية صغار السن أمراً أساسياً. لا يجمع FreeFireServer عن علم معلومات شخصية من الأطفال دون سن 13 عاماً أو يطلبها.</p><p>إذا اكتشفنا أنه تم تسجيل حساب بواسطة مستخدم يقل عمره عن 13 عاماً دون موافقة يمكن التحقق منها من الوالدين، فسنقوم على الفور بحذف سجل الحساب والبيانات المرتبطة به من خوادمنا. إذا كنت تعتقد أن طفلاً دون سن 13 عاماً قد قدم لنا بيانات، يرجى الاتصال بفريقنا فوراً على <code>privacy@11-eleven.xyz</code>.</p>"
          },
          {
            "id": "user-rights",
            "title": "11. حقوقك وحذف البيانات",
            "heading": "حقوقك وطلبات حذف البيانات",
            "html": "<p>اعتماداً على ولايتك القضائية، قد تكون لديك حقوق محددة فيما يتعلق بمعلوماتك الشخصية، بما في ذلك:</p><ul><li><strong>الحق في الوصول وقابلية النقل:</strong> يمكنك طلب نسخة من المعلومات الشخصية المرتبطة بمعرف اللاعب (UID) الخاص بك.</li><li><strong>الحق في التصحيح:</strong> يمكنك تحديث اسم المستخدم أو بيانات الاعتماد من خلال إعدادات ملفك الشخصي.</li><li><strong>الحق في المحو (حذف الحساب):</strong> يمكنك طلب الحذف الدائم لحساب اللاعب وبيانات اقتران Discord والإحصائيات المخزنة عن طريق الاتصال بفريق الدعم لدينا.</li><li><strong>الحق في سحب الموافقة:</strong> يمكنك سحب تفضيلات ملفات تعريف الارتباط في أي وقت عبر نافذة خيارات الخصوصية.</li></ul><p>لتقديم طلب رسمي لحذف البيانات أو الوصول إليها، أرسل بريداً إلكترونياً إلى <code>privacy@11-eleven.xyz</code> مع اسم المستخدم المسجل أو معرف اللاعب. يتم التحقق من الطلبات ومعالجتها خلال 14 يوم عمل.</p>"
          },
          {
            "id": "policy-changes",
            "title": "12. تغييرات السياسة",
            "heading": "تغييرات على سياسة الخصوصية هذه",
            "html": "<p>قد نقوم بتحديث سياسة الخصوصية هذه بشكل دوري لتعكس التعديلات التكنولوجية أو ميزات الخادم الجديدة أو المعايير التنظيمية. عند حدوث تغييرات، سنقوم بتحديث الطابع الزمني \"آخر تحديث\" في أعلى هذا المستند.</p><p>بالنسبة للتعديلات الجوهرية التي تغير كيفية معالجة المعلومات الشخصية، سنقدم إشعاراً واضحاً من خلال بوابة الويب الخاصة بنا أو إعلانات المجتمع.</p>"
          },
          {
            "id": "contact-privacy",
            "title": "13. التواصل بشأن الخصوصية",
            "heading": "معلومات الاتصال بالخصوصية",
            "html": "<p>إذا كانت لديك أسئلة أو استفسارات أو طلبات بخصوص سياسة الخصوصية هذه أو ممارسات معالجة البيانات لدينا، يرجى الاتصال بفريق الخصوصية وحماية البيانات لدينا:</p><ul><li><strong>بريد مسؤول الخصوصية:</strong> <code>privacy@11-eleven.xyz</code></li><li><strong>الدعم العام:</strong> <code>support@11-eleven.xyz</code></li><li><strong>سيرفر Discord المجتمعي:</strong> <a href=\"https://discord.gg/lonowin\" target=\"_blank\" rel=\"noopener noreferrer\">https://discord.gg/lonowin</a></li></ul>"
          }
        ]
      },
      "cookies": {
        "title": "سياسة ملفات تعريف الارتباط (الكوكيز)",
        "subtitle": "تعرف على كيفية استخدام FreeFireServer لملفات تعريف الارتباط الضرورية والتخزين المحلي لتأمين جلسات اللاعب وحفظ تفضيلات الواجهة.",
        "summaryTitle": "ممارسات ملفات تعريف الارتباط بإيجاز",
        "summaryText": "يستخدم FreeFireServer فقط ملفات تعريف الارتباط والتخزين المحلي للمتصفح الضروريين للمصادقة، والتحقق الأمني، وحفظ تفضيلات المظهر المرئي. نحن لا نستخدم أدوات التتبع الإعلاني التابعة لجهات خارجية، أو بكسلات التسويق، أو ملفات تعريف الارتباط لجمع البيانات التجارية. يمكنك ضبط الإعدادات الاختيارية في أي وقت باستخدام نافذة التفضيلات المدمجة لدينا.",
        "sections": [
          {
            "id": "what-are-cookies",
            "title": "1. ما هي ملفات الكوكيز والتخزين؟",
            "heading": "ما هي ملفات تعريف الارتباط وتقنيات التخزين على الويب؟",
            "html": "<p><strong>ملفات تعريف الارتباط (Cookies)</strong> هي ملفات نصية أبجدية رقمية صغيرة يتم وضعها على جهاز الكمبيوتر أو الهاتف الذكي أو الجهاز اللوحي الخاص بك بواسطة المواقع التي تزورها. يتم استخدامها على نطاق واسع بواسطة منصات الويب الحديثة لجعل المواقع تعمل بكفاءة، والاحتفاظ بتفضيلات المستخدم، وتوفير أمان الجلسة.</p><p>بالإضافة إلى ملفات تعريف الارتباط القياسية HTTP، تستخدم تطبيقات الويب الحديثة تقنيات تخزين الويب ذات الصلة:</p><ul><li><strong>التخزين المحلي (<code>localStorage</code>):</strong> تخزين المتصفح الذي يحتفظ بالبيانات عبر علامات تبويب المتصفح وجلساته حتى يتم مسحها عن قصد بواسطة المستخدم أو البرنامج. يُستخدم بشكل أساسي للتفضيلات طويلة المدى مثل الوضع الداكن وحالة الموافقة على ملفات تعريف الارتباط.</li><li><strong>تخزين الجلسة (<code>sessionStorage</code>):</strong> تخزين المتصفح الذي تنتهي صلاحيته تلقائياً بمجرد إغلاق علامة تبويب المتصفح أو النافذة الحالية. يُستخدم لتدفقات الاقتران المؤقتة.</li></ul>"
          },
          {
            "id": "how-we-use-cookies",
            "title": "2. كيف نستخدم تقنيات التخزين",
            "heading": "كيف يستخدم FreeFireServer تقنيات التخزين",
            "html": "<p>نحن نستخدم ملفات تعريف الارتباط وتخزين المتصفح بشكل صارم لأغراض وظيفية ومشروعة:</p><ul><li><strong>مصادقة الجلسة:</strong> الحفاظ على حالتك المصادق عليها أثناء التنقل بين لوحات تحكم اللاعب وصفحات مفاتيح الوصول.</li><li><strong>مكافحة إساءة الاستخدام والأمان:</strong> منع تزوير الطلبات عبر المواقع (CSRF)، وهجمات إعادة الإرسال، وأتمتة البوتات أثناء التسجيل والتحقق من المفاتيح.</li><li><strong>تخصيص الواجهة:</strong> تذكر نظام الألوان المختار (الوضع الداكن / الفاتح) وإعدادات الصوت.</li><li><strong>ذاكرة الموافقة:</strong> تخزين اختيارات شعار ملفات تعريف الارتباط حتى لا تتم مطالبتك بشكل متكرر عند كل تحميل للصفحة.</li></ul>"
          },
          {
            "id": "cookie-inventory",
            "title": "3. قائمة الكوكيز النشطة",
            "heading": "قائمة ملفات تعريف الارتباط ومفاتيح التخزين النشطة",
            "html": "<p>يوضح الجدول التالي ملفات تعريف الارتباط الدقيقة ومفاتيح التخزين المستخدمة عبر بوابات الويب الخاصة بـ FreeFireServer:</p><div class=\"table-container\"><table class=\"legal-table\"><thead><tr><th>المفتاح / الاسم</th><th>النوع</th><th>المزود</th><th>الغرض</th><th>المدة</th><th>الفئة</th></tr></thead><tbody><tr><td><code>euxiss_session</code> / <code>token</code></td><td>HTTP Cookie / LocalStorage</td><td>FreeFireServer (طرف أول)</td><td>يخزن رمز JWT المشفر للحفاظ على مصادقة اللاعب عبر لوحات التحكم.</td><td>30 يوماً</td><td><span class=\"section-num\" style=\"font-size: 11px;\">ضروري</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>LocalStorage / Cookie</td><td>FreeFireServer (طرف أول)</td><td>يسجل تفضيلات الموافقة على فئات ملفات تعريف الارتباط (ضروري / تحليلات / تسويق).</td><td>180 يوماً</td><td><span class=\"section-num\" style=\"font-size: 11px;\">ضروري</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer (طرف أول)</td><td>يحفظ تفضيلات سمة واجهة المستخدم (الوضع الداكن / الوضع الفاتح) والمؤثرات الصوتية.</td><td>دائم</td><td><span class=\"section-num\" style=\"font-size: 11px;\">وظيفي</span></td></tr><tr><td><code>pair_id</code> / <code>guest_id</code></td><td>SessionStorage</td><td>FreeFireServer (طرف أول)</td><td>معرف مؤقت يُستخدم أثناء مصادقة Discord OAuth واقتران التسجيل.</td><td>الجلسة فقط</td><td><span class=\"section-num\" style=\"font-size: 11px;\">ضروري</span></td></tr><tr><td><code>__cf_bm</code> / <code>cf_clearance</code></td><td>HTTP Cookie</td><td>Cloudflare (CDN طرف ثالث)</td><td>رمز إدارة بوتات Cloudflare يُستخدم للتمييز بين البشر وبوتات الهجوم الآلية.</td><td>30 دقيقة – 1 سنة</td><td><span class=\"section-num\" style=\"font-size: 11px;\">أمان</span></td></tr></tbody></table></div>"
          },
          {
            "id": "cookie-categories",
            "title": "4. فئات ملفات تعريف الارتباط",
            "heading": "فئات ملفات تعريف الارتباط",
            "html": "<h3>أ. ملفات تعريف الارتباط الضرورية للغاية (مفعلة دائماً)</h3><p>تعد ملفات تعريف الارتباط هذه ضرورية للتشغيل الأساسي لموقعنا الإلكتروني وبوابات الألعاب. وبدون هذه الملفات، لا يمكن للخدمات مثل تسجيل الدخول واسترداد مفاتيح الوصول والتخفيف من DDoS أن تعمل. لا يمكن إلغاء تنشيطها.</p><h3>ب. ملفات تعريف الارتباط الوظيفية والتفضيلات (اختيارية)</h3><p>تسمح ملفات تعريف الارتباط هذه لموقعنا بتذكر الاختيارات التي تقوم بها (مثل تفضيل الوضع الداكن، أو تبديل تخطيط واجهة المستخدم، أو إعدادات الصوت) لتوفير تجربة مستخدم محسنة وشخصية.</p><h3>ج. ملفات تعريف ارتباط التحليلات والأداء (اختيارية ومعطلة افتراضياً)</h3><p>تساعدنا هذه الملفات على فهم حركة الزوار الإجمالية، وفترات تحميل الصفحة، ومعدلات الأخطاء حتى نتمكن من تحسين أداء الخادم. يتم إخفاء هوية جميع قياسات التحليلات بشكل صارم دون إنشاء ملفات تعريف فردية.</p><h3>د. ملفات تعريف الارتباط الإعلانية والتسويقية (غير مستخدمة)</h3><div class=\"callout-box info\"><div class=\"callout-header\"><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/></svg><span>صفر أدوات تتبع للإعلانات التجارية</span></div><p>لا ينشر FreeFireServer ملفات تعريف ارتباط لتتبع الإعلانات التجارية، أو بكسلات Google AdSense، أو أدوات تتبع Facebook Pixel، أو إشارات التسويق السلوكي.</p></div>"
          },
          {
            "id": "managing-preferences",
            "title": "5. إدارة التفضيلات",
            "heading": "إدارة تفضيلات ملفات تعريف الارتباط الخاصة بك",
            "html": "<p>لديك سيطرة كاملة على ملفات تعريف الارتباط الاختيارية. يمكنك فتح نافذة تفضيلات ملفات تعريف الارتباط المخصصة في أي وقت بالنقر فوق الزر أدناه أو عبر رابط \"خيارات الخصوصية\" في أسفل أي صفحة:</p><div class=\"pref-action-card\"><div><strong style=\"color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;\">نافذة إعدادات ملفات تعريف الارتباط التفاعلية</strong><p style=\"margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);\">قم بتبديل الفئات الاختيارية أو تحديث إعدادات موافقتك على الفور.</p></div><button class=\"pref-action-btn\" type=\"button\" onclick=\"window.CookieConsent && window.CookieConsent.openPreferences()\"><svg width=\"15\" height=\"15\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"3\"></circle><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z\"></path></svg><span>فتح تفضيلات ملفات تعريف الارتباط</span></button></div>"
          },
          {
            "id": "browser-controls",
            "title": "6. التحكم عبر إعدادات المتصفح",
            "heading": "عناصر التحكم في ملفات تعريف الارتباط على مستوى المتصفح",
            "html": "<p>بالإضافة إلى مدير التفضيلات على موقعنا، تمكنك معظم متصفحات الويب من حظر ملفات تعريف الارتباط أو حذفها أو إدارتها من خلال إعدادات التكوين الخاصة بها:</p><ul><li><strong>Google Chrome:</strong> الإعدادات &gt; الخصوصية والأمان &gt; ملفات تعريف الارتباط للطرف الثالث.</li><li><strong>Mozilla Firefox:</strong> الإعدادات &gt; الخصوصية والأمان &gt; ملفات تعريف الارتباط وبيانات الموقع.</li><li><strong>Apple Safari:</strong> التفضيلات &gt; الخصوصية &gt; إدارة بيانات موقع الويب.</li><li><strong>Microsoft Edge:</strong> الإعدادات &gt; ملفات تعريف الارتباط وأذونات الموقع &gt; إدارة وحذف ملفات تعريف الارتباط وبيانات الموقع.</li><li><strong>Brave Browser:</strong> توفر دروع Brave حظراً مدمجاً لملفات تعريف الارتباط والمتتبعات الخاصة بالطرف الثالث افتراضياً.</li></ul><p style=\"font-size: 13px; color: var(--text-faint);\"><em>ملاحظة:</em> قد يؤدي تعطيل ملفات تعريف الارتباط الضرورية للغاية في متصفحك إلى فشل جلسات المصادقة ومنعك من تسجيل الدخول أو إنشاء مفاتيح الوصول.</p>"
          },
          {
            "id": "third-party-cookies",
            "title": "7. تقنيات الطرف الثالث",
            "heading": "تقنيات الطرف الثالث وشبكات تسليم المحتوى (CDN)",
            "html": "<p>عندما تزور مواقعنا الإلكترونية، توفر بعض خدمات الطرف الثالث إمكانات أساسية للبنية التحتية:</p><ul><li><strong>Cloudflare:</strong> تعين Cloudflare ملفات تعريف ارتباط أمان أساسية (<code>__cf_bm</code>) لتحديد حركة المرور الضارة وحماية خوادمنا الأصلية من هجمات DDoS للطبقة 7.</li><li><strong>Discord OAuth:</strong> عند المصادقة عبر Discord، قد يعين Discord ملفات تعريف ارتباط الجلسة على نطاقه الخاص (<code>discord.com</code>) لإدارة حالة تسجيل الدخول على منصته.</li></ul>"
          },
          {
            "id": "retention-duration",
            "title": "8. مدة التخزين والانتهاء",
            "heading": "مدة التخزين وانتهاء الصلاحية",
            "html": "<p>يتم مسح ملفات تعريف ارتباط الجلسة تلقائياً عند إغلاق متصفح الويب الخاص بك. تظل ملفات تعريف الارتباط الدائمة وسجلات التخزين المحلي على جهازك طوال مدتها المحددة (مثل 180 يوماً لتفضيلات ملفات تعريف الارتباط) أو حتى تقوم بمسح ذاكرة التخزين المؤقت وملفات تعريف الارتباط بالمتصفح يدوياً.</p>"
          },
          {
            "id": "changes-to-policy",
            "title": "9. تغييرات هذه السياسة",
            "heading": "التغييرات على سياسة ملفات تعريف الارتباط هذه",
            "html": "<p>قد نقوم بتحديث سياسة ملفات تعريف الارتباط هذه من وقت لآخر لتعكس التعديلات في مجموعتنا التكنولوجية أو المتطلبات القانونية. عند حدوث تحديثات، سنقوم بتعديل تاريخ \"آخر تحديث\" في أعلى هذا المستند.</p><p>إذا أدخلنا فئات جديدة غير أساسية من ملفات تعريف الارتباط، فسنقوم بمطالبتك مرة أخرى من خلال شعار الموافقة على ملفات تعريف الارتباط الخاص بنا لتسجيل تفضيلاتك المحدثة.</p>"
          },
          {
            "id": "contact-us",
            "title": "10. معلومات التواصل",
            "heading": "الاتصال والاستفسارات",
            "html": "<p>إذا كانت لديك أسئلة بخصوص ممارسات ملفات تعريف الارتباط الخاصة بنا أو كنت بحاجة إلى مساعدة في إدارة إعدادات التخزين الخاصة بك، يرجى الاتصال بفريقنا:</p><ul><li><strong>بريد دعم الخصوصية:</strong> <code>privacy@11-eleven.xyz</code></li><li><strong>الدعم العام:</strong> <code>support@11-eleven.xyz</code></li><li><strong>دعم Discord:</strong> <a href=\"https://discord.gg/lonowin\" target=\"_blank\" rel=\"noopener noreferrer\">https://discord.gg/lonowin</a></li></ul>"
          }
        ]
      }
    },

    /* =========================== 한국어 (KO) =========================== */
    ko: {
      terms: {
        title: "서비스 약관",
        subtitle: "FreeFireServer의 플레이어 계정, 클라이언트 소프트웨어, 공정 플레이 기준 및 서버 이용을 규율하는 공식 약관.",
        summaryTitle: "쉬운 언어로 요약",
        summaryText: "FreeFireServer(EUXISS)는 연구, 네트워크 실험 및 커뮤니티 플레이를 위해 만든 무료 비상업적 프라이빗 서버 에뮬레이터입니다. 포털 이용, 클라이언트 다운로드, 키 생성 등을 통해 이 약관에 동의한 것으로 간주되며, 공정 플레이 규칙을 준수하고 치트를 사용하지 않으며 이 프로젝트가 Garena와 무관한 독립 프로젝트임을 이해합니다.",
        sections: [
          { id: "introduction", title: "1. 소개 및 개요", heading: "소개 및 개요", html: "<p><strong>FreeFireServer</strong>(PROJECT EUXISS 브랜드로 운영)에 오신 것을 환영합니다. 본 약관은 모든 웹사이트, 인증 엔드포인트, 액세스 키 시스템, 클라이언트 다운로드 저장소 및 게임 서버 인프라('서비스')에 적용됩니다.</p>" },
          { id: "acceptance", title: "2. 약관 동의", heading: "약관 동의", html: "<p>계정 생성, Discord 인증, 액세스 키 발급, APK 다운로드 또는 서버 접속을 통해 본 약관, 개인정보 처리방침 및 쿠키 정책에 동의한 것으로 간주됩니다.</p>" },
          { id: "eligibility", title: "3. 이용 자격 및 연령 정책", heading: "이용 자격 및 연령 정책", html: "<p>서비스를 이용하려면 만 13세 이상이어야 합니다. 미성년자의 경우 부모 또는 법정 보호자의 동의가 필요합니다.</p>" },
          { id: "service-description", title: "4. 서비스 설명", heading: "서비스 설명", html: "<p>FreeFireServer는 100% 무료 독립 멀티플레이어 게임 서버 환경을 제공합니다. 다이아몬드나 유료 아이템은 판매하지 않습니다.</p>" },
          { id: "accounts-security", title: "5. 계정 및 인증 보안", heading: "계정 및 인증 보안", html: "<p>계정 자격 증명의 기밀 유지는 사용자 책임입니다. 봇을 이용한 자동 등록과 계정 공유는 엄격히 금지됩니다.</p>" },
          { id: "access-keys", title: "6. 액세스 키 및 인증", heading: "액세스 키 및 인증 시스템", html: "<p>게임 서버 접속에는 키 포털에서 생성한 유효한 액세스 키가 필요합니다. 키 우회나 변조는 약관 위반입니다.</p>" },
          { id: "downloads-software", title: "7. 클라이언트 다운로드 및 소프트웨어", heading: "클라이언트 다운로드 및 소프트웨어", html: "<p>보안을 위해 공식 포털에서만 클라이언트 APK/XAPK를 다운로드하십시오.</p>" },
          { id: "fair-play", title: "8. 공정 플레이 및 행동 강령", heading: "공정 플레이 및 행동 강령", html: "<p>모든 플레이어를 존중하고, 욕설이나 괴롭힘을 삼가며, 공정 플레이 정신을 유지하십시오.</p>" },
          { id: "prohibited-activities", title: "9. 금지 행위", heading: "엄격히 금지된 행위", html: "<p>에임봇, 속도 핵 등 치트 프로그램 사용, DDoS 공격, 패킷 조작, 사칭은 즉시 영구 차단 대상입니다.</p>" },
          { id: "intellectual-property", title: "10. 지식 재산권", heading: "지식 재산권 및 비제휴 고지", html: "<p>FreeFireServer는 Garena International 및 Sea Limited와 무관한 독립 비영리 프로젝트입니다. 'Free Fire' 및 'Garena'는 Garena International의 등록 상표입니다.</p>" },
          { id: "service-availability", title: "11. 서비스 가용성 및 유지 관리", heading: "서비스 가용성 및 유지 관리", html: "<p>실험적 커뮤니티 서버이므로 무중단 지속적 서비스를 보장하지 않습니다.</p>" },
          { id: "suspension-termination", title: "12. 정지 및 종료", heading: "계정 정지 및 종료", html: "<p>약관 위반이나 서버 공격이 확인될 경우 사전 통보 없이 계정 정지 및 IP 차단이 이루어질 수 있습니다.</p>" },
          { id: "disclaimer-warranties", title: "13. 보증 부인", heading: "보증 부인", html: "<p>서비스는 '있는 그대로' 제공되며 명시적이거나 묵시적인 어떠한 보증도 하지 않습니다.</p>" },
          { id: "limitation-liability", title: "14. 책임 제한", heading: "책임 제한", html: "<p>서비스가 완전 무료로 제공되므로 운영자의 총 손해배상 책임은 $0.00입니다.</p>" },
          { id: "indemnification", title: "15. 면책", heading: "면책 및 보상", html: "<p>약관 위반으로 인한 피해에 대해 운영자를 방어하고 보상할 것에 동의합니다.</p>" },
          { id: "governing-law", title: "16. 준거법 및 분쟁 해결", heading: "준거법 및 분쟁 해결", html: "<p>본 약관은 일반 국제 계약 원칙에 따릅니다. 분쟁 시 Discord 또는 이메일을 통한 우호적 해결을 먼저 시도합니다.</p>" },
          { id: "changes-to-terms", title: "17. 약관 변경", heading: "약관 변경", html: "<p>운영자는 본 약관을 수시로 업데이트할 권리를 보유합니다. 변경 후 서비스를 계속 이용하면 동의로 간주됩니다.</p>" },
          { id: "contact-information", title: "18. 연락처", heading: "연락처 및 지원", html: "<p>문의 사항은 공식 Discord 또는 이메일(<code>support@11-eleven.xyz</code>)로 연락해 주십시오.</p>" }
        ]
      },
      privacy: {
        title: "개인정보 처리방침",
        subtitle: "FreeFireServer가 엄격한 데이터 최소화 원칙에 따라 정보를 처리, 보호, 저장하는 방법을 확인하세요.",
        summaryTitle: "개인정보 처리 요약",
        summaryText: "FreeFireServer는 데이터 최소화를 철저히 준수합니다. 계정 등록, 매치메이킹 연결, 봇 방지에 필요한 최소한의 기술 식별자만 수집합니다. 개인 데이터 판매, 광고 프로파일링, 결제 정보 수집은 일절 하지 않습니다.",
        sections: [
          { id: "introduction", title: "1. 소개 및 개인정보 철학", heading: "소개 및 개인정보 처리 철학", html: "<p>FreeFireServer(PROJECT EUXISS)는 사용자 개인정보를 최우선으로 존중하며, 멀티플레이어 게임과 보안에 필요한 최소한의 데이터만 처리합니다.</p>" },
          { id: "information-collected", title: "2. 수집하는 정보", heading: "수집하는 정보의 유형", html: "<p>사용자명, 암호화된 비밀번호, Discord ID, 연결 로그 등 기술적 정보만 수집합니다. 신용카드나 개인 식별 번호 등 민감 정보는 수집하지 않습니다.</p>" },
          { id: "collection-methods", title: "3. 데이터 수집 방법", heading: "데이터 수집 방법", html: "<p>사용자 직접 입력, Discord OAuth2 연동, 게임 클라이언트와 서버 간 자동 기술 통신을 통해 수집됩니다.</p>" },
          { id: "purpose-of-processing", title: "4. 처리 목적 및 법적 근거", heading: "처리 목적 및 법적 근거", html: "<p>매치메이킹 제공, 계정 인증, 치트 방지, 서버 공격 방어의 목적으로만 사용됩니다.</p>" },
          { id: "security-measures", title: "5. 보안 및 암호화", heading: "보안 조치 및 암호화", html: "<p>모든 통신은 TLS 1.2/1.3으로 암호화되며, 비밀번호는 강력한 해시 알고리즘(Bcrypt/Argon2)으로 보호됩니다.</p>" },
          { id: "data-retention", title: "6. 데이터 보존 및 삭제", heading: "데이터 보존 기간 및 삭제", html: "<p>임시 토큰은 10~15분, 액세스 키는 24시간, 서버 로그는 14~30일 후 자동 삭제됩니다. 계정 삭제 요청에 신속히 응합니다.</p>" },
          { id: "cookies-storage", title: "7. 쿠키 및 로컬 스토리지", heading: "쿠키 및 로컬 스토리지", html: "<p>로그인 세션 유지와 테마 설정 저장에만 사용되며, 광고 추적 쿠키는 사용하지 않습니다.</p>" },
          { id: "third-party-services", title: "8. 제3자 서비스", heading: "제3자 서비스 및 파트너", html: "<p>인프라 보호를 위해 Cloudflare를, 로그인 인증을 위해 Discord Inc.를 이용합니다. 개인 데이터를 제3자에게 판매하지 않습니다.</p>" },
          { id: "international-transfers", title: "9. 국제 데이터 전송", heading: "국제 데이터 전송", html: "<p>전 세계 플레이어의 저지연 연결을 위해 글로벌 서버에서 통신이 처리됩니다.</p>" },
          { id: "children-privacy", title: "10. 아동 개인정보", heading: "아동 개인정보 보호", html: "<p>만 13세 미만 아동의 개인정보를 의도적으로 수집하지 않으며, 발견 즉시 삭제합니다.</p>" },
          { id: "user-rights", title: "11. 이용자 권리 및 삭제 요청", heading: "이용자 권리 및 삭제 요청", html: "<p>언제든지 등록 데이터 확인 또는 계정 완전 삭제를 요청할 수 있습니다(<code>privacy@11-eleven.xyz</code>).</p>" },
          { id: "policy-changes", title: "12. 방침 변경", heading: "개인정보 처리방침 변경", html: "<p>본 방침이 변경될 경우 페이지 상단의 업데이트 날짜를 변경하고 커뮤니티에 알립니다.</p>" },
          { id: "contact-privacy", title: "13. 개인정보 문의", heading: "개인정보 보호 담당자 연락처", html: "<p>개인정보 관련 문의: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      },
      cookies: {
        title: "쿠키 및 스토리지 정책",
        subtitle: "FreeFireServer가 세션 보호와 환경 설정 저장을 위해 쿠키와 스토리지 기술을 사용하는 방법에 대한 설명.",
        summaryTitle: "쿠키 사용 요약",
        summaryText: "FreeFireServer는 로그인 인증, 보안 검증 및 외관 설정 저장에 필요한 쿠키와 브라우저 로컬 스토리지만 사용합니다. 광고 추적이나 상업적 데이터 수집은 일절 하지 않습니다.",
        sections: [
          { id: "what-are-cookies", title: "1. 쿠키 및 스토리지란?", heading: "쿠키와 웹 스토리지 기술이란?", html: "<p>쿠키는 웹사이트가 안전하고 효율적으로 작동하고 설정을 기억하도록 기기에 저장되는 작은 데이터 파일입니다.</p>" },
          { id: "how-we-use-cookies", title: "2. 스토리지 기술 사용 방법", heading: "FreeFireServer의 스토리지 기술 사용 방법", html: "<p>로그인 상태 유지, CSRF 및 무단 접근 방어, 다크 모드 설정 저장에만 사용합니다.</p>" },
          { id: "cookie-inventory", title: "3. 활성 쿠키 목록", heading: "현재 사용 중인 쿠키 목록", html: "<p>세션 토큰(<code>token</code>), 동의 설정(<code>site_cookie_consent</code>), 외관 설정(<code>site_prefs</code>), Cloudflare 보안 토큰(<code>__cf_bm</code>)을 사용합니다.</p>" },
          { id: "cookie-categories", title: "4. 쿠키 분류", heading: "쿠키 유형 및 분류", html: "<p>필수 쿠키(항상 활성), 기능 쿠키(설정 저장), 보안 쿠키만 사용하며 광고 쿠키는 없습니다.</p>" },
          { id: "managing-preferences", title: "5. 설정 관리", heading: "쿠키 기본 설정 관리", html: "<p>하단의 '개인정보 설정' 링크를 통해 언제든지 쿠키 설정을 변경할 수 있습니다.</p>" },
          { id: "browser-controls", title: "6. 브라우저를 통한 제어", heading: "브라우저 설정을 통한 쿠키 제어", html: "<p>Chrome, Firefox, Safari 등 브라우저 설정에서 쿠키를 삭제하거나 차단할 수 있습니다.</p>" },
          { id: "third-party-cookies", title: "7. 제3자 기술", heading: "제3자 쿠키 및 기술", html: "<p>Cloudflare 보안 쿠키와 Discord 인증 관련 쿠키가 포함될 수 있습니다.</p>" },
          { id: "retention-duration", title: "8. 보존 기간 및 만료", heading: "쿠키 보존 기간 및 만료", html: "<p>세션 쿠키는 브라우저 종료 시 삭제되며, 설정 쿠키는 최대 180일간 보존됩니다.</p>" },
          { id: "changes-to-policy", title: "9. 정책 변경", heading: "본 정책의 변경", html: "<p>기술 변경이나 법적 요구에 따라 본 쿠키 정책을 업데이트할 수 있습니다.</p>" },
          { id: "contact-us", title: "10. 문의", heading: "쿠키 관련 문의", html: "<p>쿠키 관련 문의: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      }
    },

    /* =========================== 中文 (ZH) =========================== */
    zh: {
      terms: {
        title: "服务条款",
        subtitle: "管理 FreeFireServer 玩家账户、客户端软件、公平游戏标准及服务器使用的官方条款。",
        summaryTitle: "通俗易懂的条款摘要",
        summaryText: "FreeFireServer（EUXISS）是一款免费、非商业性质的私人服务器模拟器，专为研究、网络实验和社区游戏而创建。使用我们的门户、下载客户端或生成密钥即表示您同意遵守公平游戏规则，不使用作弊软件，并了解本项目与 Garena 完全独立、无任何隶属关系。",
        sections: [
          { id: "introduction", title: "1. 简介与概览", heading: "简介与概览", html: "<p>欢迎使用 <strong>FreeFireServer</strong>（以 PROJECT EUXISS 品牌运营）。本条款适用于所有网站、认证端点、访问密钥系统、客户端下载库及游戏服务器基础设施（统称“服务”）。</p>" },
          { id: "acceptance", title: "2. 条款接受", heading: "条款接受", html: "<p>创建账户、Discord 认证、生成访问密钥、下载 APK 或连接服务器，即表示您已阅读并同意本条款、隐私政策和 Cookie 政策。</p>" },
          { id: "eligibility", title: "3. 资格与年龄政策", heading: "服务资格与年龄政策", html: "<p>您须年满 13 周岁方可使用本服务。未成年用户须确保父母或法定监护人已审阅并同意本条款。</p>" },
          { id: "service-description", title: "4. 服务说明", heading: "服务说明", html: "<p>FreeFireServer 提供 100% 免费的独立多人游戏服务器环境，不出售钻石或任何付费道具。</p>" },
          { id: "accounts-security", title: "5. 账户与认证安全", heading: "账户与认证安全", html: "<p>您有责任保管好账户凭据。禁止使用机器人自动注册或共享账户。</p>" },
          { id: "access-keys", title: "6. 访问密钥与验证", heading: "访问密钥与验证系统", html: "<p>进入游戏服务器需要在密钥门户生成有效的访问密钥，绕过或篡改验证系统违反本条款。</p>" },
          { id: "downloads-software", title: "7. 客户端下载与软件", heading: "客户端下载与软件", html: "<p>为确保安全，请仅从官方门户下载客户端 APK/XAPK 文件。</p>" },
          { id: "fair-play", title: "8. 公平游戏与行为准则", heading: "公平游戏与行为准则", html: "<p>请尊重所有玩家，避免言语侮辱或骚扰，保持公平游戏精神。</p>" },
          { id: "prohibited-activities", title: "9. 禁止行为", heading: "严格禁止的行为", html: "<p>使用瞄准辅助、加速等作弊程序、发动 DDoS 攻击、篡改数据包或冒充他人将导致永久封禁。</p>" },
          { id: "intellectual-property", title: "10. 知识产权", heading: "知识产权与非隶属声明", html: "<p>FreeFireServer 是独立的非营利项目，与 Garena International 及 Sea Limited 没有任何关联。“Free Fire”和“Garena”是 Garena International 的注册商标。</p>" },
          { id: "service-availability", title: "11. 服务可用性与维护", heading: "服务可用性与维护", html: "<p>作为实验性社区服务器，我们无法保证不间断的持续服务。</p>" },
          { id: "suspension-termination", title: "12. 封禁与终止", heading: "账户封禁与服务终止", html: "<p>违反条款或攻击服务器将导致账户暂停和 IP 封锁，恕不另行通知。</p>" },
          { id: "disclaimer-warranties", title: "13. 免责声明", heading: "保证免责声明", html: "<p>服务以“现状”提供，不作任何明示或暗示的保证。</p>" },
          { id: "limitation-liability", title: "14. 责任限制", heading: "责任限制", html: "<p>由于服务完全免费，运营方对任何损失的总赔偿责任上限为 $0.00。</p>" },
          { id: "indemnification", title: "15. 赔偿", heading: "赔偿与免责", html: "<p>您同意对因违反本条款或不当行为造成的损失赔偿并为运营方辩护。</p>" },
          { id: "governing-law", title: "16. 准据法与争议解决", heading: "准据法与争议解决", html: "<p>本条款依据一般国际合同原则。争议发生时，优先通过 Discord 或邮件友好解决。</p>" },
          { id: "changes-to-terms", title: "17. 条款变更", heading: "条款变更", html: "<p>我们保留随时更新本条款的权利，继续使用服务即表示接受更新后的条款。</p>" },
          { id: "contact-information", title: "18. 联系方式", heading: "联系方式与支持", html: "<p>如有疑问，请通过官方 Discord 或邮件（<code>support@11-eleven.xyz</code>）联系我们。</p>" }
        ]
      },
      privacy: {
        title: "隐私政策",
        subtitle: "了解 FreeFireServer 如何依据严格的数据最小化原则处理、保护和存储您的信息。",
        summaryTitle: "隐私政策概要",
        summaryText: "FreeFireServer 严格执行数据最小化原则，仅收集账户注册、游戏连接路由和防机器人所需的最基本技术标识符。我们不出售个人数据、不进行广告画像，也不收集任何付款信息。",
        sections: [
          { id: "introduction", title: "1. 简介与隐私理念", heading: "简介与隐私处理理念", html: "<p>FreeFireServer（PROJECT EUXISS）将用户隐私视为首要原则，仅处理多人游戏和安全所必需的最少数据。</p>" },
          { id: "information-collected", title: "2. 收集的信息", heading: "我们收集的信息类型", html: "<p>仅收集用户名、加密密码、Discord ID 及用于安全保护的 IP 地址等技术信息，绝不收集信用卡或个人身份号码等敏感信息。</p>" },
          { id: "collection-methods", title: "3. 数据收集方式", heading: "数据收集方式", html: "<p>数据通过用户直接输入、Discord OAuth2 关联及游戏客户端与服务器之间的自动技术通信收集。</p>" },
          { id: "purpose-of-processing", title: "4. 处理目的与法律依据", heading: "处理目的与法律依据", html: "<p>数据仅用于提供游戏匹配、账户认证、防作弊保护和抵御服务器攻击。</p>" },
          { id: "security-measures", title: "5. 安全与加密", heading: "安全措施与加密", html: "<p>所有通信均通过 TLS 1.2/1.3 加密，密码采用强哈希算法（Bcrypt/Argon2）保护。</p>" },
          { id: "data-retention", title: "6. 数据保留与删除", heading: "数据保留期限与删除", html: "<p>临时令牌 10~15 分钟、访问密钥 24 小时、服务器日志 14~30 天后自动删除。账户删除请求将迅速处理。</p>" },
          { id: "cookies-storage", title: "7. Cookie 与本地存储", heading: "Cookie 与本地存储", html: "<p>仅用于维持登录会话和保存主题设置，不使用广告追踪 Cookie。</p>" },
          { id: "third-party-services", title: "8. 第三方服务", heading: "第三方服务与合作伙伴", html: "<p>基础设施保护使用 Cloudflare，登录认证使用 Discord Inc.。不向任何第三方出售个人数据。</p>" },
          { id: "international-transfers", title: "9. 国际数据传输", heading: "国际数据传输", html: "<p>为全球玩家提供低延迟连接，通信在全球服务器上处理。</p>" },
          { id: "children-privacy", title: "10. 儿童隐私", heading: "儿童隐私保护", html: "<p>我们不故意收集 13 岁以下儿童的个人信息，一经发现立即删除。</p>" },
          { id: "user-rights", title: "11. 用户权利与删除请求", heading: "用户权利与数据删除请求", html: "<p>您可随时请求查看注册数据或完全删除账户，请发送至 <code>privacy@11-eleven.xyz</code>。</p>" },
          { id: "policy-changes", title: "12. 政策变更", heading: "隐私政策变更", html: "<p>政策变更时，我们将更新页面顶部的更新日期并通知社区。</p>" },
          { id: "contact-privacy", title: "13. 隐私联系方式", heading: "隐私保护联系方式", html: "<p>隐私相关问题请联系：<code>privacy@11-eleven.xyz</code></p>" }
        ]
      },
      cookies: {
        title: "Cookie 及存储政策",
        subtitle: "关于 FreeFireServer 如何使用 Cookie 和本地存储技术保护会话和用户设置的完整说明。",
        summaryTitle: "Cookie 使用要点",
        summaryText: "FreeFireServer 仅使用登录认证、安全验证和外观设置保存所必需的 Cookie 及浏览器本地存储，不使用任何广告追踪工具或商业数据收集 Cookie。",
        sections: [
          { id: "what-are-cookies", title: "1. 什么是 Cookie 和存储？", heading: "Cookie 与网络存储技术简介", html: "<p>Cookie 是存储在设备上的小型数据文件，使网站能够安全高效地运行并记住您的偏好设置。</p>" },
          { id: "how-we-use-cookies", title: "2. 我们如何使用存储技术", heading: "FreeFireServer 如何使用存储技术", html: "<p>仅用于维持登录状态、防御 CSRF 及未授权访问，以及保存深色模式设置。</p>" },
          { id: "cookie-inventory", title: "3. 有效 Cookie 清单", heading: "当前使用的 Cookie 清单", html: "<p>包括会话令牌（<code>token</code>）、同意设置（<code>site_cookie_consent</code>）、外观偏好（<code>site_prefs</code>）和 Cloudflare 安全令牌（<code>__cf_bm</code>）。</p>" },
          { id: "cookie-categories", title: "4. Cookie 分类", heading: "Cookie 类型与分类", html: "<p>仅使用必要 Cookie（始终激活）、功能 Cookie（保存设置）和安全 Cookie，广告 Cookie 为零。</p>" },
          { id: "managing-preferences", title: "5. 管理偏好设置", heading: "管理 Cookie 偏好设置", html: "<p>可随时通过页脚的“隐私选择”链接修改 Cookie 设置。</p>" },
          { id: "browser-controls", title: "6. 浏览器控制", heading: "通过浏览器设置控制 Cookie", html: "<p>可通过 Chrome、Firefox、Safari 等浏览器设置删除或阻止 Cookie。</p>" },
          { id: "third-party-cookies", title: "7. 第三方技术", heading: "第三方 Cookie 与技术", html: "<p>可能包含 Cloudflare 的安全保护 Cookie 和 Discord 的认证 Cookie。</p>" },
          { id: "retention-duration", title: "8. 保存期限与过期", heading: "Cookie 保存期限与过期时间", html: "<p>会话 Cookie 在浏览器关闭时删除，设置 Cookie 最长保存 180 天。</p>" },
          { id: "changes-to-policy", title: "9. 政策变更", heading: "本政策的变更", html: "<p>技术规格或法律要求变化时，我们可能修订本 Cookie 政策。</p>" },
          { id: "contact-us", title: "10. 联系方式", heading: "联系方式", html: "<p>Cookie 相关问题请联系：<code>privacy@11-eleven.xyz</code></p>" }
        ]
      }
    },

    /* =========================== Deutsch (DE) =========================== */
    de: {
      terms: {
        title: "Nutzungsbedingungen",
        subtitle: "Offizielle Bedingungen für Spielerkonten, Client-Software, Fair-Play-Standards und Servernutzung bei FreeFireServer.",
        summaryTitle: "Zusammenfassung in einfacher Sprache",
        summaryText: "FreeFireServer (EUXISS) ist ein kostenloser, nicht-kommerzieller privater Server-Emulator für Forschung, Netzwerkexperimente und Community-Play. Durch die Nutzung unserer Portale, das Herunterladen des Clients oder das Generieren von Schlüsseln stimmen Sie den Fair-Play-Regeln zu und bestätigen, dass dieses Projekt unabhängig von Garena ist.",
        sections: [
          { id: "introduction", title: "1. Einführung & Überblick", heading: "Einführung & Überblick", html: "<p>Willkommen bei <strong>FreeFireServer</strong> (betrieben unter der Marke PROJECT EUXISS). Diese Bedingungen gelten für alle Websites, Authentifizierungsendpunkte, Zugriffsschlüsselsysteme, Client-Download-Repositories und Spielserver-Infrastruktur (zusammen „Dienste“).</p>" },
          { id: "acceptance", title: "2. Annahme der Bedingungen", heading: "Annahme der Bedingungen", html: "<p>Durch die Erstellung eines Kontos, die Discord-Authentifizierung, die Generierung von Zugriffsschlüsseln, das Herunterladen von APK-Dateien oder die Verbindung mit unseren Servern erklären Sie sich mit diesen Bedingungen, unserer Datenschutzrichtlinie und unserer Cookie-Richtlinie einverstanden.</p>" },
          { id: "eligibility", title: "3. Berechtigung & Altersrichtlinie", heading: "Berechtigung & Altersrichtlinie", html: "<p>Sie müssen mindestens 13 Jahre alt sein, um den Dienst zu nutzen. Minderjährige benötigen die Zustimmung eines Elternteils oder Erziehungsberechtigten.</p>" },
          { id: "service-description", title: "4. Beschreibung des Dienstes", heading: "Beschreibung des Dienstes", html: "<p>FreeFireServer bietet eine 100% kostenlose, unabhängige Multiplayer-Spielserver-Umgebung. Es werden keine Diamanten oder kostenpflichtige Gegenstände verkauft.</p>" },
          { id: "accounts-security", title: "5. Konten & Authentifizierungssicherheit", heading: "Konten & Authentifizierungssicherheit", html: "<p>Sie sind für die Vertraulichkeit Ihrer Anmeldedaten verantwortlich. Die automatische Registrierung durch Bots und das Teilen von Konten sind streng verboten.</p>" },
          { id: "access-keys", title: "6. Zugriffsschlüssel & Verifizierung", heading: "Zugriffsschlüssel & Verifizierungssystem", html: "<p>Für den Zugang zum Spielserver ist ein im Schlüsselportal generierter gültiger Zugriffsschlüssel erforderlich. Die Umgehung oder Manipulation des Verifizierungssystems verstößt gegen diese Bedingungen.</p>" },
          { id: "downloads-software", title: "7. Client-Download & Software", heading: "Client-Download & Software", html: "<p>Laden Sie aus Sicherheitsgründen Client-APK/XAPK-Dateien ausschließlich über unsere offiziellen Portale herunter.</p>" },
          { id: "fair-play", title: "8. Fair Play & Verhaltenskodex", heading: "Fair Play & Verhaltenskodex", html: "<p>Respektieren Sie alle Spieler, vermeiden Sie Beleidigungen oder Belästigungen und wahren Sie den Fair-Play-Geist.</p>" },
          { id: "prohibited-activities", title: "9. Verbotene Aktivitäten", heading: "Streng verbotene Aktivitäten", html: "<p>Die Verwendung von Aimbots, Speedhacks oder anderen Cheats, DDoS-Angriffe, Paketmanipulation oder das Imitieren anderer führen zu einem sofortigen dauerhaften Bann.</p>" },
          { id: "intellectual-property", title: "10. Geistiges Eigentum", heading: "Geistiges Eigentum & Haftungsausschluss", html: "<p>FreeFireServer ist ein unabhängiges, gemeinnütziges Projekt ohne Verbindung zu Garena International oder Sea Limited. „Free Fire“ und „Garena“ sind eingetragene Marken von Garena International.</p>" },
          { id: "service-availability", title: "11. Verfügbarkeit & Wartung", heading: "Dienstverfügbarkeit & Wartung", html: "<p>Als experimenteller Community-Server können wir keinen ununterbrochenen Dauerbetrieb garantieren.</p>" },
          { id: "suspension-termination", title: "12. Sperrung & Kündigung", heading: "Kontosperrung & Kündigung", html: "<p>Verstöße gegen die Bedingungen oder Angriffe auf den Server können ohne Vorankündigung zu Kontosperrung und IP-Blockierung führen.</p>" },
          { id: "disclaimer-warranties", title: "13. Gewährleistungsausschluss", heading: "Gewährleistungsausschluss", html: "<p>Der Dienst wird „wie besehen“ ohne ausdrückliche oder implizite Garantien bereitgestellt.</p>" },
          { id: "limitation-liability", title: "14. Haftungsbeschränkung", heading: "Haftungsbeschränkung", html: "<p>Da der Dienst vollständig kostenlos angeboten wird, beträgt die Gesamthaftung des Betreibers für Schäden $0,00.</p>" },
          { id: "indemnification", title: "15. Entschädigung", heading: "Entschädigung & Freistellung", html: "<p>Sie erklären sich damit einverstanden, den Betreiber von Ansprüchen freizustellen, die aus Ihren Verstößen gegen diese Bedingungen entstehen.</p>" },
          { id: "governing-law", title: "16. Anwendbares Recht & Streitbeilegung", heading: "Anwendbares Recht & Streitbeilegung", html: "<p>Diese Bedingungen unterliegen allgemeinen internationalen Vertragsgrundsätzen. Bei Streitigkeiten wird zunächst eine freundschaftliche Lösung über Discord oder E-Mail angestrebt.</p>" },
          { id: "changes-to-terms", title: "17. Änderungen der Bedingungen", heading: "Änderungen der Bedingungen", html: "<p>Wir behalten uns das Recht vor, diese Bedingungen jederzeit zu aktualisieren. Die weitere Nutzung nach Änderungen gilt als Zustimmung.</p>" },
          { id: "contact-information", title: "18. Kontaktinformationen", heading: "Kontaktinformationen & Support", html: "<p>Bei Fragen wenden Sie sich an unseren offiziellen Discord oder per E-Mail an <code>support@11-eleven.xyz</code>.</p>" }
        ]
      },
      privacy: {
        title: "Datenschutzerklärung",
        subtitle: "Erfahren Sie, wie FreeFireServer Ihre Daten nach strengen Datensparsamkeitsprinzipien verarbeitet, schützt und speichert.",
        summaryTitle: "Datenschutzzusammenfassung",
        summaryText: "FreeFireServer praktiziert strikte Datensparsamkeit. Wir erheben nur die technischen Mindestidentifikatoren für Kontoregistrierung, Spielverbindungen und Bot-Schutz. Wir verkaufen keine Daten, erstellen keine Werbeprofile und erheben keine Zahlungsinformationen.",
        sections: [
          { id: "introduction", title: "1. Einleitung & Datenschutzphilosophie", heading: "Einleitung & Datenschutzphilosophie", html: "<p>FreeFireServer (PROJECT EUXISS) betrachtet den Datenschutz als grundlegendes Recht und verarbeitet nur die Mindestdaten, die für Multiplayer-Spiele und Sicherheit erforderlich sind.</p>" },
          { id: "information-collected", title: "2. Erhobene Informationen", heading: "Art der erhobenen Informationen", html: "<p>Wir erheben nur Benutzernamen, verschlüsselte Passwörter, Discord-IDs sowie IP-Adressen und Verbindungsprotokolle für Sicherheitszwecke. Kreditkartendaten oder persönliche Identifikationsnummern werden nicht erfasst.</p>" },
          { id: "collection-methods", title: "3. Datenerhebungsmethoden", heading: "Methoden der Datenerhebung", html: "<p>Daten werden durch direkte Benutzereingabe, Discord OAuth2-Verknüpfung und automatische technische Kommunikation zwischen Spielclient und Server erhoben.</p>" },
          { id: "purpose-of-processing", title: "4. Verarbeitungszwecke & Rechtsgrundlagen", heading: "Verarbeitungszwecke & Rechtsgrundlagen", html: "<p>Daten werden ausschließlich für Matchmaking, Kontoauthentifizierung, Anti-Cheat-Schutz und Abwehr von Serverangriffen verwendet.</p>" },
          { id: "security-measures", title: "5. Sicherheit & Verschlüsselung", heading: "Sicherheitsmaßnahmen & Verschlüsselung", html: "<p>Alle Kommunikation ist mit TLS 1.2/1.3 verschlüsselt; Passwörter werden mit starken Hash-Algorithmen (Bcrypt/Argon2) geschützt.</p>" },
          { id: "data-retention", title: "6. Datenspeicherung & Löschung", heading: "Datenspeicherdauer & Löschfristen", html: "<p>Temporäre Token werden nach 10–15 Minuten, Zugriffsschlüssel nach 24 Stunden und Serverprotokolle nach 14–30 Tagen automatisch gelöscht. Kontolöschungsanfragen werden umgehend bearbeitet.</p>" },
          { id: "cookies-storage", title: "7. Cookies & lokale Speicherung", heading: "Cookies & lokale Speicherung", html: "<p>Werden nur zur Aufrechterhaltung der Anmeldesitzung und zur Speicherung von Theme-Einstellungen verwendet; keine Werbe-Tracking-Cookies.</p>" },
          { id: "third-party-services", title: "8. Drittanbieterdienste", heading: "Drittanbieterdienste & Partner", html: "<p>Cloudflare wird für den Infrastrukturschutz, Discord Inc. für die Anmeldeauthentifizierung genutzt. Personenbezogene Daten werden nicht verkauft.</p>" },
          { id: "international-transfers", title: "9. Internationale Datentransfers", heading: "Internationale Datentransfers", html: "<p>Zur Bereitstellung latenzarmer Verbindungen für Spieler weltweit werden Verbindungen über globale Server verarbeitet.</p>" },
          { id: "children-privacy", title: "10. Datenschutz für Kinder", heading: "Datenschutz für Minderjährige", html: "<p>Wir erheben keine personenbezogenen Daten von Kindern unter 13 Jahren und löschen solche Daten umgehend, falls sie entdeckt werden.</p>" },
          { id: "user-rights", title: "11. Benutzerrechte & Löschanfragen", heading: "Ihre Rechte & Datenlöschungsanfragen", html: "<p>Sie können jederzeit eine Kopie Ihrer Daten anfordern oder die vollständige Kontolöschung beantragen (<code>privacy@11-eleven.xyz</code>).</p>" },
          { id: "policy-changes", title: "12. Änderungen der Richtlinie", heading: "Änderungen der Datenschutzerklärung", html: "<p>Bei Änderungen wird das Aktualisierungsdatum oben auf der Seite geändert und die Community informiert.</p>" },
          { id: "contact-privacy", title: "13. Datenschutz-Kontakt", heading: "Datenschutzbeauftragter & Kontakt", html: "<p>Datenschutzanfragen bitte an: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      },
      cookies: {
        title: "Cookie- und Speicherrichtlinie",
        subtitle: "Vollständige Erklärung, wie FreeFireServer Cookies und lokale Speichertechnologien für den Sitzungsschutz und Benutzereinstellungen nutzt.",
        summaryTitle: "Cookie-Praktiken im Überblick",
        summaryText: "FreeFireServer verwendet ausschließlich für die Anmeldeauthentifizierung, Sicherheitsüberprüfung und Erscheinungsbild-Einstellungen notwendige Cookies und Browser-Lokal­speicher. Keine Werbe-Tracking-Tools oder kommerziellen Datenerhebungs-Cookies.",
        sections: [
          { id: "what-are-cookies", title: "1. Was sind Cookies und Speicher?", heading: "Cookies und Web-Speichertechnologien", html: "<p>Cookies sind kleine Datendateien, die auf Ihrem Gerät gespeichert werden, damit Websites sicher und effizient funktionieren und Ihre Einstellungen speichern können.</p>" },
          { id: "how-we-use-cookies", title: "2. Wie wir Speichertechnologien nutzen", heading: "FreeFireServers Nutzung von Speichertechnologien", html: "<p>Nur zur Aufrechterhaltung des Anmeldestatus, zum Schutz vor CSRF und unberechtigtem Zugriff sowie zur Speicherung des Dunkelmodus verwendet.</p>" },
          { id: "cookie-inventory", title: "3. Aktive Cookie-Liste", heading: "Derzeit aktive Cookies", html: "<p>Sitzungstoken (<code>token</code>), Zustimmungseinstellungen (<code>site_cookie_consent</code>), Erscheinungsbild-Präferenzen (<code>site_prefs</code>) und Cloudflare-Sicherheitstoken (<code>__cf_bm</code>).</p>" },
          { id: "cookie-categories", title: "4. Cookie-Kategorien", heading: "Cookie-Typen und -Kategorien", html: "<p>Nur notwendige Cookies (immer aktiv), Funktions-Cookies (Einstellungsspeicherung) und Sicherheits-Cookies; null Werbe-Cookies.</p>" },
          { id: "managing-preferences", title: "5. Einstellungen verwalten", heading: "Cookie-Präferenzen verwalten", html: "<p>Über den Link „Datenschutzauswahl“ in der Fußzeile können die Cookie-Einstellungen jederzeit geändert werden.</p>" },
          { id: "browser-controls", title: "6. Browser-Steuerung", heading: "Cookies über Browsereinstellungen steuern", html: "<p>Cookies können über die Einstellungen von Chrome, Firefox, Safari usw. gelöscht oder blockiert werden.</p>" },
          { id: "third-party-cookies", title: "7. Drittanbietertechnologien", heading: "Drittanbieter-Cookies und -Technologien", html: "<p>Kann Sicherheits-Cookies von Cloudflare und Authentifizierungs-Cookies von Discord enthalten.</p>" },
          { id: "retention-duration", title: "8. Speicherdauer & Ablauf", heading: "Cookie-Speicherdauer & Ablaufzeiten", html: "<p>Sitzungs-Cookies werden beim Schließen des Browsers gelöscht; Einstellungs-Cookies werden bis zu 180 Tage gespeichert.</p>" },
          { id: "changes-to-policy", title: "9. Änderungen der Richtlinie", heading: "Änderungen dieser Richtlinie", html: "<p>Diese Cookie-Richtlinie kann bei Änderungen der Technik oder gesetzlichen Anforderungen überarbeitet werden.</p>" },
          { id: "contact-us", title: "10. Kontakt", heading: "Kontaktinformationen", html: "<p>Cookie-Anfragen bitte an: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      }
    },

    /* =========================== Français (FR) =========================== */
    fr: {
      terms: {
        title: "Conditions d'utilisation",
        subtitle: "Conditions officielles régissant les comptes des joueurs, les logiciels clients, les normes de fair-play et l'utilisation des serveurs sur FreeFireServer.",
        summaryTitle: "Résumé en langage simple",
        summaryText: "FreeFireServer (EUXISS) est un émulateur de serveur privé gratuit, non commercial, créé pour la recherche, les expériences réseau et le jeu en communauté. En utilisant nos portails, en téléchargeant le client ou en générant des clés, vous acceptez les règles de fair-play, vous vous engagez à ne pas tricher et vous reconnaissez que ce projet est indépendant de Garena.",
        sections: [
          { id: "introduction", title: "1. Introduction et aperçu", heading: "Introduction et aperçu", html: "<p>Bienvenue sur <strong>FreeFireServer</strong> (exploité sous la marque PROJECT EUXISS). Ces conditions s'appliquent à tous les sites web, points d'authentification, systèmes de clés d'accès, dépôts de téléchargement client et infrastructures de serveur de jeu (collectivement « les Services »).</p>" },
          { id: "acceptance", title: "2. Acceptation des conditions", heading: "Acceptation des conditions", html: "<p>En créant un compte, en vous authentifiant via Discord, en générant des clés d'accès, en téléchargeant l'APK ou en vous connectant à nos serveurs, vous acceptez ces conditions, notre politique de confidentialité et notre politique de cookies.</p>" },
          { id: "eligibility", title: "3. Éligibilité et politique d'âge", heading: "Éligibilité et politique d'âge", html: "<p>Vous devez avoir au moins 13 ans pour utiliser le service. Les mineurs doivent avoir l'accord d'un parent ou tuteur légal.</p>" },
          { id: "service-description", title: "4. Description du service", heading: "Description du service", html: "<p>FreeFireServer fournit un environnement de serveur de jeu multijoueur indépendant 100% gratuit. Aucun diamant ni objet payant n'est vendu.</p>" },
          { id: "accounts-security", title: "5. Comptes et sécurité", heading: "Comptes et sécurité de l'authentification", html: "<p>Vous êtes responsable de la confidentialité de vos identifiants. L'inscription automatisée par bot et le partage de comptes sont strictement interdits.</p>" },
          { id: "access-keys", title: "6. Clés d'accès et vérification", heading: "Clés d'accès et système de vérification", html: "<p>L'accès au serveur de jeu nécessite une clé d'accès valide générée sur le portail de clés. Contourner ou manipuler la vérification viole ces conditions.</p>" },
          { id: "downloads-software", title: "7. Téléchargement client et logiciel", heading: "Téléchargement client et logiciel", html: "<p>Par sécurité, téléchargez les fichiers APK/XAPK client exclusivement depuis nos portails officiels.</p>" },
          { id: "fair-play", title: "8. Fair-play et code de conduite", heading: "Fair-play et code de conduite", html: "<p>Respectez tous les joueurs, évitez les insultes ou le harcèlement et maintenez l'esprit du fair-play.</p>" },
          { id: "prohibited-activities", title: "9. Activités interdites", heading: "Activités strictement interdites", html: "<p>L'utilisation d'aimbots, de speedhacks ou d'autres cheats, les attaques DDoS, la manipulation de paquets ou l'usurpation d'identité entraîneront un bannissement permanent immédiat.</p>" },
          { id: "intellectual-property", title: "10. Propriété intellectuelle", heading: "Propriété intellectuelle et clause de non-affiliation", html: "<p>FreeFireServer est un projet indépendant à but non lucratif sans aucune affiliation avec Garena International ou Sea Limited. « Free Fire » et « Garena » sont des marques déposées de Garena International.</p>" },
          { id: "service-availability", title: "11. Disponibilité et maintenance", heading: "Disponibilité du service et maintenance", html: "<p>En tant que serveur communautaire expérimental, nous ne pouvons garantir une continuité de service sans interruption.</p>" },
          { id: "suspension-termination", title: "12. Suspension et résiliation", heading: "Suspension du compte et résiliation", html: "<p>Les violations des conditions ou les attaques contre le serveur peuvent entraîner la suspension du compte et le blocage IP sans préavis.</p>" },
          { id: "disclaimer-warranties", title: "13. Exclusion de garanties", heading: "Exclusion de garanties", html: "<p>Le service est fourni « tel quel », sans garantie expresse ou implicite d'aucune sorte.</p>" },
          { id: "limitation-liability", title: "14. Limitation de responsabilité", heading: "Limitation de responsabilité", html: "<p>Le service étant entièrement gratuit, la responsabilité totale de l'exploitant est limitée à $0,00.</p>" },
          { id: "indemnification", title: "15. Indemnisation", heading: "Indemnisation et décharge", html: "<p>Vous acceptez de défendre et d'indemniser l'exploitant contre toute réclamation résultant de vos violations des présentes conditions.</p>" },
          { id: "governing-law", title: "16. Droit applicable et résolution des litiges", heading: "Droit applicable et résolution des litiges", html: "<p>Ces conditions sont régies par les principes généraux du droit des contrats international. En cas de litige, une résolution amiable via Discord ou e-mail est d'abord tentée.</p>" },
          { id: "changes-to-terms", title: "17. Modifications des conditions", heading: "Modifications des conditions", html: "<p>Nous nous réservons le droit de mettre à jour ces conditions à tout moment. Continuer à utiliser le service après modification vaut acceptation.</p>" },
          { id: "contact-information", title: "18. Coordonnées", heading: "Coordonnées et support", html: "<p>Pour toute question, contactez notre Discord officiel ou envoyez un e-mail à <code>support@11-eleven.xyz</code>.</p>" }
        ]
      },
      privacy: {
        title: "Politique de confidentialité",
        subtitle: "Découvrez comment FreeFireServer traite, protège et stocke vos informations selon des principes stricts de minimisation des données.",
        summaryTitle: "Résumé de confidentialité",
        summaryText: "FreeFireServer applique une minimisation stricte des données, ne collectant que les identifiants techniques minimaux pour l'inscription, le routage des connexions de jeu et la protection anti-bot. Nous ne vendons pas de données, ne créons pas de profils publicitaires et ne collectons aucune information de paiement.",
        sections: [
          { id: "introduction", title: "1. Introduction et philosophie de confidentialité", heading: "Introduction et philosophie de confidentialité", html: "<p>FreeFireServer (PROJECT EUXISS) considère la confidentialité comme un droit fondamental et ne traite que les données minimales nécessaires au jeu multijoueur et à la sécurité.</p>" },
          { id: "information-collected", title: "2. Informations collectées", heading: "Types d'informations collectées", html: "<p>Seuls le nom d'utilisateur, le mot de passe chiffré, l'ID Discord et les informations techniques telles que l'adresse IP et les journaux de connexion sont collectés. Aucune information sensible comme les numéros de carte de crédit n'est collectée.</p>" },
          { id: "collection-methods", title: "3. Méthodes de collecte", heading: "Méthodes de collecte des données", html: "<p>Les données sont collectées par saisie directe de l'utilisateur, liaison Discord OAuth2 et communication technique automatique entre le client de jeu et le serveur.</p>" },
          { id: "purpose-of-processing", title: "4. Finalités et bases légales", heading: "Finalités du traitement et bases légales", html: "<p>Les données sont utilisées uniquement pour le matchmaking, l'authentification des comptes, la protection anti-triche et la défense contre les attaques de serveur.</p>" },
          { id: "security-measures", title: "5. Sécurité et chiffrement", heading: "Mesures de sécurité et chiffrement", html: "<p>Toutes les communications sont chiffrées avec TLS 1.2/1.3 ; les mots de passe sont protégés par de puissants algorithmes de hachage (Bcrypt/Argon2).</p>" },
          { id: "data-retention", title: "6. Conservation et suppression des données", heading: "Durées de conservation et suppression", html: "<p>Les jetons temporaires sont supprimés après 10 à 15 minutes, les clés d'accès après 24 heures et les journaux serveur après 14 à 30 jours. Les demandes de suppression de compte sont traitées rapidement.</p>" },
          { id: "cookies-storage", title: "7. Cookies et stockage local", heading: "Cookies et stockage local", html: "<p>Utilisés uniquement pour maintenir la session de connexion et sauvegarder les préférences de thème ; aucun cookie de suivi publicitaire.</p>" },
          { id: "third-party-services", title: "8. Services tiers", heading: "Services tiers et partenaires", html: "<p>Cloudflare est utilisé pour la protection de l'infrastructure, Discord Inc. pour l'authentification de connexion. Les données personnelles ne sont pas vendues.</p>" },
          { id: "international-transfers", title: "9. Transferts internationaux de données", heading: "Transferts internationaux de données", html: "<p>Pour offrir des connexions à faible latence aux joueurs du monde entier, les communications sont traitées sur des serveurs mondiaux.</p>" },
          { id: "children-privacy", title: "10. Confidentialité des enfants", heading: "Protection de la vie privée des enfants", html: "<p>Nous ne collectons pas intentionnellement de données personnelles d'enfants de moins de 13 ans et les supprimons immédiatement si découvertes.</p>" },
          { id: "user-rights", title: "11. Droits des utilisateurs et demandes de suppression", heading: "Vos droits et demandes de suppression de données", html: "<p>Vous pouvez à tout moment demander une copie de vos données ou la suppression complète de votre compte à <code>privacy@11-eleven.xyz</code>.</p>" },
          { id: "policy-changes", title: "12. Modifications de la politique", heading: "Modifications de la politique de confidentialité", html: "<p>En cas de modification, la date de mise à jour en haut de la page sera modifiée et la communauté informée.</p>" },
          { id: "contact-privacy", title: "13. Contact confidentialité", heading: "Délégué à la protection des données", html: "<p>Pour toute question de confidentialité : <code>privacy@11-eleven.xyz</code></p>" }
        ]
      },
      cookies: {
        title: "Politique des cookies et du stockage",
        subtitle: "Déclaration complète sur la manière dont FreeFireServer utilise les cookies et les technologies de stockage local pour la protection des sessions et les préférences des utilisateurs.",
        summaryTitle: "Pratiques en matière de cookies",
        summaryText: "FreeFireServer utilise uniquement les cookies et le stockage local du navigateur nécessaires à l'authentification, à la vérification de sécurité et à la sauvegarde des préférences d'apparence. Aucun outil de suivi publicitaire ni cookie de collecte de données commerciales.",
        sections: [
          { id: "what-are-cookies", title: "1. Que sont les cookies et le stockage ?", heading: "Cookies et technologies de stockage web", html: "<p>Les cookies sont de petits fichiers de données stockés sur votre appareil pour permettre aux sites web de fonctionner de manière sécurisée et efficace et de mémoriser vos préférences.</p>" },
          { id: "how-we-use-cookies", title: "2. Comment nous utilisons les technologies de stockage", heading: "Utilisation des technologies de stockage par FreeFireServer", html: "<p>Utilisés uniquement pour maintenir l'état de connexion, se protéger contre le CSRF et les accès non autorisés, et sauvegarder les paramètres du mode sombre.</p>" },
          { id: "cookie-inventory", title: "3. Liste des cookies actifs", heading: "Inventaire des cookies actifs", html: "<p>Jeton de session (<code>token</code>), paramètres de consentement (<code>site_cookie_consent</code>), préférences d'apparence (<code>site_prefs</code>) et jeton de sécurité Cloudflare (<code>__cf_bm</code>).</p>" },
          { id: "cookie-categories", title: "4. Catégories de cookies", heading: "Types et catégories de cookies", html: "<p>Uniquement des cookies nécessaires (toujours actifs), des cookies fonctionnels (sauvegarde des paramètres) et des cookies de sécurité ; zéro cookie publicitaire.</p>" },
          { id: "managing-preferences", title: "5. Gestion des préférences", heading: "Gérer vos préférences de cookies", html: "<p>Les paramètres de cookies peuvent être modifiés à tout moment via le lien « Choix de confidentialité » dans le pied de page.</p>" },
          { id: "browser-controls", title: "6. Contrôles du navigateur", heading: "Contrôler les cookies via les paramètres du navigateur", html: "<p>Les cookies peuvent être supprimés ou bloqués via les paramètres de Chrome, Firefox, Safari, etc.</p>" },
          { id: "third-party-cookies", title: "7. Technologies tierces", heading: "Cookies et technologies tiers", html: "<p>Peut inclure des cookies de sécurité Cloudflare et des cookies d'authentification Discord.</p>" },
          { id: "retention-duration", title: "8. Durée de conservation et expiration", heading: "Durée de conservation et d'expiration des cookies", html: "<p>Les cookies de session sont supprimés à la fermeture du navigateur ; les cookies de préférences sont conservés jusqu'à 180 jours.</p>" },
          { id: "changes-to-policy", title: "9. Modifications de la politique", heading: "Modifications de cette politique", html: "<p>Cette politique de cookies peut être révisée en cas de changements techniques ou d'exigences légales.</p>" },
          { id: "contact-us", title: "10. Contact", heading: "Coordonnées", html: "<p>Questions sur les cookies : <code>privacy@11-eleven.xyz</code></p>" }
        ]
      }
    },

    /* =========================== Русский (RU) =========================== */
    ru: {
      terms: {
        title: "Условия использования",
        subtitle: "Официальные условия, регулирующие учётные записи игроков, клиентское ПО, стандарты честной игры и использование серверов FreeFireServer.",
        summaryTitle: "Краткое изложение условий",
        summaryText: "FreeFireServer (EUXISS) — бесплатный некоммерческий эмулятор приватного сервера, созданный для исследований, сетевых экспериментов и игры сообщества. Используя наши порталы, загружая клиент или генерируя ключи, вы соглашаетесь с правилами честной игры, обязуетесь не читерить и подтверждаете, что проект независим от Garena.",
        sections: [
          { id: "introduction", title: "1. Введение и обзор", heading: "Введение и обзор", html: "<p>Добро пожаловать в <strong>FreeFireServer</strong> (работающий под брендом PROJECT EUXISS). Настоящие условия применяются ко всем веб-сайтам, конечным точкам аутентификации, системам ключей доступа, репозиториям загрузки клиентов и инфраструктуре игровых серверов (совместно именуемым «Сервисами»).</p>" },
          { id: "acceptance", title: "2. Принятие условий", heading: "Принятие условий", html: "<p>Создавая аккаунт, выполняя аутентификацию Discord, генерируя ключи доступа, загружая APK или подключаясь к нашим серверам, вы соглашаетесь с настоящими условиями, Политикой конфиденциальности и Политикой cookie.</p>" },
          { id: "eligibility", title: "3. Требования и возрастная политика", heading: "Требования и возрастная политика", html: "<p>Для использования сервиса необходимо быть не моложе 13 лет. Несовершеннолетним требуется согласие родителя или законного опекуна.</p>" },
          { id: "service-description", title: "4. Описание сервиса", heading: "Описание сервиса", html: "<p>FreeFireServer предоставляет 100% бесплатную независимую среду многопользовательского игрового сервера. Алмазы и платные предметы не продаются.</p>" },
          { id: "accounts-security", title: "5. Аккаунты и безопасность", heading: "Аккаунты и безопасность аутентификации", html: "<p>Вы несёте ответственность за конфиденциальность своих учётных данных. Автоматическая регистрация ботами и совместное использование аккаунтов строго запрещены.</p>" },
          { id: "access-keys", title: "6. Ключи доступа и верификация", heading: "Ключи доступа и система верификации", html: "<p>Для доступа к игровому серверу требуется действительный ключ доступа, сгенерированный на портале ключей. Обход или подделка системы верификации нарушает настоящие условия.</p>" },
          { id: "downloads-software", title: "7. Загрузка клиента и ПО", heading: "Загрузка клиента и программного обеспечения", html: "<p>В целях безопасности загружайте клиентские APK/XAPK файлы исключительно с наших официальных порталов.</p>" },
          { id: "fair-play", title: "8. Честная игра и кодекс поведения", heading: "Честная игра и кодекс поведения", html: "<p>Уважайте всех игроков, избегайте оскорблений и домогательств, соблюдайте дух честной игры.</p>" },
          { id: "prohibited-activities", title: "9. Запрещённые действия", heading: "Строго запрещённые действия", html: "<p>Использование аимботов, спидхаков и других читов, DDoS-атаки, подмена пакетов или выдача себя за другого игрока приведут к немедленной постоянной блокировке.</p>" },
          { id: "intellectual-property", title: "10. Интеллектуальная собственность", heading: "Интеллектуальная собственность и отказ от аффилиации", html: "<p>FreeFireServer — независимый некоммерческий проект, не аффилированный с Garena International или Sea Limited. «Free Fire» и «Garena» — зарегистрированные товарные знаки Garena International.</p>" },
          { id: "service-availability", title: "11. Доступность и обслуживание", heading: "Доступность сервиса и техническое обслуживание", html: "<p>Как экспериментальный общественный сервер мы не гарантируем непрерывный режим работы без перерывов.</p>" },
          { id: "suspension-termination", title: "12. Блокировка и прекращение", heading: "Блокировка аккаунта и прекращение использования", html: "<p>Нарушения условий или атаки на сервер могут повлечь блокировку аккаунта и IP без предупреждения.</p>" },
          { id: "disclaimer-warranties", title: "13. Отказ от гарантий", heading: "Отказ от гарантий", html: "<p>Сервис предоставляется «как есть» без каких-либо явных или подразумеваемых гарантий.</p>" },
          { id: "limitation-liability", title: "14. Ограничение ответственности", heading: "Ограничение ответственности", html: "<p>Поскольку сервис полностью бесплатен, общая ответственность оператора за убытки ограничена $0,00.</p>" },
          { id: "indemnification", title: "15. Возмещение ущерба", heading: "Возмещение ущерба и освобождение от ответственности", html: "<p>Вы соглашаетесь защищать оператора и возмещать ему ущерб от претензий, возникших вследствие ваших нарушений настоящих условий.</p>" },
          { id: "governing-law", title: "16. Применимое право и разрешение споров", heading: "Применимое право и разрешение споров", html: "<p>Настоящие условия регулируются общими принципами международного договорного права. При возникновении споров сначала предпринимается попытка их дружественного урегулирования через Discord или электронную почту.</p>" },
          { id: "changes-to-terms", title: "17. Изменения условий", heading: "Изменения условий использования", html: "<p>Мы оставляем за собой право обновлять настоящие условия в любое время. Продолжение использования сервиса после изменений означает согласие с ними.</p>" },
          { id: "contact-information", title: "18. Контактная информация", heading: "Контактная информация и поддержка", html: "<p>По вопросам обращайтесь на наш официальный Discord или по электронной почте <code>support@11-eleven.xyz</code>.</p>" }
        ]
      },
      privacy: {
        title: "Политика конфиденциальности",
        subtitle: "Узнайте, как FreeFireServer обрабатывает, защищает и хранит вашу информацию согласно строгим принципам минимизации данных.",
        summaryTitle: "Краткое изложение политики конфиденциальности",
        summaryText: "FreeFireServer строго соблюдает принцип минимизации данных, собирая только минимально необходимые технические идентификаторы для регистрации аккаунта, маршрутизации игровых соединений и защиты от ботов. Мы не продаём данные, не создаём рекламных профилей и не собираем платёжные данные.",
        sections: [
          { id: "introduction", title: "1. Введение и философия конфиденциальности", heading: "Введение и философия конфиденциальности", html: "<p>FreeFireServer (PROJECT EUXISS) считает конфиденциальность фундаментальным правом и обрабатывает только минимально необходимые для многопользовательской игры и безопасности данные.</p>" },
          { id: "information-collected", title: "2. Собираемая информация", heading: "Типы собираемой информации", html: "<p>Собираются только имя пользователя, зашифрованный пароль, Discord ID и технические данные — IP-адрес и журналы подключений. Чувствительные данные, такие как номера кредитных карт, не собираются.</p>" },
          { id: "collection-methods", title: "3. Методы сбора данных", heading: "Методы сбора данных", html: "<p>Данные собираются посредством прямого ввода пользователем, связи Discord OAuth2 и автоматического технического обмена между игровым клиентом и сервером.</p>" },
          { id: "purpose-of-processing", title: "4. Цели обработки и правовые основания", heading: "Цели обработки и правовые основания", html: "<p>Данные используются исключительно для матчмейкинга, аутентификации аккаунтов, защиты от читерства и от атак на сервер.</p>" },
          { id: "security-measures", title: "5. Безопасность и шифрование", heading: "Меры безопасности и шифрование", html: "<p>Все коммуникации шифруются по TLS 1.2/1.3; пароли защищены надёжными алгоритмами хеширования (Bcrypt/Argon2).</p>" },
          { id: "data-retention", title: "6. Хранение и удаление данных", heading: "Сроки хранения и удаление данных", html: "<p>Временные токены удаляются через 10–15 минут, ключи доступа — через 24 часа, журналы сервера — через 14–30 дней. Запросы на удаление аккаунта обрабатываются оперативно.</p>" },
          { id: "cookies-storage", title: "7. Cookie и локальное хранилище", heading: "Cookie и локальное хранилище", html: "<p>Используются только для поддержания сессии входа и сохранения настроек темы; рекламные отслеживающие cookie не применяются.</p>" },
          { id: "third-party-services", title: "8. Сторонние сервисы", heading: "Сторонние сервисы и партнёры", html: "<p>Cloudflare используется для защиты инфраструктуры, Discord Inc. — для аутентификации при входе. Персональные данные не продаются.</p>" },
          { id: "international-transfers", title: "9. Международная передача данных", heading: "Международная передача данных", html: "<p>Для обеспечения низкой задержки соединений игроков по всему миру коммуникации обрабатываются на глобальных серверах.</p>" },
          { id: "children-privacy", title: "10. Конфиденциальность детей", heading: "Защита персональных данных детей", html: "<p>Мы намеренно не собираем персональные данные детей до 13 лет и немедленно удаляем их при обнаружении.</p>" },
          { id: "user-rights", title: "11. Права пользователей и запросы на удаление", heading: "Ваши права и запросы на удаление данных", html: "<p>Вы можете в любое время запросить копию своих данных или полное удаление аккаунта по адресу <code>privacy@11-eleven.xyz</code>.</p>" },
          { id: "policy-changes", title: "12. Изменения политики", heading: "Изменения политики конфиденциальности", html: "<p>При изменении политики дата обновления в верхней части страницы будет изменена, и сообщество получит уведомление.</p>" },
          { id: "contact-privacy", title: "13. Контакт по вопросам конфиденциальности", heading: "Контактное лицо по вопросам конфиденциальности", html: "<p>Запросы по вопросам конфиденциальности направляйте на: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      },
      cookies: {
        title: "Политика использования cookie и хранилища",
        subtitle: "Полное описание того, как FreeFireServer использует cookie и технологии локального хранилища для защиты сессий и пользовательских настроек.",
        summaryTitle: "Ключевые аспекты использования cookie",
        summaryText: "FreeFireServer использует только cookie и локальное хранилище браузера, необходимые для аутентификации при входе, проверки безопасности и сохранения настроек внешнего вида. Рекламные трекеры и коммерческие инструменты сбора данных не применяются.",
        sections: [
          { id: "what-are-cookies", title: "1. Что такое cookie и хранилище?", heading: "Cookie и технологии веб-хранилища", html: "<p>Cookie — это небольшие файлы данных, хранящиеся на вашем устройстве, позволяющие сайтам работать безопасно и эффективно и запоминать ваши настройки.</p>" },
          { id: "how-we-use-cookies", title: "2. Как мы используем технологии хранилища", heading: "Использование технологий хранилища в FreeFireServer", html: "<p>Используются только для поддержания состояния входа, защиты от CSRF и несанкционированного доступа, а также для сохранения настройки тёмного режима.</p>" },
          { id: "cookie-inventory", title: "3. Список активных cookie", heading: "Перечень текущих активных cookie", html: "<p>Токен сессии (<code>token</code>), настройки согласия (<code>site_cookie_consent</code>), настройки внешнего вида (<code>site_prefs</code>) и токен безопасности Cloudflare (<code>__cf_bm</code>).</p>" },
          { id: "cookie-categories", title: "4. Категории cookie", heading: "Типы и категории cookie", html: "<p>Только необходимые cookie (всегда активны), функциональные cookie (сохранение настроек) и cookie безопасности; рекламных cookie — ноль.</p>" },
          { id: "managing-preferences", title: "5. Управление настройками", heading: "Управление настройками cookie", html: "<p>Настройки cookie можно изменить в любое время по ссылке «Настройки приватности» в подвале страницы.</p>" },
          { id: "browser-controls", title: "6. Управление через браузер", heading: "Управление cookie через настройки браузера", html: "<p>Cookie можно удалить или заблокировать через настройки Chrome, Firefox, Safari и других браузеров.</p>" },
          { id: "third-party-cookies", title: "7. Технологии третьих сторон", heading: "Cookie и технологии третьих сторон", html: "<p>Могут включать защитные cookie Cloudflare и аутентификационные cookie Discord.</p>" },
          { id: "retention-duration", title: "8. Срок хранения и истечение", heading: "Срок хранения и истечения срока действия cookie", html: "<p>Сессионные cookie удаляются при закрытии браузера; cookie настроек хранятся до 180 дней.</p>" },
          { id: "changes-to-policy", title: "9. Изменения политики", heading: "Изменения настоящей политики", html: "<p>Данная Политика cookie может пересматриваться при изменении технических требований или законодательства.</p>" },
          { id: "contact-us", title: "10. Контакт", heading: "Контактная информация", html: "<p>Вопросы о cookie направляйте на: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      }
    },

    /* =========================== Español (ES) =========================== */
    es: {
      terms: {
        title: "Términos de servicio",
        subtitle: "Términos oficiales que rigen las cuentas de jugadores, el software cliente, los estándares de juego limpio y el uso del servidor en FreeFireServer.",
        summaryTitle: "Resumen en lenguaje sencillo",
        summaryText: "FreeFireServer (EUXISS) es un emulador de servidor privado gratuito y no comercial creado para investigación, experimentos de red y juego en comunidad. Al usar nuestros portales, descargar el cliente o generar claves, aceptas las reglas de juego limpio, te comprometes a no hacer trampa y reconoces que este proyecto es independiente de Garena.",
        sections: [
          { id: "introduction", title: "1. Introducción y descripción general", heading: "Introducción y descripción general", html: "<p>Bienvenido a <strong>FreeFireServer</strong> (operado bajo la marca PROJECT EUXISS). Estos términos se aplican a todos los sitios web, endpoints de autenticación, sistemas de claves de acceso, repositorios de descarga de clientes e infraestructura de servidores de juego (colectivamente, los «Servicios»).</p>" },
          { id: "acceptance", title: "2. Aceptación de los términos", heading: "Aceptación de los términos", html: "<p>Al crear una cuenta, autenticarte via Discord, generar claves de acceso, descargar el APK o conectarte a nuestros servidores, aceptas estos términos, nuestra Política de privacidad y nuestra Política de cookies.</p>" },
          { id: "eligibility", title: "3. Elegibilidad y política de edad", heading: "Elegibilidad y política de edad", html: "<p>Debes tener al menos 13 años para utilizar el servicio. Los menores de edad deben contar con el consentimiento de un padre o tutor legal.</p>" },
          { id: "service-description", title: "4. Descripción del servicio", heading: "Descripción del servicio", html: "<p>FreeFireServer ofrece un entorno de servidor de juego multijugador independiente 100% gratuito. No se venden diamantes ni artículos de pago.</p>" },
          { id: "accounts-security", title: "5. Cuentas y seguridad", heading: "Cuentas y seguridad de la autenticación", html: "<p>Eres responsable de mantener la confidencialidad de tus credenciales. El registro automatizado mediante bots y el uso compartido de cuentas están estrictamente prohibidos.</p>" },
          { id: "access-keys", title: "6. Claves de acceso y verificación", heading: "Claves de acceso y sistema de verificación", html: "<p>El acceso al servidor de juego requiere una clave de acceso válida generada en el portal de claves. Eludir o manipular la verificación infringe estos términos.</p>" },
          { id: "downloads-software", title: "7. Descarga del cliente y software", heading: "Descarga del cliente y software", html: "<p>Por seguridad, descarga los archivos APK/XAPK del cliente exclusivamente desde nuestros portales oficiales.</p>" },
          { id: "fair-play", title: "8. Juego limpio y código de conducta", heading: "Juego limpio y código de conducta", html: "<p>Respeta a todos los jugadores, evita insultos o acoso y mantén el espíritu de juego limpio.</p>" },
          { id: "prohibited-activities", title: "9. Actividades prohibidas", heading: "Actividades estrictamente prohibidas", html: "<p>El uso de aimbots, speedhacks u otros cheats, los ataques DDoS, la manipulación de paquetes o la suplantación de identidad conllevan un baneo permanente inmediato.</p>" },
          { id: "intellectual-property", title: "10. Propiedad intelectual", heading: "Propiedad intelectual y aviso de no afiliación", html: "<p>FreeFireServer es un proyecto independiente sin ánimo de lucro sin ninguna afiliación con Garena International o Sea Limited. «Free Fire» y «Garena» son marcas registradas de Garena International.</p>" },
          { id: "service-availability", title: "11. Disponibilidad y mantenimiento", heading: "Disponibilidad del servicio y mantenimiento", html: "<p>Como servidor comunitario experimental, no podemos garantizar un servicio continuo sin interrupciones.</p>" },
          { id: "suspension-termination", title: "12. Suspensión y terminación", heading: "Suspensión de cuenta y terminación", html: "<p>Las infracciones de los términos o los ataques al servidor pueden dar lugar a la suspensión de la cuenta y al bloqueo de IP sin previo aviso.</p>" },
          { id: "disclaimer-warranties", title: "13. Exclusión de garantías", heading: "Exclusión de garantías", html: "<p>El servicio se proporciona «tal cual» sin garantías expresas o implícitas de ningún tipo.</p>" },
          { id: "limitation-liability", title: "14. Limitación de responsabilidad", heading: "Limitación de responsabilidad", html: "<p>Dado que el servicio es completamente gratuito, la responsabilidad total del operador por daños se limita a $0,00.</p>" },
          { id: "indemnification", title: "15. Indemnización", heading: "Indemnización y exención", html: "<p>Aceptas defender e indemnizar al operador frente a reclamaciones derivadas de tus infracciones de estos términos.</p>" },
          { id: "governing-law", title: "16. Legislación aplicable y resolución de conflictos", heading: "Legislación aplicable y resolución de conflictos", html: "<p>Estos términos se rigen por los principios generales del derecho contractual internacional. En caso de conflicto, se intentará primero una resolución amistosa a través de Discord o correo electrónico.</p>" },
          { id: "changes-to-terms", title: "17. Cambios en los términos", heading: "Cambios en los términos", html: "<p>Nos reservamos el derecho de actualizar estos términos en cualquier momento. El uso continuado del servicio tras los cambios implica aceptación.</p>" },
          { id: "contact-information", title: "18. Información de contacto", heading: "Información de contacto y soporte", html: "<p>Para cualquier consulta, contacta con nuestro Discord oficial o envía un correo a <code>support@11-eleven.xyz</code>.</p>" }
        ]
      },
      privacy: {
        title: "Política de privacidad",
        subtitle: "Descubre cómo FreeFireServer trata, protege y almacena tu información siguiendo estrictos principios de minimización de datos.",
        summaryTitle: "Resumen de privacidad",
        summaryText: "FreeFireServer practica una estricta minimización de datos, recopilando únicamente los identificadores técnicos mínimos para el registro de cuentas, el enrutamiento de conexiones de juego y la protección contra bots. No vendemos datos, no creamos perfiles publicitarios ni recopilamos información de pago.",
        sections: [
          { id: "introduction", title: "1. Introducción y filosofía de privacidad", heading: "Introducción y filosofía de privacidad", html: "<p>FreeFireServer (PROJECT EUXISS) considera la privacidad un derecho fundamental y solo procesa los datos mínimos necesarios para el juego multijugador y la seguridad.</p>" },
          { id: "information-collected", title: "2. Información recopilada", heading: "Tipos de información recopilada", html: "<p>Solo se recopilan el nombre de usuario, la contraseña cifrada, el ID de Discord y datos técnicos como la dirección IP y los registros de conexión. No se recopila información sensible como números de tarjeta de crédito.</p>" },
          { id: "collection-methods", title: "3. Métodos de recopilación", heading: "Métodos de recopilación de datos", html: "<p>Los datos se recopilan mediante entrada directa del usuario, vinculación Discord OAuth2 y comunicación técnica automática entre el cliente del juego y el servidor.</p>" },
          { id: "purpose-of-processing", title: "4. Finalidades y bases legales", heading: "Finalidades del tratamiento y bases legales", html: "<p>Los datos se utilizan exclusivamente para el matchmaking, la autenticación de cuentas, la protección antitrampa y la defensa contra ataques al servidor.</p>" },
          { id: "security-measures", title: "5. Seguridad y cifrado", heading: "Medidas de seguridad y cifrado", html: "<p>Todas las comunicaciones están cifradas con TLS 1.2/1.3; las contraseñas están protegidas con potentes algoritmos de hash (Bcrypt/Argon2).</p>" },
          { id: "data-retention", title: "6. Conservación y eliminación de datos", heading: "Plazos de conservación y eliminación de datos", html: "<p>Los tokens temporales se eliminan tras 10-15 minutos, las claves de acceso tras 24 horas y los registros del servidor tras 14-30 días. Las solicitudes de eliminación de cuenta se tramitan con prontitud.</p>" },
          { id: "cookies-storage", title: "7. Cookies y almacenamiento local", heading: "Cookies y almacenamiento local", html: "<p>Se utilizan únicamente para mantener la sesión de inicio de sesión y guardar las preferencias de tema; no se usan cookies de seguimiento publicitario.</p>" },
          { id: "third-party-services", title: "8. Servicios de terceros", heading: "Servicios de terceros y socios", html: "<p>Se utiliza Cloudflare para la protección de la infraestructura y Discord Inc. para la autenticación. Los datos personales no se venden.</p>" },
          { id: "international-transfers", title: "9. Transferencias internacionales de datos", heading: "Transferencias internacionales de datos", html: "<p>Para proporcionar conexiones de baja latencia a jugadores de todo el mundo, las comunicaciones se procesan en servidores globales.</p>" },
          { id: "children-privacy", title: "10. Privacidad de menores", heading: "Protección de la privacidad de menores", html: "<p>No recopilamos intencionalmente datos personales de menores de 13 años y los eliminamos de inmediato si los descubrimos.</p>" },
          { id: "user-rights", title: "11. Derechos del usuario y solicitudes de eliminación", heading: "Tus derechos y solicitudes de eliminación de datos", html: "<p>Puedes solicitar en cualquier momento una copia de tus datos o la eliminación completa de tu cuenta en <code>privacy@11-eleven.xyz</code>.</p>" },
          { id: "policy-changes", title: "12. Cambios en la política", heading: "Cambios en la política de privacidad", html: "<p>Si la política cambia, se modificará la fecha de actualización en la parte superior de la página y se informará a la comunidad.</p>" },
          { id: "contact-privacy", title: "13. Contacto de privacidad", heading: "Delegado de protección de datos", html: "<p>Consultas sobre privacidad: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      },
      cookies: {
        title: "Política de cookies y almacenamiento",
        subtitle: "Declaración completa sobre cómo FreeFireServer utiliza cookies y tecnologías de almacenamiento local para la protección de sesiones y las preferencias de usuario.",
        summaryTitle: "Prácticas de cookies en resumen",
        summaryText: "FreeFireServer utiliza únicamente las cookies y el almacenamiento local del navegador necesarios para la autenticación, la verificación de seguridad y el guardado de preferencias de apariencia. No se utilizan herramientas de seguimiento publicitario ni cookies de recopilación de datos comerciales.",
        sections: [
          { id: "what-are-cookies", title: "1. ¿Qué son las cookies y el almacenamiento?", heading: "Cookies y tecnologías de almacenamiento web", html: "<p>Las cookies son pequeños archivos de datos almacenados en tu dispositivo para que los sitios web funcionen de forma segura y eficiente y recuerden tus preferencias.</p>" },
          { id: "how-we-use-cookies", title: "2. Cómo usamos las tecnologías de almacenamiento", heading: "Uso de tecnologías de almacenamiento por FreeFireServer", html: "<p>Se utilizan únicamente para mantener el estado de inicio de sesión, proteger contra CSRF y accesos no autorizados, y guardar la configuración del modo oscuro.</p>" },
          { id: "cookie-inventory", title: "3. Lista de cookies activas", heading: "Inventario de cookies activas", html: "<p>Token de sesión (<code>token</code>), configuración de consentimiento (<code>site_cookie_consent</code>), preferencias de apariencia (<code>site_prefs</code>) y token de seguridad de Cloudflare (<code>__cf_bm</code>).</p>" },
          { id: "cookie-categories", title: "4. Categorías de cookies", heading: "Tipos y categorías de cookies", html: "<p>Solo cookies necesarias (siempre activas), cookies funcionales (guardado de configuración) y cookies de seguridad; cero cookies publicitarias.</p>" },
          { id: "managing-preferences", title: "5. Gestión de preferencias", heading: "Gestiona tus preferencias de cookies", html: "<p>La configuración de cookies puede modificarse en cualquier momento a través del enlace «Preferencias de privacidad» en el pie de página.</p>" },
          { id: "browser-controls", title: "6. Controles del navegador", heading: "Controlar las cookies mediante la configuración del navegador", html: "<p>Las cookies pueden eliminarse o bloquearse a través de la configuración de Chrome, Firefox, Safari, etc.</p>" },
          { id: "third-party-cookies", title: "7. Tecnologías de terceros", heading: "Cookies y tecnologías de terceros", html: "<p>Puede incluir cookies de seguridad de Cloudflare y cookies de autenticación de Discord.</p>" },
          { id: "retention-duration", title: "8. Duración de conservación y vencimiento", heading: "Duración de conservación y vencimiento de cookies", html: "<p>Las cookies de sesión se eliminan al cerrar el navegador; las cookies de preferencias se conservan hasta 180 días.</p>" },
          { id: "changes-to-policy", title: "9. Cambios en la política", heading: "Cambios en esta política", html: "<p>Esta política de cookies puede revisarse ante cambios técnicos o requisitos legales.</p>" },
          { id: "contact-us", title: "10. Contacto", heading: "Información de contacto", html: "<p>Consultas sobre cookies: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      }
    },

    /* =========================== Português BR (PT-BR) =========================== */
    "pt-br": {
      terms: {
        title: "Termos de Serviço",
        subtitle: "Termos oficiais que regem contas de jogadores, software cliente, padrões de jogo justo e uso do servidor no FreeFireServer.",
        summaryTitle: "Resumo em linguagem simples",
        summaryText: "FreeFireServer (EUXISS) é um emulador de servidor privado gratuito e não comercial criado para pesquisa, experimentos de rede e jogo em comunidade. Ao usar nossos portais, baixar o cliente ou gerar chaves, você concorda com as regras de jogo justo, compromete-se a não trapacear e reconhece que este projeto é independente da Garena.",
        sections: [
          { id: "introduction", title: "1. Introdução e Visão Geral", heading: "Introdução e Visão Geral", html: "<p>Bem-vindo ao <strong>FreeFireServer</strong> (operado sob a marca PROJECT EUXISS). Estes termos se aplicam a todos os sites, endpoints de autenticação, sistemas de chaves de acesso, repositórios de download de clientes e infraestrutura de servidores de jogos (coletivamente, os «Serviços»).</p>" },
          { id: "acceptance", title: "2. Aceitação dos Termos", heading: "Aceitação dos Termos", html: "<p>Ao criar uma conta, autenticar-se pelo Discord, gerar chaves de acesso, baixar o APK ou conectar-se aos nossos servidores, você aceita estes termos, nossa Política de Privacidade e nossa Política de Cookies.</p>" },
          { id: "eligibility", title: "3. Elegibilidade e Política de Idade", heading: "Elegibilidade e Política de Idade", html: "<p>Você deve ter pelo menos 13 anos para usar o serviço. Menores de idade precisam do consentimento de um pai ou responsável legal.</p>" },
          { id: "service-description", title: "4. Descrição do Serviço", heading: "Descrição do Serviço", html: "<p>O FreeFireServer oferece um ambiente de servidor de jogo multiplayer independente 100% gratuito. Não são vendidos diamantes ou itens pagos.</p>" },
          { id: "accounts-security", title: "5. Contas e Segurança", heading: "Contas e Segurança da Autenticação", html: "<p>Você é responsável pela confidencialidade das suas credenciais. O registro automatizado por bots e o compartilhamento de contas são estritamente proibidos.</p>" },
          { id: "access-keys", title: "6. Chaves de Acesso e Verificação", heading: "Chaves de Acesso e Sistema de Verificação", html: "<p>O acesso ao servidor de jogo requer uma chave de acesso válida gerada no portal de chaves. Contornar ou manipular a verificação viola estes termos.</p>" },
          { id: "downloads-software", title: "7. Download do Cliente e Software", heading: "Download do Cliente e Software", html: "<p>Por segurança, baixe os arquivos APK/XAPK do cliente exclusivamente em nossos portais oficiais.</p>" },
          { id: "fair-play", title: "8. Jogo Justo e Código de Conduta", heading: "Jogo Justo e Código de Conduta", html: "<p>Respeite todos os jogadores, evite insultos ou assédio e mantenha o espírito de jogo justo.</p>" },
          { id: "prohibited-activities", title: "9. Atividades Proibidas", heading: "Atividades Estritamente Proibidas", html: "<p>O uso de aimbots, speedhacks ou outros cheats, ataques DDoS, manipulação de pacotes ou falsificação de identidade resultarão em banimento permanente imediato.</p>" },
          { id: "intellectual-property", title: "10. Propriedade Intelectual", heading: "Propriedade Intelectual e Aviso de Não Afiliação", html: "<p>O FreeFireServer é um projeto independente sem fins lucrativos sem qualquer afiliação com a Garena International ou Sea Limited. «Free Fire» e «Garena» são marcas registradas da Garena International.</p>" },
          { id: "service-availability", title: "11. Disponibilidade e Manutenção", heading: "Disponibilidade do Serviço e Manutenção", html: "<p>Como servidor comunitário experimental, não podemos garantir serviço contínuo sem interrupções.</p>" },
          { id: "suspension-termination", title: "12. Suspensão e Rescisão", heading: "Suspensão de Conta e Rescisão", html: "<p>Violações dos termos ou ataques ao servidor podem resultar em suspensão de conta e bloqueio de IP sem aviso prévio.</p>" },
          { id: "disclaimer-warranties", title: "13. Isenção de Garantias", heading: "Isenção de Garantias", html: "<p>O serviço é fornecido «como está», sem garantias expressas ou implícitas de qualquer tipo.</p>" },
          { id: "limitation-liability", title: "14. Limitação de Responsabilidade", heading: "Limitação de Responsabilidade", html: "<p>Como o serviço é completamente gratuito, a responsabilidade total do operador por danos é limitada a $0,00.</p>" },
          { id: "indemnification", title: "15. Indenização", heading: "Indenização e Exoneração", html: "<p>Você concorda em defender e indenizar o operador contra reivindicações decorrentes de suas violações destes termos.</p>" },
          { id: "governing-law", title: "16. Lei Aplicável e Resolução de Disputas", heading: "Lei Aplicável e Resolução de Disputas", html: "<p>Estes termos são regidos pelos princípios gerais do direito contratual internacional. Em caso de disputa, uma resolução amigável via Discord ou e-mail é tentada primeiro.</p>" },
          { id: "changes-to-terms", title: "17. Alterações nos Termos", heading: "Alterações nos Termos", html: "<p>Reservamos o direito de atualizar estes termos a qualquer momento. O uso contínuo após as alterações implica aceitação.</p>" },
          { id: "contact-information", title: "18. Informações de Contato", heading: "Informações de Contato e Suporte", html: "<p>Para dúvidas, entre em contato com nosso Discord oficial ou envie um e-mail para <code>support@11-eleven.xyz</code>.</p>" }
        ]
      },
      privacy: {
        title: "Política de Privacidade",
        subtitle: "Saiba como o FreeFireServer trata, protege e armazena suas informações seguindo princípios rígidos de minimização de dados.",
        summaryTitle: "Resumo de Privacidade",
        summaryText: "O FreeFireServer pratica minimização estrita de dados, coletando apenas os identificadores técnicos mínimos para registro de conta, roteamento de conexões de jogo e proteção contra bots. Não vendemos dados, não criamos perfis publicitários e não coletamos informações de pagamento.",
        sections: [
          { id: "introduction", title: "1. Introdução e Filosofia de Privacidade", heading: "Introdução e Filosofia de Privacidade", html: "<p>O FreeFireServer (PROJECT EUXISS) considera a privacidade um direito fundamental e processa apenas os dados mínimos necessários para o jogo multiplayer e a segurança.</p>" },
          { id: "information-collected", title: "2. Informações Coletadas", heading: "Tipos de Informações Coletadas", html: "<p>São coletados apenas nome de usuário, senha criptografada, ID do Discord e dados técnicos como endereço IP e logs de conexão. Informações sensíveis como números de cartão de crédito não são coletadas.</p>" },
          { id: "collection-methods", title: "3. Métodos de Coleta", heading: "Métodos de Coleta de Dados", html: "<p>Os dados são coletados por entrada direta do usuário, vinculação Discord OAuth2 e comunicação técnica automática entre o cliente do jogo e o servidor.</p>" },
          { id: "purpose-of-processing", title: "4. Finalidades e Bases Legais", heading: "Finalidades do Tratamento e Bases Legais", html: "<p>Os dados são usados exclusivamente para matchmaking, autenticação de contas, proteção anticheat e defesa contra ataques ao servidor.</p>" },
          { id: "security-measures", title: "5. Segurança e Criptografia", heading: "Medidas de Segurança e Criptografia", html: "<p>Todas as comunicações são criptografadas com TLS 1.2/1.3; senhas são protegidas com algoritmos de hash robustos (Bcrypt/Argon2).</p>" },
          { id: "data-retention", title: "6. Retenção e Exclusão de Dados", heading: "Prazos de Retenção e Exclusão de Dados", html: "<p>Tokens temporários são excluídos após 10-15 minutos, chaves de acesso após 24 horas e logs do servidor após 14-30 dias. Solicitações de exclusão de conta são tratadas prontamente.</p>" },
          { id: "cookies-storage", title: "7. Cookies e Armazenamento Local", heading: "Cookies e Armazenamento Local", html: "<p>Usados apenas para manter a sessão de login e salvar preferências de tema; nenhum cookie de rastreamento publicitário é usado.</p>" },
          { id: "third-party-services", title: "8. Serviços de Terceiros", heading: "Serviços de Terceiros e Parceiros", html: "<p>Cloudflare é usado para proteção de infraestrutura, Discord Inc. para autenticação de login. Dados pessoais não são vendidos.</p>" },
          { id: "international-transfers", title: "9. Transferências Internacionais de Dados", heading: "Transferências Internacionais de Dados", html: "<p>Para fornecer conexões de baixa latência para jogadores em todo o mundo, as comunicações são processadas em servidores globais.</p>" },
          { id: "children-privacy", title: "10. Privacidade de Crianças", heading: "Proteção da Privacidade de Crianças", html: "<p>Não coletamos intencionalmente dados pessoais de crianças menores de 13 anos e os excluímos imediatamente se descobertos.</p>" },
          { id: "user-rights", title: "11. Direitos do Usuário e Solicitações de Exclusão", heading: "Seus Direitos e Solicitações de Exclusão de Dados", html: "<p>Você pode solicitar a qualquer momento uma cópia dos seus dados ou a exclusão completa da sua conta em <code>privacy@11-eleven.xyz</code>.</p>" },
          { id: "policy-changes", title: "12. Alterações na Política", heading: "Alterações na Política de Privacidade", html: "<p>Se a política mudar, a data de atualização no topo da página será modificada e a comunidade informada.</p>" },
          { id: "contact-privacy", title: "13. Contato de Privacidade", heading: "Encarregado de Proteção de Dados", html: "<p>Dúvidas sobre privacidade: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      },
      cookies: {
        title: "Política de Cookies e Armazenamento",
        subtitle: "Declaração completa sobre como o FreeFireServer usa cookies e tecnologias de armazenamento local para proteção de sessões e preferências do usuário.",
        summaryTitle: "Práticas de Cookies em Resumo",
        summaryText: "O FreeFireServer usa apenas os cookies e armazenamento local do navegador necessários para autenticação, verificação de segurança e salvamento de preferências de aparência. Nenhuma ferramenta de rastreamento publicitário ou cookie de coleta de dados comerciais é utilizado.",
        sections: [
          { id: "what-are-cookies", title: "1. O que são cookies e armazenamento?", heading: "Cookies e tecnologias de armazenamento web", html: "<p>Cookies são pequenos arquivos de dados armazenados no seu dispositivo para que os sites funcionem de forma segura e eficiente e lembrem suas preferências.</p>" },
          { id: "how-we-use-cookies", title: "2. Como usamos tecnologias de armazenamento", heading: "Uso de tecnologias de armazenamento pelo FreeFireServer", html: "<p>Usados apenas para manter o estado de login, proteger contra CSRF e acessos não autorizados, e salvar configurações do modo escuro.</p>" },
          { id: "cookie-inventory", title: "3. Lista de cookies ativos", heading: "Inventário de cookies ativos", html: "<p>Token de sessão (<code>token</code>), configurações de consentimento (<code>site_cookie_consent</code>), preferências de aparência (<code>site_prefs</code>) e token de segurança Cloudflare (<code>__cf_bm</code>).</p>" },
          { id: "cookie-categories", title: "4. Categorias de cookies", heading: "Tipos e categorias de cookies", html: "<p>Apenas cookies necessários (sempre ativos), cookies funcionais (salvamento de configurações) e cookies de segurança; zero cookies publicitários.</p>" },
          { id: "managing-preferences", title: "5. Gerenciamento de preferências", heading: "Gerenciar preferências de cookies", html: "<p>As configurações de cookies podem ser alteradas a qualquer momento pelo link «Preferências de Privacidade» no rodapé.</p>" },
          { id: "browser-controls", title: "6. Controles do navegador", heading: "Controlar cookies pelas configurações do navegador", html: "<p>Cookies podem ser excluídos ou bloqueados pelas configurações do Chrome, Firefox, Safari, etc.</p>" },
          { id: "third-party-cookies", title: "7. Tecnologias de terceiros", heading: "Cookies e tecnologias de terceiros", html: "<p>Pode incluir cookies de segurança do Cloudflare e cookies de autenticação do Discord.</p>" },
          { id: "retention-duration", title: "8. Duração de retenção e expiração", heading: "Duração de retenção e expiração de cookies", html: "<p>Cookies de sessão são excluídos ao fechar o navegador; cookies de preferências são mantidos por até 180 dias.</p>" },
          { id: "changes-to-policy", title: "9. Alterações na política", heading: "Alterações nesta política", html: "<p>Esta política de cookies pode ser revisada em caso de mudanças técnicas ou requisitos legais.</p>" },
          { id: "contact-us", title: "10. Contato", heading: "Informações de contato", html: "<p>Dúvidas sobre cookies: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      }
    },

    /* =========================== Italiano (IT) =========================== */
    it: {
      terms: {
        title: "Termini di servizio",
        subtitle: "Termini ufficiali che regolano gli account dei giocatori, il software client, gli standard di fair play e l'utilizzo del server su FreeFireServer.",
        summaryTitle: "Riepilogo in linguaggio semplice",
        summaryText: "FreeFireServer (EUXISS) è un emulatore di server privato gratuito e non commerciale creato per ricerca, esperimenti di rete e gioco di comunità. Utilizzando i nostri portali, scaricando il client o generando chiavi, accetti le regole del fair play, ti impegni a non barare e riconosci che questo progetto è indipendente da Garena.",
        sections: [
          { id: "introduction", title: "1. Introduzione e panoramica", heading: "Introduzione e panoramica", html: "<p>Benvenuto su <strong>FreeFireServer</strong> (gestito con il marchio PROJECT EUXISS). Questi termini si applicano a tutti i siti web, endpoint di autenticazione, sistemi di chiavi di accesso, repository di download client e infrastrutture di server di gioco (collettivamente, i «Servizi»).</p>" },
          { id: "acceptance", title: "2. Accettazione dei termini", heading: "Accettazione dei termini", html: "<p>Creando un account, autenticandoti tramite Discord, generando chiavi di accesso, scaricando l'APK o connettendoti ai nostri server, accetti questi termini, la nostra Informativa sulla privacy e la nostra Cookie policy.</p>" },
          { id: "eligibility", title: "3. Requisiti e politica sull'età", heading: "Requisiti di accesso e politica sull'età", html: "<p>Devi avere almeno 13 anni per utilizzare il servizio. I minorenni devono avere il consenso di un genitore o tutore legale.</p>" },
          { id: "service-description", title: "4. Descrizione del servizio", heading: "Descrizione del servizio", html: "<p>FreeFireServer offre un ambiente di server di gioco multiplayer indipendente 100% gratuito. Non vengono venduti diamanti né oggetti a pagamento.</p>" },
          { id: "accounts-security", title: "5. Account e sicurezza", heading: "Account e sicurezza dell'autenticazione", html: "<p>Sei responsabile della riservatezza delle tue credenziali. La registrazione automatizzata tramite bot e la condivisione di account sono severamente vietate.</p>" },
          { id: "access-keys", title: "6. Chiavi di accesso e verifica", heading: "Chiavi di accesso e sistema di verifica", html: "<p>L'accesso al server di gioco richiede una chiave di accesso valida generata sul portale delle chiavi. Aggirare o manipolare la verifica viola questi termini.</p>" },
          { id: "downloads-software", title: "7. Download del client e software", heading: "Download del client e software", html: "<p>Per motivi di sicurezza, scarica i file APK/XAPK del client esclusivamente dai nostri portali ufficiali.</p>" },
          { id: "fair-play", title: "8. Fair play e codice di condotta", heading: "Fair play e codice di condotta", html: "<p>Rispetta tutti i giocatori, evita insulti o molestie e mantieni lo spirito del fair play.</p>" },
          { id: "prohibited-activities", title: "9. Attività vietate", heading: "Attività severamente vietate", html: "<p>L'uso di aimbot, speedhack o altri cheat, gli attacchi DDoS, la manipolazione di pacchetti o l'impersonificazione comportano un ban permanente immediato.</p>" },
          { id: "intellectual-property", title: "10. Proprietà intellettuale", heading: "Proprietà intellettuale e dichiarazione di non affiliazione", html: "<p>FreeFireServer è un progetto indipendente senza scopo di lucro senza alcuna affiliazione con Garena International o Sea Limited. «Free Fire» e «Garena» sono marchi registrati di Garena International.</p>" },
          { id: "service-availability", title: "11. Disponibilità e manutenzione", heading: "Disponibilità del servizio e manutenzione", html: "<p>In quanto server comunitario sperimentale, non possiamo garantire un servizio continuo senza interruzioni.</p>" },
          { id: "suspension-termination", title: "12. Sospensione e risoluzione", heading: "Sospensione dell'account e risoluzione", html: "<p>Le violazioni dei termini o gli attacchi al server possono comportare la sospensione dell'account e il blocco IP senza preavviso.</p>" },
          { id: "disclaimer-warranties", title: "13. Esclusione di garanzie", heading: "Esclusione di garanzie", html: "<p>Il servizio è fornito «così com'è», senza garanzie esplicite o implicite di alcun tipo.</p>" },
          { id: "limitation-liability", title: "14. Limitazione di responsabilità", heading: "Limitazione di responsabilità", html: "<p>Poiché il servizio è completamente gratuito, la responsabilità totale dell'operatore per danni è limitata a $0,00.</p>" },
          { id: "indemnification", title: "15. Manleva", heading: "Manleva e indennizzo", html: "<p>Accetti di difendere e tenere indenne l'operatore da qualsiasi reclamo derivante dalle tue violazioni di questi termini.</p>" },
          { id: "governing-law", title: "16. Legge applicabile e risoluzione delle controversie", heading: "Legge applicabile e risoluzione delle controversie", html: "<p>Questi termini sono regolati dai principi generali del diritto contrattuale internazionale. In caso di controversia, si tenta prima una risoluzione amichevole tramite Discord o e-mail.</p>" },
          { id: "changes-to-terms", title: "17. Modifiche ai termini", heading: "Modifiche ai termini", html: "<p>Ci riserviamo il diritto di aggiornare questi termini in qualsiasi momento. L'uso continuato dopo le modifiche implica accettazione.</p>" },
          { id: "contact-information", title: "18. Informazioni di contatto", heading: "Informazioni di contatto e supporto", html: "<p>Per qualsiasi domanda, contatta il nostro Discord ufficiale o invia un'e-mail a <code>support@11-eleven.xyz</code>.</p>" }
        ]
      },
      privacy: {
        title: "Informativa sulla privacy",
        subtitle: "Scopri come FreeFireServer tratta, protegge e archivia le tue informazioni seguendo rigidi principi di minimizzazione dei dati.",
        summaryTitle: "Riepilogo della privacy",
        summaryText: "FreeFireServer pratica una rigorosa minimizzazione dei dati, raccogliendo solo gli identificatori tecnici minimi per la registrazione dell'account, l'instradamento delle connessioni di gioco e la protezione dai bot. Non vendiamo dati, non creiamo profili pubblicitari e non raccogliamo informazioni di pagamento.",
        sections: [
          { id: "introduction", title: "1. Introduzione e filosofia della privacy", heading: "Introduzione e filosofia della privacy", html: "<p>FreeFireServer (PROJECT EUXISS) considera la privacy un diritto fondamentale ed elabora solo i dati minimi necessari per il gioco multiplayer e la sicurezza.</p>" },
          { id: "information-collected", title: "2. Informazioni raccolte", heading: "Tipi di informazioni raccolte", html: "<p>Vengono raccolti solo nome utente, password cifrata, ID Discord e dati tecnici come indirizzo IP e log di connessione. Non vengono raccolte informazioni sensibili come numeri di carta di credito.</p>" },
          { id: "collection-methods", title: "3. Metodi di raccolta", heading: "Metodi di raccolta dei dati", html: "<p>I dati vengono raccolti tramite inserimento diretto dell'utente, collegamento Discord OAuth2 e comunicazione tecnica automatica tra client di gioco e server.</p>" },
          { id: "purpose-of-processing", title: "4. Finalità e basi giuridiche", heading: "Finalità del trattamento e basi giuridiche", html: "<p>I dati vengono utilizzati esclusivamente per il matchmaking, l'autenticazione degli account, la protezione anti-cheat e la difesa dagli attacchi al server.</p>" },
          { id: "security-measures", title: "5. Sicurezza e crittografia", heading: "Misure di sicurezza e crittografia", html: "<p>Tutte le comunicazioni sono crittografate con TLS 1.2/1.3; le password sono protette con potenti algoritmi di hashing (Bcrypt/Argon2).</p>" },
          { id: "data-retention", title: "6. Conservazione ed eliminazione dei dati", heading: "Periodi di conservazione ed eliminazione dei dati", html: "<p>I token temporanei vengono eliminati dopo 10-15 minuti, le chiavi di accesso dopo 24 ore e i log del server dopo 14-30 giorni. Le richieste di cancellazione dell'account vengono elaborate prontamente.</p>" },
          { id: "cookies-storage", title: "7. Cookie e archiviazione locale", heading: "Cookie e archiviazione locale", html: "<p>Utilizzati solo per mantenere la sessione di accesso e salvare le preferenze del tema; non vengono utilizzati cookie di tracciamento pubblicitario.</p>" },
          { id: "third-party-services", title: "8. Servizi di terze parti", heading: "Servizi di terze parti e partner", html: "<p>Cloudflare viene utilizzato per la protezione dell'infrastruttura, Discord Inc. per l'autenticazione del login. I dati personali non vengono venduti.</p>" },
          { id: "international-transfers", title: "9. Trasferimenti internazionali di dati", heading: "Trasferimenti internazionali di dati", html: "<p>Per fornire connessioni a bassa latenza ai giocatori di tutto il mondo, le comunicazioni vengono elaborate su server globali.</p>" },
          { id: "children-privacy", title: "10. Privacy dei minori", heading: "Protezione della privacy dei minori", html: "<p>Non raccogliamo intenzionalmente dati personali di minori di 13 anni e li eliminiamo immediatamente se scoperti.</p>" },
          { id: "user-rights", title: "11. Diritti degli utenti e richieste di cancellazione", heading: "I tuoi diritti e richieste di cancellazione dei dati", html: "<p>Puoi richiedere in qualsiasi momento una copia dei tuoi dati o la cancellazione completa del tuo account a <code>privacy@11-eleven.xyz</code>.</p>" },
          { id: "policy-changes", title: "12. Modifiche all'informativa", heading: "Modifiche all'informativa sulla privacy", html: "<p>In caso di modifiche, la data di aggiornamento in cima alla pagina verrà modificata e la community verrà informata.</p>" },
          { id: "contact-privacy", title: "13. Contatto privacy", heading: "Responsabile della protezione dei dati", html: "<p>Domande sulla privacy: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      },
      cookies: {
        title: "Cookie policy e politica di archiviazione",
        subtitle: "Dichiarazione completa su come FreeFireServer utilizza i cookie e le tecnologie di archiviazione locale per la protezione delle sessioni e le preferenze degli utenti.",
        summaryTitle: "Pratiche sui cookie in sintesi",
        summaryText: "FreeFireServer utilizza solo i cookie e l'archiviazione locale del browser necessari per l'autenticazione, la verifica della sicurezza e il salvataggio delle preferenze di aspetto. Non vengono utilizzati strumenti di tracciamento pubblicitario né cookie di raccolta dati commerciali.",
        sections: [
          { id: "what-are-cookies", title: "1. Cosa sono i cookie e l'archiviazione?", heading: "Cookie e tecnologie di archiviazione web", html: "<p>I cookie sono piccoli file di dati memorizzati sul tuo dispositivo per consentire ai siti web di funzionare in modo sicuro ed efficiente e di ricordare le tue preferenze.</p>" },
          { id: "how-we-use-cookies", title: "2. Come utilizziamo le tecnologie di archiviazione", heading: "Utilizzo delle tecnologie di archiviazione da parte di FreeFireServer", html: "<p>Vengono utilizzati solo per mantenere lo stato di accesso, proteggersi da CSRF e accessi non autorizzati, e salvare le impostazioni della modalità scura.</p>" },
          { id: "cookie-inventory", title: "3. Elenco cookie attivi", heading: "Inventario dei cookie attivi", html: "<p>Token di sessione (<code>token</code>), impostazioni di consenso (<code>site_cookie_consent</code>), preferenze di aspetto (<code>site_prefs</code>) e token di sicurezza Cloudflare (<code>__cf_bm</code>).</p>" },
          { id: "cookie-categories", title: "4. Categorie di cookie", heading: "Tipi e categorie di cookie", html: "<p>Solo cookie necessari (sempre attivi), cookie funzionali (salvataggio impostazioni) e cookie di sicurezza; zero cookie pubblicitari.</p>" },
          { id: "managing-preferences", title: "5. Gestione delle preferenze", heading: "Gestisci le preferenze sui cookie", html: "<p>Le impostazioni dei cookie possono essere modificate in qualsiasi momento tramite il link «Scelte di privacy» nel piè di pagina.</p>" },
          { id: "browser-controls", title: "6. Controlli del browser", heading: "Controllo dei cookie tramite le impostazioni del browser", html: "<p>I cookie possono essere eliminati o bloccati tramite le impostazioni di Chrome, Firefox, Safari, ecc.</p>" },
          { id: "third-party-cookies", title: "7. Tecnologie di terze parti", heading: "Cookie e tecnologie di terze parti", html: "<p>Può includere cookie di sicurezza di Cloudflare e cookie di autenticazione di Discord.</p>" },
          { id: "retention-duration", title: "8. Durata di conservazione e scadenza", heading: "Durata di conservazione e scadenza dei cookie", html: "<p>I cookie di sessione vengono eliminati alla chiusura del browser; i cookie delle preferenze vengono conservati per un massimo di 180 giorni.</p>" },
          { id: "changes-to-policy", title: "9. Modifiche all'informativa", heading: "Modifiche a questa informativa", html: "<p>Questa cookie policy può essere rivista in caso di modifiche tecniche o requisiti legali.</p>" },
          { id: "contact-us", title: "10. Contatto", heading: "Informazioni di contatto", html: "<p>Domande sui cookie: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      }
    },

    /* =========================== Türkçe (TR) =========================== */
    tr: {
      terms: {
        title: "Hizmet Koşulları",
        subtitle: "FreeFireServer genelinde oyuncu hesaplarını, istemci yazılımını, adil oyun standartlarını ve sunucu kullanımını düzenleyen resmi koşullar.",
        summaryTitle: "Sade Bir Dille Özet",
        summaryText: "FreeFireServer (EUXISS), araştırma, ağ deneyleri ve topluluk oyunu için oluşturulmuş ücretsiz, ticari olmayan bir özel sunucu emülatörüdür. Portallarımızı kullanarak, istemciyi indirerek veya anahtar oluşturarak adil oyun kurallarını kabul eder, hile yapmamayı taahhüt eder ve bu projenin Garena'dan bağımsız olduğunu kabul edersiniz.",
        sections: [
          { id: "introduction", title: "1. Giriş ve Genel Bakış", heading: "Giriş ve Genel Bakış", html: "<p><strong>FreeFireServer</strong>'a (PROJECT EUXISS markası altında işletilmektedir) hoş geldiniz. Bu koşullar; tüm web siteleri, kimlik doğrulama uç noktaları, erişim anahtarı sistemleri, istemci indirme depoları ve oyun sunucusu altyapısı (toplu olarak «Hizmetler») için geçerlidir.</p>" },
          { id: "acceptance", title: "2. Koşulların Kabulu", heading: "Koşulların Kabulu", html: "<p>Hesap oluşturarak, Discord ile kimlik doğrulayarak, erişim anahtarı oluşturarak, APK indirerek veya sunucularımıza bağlanarak bu koşulları, Gizlilik Politikamızı ve Çerez Politikamızı kabul etmiş sayılırsınız.</p>" },
          { id: "eligibility", title: "3. Uygunluk ve Yaş Politikası", heading: "Hizmet Uygunluğu ve Yaş Politikası", html: "<p>Hizmeti kullanmak için en az 13 yaşında olmanız gerekmektedir. Reşit olmayanların bir ebeveyn veya yasal vasi onayına ihtiyacı vardır.</p>" },
          { id: "service-description", title: "4. Hizmet Açıklaması", heading: "Hizmet Açıklaması", html: "<p>FreeFireServer, %100 ücretsiz bağımsız bir çok oyunculu oyun sunucusu ortamı sunmaktadır. Elmas veya ücretli eşya satışı yapılmamaktadır.</p>" },
          { id: "accounts-security", title: "5. Hesaplar ve Güvenlik", heading: "Hesaplar ve Kimlik Doğrulama Güvenliği", html: "<p>Hesap kimlik bilgilerinizin gizliliğini korumak sizin sorumluluğunuzdadır. Bot ile otomatik kayıt ve hesap paylaşımı kesinlikle yasaktır.</p>" },
          { id: "access-keys", title: "6. Erişim Anahtarları ve Doğrulama", heading: "Erişim Anahtarları ve Doğrulama Sistemi", html: "<p>Oyun sunucusuna erişim için anahtar portalında oluşturulmuş geçerli bir erişim anahtarı gerekmektedir. Doğrulama sistemini atlatmak veya manipüle etmek bu koşulları ihlal eder.</p>" },
          { id: "downloads-software", title: "7. İstemci İndirme ve Yazılım", heading: "İstemci İndirme ve Yazılım", html: "<p>Güvenlik için istemci APK/XAPK dosyalarını yalnızca resmi portallarımızdan indirin.</p>" },
          { id: "fair-play", title: "8. Adil Oyun ve Davranış Kuralları", heading: "Adil Oyun ve Davranış Kuralları", html: "<p>Tüm oyunculara saygı gösterin, hakaret veya tacizden kaçının ve adil oyun ruhunu koruyun.</p>" },
          { id: "prohibited-activities", title: "9. Yasaklı Faaliyetler", heading: "Kesinlikle Yasaklı Faaliyetler", html: "<p>Aimbot, hız hilesi veya diğer hile araçlarının kullanımı, DDoS saldırıları, paket manipülasyonu veya başkasının kimliğine bürünme anında kalıcı yasakla sonuçlanır.</p>" },
          { id: "intellectual-property", title: "10. Fikri Mülkiyet", heading: "Fikri Mülkiyet ve Bağlantısızlık Bildirimi", html: "<p>FreeFireServer, Garena International veya Sea Limited ile hiçbir bağlantısı olmayan bağımsız bir kar amacı gütmeyen projedir. «Free Fire» ve «Garena», Garena International'ın tescilli ticari markalarıdır.</p>" },
          { id: "service-availability", title: "11. Kullanılabilirlik ve Bakım", heading: "Hizmet Kullanılabilirliği ve Bakım", html: "<p>Deneysel bir topluluk sunucusu olarak kesintisiz sürekli hizmet garantisi veremeyiz.</p>" },
          { id: "suspension-termination", title: "12. Askıya Alma ve Sonlandırma", heading: "Hesap Askıya Alma ve Sonlandırma", html: "<p>Koşulların ihlali veya sunucuya saldırı, önceden haber verilmeksizin hesap askıya alınmasına ve IP engellenmesine yol açabilir.</p>" },
          { id: "disclaimer-warranties", title: "13. Garanti Reddi", heading: "Garanti Reddi Beyanı", html: "<p>Hizmet, açık veya zımni herhangi bir garanti olmaksızın «olduğu gibi» sunulmaktadır.</p>" },
          { id: "limitation-liability", title: "14. Sorumluluk Sınırlaması", heading: "Sorumluluk Sınırlaması", html: "<p>Hizmet tamamen ücretsiz olduğundan, operatörün zararlar için toplam sorumluluğu $0,00 ile sınırlıdır.</p>" },
          { id: "indemnification", title: "15. Tazminat", heading: "Tazminat ve Muafiyet", html: "<p>Bu koşulları ihlallerinizden kaynaklanan taleplere karşı operatörü savunmayı ve tazmin etmeyi kabul edersiniz.</p>" },
          { id: "governing-law", title: "16. Geçerli Hukuk ve Anlaşmazlık Çözümü", heading: "Geçerli Hukuk ve Anlaşmazlık Çözümü", html: "<p>Bu koşullar, genel uluslararası sözleşme hukuku ilkelerine tabidir. Anlaşmazlık durumunda önce Discord veya e-posta aracılığıyla dostane çözüm aranır.</p>" },
          { id: "changes-to-terms", title: "17. Koşullardaki Değişiklikler", heading: "Koşullardaki Değişiklikler", html: "<p>Bu koşulları istediğimiz zaman güncelleme hakkımızı saklı tutarız. Değişikliklerden sonra hizmeti kullanmaya devam etmek kabul anlamına gelir.</p>" },
          { id: "contact-information", title: "18. İletişim Bilgileri", heading: "İletişim Bilgileri ve Destek", html: "<p>Sorularınız için resmi Discord'umuza başvurun veya <code>support@11-eleven.xyz</code> adresine e-posta gönderin.</p>" }
        ]
      },
      privacy: {
        title: "Gizlilik Politikası",
        subtitle: "FreeFireServer'ın bilgilerinizi katı veri minimizasyonu ilkeleri doğrultusunda nasıl işlediğini, koruduğunu ve depoladığını öğrenin.",
        summaryTitle: "Gizlilik Özeti",
        summaryText: "FreeFireServer, hesap kaydı, oyun bağlantısı yönlendirmesi ve bot koruması için gereken minimum teknik tanımlayıcıları toplayarak katı veri minimizasyonu uygular. Veri satmıyor, reklam profili oluşturmuyor ve ödeme bilgisi toplamıyoruz.",
        sections: [
          { id: "introduction", title: "1. Giriş ve Gizlilik Felsefesi", heading: "Giriş ve Gizlilik Felsefesi", html: "<p>FreeFireServer (PROJECT EUXISS), gizliliği temel bir hak olarak kabul eder ve yalnızca çok oyunculu oyun ile güvenlik için gerekli olan minimum verileri işler.</p>" },
          { id: "information-collected", title: "2. Toplanan Bilgiler", heading: "Toplanan Bilgi Türleri", html: "<p>Yalnızca kullanıcı adı, şifreli parola, Discord kimliği ve güvenlik amaçlı IP adresi ile bağlantı günlükleri gibi teknik bilgiler toplanır. Kredi kartı numarası gibi hassas bilgiler toplanmaz.</p>" },
          { id: "collection-methods", title: "3. Veri Toplama Yöntemleri", heading: "Veri Toplama Yöntemleri", html: "<p>Veriler; doğrudan kullanıcı girişi, Discord OAuth2 bağlantısı ve oyun istemcisi ile sunucu arasındaki otomatik teknik iletişim aracılığıyla toplanır.</p>" },
          { id: "purpose-of-processing", title: "4. İşleme Amaçları ve Hukuki Dayanaklar", heading: "İşleme Amaçları ve Hukuki Dayanaklar", html: "<p>Veriler yalnızca eşleştirme, hesap kimlik doğrulama, hile önleme ve sunucu saldırılarına karşı savunma amacıyla kullanılır.</p>" },
          { id: "security-measures", title: "5. Güvenlik ve Şifreleme", heading: "Güvenlik Önlemleri ve Şifreleme", html: "<p>Tüm iletişimler TLS 1.2/1.3 ile şifrelenir; parolalar güçlü karma algoritmaları (Bcrypt/Argon2) ile korunur.</p>" },
          { id: "data-retention", title: "6. Veri Saklama ve Silme", heading: "Veri Saklama Süreleri ve Silme", html: "<p>Geçici belirteçler 10-15 dakika, erişim anahtarları 24 saat, sunucu günlükleri 14-30 gün sonra otomatik silinir. Hesap silme talepleri hızla işleme alınır.</p>" },
          { id: "cookies-storage", title: "7. Çerezler ve Yerel Depolama", heading: "Çerezler ve Yerel Depolama", html: "<p>Yalnızca giriş oturumunu sürdürmek ve tema tercihlerini kaydetmek için kullanılır; reklam izleme çerezi kullanılmaz.</p>" },
          { id: "third-party-services", title: "8. Üçüncü Taraf Hizmetler", heading: "Üçüncü Taraf Hizmetler ve Ortaklar", html: "<p>Altyapı koruması için Cloudflare, giriş kimlik doğrulaması için Discord Inc. kullanılır. Kişisel veriler satılmaz.</p>" },
          { id: "international-transfers", title: "9. Uluslararası Veri Aktarımları", heading: "Uluslararası Veri Aktarımları", html: "<p>Dünya genelindeki oyunculara düşük gecikmeli bağlantı sağlamak için iletişimler küresel sunucularda işlenir.</p>" },
          { id: "children-privacy", title: "10. Çocukların Gizliliği", heading: "Çocukların Kişisel Verilerinin Korunması", html: "<p>13 yaşın altındaki çocuklardan kasıtlı olarak kişisel veri toplamıyor; tespit edilmesi durumunda derhal siliyoruz.</p>" },
          { id: "user-rights", title: "11. Kullanıcı Hakları ve Silme Talepleri", heading: "Haklarınız ve Veri Silme Talepleri", html: "<p>Verilerinizin bir kopyasını veya hesabınızın tamamen silinmesini istediğiniz zaman talep edebilirsiniz: <code>privacy@11-eleven.xyz</code></p>" },
          { id: "policy-changes", title: "12. Politika Değişiklikleri", heading: "Gizlilik Politikası Değişiklikleri", html: "<p>Politika değiştiğinde, sayfanın üst kısmındaki güncelleme tarihi değiştirilecek ve topluluk bilgilendirilecektir.</p>" },
          { id: "contact-privacy", title: "13. Gizlilik İletişimi", heading: "Veri Koruma Sorumlusu İletişimi", html: "<p>Gizlilik sorularınız için: <code>privacy@11-eleven.xyz</code></p>" }
        ]
      },
      cookies: {
        title: "Çerez ve Depolama Politikası",
        subtitle: "FreeFireServer'ın oturum koruması ve kullanıcı tercihleri için çerezleri ve yerel depolama teknolojilerini nasıl kullandığına ilişkin tam beyan.",
        summaryTitle: "Çerez Uygulamaları Özeti",
        summaryText: "FreeFireServer yalnızca giriş kimlik doğrulaması, güvenlik doğrulaması ve görünüm tercihleri kaydı için gerekli çerezleri ve tarayıcı yerel depolama alanını kullanır. Reklam izleme araçları veya ticari veri toplama çerezleri kullanılmamaktadır.",
        sections: [
          { id: "what-are-cookies", title: "1. Çerezler ve Depolama Nedir?", heading: "Çerezler ve Web Depolama Teknolojileri", html: "<p>Çerezler, web sitelerinin güvenli ve verimli çalışmasını ve tercihlerinizi hatırlamasını sağlamak için cihazınızda saklanan küçük veri dosyalarıdır.</p>" },
          { id: "how-we-use-cookies", title: "2. Depolama Teknolojilerini Nasıl Kullanıyoruz", heading: "FreeFireServer'ın Depolama Teknolojilerini Kullanımı", html: "<p>Yalnızca giriş durumunu sürdürmek, CSRF ve yetkisiz erişime karşı korumak ve karanlık mod ayarlarını kaydetmek için kullanılır.</p>" },
          { id: "cookie-inventory", title: "3. Aktif Çerez Listesi", heading: "Mevcut Aktif Çerezlerin Envanteri", html: "<p>Oturum belirteci (<code>token</code>), onay ayarları (<code>site_cookie_consent</code>), görünüm tercihleri (<code>site_prefs</code>) ve Cloudflare güvenlik belirteci (<code>__cf_bm</code>).</p>" },
          { id: "cookie-categories", title: "4. Çerez Kategorileri", heading: "Çerez Türleri ve Kategorileri", html: "<p>Yalnızca zorunlu çerezler (her zaman etkin), işlevsel çerezler (ayar kaydı) ve güvenlik çerezleri; sıfır reklam çerezi.</p>" },
          { id: "managing-preferences", title: "5. Tercihleri Yönetme", heading: "Çerez Tercihlerinizi Yönetme", html: "<p>Çerez ayarları, alt bilgideki «Gizlilik Tercihleri» bağlantısı aracılığıyla istediğiniz zaman değiştirilebilir.</p>" },
          { id: "browser-controls", title: "6. Tarayıcı Kontrolleri", heading: "Tarayıcı Ayarları Aracılığıyla Çerez Kontrolü", html: "<p>Çerezler Chrome, Firefox, Safari vb. tarayıcı ayarları aracılığıyla silinebilir veya engellenebilir.</p>" },
          { id: "third-party-cookies", title: "7. Üçüncü Taraf Teknolojiler", heading: "Üçüncü Taraf Çerezler ve Teknolojiler", html: "<p>Cloudflare güvenlik çerezleri ve Discord kimlik doğrulama çerezleri içerebilir.</p>" },
          { id: "retention-duration", title: "8. Saklama Süresi ve Süre Sonu", heading: "Çerez Saklama Süresi ve Süre Sonu", html: "<p>Oturum çerezleri tarayıcı kapatıldığında silinir; tercih çerezleri en fazla 180 gün saklanır.</p>" },
          { id: "changes-to-policy", title: "9. Politika Değişiklikleri", heading: "Bu Politikadaki Değişiklikler", html: "<p>Bu çerez politikası, teknik değişiklikler veya yasal gereksinimler nedeniyle güncellenebilir.</p>" },
          { id: "contact-us", title: "10. İletişim", heading: "İletişim Bilgileri", html: "<p>Çerez soruları için: <code>privacy@11-eleven.xyz</code></p>" }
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
