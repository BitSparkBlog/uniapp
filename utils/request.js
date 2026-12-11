import { API_BASE } from './config.js';

/**
 * 统一请求封装：后端返回 { code, message, data }。
 * 小程序端只读取公开 section，不涉及登录态。
 */
export function request(path, options = {}) {
  const { method = 'GET', data, params } = options;
  let url = `${API_BASE}${path}`;
  if (params && Object.keys(params).length) {
    const query = Object.keys(params)
      .filter((key) => params[key] !== undefined && params[key] !== null && params[key] !== '')
      .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
      .join('&');
    if (query) url += `?${query}`;
  }

  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method,
      data,
      dataType: 'json',
      timeout: 15000,
      success: (res) => {
        const body = res.data;
        if (res.statusCode !== 200 || !body || body.code !== 0) {
          reject(new Error(body?.message || `请求失败（${res.statusCode}）`));
          return;
        }
        resolve(body.data);
      },
      fail: (err) => reject(new Error(err.errMsg || '无法连接数据接口')),
    });
  });
}

/** 读取单篇文章的点赞状态与计数（服务端按 visitorId 去重） */
export function articleLikeState(id, visitorId) {
  return request(`/article/${encodeURIComponent(id)}/like`, { params: { visitorId } });
}

/** 点赞 / 取消点赞，服务端按 visitorId 幂等 */
export function toggleArticleLike(id, visitorId, action) {
  return request(`/article/${encodeURIComponent(id)}/like`, {
    method: 'POST',
    data: { visitorId, action },
  });
}

/** 读取单个前台数据版块 */
export function section(name, params) {
  return request(`/site/${name}`, { params });
}

/** 一次读取多个版块：并发，失败不阻塞其它版块 */
export function sections(names) {
  return Promise.all(
    names.map((name) =>
      section(name).catch(() => {
        return {};
      })
    )
  );
}
