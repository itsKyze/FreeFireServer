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
      "meta.version": "版本",
      "meta.readTime": "阅读时间",
      "action.print": "打印文档",
      "action.share": "分享文档",
      "action.copied": "链接已复制！",
      "toc.title": "本页目录",
      "toc.backToTop": "返回顶部",
      "toc.related": "相关文档",
      "footer.portals": "门户",
      "footer.platforms": "平台",
      "footer.community": "社区",
      "footer.legal": "法律",
      "footer.home": "首页",
      "footer.download": "下载 APK",
      "footer.keys": "访问密钥",
      "footer.signIn": "登录",
      "footer.register": "注册账户",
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
      "toc.backToTop": "トップへ戻る",
      "toc.related": "関連文書",
      "footer.portals": "ポータル",
      "footer.platforms": "プラットフォーム",
      "footer.community": "コミュニティ",
      "footer.legal": "法的情報",
      "footer.home": "ホーム",
      "footer.download": "APK ダウンロード",
      "footer.keys": "アクセスキー",
      "footer.signIn": "サインイン",
      "footer.register": "アカウント登録",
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
      "meta.version": "버전",
      "meta.readTime": "소요 시간",
      "action.print": "문서 인쇄",
      "action.share": "문서 공유",
      "action.copied": "링크 복사 완료!",
      "toc.title": "목차",
      "toc.backToTop": "맨 위로",
      "toc.related": "관련 문서",
      "footer.portals": "포털",
      "footer.platforms": "플랫폼",
      "footer.community": "커뮤니티",
      "footer.legal": "법적 고지",
      "footer.home": "홈",
      "footer.download": "APK 다운로드",
      "footer.keys": "액세스 키",
      "footer.signIn": "로그인",
      "footer.register": "계정 등록",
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
      "meta.version": "Version",
      "meta.readTime": "Lesezeit",
      "action.print": "Drucken",
      "action.share": "Teilen",
      "action.copied": "Link kopiert!",
      "toc.title": "Auf dieser Seite",
      "toc.backToTop": "Nach oben",
      "toc.related": "Verwandte Dokumente",
      "footer.portals": "Portale",
      "footer.platforms": "Plattformen",
      "footer.community": "Community",
      "footer.legal": "Rechtliches",
      "footer.home": "Startseite",
      "footer.download": "APK herunterladen",
      "footer.keys": "Zugangsschlüssel",
      "footer.signIn": "Anmelden",
      "footer.register": "Konto registrieren",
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
      "meta.version": "Version",
      "meta.readTime": "Temps de lecture",
      "action.print": "Imprimer",
      "action.share": "Partager",
      "action.copied": "Lien copié !",
      "toc.title": "Sur cette page",
      "toc.backToTop": "Haut de page",
      "toc.related": "Documents connexes",
      "footer.portals": "Portails",
      "footer.platforms": "Plateformes",
      "footer.community": "Communauté",
      "footer.legal": "Légal",
      "footer.home": "Accueil",
      "footer.download": "Télécharger APK",
      "footer.keys": "Clés d'accès",
      "footer.signIn": "Connexion",
      "footer.register": "Créer un compte",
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
      "meta.version": "Версия",
      "meta.readTime": "Время чтения",
      "action.print": "Печать",
      "action.share": "Поделиться",
      "action.copied": "Ссылка скопирована!",
      "toc.title": "На этой странице",
      "toc.backToTop": "Наверх",
      "toc.related": "Связанные документы",
      "footer.portals": "Порталы",
      "footer.platforms": "Платформы",
      "footer.community": "Сообщество",
      "footer.legal": "Правовая информация",
      "footer.home": "Главная",
      "footer.download": "Скачать APK",
      "footer.keys": "Ключи доступа",
      "footer.signIn": "Вход",
      "footer.register": "Регистрация",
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
      "meta.version": "Versión",
      "meta.readTime": "Tiempo de lectura",
      "action.print": "Imprimir",
      "action.share": "Compartir",
      "action.copied": "¡Enlace copiado!",
      "toc.title": "En esta página",
      "toc.backToTop": "Volver arriba",
      "toc.related": "Documentos relacionados",
      "footer.portals": "Portales",
      "footer.platforms": "Plataformas",
      "footer.community": "Comunidad",
      "footer.legal": "Legal",
      "footer.home": "Inicio",
      "footer.download": "Descargar APK",
      "footer.keys": "Claves de acceso",
      "footer.signIn": "Iniciar sesión",
      "footer.register": "Registrar cuenta",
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
      "meta.version": "Versão",
      "meta.readTime": "Tempo de leitura",
      "action.print": "Imprimir",
      "action.share": "Compartilhar",
      "action.copied": "Link copiado!",
      "toc.title": "Nesta página",
      "toc.backToTop": "Voltar ao topo",
      "toc.related": "Documentos relacionados",
      "footer.portals": "Portais",
      "footer.platforms": "Plataformas",
      "footer.community": "Comunidade",
      "footer.legal": "Legal",
      "footer.home": "Início",
      "footer.download": "Baixar APK",
      "footer.keys": "Chaves de Acesso",
      "footer.signIn": "Entrar",
      "footer.register": "Criar Conta",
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
      "meta.version": "Versione",
      "meta.readTime": "Tempo di lettura",
      "action.print": "Stampa",
      "action.share": "Condividi",
      "action.copied": "Link copiato!",
      "toc.title": "In questa pagina",
      "toc.backToTop": "Torna in alto",
      "toc.related": "Documenti correlati",
      "footer.portals": "Portali",
      "footer.platforms": "Piattaforme",
      "footer.community": "Community",
      "footer.legal": "Legale",
      "footer.home": "Home",
      "footer.download": "Scarica APK",
      "footer.keys": "Chiavi di accesso",
      "footer.signIn": "Accedi",
      "footer.register": "Registra account",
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
      "meta.version": "Sürüm",
      "meta.readTime": "Okuma Süresi",
      "action.print": "Yazdır",
      "action.share": "Paylaş",
      "action.copied": "Bağlantı kopyalandı!",
      "toc.title": "Bu Sayfada",
      "toc.backToTop": "Başa Dön",
      "toc.related": "İlgili Belgeler",
      "footer.portals": "Portallar",
      "footer.platforms": "Platformlar",
      "footer.community": "Topluluk",
      "footer.legal": "Yasal",
      "footer.home": "Ana Sayfa",
      "footer.download": "APK İndir",
      "footer.keys": "Erişim Anahtarları",
      "footer.signIn": "Giriş Yap",
      "footer.register": "Kayıt Ol",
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
      "meta.version": "الإصدار",
      "meta.readTime": "وقت القراءة",
      "action.print": "طباعة الوثيقة",
      "action.share": "مشاركة الوثيقة",
      "action.copied": "تم نسخ الرابط!",
      "toc.title": "محتويات الصفحة",
      "toc.backToTop": "العودة للأعلى",
      "toc.related": "وثائق ذات صلة",
      "footer.portals": "البوابات",
      "footer.platforms": "المنصات",
      "footer.community": "المجتمع",
      "footer.legal": "قانوني",
      "footer.home": "الرئيسية",
      "footer.download": "تحميل APK",
      "footer.keys": "مفاتيح الوصول",
      "footer.signIn": "تسجيل الدخول",
      "footer.register": "إنشاء حساب",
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
      if (dict["nav.home"]) mItems[0].textContent = dict["nav.home"];
      if (dict["nav.keys"]) mItems[1].textContent = dict["nav.keys"];
      if (dict["nav.download"]) mItems[2].textContent = dict["nav.download"];
      if (dict["nav.signIn"]) mItems[3].textContent = dict["nav.signIn"];
      if (dict["nav.register"]) mItems[4].textContent = dict["nav.register"];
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
    var metaLbls = document.querySelectorAll(".meta-label");
    metaLbls.forEach(function (lbl) {
      var t = lbl.textContent.trim().toLowerCase();
      if (t.indexOf("effective") !== -1 && dict["meta.effective"]) lbl.textContent = dict["meta.effective"];
      else if (t.indexOf("updated") !== -1 && dict["meta.updated"]) lbl.textContent = dict["meta.updated"];
      else if (t.indexOf("version") !== -1 && dict["meta.version"]) lbl.textContent = dict["meta.version"];
      else if (t.indexOf("reading") !== -1 && dict["meta.readTime"]) lbl.textContent = dict["meta.readTime"];
    });

    // Action buttons
    var printBtn = document.querySelector(".btn-doc-action[onclick*='print'] span");
    if (printBtn && dict["action.print"]) printBtn.textContent = dict["action.print"];
    var shareBtn = document.querySelector(".btn-doc-action[onclick*='share'] span");
    if (shareBtn && dict["action.share"]) shareBtn.textContent = dict["action.share"];

    // TOC Headings
    var tocTitle = document.querySelector(".toc-title");
    if (tocTitle && dict["toc.title"]) tocTitle.textContent = dict["toc.title"];

    var topLink = document.querySelector(".back-to-top-link span");
    if (topLink && dict["toc.backToTop"]) topLink.textContent = dict["toc.backToTop"];

    // Footer
    var footerCols = document.querySelectorAll(".sub-footer-col h5");
    if (footerCols.length >= 4) {
      if (dict["footer.portals"]) footerCols[0].textContent = dict["footer.portals"];
      if (dict["footer.platforms"]) footerCols[1].textContent = dict["footer.platforms"];
      if (dict["footer.community"]) footerCols[2].textContent = dict["footer.community"];
      if (dict["footer.legal"]) footerCols[3].textContent = dict["footer.legal"];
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
      applyLegalTranslations(locale);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
