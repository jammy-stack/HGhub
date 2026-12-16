import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { InstalledPlugin } from "./client";
import {
  BUILTIN_SOURCES, CATEGORIES, SOURCE_GROUPS, customSourceFromInput, fetchSource,
  mergeFeeds, readFinderCache, safeWebUrl, writeFinderCache,
  type FinderItem, type FinderOutcome, type FinderSource,
} from "./pluginFinderData";
import "./plugin-finder.css";

type FinderTab = "recommend" | "categories" | "all" | "sources";
const CACHE_KEY = "hghub-plugin-finder-sources-v1";

function storedCustomSources(): FinderSource[] {
  try {
    const value = JSON.parse(localStorage.getItem(CACHE_KEY) || "[]") as FinderSource[];
    return Array.isArray(value) ? value.filter(source => source?.custom && typeof source.url === "string") : [];
  } catch { return []; }
}

function itemSearchText(item: FinderItem): string {
  return [item.id, item.name, item.version, item.description, item.author, item.category, ...item.tags].join(" ").toLocaleLowerCase();
}

export default function PluginFinder({ installed, showAdult }: { installed: InstalledPlugin[]; showAdult: boolean }) {
  const cached = useMemo(() => readFinderCache(), []);
  const [customSources, setCustomSources] = useState(storedCustomSources);
  const [items, setItems] = useState<FinderItem[]>(cached?.items || []);
  const [outcomes, setOutcomes] = useState<FinderOutcome[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<FinderTab>("recommend");
  const [category, setCategory] = useState("全部");
  const [selected, setSelected] = useState<FinderItem | null>(null);
  const [customUrl, setCustomUrl] = useState("");
  const [adding, setAdding] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [freshIds, setFreshIds] = useState<string[]>([]);
  const previousItems = useRef(cached?.items || []);
  const sourceList = useMemo(() => [...BUILTIN_SOURCES, ...customSources], [customSources]);

  useEffect(() => {
    const controller = new AbortController();
    const old = previousItems.current;
    setLoading(true);
    setError("");
    Promise.all(sourceList.map(async source => {
      const result = await fetchSource(source, controller.signal);
      if (result.ok) return result;
      const fallback = readFinderCache()?.feeds[source.url];
      return fallback?.length
        ? { ...result, count: fallback.length, stale: true, items: fallback }
        : result;
    })).then(results => {
      if (controller.signal.aborted) return;
      const feeds = Object.fromEntries(results.filter(result => result.items.length).map(result => [result.source.url, result.items]));
      const merged = mergeFeeds(results.filter(result => result.items.length).map(result => ({ source: result.source, items: result.items })));
      setItems(merged);
      setOutcomes(results);
      setFreshIds(refreshKey === 0 ? [] : merged.filter(item => !old.some(previous => previous.id === item.id)).map(item => item.id));
      previousItems.current = merged;
      writeFinderCache(merged, feeds);
      const failures = results.filter(result => !result.ok && !result.stale);
      if (failures.length) setError(failures.length + " 個來源讀取失敗，其餘清單仍可使用。");
    }).catch(reason => {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "清單更新失敗");
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false);
    });
    return () => controller.abort();
  }, [sourceList, refreshKey]);

  const visibleItems = useMemo(() => {
    const text = query.trim().toLocaleLowerCase();
    return items.filter(item => (showAdult || !item.adult)
      && (category === "全部" || item.category === category)
      && (!text || itemSearchText(item).includes(text)));
  }, [items, showAdult, category, query]);

  const installedById = useMemo(() => new Map(installed.map(plugin => [plugin.meta.id.toLocaleLowerCase(), plugin])), [installed]);
  const sourceCount = outcomes.filter(outcome => outcome.ok || outcome.stale).length;
  const categoryCounts = useMemo(() => Object.fromEntries(CATEGORIES.map(name => [name, items.filter(item => (showAdult || !item.adult) && item.category === name).length])), [items, showAdult]);
  const featured = visibleItems.filter(item => item.featured).slice(0, 8);
  const multiSource = visibleItems.filter(item => item.listedBy > 1).slice(0, 8);
  const newItems = visibleItems.filter(item => freshIds.includes(item.id)).slice(0, 8);
  const searchTools = visibleItems.filter(item => item.category === "搜尋工具").slice(0, 8);
  const popular = [...visibleItems].sort((a, b) => b.listedBy - a.listedBy || a.name.localeCompare(b.name)).slice(0, 8);

  const addSource = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setAdding(true);
    const controller = new AbortController();
    try {
      const source = customSourceFromInput(customUrl);
      if (sourceList.some(item => item.url === source.url)) throw new Error("這個來源已經加入");
      const result = await fetchSource(source, controller.signal);
      if (!result.ok || !result.items.length) throw new Error(result.error || "沒有找到可用插件");
      const next = [...customSources, source];
      setCustomSources(next);
      localStorage.setItem(CACHE_KEY, JSON.stringify(next));
      setCustomUrl("");
      setNotice("已辨識 " + result.count + " 個插件，來源已加入。");
      setRefreshKey(value => value + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "來源測試失敗");
    } finally { setAdding(false); }
  };

  const removeSource = (source: FinderSource) => {
    const next = customSources.filter(item => item.url !== source.url);
    setCustomSources(next);
    localStorage.setItem(CACHE_KEY, JSON.stringify(next));
    setNotice("已移除自訂來源。");
  };

  const copyUrl = async (item: FinderItem) => {
    try {
      await navigator.clipboard.writeText(item.url);
      setNotice("已複製 JS 地址。");
    } catch { setError("無法存取剪貼簿，請使用「開啟 JS 原始檔」。"); }
  };

  const download = async (item: FinderItem) => {
    setError("");
    try {
      const response = await fetch(item.url, { credentials: "omit" });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const text = await response.text();
      if (text.length > 2 * 1024 * 1024) throw new Error("插件檔案超過 2 MiB");
      const blobUrl = URL.createObjectURL(new Blob([text], { type: "text/javascript;charset=utf-8" }));
      const anchor = document.createElement("a");
      anchor.href = blobUrl;
      anchor.download = (item.id.replace(/[^a-zA-Z0-9._-]/g, "_") || "plugin") + ".js";
      anchor.click();
      URL.revokeObjectURL(blobUrl);
      setNotice("插件 JS 已下載。");
    } catch {
      setError("此來源不允許網頁下載，請改用「開啟 JS 原始檔」保存。");
    }
  };

  const setFinderTab = (next: FinderTab) => {
    setTab(next);
    if (next !== "all") { setQuery(""); setCategory("全部"); }
  };

  return <div className="finder-shell">
    <div className="finder-heading">
      <div><h2>插件查找器</h2><p>彙整社群清單，搜尋並取得 HPP 插件。</p></div>
      <button className="finder-refresh" disabled={loading} onClick={() => setRefreshKey(value => value + 1)}>{loading ? "更新中…" : "↻ 更新清單"}</button>
    </div>
    <div className="finder-summary">
      <strong>{items.filter(item => showAdult || !item.adult).length}</strong> 個插件
      <span>{sourceCount}/{sourceList.length} 個來源可讀</span>
      {cached?.savedAt ? <small>上次快取 {new Date(cached.savedAt).toLocaleString()}</small> : null}
    </div>
    <nav className="finder-tabs" aria-label="插件查找器分頁">
      {([["recommend", "推薦"], ["categories", "分類"], ["all", "全部"], ["sources", "插件來源"]] as Array<[FinderTab, string]>).map(([id, label]) =>
        <button key={id} aria-pressed={tab === id} onClick={() => setFinderTab(id)}>{label}</button>)}
    </nav>
    {error && <div className="hpp-error" role="alert">{error}</div>}
    {notice && <div className="finder-notice" role="status">{notice}<button onClick={() => setNotice("")} aria-label="關閉訊息">×</button></div>}

    {tab === "recommend" && <div className="finder-recommend">
      {newItems.length > 0 && <FinderSection title="新發現" items={newItems} installedById={installedById} onSelect={setSelected} />}
      <FinderSection title="編輯精選" items={featured} installedById={installedById} onSelect={setSelected} empty="精選清單暫無可顯示項目" />
      <FinderSection title="多個清單收錄" items={multiSource} installedById={installedById} onSelect={setSelected} empty="目前沒有多庫收錄項目" />
      <FinderSection title="搜尋工具" items={searchTools} installedById={installedById} onSelect={setSelected} empty="暫無搜尋工具插件" />
      <FinderSection title="熱門收錄" items={popular} installedById={installedById} onSelect={setSelected} empty={loading ? "正在讀取社群清單…" : "清單中暫無插件"} />
    </div>}

    {tab === "categories" && <div className="finder-category-grid">
      {CATEGORIES.filter(name => name !== "成人" || showAdult).map(name => <button key={name} onClick={() => { setCategory(name); setTab("all"); }}>
        <strong>{name}</strong><span>{categoryCounts[name] || 0} 個插件</span>
      </button>)}
    </div>}

    {tab === "all" && <section className="finder-all">
      <label className="finder-search"><span aria-hidden="true">⌕</span><input aria-label="搜尋插件" placeholder="搜尋名稱、ID、作者、功能標籤" value={query} onChange={event => setQuery(event.target.value)} /><span>{visibleItems.length}</span></label>
      <div className="finder-category-chips">
        {["全部", ...CATEGORIES.filter(name => name !== "成人" || showAdult)].map(name => <button key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}
      </div>
      <FinderGrid items={visibleItems} installedById={installedById} onSelect={setSelected} empty={loading ? "正在讀取社群清單…" : "找不到符合條件的插件"} />
    </section>}

    {tab === "sources" && <div className="finder-source-view">
      <form className="finder-add-source" onSubmit={event => void addSource(event)}>
        <div><h3>加入自訂來源</h3><p>支援 JSON、Markdown、HTML、連結清單、單個 JS 或 GitHub 倉庫。自訂網址需允許瀏覽器跨來源讀取。</p></div>
        <div className="finder-add-row"><input aria-label="自訂來源地址" placeholder="https://github.com/owner/repository 或 manifest.json" value={customUrl} onChange={event => setCustomUrl(event.target.value)} /><button className="primary" disabled={adding || !customUrl.trim()}>{adding ? "測試中…" : "測試並加入"}</button></div>
      </form>
      {SOURCE_GROUPS.map(group => {
        const sources = sourceList.filter(source => source.group === group);
        if (!sources.length) return null;
        return <section className="finder-source-group" key={group}><h3>{group}</h3>
          {sources.map(source => {
            const outcome = outcomes.find(item => item.source.url === source.url);
            return <article className="finder-source-row" key={source.url}>
              <div><strong>{source.name}</strong><small>{source.repo} · {source.url}</small><p>{source.description}</p></div>
              <div className="finder-source-state">{outcome ? outcome.stale ? "使用快取 · " + outcome.count : outcome.ok ? outcome.adapter + " · " + outcome.count : outcome.error || "讀取失敗" : loading ? "讀取中…" : "尚未讀取"}</div>
              {source.badge && <span className="finder-source-badge">{source.badge}</span>}
              {source.custom && <button className="finder-source-remove" onClick={() => removeSource(source)} aria-label={"移除 " + source.name}>移除</button>}
            </article>;
          })}
        </section>;
      })}
      <p className="finder-credit">功能參考 <a href="https://github.com/lazofvwupb-crypto/hghub-plugin-finder" target="_blank" rel="noreferrer">HGhub Plugin Finder</a>（MIT）。社群清單由各自維護者提供。</p>
    </div>}

    {selected && <FinderDetail item={selected} onClose={() => setSelected(null)} onCopy={() => void copyUrl(selected)} onDownload={() => void download(selected)} installed={installedById.get(selected.id.toLocaleLowerCase())} />}
  </div>;
}

function FinderSection({ title, items, installedById, onSelect, empty }: { title: string; items: FinderItem[]; installedById: Map<string, InstalledPlugin>; onSelect: (item: FinderItem) => void; empty?: string }) {
  return <section className="finder-section"><div className="finder-section-title"><h3>{title}</h3><span>{items.length}</span></div>
    {items.length ? <FinderGrid items={items} installedById={installedById} onSelect={onSelect} compact empty="" /> : <p className="finder-empty">{empty || "暫無符合項目"}</p>}
  </section>;
}

function FinderGrid({ items, installedById, onSelect, compact = false, empty }: { items: FinderItem[]; installedById: Map<string, InstalledPlugin>; onSelect: (item: FinderItem) => void; compact?: boolean; empty: string }) {
  if (!items.length) return <p className="finder-empty">{empty}</p>;
  return <div className={"finder-grid" + (compact ? " compact" : "")}>{items.map(item => {
    const installed = installedById.get(item.id.toLocaleLowerCase());
    return <button className="finder-card" key={item.id + item.url} onClick={() => onSelect(item)}>
      <span className="finder-card-icon">{item.name.slice(0, 1)}</span>
      <span className="finder-card-content"><strong>{item.name}</strong><small>{item.category} · {item.listedBy} 個來源{item.version !== "-" ? " · v" + item.version : ""}</small>
        <span className="finder-card-description">{item.description || item.id}</span>
        <span className="finder-card-tags">{item.tags.slice(0, 3).map(tag => <i key={tag}>{tag}</i>)}</span>
      </span>
      {installed && <span className="finder-installed">{installed.status === "ready" ? "已安裝" : "已加入"}</span>}
    </button>;
  })}</div>;
}

function FinderDetail({ item, onClose, onCopy, onDownload, installed }: { item: FinderItem; onClose: () => void; onCopy: () => void; onDownload: () => void; installed?: InstalledPlugin }) {
  const homepage = safeWebUrl(item.homepage);
  return <div className="finder-modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="finder-modal" role="dialog" aria-modal="true" aria-labelledby="finder-detail-title">
      <header><div><span className="finder-card-icon">{item.name.slice(0, 1)}</span><div><h2 id="finder-detail-title">{item.name}</h2><small>{item.id} · v{item.version}</small></div></div><button aria-label="關閉詳情" onClick={onClose}>×</button></header>
      <div className="finder-modal-body">
        <div className="finder-detail-badges"><span>{item.category}</span><span>{item.listedBy} 個清單收錄</span>{item.tags.map(tag => <span key={tag}>{tag}</span>)}{item.adult && <span>成人內容</span>}</div>
        <p>{item.description || "此插件尚未提供介紹。"}</p>
        {item.author && <p><strong>作者</strong> {item.author}</p>}
        {homepage && <p><strong>專案</strong> <a href={homepage} target="_blank" rel="noreferrer">{homepage}</a></p>}
        <div className="finder-detail-sources"><strong>收錄來源</strong>{item.listedSources.map(source => <span key={source}>{source}</span>)}</div>
        <a className="finder-plugin-url" href={item.url} target="_blank" rel="noreferrer">{item.url}</a>
        <p className="finder-detail-hint">{installed ? "此插件已在目前的 HGhub 中。" : "取得 JS 後，可在支援 HPP 的 HGhub 客戶端中匯入。"} 插件程式碼會下載到你的裝置，不會在查找器中執行。</p>
      </div>
      <footer><button onClick={onCopy}>複製 JS 地址</button><button onClick={onDownload}>下載 JS</button><a href={item.url} target="_blank" rel="noreferrer">開啟 JS 原始檔</a></footer>
    </section>
  </div>;
}
