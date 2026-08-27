/* eslint-disable */
/**
 * Site Privacy & Cookie Settings - Multilingual i18n Edition
 * ----------------------------------------------------------------------
 * Supports all 12 locales: en, zh, ja, ko, de, fr, ru, es, pt-br, it, tr, ar.
 * Dynamically switches when page locale changes.
 *
 * Public API (window.CookieConsent / window.SitePreferences):
 *   .openPreferences()   -> open the customize modal
 *   .acceptAll()         -> accept all categories
 *   .rejectAll()         -> reject all optional categories
 *   .savePreferences(p)  -> save a specific choice
 *   .getConsent()        -> current stored consent object, or null
 *   .hasConsent(cat)     -> boolean for category
 *   .resetConsent()      -> clears consent + re-shows banner
 *   .setLanguage(lang)   -> switch banner & modal language immediately
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'site_cookie_consent';
  var CONSENT_VERSION = '2.0';
  var EXPIRY_DAYS = 180;
  var EXPIRY_MS = EXPIRY_DAYS * 24 * 60 * 60 * 1000;

  var COOKIE_POLICY_URL = '/legal/cookie-policy';
  var PRIVACY_POLICY_URL = '/legal/privacy-policy';
  var TERMS_URL = '/legal/terms-of-service';

  var _memoryConsent = null;

  var DICT = {
    en: {
      bannerTitle: "Cookie settings",
      bannerDesc: "We use cookies to deliver and improve our services, analyze site usage, and if you agree, to customize or personalize your experience and market our services to you. You can read our <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Cookie Policy</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Privacy Policy</a>, and <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Terms of Service</a>.",
      bannerCustomize: "Customize Cookie Settings",
      bannerReject: "Reject All Cookies",
      bannerAccept: "Accept All Cookies",
      modalTitle: "Cookie settings",
      modalClose: "Close cookie preferences",
      modalIntro: "Choose which cookies we're allowed to use. Necessary cookies are always on because the site can't function without them. Learn more in our <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Cookie Policy</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Privacy Policy</a>, and <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Terms of Service</a>.",
      alwaysActive: "Always Active",
      optional: "Optional",
      necessaryName: "Strictly Necessary Cookies",
      necessaryDesc: "These cookies are necessary for the website to function and cannot be switched off in our systems. They are usually only set in response to actions made by you which amount to a request for services, such as setting your privacy preferences, logging in or filling in forms. You can set your browser to block or alert you about these cookies, but some parts of the site will not then work. These cookies do not store any personally identifiable information.",
      targetingName: "Targeting Cookies",
      targetingDesc: "These cookies may be set through our site by our advertising partners. They may be used by those companies to build a profile of your interests and show you relevant adverts on other sites. They do not store directly personal information, but are based on uniquely identifying your browser and internet device. If you do not allow these cookies, you will experience less targeted advertising.",
      functionalName: "Functional Cookies",
      functionalDesc: "These cookies enable the website to provide enhanced functionality and personalisation. They may be set by us or by third party providers whose services we have added to our pages. If you do not allow these cookies then some or all of these services may not function properly.",
      performanceName: "Performance Cookies",
      performanceDesc: "These cookies allow us to count visits and traffic sources so we can measure and improve the performance of our site. They help us to know which pages are the most and least popular and see how visitors move around the site. All information these cookies collect is aggregated and therefore anonymous. If you do not allow these cookies we will not know when you have visited our site, and will not be able to monitor its performance.",
      modalReject: "Reject All",
      modalSave: "Save Preferences"
    },
    ar: {
      bannerTitle: "إعدادات ملفات تعريف الارتباط",
      bannerDesc: "نحن نستخدم ملفات تعريف الارتباط لتقديم خدماتنا وتحسينها، وتحليل استخدام الموقع، وإذا وافقت، لتخصيص تجربتك. يمكنك قراءة <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">سياسة الكوكيز</a> و <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">سياسة الخصوصية</a> و <a href=\"" + TERMS_URL + "\" class=\"sp-link\">شروط الخدمة</a>.",
      bannerCustomize: "تخصيص إعدادات الكوكيز",
      bannerReject: "رفض جميع الكوكيز",
      bannerAccept: "قبول جميع الكوكيز",
      modalTitle: "إعدادات ملفات تعريف الارتباط",
      modalClose: "إغلاق تفضيلات الكوكيز",
      modalIntro: "اختر ملفات تعريف الارتباط المسموح لنا باستخدامها. ملفات تعريف الارتباط الضرورية مفعلة دائماً لأن الموقع لا يمكنه العمل بدونها. تعرف على المزيد في <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">سياسة الكوكيز</a> و <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">سياسة الخصوصية</a> و <a href=\"" + TERMS_URL + "\" class=\"sp-link\">شروط الخدمة</a>.",
      alwaysActive: "مفعلة دائماً",
      optional: "اختياري",
      necessaryName: "ملفات تعريف الارتباط الضرورية للغاية",
      necessaryDesc: "تعد هذه الملفات ضرورية لتشغيل الموقع ولا يمكن إيقافها في أنظمتنا. يتم تعيينها عادةً استجابة لإجراءات اتخذتها مثل تسجيل الدخول أو إعداد التفضيلات أو ملء النماذج. لا تخزن هذه الملفات أي معلومات تعريف شخصية.",
      targetingName: "ملفات تعريف الارتباط الإعلانية والاستهداف",
      targetingDesc: "تساعد هذه الملفات في بناء ملف تعريف لاهتماماتك. إذا لم تسمح بها، فستتلقى إعلانات أقل استهدافاً وملاءمة.",
      functionalName: "ملفات تعريف الارتباط الوظيفية",
      functionalDesc: "تتيح هذه الملفات للموقع تقديم وظائف محسنة وتخصيص تجربة المستخدم وحفظ الإعدادات المفضلة مثل الوضع الداكن.",
      performanceName: "ملفات تعريف ارتباط الأداء والتحليلات",
      performanceDesc: "تسمح لنا هذه الملفات بحساب الزيارات ومصادر حركة المرور لقياس أداء موقعنا وتحسينه. جميع المعلومات مجمعة ومجهولة الهوية بالكامل.",
      modalReject: "رفض الكل",
      modalSave: "حفظ التفضيلات"
    },
    zh: {
      bannerTitle: "Cookie 设置",
      bannerDesc: "我们使用 Cookie 来提供和改进服务、分析网站使用情况，并在您同意的情况下个性化您的体验。您可以阅读我们的 <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Cookie 政策</a>、<a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">隐私政策</a> 和 <a href=\"" + TERMS_URL + "\" class=\"sp-link\">服务条款</a>。",
      bannerCustomize: "自定义 Cookie 设置",
      bannerReject: "拒绝所有 Cookie",
      bannerAccept: "接受所有 Cookie",
      modalTitle: "Cookie 设置",
      modalClose: "关闭 Cookie 偏好",
      modalIntro: "选择允许我们使用的 Cookie。必要 Cookie 始终开启，因为网站运行需要它们。如需了解更多信息，请参阅我们的 <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Cookie 政策</a>、<a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">隐私政策</a> 和 <a href=\"" + TERMS_URL + "\" class=\"sp-link\">服务条款</a>。",
      alwaysActive: "始终激活",
      optional: "可选",
      necessaryName: "绝对必要的 Cookie",
      necessaryDesc: "这些 Cookie 是网站运行所必需的，无法在我们的系统中关闭。它们通常仅在响应您要求服务的操作（如设置隐私偏好、登录或填写表单）时设置。",
      targetingName: "定向与广告 Cookie",
      targetingDesc: "用于构建您的兴趣画像并展示相关内容。如果您不允许这些 Cookie，您将体验到较少针对性的广告。",
      functionalName: "功能性 Cookie",
      functionalDesc: "使网站能够提供增强的功能和个性化体验（如深色模式）。如果禁用，部分服务可能无法正常工作。",
      performanceName: "性能与分析 Cookie",
      performanceDesc: "允许我们统计访问量和流量来源，以便衡量和改进网站性能。收集的所有信息均为汇总和匿名的。",
      modalReject: "拒绝全部",
      modalSave: "保存设置"
    },
    ja: {
      bannerTitle: "Cookie の設定",
      bannerDesc: "当サイトでは、サービスの提供・向上、利用状況の分析、カスタマイズのために Cookie を使用しています。<a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Cookie ポリシー</a>、<a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">プライバシーポリシー</a>、<a href=\"" + TERMS_URL + "\" class=\"sp-link\">利用規約</a>をご確認ください。",
      bannerCustomize: "Cookie 設定のカスタマイズ",
      bannerReject: "すべての Cookie を拒否",
      bannerAccept: "すべての Cookie を同意",
      modalTitle: "Cookie の設定",
      modalClose: "Cookie 設定を閉じる",
      modalIntro: "使用を許可する Cookie を選択してください。必須 Cookie はサイト動作に不可欠なため常に有効です。詳細は <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Cookie ポリシー</a>、<a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">プライバシーポリシー</a>、<a href=\"" + TERMS_URL + "\" class=\"sp-link\">利用規約</a>をご覧ください。",
      alwaysActive: "常に有効",
      optional: "任意",
      necessaryName: "必須 Cookie",
      necessaryDesc: "ウェブサイトが正常に機能するために不可欠な Cookie であり、オフにすることはできません。ログインや設定保存などに使用されます。",
      targetingName: "ターゲティング Cookie",
      targetingDesc: "関心に合わせた広告やコンテンツの表示に使用されます。無効にすると関連性の低い広告が表示されます。",
      functionalName: "機能性 Cookie",
      functionalDesc: "ダークモードや設定の保存など、快適な機能を提供します。無効にすると一部機能が正しく動作しない場合があります。",
      performanceName: "パフォーマンス Cookie",
      performanceDesc: "アクセス状況を匿名で分析し、サイト改善に役立てます。個人を特定する情報は含まれません。",
      modalReject: "すべて拒否",
      modalSave: "設定を保存"
    },
    ko: {
      bannerTitle: "쿠키 설정",
      bannerDesc: "당사는 서비스 제공 및 개선, 사이트 이용 분석, 그리고 동의 시 맞춤형 경험 제공을 위해 쿠키를 사용합니다. <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">쿠키 정책</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">개인정보 처리방침</a>, <a href=\"" + TERMS_URL + "\" class=\"sp-link\">서비스 약관</a>을 확인하세요.",
      bannerCustomize: "쿠키 설정 사용자 지정",
      bannerReject: "모든 쿠키 거부",
      bannerAccept: "모든 쿠키 수락",
      modalTitle: "쿠키 설정",
      modalClose: "쿠키 설정 닫기",
      modalIntro: "사용을 허용할 쿠키를 선택하세요. 필수 쿠키는 사이트 작동에 꼭 필요하므로 항상 활성화됩니다. 자세한 내용은 <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">쿠키 정책</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">개인정보 처리방침</a>, <a href=\"" + TERMS_URL + "\" class=\"sp-link\">서비스 약관</a>을 참조하십시오.",
      alwaysActive: "항상 활성",
      optional: "선택 사항",
      necessaryName: "필수 쿠키",
      necessaryDesc: "웹사이트 기능 작동에 필수적인 쿠키로 시스템에서 끌 수 없습니다. 개인 식별 정보는 저장되지 않습니다.",
      targetingName: "타겟팅 쿠키",
      targetingDesc: "관심사에 맞는 콘텐츠와 광고를 제공하기 위해 사용됩니다.",
      functionalName: "기능 쿠키",
      functionalDesc: "향상된 기능 및 개인 맞춤화(다크 모드 등)를 제공합니다.",
      performanceName: "성능 및 분석 쿠키",
      performanceDesc: "방문자 수와 트래픽 소스를 파악하여 사이트 성능을 측정하고 개선합니다. 모든 정보는 익명으로 수집됩니다.",
      modalReject: "모두 거부",
      modalSave: "설정 저장"
    },
    de: {
      bannerTitle: "Cookie-Einstellungen",
      bannerDesc: "Wir verwenden Cookies, um unsere Dienste bereitzustellen und zu verbessern, die Nutzung zu analysieren und Ihr Erlebnis anzupassen. Lesen Sie unsere <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Cookie-Richtlinie</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Datenschutzerklärung</a> und <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Nutzungsbedingungen</a>.",
      bannerCustomize: "Cookie-Einstellungen anpassen",
      bannerReject: "Alle Cookies ablehnen",
      bannerAccept: "Alle Cookies akzeptieren",
      modalTitle: "Cookie-Einstellungen",
      modalClose: "Cookie-Einstellungen schließen",
      modalIntro: "Wählen Sie, welche Cookies wir verwenden dürfen. Notwendige Cookies sind immer aktiv. Weitere Informationen in unserer <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Cookie-Richtlinie</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Datenschutzerklärung</a> und <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Nutzungsbedingungen</a>.",
      alwaysActive: "Immer aktiv",
      optional: "Optional",
      necessaryName: "Unbedingt erforderliche Cookies",
      necessaryDesc: "Diese Cookies sind für die Funktion der Website erforderlich und können in unseren Systemen nicht deaktiviert werden.",
      targetingName: "Marketing-Cookies",
      targetingDesc: "Werden verwendet, um ein Profil Ihrer Interessen zu erstellen und relevante Werbung anzuzeigen.",
      functionalName: "Funktionale Cookies",
      functionalDesc: "Ermöglichen erweiterte Funktionen und Personalisierung (z. B. Dark Mode).",
      performanceName: "Leistungs-Cookies",
      performanceDesc: "Ermöglichen die Zählung von Besuchen zur Messung und Verbesserung der Website-Leistung.",
      modalReject: "Alle ablehnen",
      modalSave: "Einstellungen speichern"
    },
    fr: {
      bannerTitle: "Paramètres des cookies",
      bannerDesc: "Nous utilisons des cookies pour fournir et améliorer nos services, analyser l'utilisation du site et personnaliser votre expérience. Consultez notre <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Politique des cookies</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Politique de confidentialité</a> et nos <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Conditions d'utilisation</a>.",
      bannerCustomize: "Personnaliser les cookies",
      bannerReject: "Tout refuser",
      bannerAccept: "Tout accepter",
      modalTitle: "Paramètres des cookies",
      modalClose: "Fermer les préférences de cookies",
      modalIntro: "Choisissez les cookies autorisés. Les cookies nécessaires sont toujours activés. Pour en savoir plus, consultez notre <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Politique des cookies</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Politique de confidentialité</a> et nos <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Conditions d'utilisation</a>.",
      alwaysActive: "Toujours actif",
      optional: "Facultatif",
      necessaryName: "Cookies strictement nécessaires",
      necessaryDesc: "Ces cookies sont nécessaires au fonctionnement du site et ne peuvent pas être désactivés.",
      targetingName: "Cookies de ciblage",
      targetingDesc: "Utilisés pour établir un profil de vos intérêts et afficher des publicités pertinentes.",
      functionalName: "Cookies fonctionnels",
      functionalDesc: "Permettent d'offrir des fonctionnalités améliorées et une personnalisation (ex. mode sombre).",
      performanceName: "Cookies de performance",
      performanceDesc: "Nous permettent de mesurer et d'améliorer les performances du site de manière anonyme.",
      modalReject: "Tout refuser",
      modalSave: "Enregistrer les préférences"
    },
    es: {
      bannerTitle: "Configuración de cookies",
      bannerDesc: "Utilizamos cookies para ofrecer y mejorar nuestros servicios, analizar el uso del sitio y personalizar su experiencia. Consulte nuestra <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Política de cookies</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Política de privacidad</a> y <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Términos de servicio</a>.",
      bannerCustomize: "Personalizar cookies",
      bannerReject: "Rechazar todas",
      bannerAccept: "Aceptar todas",
      modalTitle: "Configuración de cookies",
      modalClose: "Cerrar preferencias",
      modalIntro: "Elija qué cookies nos permite utilizar. Las cookies necesarias siempre están activas. Más información en nuestra <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Política de cookies</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Política de privacidad</a> y <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Términos de servicio</a>.",
      alwaysActive: "Siempre activo",
      optional: "Opcional",
      necessaryName: "Cookies estrictamente necesarias",
      necessaryDesc: "Estas cookies son necesarias para el funcionamiento del sitio y no se pueden desactivar.",
      targetingName: "Cookies de publicidad",
      targetingDesc: "Se utilizan para crear un perfil de sus intereses y mostrar anuncios relevantes.",
      functionalName: "Cookies funcionales",
      functionalDesc: "Permiten una funcionalidad mejorada y personalización (como modo oscuro).",
      performanceName: "Cookies de rendimiento",
      performanceDesc: "Permiten contar visitas y fuentes de tráfico para medir y mejorar el rendimiento.",
      modalReject: "Rechazar todo",
      modalSave: "Guardar preferencias"
    },
    "pt-br": {
      bannerTitle: "Configurações de cookies",
      bannerDesc: "Usamos cookies para fornecer e melhorar nossos serviços, analisar o uso e personalizar sua experiência. Leia nossa <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Política de Cookies</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Política de Privacidade</a> e <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Termos de Serviço</a>.",
      bannerCustomize: "Personalizar Cookies",
      bannerReject: "Rejeitar Todos",
      bannerAccept: "Aceitar Todos",
      modalTitle: "Configurações de cookies",
      modalClose: "Fechar preferências",
      modalIntro: "Escolha quais cookies podemos usar. Cookies necessários estão sempre ativos. Saiba mais em nossa <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Política de Cookies</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Política de Privacidade</a> e <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Termos de Serviço</a>.",
      alwaysActive: "Sempre ativo",
      optional: "Opcional",
      necessaryName: "Cookies estritamente necessários",
      necessaryDesc: "Essenciais para o funcionamento do site e não podem ser desativados.",
      targetingName: "Cookies de direcionamento",
      targetingDesc: "Usados para criar um perfil de seus interesses e exibir anúncios relevantes.",
      functionalName: "Cookies funcionais",
      functionalDesc: "Permitem recursos aprimorados e personalização (como tema escuro).",
      performanceName: "Cookies de desempenho",
      performanceDesc: "Permitem medir e melhorar o desempenho do site de forma anônima.",
      modalReject: "Rejeitar Todos",
      modalSave: "Salvar Preferências"
    },
    ru: {
      bannerTitle: "Настройки файлов cookie",
      bannerDesc: "Мы используем cookie для предоставления и улучшения услуг, анализа использования сайта и персонализации контента. Ознакомьтесь с нашей <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Политикой cookie</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Политикой конфиденциальности</a> и <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Условиями использования</a>.",
      bannerCustomize: "Настроить файлы cookie",
      bannerReject: "Отклонить все",
      bannerAccept: "Принять все",
      modalTitle: "Настройки файлов cookie",
      modalClose: "Закрыть настройки",
      modalIntro: "Выберите, какие файлы cookie разрешено использовать. Обязательные cookie всегда активны. Подробнее в нашей <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Политике cookie</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Политике конфиденциальности</a> и <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Условиях использования</a>.",
      alwaysActive: "Всегда активно",
      optional: "Необязательно",
      necessaryName: "Строго обязательные cookie",
      necessaryDesc: "Необходимы для работы веб-сайта и не могут быть отключены в наших системах.",
      targetingName: "Целевые cookie",
      targetingDesc: "Используются для создания профиля интересов и показа релевантной рекламы.",
      functionalName: "Функциональные cookie",
      functionalDesc: "Обеспечивают расширенные функции и персонализацию (например, тёмную тему).",
      performanceName: "Эксплуатационные cookie",
      performanceDesc: "Позволяют анонимно анализировать посещаемость для оптимизации работы сайта.",
      modalReject: "Отклонить всё",
      modalSave: "Сохранить настройки"
    },
    it: {
      bannerTitle: "Impostazioni cookie",
      bannerDesc: "Utilizziamo i cookie per fornire e migliorare i nostri servizi, analizzare l'uso del sito e personalizzare la tua esperienza. Consulta la nostra <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Cookie Policy</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Informativa sulla Privacy</a> e i <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Termini di Servizio</a>.",
      bannerCustomize: "Personalizza cookie",
      bannerReject: "Rifiuta tutti",
      bannerAccept: "Accetta tutti",
      modalTitle: "Impostazioni cookie",
      modalClose: "Chiudi preferenze",
      modalIntro: "Scegli quali cookie consentire. I cookie necessari sono sempre attivi. Maggiori informazioni nella nostra <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Cookie Policy</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Informativa sulla Privacy</a> e nei <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Termini di Servizio</a>.",
      alwaysActive: "Sempre attivo",
      optional: "Opzionale",
      necessaryName: "Cookie strettamente necessari",
      necessaryDesc: "Questi cookie sono necessari per il funzionamento del sito e non possono essere disattivati.",
      targetingName: "Cookie di profilazione",
      targetingDesc: "Utilizzati per creare un profilo dei tuoi interessi e mostrarti annunci pertinenti.",
      functionalName: "Cookie funzionali",
      functionalDesc: "Consentono funzionalità avanzate e personalizzazione (come il tema scuro).",
      performanceName: "Cookie di prestazione",
      performanceDesc: "Consentono di misurare e migliorare le prestazioni del sito in modo anonimo.",
      modalReject: "Rifiuta tutti",
      modalSave: "Salva preferenze"
    },
    tr: {
      bannerTitle: "Çerez ayarları",
      bannerDesc: "Hizmetlerimizi sunmak, geliştirmek, site kullanımını analiz etmek ve deneyiminizi kişiselleştirmek için çerezler kullanıyoruz. <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\" id=\"sp-policy-link\">Çerez Politikamızı</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Gizlilik Politikamızı</a> ve <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Hizmet Koşullarımızı</a> inceleyebilirsiniz.",
      bannerCustomize: "Çerezleri Özelleştir",
      bannerReject: "Tümünü Reddet",
      bannerAccept: "Tümünü Kabul Et",
      modalTitle: "Çerez ayarları",
      modalClose: "Çerez tercihlerini kapat",
      modalIntro: "Kullanımına izin verilen çerezleri seçin. Zorunlu çerezler sitenin çalışması için gereklidir ve her zaman açıktır. Ayrıntılar için <a href=\"" + COOKIE_POLICY_URL + "\" class=\"sp-link\">Çerez Politikası</a>, <a href=\"" + PRIVACY_POLICY_URL + "\" class=\"sp-link\">Gizlilik Politikası</a> ve <a href=\"" + TERMS_URL + "\" class=\"sp-link\">Hizmet Koşulları</a> sayfalarına bakın.",
      alwaysActive: "Her Zaman Etkin",
      optional: "İsteğe Bağlı",
      necessaryName: "Kesinlikle Gerekli Çerezler",
      necessaryDesc: "Web sitesinin çalışması için gereklidir ve sistemlerimizde kapatılamaz.",
      targetingName: "Hedefleme Çerezleri",
      targetingDesc: "İlgi alanlarınıza göre profil oluşturmak ve alakalı reklamlar göstermek için kullanılır.",
      functionalName: "İşlevsel Çerezler",
      functionalDesc: "Karanlık mod ve arayüz tercihleri gibi gelişmiş işlevler sağlar.",
      performanceName: "Performans Çerezleri",
      performanceDesc: "Ziyaretleri sayarak site performansını ölçmemizi ve iyileştirmemizi sağlar.",
      modalReject: "Tümünü Reddet",
      modalSave: "Tercihleri Kaydet"
    }
  };

  var _currentLocale = 'en';

  function resolveLocale() {
    var query = '';
    try {
      var match = window.location.search.match(/[?&]lang=([a-zA-Z-]+)/);
      if (match) query = match[1].toLowerCase();
    } catch (e) {}

    var stored = '';
    try {
      stored = (window.localStorage.getItem('user_lang') || window.localStorage.getItem('language') || '').toLowerCase();
    } catch (e) {}

    var docLang = (document.documentElement.lang || '').toLowerCase();
    var pathLang = (window.location.pathname.split('/')[1] || '').toLowerCase();

    var candidate = query || stored || pathLang || docLang || 'en';
    if (candidate === 'pt_br' || candidate === 'pt-br' || candidate === 'pt') candidate = 'pt-br';
    if (candidate === 'zh-cn' || candidate === 'zh_cn' || candidate === 'zh') candidate = 'zh';

    if (DICT[candidate]) return candidate;
    return 'en';
  }

  function getI18n() {
    _currentLocale = resolveLocale();
    return DICT[_currentLocale] || DICT.en;
  }

  function getRootDomain() {
    var host = window.location.hostname;
    if (!host || host === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(host)) {
      return '';
    }
    var parts = host.split('.');
    if (parts.length > 2) {
      return '.' + parts.slice(-2).join('.');
    }
    if (parts.length === 2) {
      return '.' + host;
    }
    return '';
  }

  function getCookie(name) {
    try {
      var match = document.cookie.match(new RegExp('(^|;\\s*)' + name + '=([^;]*)'));
      return match ? decodeURIComponent(match[2]) : null;
    } catch (e) {
      return null;
    }
  }

  function setCookie(name, value, days) {
    try {
      var rootDomain = getRootDomain();
      var domainAttr = rootDomain ? '; domain=' + rootDomain : '';
      var maxAge = days ? '; max-age=' + (days * 24 * 60 * 60) : '; max-age=' + (180 * 24 * 60 * 60);
      var secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = name + '=' + encodeURIComponent(value) + '; path=/' + domainAttr + maxAge + '; SameSite=Lax' + secure;
    } catch (e) {}
  }

  function deleteCookie(name) {
    try {
      var rootDomain = getRootDomain();
      var domainAttr = rootDomain ? '; domain=' + rootDomain : '';
      document.cookie = name + '=; path=/; max-age=0' + domainAttr;
    } catch (e) {}
  }

  function storageGet(key) {
    try {
      var cookieVal = getCookie(key);
      if (cookieVal !== null) {
        try { window.localStorage.setItem(key, cookieVal); } catch (e) {}
        try { window.sessionStorage.setItem(key, cookieVal); } catch (e) {}
        return cookieVal;
      }
    } catch (e) {}
    try {
      var v = window.localStorage.getItem(key);
      if (v !== null) return v;
    } catch (e) {}
    try {
      var v2 = window.sessionStorage.getItem(key);
      if (v2 !== null) return v2;
    } catch (e) {}
    return _memoryConsent;
  }

  function storageSet(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) {}
    try { window.sessionStorage.setItem(key, value); } catch (e) {}
    try { setCookie(key, value, EXPIRY_DAYS); } catch (e) {}
    _memoryConsent = value;
  }

  function safeParse(raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function readConsent() {
    var raw = storageGet(STORAGE_KEY);
    if (!raw) return null;

    var parsed = safeParse(raw);
    if (!parsed || typeof parsed !== 'object') return null;

    if (parsed.version !== CONSENT_VERSION) return null;

    if (parsed.updatedAt) {
      var updatedAt = new Date(parsed.updatedAt).getTime();
      if (!isNaN(updatedAt) && Date.now() - updatedAt > EXPIRY_MS) {
        return null;
      }
    }

    return parsed;
  }

  function writeConsent(partial) {
    var record = {
      version: CONSENT_VERSION,
      necessary: true,
      targeting: !!partial.targeting,
      functional: !!partial.functional,
      performance: !!partial.performance,
      marketing: !!partial.targeting,
      analytics: !!partial.performance,
      status: partial.status || 'custom',
      updatedAt: new Date().toISOString(),
    };
    storageSet(STORAGE_KEY, JSON.stringify(record));
    return record;
  }

  function notifyAndSync(record) {
    try {
      window.dispatchEvent(new CustomEvent('cookieconsent:change', { detail: record }));
    } catch (e) {}

    if (record.status === 'accepted') {
      try {
        fetch('/api/cookies/accept', { method: 'POST', credentials: 'same-origin' }).catch(function () {});
      } catch (e) {}
    }
  }

  var els = {
    backdrop: null,
    banner: null,
    modal: null,
  };

  var lastFocusedEl = null;

  var chevronSvg = '<svg class="sp-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>';
  var closeSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>';

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (!attrs.hasOwnProperty(k)) continue;
        if (k === 'text') {
          node.textContent = attrs[k];
        } else if (k === 'html') {
          node.innerHTML = attrs[k];
        } else {
          node.setAttribute(k, attrs[k]);
        }
      }
    }
    (children || []).forEach(function (c) {
      if (c) node.appendChild(c);
    });
    return node;
  }

  function buildBanner() {
    var i18n = getI18n();
    var isRTL = _currentLocale === 'ar';

    var banner = el('div', {
      class: 'sp-banner' + (isRTL ? ' sp-rtl' : ''),
      role: 'dialog',
      'aria-modal': 'false',
      'aria-labelledby': 'sp-banner-title',
      'aria-describedby': 'sp-banner-desc',
      id: 'sp-banner',
      dir: isRTL ? 'rtl' : 'ltr'
    });

    banner.innerHTML =
      '<h2 class="sp-banner-title" id="sp-banner-title">' + i18n.bannerTitle + '</h2>' +
      '<p class="sp-banner-desc" id="sp-banner-desc">' + i18n.bannerDesc + '</p>' +
      '<button type="button" class="sp-btn sp-btn-outline sp-btn-block sp-banner-customize" id="sp-customize-btn">' + i18n.bannerCustomize + '</button>' +
      '<div class="sp-banner-actions">' +
      '<button type="button" class="sp-btn sp-btn-outline" id="sp-reject-btn">' + i18n.bannerReject + '</button>' +
      '<button type="button" class="sp-btn sp-btn-primary" id="sp-accept-btn">' + i18n.bannerAccept + '</button>' +
      '</div>';

    return banner;
  }

  function categoryBlock(opts) {
    var rightControl = '';
    if (opts.locked) {
      rightControl = '<span class="sp-category-status">' + opts.statusText + '</span>';
    } else {
      var checked = opts.checked ? ' checked' : '';
      rightControl =
        '<label class="sp-switch" aria-label="' + opts.name + '">' +
        '<input type="checkbox" data-category-toggle="' + opts.key + '"' + checked + '>' +
        '<span class="sp-switch-track"></span>' +
        '<span class="sp-switch-thumb"></span>' +
        '</label>';
    }

    return (
      '<div class="sp-category" data-category="' + opts.key + '">' +
      '  <div class="sp-category-head">' +
      '    <div class="sp-category-title-wrap">' +
      chevronSvg +
      '      <div>' +
      '        <h3 class="sp-category-name">' + opts.name + '</h3>' +
      (opts.status ? '<span class="sp-category-status">' + opts.status + '</span>' : '') +
      '      </div>' +
      '    </div>' +
      rightControl +
      '  </div>' +
      '  <div class="sp-category-content">' +
      '    <p class="sp-category-desc">' + opts.desc + '</p>' +
      '  </div>' +
      '</div>'
    );
  }

  function buildModal(current) {
    var i18n = getI18n();
    var isRTL = _currentLocale === 'ar';

    var modal = el('div', {
      class: 'sp-modal' + (isRTL ? ' sp-rtl' : ''),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-labelledby': 'sp-modal-title',
      id: 'sp-modal',
      dir: isRTL ? 'rtl' : 'ltr'
    });

    var targetingOn = current ? (current.targeting !== undefined ? !!current.targeting : !!current.marketing) : false;
    var functionalOn = current ? !!current.functional : false;
    var performanceOn = current ? (current.performance !== undefined ? !!current.performance : !!current.analytics) : false;

    modal.innerHTML =
      '<div class="sp-modal-header">' +
      '<h2 class="sp-modal-title" id="sp-modal-title">' + i18n.modalTitle + '</h2>' +
      '<button type="button" class="sp-modal-close" id="sp-modal-close" aria-label="' + i18n.modalClose + '">' +
      closeSvg +
      '</button>' +
      '</div>' +
      '<div class="sp-modal-body">' +
      '<p class="sp-modal-intro">' + i18n.modalIntro + '</p>' +
      categoryBlock({
        key: 'necessary',
        name: i18n.necessaryName,
        statusText: i18n.alwaysActive,
        desc: i18n.necessaryDesc,
        locked: true,
      }) +
      categoryBlock({
        key: 'targeting',
        name: i18n.targetingName,
        status: i18n.optional,
        desc: i18n.targetingDesc,
        locked: false,
        checked: targetingOn,
      }) +
      categoryBlock({
        key: 'functional',
        name: i18n.functionalName,
        status: i18n.optional,
        desc: i18n.functionalDesc,
        locked: false,
        checked: functionalOn,
      }) +
      categoryBlock({
        key: 'performance',
        name: i18n.performanceName,
        status: i18n.optional,
        desc: i18n.performanceDesc,
        locked: false,
        checked: performanceOn,
      }) +
      '</div>' +
      '<div class="sp-modal-footer">' +
      '<button type="button" class="sp-btn sp-btn-outline" id="sp-modal-reject">' + i18n.modalReject + '</button>' +
      '<button type="button" class="sp-btn sp-btn-primary" id="sp-modal-save">' + i18n.modalSave + '</button>' +
      '</div>';

    // Accordion expand/collapse
    var wraps = modal.querySelectorAll('.sp-category-title-wrap');
    wraps.forEach(function (wrap) {
      wrap.addEventListener('click', function () {
        var cat = wrap.closest('.sp-category');
        if (cat) {
          cat.classList.toggle('sp-expanded');
        }
      });
    });

    return modal;
  }

  function focusableEls(container) {
    var selector = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';
    return Array.prototype.slice.call(container.querySelectorAll(selector));
  }

  function trapFocus(container, evt) {
    if (evt.key !== 'Tab') return;
    var focusable = focusableEls(container);
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (evt.shiftKey && document.activeElement === first) {
      evt.preventDefault();
      last.focus();
    } else if (!evt.shiftKey && document.activeElement === last) {
      evt.preventDefault();
      first.focus();
    }
  }

  function lockScroll() {
    document.body.classList.add('sp-lock-scroll');
  }
  function unlockScroll() {
    if (!els.banner && !els.modal) {
      document.body.classList.remove('sp-lock-scroll');
    }
  }

  function showBanner() {
    if (els.banner) {
      els.banner.classList.add('sp-visible');
      return;
    }
    lastFocusedEl = document.activeElement;

    var banner = buildBanner();
    document.body.appendChild(banner);
    els.banner = banner;

    banner.querySelector('#sp-accept-btn').addEventListener('click', function () {
      CookieConsent.acceptAll();
    });
    banner.querySelector('#sp-reject-btn').addEventListener('click', function () {
      CookieConsent.rejectAll();
    });
    banner.querySelector('#sp-customize-btn').addEventListener('click', function () {
      CookieConsent.openPreferences();
    });

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        banner.classList.add('sp-visible');
      });
    });
  }

  function hideBanner() {
    if (!els.banner) return;
    var banner = els.banner;
    banner.classList.remove('sp-visible');
    els.banner = null;
    window.setTimeout(function () {
      if (banner.parentNode) banner.parentNode.removeChild(banner);
    }, 320);
  }

  function onModalKeydown(evt) {
    if (evt.key === 'Escape') {
      evt.preventDefault();
      closeModal();
      return;
    }
    if (els.modal) trapFocus(els.modal, evt);
  }

  function openModal() {
    if (els.modal) return;
    lastFocusedEl = document.activeElement;

    var backdrop = el('div', { class: 'sp-backdrop', id: 'sp-backdrop' });
    document.body.appendChild(backdrop);
    els.backdrop = backdrop;
    backdrop.addEventListener('click', closeModal);

    var current = readConsent();
    var modal = buildModal(current);
    document.body.appendChild(modal);
    els.modal = modal;

    modal.querySelector('#sp-modal-close').addEventListener('click', function () {
      closeModal(true);
    });
    modal.querySelector('#sp-modal-reject').addEventListener('click', function () {
      var record = writeConsent({ targeting: false, functional: false, performance: false, status: 'rejected' });
      closeModal(true);
      notifyAndSync(record);
    });
    modal.querySelector('#sp-modal-save').addEventListener('click', function () {
      var targetingInput = modal.querySelector('[data-category-toggle="targeting"]');
      var functionalInput = modal.querySelector('[data-category-toggle="functional"]');
      var performanceInput = modal.querySelector('[data-category-toggle="performance"]');
      CookieConsent.savePreferences({
        targeting: targetingInput ? targetingInput.checked : false,
        functional: functionalInput ? functionalInput.checked : false,
        performance: performanceInput ? performanceInput.checked : false,
      });
    });

    lockScroll();
    document.addEventListener('keydown', onModalKeydown, true);

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        backdrop.classList.add('sp-visible');
        modal.classList.add('sp-visible');
        var closeBtn = modal.querySelector('#sp-modal-close');
        if (closeBtn) closeBtn.focus();
      });
    });
  }

  function closeModal(reopenBanner) {
    if (!els.modal) return;
    var modal = els.modal;
    var backdrop = els.backdrop;

    modal.classList.remove('sp-visible');
    if (backdrop) backdrop.classList.remove('sp-visible');
    els.modal = null;
    els.backdrop = null;

    document.removeEventListener('keydown', onModalKeydown, true);
    unlockScroll();

    window.setTimeout(function () {
      if (modal.parentNode) modal.parentNode.removeChild(modal);
      if (backdrop && backdrop.parentNode) backdrop.parentNode.removeChild(backdrop);
    }, 260);

    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }

    if (reopenBanner || (!readConsent() && !els.banner)) {
      showBanner();
    }
  }

  function refreshLanguage(newLang) {
    if (newLang && DICT[newLang]) {
      _currentLocale = newLang;
    } else {
      _currentLocale = resolveLocale();
    }

    // If modal is currently open, rebuild it
    if (els.modal && els.modal.parentNode) {
      var current = readConsent();
      var targetingInput = els.modal.querySelector('[data-category-toggle="targeting"]');
      var functionalInput = els.modal.querySelector('[data-category-toggle="functional"]');
      var performanceInput = els.modal.querySelector('[data-category-toggle="performance"]');
      if (targetingInput || functionalInput || performanceInput) {
        current = current || {};
        if (targetingInput) current.targeting = targetingInput.checked;
        if (functionalInput) current.functional = functionalInput.checked;
        if (performanceInput) current.performance = performanceInput.checked;
      }
      var newModal = buildModal(current);
      els.modal.parentNode.replaceChild(newModal, els.modal);
      els.modal = newModal;
      newModal.classList.add('sp-visible');

      newModal.querySelector('#sp-modal-close').addEventListener('click', function () {
        closeModal(true);
      });
      newModal.querySelector('#sp-modal-reject').addEventListener('click', function () {
        var record = writeConsent({ targeting: false, functional: false, performance: false, status: 'rejected' });
        closeModal(true);
        notifyAndSync(record);
      });
      newModal.querySelector('#sp-modal-save').addEventListener('click', function () {
        var tInput = newModal.querySelector('[data-category-toggle="targeting"]');
        var fInput = newModal.querySelector('[data-category-toggle="functional"]');
        var pInput = newModal.querySelector('[data-category-toggle="performance"]');
        CookieConsent.savePreferences({
          targeting: tInput ? tInput.checked : false,
          functional: fInput ? fInput.checked : false,
          performance: pInput ? pInput.checked : false,
        });
      });
    }

    // If banner is currently open, rebuild it
    if (els.banner && els.banner.parentNode) {
      var newBanner = buildBanner();
      els.banner.parentNode.replaceChild(newBanner, els.banner);
      els.banner = newBanner;
      newBanner.classList.add('sp-visible');

      newBanner.querySelector('#sp-accept-btn').addEventListener('click', function () {
        CookieConsent.acceptAll();
      });
      newBanner.querySelector('#sp-reject-btn').addEventListener('click', function () {
        CookieConsent.rejectAll();
      });
      newBanner.querySelector('#sp-customize-btn').addEventListener('click', function () {
        CookieConsent.openPreferences();
      });
    }
  }

  var CookieConsent = {
    openPreferences: function () {
      hideBanner();
      openModal();
    },

    acceptAll: function () {
      var record = writeConsent({ targeting: true, functional: true, performance: true, status: 'accepted' });
      hideBanner();
      closeModal(false);
      notifyAndSync(record);
      return record;
    },

    rejectAll: function () {
      var record = writeConsent({ targeting: false, functional: false, performance: false, status: 'rejected' });
      hideBanner();
      closeModal(false);
      notifyAndSync(record);
      return record;
    },

    savePreferences: function (prefs) {
      prefs = prefs || {};
      var record = writeConsent({
        targeting: !!prefs.targeting,
        functional: !!prefs.functional,
        performance: !!prefs.performance,
        status: 'custom',
      });
      hideBanner();
      closeModal();
      notifyAndSync(record);
      return record;
    },

    getConsent: function () {
      return readConsent();
    },

    hasConsent: function (category) {
      var record = readConsent();
      if (!record) return false;
      if (category === 'necessary') return true;
      return !!record[category];
    },

    resetConsent: function () {
      try { window.localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      try { window.sessionStorage.removeItem(STORAGE_KEY); } catch (e) {}
      try { deleteCookie(STORAGE_KEY); } catch (e) {}
      _memoryConsent = null;
      hideBanner();
      closeModal();
      showBanner();
    },

    setLanguage: function (lang) {
      refreshLanguage(lang);
    }
  };

  window.CookieConsent = CookieConsent;
  window.SitePreferences = CookieConsent;

  window.addEventListener('i18n:langchange', function (e) {
    var lang = (e && e.detail && e.detail.lang) || resolveLocale();
    refreshLanguage(lang);
  });
  window.addEventListener('languagechange', function () {
    refreshLanguage();
  });
  window.addEventListener('storage', function (e) {
    if (e.key === 'user_lang' || e.key === 'language') {
      refreshLanguage();
    }
  });

  function boot() {
    var current = readConsent();
    if (!current || current.status !== 'accepted') {
      showBanner();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
