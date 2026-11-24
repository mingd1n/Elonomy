export const groups = {
  tesla: { label: "Tesla", color: "#ca644a" },
  spacex: { label: "SpaceX", color: "#477aab" },
  xai: { label: "xAI", color: "#6f7c94" },
  neuralink: { label: "Neuralink", color: "#48868a" },
  boring: { label: "The Boring Company", color: "#95774d" },
  x: { label: "X", color: "#687179" },
} as const;

export type Group = keyof typeof groups;
export type Product = {
  id: string;
  name: string;
  group: Group;
  type: string;
  description: string;
  concept?: boolean;
};

export const starbaseSites = [
  { id: "starbase_texas", name: "德克萨斯", keywords: "Starbase Texas 德州 Pad 1 Pad 2",
    description: "地图以 Pad 2 的塔架、底座和星舰展示得州发射区。" },
  { id: "florida_launch_sites", name: "佛罗里达", keywords: "Florida launch sites 佛罗里达发射场 佛州 LC-39A SLC-37",
    description: "LC-39A 的机库与猎鹰 9 展件，以及 SLC-37 的两座星舰发射台。" },
  { id: "starbase_louisiana", name: "路易斯安那", keywords: "Starbase Louisiana Pecan Island",
    description: "以 Pecan Island 的湿地与海湾表现规划场址的概念展件。" },
] as const;

export function catalogProductId(id: string) {
  return starbaseSites.some(site => site.id === id) ? "starbase" : id;
}

const products = [
  ["model_3", "Model 3", "tesla", "电动轿车", "特斯拉的纯电轿车。可查生产交付和适用的驾驶辅助更新。"],
  ["model_y", "Model Y", "tesla", "电动 SUV", "特斯拉的纯电 SUV。Robotaxi 车型与面向个人的量产车分别跟踪。"],
  ["cybertruck", "Cybertruck", "tesla", "电动皮卡", "不锈钢车身的纯电皮卡。"],
  ["semi", "Semi", "tesla", "电动重卡", "特斯拉为物流运输设计的纯电重型卡车。"],
  ["cybercab", "Cybercab", "tesla", "Robotaxi", "为 Robotaxi 车队设计的双座车型。上线范围以地区公告为准。"],
  ["robovan", "Robovan", "tesla", "概念车型", "面向多人出行的自动驾驶车辆概念。"],
  ["roadster", "Roadster", "tesla", "电动跑车", "展示下一代 Roadster 车型。"],
  ["fsd_supervised", "FSD（受监督）", "tesla", "自动驾驶辅助", "需要驾驶员持续监督的驾驶辅助功能。跟踪版本和适用范围。"],
  ["optimus", "Optimus", "tesla", "人形机器人", "特斯拉研发的人形机器人。"],
  ["powerwall", "Powerwall", "tesla", "家用储能", "连接住宅能源系统的储能设备。"],
  ["megapack", "Megapack", "tesla", "大型储能", "面向电网和公用事业的储能系统。"],
  ["tesla_solar", "Solar Roof", "tesla", "太阳能", "屋顶光伏与住宅发电系统。"],
  ["supercharger", "超级充电站", "tesla", "充电网络", "特斯拉面向电动车的快速充电网络。"],
  ["gigafactory", "Gigafactory", "tesla", "制造园区", "特斯拉超级工厂。场景采用奥斯汀厂区模型。"],
  ["tesla_ai_chip", "Tesla AI 芯片", "tesla", "概念展件", "空中的通用芯片示意，用来汇集 Tesla AI 芯片的公开进展。"],
  ["ai5", "AI5", "tesla", "AI 芯片", "特斯拉 AI 芯片项目。量产与设计进度以公告为准。"],
  ["ai6", "AI6", "tesla", "AI 芯片", "特斯拉后续 AI 芯片项目。"],
  ["ai7", "AI7", "tesla", "AI 芯片", "跟踪可能公开的芯片路线图和进展。"],
  ["falcon_9", "Falcon 9", "spacex", "运载火箭", "SpaceX 的两级运载火箭。"],
  ["falcon_heavy", "Falcon Heavy", "spacex", "重型火箭", "使用三根并列芯级的重型运载火箭。"],
  ["starship", "Starship", "spacex", "星舰系统", "展品包括星舰上级、Super Heavy 和发射组合体。"],
  ["starship_hls", "Starship HLS", "spacex", "月球着陆器", "月面上的白色展件，是登月任务中着陆器的示意。"],
  ["starlink", "Starlink", "spacex", "卫星互联网", "低轨卫星和地面接收终端。"],
  ["starlink_mobile", "Starlink Mobile", "spacex", "卫星直连", "跟踪卫星直连移动服务和合作运营商。"],
  ["starmind", "Starmind", "spacex", "轨道算力概念", "轨道算力的概念展件。工程规模和时间表以公开披露为准。"],
  ["starbase", "Starbase", "spacex", "发射场", "SpaceX 发射设施与场址展区。"],
  ["bastrop_turbine_foundry", "Bastrop 铸造厂", "spacex", "制造项目", "跟踪燃气轮机叶片与当地制造设施。"],
  ["terafab", "Terafab", "spacex", "芯片工厂", "以四翼布局表现芯片工厂概念。工程状态按公开披露更新。"],
  ["moon", "月球", "spacex", "月面展区", "与 HLS 着陆器同步环绕的月面展区。"],
  ["colossus", "Colossus", "xai", "数据中心", "训练和运行 AI 模型的算力基础设施。"],
  ["grok", "Grok", "xai", "AI 模型", "跟踪模型发布和应用功能。"],
  ["grok_imagine", "Grok Imagine", "xai", "图像与视频", "跟踪生成图像、视频的产品功能。"],
  ["grok_bot", "Grok Bot", "xai", "AI 助手", "跟踪 Bot 的工作功能与版本。"],
  ["grok_build", "Grok Build", "xai", "开发工具", "面向代码和项目工作的开发工具。"],
  ["cursor", "Cursor", "xai", "开发工具", "AI 编程工具，相关进展以原始公告为准。"],
  ["telepathy_n1", "Neuralink · Telepathy", "neuralink", "脑机接口研究", "空中脑形和植入物为示意，旁边的卡片汇总 Neuralink 的公开研究进展。"],
  ["neuralink_voice", "Neuralink · VOICE", "neuralink", "言语研究", "跟踪语音与沟通相关的脑机接口研究。"],
  ["blindsight", "Neuralink · Blindsight", "neuralink", "视觉研究", "跟踪 Neuralink 视觉相关研究项目。"],
  ["neuralink_r1", "Neuralink · R1", "neuralink", "手术机器人", "展示 Neuralink 手术机器人概念与公开研究进展。"],
  ["boring_loop", "Boring Loop", "boring", "地下交通", "地图以河岸剖面展示地下车道和站厅。"],
  ["prufrock", "Prufrock", "boring", "隧道掘进设备", "以白色圆柱式盾构机展现隧道掘进设备。"],
  ["x_platform", "X 平台", "x", "社交与内容", "空中的 3D X 标志是平台新闻的入口。"],
] as const;

const concepts = new Set(["robovan", "tesla_ai_chip", "starship_hls", "starmind", "terafab", "telepathy_n1"]);
export const catalog: Product[] = products.map(([id, name, group, type, description]) =>
  ({ id, name, group, type, description, concept: concepts.has(id) }));
export const byId = Object.fromEntries(catalog.map(product => [product.id, product])) as Record<string, Product | undefined>;
export const vehicleFsd = ["model_3", "model_y", "cybertruck"];
export const featured = ["terafab", "colossus", "gigafactory", "cybercab", "supercharger", "megapack", "boring_loop", "prufrock", "starbase", "moon", "x_platform", "telepathy_n1", "tesla_ai_chip"];
