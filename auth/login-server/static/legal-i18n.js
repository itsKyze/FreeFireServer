/*
 * EUXISS Legal Center internationalization (i18n) engine.
 * Full Multilingual Translation Engine for:
 * - Terms of Service
 * - Privacy Policy
 * - Cookie Policy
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
          {
            id: "introduction",
            title: "1. はじめに＆概要",
            heading: "はじめに＆概要",
            html: "<p><strong>FreeFireServer</strong>（<strong>PROJECT EUXISS</strong> ブランドとして運営、以下「FreeFireServer」「EUXISS」「当方」といいます）へようこそ。本利用規約（以下「本規約」）は、お客様（「ユーザー」「プレイヤー」または「あなた」）と FreeFireServer 運営者との間で法的に拘束力を持つ合意を形成します。</p><p>本規約は、FreeFireServer に関連するすべてのウェブサイト、認証エンドポイント、アクセスキー生成システム、クライアントダウンロードリポジトリ、Discord ボット連携、およびリアルタイムゲームサーバーインフラストラクチャ（総称して「本サービス」）へのアクセスおよび利用に適用されます。</p><p>本サービスのいかなる部分にアクセスまたは利用する前にも、本規約を注意深くお読みください。本規約の条項に同意されない場合は、直ちにすべてのアクセスを停止し、関連するクライアントソフトウェアをアンインストールしてください。</p>"
          },
          {
            id: "acceptance",
            title: "2. 規約への同意",
            heading: "規約への同意",
            html: "<p>アカウントの作成、Discord OAuth2 による認証、アクセスキーの生成、ゲームパッチや APK ファイルのダウンロード、または当方の TCP/UDP サーバーアドレスへの接続を行うことにより、お客様は本規約、ならびに当方の<strong>プライバシーポリシー</strong>および <strong>Cookie ポリシー</strong>を読み、理解し、拘束されることに同意したものとみなされます。</p><p>本規約の改定が公開された後も継続して本サービスをご利用いただくことで、改定後の規約に同意したものとみなされます。</p>"
          },
          {
            id: "eligibility",
            title: "3. 利用資格と年齢制限",
            heading: "利用資格と年齢制限",
            html: "<p>本サービスを利用するには、13歳以上（または居住国の法律でデジタルオンラインサービスへの同意に必要な最低年齢）である必要があります。13歳以上かつ成年年齢未満である場合は、親権者または法定代理人が本規約を確認し同意していることを表明するものとします。</p><p>本サービスは13歳未満のお子様を対象としておらず、13歳未満の方からのアカウント登録や情報収集を故意に許可することはありません。</p>"
          },
          {
            id: "service-description",
            title: "4. サービスの説明",
            heading: "サービスの説明",
            html: "<p>FreeFireServer は、教育研究、遅延テスト、カスタムマッチのために互換性のあるクライアントと連携するよう設計された、独立したマルチプレイヤーゲームサーバー環境およびプロトコル変換レイヤーを提供します。本サービスの機能：</p><ul><li><strong>アカウント認証と連携：</strong> ウェブベースの登録、認証情報の検証、Discord アカウント連携。</li><li><strong>アクセスキーライフサイクル：</strong> サーバーセッションへの入場を許可する一時キーの生成と検証。</li><li><strong>マッチメイキング＆リアルタイム対戦：</strong> Protobuf によるマッチルーティング、ロビー管理、カスタムルーム作成、TCP/UDP 通信。</li><li><strong>クライアント配布：</strong> プライベートサーバー接続用に構成された厳選 APK/XAPK パッケージ。</li></ul><div class='callout-box info'><div class='callout-header'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><circle cx='12' cy='12' r='10'></circle><line x1='12' y1='8' x2='12' y2='12'></line><line x1='12' y1='16' x2='12' y2='16'></line></svg><span>非営利ポリシー：ゲーム内購入および有料サブスクリプションは一切ありません</span></div><p>FreeFireServer は完全な非営利・無料プレイモデルで運営されています。ゲーム内通貨、ダイヤ、サブスクリプション、課金による有利なアイテムを金銭で販売することは一切ありません。FreeFireServer の名を騙って有料アイテムを販売するウェブサイトや人物はすべて詐欺です。</p></div>"
          },
          {
            id: "accounts-security",
            title: "5. アカウントとセキュリティ",
            heading: "アカウントとセキュリティ",
            html: "<p>本サービスの特定の機能を利用するために、固有のユーザー名とパスワードを使用したアカウント登録、または Discord アカウントによる認証が必要になる場合があります。</p><ul><li><strong>認証情報の機密性：</strong> アカウントの認証情報、トークン、セッションキーの機密性を維持する責任はお客様にあります。第三者への譲渡・共有は禁止されています。</li><li><strong>アカウントでの活動：</strong> お客様のアカウント認証情報の下で行われたすべての操作、対戦、チャットメッセージについて、お客様が全責任を負います。</li><li><strong>マルチアカウントおよびボット：</strong> 自動アカウント作成やボットによる登録スクリプトは固く禁止されており、即時の IP/サブネット BAN の対象となります。</li><li><strong>不正アクセスの報告：</strong> 不正アクセスが疑われる場合は、公式 Discord を通じて速やかに管理チームにご連絡ください。</li></ul>"
          },
          {
            id: "access-keys",
            title: "6. アクセスキーと認証",
            heading: "アクセスキーと認証",
            html: "<p>特定のゲームサバールームやロビーへのアクセスには、キーポータルで生成された有効な<strong>アクセスキー</strong>が必要な場合があります。</p><ul><li>キーは暗号化ハッシュ化されており、譲渡不可で、指定された期間またはセッション数のみ有効です。</li><li>アクセスキー検証システムやルートをバイパス、偽装、自動スクレイピング、リバースエンジニアリングすることは重大な規約違反です。</li><li>当方は、サーバーの安定性と安全性を維持するために、独自の裁量でアクセスキーを無効化、期限切れ、または再生成する権利を留保します。</li></ul>"
          },
          {
            id: "downloads-software",
            title: "7. ダウンロードとソフトウェア",
            heading: "ダウンロードとソフトウェア",
            html: "<p>当方のインフラストラクチャとの通信を可能にするため、サーバー接続先があらかじめ設定されたクライアントパッケージ（APK/XAPK ファイルなど）へのアクセスを提供する場合があります。</p><ul><li>クライアントパッケージは、FreeFireServer との互換性および個人的な非営利の娯楽のためにのみ提供されます。</li><li>マルウェアのリスクを防ぎ安全性を確保するため、公式ポータル（例: <code>download.11-eleven.xyz</code>）からのみインストールすることに同意するものとします。</li><li>Android 端末またはエミュレータ上で改造されたアプリケーションパッケージを実行することは、お客様自身の責任と判断において行われるものとします。</li></ul>"
          },
          {
            id: "fair-play",
            title: "8. フェアプレイと行動規範",
            heading: "フェアプレイと行動規範",
            html: "<p>FreeFireServer は、すべてのプレイヤーに公平で楽しく、互いに尊重し合える環境を提供することを目指しています。ロビー、ゲーム内チャット、Discord でのコミュニケーションにおいて、以下を遵守することに同意するものとします：</p><ul><li>すべてのプレイヤー、モデレーター、スタッフに対し、礼儀正しく敬意を持って接すること。</li><li>ヘイトスピーチ、嫌がらせ、差別、脅迫、有害な言動を行わないこと。</li><li>マッチメイキングおよびカスタムルーム大会において、フェアプレイの精神を維持すること。</li><li>バグや脆弱性を不正利用せず、発見した場合は速やかに開発チームに報告すること。</li></ul>"
          },
          {
            id: "prohibited-activities",
            title: "9. 禁止事項",
            heading: "禁止事項",
            html: "<p>以下のいずれかの行為に関与した場合、アカウントの即時かつ永久的な停止、アクセスキーの失効、およびデバイス/IP アドレスのブラックリスト登録が行われます：</p><ul><li><strong>不正ツール・メモリ改変（チート）：</strong> エイムボット、ウォールハック、加速、フライング、自動ヘッドショット、メモリ改変ツール（GameGuardian、libil2cpp 改変など）、ゲーム性を変えるスクリプトの使用。</li><li><strong>インフラへの攻撃：</strong> サーバーポート（19132, 19133, 19134, 8084、Web API など）を標的とした DoS/DDoS 攻撃、フラッド攻撃への参加・関与。</li><li><strong>プロトコル不正利用：</strong> 偽造パケットの送信、プレイヤー ID の偽装、スコア改ざん。</li><li><strong>なりすまし：</strong> 管理者、開発者、モデレーター、または Garena スタッフになりすます行為。</li><li><strong>商業目的の利用：</strong> アクセスキーやアカウント、サーバーツールの金銭目的での販売、賃貸。</li><li><strong>悪意のある配布：</strong> ウイルスやトロイの木馬がバンドルされた不正クライアントの配布。</li></ul>"
          },
          {
            id: "intellectual-property",
            title: "10. 知的財産権",
            heading: "知的財産権と非提携に関する免責条項",
            html: "<div class='callout-box warning'><div class='callout-header'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z'></path><line x1='12' y1='9' x2='12' y2='13'></line><line x1='12' y1='17' x2='12.01' y2='17'></line></svg><span>公式商標表示および第三者の権利</span></div><p><strong>FreeFireServer（PROJECT EUXISS）は、独立した非営利の研究プロジェクトです。</strong> Garena International I Private Limited、Sea Limited、またはその関連会社・子会社とは一切提携、公認、後援、推奨されておらず、関係もありません。</p></div><p>「Free Fire」「Garena」、すべての関連ゲームタイトル、ロゴ、キャラクターモデル、音声、アニメーション、ビジュアルアートワークは、Garena International およびそれぞれの権利者が独占的に所有する登録商標および著作物です。</p><p>FreeFireServer コミュニティによって作成されたすべてのカスタムバックエンドサーバーロジック、プロトコル変換実装、マッチメイキングアーキテクチャ、Web ポータル、およびドキュメントは、プロジェクト貢献者の知的財産であり、オープンコミュニティの原則の下で配布されています。</p>"
          },
          {
            id: "service-availability",
            title: "11. 提供状況とメンテナンス",
            heading: "提供状況とメンテナンス",
            html: "<p>当方は高稼働率と低遅延を目指していますが、FreeFireServer は実験的なコミュニティベースで提供されています。中断のない、エラーのない、または継続的なサービス提供を保証するものではありません。</p><p>当方は、メンテナンス、プロトコルの更新、インフラ移行、セキュリティ強化などの理由により、事前通知の有無にかかわらず、いつでも特定の機能、サーバーノード、または本サービス全体を変更、一時停止、制限、再起動、または恒久的に終了する権利を留保します。</p>"
          },
          {
            id: "suspension-termination",
            title: "12. 停止および終了",
            heading: "停止および終了",
            html: "<p>お客様が本規約に違反した場合、ネットワークに過度な負荷を与えた場合、セキュリティを侵害しようとした場合、または法令に基づく要請があった場合、当方はいつでも通知なくアカウントの一時停止、UID の BAN、キーの失効、IP アドレスのブロックを行う権利を留保します。</p><p>お客様は、本サービスの利用を中止し、サポートチームにアカウントの削除を依頼することにより、いつでも FreeFireServer との契約を終了することができます。</p>"
          },
          {
            id: "disclaimer-warranties",
            title: "13. 保証の否認",
            heading: "保証の否認",
            html: "<p>適用法で認められる最大限の範囲において、すべてのソフトウェア、アクセスキー、サーバー、およびコンテンツを含む本サービスは、明示または黙示を問わず、いかなる種類の保証もなく「現状有姿」かつ「利用可能な状態」で厳格に提供されます。</p><p>当方は、商品性、特定目的への適合性、権利の非侵害、正確性、セキュリティに関するすべての保証を明示的に否認します。本サービスがお客様の要求を満たすこと、中断なく動作すること、バグがないこと、またはすべての端末と互換性があることを保証しません。</p>"
          },
          {
            id: "limitation-liability",
            title: "14. 責任の制限",
            heading: "責任の制限",
            html: "<p>適用法で許容される最大限の範囲において、FreeFireServer の運営者、開発者、モデレーター、貢献者、またはホスティング提供者は、ゲームの進行状況の喪失、仮想統計の消失、端末の故障、データの破損、サービスの中断、サーバーの停止を含むいかなる損害についても責任を負いません。</p><p>本サービスは完全無料で提供されているため、本規約または本サービスの利用に起因する当方の損害賠償責任の総額は 0 ドル（$0.00 USD）を超えないものとします。</p>"
          },
          {
            id: "indemnification",
            title: "15. 免責・補償",
            heading: "免責・補償",
            html: "<p>お客様は、本サービスへのアクセス・利用、本規約への違反、第三者の権利侵害、またはお客様のセッションに起因する有害な行為やインフラの中断に関連するあらゆる請求、損害、損失、費用（合理的な弁護士費用を含む）から、FreeFireServer、その開発者、およびボランティアを防御し、補償することに同意するものとします。</p>"
          },
          {
            id: "governing-law",
            title: "16. 準拠法と紛争解決",
            heading: "準拠法と紛争解決",
            html: "<p>本規約は、法の抵触に関する原則を排除し、契約法の一般的な国際原則およびオープンソースソフトウェアコミュニティの規範に従って解釈および管理されます。</p><p>本サービスに関する紛争が生じた場合、まず Discord またはメールを通じて当方の管理チームに詳細を提出し、友好的な解決を試みることに同意するものとします。</p>"
          },
          {
            id: "changes-to-terms",
            title: "17. 規約の変更",
            heading: "規約の変更",
            html: "<p>当方は独自の裁量で本規約を改定する権利を留保します。変更が行われた場合は、本ページ上部の「最終更新日」を更新します。重大な変更については、Web ポータルまたは Discord サーバー上で通知を行う場合があります。</p><p>改定された規約の掲載後も本サービスを継続して利用することにより、変更への拘束力ある同意が確認されます。</p>"
          },
          {
            id: "contact-information",
            title: "18. お問い合わせ",
            heading: "お問い合わせ",
            html: "<p>本利用規約に関するご質問、法的通知、フィードバックがある場合は、公式チャンネルを通じてお問い合わせください：</p><ul><li>公式サポートメール：<code>support@11-eleven.xyz</code></li><li>法務・権利侵害窓口：<code>legal@11-eleven.xyz</code></li><li>公式 Discord サーバー：<a href='https://discord.gg/sxV9EzhMse' target='_blank' rel='noopener'>https://discord.gg/sxV9EzhMse</a></li></ul>"
          }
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
          {
            id: "introduction",
            title: "1. المقدمة ونظرة عامة",
            heading: "المقدمة ونظرة عامة",
            html: "<p>مرحباً بك في <strong>FreeFireServer</strong> (يعمل تحت العلامة التجارية <strong>PROJECT EUXISS</strong>، والمشار إليه هنا بـ 'FreeFireServer' أو 'EUXISS' أو 'نحن'). تشكل شروط الخدمة هذه ('الشروط') اتفاقية قانونية ملزمة بينك ('المستخدم' أو 'اللاعب' أو 'أنت') وبين مشغلي FreeFireServer.</p><p>تحكم هذه الشروط وصولك واستخدامك لجميع المواقع الإلكترونية، ونقاط نهاية المصادقة، وأنظمة توليد مفاتيح الوصول، ومستودعات تحميل العميل، وبوتات Discord، والبنية التحتية للسيرفر في الوقت الفعلي (يشار إليها مجتمعة باسم 'الخدمة').</p><p>يرجى قراءة هذه الشروط بعناية قبل استخدام الخدمة. إذا كنت لا توافق على أي بند، يجب عليك التوقف فوراً عن استخدام الخدمة وإلغاء تثبيت أي برامج مرتبطة بها.</p>"
          },
          {
            id: "acceptance",
            title: "2. قبول الشروط",
            heading: "قبول الشروط",
            html: "<p>بإنشاء حساب، أو تسجيل الدخول عبر Discord OAuth2، أو توليد مفاتيح الوصول، أو تحميل ملفات اللعبة و APK، أو الاتصال بعناوين خوادمنا TCP/UDP، فإنك تقر بأنك قد قرأت وفهمت ووافقت على الالتزام بهذه الشروط وبـ <strong>سياسة الخصوصية</strong> و <strong>سياسة ملفات تعريف الارتباط</strong> المرافقة لها.</p><p>يعد استمرارك في استخدام الخدمة بعد نشر أي تعديلات على هذه الشروط بمثابة موافقة صريحة على الشروط المعدلة.</p>"
          },
          {
            id: "eligibility",
            title: "3. الأهلية وسياسة العمر",
            heading: "الأهلية وسياسة العمر",
            html: "<p>يجب ألا يقل عمرك عن 13 عاماً (أو السن القانوني الأدنى المطلوب في بلد إقامتك للموافقة على الخدمات الرقمية عبر الإنترنت) لاستخدام الخدمة. إذا كان عمرك بين 13 وسن الرشد القانوني، فإنك تقر بأن ولي أمرك أو الوصي القانوني قد راجع ووافق على هذه الشروط نيابة عنك.</p><p>الخدمة غير مخصصة للأطفال دون سن 13 عاماً، ولا نجمع عمداً أي بيانات من أفراد دون هذا السن.</p>"
          },
          {
            id: "service-description",
            title: "4. وصف الخدمة",
            heading: "وصف الخدمة",
            html: "<p>يوفر FreeFireServer بيئة خادم ألعاب متعددة اللاعبين مستقلة وطبقة ترجمة بروتوكول مصممة للتفاعل مع إصدارات العميل المتوافقة للأبحاث التعليمية واختبار البينج والمباريات المخصصة. تشمل ميزات الخدمة:</p><ul><li><strong>المصادقة وربط الحسابات:</strong> التسجيل عبر الويب، والتحقق من البيانات، وربط حساب Discord.</li><li><strong>دورة حياة مفتاح الوصول:</strong> التحقق من المسار وتوليد مفاتيح مؤقتة للدخول إلى السيرفر.</li><li><strong>المطابقة واللعب في الوقت الفعلي:</strong> توجيه المباريات عبر Protobuf، وإدارة اللوبي، وإنشاء الغرف، والاتصال عبر TCP/UDP.</li><li><strong>توزيع العميل:</strong> حزم APK/XAPK معدة للاتصال بالسيرفر الخاص.</li></ul><div class='callout-box info'><div class='callout-header'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><circle cx='12' cy='12' r='10'></circle><line x1='12' y1='8' x2='12' y2='12'></line><line x1='12' y1='16' x2='12' y2='16'></line></svg><span>سياسة غير تجارية: لا توجد عمليات شراء داخل اللعبة أو اشتراكات مدفوعة</span></div><p>يعمل FreeFireServer بالكامل على أساس مجاني وغير تجاري. نحن لا نبيع العملات داخل اللعبة، أو الجواهر، أو تصاريح الاشتراك مقابل أموال حقيقية. أي موقع أو شخص يدعي بيع عناصر مدفوعة باسم FreeFireServer هو محتال.</p></div>"
          },
          {
            id: "accounts-security",
            title: "5. الحسابات وأمان المصادقة",
            heading: "الحسابات وأمان المصادقة",
            html: "<p>للوصول إلى ميزات معينة في الخدمة، قد يُطلب منك تسجيل حساب باسم مستخدم وكلمة مرور فريدين أو تسجيل الدخول باستخدام حساب Discord الخاص بك.</p><ul><li><strong>سرية البيانات:</strong> أنت المسؤول الوحيد عن الحفاظ على سرية بيانات اعتمادك ورموز الجلسة. لا تشارك بيانات حسابك مع أي طرف ثالث.</li><li><strong>نشاط الحساب:</strong> تتحمل المسؤولية الكاملة عن جميع الإجراءات والمباريات والرسائل التي تتم عبر حسابك.</li><li><strong>الحسابات المتعددة والبوتات:</strong> يُحظر تماماً إنشاء حسابات تلقائية عبر السكربتات أو البوتات، وسيؤدي ذلك إلى حظر فوري للـ IP والشبكة.</li><li><strong>الحسابات المخترقة:</strong> إذا كنت تشك في وصول غير مصرح به إلى حسابك، يجب عليك إبلاغ فريق الإشراف فوراً عبر Discord الرسمي.</li></ul>"
          },
          {
            id: "access-keys",
            title: "6. مفاتيح الوصول والتحقق",
            heading: "مفاتيح الوصول ونظام التحقق",
            html: "<p>قد يتطلب الوصول إلى غرف أو رومات معينة مفتاح وصول (Access Key) نشطاً يتم إنشاؤه عبر بوابة المفاتيح.</p><ul><li>المفاتيح مشفرة وغير قابلة للنقل وصالحة فقط للمدة المحددة أو لعدد معين من الجلسات.</li><li>تجاوز نظام التحقق أو استخدام أدوات الكشط الآلي أو الهندسة العكسية يُعد انتهاكاً مباشراً لهذه الشروط.</li><li>نحتفظ بالحق في إلغاء أو تجديد مفاتيح الوصول وفقاً لتقديرنا الخاص للحفاظ على استقرار وأمان السيرفر.</li></ul>"
          },
          {
            id: "downloads-software",
            title: "7. تحميل العميل والبرمجيات",
            heading: "تحميل العميل والبرمجيات",
            html: "<p>قد نوفر إمكانية الوصول إلى حزم العميل (ملفات APK أو XAPK) المعدة مسبقاً للاتصال بالخادم الخاص بنا.</p><ul><li>تُقدم حزم العميل فقط للتوافق مع FreeFireServer وللترفيه الشخصي غير التجاري.</li><li>أنت توافق على تثبيت ملفات العميل فقط من بواباتنا الرسمية (مثل <code>download.11-eleven.xyz</code>) لضمان السلامة وتجنب البرمجيات الخبيثة.</li><li>تشغيل التطبيقات المعدلة على جهاز الأندرويد أو المحاكي الخاص بك يتم على مسؤوليتك وتقديرك الشخصي.</li></ul>"
          },
          {
            id: "fair-play",
            title: "8. اللعب النظيف وقواعد السلوك",
            heading: "اللعب النظيف وقواعد السلوك",
            html: "<p>يلتزم FreeFireServer بتوفير بيئة تنافسية وممتعة ومحترمة لجميع اللاعبين. عند التواصل في اللوبي أو المحادثات داخل اللعبة أو قنوات Discord، فإنك توافق على:</p><ul><li>معاملة جميع اللاعبين والمشرفين باحترام ولباقة.</li><li>الامتناع عن خطاب الكراهية، المضايقة، التمييز، التهديد، أو السلوك السام.</li><li>الالتزام بأخلاقيات اللعب النظيف أثناء المباريات والبطولات.</li><li>الإبلاغ الفوري عن الأخطاء والثغرات لفريق التطوير بدلاً من استغلالها داخل المباريات.</li></ul>"
          },
          {
            id: "prohibited-activities",
            title: "9. الأنشطة المحظورة",
            heading: "الأنشطة المحظورة بشكل صارم",
            html: "<p>المشاركة في أي من الأنشطة التالية ستؤدي إلى إنهاء فوري ودائم لحسابك وإلغاء مفاتيحك وحظر جهازك والـ IP الخاص بك:</p><ul><li><strong>الغش والتلاعب بالذاكرة:</strong> استخدام برامج التصويب التلقائي (Aimbot)، كشف الأماكن (Wallhack)، زيادة السرعة، الطيران، أو تعديل ملفات اللعبة وسكربتات التلاعب.</li><li><strong>الهجمات على البنية التحتية:</strong> شن أو المساعدة في هجمات حجب الخدمة (DoS/DDoS) أو استنزاف منافذ السيرفر (مثل 19132, 19133, 19134, 8084).</li><li><strong>التلاعب بالبروتوكول:</strong> إرسال حزم وهمية، تزييف هوية اللاعب، أو تزوير نتائج المباريات.</li><li><strong>الانتحال:</strong> انتحال صفة مسؤولي السيرفر أو المطورين أو المشرفين أو موظفي Garena.</li><li><strong>الاستغلال التجاري:</strong> بيع أو تأجير المفاتيح أو الحسابات أو أدوات السيرفر لتحقيق مكاسب مالية.</li><li><strong>توزيع البرمجيات الخبيثة:</strong> نشر نسخ ملغمة أو برامج فدية أو برامج تجسس مدمجة مع العميل.</li></ul>"
          },
          {
            id: "intellectual-property",
            title: "10. الملكية الفكرية",
            heading: "الملكية الفكرية وإخلاء المسؤولية عن عدم التبعية",
            html: "<div class='callout-box warning'><div class='callout-header'><svg viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2'><path d='M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z'></path><line x1='12' y1='9' x2='12' y2='13'></line><line x1='12' y1='17' x2='12.01' y2='17'></line></svg><span>إشعار العلامات التجارية الرسمية وحقوق الطرف الثالث</span></div><p><strong>سيرفر FreeFireServer (PROJECT EUXISS) هو مشروع بحثي مجتمعي مستقل وغير تجاري.</strong> وهو غير تابع أو مصرح به أو مدعوم من قبل <strong>Garena International I Private Limited</strong> أو <strong>Sea Limited</strong> أو أي من الشركات التابعة لها.</p></div><p>تُعد 'Free Fire' و 'Garena' وجميع العناوين والشعارات ونماذج الشخصيات والأصوات والرسومات المصاحبة علامات تجارية مسجلة ومحمية بحقوق الطبع والنشر ومملوكة حصرياً لشركة Garena International ومرخصيها.</p><p>جميع أكواد الخادم الخلفية المخصصة وترجمة البروتوكولات وبوابات الويب المكتوبة بواسطة مجتمع FreeFireServer تظل ملكية فكرية للمساهمين في المشروع ويتم توزيعها وفق مبادئ المجتمع المفتوح.</p>"
          },
          {
            id: "service-availability",
            title: "11. توفر الخدمة والصيانة",
            heading: "توفر الخدمة والتعديلات",
            html: "<p>بينما نسعى جاهدين لتحقيق أعلى درجات الاستقرار وأقل بينج، فإن FreeFireServer يُقدم على أساس مجتمعي تجريبي. نحن لا نضمن توفر الخدمة بشكل متواصل ودون انقطاع أو خلوها التام من الأخطاء.</p><p>نحتفظ بالحق في تعديل أو تعليق أو إعادة تشغيل أو إنهاء أي ميزة أو خادم في أي وقت، مع أو بدون إشعار مسبق، لأسباب تشمل الصيانة أو التحديثات الأمنية أو ترقية البنية التحتية.</p>"
          },
          {
            id: "suspension-termination",
            title: "12. التعليق وإنهاء الخدمة",
            heading: "التعليق وإنهاء الحساب",
            html: "<p>نحتفظ بالحق في تعليق أو إنهاء حسابك وحظر UID الخاص بك وإلغاء مفاتيحك وحظر عنوان IP الخاص بك في أي وقت دون أي مسؤولية قانونية، إذا انتهكت هذه الشروط أو تسببت في إلحاق الضرر باستقرار الخادم أو محاولة اختراق الحماية.</p><p>يمكنك إنهاء اتفاقيتك مع FreeFireServer في أي وقت عبر التوقف عن استخدام الخدمة وطلب حذف حسابك من فريق الدعم.</p>"
          },
          {
            id: "disclaimer-warranties",
            title: "13. إخلاء المسؤولية عن الضمانات",
            heading: "إخلاء المسؤولية عن الضمانات",
            html: "<p>إلى أقصى حد يسمح به القانون المعمول به، يتم تقديم الخدمة وجميع البرامج والمفاتيح والخوادم والمحتويات 'كما هي' و'حسب توفرها'، دون أي ضمانات من أي نوع، سواء كانت صريحة أو ضمنية.</p><p>نحن نخلي مسؤوليتنا صراحةً عن جميع الضمانات المتعلقة بالصلاحية لغرض معين، أو عدم الانتهاك، أو الأمان، أو التكامل. ولا نضمن أن الخدمة ستلبي جميع متطلباتك أو ستعمل دون انقطاع على جميع الأجهزة والمحاكيات.</p>"
          },
          {
            id: "limitation-liability",
            title: "14. حدود المسؤولية القانونية",
            heading: "حدود المسؤولية القانونية",
            html: "<p>إلى أقصى حد يسمح به القانون، لن يكون مشغلو FreeFireServer أو مطوروه أو مشرفوه أو موفرو الاستضافة مسؤولين عن أي أضرار غير مباشرة أو عرضية أو خاصة، بما في ذلك فقدان تقدم اللعبة، أو تعطل الجهاز، أو انقطاع الخدمة.</p><p>نظراً لأن الخدمة تُقدم مجاناً بنسبة 100%، فإن إجمالي مسؤوليتنا الناشئة عن هذه الشروط لن يتجاوز صفر دولار (0.00 دولار أمريكي).</p>"
          },
          {
            id: "indemnification",
            title: "15. التعويض",
            heading: "التعويض وإبراء الذمة",
            html: "<p>أنت توافق على الدفاع عن FreeFireServer ومطوريه والمتطوعين وتعويضهم وحمايتهم من أي مطالبات أو أضرار أو تكاليف (بما في ذلك أتعاب المحاماة) الناشئة عن استخدامك للخدمة، أو انتهاكك لهذه الشروط، أو أي ضرر تلحقه بالبنية التحتية.</p>"
          },
          {
            id: "governing-law",
            title: "16. القانون المعمول به وحل النزاعات",
            heading: "القانون المعمول به وحل النزاعات",
            html: "<p>تُفسر هذه الشروط وتخضع للمبادئ الدولية العامة لقانون العقود وأعراف مجتمعات البرمجيات مفتوحة المصدر.</p><p>في حالة حدوث أي نزاع، فإنك توافق أولاً على محاولة الحل الودي من خلال تقديم وصف مفصل للشكوى إلى فريق الإشراف والإدارة لدينا عبر Discord أو البريد الإلكتروني.</p>"
          },
          {
            id: "changes-to-terms",
            title: "17. تعديلات هذه الشروط",
            heading: "تعديلات هذه الشروط",
            html: "<p>نحتفظ بالحق في تعديل أو تحديث هذه الشروط وفقاً لتقديرنا. عند إجراء التغييرات، سنقوم بتحديث تاريخ 'آخر تحديث' في أعلى هذه الصفحة. وفي حالة التعديلات الجوهرية، قد نقدم إشعاراً بارزاً في بوابتنا أو عبر سيرفر Discord.</p><p>يؤكد استمرارك في استخدام الخدمة بعد نشر الشروط المحدثة موافقتك الملزمة على هذه التعديلات.</p>"
          },
          {
            id: "contact-information",
            title: "18. معلومات التواصل",
            heading: "معلومات التواصل والدعم",
            html: "<p>إذا كانت لديك أي أسئلة أو إشعارات قانونية أو ملاحظات بخصوص شروط الخدمة هذه، يرجى التواصل معنا عبر قنواتنا الرسمية:</p><ul><li>البريد الإلكتروني للدعم الرسمي: <code>support@11-eleven.xyz</code></li><li>استفسارات الشؤون القانونية والبلاغات: <code>legal@11-eleven.xyz</code></li><li>سيرفر Discord الرسمي: <a href='https://discord.gg/sxV9EzhMse' target='_blank' rel='noopener'>https://discord.gg/sxV9EzhMse</a></li></ul>"
          }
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
    var path = location.pathname.toLowerCase();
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
              // Create temporary container
              var temp = document.createElement("div");
              temp.innerHTML = sec.html;

              // Remove existing elements after headerWrap
              while (headerWrap.nextSibling) {
                secElem.removeChild(headerWrap.nextSibling);
              }

              // Append translated children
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
