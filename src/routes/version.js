const express = require("express");
const router = express.Router();
const config = require("../../config/default");
const { getLocalIp } = require("../utils/address");

// ver.php redirects the client to the LOGIN server (port 3001) next, so
// server_url below points there, not at this live server (3000).
const loginPort = config.ports.login;
// When LOGIN_DOMAIN is set (edge / Traefik), point the client at that domain over
// TLS; otherwise fall back to the derived LAN IP + login port (dev / no edge).
// A bare domain gets https://; include a scheme in the env to override it.
const loginDomain = (config.domains && config.domains.login) || "";
const defaultVersion = process.env.GAME_VERSION || config.version || "1.70.1";

// PUBLIC_IP wins over everything else: set it in .env to your VPS public IP.
// Falls back to TCP_PUBLIC_HOST, then the request host, then getLocalIp.
const PUBLIC_IP = process.env.PUBLIC_IP || process.env.TCP_PUBLIC_HOST || "";

function loginServerUrl(req, localIp) {
  // CRITICAL: this URL is the client's FIRST hop — where it sends MajorLogin AND
  // MajorRegister. ONLY the login server (port 3001 / LOGIN_DOMAIN) serves those
  // AUTH commands; the main server explicitly filters them out (see
  // src/apps/mainApp.js + src/protocol/authCommands.js) and returns 404 for
  // every login/register, which the client renders as the "server will be ready
  // soon" popup. So this must resolve to the LOGIN server.
  //
  // Do NOT fall back to SERVER_URL here: SERVER_URL denotes the MAIN server
  // (post-login game traffic — see src/handlers/_shared.js serverUrl()), and
  // using it for the login hop is exactly the regression that sends register to
  // main → 404 → popup. Use LOGIN_SERVER_URL for an explicit login-hop override.
  if (process.env.LOGIN_SERVER_URL) {
    const url = process.env.LOGIN_SERVER_URL;
    return url.endsWith("/") ? url : url + "/";
  }
  // PUBLIC_IP wins over everything else: without a real domain the client can
  // only reach us through the VPS public IP, and LOGIN_DOMAIN below may still
  // be a placeholder we don't own yet. (loginPort => this still targets the
  // login server, not main.)
  if (PUBLIC_IP) return "http://" + PUBLIC_IP + ":" + loginPort + "/";
  if (loginDomain) {
    const base = loginDomain.includes("://")
      ? loginDomain
      : "https://" + loginDomain;
    return base.endsWith("/") ? base : base + "/";
  }
  // Try to extract public IP from X-Forwarded-For or request host
  const forwardedFor = req.headers && req.headers["x-forwarded-for"];
  if (forwardedFor) {
    const xip = forwardedFor.split(",")[0].trim();
    if (
      xip &&
      !xip.startsWith("172.") &&
      !xip.startsWith("10.") &&
      xip !== "127.0.0.1"
    )
      return "http://" + xip + ":" + loginPort + "/";
  }
  const hostHeader =
    req.headers && req.headers.host ? req.headers.host.split(":")[0] : "";
  const isInternal =
    !hostHeader ||
    hostHeader === "localhost" ||
    hostHeader === "127.0.0.1" ||
    hostHeader.startsWith("172.") ||
    hostHeader.startsWith("10.");
  if (!isInternal) return "http://" + hostHeader + ":" + loginPort + "/";
  return "http://" + localIp + ":" + loginPort + "/";
}



const DEFAULT_GAMEVAR =
  "var_name,comment,var_type,var_value,var_region,var_platform\n" +
  "var_name,comment,var_type,var_value,var_region,var_platform\n" +
  "EnableDownloadMultiResPriority,EnableDownloadMultiResPriority,bool,false,,\n" +
  "GameCenter_AuthAfterLogin,GameCenter_AuthAfterLogin,bool,false,,\n" +
  "UIHudCSShopTeammateWeaponInfoItemAsyncLoadUIAtlas,UIHudCSShopTeammateWeaponInfoItemAsyncLoadUIAtlas,bool,false,,\n" +
  "ReservedInt04,ReservedInt04,int,10,,\n" +
  "PVSUseNativeArray,PVSUseNativeArray,bool,false,,\n" +
  "GGPUpdateFlag,GGPUpdateFlag,long,4294967038,,\n" +
  "LoadGppLibSOToABHotUpdate,LoadGppLibSOToABHotUpdate,bool,true,,\n" +
  "EnableReplaceGGPSO,EnableReplaceGGPSO,bool,true,,\n" +
  "EnableReplaceGGPSO_2022,EnableReplaceGGPSO_2022,bool,true,,\n" +
  "SecondaryRegionOn,一对多绑定分区开关（分号间隔）,string,RU;TW;ME;BR;VN;ID,,\n";

const DEFAULT_REMOTE_OPTION_VERSION =
  "optionallocres:47|optionalavatarres:723|optionalclothres:282|optionalfootballres:27|optionalfullscreencgres:314|optionalhuntinggroundres:246|optionalinfection:125|optionalingameres:469|optionallobbyres:577|optionallonewolfres:86|optionallonewolfstrikeoutres:59|optionalludores:42|optionalmap1res:385|optionalmap2res:156|optionalmap4res:139|optionalmaphippores:115|optionalmapres:357|optionalnewblast:163|optionalpetres:871|optionalrushb:108|optionalrushingpetsres:84|optionalsnowduelres:35|optionalsocialres:223|optionaltrainingres:297|optionalugcres:781|optionalvoiceres:338|optionalwerewolves:153|optionalwerunres:92|optionalmapponyres:204|optionalugcoldparadiseres:34|optionalmultiregionres:29";

const DEFAULT_REMOTE_OPTION_VERSION_ASTC =
  "optionallocres:47|optionalavatarres:685|optionalclothres:282|optionalfootballres:29|optionalfullscreencgres:301|optionalhuntinggroundres:216|optionalinfection:124|optionalingameres:427|optionallobbyres:576|optionallonewolfres:206|optionallonewolfstrikeoutres:155|optionalludores:175|optionalmap1res:385|optionalmap2res:192|optionalmap4res:175|optionalmaphippores:115|optionalmapres:391|optionalnewblast:162|optionalpetres:871|optionalrushb:241|optionalrushingpetsres:217|optionalsnowduelres:35|optionalsocialres:215|optionaltrainingres:267|optionalugcres:725|optionalvoiceres:373|optionalwerewolves:286|optionalwerunres:81|optionalmapponyres:204|optionalugcoldparadiseres:33|optionalmultiregionres:27";

const DEFAULT_BILLBOARD_CDN_URL =
  "https://dl.dir.freefiremobile.com/common/OB52/CSH/patchupdate/sgfU35btFB7nn9Vy01.ff_extend;https://dl.dir.freefiremobile.com/common/OB52/CSH/patchupdate/sgfU35btFB7nn9Vy02.ff_extend;https://dl.dir.freefiremobile.com/common/OB52/CSH/patchupdate/sgfU35btFB7nn9Vy03.ff_extend;https://dl.dir.freefiremobile.com/common/OB52/CSH/patchupdate/sgfU35btFB7nn9Vy04.ff_extend;https://dl.dir.freefiremobile.com/common/OB52/CSH/patchupdate/sgfU35btFB7nn9Vy05.ff_extend;https://dl.dir.freefiremobile.com/common/OB52/CSH/patchupdate/sgfU35btFB7nn9Vy06.ff_extend;https://dl.dir.freefiremobile.com/common/OB52/CSH/patchupdate/sgfU35btFB7nn9Vy07.ff_extend";

router.all(
  [
    "/ver.php",
    "/ver",
    "/version.php",
    "/version",
    "/api/ver.php",
    "/GetServerStatus",
    "/GetBillboard",
    "/GetAnnouncement",
  ],
  async (req, res) => {
    const rawIp =
      req.headers["x-forwarded-for"] ||
      req.ip ||
      req.connection.remoteAddress ||
      "";
    const requestIp = rawIp.replace(/^.*:/, "").split(",")[0].trim();
    const localIp = loginDomain ? "" : await getLocalIp();

    const isMaintenance =
      process.env.MAINTENANCE_MODE === "true" ||
      process.env.IS_SERVER_OPEN === "false" ||
      (config.maintenance && config.maintenance.enabled === true);

    const maintenanceAnnouncement = isMaintenance
      ? process.env.MAINTENANCE_ANNOUNCEMENT ||
        (config.maintenance && config.maintenance.announcement) ||
        "Server is under maintenance. Please try again later."
      : "";
    const maintenanceRegion = isMaintenance
      ? process.env.MAINTENANCE_REGION ||
        (config.maintenance && config.maintenance.region) ||
        ""
      : "";
    const forceRestart =
      isMaintenance &&
      (process.env.FORCE_RESTART_APP === "true" ||
        (config.maintenance && config.maintenance.forceRestart === true));
    const billboardMsg =
      process.env.BILLBOARD_MSG ||
      (config.maintenance && config.maintenance.billboardMsg) ||
      (isMaintenance ? maintenanceAnnouncement : "");

    // Allow client or env version
    const remoteVersion =
      req.query.version || req.query.v || process.env.GAME_VERSION || defaultVersion;


    const data = {
      abhotupdate_cdn_url:
        process.env.ABHOTUPDATE_CDN_URL ||
        "https://dl-core.cdn.freefiremobile.com/live/ABHotUpdates/",
      abhotupdate_check:
        process.env.ABHOTUPDATE_CHECK || "cache_res;assetindexer;SH-Gpp",
      appstore_url:
        process.env.APPSTORE_URL ||
        "http://play.google.com/store/apps/details?id=com.dts.freefireth",
      backup_appstore_url: process.env.BACKUP_APPSTORE_URL || "",
      backup_cdn_url:
        process.env.BACKUP_CDN_URL ||
        "https://dl.cdn.freefiremobile.com/live/ABHotUpdates/",
      billboard_bg_url:
        process.env.BILLBOARD_BG_URL ||
        "https://cdn.zyron.site/common/OB23/version/Patch_Bg.png",
      billboard_cdn_url:
        process.env.BILLBOARD_CDN_URL || DEFAULT_BILLBOARD_CDN_URL,
      billboard_msg: billboardMsg,
      cdn_url:
        process.env.CDN_URL ||
        (config.domains && config.domains.cdn
          ? `${config.domains.cdn.replace(/\/+$/, "")}/live/ABHotUpdates/`
          : "https://dl.cdn.freefiremobile.com/live/ABHotUpdates/"),
      client_ip: requestIp,
      code: 0,
      core_ip_list: [
        "0.0.0.0",
        "50.109.27.134",
        "129.226.2.163",
        "129.226.1.13",
        "129.226.1.16",
      ],
      core_url: process.env.CORE_URL || "csoversea.castle.freefiremobile.com",
      country_code: process.env.COUNTRY_CODE || "",
      force_refresh_restype:
        process.env.FORCE_REFRESH_RESTYPE || "optionalavatarres",
      gamevar: process.env.GAMEVAR || DEFAULT_GAMEVAR,
      garena_hint: process.env.GARENA_HINT === "true" || false,
      garena_login: process.env.GARENA_LOGIN === "true" || false,
      gdpr_version: Number(
        process.env.GDPR_VERSION !== undefined ? process.env.GDPR_VERSION : 0,
      ),
      ggp_url: process.env.GGP_URL || "gin.freefiremobile.com",
      gop_url: process.env.GOP_URL || "",
      img_cdn_url:
        process.env.IMG_CDN_URL || "https://dl.cdn.freefiremobile.com/common/",
      is_firewall_open:
        process.env.IS_FIREWALL_OPEN !== undefined
          ? process.env.IS_FIREWALL_OPEN === "true"
          : true,
      is_review_server: process.env.IS_REVIEW_SERVER === "true" || false,
      is_server_open: isMaintenance
        ? false
        : process.env.IS_SERVER_OPEN !== undefined
          ? process.env.IS_SERVER_OPEN === "true"
          : true,
      latest_release_version: process.env.LATEST_RELEASE_VERSION || "OB51",
      login_download_optionalpack:
        process.env.LOGIN_DOWNLOAD_OPTIONALPACK ||
        "optionalclothres:shaders|optionalpetres:optionalpetres_commonab_shader|optionallobbyres:",
      login_failed_count: Number(process.env.LOGIN_FAILED_COUNT || 2),
      max_store: process.env.MAX_STORE || "",
      max_video: process.env.MAX_VIDEO || "",
      max_web: process.env.MAX_WEB || "",
      min_hint_size: Number(process.env.MIN_HINT_SIZE || 1),
      multi_region: process.env.MULTI_REGION || "",
      need_check_ip_list: [],
      need_track_hotupdate:
        process.env.NEED_TRACK_HOTUPDATE !== undefined
          ? process.env.NEED_TRACK_HOTUPDATE === "true"
          : true,
      network_log_server:
        process.env.NETWORK_LOG_SERVER || "https://sgnetwork.ggblueshark.com/",
      patchnote_url:
        process.env.PATCHNOTE_URL ||
        "https://dl.dir.freefiremobile.com/common/web_event/aswqooiwd/EUlwfWCv.html?lang=en",
      remote_option_version:
        process.env.REMOTE_OPTION_VERSION || DEFAULT_REMOTE_OPTION_VERSION,
      remote_option_version_astc:
        process.env.REMOTE_OPTION_VERSION_ASTC ||
        DEFAULT_REMOTE_OPTION_VERSION_ASTC,
      remote_version: remoteVersion,
      server_url: loginServerUrl(req, localIp),
      should_check_ab_load:
        process.env.SHOULD_CHECK_AB_LOAD === "true" || false,
      space_required_in_GB: Number(process.env.SPACE_REQUIRED_IN_GB || 1.48),
      test_url: process.env.TEST_URL || "",
      use_background_download:
        process.env.USE_BACKGROUND_DOWNLOAD === "true" || false,
      use_background_download_lobby:
        process.env.USE_BACKGROUND_DOWNLOAD_LOBBY === "true" || false,
      use_login_optional_download:
        process.env.USE_LOGIN_OPTIONAL_DOWNLOAD !== undefined
          ? process.env.USE_LOGIN_OPTIONAL_DOWNLOAD === "true"
          : true,
      web_log_server:
        process.env.WEB_LOG_SERVER ||
        "https://networkselftest.ff.garena.com/api/",
      web_url: process.env.WEB_URL || "",
    };

    if (isMaintenance) {
      data.maintenance_announcement = maintenanceAnnouncement;
      data.maintenance_region = maintenanceRegion;
      data.force_to_restart_app = forceRestart;
    }

    res.json(data);
  },
);

module.exports = router;
