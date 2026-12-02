export type Update = {
  id: string;
  product_ids: string[];
  title: string;
  summary: string;
  event_date: string | null;
  published_at: string | null;
  checked_at: string;
  source_name: string;
  source_url: string;
  source_type: "官方" | "媒体";
  label: string;
  market?: string;
  related_source?: { name: string; url: string };
};

export type SourceResult = { name: string; state: "ok" | "unavailable"; count: number };
export type UpdateList = { items: Update[]; checkedAt: string | null; sources: SourceResult[] };
export const rollOut = "https://x.com/Tesla/status/2124222447855743019";
const quarter = "https://assets-ir.tesla.com/tesla-contents/IR/TSLA-Q3-2026-Update.pdf";
const checked = "2026-12-02";

function item(
  id: string, product_ids: string[], title: string, summary: string, published: string | null,
  source_name: string, source_url: string, label: string, extra: Partial<Update> = {},
): Update {
  return { id, product_ids, title, summary, event_date: null, published_at: published, checked_at: checked,
    source_name, source_url, source_type: "官方", label, ...extra };
}

export const baseline: Update[] = [
  item("nvidia-spacex-vera-rubin-space", ["starmind", "starlink", "starship", "colossus"],
    "NVIDIA 与 SpaceX 联合发布 Vera Rubin NVL72 太空算力平台（Kyber Galaxy）",
    "NVIDIA 正式发布与 SpaceX 联合设计的太空级 AI 算力平台 Kyber Galaxy，将 Vera Rubin NVL72（72 颗 Rubin GPU + 36 颗 Vera CPU）压缩至地面机柜三分之一尺寸与约 500 kg 重量，面向 Starmind 轨道数据中心卫星部署，计划 2027 年首发入轨。",
    "2026-12-01", "NVIDIA Newsroom",
    "https://nvidianews.nvidia.com/news/nvidia-launches-vera-rubin-nvl72-space-computing-platform-in-partnership-with-spacex",
    "官方合作", { event_date: "2026-12-01" }),
  item("fcc-starmind-1m-satellites", ["starmind", "starlink"],
    "美国 FCC 有条件批准 SpaceX 部署至多 100 万颗 Starmind 轨道算力卫星",
    "FCC 批准 SpaceX 建设低轨太空数据中心星座 Starmind（首批 AI1 卫星配 75 米翼展、210 kW 太阳翼，结合 Starlink 激光链路互联），监管里程碑覆盖 2033 至 2040 年。",
    "2026-11-26", "NASASpaceflight",
    "https://www.nasaspaceflight.com/2026/11/fcc-authorizes-spacex-1-million-starmind-2040/",
    "监管批复", { event_date: "2026-11-25", source_type: "媒体" }),
  item("starship-v3-timelines", ["starship", "starbase_texas"],
    "Starship V3 建造与测试计划推进高频率发射节奏",
    "NASASpaceflight 跟踪 Starbase 星舰 V3 箭体制造与地面测试节点，指向更高频次的轨道发射与重复使用准备。",
    "2026-12-01", "NASASpaceflight",
    "https://www.nasaspaceflight.com/2026/12/starship-v3-build-timelines/",
    "媒体报道", { source_type: "媒体" }),
  item("tesla-fsd-v15", ["fsd_supervised"], "FSD v15 开始分批推送",
    "特斯拉宣布开始推送 FSD（受监督）v15。官方帖没有列出适用车型、硬件或市场，实际版本以车辆里的软件更新为准。",
    "2026-11-21", "Tesla 官方 X", rollOut, "开始推送",
    { event_date: "2026-11-21", related_source: { name: "Not a Tesla App · 版本记录",
      url: "https://www.notateslaapp.com/software-updates/version/2026.38.6.11/release-notes" } }),
  item("cybercab-austin-dallas", ["cybercab"], "Cybercab 在奥斯汀和达拉斯开放部分区域乘车",
    "Tesla 支持页列出 Cybercab 在得州奥斯汀与达拉斯的部分区域提供乘车服务。其他城市的 Model Y Robotaxi 服务另列。",
    null, "Tesla Support", "https://www.tesla.com/support/robotaxi/cybercab", "运营范围",
    { market: "美国 · 得克萨斯州" }),
  item("cybercab-detroit", ["cybercab"], "媒体追踪底特律地区的冬季测试",
    "Axios 报道 Tesla 在底特律都会区开展 Cybercab 测试。这里报道的是测试活动。",
    "2026-11-20", "Axios Detroit", "https://www.axios.com/local/detroit/2026/11/20/waymo-tesla-robotaxi-race-winter-testing", "媒体报道",
    { market: "美国 · 密歇根州", source_type: "媒体" }),
  item("tesla-q3-deliveries", ["model_3", "model_y"], "Tesla 公布第三季度 Model 3/Y 合计交付",
    "Tesla 公布 2026 年第三季度 Model 3 与 Model Y 合计交付 478,237 辆，合计生产 457,387 辆。",
    "2026-10-02", "Tesla Investor Relations",
    "https://ir.tesla.com/press-release/tesla-third-quarter-2026-production-deliveries-and-deployments", "季度公告",
    { market: "全球" }),
  item("tesla-q3-semi", ["semi"], "Tesla Semi 在内华达启动批量生产",
    "Tesla 季度更新披露 Semi 开始批量生产，制造地点为内华达州。",
    "2026-10-21", "Tesla 第三季度更新", quarter, "生产", { market: "美国 · 内华达州" }),
  item("tesla-q3-optimus", ["optimus"], "Tesla 披露 Optimus 已在弗里蒙特开始生产",
    "Tesla 在季度更新中列出 Optimus 在加州弗里蒙特开始生产。更新未给出面向个人的交付日期。",
    "2026-10-21", "Tesla 第三季度更新", quarter, "生产", { market: "美国 · 加利福尼亚州" }),
  item("tesla-q3-storage", ["megapack", "powerwall"], "Tesla 第三季度储能部署 13.7 GWh",
    "Tesla 公布季度储能总部署量。公告使用产品合计口径。",
    "2026-10-02", "Tesla Investor Relations",
    "https://ir.tesla.com/press-release/tesla-third-quarter-2026-production-deliveries-and-deployments", "季度公告", { market: "全球" }),
  item("tesla-ai5-q1", ["ai5", "tesla_ai_chip"], "Tesla 在季度材料中展示 AI5 芯片",
    "Tesla 在 2026 年第一季度更新里收录了 AI5 的照片。地图上的悬浮展品采用通用芯片造型。",
    "2026-04-22", "Tesla 第一季度更新", "https://assets-ir.tesla.com/tesla-contents/IR/TSLA-Q1-2026-Update.pdf", "项目资料"),
  item("starship-test-15", ["starship", "starbase_texas"], "SpaceX 公布星舰第 15 次飞行试验任务",
    "SpaceX 任务页列出这次试飞的计划与任务流程。任务结果以官方后续发布为准。",
    null, "SpaceX · 任务页", "https://www.spacex.com/launches/starship-flight-15", "试飞任务"),
  item("neuralink-telepathy", ["telepathy_n1"], "Neuralink 发布 Telepathy 两年研究回顾",
    "Neuralink 总结了临床研究的进展，并在公告中披露参与者累计达到 21 人。",
    "2026-01-28", "Neuralink", "https://neuralink.com/updates/two-years-of-telepathy/", "临床研究"),
  item("vegas-loop", ["boring_loop"], "Vegas Loop 公布当前站点与乘车信息",
    "The Boring Company 的项目页提供可用站点、票务与运营信息。",
    null, "The Boring Company", "https://www.boringcompany.com/projects/las-vegas-loop", "运营信息",
    { market: "美国 · 拉斯维加斯" }),
  item("x-subscription", ["x_platform", "grok", "grok_bot", "cursor"], "推出包含 X Premium 的组合订阅",
    "发布方公布将 X Premium、Grok、Grok Bot 与 Cursor 纳入同一订阅计划。",
    "2026-10-14", "SpaceXSI", "https://x.ai/news/x-subscription", "产品公告"),
  item("grok-bot-1", ["grok_bot"], "Grok Bot 1.0 发布",
    "官方公告介绍了面向团队协作的新版本，并列出助手可以处理的工作类型。",
    "2026-11-11", "SpaceXSI", "https://x.ai/news/grok-bot-1-0", "产品发布"),
  item("colossus-compute", ["colossus"], "公布 Colossus 1 算力合作",
    "SpaceXSI 公布与 Anthropic 的协议，向后者提供 Colossus 1 的算力访问。",
    "2026-05-15", "SpaceXSI", "https://x.ai/news/anthropic-compute-partnership", "官方公告"),
  item("charging-support", ["supercharger"], "Tesla 的超级充电站使用说明",
    "Tesla 支持页提供查找充电站、收费和操作信息。具体站点与开放范围可通过 Tesla 地图查看。",
    null, "Tesla Support", "https://www.tesla.com/support/charging/supercharger", "使用信息"),
];
