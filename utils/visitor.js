/**
 * 稳定访客标识：文章点赞靠 visitorId 去重，规则与网站 getVisitorId 一致（UUID v4）。
 * 小程序用 uni.setStorageSync 持久化，不依赖登录。
 */
const VISITOR_ID_KEY = 'bitspark:visitor-id';
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
let cachedVisitorId = '';

function createUuid() {
  const bytes = new Array(16);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.map((byte) => byte.toString(16).padStart(2, '0'));
  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10).join(''),
  ].join('-');
}

export function getVisitorId() {
  if (cachedVisitorId) return cachedVisitorId;
  try {
    let id = uni.getStorageSync(VISITOR_ID_KEY) || '';
    if (!UUID_V4.test(id)) {
      id = createUuid();
      uni.setStorageSync(VISITOR_ID_KEY, id);
    }
    cachedVisitorId = id;
  } catch (err) {
    cachedVisitorId = createUuid();
  }
  return cachedVisitorId;
}
