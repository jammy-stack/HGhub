export interface FinderSource {
  id: string;
  name: string;
  repo: string;
  url: string;
  group: string;
  description: string;
  badge?: string;
  custom?: boolean;
  repoRef?: { owner: string; repo: string; branch: string };
}

export interface FinderItem {
  id: string;
  name: string;
  version: string;
  url: string;
  description: string;
  author: string;
  homepage: string;
  category: string;
  tags: string[];
  adult: boolean;
  featured: boolean;
  listedBy: number;
  listedSources: string[];
}

export interface FinderOutcome {
  source: FinderSource;
  ok: boolean;
  count: number;
  adapter: string;
  stale?: boolean;
  error?: string;
}

export const CATEGORIES = [
  "綜合影視", "電影", "劇集", "動漫", "短劇", "綜藝", "紀錄片",
  "體育", "音樂", "直播", "搜尋工具", "吃瓜資訊", "成人", "其他",
];

export const SOURCE_GROUPS = [
  "預設來源", "社群綜合", "精選來源", "短劇專題", "工具與搜尋", "自訂來源",
];

export const BUILTIN_SOURCES: FinderSource[] = [
  { id: "coderl98", name: "CoderL98 主庫", repo: "CoderL98/hghub-plugins", url: "https://raw.githubusercontent.com/CoderL98/hghub-plugins/main/manifest.json", group: "預設來源", description: "綜合影視、短劇與動漫插件。", badge: "預設" },
  { id: "lionlee0724", name: "lionlee0724 綜合庫", repo: "lionlee0724/hghub-plugin", url: "https://raw.githubusercontent.com/lionlee0724/hghub-plugin/main/manifest.json", group: "社群綜合", description: "社群綜合清單，涵蓋影視與資訊來源。" },
  { id: "leohenshuai", name: "leohenshuai 社群庫", repo: "leohenshuai/hghub-plugins", url: "https://raw.githubusercontent.com/leohenshuai/hghub-plugins/main/manifest.json", group: "社群綜合", description: "社群維護的影視、短劇與成人向插件。" },
  { id: "skfunghk", name: "skfunghk 社群庫", repo: "skfunghk/hghub-plugins", url: "https://raw.githubusercontent.com/skfunghk/hghub-plugins/main/manifest.json", group: "社群綜合", description: "動漫、影視與短劇清單。" },
  { id: "rensr0", name: "Rensr0 社群庫", repo: "Rensr0/hghub-plugins", url: "https://raw.githubusercontent.com/Rensr0/hghub-plugins/main/manifest.json", group: "社群綜合", description: "影視與短劇清單。" },
  { id: "poisonhs", name: "poisonhs 精選庫", repo: "poisonhs/HGhub-Plugin", url: "https://raw.githubusercontent.com/poisonhs/HGhub-Plugin/main/manifest/manifest.json", group: "精選來源", description: "社群精選清單，包含多個資源採集接口。", badge: "精選" },
  { id: "davncl", name: "davncl 短劇專題庫", repo: "davncl-star/hghub-hongguo-plugins", url: "https://raw.githubusercontent.com/davncl-star/hghub-hongguo-plugins/main/dist/manifest.json", group: "短劇專題", description: "以短劇及漫劇為主的清單。" },
  { id: "brady2037", name: "brady2037 短劇庫", repo: "brady2037/hghub-plugin", url: "https://raw.githubusercontent.com/brady2037/hghub-plugin/main/manifest.json", group: "短劇專題", description: "短劇插件清單。" },
  { id: "beihaisir", name: "Beihaisir 工具庫", repo: "Beihaisir/HGhub-plugins", url: "https://raw.githubusercontent.com/Beihaisir/HGhub-plugins/main/manifest.json", group: "工具與搜尋", description: "搜尋工具與聚合搜尋插件。" },
];

const FEATURED = new Set(["4k-av", "小苹果", "小蘋果", "俄网搜索", "俄網搜索", "短剧天堂", "短劇天堂", "hdmoli", "片库", "片庫", "豆花电影网", "豆花電影網", "独播库", "獨播庫", "好好看", "奈飞工厂", "奈飛工廠"]);
const ADULT_TERMS = [
  "adult", "18+", "成人", "色情", "porn", "jav", "91porn", "91av", "av資源", "av资源",
  "av片", "av站", "av影庫", "av影库", "av影院", "糖心", "玩偶姐姐", "麻豆", "探花",
  "番号", "番號", "里番", "情色", "18porny", "18j.tv", "missav", "hanime", "无码", "有码",
];
const CATEGORY_RULES: Array<[string, string[]]> = [
  ["搜尋工具", ["搜索", "搜尋", "yandex", "bing", "google", "網盤", "网盘", "磁力", "找片", "搜片", "資源搜索", "资源搜索", "聚合搜索"]],
  ["吃瓜資訊", ["吃瓜", "黑料", "爆料", "海角", "每日大賽", "每日大赛", "熱搜", "热搜", "網紅", "网红", "八卦"]],
  ["短劇", ["短劇", "短剧", "漫劇", "漫剧", "微短劇", "微短剧", "duanju", "爽劇", "爽剧", "劇場", "剧场"]],
  ["動漫", ["動漫", "动漫", "動畫", "动画", "番劇", "番剧", "anime", "hanime", "acg", "二次元", "漫畫", "漫画"]],
  ["綜藝", ["綜藝", "综艺", "真人秀", "選秀", "选秀", "脫口秀", "脱口秀"]],
  ["紀錄片", ["紀錄", "纪录", "記錄片", "记录片", "documentary", "探索", "紀實", "纪实"]],
  ["體育", ["體育", "体育", "足球", "籃球", "篮球", "nba", "賽事", "赛事", "球賽", "球赛", "歐冠", "欧冠", "英超"]],
  ["音樂", ["音樂", "音乐", "歌曲", "聽歌", "听歌", "music", "演唱會", "演唱会"]],
  ["直播", ["直播", "live", "電視直播", "电视直播", "衛視", "卫视"]],
  ["電影", ["電影", "电影", "大片", "片庫", "片库", "影院", "藍光", "蓝光", "高清影视", "movie", "film", "4k", "1080p"]],
  ["劇集", ["劇集", "剧集", "追劇", "追剧", "電視劇", "电视剧", "韓劇", "韩剧", "美劇", "美剧", "日劇", "日剧", "港劇", "港剧", "台劇", "台剧", "連續劇", "连续剧"]],
  ["綜合影視", ["影視", "影视", "資源", "资源", "採集", "采集", "片源", "視頻", "视频", "點播", "点播", "vod", "m3u8", "hls", "直鏈", "直链", "直連", "直连", "影音", "播放", "線路", "线路", "頻道", "频道"]],
];
const FEATURE_RULES: Array<[string, string[]]> = [
  ["HLS", ["hls", "m3u8"]], ["直鏈", ["直鏈", "直链", "直連", "直连"]], ["多線路", ["多線路", "多线路", "多線", "多线"]],
  ["採集接口", ["採集", "采集", "api.php", "資源採集", "资源采集"]], ["解析", ["解析", "aes"]], ["需代理", ["代理", "proxy", "翻牆", "翻墙"]],
];

function firstString(value: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) if (typeof value[key] === "string" && String(value[key]).trim()) return String(value[key]).trim();
  return "";
}

function httpsUrl(value: string, base: string): string {
  try {
    const url = new URL(value, base);
    return url.protocol === "https:" ? url.href : "";
  } catch { return ""; }
}

function parseRepoRef(value: string): FinderSource["repoRef"] {
  const github = value.match(/^https:\/\/(?:www\.)?github\.com\/([^/?#]+)\/([^/?#]+)(?:\/tree\/([^/?#]+))?/i);
  if (github) return { owner: github[1], repo: github[2].replace(/\.git$/i, ""), branch: github[3] || "main" };
  const raw = value.match(/^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\/([^/]+)\//i);
  if (raw) return { owner: raw[1], repo: raw[2], branch: raw[3] };
  const cdn = value.match(/^https:\/\/cdn\.jsdelivr\.net\/gh\/([^/@]+)\/([^/@]+)@([^/]+)\//i);
  if (cdn) return { owner: cdn[1], repo: cdn[2], branch: cdn[3] };
  return undefined;
}

export function customSourceFromInput(input: string): FinderSource {
  const raw = input.trim();
  let parsed: URL;
  try { parsed = new URL(raw); }
  catch { throw new Error("請輸入有效的 HTTPS 來源網址"); }
  if (parsed.protocol !== "https:") throw new Error("插件來源必須使用 HTTPS");
  let url = parsed.href;
  const repoRef = parseRepoRef(url);
  const github = url.match(/^https:\/\/(?:www\.)?github\.com\/([^/?#]+)\/([^/?#]+)(.*)$/i);
  if (github) {
    const owner = github[1], repo = github[2].replace(/\.git$/i, "");
    const rest = github[3].replace(/\/$/, "");
    if (rest.startsWith("/blob/")) url = "https://raw.githubusercontent.com/" + owner + "/" + repo + rest.slice("/blob".length);
    else if (rest.startsWith("/tree/")) {
      const treePath = rest.slice("/tree/".length);
      const slash = treePath.indexOf("/");
      const branch = slash < 0 ? "main" : treePath.slice(0, slash);
      const directory = slash < 0 ? "" : treePath.slice(slash + 1);
      url = "https://raw.githubusercontent.com/" + owner + "/" + repo + "/" + branch + "/" + (directory ? directory.replace(/\/$/, "") + "/" : "") + "manifest.json";
    } else if (!rest || rest === "/") url = "https://raw.githubusercontent.com/" + owner + "/" + repo + "/main/manifest.json";
  }
  const repo = repoRef ? repoRef.owner + "/" + repoRef.repo : parsed.hostname;
  return { id: "custom:" + url, name: repo, repo, url, group: "自訂來源", description: "使用者新增的插件清單或倉庫。", custom: true, repoRef };
}

function metadataFromJs(body: string): Record<string, string> | null {
  const head = /(?:export\s+)?(?:const|let|var)\s+meta(?:\s*:[^=]+)?\s*=\s*\{/m.exec(body);
  if (!head) return null;
  const start = head.index + head[0].lastIndexOf("{");
  let depth = 0, quote = "", escaped = false, end = -1;
  for (let i = start; i < body.length; i++) {
    const c = body[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === quote) quote = "";
    } else if (c === "'" || c === '"' || c.charCodeAt(0) === 96) quote = c;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0) { end = i; break; }
  }
  if (end < 0) return null;
  const fields: Record<string, string> = {};
  const property = /["']?([A-Za-z_$][\w$]*)["']?\s*:\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|\x60((?:[^\x60\\]|\\.)*)\x60|(true|false|-?\d+(?:\.\d+)?))/g;
  for (const match of body.slice(start + 1, end).matchAll(property)) {
    fields[match[1]] = (match[2] || match[3] || match[4] || match[5] || "").replace(/\\n/g, "\n").replace(/\\"/g, '"').replace(/\\'/g, "'").replace(/\\\\/g, "\\");
  }
  return fields;
}

function fallbackItem(label: string, url: string, source: FinderSource): FinderItem {
  const file = url.split("/").pop()?.split("?")[0]?.replace(/\.(m?js)$/i, "") || url;
  return { id: file, name: label || file, version: "-", url, description: "", author: "", homepage: "", category: "其他", tags: [], adult: false, featured: false, listedBy: 1, listedSources: [source.name] };
}

function itemFromEntry(entry: Record<string, unknown>, base: string, source: FinderSource, fallbackId = ""): FinderItem | null {
  const rawUrl = firstString(entry, ["url", "js", "downloadUrl", "download_url", "file", "script", "path", "src"]);
  const url = httpsUrl(rawUrl, base);
  if (!url) return null;
  const id = firstString(entry, ["id", "pluginId", "plugin_id", "slug", "key", "code"]) || fallbackId || url.split("/").pop()?.split("?")[0]?.replace(/\.(m?js)$/i, "") || url;
  return {
    ...fallbackItem(firstString(entry, ["name", "title", "label", "displayName"]) || id, url, source),
    id,
    name: firstString(entry, ["name", "title", "label", "displayName"]) || id,
    version: firstString(entry, ["version", "ver", "v", "tag"]) || "-",
    description: firstString(entry, ["description", "desc", "intro", "summary"]),
    author: firstString(entry, ["author", "owner", "by"]),
    homepage: httpsUrl(firstString(entry, ["homepage", "home", "site", "repo", "repository", "html_url"]), base),
  };
}

function jsonEntries(value: unknown): Array<{ entry: Record<string, unknown>; key: string }> {
  if (Array.isArray(value)) return value.filter((x): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x)).map(entry => ({ entry, key: "" }));
  if (!value || typeof value !== "object") return [];
  const object = value as Record<string, unknown>;
  for (const key of ["plugins", "sources", "data", "list", "items", "extensions", "entries"]) {
    if (Array.isArray(object[key])) return jsonEntries(object[key]);
  }
  if (["url", "js", "downloadUrl", "download_url", "file", "script", "path", "src"].some(key => typeof object[key] === "string")) return [{ entry: object, key: "" }];
  return Object.entries(object).filter(([, entry]) => !!entry && typeof entry === "object" && !Array.isArray(entry)).map(([key, entry]) => ({ entry: entry as Record<string, unknown>, key }));
}

function linksFromText(text: string, base: string, source: FinderSource): FinderItem[] {
  const links: Array<[string, string]> = [];
  for (const match of text.matchAll(/\[([^\]]+)\]\(([^)\s]+)\)/g)) links.push([match[1], match[2]]);
  if (text.includes("<") && typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(text, "text/html");
    for (const anchor of Array.from(doc.querySelectorAll("a[href]"))) links.push([anchor.textContent?.trim() || "", anchor.getAttribute("href") || ""]);
  }
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/https?:\/\/[^\s"'<>()[\]]+/i);
    if (match) {
      const label = line.slice(0, match.index).replace(/^[\s*•-]+|[\s|:：-]+$/g, "");
      links.push([label, match[0].replace(/[.,;)\]]+$/, "")]);
    }
  }
  const found = new Map<string, FinderItem>();
  for (const [label, rawUrl] of links) {
    const url = httpsUrl(rawUrl, base);
    if (!url || !/\.(m?js)(?:$|[?#])/i.test(url)) continue;
    if (!found.has(url)) found.set(url, fallbackItem(label, url, source));
  }
  return Array.from(found.values());
}

function parseFeedText(body: string, source: FinderSource, fetchedUrl: string): { items: FinderItem[]; adapter: string } {
  const text = body.trim();
  if (!text) throw new Error("回應內容是空的");
  try {
    const value: unknown = JSON.parse(text);
    const entries = jsonEntries(value);
    const items = entries.map(({ entry, key }) => itemFromEntry(entry, fetchedUrl, source, key)).filter((item): item is FinderItem => !!item);
    if (items.length) return { items, adapter: "JSON 清單" };
  } catch { /* 非 JSON 時接續嘗試其他清單格式 */ }
  const meta = metadataFromJs(text);
  if (meta && (/export\s+default|module\.exports|export\s+(?:async\s+)?function/.test(text))) {
    const item = itemFromEntry(meta, fetchedUrl, source) || fallbackItem(meta.name || meta.id || "未命名插件", fetchedUrl, source);
    return { items: [{ ...item, name: meta.name || item.name, id: meta.id || item.id, version: meta.version || "-", description: meta.description || "", author: meta.author || "" }], adapter: "單個 JS 插件" };
  }
  const items = linksFromText(text, fetchedUrl, source);
  if (items.length) {
    const adapter = text.includes("<a") ? "網頁連結" : /\[[^\]]+\]\(https?:\/\//.test(text) ? "Markdown 列表" : "連結清單";
    return { items, adapter };
  }
  throw new Error("找不到可用的插件或 JS 連結");
}

async function readText(url: string, parentSignal: AbortSignal, maxBytes = 1024 * 1024): Promise<string> {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (parentSignal.aborted) controller.abort();
  else parentSignal.addEventListener("abort", abort, { once: true });
  const timer = globalThis.setTimeout(abort, 12000);
  try {
    const response = await fetch(url, { signal: controller.signal, credentials: "omit", cache: "no-store", redirect: "follow" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const declaredSize = Number(response.headers.get("content-length") || 0);
    if (declaredSize > maxBytes) throw new Error("清單檔案超過大小限制");
    const reader = response.body?.getReader();
    if (!reader) throw new Error("無法讀取清單回應");
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const next = await reader.read();
      if (next.done) break;
      size += next.value.byteLength;
      if (size > maxBytes) { await reader.cancel(); throw new Error("清單檔案超過大小限制"); }
      chunks.push(next.value);
    }
    const bytes = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
    return new TextDecoder().decode(bytes);
  } finally {
    globalThis.clearTimeout(timer);
    parentSignal.removeEventListener("abort", abort);
  }
}

function repoFiles(value: unknown): string[] {
  if (!value || typeof value !== "object" || !Array.isArray((value as { files?: unknown }).files)) return [];
  const files = ((value as { files: Array<{ name?: string }> }).files).map(file => file.name || "").filter(Boolean);
  const js = files.filter(path => path.toLowerCase().endsWith(".js") && !path.toLowerCase().includes("node_modules"));
  const preferred = js.filter(path => /(^|\/)plugins?\//i.test(path));
  const candidates = preferred.length ? preferred : js.filter(path => {
    const depth = (path.match(/\//g) || []).length;
    const base = path.split("/").pop() || "";
    return depth <= 1
      ? !/\.(?:config)\.js$/i.test(base) && !/^(?:index|main|app|bundle|vite\.config)\.js$/i.test(base)
      : depth <= 3 && /\/(?:src|dist|scripts)\//i.test(path);
  });
  return candidates.sort().slice(0, 40);
}

async function scanRepo(source: FinderSource, signal: AbortSignal): Promise<{ items: FinderItem[]; adapter: string }> {
  const ref = source.repoRef;
  if (!ref) throw new Error("無法辨識 GitHub 倉庫");
  const base = "https://data.jsdelivr.com/v1/package/gh/" + ref.owner + "/" + ref.repo + "@" + ref.branch + "/flat";
  const index = JSON.parse(await readText(base, signal, 1024 * 1024)) as unknown;
  const paths = repoFiles(index);
  if (!paths.length) throw new Error("倉庫內找不到插件 JS");
  const results: FinderItem[] = [];
  let cursor = 0;
  const worker = async () => {
    while (cursor < paths.length) {
      const path = paths[cursor++];
      const url = "https://cdn.jsdelivr.net/gh/" + ref.owner + "/" + ref.repo + "@" + ref.branch + path;
      try {
        const js = await readText(url, signal, 512 * 1024);
        const meta = metadataFromJs(js);
        if (meta && /export\s+default|module\.exports|export\s+(?:async\s+)?function/.test(js)) {
          const item = itemFromEntry({ ...meta, url }, url, source);
          if (item) results.push(item);
        }
      } catch { /* 單一檔案失敗時繼續讀取其他候選 */ }
    }
  };
  await Promise.all(Array.from({ length: Math.min(4, paths.length) }, worker));
  if (!results.length) throw new Error("倉庫中沒有可讀取的 HPP 插件 JS");
  return { items: results, adapter: "GitHub 倉庫掃描" };
}

export async function fetchSource(source: FinderSource, signal: AbortSignal): Promise<FinderOutcome & { items: FinderItem[] }> {
  try {
    const text = await readText(source.url, signal);
    const parsed = parseFeedText(text, source, source.url);
    return { source, ok: true, count: parsed.items.length, adapter: parsed.adapter, items: parsed.items };
  } catch (error) {
    if (signal.aborted) throw error;
    if (source.repoRef) {
      try {
        const scanned = await scanRepo(source, signal);
        return { source, ok: true, count: scanned.items.length, adapter: scanned.adapter, items: scanned.items };
      } catch (scanError) {
        const primary = error instanceof TypeError ? "瀏覽器無法跨來源讀取，請確認來源支援 CORS" : error instanceof Error ? error.message : "讀取清單失敗";
        const fallback = scanError instanceof Error ? scanError.message : "倉庫掃描失敗";
        return { source, ok: false, count: 0, adapter: "", error: primary + " · " + fallback, items: [] };
      }
    }
    const message = error instanceof TypeError ? "瀏覽器無法跨來源讀取，請確認來源支援 CORS" : error instanceof Error ? error.message : "讀取清單失敗";
    return { source, ok: false, count: 0, adapter: "", error: message, items: [] };
  }
}

function normalized(value: string): string { return value.trim().toLocaleLowerCase(); }

function classify(item: FinderItem): FinderItem {
  const nameId = normalized(item.name + " " + item.id);
  const description = normalized(item.description + " " + item.url);
  const adult = ADULT_TERMS.some(term => nameId.includes(term) || description.includes(term))
    || (/(?:^|[^a-z0-9])av(?:[^a-z0-9]|$)/.test(nameId) && !["4k-av", "4kav", "4k_av"].includes(normalized(item.id)));
  const tags = FEATURE_RULES.filter(([, words]) => words.some(word => nameId.includes(word) || description.includes(word))).map(([tag]) => tag).slice(0, 2);
  if (adult) return { ...item, adult: true, category: "成人", tags };
  let best = "其他", bestScore = 0;
  for (const [category, words] of CATEGORY_RULES) {
    const score = words.reduce((total, word) => total + (nameId.includes(word) ? 4 : 0) + (description.includes(word) ? 1 : 0), 0);
    if (score > bestScore) { bestScore = score; best = category; }
  }
  if (best === "其他" && /m3u8|vod|api|video|play|線上|播放|影視|片源|資源/i.test(nameId + " " + description)) best = "綜合影視";
  const secondary = CATEGORY_RULES.filter(([category, words]) => category !== best && words.filter(word => nameId.includes(word)).length >= 1).map(([category]) => category).slice(0, 1);
  return { ...item, adult: false, category: best, tags: [...secondary, ...tags].slice(0, 3) };
}

export function mergeFeeds(results: Array<{ source: FinderSource; items: FinderItem[] }>): FinderItem[] {
  const merged = new Map<string, { item: FinderItem; sources: Set<string> }>();
  const byName = new Map<string, string>();
  for (const result of results) {
    for (const raw of result.items) {
      const nameKey = normalized(raw.name);
      const itemKey = nameKey ? byName.get(nameKey) || normalized(raw.id || raw.url) : normalized(raw.id || raw.url);
      if (!itemKey) continue;
      const current = merged.get(itemKey);
      if (!current) {
        merged.set(itemKey, { item: raw, sources: new Set([result.source.url]) });
        if (nameKey) byName.set(nameKey, itemKey);
      } else {
        current.sources.add(result.source.url);
        current.item = {
          ...current.item,
          description: current.item.description || raw.description,
          author: current.item.author || raw.author,
          homepage: current.item.homepage || raw.homepage,
          version: !current.item.version || current.item.version === "-" ? raw.version : current.item.version,
        };
      }
    }
  }
  const order = new Map(CATEGORIES.map((name, index) => [name, index]));
  return Array.from(merged.values()).map(({ item, sources }) => {
    const value = classify({ ...item, listedBy: Math.max(1, sources.size), listedSources: results.filter(result => sources.has(result.source.url)).map(result => result.source.name) });
    return { ...value, featured: FEATURED.has(normalized(value.name)) || FEATURED.has(normalized(value.id)) };
  }).sort((a, b) => (order.get(a.category) || 0) - (order.get(b.category) || 0) || b.listedBy - a.listedBy || a.name.localeCompare(b.name));
}

export function readFinderCache(): { items: FinderItem[]; feeds: Record<string, FinderItem[]>; savedAt: number } | null {
  try {
    const raw = localStorage.getItem("hghub-plugin-finder-cache-v1");
    if (!raw) return null;
    const value = JSON.parse(raw) as { items?: FinderItem[]; feeds?: Record<string, FinderItem[]>; savedAt?: number };
    if (!Array.isArray(value.items) || !value.feeds || typeof value.feeds !== "object") return null;
    return { items: value.items, feeds: value.feeds, savedAt: Number(value.savedAt) || 0 };
  } catch { return null; }
}

export function writeFinderCache(items: FinderItem[], feeds: Record<string, FinderItem[]>) {
  try { localStorage.setItem("hghub-plugin-finder-cache-v1", JSON.stringify({ items, feeds, savedAt: Date.now() })); }
  catch { /* cache is optional when browser storage is unavailable */ }
}

export function safeWebUrl(value: string): string {
  try { const url = new URL(value); return url.protocol === "https:" ? url.href : ""; }
  catch { return ""; }
}
