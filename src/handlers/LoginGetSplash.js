/**
 * LoginGetSplash  (CSAnnouncementReq -> LoginSplashRes)  [public handshake]
 *
 * Ported from ported_6.js (handleLoginGetSplash). reference: login_get_splash @
 * htpp.py:2531 -> build_login_splash_protobuf @ htpp.py:2423. Returns three
 * announcements and three splash banners (main / secondary / euxiss_baner2).
 * Image base URL is driven by config.domains.cdn (env: CDN_DOMAIN).
 */

'use strict';

const { nowSecs, DEFAULT_REGION } = require('./_shared');
const config = require('../../config/default');

function handleLoginGetSplash(reqObj, ctx) {
  const t = nowSecs();
  const CDN = (config.domains && config.domains.cdn) || 'https://cdn.11-eleven.xyz';
  ctx.logger.info('[ported_6] LoginGetSplash');
  return {
    accouncement_res: {
      announcements: [
        {
          language: 'en',
          order_in_this_language: 1,
          title: 'Welcome!',
          image_url: `${CDN}/assets/branding/banner-main.png`,
          fb_page_id: '',
          image_url_for_lobby: `${CDN}/assets/branding/banner-main.png`,
          link_url: 'https://euxiss.11-eleven.xyz',
          desc: 'Welcome to Euxiss Server',
          start_time: t - 86400 * 30,
          end_time: t + 86400 * 30,
          region: DEFAULT_REGION,
          id: 1,
          use_embedded_browser: true
        },
        {
          language: 'en',
          order_in_this_language: 2,
          title: 'News & Updates',
          image_url: `${CDN}/assets/branding/banner-secondary.png`,
          fb_page_id: '',
          image_url_for_lobby: `${CDN}/assets/branding/banner-secondary.png`,
          link_url: 'https://euxiss.11-eleven.xyz',
          desc: 'Stay tuned for the latest updates',
          start_time: t - 86400 * 30,
          end_time: t + 86400 * 30,
          region: DEFAULT_REGION,
          id: 2,
          use_embedded_browser: true
        },
        {
          language: 'en',
          order_in_this_language: 3,
          title: 'Euxiss',
          image_url: `${CDN}/assets/branding/euxiss_baner2.png`,
          fb_page_id: '',
          image_url_for_lobby: `${CDN}/assets/branding/euxiss_baner2.png`,
          link_url: 'https://euxiss.11-eleven.xyz',
          desc: 'Powered by Euxiss',
          start_time: t - 86400 * 30,
          end_time: t + 86400 * 30,
          region: DEFAULT_REGION,
          id: 3,
          use_embedded_browser: true
        }
      ]
    },
    splash_res: {
      splashBanners: [
        {
          region: DEFAULT_REGION,
          language: 'en',
          id: 1,
          name: 'Main Banner',
          sort_id: 1,
          start_time: t - 86400 * 30,
          end_time: t + 86400 * 30,
          image_url: `${CDN}/assets/branding/banner-main.png`,
          gos_pos: 1,
          gos_url: 'https://euxiss.11-eleven.xyz',
          use_embedded_browser: true,
          sub_go_pos: '',
          video_url: '',
          bg_img_url: `${CDN}/assets/branding/banner-main.png`,
          type: 0,
          platform: 0,
          weight: 1,
          country_code: DEFAULT_REGION,
          using_version: 0,
          active_phone_quality: 0,
          id_last_num: ''
        },
        {
          region: DEFAULT_REGION,
          language: 'en',
          id: 2,
          name: 'Secondary Banner',
          sort_id: 2,
          start_time: t - 86400 * 30,
          end_time: t + 86400 * 30,
          image_url: `${CDN}/assets/branding/banner-secondary.png`,
          gos_pos: 2,
          gos_url: 'https://euxiss.11-eleven.xyz',
          use_embedded_browser: true,
          sub_go_pos: '',
          video_url: '',
          bg_img_url: `${CDN}/assets/branding/banner-secondary.png`,
          type: 0,
          platform: 0,
          weight: 1,
          country_code: DEFAULT_REGION,
          using_version: 0,
          active_phone_quality: 0,
          id_last_num: ''
        },
        {
          region: DEFAULT_REGION,
          language: 'en',
          id: 3,
          name: 'Euxiss Banner',
          sort_id: 3,
          start_time: t - 86400 * 30,
          end_time: t + 86400 * 30,
          image_url: `${CDN}/assets/branding/euxiss_baner2.png`,
          gos_pos: 3,
          gos_url: 'https://euxiss.11-eleven.xyz',
          use_embedded_browser: true,
          sub_go_pos: '',
          video_url: '',
          bg_img_url: `${CDN}/assets/branding/euxiss_baner2.png`,
          type: 0,
          platform: 0,
          weight: 1,
          country_code: DEFAULT_REGION,
          using_version: 0,
          active_phone_quality: 0,
          id_last_num: ''
        }
      ]
    },
    activity_info_res: {
      activitys: [
        { id: 1, data: 100, state: 1 },
        { id: 2, data: 200, state: 2 },
        { id: 3, data: 300, state: 3 }
      ]
    }
  };
}

module.exports = {
  endpoint: 'LoginGetSplash',
  reqType: 'CSAnnouncementReq',
  resType: 'LoginSplashRes',
  handler: handleLoginGetSplash
};
