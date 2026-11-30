import { CircleUserRound, ShoppingBag } from "lucide-react";

export const experienceTitles = {
  account: "登录",
  membership: "订阅方案",
  shop: "周边",
} as const;

export type ExperiencePanelName = keyof typeof experienceTitles;

const signInProviders = ["X", "GitHub", "Google"];
const plans = [
  { name: "标准版", price: 5, ads: "含广告" },
  { name: "免广告版", price: 11, ads: "免广告" },
];

export function ExperiencePanel({ panel }: { panel: ExperiencePanelName }) {
  if (panel === "account") return <div className="experience-stack">
    <p className="product-summary">当前私有预览通过 ChatGPT 账号访问。</p>
    <a className="experience-action" href="/signin-with-chatgpt?return_to=%2F" target="_top">
      <CircleUserRound size={17} aria-hidden="true" />使用 ChatGPT 登录
    </a>
    <section className="panel-section">
      <h3>第三方登录待接入</h3>
      <div className="provider-list">
        {signInProviders.map(provider => <button key={provider} className="provider-option" type="button" disabled>{provider}</button>)}
      </div>
    </section>
  </div>;

  if (panel === "membership") return <div className="experience-stack">
    <p className="product-summary">免费浏览地图，可在当前浏览器关注 3 个展品。</p>
    <div className="membership-plans">
      {plans.map(plan => <article className="membership-plan" key={plan.name}>
        <h3>{plan.name}</h3>
        <p className="plan-price"><strong>¥{plan.price}</strong> <span>/ 月</span></p>
        <ul><li>{plan.ads}</li><li>关注更多展品</li></ul>
      </article>)}
    </div>
    <p className="availability" role="status">方案预览 · 支付待接入</p>
  </div>;

  return <div className="shop-empty">
    <ShoppingBag size={27} strokeWidth={1.5} aria-hidden="true" />
    <p>商品待上架</p>
  </div>;
}
