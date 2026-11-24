import credits from "../../lib/model-credits.json";

export default function Credits() {
  return <main className="credits-page">
    <a href="/">返回生态地图</a>
    <h1>素材与来源</h1>
    <p>Elonomy 是独立的非商业产品展览。品牌与商标属于各自的权利人。厂区布局、X 与 Neuralink 空中展件、通用 AI 芯片和网页 HLS 为展示示意。</p>
    <h2>3D 素材署名</h2>
    <ul>{credits.map(entry=><li key={entry.url}>
      <a href={entry.url} rel="noreferrer" target="_blank">{entry.asset}</a> · {entry.author} · {entry.license}
    </li>)}</ul>
    <p>模型已重新摆放、调色和压缩。授权说明见 <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> 与 <a href="https://creativecommons.org/licenses/by-nc/4.0/">CC BY-NC 4.0</a>。</p>
    <h2>动态来源</h2>
    <p>动态卡片标明发布方、公开链接和可用日期。网站定期读取 Teslarati、Drive Tesla 和 Neuralink 的公开页面，并通过 X 的公开嵌入接口核对已登记的 Tesla 官方帖。数字展品的进展以卡片来源为准。</p>
  </main>;
}
