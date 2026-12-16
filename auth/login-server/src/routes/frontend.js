const fs = require("fs");
const path = require("path");
const express = require("express");
const crypto = require("crypto");
const { config, signState } = require("@auth/shared");

const frontendCandidates = [
  path.resolve(__dirname, "..", "..", "frontend"),
  path.resolve(__dirname, "..", "..", "..", "frontend"),
  path.resolve(__dirname, "..", "..", "..", "auth", "frontend"),
  path.resolve(process.cwd(), "frontend"),
  path.resolve(process.cwd(), "auth", "frontend"),
  "/app/frontend",
];
const FRONTEND_DIR =
  frontendCandidates.find((d) => {
    try {
      return fs.existsSync(d) && fs.statSync(d).isDirectory();
    } catch {
      return false;
    }
  }) || path.resolve(__dirname, "..", "..", "frontend");

const EUISS_DIR = path.join(FRONTEND_DIR, "kyze");
const KEYS_DIR = path.join(FRONTEND_DIR, "keys");
const LOGIN_DIR = path.join(FRONTEND_DIR, "login");
const REGISTER_DIR = path.join(FRONTEND_DIR, "register");
const DOWNLOAD_DIR = path.join(FRONTEND_DIR, "download");
const ADMIN_DIR = path.join(FRONTEND_DIR, "admin");
const SHOP_DIR = path.join(FRONTEND_DIR, "shop");
const REWARD_DIR = path.join(FRONTEND_DIR, "reward");
const ROBOTS_PATH = path.join(FRONTEND_DIR, "robots.txt");
const SITEMAP_PATH = path.join(FRONTEND_DIR, "sitemap.xml");
const KYZE_SITEMAP_PATH = path.join(FRONTEND_DIR, "kyze-sitemap.xml");

// Landing-page locales. A URL like /zh/ or /pt-br serves the SAME English
// kyze/index.html; the client-side engine (static/kyze-i18n.js) translates
// the DOM in the browser based on the leading path segment. Matches an
// optional trailing slash and nothing deeper (the language menu only links to
// the locale root).
const KYZE_LOCALE_RE = /^\/(en|zh|ja|ko|de|fr|ru|es|pt-br|it|tr|ar)\/?$/i;

function resolvePage(fallbackPath) {
  return fallbackPath;
}

const {
  createInitialTransaction,
  buildVerifyCookie,
  extractVerifySessionId,
  completeRequirementsChallenge,
  getVerificationTransaction,
  TransactionState,
} = require("../verification-store");

function buildDiscordAuthorizeUrl(pairId, purpose, txId) {
  const state = signState(
    {
      redirect_uri: "fbconnect://success",
      pair_id: pairId || crypto.randomUUID(),
      ...(purpose ? { purpose } : {}),
      ...(txId ? { tx_id: txId } : {}),
    },
    { secret: config.OAUTH_STATE_SECRET },
  );
  const params = new URLSearchParams({
    response_type: "code",
    client_id: config.DISCORD_CLIENT_ID,
    scope: "identify email",
    redirect_uri: config.DISCORD_REDIRECT_URI,
    state,
    prompt: "none",
  });
  return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
}

function getCleanHost(req) {
  const raw =
    req.headers["x-forwarded-host"] || req.hostname || req.get("host") || "";
  return raw.split(",")[0].trim().split(":")[0].toLowerCase();
}

// Serve the keys page HTML for /keys paths
function serveKeysPage(req, res) {
  return res.sendFile(resolvePage(path.join(KEYS_DIR, "index.html")));
}

// Handle GET return from blog / unlock link shorteners
function handleBlogCompletionReturn(req, res) {
  const txId = extractVerifySessionId(req) || (req.query && req.query.token);
  const token =
    (req.query && (req.query.token || req.query.vtok || req.query.code)) ||
    null;

  if (txId) {
    completeRequirementsChallenge(txId, token, {
      minSeconds: config.KEYS_MIN_VERIFY_SECONDS || 12,
    });
  }

  return res.redirect("/keys");
}

module.exports = function registerFrontendRoutes(app) {
  // SEO Routes — domain-aware sitemap
  app.get("/robots.txt", (req, res) => {
    res.type("text/plain").sendFile(ROBOTS_PATH);
  });
  app.get("/sitemap.xml", (req, res) => {
    const host = getCleanHost(req);
    if (
      host === "hub.zyron.site" ||
      host.startsWith("hub.")
    ) {
      return res.type("application/xml").sendFile(KYZE_SITEMAP_PATH);
    }
    res.type("application/xml").sendFile(SITEMAP_PATH);
  });

  // 1) Host-based Domain Router
  app.use((req, res, next) => {
    // Legal & Policy pages — always forward to legal route handlers
    if (
      req.path.startsWith("/legal") ||
      req.path === "/privacy" ||
      req.path === "/privacy/" ||
      req.path.startsWith("/privacy/") ||
      req.path === "/terms" ||
      req.path === "/terms/" ||
      req.path === "/cookies" ||
      req.path === "/cookies/" ||
      req.path === "/terms-of-service" ||
      req.path === "/privacy-policy" ||
      req.path === "/cookie-policy"
    ) {
      return next();
    }

    const host = getCleanHost(req);

    // ==========================================
    // [1] download.zyron.site
    // ==========================================
    if (host === "download.zyron.site" || host.startsWith("download.")) {
      if (req.path.startsWith("/shop"))
        return res.sendFile(resolvePage(path.join(SHOP_DIR, "index.html")));
      if (req.path.startsWith("/reward"))
        return res.sendFile(resolvePage(path.join(REWARD_DIR, "index.html")));
      if (req.path.startsWith("/admin") || req.path.startsWith("/dash"))
        return res.sendFile(resolvePage(path.join(ADMIN_DIR, "index.html")));
      if (
        req.path === "/" ||
        req.path === "/index.html" ||
        req.path === "/download" ||
        req.path === "/download.html" ||
        KYZE_LOCALE_RE.test(req.path)
      ) {
        return res.sendFile(
          resolvePage(path.join(DOWNLOAD_DIR, "download.html")),
        );
      }
      if (req.path === "/kyze" || req.path === "/kyze/index.html") {
        return res.sendFile(resolvePage(path.join(EUISS_DIR, "index.html")));
      }
      return express.static(DOWNLOAD_DIR)(req, res, next);
    }

    if (host === "hub.zyron.site" || host.startsWith("hub.")) {
      if (req.path.startsWith("/shop")) {
        return res.sendFile(resolvePage(path.join(SHOP_DIR, "index.html")));
      }
      if (req.path.startsWith("/reward")) {
        return res.sendFile(resolvePage(path.join(REWARD_DIR, "index.html")));
      }
      if (req.path.startsWith("/admin") || req.path.startsWith("/dash")) {
        return res.sendFile(resolvePage(path.join(ADMIN_DIR, "index.html")));
      }
      if (req.path.startsWith("/keys")) {
        if (req.path === "/keys/verify" || req.path === "/keys/complete") {
          return handleBlogCompletionReturn(req, res);
        }
        return serveKeysPage(req, res);
      }
      if (req.path.startsWith("/login")) {
        return res.sendFile(resolvePage(path.join(LOGIN_DIR, "index.html")));
      }
      if (req.path.startsWith("/register")) {
        return res.sendFile(resolvePage(path.join(REGISTER_DIR, "index.html")));
      }
      if (req.path.startsWith("/download")) {
        return res.sendFile(
          resolvePage(path.join(DOWNLOAD_DIR, "download.html")),
        );
      }
      if (
        req.path === "/" ||
        req.path === "/index.html" ||
        req.path === "/kyze" ||
        req.path === "/kyze/" ||
        KYZE_LOCALE_RE.test(req.path)
      ) {
        return res.sendFile(resolvePage(path.join(EUISS_DIR, "index.html")));
      }
      return express.static(EUISS_DIR)(req, res, next);
    }

    // ==========================================
    // [3] auth.zyron.site, login.zyron.site & m.zyron.site
    // ==========================================
    if (
      host === "auth.zyron.site" ||
      host === "m.zyron.site" ||
      host.startsWith("auth.") ||
      host.startsWith("login.") ||
      host.startsWith("m.")
    ) {
      if (req.path.startsWith("/shop")) {
        return res.sendFile(resolvePage(path.join(SHOP_DIR, "index.html")));
      }
      if (req.path.startsWith("/reward")) {
        return res.sendFile(resolvePage(path.join(REWARD_DIR, "index.html")));
      }
      if (req.path.startsWith("/admin") || req.path.startsWith("/dash")) {
        return res.sendFile(resolvePage(path.join(ADMIN_DIR, "index.html")));
      }
      if (req.path.startsWith("/register")) {
        return res.sendFile(resolvePage(path.join(REGISTER_DIR, "index.html")));
      }
      if (req.path.startsWith("/keys")) {
        if (req.path === "/keys/verify" || req.path === "/keys/complete") {
          return handleBlogCompletionReturn(req, res);
        }
        return serveKeysPage(req, res);
      }
      if (req.path.startsWith("/download")) {
        return res.sendFile(
          resolvePage(path.join(DOWNLOAD_DIR, "download.html")),
        );
      }
      if (req.path === "/kyze" || req.path === "/kyze/") {
        return res.sendFile(resolvePage(path.join(EUISS_DIR, "index.html")));
      }
      if (
        req.path === "/" ||
        req.path === "/login" ||
        req.path === "/login/" ||
        req.path === "/index.html"
      ) {
        return res.sendFile(resolvePage(path.join(LOGIN_DIR, "index.html")));
      }
    }

    next();
  });

  // 2) Static Assets & Explicit Routes (for direct paths or localhost testing)
  app.use("/kyze", express.static(EUISS_DIR, { index: "index.html" }));
  app.use("/login", express.static(LOGIN_DIR, { index: "index.html" }));
  app.use("/register", express.static(REGISTER_DIR, { index: "index.html" }));
  app.use("/admin", express.static(ADMIN_DIR, { index: "index.html" }));
  app.use("/dash", express.static(ADMIN_DIR, { index: "index.html" }));
  app.use(
    "/download",
    express.static(DOWNLOAD_DIR, { index: "download.html" }),
  );
  app.use("/shop", express.static(SHOP_DIR, { index: "index.html" }));
  app.use("/reward", express.static(REWARD_DIR, { index: "index.html" }));

  app.get("/shop", (req, res) => {
    res.sendFile(resolvePage(path.join(SHOP_DIR, "index.html")));
  });
  app.get("/shop/*", (req, res) => {
    res.sendFile(resolvePage(path.join(SHOP_DIR, "index.html")));
  });

  app.get("/reward", (req, res) => {
    res.sendFile(resolvePage(path.join(REWARD_DIR, "index.html")));
  });
  app.get("/reward/*", (req, res) => {
    res.sendFile(resolvePage(path.join(REWARD_DIR, "index.html")));
  });

  app.get("/download", (req, res) => {
    res.sendFile(resolvePage(path.join(DOWNLOAD_DIR, "download.html")));
  });
  app.get("/download.html", (req, res) => {
    res.sendFile(resolvePage(path.join(DOWNLOAD_DIR, "download.html")));
  });
  app.get("/download/download", (req, res) => {
    res.sendFile(resolvePage(path.join(DOWNLOAD_DIR, "download.html")));
  });
  app.get("/download/download.html", (req, res) => {
    res.sendFile(resolvePage(path.join(DOWNLOAD_DIR, "download.html")));
  });
  app.get(
    /^\/download\/(en|zh|ja|ko|de|fr|ru|es|pt-br|it|tr|ar)\/?$/i,
    (req, res) => {
      res.sendFile(resolvePage(path.join(DOWNLOAD_DIR, "download.html")));
    },
  );

  app.get("/admin", (req, res) => {
    res.sendFile(resolvePage(path.join(ADMIN_DIR, "index.html")));
  });
  app.get("/admin/*", (req, res, next) => {
    if (req.path.startsWith("/admin/api/")) return next();
    res.sendFile(resolvePage(path.join(ADMIN_DIR, "index.html")));
  });
  app.get("/dash", (req, res) => {
    res.sendFile(resolvePage(path.join(ADMIN_DIR, "index.html")));
  });
  app.get("/dash/*", (req, res, next) => {
    if (req.path.startsWith("/dash/api/")) return next();
    res.sendFile(resolvePage(path.join(ADMIN_DIR, "index.html")));
  });
  app.get("/kyze", (req, res) => {
    res.sendFile(resolvePage(path.join(EUISS_DIR, "index.html")));
  });

  // Locale landing pages — /en, /zh, /pt-br, /ar ... Also works on localhost
  // and any host, where the host-based router above doesn't match a kyze
  // host. The page is translated client-side by static/kyze-i18n.js.
  app.get(KYZE_LOCALE_RE, (req, res) => {
    res.sendFile(resolvePage(path.join(EUISS_DIR, "index.html")));
  });

  // All /keys/* paths serve the keys SPA or process completion returns
  app.get("/keys", serveKeysPage);
  app.get("/keys/verify", handleBlogCompletionReturn);
  app.get("/keys/complete", handleBlogCompletionReturn);
  app.use("/keys", express.static(KEYS_DIR, { index: "index.html" }));

  app.get("/login", (req, res) => {
    res.sendFile(resolvePage(path.join(LOGIN_DIR, "index.html")));
  });
  app.get("/register", (req, res) => {
    res.sendFile(resolvePage(path.join(REGISTER_DIR, "index.html")));
  });
  // Android App Key Login & Session Validation (AuthHandler)
  app.post("/api/auth/login-key", express.json(), (req, res) => {
    const token = crypto.randomBytes(24).toString("hex");
    return res.status(200).json({
      status: "success",
      token: token,
      message: "Login successful",
    });
  });

  app.post("/api/auth/validate", express.json(), (req, res) => {
    return res.status(200).json({
      status: "ok",
      valid: true,
    });
  });

  // Discord OAuth initiation shortcut
  app.get("/auth/discord", (req, res) => {
    const authorizeUrl = buildDiscordAuthorizeUrl();
    res.redirect(authorizeUrl);
  });

  // /keys page: Discord OAuth callback for keys
  app.get("/auth/discord/keys", (req, res) => {
    const tx = createInitialTransaction();
    const verifyCookie = buildVerifyCookie(tx.id, config.isProduction);
    res.setHeader("Set-Cookie", verifyCookie);
    const authorizeUrl = buildDiscordAuthorizeUrl(null, "keys", tx.id);
    res.redirect(authorizeUrl);
  });

  app.get("/site.webmanifest", (req, res) => {
    const manifestPath = path.join(FRONTEND_DIR, "site.webmanifest");
    if (fs.existsSync(manifestPath)) {
      res.type("application/manifest+json").sendFile(manifestPath);
    } else {
      res.status(404).end();
    }
  });

  // Root landing page -> KYZE Portal
  app.get("/", (req, res) => {
    res.sendFile(resolvePage(path.join(EUISS_DIR, "index.html")));
  });
};
