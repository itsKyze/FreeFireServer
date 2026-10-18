const logger = require('../logger');

// Credential-bearing fields (login_token, session token, access_token, secrets) must
// never reach the logs in full: anyone with log access could replay them. Keep a short
// prefix + length so lines can still be correlated. Only strings are touched, so numeric
// fields such as token_expires_at / match_token_num are logged unchanged.
const SENSITIVE_KEY = /(token|secret|password|passwd|session_key|access_key|api_key)/i;

function redact(key, v) {
  if (typeof v !== 'string' || !SENSITIVE_KEY.test(key) || v.length <= 8) return v;
  return `${v.slice(0, 6)}…[redacted ${v.length}]`;
}

// Safe JSON for log lines: render Buffers compactly, tolerate BigInt, redact
// credentials, and cap the length so a huge message can't flood the log.
function safeJson(value, max = 4000) {
  let out;
  try {
    out = JSON.stringify(value, (key, v) => {
      v = redact(key, v);
      if (Buffer.isBuffer(v)) return `<Buffer ${v.length}B>`;
      if (v && v.type === 'Buffer' && Array.isArray(v.data)) return `<Buffer ${v.data.length}B>`;
      if (typeof v === 'bigint') return v.toString();
      return v;
    });
  } catch (err) {
    return `<unserialisable: ${err.message}>`;
  }
  if (out && out.length > max) out = out.slice(0, max) + `…(+${out.length - max})`;
  return out;
}

module.exports = applyRequestLogger;
module.exports.safeJson = safeJson;

function applyRequestLogger(app) {
    app.use((req, res, next) => {
        const start = performance.now();

        res.on('finish', () => {
            const elapsed = (performance.now() - start).toFixed(2);

            let msg =
                `[HTTP] ${req.method.padEnd(6)} ` +
                `${req.originalUrl} -> ${res.statusCode} (${elapsed}ms)`;

            // Protobuf game routes: the router AES-decrypts + protobuf-decodes the
            // body and attaches the decoded request/response objects. Log THOSE
            // as JSON — never the raw encrypted Buffer (`req.body`).
            if (req.decodedRequest !== undefined) {
                const t = req.reqTypeName ? ` (${req.reqTypeName})` : '';
                msg += ` | req${t}=${safeJson(req.decodedRequest)}`;
                if (req.decodedResponse !== undefined) {
                    // GetBackpack can legitimately contain the complete 1.69.1
                    // catalogue. JSON-stringifying tens of thousands of objects
                    // just to truncate the log is expensive and adds latency to
                    // the request's finish path. Log a compact summary instead.
                    // GetStore is the same story (~9 MB of store items per open).
                    if (req.endpointName === 'GetBackpack') {
                        const items = Array.isArray(req.decodedResponse.items) ? req.decodedResponse.items : [];
                        msg += ` | res={items:${items.length}}`;
                    } else if (req.endpointName === 'GetStore') {
                        const items = Array.isArray(req.decodedResponse.store_items) ? req.decodedResponse.store_items : [];
                        msg += ` | res={store_items:${items.length}}`;
                    } else {
                        msg += ` | res=${safeJson(req.decodedResponse)}`;
                    }
                }
            } else if (
                req.body &&
                !Buffer.isBuffer(req.body) &&
                typeof req.body === 'object' &&
                Object.keys(req.body).length > 0 &&
                ['POST', 'PUT', 'PATCH'].includes(req.method)
            ) {
                // Non-protobuf JSON routes (the legacy Express routes).
                msg += ` | body=${safeJson(req.body)}`;
            }

            logger.info(msg);
        });

        next();
    });
};
