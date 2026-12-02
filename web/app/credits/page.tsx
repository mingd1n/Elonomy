import credits from "../../lib/model-credits.json";

const surfaces = [
  { asset: "Aerial Ground Rock · 荒漠岩土", slug: "aerial_ground_rock", author: "Rob Tuytel" },
  { asset: "Grass Ground · 草地", slug: "grass_ground", author: "Charlotte Baglioni" },
  { asset: "Concrete Floor 01 · 混凝土", slug: "concrete_floor_01", author: "Rob Tuytel" },
  { asset: "Asphalt 07 · 沥青", slug: "asphalt_07", author: "Charlotte Baglioni" },
];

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
    <h2>场景表面纹理</h2>
    <p>实拍材质经过灰度转换和缩小，用来表现地面与建筑的表面细节。<a href="https://polyhaven.com/license" rel="noreferrer" target="_blank">Poly Haven CC0 授权</a></p>
    <ul>{surfaces.map(({ asset, slug, author })=><li key={slug}>
      <a href={`https://polyhaven.com/a/${slug}`} rel="noreferrer" target="_blank">{asset}</a> · {author}
    </li>)}</ul>
    <h2>开源字体</h2>
    <p>界面西文、品牌字标与遥测数字使用本地官方开源可变字体（SIL Open Font License 1.1），许可证原文保留在 <code>public/fonts/licenses/</code>：</p>
    <ul>
      <li><a href="https://vercel.com/font" rel="noreferrer" target="_blank">Geist</a> · Vercel · SIL OFL 1.1</li>
      <li><a href="https://github.com/mozilla/mozilla-headline-type" rel="noreferrer" target="_blank">Mozilla Headline</a> · Mozilla · SIL OFL 1.1</li>
      <li><a href="https://monaspace.githubnext.com/" rel="noreferrer" target="_blank">Monaspace Krypton</a> · GitHub Next · SIL OFL 1.1</li>
    </ul>
    <h2>动态来源</h2>
    <p>动态卡片标明发布方、公开链接和可用日期。网站定期聚合 NVIDIA Newsroom、NASASpaceflight、SpaceNews、Teslarati、Drive Tesla、Neuralink 官方更新页、Google News 主题 RSS，并通过 X 的公开嵌入接口核对已登记的 Tesla 官方帖。数字展品的进展以卡片来源为准。</p>
  </main>;
}
