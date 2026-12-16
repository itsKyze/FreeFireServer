/*
 * KYZE Legal Center internationalization (i18n) engine.
 * Full Multilingual Translation Engine for:
 * - Terms of Service (/legal/terms-of-service)
 * - Privacy Policy (/legal/privacy-policy)
 * - Cookie Policy (/legal/cookie-policy)
 * Across all 12 supported locales: en, zh, ja, ko, de, fr, ru, es, pt-br, it, tr, ar.
 */
(function () {
  "use strict";

  var SUPPORTED = [
    "en",
    "zh",
    "ja",
    "ko",
    "de",
    "fr",
    "ru",
    "es",
    "pt-br",
    "it",
    "tr",
    "ar",
  ];
  var RTL = { ar: true };

  var UI_DICT = {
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
      "footer.desc":
        "专为 Free Fire 打造的高性能私人游戏服务器模拟器、匹配网络与身份验证系统。",
      "footer.portals": "门户",
      "footer.community": "社区",
      "footer.legal": "法律中心",
      "footer.homePortal": "主页门户",
      "footer.downloadClient": "下载客户端 APK",
      "footer.accessKeys": "访问密钥",
      "footer.playerSignIn": "玩家登录",
      "footer.registerAccount": "注册账户",
      "footer.officialDiscord": "官方 Discord",
      "footer.followX": "关注 X (@kyzedevs)",
      "footer.serverStatus": "服务器状态与常见问题",
      "footer.emailSupport": "邮件支持",
      "footer.privacyChoices": "隐私选择",
      "footer.returnLogin": "← 返回登录",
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
      "meta.readTime": "読了時間",
      "action.print": "印刷",
      "action.share": "共有",
      "action.copied": "リンクをコピーしました！",
      "toc.title": "目次",
      "toc.sections": "セクション",
      "toc.helpTitle": "サポートが必要ですか？",
      "toc.helpDesc":
        "利用規約やプライバシーポリシーについてご不明な点がありますか？",
      "toc.helpDiscord": "Discord に参加",
      "mobile.toc": "目次",
      "nav.prevDoc": "← 前のポリシー",
      "nav.nextDoc": "次のポリシー →",
      "footer.desc":
        "Free Fire 向けの高パフォーマンスなプライベートゲームサーバーエミュレータ、マッチメイキングおよび認証インフラ。",
      "footer.portals": "ポータル",
      "footer.community": "コミュニティ",
      "footer.legal": "リーガルセンター",
      "footer.homePortal": "ホームポータル",
      "footer.downloadClient": "クライアント APK をダウンロード",
      "footer.accessKeys": "アクセスキー",
      "footer.playerSignIn": "サインイン",
      "footer.registerAccount": "アカウント登録",
      "footer.officialDiscord": "公式 Discord",
      "footer.followX": "X でフォロー (@kyzedevs)",
      "footer.serverStatus": "サーバーステータス & FAQ",
      "footer.emailSupport": "メールサポート",
      "footer.privacyChoices": "プライバシーの選択",
      "footer.returnLogin": "← ログインに戻る",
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
      "toc.helpDesc":
        "이용약관 또는 개인정보 보호정책에 대해 문의사항이 있으신가요?",
      "toc.helpDiscord": "Discord 커뮤니티 참여",
      "mobile.toc": "목차",
      "nav.prevDoc": "← 이전 정책",
      "nav.nextDoc": "다음 정책 →",
      "footer.desc":
        "Free Fire를 위한 고성능 프라이빗 게임 서버 에뮬레이터, 매치메이킹 네트워크 및 인증 인프라.",
      "footer.portals": "포털",
      "footer.community": "커뮤니티",
      "footer.legal": "법적 센터",
      "footer.homePortal": "홈 포털",
      "footer.downloadClient": "클라이언트 APK 다운로드",
      "footer.accessKeys": "액세스 키",
      "footer.playerSignIn": "플레이어 로그인",
      "footer.registerAccount": "계정 등록",
      "footer.officialDiscord": "공식 Discord",
      "footer.followX": "X 팔로우 (@kyzedevs)",
      "footer.serverStatus": "서버 상태 및 FAQ",
      "footer.emailSupport": "이메일 지원",
      "footer.privacyChoices": "개인정보 설정",
      "footer.returnLogin": "← 로그인으로 돌아가기",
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
      "toc.helpDesc":
        "هل لديك أي استفسار حول الشروط القانونية أو ممارسات الخصوصية؟",
      "toc.helpDiscord": "انضم إلى مجتمع Discord",
      "mobile.toc": "فهرس المحتويات",
      "nav.prevDoc": "← الوثيقة السابقة",
      "nav.nextDoc": "الوثيقة التالية →",
      "footer.desc":
        "محاكي سيرفر ألعاب خاص فائق الأداء وشبكة توافق وبنية مصادقة متطورة للعبة Free Fire.",
      "footer.portals": "البوابات",
      "footer.community": "المجتمع",
      "footer.legal": "المركز القانوني",
      "footer.homePortal": "بوابة الرئيسية",
      "footer.downloadClient": "تحميل عميل اللعبة APK",
      "footer.accessKeys": "مفاتيح الوصول",
      "footer.playerSignIn": "تسجيل دخول اللاعبين",
      "footer.registerAccount": "إنشاء حساب جديد",
      "footer.officialDiscord": "سيرفر Discord الرسمي",
      "footer.followX": "تابعنا على منصة X (@kyzedevs)",
      "footer.serverStatus": "حالة السيرفر والأسئلة الشائعة",
      "footer.emailSupport": "الدعم عبر البريد الإلكتروني",
      "footer.privacyChoices": "خيارات الخصوصية",
      "footer.returnLogin": "← العودة لتسجيل الدخول",
    },
    de: {
      "nav.home": "Startseite",
      "nav.keys": "Schlüssel",
      "nav.download": "APK herunterladen",
      "nav.signIn": "Anmelden",
      "nav.register": "Registrieren",
      "legal.center": "Rechtliches Zentrum",
      "legal.terms": "Nutzungsbedingungen",
      "legal.privacy": "Datenschutzerklärung",
      "legal.cookies": "Cookie-Richtlinie",
      "hero.eyebrow": "FreeFireServer Rechtliche Dokumentation",
      "meta.effective": "Gültig ab",
      "meta.updated": "Zuletzt aktualisiert",
      "meta.readTime": "Lesezeit",
      "action.print": "Drucken",
      "action.share": "Teilen",
      "action.copied": "Link kopiert!",
      "toc.title": "Auf dieser Seite",
      "toc.sections": "Abschnitte",
      "toc.helpTitle": "Brauchst du Hilfe?",
      "toc.helpDesc":
        "Fragen zu unseren Nutzungsbedingungen oder Datenschutzrichtlinien?",
      "toc.helpDiscord": "Unserem Discord beitreten",
      "mobile.toc": "Inhaltsverzeichnis",
      "nav.prevDoc": "← Vorherige Richtlinie",
      "nav.nextDoc": "Nächste Richtlinie →",
      "footer.desc":
        "Hochleistungsfähiger privater Spielserver-Emulator, Matchmaking-Netzwerk und Authentifizierungsinfrastruktur für Free Fire.",
      "footer.portals": "Portale",
      "footer.community": "Community",
      "footer.legal": "Rechtliches Zentrum",
      "footer.homePortal": "Startseiten-Portal",
      "footer.downloadClient": "Client-APK herunterladen",
      "footer.accessKeys": "Zugangsschlüssel",
      "footer.playerSignIn": "Spieler-Login",
      "footer.registerAccount": "Konto registrieren",
      "footer.officialDiscord": "Offizieller Discord",
      "footer.followX": "Auf X folgen (@kyzedevs)",
      "footer.serverStatus": "Serverstatus & FAQ",
      "footer.emailSupport": "E-Mail-Support",
      "footer.privacyChoices": "Datenschutzauswahl",
      "footer.returnLogin": "← Zurück zum Login",
    },
    fr: {
      "nav.home": "Accueil",
      "nav.keys": "Clés",
      "nav.download": "Télécharger APK",
      "nav.signIn": "Connexion",
      "nav.register": "Inscription",
      "legal.center": "Centre Juridique",
      "legal.terms": "Conditions d'utilisation",
      "legal.privacy": "Politique de confidentialité",
      "legal.cookies": "Politique des cookies",
      "hero.eyebrow": "Documentation juridique FreeFireServer",
      "meta.effective": "Date d'effet",
      "meta.updated": "Dernière mise à jour",
      "meta.readTime": "Temps de lecture",
      "action.print": "Imprimer",
      "action.share": "Partager",
      "action.copied": "Lien copié !",
      "toc.title": "Sur cette page",
      "toc.sections": "sections",
      "toc.helpTitle": "Besoin d'aide ?",
      "toc.helpDesc":
        "Des questions sur nos conditions ou notre politique de confidentialité ?",
      "toc.helpDiscord": "Rejoindre notre Discord",
      "mobile.toc": "Table des matières",
      "nav.prevDoc": "← Politique précédente",
      "nav.nextDoc": "Politique suivante →",
      "footer.desc":
        "Émulateur de serveur de jeu privé haute performance, réseau de matchmaking et infrastructure d'authentification pour Free Fire.",
      "footer.portals": "Portails",
      "footer.community": "Communauté",
      "footer.legal": "Centre Juridique",
      "footer.homePortal": "Portail d'accueil",
      "footer.downloadClient": "Télécharger l'APK Client",
      "footer.accessKeys": "Clés d'accès",
      "footer.playerSignIn": "Connexion joueur",
      "footer.registerAccount": "Créer un compte",
      "footer.officialDiscord": "Discord officiel",
      "footer.followX": "Suivre sur X (@kyzedevs)",
      "footer.serverStatus": "Statut du serveur et FAQ",
      "footer.emailSupport": "Support par e-mail",
      "footer.privacyChoices": "Choix de confidentialité",
      "footer.returnLogin": "← Retour à la connexion",
    },
    ru: {
      "nav.home": "Главная",
      "nav.keys": "Ключи",
      "nav.download": "Скачать APK",
      "nav.signIn": "Вход",
      "nav.register": "Регистрация",
      "legal.center": "Правовой центр",
      "legal.terms": "Условия использования",
      "legal.privacy": "Политика конфиденциальности",
      "legal.cookies": "Политика cookie",
      "hero.eyebrow": "Правовая документация FreeFireServer",
      "meta.effective": "Дата вступления",
      "meta.updated": "Обновлено",
      "meta.readTime": "Время чтения",
      "action.print": "Печать",
      "action.share": "Поделиться",
      "action.copied": "Ссылка скопирована!",
      "toc.title": "На этой странице",
      "toc.sections": "разделов",
      "toc.helpTitle": "Нужна помощь?",
      "toc.helpDesc":
        "Есть вопросы по нашим условиям или политике конфиденциальности?",
      "toc.helpDiscord": "Присоединиться к Discord",
      "mobile.toc": "Оглавление",
      "nav.prevDoc": "← Предыдущий документ",
      "nav.nextDoc": "Следующий документ →",
      "footer.desc":
        "Высокопроизводительный эмулятор приватного игрового сервера, система подбора игроков и инфраструктура аутентификации для Free Fire.",
      "footer.portals": "Порталы",
      "footer.community": "Сообщество",
      "footer.legal": "Правовой центр",
      "footer.homePortal": "Главный портал",
      "footer.downloadClient": "Скачать клиент APK",
      "footer.accessKeys": "Ключи доступа",
      "footer.playerSignIn": "Вход для игроков",
      "footer.registerAccount": "Регистрация аккаунта",
      "footer.officialDiscord": "Официальный Discord",
      "footer.followX": "Подписаться в X (@kyzedevs)",
      "footer.serverStatus": "Статус сервера и FAQ",
      "footer.emailSupport": "Служба поддержки",
      "footer.privacyChoices": "Настройки приватности",
      "footer.returnLogin": "← Вернуться к входу",
    },
    es: {
      "nav.home": "Inicio",
      "nav.keys": "Claves",
      "nav.download": "Descargar APK",
      "nav.signIn": "Iniciar sesión",
      "nav.register": "Registrarse",
      "legal.center": "Centro Legal",
      "legal.terms": "Términos de servicio",
      "legal.privacy": "Política de privacidad",
      "legal.cookies": "Política de cookies",
      "hero.eyebrow": "Documentación legal de FreeFireServer",
      "meta.effective": "Fecha de vigencia",
      "meta.updated": "Última actualización",
      "meta.readTime": "Tiempo de lectura",
      "action.print": "Imprimir",
      "action.share": "Compartir",
      "action.copied": "¡Enlace copiado!",
      "toc.title": "En esta página",
      "toc.sections": "secciones",
      "toc.helpTitle": "¿Necesitas ayuda?",
      "toc.helpDesc":
        "¿Tienes preguntas sobre nuestros términos o políticas de privacidad?",
      "toc.helpDiscord": "Únete a nuestro Discord",
      "mobile.toc": "Tabla de contenidos",
      "nav.prevDoc": "← Política anterior",
      "nav.nextDoc": "Siguiente política →",
      "footer.desc":
        "Emulador de servidor de juego privado de alto rendimiento, red de emparejamiento e infraestructura de autenticación para Free Fire.",
      "footer.portals": "Portales",
      "footer.community": "Comunidad",
      "footer.legal": "Centro Legal",
      "footer.homePortal": "Portal de Inicio",
      "footer.downloadClient": "Descargar APK del cliente",
      "footer.accessKeys": "Claves de acceso",
      "footer.playerSignIn": "Acceso de jugadores",
      "footer.registerAccount": "Registrar cuenta",
      "footer.officialDiscord": "Discord oficial",
      "footer.followX": "Seguir en X (@kyzedevs)",
      "footer.serverStatus": "Estado del servidor y FAQ",
      "footer.emailSupport": "Soporte por correo",
      "footer.privacyChoices": "Preferencias de privacidad",
      "footer.returnLogin": "← Volver al inicio",
    },
    "pt-br": {
      "nav.home": "Início",
      "nav.keys": "Chaves",
      "nav.download": "Baixar APK",
      "nav.signIn": "Entrar",
      "nav.register": "Cadastrar",
      "legal.center": "Centro Legal",
      "legal.terms": "Termos de Serviço",
      "legal.privacy": "Política de Privacidade",
      "legal.cookies": "Política de Cookies",
      "hero.eyebrow": "Documentação Legal do FreeFireServer",
      "meta.effective": "Data de vigência",
      "meta.updated": "Última atualização",
      "meta.readTime": "Tempo de leitura",
      "action.print": "Imprimir",
      "action.share": "Compartilhar",
      "action.copied": "Link copiado!",
      "toc.title": "Nesta página",
      "toc.sections": "seções",
      "toc.helpTitle": "Precisa de ajuda?",
      "toc.helpDesc":
        "Tem dúvidas sobre nossos termos ou práticas de privacidade?",
      "toc.helpDiscord": "Entrar no Discord",
      "mobile.toc": "Índice",
      "nav.prevDoc": "← Política anterior",
      "nav.nextDoc": "Próxima política →",
      "footer.desc":
        "Emulador de servidor de jogo privado de alto desempenho, rede de matchmaking e infraestrutura de autenticação para Free Fire.",
      "footer.portals": "Portais",
      "footer.community": "Comunidade",
      "footer.legal": "Centro Legal",
      "footer.homePortal": "Portal Inicial",
      "footer.downloadClient": "Baixar APK do Cliente",
      "footer.accessKeys": "Chaves de Acesso",
      "footer.playerSignIn": "Login de Jogador",
      "footer.registerAccount": "Criar Conta",
      "footer.officialDiscord": "Discord Oficial",
      "footer.followX": "Seguir no X (@kyzedevs)",
      "footer.serverStatus": "Status do Servidor e FAQ",
      "footer.emailSupport": "Suporte por E-mail",
      "footer.privacyChoices": "Preferências de Privacidade",
      "footer.returnLogin": "← Voltar ao Login",
    },
    it: {
      "nav.home": "Home",
      "nav.keys": "Chiavi",
      "nav.download": "Scarica APK",
      "nav.signIn": "Accedi",
      "nav.register": "Registrati",
      "legal.center": "Centro Legale",
      "legal.terms": "Termini di servizio",
      "legal.privacy": "Informativa sulla privacy",
      "legal.cookies": "Cookie policy",
      "hero.eyebrow": "Documentazione legale FreeFireServer",
      "meta.effective": "Data di entrata in vigore",
      "meta.updated": "Ultimo aggiornamento",
      "meta.readTime": "Tempo di lettura",
      "action.print": "Stampa",
      "action.share": "Condividi",
      "action.copied": "Link copiato!",
      "toc.title": "In questa pagina",
      "toc.sections": "sezioni",
      "toc.helpTitle": "Hai bisogno di assistenza?",
      "toc.helpDesc": "Hai domande sui nostri termini legali o sulla privacy?",
      "toc.helpDiscord": "Unisciti al nostro Discord",
      "mobile.toc": "Indice",
      "nav.prevDoc": "← Politica precedente",
      "nav.nextDoc": "Politica successiva →",
      "footer.desc":
        "Emulatore di server di gioco privato ad alte prestazioni, rete di matchmaking e infrastruttura di autenticazione per Free Fire.",
      "footer.portals": "Portali",
      "footer.community": "Community",
      "footer.legal": "Centro Legale",
      "footer.homePortal": "Portale Home",
      "footer.downloadClient": "Scarica APK Client",
      "footer.accessKeys": "Chiavi di accesso",
      "footer.playerSignIn": "Accesso giocatore",
      "footer.registerAccount": "Registra account",
      "footer.officialDiscord": "Discord Ufficiale",
      "footer.followX": "Segui su X (@kyzedevs)",
      "footer.serverStatus": "Stato del server e FAQ",
      "footer.emailSupport": "Supporto e-mail",
      "footer.privacyChoices": "Scelte di privacy",
      "footer.returnLogin": "← Torna al login",
    },
    tr: {
      "nav.home": "Ana Sayfa",
      "nav.keys": "Anahtarlar",
      "nav.download": "APK İndir",
      "nav.signIn": "Giriş Yap",
      "nav.register": "Kayıt Ol",
      "legal.center": "Yasal Merkez",
      "legal.terms": "Hizmet Koşulları",
      "legal.privacy": "Gizlilik Politikası",
      "legal.cookies": "Çerez Politikası",
      "hero.eyebrow": "FreeFireServer Yasal Belgeleri",
      "meta.effective": "Yürürlük Tarihi",
      "meta.updated": "Son Güncelleme",
      "meta.readTime": "Okuma Süresi",
      "action.print": "Yazdır",
      "action.share": "Paylaş",
      "action.copied": "Bağlantı kopyalandı!",
      "toc.title": "Bu Sayfada",
      "toc.sections": "bölüm",
      "toc.helpTitle": "Yardıma mı ihtiyacınız var?",
      "toc.helpDesc":
        "Yasal şartlarımız veya gizlilik politikamız hakkında sorularınız mı var?",
      "toc.helpDiscord": "Discord'umuza Katılın",
      "mobile.toc": "İçindekiler",
      "nav.prevDoc": "← Önceki Politika",
      "nav.nextDoc": "Sonraki Politika →",
      "footer.desc":
        "Free Fire için yüksek performanslı özel oyun sunucusu öykünücüsü, eşleştirme ağı ve kimlik doğrulama altyapısı.",
      "footer.portals": "Portallar",
      "footer.community": "Topluluk",
      "footer.legal": "Yasal Merkez",
      "footer.homePortal": "Ana Portal",
      "footer.downloadClient": "İstemci APK İndir",
      "footer.accessKeys": "Erişim Anahtarları",
      "footer.playerSignIn": "Oyuncu Girişi",
      "footer.registerAccount": "Kayıt Ol",
      "footer.officialDiscord": "Resmi Discord",
      "footer.followX": "X'te Takip Et (@kyzedevs)",
      "footer.serverStatus": "Sunucu Durumu ve SSS",
      "footer.emailSupport": "E-posta Desteği",
      "footer.privacyChoices": "Gizlilik Tercihleri",
      "footer.returnLogin": "← Girişe Dön",
    },
  };

  /* -------------------------------------------------------------------------- */
  /* Document Content Localizations                                             */
  /* -------------------------------------------------------------------------- */
  var DOC_DATA = {
    ar: {
      terms: {
        title: "شروط الخدمة",
        subtitle:
          "الشروط الرسمية التي تحكم حسابات اللاعبين، برمجيات العميل، معايير اللعب النظيف، واستخدام السيرفر عبر FreeFireServer.",
        summaryTitle: "ملخص الشروط بلغة مبسطة",
        summaryText:
          "سيرفر FreeFireServer (KYZE) هو محاكي سيرفر خاص مجاني وغير تجاري تم إنشاؤه للأبحاث، والتجارب الشبكية، ولعب المجتمع. باستخدامك لبواباتنا، أو تحميلك لملفات العميل، أو توليد مفاتيح الوصول، أو الانضمام إلى المباريات، فإنك توافق على الالتزام بقواعد اللعب النظيف، وتجنب الغش أو استغلال الثغرات، وتدرك أن هذا المشروع مجتمعي مستقل تماماً وغير تابع لشركة Garena.",
        sections: [
          {
            id: "introduction",
            title: "1. المقدمة ونظرة عامة",
            heading: "المقدمة ونظرة عامة",
            html: '<p>مرحباً بك في <strong>FreeFireServer</strong> (الذي يعمل تحت العلامة التجارية <strong>PROJECT KYZE</strong>، والمشار إليه هنا بـ "FreeFireServer" أو "KYZE" أو "نحن"). تشكل شروط الخدمة هذه ("الشروط") اتفاقية ملزمة قانونياً بينك ("المستخدم" أو "اللاعب" أو "أنت") وبين مشغلي FreeFireServer.</p><p>تحكم هذه الشروط وصولك واستخدامك لجميع المواقع الإلكترونية، ونقاط نهاية المصادقة، وأنظمة توليد مفاتيح الوصول، ومستودعات تحميل العميل، وتكاملات بوت Discord، وبنية خوادم الألعاب الفورية المرتبطة بـ FreeFireServer (يُشار إليها مجتمعة باسم "الخدمة").</p><p>يرجى قراءة هذه الشروط بعناية قبل الوصول إلى أي جزء من الخدمة أو استخدامه. إذا كنت لا توافق على أي بند وارد هنا، فيجب عليك التوقف فوراً عن كل وصول وإلغاء تثبيت أي برنامج عميل مرتبط.</p>',
          },
          {
            id: "acceptance",
            title: "2. قبول الشروط",
            heading: "قبول الشروط",
            html: '<p>من خلال إنشاء حساب، أو المصادقة عبر Discord OAuth2، أو إنشاء مفاتيح الوصول، أو تنزيل تصحيحات اللعبة أو ملفات APK، أو توصيل عميل اللعبة بعناوين خوادم TCP/UDP الخاصة بنا، فإنك تقر بأنك قد قرأت وفهمت ووافقت على الالتزام بهذه الشروط وبـ <a href="/legal/privacy-policy">سياسة الخصوصية</a> و <a href="/legal/cookie-policy">سياسة ملفات تعريف الارتباط</a> المرافقة لها.</p><p>يُعد استمرارك في التفاعل مع الخدمة بعد نشر أي تعديلات على هذه الشروط بمثابة موافقتك الصريحة والكاملة على تلك الشروط المعدلة.</p>',
          },
          {
            id: "eligibility",
            title: "3. الأهلية وسياسة العمر",
            heading: "الأهلية وسياسة العمر",
            html: "<p>يجب ألا يقل عمرك عن 13 عاماً (أو الحد الأدنى للسن القانوني المطلوب في بلد إقامتك للموافقة على الخدمات الرقمية عبر الإنترنت) لاستخدام الخدمة. إذا كان عمرك بين 13 عاماً وسن الرشد القانوني في ولايتك القضائية، فإنك تقر بأن والدك أو ولي أمرك القانوني قد راجع ووافق على هذه الشروط نيابة عنك.</p><p>الخدمة غير مخصصة للأطفال دون سن 13 عاماً، ونحن لا نسمح عن علم بإنشاء حسابات أو جمع معلومات من أفراد دون هذا السن.</p>",
          },
          {
            id: "service-description",
            title: "4. وصف الخدمة",
            heading: "وصف الخدمة",
            html: '<p>يوفر FreeFireServer بيئة خادم ألعاب متعددة اللاعبين مستقلة وطبقة ترجمة بروتوكول مصممة للتفاعل مع إصدارات العميل المتوافقة للأبحاث التعليمية، واختبار زمن الوصول (البينج)، ومباريات الألعاب المخصصة. تشمل ميزات الخدمة:</p><ul><li><strong>مصادقة الحساب والاقتران:</strong> التسجيل عبر الويب، والتحقق من بيانات الاعتماد، وربط حساب Discord OAuth.</li><li><strong>دورة حياة مفتاح الوصول:</strong> التحقق من المسار وإنشاء مفاتيح مؤقتة للسماح بدخول جلسات الخادم.</li><li><strong>المطابقة واللعب المباشر:</strong> توجيه المباريات عبر Protobuf، وإدارة غرف الانتظار (Lobby)، وإنشاء الغرف، ونقل اللعب عبر TCP/UDP.</li><li><strong>توزيع العميل:</strong> حزم تنزيل APK/XAPK مهيأة للاتصال بالسيرفر الخاص.</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>سياسة غير تجارية: لا توجد مشتريات داخل اللعبة أو اشتراكات</span></div><p>يعمل FreeFireServer حصرياً على أساس مجاني وغير تجاري. نحن لا نبيع عملات داخل اللعبة، أو جواهر افتراضية، أو بطاقات اشتراك، أو امتيازات مدفوعة مقابل أموال حقيقية. أي موقع أو فرد يدعي بيع عناصر مدفوعة نيابة عن FreeFireServer هو جهة احتيالية.</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. الحسابات وأمان المصادقة",
            heading: "الحسابات وأمان الحساب",
            html: "<p>للوصول إلى ميزات معينة في الخدمة، قد يُطلب منك تسجيل حساب باستخدام اسم مستخدم وكلمة مرور فريدين أو المصادقة باستخدام حساب Discord الخاص بك.</p><ul><li><strong>سرية بيانات الاعتماد:</strong> أنت مسؤول وحدك عن الحفاظ على سرية بيانات الاعتماد، ورموز المصادقة، ومفاتيح الجلسة الخاصة بك. وتوافق على عدم مشاركة بيانات حسابك مع أي طرف ثالث.</li><li><strong>نشاط الحساب:</strong> تتحمل المسؤولية الكاملة عن جميع الإجراءات، والمباريات الملعوبة، ورسائل الدردشة التي يتم إنشاؤها بموجب بيانات حسابك.</li><li><strong>سياسة الحسابات المتعددة والبوتات:</strong> يُحظر تماماً إنشاء الحسابات الآلية، وحشو بيانات الاعتماد، ونصوص تسجيل البوتات، وسيؤدي ذلك إلى حظر فوري لعنوان الـ IP والشبكة الفرعية.</li><li><strong>الحسابات المخترقة:</strong> إذا كنت تشك في وصول غير مصرح به إلى حسابك أو رمز جلستك، فيجب عليك إبلاغ فريق الإشراف لدينا فوراً عبر سيرفر Discord الرسمي.</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. مفاتيح الوصول والتحقق",
            heading: "مفاتيح الوصول ونظام التحقق",
            html: "<p>قد يتطلب الوصول إلى غرف خادم ألعاب معينة، أو غرف الانتظار، أو الميزات المتقدمة <strong>مفتاح وصول نشط</strong> يتم إنشاؤه من خلال بوابة المفاتيح الخاصة بنا.</p><ul><li>المفاتيح مشفرة رقمياً، وغير قابلة للتحويل، وصالحة فقط للمدة المحددة أو لعدد الجلسات المعين.</li><li>تجاوز آلية التحقق من مفتاح الوصول، أو انتحالها، أو جمعها آلياً، أو هندستها عكسياً يُعد انتهاكاً مباشراً لهذه الشروط.</li><li>نحتفظ بالحق في إلغاء مفاتيح الوصول أو إنهائها أو إعادة إنشائها وفقاً لتقديرنا الخاص للحفاظ على استقرار الخادم وأمانه.</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. تحميل العميل والبرمجيات",
            heading: "تنزيل العميل وسلامة البرمجيات",
            html: "<p>قد نوفر إمكانية الوصول إلى حزم العميل (مثل ملفات APK أو XAPK) المهيأة مسبقاً مع تجاوزات عنوان الخادم لتمكين الاتصال ببنيتنا التحتية.</p><ul><li>يتم توفير حزم العميل فقط للتوافق مع FreeFireServer وللترفيه الشخصي غير التجاري.</li><li>أنت توافق على تثبيت ملفات العميل فقط من بواباتنا الرسمية (مثل <code>download.zyron.site</code>) لضمان سلامتها وتجنب مخاطر البرمجيات الخبيثة.</li><li>أنت تقر بأن تشغيل حزم التطبيقات المعدلة على جهاز Android أو المحاكي الخاص بك يتم على مسؤوليتك وتقديرك الخاص.</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. اللعب النظيف وقواعد السلوك",
            heading: "اللعب النظيف وسلوك المجتمع",
            html: "<p>يلتزم FreeFireServer بتوفير بيئة تنافسية وممتعة ومحترمة لجميع اللاعبين. عند التواصل في غرف الانتظار، أو الدردشة داخل اللعبة، أو قنوات Discord المجتمعية، فإنك توافق على:</p><ul><li>معاملة جميع اللاعبين والمشرفين وفريق العمل بلباقة واحترام.</li><li>الامتناع عن خطاب الكراهية، أو المضايقة، أو التمييز، أو التنمر، أو التهديد، أو السلوك المسيء.</li><li>الحفاظ على أخلاقيات اللعب النظيف أثناء المطابقة وبطولات الغرف المخصصة.</li><li>الإبلاغ الفوري لفريق التطوير عن أي أخطاء برمجية أو ثغرات غير مقصودة بدلاً من استغلالها في المباريات المباشرة.</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. الأنشطة المحظورة",
            heading: "الأنشطة المحظورة بشكل صارم",
            html: "<p>الانخراط في أي من الأنشطة التالية سيؤدي إلى إنهاء حسابك فوراً وبشكل دائم، وإلغاء مفاتيح الوصول، وإدراج جهازك/عنوان IP الخاص بك في القائمة السوداء:</p><ul><li><strong>الغش وحقن الذاكرة:</strong> استخدام برامج Aimbot، أو Wallhack، أو تعديلات السرعة، أو الطيران، أو إطلاق النار التلقائي على الرأس، أو أدوات حقن الذاكرة (مثل GameGuardian أو ملفات libil2cpp المعدلة)، أو النصوص المخصصة التي تغير ميكانيكا اللعبة.</li><li><strong>الهجمات على البنية التحتية:</strong> شن أو المساعدة في أو المشاركة في هجمات حجب الخدمة (DoS/DDoS)، أو هجمات الإغراق، أو استنزاف المنافذ التي تستهدف منافذ الخادم (بما في ذلك 19132، 19133، 19134، 8084، أو نقاط نهاية API للويب).</li><li><strong>إساءة استخدام البروتوكول وحقن الحزم:</strong> صياغة حزم protobuf احتيالية، أو تزوير معرفات اللاعبين، أو تزييف نتائج المباريات، أو استغلال اتصالات مقابس TCP/UDP.</li><li><strong>الانتحال والهندسة الاجتماعية:</strong> انتحال صفة مسؤولي FreeFireServer، أو المطورين، أو المشرفين، أو موظفي Garena.</li><li><strong>الاستغلال التجاري:</strong> بيع أو تأجير أو ترخيص من الباطن أو تحقيق الدخل من مفاتيح الوصول أو الحسابات أو أدوات الخادم الخاص لتحقيق مكاسب مالية.</li><li><strong>التوزيع الضار:</strong> توزيع إصدارات ألعاب مصابة، أو برامج طروادة، أو برامج فدية، أو مسجلات لوحة المفاتيح مدمجة مع أدوات العميل الخاصة بنا.</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. الملكية الفكرية",
            heading: "الملكية الفكرية وإخلاء مسؤولية عدم التبعية",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>إشعار العلامات التجارية الرسمي وحقوق الطرف الثالث</span></div><p><strong>FreeFireServer (PROJECT KYZE) هو مشروع بحثي مستقل وغير تجاري.</strong> وهو غير تابع أو مصرح به أو مدعوم أو معتمد أو متصل بأي شكل من الأشكال بشركة <strong>Garena International I Private Limited</strong> أو <strong>Sea Limited</strong> أو أي من الشركات التابعة لها.</p></div><p>إن "Free Fire" و "Garena" وجميع عناوين الألعاب والشعارات ونماذج الشخصيات والأصول الصوتية والرسوم المتحركة والأعمال الفنية المرئية المرتبطة بها هي علامات تجارية مسجلة ومواد محمية بحقوق الطبع والنشر مملوكة حصرياً لشركة Garena International ومرخصيها المعنيين.</p><p>تظل جميع منطق خادم الخلفية المخصص، وتطبيقات ترجمة البروتوكول، وبنى التوافق، وبوابات الويب، والوثائق التي كتبها مجتمع FreeFireServer ملكية فكرية للمساهمين في المشروع ويتم توزيعها بموجب مبادئ المجتمع المفتوح.</p>',
          },
          {
            id: "service-availability",
            title: "11. توفر الخدمة والصيانة",
            heading: "توفر الخدمة والتعديلات",
            html: "<p>بينما نسعى جاهدين لتحقيق وقت تشغيل عالٍ وزمن وصول منخفض للخادم، يتم توفير FreeFireServer على أساس مجتمعي تجريبي. نحن لا نضمن توفر الخدمة دون انقطاع أو خلوها من الأخطاء أو استمرارها بشكل دائم.</p><p>نحتفظ بالحق في تعديل أو تعليق أو خفض سرعة أو إعادة تشغيل أو التوقف نهائياً عن أي ميزة أو عقدة خادم أو الخدمة بأكملها في أي وقت، مع أو بدون إشعار مسبق، لأسباب تشمل على سبيل المثال لا الحصر الصيانة أو تحديثات البروتوكول أو ترحيل البنية التحتية أو التعزيز الأمني.</p>",
          },
          {
            id: "suspension-termination",
            title: "12. التعليق وإنهاء الخدمة",
            heading: "تعليق الحساب وإنهاء الخدمة",
            html: "<p>نحتفظ بالحق في تعليق حسابك مؤقتاً أو إنهائه نهائياً، وحظر معرف اللاعب (UID) الخاص بك، وإلغاء مفاتيح الوصول النشطة، وحظر عنوان IP الخاص بشبكتك في أي وقت دون أي مسؤولية قانونية، إذا:</p><ul><li>انتهكت أي بند من بنود هذه الشروط أو السياسات المرافقة لها.</li><li>تسببت حركة مرور شبكتك في عدم استقرار أو فقدان كبير للحزم أو اضطرابات في الخادم.</li><li>حاولت استغلال ثغرات أمنية أو تجاوز آليات مكافحة الغش.</li><li>طُلب ذلك من قِبل جهات إنفاذ القانون أو بموجب طلبات قانونية مشروعة.</li></ul><p>يمكنك إنهاء اتفاقيتك مع FreeFireServer في أي وقت عن طريق التوقف عن استخدام الخدمة وطلب حذف سجل حسابك من خلال فريق الدعم لدينا.</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. إخلاء المسؤولية عن الضمانات",
            heading: "إخلاء المسؤولية عن الضمانات",
            html: '<p>إلى أقصى حد يسمح به القانون المعمول به، يتم توفير الخدمة، بما في ذلك جميع البرمجيات ومفاتيح الوصول والخوادم والمحتوى، بشكل صارم على أساس <strong>"كما هي" (AS IS)</strong> و <strong>"كما هي متوفرة" (AS AVAILABLE)</strong>، دون أي ضمانات من أي نوع، سواء كانت صريحة أو ضمنية أو قانونية أو غير ذلك.</p><p>نحن نخلي مسؤوليتنا صراحةً عن جميع الضمانات المتعلقة بصلاحية العرض في السوق، والملاءمة لغرض معين، والملكية، والدقة، والأمان، والتكامل النظامي، وعدم الانتهاك. نحن لا نضمن أن الخدمة ستلبي متطلباتك، أو تعمل دون انقطاع، أو تخلو من الأخطاء، أو تتوافق مع كل جهاز Android أو محاكي.</p>',
          },
          {
            id: "limitation-liability",
            title: "14. حدود المسؤولية القانونية",
            heading: "حدود المسؤولية القانونية",
            html: "<p>إلى أقصى حد يسمح به القانون المعمول به، لن يتحمل المشغلون أو المطورون أو المشرفون أو المساهمون أو مزودو الاستضافة لـ FreeFireServer بأي حال من الأحوال المسؤولية عن أي أضرار غير مباشرة أو عرضية أو خاصة أو تبعية أو تحذيرية، بما في ذلك على سبيل المثال لا الحصر:</p><ul><li>فقدان تقدم اللعبة، أو التصنيفات، أو الإحصائيات الافتراضية، أو مفاتيح التنشيط.</li><li>أعطال الأجهزة، أو انهيار نظام التشغيل، أو تلف البيانات.</li><li>الوصول غير المصرح به أو التغيير أو الاعتراض لعمليات الإرسال أو بيانات حسابك.</li><li>انقطاع الخدمة أو بطء الشبكة أو توقف الخادم.</li></ul><p>نظراً لأن الخدمة تُقدم مجاناً بنسبة 100%، فإن إجمالي مسؤوليتنا الإجمالية الناشئة عن هذه الشروط أو المتعلقة بها أو استخدامك للخدمة لن يتجاوز الصفر دولار أمريكي (0.00 دولار أمريكي).</p>",
          },
          {
            id: "indemnification",
            title: "15. التعويض",
            heading: "التعويض وإبراء الذمة",
            html: "<p>أنت توافق على الدفاع عن FreeFireServer ومسؤوليه ومطوريه ومتطوعي المجتمع وتعويضهم وحمايتهم من وضد أي مطالبات ومسؤوليات وأضرار وخسائر وتكاليف ونفقات (بما في ذلك الرسوم القانونية وأتعاب المحاماة المعقولة) الناشئة عن أو المرتبطة بأي شكل من الأشكال بـ:</p><ul><li>وصولك إلى الخدمة أو استخدامك لها؛</li><li>انتهاكك لأي بند من بنود هذه الشروط؛</li><li>انتهاكك لأي حقوق ملكية فكرية أو خصوصية لطرف ثالث؛ أو</li><li>أي سلوك ضار أو نشر لبرامج غش أو تعطيل للبنية التحتية ناجم عن جلسة العميل الخاصة بك.</li></ul>",
          },
          {
            id: "governing-law",
            title: "16. القانون المعمول به وحل النزاعات",
            heading: "القانون المعمول به وحل النزاعات",
            html: "<p>يتم تفسير هذه الشروط وتطبيقها وفقاً للمبادئ الدولية العامة لقانون العقود وأعراف مجتمع البرمجيات مفتوحة المصدر، دون تطبيق أي قواعد لتنازع القوانين.</p><p>في حالة حدوث أي نزاع أو خلاف أو مطالبة تنشأ عن الخدمة أو تتعلق بها، فإنك توافق على محاولة الحل الودي أولاً عن طريق إرسال وصف مفصل للشكوى إلى فريق الإشراف والإدارة لدينا عبر Discord أو البريد الإلكتروني.</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. تعديلات هذه الشروط",
            heading: "تعديلات هذه الشروط",
            html: '<p>نحتفظ بالحق في مراجعة هذه الشروط أو تحديثها أو تعديلها وفقاً لتقديرنا. عند إجراء أي تغييرات، سنقوم بتحديث تاريخ "آخر تحديث" في أعلى هذه الصفحة. بالنسبة للتعديلات الجوهرية، قد نقدم إشعاراً بارزاً على بوابة الويب الخاصة بنا أو خادم Discord المجتمعي.</p><p>إن استمرارك في استخدام الخدمة بعد نشر الشروط المحدثة يؤكد موافقتك الملزمة على التعديلات.</p>',
          },
          {
            id: "contact-information",
            title: "18. معلومات التواصل",
            heading: "معلومات الاتصال والدعم",
            html: '<p>إذا كانت لديك أي أسئلة أو إشعارات قانونية أو ملاحظات بخصوص شروط الخدمة هذه، يرجى التواصل مع فريقنا عبر قنواتنا الرسمية:</p><ul><li><strong>بريد الدعم الرسمي:</strong> <code>support@zyron.site</code></li><li><strong>الاستفسارات القانونية والانتهاكات:</strong> <code>legal@zyron.site</code></li><li><strong>سيرفر Discord المجتمعي:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "سياسة الخصوصية",
        subtitle:
          "تعرف على كيفية جمع وحماية ومعالجة FreeFireServer للبيانات التقنية وبيانات اعتماد اللاعب وبيانات قياس اتصال السيرفر.",
        summaryTitle: "ملخص الخصوصية في لمحة سريعة",
        summaryText:
          "يلتزم FreeFireServer بمبدأ تقليل جمع البيانات الصارم. نحن نجمع فقط المعرفات التقنية الضرورية لتسجيل حسابك، وتوجيه اتصالات التوافق الخاصة بك، ومنع إساءة استخدام البوتات، وحماية بنية الخادم التحتية. نحن لا نبيع بياناتك الشخصية، ولا نقوم بالتوصيف الإعلاني، ولا نجمع معلومات الدفع.",
        sections: [
          {
            id: "introduction",
            title: "1. المقدمة وفلسفة الخصوصية",
            heading: "المقدمة وفلسفة الخصوصية",
            html: '<p>توضح سياسة الخصوصية هذه كيف يقوم <strong>FreeFireServer</strong> (الذي يعمل باسم <strong>PROJECT KYZE</strong>، والمشار إليه بـ "نحن") بمعالجة وحماية وتخزين المعلومات الشخصية والتقنية التي يتم جمعها عند وصولك إلى بوابات المصادقة، وخدمات مفاتيح الوصول، ومستودعات تحميل العميل، وتكاملات Discord، وخوادم الألعاب الفورية.</p><p>نحن نؤمن بأن الخصوصية معيار أساسي. تم تصميم بنية خادمنا الخلفية وفقاً لمبادئ <em>الخصوصية حسب التصميم</em>: فنحن نجمع فقط البيانات المطلوبة بشكل صارم لتوفير محاكاة خادم ألعاب متعددة اللاعبين موثوقة، وفرض نزاهة مكافحة الغش، والتخفيف من تهديدات حجب الخدمة.</p>',
          },
          {
            id: "information-collected",
            title: "2. المعلومات التي نجمعها",
            heading: "المعلومات التي نجمعها",
            html: '<p>نحن لا نجمع بيانات ديموغرافية حساسة، أو بطاقات هوية حكومية، أو عناوين فعلية، أو بيانات مالية. تندرج المعلومات التي نعالجها ضمن ثلاث فئات متميزة:</p><h3>أ. المعلومات التي تقدمها طواعية</h3><ul><li><strong>بيانات اعتماد الحساب:</strong> عند التسجيل المباشر، نجمع اسم المستخدم الذي اخترته، واللقب داخل اللعبة، وكلمة المرور المشفرة رقمياً مع ملح التشفير (Salt). نحن لا نخزن كلمات المرور كنص صريح أبداً.</li><li><strong>بيانات ملف تعريف Discord OAuth:</strong> إذا اخترت الربط أو المصادقة عبر Discord OAuth2، فإننا نتلقى معرف مستخدم Discord الخاص بك، واسم المستخدم/الصورة الرمزية، وعنوان البريد الإلكتروني المؤكد فقط لإنشاء حساب اللاعب واقترانه.</li><li><strong>مراسلات الدعم المجتمعي:</strong> إذا اتصلت بفريقنا عبر Discord أو البريد الإلكتروني، فإننا نحتفظ بسجل رسائلك وعنوان الاتصال لحل استفسارك.</li></ul><h3>ب. المعلومات التقنية والبنية التحتية</h3><ul><li><strong>معرفات الشبكة:</strong> عنوان بروتوكول الإنترنت (IP)، وأرقام المنافذ، والطوابع الزمنية للاتصال، وقياسات زمن الوصول/البينج المسجلة أثناء مصافحة مقابس TCP/UDP.</li><li><strong>البيانات الوصفية للعميل والبروتوكول:</strong> معرف إصدار العميل (مثل <code>1.70.x</code>)، ورموز تسلسل الحزم، وترويسات بنية الجهاز المقدمة بواسطة ملف اللعبة أثناء التفاوض مع الخادم.</li><li><strong>سجلات أمان الخادم:</strong> عدادات تقييد المعدل، وتوقيعات طلبات HTTP، وتشخيصات الأخطاء التي تم إنشاؤها لاكتشاف حمولات الاستغلال أو هجمات إعادة الإرسال أو إغراق المنافذ.</li></ul><h3>ج. بيانات مفاتيح الوصول والتحقق</h3><ul><li><strong>تجزئات مفاتيح الوصول:</strong> تجزئات مفاتيح أبجدية رقمية مؤقتة يتم إنشاؤها عبر بوابة المفاتيح، ومرتبطة بالطوابع الزمنية للتنشيط وحالة التحقق من إكمال المسار.</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>لا يتم جمع أي معلومات مالية أو متعلقة بالدفع</span></div><p>لا يقوم FreeFireServer بمعالجة بطاقات الائتمان أو بطاقات الخصم أو الحسابات المصرفية أو المحافظ الرقمية. نحن لا نبيع عناصر افتراضية أو اشتراكات، ولن نطلب منك أبداً تفاصيلك المالية أو بيانات الدفع.</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. كيف نجمع المعلومات",
            heading: "كيف نجمع المعلومات",
            html: "<p>يتم جمع المعلومات من خلال الآليات التالية:</p><ul><li><strong>إدخال المستخدم المباشر:</strong> عند إرسال النماذج على بوابة التسجيل الخاصة بنا أو إدخال مفاتيح الوصول.</li><li><strong>تكاملات واجهة برمجة تطبيقات OAuth2:</strong> يتم استلامها من Discord Inc. عندما تسمح لتطبيق FreeFireServer OAuth.</li><li><strong>اتصالات الشبكة التلقائية:</strong> يتم إرسالها تلقائياً بواسطة متصفحك أو تطبيق عميل اللعبة عند التواصل مع نقاط نهاية REST وخوادم الوكيل العكسي وخوادم المطابقة.</li></ul>",
          },
          {
            id: "purpose-of-processing",
            title: "4. أغراض المعالجة والأسس القانونية",
            heading: "أغراض المعالجة والأسس القانونية",
            html: "<p>نحن نعالج بياناتك بدقة بموجب الأغراض المشروعة التالية:</p><ul><li><strong>توفير اللعب والمطابقة:</strong> مصادقة جلسة اللاعب، والتحقق من أذونات الوصول، وإقران غرف الانتظار، وبث مواقع اللاعبين وحالة اللعبة عبر المباريات.</li><li><strong>أمان الحساب:</strong> التحقق من بيانات الاعتماد، وإدارة انتهاء صلاحية الرموز، ومنع هجمات حشو بيانات الاعتماد.</li><li><strong>مكافحة الغش وفرض اللعب النظيف:</strong> تحليل بنية الحزم وتسويات المباريات لاكتشاف خطافات aimbot وحقن الذاكرة وتعديلات السرعة والتلاعب غير المصرح به بالبروتوكول.</li><li><strong>الدفاع عن الشبكة والاستقرار:</strong> فرض تقييد المعدل، والتخفيف من هجمات حجب الخدمة الموزعة (DDoS)، وحل مشكلات تعطل الخادم.</li></ul>",
          },
          {
            id: "security-measures",
            title: "5. تدابير الأمان والتشفير",
            heading: "تدابير الأمان والتشفير",
            html: "<p>نحن نطبق ضوابط إدارية وتقنية وتشفيرية قوية لحماية بياناتك من الوصول غير المصرح به أو الفقدان أو التغيير:</p><ul><li><strong>التشفير أثناء النقل:</strong> يتم تشفير جميع زيارات الويب واتصالات API بشكل صارم باستخدام بروتوكولات TLS 1.2 و TLS 1.3 مع مجموعات تشفير حديثة.</li><li><strong>التجزئة التشفيرية لكلمات المرور:</strong> يتم تحويل كلمات المرور باستخدام خوارزميات تجزئة مملحة متوافقة مع معايير الصناعة (Bcrypt/Argon2). نحن لا نخزن كلمات المرور الأصلية أبداً.</li><li><strong>أمان الرموز والحماية من إعادة الإرسال:</strong> يتم توقيع رموز الجلسات ومعرفات الاقتران رقمياً باستخدام أسرار HMAC-SHA256 مع فترات انتهاء صلاحية قصيرة وحماية من هجمات إعادة الإرسال.</li><li><strong>عزل قواعد البيانات:</strong> يتم عزل جداول المصادقة داخل مخططات مخصصة ومجموعات قواعد بيانات معزولة مع وصول مقيد للشبكة.</li></ul>",
          },
          {
            id: "data-retention",
            title: "6. الاحتفاظ بالبيانات وحذفها",
            heading: "جدول الاحتفاظ بالبيانات والتطهير",
            html: '<p>نحن لا نحتفظ بالمعلومات لفترة أطول من اللازم لتحقيق الأغراض الموضحة في هذه السياسة. يتم تنظيم الجداول الزمنية لدورة حياة البيانات على النحو التالي:</p><div class="table-container"><table class="legal-table"><thead><tr><th>نوع البيانات</th><th>الغرض</th><th>فترة الاحتفاظ</th><th>آلية التطهير</th></tr></thead><tbody><tr><td><strong>ملف تعريف الحساب (UID، اسم المستخدم، معرف Discord)</strong></td><td>مصادقة اللاعب والمخزون</td><td>مدة وجود الحساب النشط</td><td>يتم الحذف عند طلب حذف المستخدم المؤكد</td></tr><tr><td><strong>رموز الاقتران والتحقق المؤقتة</strong></td><td>اقتران الحساب واسترداد المفاتيح</td><td>من 10 إلى 15 دقيقة</td><td>انتهاء صلاحية Redis TTL التلقائي</td></tr><tr><td><strong>تجزئات مفاتيح الوصول</strong></td><td>ترخيص دخول الجلسة</td><td>مدة صلاحية المفتاح (عادة 24 ساعة)</td><td>إلغاء التنشيط التلقائي وتدوير قاعدة البيانات</td></tr><tr><td><strong>سجلات تشخيص الخادم والأخطاء</strong></td><td>التخفيف من DDoS وتصحيح الأعطال</td><td>من 14 إلى 30 يوماً</td><td>التدوير الدوري للسجلات والحذف الدائم</td></tr><tr><td><strong>تجزئات IP لتقييد المعدل ومكافحة الإساءة</strong></td><td>الحماية من الإغراق والقوة الغاشمة</td><td>من 1 إلى 24 ساعة</td><td>إخلاء الذاكرة المؤقتة التلقائي</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. ملفات تعريف الارتباط والتخزين",
            heading: "ملفات تعريف الارتباط والتخزين المحلي",
            html: '<p>نحن نستخدم ملفات تعريف الارتباط الأساسية للمتصفح ورموز التخزين المحلي للحفاظ على جلسة تسجيل الدخول الخاصة بك، ومنع تزوير الطلبات عبر المواقع (CSRF)، وحفظ تفضيلات مظهر واجهة المستخدم الخاصة بك.</p><p>للحصول على تفصيل مفصل لكل ملف تعريف ارتباط ومدته ومزوده وفئته، يرجى مراجعة <a href="/legal/cookie-policy">سياسة ملفات تعريف الارتباط</a> الشاملة الخاصة بنا.</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">إدارة تفضيلات ملفات تعريف الارتباط والخصوصية</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">يمكنك مراجعة تفضيلات ملفات تعريف الارتباط الخاصة بك أو تعديلها أو سحبها في أي وقت.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>خيارات الخصوصية</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. خدمات الطرف الثالث",
            heading: "خدمات الطرف الثالث والبنية التحتية",
            html: '<p>للحفاظ على الأداء والأمان والمصادقة، فإننا نتعامل مع عدد محدود من مزودي الخدمات الموثوقين:</p><ul><li><strong>Discord Inc. (مزود OAuth 2.0):</strong> يسهل تسجيل الدخول الموحد اللامركزي واقتران هوية المجتمع. يخضع لـ <a href="https://discord.com/privacy" target="_blank" rel="noopener noreferrer">سياسة خصوصية Discord</a>.</li><li><strong>Cloudflare Inc. (الأمان و DNS و CDN):</strong> يوفر التخفيف من DDoS، والتخزين المؤقت، وجدار حماية تطبيقات الويب (WAF)، وإنهاء SSL. يخضع لـ <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">سياسة خصوصية Cloudflare</a>.</li><li><strong>Agora.io (حزمة SDK الصوتية الاختيارية داخل اللعبة):</strong> في حالة تمكين الدردشة الصوتية أثناء المباريات، يتم إرسال حزم البث الصوتي عبر قنوات Agora RTC المشفرة.</li><li><strong>شركاء التحقق من مسار المفاتيح / الاختصار:</strong> التحقق من الرموز المؤقتة أثناء إنشاء مفتاح الوصول.</li></ul><p>نحن لا نبيع أو نؤجر أو نشارك معلومات اللاعبين مع وسطاء البيانات أو المسوقين أو المعلنين التابعين لجهات خارجية تحت أي ظرف من الظروف.</p>',
          },
          {
            id: "international-transfers",
            title: "9. النقل الدولي للبيانات",
            heading: "النقل الدولي للبيانات",
            html: "<p>يقوم FreeFireServer بتشغيل خوادم ألعاب عالمية وعقد تسليم محتوى عبر مناطق جغرافية متعددة لتقليل زمن الوصول للاعبين في جميع أنحاء العالم. قد تتم معالجة معلومات الاتصال التقنية الخاصة بك على خوادم موجودة خارج بلد إقامتك.</p><p>بغض النظر عن موقع الخادم، تعمل جميع العقد وفقاً لمعايير التشفير والاحتفاظ الموحدة المفصلة في هذه السياسة.</p>",
          },
          {
            id: "children-privacy",
            title: "10. خصوصية الأطفال",
            heading: "حماية خصوصية الأطفال",
            html: "<p>تعد حماية خصوصية صغار السن أمراً أساسياً. لا يجمع FreeFireServer عن علم معلومات شخصية من الأطفال دون سن 13 عاماً أو يطلبها.</p><p>إذا اكتشفنا أنه تم تسجيل حساب بواسطة مستخدم يقل عمره عن 13 عاماً دون موافقة يمكن التحقق منها من الوالدين، فسنقوم على الفور بحذف سجل الحساب والبيانات المرتبطة به من خوادمنا. إذا كنت تعتقد أن طفلاً دون سن 13 عاماً قد قدم لنا بيانات، يرجى الاتصال بفريقنا فوراً على <code>privacy@zyron.site</code>.</p>",
          },
          {
            id: "user-rights",
            title: "11. حقوقك وحذف البيانات",
            heading: "حقوقك وطلبات حذف البيانات",
            html: "<p>اعتماداً على ولايتك القضائية، قد تكون لديك حقوق محددة فيما يتعلق بمعلوماتك الشخصية، بما في ذلك:</p><ul><li><strong>الحق في الوصول وقابلية النقل:</strong> يمكنك طلب نسخة من المعلومات الشخصية المرتبطة بمعرف اللاعب (UID) الخاص بك.</li><li><strong>الحق في التصحيح:</strong> يمكنك تحديث اسم المستخدم أو بيانات الاعتماد من خلال إعدادات ملفك الشخصي.</li><li><strong>الحق في المحو (حذف الحساب):</strong> يمكنك طلب الحذف الدائم لحساب اللاعب وبيانات اقتران Discord والإحصائيات المخزنة عن طريق الاتصال بفريق الدعم لدينا.</li><li><strong>الحق في سحب الموافقة:</strong> يمكنك سحب تفضيلات ملفات تعريف الارتباط في أي وقت عبر نافذة خيارات الخصوصية.</li></ul><p>لتقديم طلب رسمي لحذف البيانات أو الوصول إليها، أرسل بريداً إلكترونياً إلى <code>privacy@zyron.site</code> مع اسم المستخدم المسجل أو معرف اللاعب. يتم التحقق من الطلبات ومعالجتها خلال 14 يوم عمل.</p>",
          },
          {
            id: "policy-changes",
            title: "12. تغييرات السياسة",
            heading: "تغييرات على سياسة الخصوصية هذه",
            html: '<p>قد نقوم بتحديث سياسة الخصوصية هذه بشكل دوري لتعكس التعديلات التكنولوجية أو ميزات الخادم الجديدة أو المعايير التنظيمية. عند حدوث تغييرات، سنقوم بتحديث الطابع الزمني "آخر تحديث" في أعلى هذا المستند.</p><p>بالنسبة للتعديلات الجوهرية التي تغير كيفية معالجة المعلومات الشخصية، سنقدم إشعاراً واضحاً من خلال بوابة الويب الخاصة بنا أو إعلانات المجتمع.</p>',
          },
          {
            id: "contact-privacy",
            title: "13. التواصل بشأن الخصوصية",
            heading: "معلومات الاتصال بالخصوصية",
            html: '<p>إذا كانت لديك أسئلة أو استفسارات أو طلبات بخصوص سياسة الخصوصية هذه أو ممارسات معالجة البيانات لدينا، يرجى الاتصال بفريق الخصوصية وحماية البيانات لدينا:</p><ul><li><strong>بريد مسؤول الخصوصية:</strong> <code>privacy@zyron.site</code></li><li><strong>الدعم العام:</strong> <code>support@zyron.site</code></li><li><strong>سيرفر Discord المجتمعي:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      cookies: {
        title: "سياسة ملفات تعريف الارتباط (الكوكيز)",
        subtitle:
          "تعرف على كيفية استخدام FreeFireServer لملفات تعريف الارتباط الضرورية والتخزين المحلي لتأمين جلسات اللاعب وحفظ تفضيلات الواجهة.",
        summaryTitle: "ممارسات ملفات تعريف الارتباط بإيجاز",
        summaryText:
          "يستخدم FreeFireServer فقط ملفات تعريف الارتباط والتخزين المحلي للمتصفح الضروريين للمصادقة، والتحقق الأمني، وحفظ تفضيلات المظهر المرئي. نحن لا نستخدم أدوات التتبع الإعلاني التابعة لجهات خارجية، أو بكسلات التسويق، أو ملفات تعريف الارتباط لجمع البيانات التجارية. يمكنك ضبط الإعدادات الاختيارية في أي وقت باستخدام نافذة التفضيلات المدمجة لدينا.",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. ما هي ملفات الكوكيز والتخزين؟",
            heading: "ما هي ملفات تعريف الارتباط وتقنيات التخزين على الويب؟",
            html: "<p><strong>ملفات تعريف الارتباط (Cookies)</strong> هي ملفات نصية أبجدية رقمية صغيرة يتم وضعها على جهاز الكمبيوتر أو الهاتف الذكي أو الجهاز اللوحي الخاص بك بواسطة المواقع التي تزورها. يتم استخدامها على نطاق واسع بواسطة منصات الويب الحديثة لجعل المواقع تعمل بكفاءة، والاحتفاظ بتفضيلات المستخدم، وتوفير أمان الجلسة.</p><p>بالإضافة إلى ملفات تعريف الارتباط القياسية HTTP، تستخدم تطبيقات الويب الحديثة تقنيات تخزين الويب ذات الصلة:</p><ul><li><strong>التخزين المحلي (<code>localStorage</code>):</strong> تخزين المتصفح الذي يحتفظ بالبيانات عبر علامات تبويب المتصفح وجلساته حتى يتم مسحها عن قصد بواسطة المستخدم أو البرنامج. يُستخدم بشكل أساسي للتفضيلات طويلة المدى مثل الوضع الداكن وحالة الموافقة على ملفات تعريف الارتباط.</li><li><strong>تخزين الجلسة (<code>sessionStorage</code>):</strong> تخزين المتصفح الذي تنتهي صلاحيته تلقائياً بمجرد إغلاق علامة تبويب المتصفح أو النافذة الحالية. يُستخدم لتدفقات الاقتران المؤقتة.</li></ul>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. كيف نستخدم تقنيات التخزين",
            heading: "كيف يستخدم FreeFireServer تقنيات التخزين",
            html: "<p>نحن نستخدم ملفات تعريف الارتباط وتخزين المتصفح بشكل صارم لأغراض وظيفية ومشروعة:</p><ul><li><strong>مصادقة الجلسة:</strong> الحفاظ على حالتك المصادق عليها أثناء التنقل بين لوحات تحكم اللاعب وصفحات مفاتيح الوصول.</li><li><strong>مكافحة إساءة الاستخدام والأمان:</strong> منع تزوير الطلبات عبر المواقع (CSRF)، وهجمات إعادة الإرسال، وأتمتة البوتات أثناء التسجيل والتحقق من المفاتيح.</li><li><strong>تخصيص الواجهة:</strong> تذكر نظام الألوان المختار (الوضع الداكن / الفاتح) وإعدادات الصوت.</li><li><strong>ذاكرة الموافقة:</strong> تخزين اختيارات شعار ملفات تعريف الارتباط حتى لا تتم مطالبتك بشكل متكرر عند كل تحميل للصفحة.</li></ul>",
          },
          {
            id: "cookie-inventory",
            title: "3. قائمة الكوكيز النشطة",
            heading: "قائمة ملفات تعريف الارتباط ومفاتيح التخزين النشطة",
            html: '<p>يوضح الجدول التالي ملفات تعريف الارتباط الدقيقة ومفاتيح التخزين المستخدمة عبر بوابات الويب الخاصة بـ FreeFireServer:</p><div class="table-container"><table class="legal-table"><thead><tr><th>المفتاح / الاسم</th><th>النوع</th><th>المزود</th><th>الغرض</th><th>المدة</th><th>الفئة</th></tr></thead><tbody><tr><td><code>kyze_session</code> / <code>token</code></td><td>HTTP Cookie / LocalStorage</td><td>FreeFireServer (طرف أول)</td><td>يخزن رمز JWT المشفر للحفاظ على مصادقة اللاعب عبر لوحات التحكم.</td><td>30 يوماً</td><td><span class="section-num" style="font-size: 11px;">ضروري</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>LocalStorage / Cookie</td><td>FreeFireServer (طرف أول)</td><td>يسجل تفضيلات الموافقة على فئات ملفات تعريف الارتباط (ضروري / تحليلات / تسويق).</td><td>180 يوماً</td><td><span class="section-num" style="font-size: 11px;">ضروري</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer (طرف أول)</td><td>يحفظ تفضيلات سمة واجهة المستخدم (الوضع الداكن / الوضع الفاتح) والمؤثرات الصوتية.</td><td>دائم</td><td><span class="section-num" style="font-size: 11px;">وظيفي</span></td></tr><tr><td><code>pair_id</code> / <code>guest_id</code></td><td>SessionStorage</td><td>FreeFireServer (طرف أول)</td><td>معرف مؤقت يُستخدم أثناء مصادقة Discord OAuth واقتران التسجيل.</td><td>الجلسة فقط</td><td><span class="section-num" style="font-size: 11px;">ضروري</span></td></tr><tr><td><code>__cf_bm</code> / <code>cf_clearance</code></td><td>HTTP Cookie</td><td>Cloudflare (CDN طرف ثالث)</td><td>رمز إدارة بوتات Cloudflare يُستخدم للتمييز بين البشر وبوتات الهجوم الآلية.</td><td>30 دقيقة – 1 سنة</td><td><span class="section-num" style="font-size: 11px;">أمان</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. فئات ملفات تعريف الارتباط",
            heading: "فئات ملفات تعريف الارتباط",
            html: '<h3>أ. ملفات تعريف الارتباط الضرورية للغاية (مفعلة دائماً)</h3><p>تعد ملفات تعريف الارتباط هذه ضرورية للتشغيل الأساسي لموقعنا الإلكتروني وبوابات الألعاب. وبدون هذه الملفات، لا يمكن للخدمات مثل تسجيل الدخول واسترداد مفاتيح الوصول والتخفيف من DDoS أن تعمل. لا يمكن إلغاء تنشيطها.</p><h3>ب. ملفات تعريف الارتباط الوظيفية والتفضيلات (اختيارية)</h3><p>تسمح ملفات تعريف الارتباط هذه لموقعنا بتذكر الاختيارات التي تقوم بها (مثل تفضيل الوضع الداكن، أو تبديل تخطيط واجهة المستخدم، أو إعدادات الصوت) لتوفير تجربة مستخدم محسنة وشخصية.</p><h3>ج. ملفات تعريف ارتباط التحليلات والأداء (اختيارية ومعطلة افتراضياً)</h3><p>تساعدنا هذه الملفات على فهم حركة الزوار الإجمالية، وفترات تحميل الصفحة، ومعدلات الأخطاء حتى نتمكن من تحسين أداء الخادم. يتم إخفاء هوية جميع قياسات التحليلات بشكل صارم دون إنشاء ملفات تعريف فردية.</p><h3>د. ملفات تعريف الارتباط الإعلانية والتسويقية (غير مستخدمة)</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>صفر أدوات تتبع للإعلانات التجارية</span></div><p>لا ينشر FreeFireServer ملفات تعريف ارتباط لتتبع الإعلانات التجارية، أو بكسلات Google AdSense، أو أدوات تتبع Facebook Pixel، أو إشارات التسويق السلوكي.</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. إدارة التفضيلات",
            heading: "إدارة تفضيلات ملفات تعريف الارتباط الخاصة بك",
            html: '<p>لديك سيطرة كاملة على ملفات تعريف الارتباط الاختيارية. يمكنك فتح نافذة تفضيلات ملفات تعريف الارتباط المخصصة في أي وقت بالنقر فوق الزر أدناه أو عبر رابط "خيارات الخصوصية" في أسفل أي صفحة:</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">نافذة إعدادات ملفات تعريف الارتباط التفاعلية</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">قم بتبديل الفئات الاختيارية أو تحديث إعدادات موافقتك على الفور.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>فتح تفضيلات ملفات تعريف الارتباط</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. التحكم عبر إعدادات المتصفح",
            heading: "عناصر التحكم في ملفات تعريف الارتباط على مستوى المتصفح",
            html: '<p>بالإضافة إلى مدير التفضيلات على موقعنا، تمكنك معظم متصفحات الويب من حظر ملفات تعريف الارتباط أو حذفها أو إدارتها من خلال إعدادات التكوين الخاصة بها:</p><ul><li><strong>Google Chrome:</strong> الإعدادات &gt; الخصوصية والأمان &gt; ملفات تعريف الارتباط للطرف الثالث.</li><li><strong>Mozilla Firefox:</strong> الإعدادات &gt; الخصوصية والأمان &gt; ملفات تعريف الارتباط وبيانات الموقع.</li><li><strong>Apple Safari:</strong> التفضيلات &gt; الخصوصية &gt; إدارة بيانات موقع الويب.</li><li><strong>Microsoft Edge:</strong> الإعدادات &gt; ملفات تعريف الارتباط وأذونات الموقع &gt; إدارة وحذف ملفات تعريف الارتباط وبيانات الموقع.</li><li><strong>Brave Browser:</strong> توفر دروع Brave حظراً مدمجاً لملفات تعريف الارتباط والمتتبعات الخاصة بالطرف الثالث افتراضياً.</li></ul><p style="font-size: 13px; color: var(--text-faint);"><em>ملاحظة:</em> قد يؤدي تعطيل ملفات تعريف الارتباط الضرورية للغاية في متصفحك إلى فشل جلسات المصادقة ومنعك من تسجيل الدخول أو إنشاء مفاتيح الوصول.</p>',
          },
          {
            id: "third-party-cookies",
            title: "7. تقنيات الطرف الثالث",
            heading: "تقنيات الطرف الثالث وشبكات تسليم المحتوى (CDN)",
            html: "<p>عندما تزور مواقعنا الإلكترونية، توفر بعض خدمات الطرف الثالث إمكانات أساسية للبنية التحتية:</p><ul><li><strong>Cloudflare:</strong> تعين Cloudflare ملفات تعريف ارتباط أمان أساسية (<code>__cf_bm</code>) لتحديد حركة المرور الضارة وحماية خوادمنا الأصلية من هجمات DDoS للطبقة 7.</li><li><strong>Discord OAuth:</strong> عند المصادقة عبر Discord، قد يعين Discord ملفات تعريف ارتباط الجلسة على نطاقه الخاص (<code>discord.com</code>) لإدارة حالة تسجيل الدخول على منصته.</li></ul>",
          },
          {
            id: "retention-duration",
            title: "8. مدة التخزين والانتهاء",
            heading: "مدة التخزين وانتهاء الصلاحية",
            html: "<p>يتم مسح ملفات تعريف ارتباط الجلسة تلقائياً عند إغلاق متصفح الويب الخاص بك. تظل ملفات تعريف الارتباط الدائمة وسجلات التخزين المحلي على جهازك طوال مدتها المحددة (مثل 180 يوماً لتفضيلات ملفات تعريف الارتباط) أو حتى تقوم بمسح ذاكرة التخزين المؤقت وملفات تعريف الارتباط بالمتصفح يدوياً.</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. تغييرات هذه السياسة",
            heading: "التغييرات على سياسة ملفات تعريف الارتباط هذه",
            html: '<p>قد نقوم بتحديث سياسة ملفات تعريف الارتباط هذه من وقت لآخر لتعكس التعديلات في مجموعتنا التكنولوجية أو المتطلبات القانونية. عند حدوث تحديثات، سنقوم بتعديل تاريخ "آخر تحديث" في أعلى هذا المستند.</p><p>إذا أدخلنا فئات جديدة غير أساسية من ملفات تعريف الارتباط، فسنقوم بمطالبتك مرة أخرى من خلال شعار الموافقة على ملفات تعريف الارتباط الخاص بنا لتسجيل تفضيلاتك المحدثة.</p>',
          },
          {
            id: "contact-us",
            title: "10. معلومات التواصل",
            heading: "الاتصال والاستفسارات",
            html: '<p>إذا كانت لديك أسئلة بخصوص ممارسات ملفات تعريف الارتباط الخاصة بنا أو كنت بحاجة إلى مساعدة في إدارة إعدادات التخزين الخاصة بك، يرجى الاتصال بفريقنا:</p><ul><li><strong>بريد دعم الخصوصية:</strong> <code>privacy@zyron.site</code></li><li><strong>الدعم العام:</strong> <code>support@zyron.site</code></li><li><strong>دعم Discord:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
    },
    ko: {
      terms: {
        title: "서비스 약관",
        subtitle:
          "FreeFireServer 전반의 플레이어 계정, 클라이언트 소프트웨어, 공정 플레이 기준 및 서버 이용을 규율하는 공식 약관.",
        summaryTitle: "쉬운 언어로 요약",
        summaryText:
          "FreeFireServer(KYZE)는 연구, 네트워크 실험 및 커뮤니티 플레이를 위해 제작된 무료 비상업적 프라이빗 서버 에뮬레이터입니다. 포털 이용, 클라이언트 파일 다운로드, 액세스 키 생성 또는 매치 참여를 통해 귀하는 공정 플레이 규칙을 준수하고 치트 및 악용을 방지하며, 본 프로젝트가 Garena와 무관한 독립 커뮤니티 프로젝트임을 이해하고 동의합니다.",
        sections: [
          {
            id: "introduction",
            title: "1. 소개 및 개요",
            heading: "소개 및 개요",
            html: '<p><strong>FreeFireServer</strong>(<strong>PROJECT KYZE</strong> 브랜드로 운영되며, 이하 "FreeFireServer", "KYZE", "당사" 또는 "우리"라 함)에 오신 것을 환영합니다. 본 서비스 약관("약관")은 귀하("사용자", "플레이어" 또는 "귀하")와 FreeFireServer 운영진 간의 법적 구속력이 있는 계약을 구성합니다.</p><p>본 약관은 FreeFireServer와 관련된 모든 웹사이트, 인증 엔드포인트, 액세스 키 생성기, 클라이언트 다운로드 저장소, Discord 봇 통합 및 실시간 게임 서버 인프라(통칭하여 "서비스")에 대한 귀하의 접근 및 이용에 적용됩니다.</p><p>서비스의 구성 요소를 이용하기 전에 본 약관을 주의 깊게 읽어 주십시오. 본 약관의 조항에 동의하지 않는 경우 즉시 모든 접근을 중단하고 관련 클라이언트 소프트웨어를 삭제해야 합니다.</p>',
          },
          {
            id: "acceptance",
            title: "2. 약관 동의",
            heading: "약관 동의",
            html: '<p>계정 생성, Discord OAuth2 인증, 액세스 키 생성, 게임 패치 또는 APK 파일 다운로드, 또는 TCP/UDP 서버 주소에 게임 클라이언트를 연결함으로써 귀하는 본 약관 및 동반되는 <a href="/legal/privacy-policy">개인정보 처리방침</a>과 <a href="/legal/cookie-policy">쿠키 정책</a>을 읽고 이해하였으며 이에 구속되는 데 동의함을 인정합니다.</p><p>본 약관의 수정 사항이 게시된 후에도 서비스를 지속적으로 이용하는 것은 수정된 약관에 대한 명확한 동의로 간주됩니다.</p>',
          },
          {
            id: "eligibility",
            title: "3. 이용 자격 및 연령 정책",
            heading: "이용 자격 및 연령 정책",
            html: "<p>서비스를 이용하려면 만 13세 이상(또는 거주 국가에서 디지털 온라인 서비스 동의에 요구하는 최소 법정 연령)이어야 합니다. 만 13세 이상 미성년자인 경우 부모 또는 법정 대리인이 귀하를 대신하여 본 약관을 검토하고 동의했음을 진술합니다.</p><p>본 서비스는 만 13세 미만 아동을 대상으로 하지 않으며, 해당 연령 미만자의 계정 생성을 허용하거나 정보를 수집하지 않습니다.</p>",
          },
          {
            id: "service-description",
            title: "4. 서비스 설명",
            heading: "서비스 설명",
            html: '<p>FreeFireServer는 교육적 연구, 지연 시간(핑) 테스트 및 커스텀 게임 매치를 위해 호환 클라이언트 빌드와 상호작용하도록 설계된 독립 멀티플레이어 게임 서버 환경 및 프로토콜 변환 계층을 제공합니다. 주요 기능은 다음과 같습니다:</p><ul><li><strong>계정 인증 및 연동:</strong> 웹 기반 등록, 자격 증명 확인 및 Discord OAuth 계정 연동.</li><li><strong>액세스 키 라이프사이클:</strong> 서버 세션 입장을 위한 경로 검증 및 임시 키 생성.</li><li><strong>매치메이킹 및 실시간 게임플레이:</strong> Protobuf 기반 매치 라우팅, 로비 관리, 룸 생성 및 TCP/UDP 게임플레이 전송.</li><li><strong>클라이언트 배포:</strong> 프라이빗 서버 연결용으로 사전 구성된 선별된 APK/XAPK 다운로드 패키지.</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>비상업적 정책: 게임 내 결제 또는 구독 없음</span></div><p>FreeFireServer는 순수한 비상업적 무료(Free-to-Play) 방식으로 운영됩니다. 게임 내 통화, 가상 다이아몬드, 구독 패스, 유료 혜택을 실제 현금으로 판매하지 않습니다. FreeFireServer를 사칭하여 유료 아이템을 판매하는 모든 웹사이트나 개인은 사기입니다.</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. 계정 및 인증 보안",
            heading: "계정 및 계정 보안",
            html: "<p>서비스의 특정 기능을 이용하려면 고유한 사용자명과 비밀번호로 계정을 등록하거나 Discord 계정으로 인증해야 합니다.</p><ul><li><strong>자격 증명 기밀성:</strong> 자격 증명, 인증 토큰, 세션 키의 기밀 유지 책임은 전적으로 귀하에게 있습니다. 제3자와 계정 정보를 공유하지 않는 데 동의합니다.</li><li><strong>계정 활동:</strong> 귀하의 계정 자격 증명 하에 생성된 모든 활동, 플레이한 경기, 채팅 메시지에 대해 전적인 책임을 집니다.</li><li><strong>다중 계정 및 봇 정책:</strong> 자동화된 계정 생성, 크리덴셜 스터핑, 봇 등록 스크립트는 엄격히 금지되며 즉각적인 IP 및 서브넷 차단을 초래합니다.</li><li><strong>도용된 계정:</strong> 계정이나 세션 토큰에 무단 접근이 의심되는 경우 즉시 공식 Discord를 통해 중재팀에 알려야 합니다.</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. 액세스 키 및 인증",
            heading: "액세스 키 및 검증 시스템",
            html: "<p>특정 게임 서버 룸, 로비 또는 기능에 접속하려면 키 포털을 통해 생성된 유효한 <strong>액세스 키</strong>가 필요할 수 있습니다.</p><ul><li>키는 암호화 해시 처리되며 타인에게 양도할 수 없고 지정된 기간이나 세션 수 동안만 유효합니다.</li><li>액세스 키 검증 메커니즘을 우회, 스푸핑, 자동 스크래핑 또는 리버스 엔지니어링하는 행위는 본 약관의 직접적인 위반입니다.</li><li>서버 안정성과 보안 유지를 위해 당사의 단독 재량으로 액세스 키를 취소, 만료 또는 재생성할 권리를 보유합니다.</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. 클라이언트 다운로드 및 소프트웨어",
            heading: "클라이언트 다운로드 및 소프트웨어 무결성",
            html: "<p>당사는 당사 인프라와의 통신을 가능하게 하도록 서버 호스트 오버라이드가 사전 구성된 클라이언트 패키지(예: APK 또는 XAPK 파일)에 대한 접근을 제공할 수 있습니다.</p><ul><li>클라이언트 패키지는 오직 FreeFireServer와의 호환성 및 개인적, 비상업적 오락 목적으로만 제공됩니다.</li><li>무결성을 보장하고 악성코드 위험을 방지하기 위해 공식 포털(예: <code>download.zyron.site</code>)에서만 클라이언트 파일을 설치하는 데 동의합니다.</li><li>Android 기기나 에뮬레이터에서 수정된 애플리케이션 패키지를 실행하는 것은 전적으로 귀하의 위험 부담과 재량에 따릅니다.</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. 공정 플레이 및 행동 강령",
            heading: "공정 플레이 및 커뮤니티 행동 강령",
            html: "<p>FreeFireServer는 모든 플레이어를 위해 경쟁적이고 재미있으며 상호 존중하는 환경을 제공하기 위해 최선을 다하고 있습니다. 로비, 게임 내 채팅 또는 커뮤니티 Discord 채널에서 소통할 때 다음 사항에 동의합니다:</p><ul><li>모든 플레이어, 모더레이터 및 운영진을 예의와 존중으로 대우합니다.</li><li>혐오 발언, 괴롭힘, 차별, 따돌림, 위협적 행동 또는 유해한 행위를 삼갑니다.</li><li>매치메이킹 및 커스텀 룸 토너먼트 중 공정 플레이 윤리를 유지합니다.</li><li>라이브 경기에서 버그, 결함 또는 의도치 않은 취약점을 악용하지 않고 즉시 개발팀에 보고합니다.</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. 금지 행위",
            heading: "엄격히 금지된 행위",
            html: "<p>다음 행위에 참여할 경우 계정이 즉시 영구 정지되고 액세스 키가 취소되며 기기/IP 주소가 영구 블랙리스트에 등록될 수 있습니다:</p><ul><li><strong>치트 및 메모리 인젝션:</strong> 에임봇, 월핵, 속도 핵, 비행 핵, 오토 헤드샷, 메모리 인젝션 도구(예: GameGuardian, 수정된 libil2cpp), 게임 메커니즘을 변경하는 커스텀 스크립트 사용.</li><li><strong>인프라 공격:</strong> 서버 포트(19132, 19133, 19134, 8084 또는 웹 API 엔드포인트 포함)를 대상으로 하는 DoS/DDoS 공격, 플러드 공격, 포트 고갈 공격 개시, 지원 또는 참여.</li><li><strong>프로토콜 남용 및 패킷 인젝션:</strong> 조작된 Protobuf 패킷 생성, 플레이어 ID 스푸핑, 매치 점수 정산 위조, TCP/UDP 소켓 악용.</li><li><strong>사칭 및 사회공학:</strong> FreeFireServer 관리자, 개발자, 모더레이터 또는 Garena 직원을 사칭하는 행위.</li><li><strong>상업적 착취:</strong> 재정적 이익을 위해 액세스 키, 계정 또는 프라이빗 서버 도구를 판매, 임대, 서브라이선스 또는 수익화하는 행위.</li><li><strong>악성 배포:</strong> 당사 클라이언트 도구와 결합된 감염된 게임 빌드, 트로이 목마, 랜섬웨어 또는 키로거 배포.</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. 지식 재산권",
            heading: "지식 재산권 및 비제휴 고지",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>공식 상표 고지 및 제3자 권리</span></div><p><strong>FreeFireServer(PROJECT KYZE)는 독립적인 비상업적 연구 프로젝트입니다.</strong> 본 프로젝트는 <strong>Garena International I Private Limited</strong>, <strong>Sea Limited</strong> 또는 그 계열사/자회사와 제휴, 승인, 후원, 보증 또는 연결되어 있지 않습니다.</p></div><p>"Free Fire", "Garena", 모든 관련 게임 타이틀, 로고, 캐릭터 모델, 오디오 에셋, 애니메이션 및 시각적 저작물은 Garena International 및 해당 라이선서가 독점 소유한 등록 상표 및 저작물입니다.</p><p>FreeFireServer 커뮤니티에서 개발한 모든 커스텀 백엔드 서버 로직, 프로토콜 변환 구현, 매치메이킹 아키텍처, 웹 포털 및 문서는 프로젝트 기여자의 지식 재산으로 유지되며 오픈 커뮤니티 원칙에 따라 배포됩니다.</p>',
          },
          {
            id: "service-availability",
            title: "11. 서비스 가용성 및 유지 관리",
            heading: "서비스 가용성 및 수정",
            html: "<p>높은 가동 시간과 낮은 서버 지연을 위해 노력하지만, FreeFireServer는 실험적 커뮤니티 기반으로 제공됩니다. 당사는 중단 없고 오류 없는 지속적인 서비스 제공을 보장하지 않습니다.</p><p>당사는 유지보수, 프로토콜 업데이트, 인프라 이전 또는 보안 강화를 포함하되 이에 국한되지 않는 이유로 사전 통지 유무에 관계없이 언제든지 특정 기능, 서버 노드 또는 서비스 전체를 수정, 중단, 제한, 재시작 또는 영구 중단할 권리를 보유합니다.</p>",
          },
          {
            id: "suspension-termination",
            title: "12. 정지 및 종료",
            heading: "계정 정지 및 서비스 종료",
            html: "<p>당사는 다음과 같은 경우 언제든지 법적 책임 없이 계정을 일시 정지하거나 영구 종료하고, 플레이어 UID를 차단하며, 활성 액세스 키를 무효화하고 네트워크 IP를 차단할 권리를 보유합니다:</p><ul><li>본 약관 또는 동반 정책의 조항을 위반한 경우.</li><li>네트워크 트래픽이 불안정성, 높은 패킷 손실 또는 서버 장애를 유발하는 경우.</li><li>보안 취약점을 악용하거나 안티치트 메커니즘을 우회하려고 시도한 경우.</li><li>사법 기관 또는 적법한 법적 요청에 의해 요구되는 경우.</li></ul><p>귀하는 언제든지 서비스 이용을 중단하고 지원팀에 계정 기록 삭제를 요청하여 계약을 종료할 수 있습니다.</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. 보증 부인",
            heading: "보증의 부인",
            html: '<p>관련 법률이 허용하는 최대 한도 내에서, 모든 소프트웨어, 액세스 키, 서버 및 콘텐츠를 포함한 본 서비스는 명시적, 묵시적, 법적 또는 기타 어떠한 종류의 보증도 없이 <strong>"있는 그대로(AS IS)"</strong> 및 <strong>"이용 가능한 상태(AS AVAILABLE)"</strong>로 엄격히 제공됩니다.</p><p>당사는 상업성, 특정 목적에의 적합성, 소유권, 정확성, 보안, 시스템 통합 및 비침해에 대한 모든 보증을 명시적으로 부인합니다. 서비스가 귀하의 요구 사항을 충족하거나, 중단 없이 작동하거나, 버그가 없거나, 모든 Android 기기 또는 에뮬레이터와 호환될 것임을 보증하지 않습니다.</p>',
          },
          {
            id: "limitation-liability",
            title: "14. 책임 제한",
            heading: "책임의 제한",
            html: "<p>관련 법률에 따라 허용되는 최대한의 범위 내에서, FreeFireServer의 운영자, 개발자, 모더레이터, 기여자 또는 호스팅 제공업체는 다음과 같은 간접적, 부수적, 특별, 결과적, 징벌적 손해에 대해 어떠한 경우에도 책임을 지지 않습니다:</p><ul><li>게임 진행 상황, 랭킹, 가상 통계 또는 활성화 키의 손실.</li><li>기기 오작동, 운영 체제 충돌 또는 데이터 손상.</li><li>귀하의 전송 또는 계정 데이터에 대한 무단 접근, 변경 또는 가로채기.</li><li>서비스 중단, 네트워크 지연 또는 서버 다운타임.</li></ul><p>본 서비스는 100% 무료로 제공되므로, 본 약관 또는 서비스 이용과 관련하여 발생하는 당사의 총 누적 책임은 미화 0달러($0.00 USD)를 초과하지 않습니다.</p>",
          },
          {
            id: "indemnification",
            title: "15. 면책",
            heading: "면책 및 배상",
            html: "<p>귀하는 다음 사항으로 인해 또는 이와 관련하여 발생하는 모든 청구, 부채, 손해, 손실, 비용 및 경비(합리적인 법률 및 변호사 비용 포함)로부터 FreeFireServer, 관리자, 개발자 및 커뮤니티 자원봉사자를 방어하고 면책하며 피해가 없도록 하는 데 동의합니다:</p><ul><li>귀하의 서비스 접근 또는 이용;</li><li>귀하의 본 약관 조항 위반;</li><li>귀하의 제3자 지식 재산권 또는 개인정보 보호 권리 침해; 또는</li><li>귀하의 클라이언트 세션으로 인해 발생한 유해한 행위, 치트 소프트웨어 배포 또는 인프라 장애.</li></ul>",
          },
          {
            id: "governing-law",
            title: "16. 준거법 및 분쟁 해결",
            heading: "준거법 및 분쟁 해결",
            html: "<p>본 약관은 법률 저촉 조항을 배제하고 일반적인 국제 계약법 원칙 및 오픈소스 소프트웨어 커뮤니티 규범에 따라 해석되고 규율됩니다.</p><p>서비스와 관련하여 발생하는 모든 분쟁이나 청구의 경우, 귀하는 먼저 Discord나 이메일을 통해 중재 및 관리팀에 불만 사항에 대한 세부 설명을 제출하여 비공식적 해결을 시도하는 데 동의합니다.</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. 약관 변경",
            heading: "본 약관의 변경",
            html: '<p>당사는 재량에 따라 본 약관을 개정, 업데이트 또는 수정할 권리를 보유합니다. 변경이 이루어지면 본 페이지 상단의 "최종 수정일"을 업데이트합니다. 중대한 변경의 경우 웹 포털 또는 커뮤니티 Discord 서버에 눈에 띄는 공지를 제공할 수 있습니다.</p><p>업데이트된 약관이 게시된 후 서비스를 계속 이용하는 것은 수정 사항에 대한 귀하의 구속력 있는 동의를 확인하는 것입니다.</p>',
          },
          {
            id: "contact-information",
            title: "18. 연락처",
            heading: "연락처 및 지원 정보",
            html: '<p>본 서비스 약관에 관한 질문, 법적 통지 또는 피드백이 있는 경우 공식 채널을 통해 당사 팀에 문의해 주십시오:</p><ul><li><strong>공식 지원 이메일:</strong> <code>support@zyron.site</code></li><li><strong>법적 및 권리 침해 문의:</strong> <code>legal@zyron.site</code></li><li><strong>공식 Discord 커뮤니티:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "개인정보 처리방침",
        subtitle:
          "FreeFireServer가 기술 데이터, 플레이어 자격 증명 및 서버 연결 원격 측정을 수집, 보호 및 처리하는 방법을 알아보세요.",
        summaryTitle: "개인정보 처리 요약",
        summaryText:
          "FreeFireServer는 엄격한 데이터 최소화 원칙을 준수합니다. 계정 등록, 매치메이킹 연결 라우팅, 봇 남용 방지 및 서버 인프라 보호에 필요한 최소한의 기술 식별자만 수집합니다. 개인 데이터를 판매하거나 광고 프로파일링을 수행하거나 결제 정보를 수집하지 않습니다.",
        sections: [
          {
            id: "introduction",
            title: "1. 소개 및 개인정보 철학",
            heading: "소개 및 개인정보 처리 철학",
            html: '<p>본 개인정보 처리방침은 <strong>FreeFireServer</strong>(<strong>PROJECT KYZE</strong>로 운영되며, 이하 "당사")가 인증 포털, 액세스 키 서비스, 클라이언트 다운로드 저장소, Discord 통합 및 실시간 게임 서버에 접근할 때 수집되는 개인 및 기술 정보를 어떻게 처리, 보호 및 저장하는지 설명합니다.</p><p>우리는 프라이버시가 근본적인 기준이라고 믿습니다. 당사의 백엔드 아키텍처는 <em>설계 단계부터 프라이버시(Privacy by Design)</em> 원칙으로 설계되었습니다. 안정적인 멀티플레이어 서버 에뮬레이션을 제공하고 안티치트 무결성을 시행하며 서비스 거부 위협을 완화하는 데 엄격히 필요한 데이터만 수집합니다.</p>',
          },
          {
            id: "information-collected",
            title: "2. 수집하는 정보",
            heading: "당사가 수집하는 정보",
            html: '<p>당사는 민감한 인구통계학적 데이터, 정부 발급 신분증, 실제 주소 또는 금융 데이터를 수집하지 않습니다. 당사가 처리하는 정보는 다음 세 가지 범주로 나뉩니다:</p><h3>A. 이용자가 자발적으로 제공하는 정보</h3><ul><li><strong>계정 자격 증명:</strong> 직접 등록 시 선택한 사용자명, 게임 내 닉네임, 암호학적으로 솔트(Salt) 처리된 비밀번호 해시를 수집합니다. 평문 비밀번호는 절대 저장하지 않습니다.</li><li><strong>Discord OAuth 프로필 데이터:</strong> Discord OAuth2를 통해 연동하거나 인증하는 경우, 플레이어 계정 생성 및 페어링 목적으로만 Discord 사용자 ID, 사용자명/아바타, 인증된 이메일 주소를 수신합니다.</li><li><strong>커뮤니티 지원 문의:</strong> Discord나 이메일을 통해 직원에게 문의하는 경우, 문의 해결을 위해 메시지 내역과 연락처 주소를 보관합니다.</li></ul><h3>B. 기술 및 인프라 정보</h3><ul><li><strong>네트워크 식별자:</strong> TCP/UDP 소켓 핸드셰이크 중에 기록되는 인터넷 프로토콜(IP) 주소, 포트 번호, 연결 타임스탬프, 지연 시간/핑 측정값.</li><li><strong>클라이언트 및 프로토콜 메타데이터:</strong> 서버 협상 중에 게임 바이너리가 제공하는 클라이언트 버전 식별자(예: <code>1.70.x</code>), 패킷 시퀀스 토큰, 기기 아키텍처 헤더.</li><li><strong>서버 보안 로그:</strong> 악용 페이로드, 재전송 공격, 포트 플러드를 탐지하기 위해 생성되는 요청 제한 카운터, HTTP 요청 서명, 오류 진단 데이터.</li></ul><h3>C. 액세스 키 및 검증 데이터</h3><ul><li><strong>액세스 키 해시:</strong> 키 포털을 통해 생성된 임시 영숫자 키 해시로, 활성화 타임스탬프 및 경로 완료 검증 상태와 연결됩니다.</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>금융 또는 결제 정보 수집 없음</span></div><p>FreeFireServer는 신용카드, 체크카드, 은행 계좌 또는 전자지갑을 처리하지 않습니다. 가상 아이템이나 구독을 판매하지 않으며 금융 또는 결제 세부 정보를 요청하지 않습니다.</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. 데이터 수집 방법",
            heading: "정보 수집 방법",
            html: "<p>정보는 다음 메커니즘을 통해 수집됩니다:</p><ul><li><strong>직접 사용자 입력:</strong> 등록 포털에서 양식을 제출하거나 액세스 키를 입력할 때.</li><li><strong>OAuth2 API 연동:</strong> FreeFireServer OAuth 애플리케이션을 승인할 때 Discord Inc.로부터 수신.</li><li><strong>자동 네트워크 연결:</strong> REST 엔드포인트, 리버스 프록시, 매치메이커 서버와 통신할 때 브라우저 또는 게임 클라이언트 애플리케이션에서 자동 전송.</li></ul>",
          },
          {
            id: "purpose-of-processing",
            title: "4. 처리 목적 및 법적 근거",
            heading: "처리 목적 및 법적 근거",
            html: "<p>당사는 다음과 같은 정당한 목적 하에서만 데이터를 처리합니다:</p><ul><li><strong>게임플레이 및 매치메이킹 제공:</strong> 플레이어 세션 인증, 접근 권한 검증, 로비 페어링, 매치 전반에 걸친 플레이어 위치 및 게임 상태 브로드캐스팅.</li><li><strong>계정 보안:</strong> 자격 증명 확인, 토큰 만료 관리, 크리덴셜 스터핑 공격 방지.</li><li><strong>안티치트 및 공정 플레이 시행:</strong> 에임봇, 메모리 인젝션, 속도 핵, 무단 프로토콜 조작을 탐지하기 위한 패킷 구조 및 경기 결과 분석.</li><li><strong>네트워크 방어 및 안정성:</strong> 속도 제한 시행, 분산 서비스 거부(DDoS) 공격 완화, 서버 충돌 해결.</li></ul>",
          },
          {
            id: "security-measures",
            title: "5. 보안 및 암호화",
            heading: "보안 조치 및 암호화",
            html: "<p>당사는 무단 접근, 분실 또는 변조로부터 데이터를 보호하기 위해 강력한 관리적, 기술적, 암호학적 통제를 구현합니다:</p><ul><li><strong>전송 중 암호화:</strong> 모든 웹 트래픽과 API 통신은 최신 암호 제품군을 갖춘 TLS 1.2 및 TLS 1.3을 사용하여 엄격히 암호화됩니다.</li><li><strong>암호학적 비밀번호 해싱:</strong> 비밀번호는 업계 표준 솔트 해싱 알고리즘(Bcrypt/Argon2)을 사용하여 변환됩니다. 평문 비밀번호는 절대 저장하지 않습니다.</li><li><strong>토큰 보안 및 재전송 방지:</strong> 세션 토큰과 페어링 식별자는 짧은 유효 기간(TTL)과 재전송 방지 기능을 갖춘 HMAC-SHA256 시크릿을 사용하여 디지털 서명됩니다.</li><li><strong>데이터베이스 격리:</strong> 인증 테이블은 접근이 제한된 전용 스키마 및 격리된 데이터베이스 클러스터 내에 분리됩니다.</li></ul>",
          },
          {
            id: "data-retention",
            title: "6. 데이터 보존 및 삭제",
            heading: "데이터 보존 기간 및 삭제 일정",
            html: '<p>당사는 본 정책에 명시된 목적을 달성하는 데 필요한 기간보다 오래 정보를 보존하지 않습니다. 데이터 수명 주기 일정은 다음과 같이 구성됩니다:</p><div class="table-container"><table class="legal-table"><thead><tr><th>데이터 유형</th><th>목적</th><th>보존 기간</th><th>삭제 메커니즘</th></tr></thead><tbody><tr><td><strong>계정 프로필(UID, 사용자명, Discord ID)</strong></td><td>플레이어 인증 및 인벤토리</td><td>활성 계정 유지 기간</td><td>확인된 사용자 삭제 요청 시 삭제</td></tr><tr><td><strong>임시 페어링 및 검증 토큰</strong></td><td>계정 페어링 및 키 등록</td><td>10분 ~ 15분</td><td>자동 Redis TTL 만료</td></tr><tr><td><strong>액세스 키 해시</strong></td><td>세션 입장 권한 부여</td><td>키 유효 기간(일반적으로 24시간)</td><td>자동 무효화 및 데이터베이스 교체</td></tr><tr><td><strong>서버 접근 및 오류 진단 로그</strong></td><td>DDoS 완화 및 충돌 디버깅</td><td>14일 ~ 30일</td><td>순환 로그 교체 및 영구 삭제</td></tr><tr><td><strong>속도 제한 및 남용 방지 IP 해시</strong></td><td>플러드 보호 및 무차별 대입 방지</td><td>1시간 ~ 24시간</td><td>인메모리 캐시 자동 제거</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. 쿠키 및 로컬 스토리지",
            heading: "쿠키 및 로컬 스토리지",
            html: '<p>당사는 로그인 세션을 유지하고 사이트 간 요청 위조(CSRF)를 방지하며 UI 테마 환경 설정을 저장하기 위해 필수 브라우저 쿠키 및 로컬 스토리지 토큰을 사용합니다.</p><p>모든 쿠키의 항목별 분석, 기간, 제공업체 및 카테고리에 대한 자세한 내용은 당사의 종합적인 <a href="/legal/cookie-policy">쿠키 정책</a>을 검토해 주십시오.</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">쿠키 및 개인정보 설정 관리</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">언제든지 쿠키 설정을 검토, 수정 또는 철회할 수 있습니다.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>개인정보 설정</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. 제3자 서비스",
            heading: "제3자 서비스 및 인프라",
            html: '<p>성능, 보안 및 인증을 유지하기 위해 당사는 제한된 수의 신뢰할 수 있는 서비스 제공업체와 연동합니다:</p><ul><li><strong>Discord Inc. (OAuth 2.0 제공자):</strong> 탈중앙화 단일 로그인 인증 및 커뮤니티 식별 페어링 지원. <a href="https://discord.com/privacy" target="_blank" rel="noopener noreferrer">Discord 개인정보 보호정책</a> 적용.</li><li><strong>Cloudflare Inc. (보안, DNS 및 CDN):</strong> DDoS 완화, 엣지 캐싱, 웹 애플리케이션 방화벽(WAF) 필터링 및 SSL 종료 제공. <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare 개인정보 처리방침</a> 적용.</li><li><strong>Agora.io (선택적 게임 내 음성 SDK):</strong> 매치 중 실시간 음성 채팅이 활성화된 경우 암호화된 Agora RTC 채널을 통해 오디오 스트림 패킷 전송.</li><li><strong>단축기 / 키 경로 검증 파트너:</strong> 액세스 키 생성 중 임시 토큰 검증.</li></ul><p>어떠한 경우에도 플레이어 정보를 제3자 데이터 브로커, 마케터 또는 광고주에게 판매, 대여 또는 임대하지 않습니다.</p>',
          },
          {
            id: "international-transfers",
            title: "9. 국제 데이터 전송",
            heading: "국제 데이터 전송",
            html: "<p>FreeFireServer는 전 세계 플레이어의 지연 시간을 최소화하기 위해 여러 지리적 지역에 걸쳐 글로벌 게임 서버 및 콘텐츠 전송 노드를 운영합니다. 기술 연결 정보는 귀하의 거주 국가 외부에 위치한 서버에서 처리될 수 있습니다.</p><p>서버 위치에 관계없이 모든 노드는 본 정책에 명시된 통합 암호화 및 보존 기준에 따라 운영됩니다.</p>",
          },
          {
            id: "children-privacy",
            title: "10. 아동 개인정보",
            heading: "아동 개인정보 보호",
            html: "<p>미성년자의 개인정보 보호는 필수적입니다. FreeFireServer는 만 13세 미만 아동의 개인정보를 고의로 수집하거나 요구하지 않습니다.</p><p>검증 가능한 부모 동의 없이 만 13세 미만 사용자가 계정을 등록한 사실을 발견하면 즉시 서버에서 계정 기록 및 관련 데이터를 삭제합니다. 만 13세 미만 아동이 당사에 데이터를 제공했다고 판단되면 <code>privacy@zyron.site</code>로 즉시 문의해 주십시오.</p>",
          },
          {
            id: "user-rights",
            title: "11. 이용자 권리 및 삭제 요청",
            heading: "귀하의 권리 및 데이터 삭제 요청",
            html: "<p>귀하의 관할 구역에 따라 귀하는 다음과 같은 개인정보 관련 권리를 가질 수 있습니다:</p><ul><li><strong>접근 및 이동 권리:</strong> 플레이어 UID와 연결된 개인정보 사본을 요청할 수 있습니다.</li><li><strong>정정 권리:</strong> 프로필 설정을 통해 사용자명이나 자격 증명을 업데이트할 수 있습니다.</li><li><strong>삭제 권리(계정 삭제):</strong> 지원팀에 문의하여 플레이어 계정, Discord 페어링 메타데이터, 저장된 전적의 영구 삭제를 요청할 수 있습니다.</li><li><strong>동의 철회 권리:</strong> 개인정보 설정 모달을 통해 언제든지 쿠키 설정을 철회할 수 있습니다.</li></ul><p>공식 데이터 삭제 또는 접근 요청을 제출하려면 등록된 사용자명 또는 플레이어 UID를 포함하여 <code>privacy@zyron.site</code>로 이메일을 보내주십시오. 요청은 영업일 기준 14일 이내에 검증 및 처리됩니다.</p>",
          },
          {
            id: "policy-changes",
            title: "12. 방침 변경",
            heading: "본 개인정보 처리방침의 변경",
            html: '<p>당사는 기술적 조정, 새로운 서버 기능 또는 규제 기준을 반영하기 위해 본 개인정보 처리방침을 정기적으로 업데이트할 수 있습니다. 변경이 발생하면 본 문서 상단의 "최종 수정일" 타임스탬프를 업데이트합니다.</p><p>개인정보 처리 방식이 변경되는 중대한 조정의 경우, 웹 포털이나 커뮤니티 공지를 통해 명확한 안내를 제공합니다.</p>',
          },
          {
            id: "contact-privacy",
            title: "13. 개인정보 문의",
            heading: "개인정보 보호 연락처",
            html: '<p>본 개인정보 처리방침 또는 당사의 데이터 처리 관행에 대한 질문, 우려 또는 요청이 있는 경우 개인정보 및 데이터 보호팀에 문의하십시오:</p><ul><li><strong>개인정보 보호 책임자 이메일:</strong> <code>privacy@zyron.site</code></li><li><strong>일반 지원:</strong> <code>support@zyron.site</code></li><li><strong>공식 Discord 커뮤니티:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      cookies: {
        title: "쿠키 및 스토리지 정책",
        subtitle:
          "FreeFireServer가 플레이어 세션을 보호하고 인터페이스 환경 설정을 유지하기 위해 필수 쿠키와 로컬 스토리지를 사용하는 방법을 알아보세요.",
        summaryTitle: "쿠키 사용 관행 요약",
        summaryText:
          "FreeFireServer는 인증, 보안 검증 및 시각적 테마 설정 저장에 필수적인 쿠키 및 브라우저 로컬 스토리지만 사용합니다. 제3자 광고 추적기, 마케팅 픽셀 또는 상업적 데이터 수집 쿠키는 사용하지 않습니다. 내장된 환경 설정 모달을 사용하여 언제든지 선택 설정을 조정할 수 있습니다.",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. 쿠키 및 스토리지란?",
            heading: "쿠키 및 웹 스토리지란 무엇인가요?",
            html: "<p><strong>쿠키(Cookies)</strong>는 귀하가 방문하는 웹사이트가 컴퓨터, 스마트폰 또는 태블릿에 저장하는 작은 영숫자 텍스트 파일입니다. 현대 웹 플랫폼에서 웹사이트를 효율적으로 작동시키고 사용자 환경 설정을 유지하며 세션 보안을 제공하기 위해 널리 사용됩니다.</p><p>표준 HTTP 쿠키 외에도 현대 웹 애플리케이션은 관련 웹 스토리지 기술을 활용합니다:</p><ul><li><strong>로컬 스토리지(<code>localStorage</code>):</strong> 사용자나 스크립트에 의해 의도적으로 지워질 때까지 브라우저 탭과 세션 전반에 걸쳐 데이터를 유지하는 브라우저 스토리지입니다. 주로 다크 모드 및 쿠키 동의 상태와 같은 장기 환경 설정에 사용됩니다.</li><li><strong>세션 스토리지(<code>sessionStorage</code>):</strong> 현재 브라우저 탭이나 창을 닫는 즉시 자동으로 만료되는 브라우저 스토리지입니다. 임시 페어링 흐름에 사용됩니다.</li></ul>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. 스토리지 기술 사용 방법",
            heading: "FreeFireServer의 스토리지 기술 사용 방법",
            html: "<p>당사는 정당하고 기능적인 목적으로만 쿠키 및 브라우저 스토리지를 사용합니다:</p><ul><li><strong>세션 인증:</strong> 플레이어 대시보드와 액세스 키 페이지 간을 이동할 때 인증된 상태를 유지합니다.</li><li><strong>남용 방지 및 보안:</strong> 등록 및 키 검증 중 CSRF(사이트 간 요청 위조), 재전송 공격 및 봇 자동화를 방지합니다.</li><li><strong>인터페이스 맞춤 설정:</strong> 선택한 색상 테마(다크 / 라이트 테마) 및 사운드 설정을 기억합니다.</li><li><strong>동의 기억:</strong> 페이지를 로드할 때마다 반복적으로 메시지가 표시되지 않도록 쿠키 배너 선택 사항을 저장합니다.</li></ul>",
          },
          {
            id: "cookie-inventory",
            title: "3. 활성 쿠키 목록",
            heading: "활성 쿠키 및 스토리지 키 목록",
            html: '<p>다음 표는 FreeFireServer 웹 포털에서 사용되는 정확한 쿠키 및 스토리지 키를 보여줍니다:</p><div class="table-container"><table class="legal-table"><thead><tr><th>키 / 이름</th><th>유형</th><th>제공자</th><th>목적</th><th>유효 기간</th><th>카테고리</th></tr></thead><tbody><tr><td><code>kyze_session</code> / <code>token</code></td><td>HTTP Cookie / LocalStorage</td><td>FreeFireServer (자사)</td><td>대시보드 전반에서 플레이어 인증을 유지하기 위한 암호화된 JWT 토큰 저장.</td><td>30일</td><td><span class="section-num" style="font-size: 11px;">필수</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>LocalStorage / Cookie</td><td>FreeFireServer (자사)</td><td>쿠키 카테고리 동의 환경 설정(필수 / 분석 / 마케팅) 기록.</td><td>180일</td><td><span class="section-num" style="font-size: 11px;">필수</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer (자사)</td><td>UI 테마 환경 설정(다크 모드 / 라이트 모드) 및 음향 효과 토글 저장.</td><td>영구</td><td><span class="section-num" style="font-size: 11px;">기능</span></td></tr><tr><td><code>pair_id</code> / <code>guest_id</code></td><td>SessionStorage</td><td>FreeFireServer (자사)</td><td>Discord OAuth 인증 및 등록 페어링 중에 사용되는 임시 식별자.</td><td>세션 전용</td><td><span class="section-num" style="font-size: 11px;">필수</span></td></tr><tr><td><code>__cf_bm</code> / <code>cf_clearance</code></td><td>HTTP Cookie</td><td>Cloudflare (제3자 CDN)</td><td>인간과 자동화된 공격 봇을 구별하기 위한 Cloudflare 봇 관리 토큰.</td><td>30분 ~ 1년</td><td><span class="section-num" style="font-size: 11px;">보안</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. 쿠키 분류",
            heading: "쿠키의 카테고리",
            html: '<h3>A. 절대적으로 필요한 쿠키 (항상 활성화됨)</h3><p>이 쿠키는 당사 웹사이트 및 게임 포털의 기본적인 운영에 필수적입니다. 이러한 쿠키가 없으면 로그인 인증, 액세스 키 교환, DDoS 완화와 같은 서비스가 작동할 수 없습니다. 이 쿠키는 비활성화할 수 없습니다.</p><h3>B. 기능 및 환경 설정 쿠키 (선택 사항)</h3><p>이 쿠키는 웹사이트가 귀하의 선택(예: 다크 테마 기본 설정, UI 레이아웃 전환 또는 오디오 설정)을 기억하여 향상된 개인 맞춤형 사용자 경험을 제공할 수 있도록 합니다.</p><h3>C. 분석 및 성능 쿠키 (선택 사항이며 기본적으로 비활성화됨)</h3><p>이 쿠키는 총 방문자 트래픽, 페이지 로드 시간 및 오류율을 이해하여 서버 성능을 최적화하는 데 도움이 됩니다. 모든 분석 원격 측정은 개별 프로파일링 없이 엄격하게 익명화됩니다.</p><h3>D. 광고 및 마케팅 쿠키 (사용되지 않음)</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>상업용 광고 추적기 전혀 없음</span></div><p>FreeFireServer는 상업용 광고 추적 쿠키, Google AdSense 픽셀, Facebook Pixel 추적기 또는 행동 마케팅 비콘을 배포하지 않습니다.</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. 설정 관리",
            heading: "쿠키 환경 설정 관리",
            html: '<p>귀하는 선택적 쿠키를 완전히 제어할 수 있습니다. 아래 버튼을 클릭하거나 모든 페이지 바닥글의 "개인정보 설정" 링크를 통해 전용 쿠키 환경 설정 모달을 언제든지 열 수 있습니다:</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">대화형 쿠키 설정 모달</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">선택적 카테고리를 토글하거나 동의 설정을 즉시 업데이트하세요.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>쿠키 환경 설정 열기</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. 브라우저를 통한 제어",
            heading: "브라우저 수준의 쿠키 제어",
            html: '<p>사이트 내 환경 설정 관리자 외에도 대부분의 웹 브라우저에서는 구성 설정을 통해 쿠키를 차단, 삭제 또는 관리할 수 있습니다:</p><ul><li><strong>Google Chrome:</strong> 설정 &gt; 개인정보 보호 및 보안 &gt; 서드 파티 쿠키.</li><li><strong>Mozilla Firefox:</strong> 설정 &gt; 개인 정보 및 보안 &gt; 쿠키 및 사이트 데이터.</li><li><strong>Apple Safari:</strong> 환경설정 &gt; 개인정보 보호 &gt; 웹사이트 데이터 관리.</li><li><strong>Microsoft Edge:</strong> 설정 &gt; 쿠키 및 사이트 권한 &gt; 쿠키 및 사이트 데이터 관리 및 삭제.</li><li><strong>Brave Browser:</strong> Brave Shields는 기본적으로 타사 쿠키 및 추적기에 대한 기본 차단 기능을 제공합니다.</li></ul><p style="font-size: 13px; color: var(--text-faint);"><em>참고:</em> 브라우저에서 절대적으로 필요한 쿠키를 비활성화하면 인증 세션이 실패하여 로그인하거나 액세스 키를 생성하지 못할 수 있습니다.</p>',
          },
          {
            id: "third-party-cookies",
            title: "7. 제3자 기술",
            heading: "제3자 기술 및 CDN",
            html: "<p>귀하가 당사 웹사이트를 방문할 때 특정 제3자 서비스는 필수적인 인프라 기능을 제공합니다:</p><ul><li><strong>Cloudflare:</strong> Cloudflare는 악성 트래픽을 식별하고 레이어 7 DDoS 공격으로부터 원본 서버를 보호하기 위해 필수 보안 쿠키(<code>__cf_bm</code>)를 설정합니다.</li><li><strong>Discord OAuth:</strong> Discord를 통해 인증할 때 Discord는 자체 도메인(<code>discord.com</code>)에 세션 쿠키를 설정하여 해당 플랫폼에서 로그인 상태를 관리할 수 있습니다.</li></ul>",
          },
          {
            id: "retention-duration",
            title: "8. 보존 기간 및 만료",
            heading: "스토리지 보존 기간 및 만료",
            html: "<p>세션 쿠키는 웹 브라우저를 닫을 때 자동으로 제거됩니다. 영구 쿠키 및 로컬 스토리지 기록은 지정된 기간(예: 쿠키 환경 설정의 경우 180일) 동안 또는 브라우저 캐시와 쿠키를 수동으로 지울 때까지 기기에 유지됩니다.</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. 정책 변경",
            heading: "본 쿠키 정책의 변경",
            html: '<p>당사는 기술 스택의 수정이나 법적 요구 사항을 반영하기 위해 본 쿠키 정책을 수시로 업데이트할 수 있습니다. 업데이트가 발생하면 본 문서 상단의 "최종 수정일"을 조정합니다.</p><p>새로운 비필수 쿠키 카테고리를 도입하는 경우 업데이트된 환경 설정을 확인하기 위해 쿠키 동의 배너를 통해 다시 안내해 드립니다.</p>',
          },
          {
            id: "contact-us",
            title: "10. 문의",
            heading: "연락처 및 문의",
            html: '<p>당사의 쿠키 사용 관행에 대해 질문이 있거나 스토리지 설정 관리에 도움이 필요한 경우 당사 팀에 문의하십시오:</p><ul><li><strong>개인정보 지원 이메일:</strong> <code>privacy@zyron.site</code></li><li><strong>일반 지원:</strong> <code>support@zyron.site</code></li><li><strong>Discord 지원:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
    },
    zh: {
      terms: {
        title: "服务条款",
        subtitle:
          "管理 FreeFireServer 玩家账户、客户端软件、公平游戏标准及服务器使用的官方条款。",
        summaryTitle: "通俗易懂的条款摘要",
        summaryText:
          "FreeFireServer（KYZE）是一款免费、非商业性质的私人服务器模拟器，专为研究、网络实验和社区游戏而创建。使用我们的门户、下载客户端文件、生成访问密钥或加入比赛即表示您同意遵守公平游戏规则，不使用作弊或利用漏洞，并理解本项目与 Garena 完全独立、无任何隶属关系。",
        sections: [
          {
            id: "introduction",
            title: "1. 简介与概览",
            heading: "简介与概览",
            html: '<p>欢迎使用 <strong>FreeFireServer</strong>（以 <strong>PROJECT KYZE</strong> 品牌运营，本文中简称为 "FreeFireServer"、"KYZE"、"我们"）。本服务条款（"条款"）构成您（"用户"、"玩家"或"您"）与 FreeFireServer 运营团队之间具有法律约束力的协议。</p><p>本条款适用于您访问和使用与 FreeFireServer 关联的所有网站、认证端点、访问密钥生成系统、客户端下载库、Discord 机器人集成以及实时游戏服务器基础设施（统称为"服务"）。</p><p>在访问或使用本服务的任何部分之前，请仔细阅读本条款。如果您不同意此处规定的任何条款，您必须立即停止所有访问并卸载任何关联的客户端软件。</p>',
          },
          {
            id: "acceptance",
            title: "2. 条款接受",
            heading: "条款接受",
            html: '<p>创建账户、通过 Discord OAuth2 进行身份验证、生成访问密钥、下载游戏补丁或 APK 文件，或将游戏客户端连接到我们的 TCP/UDP 服务器地址，即表示您承认已阅读、理解并同意受本条款以及随附的<a href="/legal/privacy-policy">隐私政策</a>和<a href="/legal/cookie-policy">Cookie 政策</a>的约束。</p><p>在发布对本条款的任何修改后，您继续使用本服务即构成对修订后条款的明确接受。</p>',
          },
          {
            id: "eligibility",
            title: "3. 资格与年龄政策",
            heading: "服务资格与年龄政策",
            html: "<p>您必须年满 13 周岁（或您居住国同意数字在线服务所需的最低法定年龄）方可使用本服务。如果您年满 13 周岁但未达到您所在司法管辖区的法定成年年龄，您声明您的父母或法定监护人已代表您审阅并同意本条款。</p><p>本服务不针对 13 周岁以下的儿童，我们不会故意允许该年龄以下的个人创建账户或收集其信息。</p>",
          },
          {
            id: "service-description",
            title: "4. 服务说明",
            heading: "服务说明",
            html: '<p>FreeFireServer 提供独立的单人/多人游戏服务器环境和协议转换层，旨在与兼容的客户端版本进行交互，用于教育研究、延迟测试和自定义游戏比赛。本服务的主要功能包括：</p><ul><li><strong>账户认证与配对：</strong> 基于 Web 的注册、凭据验证和 Discord OAuth 账户绑定。</li><li><strong>访问密钥生命周期：</strong> 路由验证和用于服务器会话准入的临时密钥生成。</li><li><strong>匹配与实时游戏：</strong> Protobuf 驱动的比赛路由、大厅管理、房间创建和 TCP/UDP 游戏数据传输。</li><li><strong>客户端分发：</strong> 预先配置为连接私人服务器的精选 APK/XAPK 下载包。</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>非商业政策：无游戏内购买或订阅</span></div><p>FreeFireServer 严格在非商业、免费游戏（Free-to-Play）的基础上运营。我们不以真钱出售游戏内货币、虚拟钻石、通行证或付费特权。任何声称代表 FreeFireServer 出售付费道具的网站或个人均为欺诈。</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. 账户与认证安全",
            heading: "账户与账户安全",
            html: "<p>要访问本服务的某些功能，您可能需要使用唯一的用户名和密码注册账户，或使用您的 Discord 账户进行身份验证。</p><ul><li><strong>凭据保密性：</strong> 您全权负责维护您的凭据、认证令牌和会话密钥的机密性。您同意不与任何第三方共享您的账户凭据。</li><li><strong>账户活动：</strong> 您对在您的账户凭据下产生的所有操作、参与的比赛以及发送的聊天消息承担全部责任。</li><li><strong>多账户与机器人政策：</strong> 严禁使用机器人自动注册、撞库攻击和脚本批量注册，否则将导致立即封禁 IP 和子网。</li><li><strong>账户被盗：</strong> 如果您怀疑您的账户或会话令牌遭到未经授权的访问，必须立即通过官方 Discord 通知我们的管理团队。</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. 访问密钥与验证",
            heading: "访问密钥与验证系统",
            html: "<p>访问特定的游戏服务器房间、大厅或高级功能可能需要通过我们的密钥门户生成的有效<strong>访问密钥</strong>。</p><ul><li>密钥经过加密哈希处理，不可转让，并且仅在指定的持续时间或会话次数内有效。</li><li>绕过、伪造、自动抓取或逆向工程访问密钥验证机制或合作路由是对本条款的直接违规。</li><li>我们保留出于维护服务器稳定性和安全性的唯一酌情权撤销、终止或重新生成访问密钥的权利。</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. 客户端下载与软件",
            heading: "客户端下载与软件完整性",
            html: "<p>我们可能会提供预先配置了服务器主机覆盖的客户端软件包（例如 APK 或 XAPK 文件），以实现与我们基础设施的通信。</p><ul><li>客户端软件包仅为与 FreeFireServer 的兼容性以及个人非商业娱乐目的而提供。</li><li>您同意仅从我们的官方门户（例如 <code>download.zyron.site</code>）安装客户端文件，以确保完整性并防止恶意软件风险。</li><li>您承认在 Android 设备或模拟器上运行修改后的应用程序包完全由您自担风险并自行决定。</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. 公平游戏与行为准则",
            heading: "公平游戏与社区行为准则",
            html: "<p>FreeFireServer 致力于为所有玩家提供一个有竞争力的、有趣的、相互尊重的环境。在大厅、游戏内聊天或社区 Discord 频道中交流时，您同意：</p><ul><li>礼貌且尊重地对待所有玩家、管理员和工作人员。</li><li>杜绝仇恨言论、骚扰、歧视、霸凌、威胁行为或不良言行。</li><li>在匹配和自定义房间锦标赛期间保持公平游戏道德。</li><li>在排位/公开比赛中如发现错误、故障或漏洞，应立即向开发团队报告，而非恶意利用。</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. 禁止行为",
            heading: "严格禁止的行为",
            html: "<p>参与以下任何活动将导致立即永久终止您的账户、撤销访问密钥，并可能将您的设备/IP 地址永久列入黑名单：</p><ul><li><strong>作弊与内存注入：</strong> 使用自瞄（Aimbot）、透视（Wallhack）、速度修改、飞天、自动爆头、内存注入工具（例如 GameGuardian、修改后的 libil2cpp）或更改游戏机制的自定义脚本。</li><li><strong>基础设施攻击：</strong> 发起、协助或参与针对服务器端口（包括 19132、19133、19134、8084 或 Web API 端点）的拒绝服务攻击（DoS/DDoS）、洪水攻击或端口耗尽。</li><li><strong>协议滥用与封包注入：</strong> 伪造 Protobuf 数据包、伪造玩家 ID、伪造比赛战绩结算或恶意利用 TCP/UDP 套接字连接。</li><li><strong>冒充与社交工程：</strong> 冒充 FreeFireServer 管理员、开发者、版主或 Garena 员工。</li><li><strong>商业牟利：</strong> 为获取经济利益而出售、出租、转许可或变现访问密钥、账户或私服工具。</li><li><strong>恶意分发：</strong> 分发捆绑了木马、勒索软件、键盘记录器等被感染的客户端构建版本。</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. 知识产权",
            heading: "知识产权与非隶属声明",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>官方商标声明与第三方权利</span></div><p><strong>FreeFireServer（PROJECT KYZE）是一个独立的非商业研究项目。</strong> 它与 <strong>Garena International I Private Limited</strong>、<strong>Sea Limited</strong> 或其任何附属公司或子公司没有任何隶属、授权、赞助、认可或关联。</p></div><p>"Free Fire"、"Garena" 以及所有相关的游戏标题、徽标、角色模型、音频素材、动画和视觉艺术作品均为 Garena International 及其各自许可方独家拥有的注册商标和受版权保护的材料。</p><p>由 FreeFireServer 社区开发的所有自定义后端服务器逻辑、协议转换实现、匹配架构、Web 门户和文档均保留为项目贡献者的知识产权，并根据开放社区原则进行分发。</p>',
          },
          {
            id: "service-availability",
            title: "11. 服务可用性与维护",
            heading: "服务可用性与修改",
            html: "<p>虽然我们力求实现高正常运行时间和低服务器延迟，但 FreeFireServer 是在实验性社区基础上提供的。我们不保证服务不会中断、完全无错误或永久持续可用。</p><p>我们保留出于维护、协议更新、基础设施迁移或安全强化等原因，在有或无事先通知的情况下随时修改、暂停、限速、重启或永久终止任何功能、服务器节点或整个服务的权利。</p>",
          },
          {
            id: "suspension-termination",
            title: "12. 封禁与终止",
            heading: "账户封禁与服务终止",
            html: "<p>在出现以下情况时，我们保留随时暂停或永久终止您的账户、封禁您的玩家 UID、使您的有效访问密钥失效并阻止您的网络 IP 地址的权利，且不承担任何责任：</p><ul><li>您违反了本条款或附属政策的任何规定。</li><li>您的网络流量导致服务器不稳定、高丢包率或服务中断。</li><li>您试图利用安全漏洞或绕过反作弊机制。</li><li>执法部门要求或出于合法的法律请求。</li></ul><p>您可以随时停止使用本服务并通过我们的支持团队请求删除账户记录来终止与 FreeFireServer 的协议。</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. 免责声明",
            heading: "保证免责声明",
            html: '<p>在适用法律允许的最大范围内，本服务（包括所有软件、访问密钥、服务器和内容）均严格按照 <strong>"现状"（AS IS）</strong> 和 <strong>"现有"（AS AVAILABLE）</strong> 的基础提供，不作任何形式的明示、暗示、法定或其他保证。</p><p>我们明确拒绝就适销性、特定用途的适用性、所有权、准确性、安全性、系统集成和不侵权做出任何保证。我们不保证服务将满足您的需求、无中断运行、无错误，或与所有 Android 设备或模拟器兼容。</p>',
          },
          {
            id: "limitation-liability",
            title: "14. 责任限制",
            heading: "责任限制",
            html: "<p>在适用法律允许的最大范围内，FreeFireServer 的运营者、开发者、版主、贡献者或托管服务提供商在任何情况下均不对任何间接、偶然、特殊、后果性、惩罚性或惩戒性损害承担责任，包括但不限于：</p><ul><li>游戏进度、排名、虚拟统计数据或激活密钥的丢失。</li><li>设备故障、操作系统崩溃或数据损坏。</li><li>对您的传输或账户数据的未经授权访问、更改或拦截。</li><li>服务中断、网络延迟或服务器宕机。</li></ul><p>由于本服务 100% 免费提供，因本条款或您使用本服务而产生的或与之相关的我们的全部累计赔偿责任不得超过零美元（$0.00 USD）。</p>",
          },
          {
            id: "indemnification",
            title: "15. 赔偿",
            heading: "赔偿与免责",
            html: "<p>您同意对因以下原因引起的或以任何方式与之相关的任何索赔、责任、损害、损失、成本和费用（包括合理的律师费），为 FreeFireServer、其维护者、开发者和社区志愿者进行辩护、赔偿并使其免受损害：</p><ul><li>您访问或使用本服务；</li><li>您违反本条款的任何规定；</li><li>您侵犯或违反任何第三方的知识产权或隐私权；或</li><li>由于您的客户端会话造成的任何有害行为、作弊软件部署或基础设施破坏。</li></ul>",
          },
          {
            id: "governing-law",
            title: "16. 准据法与争议解决",
            heading: "准据法与争议解决",
            html: "<p>本条款应根据国际合同法的一般原则和开源软件社区规范进行解释和管辖，不适用任何法律冲突规定。</p><p>如果发生因本服务引起的或与本服务相关的任何争议、分歧或索赔，您同意首先通过 Discord 或电子邮件向我们的管理团队提交申诉的详细描述，尝试以非正式方式友好解决。</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. 条款变更",
            heading: "本条款的变更",
            html: '<p>我们保留自行决定修订、更新或修改本条款的权利。发生变更时，我们将更新本页面顶部的"最后更新"日期。对于重大修改，我们可能会在 Web 门户或社区 Discord 服务器上提供显着通知。</p><p>在发布更新条款后，您继续使用本服务即确认您对修改内容的约束力同意。</p>',
          },
          {
            id: "contact-information",
            title: "18. 联系方式",
            heading: "联系方式与支持信息",
            html: '<p>如果您对本服务条款有任何问题、法律通知或反馈，请通过我们的官方渠道与我们的团队取得联系：</p><ul><li><strong>官方支持邮箱：</strong> <code>support@zyron.site</code></li><li><strong>法律与违规申诉：</strong> <code>legal@zyron.site</code></li><li><strong>官方 Discord 社区：</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "隐私政策",
        subtitle:
          "了解 FreeFireServer 如何收集、保护和处理技术数据、玩家凭据和服务器连接遥测数据。",
        summaryTitle: "隐私政策概览",
        summaryText:
          "FreeFireServer 严格执行数据最小化原则。我们仅收集注册账户、路由游戏匹配连接、防止机器人滥用以及保护服务器基础设施所必需的最基本技术标识符。我们不会出售您的个人数据、不会进行广告画像，也不会收集任何付款信息。",
        sections: [
          {
            id: "introduction",
            title: "1. 简介与隐私理念",
            heading: "简介与隐私处理理念",
            html: '<p>本隐私政策说明了 <strong>FreeFireServer</strong>（以 <strong>PROJECT KYZE</strong> 运营，以下简称"我们"）在您访问我们的认证门户、访问密钥服务、客户端下载库、Discord 集成和实时游戏服务器时，如何处理、保护和存储所收集的个人及技术信息。</p><p>我们认为隐私是一项基本标准。我们的后端架构遵循<em>从设计阶段融入隐私（Privacy by Design）</em>原则：我们仅收集提供可靠的多人游戏服务器模拟、执行反作弊完整性以及缓解拒绝服务威胁所严格需要的数据。</p>',
          },
          {
            id: "information-collected",
            title: "2. 收集的信息",
            heading: "我们收集的信息类型",
            html: '<p>我们不收集敏感的人口统计数据、政府签发的身份证件、实际地址或财务数据。我们处理的信息分为三个不同类别：</p><h3>A. 您自愿提供的信息</h3><ul><li><strong>账户凭据：</strong> 直接注册时，我们收集您选择的用户名、游戏内昵称和加密加盐的密码哈希。我们绝不会以明文形式存储密码。</li><li><strong>Discord OAuth 资料数据：</strong> 如果您选择通过 Discord OAuth2 绑定或认证，我们仅接收您的 Discord 用户 ID、用户名/头像和已验证的电子邮件地址，以创建并配对玩家账户。</li><li><strong>社区支持沟通：</strong> 如果您通过 Discord 或电子邮件联系工作人员，我们会保留您的消息记录和联系地址以解决您的咨询。</li></ul><h3>B. 技术与基础设施信息</h3><ul><li><strong>网络标识符：</strong> 在 TCP/UDP 套接字握手期间记录的互联网协议（IP）地址、端口号、连接时间戳和延迟/Ping 测量值。</li><li><strong>客户端与协议元数据：</strong> 游戏程序在与服务器协商期间提供的客户端版本标识符（例如 <code>1.70.x</code>）、数据包序列令牌和设备架构标头。</li><li><strong>服务器安全日志：</strong> 为检测漏洞利用、重放攻击或端口洪水而生成的速率限制计数器、HTTP 请求签名和错误诊断数据。</li></ul><h3>C. 访问密钥与验证数据</h3><ul><li><strong>访问密钥哈希：</strong> 通过密钥门户生成的临时字母数字密钥哈希，与激活时间戳和路由完成验证状态相关联。</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>不收集任何财务或支付信息</span></div><p>FreeFireServer 不处理信用卡、借记卡、银行账户或数字钱包。我们不出售虚拟道具或订阅服务，绝不会索要您的财务或支付信息。</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. 数据收集方式",
            heading: "信息收集方式",
            html: "<p>信息通过以下机制收集：</p><ul><li><strong>用户直接输入：</strong> 在我们的注册门户上提交表单或输入访问密钥时。</li><li><strong>OAuth2 API 集成：</strong> 当您授权 FreeFireServer OAuth 应用程序时从 Discord Inc. 接收。</li><li><strong>自动网络连接：</strong> 当与我们的 REST 端点、反向代理和匹配服务器通信时，由您的浏览器或游戏客户端应用程序自动传输。</li></ul>",
          },
          {
            id: "purpose-of-processing",
            title: "4. 处理目的与法律依据",
            heading: "处理目的与法律依据",
            html: "<p>我们严格在以下合法目的下处理您的数据：</p><ul><li><strong>提供游戏与匹配：</strong> 验证玩家会话、验证访问权限、配对大厅，并在比赛中广播玩家位置和游戏状态。</li><li><strong>账户安全：</strong> 验证凭据、管理令牌到期并防止撞库攻击。</li><li><strong>反作弊与公平游戏执行：</strong> 分析数据包结构和比赛结算，以检测自瞄挂、内存注入、加速挂和未经授权的协议篡改。</li><li><strong>网络防御与稳定性：</strong> 执行速率限制、缓解分布式拒绝服务（DDoS）攻击并解决服务器崩溃问题。</li></ul>",
          },
          {
            id: "security-measures",
            title: "5. 安全与加密",
            heading: "安全措施与密码学",
            html: "<p>我们实施了强大的管理、技术和加密控制，以保护您的数据免受未经授权的访问、丢失或更改：</p><ul><li><strong>传输中加密：</strong> 所有 Web 流量和 API 通信均严格使用采用现代密码套件的 TLS 1.2 和 TLS 1.3 进行加密。</li><li><strong>密码学密码哈希：</strong> 密码使用行业标准的加盐哈希算法（Bcrypt/Argon2）进行转换。我们绝不存储原始明文密码。</li><li><strong>令牌安全与防重放：</strong> 会话令牌和配对标识符使用具有短生存时间（TTL）到期窗口和重放保护的 HMAC-SHA256 密钥进行数字签名。</li><li><strong>数据库隔离：</strong> 认证表在具有受限网络访问的专用模式和隔离数据库集群中进行隔离。</li></ul>",
          },
          {
            id: "data-retention",
            title: "6. 数据保留与删除",
            heading: "数据保留期限与清理计划",
            html: '<p>我们保留信息的时间不会超过实现本政策所述目的所需的时间。数据生命周期时间表安排如下：</p><div class="table-container"><table class="legal-table"><thead><tr><th>数据类型</th><th>目的</th><th>保留期限</th><th>清理机制</th></tr></thead><tbody><tr><td><strong>账户资料（UID、用户名、Discord ID）</strong></td><td>玩家认证与个人数据</td><td>有效账户存在期间</td><td>在收到经验证的用户删除请求时删除</td></tr><tr><td><strong>临时配对与验证令牌</strong></td><td>账户绑定与密钥兑换</td><td>10 至 15 分钟</td><td>自动 Redis TTL 过期清理</td></tr><tr><td><strong>访问密钥哈希</strong></td><td>会话准入授权</td><td>密钥有效期内（通常为 24 小时）</td><td>自动失效与数据库轮换</td></tr><tr><td><strong>服务器访问与错误诊断日志</strong></td><td>DDoS 防御与崩溃调试</td><td>14 至 30 天</td><td>滚动日志轮换与永久删除</td></tr><tr><td><strong>速率限制与防滥用 IP 哈希</strong></td><td>防洪水攻击与防暴力破解</td><td>1 至 24 小时</td><td>内存缓存自动逐出</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. Cookie 与本地存储",
            heading: "Cookie 与本地存储",
            html: '<p>我们使用必要的浏览器 Cookie 和本地存储令牌来保持您的登录会话、防止跨站请求伪造（CSRF）并保存您的 UI 主题偏好设置。</p><p>有关每个 Cookie 的逐项分析、持续时间、提供商和分类的详细信息，请查看我们全面的 <a href="/legal/cookie-policy">Cookie 政策</a>。</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">管理 Cookie 与隐私偏好设置</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">您可以随时查看、修改或撤回您的 Cookie 偏好设置。</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>隐私选择</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. 第三方服务",
            heading: "第三方服务与基础设施",
            html: '<p>为了保持性能、安全性和身份验证，我们与有限数量的受信任服务提供商进行对接：</p><ul><li><strong>Discord Inc. (OAuth 2.0 提供商)：</strong> 促进去中心化的单点登录认证和社区身份绑定。受 <a href="https://discord.com/privacy" target="_blank" rel="noopener noreferrer">Discord 隐私政策</a> 约束。</li><li><strong>Cloudflare Inc. (安全、DNS 与 CDN)：</strong> 提供 DDoS 缓解、边缘缓存、Web 应用程序防火墙（WAF）过滤和 SSL 终止。受 <a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare 隐私政策</a> 约束。</li><li><strong>Agora.io (可选游戏内语音 SDK)：</strong> 如果在比赛期间启用了近距离语音聊天，则音频流数据包通过加密的 Agora RTC 通道传输。</li><li><strong>短链接 / 密钥路由验证合作伙伴：</strong> 在访问密钥生成期间进行临时令牌验证。</li></ul><p>在任何情况下，我们都不会向第三方数据经纪商、营销商或广告商出售、出租或出借玩家信息。</p>',
          },
          {
            id: "international-transfers",
            title: "9. 国际数据传输",
            heading: "国际数据传输",
            html: "<p>FreeFireServer 在多个地理区域运营全球游戏服务器和内容分发节点，以最大程度地减少全球玩家的延迟。您的技术连接信息可能会在位于您居住国境外的服务器上进行处理。</p><p>无论服务器位置如何，所有节点均按照本政策中详述的统一加密和保留标准运行。</p>",
          },
          {
            id: "children-privacy",
            title: "10. 儿童隐私",
            heading: "儿童隐私保护",
            html: "<p>保护未成年人的隐私至关重要。FreeFireServer 不会故意收集或索取 13 岁以下儿童的个人信息。</p><p>如果我们发现在没有经证实的可验证父母同意的情况下由 13 岁以下用户注册了账户，我们将立即从我们的服务器中清除该账户记录及相关数据。如果您认为 13 岁以下儿童向我们提供了数据，请立即通过 <code>privacy@zyron.site</code> 与我们的团队联系。</p>",
          },
          {
            id: "user-rights",
            title: "11. 用户权利与删除请求",
            heading: "您的权利与数据删除请求",
            html: '<p>根据您所在的司法管辖区，您可能对您的个人信息拥有特定权利，包括：</p><ul><li><strong>访问与便携权：</strong> 您可以索取与您的玩家 UID 关联的个人信息副本。</li><li><strong>更正权：</strong> 您可以通过个人资料设置更新您的用户名或凭据。</li><li><strong>删除权（注销账户）：</strong> 您可以通过联系我们的支持团队，请求永久删除您的玩家账户、Discord 绑定元数据和存储的战绩。</li><li><strong>撤回同意权：</strong> 您可以随时通过"隐私选择"弹窗撤回您的 Cookie 偏好设置。</li></ul><p>要提交正式的数据删除或访问请求，请发送电子邮件至 <code>privacy@zyron.site</code>，并附上您注册的用户名或玩家 UID。请求将在 14 个工作日内得到验证和处理。</p>',
          },
          {
            id: "policy-changes",
            title: "12. 政策变更",
            heading: "本隐私政策的变更",
            html: '<p>我们可能会定期更新本隐私政策，以反映技术调整、新服务器功能或法规标准。当发生更改时，我们将更新本文档顶部的"最后更新"时间戳。</p><p>对于改变个人信息处理方式的重大调整，我们将通过 Web 门户或社区公告提供明确通知。</p>',
          },
          {
            id: "contact-privacy",
            title: "13. 隐私联系方式",
            heading: "隐私联系信息",
            html: '<p>如果您对本隐私政策或我们的数据处理做法有任何疑问、疑虑或请求，请联系我们的隐私与数据保护团队：</p><ul><li><strong>隐私官员邮箱：</strong> <code>privacy@zyron.site</code></li><li><strong>综合支持：</strong> <code>support@zyron.site</code></li><li><strong>官方 Discord 社区：</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      cookies: {
        title: "Cookie 及存储政策",
        subtitle:
          "了解 FreeFireServer 如何使用必要的 Cookie 和本地存储来保护玩家会话并保存界面偏好设置。",
        summaryTitle: "Cookie 使用概览",
        summaryText:
          "FreeFireServer 仅使用对身份验证、安全验证以及保存视觉主题偏好至关重要的 Cookie 和浏览器本地存储。我们不使用第三方广告跟踪器、营销像素或商业数据收集 Cookie。您可以随时使用我们内置的偏好设置弹窗调整可选设置。",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. 什么是 Cookie 和存储？",
            heading: "什么是 Cookie 与网络存储技术？",
            html: "<p><strong>Cookie</strong> 是您访问的网站放置在您的计算机、智能手机或平板电脑上的小型字母数字文本文件。现代网络平台广泛使用它们来使网站高效运行、保留用户偏好并提供会话安全性。</p><p>除了标准 HTTP Cookie 之外，现代 Web 应用程序还利用相关的 Web 存储技术：</p><ul><li><strong>本地存储（<code>localStorage</code>）：</strong> 跨浏览器标签页和会话保留数据的浏览器存储，直到被用户或脚本有意清除。主要用于深色模式和 Cookie 同意状态等长期偏好。</li><li><strong>会话存储（<code>sessionStorage</code>）：</strong> 一旦关闭当前浏览器标签页或窗口即自动过期的浏览器存储。用于临时配对流程。</li></ul>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. 我们如何使用存储技术",
            heading: "FreeFireServer 如何使用存储技术",
            html: "<p>我们严格出于合法、功能性的目的使用 Cookie 和浏览器存储：</p><ul><li><strong>会话认证：</strong> 在您浏览玩家仪表盘和访问密钥页面时保持您的认证状态。</li><li><strong>防滥用与安全性：</strong> 在注册和密钥验证期间防止跨站请求伪造（CSRF）、重放攻击和机器人自动化。</li><li><strong>界面个性化：</strong> 记住您选择的配色方案（深色 / 浅色主题）和声音设置。</li><li><strong>同意记忆：</strong> 存储您的 Cookie 横幅选择，以便不会在每次页面加载时重复提示您。</li></ul>",
          },
          {
            id: "cookie-inventory",
            title: "3. 有效 Cookie 清单",
            heading: "当前活跃的 Cookie 与存储键清单",
            html: '<p>下表列出了 FreeFireServer Web 门户中使用的确切 Cookie 和存储键：</p><div class="table-container"><table class="legal-table"><thead><tr><th>键 / 名称</th><th>类型</th><th>提供者</th><th>目的</th><th>有效期</th><th>类别</th></tr></thead><tbody><tr><td><code>kyze_session</code> / <code>token</code></td><td>HTTP Cookie / LocalStorage</td><td>FreeFireServer (第一方)</td><td>存储加密的 JWT 令牌以保持玩家在仪表盘间的身份认证。</td><td>30 天</td><td><span class="section-num" style="font-size: 11px;">必要</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>LocalStorage / Cookie</td><td>FreeFireServer (第一方)</td><td>记录您的 Cookie 类别同意偏好（必要 / 分析 / 营销）。</td><td>180 天</td><td><span class="section-num" style="font-size: 11px;">必要</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer (第一方)</td><td>保存 UI 主题偏好（深色模式 / 浅色模式）和音效开关。</td><td>永久</td><td><span class="section-num" style="font-size: 11px;">功能</span></td></tr><tr><td><code>pair_id</code> / <code>guest_id</code></td><td>SessionStorage</td><td>FreeFireServer (第一方)</td><td>Discord OAuth 认证和注册配对期间使用的临时标识符。</td><td>仅限会话</td><td><span class="section-num" style="font-size: 11px;">必要</span></td></tr><tr><td><code>__cf_bm</code> / <code>cf_clearance</code></td><td>HTTP Cookie</td><td>Cloudflare (第三方 CDN)</td><td>Cloudflare 机器人管理令牌，用于区分真人与自动化攻击机器人。</td><td>30 分钟 – 1 年</td><td><span class="section-num" style="font-size: 11px;">安全</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. Cookie 分类",
            heading: "Cookie 类别",
            html: '<h3>A. 绝对必要的 Cookie（始终启用）</h3><p>这些 Cookie 对我们网站和游戏门户的基本运行至关重要。没有这些 Cookie，登录认证、访问密钥兑换和 DDoS 缓解等服务将无法运行。它们不能被停用。</p><h3>B. 功能与偏好 Cookie（可选）</h3><p>这些 Cookie 允许我们的网站记住您做出的选择（例如深色主题偏好、UI 布局切换或音频设置），以提供增强的个性化用户体验。</p><h3>C. 分析与性能 Cookie（可选且默认禁用）</h3><p>这些 Cookie 帮助我们了解总访问流量、页面加载持续时间和错误率，以便我们可以优化服务器性能。所有分析遥测均经过严格匿名化处理，不进行个人画像。</p><h3>D. 广告与营销 Cookie（未使用）</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>零商业广告跟踪器</span></div><p>FreeFireServer 不部署商业广告跟踪 Cookie、Google AdSense 像素、Facebook Pixel 跟踪器或行为营销信标。</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. 管理偏好设置",
            heading: "管理您的 Cookie 偏好设置",
            html: '<p>您对可选 Cookie 拥有完全的控制权。您可以随时通过点击下面的按钮或通过任何页面底部的"隐私选择"链接打开专用的 Cookie 偏好设置弹窗：</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">交互式 Cookie 设置弹窗</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">切换可选类别或即时更新您的同意设置。</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>打开 Cookie 偏好设置</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. 浏览器控制",
            heading: "浏览器级别的 Cookie 控制",
            html: '<p>除了我们网站上的偏好管理器之外，大多数 Web 浏览器还允许您通过其配置设置阻止、删除或管理 Cookie：</p><ul><li><strong>Google Chrome：</strong> 设置 &gt; 隐私和安全 &gt; 第三方 Cookie。</li><li><strong>Mozilla Firefox：</strong> 设置 &gt; 隐私与安全 &gt; Cookie 和网站数据。</li><li><strong>Apple Safari：</strong> 偏好设置 &gt; 隐私 &gt; 管理网站数据。</li><li><strong>Microsoft Edge：</strong> 设置 &gt; Cookie 和网站权限 &gt; 管理和删除 Cookie 与网站数据。</li><li><strong>Brave 浏览器：</strong> Brave Shields 默认提供对第三方 Cookie 和跟踪器的内置阻止。</li></ul><p style="font-size: 13px; color: var(--text-faint);"><em>注意：</em>在浏览器中禁用绝对必要的 Cookie 可能会导致身份验证会话失败，并阻止您登录或生成访问密钥。</p>',
          },
          {
            id: "third-party-cookies",
            title: "7. 第三方技术",
            heading: "第三方技术与 CDN",
            html: "<p>当您访问我们的网站时，某些第三方服务提供基本的基础设施功能：</p><ul><li><strong>Cloudflare：</strong> Cloudflare 设置必要的安全 Cookie（<code>__cf_bm</code>）以识别恶意流量并保护我们的源服务器免受第 7 层 DDoS 洪水的攻击。</li><li><strong>Discord OAuth：</strong> 通过 Discord 进行身份验证时，Discord 可能会在其自己的域（<code>discord.com</code>）上设置会话 Cookie，以管理您在其平台上的登录状态。</li></ul>",
          },
          {
            id: "retention-duration",
            title: "8. 保存期限与过期",
            heading: "存储期限与到期时间",
            html: "<p>会话 Cookie 在您关闭 Web 浏览器时会自动清除。持久性 Cookie 和本地存储记录在设备上保留其指定的时间（例如 Cookie 偏好设置为 180 天），或者直到您手动清除浏览器缓存和 Cookie。</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. 政策变更",
            heading: "本 Cookie 政策的变更",
            html: '<p>我们可能会不时更新本 Cookie 政策，以反映我们技术栈的修改或法律要求。发生更新时，我们将调整本文档顶部的"最后更新"日期。</p><p>如果我们引入新的非必要 Cookie 类别，我们将通过 Cookie 同意横幅再次提示您，以记录您更新后的偏好。</p>',
          },
          {
            id: "contact-us",
            title: "10. 联系方式",
            heading: "联系与咨询",
            html: '<p>如果您对我们的 Cookie 做法有疑问或在管理存储设置方面需要帮助，请联系我们的团队：</p><ul><li><strong>隐私支持邮箱：</strong> <code>privacy@zyron.site</code></li><li><strong>综合支持：</strong> <code>support@zyron.site</code></li><li><strong>Discord 支持：</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
    },
    ja: {
      terms: {
        title: "利用規約",
        subtitle:
          "FreeFireServer のプレイヤーアカウント、クライアントソフトウェア、フェアプレイ基準およびサーバー利用を規定する公式の法的規約。",
        summaryTitle: "規約の概要（わかりやすい解説）",
        summaryText:
          "FreeFireServer (KYZE) は、研究、ネットワーク実験、コミュニティプレイのために作成された無料の非営利プライベートサーバーエミュレータです。本ポータルを利用し、クライアントファイルをダウンロードし、アクセスキーを生成し、試合に参加することにより、フェアプレイ規則を遵守し、チートや不正行為を行わず、本プロジェクトが Garena とは無関係の独立したコミュニティプロジェクトであることを理解し同意したものとみなされます。",
        sections: [
          {
            id: "introduction",
            title: "1. はじめに＆概要",
            heading: "はじめに＆概要",
            html: "<p><strong>FreeFireServer</strong>（<strong>PROJECT KYZE</strong> ブランドとして運営、以下「FreeFireServer」「KYZE」「当方」といいます）へようこそ。本利用規約（以下「本規約」）は、お客様（「ユーザー」「プレイヤー」または「あなた」）と FreeFireServer 運営者との間で法的に拘束力を持つ合意を形成します。</p><p>本規約は、FreeFireServer に関連するすべてのウェブサイト、認証エンドポイント、アクセスキー生成システム、クライアントダウンロードリポジトリ、Discord ボット連携、およびリアルタイムゲームサーバーインフラストラクチャ（総称して「本サービス」）へのアクセスおよび利用に適用されます。</p><p>本サービスのいかなる部分にアクセスまたは利用する前にも、本規約を注意深くお読みください。本規約の条項に同意されない場合は、直ちにすべてのアクセスを停止し、関連するクライアントソフトウェアをアンインストールしてください。</p>",
          },
          {
            id: "acceptance",
            title: "2. 規約への同意",
            heading: "規約への同意",
            html: '<p>アカウントの作成、Discord OAuth2 による認証、アクセスキーの生成、ゲームパッチや APK ファイルのダウンロード、または当方の TCP/UDP サーバーアドレスへの接続を行うことにより、お客様は本規約、ならびに当方の<a href="/legal/privacy-policy">プライバシーポリシー</a>および<a href="/legal/cookie-policy">Cookie ポリシー</a>を読み、理解し、拘束されることに同意したものとみなされます。</p><p>本規約の改定が公開された後も継続して本サービスをご利用いただくことで、改定後の規約に明確に同意したものとみなされます。</p>',
          },
          {
            id: "eligibility",
            title: "3. 利用資格と年齢制限",
            heading: "利用資格と年齢制限",
            html: "<p>本サービスを利用するには、13歳以上（またはお客様の居住国でオンラインデジタルサービスへの同意に要求される法定最低年齢）である必要があります。13歳以上かつ成年年齢未満である場合は、親権者または法定代理人が本規約を確認し同意していることを表明するものとします。</p><p>本サービスは13歳未満のお子様を対象としておらず、意図的にアカウント作成を許可したり情報を収集したりすることはありません。</p>",
          },
          {
            id: "service-description",
            title: "4. サービスの説明",
            heading: "サービスの説明",
            html: '<p>FreeFireServer は、教育研究、遅延（Ping）テスト、カスタムマッチのために互換性のあるクライアントと連携するよう設計された、独立したマルチプレイヤーゲームサーバー環境およびプロトコル変換層を提供します。主な機能は以下の通りです：</p><ul><li><strong>アカウント認証と連携：</strong> Web ベースの登録、認証情報の検証、および Discord OAuth アカウントの紐付け。</li><li><strong>アクセスキーのライフサイクル：</strong> ルート検証とサーバーセッション入場のための短期アクセスキー生成。</li><li><strong>マッチメイキングとリアルタイム対戦：</strong> Protobuf ベースのマッチルーティング、ロビー管理、ルーム作成、および TCP/UDP ゲーム通信。</li><li><strong>クライアント配布：</strong> プライベートサーバー接続用に事前設定された APK/XAPK パッケージ。</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>非営利ポリシー：ゲーム内課金やサブスクリプションは一切ありません</span></div><p>FreeFireServer は完全に無料（Free-to-Play）の非営利モデルで運営されています。ゲーム内通貨、仮想ダイヤ、バトルパス、有料アイテムの金銭販売は一切行いません。FreeFireServer を装って有料アイテムを販売するウェブサイトや個人はすべて詐欺です。</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. アカウントとセキュリティ",
            heading: "アカウントとアカウントセキュリティ",
            html: "<p>本サービスの特定の機能を利用するには、一意のユーザー名とパスワードによるアカウント登録、または Discord アカウントによる認証が必要です。</p><ul><li><strong>認証情報の機密性：</strong> 認証情報、セッショントークン、アクセスキーの機密性を維持する責任はお客様にあります。第三者とアカウントを共有しないことに同意するものとします。</li><li><strong>アカウントでの活動：</strong> お客様のアカウント認証情報の下で行われたすべての操作、対戦、チャットメッセージについて全責任を負うものとします。</li><li><strong>複数アカウントおよびボットポリシー：</strong> 自動スクリプトによるアカウント作成、パスワードリスト攻撃、ボット登録は固く禁止されており、即座に IP およびサブネットが遮断されます。</li><li><strong>アカウントの不正利用：</strong> アカウントやセッショントークンへの不正アクセスが疑われる場合は、直ちに公式 Discord から運営チームに通報してください。</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. アクセスキーと認証",
            heading: "アクセスキーと検証システム",
            html: "<p>特定のゲームサバールーム、ロビー、または高度な機能へのアクセスには、キーポータルで生成された有効な<strong>アクセスキー</strong>が必要となる場合があります。</p><ul><li>キーは暗号化ハッシュ化されており、譲渡不可で、指定された有効期間またはセッション数のみ有効です。</li><li>アクセスキー検証システムや提携ルートのバイパス、偽装、自動スクレイピング、リバースエンジニアリングは本規約の直接的な違反です。</li><li>サーバーの安定性と安全性を維持するため、当方の独自の裁量でアクセスキーを失効、無効化、または再生成する権利を留保します。</p></ul>",
          },
          {
            id: "downloads-software",
            title: "7. ダウンロードとソフトウェア",
            heading: "クライアントダウンロードとソフトウェアの完全性",
            html: "<p>当方は、当方のインフラとの通信を可能にするためにサーバーホストの上書きがあらかじめ設定されたクライアントパッケージ（APK または XAPK ファイル）へのアクセスを提供する場合があります。</p><ul><li>クライアントパッケージは、FreeFireServer との互換性および個人的・非商業的な娯楽目的でのみ提供されます。</li><li>安全性を確保しマルウェアのリスクを防ぐため、必ず公式ポータル（<code>download.zyron.site</code> など）からのみクライアントファイルをインストールしてください。</li><li>Android 端末やエミュレータ上で改変されたアプリケーションを実行することは、お客様自身の自己責任で行われることを了承するものとします。</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. フェアプレイと行動規範",
            heading: "フェアプレイとコミュニティ行動規範",
            html: "<p>FreeFireServer は、すべてのプレイヤーに公平で楽しく、互いに尊重し合える環境を提供することをお約束します。ロビー、ゲーム内チャット、Discord チャンネルでの交流において、以下に同意するものとします：</p><ul><li>すべてのプレイヤー、モデレーター、スタッフに対して礼儀と敬意を持って接すること。</li><li>ヘイトスピーチ、嫌がらせ、差別、いじめ、脅迫的または有害な言動を一切行わないこと。</li><li>マッチメイキングおよびカスタムルーム大会においてフェアプレイの精神を維持すること。</li><li>ゲーム内でバグや不具合を発見した場合は、不正利用せず直ちに開発チームに報告すること。</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. 禁止事項",
            heading: "厳格に禁止されている行為",
            html: "<p>以下の行為に関与した場合、アカウントの即時永久停止、アクセスキーの失効、および端末/IP アドレスの永久ブラックリスト登録が行われます：</p><ul><li><strong>チートおよびメモリ改変：</strong> エイムボット、ウォールハック、加速、飛行、自動ヘッドショット、メモリ注入ツール（GameGuardian、改変 libil2cpp 等）、ゲームの挙動を変更するカスタムスクリプトの使用。</li><li><strong>インフラへの攻撃：</strong> サーバーポート（19132, 19133, 19134, 8084 または Web API）に対する DoS/DDoS 攻撃、フラッド攻撃、ポート枯渇攻撃の実行、支援、または参加。</li><li><strong>プロトコル不正利用とパケット偽造：</strong> 不正な Protobuf パケットの作成、プレイヤー ID の偽装、試合結果の改ざん、TCP/UDP ソケットの悪用。</li><li><strong>なりすましとソーシャルエンジニアリング：</strong> FreeFireServer の管理者、開発者、モデレーター、または Garena スタッフを詐称する行為。</li><li><strong>営利目的の搾取：</strong> 金銭的利益のためにアクセスキー、アカウント、プライベートサーバー用ツールを販売、貸与、再許諾、または収益化する行為。</li><li><strong>不正プログラムの配布：</strong> 当方のクライアントツールにトロイの木馬、ランサムウェア、キーロガー等を仕込んで配布する行為。</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. 知的財産権",
            heading: "知的財産権と非提携に関する免責条項",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>公式商標表示および第三者の権利</span></div><p><strong>FreeFireServer (PROJECT KYZE) は独立した非営利の研究プロジェクトです。</strong> 本プロジェクトは、<strong>Garena International I Private Limited</strong>、<strong>Sea Limited</strong>、またはその関連会社・子会社とは一切提携、承認、後援、推奨されておらず、関係もありません。</p></div><p>「Free Fire」、「Garena」、および関連するすべてのゲームタイトル、ロゴ、キャラクターモデル、音声、アニメーション、ビジュアルアートワークは、Garena International およびそのライセンサーが独占的に所有する登録商標および著作物です。</p><p>FreeFireServer コミュニティによって作成されたすべてのカスタムバックエンドロジック、プロトコル変換実装、マッチメイキング設計、Web ポータル、およびドキュメントは、プロジェクト貢献者の知的財産であり、オープンコミュニティの原則に基づいて配布されます。</p>',
          },
          {
            id: "service-availability",
            title: "11. 提供状況とメンテナンス",
            heading: "サービスの提供状況と変更",
            html: "<p>高い稼働率と低遅延を目指していますが、FreeFireServer は実験的なコミュニティベースで提供されています。無中断、エラーなし、または永続的な継続提供を保証するものではありません。</p><p>当方は、メンテナンス、プロトコル更新、インフラ移行、セキュリティ強化などの理由により、事前の通知の有無にかかわらず、いつでも特定の機能、サーバーノード、またはサービス全体を変更、停止、制限、再起動、または永久に終了する権利を留保します。</p>",
          },
          {
            id: "suspension-termination",
            title: "12. 停止および終了",
            heading: "アカウントの停止および利用終了",
            html: "<p>以下の場合、当方は法的責任を負うことなく、いつでもアカウントを一時停止または永久停止し、プレイヤー UID を禁止し、アクセスキーを無効化し、IP アドレスを遮断する権利を留保します：</p><ul><li>本規約または付随するポリシーの条項に違反した場合。</li><li>ネットワークトラフィックがサーバーの不安定化、高パケットロス、または障害を引き起こした場合。</li><li>セキュリティ脆弱性を悪用しようとしたり、アンチチートを回避しようとした場合。</li><li>法執行機関からの要請または正当な法的手続きによる場合。</li></ul><p>プレイヤーは、サービスの利用を停止しサポートチームにアカウント削除を申請することで、いつでも本契約を終了することができます。</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. 保証の否認",
            heading: "保証の否認",
            html: "<p>適用法で認められる最大限の範囲で、すべてのソフトウェア、アクセスキー、サーバー、コンテンツを含む本サービスは、明示的、黙示的、法的にかかわらず、いかなる保証もなく<strong>「現状有姿（AS IS）」</strong>および<strong>「提供可能な状態（AS AVAILABLE）」</strong>で厳格に提供されます。</p><p>当方は、商品性、特定目的への適合性、権利の完全性、正確性、セキュリティ、システム統合、権利非侵害に関するすべての保証を明示的に否認します。本サービスがお客様の要求を満たすこと、エラーなく中断なく動作すること、すべての Android 端末やエミュレータで動作することを保証するものではありません。</p>",
          },
          {
            id: "limitation-liability",
            title: "14. 責任の制限",
            heading: "責任の制限",
            html: "<p>適用法で許容される最大限の範囲において、FreeFireServer の運営者、開発者、モデレーター、貢献者、ホスティング事業者は、以下を含むいかなる間接損害、付随的損害、特別損害、結果的損害、懲罰的損害についても一切の責任を負いません：</p><ul><li>ゲーム進行状況、ランク、仮想データ、アクティベーションキーの喪失。</li><li>端末の誤作動、OS のクラッシュ、データの破損。</li><li>通信やアカウントデータへの不正アクセス、改ざん、傍受。</li><li>サービスの中断、ネットワーク遅延、サーバーの停止。</li></ul><p>本サービスは完全無料で提供されているため、本規約またはサービスの利用に起因または関連する当方の損害賠償責任の総額は、いかなる場合も 0 ドル（$0.00 USD）を超えないものとします。</p>",
          },
          {
            id: "indemnification",
            title: "15. 免責・補償",
            heading: "補償と免責",
            html: "<p>お客様は、以下に起因または関連するすべての請求、責任、損害、損失、費用（合理的な弁護士費用を含む）から、FreeFireServer、その管理者、開発者、コミュニティボランティアを防御、補償し、損害を与えないことに同意するものとします：</p><ul><li>お客様による本サービスへのアクセスまたは利用；</li><li>お客様による本規約の違反；</li><li>お客様による第三者の知的財産権またはプライバシー権の侵害；または</li><li>お客様のクライアントセッションに起因する有害行為、チート配布、またはインフラ障害。</li></ul>",
          },
          {
            id: "governing-law",
            title: "16. 準拠法と紛争解決",
            heading: "準拠法と紛争解決",
            html: "<p>本規約は、法の抵触に関する原則を排除し、一般的な国際契約法の原則およびオープンソースソフトウェアコミュニティの規範に従って解釈および準拠されます。</p><p>本サービスに関連して紛争や請求が生じた場合、まず Discord またはメールを通じて詳細を管理チームに提出し、非公式な友好的解決を試みることに同意するものとします。</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. 規約の変更",
            heading: "本規約の変更",
            html: "<p>当方は独自の裁量で本規約を改定、更新、変更する権利を留保します。変更が行われた場合、本ページ上部の「最終更新日」を更新します。重大な変更の場合は、Web ポータルまたは Discord サーバー上で明確な通知を行う場合があります。</p><p>規約更新後も継続してサービスを利用することは、改定内容に拘束力を持って同意したことを確認するものです。</p>",
          },
          {
            id: "contact-information",
            title: "18. お問い合わせ",
            heading: "お問い合わせとサポート情報",
            html: '<p>本利用規約に関するご質問、法的通知、フィードバックは、以下の公式窓口よりお問い合わせください：</p><ul><li><strong>公式サポートメール：</strong> <code>support@zyron.site</code></li><li><strong>法務・権利侵害窓口：</strong> <code>legal@zyron.site</code></li><li><strong>公式 Discord コミュニティ：</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "プライバシーポリシー",
        subtitle:
          "FreeFireServer が技術データ、プレイヤー認証情報、サーバー接続テレメトリをどのように収集、保護、処理するかをご確認ください。",
        summaryTitle: "プライバシーポリシーの概要",
        summaryText:
          "FreeFireServer は厳格なデータ最小化を実践しています。アカウント登録、マッチメイキング接続のルーティング、ボット対策、サーバーインフラの保護に必要な最小限の技術識別子のみを収集します。個人データの販売、広告プロファイリング、支払情報の収集は一切行いません。",
        sections: [
          {
            id: "introduction",
            title: "1. はじめに＆プライバシー理念",
            heading: "はじめに＆プライバシー保護理念",
            html: "<p>本プライバシーポリシーは、<strong>FreeFireServer</strong>（<strong>PROJECT KYZE</strong> として運営、以下「当方」）が、認証ポータル、アクセスキーサービス、クライアントダウンロードリポジトリ、Discord 連携、リアルタイムゲームサーバーへのアクセス時に収集される個人情報および技術情報をどのように処理、保護、保存するかを説明するものです。</p><p>当方はプライバシーを基本的基準と考えています。バックエンドアーキテクチャは<em>プライバシー・バイ・デザイン（設計段階からのプライバシー保護）</em>原則に基づいて構築されており、安定したマルチプレイヤーサーバー機能の提供、アンチチートの完全性の確保、DDoS 攻撃の緩和に厳格に必要なデータのみを収集します。</p>",
          },
          {
            id: "information-collected",
            title: "2. 収集する情報",
            heading: "当方が収集する情報",
            html: '<p>当方は機密性の高い個人属性データ、政府発行の身分証明書、実際の住所、財務データを収集しません。当方が処理する情報は以下の3つのカテゴリに分類されます：</p><h3>A. お客様が自発的に提供する情報</h3><ul><li><strong>アカウント認証情報：</strong> 直接登録時に選択したユーザー名、ゲーム内ニックネーム、および暗号学的にソルト化されたパスワードハッシュを収集します。平文のパスワードを保存することは決してありません。</li><li><strong>Discord OAuth プロフィールデータ：</strong> Discord OAuth2 を通じて連携または認証する場合、プレイヤーアカウントの作成およびペアリングのみを目的として、Discord ユーザー ID、ユーザー名/アバター、確認済みメールアドレスを受信します。</li><li><strong>コミュニティサポートの通信：</strong> Discord またはメールでスタッフにお問い合わせいただいた場合、お問い合わせを解決するためにメッセージ履歴と連絡先アドレスを保持します。</li></ul><h3>B. 技術およびインフラ情報</h3><ul><li><strong>ネットワーク識別子：</strong> TCP/UDP ソケットハンドシェイク中に記録される IP アドレス、ポート番号、接続タイムスタンプ、Ping/遅延測定値。</li><li><strong>クライアントおよびプロトコルメタデータ：</strong> サーバーネゴシエーション中にゲームバイナリによって提供されるクライアントバージョン識別子（例：<code>1.70.x</code>）、パケットシークエンストークン、端末アーキテクチャヘッダー。</li><li><strong>サーバーセキュリティログ：</strong> 不正利用、リプレイ攻撃、ポートフラッドを検出するために生成されるレート制限カウンター、HTTP リクエスト署名、エラー診断データ。</li></ul><h3>C. アクセスキーおよび検証データ</h3><ul><li><strong>アクセスキーハッシュ：</strong> キーポータルを通じて生成された一時的な英数字キーハッシュで、アクティベーション日時およびルート完了検証ステータスに関連付けられます。</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>財務情報や支払情報は一切収集しません</span></div><p>FreeFireServer はクレジットカード、デビットカード、銀行口座、電子マネーを処理しません。仮想アイテムやサブスクリプションを販売することはなく、財務情報や決済情報を要求することもありません。</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. データの収集方法",
            heading: "情報の収集方法",
            html: "<p>情報は以下の仕組みを通じて収集されます：</p><ul><li><strong>ユーザーの直接入力：</strong> 登録ポータルでフォームを送信したりアクセスキーを入力したりする際。</li><li><strong>OAuth2 API 連携：</strong> FreeFireServer OAuth アプリケーションを承認した際に Discord Inc. から受信。</li><li><strong>自動ネットワーク接続：</strong> REST エンドポイント、リバースプロキシ、マッチメーカーサーバーと通信する際にブラウザまたはゲームクライアントから自動送信。</li></ul>",
          },
          {
            id: "purpose-of-processing",
            title: "4. 利用目的と法的根拠",
            heading: "利用目的と法的根拠",
            html: "<p>当方は以下の正当な目的の下でのみデータを厳格に処理します：</p><ul><li><strong>ゲームプレイとマッチメイキングの提供：</strong> プレイヤーセッションの認証、アクセス権限の検証、ロビーのペアリング、対戦中のプレイヤー位置およびゲーム状態の配信。</li><li><strong>アカウントセキュリティ：</strong> 認証情報の検証、トークン有効期限の管理、不正ログイン攻撃の防止。</li><li><strong>アンチチートとフェアプレイの維持：</strong> エイムボット、メモリ改変、スピードハック、プロトコルの不正操作を検出するためのパケット構造と対戦結果の分析。</li><li><strong>ネットワーク防衛と安定性：</strong> レート制限の適用、DDoS 攻撃の緩和、サーバークラッシュの解決。</li></ul>",
          },
          {
            id: "security-measures",
            title: "5. セキュリティと暗号化",
            heading: "セキュリティ対策と暗号化",
            html: "<p>当方は、不正アクセス、紛失、改ざんからデータを保護するため、堅牢な管理的、技術的、暗号学的管理を実施しています：</p><ul><li><strong>通信の暗号化：</strong> すべての Web トラフィックおよび API 通信は、最新の暗号スイートを備えた TLS 1.2 および TLS 1.3 を使用して厳格に暗号化されます。</li><li><strong>暗号学的パスワードハッシュ：</strong> パスワードは業界標準のソルト付きハッシュアルゴリズム（Bcrypt/Argon2）で保護されます。平文パスワードは絶対に保存しません。</li><li><strong>トークンセキュリティとリプレイ防止：</strong> セッショントークンとペアリング識別子は、短い有効期限（TTL）とリプレイ防止機能を備えた HMAC-SHA256 でデジタル署名されます。</li><li><strong>データベースの分離：</strong> 認証テーブルは、アクセス制限された専用スキーマおよび分離されたデータベースクラスタ内で管理されます。</li></ul>",
          },
          {
            id: "data-retention",
            title: "6. データの保持と削除",
            heading: "データ保持期間および削除スケジュール",
            html: '<p>本ポリシーに記載された目的を果たすために必要な期間を超えて情報を保持することはありません。データの保持期間は以下の通りです：</p><div class="table-container"><table class="legal-table"><thead><tr><th>データ種別</th><th>目的</th><th>保持期間</th><th>削除方法</th></tr></thead><tbody><tr><td><strong>アカウント情報（UID、ユーザー名、Discord ID）</strong></td><td>プレイヤー認証および戦績データ</td><td>アクティブアカウントが存在する期間</td><td>確認済みのアカウント削除申請時に即時削除</td></tr><tr><td><strong>一時的なペアリングおよび検証トークン</strong></td><td>アカウント連携およびキー引き換え</td><td>10分 〜 15分</td><td>Redis TTL による自動期限切れ削除</td></tr><tr><td><strong>アクセスキーハッシュ</strong></td><td>セッション入場認証</td><td>キーの有効期間内（通常24時間）</td><td>自動失効およびデータベースローテーション</td></tr><tr><td><strong>サーバーアクセスおよびエラーログ</strong></td><td>DDoS 対策およびクラッシュデバッグ</td><td>14日 〜 30日</td><td>ログローテーションによる自動消去</td></tr><tr><td><strong>レート制限および不正対策 IP ハッシュ</strong></td><td>フラッド攻撃防止およびブルートフォース対策</td><td>1時間 〜 24時間</td><td>メモリキャッシュからの自動解放</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. Cookie とローカルストレージ",
            heading: "Cookie およびローカルストレージ",
            html: '<p>当方は、ログインセッションの維持、CSRF 攻撃の防止、UI テーマ設定の保存に必要な必須ブラウザ Cookie およびローカルストレージトークンを使用します。</p><p>各 Cookie の詳細、保持期間、提供元、分類については、当方の総合的な <a href="/legal/cookie-policy">Cookie ポリシー</a>をご確認ください。</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Cookie およびプライバシー設定の管理</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">いつでも Cookie の設定を確認、変更、または取り消すことができます。</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>プライバシーの選択</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. サードパーティサービス",
            heading: "サードパーティサービスおよびインフラ",
            html: '<p>パフォーマンス、セキュリティ、認証を維持するため、限られた信頼できるサービスプロバイダーと連携しています：</p><ul><li><strong>Discord Inc. (OAuth 2.0 プロバイダー)：</strong> 分散型シングルサインオン認証およびコミュニティ連携を提供。<a href="https://discord.com/privacy" target="_blank" rel="noopener noreferrer">Discord プライバシーポリシー</a>に準拠。</li><li><strong>Cloudflare Inc. (セキュリティ、DNS、CDN)：</strong> DDoS 対策、エッジキャッシュ、Web アプリケーションファイアウォール（WAF）、SSL 終端を提供。<a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noopener noreferrer">Cloudflare プライバシーポリシー</a>に準拠。</li><li><strong>Agora.io (任意のゲーム内ボイスチャット SDK)：</strong> 試合中にボイスチャットが有効な場合、暗号化された Agora RTC チャンネル経由で音声パケットを送信。</li><li><strong>短縮リンク / キー検証パートナー：</strong> アクセスキー生成時の一時トークン検証。</li></ul><p>いかなる場合も、プレイヤー情報を第三者のデータブローカー、マーケティング業者、広告主に販売、貸与、譲渡することはありません。</p>',
          },
          {
            id: "international-transfers",
            title: "9. 国際データ転送",
            heading: "国際データ転送",
            html: "<p>FreeFireServer は、世界中のプレイヤーの遅延を最小限に抑えるため、複数の地域でグローバルサーバーおよびコンテンツ配信ノードを運用しています。技術的な接続情報は、お客様の居住国以外のサーバーで処理される場合があります。</p><p>サーバーの場所に関わらず、すべてのノードは本ポリシーに詳述された統一された暗号化および保持基準の下で運用されます。</p>",
          },
          {
            id: "children-privacy",
            title: "10. お子様のプライバシー",
            heading: "お子様のプライバシー保護",
            html: "<p>未成年者のプライバシー保護は極めて重要です。FreeFireServer は、13歳未満のお子様から故意に個人情報を収集または要求することはありません。</p><p>確認可能な保護者の同意なしに13歳未満のユーザーによってアカウントが登録されたことが判明した場合、速やかにサーバーからアカウント情報および関連データを消去します。13歳未満のお子様が当方にデータを提供したと思われる場合は、直ちに <code>privacy@zyron.site</code> までご連絡ください。</p>",
          },
          {
            id: "user-rights",
            title: "11. お客様の権利と削除要求",
            heading: "お客様の権利およびデータ削除申請",
            html: "<p>居住地域の法令に基づき、お客様は個人情報に関して以下の権利を有する場合があります：</p><ul><li><strong>アクセスおよびポータビリティの権利：</strong> プレイヤー UID に関連付けられた個人情報のコピーを要求できます。</li><li><strong>訂正の権利：</strong> プロフィール設定を通じてユーザー名や認証情報を更新できます。</li><li><strong>消去の権利（アカウント削除）：</strong> サポートチームに連絡して、アカウント、Discord 連携データ、戦績の完全消去を要求できます。</li><li><strong>同意撤回の権利：</strong> プライバシー選択モーダルを通じて、いつでも Cookie の設定を取り消すことができます。</li></ul><p>正式なデータ削除または開示請求を行うには、登録ユーザー名またはプレイヤー UID を記載の上、<code>privacy@zyron.site</code> までメールをお送りください。申請は14営業日以内に確認および処理されます。</p>",
          },
          {
            id: "policy-changes",
            title: "12. ポリシーの変更",
            heading: "本プライバシーポリシーの変更",
            html: "<p>技術仕様の変更、新しいサーバー機能、または法規制に合わせて、本プライバシーポリシーを定期的に更新する場合があります。変更が行われた場合は、本文書上部の「最終更新日」を更新します。</p><p>個人情報の取り扱い方法を変更する重大な改定の場合は、Web ポータルまたはコミュニティ告知を通じて明確に通知します。</p>",
          },
          {
            id: "contact-privacy",
            title: "13. プライバシー窓口",
            heading: "プライバシー窓口とお問い合わせ",
            html: '<p>本プライバシーポリシーまたは当方のデータ取り扱いに関するご質問、懸念、ご要望がございましたら、プライバシー保護チームまでお問い合わせください：</p><ul><li><strong>プライバシー担当メール：</strong> <code>privacy@zyron.site</code></li><li><strong>総合サポート：</strong> <code>support@zyron.site</code></li><li><strong>公式 Discord コミュニティ：</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      cookies: {
        title: "Cookie およびストレージポリシー",
        subtitle:
          "FreeFireServer がプレイヤーセッションの保護とインターフェース設定の保存のために必須 Cookie およびローカルストレージを利用する方法の説明。",
        summaryTitle: "Cookie 利用の要点",
        summaryText:
          "FreeFireServer では、ログイン認証、セキュリティ検証、および外観テーマ設定の保存に必要な Cookie およびブラウザのローカルストレージのみを使用します。サードパーティの広告トラッカー、マーケティングピクセル、または営利目的のデータ収集 Cookie は一切使用しません。内蔵の設定モーダルからいつでも選択可能な設定を変更できます。",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. Cookie とストレージについて",
            heading: "Cookie と Web ストレージ技術について",
            html: "<p><strong>Cookie（クッキー）</strong>は、訪問したウェブサイトによってコンピュータ、スマートフォン、またはタブレットに保存される小さなテキストファイルです。ウェブサイトを効率的に機能させ、設定を記憶し、セッションの安全を確保するために広く使用されています。</p><p>標準的な HTTP Cookie に加えて、現代の Web アプリケーションは関連する Web ストレージ技術を活用しています：</p><ul><li><strong>ローカルストレージ（<code>localStorage</code>）：</strong> ユーザーまたはスクリプトによって意図的に消去されるまで、ブラウザのタブやセッションをまたいでデータを保持するストレージです。主にダークモードや Cookie 同意状態などの長期的な設定に使用されます。</li><li><strong>セッションストレージ（<code>sessionStorage</code>）：</strong> 現在のブラウザタブまたはウィンドウを閉じると即座に自動消去されるストレージです。一時的なペアリングフローに使用されます。</li></ul>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. ストレージ技術の利用方法",
            heading: "FreeFireServer におけるストレージ技術の利用方法",
            html: "<p>当方は、正当かつ機能的な目的でのみ Cookie およびブラウザストレージを使用します：</p><ul><li><strong>セッション認証：</strong> プレイヤーダッシュボードとアクセスキーページ間を移動する際にログイン状態を維持。</li><li><strong>不正防止とセキュリティ：</strong> 登録やキー検証時の CSRF（クロスサイトリクエストフォージェリ）、リプレイ攻撃、ボットの自動化を防止。</li><li><strong>インターフェースの個別設定：</strong> 選択したテーマ（ダーク / ライトモード）およびサウンド設定を記憶。</li><li><strong>同意状態の記憶：</strong> ページを読み込むたびに繰り返し通知が表示されないよう、Cookie 同意バナーの選択を保存。</li></ul>",
          },
          {
            id: "cookie-inventory",
            title: "3. 有効な Cookie 一覧",
            heading: "有効な Cookie およびストレージキー一覧",
            html: '<p>以下の表は、FreeFireServer Web ポータルで使用されている Cookie およびストレージキーの詳細を示しています：</p><div class="table-container"><table class="legal-table"><thead><tr><th>キー / 名前</th><th>タイプ</th><th>提供者</th><th>目的</th><th>有効期間</th><th>カテゴリ</th></tr></thead><tbody><tr><td><code>kyze_session</code> / <code>token</code></td><td>HTTP Cookie / LocalStorage</td><td>FreeFireServer (自社)</td><td>ダッシュボード間でのログイン状態を維持するための暗号化 JWT トークン。</td><td>30日間</td><td><span class="section-num" style="font-size: 11px;">必須</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>LocalStorage / Cookie</td><td>FreeFireServer (自社)</td><td>Cookie カテゴリの同意設定（必須 / 分析 / マーケティング）を記録。</td><td>180日間</td><td><span class="section-num" style="font-size: 11px;">必須</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer (自社)</td><td>UI テーマ設定（ダークモード / ライトモード）および効果音のオン・オフを保持。</td><td>永続</td><td><span class="section-num" style="font-size: 11px;">機能</span></td></tr><tr><td><code>pair_id</code> / <code>guest_id</code></td><td>SessionStorage</td><td>FreeFireServer (自社)</td><td>Discord OAuth 認証および登録ペアリング時に使用される一時識別子。</td><td>セッション中のみ</td><td><span class="section-num" style="font-size: 11px;">必須</span></td></tr><tr><td><code>__cf_bm</code> / <code>cf_clearance</code></td><td>HTTP Cookie</td><td>Cloudflare (サードパーティ CDN)</td><td>人間と自動攻撃ボットを区別するための Cloudflare ボット管理トークン。</td><td>30分 〜 1年間</td><td><span class="section-num" style="font-size: 11px;">セキュリティ</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. Cookie の分類",
            heading: "Cookie の分類と種類",
            html: '<h3>A. 必須 Cookie（常時有効）</h3><p>これらの Cookie は、当方の Web サイトおよびゲームポータルの基本的な動作に不可欠です。これらの Cookie がないと、ログイン認証、アクセスキーの引き換え、DDoS 緩和などのサービスが機能しません。これらは無効にできません。</p><h3>B. 機能および設定 Cookie（任意）</h3><p>これらの Cookie により、Web サイトはお客様が選択した設定（ダークテーマの設定、UI レイアウトの切り替え、オーディオ設定など）を記憶し、快適な操作環境を提供します。</p><h3>C. 分析およびパフォーマンス Cookie（任意・デフォルト無効）</h3><p>これらの Cookie は、訪問者数、ページの読み込み時間、エラー率を把握し、サーバーのパフォーマンスを最適化するのに役立ちます。すべての分析データは厳格に匿名化され、個人を特定することはありません。</p><h3>D. 広告およびマーケティング Cookie（未使用）</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>商用広告トラッカーは一切使用していません</span></div><p>FreeFireServer は商用広告追跡 Cookie、Google AdSense ピクセル、Facebook Pixel トラッカー、行動ターゲティングタグを一切使用しません。</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. 設定の管理",
            heading: "Cookie 設定の管理",
            html: '<p>お客様は任意の Cookie を完全に制御できます。以下のボタンをクリックするか、すべてのページの下部にある「プライバシーの選択」リンクから、いつでも専用の Cookie 設定モーダルを開くことができます：</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">インタラクティブ Cookie 設定モーダル</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">任意のカテゴリのオン・オフを切り替えるか、同意設定を即座に更新できます。</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Cookie 設定を開く</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. ブラウザによる管理",
            heading: "ブラウザ設定による Cookie の制御",
            html: '<p>当サイトの設定マネージャーに加えて、主要な Web ブラウザの設定から Cookie をブロック、削除、または管理することができます：</p><ul><li><strong>Google Chrome：</strong> 設定 &gt; プライバシーとセキュリティ &gt; サードパーティ Cookie。</li><li><strong>Mozilla Firefox：</strong> 設定 &gt; プライバシーとセキュリティ &gt; Cookie とサイトデータ。</li><li><strong>Apple Safari：</strong> 環境設定 &gt; プライバシー &gt; Web サイトデータを管理。</li><li><strong>Microsoft Edge：</strong> 設定 &gt; Cookie とサイトのアクセス許可 &gt; Cookie とサイト データの管理と削除。</li><li><strong>Brave ブラウザ：</strong> Brave Shields はデフォルトでサードパーティ Cookie とトラッカーを自動ブロックします。</li></ul><p style="font-size: 13px; color: var(--text-faint);"><em>注意：</em>ブラウザで必須 Cookie を無効にすると、ログイン認証に失敗し、サインインやキー生成ができなくなる場合があります。</p>',
          },
          {
            id: "third-party-cookies",
            title: "7. サードパーティ技術",
            heading: "サードパーティ技術と CDN",
            html: "<p>当方の Web サイトを閲覧する際、一部の信頼できるサードパーティサービスが不可欠なインフラ機能を提供しています：</p><ul><li><strong>Cloudflare：</strong> 不正なトラフィックを識別し、レイヤー 7 DDoS 攻撃からサーバーを保護するために必須のセキュリティ Cookie（<code>__cf_bm</code>）を設定します。</li><li><strong>Discord OAuth：</strong> Discord 経由で認証する際、Discord は自社ドメイン（<code>discord.com</code>）上でセッション Cookie を設定しログイン状態を管理する場合があります。</li></ul>",
          },
          {
            id: "retention-duration",
            title: "8. 保存期間と有効期限",
            heading: "保存期間と有効期限",
            html: "<p>セッション Cookie はブラウザを閉じると自動的に消去されます。永続的な Cookie およびローカルストレージのデータは、指定された期間（Cookie 設定の場合は180日間など）、または手動でキャッシュと Cookie を消去するまで端末に保持されます。</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. 本ポリシーの変更",
            heading: "本 Cookie ポリシーの変更",
            html: "<p>技術仕様の更新や法令の変更に応じて、本 Cookie ポリシーを随時改定する場合があります。変更が行われた場合は、本文書上部の「最終更新日」を更新します。</p><p>新しい任意の Cookie カテゴリを導入する場合は、Cookie 同意バナーを通じて再度設定の確認を行います。</p>",
          },
          {
            id: "contact-us",
            title: "10. お問い合わせ",
            heading: "お問い合わせ窓口",
            html: '<p>Cookie の取り扱いに関するご質問や、設定管理に関するサポートが必要な場合は、当方までお問い合わせください：</p><ul><li><strong>プライバシーサポートメール：</strong> <code>privacy@zyron.site</code></li><li><strong>総合サポート：</strong> <code>support@zyron.site</code></li><li><strong>公式 Discord サポート：</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
    },
    de: {
      terms: {
        title: "Nutzungsbedingungen",
        subtitle:
          "Offizielle Bedingungen für Spielerkonten, Client-Software, Fair-Play-Standards und Servernutzung bei FreeFireServer.",
        summaryTitle: "Zusammenfassung in einfacher Sprache",
        summaryText:
          "FreeFireServer (KYZE) ist ein kostenloser, nicht-kommerzieller privater Server-Emulator für Forschung, Netzwerkexperimente und Community-Play. Durch die Nutzung unserer Portale, das Herunterladen des Clients, das Generieren von Schlüsseln oder die Teilnahme an Spielen stimmen Sie den Fair-Play-Regeln zu, verpflichten sich, nicht zu cheaten oder Exploits zu nutzen, und erkennen an, dass dieses Projekt unabhängig von Garena ist.",
        sections: [
          {
            id: "introduction",
            title: "1. Einführung & Überblick",
            heading: "Einführung & Überblick",
            html: "<p>Willkommen bei <strong>FreeFireServer</strong> (betrieben unter der Marke <strong>PROJECT KYZE</strong>, hierin als „FreeFireServer“, „KYZE“, „wir“, „uns“ oder „unser“ bezeichnet). Diese Nutzungsbedingungen („Bedingungen“) stellen eine rechtsverbindliche Vereinbarung zwischen Ihnen („Benutzer“, „Spieler“ oder „Sie“) und den Betreibern von FreeFireServer dar.</p><p>Diese Bedingungen regeln Ihren Zugriff auf und die Nutzung aller Websites, Authentifizierungsendpunkte, Zugriffsschlüssel-Generatoren, Client-Download-Repositories, Discord-Bot-Integrationen und Echtzeit-Spielserver-Infrastrukturen im Zusammenhang mit FreeFireServer (zusammenfassend „Dienst“).</p><p>Bitte lesen Sie diese Bedingungen sorgfältig durch, bevor Sie auf Komponenten des Dienstes zugreifen. Wenn Sie einer Bestimmung nicht zustimmen, müssen Sie den Zugriff sofort einstellen und die Client-Software deinstallieren.</p>",
          },
          {
            id: "acceptance",
            title: "2. Annahme der Bedingungen",
            heading: "Annahme der Bedingungen",
            html: '<p>Durch die Erstellung eines Kontos, die Authentifizierung über Discord OAuth2, das Generieren von Zugriffsschlüsseln, das Herunterladen von APK-Dateien oder die Verbindung Ihres Spielclients mit unseren TCP/UDP-Serveradressen erklären Sie sich mit diesen Bedingungen sowie unserer <a href="/legal/privacy-policy">Datenschutzerklärung</a> und <a href="/legal/cookie-policy">Cookie-Richtlinie</a> einverstanden.</p><p>Die fortgesetzte Nutzung des Dienstes nach der Veröffentlichung von Änderungen gilt als uneingeschränkte Annahme der geänderten Bedingungen.</p>',
          },
          {
            id: "eligibility",
            title: "3. Berechtigung & Altersrichtlinie",
            heading: "Berechtigung & Altersrichtlinie",
            html: "<p>Sie müssen mindestens 13 Jahre alt sein (oder das in Ihrem Wohnsitzland für digitale Onlinedienste erforderliche Mindestalter erreicht haben), um den Dienst zu nutzen. Minderjährige benötigen die Zustimmung eines Erziehungsberechtigten.</p><p>Der Dienst ist nicht für Kinder unter 13 Jahren bestimmt, und wir erfassen wissentlich keine Daten von Personen unter diesem Alter.</p>",
          },
          {
            id: "service-description",
            title: "4. Beschreibung des Dienstes",
            heading: "Beschreibung des Dienstes",
            html: '<p>FreeFireServer bietet eine unabhängige Multiplayer-Spielserver-Umgebung und Protokollübersetzungsschicht für Bildungsforschung, Latenztests und benutzerdefinierte Spiele. Zu den Funktionen gehören:</p><ul><li><strong>Kontoauthentifizierung & Kopplung:</strong> Webbasierte Registrierung, Überprüfung von Anmeldedaten und Discord OAuth-Kopplung.</li><li><strong>Zugriffsschlüssel-Lebenszyklus:</strong> Routenüberprüfung und kurzlebige Schlüsselgenerierung für die Serversitzungszulassung.</li><li><strong>Matchmaking & Echtzeit-Gameplay:</strong> Protobuf-basiertes Match-Routing, Lobby-Verwaltung, Raumerstellung und TCP/UDP-Gameplay-Übertragung.</li><li><strong>Client-Verteilung:</strong> Kuratierte APK/XAPK-Download-Pakete, die für private Serververbindungen vorkonfiguriert sind.</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>Nicht-kommerzielle Richtlinie: Keine In-Game-Käufe oder Abonnements</span></div><p>FreeFireServer arbeitet ausschließlich auf nicht-kommerzieller Free-to-Play-Basis. Wir verkaufen keine In-Game-Währung, Diamanten, Abonnements oder Pay-to-Win-Vorteile für echtes Geld. Jede Website oder Person, die behauptet, kostenpflichtige Gegenstände im Namen von FreeFireServer zu verkaufen, ist betrügerisch.</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. Konten & Authentifizierungssicherheit",
            heading: "Konten & Kontosicherheit",
            html: "<p>Für bestimmte Funktionen ist die Registrierung mit Benutzername und Passwort oder Discord-Authentifizierung erforderlich.</p><ul><li><strong>Vertraulichkeit der Anmeldedaten:</strong> Sie sind allein verantwortlich für die Geheimhaltung Ihrer Anmeldedaten und Sitzungsschlüssel. Das Teilen von Konten ist untersagt.</li><li><strong>Kontoaktivität:</strong> Sie tragen die volle Verantwortung für alle Aktionen, Spiele und Chats unter Ihrem Konto.</li><li><strong>Multi-Account & Bot-Richtlinie:</strong> Automatisierte Registrierung, Credential-Stuffing und Bots sind strengstens verboten und führen zu IP-Banns.</li><li><strong>Kompromittierte Konten:</strong> Benachrichtigen Sie unser Team sofort via Discord bei Verdacht auf unbefugten Zugriff.</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. Zugriffsschlüssel & Verifizierung",
            heading: "Zugriffsschlüssel & Verifizierungssystem",
            html: "<p>Der Zugang zu bestimmten Spielserverräumen erfordert einen aktiven <strong>Zugriffsschlüssel</strong> aus unserem Schlüsselportal.</p><ul><li>Schlüssel sind kryptografisch gehasht, nicht übertragbar und nur für die angegebene Dauer/Sitzungsanzahl gültig.</li><li>Das Umgehen, Spoofen, Scrapen oder Reverse-Engineering des Verifizierungsmechanismus verstößt gegen diese Bedingungen.</li><li>Wir behalten uns das Recht vor, Schlüssel nach eigenem Ermessen zu widerrufen oder zu erneuern.</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. Client-Download & Software",
            heading: "Client-Downloads & Software-Integrität",
            html: "<p>Wir stellen vorkonfigurierte Client-Pakete (APK/XAPK) für die Serverkommunikation bereit.</p><ul><li>Client-Pakete dienen ausschließlich der Kompatibilität mit FreeFireServer und dem persönlichen, nicht-kommerziellen Spiel.</li><li>Installieren Sie Client-Dateien nur von unseren offiziellen Portalen (z. B. <code>download.zyron.site</code>).</li><li>Die Ausführung modifizierter Pakete auf Ihrem Gerät/Emulator erfolgt auf eigenes Risiko.</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. Fair Play & Verhaltenskodex",
            heading: "Fair Play & Community-Verhaltenskodex",
            html: "<p>FreeFireServer setzt sich für eine faire, respektvolle und wettbewerbsorientierte Umgebung ein. Sie verpflichten sich zu Folgendem:</p><ul><li>Behandeln Sie alle Spieler und Moderatoren mit Höflichkeit und Respekt.</li><li>Unterlassen Sie Hassrede, Belästigung, Diskriminierung, Mobbing oder toxisches Verhalten.</li><li>Wahren Sie Fair-Play-Standards bei allen Spielen und Turnieren.</li><li>Melden Sie gefundene Bugs oder Exploits umgehend dem Entwicklerteam.</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. Verbotene Aktivitäten",
            heading: "Streng verbotene Aktivitäten",
            html: "<p>Folgende Aktivitäten führen zum sofortigen permanenten Bann Ihres Kontos und Ihrer IP-Adresse:</p><ul><li><strong>Cheaten & Memory-Injection:</strong> Aimbots, Wallhacks, Speedhacks, Auto-Headshots, Memory-Tools (z. B. GameGuardian, modifizierte libil2cpp) oder Skripte.</li><li><strong>Infrastrukturangriffe:</strong> DoS/DDoS-Angriffe, Flooding oder Port-Exhaustion gegen Serverports (19132, 19133, 19134, 8084 oder Web-APIs).</li><li><strong>Protokollmissbrauch:</strong> Gefälschte Protobuf-Pakete, ID-Spoofing, Score-Manipulation oder Socket-Exploits.</li><li><strong>Identitätstäuschung:</strong> Vortäuschen, ein FreeFireServer- oder Garena-Mitarbeiter zu sein.</li><li><strong>Kommerzielle Ausbeutung:</strong> Verkauf, Vermietung oder Monetarisierung von Schlüsseln, Konten oder Tools.</li><li><strong>Verbreitung von Schadsoftware:</strong> Verteilen infizierter Builds mit Trojanern, Keyloggern oder Ransomware.</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. Geistiges Eigentum",
            heading: "Geistiges Eigentum & Nicht-Affiliations-Hinweis",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>Offizieller Markenhinweis & Rechte Dritter</span></div><p><strong>FreeFireServer (PROJECT KYZE) ist ein unabhängiges, nicht-kommerzielles Forschungsprojekt.</strong> Es steht in KEINER Verbindung zu <strong>Garena International I Private Limited</strong>, <strong>Sea Limited</strong> oder deren Tochtergesellschaften.</p></div><p>„Free Fire“, „Garena“ sowie zugehörige Logos, Charaktermodelle, Audios und Animationen sind eingetragene Marken und urheberrechtlich geschütztes Eigentum von Garena International.</p><p>Alle von der FreeFireServer-Community erstellten Backend-Serverlogiken, Protokollübersetzungen und Webportale bleiben geistiges Eigentum der Projekt-Mitwirkenden und werden unter Open-Community-Prinzipien bereitgestellt.</p>',
          },
          {
            id: "service-availability",
            title: "11. Verfügbarkeit & Wartung",
            heading: "Dienstverfügbarkeit & Änderungen",
            html: "<p>FreeFireServer wird auf experimenteller Community-Basis bereitgestellt. Wir garantieren keine ununterbrochene oder fehlerfreie Verfügbarkeit.</p><p>Wir behalten uns das Recht vor, Funktionen, Serverknoten oder den gesamten Dienst jederzeit mit oder ohne Vorankündigung für Wartungsarbeiten, Updates oder Sicherheitsmaßnahmen zu ändern, zu pausieren oder einzustellen.</p>",
          },
          {
            id: "suspension-termination",
            title: "12. Sperrung & Kündigung",
            heading: "Kontosperrung & Kündigung",
            html: "<p>Wir behalten uns das Recht vor, Konten zu sperren, UIDs zu bannen, Schlüssel zu invalidieren und IPs zu blockieren, wenn:</p><ul><li>Sie gegen diese Bedingungen oder Richtlinien verstoßen.</li><li>Ihr Netzwerkverkehr Serverinstabilitäten oder Störungen verursacht.</li><li>Sie Sicherheitslücken ausnutzen oder Anti-Cheat-Systeme umgehen.</li><li>Gesetzliche Anforderungen dies verlangen.</li></ul><p>Sie können die Vereinbarung jederzeit beenden, indem Sie die Nutzung einstellen und die Löschung Ihres Kontos anfordern.</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. Gewährleistungsausschluss",
            heading: "Gewährleistungsausschluss",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, WIRD DER DIENST EINSCHLIESSLICH ALLER SOFTWARE, SCHLÜSSEL UND SERVER STRIKT <strong>„WIE BESEHEN“ (AS IS)</strong> UND <strong>„WIE VERFÜGBAR“ (AS AVAILABLE)</strong> OHNE JEGLICHE AUSDRÜCKLICHE ODER STILLSCHWEIGENDE GEWÄHRLEISTUNG BEREITGESTELLT.</p><p>WIR LEHNEN AUSDRÜCKLICH ALLE GEWÄHRLEISTUNGEN BEZÜGLICH MARKTGÄNGIGKEIT, EIGNUNG FÜR EINEN BESTIMMTEN ZWECK, SICHERHEIT UND RECHTSMÄNGELFREIHEIT AB.</p>",
          },
          {
            id: "limitation-liability",
            title: "14. Haftungsbeschränkung",
            heading: "Haftungsbeschränkung",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, HAFTEN DIE BETREIBER, ENTWICKLER UND MODERATOREN VON FREEFIRESERVER IN KEINEM FALL FÜR INDIREKTE, ZUFÄLLIGE, FOLGE- ODER STRAFSCHÄDEN (EINSCHLIESSLICH FORTSCHRITTSVERLUST, GERÄTESTÖRUNGEN ODER DATENVERLUST).</p><p>DA DER DIENST 100% KOSTENLOS BEREITGESTELLT WIRD, ÜBERSTEIGT UNSERE GESAMTE HAFTUNG IN KEINEM FALL NULL US-DOLLAR ($0.00 USD).</p>",
          },
          {
            id: "indemnification",
            title: "15. Entschädigung",
            heading: "Freistellung & Entschädigung",
            html: "<p>Sie erklären sich damit einverstanden, FreeFireServer, seine Entwickler und Freiwilligen von allen Ansprüchen, Schäden und Kosten (einschließlich Anwaltskosten) freizustellen, die sich aus Ihrer Nutzung, Ihrem Verstoß gegen diese Bedingungen oder rechtswidrigen Handlungen ergeben.</p>",
          },
          {
            id: "governing-law",
            title: "16. Anwendbares Recht & Streitbeilegung",
            heading: "Anwendbares Recht & Streitbeilegung",
            html: "<p>Diese Bedingungen unterliegen den allgemeinen Grundsätzen des internationalen Vertragsrechts und Open-Source-Gemeinschaftsnormen.</p><p>Im Streitfall stimmen Sie zu, zunächst eine einvernehmliche Lösung über unseren Discord oder per E-Mail anzustreben.</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. Änderungen der Bedingungen",
            heading: "Änderungen dieser Bedingungen",
            html: "<p>Wir behalten uns das Recht vor, diese Bedingungen zu aktualisieren. Das Datum der letzten Aktualisierung wird oben auf der Seite vermerkt. Die fortgesetzte Nutzung nach Änderungen gilt als Annahme.</p>",
          },
          {
            id: "contact-information",
            title: "18. Kontaktinformationen",
            heading: "Kontaktinformationen & Support",
            html: '<p>Bei Fragen oder rechtlichen Mitteilungen kontaktieren Sie uns über:</p><ul><li><strong>Support-E-Mail:</strong> <code>support@zyron.site</code></li><li><strong>Rechtsabteilung:</strong> <code>legal@zyron.site</code></li><li><strong>Offizieller Discord:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "Datenschutzerklärung",
        subtitle:
          "Erfahren Sie, wie FreeFireServer technische Daten, Anmeldedaten und Telemetriedaten erfasst, schützt und speichert.",
        summaryTitle: "Datenschutz auf einen Blick",
        summaryText:
          "FreeFireServer praktiziert strikte Datensparsamkeit. Wir erheben nur die minimalen technischen Identifikatoren zur Kontoregistrierung, Matchmaking-Verbindungssteuerung, Bot-Abwehr und Serversicherheit. Wir verkaufen keine personenbezogenen Daten, erstellen keine Werbeprofile und erheben keine Zahlungsdaten.",
        sections: [
          {
            id: "introduction",
            title: "1. Einleitung & Datenschutzphilosophie",
            heading: "Einleitung & Datenschutzphilosophie",
            html: "<p>Diese Datenschutzerklärung beschreibt, wie <strong>FreeFireServer</strong> (betrieben als <strong>PROJECT KYZE</strong>, „wir“) personenbezogene und technische Daten bei der Nutzung unserer Portale, Schlüssel, Downloads und Server verarbeitet.</p><p>Unsere Architektur folgt dem <em>Privacy-by-Design</em>-Prinzip: Wir erfassen ausschließlich Daten, die für zuverlässige Serveremulation, Anti-Cheat-Integrität und DDoS-Abwehr zwingend erforderlich sind.</p>",
          },
          {
            id: "information-collected",
            title: "2. Erhobene Informationen",
            heading: "Von uns erhobene Informationen",
            html: '<p>Wir erheben keine sensiblen Daten, Ausweise oder Finanzdaten. Die Datenverarbeitung gliedert sich in:</p><h3>A. Freiwillig bereitgestellte Informationen</h3><ul><li><strong>Kontodaten:</strong> Gewählter Benutzername, In-Game-Nick und kryptografisch gesalzenes Passworthash. Wir speichern niemals Klartextpasswörter.</li><li><strong>Discord OAuth-Daten:</strong> Discord-ID, Benutzername/Avatar und E-Mail ausschließlich zur Kontokopplung.</li><li><strong>Support-Kommunikation:</strong> Verlauf von Supportanfragen via Discord oder E-Mail.</li></ul><h3>B. Technische & Infrastruktur-Daten</h3><ul><li><strong>Netzwerkkennungen:</strong> IP-Adresse, Ports, Verbindungszeitstempel und Latenz/Ping bei Socket-Handshakes.</li><li><strong>Client-Metadaten:</strong> Client-Version (z. B. <code>1.70.x</code>), Paket-Token und Gerätearchitektur.</li><li><strong>Sicherheitsprotokolle:</strong> Rate-Limiting-Zähler, HTTP-Signaturen und Fehlerdiagnosen.</li></ul><h3>C. Zugriffsschlüssel-Daten</h3><ul><li><strong>Schlüssel-Hashes:</strong> Temporäre alphanumerische Schlüssel-Hashes mit Aktivierungszeitstempel.</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Keine Finanz- oder Zahlungsinformationen erfasst</span></div><p>FreeFireServer verarbeitet keine Kreditkarten, Bankkonten oder Wallets und fordert niemals Finanzdaten an.</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. Datenerhebungsmethoden",
            heading: "Wie wir Daten erheben",
            html: "<p>Die Erhebung erfolgt über direkte Eingaben in Formularen, Discord OAuth2-Autorisierung und automatische Netzwerkkommunikation zwischen Client und Server.</p>",
          },
          {
            id: "purpose-of-processing",
            title: "4. Verarbeitungszwecke & Rechtsgrundlagen",
            heading: "Zwecke und Rechtsgrundlagen der Verarbeitung",
            html: "<p>Verarbeitung erfolgt ausschließlich für: Bereitstellung von Gameplay & Matchmaking, Kontosicherheit, Anti-Cheat & Fair Play sowie Netzwerkstabilität & DDoS-Abwehr.</p>",
          },
          {
            id: "security-measures",
            title: "5. Sicherheit & Verschlüsselung",
            heading: "Sicherheitsmaßnahmen & Kryptografie",
            html: "<p>Wir nutzen TLS 1.2/1.3-Verschlüsselung, Bcrypt/Argon2-Passworthashes, HMAC-SHA256-signierte Token mit kurzer TTL und isolierte Datenbankschemata.</p>",
          },
          {
            id: "data-retention",
            title: "6. Datenspeicherung & Löschung",
            heading: "Speicherdauer & Löschfristen",
            html: '<p>Daten werden wie folgt aufbewahrt:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Datentyp</th><th>Zweck</th><th>Speicherdauer</th><th>Löschmechanismus</th></tr></thead><tbody><tr><td><strong>Kontoprofil (UID, Name, Discord-ID)</strong></td><td>Authentifizierung</td><td>Dauer des aktiven Kontos</td><td>Löschung auf verifizierten Antrag</td></tr><tr><td><strong>Temporäre Tokens</strong></td><td>Kopplung & Schlüssel</td><td>10 bis 15 Minuten</td><td>Automatische Redis TTL</td></tr><tr><td><strong>Zugriffsschlüssel-Hashes</strong></td><td>Zulassung</td><td>Gültigkeitsdauer (24 Std.)</td><td>Automatische Invalidierung</td></tr><tr><td><strong>Server- & Fehlerprotokolle</strong></td><td>DDoS & Debugging</td><td>14 bis 30 Tage</td><td>Routierende Protokolllöschung</td></tr><tr><td><strong>Rate-Limit IP-Hashes</strong></td><td>Abwehr von Floods</td><td>1 bis 24 Stunden</td><td>Cache-Bereinigung</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. Cookies & lokale Speicherung",
            heading: "Cookies und lokaler Speicher",
            html: '<p>Wir nutzen notwendige Cookies für Sitzungen, CSRF-Schutz und Theme-Einstellungen. Details finden Sie in unserer <a href="/legal/cookie-policy">Cookie-Richtlinie</a>.</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Cookie- & Datenschutzeinstellungen verwalten</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Präferenzen jederzeit anpassen oder widerrufen.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Datenschutzauswahl</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. Drittanbieterdienste",
            heading: "Drittanbieterdienste & Infrastruktur",
            html: "<p>Wir kooperieren mit Discord Inc. (OAuth 2.0) und Cloudflare Inc. (CDN, WAF, DDoS). Spielerdaten werden niemals an Werbetreibende verkauft.</p>",
          },
          {
            id: "international-transfers",
            title: "9. Internationale Datentransfers",
            heading: "Internationale Datenübertragungen",
            html: "<p>Zur Latenzminimierung werden Server weltweit betrieben. Alle Knoten unterliegen den einheitlichen Standards dieser Richtlinie.</p>",
          },
          {
            id: "children-privacy",
            title: "10. Datenschutz für Kinder",
            heading: "Schutz von Minderjährigen",
            html: "<p>Wir erfassen wissentlich keine Daten von Kindern unter 13 Jahren und löschen derartige Konten unverzüglich bei Entdeckung.</p>",
          },
          {
            id: "user-rights",
            title: "11. Benutzerrechte & Löschanfragen",
            heading: "Ihre Rechte & Datenlöschung",
            html: "<p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Widerruf. Wenden Sie sich an <code>privacy@zyron.site</code>.</p>",
          },
          {
            id: "policy-changes",
            title: "12. Änderungen der Richtlinie",
            heading: "Änderungen dieser Datenschutzerklärung",
            html: "<p>Aktualisierungen werden auf dieser Seite mit neuem Datum veröffentlicht.</p>",
          },
          {
            id: "contact-privacy",
            title: "13. Datenschutz-Kontakt",
            heading: "Kontakt für Datenschutzanfragen",
            html: "<p>Datenschutzfragen richten Sie an: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
      cookies: {
        title: "Cookie- und Speicherrichtlinie",
        subtitle:
          "Erfahren Sie, wie FreeFireServer notwendige Cookies und lokalen Speicher zur Sicherung von Sitzungen und Theme-Einstellungen nutzt.",
        summaryTitle: "Cookie-Praktiken im Überblick",
        summaryText:
          "FreeFireServer verwendet ausschließlich für Authentifizierung, Sicherheit und Theme-Einstellungen erforderliche Cookies und lokalen Browserspeicher. Keine Werbetracker oder kommerziellen Cookies.",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. Was sind Cookies und Speicher?",
            heading: "Was sind Cookies und Webspeichertechnologien?",
            html: "<p><strong>Cookies</strong> und Web-Storage (<code>localStorage</code>, <code>sessionStorage</code>) speichern Einstellungen und sichern Benutzersitzungen.</p>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. Wie wir Speichertechnologien nutzen",
            heading: "Nutzung von Speichertechnologien durch FreeFireServer",
            html: "<p>Verwendung für: Sitzungsauthentifizierung, CSRF-Schutz, Theme-Präferenzen (Hell/Dunkel) und Cookie-Zustimmungsstatus.</p>",
          },
          {
            id: "cookie-inventory",
            title: "3. Aktive Cookie-Liste",
            heading: "Übersicht aktiver Cookies & Speicherschlüssel",
            html: '<p>Aktive Einträge:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Schlüssel</th><th>Typ</th><th>Anbieter</th><th>Zweck</th><th>Dauer</th><th>Kategorie</th></tr></thead><tbody><tr><td><code>kyze_session</code></td><td>Cookie/Storage</td><td>FreeFireServer</td><td>JWT-Sitzungstoken</td><td>30 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>Storage/Cookie</td><td>FreeFireServer</td><td>Zustimmungspräferenzen</td><td>180 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer</td><td>Theme & Soundeinstellungen</td><td>Dauerhaft</td><td><span class="section-num" style="font-size: 11px;">Funktional</span></td></tr><tr><td><code>pair_id</code></td><td>SessionStorage</td><td>FreeFireServer</td><td>Discord OAuth-Kopplung</td><td>Sitzung</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>__cf_bm</code></td><td>HTTP Cookie</td><td>Cloudflare</td><td>Bot-Schutz & WAF</td><td>30 Min – 1 Jahr</td><td><span class="section-num" style="font-size: 11px;">Sicherheit</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. Cookie-Kategorien",
            heading: "Kategorien von Cookies",
            html: '<h3>A. Notwendige Cookies</h3><p>Unverzichtbar für Sitzung und Schutz.</p><h3>B. Funktionale Cookies</h3><p>Speichern Präferenzen wie Dark Mode.</p><h3>C. Analyse-Cookies</h3><p>Anonymisierte Leistungsdaten (standardmäßig deaktiviert).</p><h3>D. Werbe-Cookies</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Null kommerzielle Werbetracker</span></div><p>Wir verwenden keine Werbepixel oder Marketing-Cookies.</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. Einstellungen verwalten",
            heading: "Verwaltung der Cookie-Präferenzen",
            html: '<p>Präferenzen können jederzeit angepasst werden:</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Interaktives Cookie-Einstellungsfenster</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Optionale Kategorien umschalten.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Cookie-Einstellungen öffnen</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. Browser-Steuerung",
            heading: "Browser-Steuerung für Cookies",
            html: "<p>Cookies können in den Einstellungen von Chrome, Firefox, Safari oder Edge gelöscht oder blockiert werden.</p>",
          },
          {
            id: "third-party-cookies",
            title: "7. Drittanbietertechnologien",
            heading: "Technologien von Drittanbietern",
            html: "<p>Cloudflare (Sicherheitscookies) und Discord (Authentifizierung).</p>",
          },
          {
            id: "retention-duration",
            title: "8. Speicherdauer & Ablauf",
            heading: "Speicherdauer & Ablauf",
            html: "<p>Sitzungscookies enden beim Schließen des Browsers, Präferenzen bleiben bis zu 180 Tage erhalten.</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. Änderungen der Richtlinie",
            heading: "Änderungen dieser Cookie-Richtlinie",
            html: "<p>Änderungen werden mit aktualisiertem Datum hier veröffentlicht.</p>",
          },
          {
            id: "contact-us",
            title: "10. Kontakt",
            heading: "Kontakt für Anfragen",
            html: "<p>Fragen zu Cookies: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
    },
    fr: {
      terms: {
        title: "Conditions d'utilisation",
        subtitle:
          "Conditions officielles régissant les comptes de joueurs, les logiciels clients, les normes de fair-play et l'utilisation des serveurs sur FreeFireServer.",
        summaryTitle: "Résumé en langage simple",
        summaryText:
          "FreeFireServer (KYZE) est un émulateur de serveur privé gratuit et non commercial créé pour la recherche, l'expérimentation réseau et le jeu en communauté. En accédant à nos portails, en téléchargeant le client ou en générant des clés, vous acceptez les règles de fair-play et confirmez que ce projet est indépendant de Garena.",
        sections: [
          {
            id: "introduction",
            title: "1. Introduction et aperçu",
            heading: "Introduction et aperçu",
            html: "<p>Willkommen bei <strong>FreeFireServer</strong> (betrieben unter der Marke <strong>PROJECT KYZE</strong>, hierin als „FreeFireServer“, „KYZE“, „wir“, „uns“ oder „unser“ bezeichnet). Diese Nutzungsbedingungen („Bedingungen“) stellen eine rechtsverbindliche Vereinbarung zwischen Ihnen („Benutzer“, „Spieler“ oder „Sie“) und den Betreibern von FreeFireServer dar.</p><p>Diese Bedingungen regeln Ihren Zugriff auf und die Nutzung aller Websites, Authentifizierungsendpunkte, Zugriffsschlüssel-Generatoren, Client-Download-Repositories, Discord-Bot-Integrationen und Echtzeit-Spielserver-Infrastrukturen im Zusammenhang mit FreeFireServer (zusammenfassend „Dienst“).</p><p>Bitte lesen Sie diese Bedingungen sorgfältig durch, bevor Sie auf Komponenten des Dienstes zugreifen. Wenn Sie einer Bestimmung nicht zustimmen, müssen Sie den Zugriff sofort einstellen und die Client-Software deinstallieren.</p>",
          },
          {
            id: "acceptance",
            title: "2. Acceptation des conditions",
            heading: "Acceptation des conditions",
            html: '<p>Durch die Erstellung eines Kontos, die Authentifizierung über Discord OAuth2, das Generieren von Zugriffsschlüsseln, das Herunterladen von APK-Dateien oder die Verbindung Ihres Spielclients mit unseren TCP/UDP-Serveradressen erklären Sie sich mit diesen Bedingungen sowie unserer <a href="/legal/privacy-policy">Datenschutzerklärung</a> und <a href="/legal/cookie-policy">Cookie-Richtlinie</a> einverstanden.</p><p>Die fortgesetzte Nutzung des Dienstes nach der Veröffentlichung von Änderungen gilt als uneingeschränkte Annahme der geänderten Bedingungen.</p>',
          },
          {
            id: "eligibility",
            title: "3. Éligibilité et politique d'âge",
            heading: "Éligibilité et politique d'âge",
            html: "<p>Sie müssen mindestens 13 Jahre alt sein (oder das in Ihrem Wohnsitzland für digitale Onlinedienste erforderliche Mindestalter erreicht haben), um den Dienst zu nutzen. Minderjährige benötigen die Zustimmung eines Erziehungsberechtigten.</p><p>Der Dienst ist nicht für Kinder unter 13 Jahren bestimmt, und wir erfassen wissentlich keine Daten von Personen unter diesem Alter.</p>",
          },
          {
            id: "service-description",
            title: "4. Description du service",
            heading: "Description du service",
            html: '<p>FreeFireServer bietet eine unabhängige Multiplayer-Spielserver-Umgebung und Protokollübersetzungsschicht für Bildungsforschung, Latenztests und benutzerdefinierte Spiele. Zu den Funktionen gehören:</p><ul><li><strong>Kontoauthentifizierung & Kopplung:</strong> Webbasierte Registrierung, Überprüfung von Anmeldedaten und Discord OAuth-Kopplung.</li><li><strong>Zugriffsschlüssel-Lebenszyklus:</strong> Routenüberprüfung und kurzlebige Schlüsselgenerierung für die Serversitzungszulassung.</li><li><strong>Matchmaking & Echtzeit-Gameplay:</strong> Protobuf-basiertes Match-Routing, Lobby-Verwaltung, Raumerstellung und TCP/UDP-Gameplay-Übertragung.</li><li><strong>Client-Verteilung:</strong> Kuratierte APK/XAPK-Download-Pakete, die für private Serververbindungen vorkonfiguriert sind.</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>Nicht-kommerzielle Richtlinie: Keine In-Game-Käufe oder Abonnements</span></div><p>FreeFireServer arbeitet ausschließlich auf nicht-kommerzieller Free-to-Play-Basis. Wir verkaufen keine In-Game-Währung, Diamanten, Abonnements oder Pay-to-Win-Vorteile für echtes Geld. Jede Website oder Person, die behauptet, kostenpflichtige Gegenstände im Namen von FreeFireServer zu verkaufen, ist betrügerisch.</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. Comptes et sécurité",
            heading: "Comptes et sécurité",
            html: "<p>Für bestimmte Funktionen ist die Registrierung mit Benutzername und Passwort oder Discord-Authentifizierung erforderlich.</p><ul><li><strong>Vertraulichkeit der Anmeldedaten:</strong> Sie sind allein verantwortlich für die Geheimhaltung Ihrer Anmeldedaten und Sitzungsschlüssel. Das Teilen von Konten ist untersagt.</li><li><strong>Kontoaktivität:</strong> Sie tragen die volle Verantwortung für alle Aktionen, Spiele und Chats unter Ihrem Konto.</li><li><strong>Multi-Account & Bot-Richtlinie:</strong> Automatisierte Registrierung, Credential-Stuffing und Bots sind strengstens verboten und führen zu IP-Banns.</li><li><strong>Kompromittierte Konten:</strong> Benachrichtigen Sie unser Team sofort via Discord bei Verdacht auf unbefugten Zugriff.</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. Clés d'accès et vérification",
            heading: "Clés d'accès et vérification",
            html: "<p>Der Zugang zu bestimmten Spielserverräumen erfordert einen aktiven <strong>Zugriffsschlüssel</strong> aus unserem Schlüsselportal.</p><ul><li>Schlüssel sind kryptografisch gehasht, nicht übertragbar und nur für die angegebene Dauer/Sitzungsanzahl gültig.</li><li>Das Umgehen, Spoofen, Scrapen oder Reverse-Engineering des Verifizierungsmechanismus verstößt gegen diese Bedingungen.</li><li>Wir behalten uns das Recht vor, Schlüssel nach eigenem Ermessen zu widerrufen oder zu erneuern.</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. Téléchargement client et logiciel",
            heading: "Téléchargement client et logiciel",
            html: "<p>Wir stellen vorkonfigurierte Client-Pakete (APK/XAPK) für die Serverkommunikation bereit.</p><ul><li>Client-Pakete dienen ausschließlich der Kompatibilität mit FreeFireServer und dem persönlichen, nicht-kommerziellen Spiel.</li><li>Installieren Sie Client-Dateien nur von unseren offiziellen Portalen (z. B. <code>download.zyron.site</code>).</li><li>Die Ausführung modifizierter Pakete auf Ihrem Gerät/Emulator erfolgt auf eigenes Risiko.</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. Fair-play et code de conduite",
            heading: "Fair-play et code de conduite",
            html: "<p>FreeFireServer setzt sich für eine faire, respektvolle und wettbewerbsorientierte Umgebung ein. Sie verpflichten sich zu Folgendem:</p><ul><li>Behandeln Sie alle Spieler und Moderatoren mit Höflichkeit und Respekt.</li><li>Unterlassen Sie Hassrede, Belästigung, Diskriminierung, Mobbing oder toxisches Verhalten.</li><li>Wahren Sie Fair-Play-Standards bei allen Spielen und Turnieren.</li><li>Melden Sie gefundene Bugs oder Exploits umgehend dem Entwicklerteam.</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. Activités interdites",
            heading: "Activités interdites",
            html: "<p>Folgende Aktivitäten führen zum sofortigen permanenten Bann Ihres Kontos und Ihrer IP-Adresse:</p><ul><li><strong>Cheaten & Memory-Injection:</strong> Aimbots, Wallhacks, Speedhacks, Auto-Headshots, Memory-Tools (z. B. GameGuardian, modifizierte libil2cpp) oder Skripte.</li><li><strong>Infrastrukturangriffe:</strong> DoS/DDoS-Angriffe, Flooding oder Port-Exhaustion gegen Serverports (19132, 19133, 19134, 8084 oder Web-APIs).</li><li><strong>Protokollmissbrauch:</strong> Gefälschte Protobuf-Pakete, ID-Spoofing, Score-Manipulation oder Socket-Exploits.</li><li><strong>Identitätstäuschung:</strong> Vortäuschen, ein FreeFireServer- oder Garena-Mitarbeiter zu sein.</li><li><strong>Kommerzielle Ausbeutung:</strong> Verkauf, Vermietung oder Monetarisierung von Schlüsseln, Konten oder Tools.</li><li><strong>Verbreitung von Schadsoftware:</strong> Verteilen infizierter Builds mit Trojanern, Keyloggern oder Ransomware.</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. Propriété intellectuelle",
            heading: "Propriété intellectuelle",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>Offizieller Markenhinweis & Rechte Dritter</span></div><p><strong>FreeFireServer (PROJECT KYZE) ist ein unabhängiges, nicht-kommerzielles Forschungsprojekt.</strong> Es steht in KEINER Verbindung zu <strong>Garena International I Private Limited</strong>, <strong>Sea Limited</strong> oder deren Tochtergesellschaften.</p></div><p>„Free Fire“, „Garena“ sowie zugehörige Logos, Charaktermodelle, Audios und Animationen sind eingetragene Marken und urheberrechtlich geschütztes Eigentum von Garena International.</p><p>Alle von der FreeFireServer-Community erstellten Backend-Serverlogiken, Protokollübersetzungen und Webportale bleiben geistiges Eigentum der Projekt-Mitwirkenden und werden unter Open-Community-Prinzipien bereitgestellt.</p>',
          },
          {
            id: "service-availability",
            title: "11. Disponibilité et maintenance",
            heading: "Disponibilité et maintenance",
            html: "<p>FreeFireServer wird auf experimenteller Community-Basis bereitgestellt. Wir garantieren keine ununterbrochene oder fehlerfreie Verfügbarkeit.</p><p>Wir behalten uns das Recht vor, Funktionen, Serverknoten oder den gesamten Dienst jederzeit mit oder ohne Vorankündigung für Wartungsarbeiten, Updates oder Sicherheitsmaßnahmen zu ändern, zu pausieren oder einzustellen.</p>",
          },
          {
            id: "suspension-termination",
            title: "12. Suspension et résiliation",
            heading: "Suspension et résiliation",
            html: "<p>Wir behalten uns das Recht vor, Konten zu sperren, UIDs zu bannen, Schlüssel zu invalidieren und IPs zu blockieren, wenn:</p><ul><li>Sie gegen diese Bedingungen oder Richtlinien verstoßen.</li><li>Ihr Netzwerkverkehr Serverinstabilitäten oder Störungen verursacht.</li><li>Sie Sicherheitslücken ausnutzen oder Anti-Cheat-Systeme umgehen.</li><li>Gesetzliche Anforderungen dies verlangen.</li></ul><p>Sie können die Vereinbarung jederzeit beenden, indem Sie die Nutzung einstellen und die Löschung Ihres Kontos anfordern.</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. Exclusion de garanties",
            heading: "Exclusion de garanties",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, WIRD DER DIENST EINSCHLIESSLICH ALLER SOFTWARE, SCHLÜSSEL UND SERVER STRIKT <strong>„WIE BESEHEN“ (AS IS)</strong> UND <strong>„WIE VERFÜGBAR“ (AS AVAILABLE)</strong> OHNE JEGLICHE AUSDRÜCKLICHE ODER STILLSCHWEIGENDE GEWÄHRLEISTUNG BEREITGESTELLT.</p><p>WIR LEHNEN AUSDRÜCKLICH ALLE GEWÄHRLEISTUNGEN BEZÜGLICH MARKTGÄNGIGKEIT, EIGNUNG FÜR EINEN BESTIMMTEN ZWECK, SICHERHEIT UND RECHTSMÄNGELFREIHEIT AB.</p>",
          },
          {
            id: "limitation-liability",
            title: "14. Limitation de responsabilité",
            heading: "Limitation de responsabilité",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, HAFTEN DIE BETREIBER, ENTWICKLER UND MODERATOREN VON FREEFIRESERVER IN KEINEM FALL FÜR INDIREKTE, ZUFÄLLIGE, FOLGE- ODER STRAFSCHÄDEN (EINSCHLIESSLICH FORTSCHRITTSVERLUST, GERÄTESTÖRUNGEN ODER DATENVERLUST).</p><p>DA DER DIENST 100% KOSTENLOS BEREITGESTELLT WIRD, ÜBERSTEIGT UNSERE GESAMTE HAFTUNG IN KEINEM FALL NULL US-DOLLAR ($0.00 USD).</p>",
          },
          {
            id: "indemnification",
            title: "15. Indemnisation",
            heading: "Indemnisation",
            html: "<p>Sie erklären sich damit einverstanden, FreeFireServer, seine Entwickler und Freiwilligen von allen Ansprüchen, Schäden und Kosten (einschließlich Anwaltskosten) freizustellen, die sich aus Ihrer Nutzung, Ihrem Verstoß gegen diese Bedingungen oder rechtswidrigen Handlungen ergeben.</p>",
          },
          {
            id: "governing-law",
            title: "16. Droit applicable et litiges",
            heading: "Droit applicable et litiges",
            html: "<p>Diese Bedingungen unterliegen den allgemeinen Grundsätzen des internationalen Vertragsrechts und Open-Source-Gemeinschaftsnormen.</p><p>Im Streitfall stimmen Sie zu, zunächst eine einvernehmliche Lösung über unseren Discord oder per E-Mail anzustreben.</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. Modifications des conditions",
            heading: "Modifications des conditions",
            html: "<p>Wir behalten uns das Recht vor, diese Bedingungen zu aktualisieren. Das Datum der letzten Aktualisierung wird oben auf der Seite vermerkt. Die fortgesetzte Nutzung nach Änderungen gilt als Annahme.</p>",
          },
          {
            id: "contact-information",
            title: "18. Coordonnées",
            heading: "Coordonnées",
            html: '<p>Bei Fragen oder rechtlichen Mitteilungen kontaktieren Sie uns über:</p><ul><li><strong>Support-E-Mail:</strong> <code>support@zyron.site</code></li><li><strong>Rechtsabteilung:</strong> <code>legal@zyron.site</code></li><li><strong>Offizieller Discord:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "Politique de confidentialité",
        subtitle:
          "Découvrez comment FreeFireServer traite, protège et stocke les informations techniques et les identifiants de session.",
        summaryTitle: "Résumé de confidentialité",
        summaryText:
          "FreeFireServer pratique une stricte minimisation des données. Nous ne collectons que les identifiants techniques nécessaires au jeu et à la sécurité. Nous ne vendons pas vos données et ne collectons aucune information de paiement.",
        sections: [
          {
            id: "introduction",
            title: "1. Introduction et philosophie",
            heading: "Introduction et philosophie",
            html: "<p>Diese Datenschutzerklärung beschreibt, wie <strong>FreeFireServer</strong> (betrieben als <strong>PROJECT KYZE</strong>, „wir“) personenbezogene und technische Daten bei der Nutzung unserer Portale, Schlüssel, Downloads und Server verarbeitet.</p><p>Unsere Architektur folgt dem <em>Privacy-by-Design</em>-Prinzip: Wir erfassen ausschließlich Daten, die für zuverlässige Serveremulation, Anti-Cheat-Integrität und DDoS-Abwehr zwingend erforderlich sind.</p>",
          },
          {
            id: "information-collected",
            title: "2. Informations collectées",
            heading: "Informations collectées",
            html: '<p>Wir erheben keine sensiblen Daten, Ausweise oder Finanzdaten. Die Datenverarbeitung gliedert sich in:</p><h3>A. Freiwillig bereitgestellte Informationen</h3><ul><li><strong>Kontodaten:</strong> Gewählter Benutzername, In-Game-Nick und kryptografisch gesalzenes Passworthash. Wir speichern niemals Klartextpasswörter.</li><li><strong>Discord OAuth-Daten:</strong> Discord-ID, Benutzername/Avatar und E-Mail ausschließlich zur Kontokopplung.</li><li><strong>Support-Kommunikation:</strong> Verlauf von Supportanfragen via Discord oder E-Mail.</li></ul><h3>B. Technische & Infrastruktur-Daten</h3><ul><li><strong>Netzwerkkennungen:</strong> IP-Adresse, Ports, Verbindungszeitstempel und Latenz/Ping bei Socket-Handshakes.</li><li><strong>Client-Metadaten:</strong> Client-Version (z. B. <code>1.70.x</code>), Paket-Token und Gerätearchitektur.</li><li><strong>Sicherheitsprotokolle:</strong> Rate-Limiting-Zähler, HTTP-Signaturen und Fehlerdiagnosen.</li></ul><h3>C. Zugriffsschlüssel-Daten</h3><ul><li><strong>Schlüssel-Hashes:</strong> Temporäre alphanumerische Schlüssel-Hashes mit Aktivierungszeitstempel.</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Keine Finanz- oder Zahlungsinformationen erfasst</span></div><p>FreeFireServer verarbeitet keine Kreditkarten, Bankkonten oder Wallets und fordert niemals Finanzdaten an.</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. Méthodes de collecte",
            heading: "Méthodes de collecte",
            html: "<p>Die Erhebung erfolgt über direkte Eingaben in Formularen, Discord OAuth2-Autorisierung und automatische Netzwerkkommunikation zwischen Client und Server.</p>",
          },
          {
            id: "purpose-of-processing",
            title: "4. Finalités et bases légales",
            heading: "Finalités et bases légales",
            html: "<p>Verarbeitung erfolgt ausschließlich für: Bereitstellung von Gameplay & Matchmaking, Kontosicherheit, Anti-Cheat & Fair Play sowie Netzwerkstabilität & DDoS-Abwehr.</p>",
          },
          {
            id: "security-measures",
            title: "5. Sécurité et chiffrement",
            heading: "Sécurité et chiffrement",
            html: "<p>Wir nutzen TLS 1.2/1.3-Verschlüsselung, Bcrypt/Argon2-Passworthashes, HMAC-SHA256-signierte Token mit kurzer TTL und isolierte Datenbankschemata.</p>",
          },
          {
            id: "data-retention",
            title: "6. Conservation et suppression",
            heading: "Conservation et suppression",
            html: '<p>Daten werden wie folgt aufbewahrt:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Datentyp</th><th>Zweck</th><th>Speicherdauer</th><th>Löschmechanismus</th></tr></thead><tbody><tr><td><strong>Kontoprofil (UID, Name, Discord-ID)</strong></td><td>Authentifizierung</td><td>Dauer des aktiven Kontos</td><td>Löschung auf verifizierten Antrag</td></tr><tr><td><strong>Temporäre Tokens</strong></td><td>Kopplung & Schlüssel</td><td>10 bis 15 Minuten</td><td>Automatische Redis TTL</td></tr><tr><td><strong>Zugriffsschlüssel-Hashes</strong></td><td>Zulassung</td><td>Gültigkeitsdauer (24 Std.)</td><td>Automatische Invalidierung</td></tr><tr><td><strong>Server- & Fehlerprotokolle</strong></td><td>DDoS & Debugging</td><td>14 bis 30 Tage</td><td>Routierende Protokolllöschung</td></tr><tr><td><strong>Rate-Limit IP-Hashes</strong></td><td>Abwehr von Floods</td><td>1 bis 24 Stunden</td><td>Cache-Bereinigung</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. Cookies et stockage local",
            heading: "Cookies et stockage local",
            html: '<p>Wir nutzen notwendige Cookies für Sitzungen, CSRF-Schutz und Theme-Einstellungen. Details finden Sie in unserer <a href="/legal/cookie-policy">Cookie-Richtlinie</a>.</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Cookie- & Datenschutzeinstellungen verwalten</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Präferenzen jederzeit anpassen oder widerrufen.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Datenschutzauswahl</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. Services tiers",
            heading: "Services tiers",
            html: "<p>Wir kooperieren mit Discord Inc. (OAuth 2.0) und Cloudflare Inc. (CDN, WAF, DDoS). Spielerdaten werden niemals an Werbetreibende verkauft.</p>",
          },
          {
            id: "international-transfers",
            title: "9. Transferts internationaux",
            heading: "Transferts internationaux",
            html: "<p>Zur Latenzminimierung werden Server weltweit betrieben. Alle Knoten unterliegen den einheitlichen Standards dieser Richtlinie.</p>",
          },
          {
            id: "children-privacy",
            title: "10. Confidentialité des enfants",
            heading: "Confidentialité des enfants",
            html: "<p>Wir erfassen wissentlich keine Daten von Kindern unter 13 Jahren und löschen derartige Konten unverzüglich bei Entdeckung.</p>",
          },
          {
            id: "user-rights",
            title: "11. Droits des utilisateurs",
            heading: "Droits des utilisateurs",
            html: "<p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Widerruf. Wenden Sie sich an <code>privacy@zyron.site</code>.</p>",
          },
          {
            id: "policy-changes",
            title: "12. Modifications de la politique",
            heading: "Modifications de la politique",
            html: "<p>Aktualisierungen werden auf dieser Seite mit neuem Datum veröffentlicht.</p>",
          },
          {
            id: "contact-privacy",
            title: "13. Contact confidentialité",
            heading: "Contact confidentialité",
            html: "<p>Datenschutzfragen richten Sie an: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
      cookies: {
        title: "Politique des cookies et du stockage",
        subtitle:
          "Informations sur l'utilisation des cookies nécessaires et du stockage local par FreeFireServer.",
        summaryTitle: "Pratiques des cookies en bref",
        summaryText:
          "Nous utilisons uniquement les cookies essentiels à l'authentification, à la sécurité et à la mémorisation des préférences de thème.",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. Que sont les cookies et le stockage ?",
            heading: "Que sont les cookies et le stockage ?",
            html: "<p><strong>Cookies</strong> und Web-Storage (<code>localStorage</code>, <code>sessionStorage</code>) speichern Einstellungen und sichern Benutzersitzungen.</p>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. Comment nous utilisons le stockage",
            heading: "Comment nous utilisons le stockage",
            html: "<p>Verwendung für: Sitzungsauthentifizierung, CSRF-Schutz, Theme-Präferenzen (Hell/Dunkel) und Cookie-Zustimmungsstatus.</p>",
          },
          {
            id: "cookie-inventory",
            title: "3. Liste des cookies actifs",
            heading: "Liste des cookies actifs",
            html: '<p>Aktive Einträge:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Schlüssel</th><th>Typ</th><th>Anbieter</th><th>Zweck</th><th>Dauer</th><th>Kategorie</th></tr></thead><tbody><tr><td><code>kyze_session</code></td><td>Cookie/Storage</td><td>FreeFireServer</td><td>JWT-Sitzungstoken</td><td>30 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>Storage/Cookie</td><td>FreeFireServer</td><td>Zustimmungspräferenzen</td><td>180 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer</td><td>Theme & Soundeinstellungen</td><td>Dauerhaft</td><td><span class="section-num" style="font-size: 11px;">Funktional</span></td></tr><tr><td><code>pair_id</code></td><td>SessionStorage</td><td>FreeFireServer</td><td>Discord OAuth-Kopplung</td><td>Sitzung</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>__cf_bm</code></td><td>HTTP Cookie</td><td>Cloudflare</td><td>Bot-Schutz & WAF</td><td>30 Min – 1 Jahr</td><td><span class="section-num" style="font-size: 11px;">Sicherheit</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. Catégories de cookies",
            heading: "Catégories de cookies",
            html: '<h3>A. Notwendige Cookies</h3><p>Unverzichtbar für Sitzung und Schutz.</p><h3>B. Funktionale Cookies</h3><p>Speichern Präferenzen wie Dark Mode.</p><h3>C. Analyse-Cookies</h3><p>Anonymisierte Leistungsdaten (standardmäßig deaktiviert).</p><h3>D. Werbe-Cookies</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Null kommerzielle Werbetracker</span></div><p>Wir verwenden keine Werbepixel oder Marketing-Cookies.</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. Gestion des préférences",
            heading: "Gestion des préférences",
            html: '<p>Präferenzen können jederzeit angepasst werden:</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Interaktives Cookie-Einstellungsfenster</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Optionale Kategorien umschalten.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Cookie-Einstellungen öffnen</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. Contrôles du navigateur",
            heading: "Contrôles du navigateur",
            html: "<p>Cookies können in den Einstellungen von Chrome, Firefox, Safari oder Edge gelöscht oder blockiert werden.</p>",
          },
          {
            id: "third-party-cookies",
            title: "7. Technologies tierces",
            heading: "Technologies tierces",
            html: "<p>Cloudflare (Sicherheitscookies) und Discord (Authentifizierung).</p>",
          },
          {
            id: "retention-duration",
            title: "8. Durée de conservation",
            heading: "Durée de conservation",
            html: "<p>Sitzungscookies enden beim Schließen des Browsers, Präferenzen bleiben bis zu 180 Tage erhalten.</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. Modifications de la politique",
            heading: "Modifications de la politique",
            html: "<p>Änderungen werden mit aktualisiertem Datum hier veröffentlicht.</p>",
          },
          {
            id: "contact-us",
            title: "10. Contact",
            heading: "Contact",
            html: "<p>Fragen zu Cookies: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
    },
    es: {
      terms: {
        title: "Términos de servicio",
        subtitle:
          "Términos oficiales que rigen las cuentas de jugadores, el software cliente, los estándares de juego limpio y el uso del servidor en FreeFireServer.",
        summaryTitle: "Resumen en lenguaje sencillo",
        summaryText:
          "FreeFireServer (KYZE) es un emulador de servidor privado gratuito y no comercial para investigación, pruebas de red y juego en comunidad. Al utilizar nuestros portales, descargar el cliente o generar claves, aceptas las reglas de juego limpio y entiendes que este proyecto es independiente de Garena.",
        sections: [
          {
            id: "introduction",
            title: "1. Introducción y descripción general",
            heading: "Introducción y descripción general",
            html: "<p>Willkommen bei <strong>FreeFireServer</strong> (betrieben unter der Marke <strong>PROJECT KYZE</strong>, hierin als „FreeFireServer“, „KYZE“, „wir“, „uns“ oder „unser“ bezeichnet). Diese Nutzungsbedingungen („Bedingungen“) stellen eine rechtsverbindliche Vereinbarung zwischen Ihnen („Benutzer“, „Spieler“ oder „Sie“) und den Betreibern von FreeFireServer dar.</p><p>Diese Bedingungen regeln Ihren Zugriff auf und die Nutzung aller Websites, Authentifizierungsendpunkte, Zugriffsschlüssel-Generatoren, Client-Download-Repositories, Discord-Bot-Integrationen und Echtzeit-Spielserver-Infrastrukturen im Zusammenhang mit FreeFireServer (zusammenfassend „Dienst“).</p><p>Bitte lesen Sie diese Bedingungen sorgfältig durch, bevor Sie auf Komponenten des Dienstes zugreifen. Wenn Sie einer Bestimmung nicht zustimmen, müssen Sie den Zugriff sofort einstellen und die Client-Software deinstallieren.</p>",
          },
          {
            id: "acceptance",
            title: "2. Aceptación de los términos",
            heading: "Aceptación de los términos",
            html: '<p>Durch die Erstellung eines Kontos, die Authentifizierung über Discord OAuth2, das Generieren von Zugriffsschlüsseln, das Herunterladen von APK-Dateien oder die Verbindung Ihres Spielclients mit unseren TCP/UDP-Serveradressen erklären Sie sich mit diesen Bedingungen sowie unserer <a href="/legal/privacy-policy">Datenschutzerklärung</a> und <a href="/legal/cookie-policy">Cookie-Richtlinie</a> einverstanden.</p><p>Die fortgesetzte Nutzung des Dienstes nach der Veröffentlichung von Änderungen gilt als uneingeschränkte Annahme der geänderten Bedingungen.</p>',
          },
          {
            id: "eligibility",
            title: "3. Elegibilidad y política de edad",
            heading: "Elegibilidad y política de edad",
            html: "<p>Sie müssen mindestens 13 Jahre alt sein (oder das in Ihrem Wohnsitzland für digitale Onlinedienste erforderliche Mindestalter erreicht haben), um den Dienst zu nutzen. Minderjährige benötigen die Zustimmung eines Erziehungsberechtigten.</p><p>Der Dienst ist nicht für Kinder unter 13 Jahren bestimmt, und wir erfassen wissentlich keine Daten von Personen unter diesem Alter.</p>",
          },
          {
            id: "service-description",
            title: "4. Descripción del servicio",
            heading: "Descripción del servicio",
            html: '<p>FreeFireServer bietet eine unabhängige Multiplayer-Spielserver-Umgebung und Protokollübersetzungsschicht für Bildungsforschung, Latenztests und benutzerdefinierte Spiele. Zu den Funktionen gehören:</p><ul><li><strong>Kontoauthentifizierung & Kopplung:</strong> Webbasierte Registrierung, Überprüfung von Anmeldedaten und Discord OAuth-Kopplung.</li><li><strong>Zugriffsschlüssel-Lebenszyklus:</strong> Routenüberprüfung und kurzlebige Schlüsselgenerierung für die Serversitzungszulassung.</li><li><strong>Matchmaking & Echtzeit-Gameplay:</strong> Protobuf-basiertes Match-Routing, Lobby-Verwaltung, Raumerstellung und TCP/UDP-Gameplay-Übertragung.</li><li><strong>Client-Verteilung:</strong> Kuratierte APK/XAPK-Download-Pakete, die für private Serververbindungen vorkonfiguriert sind.</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>Nicht-kommerzielle Richtlinie: Keine In-Game-Käufe oder Abonnements</span></div><p>FreeFireServer arbeitet ausschließlich auf nicht-kommerzieller Free-to-Play-Basis. Wir verkaufen keine In-Game-Währung, Diamanten, Abonnements oder Pay-to-Win-Vorteile für echtes Geld. Jede Website oder Person, die behauptet, kostenpflichtige Gegenstände im Namen von FreeFireServer zu verkaufen, ist betrügerisch.</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. Cuentas y seguridad",
            heading: "Cuentas y seguridad",
            html: "<p>Für bestimmte Funktionen ist die Registrierung mit Benutzername und Passwort oder Discord-Authentifizierung erforderlich.</p><ul><li><strong>Vertraulichkeit der Anmeldedaten:</strong> Sie sind allein verantwortlich für die Geheimhaltung Ihrer Anmeldedaten und Sitzungsschlüssel. Das Teilen von Konten ist untersagt.</li><li><strong>Kontoaktivität:</strong> Sie tragen die volle Verantwortung für alle Aktionen, Spiele und Chats unter Ihrem Konto.</li><li><strong>Multi-Account & Bot-Richtlinie:</strong> Automatisierte Registrierung, Credential-Stuffing und Bots sind strengstens verboten und führen zu IP-Banns.</li><li><strong>Kompromittierte Konten:</strong> Benachrichtigen Sie unser Team sofort via Discord bei Verdacht auf unbefugten Zugriff.</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. Claves de acceso y verificación",
            heading: "Claves de acceso y verificación",
            html: "<p>Der Zugang zu bestimmten Spielserverräumen erfordert einen aktiven <strong>Zugriffsschlüssel</strong> aus unserem Schlüsselportal.</p><ul><li>Schlüssel sind kryptografisch gehasht, nicht übertragbar und nur für die angegebene Dauer/Sitzungsanzahl gültig.</li><li>Das Umgehen, Spoofen, Scrapen oder Reverse-Engineering des Verifizierungsmechanismus verstößt gegen diese Bedingungen.</li><li>Wir behalten uns das Recht vor, Schlüssel nach eigenem Ermessen zu widerrufen oder zu erneuern.</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. Descarga del cliente y software",
            heading: "Descarga del cliente y software",
            html: "<p>Wir stellen vorkonfigurierte Client-Pakete (APK/XAPK) für die Serverkommunikation bereit.</p><ul><li>Client-Pakete dienen ausschließlich der Kompatibilität mit FreeFireServer und dem persönlichen, nicht-kommerziellen Spiel.</li><li>Installieren Sie Client-Dateien nur von unseren offiziellen Portalen (z. B. <code>download.zyron.site</code>).</li><li>Die Ausführung modifizierter Pakete auf Ihrem Gerät/Emulator erfolgt auf eigenes Risiko.</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. Juego limpio y código de conducta",
            heading: "Juego limpio y código de conducta",
            html: "<p>FreeFireServer setzt sich für eine faire, respektvolle und wettbewerbsorientierte Umgebung ein. Sie verpflichten sich zu Folgendem:</p><ul><li>Behandeln Sie alle Spieler und Moderatoren mit Höflichkeit und Respekt.</li><li>Unterlassen Sie Hassrede, Belästigung, Diskriminierung, Mobbing oder toxisches Verhalten.</li><li>Wahren Sie Fair-Play-Standards bei allen Spielen und Turnieren.</li><li>Melden Sie gefundene Bugs oder Exploits umgehend dem Entwicklerteam.</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. Actividades prohibidas",
            heading: "Actividades prohibidas",
            html: "<p>Folgende Aktivitäten führen zum sofortigen permanenten Bann Ihres Kontos und Ihrer IP-Adresse:</p><ul><li><strong>Cheaten & Memory-Injection:</strong> Aimbots, Wallhacks, Speedhacks, Auto-Headshots, Memory-Tools (z. B. GameGuardian, modifizierte libil2cpp) oder Skripte.</li><li><strong>Infrastrukturangriffe:</strong> DoS/DDoS-Angriffe, Flooding oder Port-Exhaustion gegen Serverports (19132, 19133, 19134, 8084 oder Web-APIs).</li><li><strong>Protokollmissbrauch:</strong> Gefälschte Protobuf-Pakete, ID-Spoofing, Score-Manipulation oder Socket-Exploits.</li><li><strong>Identitätstäuschung:</strong> Vortäuschen, ein FreeFireServer- oder Garena-Mitarbeiter zu sein.</li><li><strong>Kommerzielle Ausbeutung:</strong> Verkauf, Vermietung oder Monetarisierung von Schlüsseln, Konten oder Tools.</li><li><strong>Verbreitung von Schadsoftware:</strong> Verteilen infizierter Builds mit Trojanern, Keyloggern oder Ransomware.</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. Propiedad intelectual",
            heading: "Propiedad intelectual",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>Offizieller Markenhinweis & Rechte Dritter</span></div><p><strong>FreeFireServer (PROJECT KYZE) ist ein unabhängiges, nicht-kommerzielles Forschungsprojekt.</strong> Es steht in KEINER Verbindung zu <strong>Garena International I Private Limited</strong>, <strong>Sea Limited</strong> oder deren Tochtergesellschaften.</p></div><p>„Free Fire“, „Garena“ sowie zugehörige Logos, Charaktermodelle, Audios und Animationen sind eingetragene Marken und urheberrechtlich geschütztes Eigentum von Garena International.</p><p>Alle von der FreeFireServer-Community erstellten Backend-Serverlogiken, Protokollübersetzungen und Webportale bleiben geistiges Eigentum der Projekt-Mitwirkenden und werden unter Open-Community-Prinzipien bereitgestellt.</p>',
          },
          {
            id: "service-availability",
            title: "11. Disponibilidad y mantenimiento",
            heading: "Disponibilidad y mantenimiento",
            html: "<p>FreeFireServer wird auf experimenteller Community-Basis bereitgestellt. Wir garantieren keine ununterbrochene oder fehlerfreie Verfügbarkeit.</p><p>Wir behalten uns das Recht vor, Funktionen, Serverknoten oder den gesamten Dienst jederzeit mit oder ohne Vorankündigung für Wartungsarbeiten, Updates oder Sicherheitsmaßnahmen zu ändern, zu pausieren oder einzustellen.</p>",
          },
          {
            id: "suspension-termination",
            title: "12. Suspensión y terminación",
            heading: "Suspensión y terminación",
            html: "<p>Wir behalten uns das Recht vor, Konten zu sperren, UIDs zu bannen, Schlüssel zu invalidieren und IPs zu blockieren, wenn:</p><ul><li>Sie gegen diese Bedingungen oder Richtlinien verstoßen.</li><li>Ihr Netzwerkverkehr Serverinstabilitäten oder Störungen verursacht.</li><li>Sie Sicherheitslücken ausnutzen oder Anti-Cheat-Systeme umgehen.</li><li>Gesetzliche Anforderungen dies verlangen.</li></ul><p>Sie können die Vereinbarung jederzeit beenden, indem Sie die Nutzung einstellen und die Löschung Ihres Kontos anfordern.</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. Exclusión de garantías",
            heading: "Exclusión de garantías",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, WIRD DER DIENST EINSCHLIESSLICH ALLER SOFTWARE, SCHLÜSSEL UND SERVER STRIKT <strong>„WIE BESEHEN“ (AS IS)</strong> UND <strong>„WIE VERFÜGBAR“ (AS AVAILABLE)</strong> OHNE JEGLICHE AUSDRÜCKLICHE ODER STILLSCHWEIGENDE GEWÄHRLEISTUNG BEREITGESTELLT.</p><p>WIR LEHNEN AUSDRÜCKLICH ALLE GEWÄHRLEISTUNGEN BEZÜGLICH MARKTGÄNGIGKEIT, EIGNUNG FÜR EINEN BESTIMMTEN ZWECK, SICHERHEIT UND RECHTSMÄNGELFREIHEIT AB.</p>",
          },
          {
            id: "limitation-liability",
            title: "14. Limitación de responsabilidad",
            heading: "Limitación de responsabilidad",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, HAFTEN DIE BETREIBER, ENTWICKLER UND MODERATOREN VON FREEFIRESERVER IN KEINEM FALL FÜR INDIREKTE, ZUFÄLLIGE, FOLGE- ODER STRAFSCHÄDEN (EINSCHLIESSLICH FORTSCHRITTSVERLUST, GERÄTESTÖRUNGEN ODER DATENVERLUST).</p><p>DA DER DIENST 100% KOSTENLOS BEREITGESTELLT WIRD, ÜBERSTEIGT UNSERE GESAMTE HAFTUNG IN KEINEM FALL NULL US-DOLLAR ($0.00 USD).</p>",
          },
          {
            id: "indemnification",
            title: "15. Indemnización",
            heading: "Indemnización",
            html: "<p>Sie erklären sich damit einverstanden, FreeFireServer, seine Entwickler und Freiwilligen von allen Ansprüchen, Schäden und Kosten (einschließlich Anwaltskosten) freizustellen, die sich aus Ihrer Nutzung, Ihrem Verstoß gegen diese Bedingungen oder rechtswidrigen Handlungen ergeben.</p>",
          },
          {
            id: "governing-law",
            title: "16. Legislación aplicable y disputas",
            heading: "Legislación aplicable y disputas",
            html: "<p>Diese Bedingungen unterliegen den allgemeinen Grundsätzen des internationalen Vertragsrechts und Open-Source-Gemeinschaftsnormen.</p><p>Im Streitfall stimmen Sie zu, zunächst eine einvernehmliche Lösung über unseren Discord oder per E-Mail anzustreben.</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. Cambios en los términos",
            heading: "Cambios en los términos",
            html: "<p>Wir behalten uns das Recht vor, diese Bedingungen zu aktualisieren. Das Datum der letzten Aktualisierung wird oben auf der Seite vermerkt. Die fortgesetzte Nutzung nach Änderungen gilt als Annahme.</p>",
          },
          {
            id: "contact-information",
            title: "18. Información de contacto",
            heading: "Información de contacto",
            html: '<p>Bei Fragen oder rechtlichen Mitteilungen kontaktieren Sie uns über:</p><ul><li><strong>Support-E-Mail:</strong> <code>support@zyron.site</code></li><li><strong>Rechtsabteilung:</strong> <code>legal@zyron.site</code></li><li><strong>Offizieller Discord:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "Política de privacidad",
        subtitle:
          "Descubre cómo FreeFireServer procesa, protege y almacena datos técnicos y credenciales de jugadores.",
        summaryTitle: "Resumen de privacidad",
        summaryText:
          "FreeFireServer aplica una estricta minimización de datos. Solo recopilamos los identificadores técnicos necesarios para la conexión y la seguridad. No vendemos datos ni recopilamos información de pago.",
        sections: [
          {
            id: "introduction",
            title: "1. Introducción y filosofía",
            heading: "Introducción y filosofía",
            html: "<p>Diese Datenschutzerklärung beschreibt, wie <strong>FreeFireServer</strong> (betrieben als <strong>PROJECT KYZE</strong>, „wir“) personenbezogene und technische Daten bei der Nutzung unserer Portale, Schlüssel, Downloads und Server verarbeitet.</p><p>Unsere Architektur folgt dem <em>Privacy-by-Design</em>-Prinzip: Wir erfassen ausschließlich Daten, die für zuverlässige Serveremulation, Anti-Cheat-Integrität und DDoS-Abwehr zwingend erforderlich sind.</p>",
          },
          {
            id: "information-collected",
            title: "2. Información recopilada",
            heading: "Información recopilada",
            html: '<p>Wir erheben keine sensiblen Daten, Ausweise oder Finanzdaten. Die Datenverarbeitung gliedert sich in:</p><h3>A. Freiwillig bereitgestellte Informationen</h3><ul><li><strong>Kontodaten:</strong> Gewählter Benutzername, In-Game-Nick und kryptografisch gesalzenes Passworthash. Wir speichern niemals Klartextpasswörter.</li><li><strong>Discord OAuth-Daten:</strong> Discord-ID, Benutzername/Avatar und E-Mail ausschließlich zur Kontokopplung.</li><li><strong>Support-Kommunikation:</strong> Verlauf von Supportanfragen via Discord oder E-Mail.</li></ul><h3>B. Technische & Infrastruktur-Daten</h3><ul><li><strong>Netzwerkkennungen:</strong> IP-Adresse, Ports, Verbindungszeitstempel und Latenz/Ping bei Socket-Handshakes.</li><li><strong>Client-Metadaten:</strong> Client-Version (z. B. <code>1.70.x</code>), Paket-Token und Gerätearchitektur.</li><li><strong>Sicherheitsprotokolle:</strong> Rate-Limiting-Zähler, HTTP-Signaturen und Fehlerdiagnosen.</li></ul><h3>C. Zugriffsschlüssel-Daten</h3><ul><li><strong>Schlüssel-Hashes:</strong> Temporäre alphanumerische Schlüssel-Hashes mit Aktivierungszeitstempel.</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Keine Finanz- oder Zahlungsinformationen erfasst</span></div><p>FreeFireServer verarbeitet keine Kreditkarten, Bankkonten oder Wallets und fordert niemals Finanzdaten an.</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. Métodos de recopilación",
            heading: "Métodos de recopilación",
            html: "<p>Die Erhebung erfolgt über direkte Eingaben in Formularen, Discord OAuth2-Autorisierung und automatische Netzwerkkommunikation zwischen Client und Server.</p>",
          },
          {
            id: "purpose-of-processing",
            title: "4. Finalidades y bases legales",
            heading: "Finalidades y bases legales",
            html: "<p>Verarbeitung erfolgt ausschließlich für: Bereitstellung von Gameplay & Matchmaking, Kontosicherheit, Anti-Cheat & Fair Play sowie Netzwerkstabilität & DDoS-Abwehr.</p>",
          },
          {
            id: "security-measures",
            title: "5. Seguridad y cifrado",
            heading: "Seguridad y cifrado",
            html: "<p>Wir nutzen TLS 1.2/1.3-Verschlüsselung, Bcrypt/Argon2-Passworthashes, HMAC-SHA256-signierte Token mit kurzer TTL und isolierte Datenbankschemata.</p>",
          },
          {
            id: "data-retention",
            title: "6. Conservación y eliminación",
            heading: "Conservación y eliminación",
            html: '<p>Daten werden wie folgt aufbewahrt:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Datentyp</th><th>Zweck</th><th>Speicherdauer</th><th>Löschmechanismus</th></tr></thead><tbody><tr><td><strong>Kontoprofil (UID, Name, Discord-ID)</strong></td><td>Authentifizierung</td><td>Dauer des aktiven Kontos</td><td>Löschung auf verifizierten Antrag</td></tr><tr><td><strong>Temporäre Tokens</strong></td><td>Kopplung & Schlüssel</td><td>10 bis 15 Minuten</td><td>Automatische Redis TTL</td></tr><tr><td><strong>Zugriffsschlüssel-Hashes</strong></td><td>Zulassung</td><td>Gültigkeitsdauer (24 Std.)</td><td>Automatische Invalidierung</td></tr><tr><td><strong>Server- & Fehlerprotokolle</strong></td><td>DDoS & Debugging</td><td>14 bis 30 Tage</td><td>Routierende Protokolllöschung</td></tr><tr><td><strong>Rate-Limit IP-Hashes</strong></td><td>Abwehr von Floods</td><td>1 bis 24 Stunden</td><td>Cache-Bereinigung</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. Cookies y almacenamiento local",
            heading: "Cookies y almacenamiento local",
            html: '<p>Wir nutzen notwendige Cookies für Sitzungen, CSRF-Schutz und Theme-Einstellungen. Details finden Sie in unserer <a href="/legal/cookie-policy">Cookie-Richtlinie</a>.</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Cookie- & Datenschutzeinstellungen verwalten</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Präferenzen jederzeit anpassen oder widerrufen.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Datenschutzauswahl</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. Servicios de terceros",
            heading: "Servicios de terceros",
            html: "<p>Wir kooperieren mit Discord Inc. (OAuth 2.0) und Cloudflare Inc. (CDN, WAF, DDoS). Spielerdaten werden niemals an Werbetreibende verkauft.</p>",
          },
          {
            id: "international-transfers",
            title: "9. Transferencias internacionales",
            heading: "Transferencias internacionales",
            html: "<p>Zur Latenzminimierung werden Server weltweit betrieben. Alle Knoten unterliegen den einheitlichen Standards dieser Richtlinie.</p>",
          },
          {
            id: "children-privacy",
            title: "10. Privacidad de menores",
            heading: "Privacidad de menores",
            html: "<p>Wir erfassen wissentlich keine Daten von Kindern unter 13 Jahren und löschen derartige Konten unverzüglich bei Entdeckung.</p>",
          },
          {
            id: "user-rights",
            title: "11. Derechos del usuario",
            heading: "Derechos del usuario",
            html: "<p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Widerruf. Wenden Sie sich an <code>privacy@zyron.site</code>.</p>",
          },
          {
            id: "policy-changes",
            title: "12. Cambios en la política",
            heading: "Cambios en la política",
            html: "<p>Aktualisierungen werden auf dieser Seite mit neuem Datum veröffentlicht.</p>",
          },
          {
            id: "contact-privacy",
            title: "13. Contacto de privacidad",
            heading: "Contacto de privacidad",
            html: "<p>Datenschutzfragen richten Sie an: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
      cookies: {
        title: "Política de cookies y almacenamiento",
        subtitle:
          "Información sobre cómo FreeFireServer utiliza cookies necesarias y almacenamiento local.",
        summaryTitle: "Prácticas de cookies en resumen",
        summaryText:
          "Solo usamos cookies esenciales para autenticación, seguridad y almacenamiento de preferencias de apariencia.",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. ¿Qué son las cookies y el almacenamiento?",
            heading: "¿Qué son las cookies y el almacenamiento?",
            html: "<p><strong>Cookies</strong> und Web-Storage (<code>localStorage</code>, <code>sessionStorage</code>) speichern Einstellungen und sichern Benutzersitzungen.</p>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. Cómo usamos el almacenamiento",
            heading: "Cómo usamos el almacenamiento",
            html: "<p>Verwendung für: Sitzungsauthentifizierung, CSRF-Schutz, Theme-Präferenzen (Hell/Dunkel) und Cookie-Zustimmungsstatus.</p>",
          },
          {
            id: "cookie-inventory",
            title: "3. Lista de cookies activas",
            heading: "Lista de cookies activas",
            html: '<p>Aktive Einträge:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Schlüssel</th><th>Typ</th><th>Anbieter</th><th>Zweck</th><th>Dauer</th><th>Kategorie</th></tr></thead><tbody><tr><td><code>kyze_session</code></td><td>Cookie/Storage</td><td>FreeFireServer</td><td>JWT-Sitzungstoken</td><td>30 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>Storage/Cookie</td><td>FreeFireServer</td><td>Zustimmungspräferenzen</td><td>180 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer</td><td>Theme & Soundeinstellungen</td><td>Dauerhaft</td><td><span class="section-num" style="font-size: 11px;">Funktional</span></td></tr><tr><td><code>pair_id</code></td><td>SessionStorage</td><td>FreeFireServer</td><td>Discord OAuth-Kopplung</td><td>Sitzung</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>__cf_bm</code></td><td>HTTP Cookie</td><td>Cloudflare</td><td>Bot-Schutz & WAF</td><td>30 Min – 1 Jahr</td><td><span class="section-num" style="font-size: 11px;">Sicherheit</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. Categorías de cookies",
            heading: "Categorías de cookies",
            html: '<h3>A. Notwendige Cookies</h3><p>Unverzichtbar für Sitzung und Schutz.</p><h3>B. Funktionale Cookies</h3><p>Speichern Präferenzen wie Dark Mode.</p><h3>C. Analyse-Cookies</h3><p>Anonymisierte Leistungsdaten (standardmäßig deaktiviert).</p><h3>D. Werbe-Cookies</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Null kommerzielle Werbetracker</span></div><p>Wir verwenden keine Werbepixel oder Marketing-Cookies.</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. Gestión de preferencias",
            heading: "Gestión de preferencias",
            html: '<p>Präferenzen können jederzeit angepasst werden:</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Interaktives Cookie-Einstellungsfenster</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Optionale Kategorien umschalten.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Cookie-Einstellungen öffnen</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. Controles del navegador",
            heading: "Controles del navegador",
            html: "<p>Cookies können in den Einstellungen von Chrome, Firefox, Safari oder Edge gelöscht oder blockiert werden.</p>",
          },
          {
            id: "third-party-cookies",
            title: "7. Tecnologías de terceros",
            heading: "Tecnologías de terceros",
            html: "<p>Cloudflare (Sicherheitscookies) und Discord (Authentifizierung).</p>",
          },
          {
            id: "retention-duration",
            title: "8. Duración de conservación",
            heading: "Duración de conservación",
            html: "<p>Sitzungscookies enden beim Schließen des Browsers, Präferenzen bleiben bis zu 180 Tage erhalten.</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. Cambios en la política",
            heading: "Cambios en la política",
            html: "<p>Änderungen werden mit aktualisiertem Datum hier veröffentlicht.</p>",
          },
          {
            id: "contact-us",
            title: "10. Contacto",
            heading: "Contacto",
            html: "<p>Fragen zu Cookies: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
    },
    "pt-br": {
      terms: {
        title: "Termos de Serviço",
        subtitle:
          "Termos oficiais que regem contas de jogadores, software cliente, padrões de jogo justo e uso do servidor no FreeFireServer.",
        summaryTitle: "Resumo em linguagem simples",
        summaryText:
          "O FreeFireServer (KYZE) é um emulador de servidor privado gratuito e não comercial para pesquisa, experimentos de rede e jogo comunitário. Ao usar nossos portais, baixar o cliente ou gerar chaves, você concorda com o jogo justo e reconhece a independência em relação à Garena.",
        sections: [
          {
            id: "introduction",
            title: "1. Introdução e Visão Geral",
            heading: "Introdução e Visão Geral",
            html: "<p>Willkommen bei <strong>FreeFireServer</strong> (betrieben unter der Marke <strong>PROJECT KYZE</strong>, hierin als „FreeFireServer“, „KYZE“, „wir“, „uns“ oder „unser“ bezeichnet). Diese Nutzungsbedingungen („Bedingungen“) stellen eine rechtsverbindliche Vereinbarung zwischen Ihnen („Benutzer“, „Spieler“ oder „Sie“) und den Betreibern von FreeFireServer dar.</p><p>Diese Bedingungen regeln Ihren Zugriff auf und die Nutzung aller Websites, Authentifizierungsendpunkte, Zugriffsschlüssel-Generatoren, Client-Download-Repositories, Discord-Bot-Integrationen und Echtzeit-Spielserver-Infrastrukturen im Zusammenhang mit FreeFireServer (zusammenfassend „Dienst“).</p><p>Bitte lesen Sie diese Bedingungen sorgfältig durch, bevor Sie auf Komponenten des Dienstes zugreifen. Wenn Sie einer Bestimmung nicht zustimmen, müssen Sie den Zugriff sofort einstellen und die Client-Software deinstallieren.</p>",
          },
          {
            id: "acceptance",
            title: "2. Aceitação dos Termos",
            heading: "Aceitação dos Termos",
            html: '<p>Durch die Erstellung eines Kontos, die Authentifizierung über Discord OAuth2, das Generieren von Zugriffsschlüsseln, das Herunterladen von APK-Dateien oder die Verbindung Ihres Spielclients mit unseren TCP/UDP-Serveradressen erklären Sie sich mit diesen Bedingungen sowie unserer <a href="/legal/privacy-policy">Datenschutzerklärung</a> und <a href="/legal/cookie-policy">Cookie-Richtlinie</a> einverstanden.</p><p>Die fortgesetzte Nutzung des Dienstes nach der Veröffentlichung von Änderungen gilt als uneingeschränkte Annahme der geänderten Bedingungen.</p>',
          },
          {
            id: "eligibility",
            title: "3. Elegibilidade e Política de Idade",
            heading: "Elegibilidade e Política de Idade",
            html: "<p>Sie müssen mindestens 13 Jahre alt sein (oder das in Ihrem Wohnsitzland für digitale Onlinedienste erforderliche Mindestalter erreicht haben), um den Dienst zu nutzen. Minderjährige benötigen die Zustimmung eines Erziehungsberechtigten.</p><p>Der Dienst ist nicht für Kinder unter 13 Jahren bestimmt, und wir erfassen wissentlich keine Daten von Personen unter diesem Alter.</p>",
          },
          {
            id: "service-description",
            title: "4. Descrição do Serviço",
            heading: "Descrição do Serviço",
            html: '<p>FreeFireServer bietet eine unabhängige Multiplayer-Spielserver-Umgebung und Protokollübersetzungsschicht für Bildungsforschung, Latenztests und benutzerdefinierte Spiele. Zu den Funktionen gehören:</p><ul><li><strong>Kontoauthentifizierung & Kopplung:</strong> Webbasierte Registrierung, Überprüfung von Anmeldedaten und Discord OAuth-Kopplung.</li><li><strong>Zugriffsschlüssel-Lebenszyklus:</strong> Routenüberprüfung und kurzlebige Schlüsselgenerierung für die Serversitzungszulassung.</li><li><strong>Matchmaking & Echtzeit-Gameplay:</strong> Protobuf-basiertes Match-Routing, Lobby-Verwaltung, Raumerstellung und TCP/UDP-Gameplay-Übertragung.</li><li><strong>Client-Verteilung:</strong> Kuratierte APK/XAPK-Download-Pakete, die für private Serververbindungen vorkonfiguriert sind.</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>Nicht-kommerzielle Richtlinie: Keine In-Game-Käufe oder Abonnements</span></div><p>FreeFireServer arbeitet ausschließlich auf nicht-kommerzieller Free-to-Play-Basis. Wir verkaufen keine In-Game-Währung, Diamanten, Abonnements oder Pay-to-Win-Vorteile für echtes Geld. Jede Website oder Person, die behauptet, kostenpflichtige Gegenstände im Namen von FreeFireServer zu verkaufen, ist betrügerisch.</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. Contas e Segurança",
            heading: "Contas e Segurança",
            html: "<p>Für bestimmte Funktionen ist die Registrierung mit Benutzername und Passwort oder Discord-Authentifizierung erforderlich.</p><ul><li><strong>Vertraulichkeit der Anmeldedaten:</strong> Sie sind allein verantwortlich für die Geheimhaltung Ihrer Anmeldedaten und Sitzungsschlüssel. Das Teilen von Konten ist untersagt.</li><li><strong>Kontoaktivität:</strong> Sie tragen die volle Verantwortung für alle Aktionen, Spiele und Chats unter Ihrem Konto.</li><li><strong>Multi-Account & Bot-Richtlinie:</strong> Automatisierte Registrierung, Credential-Stuffing und Bots sind strengstens verboten und führen zu IP-Banns.</li><li><strong>Kompromittierte Konten:</strong> Benachrichtigen Sie unser Team sofort via Discord bei Verdacht auf unbefugten Zugriff.</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. Chaves de Acesso e Verificação",
            heading: "Chaves de Acesso e Verificação",
            html: "<p>Der Zugang zu bestimmten Spielserverräumen erfordert einen aktiven <strong>Zugriffsschlüssel</strong> aus unserem Schlüsselportal.</p><ul><li>Schlüssel sind kryptografisch gehasht, nicht übertragbar und nur für die angegebene Dauer/Sitzungsanzahl gültig.</li><li>Das Umgehen, Spoofen, Scrapen oder Reverse-Engineering des Verifizierungsmechanismus verstößt gegen diese Bedingungen.</li><li>Wir behalten uns das Recht vor, Schlüssel nach eigenem Ermessen zu widerrufen oder zu erneuern.</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. Download do Cliente e Software",
            heading: "Download do Cliente e Software",
            html: "<p>Wir stellen vorkonfigurierte Client-Pakete (APK/XAPK) für die Serverkommunikation bereit.</p><ul><li>Client-Pakete dienen ausschließlich der Kompatibilität mit FreeFireServer und dem persönlichen, nicht-kommerziellen Spiel.</li><li>Installieren Sie Client-Dateien nur von unseren offiziellen Portalen (z. B. <code>download.zyron.site</code>).</li><li>Die Ausführung modifizierter Pakete auf Ihrem Gerät/Emulator erfolgt auf eigenes Risiko.</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. Jogo Justo e Código de Conduta",
            heading: "Jogo Justo e Código de Conduta",
            html: "<p>FreeFireServer setzt sich für eine faire, respektvolle und wettbewerbsorientierte Umgebung ein. Sie verpflichten sich zu Folgendem:</p><ul><li>Behandeln Sie alle Spieler und Moderatoren mit Höflichkeit und Respekt.</li><li>Unterlassen Sie Hassrede, Belästigung, Diskriminierung, Mobbing oder toxisches Verhalten.</li><li>Wahren Sie Fair-Play-Standards bei allen Spielen und Turnieren.</li><li>Melden Sie gefundene Bugs oder Exploits umgehend dem Entwicklerteam.</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. Atividades Proibidas",
            heading: "Atividades Proibidas",
            html: "<p>Folgende Aktivitäten führen zum sofortigen permanenten Bann Ihres Kontos und Ihrer IP-Adresse:</p><ul><li><strong>Cheaten & Memory-Injection:</strong> Aimbots, Wallhacks, Speedhacks, Auto-Headshots, Memory-Tools (z. B. GameGuardian, modifizierte libil2cpp) oder Skripte.</li><li><strong>Infrastrukturangriffe:</strong> DoS/DDoS-Angriffe, Flooding oder Port-Exhaustion gegen Serverports (19132, 19133, 19134, 8084 oder Web-APIs).</li><li><strong>Protokollmissbrauch:</strong> Gefälschte Protobuf-Pakete, ID-Spoofing, Score-Manipulation oder Socket-Exploits.</li><li><strong>Identitätstäuschung:</strong> Vortäuschen, ein FreeFireServer- oder Garena-Mitarbeiter zu sein.</li><li><strong>Kommerzielle Ausbeutung:</strong> Verkauf, Vermietung oder Monetarisierung von Schlüsseln, Konten oder Tools.</li><li><strong>Verbreitung von Schadsoftware:</strong> Verteilen infizierter Builds mit Trojanern, Keyloggern oder Ransomware.</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. Propriedade Intelectual",
            heading: "Propriedade Intelectual",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>Offizieller Markenhinweis & Rechte Dritter</span></div><p><strong>FreeFireServer (PROJECT KYZE) ist ein unabhängiges, nicht-kommerzielles Forschungsprojekt.</strong> Es steht in KEINER Verbindung zu <strong>Garena International I Private Limited</strong>, <strong>Sea Limited</strong> oder deren Tochtergesellschaften.</p></div><p>„Free Fire“, „Garena“ sowie zugehörige Logos, Charaktermodelle, Audios und Animationen sind eingetragene Marken und urheberrechtlich geschütztes Eigentum von Garena International.</p><p>Alle von der FreeFireServer-Community erstellten Backend-Serverlogiken, Protokollübersetzungen und Webportale bleiben geistiges Eigentum der Projekt-Mitwirkenden und werden unter Open-Community-Prinzipien bereitgestellt.</p>',
          },
          {
            id: "service-availability",
            title: "11. Disponibilidade e Manutenção",
            heading: "Disponibilidade e Manutenção",
            html: "<p>FreeFireServer wird auf experimenteller Community-Basis bereitgestellt. Wir garantieren keine ununterbrochene oder fehlerfreie Verfügbarkeit.</p><p>Wir behalten uns das Recht vor, Funktionen, Serverknoten oder den gesamten Dienst jederzeit mit oder ohne Vorankündigung für Wartungsarbeiten, Updates oder Sicherheitsmaßnahmen zu ändern, zu pausieren oder einzustellen.</p>",
          },
          {
            id: "suspension-termination",
            title: "12. Suspensão e Rescisão",
            heading: "Suspensão e Rescisão",
            html: "<p>Wir behalten uns das Recht vor, Konten zu sperren, UIDs zu bannen, Schlüssel zu invalidieren und IPs zu blockieren, wenn:</p><ul><li>Sie gegen diese Bedingungen oder Richtlinien verstoßen.</li><li>Ihr Netzwerkverkehr Serverinstabilitäten oder Störungen verursacht.</li><li>Sie Sicherheitslücken ausnutzen oder Anti-Cheat-Systeme umgehen.</li><li>Gesetzliche Anforderungen dies verlangen.</li></ul><p>Sie können die Vereinbarung jederzeit beenden, indem Sie die Nutzung einstellen und die Löschung Ihres Kontos anfordern.</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. Isenção de Garantias",
            heading: "Isenção de Garantias",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, WIRD DER DIENST EINSCHLIESSLICH ALLER SOFTWARE, SCHLÜSSEL UND SERVER STRIKT <strong>„WIE BESEHEN“ (AS IS)</strong> UND <strong>„WIE VERFÜGBAR“ (AS AVAILABLE)</strong> OHNE JEGLICHE AUSDRÜCKLICHE ODER STILLSCHWEIGENDE GEWÄHRLEISTUNG BEREITGESTELLT.</p><p>WIR LEHNEN AUSDRÜCKLICH ALLE GEWÄHRLEISTUNGEN BEZÜGLICH MARKTGÄNGIGKEIT, EIGNUNG FÜR EINEN BESTIMMTEN ZWECK, SICHERHEIT UND RECHTSMÄNGELFREIHEIT AB.</p>",
          },
          {
            id: "limitation-liability",
            title: "14. Limitação de Responsabilidade",
            heading: "Limitação de Responsabilidade",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, HAFTEN DIE BETREIBER, ENTWICKLER UND MODERATOREN VON FREEFIRESERVER IN KEINEM FALL FÜR INDIREKTE, ZUFÄLLIGE, FOLGE- ODER STRAFSCHÄDEN (EINSCHLIESSLICH FORTSCHRITTSVERLUST, GERÄTESTÖRUNGEN ODER DATENVERLUST).</p><p>DA DER DIENST 100% KOSTENLOS BEREITGESTELLT WIRD, ÜBERSTEIGT UNSERE GESAMTE HAFTUNG IN KEINEM FALL NULL US-DOLLAR ($0.00 USD).</p>",
          },
          {
            id: "indemnification",
            title: "15. Indenização",
            heading: "Indenização",
            html: "<p>Sie erklären sich damit einverstanden, FreeFireServer, seine Entwickler und Freiwilligen von allen Ansprüchen, Schäden und Kosten (einschließlich Anwaltskosten) freizustellen, die sich aus Ihrer Nutzung, Ihrem Verstoß gegen diese Bedingungen oder rechtswidrigen Handlungen ergeben.</p>",
          },
          {
            id: "governing-law",
            title: "16. Lei Aplicável e Disputas",
            heading: "Lei Aplicável e Disputas",
            html: "<p>Diese Bedingungen unterliegen den allgemeinen Grundsätzen des internationalen Vertragsrechts und Open-Source-Gemeinschaftsnormen.</p><p>Im Streitfall stimmen Sie zu, zunächst eine einvernehmliche Lösung über unseren Discord oder per E-Mail anzustreben.</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. Alterações nos Termos",
            heading: "Alterações nos Termos",
            html: "<p>Wir behalten uns das Recht vor, diese Bedingungen zu aktualisieren. Das Datum der letzten Aktualisierung wird oben auf der Seite vermerkt. Die fortgesetzte Nutzung nach Änderungen gilt als Annahme.</p>",
          },
          {
            id: "contact-information",
            title: "18. Informações de Contato",
            heading: "Informações de Contato",
            html: '<p>Bei Fragen oder rechtlichen Mitteilungen kontaktieren Sie uns über:</p><ul><li><strong>Support-E-Mail:</strong> <code>support@zyron.site</code></li><li><strong>Rechtsabteilung:</strong> <code>legal@zyron.site</code></li><li><strong>Offizieller Discord:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "Política de Privacidade",
        subtitle:
          "Saiba como o FreeFireServer trata, protege e armazena dados técnicos e credenciais de sessão.",
        summaryTitle: "Resumo de Privacidade",
        summaryText:
          "O FreeFireServer pratica minimização rigorosa de dados. Coletamos apenas identificadores técnicos essenciais para o jogo e a segurança. Não vendemos dados nem coletamos informações de pagamento.",
        sections: [
          {
            id: "introduction",
            title: "1. Introdução e Filosofia",
            heading: "Introdução e Filosofia",
            html: "<p>Diese Datenschutzerklärung beschreibt, wie <strong>FreeFireServer</strong> (betrieben als <strong>PROJECT KYZE</strong>, „wir“) personenbezogene und technische Daten bei der Nutzung unserer Portale, Schlüssel, Downloads und Server verarbeitet.</p><p>Unsere Architektur folgt dem <em>Privacy-by-Design</em>-Prinzip: Wir erfassen ausschließlich Daten, die für zuverlässige Serveremulation, Anti-Cheat-Integrität und DDoS-Abwehr zwingend erforderlich sind.</p>",
          },
          {
            id: "information-collected",
            title: "2. Informações Coletadas",
            heading: "Informações Coletadas",
            html: '<p>Wir erheben keine sensiblen Daten, Ausweise oder Finanzdaten. Die Datenverarbeitung gliedert sich in:</p><h3>A. Freiwillig bereitgestellte Informationen</h3><ul><li><strong>Kontodaten:</strong> Gewählter Benutzername, In-Game-Nick und kryptografisch gesalzenes Passworthash. Wir speichern niemals Klartextpasswörter.</li><li><strong>Discord OAuth-Daten:</strong> Discord-ID, Benutzername/Avatar und E-Mail ausschließlich zur Kontokopplung.</li><li><strong>Support-Kommunikation:</strong> Verlauf von Supportanfragen via Discord oder E-Mail.</li></ul><h3>B. Technische & Infrastruktur-Daten</h3><ul><li><strong>Netzwerkkennungen:</strong> IP-Adresse, Ports, Verbindungszeitstempel und Latenz/Ping bei Socket-Handshakes.</li><li><strong>Client-Metadaten:</strong> Client-Version (z. B. <code>1.70.x</code>), Paket-Token und Gerätearchitektur.</li><li><strong>Sicherheitsprotokolle:</strong> Rate-Limiting-Zähler, HTTP-Signaturen und Fehlerdiagnosen.</li></ul><h3>C. Zugriffsschlüssel-Daten</h3><ul><li><strong>Schlüssel-Hashes:</strong> Temporäre alphanumerische Schlüssel-Hashes mit Aktivierungszeitstempel.</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Keine Finanz- oder Zahlungsinformationen erfasst</span></div><p>FreeFireServer verarbeitet keine Kreditkarten, Bankkonten oder Wallets und fordert niemals Finanzdaten an.</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. Métodos de Coleta",
            heading: "Métodos de Coleta",
            html: "<p>Die Erhebung erfolgt über direkte Eingaben in Formularen, Discord OAuth2-Autorisierung und automatische Netzwerkkommunikation zwischen Client und Server.</p>",
          },
          {
            id: "purpose-of-processing",
            title: "4. Finalidades e Bases Legais",
            heading: "Finalidades e Bases Legais",
            html: "<p>Verarbeitung erfolgt ausschließlich für: Bereitstellung von Gameplay & Matchmaking, Kontosicherheit, Anti-Cheat & Fair Play sowie Netzwerkstabilität & DDoS-Abwehr.</p>",
          },
          {
            id: "security-measures",
            title: "5. Segurança e Criptografia",
            heading: "Segurança e Criptografia",
            html: "<p>Wir nutzen TLS 1.2/1.3-Verschlüsselung, Bcrypt/Argon2-Passworthashes, HMAC-SHA256-signierte Token mit kurzer TTL und isolierte Datenbankschemata.</p>",
          },
          {
            id: "data-retention",
            title: "6. Retenção e Exclusão",
            heading: "Retenção e Exclusão",
            html: '<p>Daten werden wie folgt aufbewahrt:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Datentyp</th><th>Zweck</th><th>Speicherdauer</th><th>Löschmechanismus</th></tr></thead><tbody><tr><td><strong>Kontoprofil (UID, Name, Discord-ID)</strong></td><td>Authentifizierung</td><td>Dauer des aktiven Kontos</td><td>Löschung auf verifizierten Antrag</td></tr><tr><td><strong>Temporäre Tokens</strong></td><td>Kopplung & Schlüssel</td><td>10 bis 15 Minuten</td><td>Automatische Redis TTL</td></tr><tr><td><strong>Zugriffsschlüssel-Hashes</strong></td><td>Zulassung</td><td>Gültigkeitsdauer (24 Std.)</td><td>Automatische Invalidierung</td></tr><tr><td><strong>Server- & Fehlerprotokolle</strong></td><td>DDoS & Debugging</td><td>14 bis 30 Tage</td><td>Routierende Protokolllöschung</td></tr><tr><td><strong>Rate-Limit IP-Hashes</strong></td><td>Abwehr von Floods</td><td>1 bis 24 Stunden</td><td>Cache-Bereinigung</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. Cookies e Armazenamento Local",
            heading: "Cookies e Armazenamento Local",
            html: '<p>Wir nutzen notwendige Cookies für Sitzungen, CSRF-Schutz und Theme-Einstellungen. Details finden Sie in unserer <a href="/legal/cookie-policy">Cookie-Richtlinie</a>.</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Cookie- & Datenschutzeinstellungen verwalten</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Präferenzen jederzeit anpassen oder widerrufen.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Datenschutzauswahl</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. Serviços de Terceiros",
            heading: "Serviços de Terceiros",
            html: "<p>Wir kooperieren mit Discord Inc. (OAuth 2.0) und Cloudflare Inc. (CDN, WAF, DDoS). Spielerdaten werden niemals an Werbetreibende verkauft.</p>",
          },
          {
            id: "international-transfers",
            title: "9. Transferências Internacionais",
            heading: "Transferências Internacionais",
            html: "<p>Zur Latenzminimierung werden Server weltweit betrieben. Alle Knoten unterliegen den einheitlichen Standards dieser Richtlinie.</p>",
          },
          {
            id: "children-privacy",
            title: "10. Privacidade de Crianças",
            heading: "Privacidade de Crianças",
            html: "<p>Wir erfassen wissentlich keine Daten von Kindern unter 13 Jahren und löschen derartige Konten unverzüglich bei Entdeckung.</p>",
          },
          {
            id: "user-rights",
            title: "11. Direitos do Usuário",
            heading: "Direitos do Usuário",
            html: "<p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Widerruf. Wenden Sie sich an <code>privacy@zyron.site</code>.</p>",
          },
          {
            id: "policy-changes",
            title: "12. Alterações na Política",
            heading: "Alterações na Política",
            html: "<p>Aktualisierungen werden auf dieser Seite mit neuem Datum veröffentlicht.</p>",
          },
          {
            id: "contact-privacy",
            title: "13. Contato de Privacidade",
            heading: "Contato de Privacidade",
            html: "<p>Datenschutzfragen richten Sie an: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
      cookies: {
        title: "Política de Cookies e Armazenamento",
        subtitle:
          "Informações sobre como o FreeFireServer utiliza cookies necessários e armazenamento local.",
        summaryTitle: "Práticas de Cookies em Resumo",
        summaryText:
          "Utilizamos apenas cookies essenciais para autenticação, segurança e salvamento de preferências de tema.",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. O que são cookies e armazenamento?",
            heading: "O que são cookies e armazenamento?",
            html: "<p><strong>Cookies</strong> und Web-Storage (<code>localStorage</code>, <code>sessionStorage</code>) speichern Einstellungen und sichern Benutzersitzungen.</p>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. Como usamos o armazenamento",
            heading: "Como usamos o armazenamento",
            html: "<p>Verwendung für: Sitzungsauthentifizierung, CSRF-Schutz, Theme-Präferenzen (Hell/Dunkel) und Cookie-Zustimmungsstatus.</p>",
          },
          {
            id: "cookie-inventory",
            title: "3. Lista de cookies ativos",
            heading: "Lista de cookies ativos",
            html: '<p>Aktive Einträge:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Schlüssel</th><th>Typ</th><th>Anbieter</th><th>Zweck</th><th>Dauer</th><th>Kategorie</th></tr></thead><tbody><tr><td><code>kyze_session</code></td><td>Cookie/Storage</td><td>FreeFireServer</td><td>JWT-Sitzungstoken</td><td>30 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>Storage/Cookie</td><td>FreeFireServer</td><td>Zustimmungspräferenzen</td><td>180 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer</td><td>Theme & Soundeinstellungen</td><td>Dauerhaft</td><td><span class="section-num" style="font-size: 11px;">Funktional</span></td></tr><tr><td><code>pair_id</code></td><td>SessionStorage</td><td>FreeFireServer</td><td>Discord OAuth-Kopplung</td><td>Sitzung</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>__cf_bm</code></td><td>HTTP Cookie</td><td>Cloudflare</td><td>Bot-Schutz & WAF</td><td>30 Min – 1 Jahr</td><td><span class="section-num" style="font-size: 11px;">Sicherheit</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. Categorias de cookies",
            heading: "Categorias de cookies",
            html: '<h3>A. Notwendige Cookies</h3><p>Unverzichtbar für Sitzung und Schutz.</p><h3>B. Funktionale Cookies</h3><p>Speichern Präferenzen wie Dark Mode.</p><h3>C. Analyse-Cookies</h3><p>Anonymisierte Leistungsdaten (standardmäßig deaktiviert).</p><h3>D. Werbe-Cookies</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Null kommerzielle Werbetracker</span></div><p>Wir verwenden keine Werbepixel oder Marketing-Cookies.</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. Gerenciamento de preferências",
            heading: "Gerenciamento de preferências",
            html: '<p>Präferenzen können jederzeit angepasst werden:</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Interaktives Cookie-Einstellungsfenster</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Optionale Kategorien umschalten.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Cookie-Einstellungen öffnen</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. Controles do navegador",
            heading: "Controles do navegador",
            html: "<p>Cookies können in den Einstellungen von Chrome, Firefox, Safari oder Edge gelöscht oder blockiert werden.</p>",
          },
          {
            id: "third-party-cookies",
            title: "7. Tecnologias de terceiros",
            heading: "Tecnologias de terceiros",
            html: "<p>Cloudflare (Sicherheitscookies) und Discord (Authentifizierung).</p>",
          },
          {
            id: "retention-duration",
            title: "8. Duração de retenção",
            heading: "Duração de retenção",
            html: "<p>Sitzungscookies enden beim Schließen des Browsers, Präferenzen bleiben bis zu 180 Tage erhalten.</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. Alterações na política",
            heading: "Alterações na política",
            html: "<p>Änderungen werden mit aktualisiertem Datum hier veröffentlicht.</p>",
          },
          {
            id: "contact-us",
            title: "10. Contato",
            heading: "Contato",
            html: "<p>Fragen zu Cookies: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
    },
    ru: {
      terms: {
        title: "Условия использования",
        subtitle:
          "Официальные условия, регулирующие учётные записи игроков, клиентское ПО, правила честной игры и использование серверов FreeFireServer.",
        summaryTitle: "Краткое изложение условий",
        summaryText:
          "FreeFireServer (KYZE) — бесплатный некоммерческий эмулятор приватного сервера для исследований, сетевых тестов и игры сообщества. Используя наши сервисы, вы соглашаетесь соблюдать правила честной игры и подтверждаете независимость проекта от Garena.",
        sections: [
          {
            id: "introduction",
            title: "1. Введение и обзор",
            heading: "Введение и обзор",
            html: "<p>Willkommen bei <strong>FreeFireServer</strong> (betrieben unter der Marke <strong>PROJECT KYZE</strong>, hierin als „FreeFireServer“, „KYZE“, „wir“, „uns“ oder „unser“ bezeichnet). Diese Nutzungsbedingungen („Bedingungen“) stellen eine rechtsverbindliche Vereinbarung zwischen Ihnen („Benutzer“, „Spieler“ oder „Sie“) und den Betreibern von FreeFireServer dar.</p><p>Diese Bedingungen regeln Ihren Zugriff auf und die Nutzung aller Websites, Authentifizierungsendpunkte, Zugriffsschlüssel-Generatoren, Client-Download-Repositories, Discord-Bot-Integrationen und Echtzeit-Spielserver-Infrastrukturen im Zusammenhang mit FreeFireServer (zusammenfassend „Dienst“).</p><p>Bitte lesen Sie diese Bedingungen sorgfältig durch, bevor Sie auf Komponenten des Dienstes zugreifen. Wenn Sie einer Bestimmung nicht zustimmen, müssen Sie den Zugriff sofort einstellen und die Client-Software deinstallieren.</p>",
          },
          {
            id: "acceptance",
            title: "2. Принятие условий",
            heading: "Принятие условий",
            html: '<p>Durch die Erstellung eines Kontos, die Authentifizierung über Discord OAuth2, das Generieren von Zugriffsschlüsseln, das Herunterladen von APK-Dateien oder die Verbindung Ihres Spielclients mit unseren TCP/UDP-Serveradressen erklären Sie sich mit diesen Bedingungen sowie unserer <a href="/legal/privacy-policy">Datenschutzerklärung</a> und <a href="/legal/cookie-policy">Cookie-Richtlinie</a> einverstanden.</p><p>Die fortgesetzte Nutzung des Dienstes nach der Veröffentlichung von Änderungen gilt als uneingeschränkte Annahme der geänderten Bedingungen.</p>',
          },
          {
            id: "eligibility",
            title: "3. Требования и возрастная политика",
            heading: "Требования и возрастная политика",
            html: "<p>Sie müssen mindestens 13 Jahre alt sein (oder das in Ihrem Wohnsitzland für digitale Onlinedienste erforderliche Mindestalter erreicht haben), um den Dienst zu nutzen. Minderjährige benötigen die Zustimmung eines Erziehungsberechtigten.</p><p>Der Dienst ist nicht für Kinder unter 13 Jahren bestimmt, und wir erfassen wissentlich keine Daten von Personen unter diesem Alter.</p>",
          },
          {
            id: "service-description",
            title: "4. Описание сервиса",
            heading: "Описание сервиса",
            html: '<p>FreeFireServer bietet eine unabhängige Multiplayer-Spielserver-Umgebung und Protokollübersetzungsschicht für Bildungsforschung, Latenztests und benutzerdefinierte Spiele. Zu den Funktionen gehören:</p><ul><li><strong>Kontoauthentifizierung & Kopplung:</strong> Webbasierte Registrierung, Überprüfung von Anmeldedaten und Discord OAuth-Kopplung.</li><li><strong>Zugriffsschlüssel-Lebenszyklus:</strong> Routenüberprüfung und kurzlebige Schlüsselgenerierung für die Serversitzungszulassung.</li><li><strong>Matchmaking & Echtzeit-Gameplay:</strong> Protobuf-basiertes Match-Routing, Lobby-Verwaltung, Raumerstellung und TCP/UDP-Gameplay-Übertragung.</li><li><strong>Client-Verteilung:</strong> Kuratierte APK/XAPK-Download-Pakete, die für private Serververbindungen vorkonfiguriert sind.</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>Nicht-kommerzielle Richtlinie: Keine In-Game-Käufe oder Abonnements</span></div><p>FreeFireServer arbeitet ausschließlich auf nicht-kommerzieller Free-to-Play-Basis. Wir verkaufen keine In-Game-Währung, Diamanten, Abonnements oder Pay-to-Win-Vorteile für echtes Geld. Jede Website oder Person, die behauptet, kostenpflichtige Gegenstände im Namen von FreeFireServer zu verkaufen, ist betrügerisch.</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. Аккаунты и безопасность",
            heading: "Аккаунты и безопасность",
            html: "<p>Für bestimmte Funktionen ist die Registrierung mit Benutzername und Passwort oder Discord-Authentifizierung erforderlich.</p><ul><li><strong>Vertraulichkeit der Anmeldedaten:</strong> Sie sind allein verantwortlich für die Geheimhaltung Ihrer Anmeldedaten und Sitzungsschlüssel. Das Teilen von Konten ist untersagt.</li><li><strong>Kontoaktivität:</strong> Sie tragen die volle Verantwortung für alle Aktionen, Spiele und Chats unter Ihrem Konto.</li><li><strong>Multi-Account & Bot-Richtlinie:</strong> Automatisierte Registrierung, Credential-Stuffing und Bots sind strengstens verboten und führen zu IP-Banns.</li><li><strong>Kompromittierte Konten:</strong> Benachrichtigen Sie unser Team sofort via Discord bei Verdacht auf unbefugten Zugriff.</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. Ключи доступа и верификация",
            heading: "Ключи доступа и верификация",
            html: "<p>Der Zugang zu bestimmten Spielserverräumen erfordert einen aktiven <strong>Zugriffsschlüssel</strong> aus unserem Schlüsselportal.</p><ul><li>Schlüssel sind kryptografisch gehasht, nicht übertragbar und nur für die angegebene Dauer/Sitzungsanzahl gültig.</li><li>Das Umgehen, Spoofen, Scrapen oder Reverse-Engineering des Verifizierungsmechanismus verstößt gegen diese Bedingungen.</li><li>Wir behalten uns das Recht vor, Schlüssel nach eigenem Ermessen zu widerrufen oder zu erneuern.</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. Загрузка клиента и ПО",
            heading: "Загрузка клиента и ПО",
            html: "<p>Wir stellen vorkonfigurierte Client-Pakete (APK/XAPK) für die Serverkommunikation bereit.</p><ul><li>Client-Pakete dienen ausschließlich der Kompatibilität mit FreeFireServer und dem persönlichen, nicht-kommerziellen Spiel.</li><li>Installieren Sie Client-Dateien nur von unseren offiziellen Portalen (z. B. <code>download.zyron.site</code>).</li><li>Die Ausführung modifizierter Pakete auf Ihrem Gerät/Emulator erfolgt auf eigenes Risiko.</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. Честная игра и кодекс поведения",
            heading: "Честная игра и кодекс поведения",
            html: "<p>FreeFireServer setzt sich für eine faire, respektvolle und wettbewerbsorientierte Umgebung ein. Sie verpflichten sich zu Folgendem:</p><ul><li>Behandeln Sie alle Spieler und Moderatoren mit Höflichkeit und Respekt.</li><li>Unterlassen Sie Hassrede, Belästigung, Diskriminierung, Mobbing oder toxisches Verhalten.</li><li>Wahren Sie Fair-Play-Standards bei allen Spielen und Turnieren.</li><li>Melden Sie gefundene Bugs oder Exploits umgehend dem Entwicklerteam.</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. Запрещённые действия",
            heading: "Запрещённые действия",
            html: "<p>Folgende Aktivitäten führen zum sofortigen permanenten Bann Ihres Kontos und Ihrer IP-Adresse:</p><ul><li><strong>Cheaten & Memory-Injection:</strong> Aimbots, Wallhacks, Speedhacks, Auto-Headshots, Memory-Tools (z. B. GameGuardian, modifizierte libil2cpp) oder Skripte.</li><li><strong>Infrastrukturangriffe:</strong> DoS/DDoS-Angriffe, Flooding oder Port-Exhaustion gegen Serverports (19132, 19133, 19134, 8084 oder Web-APIs).</li><li><strong>Protokollmissbrauch:</strong> Gefälschte Protobuf-Pakete, ID-Spoofing, Score-Manipulation oder Socket-Exploits.</li><li><strong>Identitätstäuschung:</strong> Vortäuschen, ein FreeFireServer- oder Garena-Mitarbeiter zu sein.</li><li><strong>Kommerzielle Ausbeutung:</strong> Verkauf, Vermietung oder Monetarisierung von Schlüsseln, Konten oder Tools.</li><li><strong>Verbreitung von Schadsoftware:</strong> Verteilen infizierter Builds mit Trojanern, Keyloggern oder Ransomware.</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. Интеллектуальная собственность",
            heading: "Интеллектуальная собственность",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>Offizieller Markenhinweis & Rechte Dritter</span></div><p><strong>FreeFireServer (PROJECT KYZE) ist ein unabhängiges, nicht-kommerzielles Forschungsprojekt.</strong> Es steht in KEINER Verbindung zu <strong>Garena International I Private Limited</strong>, <strong>Sea Limited</strong> oder deren Tochtergesellschaften.</p></div><p>„Free Fire“, „Garena“ sowie zugehörige Logos, Charaktermodelle, Audios und Animationen sind eingetragene Marken und urheberrechtlich geschütztes Eigentum von Garena International.</p><p>Alle von der FreeFireServer-Community erstellten Backend-Serverlogiken, Protokollübersetzungen und Webportale bleiben geistiges Eigentum der Projekt-Mitwirkenden und werden unter Open-Community-Prinzipien bereitgestellt.</p>',
          },
          {
            id: "service-availability",
            title: "11. Доступность и обслуживание",
            heading: "Доступность и обслуживание",
            html: "<p>FreeFireServer wird auf experimenteller Community-Basis bereitgestellt. Wir garantieren keine ununterbrochene oder fehlerfreie Verfügbarkeit.</p><p>Wir behalten uns das Recht vor, Funktionen, Serverknoten oder den gesamten Dienst jederzeit mit oder ohne Vorankündigung für Wartungsarbeiten, Updates oder Sicherheitsmaßnahmen zu ändern, zu pausieren oder einzustellen.</p>",
          },
          {
            id: "suspension-termination",
            title: "12. Блокировка и прекращение",
            heading: "Блокировка и прекращение",
            html: "<p>Wir behalten uns das Recht vor, Konten zu sperren, UIDs zu bannen, Schlüssel zu invalidieren und IPs zu blockieren, wenn:</p><ul><li>Sie gegen diese Bedingungen oder Richtlinien verstoßen.</li><li>Ihr Netzwerkverkehr Serverinstabilitäten oder Störungen verursacht.</li><li>Sie Sicherheitslücken ausnutzen oder Anti-Cheat-Systeme umgehen.</li><li>Gesetzliche Anforderungen dies verlangen.</li></ul><p>Sie können die Vereinbarung jederzeit beenden, indem Sie die Nutzung einstellen und die Löschung Ihres Kontos anfordern.</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. Отказ от гарантий",
            heading: "Отказ от гарантий",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, WIRD DER DIENST EINSCHLIESSLICH ALLER SOFTWARE, SCHLÜSSEL UND SERVER STRIKT <strong>„WIE BESEHEN“ (AS IS)</strong> UND <strong>„WIE VERFÜGBAR“ (AS AVAILABLE)</strong> OHNE JEGLICHE AUSDRÜCKLICHE ODER STILLSCHWEIGENDE GEWÄHRLEISTUNG BEREITGESTELLT.</p><p>WIR LEHNEN AUSDRÜCKLICH ALLE GEWÄHRLEISTUNGEN BEZÜGLICH MARKTGÄNGIGKEIT, EIGNUNG FÜR EINEN BESTIMMTEN ZWECK, SICHERHEIT UND RECHTSMÄNGELFREIHEIT AB.</p>",
          },
          {
            id: "limitation-liability",
            title: "14. Ограничение ответственности",
            heading: "Ограничение ответственности",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, HAFTEN DIE BETREIBER, ENTWICKLER UND MODERATOREN VON FREEFIRESERVER IN KEINEM FALL FÜR INDIREKTE, ZUFÄLLIGE, FOLGE- ODER STRAFSCHÄDEN (EINSCHLIESSLICH FORTSCHRITTSVERLUST, GERÄTESTÖRUNGEN ODER DATENVERLUST).</p><p>DA DER DIENST 100% KOSTENLOS BEREITGESTELLT WIRD, ÜBERSTEIGT UNSERE GESAMTE HAFTUNG IN KEINEM FALL NULL US-DOLLAR ($0.00 USD).</p>",
          },
          {
            id: "indemnification",
            title: "15. Возмещение ущерба",
            heading: "Возмещение ущерба",
            html: "<p>Sie erklären sich damit einverstanden, FreeFireServer, seine Entwickler und Freiwilligen von allen Ansprüchen, Schäden und Kosten (einschließlich Anwaltskosten) freizustellen, die sich aus Ihrer Nutzung, Ihrem Verstoß gegen diese Bedingungen oder rechtswidrigen Handlungen ergeben.</p>",
          },
          {
            id: "governing-law",
            title: "16. Применимое право и споры",
            heading: "Применимое право и споры",
            html: "<p>Diese Bedingungen unterliegen den allgemeinen Grundsätzen des internationalen Vertragsrechts und Open-Source-Gemeinschaftsnormen.</p><p>Im Streitfall stimmen Sie zu, zunächst eine einvernehmliche Lösung über unseren Discord oder per E-Mail anzustreben.</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. Изменения условий",
            heading: "Изменения условий",
            html: "<p>Wir behalten uns das Recht vor, diese Bedingungen zu aktualisieren. Das Datum der letzten Aktualisierung wird oben auf der Seite vermerkt. Die fortgesetzte Nutzung nach Änderungen gilt als Annahme.</p>",
          },
          {
            id: "contact-information",
            title: "18. Контактная информация",
            heading: "Контактная информация",
            html: '<p>Bei Fragen oder rechtlichen Mitteilungen kontaktieren Sie uns über:</p><ul><li><strong>Support-E-Mail:</strong> <code>support@zyron.site</code></li><li><strong>Rechtsabteilung:</strong> <code>legal@zyron.site</code></li><li><strong>Offizieller Discord:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "Политика конфиденциальности",
        subtitle:
          "Узнайте, как FreeFireServer обрабатывает, защищает и хранит технические данные и идентификаторы игроков.",
        summaryTitle: "Краткий обзор конфиденциальности",
        summaryText:
          "FreeFireServer придерживается строгой минимизации данных. Мы собираем только необходимые технические идентификаторы для игры и безопасности. Мы не продаём данные и не собираем платёжную информацию.",
        sections: [
          {
            id: "introduction",
            title: "1. Введение и философия",
            heading: "Введение и философия",
            html: "<p>Diese Datenschutzerklärung beschreibt, wie <strong>FreeFireServer</strong> (betrieben als <strong>PROJECT KYZE</strong>, „wir“) personenbezogene und technische Daten bei der Nutzung unserer Portale, Schlüssel, Downloads und Server verarbeitet.</p><p>Unsere Architektur folgt dem <em>Privacy-by-Design</em>-Prinzip: Wir erfassen ausschließlich Daten, die für zuverlässige Serveremulation, Anti-Cheat-Integrität und DDoS-Abwehr zwingend erforderlich sind.</p>",
          },
          {
            id: "information-collected",
            title: "2. Собираемая информация",
            heading: "Собираемая информация",
            html: '<p>Wir erheben keine sensiblen Daten, Ausweise oder Finanzdaten. Die Datenverarbeitung gliedert sich in:</p><h3>A. Freiwillig bereitgestellte Informationen</h3><ul><li><strong>Kontodaten:</strong> Gewählter Benutzername, In-Game-Nick und kryptografisch gesalzenes Passworthash. Wir speichern niemals Klartextpasswörter.</li><li><strong>Discord OAuth-Daten:</strong> Discord-ID, Benutzername/Avatar und E-Mail ausschließlich zur Kontokopplung.</li><li><strong>Support-Kommunikation:</strong> Verlauf von Supportanfragen via Discord oder E-Mail.</li></ul><h3>B. Technische & Infrastruktur-Daten</h3><ul><li><strong>Netzwerkkennungen:</strong> IP-Adresse, Ports, Verbindungszeitstempel und Latenz/Ping bei Socket-Handshakes.</li><li><strong>Client-Metadaten:</strong> Client-Version (z. B. <code>1.70.x</code>), Paket-Token und Gerätearchitektur.</li><li><strong>Sicherheitsprotokolle:</strong> Rate-Limiting-Zähler, HTTP-Signaturen und Fehlerdiagnosen.</li></ul><h3>C. Zugriffsschlüssel-Daten</h3><ul><li><strong>Schlüssel-Hashes:</strong> Temporäre alphanumerische Schlüssel-Hashes mit Aktivierungszeitstempel.</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Keine Finanz- oder Zahlungsinformationen erfasst</span></div><p>FreeFireServer verarbeitet keine Kreditkarten, Bankkonten oder Wallets und fordert niemals Finanzdaten an.</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. Методы сбора данных",
            heading: "Методы сбора данных",
            html: "<p>Die Erhebung erfolgt über direkte Eingaben in Formularen, Discord OAuth2-Autorisierung und automatische Netzwerkkommunikation zwischen Client und Server.</p>",
          },
          {
            id: "purpose-of-processing",
            title: "4. Цели обработки и основания",
            heading: "Цели обработки и основания",
            html: "<p>Verarbeitung erfolgt ausschließlich für: Bereitstellung von Gameplay & Matchmaking, Kontosicherheit, Anti-Cheat & Fair Play sowie Netzwerkstabilität & DDoS-Abwehr.</p>",
          },
          {
            id: "security-measures",
            title: "5. Безопасность и шифрование",
            heading: "Безопасность и шифрование",
            html: "<p>Wir nutzen TLS 1.2/1.3-Verschlüsselung, Bcrypt/Argon2-Passworthashes, HMAC-SHA256-signierte Token mit kurzer TTL und isolierte Datenbankschemata.</p>",
          },
          {
            id: "data-retention",
            title: "6. Хранение и удаление",
            heading: "Хранение и удаление",
            html: '<p>Daten werden wie folgt aufbewahrt:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Datentyp</th><th>Zweck</th><th>Speicherdauer</th><th>Löschmechanismus</th></tr></thead><tbody><tr><td><strong>Kontoprofil (UID, Name, Discord-ID)</strong></td><td>Authentifizierung</td><td>Dauer des aktiven Kontos</td><td>Löschung auf verifizierten Antrag</td></tr><tr><td><strong>Temporäre Tokens</strong></td><td>Kopplung & Schlüssel</td><td>10 bis 15 Minuten</td><td>Automatische Redis TTL</td></tr><tr><td><strong>Zugriffsschlüssel-Hashes</strong></td><td>Zulassung</td><td>Gültigkeitsdauer (24 Std.)</td><td>Automatische Invalidierung</td></tr><tr><td><strong>Server- & Fehlerprotokolle</strong></td><td>DDoS & Debugging</td><td>14 bis 30 Tage</td><td>Routierende Protokolllöschung</td></tr><tr><td><strong>Rate-Limit IP-Hashes</strong></td><td>Abwehr von Floods</td><td>1 bis 24 Stunden</td><td>Cache-Bereinigung</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. Cookie и локальное хранилище",
            heading: "Cookie и локальное хранилище",
            html: '<p>Wir nutzen notwendige Cookies für Sitzungen, CSRF-Schutz und Theme-Einstellungen. Details finden Sie in unserer <a href="/legal/cookie-policy">Cookie-Richtlinie</a>.</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Cookie- & Datenschutzeinstellungen verwalten</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Präferenzen jederzeit anpassen oder widerrufen.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Datenschutzauswahl</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. Сторонние сервисы",
            heading: "Сторонние сервисы",
            html: "<p>Wir kooperieren mit Discord Inc. (OAuth 2.0) und Cloudflare Inc. (CDN, WAF, DDoS). Spielerdaten werden niemals an Werbetreibende verkauft.</p>",
          },
          {
            id: "international-transfers",
            title: "9. Международная передача",
            heading: "Международная передача",
            html: "<p>Zur Latenzminimierung werden Server weltweit betrieben. Alle Knoten unterliegen den einheitlichen Standards dieser Richtlinie.</p>",
          },
          {
            id: "children-privacy",
            title: "10. Конфиденциальность детей",
            heading: "Конфиденциальность детей",
            html: "<p>Wir erfassen wissentlich keine Daten von Kindern unter 13 Jahren und löschen derartige Konten unverzüglich bei Entdeckung.</p>",
          },
          {
            id: "user-rights",
            title: "11. Права пользователей",
            heading: "Права пользователей",
            html: "<p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Widerruf. Wenden Sie sich an <code>privacy@zyron.site</code>.</p>",
          },
          {
            id: "policy-changes",
            title: "12. Изменения политики",
            heading: "Изменения политики",
            html: "<p>Aktualisierungen werden auf dieser Seite mit neuem Datum veröffentlicht.</p>",
          },
          {
            id: "contact-privacy",
            title: "13. Контакт по конфиденциальности",
            heading: "Контакт по конфиденциальности",
            html: "<p>Datenschutzfragen richten Sie an: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
      cookies: {
        title: "Политика использования cookie и хранилища",
        subtitle:
          "Информация об использовании необходимых cookie и локального хранилища в FreeFireServer.",
        summaryTitle: "Кратко о файлах cookie",
        summaryText:
          "Мы используем только обязательные файлы cookie для аутентификации, безопасности и сохранения темы оформления.",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. Что такое cookie и хранилище?",
            heading: "Что такое cookie и хранилище?",
            html: "<p><strong>Cookies</strong> und Web-Storage (<code>localStorage</code>, <code>sessionStorage</code>) speichern Einstellungen und sichern Benutzersitzungen.</p>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. Как мы используем технологии хранилища",
            heading: "Как мы используем технологии хранилища",
            html: "<p>Verwendung für: Sitzungsauthentifizierung, CSRF-Schutz, Theme-Präferenzen (Hell/Dunkel) und Cookie-Zustimmungsstatus.</p>",
          },
          {
            id: "cookie-inventory",
            title: "3. Список активных cookie",
            heading: "Список активных cookie",
            html: '<p>Aktive Einträge:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Schlüssel</th><th>Typ</th><th>Anbieter</th><th>Zweck</th><th>Dauer</th><th>Kategorie</th></tr></thead><tbody><tr><td><code>kyze_session</code></td><td>Cookie/Storage</td><td>FreeFireServer</td><td>JWT-Sitzungstoken</td><td>30 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>Storage/Cookie</td><td>FreeFireServer</td><td>Zustimmungspräferenzen</td><td>180 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer</td><td>Theme & Soundeinstellungen</td><td>Dauerhaft</td><td><span class="section-num" style="font-size: 11px;">Funktional</span></td></tr><tr><td><code>pair_id</code></td><td>SessionStorage</td><td>FreeFireServer</td><td>Discord OAuth-Kopplung</td><td>Sitzung</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>__cf_bm</code></td><td>HTTP Cookie</td><td>Cloudflare</td><td>Bot-Schutz & WAF</td><td>30 Min – 1 Jahr</td><td><span class="section-num" style="font-size: 11px;">Sicherheit</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. Категории cookie",
            heading: "Категории cookie",
            html: '<h3>A. Notwendige Cookies</h3><p>Unverzichtbar für Sitzung und Schutz.</p><h3>B. Funktionale Cookies</h3><p>Speichern Präferenzen wie Dark Mode.</p><h3>C. Analyse-Cookies</h3><p>Anonymisierte Leistungsdaten (standardmäßig deaktiviert).</p><h3>D. Werbe-Cookies</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Null kommerzielle Werbetracker</span></div><p>Wir verwenden keine Werbepixel oder Marketing-Cookies.</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. Управление настройками",
            heading: "Управление настройками",
            html: '<p>Präferenzen können jederzeit angepasst werden:</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Interaktives Cookie-Einstellungsfenster</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Optionale Kategorien umschalten.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Cookie-Einstellungen öffnen</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. Управление через браузер",
            heading: "Управление через браузер",
            html: "<p>Cookies können in den Einstellungen von Chrome, Firefox, Safari oder Edge gelöscht oder blockiert werden.</p>",
          },
          {
            id: "third-party-cookies",
            title: "7. Технологии третьих сторон",
            heading: "Технологии третьих сторон",
            html: "<p>Cloudflare (Sicherheitscookies) und Discord (Authentifizierung).</p>",
          },
          {
            id: "retention-duration",
            title: "8. Срок хранения и истечение",
            heading: "Срок хранения и истечение",
            html: "<p>Sitzungscookies enden beim Schließen des Browsers, Präferenzen bleiben bis zu 180 Tage erhalten.</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. Изменения политики",
            heading: "Изменения политики",
            html: "<p>Änderungen werden mit aktualisiertem Datum hier veröffentlicht.</p>",
          },
          {
            id: "contact-us",
            title: "10. Контакт",
            heading: "Контакт",
            html: "<p>Fragen zu Cookies: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
    },
    it: {
      terms: {
        title: "Termini di servizio",
        subtitle:
          "Termini ufficiali che regolano gli account dei giocatori, il software client, gli standard di fair play e l'uso del server su FreeFireServer.",
        summaryTitle: "Riepilogo in parole semplici",
        summaryText:
          "FreeFireServer (KYZE) è un emulatore di server privato gratuito e non commerciale per ricerca, test di rete e gioco di comunità. Utilizzando i nostri portali, accetti le regole del fair play e riconosci che questo progetto è indipendente da Garena.",
        sections: [
          {
            id: "introduction",
            title: "1. Introduzione e panoramica",
            heading: "Introduzione e panoramica",
            html: "<p>Willkommen bei <strong>FreeFireServer</strong> (betrieben unter der Marke <strong>PROJECT KYZE</strong>, hierin als „FreeFireServer“, „KYZE“, „wir“, „uns“ oder „unser“ bezeichnet). Diese Nutzungsbedingungen („Bedingungen“) stellen eine rechtsverbindliche Vereinbarung zwischen Ihnen („Benutzer“, „Spieler“ oder „Sie“) und den Betreibern von FreeFireServer dar.</p><p>Diese Bedingungen regeln Ihren Zugriff auf und die Nutzung aller Websites, Authentifizierungsendpunkte, Zugriffsschlüssel-Generatoren, Client-Download-Repositories, Discord-Bot-Integrationen und Echtzeit-Spielserver-Infrastrukturen im Zusammenhang mit FreeFireServer (zusammenfassend „Dienst“).</p><p>Bitte lesen Sie diese Bedingungen sorgfältig durch, bevor Sie auf Komponenten des Dienstes zugreifen. Wenn Sie einer Bestimmung nicht zustimmen, müssen Sie den Zugriff sofort einstellen und die Client-Software deinstallieren.</p>",
          },
          {
            id: "acceptance",
            title: "2. Accettazione dei termini",
            heading: "Accettazione dei termini",
            html: '<p>Durch die Erstellung eines Kontos, die Authentifizierung über Discord OAuth2, das Generieren von Zugriffsschlüsseln, das Herunterladen von APK-Dateien oder die Verbindung Ihres Spielclients mit unseren TCP/UDP-Serveradressen erklären Sie sich mit diesen Bedingungen sowie unserer <a href="/legal/privacy-policy">Datenschutzerklärung</a> und <a href="/legal/cookie-policy">Cookie-Richtlinie</a> einverstanden.</p><p>Die fortgesetzte Nutzung des Dienstes nach der Veröffentlichung von Änderungen gilt als uneingeschränkte Annahme der geänderten Bedingungen.</p>',
          },
          {
            id: "eligibility",
            title: "3. Requisiti e politica sull'età",
            heading: "Requisiti e politica sull'età",
            html: "<p>Sie müssen mindestens 13 Jahre alt sein (oder das in Ihrem Wohnsitzland für digitale Onlinedienste erforderliche Mindestalter erreicht haben), um den Dienst zu nutzen. Minderjährige benötigen die Zustimmung eines Erziehungsberechtigten.</p><p>Der Dienst ist nicht für Kinder unter 13 Jahren bestimmt, und wir erfassen wissentlich keine Daten von Personen unter diesem Alter.</p>",
          },
          {
            id: "service-description",
            title: "4. Descrizione del servizio",
            heading: "Descrizione del servizio",
            html: '<p>FreeFireServer bietet eine unabhängige Multiplayer-Spielserver-Umgebung und Protokollübersetzungsschicht für Bildungsforschung, Latenztests und benutzerdefinierte Spiele. Zu den Funktionen gehören:</p><ul><li><strong>Kontoauthentifizierung & Kopplung:</strong> Webbasierte Registrierung, Überprüfung von Anmeldedaten und Discord OAuth-Kopplung.</li><li><strong>Zugriffsschlüssel-Lebenszyklus:</strong> Routenüberprüfung und kurzlebige Schlüsselgenerierung für die Serversitzungszulassung.</li><li><strong>Matchmaking & Echtzeit-Gameplay:</strong> Protobuf-basiertes Match-Routing, Lobby-Verwaltung, Raumerstellung und TCP/UDP-Gameplay-Übertragung.</li><li><strong>Client-Verteilung:</strong> Kuratierte APK/XAPK-Download-Pakete, die für private Serververbindungen vorkonfiguriert sind.</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>Nicht-kommerzielle Richtlinie: Keine In-Game-Käufe oder Abonnements</span></div><p>FreeFireServer arbeitet ausschließlich auf nicht-kommerzieller Free-to-Play-Basis. Wir verkaufen keine In-Game-Währung, Diamanten, Abonnements oder Pay-to-Win-Vorteile für echtes Geld. Jede Website oder Person, die behauptet, kostenpflichtige Gegenstände im Namen von FreeFireServer zu verkaufen, ist betrügerisch.</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. Account e sicurezza",
            heading: "Account e sicurezza",
            html: "<p>Für bestimmte Funktionen ist die Registrierung mit Benutzername und Passwort oder Discord-Authentifizierung erforderlich.</p><ul><li><strong>Vertraulichkeit der Anmeldedaten:</strong> Sie sind allein verantwortlich für die Geheimhaltung Ihrer Anmeldedaten und Sitzungsschlüssel. Das Teilen von Konten ist untersagt.</li><li><strong>Kontoaktivität:</strong> Sie tragen die volle Verantwortung für alle Aktionen, Spiele und Chats unter Ihrem Konto.</li><li><strong>Multi-Account & Bot-Richtlinie:</strong> Automatisierte Registrierung, Credential-Stuffing und Bots sind strengstens verboten und führen zu IP-Banns.</li><li><strong>Kompromittierte Konten:</strong> Benachrichtigen Sie unser Team sofort via Discord bei Verdacht auf unbefugten Zugriff.</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. Chiavi di accesso e verifica",
            heading: "Chiavi di accesso e verifica",
            html: "<p>Der Zugang zu bestimmten Spielserverräumen erfordert einen aktiven <strong>Zugriffsschlüssel</strong> aus unserem Schlüsselportal.</p><ul><li>Schlüssel sind kryptografisch gehasht, nicht übertragbar und nur für die angegebene Dauer/Sitzungsanzahl gültig.</li><li>Das Umgehen, Spoofen, Scrapen oder Reverse-Engineering des Verifizierungsmechanismus verstößt gegen diese Bedingungen.</li><li>Wir behalten uns das Recht vor, Schlüssel nach eigenem Ermessen zu widerrufen oder zu erneuern.</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. Download del client e software",
            heading: "Download del client e software",
            html: "<p>Wir stellen vorkonfigurierte Client-Pakete (APK/XAPK) für die Serverkommunikation bereit.</p><ul><li>Client-Pakete dienen ausschließlich der Kompatibilität mit FreeFireServer und dem persönlichen, nicht-kommerziellen Spiel.</li><li>Installieren Sie Client-Dateien nur von unseren offiziellen Portalen (z. B. <code>download.zyron.site</code>).</li><li>Die Ausführung modifizierter Pakete auf Ihrem Gerät/Emulator erfolgt auf eigenes Risiko.</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. Fair play e codice di condotta",
            heading: "Fair play e codice di condotta",
            html: "<p>FreeFireServer setzt sich für eine faire, respektvolle und wettbewerbsorientierte Umgebung ein. Sie verpflichten sich zu Folgendem:</p><ul><li>Behandeln Sie alle Spieler und Moderatoren mit Höflichkeit und Respekt.</li><li>Unterlassen Sie Hassrede, Belästigung, Diskriminierung, Mobbing oder toxisches Verhalten.</li><li>Wahren Sie Fair-Play-Standards bei allen Spielen und Turnieren.</li><li>Melden Sie gefundene Bugs oder Exploits umgehend dem Entwicklerteam.</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. Attività vietate",
            heading: "Attività vietate",
            html: "<p>Folgende Aktivitäten führen zum sofortigen permanenten Bann Ihres Kontos und Ihrer IP-Adresse:</p><ul><li><strong>Cheaten & Memory-Injection:</strong> Aimbots, Wallhacks, Speedhacks, Auto-Headshots, Memory-Tools (z. B. GameGuardian, modifizierte libil2cpp) oder Skripte.</li><li><strong>Infrastrukturangriffe:</strong> DoS/DDoS-Angriffe, Flooding oder Port-Exhaustion gegen Serverports (19132, 19133, 19134, 8084 oder Web-APIs).</li><li><strong>Protokollmissbrauch:</strong> Gefälschte Protobuf-Pakete, ID-Spoofing, Score-Manipulation oder Socket-Exploits.</li><li><strong>Identitätstäuschung:</strong> Vortäuschen, ein FreeFireServer- oder Garena-Mitarbeiter zu sein.</li><li><strong>Kommerzielle Ausbeutung:</strong> Verkauf, Vermietung oder Monetarisierung von Schlüsseln, Konten oder Tools.</li><li><strong>Verbreitung von Schadsoftware:</strong> Verteilen infizierter Builds mit Trojanern, Keyloggern oder Ransomware.</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. Proprietà intellettuale",
            heading: "Proprietà intellettuale",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>Offizieller Markenhinweis & Rechte Dritter</span></div><p><strong>FreeFireServer (PROJECT KYZE) ist ein unabhängiges, nicht-kommerzielles Forschungsprojekt.</strong> Es steht in KEINER Verbindung zu <strong>Garena International I Private Limited</strong>, <strong>Sea Limited</strong> oder deren Tochtergesellschaften.</p></div><p>„Free Fire“, „Garena“ sowie zugehörige Logos, Charaktermodelle, Audios und Animationen sind eingetragene Marken und urheberrechtlich geschütztes Eigentum von Garena International.</p><p>Alle von der FreeFireServer-Community erstellten Backend-Serverlogiken, Protokollübersetzungen und Webportale bleiben geistiges Eigentum der Projekt-Mitwirkenden und werden unter Open-Community-Prinzipien bereitgestellt.</p>',
          },
          {
            id: "service-availability",
            title: "11. Disponibilità e manutenzione",
            heading: "Disponibilità e manutenzione",
            html: "<p>FreeFireServer wird auf experimenteller Community-Basis bereitgestellt. Wir garantieren keine ununterbrochene oder fehlerfreie Verfügbarkeit.</p><p>Wir behalten uns das Recht vor, Funktionen, Serverknoten oder den gesamten Dienst jederzeit mit oder ohne Vorankündigung für Wartungsarbeiten, Updates oder Sicherheitsmaßnahmen zu ändern, zu pausieren oder einzustellen.</p>",
          },
          {
            id: "suspension-termination",
            title: "12. Sospensione e risoluzione",
            heading: "Sospensione e risoluzione",
            html: "<p>Wir behalten uns das Recht vor, Konten zu sperren, UIDs zu bannen, Schlüssel zu invalidieren und IPs zu blockieren, wenn:</p><ul><li>Sie gegen diese Bedingungen oder Richtlinien verstoßen.</li><li>Ihr Netzwerkverkehr Serverinstabilitäten oder Störungen verursacht.</li><li>Sie Sicherheitslücken ausnutzen oder Anti-Cheat-Systeme umgehen.</li><li>Gesetzliche Anforderungen dies verlangen.</li></ul><p>Sie können die Vereinbarung jederzeit beenden, indem Sie die Nutzung einstellen und die Löschung Ihres Kontos anfordern.</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. Esclusione di garanzie",
            heading: "Esclusione di garanzie",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, WIRD DER DIENST EINSCHLIESSLICH ALLER SOFTWARE, SCHLÜSSEL UND SERVER STRIKT <strong>„WIE BESEHEN“ (AS IS)</strong> UND <strong>„WIE VERFÜGBAR“ (AS AVAILABLE)</strong> OHNE JEGLICHE AUSDRÜCKLICHE ODER STILLSCHWEIGENDE GEWÄHRLEISTUNG BEREITGESTELLT.</p><p>WIR LEHNEN AUSDRÜCKLICH ALLE GEWÄHRLEISTUNGEN BEZÜGLICH MARKTGÄNGIGKEIT, EIGNUNG FÜR EINEN BESTIMMTEN ZWECK, SICHERHEIT UND RECHTSMÄNGELFREIHEIT AB.</p>",
          },
          {
            id: "limitation-liability",
            title: "14. Limitazione di responsabilità",
            heading: "Limitazione di responsabilità",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, HAFTEN DIE BETREIBER, ENTWICKLER UND MODERATOREN VON FREEFIRESERVER IN KEINEM FALL FÜR INDIREKTE, ZUFÄLLIGE, FOLGE- ODER STRAFSCHÄDEN (EINSCHLIESSLICH FORTSCHRITTSVERLUST, GERÄTESTÖRUNGEN ODER DATENVERLUST).</p><p>DA DER DIENST 100% KOSTENLOS BEREITGESTELLT WIRD, ÜBERSTEIGT UNSERE GESAMTE HAFTUNG IN KEINEM FALL NULL US-DOLLAR ($0.00 USD).</p>",
          },
          {
            id: "indemnification",
            title: "15. Manleva",
            heading: "Manleva",
            html: "<p>Sie erklären sich damit einverstanden, FreeFireServer, seine Entwickler und Freiwilligen von allen Ansprüchen, Schäden und Kosten (einschließlich Anwaltskosten) freizustellen, die sich aus Ihrer Nutzung, Ihrem Verstoß gegen diese Bedingungen oder rechtswidrigen Handlungen ergeben.</p>",
          },
          {
            id: "governing-law",
            title: "16. Legge applicabile e controversie",
            heading: "Legge applicabile e controversie",
            html: "<p>Diese Bedingungen unterliegen den allgemeinen Grundsätzen des internationalen Vertragsrechts und Open-Source-Gemeinschaftsnormen.</p><p>Im Streitfall stimmen Sie zu, zunächst eine einvernehmliche Lösung über unseren Discord oder per E-Mail anzustreben.</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. Modifiche ai termini",
            heading: "Modifiche ai termini",
            html: "<p>Wir behalten uns das Recht vor, diese Bedingungen zu aktualisieren. Das Datum der letzten Aktualisierung wird oben auf der Seite vermerkt. Die fortgesetzte Nutzung nach Änderungen gilt als Annahme.</p>",
          },
          {
            id: "contact-information",
            title: "18. Informazioni di contatto",
            heading: "Informazioni di contatto",
            html: '<p>Bei Fragen oder rechtlichen Mitteilungen kontaktieren Sie uns über:</p><ul><li><strong>Support-E-Mail:</strong> <code>support@zyron.site</code></li><li><strong>Rechtsabteilung:</strong> <code>legal@zyron.site</code></li><li><strong>Offizieller Discord:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "Informativa sulla privacy",
        subtitle:
          "Scopri come FreeFireServer elabora, protegge e conserva i dati tecnici e le credenziali dei giocatori.",
        summaryTitle: "Riepilogo della privacy",
        summaryText:
          "FreeFireServer adotta una rigorosa minimizzazione dei dati. Raccogliamo solo gli identificatori tecnici necessari per il gioco e la sicurezza. Non vendiamo dati né raccogliamo informazioni di pagamento.",
        sections: [
          {
            id: "introduction",
            title: "1. Introduzione e filosofia",
            heading: "Introduzione e filosofia",
            html: "<p>Diese Datenschutzerklärung beschreibt, wie <strong>FreeFireServer</strong> (betrieben als <strong>PROJECT KYZE</strong>, „wir“) personenbezogene und technische Daten bei der Nutzung unserer Portale, Schlüssel, Downloads und Server verarbeitet.</p><p>Unsere Architektur folgt dem <em>Privacy-by-Design</em>-Prinzip: Wir erfassen ausschließlich Daten, die für zuverlässige Serveremulation, Anti-Cheat-Integrität und DDoS-Abwehr zwingend erforderlich sind.</p>",
          },
          {
            id: "information-collected",
            title: "2. Informazioni raccolte",
            heading: "Informazioni raccolte",
            html: '<p>Wir erheben keine sensiblen Daten, Ausweise oder Finanzdaten. Die Datenverarbeitung gliedert sich in:</p><h3>A. Freiwillig bereitgestellte Informationen</h3><ul><li><strong>Kontodaten:</strong> Gewählter Benutzername, In-Game-Nick und kryptografisch gesalzenes Passworthash. Wir speichern niemals Klartextpasswörter.</li><li><strong>Discord OAuth-Daten:</strong> Discord-ID, Benutzername/Avatar und E-Mail ausschließlich zur Kontokopplung.</li><li><strong>Support-Kommunikation:</strong> Verlauf von Supportanfragen via Discord oder E-Mail.</li></ul><h3>B. Technische & Infrastruktur-Daten</h3><ul><li><strong>Netzwerkkennungen:</strong> IP-Adresse, Ports, Verbindungszeitstempel und Latenz/Ping bei Socket-Handshakes.</li><li><strong>Client-Metadaten:</strong> Client-Version (z. B. <code>1.70.x</code>), Paket-Token und Gerätearchitektur.</li><li><strong>Sicherheitsprotokolle:</strong> Rate-Limiting-Zähler, HTTP-Signaturen und Fehlerdiagnosen.</li></ul><h3>C. Zugriffsschlüssel-Daten</h3><ul><li><strong>Schlüssel-Hashes:</strong> Temporäre alphanumerische Schlüssel-Hashes mit Aktivierungszeitstempel.</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Keine Finanz- oder Zahlungsinformationen erfasst</span></div><p>FreeFireServer verarbeitet keine Kreditkarten, Bankkonten oder Wallets und fordert niemals Finanzdaten an.</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. Metodi di raccolta",
            heading: "Metodi di raccolta",
            html: "<p>Die Erhebung erfolgt über direkte Eingaben in Formularen, Discord OAuth2-Autorisierung und automatische Netzwerkkommunikation zwischen Client und Server.</p>",
          },
          {
            id: "purpose-of-processing",
            title: "4. Finalità e basi giuridiche",
            heading: "Finalità e basi giuridiche",
            html: "<p>Verarbeitung erfolgt ausschließlich für: Bereitstellung von Gameplay & Matchmaking, Kontosicherheit, Anti-Cheat & Fair Play sowie Netzwerkstabilität & DDoS-Abwehr.</p>",
          },
          {
            id: "security-measures",
            title: "5. Sicurezza e crittografia",
            heading: "Sicurezza e crittografia",
            html: "<p>Wir nutzen TLS 1.2/1.3-Verschlüsselung, Bcrypt/Argon2-Passworthashes, HMAC-SHA256-signierte Token mit kurzer TTL und isolierte Datenbankschemata.</p>",
          },
          {
            id: "data-retention",
            title: "6. Conservazione ed eliminazione",
            heading: "Conservazione ed eliminazione",
            html: '<p>Daten werden wie folgt aufbewahrt:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Datentyp</th><th>Zweck</th><th>Speicherdauer</th><th>Löschmechanismus</th></tr></thead><tbody><tr><td><strong>Kontoprofil (UID, Name, Discord-ID)</strong></td><td>Authentifizierung</td><td>Dauer des aktiven Kontos</td><td>Löschung auf verifizierten Antrag</td></tr><tr><td><strong>Temporäre Tokens</strong></td><td>Kopplung & Schlüssel</td><td>10 bis 15 Minuten</td><td>Automatische Redis TTL</td></tr><tr><td><strong>Zugriffsschlüssel-Hashes</strong></td><td>Zulassung</td><td>Gültigkeitsdauer (24 Std.)</td><td>Automatische Invalidierung</td></tr><tr><td><strong>Server- & Fehlerprotokolle</strong></td><td>DDoS & Debugging</td><td>14 bis 30 Tage</td><td>Routierende Protokolllöschung</td></tr><tr><td><strong>Rate-Limit IP-Hashes</strong></td><td>Abwehr von Floods</td><td>1 bis 24 Stunden</td><td>Cache-Bereinigung</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. Cookie e archiviazione locale",
            heading: "Cookie e archiviazione locale",
            html: '<p>Wir nutzen notwendige Cookies für Sitzungen, CSRF-Schutz und Theme-Einstellungen. Details finden Sie in unserer <a href="/legal/cookie-policy">Cookie-Richtlinie</a>.</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Cookie- & Datenschutzeinstellungen verwalten</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Präferenzen jederzeit anpassen oder widerrufen.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Datenschutzauswahl</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. Servizi di terze parti",
            heading: "Servizi di terze parti",
            html: "<p>Wir kooperieren mit Discord Inc. (OAuth 2.0) und Cloudflare Inc. (CDN, WAF, DDoS). Spielerdaten werden niemals an Werbetreibende verkauft.</p>",
          },
          {
            id: "international-transfers",
            title: "9. Trasferimenti internazionali",
            heading: "Trasferimenti internazionali",
            html: "<p>Zur Latenzminimierung werden Server weltweit betrieben. Alle Knoten unterliegen den einheitlichen Standards dieser Richtlinie.</p>",
          },
          {
            id: "children-privacy",
            title: "10. Privacy dei minori",
            heading: "Privacy dei minori",
            html: "<p>Wir erfassen wissentlich keine Daten von Kindern unter 13 Jahren und löschen derartige Konten unverzüglich bei Entdeckung.</p>",
          },
          {
            id: "user-rights",
            title: "11. Diritti degli utenti",
            heading: "Diritti degli utenti",
            html: "<p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Widerruf. Wenden Sie sich an <code>privacy@zyron.site</code>.</p>",
          },
          {
            id: "policy-changes",
            title: "12. Modifiche all'informativa",
            heading: "Modifiche all'informativa",
            html: "<p>Aktualisierungen werden auf dieser Seite mit neuem Datum veröffentlicht.</p>",
          },
          {
            id: "contact-privacy",
            title: "13. Contatto privacy",
            heading: "Contatto privacy",
            html: "<p>Datenschutzfragen richten Sie an: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
      cookies: {
        title: "Cookie policy e politica di archiviazione",
        subtitle:
          "Informazioni su come FreeFireServer utilizza cookie necessari e memoria locale.",
        summaryTitle: "Pratiche sui cookie in breve",
        summaryText:
          "Utilizziamo solo cookie essenziali per autenticazione, sicurezza e salvataggio delle preferenze grafiche.",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. Cosa sono i cookie e l'archiviazione?",
            heading: "Cosa sono i cookie e l'archiviazione?",
            html: "<p><strong>Cookies</strong> und Web-Storage (<code>localStorage</code>, <code>sessionStorage</code>) speichern Einstellungen und sichern Benutzersitzungen.</p>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. Come utilizziamo le tecnologie",
            heading: "Come utilizziamo le tecnologie",
            html: "<p>Verwendung für: Sitzungsauthentifizierung, CSRF-Schutz, Theme-Präferenzen (Hell/Dunkel) und Cookie-Zustimmungsstatus.</p>",
          },
          {
            id: "cookie-inventory",
            title: "3. Elenco cookie attivi",
            heading: "Elenco cookie attivi",
            html: '<p>Aktive Einträge:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Schlüssel</th><th>Typ</th><th>Anbieter</th><th>Zweck</th><th>Dauer</th><th>Kategorie</th></tr></thead><tbody><tr><td><code>kyze_session</code></td><td>Cookie/Storage</td><td>FreeFireServer</td><td>JWT-Sitzungstoken</td><td>30 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>Storage/Cookie</td><td>FreeFireServer</td><td>Zustimmungspräferenzen</td><td>180 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer</td><td>Theme & Soundeinstellungen</td><td>Dauerhaft</td><td><span class="section-num" style="font-size: 11px;">Funktional</span></td></tr><tr><td><code>pair_id</code></td><td>SessionStorage</td><td>FreeFireServer</td><td>Discord OAuth-Kopplung</td><td>Sitzung</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>__cf_bm</code></td><td>HTTP Cookie</td><td>Cloudflare</td><td>Bot-Schutz & WAF</td><td>30 Min – 1 Jahr</td><td><span class="section-num" style="font-size: 11px;">Sicherheit</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. Categorie di cookie",
            heading: "Categorie di cookie",
            html: '<h3>A. Notwendige Cookies</h3><p>Unverzichtbar für Sitzung und Schutz.</p><h3>B. Funktionale Cookies</h3><p>Speichern Präferenzen wie Dark Mode.</p><h3>C. Analyse-Cookies</h3><p>Anonymisierte Leistungsdaten (standardmäßig deaktiviert).</p><h3>D. Werbe-Cookies</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Null kommerzielle Werbetracker</span></div><p>Wir verwenden keine Werbepixel oder Marketing-Cookies.</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. Gestione delle preferenze",
            heading: "Gestione delle preferenze",
            html: '<p>Präferenzen können jederzeit angepasst werden:</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Interaktives Cookie-Einstellungsfenster</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Optionale Kategorien umschalten.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Cookie-Einstellungen öffnen</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. Controlli del browser",
            heading: "Controlli del browser",
            html: "<p>Cookies können in den Einstellungen von Chrome, Firefox, Safari oder Edge gelöscht oder blockiert werden.</p>",
          },
          {
            id: "third-party-cookies",
            title: "7. Tecnologie di terze parti",
            heading: "Tecnologie di terze parti",
            html: "<p>Cloudflare (Sicherheitscookies) und Discord (Authentifizierung).</p>",
          },
          {
            id: "retention-duration",
            title: "8. Durata di conservazione",
            heading: "Durata di conservazione",
            html: "<p>Sitzungscookies enden beim Schließen des Browsers, Präferenzen bleiben bis zu 180 Tage erhalten.</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. Modifiche all'informativa",
            heading: "Modifiche all'informativa",
            html: "<p>Änderungen werden mit aktualisiertem Datum hier veröffentlicht.</p>",
          },
          {
            id: "contact-us",
            title: "10. Contatto",
            heading: "Contatto",
            html: "<p>Fragen zu Cookies: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
    },
    tr: {
      terms: {
        title: "Hizmet Koşulları",
        subtitle:
          "FreeFireServer genelinde oyuncu hesaplarını, istemci yazılımını, adil oyun standartlarını ve sunucu kullanımını düzenleyen resmi koşullar.",
        summaryTitle: "Sade Bir Dille Özet",
        summaryText:
          "FreeFireServer (KYZE), araştırma, ağ testleri ve topluluk oyunu için oluşturulmuş ücretsiz, ticari olmayan bir özel sunucu öykünücüsüdür. Hizmetlerimizi kullanarak adil oyun kurallarına uymayı kabul eder ve projenin Garena'dan bağımsız olduğunu onaylarsınız.",
        sections: [
          {
            id: "introduction",
            title: "1. Giriş ve Genel Bakış",
            heading: "Giriş ve Genel Bakış",
            html: "<p>Willkommen bei <strong>FreeFireServer</strong> (betrieben unter der Marke <strong>PROJECT KYZE</strong>, hierin als „FreeFireServer“, „KYZE“, „wir“, „uns“ oder „unser“ bezeichnet). Diese Nutzungsbedingungen („Bedingungen“) stellen eine rechtsverbindliche Vereinbarung zwischen Ihnen („Benutzer“, „Spieler“ oder „Sie“) und den Betreibern von FreeFireServer dar.</p><p>Diese Bedingungen regeln Ihren Zugriff auf und die Nutzung aller Websites, Authentifizierungsendpunkte, Zugriffsschlüssel-Generatoren, Client-Download-Repositories, Discord-Bot-Integrationen und Echtzeit-Spielserver-Infrastrukturen im Zusammenhang mit FreeFireServer (zusammenfassend „Dienst“).</p><p>Bitte lesen Sie diese Bedingungen sorgfältig durch, bevor Sie auf Komponenten des Dienstes zugreifen. Wenn Sie einer Bestimmung nicht zustimmen, müssen Sie den Zugriff sofort einstellen und die Client-Software deinstallieren.</p>",
          },
          {
            id: "acceptance",
            title: "2. Koşulların Kabulu",
            heading: "Koşulların Kabulu",
            html: '<p>Durch die Erstellung eines Kontos, die Authentifizierung über Discord OAuth2, das Generieren von Zugriffsschlüsseln, das Herunterladen von APK-Dateien oder die Verbindung Ihres Spielclients mit unseren TCP/UDP-Serveradressen erklären Sie sich mit diesen Bedingungen sowie unserer <a href="/legal/privacy-policy">Datenschutzerklärung</a> und <a href="/legal/cookie-policy">Cookie-Richtlinie</a> einverstanden.</p><p>Die fortgesetzte Nutzung des Dienstes nach der Veröffentlichung von Änderungen gilt als uneingeschränkte Annahme der geänderten Bedingungen.</p>',
          },
          {
            id: "eligibility",
            title: "3. Uygunluk ve Yaş Politikası",
            heading: "Uygunluk ve Yaş Politikası",
            html: "<p>Sie müssen mindestens 13 Jahre alt sein (oder das in Ihrem Wohnsitzland für digitale Onlinedienste erforderliche Mindestalter erreicht haben), um den Dienst zu nutzen. Minderjährige benötigen die Zustimmung eines Erziehungsberechtigten.</p><p>Der Dienst ist nicht für Kinder unter 13 Jahren bestimmt, und wir erfassen wissentlich keine Daten von Personen unter diesem Alter.</p>",
          },
          {
            id: "service-description",
            title: "4. Hizmet Açıklaması",
            heading: "Hizmet Açıklaması",
            html: '<p>FreeFireServer bietet eine unabhängige Multiplayer-Spielserver-Umgebung und Protokollübersetzungsschicht für Bildungsforschung, Latenztests und benutzerdefinierte Spiele. Zu den Funktionen gehören:</p><ul><li><strong>Kontoauthentifizierung & Kopplung:</strong> Webbasierte Registrierung, Überprüfung von Anmeldedaten und Discord OAuth-Kopplung.</li><li><strong>Zugriffsschlüssel-Lebenszyklus:</strong> Routenüberprüfung und kurzlebige Schlüsselgenerierung für die Serversitzungszulassung.</li><li><strong>Matchmaking & Echtzeit-Gameplay:</strong> Protobuf-basiertes Match-Routing, Lobby-Verwaltung, Raumerstellung und TCP/UDP-Gameplay-Übertragung.</li><li><strong>Client-Verteilung:</strong> Kuratierte APK/XAPK-Download-Pakete, die für private Serververbindungen vorkonfiguriert sind.</li></ul><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg><span>Nicht-kommerzielle Richtlinie: Keine In-Game-Käufe oder Abonnements</span></div><p>FreeFireServer arbeitet ausschließlich auf nicht-kommerzieller Free-to-Play-Basis. Wir verkaufen keine In-Game-Währung, Diamanten, Abonnements oder Pay-to-Win-Vorteile für echtes Geld. Jede Website oder Person, die behauptet, kostenpflichtige Gegenstände im Namen von FreeFireServer zu verkaufen, ist betrügerisch.</p></div>',
          },
          {
            id: "accounts-security",
            title: "5. Hesaplar ve Güvenlik",
            heading: "Hesaplar ve Güvenlik",
            html: "<p>Für bestimmte Funktionen ist die Registrierung mit Benutzername und Passwort oder Discord-Authentifizierung erforderlich.</p><ul><li><strong>Vertraulichkeit der Anmeldedaten:</strong> Sie sind allein verantwortlich für die Geheimhaltung Ihrer Anmeldedaten und Sitzungsschlüssel. Das Teilen von Konten ist untersagt.</li><li><strong>Kontoaktivität:</strong> Sie tragen die volle Verantwortung für alle Aktionen, Spiele und Chats unter Ihrem Konto.</li><li><strong>Multi-Account & Bot-Richtlinie:</strong> Automatisierte Registrierung, Credential-Stuffing und Bots sind strengstens verboten und führen zu IP-Banns.</li><li><strong>Kompromittierte Konten:</strong> Benachrichtigen Sie unser Team sofort via Discord bei Verdacht auf unbefugten Zugriff.</li></ul>",
          },
          {
            id: "access-keys",
            title: "6. Erişim Anahtarları ve Doğrulama",
            heading: "Erişim Anahtarları ve Doğrulama",
            html: "<p>Der Zugang zu bestimmten Spielserverräumen erfordert einen aktiven <strong>Zugriffsschlüssel</strong> aus unserem Schlüsselportal.</p><ul><li>Schlüssel sind kryptografisch gehasht, nicht übertragbar und nur für die angegebene Dauer/Sitzungsanzahl gültig.</li><li>Das Umgehen, Spoofen, Scrapen oder Reverse-Engineering des Verifizierungsmechanismus verstößt gegen diese Bedingungen.</li><li>Wir behalten uns das Recht vor, Schlüssel nach eigenem Ermessen zu widerrufen oder zu erneuern.</li></ul>",
          },
          {
            id: "downloads-software",
            title: "7. İstemci İndirme ve Yazılım",
            heading: "İstemci İndirme ve Yazılım",
            html: "<p>Wir stellen vorkonfigurierte Client-Pakete (APK/XAPK) für die Serverkommunikation bereit.</p><ul><li>Client-Pakete dienen ausschließlich der Kompatibilität mit FreeFireServer und dem persönlichen, nicht-kommerziellen Spiel.</li><li>Installieren Sie Client-Dateien nur von unseren offiziellen Portalen (z. B. <code>download.zyron.site</code>).</li><li>Die Ausführung modifizierter Pakete auf Ihrem Gerät/Emulator erfolgt auf eigenes Risiko.</li></ul>",
          },
          {
            id: "fair-play",
            title: "8. Adil Oyun ve Davranış Kuralları",
            heading: "Adil Oyun ve Davranış Kuralları",
            html: "<p>FreeFireServer setzt sich für eine faire, respektvolle und wettbewerbsorientierte Umgebung ein. Sie verpflichten sich zu Folgendem:</p><ul><li>Behandeln Sie alle Spieler und Moderatoren mit Höflichkeit und Respekt.</li><li>Unterlassen Sie Hassrede, Belästigung, Diskriminierung, Mobbing oder toxisches Verhalten.</li><li>Wahren Sie Fair-Play-Standards bei allen Spielen und Turnieren.</li><li>Melden Sie gefundene Bugs oder Exploits umgehend dem Entwicklerteam.</li></ul>",
          },
          {
            id: "prohibited-activities",
            title: "9. Yasaklı Faaliyetler",
            heading: "Yasaklı Faaliyetler",
            html: "<p>Folgende Aktivitäten führen zum sofortigen permanenten Bann Ihres Kontos und Ihrer IP-Adresse:</p><ul><li><strong>Cheaten & Memory-Injection:</strong> Aimbots, Wallhacks, Speedhacks, Auto-Headshots, Memory-Tools (z. B. GameGuardian, modifizierte libil2cpp) oder Skripte.</li><li><strong>Infrastrukturangriffe:</strong> DoS/DDoS-Angriffe, Flooding oder Port-Exhaustion gegen Serverports (19132, 19133, 19134, 8084 oder Web-APIs).</li><li><strong>Protokollmissbrauch:</strong> Gefälschte Protobuf-Pakete, ID-Spoofing, Score-Manipulation oder Socket-Exploits.</li><li><strong>Identitätstäuschung:</strong> Vortäuschen, ein FreeFireServer- oder Garena-Mitarbeiter zu sein.</li><li><strong>Kommerzielle Ausbeutung:</strong> Verkauf, Vermietung oder Monetarisierung von Schlüsseln, Konten oder Tools.</li><li><strong>Verbreitung von Schadsoftware:</strong> Verteilen infizierter Builds mit Trojanern, Keyloggern oder Ransomware.</li></ul>",
          },
          {
            id: "intellectual-property",
            title: "10. Fikri Mülkiyet",
            heading: "Fikri Mülkiyet",
            html: '<div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>Offizieller Markenhinweis & Rechte Dritter</span></div><p><strong>FreeFireServer (PROJECT KYZE) ist ein unabhängiges, nicht-kommerzielles Forschungsprojekt.</strong> Es steht in KEINER Verbindung zu <strong>Garena International I Private Limited</strong>, <strong>Sea Limited</strong> oder deren Tochtergesellschaften.</p></div><p>„Free Fire“, „Garena“ sowie zugehörige Logos, Charaktermodelle, Audios und Animationen sind eingetragene Marken und urheberrechtlich geschütztes Eigentum von Garena International.</p><p>Alle von der FreeFireServer-Community erstellten Backend-Serverlogiken, Protokollübersetzungen und Webportale bleiben geistiges Eigentum der Projekt-Mitwirkenden und werden unter Open-Community-Prinzipien bereitgestellt.</p>',
          },
          {
            id: "service-availability",
            title: "11. Kullanılabilirlik ve Bakım",
            heading: "Kullanılabilirlik ve Bakım",
            html: "<p>FreeFireServer wird auf experimenteller Community-Basis bereitgestellt. Wir garantieren keine ununterbrochene oder fehlerfreie Verfügbarkeit.</p><p>Wir behalten uns das Recht vor, Funktionen, Serverknoten oder den gesamten Dienst jederzeit mit oder ohne Vorankündigung für Wartungsarbeiten, Updates oder Sicherheitsmaßnahmen zu ändern, zu pausieren oder einzustellen.</p>",
          },
          {
            id: "suspension-termination",
            title: "12. Askıya Alma ve Sonlandırma",
            heading: "Askıya Alma ve Sonlandırma",
            html: "<p>Wir behalten uns das Recht vor, Konten zu sperren, UIDs zu bannen, Schlüssel zu invalidieren und IPs zu blockieren, wenn:</p><ul><li>Sie gegen diese Bedingungen oder Richtlinien verstoßen.</li><li>Ihr Netzwerkverkehr Serverinstabilitäten oder Störungen verursacht.</li><li>Sie Sicherheitslücken ausnutzen oder Anti-Cheat-Systeme umgehen.</li><li>Gesetzliche Anforderungen dies verlangen.</li></ul><p>Sie können die Vereinbarung jederzeit beenden, indem Sie die Nutzung einstellen und die Löschung Ihres Kontos anfordern.</p>",
          },
          {
            id: "disclaimer-warranties",
            title: "13. Garanti Reddi",
            heading: "Garanti Reddi",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, WIRD DER DIENST EINSCHLIESSLICH ALLER SOFTWARE, SCHLÜSSEL UND SERVER STRIKT <strong>„WIE BESEHEN“ (AS IS)</strong> UND <strong>„WIE VERFÜGBAR“ (AS AVAILABLE)</strong> OHNE JEGLICHE AUSDRÜCKLICHE ODER STILLSCHWEIGENDE GEWÄHRLEISTUNG BEREITGESTELLT.</p><p>WIR LEHNEN AUSDRÜCKLICH ALLE GEWÄHRLEISTUNGEN BEZÜGLICH MARKTGÄNGIGKEIT, EIGNUNG FÜR EINEN BESTIMMTEN ZWECK, SICHERHEIT UND RECHTSMÄNGELFREIHEIT AB.</p>",
          },
          {
            id: "limitation-liability",
            title: "14. Sorumluluk Sınırlaması",
            heading: "Sorumluluk Sınırlaması",
            html: "<p>SOWEIT GESETZLICH ZULÄSSIG, HAFTEN DIE BETREIBER, ENTWICKLER UND MODERATOREN VON FREEFIRESERVER IN KEINEM FALL FÜR INDIREKTE, ZUFÄLLIGE, FOLGE- ODER STRAFSCHÄDEN (EINSCHLIESSLICH FORTSCHRITTSVERLUST, GERÄTESTÖRUNGEN ODER DATENVERLUST).</p><p>DA DER DIENST 100% KOSTENLOS BEREITGESTELLT WIRD, ÜBERSTEIGT UNSERE GESAMTE HAFTUNG IN KEINEM FALL NULL US-DOLLAR ($0.00 USD).</p>",
          },
          {
            id: "indemnification",
            title: "15. Tazminat",
            heading: "Tazminat",
            html: "<p>Sie erklären sich damit einverstanden, FreeFireServer, seine Entwickler und Freiwilligen von allen Ansprüchen, Schäden und Kosten (einschließlich Anwaltskosten) freizustellen, die sich aus Ihrer Nutzung, Ihrem Verstoß gegen diese Bedingungen oder rechtswidrigen Handlungen ergeben.</p>",
          },
          {
            id: "governing-law",
            title: "16. Geçerli Hukuk ve Uyuşmazlıklar",
            heading: "Geçerli Hukuk ve Uyuşmazlıklar",
            html: "<p>Diese Bedingungen unterliegen den allgemeinen Grundsätzen des internationalen Vertragsrechts und Open-Source-Gemeinschaftsnormen.</p><p>Im Streitfall stimmen Sie zu, zunächst eine einvernehmliche Lösung über unseren Discord oder per E-Mail anzustreben.</p>",
          },
          {
            id: "changes-to-terms",
            title: "17. Koşullardaki Değişiklikler",
            heading: "Koşullardaki Değişiklikler",
            html: "<p>Wir behalten uns das Recht vor, diese Bedingungen zu aktualisieren. Das Datum der letzten Aktualisierung wird oben auf der Seite vermerkt. Die fortgesetzte Nutzung nach Änderungen gilt als Annahme.</p>",
          },
          {
            id: "contact-information",
            title: "18. İletişim Bilgileri",
            heading: "İletişim Bilgileri",
            html: '<p>Bei Fragen oder rechtlichen Mitteilungen kontaktieren Sie uns über:</p><ul><li><strong>Support-E-Mail:</strong> <code>support@zyron.site</code></li><li><strong>Rechtsabteilung:</strong> <code>legal@zyron.site</code></li><li><strong>Offizieller Discord:</strong> <a href="https://discord.gg/kyzedevs" target="_blank" rel="noopener noreferrer">https://discord.gg/kyzedevs</a></li></ul>',
          },
        ],
      },
      privacy: {
        title: "Gizlilik Politikası",
        subtitle:
          "FreeFireServer'ın teknik verileri, oyuncu kimlik bilgilerini ve sunucu telemetrisini nasıl işlediğini ve koruduğunu öğrenin.",
        summaryTitle: "Gizlilik Özeti",
        summaryText:
          "FreeFireServer katı veri minimizasyonu uygular. Yalnızca oyun ve güvenlik için gerekli teknik tanımlayıcıları toplarız. Veri satmıyoruz ve ödeme bilgisi toplamıyoruz.",
        sections: [
          {
            id: "introduction",
            title: "1. Giriş ve Gizlilik Felsefesi",
            heading: "Giriş ve Gizlilik Felsefesi",
            html: "<p>Diese Datenschutzerklärung beschreibt, wie <strong>FreeFireServer</strong> (betrieben als <strong>PROJECT KYZE</strong>, „wir“) personenbezogene und technische Daten bei der Nutzung unserer Portale, Schlüssel, Downloads und Server verarbeitet.</p><p>Unsere Architektur folgt dem <em>Privacy-by-Design</em>-Prinzip: Wir erfassen ausschließlich Daten, die für zuverlässige Serveremulation, Anti-Cheat-Integrität und DDoS-Abwehr zwingend erforderlich sind.</p>",
          },
          {
            id: "information-collected",
            title: "2. Toplanan Bilgiler",
            heading: "Toplanan Bilgiler",
            html: '<p>Wir erheben keine sensiblen Daten, Ausweise oder Finanzdaten. Die Datenverarbeitung gliedert sich in:</p><h3>A. Freiwillig bereitgestellte Informationen</h3><ul><li><strong>Kontodaten:</strong> Gewählter Benutzername, In-Game-Nick und kryptografisch gesalzenes Passworthash. Wir speichern niemals Klartextpasswörter.</li><li><strong>Discord OAuth-Daten:</strong> Discord-ID, Benutzername/Avatar und E-Mail ausschließlich zur Kontokopplung.</li><li><strong>Support-Kommunikation:</strong> Verlauf von Supportanfragen via Discord oder E-Mail.</li></ul><h3>B. Technische & Infrastruktur-Daten</h3><ul><li><strong>Netzwerkkennungen:</strong> IP-Adresse, Ports, Verbindungszeitstempel und Latenz/Ping bei Socket-Handshakes.</li><li><strong>Client-Metadaten:</strong> Client-Version (z. B. <code>1.70.x</code>), Paket-Token und Gerätearchitektur.</li><li><strong>Sicherheitsprotokolle:</strong> Rate-Limiting-Zähler, HTTP-Signaturen und Fehlerdiagnosen.</li></ul><h3>C. Zugriffsschlüssel-Daten</h3><ul><li><strong>Schlüssel-Hashes:</strong> Temporäre alphanumerische Schlüssel-Hashes mit Aktivierungszeitstempel.</li></ul><div class="callout-box warning"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Keine Finanz- oder Zahlungsinformationen erfasst</span></div><p>FreeFireServer verarbeitet keine Kreditkarten, Bankkonten oder Wallets und fordert niemals Finanzdaten an.</p></div>',
          },
          {
            id: "collection-methods",
            title: "3. Veri Toplama Yöntemleri",
            heading: "Veri Toplama Yöntemleri",
            html: "<p>Die Erhebung erfolgt über direkte Eingaben in Formularen, Discord OAuth2-Autorisierung und automatische Netzwerkkommunikation zwischen Client und Server.</p>",
          },
          {
            id: "purpose-of-processing",
            title: "4. İşleme Amaçları ve Dayanaklar",
            heading: "İşleme Amaçları ve Dayanaklar",
            html: "<p>Verarbeitung erfolgt ausschließlich für: Bereitstellung von Gameplay & Matchmaking, Kontosicherheit, Anti-Cheat & Fair Play sowie Netzwerkstabilität & DDoS-Abwehr.</p>",
          },
          {
            id: "security-measures",
            title: "5. Güvenlik ve Şifreleme",
            heading: "Güvenlik ve Şifreleme",
            html: "<p>Wir nutzen TLS 1.2/1.3-Verschlüsselung, Bcrypt/Argon2-Passworthashes, HMAC-SHA256-signierte Token mit kurzer TTL und isolierte Datenbankschemata.</p>",
          },
          {
            id: "data-retention",
            title: "6. Veri Saklama ve Silme",
            heading: "Veri Saklama ve Silme",
            html: '<p>Daten werden wie folgt aufbewahrt:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Datentyp</th><th>Zweck</th><th>Speicherdauer</th><th>Löschmechanismus</th></tr></thead><tbody><tr><td><strong>Kontoprofil (UID, Name, Discord-ID)</strong></td><td>Authentifizierung</td><td>Dauer des aktiven Kontos</td><td>Löschung auf verifizierten Antrag</td></tr><tr><td><strong>Temporäre Tokens</strong></td><td>Kopplung & Schlüssel</td><td>10 bis 15 Minuten</td><td>Automatische Redis TTL</td></tr><tr><td><strong>Zugriffsschlüssel-Hashes</strong></td><td>Zulassung</td><td>Gültigkeitsdauer (24 Std.)</td><td>Automatische Invalidierung</td></tr><tr><td><strong>Server- & Fehlerprotokolle</strong></td><td>DDoS & Debugging</td><td>14 bis 30 Tage</td><td>Routierende Protokolllöschung</td></tr><tr><td><strong>Rate-Limit IP-Hashes</strong></td><td>Abwehr von Floods</td><td>1 bis 24 Stunden</td><td>Cache-Bereinigung</td></tr></tbody></table></div>',
          },
          {
            id: "cookies-storage",
            title: "7. Çerezler ve Yerel Depolama",
            heading: "Çerezler ve Yerel Depolama",
            html: '<p>Wir nutzen notwendige Cookies für Sitzungen, CSRF-Schutz und Theme-Einstellungen. Details finden Sie in unserer <a href="/legal/cookie-policy">Cookie-Richtlinie</a>.</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Cookie- & Datenschutzeinstellungen verwalten</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Präferenzen jederzeit anpassen oder widerrufen.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Datenschutzauswahl</span></button></div>',
          },
          {
            id: "third-party-services",
            title: "8. Üçüncü Taraf Hizmetler",
            heading: "Üçüncü Taraf Hizmetler",
            html: "<p>Wir kooperieren mit Discord Inc. (OAuth 2.0) und Cloudflare Inc. (CDN, WAF, DDoS). Spielerdaten werden niemals an Werbetreibende verkauft.</p>",
          },
          {
            id: "international-transfers",
            title: "9. Uluslararası Veri Aktarımları",
            heading: "Uluslararası Veri Aktarımları",
            html: "<p>Zur Latenzminimierung werden Server weltweit betrieben. Alle Knoten unterliegen den einheitlichen Standards dieser Richtlinie.</p>",
          },
          {
            id: "children-privacy",
            title: "10. Çocukların Gizliliği",
            heading: "Çocukların Gizliliği",
            html: "<p>Wir erfassen wissentlich keine Daten von Kindern unter 13 Jahren und löschen derartige Konten unverzüglich bei Entdeckung.</p>",
          },
          {
            id: "user-rights",
            title: "11. Kullanıcı Hakları",
            heading: "Kullanıcı Hakları",
            html: "<p>Sie haben das Recht auf Auskunft, Berichtigung, Löschung und Widerruf. Wenden Sie sich an <code>privacy@zyron.site</code>.</p>",
          },
          {
            id: "policy-changes",
            title: "12. Politika Değişiklikleri",
            heading: "Politika Değişiklikleri",
            html: "<p>Aktualisierungen werden auf dieser Seite mit neuem Datum veröffentlicht.</p>",
          },
          {
            id: "contact-privacy",
            title: "13. Gizlilik İletişimi",
            heading: "Gizlilik İletişimi",
            html: "<p>Datenschutzfragen richten Sie an: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
      cookies: {
        title: "Çerez ve Depolama Politikası",
        subtitle:
          "FreeFireServer'ın zorunlu çerezleri ve yerel depolamayı nasıl kullandığına ilişkin bilgiler.",
        summaryTitle: "Kısaca Çerez Uygulamaları",
        summaryText:
          "Yalnızca kimlik doğrulama, güvenlik ve tema tercihlerini kaydetmek için gerekli çerezleri kullanırız.",
        sections: [
          {
            id: "what-are-cookies",
            title: "1. Çerezler ve Depolama Nedir?",
            heading: "Çerezler ve Depolama Nedir?",
            html: "<p><strong>Cookies</strong> und Web-Storage (<code>localStorage</code>, <code>sessionStorage</code>) speichern Einstellungen und sichern Benutzersitzungen.</p>",
          },
          {
            id: "how-we-use-cookies",
            title: "2. Depolama Teknolojilerini Nasıl Kullanıyoruz",
            heading: "Depolama Teknolojilerini Nasıl Kullanıyoruz",
            html: "<p>Verwendung für: Sitzungsauthentifizierung, CSRF-Schutz, Theme-Präferenzen (Hell/Dunkel) und Cookie-Zustimmungsstatus.</p>",
          },
          {
            id: "cookie-inventory",
            title: "3. Aktif Çerez Listesi",
            heading: "Aktif Çerez Listesi",
            html: '<p>Aktive Einträge:</p><div class="table-container"><table class="legal-table"><thead><tr><th>Schlüssel</th><th>Typ</th><th>Anbieter</th><th>Zweck</th><th>Dauer</th><th>Kategorie</th></tr></thead><tbody><tr><td><code>kyze_session</code></td><td>Cookie/Storage</td><td>FreeFireServer</td><td>JWT-Sitzungstoken</td><td>30 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_cookie_consent</code></td><td>Storage/Cookie</td><td>FreeFireServer</td><td>Zustimmungspräferenzen</td><td>180 Tage</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>site_prefs</code></td><td>LocalStorage</td><td>FreeFireServer</td><td>Theme & Soundeinstellungen</td><td>Dauerhaft</td><td><span class="section-num" style="font-size: 11px;">Funktional</span></td></tr><tr><td><code>pair_id</code></td><td>SessionStorage</td><td>FreeFireServer</td><td>Discord OAuth-Kopplung</td><td>Sitzung</td><td><span class="section-num" style="font-size: 11px;">Notwendig</span></td></tr><tr><td><code>__cf_bm</code></td><td>HTTP Cookie</td><td>Cloudflare</td><td>Bot-Schutz & WAF</td><td>30 Min – 1 Jahr</td><td><span class="section-num" style="font-size: 11px;">Sicherheit</span></td></tr></tbody></table></div>',
          },
          {
            id: "cookie-categories",
            title: "4. Çerez Kategorileri",
            heading: "Çerez Kategorileri",
            html: '<h3>A. Notwendige Cookies</h3><p>Unverzichtbar für Sitzung und Schutz.</p><h3>B. Funktionale Cookies</h3><p>Speichern Präferenzen wie Dark Mode.</p><h3>C. Analyse-Cookies</h3><p>Anonymisierte Leistungsdaten (standardmäßig deaktiviert).</p><h3>D. Werbe-Cookies</h3><div class="callout-box info"><div class="callout-header"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg><span>Null kommerzielle Werbetracker</span></div><p>Wir verwenden keine Werbepixel oder Marketing-Cookies.</p></div>',
          },
          {
            id: "managing-preferences",
            title: "5. Tercihleri Yönetme",
            heading: "Tercihleri Yönetme",
            html: '<p>Präferenzen können jederzeit angepasst werden:</p><div class="pref-action-card"><div><strong style="color: var(--text-main); font-size: 15px; font-family: Outfit, sans-serif;">Interaktives Cookie-Einstellungsfenster</strong><p style="margin: 4px 0 0; font-size: 13px; color: var(--text-subtle);">Optionale Kategorien umschalten.</p></div><button class="pref-action-btn" type="button" onclick="window.CookieConsent && window.CookieConsent.openPreferences()"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg><span>Cookie-Einstellungen öffnen</span></button></div>',
          },
          {
            id: "browser-controls",
            title: "6. Tarayıcı Kontrolleri",
            heading: "Tarayıcı Kontrolleri",
            html: "<p>Cookies können in den Einstellungen von Chrome, Firefox, Safari oder Edge gelöscht oder blockiert werden.</p>",
          },
          {
            id: "third-party-cookies",
            title: "7. Üçüncü Taraf Teknolojiler",
            heading: "Üçüncü Taraf Teknolojiler",
            html: "<p>Cloudflare (Sicherheitscookies) und Discord (Authentifizierung).</p>",
          },
          {
            id: "retention-duration",
            title: "8. Saklama Süresi ve Süre Sonu",
            heading: "Saklama Süresi ve Süre Sonu",
            html: "<p>Sitzungscookies enden beim Schließen des Browsers, Präferenzen bleiben bis zu 180 Tage erhalten.</p>",
          },
          {
            id: "changes-to-policy",
            title: "9. Politika Değişiklikleri",
            heading: "Politika Değişiklikleri",
            html: "<p>Änderungen werden mit aktualisiertem Datum hier veröffentlicht.</p>",
          },
          {
            id: "contact-us",
            title: "10. İletişim",
            heading: "İletişim",
            html: "<p>Fragen zu Cookies: <code>privacy@zyron.site</code></p>",
          },
        ],
      },
    },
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
    try {
      saved = normalizeLocale(localStorage.getItem("kyze_lang") || "");
    } catch (e) {}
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
    if (calloutHeader && docInfo.summaryTitle)
      calloutHeader.textContent = docInfo.summaryTitle;

    var calloutP = document.querySelector(".callout-box.info p");
    if (calloutP && docInfo.summaryText)
      calloutP.textContent = docInfo.summaryText;

    // 3. Sections & TOC
    if (docInfo.sections && docInfo.sections.length) {
      docInfo.sections.forEach(function (sec) {
        // Desktop and Mobile TOC Links
        var dLinks = document.querySelectorAll(
          "#desktopTocList a[href='#" + sec.id + "']",
        );
        dLinks.forEach(function (a) {
          a.textContent = sec.title;
        });

        var mLinks = document.querySelectorAll(
          "#mobileTocPanel a[href='#" + sec.id + "']",
        );
        mLinks.forEach(function (a) {
          a.textContent = sec.title;
        });

        // Section Content
        var secElem = document.getElementById(sec.id);
        if (secElem) {
          var headingSpan = secElem.querySelector(
            ".section-heading span:first-child",
          );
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
      if (dict["footer.homePortal"] || dict["nav.home"])
        mItems[0].textContent = dict["footer.homePortal"] || dict["nav.home"];
      if (dict["footer.accessKeys"] || dict["nav.keys"])
        mItems[1].textContent = dict["footer.accessKeys"] || dict["nav.keys"];
      if (dict["nav.download"]) mItems[2].textContent = dict["nav.download"];
      if (dict["nav.signIn"]) mItems[3].textContent = dict["nav.signIn"];
      if (dict["footer.registerAccount"] || dict["nav.register"])
        mItems[4].textContent =
          dict["footer.registerAccount"] || dict["nav.register"];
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
      if (dict["legal.privacy"])
        tabLabels[1].textContent = dict["legal.privacy"];
      if (dict["legal.cookies"])
        tabLabels[2].textContent = dict["legal.cookies"];
    }

    // Hero eyebrow
    var eyebrow = document.querySelector(".doc-eyebrow span");
    if (eyebrow && dict["hero.eyebrow"])
      eyebrow.textContent = dict["hero.eyebrow"];

    // Meta labels
    var metaItems = document.querySelectorAll(".doc-meta-item span");
    metaItems.forEach(function (el) {
      var t = el.textContent.trim().toLowerCase();
      if (t.indexOf("effective:") !== -1 && dict["meta.effective"]) {
        var str = el.querySelector("strong")
          ? el.querySelector("strong").textContent
          : "";
        el.innerHTML =
          dict["meta.effective"] + ": <strong>" + str + "</strong>";
      } else if (t.indexOf("last updated:") !== -1 && dict["meta.updated"]) {
        var str2 = el.querySelector("strong")
          ? el.querySelector("strong").textContent
          : "";
        el.innerHTML = dict["meta.updated"] + ": <strong>" + str2 + "</strong>";
      }
    });

    // Action buttons
    var printBtn = document.querySelector(
      ".doc-actions button[onclick*='print'] span",
    );
    if (printBtn && dict["action.print"])
      printBtn.textContent = dict["action.print"];
    var shareBtn = document.getElementById("copyLinkText");
    if (shareBtn && dict["action.share"])
      shareBtn.textContent = dict["action.share"];

    // TOC Headings
    var tocTitle = document.querySelector(".toc-title span:first-child");
    if (tocTitle && dict["toc.title"]) tocTitle.textContent = dict["toc.title"];

    var helpTitle = document.querySelector(".sidebar-help-card h4");
    if (helpTitle && dict["toc.helpTitle"])
      helpTitle.textContent = dict["toc.helpTitle"];

    var helpDesc = document.querySelector(".sidebar-help-card p");
    if (helpDesc && dict["toc.helpDesc"])
      helpDesc.textContent = dict["toc.helpDesc"];

    var helpDiscord = document.querySelector(".sidebar-help-card a span");
    if (helpDiscord && dict["toc.helpDiscord"])
      helpDiscord.textContent = dict["toc.helpDiscord"];

    // Mobile TOC trigger
    var mobileTocText = document.getElementById("mobileTocCurrentSection");
    if (mobileTocText && dict["mobile.toc"]) {
      var count = document.querySelectorAll("#desktopTocList li").length;
      mobileTocText.textContent =
        dict["mobile.toc"] +
        (count ? " (" + count + " " + (dict["toc.sections"] || "") + ")" : "");
    }

    // Pagination / Next-Prev Cards
    var prevDocLabel = document.querySelector(
      ".doc-nav-card:first-child .doc-nav-label",
    );
    if (prevDocLabel && dict["nav.prevDoc"])
      prevDocLabel.textContent = dict["nav.prevDoc"];

    var nextDocLabel = document.querySelector(
      ".doc-nav-card:last-child .doc-nav-label",
    );
    if (nextDocLabel && dict["nav.nextDoc"])
      nextDocLabel.textContent = dict["nav.nextDoc"];

    // Footer
    var footerBrandDesc = document.querySelector(".footer-brand-desc");
    if (footerBrandDesc && dict["footer.desc"])
      footerBrandDesc.textContent = dict["footer.desc"];

    var footerCols = document.querySelectorAll(".footer-col h5");
    if (footerCols.length >= 3) {
      if (dict["footer.portals"])
        footerCols[0].textContent = dict["footer.portals"];
      if (dict["footer.community"])
        footerCols[1].textContent = dict["footer.community"];
      if (dict["footer.legal"])
        footerCols[2].textContent = dict["footer.legal"];
    }

    var footerLinks = document.querySelectorAll(".footer-links a");
    var fLinkKeys = [
      "footer.homePortal",
      "footer.downloadClient",
      "footer.accessKeys",
      "footer.playerSignIn",
      "footer.registerAccount",
      "footer.officialDiscord",
      "footer.followX",
      "footer.serverStatus",
      "footer.emailSupport",
      "legal.terms",
      "legal.privacy",
      "legal.cookies",
      "footer.privacyChoices",
    ];
    for (var j = 0; j < footerLinks.length && j < fLinkKeys.length; j++) {
      var key = fLinkKeys[j];
      if (key && dict[key] && footerLinks[j]) {
        footerLinks[j].textContent = dict[key];
      }
    }

    var returnLogin = document.querySelector(".footer-bottom div a");
    if (returnLogin && dict["footer.returnLogin"])
      returnLogin.textContent = dict["footer.returnLogin"];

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

    try {
      window.dispatchEvent(
        new CustomEvent("i18n:langchange", { detail: { lang: locale } }),
      );
      if (window.CookieConsent && window.CookieConsent.setLanguage) {
        window.CookieConsent.setLanguage(locale);
      }
    } catch (e) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("load", init);
})();
