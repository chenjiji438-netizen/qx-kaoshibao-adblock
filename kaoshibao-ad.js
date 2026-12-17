// 考试宝 App 去广告脚本（Quantumult X）
// 依据：2026-12-17 考试宝 iOS 18.3.0（com.greatstudy.app）抓包
// 处理接口：
//   1) richmanrules.ksedt.com/intellectWaterfallBidding/find  → 清空广告竞价列表（开屏 adSlot=guide、guidePopUpsKSB、banner、信息流等）
//   2) richmanrules.ksedt.com/serverConfig/*/adConfig.json    → 清空第三方广告 SDK 初始化开关（广点通/酷盈/趣盟/倍孜）
//   3) ksbapi.jxedt.com/banner/get                            → 清空首页 banner 广告
//   4) ksbapi.jxedt.com/popupAd/get、popup/get                → 置空首页弹窗广告
//   5) gw-api.jxedt.com/app/config                            → 清空 launchImg 开屏启动图（驾校一点通品牌图）
// 解析失败或结构异常时原样放行。

(function () {
  try {
    var url = $request.url || '';
    var body = $response.body;
    if (!body) { $done({}); return; }
    var data = JSON.parse(body);
    if (!data || typeof data !== 'object') { $done({}); return; }

    // 1) 广告竞价/瀑布流请求（开屏广告核心接口）
    if (url.indexOf('/intellectWaterfallBidding/find') !== -1) {
      if (data.result && typeof data.result === 'object') {
        if (Array.isArray(data.result.data)) data.result.data = [];
        data.result.shot = false;
      }
      $done({ body: JSON.stringify(data) });
      return;
    }

    // 2) 广告 SDK 配置
    if (url.indexOf('/serverConfig/') !== -1 && url.indexOf('adConfig.json') !== -1) {
      if (data.result && data.result.data && typeof data.result.data === 'object') {
        data.result.data.sdkInitSwitch = {};
      }
      $done({ body: JSON.stringify(data) });
      return;
    }

    // 3) 首页 banner 广告
    if (url.indexOf('ksbapi.jxedt.com/banner/get') !== -1) {
      if (Array.isArray(data.data)) data.data = [];
      $done({ body: JSON.stringify(data) });
      return;
    }

    // 4) 首页弹窗广告
    if (/ksbapi\.jxedt\.com\/(popupAd|popup)\/get/.test(url)) {
      data.data = null;
      $done({ body: JSON.stringify(data) });
      return;
    }

    // 5) 启动页图片（launchImg）
    if (url.indexOf('gw-api.jxedt.com/app/config') !== -1) {
      if (data.result && data.result.launchImg && data.result.launchImg.data) {
        data.result.launchImg.data = {};
      }
      $done({ body: JSON.stringify(data) });
      return;
    }

    $done({});
  } catch (e) {
    $done({});
  }
})();
