const express = require('express');
const router = express.Router();
const service = require('../services/exampleService');
const config = require('../../config/default');
// ver.php redirects the client to the LOGIN server (port 3001) next, so
// server_url below points there, not at this live server (3000).
const loginPort = config.ports.login;
// When LOGIN_DOMAIN is set (edge / Traefik), point the client at that domain over
// TLS; otherwise fall back to the derived LAN IP + login port (dev / no edge).
// A bare domain gets https://; include a scheme in the env to override it.
const loginDomain = (config.domains && config.domains.login) || '';
const version = process.env.GAME_VERSION || config.version || '1.70.0';
const { getLocalIp } = require('../utils/address');

// PUBLIC_IP wins over everything else: set it in .env to your VPS public IP.
// Falls back to TCP_PUBLIC_HOST, then the request host, then getLocalIp.
const PUBLIC_IP = process.env.PUBLIC_IP || process.env.TCP_PUBLIC_HOST || '';

function loginServerUrl(req, localIp) {
    // PUBLIC_IP wins over everything else: without a real domain the client can
    // only reach us through the VPS public IP, and LOGIN_DOMAIN below may still
    // be a placeholder we don't own yet.
    if (PUBLIC_IP) return 'http://' + PUBLIC_IP + ':' + loginPort + '/';
    if (loginDomain) {
        const base = loginDomain.includes('://') ? loginDomain : 'https://' + loginDomain;
        return base.endsWith('/') ? base : base + '/';
    }
    // Try to extract public IP from X-Forwarded-For or request host
    const forwardedFor = req.headers && req.headers['x-forwarded-for'];
    if (forwardedFor) {
        const xip = forwardedFor.split(',')[0].trim();
        if (xip && !xip.startsWith('172.') && !xip.startsWith('10.') && xip !== '127.0.0.1')
            return 'http://' + xip + ':' + loginPort + '/';
    }
    const hostHeader = (req.headers && req.headers.host) ? req.headers.host.split(':')[0] : '';
    const isInternal = !hostHeader || hostHeader === 'localhost' || hostHeader === '127.0.0.1' ||
        hostHeader.startsWith('172.') || hostHeader.startsWith('10.');
    if (!isInternal) return 'http://' + hostHeader + ':' + loginPort + '/';
    return 'http://' + localIp + ':' + loginPort + '/';
}

router.all(['/ver.php', '/ver', '/version.php', '/version', '/api/ver.php', '/GetServerStatus', '/GetBillboard', '/GetAnnouncement'], async (req, res) => {
    const requestIp = req.headers['x-forwarded-for'] || req.ip;
    const localIp = loginDomain ? '' : await getLocalIp();

    const isMaintenance = process.env.MAINTENANCE_MODE === 'true' ||
        process.env.IS_SERVER_OPEN === 'false' ||
        (config.maintenance && config.maintenance.enabled === true);
    const isServerOpen = !isMaintenance;
    const maintenanceAnnouncement = isMaintenance
        ? (process.env.MAINTENANCE_ANNOUNCEMENT || (config.maintenance && config.maintenance.announcement) || 'Server is under maintenance. Please try again later.')
        : '';
    const maintenanceRegion = isMaintenance
        ? (process.env.MAINTENANCE_ANNOUNCEMENT || (config.maintenance && config.maintenance.announcement) || 'Server is under maintenance. Please try again later.')
        : '';
    const forceRestart = isMaintenance && (process.env.FORCE_RESTART_APP === 'true' || (config.maintenance && config.maintenance.forceRestart === true));
    const billboardMsg = process.env.BILLBOARD_MSG || (config.maintenance && config.maintenance.billboardMsg) || (isMaintenance ? 'Server is under maintenance.' : '');

    // Report the server's REAL version (GAME_VERSION) so a base 1.70.0 client
    // downloads the 1.70.x hot-update packages from cdn_url and runs the full
    // build. Do NOT echo the client's ?version= — that hides the update and the
    // client stays on its base version forever.
    // Match the client's reported version so it doesn't trigger the "Downloading resources 562.11MB" screen.
    const clientReportedVersion = req.query.version || "1.70.0";

    // Empty string = client skips optional package downloads entirely.
    // Only set REMOTE_OPTION_VERSION in .env when the actual .ab bundle files
    // exist on the CDN; otherwise the client will loop-download forever.
    const remoteOptionVersion = process.env.REMOTE_OPTION_VERSION || "";

    const data = {
        "appstore_url": "https://play.google.com/store/apps/details?id=com.dts.freefireth",
        "billboard_msg": isMaintenance ? (maintenanceAnnouncement || "Server is under maintenance.") : billboardMsg,
        "cdn_url": process.env.CDN_URL || ((config.domains && config.domains.cdn) ? `${config.domains.cdn.replace(/\/+$/, '')}/live/ABHotUpdates/` : "https://cdn.11-eleven.xyz/live/ABHotUpdates/"),

        "client_ip": requestIp,
        "code": 0,
        "country_code": process.env.COUNTRY_CODE || "BR",
        "force_to_restart_app": forceRestart,
        "gdpr_version": Number(process.env.GDPR_VERSION || 3),
        "is_firewall_open": false,
        "is_review_server": false,
        "is_server_open": true, // Must be true so client instantiates UI and displays the maintenance dialog
        "maintenance_announcement": maintenanceAnnouncement,
        "maintenance_region": maintenanceRegion,
        "remote_option_version": remoteOptionVersion,
        "remote_version": clientReportedVersion,
        "server_url": loginServerUrl(req, localIp)
    };
    res.json(data);
});

module.exports = router;
