// Initial policy for observation. Add provider origins only after checking the
// deployed application; this policy deliberately has no report endpoint.
export const cspReportOnly = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://www.radio88fm.com https://i.ytimg.com https://img.youtube.com",
  "media-src 'self' blob: https://stm39.srvstm.com:9776",
  "frame-src 'self' https://www.youtube-nocookie.com https://playerv.srvstm.com",
  "connect-src 'self' https://radiovox.conectastm.com https://stm39.srvstm.com:9776",
  "worker-src 'self' blob:",
  "form-action 'self'",
].join('; ');
