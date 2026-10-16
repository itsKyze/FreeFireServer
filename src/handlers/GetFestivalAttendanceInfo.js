'use strict';

function handler(reqObj, ctx) {
  const account = ctx && ctx.account;
  const src = account && account.festival_attendance;
  if (!src || typeof src !== 'object') {
    return {
      attendance: [],
      is_signed_today: false,
      act_text1: '',
      act_text2: '',
      act_text3: '',
      start_time: 0,
      end_time: 0,
      is_in_attendance_time: false,
      festival_item_id1: 0,
      festival_item_id2: 0
    };
  }

  const attendance = Array.isArray(src.attendance) ? src.attendance.map((x) => ({
    id: Number(x.id || 0),
    signed: Number(x.signed || 0),
    awards: Array.isArray(x.awards) ? x.awards : [],
    drop_max_num: Number(x.drop_max_num || 0)
  })).filter((x) => x.id > 0) : [];

  return {
    attendance,
    is_signed_today: !!src.is_signed_today,
    act_text1: String(src.act_text1 || ''),
    act_text2: String(src.act_text2 || ''),
    act_text3: String(src.act_text3 || ''),
    start_time: Number(src.start_time || 0),
    end_time: Number(src.end_time || 0),
    is_in_attendance_time: !!src.is_in_attendance_time,
    festival_item_id1: Number(src.festival_item_id1 || 0),
    festival_item_id2: Number(src.festival_item_id2 || 0)
  };
}

module.exports = {
  endpoint: 'GetFestivalAttendanceInfo',
  reqType: null,
  resType: 'CSGetFestivalAttendanceInfoRes',
  handler
};
