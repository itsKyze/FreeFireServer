/*
 * EUXISS Download page internationalization (i18n) engine.
 * Supports all 12 locales: en, zh, ja, ko, de, fr, ru, es, pt-br, it, tr, ar.
 */
(function () {
  "use strict";

  var SUPPORTED = ["en", "zh", "ja", "ko", "de", "fr", "ru", "es", "pt-br", "it", "tr", "ar"];
  var RTL = { ar: true };

  var DICT = {
    zh: {
      "meta.title": "下载 Free Fire 私服 | EUXISS Free Fire 客户端 APK / XAPK",
      "meta.description": "下载 EUXISS Free Fire 私人服务器客户端 APK / XAPK — 快速直连下载。支持 Android 与 PC 模拟器。",
      "nav.login": "登录",
      "nav.register": "注册",
      "nav.home": "首页",
      "nav.keys": "密钥",
      "hero.badge": "自定义构建",
      "hero.title": "下载 EUXISS 服务器",
      "hero.desc": "获取 EUXISS 私服官方修改客户端，畅享所有专属功能与无限体验",
      "meta.version": "版本",
      "meta.size": "大小",
      "meta.system": "系统",
      "dl.optionsTitle": "直接下载选项",
      "dl.btnMain": "下载 Euxiss 服务器 2022 (XAPK)",
      "dl.notice": "<strong>注意：</strong> 安装应用后，您需要一个访问密钥才能登录私服。",
      "steps.title": "安装教程",
      "steps.s1": "<strong>1. 下载 APK：</strong> 点击上方直接下载按钮，将安装包保存到您的设备中。",
      "steps.s2": "<strong>2. 允许安装：</strong> 如果系统提示，请在手机安全设置中开启“允许安装来自未知来源的应用”。",
      "steps.s3": "<strong>3. 获取密钥：</strong> 访问密钥门户页面获取您的专属访问密钥。",
      "steps.s4": "<strong>4. 启动畅玩：</strong> 使用您的账户凭据登录，立即开启超低延迟游戏对战。",
      "steps.btnKeys": "获取访问密钥",
      "footer.desc": "EUXISS Free Fire 私人服务器官方门户 — 提供高性能、可靠性与安全性。",
      "footer.portals": "门户",
      "footer.platforms": "平台",
      "footer.community": "社区",
      "footer.legal": "法律",
      "footer.home": "首页",
      "footer.download": "下载 APK",
      "footer.keys": "访问密钥",
      "footer.signIn": "登录",
      "footer.register": "注册账户",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Discord 社区",
      "footer.faq": "常见问题与帮助",
      "footer.keyMgmt": "密钥管理",
      "footer.privacy": "隐私政策",
      "footer.terms": "服务条款",
      "footer.cookies": "Cookie 政策",
      "footer.privacyChoices": "隐私选择",
      "footer.builtOpen": "开源构建",
      "footer.disclaimer": "独立社区项目 — 与 <strong>Garena</strong> 或 <strong>Free Fire</strong> 无关。",
      "footer.copyright": "&copy; 2025 EUXISS Server. 保留所有权利。"
    },
    ja: {
      "meta.title": "Free Fire プライベートサーバー ダウンロード | EUXISS クライアント APK / XAPK",
      "meta.description": "EUXISS Free Fire プライベートサーバー クライアント APK / XAPK をダウンロード — 高速直接リンク。Android & PC 対応。",
      "nav.login": "サインイン",
      "nav.register": "新規登録",
      "nav.home": "ホーム",
      "nav.keys": "キー",
      "hero.badge": "カスタムビルド",
      "hero.title": "EUXISS サーバーをダウンロード",
      "hero.desc": "EUXISS プライベートサーバー専用の公式クライアントを取得し、限定機能を満喫しましょう",
      "meta.version": "バージョン",
      "meta.size": "サイズ",
      "meta.system": "システム",
      "dl.optionsTitle": "直接ダウンロードオプション",
      "dl.btnMain": "Euxiss サーバー 2022 をダウンロード (XAPK)",
      "dl.notice": "<strong>注意:</strong> アプリインストール後、サーバーへのログインにはアクセスキーが必要です。",
      "steps.title": "インストール手順",
      "steps.s1": "<strong>1. APK ダウンロード:</strong> 上記のダウンロードボタンをクリックしてファイルを端末に保存します。",
      "steps.s2": "<strong>2. インストール許可:</strong> 求められた場合は設定で「提供元不明のアプリのインストール」を許可してください。",
      "steps.s3": "<strong>3. アクセスキー取得:</strong> キーページにアクセスして固有のアクセスキーを取得します。",
      "steps.s4": "<strong>4. 起動＆プレイ:</strong> アカウントでログインしてすぐにプレイ開始！",
      "steps.btnKeys": "アクセスキーを取得",
      "footer.desc": "EUXISS Free Fire プライベートサーバー公式ポータル — 高いパフォーマンスとセキュリティを提供します。",
      "footer.portals": "ポータル",
      "footer.platforms": "プラットフォーム",
      "footer.community": "コミュニティ",
      "footer.legal": "法的情報",
      "footer.home": "ホーム",
      "footer.download": "APK ダウンロード",
      "footer.keys": "アクセスキー",
      "footer.signIn": "サインイン",
      "footer.register": "アカウント登録",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Discord コミュニティ",
      "footer.faq": "FAQ & ヘルプ",
      "footer.keyMgmt": "キー管理",
      "footer.privacy": "プライバシーポリシー",
      "footer.terms": "利用規約",
      "footer.cookies": "Cookie ポリシー",
      "footer.privacyChoices": "プライバシーの選択",
      "footer.builtOpen": "オープンソースで構築",
      "footer.disclaimer": "独立したコミュニティプロジェクト — <strong>Garena</strong> または <strong>Free Fire</strong> とは提携していません。",
      "footer.copyright": "&copy; 2025 EUXISS Server. All rights reserved."
    },
    ko: {
      "meta.title": "Free Fire 프라이빗 서버 다운로드 | EUXISS Free Fire 클라이언트 APK / XAPK",
      "meta.description": "EUXISS Free Fire 프라이빗 서버 클라이언트 APK / XAPK 다운로드 — 고속 다이렉트 링크. 안드로이드 및 PC 에뮬레이터 지원.",
      "nav.login": "로그인",
      "nav.register": "회원가입",
      "nav.home": "홈",
      "nav.keys": "키",
      "hero.badge": "커스텀 빌드",
      "hero.title": "EUXISS 서버 다운로드",
      "hero.desc": "EUXISS 프라이빗 서버의 공식 클라이언트를 다운로드하고 모든 프리미엄 기능을 즐겨보세요",
      "meta.version": "버전",
      "meta.size": "크기",
      "meta.system": "시스템",
      "dl.optionsTitle": "직접 다운로드 옵션",
      "dl.btnMain": "Euxiss 서버 2022 다운로드 (XAPK)",
      "dl.notice": "<strong>참고:</strong> 앱 설치 후 프라이빗 서버에 접속하려면 액세스 키가 필요합니다.",
      "steps.title": "설치 방법",
      "steps.s1": "<strong>1. APK 다운로드:</strong> 위의 직접 다운로드 버튼을 클릭하여 기기에 파일을 저장합니다.",
      "steps.s2": "<strong>2. 설치 허용:</strong> 메시지가 나타나면 기기 보안 설정에서 '출처를 알 수 없는 앱 설치'를 활성화하세요.",
      "steps.s3": "<strong>3. 키 생성:</strong> 키 페이지를 방문하여 본인만의 전용 액세스 키를 생성하세요.",
      "steps.s4": "<strong>4. 실행 및 플레이:</strong> 계정으로 로그인하고 초저지연 프라이빗 서버를 즐기세요.",
      "steps.btnKeys": "액세스 키 받기",
      "footer.desc": "EUXISS Free Fire 프라이빗 서버 공식 포털 — 초고속 성능, 안정성 및 보안을 제공합니다.",
      "footer.portals": "포털",
      "footer.platforms": "플랫폼",
      "footer.community": "커뮤니티",
      "footer.legal": "법적 고지",
      "footer.home": "홈",
      "footer.download": "APK 다운로드",
      "footer.keys": "액세스 키",
      "footer.signIn": "로그인",
      "footer.register": "계정 등록",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Discord 커뮤니티",
      "footer.faq": "자주 묻는 질문 및 도움말",
      "footer.keyMgmt": "키 관리",
      "footer.privacy": "개인정보 처리방침",
      "footer.terms": "서비스 약관",
      "footer.cookies": "쿠키 정책",
      "footer.privacyChoices": "개인정보 설정",
      "footer.builtOpen": "오픈소스로 개발됨",
      "footer.disclaimer": "독립 커뮤니티 프로젝트 — <strong>Garena</strong> 또는 <strong>Free Fire</strong>와 제휴하지 않습니다.",
      "footer.copyright": "&copy; 2025 EUXISS Server. All rights reserved."
    },
    de: {
      "meta.title": "Free Fire Privatserver herunterladen | EUXISS Client APK / XAPK",
      "meta.description": "Lade den EUXISS Free Fire Privatserver Client APK / XAPK herunter — Schneller direkter Link.",
      "nav.login": "Anmelden",
      "nav.register": "Registrieren",
      "nav.home": "Startseite",
      "nav.keys": "Schlüssel",
      "hero.badge": "Angepasster Build",
      "hero.title": "EUXISS Server herunterladen",
      "hero.desc": "Hole dir den offiziellen Client für den EUXISS-Privatserver und genieße alle exklusiven Features",
      "meta.version": "Version",
      "meta.size": "Größe",
      "meta.system": "System",
      "dl.optionsTitle": "Direkte Download-Optionen",
      "dl.btnMain": "Euxiss Server 2022 herunterladen (XAPK)",
      "dl.notice": "<strong>Hinweis:</strong> Nach der Installation benötigst du einen Zugangsschlüssel, um dich einzuloggen.",
      "steps.title": "Installationsanleitung",
      "steps.s1": "<strong>1. APK herunterladen:</strong> Klicke oben auf den Download-Button.",
      "steps.s2": "<strong>2. Installation erlauben:</strong> Aktiviere in den Telefoneinstellungen 'Unbekannte Quellen zulassen'.",
      "steps.s3": "<strong>3. Schlüssel holen:</strong> Besuche die Schlüssel-Seite, um deinen Zugangsschlüssel zu erhalten.",
      "steps.s4": "<strong>4. Starten & Spielen:</strong> Melde dich mit deinen Kontodaten an und lege sofort los.",
      "steps.btnKeys": "Zugangsschlüssel holen",
      "footer.desc": "Offizielles Portal für den EUXISS Free Fire Privatserver — Höchste Performance, Stabilität und Sicherheit.",
      "footer.portals": "Portale",
      "footer.platforms": "Plattformen",
      "footer.community": "Community",
      "footer.legal": "Rechtliches",
      "footer.home": "Startseite",
      "footer.download": "APK herunterladen",
      "footer.keys": "Zugangsschlüssel",
      "footer.signIn": "Anmelden",
      "footer.register": "Konto registrieren",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Discord Community",
      "footer.faq": "FAQ & Hilfe",
      "footer.keyMgmt": "Schlüsselverwaltung",
      "footer.privacy": "Datenschutzerklärung",
      "footer.terms": "Nutzungsbedingungen",
      "footer.cookies": "Cookie-Richtlinie",
      "footer.privacyChoices": "Datenschutzauswahl",
      "footer.builtOpen": "Open Source entwickelt",
      "footer.disclaimer": "Unabhängiges Community-Projekt — nicht verbunden mit <strong>Garena</strong> oder <strong>Free Fire</strong>.",
      "footer.copyright": "&copy; 2025 EUXISS Server. Alle Rechte vorbehalten."
    },
    fr: {
      "meta.title": "Télécharger Serveur Privé Free Fire | Client EUXISS APK / XAPK",
      "meta.description": "Téléchargez le client serveur privé EUXISS Free Fire APK / XAPK — lien direct et rapide.",
      "nav.login": "Connexion",
      "nav.register": "Inscription",
      "nav.home": "Accueil",
      "nav.keys": "Clés",
      "hero.badge": "Version personnalisée",
      "hero.title": "Télécharger le serveur EUXISS",
      "hero.desc": "Obtenez le client officiel du serveur privé EUXISS et profitez de fonctionnalités exclusives",
      "meta.version": "Version",
      "meta.size": "Taille",
      "meta.system": "Système",
      "dl.optionsTitle": "Options de téléchargement direct",
      "dl.btnMain": "Télécharger Euxiss Server 2022 (XAPK)",
      "dl.notice": "<strong>Note :</strong> Après l'installation, vous aurez besoin d'une clé d'accès pour vous connecter.",
      "steps.title": "Comment installer",
      "steps.s1": "<strong>1. Télécharger l'APK :</strong> Cliquez sur le bouton de téléchargement direct ci-dessus.",
      "steps.s2": "<strong>2. Autoriser l'installation :</strong> Activez les 'Sources inconnues' dans les paramètres de sécurité.",
      "steps.s3": "<strong>3. Obtenir la clé :</strong> Rendez-vous sur la page des clés pour récupérer votre clé d'accès.",
      "steps.s4": "<strong>4. Lancer et jouer :</strong> Connectez-vous avec vos identifiants et commencez à jouer.",
      "steps.btnKeys": "Obtenir la clé d'accès",
      "footer.desc": "Portail officiel du serveur privé EUXISS Free Fire — performances, fiabilité et sécurité.",
      "footer.portals": "Portails",
      "footer.platforms": "Plateformes",
      "footer.community": "Communauté",
      "footer.legal": "Légal",
      "footer.home": "Accueil",
      "footer.download": "Télécharger APK",
      "footer.keys": "Clés d'accès",
      "footer.signIn": "Connexion",
      "footer.register": "Créer un compte",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Communauté Discord",
      "footer.faq": "FAQ & Aide",
      "footer.keyMgmt": "Gestion des clés",
      "footer.privacy": "Politique de confidentialité",
      "footer.terms": "Conditions d'utilisation",
      "footer.cookies": "Politique des cookies",
      "footer.privacyChoices": "Choix de confidentialité",
      "footer.builtOpen": "Créé en open source",
      "footer.disclaimer": "Projet communautaire indépendant — non affilié à <strong>Garena</strong> ou <strong>Free Fire</strong>.",
      "footer.copyright": "&copy; 2025 EUXISS Server. Tous droits réservés."
    },
    ru: {
      "meta.title": "Скачать Приватный Сервер Free Fire | EUXISS Клиент APK / XAPK",
      "meta.description": "Скачайте клиент приватного сервера EUXISS Free Fire APK / XAPK — быстрая прямая ссылка.",
      "nav.login": "Вход",
      "nav.register": "Регистрация",
      "nav.home": "Главная",
      "nav.keys": "Ключи",
      "hero.badge": "Кастомная сборка",
      "hero.title": "Скачать сервер EUXISS",
      "hero.desc": "Скачайте официальный модифицированный клиент EUXISS и наслаждайтесь всеми возможностями",
      "meta.version": "Версия",
      "meta.size": "Размер",
      "meta.system": "Система",
      "dl.optionsTitle": "Варианты прямой загрузки",
      "dl.btnMain": "Скачать Euxiss Server 2022 (XAPK)",
      "dl.notice": "<strong>Примечание:</strong> После установки вам потребуется ключ доступа для входа на сервер.",
      "steps.title": "Как установить",
      "steps.s1": "<strong>1. Скачайте APK:</strong> Нажмите кнопку прямой загрузки выше, чтобы сохранить файл.",
      "steps.s2": "<strong>2. Разрешите установку:</strong> Включите 'Установку из неизвестных источников' в настройках.",
      "steps.s3": "<strong>3. Получите ключ:</strong> Перейдите на страницу ключей и получите персональный ключ.",
      "steps.s4": "<strong>4. Запуск и игра:</strong> Войдите с данными учетной записи и начните играть.",
      "steps.btnKeys": "Получить ключ доступа",
      "footer.desc": "Официальный портал приватного сервера EUXISS Free Fire — высокая скорость и безопасность.",
      "footer.portals": "Порталы",
      "footer.platforms": "Платформы",
      "footer.community": "Сообщество",
      "footer.legal": "Правовая информация",
      "footer.home": "Главная",
      "footer.download": "Скачать APK",
      "footer.keys": "Ключи доступа",
      "footer.signIn": "Вход",
      "footer.register": "Регистрация",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Сообщество Discord",
      "footer.faq": "FAQ и Помощь",
      "footer.keyMgmt": "Управление ключами",
      "footer.privacy": "Политика конфиденциальности",
      "footer.terms": "Условия использования",
      "footer.cookies": "Политика cookie",
      "footer.privacyChoices": "Настройки приватности",
      "footer.builtOpen": "Открытый исходный код",
      "footer.disclaimer": "Независимый проект сообщества — не связан с <strong>Garena</strong> или <strong>Free Fire</strong>.",
      "footer.copyright": "&copy; 2025 EUXISS Server. Все права защищены."
    },
    es: {
      "meta.title": "Descargar Servidor Privado Free Fire | Cliente EUXISS APK / XAPK",
      "meta.description": "Descarga el cliente del servidor privado EUXISS Free Fire APK / XAPK — enlace directo y rápido.",
      "nav.login": "Iniciar sesión",
      "nav.register": "Registrarse",
      "nav.home": "Inicio",
      "nav.keys": "Claves",
      "hero.badge": "Build personalizada",
      "hero.title": "Descargar servidor EUXISS",
      "hero.desc": "Obtén el cliente oficial del servidor privado EUXISS y disfruta de todas las funciones exclusivas",
      "meta.version": "Versión",
      "meta.size": "Tamaño",
      "meta.system": "Sistema",
      "dl.optionsTitle": "Opciones de descarga directa",
      "dl.btnMain": "Descargar Euxiss Server 2022 (XAPK)",
      "dl.notice": "<strong>Nota:</strong> Después de instalar la app, necesitarás una Clave de Acceso para ingresar.",
      "steps.title": "Cómo instalar",
      "steps.s1": "<strong>1. Descargar APK:</strong> Haz clic en el botón de descarga directa para guardar el archivo.",
      "steps.s2": "<strong>2. Permitir instalación:</strong> Activa 'Orígenes desconocidos' en los ajustes de seguridad.",
      "steps.s3": "<strong>3. Obtener clave:</strong> Visita la página de Claves para obtener tu clave de acceso.",
      "steps.s4": "<strong>4. Abrir y jugar:</strong> Inicia sesión con tus credenciales y comienza a jugar de inmediato.",
      "steps.btnKeys": "Obtener clave de acceso",
      "footer.desc": "Portal oficial del servidor privado EUXISS Free Fire — alto rendimiento, estabilidad y seguridad.",
      "footer.portals": "Portales",
      "footer.platforms": "Plataformas",
      "footer.community": "Comunidad",
      "footer.legal": "Legal",
      "footer.home": "Inicio",
      "footer.download": "Descargar APK",
      "footer.keys": "Claves de acceso",
      "footer.signIn": "Iniciar sesión",
      "footer.register": "Registrar cuenta",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Comunidad Discord",
      "footer.faq": "Preguntas frecuentes",
      "footer.keyMgmt": "Gestión de claves",
      "footer.privacy": "Política de privacidad",
      "footer.terms": "Términos de servicio",
      "footer.cookies": "Política de cookies",
      "footer.privacyChoices": "Preferencias de privacidad",
      "footer.builtOpen": "Construido en código abierto",
      "footer.disclaimer": "Proyecto comunitario independiente — no afiliado a <strong>Garena</strong> ni <strong>Free Fire</strong>.",
      "footer.copyright": "&copy; 2025 EUXISS Server. Todos los derechos reservados."
    },
    "pt-br": {
      "meta.title": "Baixar Servidor Privado Free Fire | Cliente EUXISS APK / XAPK",
      "meta.description": "Baixe o cliente do servidor privado EUXISS Free Fire APK / XAPK — link direto de alta velocidade.",
      "nav.login": "Entrar",
      "nav.register": "Cadastrar",
      "nav.home": "Início",
      "nav.keys": "Chaves",
      "hero.badge": "Build personalizada",
      "hero.title": "Baixar servidor EUXISS",
      "hero.desc": "Baixe o cliente oficial modificado do servidor privado EUXISS e aproveite todos os recursos exclusivos",
      "meta.version": "Versão",
      "meta.size": "Tamanho",
      "meta.system": "Sistema",
      "dl.optionsTitle": "Opções de Download Direto",
      "dl.btnMain": "Baixar Euxiss Server 2022 (XAPK)",
      "dl.notice": "<strong>Nota:</strong> Após instalar o aplicativo, você precisará de uma Chave de Acesso para fazer login.",
      "steps.title": "Como Instalar",
      "steps.s1": "<strong>1. Baixar APK:</strong> Clique no botão de download direto acima para salvar o arquivo.",
      "steps.s2": "<strong>2. Permitir Instalação:</strong> Ative 'Fontes desconhecidas' nas configurações do seu celular.",
      "steps.s3": "<strong>3. Obter Chave:</strong> Acesse a página de Chaves para resgatar sua chave de acesso.",
      "steps.s4": "<strong>4. Abrir e Jogar:</strong> Faça login com suas credenciais e comece a jogar agora mesmo.",
      "steps.btnKeys": "Obter Chave de Acesso",
      "footer.desc": "Portal oficial do servidor privado EUXISS Free Fire — máximo desempenho, estabilidade e segurança.",
      "footer.portals": "Portais",
      "footer.platforms": "Plataformas",
      "footer.community": "Comunidade",
      "footer.legal": "Legal",
      "footer.home": "Início",
      "footer.download": "Baixar APK",
      "footer.keys": "Chaves de Acesso",
      "footer.signIn": "Entrar",
      "footer.register": "Criar Conta",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Comunidade Discord",
      "footer.faq": "FAQ e Ajuda",
      "footer.keyMgmt": "Gerenciamento de Chaves",
      "footer.privacy": "Política de Privacidade",
      "footer.terms": "Termos de Serviço",
      "footer.cookies": "Política de Cookies",
      "footer.privacyChoices": "Preferências de Privacidade",
      "footer.builtOpen": "Desenvolvido em código aberto",
      "footer.disclaimer": "Projeto comunitário independente — sem vínculo com a <strong>Garena</strong> ou <strong>Free Fire</strong>.",
      "footer.copyright": "&copy; 2025 EUXISS Server. Todos os direitos reservados."
    },
    it: {
      "meta.title": "Scarica Server Privato Free Fire | Client EUXISS APK / XAPK",
      "meta.description": "Scarica il client del server privato EUXISS Free Fire APK / XAPK — download diretto e veloce.",
      "nav.login": "Accedi",
      "nav.register": "Registrati",
      "nav.home": "Home",
      "nav.keys": "Chiavi",
      "hero.badge": "Build personalizzata",
      "hero.title": "Scarica server EUXISS",
      "hero.desc": "Ottieni il client ufficiale del server privato EUXISS e goditi tutte le funzioni esclusive",
      "meta.version": "Versione",
      "meta.size": "Dimensione",
      "meta.system": "Sistema",
      "dl.optionsTitle": "Opzioni di Download Diretto",
      "dl.btnMain": "Scarica Euxiss Server 2022 (XAPK)",
      "dl.notice": "<strong>Nota:</strong> Dopo aver installato l'app, avrai bisogno di una Chiave di Accesso per accedere.",
      "steps.title": "Come installare",
      "steps.s1": "<strong>1. Scarica APK:</strong> Clicca sul pulsante di download diretto per salvare il file.",
      "steps.s2": "<strong>2. Consenti installazione:</strong> Abilita 'Origini sconosciute' nelle impostazioni di sicurezza.",
      "steps.s3": "<strong>3. Ottieni chiave:</strong> Visita la pagina delle Chiavi per ricevere la tua chiave di accesso.",
      "steps.s4": "<strong>4. Avvia e gioca:</strong> Accedi con il tuo account e inizia a giocare subito.",
      "steps.btnKeys": "Ottieni Chiave di Accesso",
      "footer.desc": "Portale ufficiale del server privato EUXISS Free Fire — alte prestazioni, stabilità e sicurezza.",
      "footer.portals": "Portali",
      "footer.platforms": "Piattaforme",
      "footer.community": "Community",
      "footer.legal": "Legale",
      "footer.home": "Home",
      "footer.download": "Scarica APK",
      "footer.keys": "Chiavi di accesso",
      "footer.signIn": "Accedi",
      "footer.register": "Registra account",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Community Discord",
      "footer.faq": "FAQ e Supporto",
      "footer.keyMgmt": "Gestione chiavi",
      "footer.privacy": "Informativa sulla privacy",
      "footer.terms": "Termini di servizio",
      "footer.cookies": "Cookie policy",
      "footer.privacyChoices": "Scelte di privacy",
      "footer.builtOpen": "Sviluppato in open source",
      "footer.disclaimer": "Progetto indipendente della community — non affiliato a <strong>Garena</strong> o <strong>Free Fire</strong>.",
      "footer.copyright": "&copy; 2025 EUXISS Server. Tutti i diritti riservati."
    },
    tr: {
      "meta.title": "Free Fire Özel Sunucu İndir | EUXISS İstemci APK / XAPK",
      "meta.description": "EUXISS Free Fire Özel Sunucu İstemcisi APK / XAPK İndir — Hızlı doğrudan bağlantı.",
      "nav.login": "Giriş Yap",
      "nav.register": "Kayıt Ol",
      "nav.home": "Ana Sayfa",
      "nav.keys": "Anahtarlar",
      "hero.badge": "Özel Sürüm",
      "hero.title": "EUXISS Sunucusunu İndir",
      "hero.desc": "EUXISS Özel Sunucusu için resmi istemciyi indirin ve tüm özel özelliklerin tadını çıkarın",
      "meta.version": "Sürüm",
      "meta.size": "Boyut",
      "meta.system": "Sistem",
      "dl.optionsTitle": "Doğrudan İndirme Seçenekleri",
      "dl.btnMain": "Euxiss Server 2022 İndir (XAPK)",
      "dl.notice": "<strong>Not:</strong> Uygulamayı yükledikten sonra sunucuya giriş yapmak için bir Erişim Anahtarı gerekecektir.",
      "steps.title": "Nasıl Kurulur",
      "steps.s1": "<strong>1. APK İndir:</strong> Dosyayı cihazınıza kaydetmek için doğrudan indirme butonuna tıklayın.",
      "steps.s2": "<strong>2. Yüklemeye İzin Ver:</strong> Güvenlik ayarlarından 'Bilinmeyen kaynaklara izin ver' seçeneğini açın.",
      "steps.s3": "<strong>3. Anahtar Al:</strong> Erişim anahtarınızı almak için Anahtarlar sayfasını ziyaret edin.",
      "steps.s4": "<strong>4. Başlat ve Oyna:</strong> Bilgilerinizle giriş yapın ve hemen oynamaya başlayın.",
      "steps.btnKeys": "Erişim Anahtarı Al",
      "footer.desc": "EUXISS Free Fire Özel Sunucusu resmi portalı — yüksek performans, kararlılık ve güvenlik.",
      "footer.portals": "Portallar",
      "footer.platforms": "Platformlar",
      "footer.community": "Topluluk",
      "footer.legal": "Yasal",
      "footer.home": "Ana Sayfa",
      "footer.download": "APK İndir",
      "footer.keys": "Erişim Anahtarları",
      "footer.signIn": "Giriş Yap",
      "footer.register": "Kayıt Ol",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (PC)",
      "footer.ldplayer": "LDPlayer (PC)",
      "footer.discord": "Discord Topluluğu",
      "footer.faq": "SSS ve Yardım",
      "footer.keyMgmt": "Anahtar Yönetimi",
      "footer.privacy": "Gizlilik Politikası",
      "footer.terms": "Hizmet Koşulları",
      "footer.cookies": "Çerez Politikası",
      "footer.privacyChoices": "Gizlilik Tercihleri",
      "footer.builtOpen": "Açık kaynak olarak geliştirildi",
      "footer.disclaimer": "Bağımsız topluluk projesi — <strong>Garena</strong> veya <strong>Free Fire</strong> ile bağlantılı değildir.",
      "footer.copyright": "&copy; 2025 EUXISS Server. Tüm hakları saklıdır."
    },
    ar: {
      "meta.title": "تحميل سيرفر فري فاير الخاص | عميل EUXISS APK / XAPK",
      "meta.description": "تحميل عميل سيرفر فري فاير الخاص EUXISS Free Fire APK / XAPK — رابط مباشر وفائق السرعة لأندرويد والكمبيوتر.",
      "nav.login": "تسجيل الدخول",
      "nav.register": "إنشاء حساب",
      "nav.home": "الرئيسية",
      "nav.keys": "المفاتيح",
      "hero.badge": "إصدار مخصص",
      "hero.title": "تحميل سيرفر EUXISS",
      "hero.desc": "احصل على العميل الرسمي المعدل لسيرفر EUXISS الخاص واستمتع بجميع المزايا الحصرية واللعب بدون قيود",
      "meta.version": "الإصدار",
      "meta.size": "الحجم",
      "meta.system": "النظام",
      "dl.optionsTitle": "خيارات التحميل المباشر",
      "dl.btnMain": "تحميل سيرفر Euxiss 2022 (XAPK)",
      "dl.notice": "<strong>ملاحظة:</strong> بعد تثبيت اللعبة، ستحتاج إلى مفتاح وصول لتسجيل الدخول إلى السيرفر الخاص.",
      "steps.title": "طريقة التثبيت",
      "steps.s1": "<strong>1. تحميل ملف APK:</strong> اضغط على زر التحميل المباشر أعلاه لحفظ الملف على جهازك.",
      "steps.s2": "<strong>2. السماح بالتثبيت:</strong> قم بتفعيل خيار 'تثبيت التطبيقات من مصادر غير معروفة' في إعدادات الأمان.",
      "steps.s3": "<strong>3. استخراج المفتاح:</strong> توجه إلى صفحة المفاتيح لتوليد مفتاح الوصول الخاص بك.",
      "steps.s4": "<strong>4. التشغيل والبدء:</strong> افتح اللعبة وسجل الدخول بمفتاحك واستمتع بأقل بينج ممكن.",
      "steps.btnKeys": "الحصول على مفتاح الوصول",
      "footer.desc": "البوابة الرسمية لسيرفر فري فاير الخاص EUXISS — أداء فائق، استقرار تام وأمان متقدم.",
      "footer.portals": "البوابات",
      "footer.platforms": "المنصات",
      "footer.community": "المجتمع",
      "footer.legal": "قانوني",
      "footer.home": "الرئيسية",
      "footer.download": "تحميل APK",
      "footer.keys": "مفاتيح الوصول",
      "footer.signIn": "تسجيل الدخول",
      "footer.register": "إنشاء حساب",
      "footer.androidApk": "Android APK",
      "footer.bluestacks": "BlueStacks (حاسوب)",
      "footer.ldplayer": "LDPlayer (حاسوب)",
      "footer.discord": "مجتمع Discord",
      "footer.faq": "الأسئلة الشائعة والدعم",
      "footer.keyMgmt": "إدارة المفاتيح",
      "footer.privacy": "سياسة الخصوصية",
      "footer.terms": "شروط الخدمة",
      "footer.cookies": "سياسة ملفات تعريف الارتباط",
      "footer.privacyChoices": "خيارات الخصوصية",
      "footer.builtOpen": "مطور مفتوح المصدر",
      "footer.disclaimer": "مشروع مجتمعي مستقل — غير تابع لشركة <strong>Garena</strong> أو لعبة <strong>Free Fire</strong>.",
      "footer.copyright": "&copy; 2025 سيرفر EUXISS. جميع الحقوق محفوظة."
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

  function setText(id, text) {
    var el = document.getElementById(id);
    if (el && text) el.textContent = text;
  }

  function setHtml(id, html) {
    var el = document.getElementById(id);
    if (el && html) el.innerHTML = html;
  }

  function applyTranslations(locale) {
    var dict = DICT[locale];
    if (!dict) return;

    if (dict["meta.title"]) document.title = dict["meta.title"];
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && dict["meta.description"]) metaDesc.setAttribute("content", dict["meta.description"]);

    setText("navLoginTxt", dict["nav.login"]);
    setText("navRegisterTxt", dict["nav.register"]);
    setText("mNavHomeTxt", dict["nav.home"]);
    setText("mNavKeysTxt", dict["nav.keys"]);
    setText("mNavLoginTxt", dict["nav.login"]);
    setText("mNavRegisterTxt", dict["nav.register"]);

    setText("dlBadge", dict["hero.badge"]);
    setText("dlTitle", dict["hero.title"]);
    setText("dlDesc", dict["hero.desc"]);

    setText("lblVer", dict["meta.version"]);
    setText("lblSize", dict["meta.size"]);
    setText("lblOS", dict["meta.system"]);

    setText("dlOptionsTitle", dict["dl.optionsTitle"]);
    setText("btnDlDirectTxt", dict["dl.btnMain"]);
    setHtml("dlNotice", dict["dl.notice"]);

    setText("stepsTitle", dict["steps.title"]);
    setHtml("step1", dict["steps.s1"]);
    setHtml("step2", dict["steps.s2"]);
    setHtml("step3", dict["steps.s3"]);
    setHtml("step4", dict["steps.s4"]);
    setText("btnStepKeysTxt", dict["steps.btnKeys"]);

    // Footer
    var footerDesc = document.querySelector(".sub-footer-desc");
    if (footerDesc && dict["footer.desc"]) footerDesc.textContent = dict["footer.desc"];

    var cols = document.querySelectorAll(".sub-footer-col h5");
    if (cols.length >= 4) {
      if (dict["footer.portals"]) cols[0].textContent = dict["footer.portals"];
      if (dict["footer.platforms"]) cols[1].textContent = dict["footer.platforms"];
      if (dict["footer.community"]) cols[2].textContent = dict["footer.community"];
      if (dict["footer.legal"]) cols[3].textContent = dict["footer.legal"];
    }

    var footerLinks = document.querySelectorAll(".sub-footer-col ul li a");
    var linkKeys = [
      "footer.home", "footer.download", "footer.keys", "footer.signIn", "footer.register",
      "footer.androidApk", "footer.bluestacks", "footer.ldplayer",
      "footer.discord", "footer.faq", "footer.keyMgmt",
      "footer.privacy", "footer.terms", "footer.cookies"
    ];
    for (var i = 0; i < footerLinks.length && i < linkKeys.length; i++) {
      var k = linkKeys[i];
      if (k && dict[k] && footerLinks[i]) {
        footerLinks[i].textContent = dict[k];
      }
    }

    var fChoices = document.getElementById("fPrivacyChoices");
    if (fChoices && dict["footer.privacyChoices"]) fChoices.textContent = dict["footer.privacyChoices"];

    var fBuilt = document.querySelector(".foot-bar-left span:first-child");
    if (fBuilt && dict["footer.builtOpen"]) fBuilt.textContent = dict["footer.builtOpen"];

    var fDisc = document.querySelector(".foot-bottom-row p:first-child");
    if (fDisc && dict["footer.disclaimer"]) fDisc.innerHTML = dict["footer.disclaimer"];

    var fCopy = document.querySelector(".foot-bottom-row p:last-child");
    if (fCopy && dict["footer.copyright"]) fCopy.innerHTML = dict["footer.copyright"];
  }

  function init() {
    var locale = resolveLocale();
    var html = document.documentElement;

    html.setAttribute("lang", locale === "pt-br" ? "pt-BR" : locale);
    html.setAttribute("dir", RTL[locale] ? "rtl" : "ltr");

    if (locale !== "en") {
      applyTranslations(locale);
    }

    try {
      window.dispatchEvent(new CustomEvent("i18n:langchange", { detail: { lang: locale } }));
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
