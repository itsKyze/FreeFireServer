/*
 * EUXISS Legal Center internationalization (i18n) engine.
 * Translates the shared layout, navigation, metadata, TOC and footer across all legal pages.
 * Supports all 12 locales: en, zh, ja, ko, de, fr, ru, es, pt-br, it, tr, ar.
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
      "footer.returnLogin": "← 返回登录"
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
      "footer.returnLogin": "← ログインに戻る"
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
      "footer.returnLogin": "← 로그인으로 돌아가기"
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
      "toc.helpDesc": "Hast du Fragen zu unseren Nutzungsbedingungen oder Datenschutzrichtlinien?",
      "toc.helpDiscord": "Unserem Discord beitreten",
      "mobile.toc": "Inhaltsverzeichnis",
      "nav.prevDoc": "← Vorherige Richtlinie",
      "nav.nextDoc": "Nächste Richtlinie →",
      "footer.desc": "Hochleistungsfähiger privater Spielserver-Emulator, Matchmaking-Netzwerk und Authentifizierungsinfrastruktur für Free Fire.",
      "footer.portals": "Portale",
      "footer.community": "Community",
      "footer.legal": "Rechtliches Zentrum",
      "footer.homePortal": "Startseiten-Portal",
      "footer.downloadClient": "Client-APK herunterladen",
      "footer.accessKeys": "Zugangsschlüssel",
      "footer.playerSignIn": "Spieler-Login",
      "footer.registerAccount": "Konto registrieren",
      "footer.officialDiscord": "Offizieller Discord",
      "footer.followX": "Auf X folgen (@lonowin)",
      "footer.serverStatus": "Serverstatus & FAQ",
      "footer.emailSupport": "E-Mail-Support",
      "footer.privacyChoices": "Datenschutzauswahl",
      "footer.returnLogin": "← Zurück zum Login"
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
      "toc.helpDesc": "Des questions sur nos conditions légales ou notre politique de confidentialité ?",
      "toc.helpDiscord": "Rejoindre notre Discord",
      "mobile.toc": "Table des matières",
      "nav.prevDoc": "← Politique précédente",
      "nav.nextDoc": "Politique suivante →",
      "footer.desc": "Émulateur de serveur de jeu privé haute performance, réseau de matchmaking et infrastructure d'authentification pour Free Fire.",
      "footer.portals": "Portails",
      "footer.community": "Communauté",
      "footer.legal": "Centre Juridique",
      "footer.homePortal": "Portail d'accueil",
      "footer.downloadClient": "Télécharger l'APK Client",
      "footer.accessKeys": "Clés d'accès",
      "footer.playerSignIn": "Connexion joueur",
      "footer.registerAccount": "Créer un compte",
      "footer.officialDiscord": "Discord officiel",
      "footer.followX": "Suivre sur X (@lonowin)",
      "footer.serverStatus": "Statut du serveur et FAQ",
      "footer.emailSupport": "Support par e-mail",
      "footer.privacyChoices": "Choix de confidentialité",
      "footer.returnLogin": "← Retour à la connexion"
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
      "meta.effective": "Дата вступления в силу",
      "meta.updated": "Последнее обновление",
      "meta.readTime": "Время чтения",
      "action.print": "Печать",
      "action.share": "Поделиться",
      "action.copied": "Ссылка скопирована!",
      "toc.title": "На этой странице",
      "toc.sections": "разделов",
      "toc.helpTitle": "Нужна помощь?",
      "toc.helpDesc": "Есть вопросы по нашим условиям или политике конфиденциальности?",
      "toc.helpDiscord": "Присоединиться к Discord",
      "mobile.toc": "Оглавление",
      "nav.prevDoc": "← Предыдущий документ",
      "nav.nextDoc": "Следующий документ →",
      "footer.desc": "Высокопроизводительный эмулятор приватного игрового сервера, система подбора игроков и инфраструктура аутентификации для Free Fire.",
      "footer.portals": "Порталы",
      "footer.community": "Сообщество",
      "footer.legal": "Правовой центр",
      "footer.homePortal": "Главный портал",
      "footer.downloadClient": "Скачать клиент APK",
      "footer.accessKeys": "Ключи доступа",
      "footer.playerSignIn": "Вход для игроков",
      "footer.registerAccount": "Регистрация аккаунта",
      "footer.officialDiscord": "Официальный Discord",
      "footer.followX": "Подписаться в X (@lonowin)",
      "footer.serverStatus": "Статус сервера и FAQ",
      "footer.emailSupport": "Служба поддержки",
      "footer.privacyChoices": "Настройки приватности",
      "footer.returnLogin": "← Вернуться к входу"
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
      "toc.helpDesc": "¿Tienes preguntas sobre nuestros términos legales o políticas de privacidad?",
      "toc.helpDiscord": "Únete a nuestro Discord",
      "mobile.toc": "Tabla de contenidos",
      "nav.prevDoc": "← Política anterior",
      "nav.nextDoc": "Siguiente política →",
      "footer.desc": "Emulador de servidor de juego privado de alto rendimiento, red de emparejamiento e infraestructura de autenticación para Free Fire.",
      "footer.portals": "Portales",
      "footer.community": "Comunidad",
      "footer.legal": "Centro Legal",
      "footer.homePortal": "Portal de Inicio",
      "footer.downloadClient": "Descargar APK del cliente",
      "footer.accessKeys": "Claves de acceso",
      "footer.playerSignIn": "Acceso de jugadores",
      "footer.registerAccount": "Registrar cuenta",
      "footer.officialDiscord": "Discord oficial",
      "footer.followX": "Seguir en X (@lonowin)",
      "footer.serverStatus": "Estado del servidor y FAQ",
      "footer.emailSupport": "Soporte por correo",
      "footer.privacyChoices": "Preferencias de privacidad",
      "footer.returnLogin": "← Volver al inicio de sesión"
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
      "toc.helpDesc": "Tem dúvidas sobre nossos termos legais ou práticas de privacidade?",
      "toc.helpDiscord": "Entrar no Discord",
      "mobile.toc": "Índice de conteúdo",
      "nav.prevDoc": "← Política anterior",
      "nav.nextDoc": "Próxima política →",
      "footer.desc": "Emulador de servidor de jogo privado de alto desempenho, rede de matchmaking e infraestrutura de autenticação para Free Fire.",
      "footer.portals": "Portais",
      "footer.community": "Comunidade",
      "footer.legal": "Centro Legal",
      "footer.homePortal": "Portal Inicial",
      "footer.downloadClient": "Baixar APK do Cliente",
      "footer.accessKeys": "Chaves de Acesso",
      "footer.playerSignIn": "Login de Jogador",
      "footer.registerAccount": "Criar Conta",
      "footer.officialDiscord": "Discord Oficial",
      "footer.followX": "Seguir no X (@lonowin)",
      "footer.serverStatus": "Status do Servidor e FAQ",
      "footer.emailSupport": "Suporte por E-mail",
      "footer.privacyChoices": "Preferências de Privacidade",
      "footer.returnLogin": "← Voltar ao Login"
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
      "toc.helpDesc": "Hai domande sui nostri termini legali o sulle pratiche di privacy?",
      "toc.helpDiscord": "Unisciti al nostro Discord",
      "mobile.toc": "Indice",
      "nav.prevDoc": "← Politica precedente",
      "nav.nextDoc": "Politica successiva →",
      "footer.desc": "Emulatore di server di gioco privato ad alte prestazioni, rete di matchmaking e infrastruttura di autenticazione per Free Fire.",
      "footer.portals": "Portali",
      "footer.community": "Community",
      "footer.legal": "Centro Legale",
      "footer.homePortal": "Portale Home",
      "footer.downloadClient": "Scarica APK Client",
      "footer.accessKeys": "Chiavi di accesso",
      "footer.playerSignIn": "Accesso giocatore",
      "footer.registerAccount": "Registra account",
      "footer.officialDiscord": "Discord Ufficiale",
      "footer.followX": "Segui su X (@lonowin)",
      "footer.serverStatus": "Stato del server e FAQ",
      "footer.emailSupport": "Supporto e-mail",
      "footer.privacyChoices": "Scelte di privacy",
      "footer.returnLogin": "← Torna al login"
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
      "toc.helpDesc": "Yasal şartlarımız veya gizlilik uygulamalarımız hakkında sorularınız mı var?",
      "toc.helpDiscord": "Discord'umuza Katılın",
      "mobile.toc": "İçindekiler",
      "nav.prevDoc": "← Önceki Politika",
      "nav.nextDoc": "Sonraki Politika →",
      "footer.desc": "Free Fire için yüksek performanslı özel oyun sunucusu öykünücüsü, eşleştirme ağı ve kimlik doğrulama altyapısı.",
      "footer.portals": "Portallar",
      "footer.community": "Topluluk",
      "footer.legal": "Yasal Merkez",
      "footer.homePortal": "Ana Portal",
      "footer.downloadClient": "İstemci APK İndir",
      "footer.accessKeys": "Erişim Anahtarları",
      "footer.playerSignIn": "Oyuncu Girişi",
      "footer.registerAccount": "Kayıt Ol",
      "footer.officialDiscord": "Resmi Discord",
      "footer.followX": "X'te Takip Et (@lonowin)",
      "footer.serverStatus": "Sunucu Durumu ve SSS",
      "footer.emailSupport": "E-posta Desteği",
      "footer.privacyChoices": "Gizlilik Tercihleri",
      "footer.returnLogin": "← Girişe Dön"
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
      "footer.returnLogin": "← العودة لتسجيل الدخول"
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
