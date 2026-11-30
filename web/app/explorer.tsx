"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link2, Box, CircleUserRound, Clock3, Crosshair, Globe2, Layers3, Map as MapIcon, Minus, MoonStar, Newspaper,
  Pause, Play, Plus, Rocket, RotateCcw, Search, Star, Sun, X } from "lucide-react";
import { WorldMap, type MapControls } from "./world-map";
import { ExperiencePanel, experienceTitles, type ExperiencePanelName } from "./experience-panel";
import { byId, catalog, catalogProductId, groups, starbaseSites, vehicleFsd, type Group } from "../lib/catalog";
import { baseline, type Update, type UpdateList } from "../lib/updates";

type Panel = "product" | "updates" | "catalog" | "following" | ExperiencePanelName | null;
type Theme = "day" | "night";
type Category = "all" | Group;
const followLimit = 3;
const followStorageKey = "elonomy-followed-exhibits";
const date = (input: string) => input.slice(0,10).replaceAll("-", ".");
const time = (input: string) => new Intl.DateTimeFormat("zh-CN", {
  month: "numeric", day: "numeric", hour:"2-digit", minute:"2-digit", timeZone:"Asia/Shanghai",
}).format(new Date(input));
const starbaseSearch = starbaseSites.map(site => `${site.name} ${site.keywords} ${site.id}`).join(" ").toLowerCase();

export default function Explorer() {
  const [theme,setTheme] = useState<Theme>("day");
  const [paused,setPaused] = useState(false);
  const [panel,setPanel] = useState<Panel>(null);
  const [selected,setSelected] = useState<string|null>(null);
  const [group,setGroup] = useState<Category>("all");
  const [search,setSearch] = useState("");
  const [ready,setReady] = useState(false);
  const [nodeIds,setNodeIds] = useState<string[]>([]);
  const [news,setNews] = useState<UpdateList>({ items:baseline,checkedAt:null,sources:[] });
  const [followed,setFollowed] = useState<string[]>([]);
  const map = useRef<MapControls>(null);
  const input = useRef<HTMLInputElement>(null);
  const op = useRef<HTMLElement | null>(null);

  const openProduct = useCallback((id: string|null) => {
    if (!id) {
      setPanel(current=>current==="product" ? null : current);
      setSelected(null);
      return;
    }
    setSelected(id);
    setPanel("product");
  }, []);

  function openPanel(value: Exclude<Panel,"product"|null>) {
    op.current=document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setSelected(null);
    setPanel(value);
  }

  function close() {
    setPanel(null);
    setSelected(null);
    op.current?.focus();
    op.current=null;
  }

  useEffect(() => {
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    setPaused(reduce.matches);
    const id=new URL(location.href).searchParams.get("product");
    if (id && Object.hasOwn(byId,catalogProductId(id))) openProduct(id);
    try {
      if (localStorage.getItem("elonomy-theme")==="night") setTheme("night");
      const stored: unknown = JSON.parse(localStorage.getItem(followStorageKey) ?? "[]");
      if (Array.isArray(stored)) {
        const ids = stored.filter((value): value is string => typeof value === "string").map(catalogProductId);
        setFollowed([...new Set(ids.filter(id => Object.hasOwn(byId,id)))].slice(0,followLimit));
      }
    } catch {
      // The map and in-session follows remain usable when storage is unavailable.
    }
    const controller = new AbortController();
    const load = async () => {
      try {
        const response=await fetch("/api/updates", { signal: controller.signal });
        if (!response.ok) return;
        setNews(await response.json() as UpdateList);
      } catch {
        // A checked starter snapshot remains readable when the network is offline.
      }
    };
    void load();
    const timer=setInterval(() => { if (document.visibilityState==="visible") void load(); },15*60*1000);
    return () => {
      clearInterval(timer);
      controller.abort();
    };
  }, [openProduct]);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.key==="Escape") {
        setPanel(null);
        setSelected(null);
        op.current?.focus();
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase()==="k") {
        event.preventDefault();
        op.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        setSelected(null);
        setPanel("catalog");
      }
    };
    window.addEventListener("keydown",keys);
    return () => window.removeEventListener("keydown",keys);
  }, []);
  useEffect(() => { if (panel==="catalog") input.current?.focus(); },[panel]);

  function lighting(next: Theme) {
    setTheme(next);
    try { localStorage.setItem("elonomy-theme",next); } catch { /* In-session theme is already updated. */ }
  }

  function toggleFollow(id: string) {
    const active = followed.includes(id);
    if (!active && followed.length >= followLimit) return;
    const next = active ? followed.filter(item=>item!==id) : [...followed,id];
    setFollowed(next);
    try { localStorage.setItem(followStorageKey,JSON.stringify(next)); } catch { /* In-session state is already updated. */ }
  }

  const product = selected ? byId[catalogProductId(selected)] : undefined;
  const activeSite = product?.id === "starbase" ? starbaseSites.find(site => site.id === selected) ?? starbaseSites[0] : undefined;
  const exhibitId = activeSite?.id ?? product?.id;
  const isFollowed = !!product && followed.includes(product.id);
  const canFollow = isFollowed || followed.length < followLimit;
  const panelTitle = product?.name ?? (panel === "updates" ? "最新动态" : panel === "catalog" ? "查找展品" :
    panel === "following" ? "我的关注" : panel && panel !== "product" ? experienceTitles[panel] : "展品详情");
  const matching = useMemo(() => {
    const query=search.trim().toLowerCase();
    return catalog.filter(product=>(group==="all" || product.group===group) &&
      (!query || `${product.name} ${product.type} ${product.id} ${groups[product.group].label}`.toLowerCase().includes(query) ||
        (product.id === "starbase" && starbaseSearch.includes(query))));
  },[group,search]);
  const latest = useMemo(() => news.items.filter(item=>group==="all" ||
    item.product_ids.some(id=>byId[catalogProductId(id)]?.group===group)),[news.items,group]);
  const followedNews = useMemo(() => news.items.filter(item=>item.product_ids.some(id=>followed.includes(catalogProductId(id)))),[news.items,followed]);
  const feature = news.items.find(item=>item.id==="tesla-fsd-v15") ?? baseline[0];
  const previews = useMemo(() => {
    const titles: Record<string,string> = {};
    for (const row of news.items) for (const id of row.product_ids) titles[id] ??= row.title;
    for (const vehicle of vehicleFsd) titles[vehicle] ??= feature.title;
    return titles;
  },[news.items,feature.title]);
  const direct = exhibitId ? news.items.filter(item=>item.product_ids.includes(exhibitId) ||
    (activeSite && item.product_ids.includes("starbase"))).sort((a,b)=>
    (b.source_type==="官方"?1:0)-(a.source_type==="官方"?1:0) ||
    (b.published_at ?? b.checked_at).localeCompare(a.published_at ?? a.checked_at)) : [];
  const fsdRelated = selected && vehicleFsd.includes(selected) ? [
    feature,...news.items.filter(entry=>entry.id!==feature.id && entry.product_ids.includes("fsd_supervised")).slice(0,1),
  ] : [];

  return <main className="explorer" data-theme={theme}>
    <header className="topbar">
      <a className="brand" href="/" aria-label="Elonomy 生态地图首页">
        <span className="brand-icon"><Globe2 size={20} strokeWidth={1.6}/></span>
        <strong>ELONOMY</strong>
        <span className="brand-sub">生态地图</span>
      </a>
      <nav className="top-nav" aria-label="站点导航">
        <button className={!panel || panel==="product" ? "active" : ""} aria-label="探索地图" onClick={()=>{close();map.current?.reset();}}>
          <MapIcon size={16}/> <span>探索地图</span>
        </button>
        <button className={panel==="updates" ? "active" : ""} aria-label="最新动态" onClick={()=>openPanel("updates")}>
          <Newspaper size={16}/> <span>最新动态</span>
        </button>
        <button className={panel==="following" ? "active follow-nav" : "follow-nav"} aria-label="我的关注" title="我的关注" onClick={()=>openPanel("following")}>
          <Star size={16}/> <span>我的关注</span>
        </button>
      </nav>
      <div className="top-actions">
        <button className="search-button" onClick={()=>openPanel("catalog")} aria-label="搜索展品">
          <Search size={17}/> <span>搜索展品</span> <kbd>⌘ K</kbd>
        </button>
        <div className="lighting" aria-label="场景光照">
          <button aria-label="白天模式" title="白天模式" aria-pressed={theme==="day"} onClick={()=>lighting("day")}><Sun size={17}/></button>
          <button aria-label="夜间模式" title="夜间模式" aria-pressed={theme==="night"} onClick={()=>lighting("night")}><MoonStar size={16}/></button>
        </div>
        <button className="account-button" aria-label="登录" title="登录" aria-expanded={panel==="account"} onClick={()=>openPanel("account")}>
          <CircleUserRound size={17}/><span>登录</span>
        </button>
      </div>
    </header>

    <section className="stage" aria-label="3D 生态地图">
      <WorldMap ref={map} {...{theme,paused,group,previews}} selected={product?.id ?? null} onOpen={openProduct}
        onStatus={(status,nodes)=>{setReady(status==="ready");if(nodes)setNodeIds(nodes);}} />
      <div className="map-intro">
        <h1>马斯克生态地图</h1>
        <p>点击展品，查看最新进展与出处。</p>
      </div>

      <button className="headline-float" onClick={()=>openProduct("fsd_supervised")}>
        <span className="headline-icon"><Newspaper size={18}/></span>
        <span><small>Tesla 动态速览</small><strong>{feature.title}</strong></span>
      </button>

      <div className="map-tools" aria-label="地图操作">
        <button className="launch-control" disabled={!ready} aria-label="播放星舰演示" onClick={()=>map.current?.launchStarship()}>
          <Rocket size={16} aria-hidden="true"/><span>星舰演示</span>
        </button>
        <div className="tool-stack">
          <button disabled={!ready} aria-label="放大地图" title="放大" onClick={()=>map.current?.zoom(.80)}><Plus size={18}/></button>
          <button disabled={!ready} aria-label="缩小地图" title="缩小" onClick={()=>map.current?.zoom(1.25)}><Minus size={18}/></button>
          <button disabled={!ready} aria-label="重置视角" title="总览" onClick={()=>map.current?.reset()}><RotateCcw size={17}/></button>
        </div>
        <button className="orbit-switch" disabled={!ready} aria-pressed={paused} onClick={()=>setPaused(p=>!p)}
          aria-label={paused?"播放空中环绕":"暂停空中环绕"} title={paused?"播放空中环绕":"暂停空中环绕"}>
          {paused?<Play size={16}/>:<Pause size={16}/>}
        </button>
      </div>

      {panel && <aside className="side-panel" aria-label={panel==="catalog" ? "展品目录" : panelTitle}>
        <div className="panel-header">
          <div>
            {(product || panel==="catalog" || panel==="updates") && <span className="panel-kicker">{product?
              <><i style={{"--source-color":groups[product.group].color} as CSSProperties}/>{groups[product.group].label} · {product.type}</>:
              panel==="catalog" ? <><Layers3 size={14}/> 展品目录</>:<><Newspaper size={14}/> 产品动态</>}</span>}
            <h2>{panelTitle}</h2>
          </div>
          <button className="close" onClick={close} aria-label="关闭侧栏"><X size={20}/></button>
        </div>
        <div className="panel-scroll" key={product?.id ?? panel}>
          {panel==="product" && product && <>
            {activeSite && <div className="filters site-picker" role="group" aria-label="Starbase 分区">
              {starbaseSites.map(site => <button key={site.id} type="button" aria-pressed={activeSite.id === site.id}
                onClick={()=>setSelected(site.id)}>{site.name}</button>)}
            </div>}
            <p className="product-summary">{activeSite?.description ?? product.description}</p>
            <div className="product-actions">
              {exhibitId && nodeIds.includes(exhibitId) && <button className="locate" onClick={()=>map.current?.locate(exhibitId)}>
                <Crosshair size={15}/>{activeSite ? "定位场区" : "定位展品"}
              </button>}
              <button className="locate follow-button" aria-pressed={isFollowed} disabled={!canFollow} onClick={()=>toggleFollow(product.id)}>
                <Star size={15}/>{isFollowed ? "已关注" : canFollow ? "关注展品" : "已达关注上限"}
              </button>
            </div>
            <div className="panel-section">
              <h3>最近动态</h3>
              {direct.length ? direct.slice(0,6).map(update=><NewsCard key={update.id} update={update}/>) :
                <p className="empty">{activeSite ? "此场区暂无已核实的新动态。" : "这个产品暂无已核实的新动态。"}</p>}
            </div>
            {fsdRelated.length>0 && <div className="panel-section">
              <h3>相关车辆功能</h3>
              {fsdRelated.map(update=><NewsCard key={update.id} update={update}/>)}
            </div>}
          </>}

          {panel==="catalog" && <>
            <label className="search-field"><Search size={19}/><input ref={input} value={search}
              placeholder="车型、公司或展品" onChange={e=>setSearch(e.target.value)}/></label>
            <div className="directory">
              {matching.length ? matching.map(product=><button key={product.id} className="directory-item"
                onClick={()=>openProduct(product.id)}>
                <i style={{"--source-color":groups[product.group].color} as CSSProperties}/>
                <span><strong>{product.name}</strong><small>{groups[product.group].label} · {product.type}</small></span>
                {nodeIds.includes(product.id) && <Box size={15} aria-label="地图中有展品"/>}
              </button>) : <p className="empty">没有找到匹配的展品。</p>}
            </div>
          </>}

          {panel==="updates" && <>
            <p className="sync"><Clock3 size={14}/>{news.checkedAt ? `公开来源核对于 ${time(news.checkedAt)}` : "显示最近一次已核对的动态"}</p>
            {latest.length ? latest.slice(0,30).map(update=><NewsCard key={update.id} update={update}
              showProduct onProduct={openProduct}/>) : <p className="empty">这个分类暂无已核实的新动态。</p>}
          </>}

          {panel==="following" && <>
            <p className="product-summary">已关注 {followed.length} / {followLimit} 个展品，记录保存在当前浏览器。</p>
            {followed.length ? <>
              <ul className="followed-list">
                {followed.map(id => <li key={id}>
                  <button className="followed-exhibit" onClick={()=>openProduct(id)}>{byId[id]?.name}</button>
                  <button className="locate" onClick={()=>toggleFollow(id)} aria-label={`取消关注 ${byId[id]?.name}`}>取消关注</button>
                </li>)}
              </ul>
              <div className="panel-section">
                <h3>已关注展品动态</h3>
                {followedNews.length ? followedNews.slice(0,30).map(update=><NewsCard key={update.id} update={update}
                  showProduct onProduct={openProduct}/>) : <p className="empty">已关注的展品暂无已核实的新动态。</p>}
              </div>
            </> : <button className="locate" onClick={()=>openPanel("catalog")}><Search size={15}/>查找展品</button>}
          </>}

          {(panel==="account" || panel==="membership" || panel==="shop") && <ExperiencePanel panel={panel}/>}
        </div>
      </aside>}
    </section>

    <footer className="map-footer">
      <div className="filters" aria-label="筛选公司">
        <button aria-pressed={group==="all"} onClick={()=>setGroup("all")}><Layers3 size={15}/> 全部</button>
        {Object.entries(groups).map(([id,value]) =>
          <button key={id} aria-pressed={group===id} onClick={()=>setGroup(id as Group)}
            style={{"--source-color":value.color} as CSSProperties}><i/>{value.label}</button>)}
      </div>
      <div className="footer-meta">
        <span>拖动旋转 · 滚轮缩放</span>
        <button onClick={()=>openPanel("membership")}>订阅</button>
        <button onClick={()=>openPanel("shop")}>周边</button>
        <a href="/credits">素材与来源</a>
      </div>
    </footer>
  </main>;
}

function NewsCard({ update, showProduct, onProduct }:{
  update: Update; showProduct?: boolean; onProduct?: (id: string)=>void
}) {
  const stamp = update.published_at ?? update.event_date;
  const products = showProduct ? new Map(update.product_ids.map(id => [catalogProductId(id), id])) : undefined;
  return <article className="news-card">
    <div className="news-meta">
      <span>{update.label}</span>
      <span>{stamp ? date(stamp) : `核对于 ${date(update.checked_at)}`}</span>
    </div>
    <h4>{update.title}</h4>
    {update.summary && <p>{update.summary}</p>}
    {update.market && <div className="news-market">{update.market}</div>}
    <a className="source-link" href={update.source_url} target="_blank" rel="noreferrer">
      {update.source_name}<Link2 size={14}/>
    </a>
    {update.related_source && <a className="secondary-link" href={update.related_source.url} target="_blank" rel="noreferrer">
      {update.related_source.name}<Link2 size={13}/>
    </a>}
    {products && onProduct && <div className="news-products">
      {[...products].slice(0,3).map(([id, exhibit])=>byId[id] &&
        <button key={id} onClick={()=>onProduct(exhibit)}>{byId[id]?.name}</button>)}
    </div>}
  </article>;
}
