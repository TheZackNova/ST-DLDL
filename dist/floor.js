// 斗罗远程正文 floor.js 4.1.7
function __vnDate(t) {
  if (typeof t !== 'string') return t;
  return t.replace(/(?:ng\u00e0y\s*(\d{1,2})\s*)?(?:th\u00e1ng\s*(\d{1,2})\s*)?n\u0103m\s*(\d{1,9})(\s*tr\u01b0\u1edbc)?(\s*\u0110\u1ea5u\s*La\s*l\u1ecbch)?/giu,
    (m0, d, mo, y, neg, suf) => (suf ? '\u6597\u7f57\u5386' : '') + (neg ? '\u524d' : '') + y + '\u5e74'
      + (mo ? String(mo).padStart(2, '0') + '\u6708' : '') + (d ? String(d).padStart(2, '0') + '\u65e5' : ''))
    .replace(/([\u5e74\u6708\u65e5])\s*\u0111\u1ebfn\s*(?=\u524d?\d)/gu, '$1\u81f3');
}
// 斗罗楼层：由 源码/build.py 生成，勿手改。正文外观取自 样稿/正文样稿.html，接线见 源码/楼层/。
const PROSE_CSS = "/* ═══════════════ 斗罗正文画卷：象牙暖白 / 极简白 / 光学棱镜（与状态栏彻底解耦；前缀 dlp-） ═══════════════ */\n[data-dlp-theme]:not(html){\n  container-type:inline-size;container-name:dlp;\n  position:relative;isolation:isolate;overflow:visible;\n  box-sizing:border-box;margin:.35em 0 .6em;\n  padding:28px 26px 26px;\n  border-radius:6px;\n  font-size:var(--dlp-fs,15px);\n  --dlp-av:64px;\n  line-height:1.86;\n  text-align:left;\n  letter-spacing:.01em;\n  font-variant-numeric:tabular-nums;\n  --dlp-serif:\"Noto Serif SC\",\"Source Han Serif SC\",\"Source Han Serif CN\",\"Songti SC\",\"STSong\",\"SimSun\",serif;\n  --dlp-sans:\"Noto Sans SC\",\"PingFang SC\",\"Hiragino Sans GB\",\"Microsoft YaHei\",system-ui,sans-serif;\n  --dlp-kai:\"LXGW WenKai\",\"Kaiti SC\",\"STKaiti\",\"KaiTi\",\"BiauKai\",var(--dlp-serif);\n  --dlp-mono:\"JetBrains Mono\",\"Cascadia Mono\",\"SFMono-Regular\",Consolas,monospace;\n  --dlp-title:var(--dlp-serif);\n  --dlp-num:var(--dlp-serif);\n  --dlp-body-font:var(--dlp-serif);\n  --dlp-ease:cubic-bezier(.22,1,.36,1);\n  --dlp-grain:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\");\n  color:var(--dlp-ink);\n  background:var(--dlp-sheet);\n  border:1px solid var(--dlp-sheet-edge);\n  box-shadow:var(--dlp-sheet-shadow);\n  font-family:var(--dlp-body-font);\n}\n/* 流式零频闪预着色：酒馆每次重写 .mes_text 刚插入裸 [data-dl-content] 尚未经 JS 水合（或外部扩展提前同步读布局 / .TH-streaming 克隆）的第 0 毫秒起，\n   即按 html[data-dlp-root] 锁定与水合态完全一致的纸面底色与边框，并禁用常态背景色 transition，彻底根除透明黑底→象牙白 0.28s 呼吸频闪 */\nhtml:not([data-dlp-bg=\"native\"])[data-dlp-root=\"ivory\"] :is(.mes_text,.TH-streaming) [data-dl-content]:not([data-dlp-theme]){\n  box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:6px;\n  background:#F4EFE4;color:#201B16;border:1px solid rgba(184,151,98,.38);box-shadow:0 8px 26px rgba(46,36,22,.08);\n}\nhtml:not([data-dlp-bg=\"native\"])[data-dlp-root=\"minimal\"] :is(.mes_text,.TH-streaming) [data-dl-content]:not([data-dlp-theme]){\n  box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:3px;\n  background:#F7F5EF;color:#141414;border:1px solid rgba(20,20,20,.16);border-top:3px solid #161616;box-shadow:0 6px 22px rgba(20,20,20,.06);\n}\nhtml:not([data-dlp-bg=\"native\"]):not([data-dlp-host=\"dark\"])[data-dlp-root=\"prism\"] :is(.mes_text,.TH-streaming) [data-dl-content]:not([data-dlp-theme]){\n  box-sizing:border-box;margin:.35em 0 .6em;padding:28px 26px 26px;border-radius:6px;\n  background:#0B0E14;color:#ECEEF4;border:1px solid rgba(255,255,255,.12);box-shadow:0 14px 40px rgba(0,0,0,.55);\n}\n[data-dlp-theme][data-dlp-font=\"sans\"]{--dlp-body-font:var(--dlp-sans)}\n[data-dlp-theme][data-dlp-font=\"kai\"]{--dlp-body-font:var(--dlp-kai)}\n[data-dlp-theme] *,[data-dlp-theme] *::before,[data-dlp-theme] *::after{box-sizing:border-box}\n[data-dlp-theme][data-dlp-open=\"1\"]:not(html),\n[data-dlp-theme]:not(html):has(> .dlp-ctrl.open){z-index:40}\n/* 第三方生图/前端插件兼容（如 st-chatu8 智绘姬与内嵌 HTML iframe 前端）：保留按钮皮肤与 iframe 透明画布，防深色宿主 color-scheme 冲突强刷大白底 */\n[data-dlp-theme] .TH-render,[data-dlp-theme] iframe{color-scheme:light;background:transparent}\n[data-dlp-theme] .dlp-flow :is(.image-tag-button,.st-chatu8-image-button){\n  font-family:var(--dlp-sans);vertical-align:middle;margin:3px 6px 3px 0;pointer-events:auto;\n}\n[data-dlp-theme] .dlp-flow :is(.st-chatu8-image-span,.st-chatu8-image-container,.st-chatu8-collapse-wrapper){\n  max-width:100%;\n}\n[data-dlp-theme] .dlp-flow .st-chatu8-image-container img,\n[data-dlp-theme] .dlp-flow .st-chatu8-image-container video{\n  max-width:100%;height:auto;\n}\n[data-dlp-theme] .dlp-flow{position:relative;z-index:2}\n[data-dlp-theme] .dlp-flow > p{margin:.72em 0;color:var(--dlp-ink);line-height:1.88;overflow-wrap:anywhere}\n[data-dlp-theme] .dlp-flow > p:first-child{margin-top:0}\n[data-dlp-theme] .dlp-flow > p:last-child{margin-bottom:0}\n[data-dlp-theme] .dlp-flow > p.dlp-lead::first-letter{\n  font-family:var(--dlp-serif);font-size:1.68em;font-weight:700;line-height:1;\n  color:var(--dlp-lead-ink,var(--dlp-ink));padding-right:.12em;\n}\n[data-dlp-theme] .dlp{position:relative;margin:.95em 0;font-family:var(--dlp-body-font);font-style:normal;text-align:left;line-height:1.68;font-variant-numeric:tabular-nums}\n[data-dlp-theme] .dlp p{margin:0}\n[data-dlp-theme] .dlp strong,[data-dlp-theme] .dlp small,[data-dlp-theme] .dlp b,[data-dlp-theme] .dlp i{font-style:normal;text-decoration:none}\n[data-dlp-theme] .dlp:first-child{margin-top:0}\n.dlp-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n\n/* ══ 主题 1：象牙暖白（ivory · 默认，严格对照 象牙暖白.jpeg） ══ */\n[data-dlp-theme=\"ivory\"]{\n  color-scheme:light;\n  --dlp-sheet:#F4EFE4;\n  --dlp-sheet-edge:rgba(184,151,98,.38);\n  --dlp-sheet-shadow:0 8px 26px rgba(46,36,22,.08);\n  --dlp-bg:#F9F5EB;\n  --dlp-bg2:#EFE8D8;\n  --dlp-ink:#201B16;\n  --dlp-ink2:#5E5548;\n  --dlp-ink3:#8B806E;\n  --dlp-on:#201B16;\n  --dlp-on2:#62584A;\n  --dlp-on-line:rgba(184,151,98,.36);\n  --dlp-line:rgba(184,151,98,.34);\n  --dlp-line2:#B89558;\n  --dlp-acc:#C66E4B;\n  --dlp-acc-ink:#FCF9F2;\n  --dlp-gold:#B89352;\n  --dlp-ring-edge:rgba(160,126,72,.58);\n  --dlp-speech-bar:rgba(184,151,98,.75);\n  --dlp-speech-ul:rgba(198,110,75,.72);\n  --dlp-card-bg:rgba(252,248,239,.72);\n  --dlp-card-edge:rgba(184,151,98,.34);\n  --dlp-lead-ink:#1A1510;\n  --dlp-ctrl-bg:rgba(249,245,235,.92);\n  --dlp-ctrl-pop:#FCF9F2;\n}\n[data-dlp-theme=\"ivory\"]::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background:radial-gradient(62% 38% at 100% 0%,rgba(220,194,142,.22),transparent 62%),\n             radial-gradient(56% 36% at 0% 100%,rgba(216,188,136,.20),transparent 60%);\n}\n[data-dlp-theme=\"ivory\"]::after{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background-image:var(--dlp-grain);opacity:.035;\n}\n\n/* ══ 主题 2：极简白（minimal，严格对照 极简白.jpeg） ══ */\n[data-dlp-theme=\"minimal\"]{\n  color-scheme:light;\n  --dlp-sheet:#F7F5EF;\n  --dlp-sheet-edge:rgba(20,20,20,.16);\n  --dlp-sheet-shadow:0 6px 22px rgba(20,20,20,.06);\n  --dlp-bg:#FCFBF7;\n  --dlp-bg2:#EFECE4;\n  --dlp-ink:#141414;\n  --dlp-ink2:#4E4E4E;\n  --dlp-ink3:#7A7872;\n  --dlp-on:#141414;\n  --dlp-on2:#555555;\n  --dlp-on-line:rgba(20,20,20,.22);\n  --dlp-line:rgba(20,20,20,.18);\n  --dlp-line2:#181818;\n  --dlp-acc:#C02E2E;\n  --dlp-acc-ink:#FFFFFF;\n  --dlp-gold:#9F7B24;\n  --dlp-ring-edge:rgba(20,20,20,.45);\n  --dlp-speech-bar:#181818;\n  --dlp-speech-ul:#C02E2E;\n  --dlp-card-bg:rgba(255,254,250,.76);\n  --dlp-card-edge:rgba(20,20,20,.22);\n  --dlp-lead-ink:#0D0D0D;\n  --dlp-ctrl-bg:rgba(252,251,247,.94);\n  --dlp-ctrl-pop:#FFFFFF;\n  border-top:3px solid #161616;\n  border-radius:3px;\n}\n[data-dlp-theme=\"minimal\"]::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background-image:linear-gradient(90deg,rgba(20,20,20,.048) 1px,transparent 1px);\n  background-size:20% 100%;background-position:10% 0;\n}\n[data-dlp-theme=\"minimal\"]::after{\n  content:\"\";position:absolute;left:16px;right:16px;top:3px;height:1px;pointer-events:none;z-index:1;\n  background:rgba(20,20,20,.72);\n}\n\n/* ══ 主题 3：光学棱镜 / 黑夜模式（prism；深色宿主下透明融入原生酒馆背景，浅色宿主保留暗曜石底保可读） ══ */\n[data-dlp-theme=\"prism\"]{\n  --dlp-sheet:#0B0E14;\n  --dlp-sheet-edge:rgba(255,255,255,.12);\n  --dlp-sheet-shadow:0 14px 40px rgba(0,0,0,.55);\n  --dlp-bg:#111622;\n  --dlp-bg2:#181F2F;\n  --dlp-ink:#ECEEF4;\n  --dlp-ink2:#A2ABC0;\n  --dlp-ink3:#727C92;\n  --dlp-on:#ECEEF4;\n  --dlp-on2:#A2ABC0;\n  --dlp-on-line:rgba(255,255,255,.18);\n  --dlp-line:rgba(255,255,255,.13);\n  --dlp-line2:rgba(255,255,255,.32);\n  --dlp-acc:#78C6FF;\n  --dlp-acc-ink:#08101A;\n  --dlp-gold:#E7C36A;\n  --dlp-ring-edge:rgba(255,255,255,.35);\n  --dlp-speech-bar:rgba(255,255,255,.38);\n  --dlp-speech-ul:linear-gradient(90deg,#DF6982,#8B78E8,#5CC8FF);\n  --dlp-card-bg:color-mix(in srgb,var(--SmartThemeBlurTintColor,#121826) 58%,rgba(255,255,255,.05));\n  --dlp-card-edge:rgba(255,255,255,.14);\n  --dlp-lead-ink:#F7F9FD;\n  --dlp-ctrl-bg:rgba(20,26,38,.88);\n  --dlp-ctrl-pop:#141A26;\n  --dlp-spec:linear-gradient(90deg,rgba(255,255,255,.06) 0%,#5EC8FF 18%,#A682FF 38%,#F278A8 56%,#F2C66D 76%,#5FE4C4 92%,rgba(255,255,255,.06) 100%);\n}\n[data-dlp-theme=\"prism\"]::before{\n  content:\"\";position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:0;\n  background:radial-gradient(60% 42% at 95% 4%,rgba(116,184,255,.13),transparent 62%),\n             radial-gradient(48% 36% at 5% 96%,rgba(176,120,255,.10),transparent 64%),\n             linear-gradient(180deg,rgba(255,255,255,.025) 0%,transparent 28%);\n}\n[data-dlp-theme=\"prism\"]::after{\n  content:\"\";position:absolute;left:18px;right:18px;top:0;height:1.5px;pointer-events:none;z-index:3;\n  background:var(--dlp-spec);opacity:.92;\n}\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"]:not(html){\n  background:transparent;\n  border:0;\n  border-radius:0;\n  box-shadow:none;\n  padding:26px 2px 6px;\n  margin:.2em 0 .45em;\n  --dlp-sheet:transparent;\n  --dlp-bg:rgba(255,255,255,.06);\n  --dlp-bg2:rgba(255,255,255,.09);\n  --dlp-ink:var(--SmartThemeBodyColor,#ECEEF4);\n  --dlp-ink2:color-mix(in srgb,var(--SmartThemeBodyColor,#ECEEF4) 74%,transparent);\n  --dlp-ink3:color-mix(in srgb,var(--SmartThemeBodyColor,#ECEEF4) 52%,transparent);\n  --dlp-on:var(--SmartThemeBodyColor,#ECEEF4);\n  --dlp-on2:color-mix(in srgb,var(--SmartThemeBodyColor,#ECEEF4) 72%,transparent);\n  --dlp-lead-ink:var(--SmartThemeBodyColor,#F7F9FD);\n}\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"]::before,\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"]::after,\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"] > .dlp-orn{\n  display:none;\n}\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"] > .dlp-ctrl{top:0;right:0}\n\n/* ══ 原生背景模式（关闭正文外层纸面/棱镜背景，切回酒馆原生背景；头像、气泡与全部卡片排版保持不变） ══ */\n[data-dlp-theme][data-dlp-bg=\"native\"]:not(html){\n  background:transparent !important;\n  border:0 !important;\n  border-top:0 !important;\n  border-radius:0 !important;\n  box-shadow:none !important;\n  padding:26px 0 4px !important;\n  margin:.2em 0 .45em;\n}\n[data-dlp-theme][data-dlp-bg=\"native\"]::before,\n[data-dlp-theme][data-dlp-bg=\"native\"]::after,\n[data-dlp-theme][data-dlp-bg=\"native\"] > .dlp-orn{\n  display:none !important;\n}\n[data-dlp-theme][data-dlp-bg=\"native\"] > .dlp-ctrl{top:0;right:0}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"]{\n  --dlp-sheet:transparent;\n  --dlp-bg:rgba(255,255,255,.06);\n  --dlp-bg2:rgba(255,255,255,.09);\n  --dlp-ink:var(--SmartThemeBodyColor,#E6E9F0);\n  --dlp-ink2:color-mix(in srgb,var(--SmartThemeBodyColor,#E6E9F0) 74%,transparent);\n  --dlp-ink3:color-mix(in srgb,var(--SmartThemeBodyColor,#E6E9F0) 54%,transparent);\n  --dlp-on:var(--SmartThemeBodyColor,#E6E9F0);\n  --dlp-on2:color-mix(in srgb,var(--SmartThemeBodyColor,#E6E9F0) 72%,transparent);\n  --dlp-on-line:rgba(255,255,255,.20);\n  --dlp-line:rgba(255,255,255,.18);\n  --dlp-line2:rgba(255,255,255,.34);\n  --dlp-ring-edge:rgba(255,255,255,.36);\n  --dlp-speech-bar:rgba(255,255,255,.36);\n  --dlp-card-bg:color-mix(in srgb,var(--SmartThemeBlurTintColor,#141822) 56%,rgba(255,255,255,.05));\n  --dlp-card-edge:rgba(255,255,255,.16);\n  --dlp-lead-ink:var(--SmartThemeBodyColor,#F4F6FA);\n  --dlp-ctrl-bg:rgba(22,26,36,.82);\n  --dlp-ctrl-pop:#171B24;\n}\n[data-dlp-theme=\"prism\"] .dlp-ctrl-pop,\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-ctrl-pop{color-scheme:dark}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"light\"]{\n  color-scheme:light;\n  --dlp-sheet:transparent;\n  --dlp-bg:rgba(0,0,0,.04);\n  --dlp-bg2:rgba(0,0,0,.07);\n  --dlp-ink:var(--SmartThemeBodyColor,#1E1B18);\n  --dlp-ink2:color-mix(in srgb,var(--SmartThemeBodyColor,#1E1B18) 72%,transparent);\n  --dlp-ink3:color-mix(in srgb,var(--SmartThemeBodyColor,#1E1B18) 54%,transparent);\n  --dlp-on:var(--SmartThemeBodyColor,#1E1B18);\n  --dlp-on2:color-mix(in srgb,var(--SmartThemeBodyColor,#1E1B18) 70%,transparent);\n  --dlp-on-line:rgba(24,22,20,.20);\n  --dlp-line:rgba(24,22,20,.18);\n  --dlp-line2:rgba(24,22,20,.36);\n  --dlp-ring-edge:rgba(24,22,20,.36);\n  --dlp-speech-bar:rgba(24,22,20,.36);\n  --dlp-card-bg:rgba(255,255,255,.52);\n  --dlp-card-edge:rgba(24,22,20,.16);\n  --dlp-lead-ink:var(--SmartThemeBodyColor,#12100E);\n  --dlp-ctrl-bg:rgba(252,250,246,.88);\n  --dlp-ctrl-pop:#FCFBF8;\n}\n[data-dlp-theme][data-dlp-bg=\"native\"] .dlp-cp-seg button[aria-pressed=\"true\"],\n[data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"] .dlp-cp-seg button[aria-pressed=\"true\"]{\n  background:var(--dlp-ink);color:var(--dlp-ctrl-pop);border-color:var(--dlp-ink);\n}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-name{--nc:var(--d)}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"light\"] .dlp-name{--nc:var(--l)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-st-mark,\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-st-mark{\n  background:rgba(255,255,255,.06);border:1.5px solid var(--dlp-line2);color:var(--dlp-ink);\n  box-shadow:inset 0 0 0 3px rgba(0,0,0,.35),inset 0 0 0 4px var(--dlp-line);\n}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-st-div{border-top-color:var(--dlp-line2);border-bottom-color:var(--dlp-line)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-face{\n  background:rgba(255,255,255,.06);border-color:var(--dlp-rim,var(--dlp-line2));\n  box-shadow:0 0 0 1px var(--dlp-line2),inset 0 0 0 1px var(--dlp-line);\n}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-face-ring{border-color:var(--dlp-rim,var(--dlp-line2));opacity:.65}\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-face{\n  background:rgba(255,255,255,.06);\n  box-shadow:0 0 0 1px rgba(212,175,98,.48),inset 0 0 0 1px rgba(212,175,98,.32);\n}\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-skill{background:var(--dlp-card-bg)}\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sk-box{\n  background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 3px rgba(0,0,0,.35),inset 0 0 0 4px rgba(212,175,98,.42);\n}\n[data-dlp-theme=\"ivory\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sk-kind{background:rgba(255,255,255,.06);border-color:rgba(212,175,98,.45)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-skill{border-bottom-color:var(--dlp-line2);background:var(--dlp-card-bg)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sk-rule{border-top-color:var(--dlp-line2);border-bottom-color:var(--dlp-line)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sk-box{border-color:var(--dlp-line2);background:rgba(255,255,255,.06)}\n[data-dlp-theme=\"minimal\"][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-sc-rule{background:var(--dlp-line2)}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-line > b,\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-k,\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-chip.to,\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-warn{color:var(--q2)}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-k{border-color:color-mix(in srgb,var(--q2) 50%,transparent)}\n[data-dlp-theme][data-dlp-bg=\"native\"][data-dlp-surface=\"dark\"] .dlp-qy-chip.to{border-color:var(--q2)}\n\n/* ── 画卷背景装饰层（象牙暖白古铜星轨+小朱印 / 光学棱镜晶面三角） ── */\n.dlp-orn{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none;z-index:1}\n.dlp-orn-ivory,.dlp-orn-prism{display:none;position:absolute;inset:0}\n[data-dlp-theme=\"ivory\"] .dlp-orn-ivory{display:block}\n[data-dlp-theme=\"prism\"] .dlp-orn-prism{display:block}\n.dlp-orn-tr{position:absolute;top:-14px;right:-14px;width:142px;height:142px;opacity:.52}\n.dlp-orn-bl{position:absolute;bottom:-18px;left:-18px;width:128px;height:128px;opacity:.46}\n.dlp-orn-seal{position:absolute;left:54px;bottom:10px;width:22px;height:22px;opacity:.68}\n.dlp-orn-p1{position:absolute;top:-8px;right:-8px;width:290px;height:210px;opacity:.75}\n.dlp-orn-p2{position:absolute;bottom:-10px;right:-10px;width:240px;height:190px;opacity:.62}\n.dlp-orn-p3{position:absolute;top:24%;left:-18px;width:110px;height:160px;opacity:.48}\n\n/* ── 右上角独立阅读控件（Aa 微标 + 浮层，捕获级事件委托兼容 .TH-streaming 克隆，不遮挡 02/08） ── */\n.dlp-ctrl{position:absolute;top:7px;right:10px;z-index:60;font-family:var(--dlp-sans);pointer-events:auto}\n.dlp-ctrl-btn{\n  display:inline-flex;align-items:center;gap:5px;height:24px;padding:0 9px;\n  border-radius:999px;border:1px solid var(--dlp-line);\n  background:var(--dlp-ctrl-bg);color:var(--dlp-ink2);\n  font:600 11px/1 var(--dlp-sans);letter-spacing:.04em;cursor:pointer;\n  opacity:.46;backdrop-filter:blur(6px);pointer-events:auto;touch-action:manipulation;\n  transition:opacity .2s ease,border-color .2s ease,color .2s ease,transform .18s var(--dlp-ease);\n}\n.dlp-ctrl-btn > *,.dlp-ctrl-pop button > *{pointer-events:none}\n[data-dlp-theme]:hover .dlp-ctrl-btn,.dlp-ctrl.open .dlp-ctrl-btn,.dlp-ctrl-btn:hover,.dlp-ctrl-btn:focus-visible{\n  opacity:1;border-color:var(--dlp-acc);color:var(--dlp-ink);outline:none;\n}\n.dlp-ctrl-btn:active{transform:scale(.96)}\n.dlp-ctrl-dot{width:6px;height:6px;border-radius:50%;background:var(--dlp-acc);flex:none}\n[data-dlp-theme=\"prism\"] .dlp-ctrl-dot{background:conic-gradient(#5EC8FF,#A682FF,#F278A8,#F2C66D,#5EC8FF)}\n.dlp-ctrl-pop{\n  position:absolute;top:calc(100% + 6px);right:0;z-index:65;width:248px;max-width:calc(100cqw - 16px);\n  padding:12px 13px;border-radius:10px;border:1px solid var(--dlp-line2);\n  background:var(--dlp-ctrl-pop);color:var(--dlp-ink);\n  box-shadow:0 14px 36px rgba(0,0,0,.24);pointer-events:auto;\n  display:none;flex-direction:column;gap:10px;\n}\n.dlp-ctrl.open .dlp-ctrl-pop{display:flex;animation:dlpPopIn .18s var(--dlp-ease) both}\n@keyframes dlpPopIn{from{opacity:0;transform:translateY(-4px) scale(.98)}to{opacity:1;transform:none}}\n.dlp-cp-row{display:flex;flex-direction:column;gap:5px}\n.dlp-cp-hd{display:flex;align-items:center;justify-content:space-between;font-size:11px;color:var(--dlp-ink2);letter-spacing:.04em}\n.dlp-cp-hd b{font-family:var(--dlp-mono);color:var(--dlp-ink);font-weight:600}\n.dlp-cp-seg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px}\n.dlp-cp-seg.dlp-cp-seg--2{grid-template-columns:repeat(2,minmax(0,1fr))}\n.dlp-cp-seg button{\n  display:inline-flex;align-items:center;justify-content:center;gap:4px;\n  height:28px;padding:0 4px;border-radius:6px;border:1px solid var(--dlp-line);\n  background:transparent;color:var(--dlp-ink2);font:500 11px/1 var(--dlp-sans);\n  cursor:pointer;white-space:nowrap;transition:all .16s ease;\n}\n.dlp-cp-seg button:hover{border-color:var(--dlp-line2);color:var(--dlp-ink)}\n.dlp-cp-seg button[aria-pressed=\"true\"]{background:var(--dlp-ink);color:var(--dlp-sheet);border-color:var(--dlp-ink);font-weight:600}\n.dlp-cp-sw{width:8px;height:8px;border-radius:50%;border:1px solid rgba(128,128,128,.35);flex:none}\n.dlp-cp-size{display:flex;align-items:center;gap:6px}\n.dlp-cp-size button{\n  width:28px;height:26px;border-radius:6px;border:1px solid var(--dlp-line);\n  background:transparent;color:var(--dlp-ink);font:600 13px/1 var(--dlp-mono);cursor:pointer;flex:none;\n}\n.dlp-cp-size button:hover{border-color:var(--dlp-acc);color:var(--dlp-acc)}\n.dlp-cp-size input[type=\"range\"]{\n  flex:1;min-width:0;height:4px;accent-color:var(--dlp-acc);cursor:pointer;margin:0;\n}\n@media (hover:none){.dlp-ctrl-btn{opacity:.76}}\n\n/* ── 角色名字色板（8 档配角色 + 主角金，深浅画卷自动切换高可读色） ── */\n[data-dlp-tone=\"0\"]{--d:#6EC8E8;--l:#1C647E}\n[data-dlp-tone=\"1\"]{--d:#C4D268;--l:#5B6816}\n[data-dlp-tone=\"2\"]{--d:#E87F95;--l:#A93450}\n[data-dlp-tone=\"3\"]{--d:#74D196;--l:#276E44}\n[data-dlp-tone=\"4\"]{--d:#A694F2;--l:#5B43A0}\n[data-dlp-tone=\"5\"]{--d:#EB9E6B;--l:#9E4E20}\n[data-dlp-tone=\"6\"]{--d:#7EA8F4;--l:#2B509E}\n[data-dlp-tone=\"7\"]{--d:#A8B8C2;--l:#4A5D68}\n[data-dlp-tone=\"hero\"]{--d:#EBC668;--l:#8F641A}\n[data-dlp-theme=\"ivory\"] .dlp-name,[data-dlp-theme=\"minimal\"] .dlp-name{--nc:var(--l)}\n[data-dlp-theme=\"prism\"] .dlp-name{--nc:var(--d)}\n.dlp-name{color:inherit;font-weight:500;white-space:nowrap}\n.dlp-name b{font-weight:600;color:var(--nc,inherit)}\n/* 对白头部角色名：首标字大一号显色，其余字雅致收墨（完全对照三张设计稿） */\n[data-dlp-theme] .dlp-say > .dlp-col > .dlp-name{\n  display:inline-flex;align-items:baseline;gap:.05em;\n  font:500 1.02em/1.15 var(--dlp-title);letter-spacing:.08em;color:var(--dlp-ink2);\n}\n[data-dlp-theme] .dlp-say > .dlp-col > .dlp-name b{\n  font-size:1.58em;font-weight:700;line-height:1;color:var(--nc);\n}\n\n/* ════════ 1. 幕签 <story>（完全对照三张设计稿顶部编排） ════════ */\n.dlp-story{\n  display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;\n  gap:4px 16px;padding:4px 2px 14px;margin:0 0 18px !important;\n  position:relative;color:var(--dlp-ink);\n}\n.dlp-st-mark{\n  position:relative;display:grid;place-items:center;flex:none;\n  width:42px;height:42px;font:700 20px/1 var(--dlp-serif);color:var(--dlp-ink);\n}\n.dlp-st-main{display:flex;flex-direction:column;gap:3px;min-width:0}\n.dlp-st-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px;font-size:.78em;color:var(--dlp-ink2);letter-spacing:.04em}\n.dlp-st-date{font-family:var(--dlp-sans)}\n.dlp-st-title{\n  display:block;font:700 clamp(20px,3.4cqw,29px)/1.2 var(--dlp-title);\n  letter-spacing:.06em;color:var(--dlp-ink);overflow-wrap:anywhere;\n}\n.dlp-st-no{\n  display:flex;align-items:flex-end;gap:8px;text-align:right;white-space:nowrap;padding-top:4px;\n}\n.dlp-st-no-lbl{display:flex;flex-direction:column;align-items:flex-end;gap:1px;line-height:1.25}\n.dlp-st-no-lbl b{font:700 .9em/1.2 var(--dlp-serif);color:var(--dlp-ink)}\n.dlp-st-no-lbl small{font:400 .72em/1.1 var(--dlp-sans);color:var(--dlp-ink3)}\n.dlp-st-no-dig{display:inline-flex;align-items:baseline;gap:2px;font-family:var(--dlp-serif);line-height:.88}\n.dlp-st-no-dig em{font-style:normal;font-size:2.35em;font-weight:400;letter-spacing:-.03em;color:var(--dlp-ink)}\n.dlp-st-no-dig span{font-size:.82em;color:var(--dlp-ink3)}\n.dlp-story[data-known=\"false\"] .dlp-st-no-dig{display:none}\n.dlp-story[data-known=\"false\"] .dlp-st-no-lbl small{display:none}\n\n/* 幕签三主题专属分割线与左印框 */\n.dlp-st-div{\n  position:absolute;left:0;right:0;bottom:0;height:1px;pointer-events:none;\n}\n[data-dlp-theme=\"ivory\"] .dlp-st-mark{\n  border:0;color:var(--dlp-ink2);\n  background-color:var(--dlp-bg);\n  background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 42 42'%3E%3Cpolygon points='7,1 35,1 41,7 41,35 35,41 7,41 1,35 1,7' fill='none' stroke='%23B89352' stroke-width='1.1'/%3E%3Cpolygon points='9.5,4.2 32.5,4.2 37.8,9.5 37.8,32.5 32.5,37.8 9.5,37.8 4.2,32.5 4.2,9.5' fill='none' stroke='%23B89352' stroke-opacity='.55' stroke-width='.75'/%3E%3C/svg%3E\");\n  background-position:center;background-size:100% 100%;background-repeat:no-repeat;\n  clip-path:polygon(16.5% 2%,83.5% 2%,98% 16.5%,98% 83.5%,83.5% 98%,16.5% 98%,2% 83.5%,2% 16.5%);\n}\n[data-dlp-theme=\"ivory\"] .dlp-st-div{\n  background:linear-gradient(90deg,rgba(184,147,82,.18),rgba(184,147,82,.68) 25%,rgba(184,147,82,.68) 75%,rgba(184,147,82,.18));\n}\n[data-dlp-theme=\"ivory\"] .dlp-st-div::after{\n  content:\"\";position:absolute;left:50%;top:50%;width:6px;height:6px;\n  background:var(--dlp-gold);transform:translate(-50%,-50%) rotate(45deg);\n}\n[data-dlp-theme=\"minimal\"] .dlp-st-mark{\n  border:1.5px solid #181818;background:var(--dlp-bg);color:#141414;\n  box-shadow:inset 0 0 0 3px var(--dlp-bg),inset 0 0 0 4px #181818;\n}\n[data-dlp-theme=\"minimal\"] .dlp-st-div{\n  height:5px;border-top:2px solid #161616;border-bottom:1px solid #161616;\n}\n[data-dlp-theme=\"prism\"] .dlp-st-mark{\n  border:1px solid rgba(164,210,255,.55);\n  background:linear-gradient(145deg,rgba(44,58,84,.8),rgba(14,19,30,.92));\n  color:#F2F6FC;\n  box-shadow:inset 0 0 0 2px rgba(12,16,26,.85),inset 0 0 0 3px rgba(255,255,255,.22),0 0 16px -4px rgba(112,190,255,.45);\n}\n[data-dlp-theme=\"prism\"] .dlp-st-div{\n  height:1.5px;background:var(--dlp-spec);box-shadow:0 0 12px rgba(114,194,255,.32);\n}\n\n/* ════════ 2. 对白 {名}「…」：方正最高魂环色头像 + 无框编辑风排版（主角默认居左，Aa 可切居右与三档引号） ════════ */\n.dlp-say{\n  display:flex;align-items:flex-start;gap:clamp(10px,calc(var(--dlp-av,64px) * .22),18px);margin:1.05em 0 !important;\n  --dlp-face:var(--dlp-av,64px);\n}\n[data-dlp-theme][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"]{flex-direction:row-reverse}\n[data-dlp-theme] .dlp-say[data-cont]{margin-top:-.32em !important}\n.dlp-face,.dlp-gap{flex:none;width:var(--dlp-face)}\n.dlp-face{\n  position:relative;display:grid;place-items:center;\n  width:var(--dlp-face);height:var(--dlp-face);\n  background:var(--dlp-bg2);\n  border:2px solid var(--dlp-rim,var(--dlp-line2));\n  overflow:visible;\n  transition:transform .24s var(--dlp-ease),box-shadow .24s ease;\n}\n.dlp-face-in{\n  position:relative;width:100%;height:100%;display:grid;place-items:center;overflow:hidden;\n}\n.dlp-face img{display:block;width:100%;height:100%;object-fit:cover}\n.dlp-face b{\n  position:relative;z-index:2;\n  font:700 calc(var(--dlp-face) * .46)/1 var(--dlp-serif);\n  color:var(--dlp-ink);\n}\n.dlp-face-ring{\n  position:absolute;inset:5px;border-radius:50%;\n  border:1.5px solid var(--dlp-rim,var(--dlp-line2));opacity:.48;pointer-events:none;\n}\n.dlp-face-ticks{position:absolute;inset:3px;pointer-events:none;z-index:3}\n.dlp-face-ticks i{position:absolute;width:7px;height:7px;border-color:var(--dlp-rim,var(--dlp-acc));border-style:solid;border-width:0}\n.dlp-face-ticks i:nth-child(1){top:0;left:0;border-top-width:1.4px;border-left-width:1.4px}\n.dlp-face-ticks i:nth-child(2){top:0;right:0;border-top-width:1.4px;border-right-width:1.4px}\n.dlp-face-ticks i:nth-child(3){bottom:0;left:0;border-bottom-width:1.4px;border-left-width:1.4px}\n.dlp-face-ticks i:nth-child(4){bottom:0;right:0;border-bottom-width:1.4px;border-right-width:1.4px}\n/* 方正头像三主题细化（外框随角色最高年限魂环着色） */\n[data-dlp-theme=\"ivory\"] .dlp-face{\n  padding:3px;background:var(--dlp-bg);border-radius:2px;\n  box-shadow:0 0 0 1px rgba(184,147,82,.42),inset 0 0 0 1px rgba(184,147,82,.35);\n}\n[data-dlp-theme=\"ivory\"] .dlp-face-ticks{inset:5px;opacity:.65}\n[data-dlp-theme=\"minimal\"] .dlp-face{\n  padding:3px;background:var(--dlp-bg);border-radius:0;\n  border-color:var(--dlp-rim,#181818);\n  box-shadow:0 0 0 1px #181818,inset 0 0 0 1px #181818;\n}\n[data-dlp-theme=\"minimal\"] .dlp-face-ring{border-color:#181818;opacity:.75;inset:6px}\n[data-dlp-theme=\"prism\"] .dlp-face{\n  padding:3px;border-radius:3px;background:linear-gradient(145deg,#1A2234,#0C101A);\n  box-shadow:0 0 0 1px rgba(255,255,255,.16),0 0 18px -4px var(--dlp-rim,rgba(120,198,255,.45));\n}\n[data-dlp-theme=\"prism\"] .dlp-face b{color:#F2F6FC;text-shadow:0 0 10px var(--dlp-rim,rgba(120,198,255,.4))}\n[data-dlp-theme=\"prism\"] .dlp-face-ring{opacity:.68;box-shadow:0 0 10px -2px var(--dlp-rim,rgba(120,198,255,.35))}\n.dlp-say:hover .dlp-face{transform:translateY(-1px)}\n[data-dlp-theme=\"prism\"] .dlp-say:hover .dlp-face{box-shadow:0 0 0 1px rgba(255,255,255,.28),0 0 24px -2px var(--dlp-rim,rgba(120,198,255,.72))}\n\n.dlp-col{display:flex;flex-direction:column;align-items:flex-start;gap:6px;min-width:0;max-width:min(38em,calc(100% - var(--dlp-face) - 16px))}\n[data-dlp-theme][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-col{align-items:flex-end}\n[data-dlp-theme] .dlp-bubble{\n  position:relative;padding:2px 0 8px 12px;\n  background:transparent;color:var(--dlp-ink);\n  font-size:1em;line-height:1.72;white-space:pre-wrap;overflow-wrap:anywhere;\n}\n[data-dlp-theme][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble{\n  padding:2px 12px 8px 0;text-align:right;\n}\n.dlp-say-bar{\n  position:absolute;left:0;top:4px;bottom:10px;width:1.5px;\n  background:var(--dlp-speech-bar);pointer-events:none;\n}\n[data-dlp-theme][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-say-bar{\n  left:auto;right:0;\n}\n/* 对白引号三档：single（默认单引号，居左在句尾 ”、居右在句首 “） / double（成对双引号 “…”） / off（关闭引号）；经典封闭气泡模式下自动抑制外挂大引号 */\n[data-dlp-theme]:not([data-dlp-say=\"classic\"]):not([data-dlp-quote=\"off\"]):not([data-dlp-quote=\"double\"]) .dlp-say[data-side=\"them\"] .dlp-bubble::after,\n[data-dlp-theme]:not([data-dlp-say=\"classic\"]):not([data-dlp-quote=\"off\"]):not([data-dlp-quote=\"double\"]):not([data-dlp-hero=\"right\"]) .dlp-say[data-side=\"me\"] .dlp-bubble::after,\n[data-dlp-theme]:not([data-dlp-say=\"classic\"])[data-dlp-quote=\"double\"] .dlp-say .dlp-bubble::after{\n  content:\"\\2060”\";display:inline;margin-left:.22em;white-space:nowrap;\n  font:700 1.2em/.8 var(--dlp-serif);color:var(--dlp-ink2);vertical-align:.08em;\n}\n[data-dlp-theme]:not([data-dlp-say=\"classic\"]):not([data-dlp-quote=\"off\"]):not([data-dlp-quote=\"double\"])[data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before,\n[data-dlp-theme]:not([data-dlp-say=\"classic\"])[data-dlp-quote=\"double\"] .dlp-say .dlp-bubble::before{\n  content:\"“\\2060\";display:inline;margin-right:.22em;white-space:nowrap;\n  font:700 1.2em/.8 var(--dlp-serif);color:var(--dlp-ink2);vertical-align:.08em;\n}\n.dlp-say-ul{\n  position:absolute;left:0;right:0;bottom:0;height:1.5px;pointer-events:none;\n  background:var(--dlp-speech-ul);\n}\n[data-dlp-theme=\"minimal\"] .dlp-say-ul{height:2px}\n[data-dlp-theme=\"prism\"] .dlp-say[data-side=\"me\"] .dlp-say-ul{\n  background:linear-gradient(90deg,#5CC8FF,#A682FF,#E7B866);\n}\n.dlp-caret{\n  display:inline-block;width:.42em;height:1em;margin-left:.18em;vertical-align:-.12em;\n  background:var(--dlp-acc);opacity:.72;animation:dlpBlink 1s steps(2,jump-none) infinite;\n}\n@keyframes dlpBlink{50%{opacity:.12}}\n\n/* ── 2b. 经典气泡模式（data-dlp-say=\"classic\"：统一圆头像 + 随 html[data-dl-theme] 九套状态栏联动封闭气泡，严格隔离画卷与气泡明暗极性） ── */\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#F2EDE1;--dlp-bub-bg2:#EBE4D3;--dlp-bub-ink:#1E1C19;\n  --dlp-bub-line:#C9BFA8;--dlp-bub-line2:#2B2924;--dlp-bub-acc:#1F4E79;\n  --dlp-bub-ring-edge:rgba(30,28,25,.42);--dlp-bub-tone:var(--l);--dlp-bub-nc:var(--l);\n}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say :is(.dlp-face-ticks,.dlp-say-bar,.dlp-say-ul){display:none !important}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  padding:0;border-radius:50%;overflow:hidden;\n  background:var(--dlp-bub-bg2);\n  border:3px solid var(--dlp-rim,var(--dlp-bub-line2));\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge);\n}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face-in,\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face img{border-radius:50%;clip-path:none}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face b{color:var(--dlp-bub-tone);text-shadow:none}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face-ring{inset:4px;border-color:var(--dlp-rim,var(--dlp-bub-line2));opacity:.52;box-shadow:none}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  z-index:0;padding:.58em .96em;text-align:left;\n  background:var(--dlp-bub-bg);color:var(--dlp-bub-ink);\n  line-height:1.75;border-radius:2px;\n}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble :is(.dlp-name,.dlp-n){--nc:var(--dlp-bub-nc);color:var(--dlp-bub-ink)}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble :is(a,.dlp-item){color:var(--dlp-bub-acc)}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble code{color:var(--dlp-bub-ink);background:color-mix(in srgb,var(--dlp-bub-ink) 10%,transparent)}\n[data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble .dlp-caret{background:var(--dlp-bub-acc)}\n\n/* ① 魂师手札（shouzha，浅色，亦作斗1/2/神界/英雄未启用状态栏时的默认回退） */\nhtml[data-dl-theme=\"shouzha\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble,\nhtml:not([data-dl-theme=\"zhongduan\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"]:not([data-dlp-fb=\"zhongduan\"]) .dlp-say .dlp-bubble{\n  border:1px solid var(--dlp-bub-line2);border-radius:0;\n  box-shadow:inset 0 0 0 3px var(--dlp-bub-bg),inset 0 0 0 4px var(--dlp-bub-line);\n  padding:.64em 1.02em;\n}\nhtml[data-dl-theme=\"shouzha\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before,\nhtml:not([data-dl-theme=\"zhongduan\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"]:not([data-dlp-fb=\"zhongduan\"]) .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;top:-1px;left:-1px;width:9px;height:9px;background:var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"shouzha\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before,\nhtml:not([data-dl-theme=\"zhongduan\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"]:not([data-dlp-fb=\"zhongduan\"])[data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{\n  left:auto;right:-1px;\n}\n\n/* ② 联邦终端（zhongduan，深色，亦作斗3/4未启用状态栏时的默认回退） */\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"] .dlp-say{\n  --dlp-bub-bg:#14181B;--dlp-bub-bg2:#1A2025;--dlp-bub-ink:#D5DDE2;\n  --dlp-bub-line:#2F3C46;--dlp-bub-line2:#4B5C68;--dlp-bub-acc:#55C7DC;\n  --dlp-bub-ring-edge:#8FA3B0;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n  --dlp-bub-cut:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px));\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:var(--dlp-bub-line2);clip-path:var(--dlp-bub-cut);padding:.58em .96em .58em 1.12em;\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-bub-cut);\n  background:var(--dlp-bub-bg) linear-gradient(rgba(85,199,220,.05) 1px,transparent 1px) 0 0/100% 4px;pointer-events:none;\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble{\n  padding-left:.96em;padding-right:1.12em;\n}\nhtml[data-dl-theme=\"zhongduan\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after,\nhtml:not([data-dl-theme=\"shouzha\"]):not([data-dl-theme=\"senlin\"]):not([data-dl-theme=\"hai\"]):not([data-dl-theme=\"xing\"]):not([data-dl-theme=\"liu\"]):not([data-dl-theme=\"bing\"]):not([data-dl-theme=\"lei\"]):not([data-dl-theme=\"sheng\"]) [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-fb=\"zhongduan\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{\n  left:auto;right:0;\n}\n\n/* ③ 星斗森林（senlin，深色） */\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#0F1A15;--dlp-bub-bg2:#15231C;--dlp-bub-ink:#E6E0CF;\n  --dlp-bub-line:#2B3D31;--dlp-bub-line2:#4E6A4B;--dlp-bub-acc:#6FE3C4;\n  --dlp-bub-ring-edge:#9DB3A0;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n}\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge),0 0 14px -3px var(--dlp-rim,transparent);\n}\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  background:var(--dlp-bub-bg2);border:1px solid var(--dlp-bub-line);border-radius:2px;\n  box-shadow:0 8px 20px -14px var(--dlp-bub-tone);\n}\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;top:-3px;left:12px;width:5px;height:5px;border-radius:50%;\n  background:var(--dlp-bub-tone);box-shadow:0 0 8px 1px var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"senlin\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{\n  left:auto;right:12px;\n}\n\n/* ④ 海神（hai，深色） */\nhtml[data-dl-theme=\"hai\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#082D38;--dlp-bub-bg2:#0B3C48;--dlp-bub-ink:#E4F4F1;\n  --dlp-bub-line:rgba(88,222,211,.26);--dlp-bub-line2:#1F6A73;--dlp-bub-acc:#58DED3;\n  --dlp-bub-ring-edge:#9FD9D2;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n}\nhtml[data-dl-theme=\"hai\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge),0 0 16px -4px var(--dlp-rim,var(--dlp-bub-acc));\n}\nhtml[data-dl-theme=\"hai\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  background:radial-gradient(80% 120% at 0 0,rgba(88,222,211,.12),transparent 60%),linear-gradient(180deg,#0c4250,#082e3a);\n  border:1px solid var(--dlp-bub-line);box-shadow:inset 3px 0 0 var(--dlp-bub-tone);\n}\nhtml[data-dl-theme=\"hai\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble{\n  box-shadow:inset -3px 0 0 var(--dlp-bub-tone);\n}\n\n/* ⑤ 星穹（xing，深色） */\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#080A14;--dlp-bub-bg2:#0E1222;--dlp-bub-ink:#EEF1FB;\n  --dlp-bub-line:rgba(164,234,255,.2);--dlp-bub-line2:#2C3A5A;--dlp-bub-acc:#A4EAFF;\n  --dlp-bub-ring-edge:#A2B6D2;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n}\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  border-width:1.5px;\n  box-shadow:0 0 0 2.5px var(--dlp-bub-bg),0 0 0 3.8px var(--dlp-rim,var(--dlp-bub-line2)),0 0 16px -4px var(--dlp-rim,var(--dlp-bub-acc));\n}\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:linear-gradient(180deg,#0e1222,#080a14);border:1px solid var(--dlp-bub-line);\n}\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;left:0;top:0;width:10px;height:10px;\n  border-left:1px solid var(--dlp-bub-acc);border-top:1px solid var(--dlp-bub-acc);pointer-events:none;\n}\nhtml[data-dl-theme=\"xing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;right:0;bottom:0;width:10px;height:10px;\n  border-right:1px solid var(--dlp-bub-tone);border-bottom:1px solid var(--dlp-bub-tone);pointer-events:none;\n}\n\n/* ⑥ 琉璃（liu，深色） */\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#17121F;--dlp-bub-bg2:#1F1929;--dlp-bub-ink:#F1EAD9;\n  --dlp-bub-line:rgba(214,190,130,.28);--dlp-bub-line2:#6B5A35;--dlp-bub-acc:#E3B04B;\n  --dlp-bub-ring-edge:#C8B98E;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n  --dlp-bub-arch:polygon(0 100%,0 34%,14% 14%,50% 0,86% 14%,100% 34%,100% 100%);\n}\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1.5px rgba(227,176,75,.58),0 4px 10px -4px rgba(0,0,0,.45);\n}\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:var(--dlp-bub-bg2);padding:.68em 1.02em;\n  box-shadow:inset 0 0 0 1px var(--dlp-bub-line2),inset 0 0 0 3px var(--dlp-bub-bg2),inset 0 0 0 4px rgba(227,176,75,.32);\n}\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;top:-5px;left:10px;width:12px;height:9px;\n  background:var(--dlp-bub-tone);clip-path:var(--dlp-bub-arch);pointer-events:none;\n}\nhtml[data-dl-theme=\"liu\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{\n  left:auto;right:10px;\n}\n\n/* ⑦ 冰晶（bing，浅色） */\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#F7FBFE;--dlp-bub-bg2:#E4F1F9;--dlp-bub-ink:#0F2C44;\n  --dlp-bub-line:rgba(26,92,134,.24);--dlp-bub-line2:rgba(26,92,134,.5);--dlp-bub-acc:#0F7EA8;\n  --dlp-bub-ring-edge:rgba(15,44,68,.45);--dlp-bub-tone:var(--l);--dlp-bub-nc:var(--l);\n  --dlp-bub-cut:polygon(0 8px,8px 0,calc(100% - 16px) 0,100% 16px,100% calc(100% - 8px),calc(100% - 8px) 100%,0 100%);\n  --dlp-bub-fill:linear-gradient(155deg,#ffffff 0 34%,#eef7fc 34% 61%,#f7fbfe 61% 78%,#e6f2f9 78%);\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  border-color:var(--dlp-rim,#7fc4e6);\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge),0 4px 12px -6px rgba(15,44,68,.45);\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:var(--dlp-bub-line2);clip-path:var(--dlp-bub-cut);padding:.6em 1.25em .6em 1.05em;\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-bub-cut);background:var(--dlp-bub-fill);pointer-events:none;\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;left:0;top:8px;bottom:0;width:3px;background:var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"bing\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{\n  left:auto;right:0;top:16px;\n}\n\n/* ⑧ 雷霆（lei，深色；头像保持统一纯圆，不再切六角） */\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#0E0C20;--dlp-bub-bg2:#15122E;--dlp-bub-ink:#EEF4FF;\n  --dlp-bub-line:rgba(170,192,255,.22);--dlp-bub-line2:#3B3C78;--dlp-bub-acc:#F4FF58;\n  --dlp-bub-ring-edge:#AAB8E8;--dlp-bub-tone:var(--d);--dlp-bub-nc:var(--d);\n  --dlp-bub-cut:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%);\n  --dlp-bub-fill:linear-gradient(100deg,#15122e,#0e0c20 60%);\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1px var(--dlp-bub-ring-edge),0 0 14px -3px var(--dlp-rim,rgba(143,233,255,.45));\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:var(--dlp-bub-line2);clip-path:var(--dlp-bub-cut);padding:.56em 1.45em .56em 1.35em;\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-bub-cut);background:var(--dlp-bub-fill);pointer-events:none;\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;left:3px;top:0;bottom:0;width:9px;\n  background:var(--dlp-bub-tone);clip-path:polygon(66% 0,100% 0,34% 100%,0 100%);pointer-events:none;\n}\nhtml[data-dl-theme=\"lei\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{\n  left:auto;right:3px;\n}\n\n/* ⑨ 六翼圣辉（sheng，浅色；头像保持统一纯圆，不再切六角） */\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say{\n  --dlp-bub-bg:#FFFDF4;--dlp-bub-bg2:#F6ECD0;--dlp-bub-ink:#2A2110;\n  --dlp-bub-line:rgba(150,112,34,.32);--dlp-bub-line2:#B8923A;--dlp-bub-acc:#9A6F12;\n  --dlp-bub-ring-edge:rgba(42,33,16,.45);--dlp-bub-tone:var(--l);--dlp-bub-nc:var(--l);\n  --dlp-bub-cut:polygon(0 0,100% 0,calc(100% - 12px) 100%,0 100%);\n  --dlp-bub-fill:linear-gradient(180deg,#fffdf4,#fbf4df);\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-face{\n  box-shadow:0 0 0 1.5px rgba(211,166,64,.55),0 3px 10px -4px rgba(84,58,12,.24);\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{\n  border-radius:0;background:linear-gradient(120deg,#e6c873,#b8923a 50%,#f1dc9a);\n  clip-path:var(--dlp-bub-cut);padding:.56em 1.55em .56em 1.08em;\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::before{\n  content:\"\";position:absolute;inset:1px;z-index:-1;clip-path:var(--dlp-bub-cut);background:var(--dlp-bub-fill);pointer-events:none;\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble::after{\n  content:\"\";position:absolute;left:0;top:0;bottom:0;width:3px;background:var(--dlp-bub-tone);pointer-events:none;\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble{\n  clip-path:polygon(12px 0,100% 0,100% 100%,0 100%);padding:.56em 1.08em .56em 1.55em;\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::before{\n  clip-path:polygon(12px 0,100% 0,100% 100%,0 100%);\n}\nhtml[data-dl-theme=\"sheng\"] [data-dlp-theme][data-dlp-say=\"classic\"][data-dlp-hero=\"right\"] .dlp-say[data-side=\"me\"] .dlp-bubble::after{\n  left:auto;right:0;\n}\n\n/* ════════ 3. 技能 / 领域卡 <skill>（严格对照三张设计稿：方框大印 + 右侧 [类型] + 方形色标） ════════ */\n.dlp-skill{\n  position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;\n  gap:6px 18px;padding:18px 18px 16px;margin:1.25em 0 !important;\n  background:var(--dlp-card-bg);color:var(--dlp-ink);\n  border:1px solid var(--dlp-card-edge);border-top:0;\n  --dlp-rc:var(--dlp-line2);--dlp-rcv:var(--dlp-rc);\n  overflow:visible;\n}\n.dlp-skill[data-dark]{--dlp-rcv:var(--dlp-ring-edge)}\n/* 技能卡顶部分割线（三主题各自标志性顶线） */\n.dlp-sk-rule{position:absolute;left:0;right:0;top:0;height:1px;pointer-events:none;z-index:2}\n[data-dlp-theme=\"ivory\"] .dlp-skill{\n  border-left:0;border-right:0;border-radius:0;\n  border-top:1px solid rgba(184,147,82,.42);border-bottom:1px solid rgba(184,147,82,.38);\n  padding:20px 10px 18px;\n  background-color:var(--dlp-card-bg);\n}\n[data-dlp-theme=\"ivory\"] .dlp-sk-rule{\n  top:-1px;height:1px;\n  background:linear-gradient(90deg,rgba(184,147,82,.18),rgba(184,147,82,.72) 20%,rgba(184,147,82,.72) 80%,rgba(184,147,82,.18));\n}\n[data-dlp-theme=\"ivory\"] .dlp-sk-rule::after{\n  content:\"\";position:absolute;left:50%;top:50%;width:6px;height:6px;\n  background:var(--dlp-gold);transform:translate(-50%,-50%) rotate(45deg);\n}\n[data-dlp-theme=\"minimal\"] .dlp-skill{border-radius:0;border-left:0;border-right:0;border-bottom:1px solid #161616;padding:20px 8px 16px;background:transparent}\n[data-dlp-theme=\"minimal\"] .dlp-sk-rule{height:5px;border-top:2.5px solid #161616;border-bottom:1px solid #161616}\n[data-dlp-theme=\"prism\"] .dlp-skill{\n  border-radius:3px;border:1px solid rgba(255,255,255,.12);\n  box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 10px 28px -14px rgba(0,0,0,.65);\n}\n[data-dlp-theme=\"prism\"] .dlp-sk-rule{height:1.5px;background:var(--dlp-spec)}\n\n/* 技能卡左侧方框单字大印（域 / 九 / 八 / 三 / 骨 / 真 / 融 / 创 / 兽） */\n.dlp-sk-em{\n  position:relative;flex:none;width:72px;height:72px;\n  display:grid;place-items:center;\n}\n.dlp-sk-box{\n  position:relative;width:100%;height:100%;display:grid;place-items:center;\n  border:1.5px solid var(--dlp-line2);background:var(--dlp-bg);\n}\n.dlp-sk-box svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}\n.dlp-sk-glyph{\n  position:relative;z-index:2;font:700 34px/1 var(--dlp-serif);color:var(--dlp-ink);\n  letter-spacing:0;\n}\n.dlp-sk-corners{position:absolute;inset:4px;pointer-events:none;z-index:3}\n.dlp-sk-corners i{position:absolute;width:8px;height:8px;border-style:solid;border-width:0;border-color:var(--dlp-rcv)}\n.dlp-sk-corners i:nth-child(1){top:0;left:0;border-top-width:1.6px;border-left-width:1.6px}\n.dlp-sk-corners i:nth-child(2){top:0;right:0;border-top-width:1.6px;border-right-width:1.6px}\n.dlp-sk-corners i:nth-child(3){bottom:0;left:0;border-bottom-width:1.6px;border-left-width:1.6px}\n.dlp-sk-corners i:nth-child(4){bottom:0;right:0;border-bottom-width:1.6px;border-right-width:1.6px}\n.dlp-sk-wreath{display:none}\n[data-dlp-theme=\"ivory\"] .dlp-sk-box{\n  border-color:rgba(184,147,82,.65);background:var(--dlp-bg);\n  box-shadow:inset 0 0 0 3px var(--dlp-sheet),inset 0 0 0 4px rgba(184,147,82,.42);\n}\n[data-dlp-theme=\"ivory\"] .dlp-sk-corners{display:none}\n[data-dlp-theme=\"ivory\"] .dlp-sk-wreath{display:block}\n[data-dlp-theme=\"minimal\"] .dlp-sk-box{\n  border:1.5px solid #181818;background:var(--dlp-bg);\n}\n[data-dlp-theme=\"prism\"] .dlp-sk-box{\n  border:1px solid color-mix(in srgb,var(--dlp-rcv) 55%,rgba(255,255,255,.22));\n  background:radial-gradient(circle at 50% 48%,color-mix(in srgb,var(--dlp-rcv) 22%,transparent),rgba(13,17,26,.94) 72%);\n  box-shadow:0 0 22px -6px color-mix(in srgb,var(--dlp-rcv) 55%,transparent),inset 0 0 12px color-mix(in srgb,var(--dlp-rcv) 18%,transparent);\n}\n[data-dlp-theme=\"prism\"] .dlp-sk-glyph{\n  color:color-mix(in srgb,var(--dlp-rcv) 52%,#F4F7FC);\n  text-shadow:0 0 14px color-mix(in srgb,var(--dlp-rcv) 55%,transparent);\n}\n[data-dlp-theme=\"prism\"] .dlp-skill[data-kind=\"domain\"] .dlp-sk-glyph{color:#DCE6F7;text-shadow:0 0 12px rgba(130,198,255,.45)}\n\n.dlp-sk-body{min-width:0;display:flex;flex-direction:column;gap:3px}\n.dlp-sk-top{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;font-size:.82em;color:var(--dlp-ink2)}\n.dlp-sk-top .dlp-name{color:var(--dlp-ink);font-weight:600}\n.dlp-sk-kind{\n  margin-left:auto;font:500 .95em/1.2 var(--dlp-sans);color:var(--dlp-ink2);white-space:nowrap;letter-spacing:.04em;\n}\n.dlp-sk-kind::before{content:\"[ \";opacity:.65}\n.dlp-sk-kind::after{content:\" ]\";opacity:.65}\n[data-dlp-theme=\"ivory\"] .dlp-sk-kind{\n  padding:1px 7px;border:1px solid rgba(184,147,82,.42);border-radius:2px;background-color:var(--dlp-bg);\n}\n.dlp-sk-name{\n  display:block;font:700 1.42em/1.25 var(--dlp-title);letter-spacing:.06em;\n  color:var(--dlp-ink);overflow-wrap:anywhere;margin:1px 0 2px;\n}\n.dlp-sk-meta{\n  display:flex;flex-wrap:wrap;align-items:center;gap:2px 6px;\n  font-size:.82em;color:var(--dlp-ink2);line-height:1.5;\n}\n.dlp-sk-meta > span:not(.dlp-sk-dot):not(.dlp-sk-loose):not(:first-child)::before{\n  content:\"|\";margin-right:6px;opacity:.42;\n}\n.dlp-sk-dot{\n  flex:none;width:.74em;height:.74em;border-radius:1px;\n  background:var(--dlp-rc);box-shadow:0 0 0 1px var(--dlp-ring-edge);margin-right:2px;\n}\n.dlp-sk-meta b{font-weight:600;color:var(--dlp-ink)}\n.dlp-sk-loose{\n  padding:0 5px;font-size:.88em;color:var(--dlp-ink3);border:1px dashed var(--dlp-line2);border-radius:2px;\n}\n[data-dlp-theme] .dlp-sk-fx{\n  margin-top:2px !important;font-size:.88em;line-height:1.68;color:var(--dlp-ink2);\n}\n.dlp-sk-sweep{\n  position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit;\n}\n.dlp-sk-sweep::before{\n  content:\"\";position:absolute;inset:0;opacity:0;\n  background:linear-gradient(108deg,transparent 32%,rgba(255,255,255,.22) 50%,transparent 68%);\n  transform:translateX(-110%);\n}\n[data-dlp-theme=\"ivory\"] .dlp-sk-sweep::before{background:linear-gradient(108deg,transparent 32%,rgba(200,169,110,.22) 50%,transparent 68%)}\n[data-dlp-theme=\"minimal\"] .dlp-sk-sweep::before{background:linear-gradient(108deg,transparent 38%,rgba(192,46,46,.10) 50%,transparent 62%)}\n\n/* ════════ 4. 转场 <scene>（与三张设计稿风格一脉相承） ════════ */\n.dlp-scene{display:flex;align-items:center;gap:14px;margin:1.3em 0 !important;color:var(--dlp-ink2)}\n.dlp-sc-rule{flex:1 1 0;height:1px;background:var(--dlp-line);position:relative}\n.dlp-sc-tag{display:flex;flex-wrap:wrap;justify-content:center;align-items:baseline;gap:2px 8px;max-width:76%;text-align:center}\n.dlp-sc-tag b{font:600 .94em/1.4 var(--dlp-title);letter-spacing:.08em;color:var(--dlp-ink)}\n.dlp-sc-tag small{font-size:.78em;color:var(--dlp-ink3);font-family:var(--dlp-sans)}\n[data-dlp-theme=\"ivory\"] .dlp-sc-rule:first-child{background:linear-gradient(90deg,transparent,rgba(184,147,82,.65))}\n[data-dlp-theme=\"ivory\"] .dlp-sc-rule:last-child{background:linear-gradient(90deg,rgba(184,147,82,.65),transparent)}\n[data-dlp-theme=\"ivory\"] .dlp-sc-tag::before,[data-dlp-theme=\"ivory\"] .dlp-sc-tag::after{\n  content:\"◆\";font-size:.6em;color:var(--dlp-gold);align-self:center;opacity:.85;\n}\n[data-dlp-theme=\"minimal\"] .dlp-sc-rule{height:1px;background:#181818;opacity:.45}\n[data-dlp-theme=\"minimal\"] .dlp-sc-tag b::before{content:\"〔 \";color:var(--dlp-acc)}\n[data-dlp-theme=\"minimal\"] .dlp-sc-tag b::after{content:\" 〕\";color:var(--dlp-acc)}\n[data-dlp-theme=\"prism\"] .dlp-sc-rule:first-child{background:linear-gradient(90deg,transparent,#5EC8FF,#A682FF)}\n[data-dlp-theme=\"prism\"] .dlp-sc-rule:last-child{background:linear-gradient(90deg,#A682FF,#F278A8,transparent)}\n[data-dlp-theme=\"prism\"] .dlp-sc-tag{padding:2px 12px;border:1px solid rgba(255,255,255,.16);background:rgba(18,24,36,.72);border-radius:2px}\n\n/* ════════ 5. 心声折叠卡 <inner_voice>（方正迷你头像 + 编辑独白条） ════════ */\n[data-dlp-theme] .dlp-voice{\n  --dlp-face:clamp(30px,calc(var(--dlp-av,64px) * .56),48px);margin:.75em 0 !important;max-width:40em;\n  background:var(--dlp-card-bg);color:var(--dlp-ink2);\n  border:1px solid var(--dlp-card-edge);border-left:2.5px solid var(--dlp-acc);border-radius:3px;\n}\n[data-dlp-theme] .dlp-voice > summary{\n  display:flex;align-items:center;gap:10px;padding:7px 12px;cursor:pointer;list-style:none;color:var(--dlp-ink);min-width:0;\n}\n[data-dlp-theme] .dlp-voice > summary::-webkit-details-marker{display:none}\n[data-dlp-theme] .dlp-voice .dlp-face{border-width:1.5px;padding:2px}\n[data-dlp-theme] .dlp-voice .dlp-face-ticks{display:none}\n[data-dlp-theme] .dlp-vo-dots{display:inline-flex;gap:3px;align-items:center;flex:none}\n[data-dlp-theme] .dlp-vo-dots i{width:4.5px;height:4.5px;border-radius:50%;background:var(--dlp-acc);opacity:.55}\n[data-dlp-theme] .dlp-vo-t{display:flex;flex-wrap:wrap;align-items:baseline;gap:1px 3px;min-width:0;flex:1}\n[data-dlp-theme] .dlp-vo-t .dlp-name{white-space:normal;overflow-wrap:anywhere}\n[data-dlp-theme] .dlp-vo-t small{color:var(--dlp-ink3);white-space:nowrap}\n[data-dlp-theme] .dlp-vo-b{\n  padding:4px 14px 12px calc(var(--dlp-face) + 22px);font-style:italic;line-height:1.82;color:var(--dlp-ink2);overflow-wrap:anywhere;\n}\n[data-dlp-theme] .dlp-vo-b p{margin:.25em 0}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-voice:not([open]) .dlp-vo-dots i{animation:dlpVo 1.5s ease-in-out infinite}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-voice .dlp-vo-dots i:nth-child(2){animation-delay:.2s}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-voice .dlp-vo-dots i:nth-child(3){animation-delay:.4s}\n@keyframes dlpVo{50%{opacity:1;transform:translateY(-2px)}}\n\n/* ════════ 6. 块标签素框 & 气运 <气运> / <结局>（完全适配三套深浅主题） ════════ */\n.dlp-block{margin:1em 0;padding:.3em 0 .3em 1em;border-left:2px solid var(--dlp-line2)}\n.dlp-qy{--q:#8E867B;--q2:#C6BEB2}\n.dlp-qy[data-tier=\"Thải\"]{--q:#C96B8C;--q2:#82A8F4}\n.dlp-qy[data-tier=\"Kim\"]{--q:#B88928;--q2:#E5C264}\n.dlp-qy[data-tier=\"Hồng\"]{--q:#BE3E34;--q2:#E87A6D}\n.dlp-qy[data-tier=\"Tử\"]{--q:#7D5BAE;--q2:#B696E8}\n.dlp-qy[data-tier=\"Hoàng\"]{--q:#AE8A32;--q2:#DFBE68}\n.dlp-qy[data-tier=\"Bạch\"]{--q:#8A8680;--q2:#BDB8B0}\n.dlp-qy[data-tier=\"Ách\"]{--q:#9B433E;--q2:#CF706A}\n.dlp-qy[data-tier=\"Tuyệt\"]{--q:#A82424;--q2:#E45A5A}\n.dlp-qy-line{\n  position:relative;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;\n  padding:8px 14px;margin:.85em 0 !important;\n  background:var(--dlp-card-bg);border:1px solid var(--dlp-card-edge);border-left:3px solid var(--q);\n  border-radius:3px;color:var(--dlp-ink);line-height:1.72;\n}\n.dlp-qy-line > b{font-family:var(--dlp-title);font-weight:700;color:var(--q);letter-spacing:.06em;white-space:nowrap}\n[data-dlp-theme=\"prism\"] .dlp-qy-line > b{color:var(--q2)}\n.dlp-qy-line > span{color:var(--dlp-ink2)}\n.dlp-qy-blk{\n  position:relative;overflow:hidden;margin:1.1em 0 !important;padding:15px 18px 14px;\n  background:var(--dlp-card-bg);border:1px solid color-mix(in srgb,var(--q) 46%,var(--dlp-card-edge));\n  border-top:2px solid var(--q);border-radius:3px;color:var(--dlp-ink);\n}\n[data-dlp-theme=\"minimal\"] .dlp-qy-blk{border-radius:0;border-left:0;border-right:0;border-top:2.5px solid var(--q);border-bottom:1px solid var(--dlp-line2)}\n.dlp-qy-blk > header{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px;font-size:.78em;color:var(--dlp-ink2);letter-spacing:.14em}\n.dlp-qy-k{padding:1px 7px;border:1px solid color-mix(in srgb,var(--q) 55%,transparent);color:var(--q);font-weight:600}\n[data-dlp-theme=\"prism\"] .dlp-qy-k{color:var(--q2);border-color:color-mix(in srgb,var(--q2) 50%,transparent)}\n.dlp-qy-t{margin:2px 0 4px;font:700 1.32em/1.3 var(--dlp-title);letter-spacing:.08em;color:var(--dlp-ink)}\n.dlp-qy-t small{font-size:.66em;margin-left:6px;color:var(--q);font-weight:500}\n.dlp-qy-tr{display:flex;align-items:center;gap:8px;margin:4px 0 6px}\n.dlp-qy-chip{padding:2px 8px;font-size:.76em;border:1px solid var(--dlp-line2);color:var(--dlp-ink2)}\n.dlp-qy-chip.to{border-color:var(--q);color:var(--q);font-weight:700}\n[data-dlp-theme=\"prism\"] .dlp-qy-chip.to{color:var(--q2);border-color:var(--q2)}\n.dlp-qy-arr{width:20px;height:1px;background:var(--q)}\n.dlp-qy-eff,.dlp-qy-who,.dlp-qy-warn,.dlp-qy-hint{margin:4px 0 !important;font-size:.86em;color:var(--dlp-ink2);line-height:1.6}\n.dlp-qy-warn{color:var(--q);font-weight:500}\n[data-dlp-theme=\"prism\"] .dlp-qy-warn{color:var(--q2)}\n.dlp-qy-body{margin-top:8px;padding-top:8px;border-top:1px dashed var(--dlp-line)}\n.dlp-qy-st{margin-left:auto;display:inline-flex;gap:4px}\n.dlp-qy-st i{padding:1px 6px;border:1px solid var(--dlp-line);font-size:.9em;color:var(--dlp-ink3)}\n.dlp-qy-st i.on{border-color:var(--q);color:var(--q)}\n.dlp-qy-st i.cur{background:var(--q);color:#fff;font-weight:700}\n.dlp-qy-crack,.dlp-qy-chain{position:absolute;right:10px;top:10px;width:120px;height:28px;opacity:.22;pointer-events:none;fill:none;stroke:var(--q);stroke-width:1.4}\n.dlp-qy-end dl{display:grid;grid-template-columns:52px minmax(0,1fr);gap:4px 10px;margin:8px 0;font-size:.88em}\n.dlp-qy-end dt{color:var(--dlp-ink3)}\n.dlp-qy-end dd{margin:0;color:var(--dlp-ink)}\n.dlp-qy-endf{margin-top:10px !important;font-size:.82em;color:var(--dlp-ink3);letter-spacing:.12em}\n\n/* ════════ 7. 克制微动效（仅最新楼层 [data-play] 播一次，历史与离屏自动静默） ════════ */\n@keyframes dlpRise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n@keyframes dlpRuleIn{from{transform:scaleX(.2);opacity:0}to{transform:scaleX(1);opacity:1}}\n@keyframes dlpSweep{0%{opacity:0;transform:translateX(-110%)}25%{opacity:1}100%{opacity:0;transform:translateX(115%)}}\n@keyframes dlpWreathSpin{to{transform:rotate(360deg)}}\n@keyframes dlpPrismGlow{0%,100%{opacity:.82}50%{opacity:1}}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-story[data-play]{animation:dlpRise .42s var(--dlp-ease) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-story[data-play] .dlp-st-div{transform-origin:center;animation:dlpRuleIn .55s var(--dlp-ease) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-skill[data-play]{animation:dlpRise .45s var(--dlp-ease) both;animation-delay:var(--dlp-t,0s)}\n[data-dlp-theme][data-dlp-motion=\"full\"] .dlp-skill[data-play] .dlp-sk-sweep::before{animation:dlpSweep 1.1s var(--dlp-ease) both;animation-delay:calc(var(--dlp-t,0s) + .12s)}\n[data-dlp-theme=\"ivory\"][data-dlp-motion=\"full\"] .dlp-sk-wreath{transform-origin:50% 50%;animation:dlpWreathSpin 34s linear infinite}\n[data-dlp-theme=\"ivory\"][data-dlp-motion=\"full\"] .dlp-orn-tr{transform-origin:50% 50%;animation:dlpWreathSpin 90s linear infinite}\n[data-dlp-theme=\"prism\"][data-dlp-motion=\"full\"]::after{animation:dlpPrismGlow 5s ease-in-out infinite}\n[data-dlp-theme][data-dlp-motion=\"reduced\"] [data-play]{animation:dlpFade .24s ease-out both}\n@keyframes dlpFade{from{opacity:0}to{opacity:1}}\n[data-dlp-theme][data-dlp-motion=\"off\"],\n[data-dlp-theme][data-dlp-motion=\"off\"]::before,\n[data-dlp-theme][data-dlp-motion=\"off\"]::after,\n[data-dlp-theme][data-dlp-motion=\"off\"] :is([class*=\"dlp-\"],.dlp-vo-dots i,.dlp-ctrl *),\n[data-dlp-theme][data-dlp-motion=\"off\"] [class*=\"dlp-\"]::before,\n[data-dlp-theme][data-dlp-motion=\"off\"] [class*=\"dlp-\"]::after{\n  animation:none !important;transition:none !important;\n}\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme],\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme]::before,\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme]::after,\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme] :is([class*=\"dlp-\"],.dlp-vo-dots i,.dlp-ctrl *),\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme] [class*=\"dlp-\"]::before,\n.mes[data-dl-offscreen=\"1\"] [data-dlp-theme] [class*=\"dlp-\"]::after{\n  animation-play-state:paused !important;\n}\n@media (prefers-reduced-motion:reduce){\n  [data-dlp-theme],[data-dlp-theme]::before,[data-dlp-theme]::after,\n  [data-dlp-theme] :is([class*=\"dlp-\"],.dlp-vo-dots i,.dlp-ctrl *),\n  [data-dlp-theme] [class*=\"dlp-\"]::before,[data-dlp-theme] [class*=\"dlp-\"]::after{animation:none !important;transition:none !important}\n}\n\n/* ════════ 8. 窄屏响应式（手机与窄聊天气泡） ════════ */\n@container dlp (max-width:520px){\n  [data-dlp-theme]:not(html){padding:26px 14px 20px}\n  [data-dlp-theme][data-dlp-bg=\"native\"]:not(html){padding:24px 0 4px !important}\n  [data-dlp-theme=\"prism\"][data-dlp-host=\"dark\"]:not(html){padding:24px 0 4px}\n  .dlp-story{grid-template-columns:auto minmax(0,1fr);gap:4px 12px;padding-bottom:12px}\n  .dlp-st-mark{width:36px;height:36px;font-size:17px}\n  .dlp-st-no{grid-column:1 / -1;justify-content:flex-end;padding-top:2px}\n  .dlp-st-no-dig em{font-size:1.85em}\n  .dlp-say{--dlp-face:clamp(36px,calc(var(--dlp-av,64px) * .8),72px);gap:10px}\n  .dlp-col{max-width:calc(100% - var(--dlp-face) - 10px)}\n  [data-dlp-theme] .dlp-say > .dlp-col > .dlp-name{flex-wrap:wrap;white-space:normal;overflow-wrap:anywhere;max-width:100%}\n  [data-dlp-theme] .dlp-vo-b{padding-left:14px}\n  .dlp-skill{gap:4px 12px;padding:15px 12px 14px}\n  .dlp-sk-em{width:56px;height:56px}\n  .dlp-sk-glyph{font-size:26px}\n  .dlp-sk-name{font-size:1.22em}\n  .dlp-sc-tag{max-width:84%}\n  .dlp-ctrl-pop{width:230px}\n}\n@container dlp (max-width:380px){\n  .dlp-say{--dlp-face:clamp(34px,calc(var(--dlp-av,64px) * .68),56px);gap:8px}\n  .dlp-col{max-width:calc(100% - var(--dlp-face) - 8px)}\n  [data-dlp-theme][data-dlp-say=\"classic\"] .dlp-say .dlp-bubble{padding-left:.76em !important;padding-right:.82em !important}\n  .dlp-skill{grid-template-columns:46px minmax(0,1fr);gap:4px 10px;padding:14px 10px 12px}\n  .dlp-sk-em{width:46px;height:46px}\n  .dlp-sk-glyph{font-size:22px}\n}";
const PROSE_CODE = "function __vnDate(t) {\n  if (typeof t !== 'string') return t;\n  return t.replace(/(?:ng\\u00e0y\\s*(\\d{1,2})\\s*)?(?:th\\u00e1ng\\s*(\\d{1,2})\\s*)?n\\u0103m\\s*(\\d{1,9})(\\s*tr\\u01b0\\u1edbc)?(\\s*\\u0110\\u1ea5u\\s*La\\s*l\\u1ecbch)?/giu,\n    (m0, d, mo, y, neg, suf) => (suf ? '\\u6597\\u7f57\\u5386' : '') + (neg ? '\\u524d' : '') + y + '\\u5e74'\n      + (mo ? String(mo).padStart(2, '0') + '\\u6708' : '') + (d ? String(d).padStart(2, '0') + '\\u65e5' : ''))\n    .replace(/([\\u5e74\\u6708\\u65e5])\\s*\\u0111\\u1ebfn\\s*(?=\\u524d?\\d)/gu, '$1\\u81f3');\n}\n// 斗罗魂环色板：魂环颜色（变量里的 魂环颜色）→ 实际画出来的颜色。ZOD、状态栏、正文、小手机共用这一份。\n// 规则：\n//   1 变量里写了 魂环颜色 就按它画；没写（null）按年限：十年白、百年黄、千年紫、万年黑、十万年红（金纹）、百万年金。\n//   2 按年限画时，带内越往上颜色越深；越接近下一档，越透出下一档的颜色（九万九千年＝黑里发红）。\n//   3 颜色是开放的：先查命名色（含别名），查不到就按字拆（“暗紫金”＝暗紫＋金），也认 #RRGGBB 和 #A>#B 渐变；\n//      实在认不出就按名字算一个固定颜色，同一个名字永远是同一种色。\n// 没有任何依赖；构建时原样拼进各脚本，样稿页直接 <script src> 引它。\n// eslint-disable-next-line no-unused-vars\nfunction createRingPalette() {\n  'use strict';\n  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n  const hex2rgb = (x) => { const n = parseInt(String(x).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };\n  const rgb2hex = (a) => '#' + a.map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();\n  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };\n  const lighten = (c, t) => mix(c, '#FFFFFF', t);\n  const darken = (c, t) => mix(c, '#000000', t);\n  function luminance(x) {\n    const [r, g, b] = hex2rgb(x).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });\n    return 0.2126 * r + 0.7152 * g + 0.0722 * b;\n  }\n  function hsl(h, s, l) {\n    h = ((h % 360) + 360) % 360; s /= 100; l /= 100;\n    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);\n    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));\n    return rgb2hex([f(0) * 255, f(8) * 255, f(4) * 255]);\n  }\n  const hash = (s) => { let x = 2166136261; for (const ch of String(s)) { x ^= ch.codePointAt(0); x = Math.imul(x, 16777619); } return x >>> 0; };\n\n  // 年限色带：[名, 下限, 带内最浅, 带内最深]\n  const BANDS = [['白', 10, '#F4F1EA', '#CFC8B8'], ['黄', 100, '#F2D46B', '#C08A17'], ['紫', 1000, '#B08AE0', '#4E2585'], ['黑', 1e4, '#45434B', '#0D0C10'], ['红', 1e5, '#C8323A', '#6E0F16'], ['金', 1e6, '#F0CF6A', '#B8891F']];\n  const BAND_NAMES = BANDS.map((b) => b[0]);\n  const bandIndex = (y) => { let i = 0; while (i < BANDS.length - 1 && y >= BANDS[i + 1][1]) i += 1; return i; };\n  const bandOf = (y) => BANDS[bandIndex(y)][0];\n\n  // 命名色：s 色组（第一个是主色）；gold 金纹道数；rainbow 彩色流转；shimmer 神光；note 谁用（写进提示词）\n  const NAMED = {\n    彩色: { s: ['#FF5A5F', '#FFB341', '#FFE45C', '#5FD88A', '#3FC1F0', '#6C7BFF', '#D96BFF'], rainbow: true, note: '龙神（五彩斑斓、流转）' },\n    淡金: { s: ['#F3E7BE', '#D9DEE6', '#EAD9A0'], note: '银龙王（淡金带银）' },\n    红金: { s: ['#C21F2E', '#E8B04A'], gold: 3, note: '修罗神' },\n    蓝金: { s: ['#2B74C9', '#E8C25A'], gold: 3, note: '海神' },\n    紫金: { s: ['#6A34A8', '#E2B84E'], gold: 3, note: '罗刹神' },\n    绿: { s: ['#5ACB75', '#2C9A55'], note: '生命魂环' },\n    玫瑰金: { s: ['#E8A090', '#C97668', '#F0C98A'], note: '三眼金猊' },\n    灰: { s: ['#A3A6AC', '#5E6168'], note: '伊莱克斯（死灵）' },\n    冰蓝: { s: ['#C4EEFF', '#5BB4E5'], note: '冰属性' },\n    绿金: { s: ['#5E9E3A', '#E2C35A'], gold: 3, note: '' },\n    蓝银: { s: ['#3576C8', '#D3DDE8'], note: '蓝银皇' },\n    金银: { s: ['#E8C25A', '#DCE1E8'], note: '金银双龙' },\n    冰火: { s: ['#7FD3FF', '#FF6A3D'], note: '冰火两仪' },\n    琉璃: { s: ['#A6EBFF', '#E9B8FF', '#FFE5A6', '#B8FFD9'], note: '七宝琉璃' },\n    极光: { s: ['#3BF0C0', '#47A6FF', '#9A6BFF'], note: '' },\n    星空: { s: ['#232870', '#6A5CE0', '#D6D8FF'], note: '' },\n    神金: { s: ['#FFF3C8', '#E8C25A', '#FFF3C8'], shimmer: true, note: '神级魂环' },\n    橙金: { s: ['#F0A030', '#E8C25A'], note: '凶兽魂环' },\n    白金: { s: ['#FAF6EA', '#E6CF8C'], note: '' },\n    黑金: { s: ['#1A171D', '#D4AB4C'], gold: 3, note: '' },\n    黑红: { s: ['#141116', '#A3121F'], note: '' },\n    暗金: { s: ['#A9852F', '#6E5418'], note: '' },\n    暗赤金: { s: ['#7A2A1C', '#C9953E'], gold: 3, note: '' },\n    银: { s: ['#E6EAEF', '#A9B1BC'], note: '' },\n    血红: { s: ['#A3101F', '#5C0710'], note: '' },\n    青: { s: ['#3CC4B3', '#1C7F75'], note: '' },\n    碧: { s: ['#4FCB9F', '#1F8F78'], note: '' },\n    粉: { s: ['#F9BCD5', '#E07AA6'], note: '' },\n    蓝: { s: ['#4A8BE0', '#2456A6'], note: '' },\n    橙: { s: ['#F7A445', '#D06A16'], note: '' },\n    紫红: { s: ['#9A2E86', '#D84A72'], note: '' },\n    幽蓝: { s: ['#21407F', '#5584E0'], note: '' },\n    雷紫: { s: ['#7C5CFF', '#CBBDFF'], note: '' },\n    墨: { s: ['#1D1C22', '#3E3C47'], note: '' },\n  };\n  // 别名 → 命名色或年限色\n  const ALIAS = {\n    龙神: '彩色', 七彩: '彩色', 五彩: '彩色', 彩虹: '彩色', 五彩斑斓: '彩色', 斑斓: '彩色', 炫彩: '彩色', 幻彩: '彩色', 虹: '彩色', 彩: '彩色',\n    银龙王: '淡金', 浅金: '淡金', 修罗: '红金', 修罗神: '红金', 金红: '红金', 海神: '蓝金', 金蓝: '蓝金', 罗刹: '紫金', 罗刹神: '紫金', 金紫: '紫金',\n    生命: '绿', 生命魂环: '绿', 三眼金猊: '玫瑰金', 伊莱克斯: '灰', 死灵: '灰', 死灵圣法神: '灰', 蓝银皇: '蓝银', 金绿: '绿金', 冰: '冰蓝',\n    七宝琉璃: '琉璃', 冰火两仪: '冰火', 金龙王: '金', 金银龙: '金银', Thần_cấp: '神金', Hung_thú: '橙金', 红黑: '黑红', 赤金: '红金',\n    十年: '白', 百年: '黄', 千年: '紫', 万年: '黑', 十万年: '红', 百万年: '金',\n  };\n  const NULLISH = /^(无|没有|暂无|默认|按年限|年限色|正常|普通|null|undefined|none|—|-)?$/iu;\n  // 按字拆用的单色字（长的先认）；修饰字：淡浅亮明嫩 变浅，深暗沉浓重 变深\n  const TOKENS = Object.entries({\n    玫瑰: '#D9677F', 天青: '#7FC4C8', 琥珀: '#D9902A', 翡翠: '#2FA36B', 珊瑚: '#F07B6B', 胭脂: '#C2335A', 天蓝: '#6FB7F2', 海蓝: '#2A6FBF', 湖蓝: '#2F8FB8', 宝蓝: '#2747B8',\n    藏青: '#1F2E5A', 月白: '#E6EEF7', 象牙: '#F3EBD6', 薄荷: '#8FE3C0', 柠檬: '#F2E35A', 橄榄: '#7D8A2E', 酒红: '#7A1730', 樱: '#F5A3B8', 桃: '#F59AA0',\n    金: '#E8C25A', 银: '#CDD3DB', 红: '#C8323A', 赤: '#D93A2B', 朱: '#D4452E', 丹: '#D23A2A', 橙: '#F08A30', 黄: '#F2D46B', 绿: '#4FB05E', 翠: '#2FAF6A',\n    碧: '#2E9E86', 青: '#2FAFA0', 蓝: '#3F7FD9', 靛: '#3B3F9E', 紫: '#8A5BC4', 粉: '#F29CC0', 黑: '#1A191E', 墨: '#17161B', 玄: '#1C1A24', 白: '#F4F1EA',\n    雪: '#F7FBFF', 灰: '#8A8D93', 褐: '#8A5A3A', 棕: '#8A5A3A', 冰: '#A8E0F5', 霜: '#DCEFF7', 火: '#F26A2E', 炎: '#F2552E', 焰: '#FF7A30', 血: '#9E1020',\n    雷: '#9C8CFF', 电: '#B5A8FF', 光: '#FFF2B8', 星: '#7C7FE6', 月: '#E9E6D6', Ngày_điểm_danh: '#F7B733', 夜: '#1E2140',\n  }).sort((a, b) => b[0].length - a[0].length);\n  const LIGHT_MOD = '淡浅亮明嫩', DARK_MOD = '深暗沉浓重';\n\n  // 写法归一：去空白、去“魂环”、去结尾的“色”，别名换成正名；空、“无”“默认”“按年限”返回 null\n  const __RING_ZV = {\"彩色\":\"Thải sắc\",\"淡金\":\"Đạm kim\",\"红金\":\"Hồng kim\",\"蓝金\":\"Lam kim\",\"紫金\":\"Tử kim\",\"绿\":\"Lục\",\"玫瑰金\":\"Mai khôi kim\",\"灰\":\"Hôi\",\"冰蓝\":\"Băng lam\",\"绿金\":\"Lục kim\",\"蓝银\":\"Lam ngân\",\"金银\":\"Kim ngân\",\"冰火\":\"Băng hỏa\",\"琉璃\":\"Lưu ly\",\"极光\":\"Cực quang\",\"星空\":\"Tinh không\",\"神金\":\"Thần kim\",\"橙金\":\"Chanh kim\",\"白金\":\"Bạch kim\",\"黑金\":\"Hắc kim\",\"黑红\":\"Hắc hồng\",\"暗金\":\"Ám kim\",\"暗赤金\":\"Ám xích kim\",\"银\":\"Ngân\",\"血红\":\"Huyết hồng\",\"青\":\"Thanh\",\"碧\":\"Bích\",\"粉\":\"Phấn\",\"蓝\":\"Lam\",\"橙\":\"Chanh\",\"紫红\":\"Tử hồng\",\"幽蓝\":\"U lam\",\"雷紫\":\"Lôi tử\",\"墨\":\"Mặc\",\"白\":\"Bạch\",\"黄\":\"Hoàng\",\"紫\":\"Tử\",\"黑\":\"Hắc\",\"红\":\"Hồng\",\"金\":\"Kim\",\"特殊\":\"Đặc thù\"}; const __RING_VZ = {\"nhiều màu\":\"彩色\",\"thất sắc\":\"彩色\",\"ngũ sắc\":\"彩色\",\"cầu vồng\":\"彩色\",\"vàng nhạt\":\"淡金\",\"kim nhạt\":\"淡金\",\"đỏ kim\":\"红金\",\"kim đỏ\":\"红金\",\"xanh lam kim\":\"蓝金\",\"kim lam\":\"蓝金\",\"tím kim\":\"紫金\",\"kim tím\":\"紫金\",\"xanh lục\":\"绿\",\"xanh lá\":\"绿\",\"vàng hồng\":\"玫瑰金\",\"kim hồng\":\"玫瑰金\",\"xám\":\"灰\",\"lam băng\":\"冰蓝\",\"xanh băng\":\"冰蓝\",\"kim lục\":\"绿金\",\"lam bạc\":\"蓝银\",\"bạc lam\":\"蓝银\",\"vàng bạc\":\"金银\",\"băng hỏa\":\"冰火\",\"băng hoả\":\"冰火\",\"bầu trời sao\":\"星空\",\"cam kim\":\"橙金\",\"đen kim\":\"黑金\",\"đen đỏ\":\"黑红\",\"kim sẫm\":\"暗金\",\"vàng sẫm\":\"暗金\",\"đỏ kim sẫm\":\"暗赤金\",\"bạc\":\"银\",\"đỏ máu\":\"血红\",\"xanh ngọc\":\"青\",\"hồng phấn\":\"粉\",\"phấn hồng\":\"粉\",\"xanh lam\":\"蓝\",\"xanh dương\":\"蓝\",\"cam\":\"橙\",\"tím đỏ\":\"紫红\",\"lam u\":\"幽蓝\",\"tím lôi\":\"雷紫\",\"mực\":\"墨\",\"trắng\":\"白\",\"vàng\":\"黄\",\"tím\":\"紫\",\"đen\":\"黑\",\"đỏ\":\"红\",\"vàng kim\":\"金\",\"xanh\":\"青\",\"băng\":\"冰\",\"lửa\":\"火\",\"hoả\":\"火\",\"hỏa\":\"火\",\"máu\":\"血\",\"ngọc\":\"翠\",\"đặc biệt\":\"特殊\",\"thần kim\":\"神金\",\"nhạt\":\"淡\",\"sẫm\":\"深\",\"đậm\":\"深\",\"tối\":\"暗\",\"đạm\":\"淡\",\"thiển\":\"淡\",\"thâm\":\"深\",\"ám\":\"暗\",\"không\":\"无\",\"mặc định\":\"默认\",\"theo niên hạn\":\"按年限\",\"bình thường\":\"普通\",\"thải sắc\":\"彩色\",\"đạm kim\":\"淡金\",\"hồng kim\":\"红金\",\"lam kim\":\"蓝金\",\"tử kim\":\"紫金\",\"lục\":\"绿\",\"mai khôi kim\":\"玫瑰金\",\"hôi\":\"灰\",\"băng lam\":\"冰蓝\",\"lục kim\":\"绿金\",\"lam ngân\":\"蓝银\",\"kim ngân\":\"金银\",\"lưu ly\":\"琉璃\",\"cực quang\":\"极光\",\"tinh không\":\"星空\",\"chanh kim\":\"橙金\",\"bạch kim\":\"白金\",\"hắc kim\":\"黑金\",\"hắc hồng\":\"黑红\",\"ám kim\":\"暗金\",\"ám xích kim\":\"暗赤金\",\"ngân\":\"银\",\"huyết hồng\":\"血红\",\"thanh\":\"青\",\"bích\":\"碧\",\"phấn\":\"粉\",\"lam\":\"蓝\",\"chanh\":\"橙\",\"tử hồng\":\"紫红\",\"u lam\":\"幽蓝\",\"lôi tử\":\"雷紫\",\"mặc\":\"墨\",\"bạch\":\"白\",\"hoàng\":\"黄\",\"tử\":\"紫\",\"hắc\":\"黑\",\"hồng\":\"红\",\"kim\":\"金\",\"đặc thù\":\"特殊\"}; const __RING_NOTE = {\"龙神（五彩斑斓、流转）\":\"Long Thần (ngũ sắc, chảy vòng)\",\"银龙王（淡金带银）\":\"Ngân Long Vương (đạm kim pha ngân)\",\"修罗神\":\"Tu La Thần\",\"海神\":\"Hải Thần\",\"罗刹神\":\"La Sát Thần\",\"生命魂环\":\"hồn hoàn sinh mệnh\",\"三眼金猊\":\"Tam Nhãn Kim Nghê\",\"伊莱克斯（死灵）\":\"Y Lai Khắc Tư (tử linh)\",\"冰属性\":\"thuộc tính băng\",\"蓝银皇\":\"Lam Ngân Hoàng\",\"金银双龙\":\"Kim Ngân Song Long\",\"冰火两仪\":\"Băng Hỏa Lưỡng Nghi\",\"七宝琉璃\":\"Thất Bảo Lưu Ly\",\"神级魂环\":\"hồn hoàn thần cấp\",\"凶兽魂环\":\"hồn hoàn hung thú\"}; const __RING_PLAIN = {\"神级\":\"Thần_cấp\",\"白\":\"Bạch\",\"黄\":\"Hoàng\",\"紫\":\"Tử\",\"黑\":\"Hắc\",\"红\":\"Hồng\",\"金\":\"Kim\",\"神金\":\"Thần kim\",\"橙金\":\"Chanh kim\",\"特殊\":\"Đặc thù\"}; const __ringDerived = (c) => Object.prototype.hasOwnProperty.call(__RING_PLAIN, c); const __ringHv = (n) => { const z = Object.keys(__RING_PLAIN).find((k) => __RING_PLAIN[k] === n); return z ? __RING_ZV[z] : n; }; const __RING_ZK = Object.keys(__RING_ZV).sort((a, b) => b.length - a.length); function __ringVi(z) { if (z == null || __RING_ZV[z]) return z == null ? z : __RING_ZV[z]; const s = String(z); if (!/[一-鿿]/u.test(s)) return s; const out = []; for (let i = 0; i < s.length;) { const ch = s[i]; if ('淡浅'.includes(ch)) { out.push('đạm'); i++; continue; } if ('深沉浓'.includes(ch)) { out.push('thâm'); i++; continue; } if (ch === '暗' && !__RING_ZK.some((x) => x[0] === '暗' && s.startsWith(x, i))) { out.push('ám'); i++; continue; } const k = __RING_ZK.find((x) => s.startsWith(x, i)); if (!k) return s; out.push(__RING_ZV[k].toLowerCase()); i += k.length; } const t = out.join(' '); return t.charAt(0).toUpperCase() + t.slice(1); } function __ringVn(v) { let s = String(v).normalize('NFC').toLowerCase().split(String.fromCharCode(9)).join(' ').trim(); if (/[一-鿿]/u.test(s) || s.startsWith('#')) return String(v); s = s.replace(/^màu /u, '').replace(/ ?hồn hoàn$/u, '').replace(/^hồn hoàn ?/u, ''); const w = s.split(' ').filter(Boolean), out = []; for (let i = 0; i < w.length;) { let hit = null; for (let n = Math.min(3, w.length - i); n > 0 && !hit; n--) { const p = w.slice(i, i + n).join(' '); if (__RING_VZ[p]) hit = [__RING_VZ[p], n, p]; } if (!hit) { i += 1; continue; } if (['nhạt', 'sẫm', 'đậm', 'tối'].includes(hit[2]) && out.length) out.splice(out.length - 1, 0, hit[0]); else out.push(hit[0]); i += hit[1]; } return out.join('') || String(v); } function normalize(v) {\n    if (v == null) return null;\n    let s = __ringVn(String(v)).replace(/\\s+/gu, '');\n    if (NULLISH.test(s)) return null;\n    s = s.replace(/^魂环/u, '').replace(/魂环$/u, '');\n    const known = (x) => (NAMED[x] || BAND_NAMES.includes(x) ? x : ALIAS[x] || null);\n    if (known(s)) return known(s);\n    if (s.length > 1 && s.endsWith('色')) { const t = s.slice(0, -1); if (known(t)) return known(t); if (!/#/u.test(t)) s = t; }\n    return s || null;\n  }\n  function parse(name) {\n    const hex = String(name).match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})(?![0-9a-f])/giu);\n    if (hex) return { s: hex.slice(0, 7).map((h) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).toUpperCase()) };\n    if (/彩|虹|斑斓/u.test(name)) return { s: NAMED.彩色.s, rainbow: true };\n    const out = [];\n    let mod = 0;\n    for (let i = 0; i < name.length;) {\n      const ch = name[i];\n      if (LIGHT_MOD.includes(ch)) { mod = 1; i += 1; continue; }\n      if (DARK_MOD.includes(ch)) { mod = -1; i += 1; continue; }\n      const hit = TOKENS.find(([t]) => name.startsWith(t, i));\n      if (!hit) { i += 1; continue; }\n      out.push(mod > 0 ? lighten(hit[1], 0.38) : mod < 0 ? darken(hit[1], 0.38) : hit[1]);\n      mod = 0; i += hit[0].length;\n    }\n    if (out.length) return { s: out.slice(0, 7), gold: out.length > 1 && /金/u.test(name) ? 3 : 0 };\n    const h = hash(name) % 360;\n    return { s: [hsl(h, 62, 60), hsl(h + 38, 58, 40)] };\n  }\n\n  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);\n  // 一个魂环的完整外观\n  //   name 显示名；custom 是否来自变量里的魂环颜色；main 主色；stops 色组（≥1，按环一圈排）；second 第二色；\n  //   glow 光晕色（按年限时就是下一档的颜色）；hint 0–1，透出下一档的程度；gold 金纹道数；rainbow 彩色流转；shimmer 神光；dark/light 主色很深/很浅\n  function look(r) {\n    const ring = r || {};\n    const y = num(ring.Niên_hạn);\n    const want = normalize(ring.Màu_hồn_hoàn != null ? ring.Màu_hồn_hoàn : ring.Màu_đặc_biệt);\n    const band = y != null ? bandOf(Math.max(y, 10)) : null;\n    let o;\n    if (want && want !== band) {\n      const spec = NAMED[want] || (BAND_NAMES.includes(want) ? bandSpec(want) : parse(want));\n      const s = spec.s.slice();\n      let gold = spec.gold || 0;\n      if (gold && y != null && y >= 1e5) gold = Math.max(gold, Math.min(9, Math.floor(y / 1e5)));\n      o = { name: want, custom: true, main: s[0], stops: s, second: s[1] || s[0], glow: spec.glow || s[0], hint: 0, gold, rainbow: !!spec.rainbow, shimmer: !!spec.shimmer || !!ring.Thần_cấp };\n    } else if (!want && ring.Thần_cấp) {\n      const s = NAMED.神金.s;\n      o = { name: '神级', custom: false, main: '#F3E2A6', stops: s, second: s[1], glow: '#FFE9A8', hint: 0, gold: 0, rainbow: false, shimmer: true };\n    } else if (!want && ring.Hung_thú) {\n      const c = mix('#F0A030', '#C8781A', y ? clamp(Math.log10(y) - 5, 0, 1) : 0.5);\n      o = { name: '橙金', custom: false, main: c, stops: [c, '#E8C25A'], second: '#E8C25A', glow: c, hint: 0, gold: 0, rainbow: false, shimmer: false };\n    } else {\n      o = yearLook(y);\n      if (o.name === '红') o.gold = num(ring.Kim_văn) != null ? ring.Kim_văn : Math.floor((y || 0) / 1e5);\n    }\n    const L = luminance(o.main);\n    o.dark = L < 0.06; o.light = L > 0.7;\n    o.name = __RING_PLAIN[o.name] || __ringVi(o.name);\n    return o;\n  }\n  function bandSpec(name) {\n    const b = BANDS[BAND_NAMES.indexOf(name)];\n    return { s: [mix(b[2], b[3], 0.35)] };\n  }\n  function yearLook(y0) {\n    const y = Math.max(y0 == null ? 10 : y0, 10);\n    const i = bandIndex(y), [name, lo, light, deep] = BANDS[i];\n    const main = mix(light, deep, clamp(Math.log10(y / lo), 0, 1));\n    const o = { name, custom: false, main, stops: [main], second: main, glow: main, hint: 0, gold: 0, rainbow: false, shimmer: false };\n    if (i < BANDS.length - 1 && y0 != null) {\n      const k = Math.pow(clamp((y - lo) / (lo * 9), 0, 1), 1.6);\n      const next = BANDS[i + 1], nc = mix(next[2], next[3], 0.25);\n      if (k > 0.04) {\n        o.hint = k;\n        o.second = mix(main, nc, 0.15 + 0.7 * k);\n        o.glow = mix(main, nc, Math.min(1, 0.3 + k));\n        o.stops = [main, o.second];\n      }\n    }\n    return o;\n  }\n  // 名字的颜色（不看年限），给设置页、提示词色卡用\n  const swatch = (name) => look({ Màu_hồn_hoàn: name, Niên_hạn: null });\n\n  // CSS 片段：linear 色带、conic 一圈、border4 四边（圆形边框上四段）\n  function linear(o, deg = 135) { const s = o.stops.length > 1 ? o.stops : [o.main, o.main]; return `linear-gradient(${deg}deg,${s.join(',')})`; }\n  function conic(o) { const s = o.stops.length > 1 ? o.stops : [o.main, o.main]; return `conic-gradient(from 0deg,${[...s, s[0]].join(',')})`; }\n  function border4(o) { const s = o.stops, n = s.length; return [0, 1, 2, 3].map((i) => (n === 2 ? s[i % 2] : s[Math.floor((i * n) / 4) % n])).join(' '); }\n  // SVG 渐变的停点：[[位置 0–1, 颜色]…]，首尾同色好让环上接缝不明显\n  function svgStops(o) {\n    const s = o.stops.length > 1 ? [...o.stops, o.stops[0]] : [o.main, o.main];\n    return s.map((c, i) => [i / (s.length - 1), c]);\n  }\n  const key = (o) => 'r' + hash(o.stops.join('') + (o.rainbow ? '~' : '')).toString(36);\n  const list = () => Object.entries(NAMED).map(([n, v]) => ({ name: __ringVi(n), note: __RING_NOTE[v.note] || v.note || '', stops: v.s.slice(), gold: v.gold || 0, rainbow: !!v.rainbow }));\n  const aliases = () => Object.assign({}, ALIAS);\n\n  return { vi: __ringVi, hv: __ringHv, derived: __ringDerived, BANDS: BANDS.map((b) => b.slice()), bandOf, normalize, look, swatch, linear, conic, border4, svgStops, key, list, aliases, mix, luminance };\n}\n\n// [AUTO-GENERATED BY build.py — DO NOT EDIT MANUALLY]\n/* 气运词条摘要：由 源码/build.py 从 词条库.json 与 气运扩充.json 摘出来，勿手改。\n * 变量里只存词条的效果、代价和各种条件；状态栏和正文要显示的简介、死劫三段预警（未显 / 将至 / 临头）按词条名在这里查。 */\nconst LUCK_NOTES = {\n \"Vị diện chung linh\": {\"Giới_thiệu\":\"Thiên địa rủ lòng thương, hiểm cục tự có khí số vị diện âm thầm bảo hộ\"},\n \"Thụy thú lâm thế\": {\"Giới_thiệu\":\"Điềm lành hội tụ thân mình, tẩm bổ bách thú và dẫn động khí số tiếp dẫn\"},\n \"Chúng niệm quy tông\": {\"Giới_thiệu\":\"Hàng ức triệu hương hỏa niệm lực hồi lưu, củng cố căn cơ thần vị\"},\n \"Vạn kiếp bất ma\": {\"Giới_thiệu\":\"Gân cốt trăm phen tôi luyện không sụp đổ, chịu đựng phản phệ cực hạn mà không huỷ hoại\"},\n \"Cơ duyên thiên thành\": {\"Giới_thiệu\":\"Hiểm địa ắt gặp kỳ ngộ, đi trước một bước đoạt được bí tàng\"},\n \"Nghịch mệnh tranh phong\": {\"Giới_thiệu\":\"Chiến ý áp phục tuyệt cảnh, vượt cấp tử đấu mỗi lần đều có thể phá vỡ giới hạn\"},\n \"Hồng vận tề thiên\": {\"Giới_thiệu\":\"Tuyệt lộ thường hoá kỳ ngộ, chọn bảo thám bí luôn chiếm tiên cơ\"},\n \"Tuyệt xứ phùng sinh\": {\"Giới_thiệu\":\"Tử cục tất lưu sinh môn, mỗi khi lâm vào cảnh nguy nan đều thoát chết trong gang tấc\"},\n \"Thiên mệnh quy tâm\": {\"Giới_thiệu\":\"Từ thân mang khí tượng lãnh tụ, dễ thu phục hào kiệt và thế lực đương thế ủng hộ\"},\n \"Võ hồn thông huyền\": {\"Giới_thiệu\":\"Võ hồn ẩn sâu tiềm năng lột xác, dễ dẫn động thức tỉnh lần hai cùng cộng hưởng\"},\n \"Song hạch thiên thành\": {\"Giới_thiệu\":\"Hồn lực tự thành khí xoáy, ngưng tụ song hồn hạch phản phệ giảm mạnh\"},\n \"Hung thú chân thân\": {\"Giới_thiệu\":\"Thân chứa bá huyết hung thú viễn cổ, độ kiếp cùng hoá hình đều mang kỳ uy\"},\n \"Thần giáng vô ngại\": {\"Giới_thiệu\":\"Thấu hiểu sâu sắc trật tự hạ giới, hành tẩu phàm trần ít chịu bài xích từ vị diện\"},\n \"Thần khảo rủ lòng thương\": {\"Giới_thiệu\":\"Khí tức phù hợp tàn ý cổ thần, cực kỳ dễ dẫn động thần khảo giai đoạn cao\"},\n \"Dĩ chiến dưỡng đạo\": {\"Giới_thiệu\":\"Càng đánh càng hăng, trong trận huyết chiến kỳ phùng đối thủ nhanh chóng phá cảnh\"},\n \"Khí đạo Thần Tượng\": {\"Giới_thiệu\":\"Rèn đúc ám khí cùng hồn đạo khí điểm nhẹ liền thông, đúc thành khí dễ sinh linh tính\"},\n \"Linh đài minh kính\": {\"Giới_thiệu\":\"Thức hải trong trẻo như gương, muôn vàn ảo mị khó xâm nhập và nhìn thấu hư vọng\"},\n \"Tiên thảo thánh thể\": {\"Giới_thiệu\":\"Bách thảo thân cận, uống nuốt thiên tài địa bảo dược lực đều hoá thành nội hàm\"},\n \"Vượt hạn thừa hoàn\": {\"Giới_thiệu\":\"Kinh mạch kiên nhận phi thường, mức trần niên hạn hấp thu hồn hoàn tăng mạnh\"},\n \"Hồn cốt duyên thâm\": {\"Giới_thiệu\":\"Săn hồn thám bí dễ gặp kỳ cốt, dung hợp suôn sẻ trưởng thành nhanh hơn\"},\n \"Lĩnh vực tiên giác\": {\"Giới_thiệu\":\"Thấu suốt vận luật lĩnh vực, sớm có thể chạm tới ngưỡng cửa lĩnh vực\"},\n \"Áp_chế_huyết_mạch\": {\"Giới_thiệu\":\"Thân chứa uy áp huyết mạch thượng vị, trấn nhiếp thú võ hồn và hồn thú cùng nguồn\"},\n \"Đại khí vãn thành\": {\"Giới_thiệu\":\"Nửa chặng đầu tích luỹ dày dặn bộc phát dồn dập, bước vào cấp cao phá cảnh tựa triều dâng\"},\n \"Dĩ sát chứng đạo\": {\"Giới_thiệu\":\"Sát khí ngưng tụ không tan, máu lửa trăm trận tôi luyện sát ý băng lãnh\"},\n \"Đào hoa chiếu mệnh\": {\"Giới_thiệu\":\"Phong nghi xuất chúng trần duyên sâu nặng, dễ kết túc duyên cùng tuấn kiệt đương thế\"},\n \"Vạn thú cộng tôn\": {\"Giới_thiệu\":\"Bẩm sinh mang uy nghi vương giả chốn sơn lâm, bách thú nghe lệnh không xâm phạm lãnh địa\"},\n \"Kiếp lôi đoán cốt\": {\"Giới_thiệu\":\"Dẫn lôi đình thiên kiếp tẩy luyện gân cốt, hoá tử kiếp thành đại tạo hoá\"},\n \"Quyền bính dư vận\": {\"Giới_thiệu\":\"Quyền bính thần vị lưu vết miên man, ban phước cùng phong ấn lập ra khó tiêu tán\"},\n \"Thần trang tự dựng\": {\"Giới_thiệu\":\"Thần trang thần khí cùng thần thức tương dung, chịu tổn hại tự lành và dần sinh diệu dụng\"},\n \"Nhiên huyết phần khu\": {\"Giới_thiệu\":\"Tuyệt cảnh chủ động thiêu đốt huyết mạch đổi lấy lực lượng, bộc phát chiến lực kinh thế trong thời gian ngắn\"},\n \"Danh sư dẫn đường\": {\"Giới_thiệu\":\"Quý nhân duyên sâu, lầm đường thường gặp cao nhân ẩn thế tận tình chỉ điểm\"},\n \"Tinh thần hải khoát\": {\"Giới_thiệu\":\"Thức hải bao la hùng hậu, gánh vác hồn linh và thần thức lột xác cực nhanh\"},\n \"Cơ quan toán tận\": {\"Giới_thiệu\":\"Thành phủ mưu lược thâm trầm, giỏi bố trí ám cục mượn thế chế hành quần hùng\"},\n \"Thương hải thông thần\": {\"Giới_thiệu\":\"Giám bảo sinh tài thuận buồm xuôi gió, lấy tài lực hùng hậu đòn bẩy tài nguyên\"},\n \"Mượn thế hoá lực\": {\"Giới_thiệu\":\"Chiêu thức viên chuyển như nước, giỏi hoá giải man lực và dẫn chiêu đối phương phản phệ\"},\n \"Tiềm Ảnh vô tung\": {\"Giới_thiệu\":\"Thu liễm khí tức ẩn giấu hình tích bẩm sinh, tiềm phục do thám cùng trốn chạy đáng xưng tuyệt kỹ\"},\n \"Hoá hình ẩn tức\": {\"Giới_thiệu\":\"Hoá hình trùng tu thú khí thu liễm hết, khó bị Phong Hào Đấu La liếc mắt nhìn thấu\"},\n \"Thú vực thiên thành\": {\"Giới_thiệu\":\"Thân khế hợp địa lợi non sông nguyên bản, tác chiến sân nhà uy thế tăng mạnh\"},\n \"Thần thức đỗng vi\": {\"Giới_thiệu\":\"Thần thức ngưng tơ ẩn mật thăm dò, không dễ chọc giận cường giả đồng giai\"},\n \"Bách độc bất xâm\": {\"Giới_thiệu\":\"Kinh mạch kỳ dị, kịch độc mê yên phàm tục khó có thể tổn thương đến phế phủ\"},\n \"Trời sinh thần lực\": {\"Giới_thiệu\":\"Gân cốt trầm hùng, chưa vận hồn lực cũng có vĩ lực nứt đá sạt núi\"},\n \"Hồn kỹ tinh vi\": {\"Giới_thiệu\":\"Hồn kỹ thu phát cực chuẩn, tiết kiệm lực tăng hiệu quả lại giỏi phân tâm biến hoá\"},\n \"Rèn thể như thép\": {\"Giới_thiệu\":\"Da thịt gân cốt như huyền thiết, giỏi nhất chống đỡ đòn nặng và huyết chiến bền bỉ\"},\n \"Kỳ tài khí trận\": {\"Giới_thiệu\":\"Tinh thông cơ quan trận văn, nghiên cứu ám khí hồn đạo cùng đấu khải nửa công gấp đôi\"},\n \"Khéo ăn khéo nói\": {\"Giới_thiệu\":\"Lời lẽ sắc bén khéo léo, đàm phán ly gián và thoát thân đều nhờ tài ăn nói\"},\n \"Lâm nguy không loạn\": {\"Giới_thiệu\":\"Núi sụp trước mắt sắc mặt không đổi, trong tử cục suy nghĩ lại càng sáng suốt\"},\n \"Đan dược lương tướng\": {\"Giới_thiệu\":\"Biết cỏ hiểu tính, dùng thuốc bồi bổ đều có thể trừ tạp tăng hiệu quả\"},\n \"Tật phong lược Ảnh\": {\"Giới_thiệu\":\"Thân pháp linh hoạt mau lẹ, chiếm đoạt tiên cơ và bôn tập vạn dặm xuất chúng\"},\n \"Nội hàm thế gia\": {\"Giới_thiệu\":\"Thừa hưởng di trạch mạch ngầm cổ tộc, thông hiểu bí văn và lưu giữ tuyến ngầm xưa cũ\"},\n \"Linh mâu thấu suốt\": {\"Giới_thiệu\":\"Thị lực sáng rõ nhạy bén, giỏi nhìn quỹ đạo hồn lực và sơ hở nguỵ trang\"},\n \"Thân hoà nguyên tố\": {\"Giới_thiệu\":\"Được nguyên tố trời đất che chở sâu sắc, công thủ cùng Thuộc tính như cá gặp nước\"},\n \"Muôn sao vây trăng\": {\"Giới_thiệu\":\"Phong thái loá mắt lực thân hoà tốt, ở chốn đông người cực dễ bộc lộ tài năng\"},\n \"Mượn hoa cúng Phật\": {\"Giới_thiệu\":\"Giỏi quan sát cường địch tương tranh, giữa lúc hỗn chiến luôn có thể khéo léo ngư ông đắc lợi\"},\n \"Nghịch cảnh tôi hồn\": {\"Giới_thiệu\":\"Rơi vào tuyệt địa áp lực cao càng áp chế càng dũng mãnh, hiệu suất khổ tu trái lại hơn hẳn bình thường\"},\n \"Linh dược tầm tung\": {\"Giới_thiệu\":\"Khứu giác thính nhạy, nơi rừng rậm hẻm sâu dễ tìm hoa thơm cỏ lạ cùng suối thiêng\"},\n \"Hương hỏa nối dài\": {\"Giới_thiệu\":\"Hạ giới còn miếu tàn di dân, hương hỏa nhỏ nhoi kéo dài không dứt\"},\n \"Minh tưởng tịnh tâm\": {\"Giới_thiệu\":\"Nhập định cực nhanh, phố thị hay hoang dã đều có thể yên ổn tu tập hồn lực\"},\n \"Liếm máu đầu đao\": {\"Giới_thiệu\":\"Quen mùi hung hiểm giang hồ, khứu giác đối với sát ý ám toán vô cùng nhạy bén\"},\n \"Tính toán tỉ mỉ\": {\"Giới_thiệu\":\"Quản lý tài chính kinh doanh có ánh mắt độc đáo, mua bán huy động vốn tuyệt đối không chịu thiệt ngầm\"},\n \"Thân khoẻ như trâu\": {\"Giới_thiệu\":\"Tinh lực dồi dào sức bền dẻo dai, bôn ba đường dài huyết chiến lâu khó mệt mỏi\"},\n \"Trưởng bối ưu ái\": {\"Giới_thiệu\":\"Hiểu lễ hợp nhãn duyên, ở tông môn học viện cực dễ được tiền bối quan tâm nâng đỡ\"},\n \"Thân hoà hồn thú\": {\"Giới_thiệu\":\"Khí tức ôn hoà thuần khiết, hồn thú không bạo ngược sẽ khó chủ động thù địch\"},\n \"Tay khéo lòng tỉ mỉ\": {\"Giới_thiệu\":\"Mười ngón cực vững, rèn đúc minh khắc và sửa chữa khí vật tinh vi hiếm khi sai sót\"},\n \"Lần theo dấu vết\": {\"Giới_thiệu\":\"Phá án truy hung trực giác nhạy bén, luôn có thể tóm ra manh mối tơ nhện ẩn giấu\"},\n \"Nghĩa khí ngút trời\": {\"Giới_thiệu\":\"Trọng lời hứa giữ chữ tín, kết giao hào khách bạn chiến đấu phần lớn sẵn lòng vì nhau xả thân\"},\n \"Thông hiểu binh pháp\": {\"Giới_thiệu\":\"Giỏi quan sát địa hình chiến cục, dẫn đội đoàn chiến và bày trận thừa sức ứng phó\"},\n \"Bách bộ xuyên dương\": {\"Giới_thiệu\":\"Tay mắt phối hợp chuẩn xác kỳ lạ, hồn kỹ tầm xa và ám khí chỉ đâu đánh đó\"},\n \"Hỏa hầu lão luyện\": {\"Giới_thiệu\":\"Lâm trận giữ vững Át chủ bài, giỏi bắt kẽ hở, hiếm khi khinh suất phạm sai lầm\"},\n \"Di mạch dạ đồng\": {\"Giới_thiệu\":\"Song đồng chứa huyết vận dạ hành mờ nhạt, vào đêm tác chiến trong tối thị thính sáng rõ\"},\n \"Khí huyết dồi dào\": {\"Giới_thiệu\":\"Huyết mạch Khí huyết nóng bỏng hùng hậu, chống rét trừ tà lại lành vết thương mau chóng\"},\n \"Cứ cược là thắng\": {\"Giới_thiệu\":\"Vận may tài phụ cực tốt, rút thăm đánh bạc cược liều thường chiếm thế thượng phong\"},\n \"Phong phạm danh môn\": {\"Giới_thiệu\":\"Cử chỉ quý phái ung dung, mới vào giới quyền quý liền tự nhiên giữ trọn thể diện\"},\n \"Thú ngữ thông tâm\": {\"Giới_thiệu\":\"Phân biệt được Cảm xúc tiếng gầm của muôn thú, giao thiệp với dị tộc ít sinh hiểu lầm\"},\n \"Thần uy liễm trần\": {\"Giới_thiệu\":\"Thu hết dáng vẻ thần linh chín tầng trời, lẫn vào phố thị chẳng hề để lộ tài năng\"},\n \"Trù nghệ tuyệt đỉnh\": {\"Giới_thiệu\":\"Tay nghề bếp núc tuyệt chiêu, một bữa cơm ngon liền có thể kéo gần lòng người\"},\n \"Tửu lượng kinh người\": {\"Giới_thiệu\":\"Ngàn chén không say, trên bàn rượu dễ moi lời thật lòng từ hào khách và hộ vệ nhất\"},\n \"Bách hiểu phố thị\": {\"Giới_thiệu\":\"Lăn lộn trà lầu ngõ hẻm như cá gặp nước, phong thanh đồn đại luôn lọt tai đầu tiên\"},\n \"Nhận biết khoáng thạch\": {\"Giới_thiệu\":\"Hiểu tuổi vàng vân đá, mua sắt đãi khoáng khó lòng nhìn lầm\"},\n \"Dậy sớm Tinh thần\": {\"Giới_thiệu\":\"Rạng đông tỉnh giấc tinh thần sảng khoái, tu hành buổi sớm cực kỳ chuyên tâm\"},\n \"Khắc tinh mù đường\": {\"Giới_thiệu\":\"Cảm giác phương hướng chuẩn xác lạ thường, rừng rậm đường ngầm đi qua một lần liền không quên\"},\n \"Mặt mày hiền lành\": {\"Giới_thiệu\":\"Mày mắt ôn hoà lộ vẻ chất phác, lần đầu gặp rất dễ khiến người khác buông bỏ phòng bị\"},\n \"Mặc cả trả giá\": {\"Giới_thiệu\":\"Mồm mép dẻo quẹo khéo ép giá, đi chợ mua sắm luôn bớt được tiền lại có thêm đồ tặng kèm\"},\n \"Bút mực truyền thần\": {\"Giới_thiệu\":\"Chữ viết thanh thoát vẽ tranh ngay ngắn, thư từ thiệp mời đều rất tươm tất thể diện\"},\n \"Tai thính mắt tinh\": {\"Giới_thiệu\":\"Ngũ quan hơi nhạy bén, lời thì thầm cách vách và tiếng động khẽ trong rừng dễ dàng lọt vào tai\"},\n \"Da dày thịt béo\": {\"Giới_thiệu\":\"Từ nhỏ đã chịu đòn giỏi, luận bàn va chạm phần lớn chỉ để lại vết bầm ngoài da\"},\n \"Tài lộc nhỏ hay tới\": {\"Giới_thiệu\":\"Thường vớ được món hời vụn vặt, Ví tiền luôn không đến mức hoàn toàn Không Không\"},\n \"Thuỷ tính cực tốt\": {\"Giới_thiệu\":\"Xuống nước như cá, vượt sông lội biển nín thở lặn sâu vượt xa người thường\"},\n \"Huyết mạch ôn hoà\": {\"Giới_thiệu\":\"Khí huyết hồn lực bình hoà thông suốt, cực kỳ hiếm khi bài xích với ngoại lực\"},\n \"Băng bó nhanh gọn\": {\"Giới_thiệu\":\"Tinh thông cấp cứu ngoại thương, lúc nguy cấp có thể giữ trước một hơi thở cho thương binh\"},\n \"Mèo chó thân cận\": {\"Giới_thiệu\":\"Chim thú thú cưng tầm thường trông thấy đều mừng rỡ, thường có thể dẫn đường báo tin chuẩn xác\"},\n \"Thiên Sát Cô Tinh\": {\"Giới_thiệu\":\"Khắc người thân khắc bạn bè khắc nhân duyên, người thân cận liên tiếp gặp hoạ khôn lường\"},\n \"Thân thể hoàn phệ\": {\"Giới_thiệu\":\"Mỗi lần nạp hoàn mới ắt sinh oán niệm phản phệ, tu vi càng cao nỗi đau càng dữ dội\"},\n \"Độc mạch phản phệ\": {\"Giới_thiệu\":\"Kịch độc trào ngược vào tạng phủ, mỗi độ mưa dầm giờ Tý giờ Ngọ lại nhói tim mòn xương\"},\n \"Chúng bạn xa lánh\": {\"Giới_thiệu\":\"Bẩm sinh chuốc lấy đố kỵ dễ bị đâm sau lưng, khó có được sự tin tưởng dài lâu của Thế lực lớn\"},\n \"Vị diện ghét bỏ\": {\"Giới_thiệu\":\"Hồn lực trời đất bài xích thân thể này, khổ tu cực chậm lại còn dễ chọc giận thiên uy\"},\n \"Thú huyết dụ săn\": {\"Giới_thiệu\":\"Quanh thân lẩn khuất dị hương của hồn cốt cực phẩm, biến thành bia ngắm sống của Hồn Sư thiên hạ\"},\n \"Thần vị nứt vỡ\": {\"Giới_thiệu\":\"Thần vị ngầm chứa khe nứt vết thương cũ, hễ dùng Quyền bính là rò rỉ lực rồi phản phệ\"},\n \"Tâm ma phệ hồn\": {\"Giới_thiệu\":\"Thức hải ngấm ngầm ẩn giấu Chấp niệm tâm ma, phá cảnh huyết chiến có thể loạn thần bất cứ lúc nào\"},\n \"Xương tàn gầy guộc\": {\"Giới_thiệu\":\"Khí huyết suy hao thể phách cực giòn yếu, sợ đòn nặng và kỵ giao tranh kéo dài, công kích mạnh\"},\n \"Vận rủi quấn thân\": {\"Giới_thiệu\":\"Trăm việc nảy sinh rắc rối, việc tốt trắc trở việc hiểm nguy ắt đâm đầu trúng phóc\"},\n \"Phễu rò hồn lực\": {\"Giới_thiệu\":\"Kinh mạch không tích nổi khí, thi triển kỹ năng tiêu hao lực tăng vọt cực dễ cạn kiệt\"},\n \"Sát khí lộ ra ngoài\": {\"Giới_thiệu\":\"Giữa mày toát ra hung sát chi khí, đi tới đâu cũng dễ chuốc vạ lớn\"},\n \"Huyết mạch bài xích\": {\"Giới_thiệu\":\"Huyết mạch trong người cô ngạo bài ngoại, khó dung nạp hồn hoàn và hỗ trợ khác nguồn\"},\n \"Tình kiếp phệ tâm\": {\"Giới_thiệu\":\"Động lòng ắt rước biến cố thảm khốc, người chí ái ắt trở thành kẻ thù tử địch về lập trường hoặc trở mặt\"},\n \"Tán Tài Đồng Tử\": {\"Giới_thiệu\":\"Tiền tài không tụ trong tay, tài vật kỳ trân tới tay ắt gặp tai ương hao tổn\"},\n \"Thân tàn chết yểu\": {\"Giới_thiệu\":\"Bẩm sinh thọ nguyên cạn đứt, sinh thần hai mươi tư tuổi Khí huyết khô kiệt\",\"Cảnh_báo\":[\"Thỉnh thoảng thấy ngực nghẹn tắc, sớm mai thức dậy đầu ngón tay lạnh buốt, dường như có bệnh nặng ngấm ngầm ẩn sâu nơi tâm mạch.\",\"Sắc mặt dần lộ vẻ trắng bệch bệnh tật, vận công quá độ đôi khi ho ra vệt máu, sinh thần càng gần hàn ý càng thấu xương.\",\"Lúc tiếng chuông sinh thần hai mươi tư tuổi vang lên, hồn lực đan điền cuộn ngược cạn kiệt, tâm mạch như tơ sắp đứt, chỉ còn sót lại một hơi thở để giành giật sinh cơ.\"]},\n \"Sớm khôn sớm gãy\": {\"Giới_thiệu\":\"Mũi nhọn quá sắc bị trời ghen ghét, ba mươi tuổi chưa lên Phong Hào thì hồn hải sụp đổ\",\"Cảnh_báo\":[\"Đêm khuya minh tưởng thỉnh thoảng nghe thấy tiếng nứt vỡ nhỏ vụn trong sọ não, hôm sau tỉnh dậy thái dương đau nhói từng cơn.\",\"Vết nứt thức hải thoắt ẩn thoắt hiện, phát động hồn kỹ cao giai dễ dẫn tới một cơn chóng mặt và ù tai dữ dội.\",\"Nửa đêm sinh thần ba mươi tuổi, hồn hải rạn nứt sụp đổ như đồ gốm, hồn lực cuồng bạo sắp sửa xé toạc thức hải đoạt mạng.\"]},\n \"Túc địch đòi mạng\": {\"Giới_thiệu\":\"Số mệnh trêu chọc đại địch tuyệt thế, tròn ba năm sẽ gặp cuộc vây săn tất sát\",\"Cảnh_báo\":[\"Trong bóng tối thỉnh thoảng cảm nhận được ánh mắt lạnh lẽo rình rập, chợ đen phong thanh truyền đi tiền treo thưởng ám sát nhắm vào Nhân vật chính.\",\"Tinh nhuệ dưới trướng túc địch bắt đầu dồn dập chặn giết thăm dò, một phong thư đòi mạng vấy máu đã gửi tới trước cửa.\",\"Hạn kiếp ba năm đã điểm, túc địch đích thân lộ diện bịt kín đường lui bốn phía, tuyệt chiêu tất sát nhắm thẳng đầu thủ cấp của Nhân vật chính.\"]},\n \"Nợ máu khó đền\": {\"Giới_thiệu\":\"Mang trên lưng nợ máu xưa cấp tông môn, tròn hai năm bị tử sĩ tuyệt sát\",\"Cảnh_báo\":[\"Trên phố tình cờ gặp kẻ lạ mặt ánh mắt oán độc bám đuôi, lời đồn về vụ án mạng năm xưa bắt đầu lan truyền ngoài ngõ phố.\",\"Liền tù tì hai đợt tử sĩ tự bạo chặn giết, liên minh huyết thù đã Khoá được thành trì Nhân vật chính thường dừng chân.\",\"Hạn kiếp hai năm đã tới, mấy tên tử sĩ ẩn mình giữa đám đông đột ngột kích nổ tuyệt trận tất sát, sát khí ngút trời rực lửa bao vây bốn phía.\"]},\n \"Võ hồn sụp vỡ\": {\"Giới_thiệu\":\"Bản nguyên võ hồn ngấm ngầm chứa vết nứt chí mạng, đột phá cửa ải lớn có thể phản phệ nổ xác bất cứ lúc nào\",\"Cảnh_báo\":[\"Khi giải phóng võ hồn hư ảnh thỉnh thoảng run rẩy nhẹ, đầu ra hồn lực lúc mạnh lúc yếu dường như ẩn chứa tắc nghẽn.\",\"Bề mặt võ hồn nổi lên những vết rạn li ti, lúc áp sát bình cảnh ải lớn kinh mạch bỏng rát tựa như dao cắt.\",\"Hơi thở cuối cùng khi xung kích ải lớn, võ hồn chấn động ầm ầm cuộn ngược toàn bộ hồn lực, nhục thân sắp sửa nổ tung tan rã.\"]},\n \"Thiên kiếp tăng gấp bội\": {\"Giới_thiệu\":\"Hạn lớn của hồn thú đến sớm mà lôi kiếp còn tăng gấp bội, độ kiếp bình thường ắt hoá tro tàn\",\"Cảnh_báo\":[\"Trời quang vô cớ vang lên tiếng sấm rền ngột ngạt, Niên hạn tu vi trong cơ thể thỉnh thoảng sinh ra xao động khó hiểu cùng uy áp nghẹt thở.\",\"Lãnh địa nương náu suốt ngày mây đen đè đỉnh, sấm tím lượn quanh, hồn thú xung quanh hoảng sợ tháo chạy không dám tới gần.\",\"Mây kiếp chín tầng trời ầm ầm khép lại, lôi kiếp tử kim diệt thế xé toạc Màn trời đánh thẳng vào thiên linh, chỉ chừa lại một tia sinh lộ độ kiếp.\"]},\n \"Thần vẫn thiên phạt\": {\"Giới_thiệu\":\"Chạm húy kỵ Thần giới hoặc bị vị diện cưỡng ép bài xích, trong vòng một năm rưỡi sẽ giáng diệt thần phạt\",\"Cảnh_báo\":[\"Thần vị sâu thẳm hiện lên một tia vết rạn tối đen, thỉnh thoảng có sát ý băng lãnh Từ nơi cực cao của hư không quét qua.\",\"Thần lực lưu chuyển nhiều lần bị xiềng xích vô hình lôi kéo, thương khung ẩn hiện dị tượng tài quyết Khoá chặt chân thân.\",\"Kỳ hạn kiếp số năm trăm bốn mươi ngày đã điểm, hư không nứt toang giáng xuống diệt thần huyết lôi, Thần vị chấn động dữ dội sắp sửa sụp đổ hoàn toàn.\"]},\n \"Tà niệm đoạt xá\": {\"Giới_thiệu\":\"Thức hải tiềm phục tàn hồn viễn cổ hung tàn, tròn một năm sẽ cưỡng đoạt nhục thân\",\"Cảnh_báo\":[\"Trong mộng thường xuyên xuất hiện mảnh vụn ký ức xa lạ đẫm máu, tỉnh dậy thỉnh thoảng thấy tay chân chốc lát không nghe theo sai bảo của mình.\",\"Bên tai lời thì thầm âm lãnh ngày đêm không dứt, khi trọng thương mệt mỏi nơi đáy mắt lại chợt loé lên hung quang quỷ dị.\",\"Kỳ hạn một năm kiếp số sắp điểm, tàn hồn phá vỡ bức tường thức hải hoá thành sương đen thôn thiên, ý thức bản ngã sắp sửa bị xoá sổ hoàn toàn.\"]},\n \"Tuyệt mệnh tử khế\": {\"Giới_thiệu\":\"Thân vướng huyết khế vi phạm cấm kỵ thời cổ, trốn tránh hoặc bội ước tức thì thiêu hồn xoá sổ\",\"Cảnh_báo\":[\"Khế văn đỏ thẫm trước ngực khi ẩn khi nóng rực, tựa như có một ánh nhìn băng lãnh ngày đêm dõi chặt từng lời nói cử chỉ.\",\"Khế văn lan đến bên cổ bắt đầu âm thầm rút cạn sinh cơ, cảnh báo thử luyện khắc nghiệt cùng Kỳ hạn cuối cùng đã cận kề trước mắt.\",\"Huyết quang tử khế ngút trời phát nổ, xích máu xuyên thủng kinh mạch siết nghẹt sinh cơ, chỉ có liều mạng phá khế hoặc phó ước mới mong sống sót.\"]},\n \"Chúng nộ công địch\": {\"Giới_thiệu\":\"Nhân quả chuốc hoạ cả cõi đều là địch, đại thế giao thoa bị chính tà hợp vây tất sát\",\"Cảnh_báo\":[\"Dân gian dần rộ lên lời đồn độc ác bôi nhọ Nhân vật chính, Thế lực vốn trung lập có Thái độ lạnh tanh ngấm ngầm sát ý.\",\"Lệnh truy nã cùng tiền thưởng kếch xù từ nhiều phe dán khắp các đại thành, tai mắt bốn phía đã bắt đầu phong toả đường ra khỏi thành.\",\"Đêm phong vân đột biến, mấy vị cường địch Phong Hào chính tà đồng loạt kéo đến hợp vây, tuyệt sát đại trận bay lên không đoạn tuyệt mọi đường lui.\"]},\n \"Tiên Thiên Đạo Thai\": {\"Giới_thiệu\":\"Trăm mạch tự thông khế hợp chí lý trời đất, vạn pháp chạm vào là dung hội\"},\n \"Tử Khí Đông Lai\": {\"Giới_thiệu\":\"Hồng mông tử khí vấn vương mệnh cung, gặp dữ hoá lành lại được đại thế quy tâm\"},\n \"Thái Sơ Long Tuỷ\": {\"Giới_thiệu\":\"Trong tuỷ xương ẩn giấu một luồng thần vận Thái Cổ Tổ Long, khí huyết trấn áp vạn linh\"},\n \"Vạn Cổ Thú Tổ\": {\"Giới_thiệu\":\"Gánh vác khí số phục hưng của hồn thú nhất tộc, vạn thú cùng phụng thờ như thần minh\"},\n \"Sáng Thế Dư Trạch\": {\"Giới_thiệu\":\"Thần hồn vương vấn ánh sáng le lói của sáng thế bản nguyên, thần lực sinh sôi không dứt\"},\n \"Chư Giới Đạo Tiêu\": {\"Giới_thiệu\":\"Thần thức soi tỏ toạ độ tinh hải, du hành liên vị diện mọi việc hanh thông\"},\n \"Nhất Kiếm Phá Vạn Pháp\": {\"Giới_thiệu\":\"Mũi nhọn thuần khiết vô song, dùng nhuệ khí tuyệt đối chém vỡ quy tắc phức tạp\"},\n \"Luân Hồi Túc Tuệ\": {\"Giới_thiệu\":\"Linh hồn ẩn chứa nội hàm rèn giũa qua trăm kiếp, ngộ đạo phá cục siêu phàm nhập thánh\"},\n \"Nhân Quả Bất Nhiễm\": {\"Giới_thiệu\":\"Mệnh số siêu thoát ngoài cõi hồng trần, suy diễn nguyền rủa hay tru liên thảy đều hoá không\"},\n \"Hỗn Độn Thần Ma Khu\": {\"Giới_thiệu\":\"Nhục thân dung nạp năng lượng dị chủng cuồng bạo, hô hấp trăm khí đều hoá thành của mình\"},\n \"Sinh Sinh Tạo Hoá Thể\": {\"Giới_thiệu\":\"Trong cơ thể ngầm dâng trào suối nguồn sinh mệnh vô tận, gãy xương trọng thương trong nháy mắt hồi xuân\"},\n \"Âm Dương Tạo Hoá Mạch\": {\"Giới_thiệu\":\"Huyết mạch tự thành vòng tuần hoàn âm dương nhị khí, cực hàn rực lửa cùng nâng đỡ nhau hoàn hảo\"},\n \"Thần Đình Chấp Luật\": {\"Giới_thiệu\":\"Lời nói ra ngầm hợp thiên hiến uy nghiêm, tài quyết tà tuý cùng phản nghịch thế như chẻ tre\"},\n \"Chư Thiên Kỳ Duyên Khách\": {\"Giới_thiệu\":\"Mệnh cách ngẫu nhiên thông với khí số ngoại vực, dễ đạt kỳ trân xuyên giới cùng dị pháp chỉ điểm\"},\n \"Vô Cấu Lưu Ly Tâm\": {\"Giới_thiệu\":\"Đạo tâm sáng tỏ không vướng bụi trần, muôn vàn tâm ma tà tuý chạm vào tự thiêu rụi\"},\n \"Đế Hoàng Tường Vân\": {\"Giới_thiệu\":\"Khí huyết đan xen tường vân vận mệnh, hướng cát tránh hung đồng thời huyết mạch phản tổ không ngừng\"},\n \"Tinh Hải Bá Chủ Mệnh\": {\"Giới_thiệu\":\"Khí phách nuốt trọn tinh hà vạn dặm, thống lĩnh chiến hạm chinh phạt cùng mở rộng cương thổ mọi việc hanh thông\"},\n \"Thái Hư Cổ Thần Thể\": {\"Giới_thiệu\":\"Thể phách khế hợp bản nguyên hư không vũ trụ, vượt qua tuyệt vực nhục thân bất hủ\"},\n \"Kiếm Tâm Thông Minh\": {\"Giới_thiệu\":\"Tâm ý trong trẻo như thanh phong trăm lần tôi luyện, cảm ngộ binh đao công phạt tiến triển nghìn dặm\"},\n \"Cửu Chuyển Huyền Công Thể\": {\"Giới_thiệu\":\"Mỗi một lần phá cảnh tựa như đúc lại gân cốt, thể phách khí huyết bùng nổ từng tầng\"},\n \"Đan Đạo Tông Sư\": {\"Giới_thiệu\":\"Thấu hiểu huyền cơ dược lý hoả hầu, luyện đan chế dược phẩm chất đứng đầu đương thời\"},\n \"Trận Toả Càn Khôn\": {\"Giới_thiệu\":\"Ngực chứa cơ mưu kỳ môn trận đạo, phá cấm nhốt địch đều trong lúc cười nói\"},\n \"Cổ Thú Phản Tổ\": {\"Giới_thiệu\":\"Thân thể ẩn giấu di mạch thần thú viễn cổ mỏng manh, tu vi càng sâu chân huyết thức tỉnh càng nhiều\"},\n \"Sơn Hải Cộng Chủ\": {\"Giới_thiệu\":\"Hội tụ khí độ bá chủ núi rừng cùng biển cả, trăm tộc thuỷ lục đều nguyện quy tâm\"},\n \"Bản Sinh Linh Bảo\": {\"Giới_thiệu\":\"Khi sinh ra hoặc đắc đạo có phôi thai kỳ vật bẩm sinh đi kèm, cùng chủ đồng tu cùng trưởng thành\"},\n \"Thần Hoả Đúc Hồn\": {\"Giới_thiệu\":\"Thần hồn trải qua thần hoả thuần khiết nghìn lần tôi luyện, ngưng luyện kiên cường vượt xa cùng giai\"},\n \"Thần Giới Tinh Xu\": {\"Giới_thiệu\":\"Mệnh số ngầm hô ứng với Thần giới trung khu, giỏi nhất bao quát đại cục điều phối nguyên lực\"},\n \"Xuyên Giới Thần Du\": {\"Giới_thiệu\":\"Giỏi mượn khe hở hư không phóng xuất thần niệm, thấu suốt vạn giới biến ảo khôn lường\"},\n \"Lôi Hoả Kim Thân\": {\"Giới_thiệu\":\"Gân cốt thân hoà với lôi hoả cuồng bạo, oanh kích càng tàn khốc càng có thể tôi luyện chân thân\"},\n \"Thiên Cơ Nhất Tuyến\": {\"Giới_thiệu\":\"Giữa màn sương nguy cục luôn loé lên linh quang, chỉ thẳng sinh lộ phá cục duy nhất\"},\n \"Đấu Khải Thiên Thành\": {\"Giới_thiệu\":\"Khí cơ huyết mạch hoà quyện tự nhiên với hợp kim có linh, ôn dưỡng đấu khải thần tốc\"},\n \"Hồn Linh Cộng Chủ\": {\"Giới_thiệu\":\"Thức hải ôn hậu tràn đầy sức cảm hoá, hồn thú cao giai cam tâm hoá linh sinh tử đi theo\"},\n \"Thôn Thiên Phệ Nguyên\": {\"Giới_thiệu\":\"Huyết mạch ngầm ẩn tính chất cá voi nuốt trọn của quy khư, có thể chuyển hoá năng lượng tán dật của địch bổ sung cho mình\"},\n \"Hạo Nhiên Chính Khí\": {\"Giới_thiệu\":\"Lòng nuôi dưỡng chí cương hạo nhiên chi khí của trời đất, xua đuổi tà ma vạn quỷ không thể xâm phạm\"},\n \"Thái Âm Băng Phách\": {\"Giới_thiệu\":\"Huyết mạch chảy xuôi bản nguyên thanh lãnh của Thái Âm, khả năng khống chế băng hàn chạm ngưỡng cực hạn\"},\n \"Đại Nhật Kim Ô Mạch\": {\"Giới_thiệu\":\"Trong cơ thể cuộn trào chân hoả Đại Nhật rực rỡ, thiêu tà phá chướng bá liệt vô song\"},\n \"Quốc Sĩ Vô Song\": {\"Giới_thiệu\":\"Tài lược khí độ khuất phục triều đường, rất dễ nhận được sự dốc lực nâng đỡ của một quốc gia hoặc liên bang\"},\n \"Hư Không Hành Giả\": {\"Giới_thiệu\":\"Thể phách thân hoà với gợn sóng không gian, né tránh dịch chuyển tức thời và phá không tiềm hành bẩm sinh\"},\n \"Huyết Hải Bất Khô\": {\"Giới_thiệu\":\"Tạng phủ tạo máu sinh cơ dồi dào như biển, huyết chiến trường kỳ càng đánh càng hăng\"},\n \"Tinh Hạm Thống Soái\": {\"Giới_thiệu\":\"Bộ não chiến tranh vũ trụ lập thể bẩm sinh, điều khiển chiến hạm chỉ huy quần thể nhìn thấu góc chết toàn cục\"},\n \"Âm luật nhập thánh\": {\"Giới_thiệu\":\"Cầm tiêu ca vịnh đều chở thần vận, vừa có thể xoa dịu đạo tâm vừa có thể làm loạn thần hồn quân địch\"},\n \"Vạn pháp quy tông nhãn\": {\"Giới_thiệu\":\"Song đồng nhìn thẳng bản chất lưu chuyển năng lượng, phá giải chiêu thức nhanh hơn một bước\"},\n \"Khí thôn vạn dặm\": {\"Giới_thiệu\":\"Bá khí vương giả tự nhiên mà thành, đối quyết trực diện trước hết đoạt mất ba phần can đảm quân địch\"},\n \"Phúc địa động thiên chủ\": {\"Giới_thiệu\":\"Mệnh số dễ nắm giữ một phương bảo địa bí cảnh, sở hữu tư lương tu hành cuồn cuộn không dứt\"},\n \"Pháp ngôn thiên hiến\": {\"Giới_thiệu\":\"Thần niệm nhả chữ ngầm dẫn luật lệnh trời đất, một lời thốt ra quy tắc theo cùng\"},\n \"Bất khuất chiến hồn\": {\"Giới_thiệu\":\"Vết thương càng nặng ý chí chiến đấu càng sục sôi, tuyệt không quỳ phục trước bất kỳ cường quyền uy áp nào\"},\n \"Thiên đoán lôi cảm\": {\"Giới_thiệu\":\"Hạ búa ăn khớp sâu sắc với mạch đập kim loại, câu thông quy tắc nguyên tố hiệu quả gấp đôi\"},\n \"Thâm hải bá huyết\": {\"Giới_thiệu\":\"Chảy xuôi huyết thống bá chủ đỉnh cấp của đại dương xa, hàn hải thâm uyên đều là sân nhà\"},\n \"Tịnh uyên thánh mang\": {\"Giới_thiệu\":\"Khí huyết hồn lực tự mang ánh sáng thanh lọc uế tạp, chuyên khắc chế ma vật cắn nuốt dị giới\"},\n \"Ngự kiếm thừa phong\": {\"Giới_thiệu\":\"Nắm trọn sự kỳ diệu của ngự khí tu chân Thục Sơn, phi kiếm ngàn dặm lấy mạng kẻ địch\"},\n \"Song giáp kỳ tài\": {\"Giới_thiệu\":\"Tinh thông liên kết đấu khải và cơ giáp hạng nặng, điều khiển song giáp lưu xuất thần nhập hóa\"},\n \"Ám Khí Bách Giải\": {\"Giới_thiệu\":\"Thủ pháp ám khí cùng tháo lắp then máy đạt mức hoả hầu tinh thuần, tập kích quỷ quyệt khó lòng phòng bị\"},\n \"Cổ thụ thân quyến\": {\"Giới_thiệu\":\"Khí tức rất được thần mộc cổ thụ yêu thích, tắm mình trong ân ban dồi dào của bản nguyên sinh mệnh\"},\n \"Long uy lẫm nhiên\": {\"Giới_thiệu\":\"Huyết mạch toát ra uy nghiêm chân long thuần khiết, chiếm trọn tiên cơ trong bí cảnh Long tộc và đại bỉ\"},\n \"Thần quan tuần thiên\": {\"Giới_thiệu\":\"Khắc cốt tuân thủ thiên điều tuần thú tinh vực, truy nã bạn thần và chỉnh đốn vị diện lão luyện quả quyết\"},\n \"Thần trù bách vị\": {\"Giới_thiệu\":\"Dùng nấu nướng nhập đạo hoà thất tình vào dao lửa, một bàn mỹ vị có thể làm rung chuyển chư thần Phong Hào\"},\n \"Tử Cực Thần Đồng\": {\"Giới_thiệu\":\"Đôi mắt sớm chiều hấp thụ tử khí ngưng luyện thần quang, nhìn thấu mê vọng kiêm tu đồng thuật tuyệt sát\"},\n \"Huyền Ngọc Bách Độc Thủ\": {\"Giới_thiệu\":\"Đôi bàn tay ôn nhuận như huyền ngọc kiên cố không thể phá vỡ, cách tuyệt độc tính kịch liệt cùng hàn nhiệt xâm lấn\"},\n \"Đổ thạch thiên nhãn\": {\"Giới_thiệu\":\"Thần thức chạm vào đá liền cảm nhận được bảo quang ẩn chứa bên trong, cắt đá thô hộp mù chắc thắng mười phần\"},\n \"Thái Thản cự lực mạch\": {\"Giới_thiệu\":\"Thừa kế huyết vận Thái Thản thần viên của đại địa, chưởng khống trọng lực và đấm nát non cao\"},\n \"Phượng Hoàng niết bàn huyết\": {\"Giới_thiệu\":\"Huyết mạch ẩn sâu linh tính dục hoả trùng sinh, trọng thương tuyệt cảnh ngược lại dẫn động chân hoả lột xác\"},\n \"U Minh Quỷ Ảnh Bộ\": {\"Giới_thiệu\":\"Xương mắt cá chân cực nhẹ, thân hình phiêu hốt như Quỷ Mị, cận chiến luồn lách khó tìm thấy chân thân\"},\n \"Tinh tướng chiêm bặc sư\": {\"Giới_thiệu\":\"Ngửa quan tinh tượng cúi xét khí cơ, khéo dẫn sức mạnh ánh sao hỗ trợ khống chế thế trận\"},\n \"Hồn đạo pháo thần\": {\"Giới_thiệu\":\"Tinh thông trận liệt hoả pháo hồn đạo hạng nặng, hoả lực trút xuống chuẩn xác mà cuồng bạo\"},\n \"Hoàng tộc quý tộc\": {\"Giới_thiệu\":\"Sinh ra mang khí phách long hổ của đế vương tướng tướng, thống ngự bề tôi và liên hôn kết minh cực kỳ thuận lợi\"},\n \"Bách chiến túc tướng\": {\"Giới_thiệu\":\"Rèn giũa số mệnh thống soái thiết huyết từ núi thây biển máu, trị quân thủ thành vững như Thái Sơn\"},\n \"Thú thần ban ấn\": {\"Giới_thiệu\":\"Mang ấn ký thiện ý của hung thú đỉnh cấp, ra vào thú vực được các đại lão che chở\"},\n \"Phù lục kỳ môn\": {\"Giới_thiệu\":\"Thông hiểu thuật phong tồn năng lượng vào ngọc phù giấy linh, đối địch sở hữu át chủ bài nhiều vô kể\"},\n \"Băng cơ ngọc cốt\": {\"Giới_thiệu\":\"Cơ cốt óng ánh không tì vết chẳng lưu sẹo, giữ mãi nét xuân, kháng độc và kinh mạch hanh thông\"},\n \"Cuồng chiến huyết nộ\": {\"Giới_thiệu\":\"Máu chiến vừa sôi cơn đau tan biến, tốc độ tấn công cùng uy lực xé rách tăng vọt theo khí huyết\"},\n \"Thúc đẩy linh thực\": {\"Giới_thiệu\":\"Đầu ngón tay tràn đầy sinh cơ ấm áp, bồi dưỡng linh thảo tiên thực tăng niên hạn cực nhanh\"},\n \"Hải hồn thân quyến\": {\"Giới_thiệu\":\"Nhận được sự che chở sâu đậm từ vận số của Hải Dương, vượt biển đường dài sóng yên biển lặng kỳ ngộ phát sinh liên tục\"},\n \"Thần niệm phân thân\": {\"Giới_thiệu\":\"Thức hải tinh thông thuật nhất niệm phân đôi, hành sự hai đầu thám hiểm vô cùng vững chắc\"},\n \"Cổ mộ tầm u\": {\"Giới_thiệu\":\"Chuyên thông thấu mánh khóe phế tích bí quật thượng cổ, né tránh cấm chế tuyệt sát toàn thắng trở về\"},\n \"Trùng đồng phá chướng\": {\"Giới_thiệu\":\"Bẩm sinh dị tượng song đồng xếp lớp, tự mang uy hiếp tinh thần và tầm nhìn chuyển động chậm\"},\n \"Long kỵ hợp khế\": {\"Giới_thiệu\":\"Tâm linh tương thông với cự long hoặc toạ kỵ đỉnh cấp, hợp thể xung phong uy trấn tinh hải\"},\n \"Tinh thần đoán cốt\": {\"Giới_thiệu\":\"Xương cốt ngầm khớp với nhịp điệu chu thiên tinh đẩu, tiếp dẫn ánh sao tôi luyện thân thể cứng cỏi phi thường\"},\n \"Thất tình nhập đạo\": {\"Giới_thiệu\":\"Hỉ nộ ái ố sợ hãi đều hoá thành mũi nhọn tinh thần, khéo dẫn dụ đối thủ mất kiểm soát cảm xúc dẫn đến phá phòng\"},\n \"Hoá hủ vi kỳ\": {\"Giới_thiệu\":\"Giỏi ngộ ra diệu dụng từ tàn thiên phế khí, đồ cũ ít người biết rơi vào tay liền toả sáng rực rỡ\"},\n \"Hung uy chấn sát\": {\"Giới_thiệu\":\"Đôi mắt ẩn chứa lệ sát của hung thú thái cổ, một tiếng gầm thét chấn tan can đảm kẻ địch săn hồn\"},\n \"Tín ngưỡng kim thân\": {\"Giới_thiệu\":\"Thể phách có thể tụ nguyện lực vạn dân kính ngưỡng, hoá thành khiên hộ thân kim quang chống đỡ trọng thương\"},\n \"Thiếu chủ Ẩn Tông\": {\"Giới_thiệu\":\"Thừa hưởng y bát khí số của mật tông ẩn thế, tuyệt học hộ đạo át chủ bài thâm hậu\"},\n \"Lôi đình cực tốc\": {\"Giới_thiệu\":\"Phản xạ thần kinh nhanh như sấm giật chớp giật, tập kích tiên thủ không ai sánh bằng\"},\n \"Nguyên Tố Bác Ly\": {\"Giới_thiệu\":\"Trời sinh nắm giữ nhịp điệu bài xích nguyên tố, giỏi làm tan rã sự ngưng tụ thuộc tính của đối phương\"},\n \"Cơ giáp thông linh\": {\"Giới_thiệu\":\"Điều khiển cơ giáp hồn đạo như sai bảo cánh tay, thao tác vi mô quá tải thuần thục như ý\"},\n \"Tịch cốc thanh tu\": {\"Giới_thiệu\":\"Húp gió uống sương liền có thể duy trì sinh cơ, tuyệt cảnh bế quan không lo đứt lương\"},\n \"Quan khí biện nhân\": {\"Giới_thiệu\":\"Thiện nghệ quan sát khí huyết thiện ác hư thực của sinh linh, nguỵ trang tà tu một mắt nhìn thấu\"},\n \"Liễm hồn giả tử\": {\"Giới_thiệu\":\"Thời khắc nguy cấp có thể khoá chặt sinh cơ tâm mạch, giấu diếm cường địch mượn xác thoát hiểm\"},\n \"Hàn thử bất xâm\": {\"Giới_thiệu\":\"Thân nhiệt ổn định khí huyết tự điều, giá rét khắc nghiệt hay núi lửa đều như dạo bước ngoại ô mùa xuân\"},\n \"Nghĩ thái thân hoà\": {\"Giới_thiệu\":\"Cực kỳ giỏi mượn tu luyện tràng nghĩ thái để lĩnh ngộ, hiệu suất tiến tu học viện ngạo thị đồng trang lứa\"},\n \"Tinh tế lãnh hàng\": {\"Giới_thiệu\":\"Tinh thông không gian nhảy vọt cùng luồng loạn lưu hải trình, viễn hành tinh hải vững vàng né tránh vẫn thạch xoáy ngầm\"},\n \"Thú triều thống ngự\": {\"Giới_thiệu\":\"Tiếng gầm hiệu lệnh cực kỳ có uy lực điều động uy hiếp, xua đuổi bầy thú tiến thoái trật tự\"},\n \"Thoái lân hoán vũ\": {\"Giới_thiệu\":\"Cứ cách vài năm lại rụng giáp cũ mọc vảy mới, trừ bỏ bệnh căn nội thương tăng thêm phòng ngự\"},\n \"Thần vực viên đinh\": {\"Giới_thiệu\":\"Chăm sóc tiên thực linh tuyền Thần vực ngăn nắp rõ ràng, động phủ nhà mình nguyên lực nồng đậm\"},\n \"Thần niệm chức võng\": {\"Giới_thiệu\":\"Thần thức dệt đan tỉ mỉ tựa thiên la, phòng bị xâm nhập cùng truyền âm cách không cực tốt\"},\n \"Lôi âm sất trá\": {\"Giới_thiệu\":\"Trung khí hùng hậu tiếng tựa sấm rền, mở miệng thét lớn có thể làm vỡ ảo thuật và khiếp vía kẻ địch\"},\n \"Kiếm hoàn ám tàng\": {\"Giới_thiệu\":\"Đan điền ôn dưỡng một viên kiếm hoàn kỳ kim cô đọng, thời khắc mấu chốt bộc phát xuyên tim\"},\n \"Chuyên gia đấu giá ngầm\": {\"Giới_thiệu\":\"Tường tận quy củ các sàn đấu giá chợ đen, nặc danh đấu giá bảo vật cùng tẩu tán tang vật kín kẽ không kẽ hở\"},\n \"Long huyết phí mạch\": {\"Giới_thiệu\":\"Trong cơ thể chảy một sợi tinh huyết á long xao động, bộc phát xung phong thế như chẻ tre\"},\n \"Thanh phong vũ cốt\": {\"Giới_thiệu\":\"Xương cốt rỗng ruột nhẹ dẻo tựa thần cầm, ngự phong lượn lờ cùng đổi hướng trên cao cực kỳ linh hoạt\"},\n \"Bách thảo y tâm\": {\"Giới_thiệu\":\"Lòng nhân tinh thâm thông hiểu y lý kinh lạc, điều dưỡng nội thương võ hồn diệu thủ hồi xuân\"},\n \"Thiết bích thủ ngự\": {\"Giới_thiệu\":\"Thủ thế trầm ổn giọt nước khó lọt, khi bảo bọc đồng bạn tiềm năng phòng ngự tăng gấp bội\"},\n \"Phúc trạch đồng bào\": {\"Giới_thiệu\":\"Tự mang khí trường cát tường vượng đội, tổ đội rèn luyện cùng người khác thương vong ít thu hoạch nhiều\"},\n \"Tông môn trụ thạch\": {\"Giới_thiệu\":\"Cột trụ vững chắc trời sinh của tông môn, xử lý tông vụ cùng truyền công dạy trò ngăn nắp ngay ngắn\"},\n \"Phá cấm linh chỉ\": {\"Giới_thiệu\":\"Xúc cảm đầu ngón tay nhạy bén tuyệt luân, mở khoá phá trận tháo dỡ cơ quan búng tay là xong\"},\n \"Huyết khế cộng sinh\": {\"Giới_thiệu\":\"Cực kỳ giỏi ký kết huyết khế bình đẳng cộng sinh, người và thú làm bạn hoạn nạn có nhau bổ trợ tu vi\"},\n \"Thân hoà âm ảnh\": {\"Giới_thiệu\":\"Huyết mạch thân cận góc tối u ám, bên trong bóng ảnh chữa thương ẩn nấp đều nhận gia tăng\"},\n \"Lôi đình thối mạch\": {\"Giới_thiệu\":\"Thành trong kinh mạch phủ tia điện yếu ớt, hồn lực cuồn cuộn mãnh liệt lại kháng tê liệt\"},\n \"Cổ quyển thông dịch\": {\"Giới_thiệu\":\"Bác cổ thông kim giỏi nhận diện mật văn trên bia tàn, bí ẩn ít người biết đọc qua là hiểu\"},\n \"Quân đoàn vinh diệu\": {\"Giới_thiệu\":\"Khí số quân ngũ hanh thông, dấn thân vào quân đội biên cương chiến hạm cực dễ lập công nhận huân chương\"},\n \"Thực thiết kỳ vị\": {\"Giới_thiệu\":\"Túi dạ dày có thể nung chảy kim loại quặng hiếm, hoá tinh hoa kim thạch thành mũi nhọn của vảy vuốt\"},\n \"Hải uyên tiềm hành\": {\"Giới_thiệu\":\"Thích ứng áp suất nước u tối nơi biển sâu, dưới nước thu liễm hơi thở săn giết không tiếng không vết\"},\n \"Thanh tâm quả dục\": {\"Giới_thiệu\":\"Không động lòng trước tiền tài sắc đẹp hư danh, mị hoặc dụ dỗ cùng cạm bẫy tham niệm đều vô hiệu\"},\n \"Tuyệt lộ kỳ binh\": {\"Giới_thiệu\":\"Tư duy vượt ra ngoài khuôn mẫu thông thường, nghịch cảnh luôn tung ra kỳ chiêu thần quỷ khó lường\"},\n \"Đấu thiên liệp thủ\": {\"Giới_thiệu\":\"Khứu giác làm nhiệm vụ ngoại cần chuẩn xác, tiễu trừ mục tiêu nguy cơ cao luôn nhận được chiến lợi phẩm phong phú\"},\n \"Phong linh thân quyến\": {\"Giới_thiệu\":\"Quanh thân thường quấn quýt gió nhẹ thanh linh, nghe gió đoán vị trí đồng thời thuật bắn tên cùng thân pháp đều tăng\"},\n \"Cổ khí cộng minh\": {\"Giới_thiệu\":\"Dễ dàng khiến cổ khí phủ bụi nhận chủ, kích phát dư uy của khí hồn do tiền nhân lưu lại\"},\n \"Hồng nhan tri kỷ\": {\"Giới_thiệu\":\"Đãi người chân thành ôn hoà, dễ được tài nữ giai nhân hoặc tuấn kiệt dốc lòng giúp đỡ\"},\n \"Bách mạch cụ thông\": {\"Giới_thiệu\":\"Kỳ kinh bát mạch trời sinh rộng rãi thông suốt, tu tập nội công như Huyền Thiên Công cực nhanh\"},\n \"Tuần liệp thần vệ\": {\"Giới_thiệu\":\"Dày dạn diễn tập chiến trận Thần giới, kết trận công thủ cùng truy tung bắt giữ vững vàng lão luyện\"},\n \"Đại địa mạch động\": {\"Giới_thiệu\":\"Hai chân đạp đất liền nối khí thế dày nặng của núi non, hạ bàn vững chắc lại mượn đất hồi khí\"},\n \"Ảo vụ mê tung\": {\"Giới_thiệu\":\"Khéo mượn mây mù hơi nước bố trí chướng ngại, khốn địch hay rút lui đều có kỳ hiệu\"},\n \"Tay nghề thiên đoán\": {\"Giới_thiệu\":\"Cảm giác búa vững vàng chắc chắn, bách đoán thiên đoán tinh luyện kim loại hiếm hiếm khi thất thủ\"},\n \"Tiên phong quân trận\": {\"Giới_thiệu\":\"Xung phong sa trường dũng hãn quả cảm, dẫn tiểu đội phá trận cực kỳ dễ chấn hưng sĩ khí\"},\n \"Cao thủ Tinh Võng\": {\"Giới_thiệu\":\"Ý thức đối chiến trên chiến võng ảo hạng nhất, mài giũa kinh nghiệm thực chiến không thương tổn cực nhanh\"},\n \"Ngủ đông dưỡng nguyên\": {\"Giới_thiệu\":\"Giỏi mượn giấc ngủ sâu thu liễm tiêu hao, chữa lành trọng thương và tích luỹ niên hạn vững chắc\"},\n \"Tay săn cừ khôi\": {\"Giới_thiệu\":\"Thấu hiểu đạo truy tung mai phục nơi hoang dã, nấp ở cuối hướng gió một đòn ắt trúng\"},\n \"Người giữ miếu thần từ\": {\"Giới_thiệu\":\"Có duyên xưa với miếu thần linh cổ xưa, thành kính lưu trú dễ nhận được chút thần quyến yếu ớt\"},\n \"Gân cốt mềm dẻo\": {\"Giới_thiệu\":\"Khớp xương dây chằng mềm như không xương, tháo lực giãy thoát trói buộc cực kỳ linh hoạt\"},\n \"Tắm thuốc cố bản\": {\"Giới_thiệu\":\"Biết phối vị thang thuốc cường thân, ngày qua tháng lại bồi đắp thể phách sơ trung giai vững chắc\"},\n \"Hàng hải lướt sóng\": {\"Giới_thiệu\":\"Biết hải đồ thông hiểu hải lưu hướng gió, viễn dương đi thuyền không say không lạc rất được thuyền gia kính trọng\"},\n \"Giáp cứng hộ lưng\": {\"Giới_thiệu\":\"Da thịt xương sống ngầm mang huyết thống giáp kiên cố, khả năng phòng bị tập kích sau lưng xuất chúng\"},\n \"Nhanh trí khéo biến\": {\"Giới_thiệu\":\"Đầu óc xoay chuyển cực nhanh, khi bị gặng hỏi lộ tẩy hay tình huống lúng túng bất ngờ luôn có thể dàn xếp êm thấm\"},\n \"Trọng hứa khinh tài\": {\"Giới_thiệu\":\"Đãi bạn bè hào phóng không bao giờ so đo tính toán, lúc nguy cấp luôn có người chịu trả ân tình\"},\n \"Khéo sửa hồn đạo\": {\"Giới_thiệu\":\"Tinh thông cấp tốc sửa chữa hồn đạo khí và cơ giáp nơi chiến địa, tiết kiệm bền bỉ cực ít trục trặc\"},\n \"Liệt huyết kháng hàn\": {\"Giới_thiệu\":\"Di truyền huyết thống chịu rét Bắc cảnh, tác chiến ngày mưa tuyết chân tay quyết không đông cứng\"},\n \"Ẩn thân cỏ cây\": {\"Giới_thiệu\":\"Khí tức hoà hợp hoa cỏ trong rừng, ẩn phục giữa lùm cây gần như cùng sắc với cỏ cây\"},\n \"Dạ dày chịu độc\": {\"Giới_thiệu\":\"Hệ tiêu hoá đường ruột bá đạo khoẻ khoắn, đồ sống lạnh tạp thực cùng quả mọng hơi có độc đều có thể lót dạ\"},\n \"Kín miệng như bưng\": {\"Giới_thiệu\":\"Miệng kín lòng vững xem trọng mật tín, cực hình bức cung hay gài bẫy moi lời đều không cạy nổi miệng\"},\n \"Khéo kết giao phu xe\": {\"Giới_thiệu\":\"Nhiều người quen ở hãng xe phường thuyền và dịch trạm, lên đường chở hàng nhanh chóng lại đỡ lo\"},\n \"Khổ tu không ngừng\": {\"Giới_thiệu\":\"Chịu được tịch mịch mười năm đèn sách, ngày qua ngày mài giũa công phu căn bản\"},\n \"Khéo nhận tuấn mã\": {\"Giới_thiệu\":\"Hiểu đạo xem ngựa thuần thú, thuần dưỡng thú cưỡi đi lại và chiến sủng dễ như trở bàn tay\"},\n \"Mây nhàn Thần giới\": {\"Giới_thiệu\":\"Không màng tranh giành bè phái thần quyền, giữa cuộc chính tranh chư thần thường có thể siêu nhiên tránh hoạ\"},\n \"Linh giác tuần sơn\": {\"Giới_thiệu\":\"Nhạy cảm với mùi lạ và hàn khí kim loại trong lãnh địa, né tránh đội săn hồn từ sớm\"},\n \"Duyên với đồng môn sư huynh\": {\"Giới_thiệu\":\"Mới vào sư môn liền được lòng sư huynh sư tỷ, luận bàn chỉ chiêu dốc hết túi truyền dạy\"},\n \"Khéo giấu của riêng\": {\"Giới_thiệu\":\"Thỏ khôn ba hang quen chừa đường lui, gặp nạn bị bắt cũng giữ được con bài tẩy cốt lõi\"},\n \"Hơi thở dài sâu\": {\"Giới_thiệu\":\"Dung tích phổi kinh người thở ra hít vào cực chậm, chịu đựng tốt môi trường thiếu dưỡng khí vùng cao và khói độc\"},\n \"Thẩm thời đo thế\": {\"Giới_thiệu\":\"Nắm bắt chừng mực tiến thoái cực chuẩn, thấy thế không ổn rút lui dứt khoát quyết không gượng chống\"},\n \"Móng sắc phá giáp\": {\"Giới_thiệu\":\"Móng vuốt xương cốt sắc bén cứng cỏi, áp sát xé toạc giáp nhẹ khiên chắn mang tính xuyên thấu cao\"},\n \"Vi quang trị liệu\": {\"Giới_thiệu\":\"Huyết mạch mang theo một tia ấm áp dịu dàng, vết thương nhẹ va quẹt và thấu chi hồn lực hồi phục nhanh\"},\n \"Thông hành đường quan\": {\"Giới_thiệu\":\"Giấy tờ lộ dẫn đầy đủ đúng quy định, qua ải vào thành hiếm khi bị quan thuế thị vệ cố ý gây khó dễ\"},\n \"Cát tinh săn hoàn\": {\"Giới_thiệu\":\"Vào rừng săn hồn vận may khá thuận, dễ gặp hồn thú đơn độc hợp thuộc tính\"},\n \"Hạ bàn vững chãi\": {\"Giới_thiệu\":\"Eo ngựa hợp nhất tấn công cực vững, đỡ trực diện va đụng khó bị lảo đảo ngã gục\"},\n \"Ghi thù khắc cốt\": {\"Giới_thiệu\":\"Chịu thiệt bị ám toán ghi tạc trong lòng, tái chiến cựu địch chiêu chiêu đều nhắm thẳng chỗ đau của đối phương\"},\n \"Đãi vàng chợ phiên\": {\"Giới_thiệu\":\"Thích dạo sạp hàng đồ cũ quán tạp hoá, thỉnh thoảng có thể dùng tiền đồng đãi được đồ thật\"},\n \"Thấu hiểu lòng người\": {\"Giới_thiệu\":\"Biết nhìn sắc mặt ôn hoà chu đáo, xoa dịu đồng đội nản lòng rất có ngón nghề\"},\n \"Bước chân thoăn thoắt\": {\"Giới_thiệu\":\"Chân khoẻ không bị phồng rộp, ngày đi trăm dặm đường núi vẫn cứ nhanh nhẹn\"},\n \"Giấc ngủ ngọt ngào\": {\"Giới_thiệu\":\"Chạm gối liền ngủ ít gặp ác mộng, ngủ ngắn hai canh giờ liền hồi phục tràn trề\"},\n \"Biết cỏ hái nấm\": {\"Giới_thiệu\":\"Nhận biết nấm quả thảo dược thường gặp nơi rừng núi, ngủ ngoài hoang dã chẳng lo thiếu thức ăn tươi và thuốc trị thương\"},\n \"Giọng nói sang sảng\": {\"Giới_thiệu\":\"Nói năng rõ ràng sức xuyên thấu mạnh, giữa phố xá ồn ào hay chiến trường hô vang chữ chữ lọt tai\"},\n \"Kim chỉ vá may\": {\"Giới_thiệu\":\"Khéo tay may vá áo giáp đồ da, võ phục áo choàng rách hỏng chớp mắt vá lại chỉnh tề\"},\n \"Thạo câu cá tôm\": {\"Giới_thiệu\":\"Buông cần bên nước chẳng bao giờ về tay không, vừa tĩnh tâm dưỡng tính vừa thu hoạch thuỷ sản tươi ngon\"},\n \"Trí nhớ cực tốt\": {\"Giới_thiệu\":\"Mặt người từng gặp và tên từng nghe đều ghi nhớ không quên, hiếm khi nhận nhầm thất lễ\"},\n \"Nhóm lửa dựng trại\": {\"Giới_thiệu\":\"Trời mưa gió vẫn có thể gom củi khô nhóm lửa bập bùng, chọn chỗ hạ trại vừa chắn gió vừa chống côn trùng\"},\n \"Có duyên với trẻ nhỏ\": {\"Giới_thiệu\":\"Trẻ nhỏ trong thôn trấn gặp thấy thân thiện không sợ hãi, thường từ lời trẻ thơ mà nghe ngóng được tin chuẩn xác\"},\n \"Thạo huýt sáo\": {\"Giới_thiệu\":\"Tiếng sáo trong trẻo biến hoá, dùng làm ám hiệu liên lạc trong rừng hay gọi thú cưng cực kỳ tiện tay\"},\n \"Lông da bóng mượt\": {\"Giới_thiệu\":\"Lớp vảy lông da óng mượt sạch sẽ không dính bùn đất, dáng vẻ bắt mắt khiến người yêu thích\"},\n \"Tập tính trữ thức ăn\": {\"Giới_thiệu\":\"Thích giấu linh quả trong hốc cây khe đá ở lãnh địa, lúc đói kém dưỡng thương không lo thiếu lương thực\"},\n \"Thần thị cẩn nghiêm\": {\"Giới_thiệu\":\"Thông thạo điển nghi lễ nghi của Thần giới, trực gác thần điện và truyền tuyên pháp chỉ chưa từng sai sót\"},\n \"Nhặt sao biển mây\": {\"Giới_thiệu\":\"Dạo bước bên rìa biển mây Thần giới, đôi khi nhặt được tinh thể niệm lực ngưng kết vụn vỡ\"},\n \"Thạo nấu cháo thuốc\": {\"Giới_thiệu\":\"Lửa nhỏ ninh nhừ canh cháo gạo thuốc cực bổ tỳ vị, thích hợp nhất để tẩm bổ lúc mới khỏi bệnh\"},\n \"Phát âm tròn vành rõ chữ\": {\"Giới_thiệu\":\"Thông thạo phương ngôn, quan thoại và giọng quý tộc các nước, bôn ba xứ người không lộ vẻ xa lạ\"},\n \"Tay vững thạo bắn\": {\"Giới_thiệu\":\"Nâng nỏ cầm súng cánh tay không run, Gia Cát Thần Nỏ và súng tia chuẩn quy cách có độ chuẩn xác cao\"},\n \"Chịu nắng kháng gió\": {\"Giới_thiệu\":\"Dày dạn dãi nắng dầm mưa da dẻ bền bỉ, nắng gắt gô-bi hay gió biển không làm tổn thương da\"},\n \"Thạo tính sổ sách\": {\"Giới_thiệu\":\"Tính nhẩm cực nhanh sổ sách rành mạch, quán xuyến kinh phí tiểu đội và thu chi công xưởng không chút sai sót\"},\n \"Răng sắc bén cứng cáp\": {\"Giới_thiệu\":\"Hàm răng lực cắn mạnh lại cứng cáp chống mòn, gặm xương xé da chẳng tốn chút sức\"},\n \"Cảnh giác đêm hôm\": {\"Giới_thiệu\":\"Ngủ nông vẫn để tâm nghe ngóng, cửa phòng bị cạy khẽ hay ngoài lều có tiếng động lạ lập tức mở mắt\"},\n \"Tiện đường đi nhờ\": {\"Giới_thiệu\":\"Đi xa thường gặp thuyền xe thuận đường hoặc đoàn buôn đồng hành, vừa đỡ tốn sức vừa thêm người tương trợ\"},\n \"Sức bền công độc sinh\": {\"Giới_thiệu\":\"Xuất thân hàn vi chân tay tháo vát, vừa học vừa làm không kiêu ngạo không tự ti khiến sư trưởng thêm tiếc tài\"},\n \"Lông mao chống rét\": {\"Giới_thiệu\":\"Lông tơ dày mịn giữ nhiệt tốt, ngâm mình trong nước đá rũ khô là ấm lại\"},\n \"Thạo phân biệt thật giả\": {\"Giới_thiệu\":\"Với đồng bạc giả, bột thuốc kém chất lượng và huy hiệu giả thì mắt tinh tay chuẩn, không mắc mưu lừa vặt\"},\n \"Xóm giềng hoà thuận\": {\"Giới_thiệu\":\"Dừng chân dựng nhà cực kỳ được lòng người, hàng xóm bạn cùng phòng sẵn lòng giúp trông nhà canh gác\"},\n \"Leo trèo linh hoạt\": {\"Giới_thiệu\":\"Mười ngón bám giữ chắc khoẻ, trèo cây vượt tường leo vách đá vừa nhanh nhẹn vừa vững vàng\"},\n \"Trà đạo tĩnh thần\": {\"Giới_thiệu\":\"Hiểu nhã thú pha trà thưởng trà, một chén trà thanh giúp người tĩnh tâm đàm đạo\"},\n \"Duyên lành nhỏ bé\": {\"Giới_thiệu\":\"Tuỳ duyên thi ân không màng báo đáp, ngày sau tình cờ nhận được quả lành bất ngờ hồi đáp\"},\n \"Giọng nói ấm áp\": {\"Giới_thiệu\":\"Chất giọng trong trẻo êm tai đầy sức truyền cảm, ca hát an ủi khiến người như tắm gió xuân\"},\n \"Kinh mạch ứ tắc\": {\"Giới_thiệu\":\"Vài chỗ chính kinh bẩm sinh tắc nghẽn hẹp hòi, vận công tăng tốc như chèo thuyền ngược nước\"},\n \"Tai ương theo chân\": {\"Giới_thiệu\":\"Nơi dừng chân dễ sinh hoạ loạn, thành trì nhỏ yên bình cũng có thể đột ngột gặp tai kiếp\"},\n \"Thiên cơ bị che khuất\": {\"Giới_thiệu\":\"Linh giác mờ mịt như phủ sương mù, chọn đường trong bí cảnh và đặt cược cục diện thường đi chệch hướng\"},\n \"Huyết mạch khô kiệt\": {\"Giới_thiệu\":\"Tổ mạch mỏng manh lại suy thoái qua từng năm, khí huyết hồi phục chậm chạp thiếu hụt hậu kình\"},\n \"Thần thức phủ bụi\": {\"Giới_thiệu\":\"Thức hải bị tầng bụi xám bao phủ, cảm tri tinh thần trì trệ và dễ bị ảo thuật thừa cơ xâm nhập\"},\n \"Đạo tâm tì vết\": {\"Giới_thiệu\":\"Thảm bại năm xưa hay chuyện thẹn với lòng lưu lại dấu vết, khi gặp uy áp cùng nguồn gốc dễ sinh lòng khiếp sợ\"},\n \"Nhân quả quấn thân\": {\"Giới_thiệu\":\"Mang nợ nhiều món ân tình nặng nề cũ kỹ, hễ đến thời khắc then chốt ắt bị đòi nợ\"},\n \"Ẩn hoạ tẩu hoả\": {\"Giới_thiệu\":\"Dòng hồn lực dị chủng trong cơ thể xung đột ngầm, nóng giận gượng ép tấn công dễ dẫn đến chân khí nghịch hành\"},\n \"Cuồng thú mất trí\": {\"Giới_thiệu\":\"Thú tính hung tợn lấn át linh trí, bị thương chảy máu cực kỳ dễ rơi vào trạng thái cuồng bạo không phân địch ta\"},\n \"Khí huỷ người thương\": {\"Giới_thiệu\":\"Mệnh cách khắc khí, binh khí, hồn đạo khí và đấu khải mang theo cực dễ bị quá tải nứt vỡ\"},\n \"Hạ giới phản phệ\": {\"Giới_thiệu\":\"Quy tắc vị diện bài xích chân thân cùng cực, hơi động thần uy liền dẫn tới sấm trời phản chấn\"},\n \"Hàn độc nhập tuỷ\": {\"Giới_thiệu\":\"Tuỷ xương ẩn sâu vạn năm âm hàn trần độc, gió tuyết đêm về là tứ chi đông cứng buốt lạnh thấu xương\"},\n \"Ăn uống vô độ\": {\"Giới_thiệu\":\"Chuyển hoá khí huyết hưng phấn khác thường, nửa ngày không ăn bữa no nê liền váng đầu kiệt sức\"},\n \"Sơ hở hoá hình\": {\"Giới_thiệu\":\"Hoá hình trọng tu khó giấu đồng tử thú cùng vết vảy, cảm xúc kích động liền lộ sơ hở hồn thú\"},\n \"Hương hoả đoạn tuyệt\": {\"Giới_thiệu\":\"Đạo thống hạ giới diệt vong tín đồ lụi tàn, không còn nửa phần niệm lực phàm trần cung dưỡng\"},\n \"Mang ngọc rước trộm\": {\"Giới_thiệu\":\"Bảo quang bên mình khó giấu phong thanh dễ lộ, ngẫu nhiên có được kỳ trân ắt dẫn bầy sói đói dòm ngó\"},\n \"Cô cao rước kỵ\": {\"Giới_thiệu\":\"Mũi nhọn thanh ngạo không khéo đón ý nịnh hót, nơi học viện quan trường cực dễ bị quyền quý ngáng chân\"},\n \"Sát nghiệp quấn tâm\": {\"Giới_thiệu\":\"Oán khí vong hồn dưới tay uất kết nơi ấn đường, đêm khuya minh tưởng thường nghe tiếng khóc gào thê thảm\"},\n \"Lãnh địa rước tai\": {\"Giới_thiệu\":\"Sào huyệt cư ngụ luôn va phải thiên tai nhân hoạ, khó giữ yên một nơi an cư trăm năm\"},\n \"Oan hồn đòi nợ\": {\"Giới_thiệu\":\"Võ hồn gia tộc truyền thừa gánh vác nợ máu tiền nhân, gặp cừu tộc đặc định ắt bị liều mạng sống chết\"},\n \"Ác mộng giấc ngủ\": {\"Giới_thiệu\":\"Vào giấc ắt rơi vào ác mộng kỳ quái hung hiểm, tỉnh dậy tinh thần uể oải mồ hôi lạnh đầm đìa\"},\n \"Thú hạch tự huỷ\": {\"Giới_thiệu\":\"Thú hạch trong cơ thể bạo ngược mất cân bằng, nội trong bốn năm ắt dẫn phát sụp đổ năng lượng nổ tung thể xác\",\"Cảnh_báo\":[\"Khi nằm tĩnh dưỡng thú hạch nơi ngực bụng chợt phát rung động bỏng rát, luồng khí thổ nạp lẫn tia lửa hỗn loạn.\",\"Tiếng thú hạch nứt vỡ ngày đêm nghe rõ mồn một, dưới lớp vảy lông ngoài thân ẩn hiện huyết mang chói mắt tràn ra mất khống chế.\",\"Hạn định bốn năm vừa điểm, thú hạch ầm ầm sụp đổ vào trong nổ tung dữ dội, dòng thác huỷ diệt nháy mắt nuốt chửng toàn thân.\"]},\n \"Thần cách tàn lụi\": {\"Giới_thiệu\":\"Bản nguyên thần cách liên tục héo úa bong tróc, tròn hai năm rơi xuống trần thế hồn phi phách tán\",\"Cảnh_báo\":[\"Hào quang thần hoàn sau lưng thỉnh thoảng ảm đạm lập loè, sợi tơ quy tắc quấn quanh đầu ngón tay lặng lẽ đứt đoạn hai sợi.\",\"Linh quang trên bề mặt thần trang bong tróc từng mảng lớn, sâu trong thần cách truyền ra hàn ý chết chóc như gỗ mục hư nát.\",\"Khoảnh khắc tròn hai năm tới, thần hoàn sau lưng từng tấc vỡ vụn hoá khói, thần hồn cạn kiệt sắp hoàn toàn tiêu tán giữa trời đất.\"]},\n \"Lạc lối thời không\": {\"Giới_thiệu\":\"Thân quấn vết rách thời không hỗn loạn, đại hạn vừa đến sẽ bị loạn lưu cưỡng ép kéo vào hư vô\",\"Cảnh_báo\":[\"Thân ảnh dưới ánh mặt trời thỉnh thoảng thoáng chốc trùng ảnh hư ảo, vật nhỏ bên tay vô cớ biến mất vào hư không.\",\"Quanh thân thỉnh thoảng nứt ra khe hẹp đen ngòm truyền tới lực hút khủng khiếp, hai chân rời đất thường cảm thấy mất trọng lượng trôi dạt.\",\"Tròn ba năm tới, loạn lưu thời không bạo ngược xé toạc miệng lớn ngay đỉnh đầu, lực hút vô song muốn nghiền nát thân này thành tro bụi hư vô.\"]},\n \"Ngũ suy giáng thân\": {\"Giới_thiệu\":\"Đại kiếp tu tiên thiên nhân ngũ suy quấn thể, ngày sinh ba mươi lăm tuổi tinh khí thần cạn kiệt\",\"Cảnh_báo\":[\"Bên tóc mai vô cớ thêm vài lọn tóc bạc khô héo, sáng sớm thổ nạp thỉnh thoảng thấy trong ngực nặng nề tử khí.\",\"Tướng suy bại của ngũ suy dần lộ, linh thảo hoa cài bên mình vài ngày liền héo, sinh cơ toàn thân trôi đi nhanh chóng.\",\"Sinh nhật ba mươi lăm tuổi giáng lâm, sinh cơ ngũ tạng lục phủ đồng thời dập tắt, máu thịt khô quắt thần tốc sắp hoá xương tàn.\"]},\n \"Phản phệ nguyên tội\": {\"Giới_thiệu\":\"Thần hồn vấy bẩn ác niệm nguyên tội bạo ngược, hết hạn mất khống chế sa đoạ thành ma điên huỷ diệt\",\"Cảnh_báo\":[\"Sâu trong thần niệm thường dấy lên lửa ghen vô cớ cùng cơn thịnh nộ dữ dội, khoé mắt thỉnh thoảng lướt qua một vệt tím sẫm yêu dị.\",\"Lời thì thầm của nguyên tội đinh tai nhức óc, thần lực nhuốm sát khí huỷ diệt, mấy bận suýt chút nữa ra tay tàn độc với người thân cận.\",\"Đại hạn chín trăm ngày vừa đến, hắc hoả nguyên tội thiêu rụi hoàn toàn thần trí, lôi quang chấp pháp thẩm phán đã giáng xuống từ chín tầng trời.\"]},\n \"Thạch hoá huyết mạch\": {\"Giới_thiệu\":\"Lời nguyền đá xám viễn cổ ẩn nấp trong huyết mạch, tứ chi từng tấc cứng đờ cuối cùng hoá đá tảng\",\"Cảnh_báo\":[\"Nửa đêm tỉnh giấc thấy đầu ngón tay cứng lạnh tê dại, bề mặt da lờ mờ hiện lên vân đá xám trắng li ti.\",\"Bắp chân cùng cẳng tay một nửa phủ lên lớp vỏ đá nặng nề, khi co gập khớp xương phát ra tiếng ma sát giòn tan chói tai.\",\"Sinh nhật hai mươi tám tuổi đến, đốm đá xám trắng nháy mắt lan khắp lồng ngực khoá chết nhịp tim, cả thân thể sắp hoàn toàn hoá đá.\"]},\n \"Hố đen nuốt thần\": {\"Giới_thiệu\":\"Thần hạch bị khắc dấu ấn lực hút hố đen vũ trụ, thần lực tiết ra ngoài không ngừng cuối cùng bị nuốt chửng\",\"Cảnh_báo\":[\"Ánh sáng quanh thần hạch hơi uốn cong, trong lúc thổ nạp luôn cảm thấy có một luồng lực hút âm lãnh ngấm ngầm kéo giật bản nguyên.\",\"Trước ngực hiện ra ấn ký lốc xoáy đen kịt, nguyên lực trời đất xung quanh còn chưa vào cơ thể đã bị xé nát nuốt trọn.\",\"Tử ấn hố đen hoàn toàn sụp đổ bùng nổ, lực hút khủng khiếp kéo từng tấc thần thể về phía vực sâu tăm tối không đáy.\"]},\n \"Ký túc thâm uyên\": {\"Giới_thiệu\":\"Tâm mạch ngầm gieo ma chủng vị diện thâm uyên, đột phá lên bậc cao liền xé ngực đoạt xác\",\"Cảnh_báo\":[\"Dưới da ngực thỉnh thoảng có hắc khí du tẩu, khi chém giết sinh linh ma chủng truyền ra dao động hoan lạc tham lam.\",\"Máu dần nhuộm sắc tro đen quỷ dị, trong mơ thường thấy tiếng gọi đỏ lòm từ một trăm linh tám tầng ma vực thâm uyên.\",\"Khoảnh khắc phá quan ma chủng mọc ra gai nhọn xé rách tâm phòng, ma khí thâm uyên bạo ngược xông thẳng vào thức hải muốn hoàn toàn xoá sổ ý thức.\"]},\n \"Đồng hoá thâm hồng\": {\"Giới_thiệu\":\"Máu thịt lẫn vào hạt thâm hồng bất tử, nội trong năm trăm ngày sẽ bị mẫu thể cưỡng ép thu hồi\",\"Cảnh_báo\":[\"Máu tươi chảy ra từ đầu ngón tay ẩn hiện ánh tinh thể đỏ thẫm quỷ dị, bên tai thỉnh thoảng nghe thấy tiếng gọi của mẫu thể từ tinh không xa xôi.\",\"Nửa bên vai lưng máu thịt dần tiến tới năng lượng hoá, thần trí thường xuyên rơi vào vẻ lạnh lẽo hờ hững muốn nuốt chửng vạn vật.\",\"Đại hạn năm trăm ngày đã đến, máu thịt toàn thân đột nhiên sôi trào phân giải thành sương sáng đỏ tươi, sắp bị hút cạn từ xa rồi chôn vùi trong hư vô.\"]},\n \"Đan điền vỡ nát\": {\"Giới_thiệu\":\"Khí hải đan điền từng chịu trọng thương chí mạng sắp vỡ, trong hai năm không vá ắt phế mạng\",\"Cảnh_báo\":[\"Đan điền bụng dưới thường thấy đau tức âm ỉ, khi thu công thở ra thỉnh thoảng có một tia mùi máu tanh dâng lên cổ họng.\",\"Xoáy nước hồn lực trong đan điền nghiêng lệch sắp tan, hơi nâng khí một chút liền đau đến mồ hôi lạnh ướt đẫm lớp áo.\",\"Tròn hai năm tới, bích chướng đan điền ầm ầm đứt đoạn từng tấc, hồn lực cả đời hoá thành lưỡi đao hỗn loạn nháy mắt nghiền nát sinh cơ ngũ tạng.\"]},\n \"Băng tộc thiên tàn\": {\"Giới_thiệu\":\"Thừa kế lời nguyền huyết mạch cực hàn thê mỹ, hai mươi sáu tuổi bản nguyên đông cứng tuyệt diệt mà qua đời\",\"Cảnh_báo\":[\"Mỗi lần thu hồi võ hồn đầu ngón tay đóng băng hồi lâu không tan, thân nhiệt thấp hơn người thường vài phần.\",\"Đôi mắt cùng mái tóc dài dần nhuốm sắc trắng bệch sương tuyết, nhịp đập tâm mạch yếu ớt như nến tàn đêm đông.\",\"Khoảnh khắc tuyết rơi vào sinh nhật hai mươi sáu tuổi, giọt máu nóng cuối cùng nơi đầu quả tim ngưng thành huyền băng, sinh cơ hoàn toàn đóng băng.\"]},\n \"Hiến tế trăng máu\": {\"Giới_thiệu\":\"Bát tự ngày sinh bị đại trận tà giáo khoá làm tế phẩm, rút hồn vào đêm trăng máu một năm rưỡi nữa\",\"Cảnh_báo\":[\"Cứ mỗi ngày rằm trăng tròn liền hốt hoảng hụt hơi, trong bóng thỉnh thoảng lại xuất hiện thêm một huyết ảnh vặn vẹo.\",\"Đội truy bắt tà giáo khắp nơi xuất hiện ráo riết truy lùng, giữa mày hiện lên chú văn tế tự đỏ thẫm tẩy không sạch.\",\"Đêm đại hạn trăng máu treo trên không, tà trận vạn dặm cách không khoá chết hồn hải, vuốt quỷ thê lương đang lôi sống thần hồn ra khỏi thể xác.\"]},\n \"Thiên Ma giải thể\": {\"Giới_thiệu\":\"Tổ tiên từng thi triển cấm thuật để lại mầm hoạ cho huyết mạch, bốn mươi tuổi khí huyết nghịch bạo giải thể\",\"Cảnh_báo\":[\"Sau giao thủ dữ dội dưới da thỉnh thoảng hiện ra tơ máu li ti dạng mạng nhện, hồi lâu khó mà tiêu tan.\",\"Các đại huyệt toàn thân thường sưng phồng như muốn nứt ra, hơi phát lực một chút lỗ chân lông liền rỉ ra những hạt máu li ti.\",\"Đại hạn bốn mươi tuổi giáng xuống đầu, khí huyết toàn thân như rồng cuồng đứt cương cuộn trào nổ tung, nhục thân sắp từng tấc giải thể.\"]},\n \"Săn thần tất sát\": {\"Giới_thiệu\":\"Tên tuổi lọt vào đầu bảng phải săn của Truyền Linh hoặc Võ Hồn Điện, ngày đại thành cường giả vây bắt\",\"Cảnh_báo\":[\"Ngoại vi khu rừng nơi cư trú thường xuyên xuất hiện sóng hồn đạo thăm dò cao giai cùng dấu vết trinh sát tinh nhuệ ẩn nấp dòm ngó.\",\"Nhiều toà đại thành bí mật điều động lưới toả hồn hạng nặng cùng trọng vũ khí thí thần, vòng vây thùng sắt đang lặng lẽ siết chặt.\",\"Khoảnh khắc lôi kiếp vừa tan khí huyết cạn kiệt, đại trận toả không bốn phía chợt nổi lên, mấy đạo sát chiêu tuyệt thế đồng thời giáng thẳng xuống đầu.\"]},\n \"Long oán thực cốt\": {\"Giới_thiệu\":\"Lỡ dính phải tử oán ngập trời của Vạn Long Mộ Địa, ba năm không hoá giải ắt xương tan hồn tiêu\",\"Cảnh_báo\":[\"Đêm âm lãnh các khớp xương đau âm ỉ, bên tai ngỡ như vang vọng tiếng rên rỉ bi thương của cự long viễn cổ.\",\"Xương cốt toàn thân ngày càng giòn yếu đau đớn kịch liệt, bề mặt cơ thể hiện lên tử khí bại hoại, thuốc men tầm thường chẳng có chuyển biến gì.\",\"Hạn ba năm đã điểm, vạn long tử oán hoá thành ngọn hắc viêm thiêu đốt từ sâu trong tuỷ xương, muốn ăn mòn sạch sẽ toàn bộ hài cốt cùng hồn phách.\"]},\n \"Thần khảo xoá sổ\": {\"Giới_thiệu\":\"Lỡ chạm phải hắc khảo khắc nghiệt của cổ thần tàn khuyết, quá hạn chưa qua ắt giáng thần lôi xoá sổ\",\"Cảnh_báo\":[\"Ấn ký ám kim nơi mi tâm thi thoảng phát ra cơn đau buốt bỏng rát, trong đầu vang vọng tiếng đếm ngược hối thúc lạnh lùng vô tình.\",\"Tử ấn thần khảo chuyển sang sắc đỏ như máu chói mắt, mỗi lần nghỉ ngơi đều chịu pháp tắc quất phạt, thần hồn lung lay sắp đổ.\",\"Khoảnh khắc đại hạn cuối cùng đã đến, huyết ấn mi tâm ầm ầm nổ tung, uy lực phán quyết của cổ thần vô tình đánh thẳng vào linh đài xoá sổ.\"]},\n \"Tà tháp toả hồn\": {\"Giới_thiệu\":\"Một luồng phân hồn từng rơi xuống đáy Tử Thần Tháp, đại kiếp phát tác chủ hồn bị cưỡng ép kéo vào tháp\",\"Cảnh_báo\":[\"Nửa đêm giật mình thức giấc thi thoảng thấy ngực trống rỗng, ngỡ như sâu thẳm hồn phách bị một sợi tơ vô hình từ xa giật kéo.\",\"Vết rách thức hải đau nhức kịch liệt thêm, chân trời xa xa thoáng hiện oán linh thê thảm rên xiết cùng lực hút âm u lạnh lẽo của tà tháp.\",\"Chiêu hồn tà trận toàn lực phát động, xích sắt vô hình từ hư không vươn ra khoá chặt chủ hồn, toan kéo hẳn nó ra khỏi thức hải nuốt chửng.\"]}\n};\n\n/* 斗罗正文本体（ADR 0022）：象牙暖白 / 极简白 / 光学棱镜三套独立正文画卷 + 右上角 Aa 阅读控件。\n * 只管“文字 → 节点”与画卷外观/偏好；宿主（楼层脚本）负责取严格行首单行 <content>、取变量、流式挂载。\n * window.DLProse = { build, has, look, getPrefs, setPrefs, THEMES, themeOf, pure }\n */\n(function () {\n  'use strict';\n  const SVGNS = 'http://www.w3.org/2000/svg';\n  const PREFS_KEY = 'dl-prose:v1';\n  const THEMES = ['ivory', 'minimal', 'prism'];\n  const FONTS = ['serif', 'sans', 'kai'];\n  const MOTIONS = ['full', 'reduced', 'off'];\n  const QUOTES = ['single', 'double', 'off'];\n  const HERO_ALIGNS = ['left', 'right'];\n  const SAY_STYLES = ['editorial', 'classic'];\n  const BUB_THEMES = ['shouzha', 'zhongduan', 'senlin', 'hai', 'xing', 'liu', 'bing', 'lei', 'sheng'];\n  const DEFAULT_PREFS = { theme: 'ivory', fontSize: 15, font: 'serif', motion: 'full', nativeBg: false, avatarSize: 64, quote: 'single', heroAlign: 'left', sayStyle: 'editorial' };\n\n  function fallbackBubbleTheme(stat) {\n    const part = stat && stat.Thời_không && stat.Thời_không.Bộ_hiện_tại;\n    return part === 'Đấu La 3' || part === 'Đấu La 4' ? 'zhongduan' : 'shouzha';\n  }\n\n  function setAttrs(el, attrs) {\n    for (const k in attrs || {}) {\n      const v = attrs[k];\n      if (v == null || v === false) continue;\n      if (k === 'class') el.setAttribute('class', v);\n      else if (k === 'text') el.textContent = v;\n      else if (k === 'style') { for (const p in v) if (v[p] != null) el.style.setProperty(p, v[p]); }\n      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);\n      else el.setAttribute(k, v === true ? '' : v);\n    }\n  }\n  function add(el, kids) {\n    for (const c of kids.flat(Infinity)) {\n      if (c == null || c === false || c === '') continue;\n      el.append(c.nodeType ? c : document.createTextNode(String(c)));\n    }\n    return el;\n  }\n  const __ux = (s) => (typeof s === 'string' ? s.replace(/([a-zA-ZÀ-ỹđĐ])_(?=[a-zA-ZÀ-ỹđĐ])/gu, '$1 ').replace(/ ?（/gu, ' (').replace(/）/gu, ')').replace(/；/gu, '; ').replace(/，/gu, ', ').replace(/、/gu, ', ').replace(/：/gu, ': ').replace(/ +/gu, ' ') : s); const __uxA = (tag, a) => (!a || typeof a !== 'object' || ['pre', 'code'].includes(tag) ? a : Object.assign({}, a, typeof a.text === 'string' && !['input', 'textarea'].includes(tag) ? { text: __ux(a.text) } : {}, typeof a.title === 'string' ? { title: __ux(a.title) } : {}, typeof a.placeholder === 'string' ? { placeholder: __ux(a.placeholder) } : {})); const h = (tag, attrs, ...kids) => { const el = document.createElement(tag); setAttrs(el, __uxA(tag, attrs)); return add(el, ['pre', 'code'].includes(tag) ? kids : kids.map(__ux)); };\n  const sv = (tag, attrs, ...kids) => { const el = document.createElementNS(SVGNS, tag); setAttrs(el, attrs); return add(el, kids); };\n  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));\n  const entries = (o) => Object.entries(o && typeof o === 'object' ? o : {});\n  const SEP = /[\\s·•・.\\-_]/u;\n\n  /* ═══════════════ 0. 独立正文偏好管理（与状态栏彻底解耦） ═══════════════ */\n  function normPrefs(raw) {\n    const o = raw && typeof raw === 'object' ? raw : {};\n    const fs = Number(o.fontSize);\n    const av = Number(o.avatarSize);\n    return {\n      theme: THEMES.includes(o.theme) ? o.theme : DEFAULT_PREFS.theme,\n      fontSize: Number.isFinite(fs) ? clamp(Math.round(fs), 13, 20) : DEFAULT_PREFS.fontSize,\n      font: FONTS.includes(o.font) ? o.font : DEFAULT_PREFS.font,\n      motion: MOTIONS.includes(o.motion) ? o.motion : DEFAULT_PREFS.motion,\n      nativeBg: Boolean(o.nativeBg),\n      avatarSize: Number.isFinite(av) ? clamp(Math.round(av), 40, 96) : DEFAULT_PREFS.avatarSize,\n      quote: QUOTES.includes(o.quote) ? o.quote : DEFAULT_PREFS.quote,\n      heroAlign: HERO_ALIGNS.includes(o.heroAlign) ? o.heroAlign : DEFAULT_PREFS.heroAlign,\n      sayStyle: SAY_STYLES.includes(o.sayStyle) ? o.sayStyle : DEFAULT_PREFS.sayStyle,\n    };\n  }\n  function detectNativeSurface() {\n    try {\n      if (typeof document === 'undefined' || typeof window === 'undefined' || !window.getComputedStyle) return 'dark';\n      const hostEl = document.querySelector('#chat .mes_text') || document.getElementById('chat') || document.getElementById('pv-app') || document.body;\n      if (!hostEl) return 'dark';\n      const pv = hostEl.closest && hostEl.closest('[data-chat]');\n      if (pv && (pv.dataset.chat === 'light' || pv.dataset.chat === 'dark')) return pv.dataset.chat;\n      const m = /rgba?\\(\\s*([\\d.]+)[\\s,]+([\\d.]+)[\\s,]+([\\d.]+)/u.exec(window.getComputedStyle(hostEl).color || '');\n      if (!m) return 'dark';\n      return (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255 > 0.5 ? 'dark' : 'light';\n    } catch (_) { return 'dark'; }\n  }\n  let memPrefs = null;\n  let storageBroken = false;\n  function getPrefs() {\n    if (!storageBroken) {\n      try {\n        if (typeof localStorage !== 'undefined') {\n          const s = localStorage.getItem(PREFS_KEY);\n          if (s) return normPrefs(JSON.parse(s));\n        }\n      } catch (_) { storageBroken = true; }\n    }\n    return Object.assign({}, memPrefs || DEFAULT_PREFS);\n  }\n  function syncToolbarDom(wrap, p) {\n    if (!wrap || !p) return;\n    const pop = wrap.querySelector(':scope > .dlp-ctrl-pop');\n    if (!pop) return;\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"theme\"]')) {\n      const v = String(b.dataset.k === p.theme);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"bg\"]')) {\n      const v = String((b.dataset.bg === 'native') === !!p.nativeBg);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"font\"]')) {\n      const v = String(b.dataset.k === p.font);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"motion\"]')) {\n      const v = String(b.dataset.k === p.motion);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"say-style\"]')) {\n      const v = String(b.dataset.k === p.sayStyle);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"quote\"]')) {\n      const v = String(b.dataset.k === p.quote);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    for (const b of pop.querySelectorAll('button[data-dlp-act=\"hero-align\"]')) {\n      const v = String(b.dataset.k === p.heroAlign);\n      if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v);\n    }\n    const fsLabel = pop.querySelector('[data-dlp-fs-lbl]');\n    const fsSlider = pop.querySelector('input[data-dlp-act=\"fs-range\"]');\n    const fsTxt = p.fontSize + 'px';\n    if (fsLabel && fsLabel.textContent !== fsTxt) fsLabel.textContent = fsTxt;\n    if (fsSlider && fsSlider.value !== String(p.fontSize)) fsSlider.value = String(p.fontSize);\n    const avLabel = pop.querySelector('[data-dlp-av-lbl]');\n    const avSlider = pop.querySelector('input[data-dlp-act=\"av-range\"]');\n    const avTxt = p.avatarSize + 'px';\n    if (avLabel && avLabel.textContent !== avTxt) avLabel.textContent = avTxt;\n    if (avSlider && avSlider.value !== String(p.avatarSize)) avSlider.value = String(p.avatarSize);\n  }\n  function syncAllControls(prefs) {\n    if (typeof document === 'undefined') return;\n    if (document.documentElement.dataset.dlpRoot !== prefs.theme) document.documentElement.dataset.dlpRoot = prefs.theme;\n    if (prefs.nativeBg) {\n      if (document.documentElement.dataset.dlpBg !== 'native') document.documentElement.dataset.dlpBg = 'native';\n    } else if (document.documentElement.dataset.dlpBg != null) {\n      delete document.documentElement.dataset.dlpBg;\n    }\n    const hostSurf = detectNativeSurface();\n    if (document.documentElement.dataset.dlpHost !== hostSurf) document.documentElement.dataset.dlpHost = hostSurf;\n    const surf = prefs.nativeBg ? hostSurf : (prefs.theme === 'prism' ? 'dark' : 'light');\n    const fsVal = prefs.fontSize + 'px', avVal = prefs.avatarSize + 'px';\n    for (const box of document.querySelectorAll('[data-dlp-theme]')) {\n      if (box === document.documentElement) continue;\n      if (box.dataset.dlpTheme !== prefs.theme) box.dataset.dlpTheme = prefs.theme;\n      if (box.dataset.dlpFont !== prefs.font) box.dataset.dlpFont = prefs.font;\n      if (box.dataset.dlpMotion !== prefs.motion) box.dataset.dlpMotion = prefs.motion;\n      if (box.dataset.dlpQuote !== prefs.quote) box.dataset.dlpQuote = prefs.quote;\n      if (box.dataset.dlpHero !== prefs.heroAlign) box.dataset.dlpHero = prefs.heroAlign;\n      if (box.dataset.dlpSay !== prefs.sayStyle) box.dataset.dlpSay = prefs.sayStyle;\n      if (box.dataset.dlpSurface !== surf) box.dataset.dlpSurface = surf;\n      if (box.dataset.dlpHost !== hostSurf) box.dataset.dlpHost = hostSurf;\n      if (prefs.nativeBg) { if (box.dataset.dlpBg !== 'native') box.dataset.dlpBg = 'native'; }\n      else if (box.dataset.dlpBg != null) delete box.dataset.dlpBg;\n      if (box.style.getPropertyValue('--dlp-fs') !== fsVal) box.style.setProperty('--dlp-fs', fsVal);\n      if (box.style.getPropertyValue('--dlp-av') !== avVal) box.style.setProperty('--dlp-av', avVal);\n      const ctrl = box.querySelector(':scope > .dlp-ctrl');\n      if (ctrl) syncToolbarDom(ctrl, prefs);\n    }\n  }\n  function setPrefs(patch) {\n    const next = normPrefs(Object.assign(getPrefs(), patch || {}));\n    memPrefs = next;\n    try {\n      if (typeof localStorage !== 'undefined') {\n        localStorage.setItem(PREFS_KEY, JSON.stringify(next));\n        storageBroken = false;\n      }\n    } catch (_) { storageBroken = true; }\n    syncAllControls(next);\n    try {\n      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {\n        window.dispatchEvent(new CustomEvent('dl-prose-prefs-changed', { detail: next }));\n        window.dispatchEvent(new CustomEvent('dlp-prefs-changed', { detail: next }));\n      }\n    } catch (_) { /* ignore */ }\n    return next;\n  }\n\n  /* ═══════════════ 1. 数字、年限、魂环取色 ═══════════════ */\n  const DIGIT = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };\n  const UNIT = { 十: 10, 百: 100, 千: 1000 };\n  const half = (t) => String(t == null ? '' : t).replace(/[０-９]/gu, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0));\n  function cnNumber(text) {\n    const s = half(text).replace(/[,，\\s]/gu, '').replace(/^(\\d{1,3})((?:\\.\\d{3})+)$/u, (a, b, c) => b + c.replace(/\\./g, ''));\n    if (!s) return null;\n    const m = /^(\\d+(?:\\.\\d+)?)(十万|百万|千万|万|千|百|亿)?$/u.exec(s);\n    if (m) return Math.round(parseFloat(m[1]) * ({ 百: 100, 千: 1e3, 万: 1e4, 十万: 1e5, 百万: 1e6, 千万: 1e7, 亿: 1e8 }[m[2]] || 1));\n    let total = 0, section = 0, num = 0;\n    for (const ch of s) {\n      if (ch in DIGIT) num = DIGIT[ch];\n      else if (ch in UNIT) { section += (num || 1) * UNIT[ch]; num = 0; }\n      else if (ch === '万') { total += (section + num || 1) * 1e4; section = 0; num = 0; }\n      else if (ch === '亿') { total = (total + section + num || 1) * 1e8; section = 0; num = 0; }\n      else return null;\n    }\n    return total + section + num;\n  }\n  const CN = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];\n  const cnOrdinal = (n) => (n >= 1 && n <= 10 ? CN[n] : n > 10 && n < 20 ? '十' + CN[n - 10] : String(n));\n  function yearsOf(text) {\n    const s = half(text).replace(/\\s+/gu, '');\n    if (!s) return null;\n    if (/神级|神赐|[Tt]hầncấp|[Tt]hần cấp|[Tt]hầnban|[Tt]hần ban/u.test(s)) return { years: null, god: true };\n    const m = /^(?:约|近|逾|超过|将近|大约|[Kk]hoảng|[Gg]ần|[Hh]ơn)?([0-9.,，零〇一二两三四五六七八九十百千万亿]+)(?:余|多)?(?:年|năm)/u.exec(s);\n    const n = m ? cnNumber(m[1]) : null;\n    return n ? { years: n, god: false } : null;\n  }\n  function fmtYears(n) {\n    if (n == null) return '';\n    if (n >= 1e4) return String(+(n / 1e4).toFixed(n % 1e4 ? 1 : 0)) + ' vạn năm';\n    return n.toLocaleString('vi-VN') + ' năm';\n  }\n\n  const RP = createRingPalette();\n  const BAND_WORD = { Bạch: '10 năm', Hoàng: '100 năm', Tử: '1000 năm', Hắc: '10000 năm', Hồng: '100000 năm', Kim: '1000000 năm' };\n  function ringLook(r) {\n    const y = r && typeof r.Niên_hạn === 'number' ? r.Niên_hạn : null;\n    const want = r ? (r.Màu_hồn_hoàn != null ? r.Màu_hồn_hoàn : r.Màu_đặc_biệt) : null;\n    if (!r || (y == null && !want && !r.Thần_cấp && !r.Hung_thú)) return { color: null, gold: 0, band: '', dark: false, years: y, stops: [], glow: null, rainbow: false };\n    const o = RP.look(r);\n    const band = o.custom ? (/^#/u.test(o.name) ? '异色' : o.name) : o.name === 'Thần_cấp' ? 'Thần_cấp' : o.name === 'Chanh kim' ? 'Hung_thú' : BAND_WORD[o.name] || o.name;\n    return { color: o.main, gold: o.gold, band, dark: o.dark, years: y, stops: o.stops, glow: o.hint > 0.15 ? o.glow : null, rainbow: o.rainbow };\n  }\n  const topRing = (rings) => rings.reduce((best, r) => {\n    const rank = (x) => (x.Thần_cấp ? 1e12 : x.Hung_thú ? 1e10 : typeof x.Niên_hạn === 'number' ? x.Niên_hạn : x.Màu_hồn_hoàn || x.Màu_đặc_biệt ? 1e9 : 0);\n    return !best || rank(r) >= rank(best) ? r : best;\n  }, null);\n\n  /* ═══════════════ 2. 拆分：文字 → 结构化段（保留外部预设标签与代码块掩码） ═══════════════ */\n  const TAGS = ['story', 'scene', 'skill'];\n  const TAG_OPEN = /<(story|scene|skill)(?:\\s[^<>]*)?>/giu;\n  const NAME_BODY = '[^{}\\\\n「」『』“”\"\\'：:，,。！？!?<>=;/\\\\\\\\]{1,40}?';\n  const MOOD_BODY = '[^()（）\\\\n「」『』“”\"\\'{}]{1,20}?';\n  const SAY_START = new RegExp(`^[ \\\\t]*(?:[*_]{1,2})?\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}(?:[*_]{1,2})?[ \\\\t]*(?:[(（]\\\\s*(${MOOD_BODY})\\\\s*[)）])?[ \\\\t]*[：:]?[ \\\\t]*(?=[「“\"『])`, 'u');\n  const NAME_ONLY = new RegExp(`^[ \\\\t]*\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}[ \\\\t]*(?:[(（][^()（）\\\\n「」『』“”\"'{}]{0,20}[)）]?)?[ \\\\t]*[：:]?[ \\\\t]*$`, 'u');\n  const VOICE_OPEN = /<inner_voice\\b([^<>]*)>/giu;\n  const VOICE_HALF = /^<\\/?(?:i(?:n(?:n(?:e(?:r(?:_(?:v(?:o(?:i(?:c(?:e)?)?)?)?)?)?)?)?)?)?)?$|^<inner_voice\\b[^>\\n]*$/u;\n  const INLINE_NAME = `(?<!\\\\{)\\\\{\\\\s*(${NAME_BODY})\\\\s*\\\\}(?!\\\\})`;\n  const CLOSE_OF = { '「': '」', '『': '』', '“': '”', '\"': '\"' };\n  const TRAILING = /^[\\s。．.，,、！!？?…—\\-~～）)]*$/u;\n  const NAME_LIMIT = 41;\n  const isName = (name) => /\\p{L}/u.test(String(name == null ? '' : name));\n\n  function blockTable() { const t = __blockTable0(); if (!t) return t; const all = new Map(t); for (const [zh, vi] of [[String.fromCharCode(0x7ed3, 0x5c40), 'Kết_cục'], [String.fromCharCode(0x6c14, 0x8fd0), 'Khí_vận'], [String.fromCharCode(0x7cfb, 0x7edf), 'Hệ_thống'], [String.fromCharCode(0x63a8, 0x6f14), 'Suy_diễn'], [String.fromCharCode(0x4ee3, 0x6253), 'Đánh_thuê'], [String.fromCharCode(0x56fe, 0x7a77), 'Đồ_cùng_chuỷ_kiến'], [String.fromCharCode(0x7fa4, 0x6d88, 0x606f), 'Tin_nhắn_nhóm'], [String.fromCharCode(0x6838, 0x5fc3, 0x5ba1, 0x67e5), 'Thẩm tra hạt nhân'], [String.fromCharCode(0x540d, 0x573a, 0x9762), 'Cảnh tượng kinh điển'], [String.fromCharCode(0x8840, 0x8109), 'Huyết_mạch'], [String.fromCharCode(0x7f16, 0x5e74), 'Biên_niên'], [String.fromCharCode(0x6362, 0x4ee3), 'Thay_đời'], [String.fromCharCode(0x56de, 0x54cd), 'Hồi_hưởng']]) if (all.has(vi) && !all.has(zh)) all.set(zh, all.get(vi)); return all; }\n  function __blockTable0() {\n    const m = window.__DL_PROSE_BLOCKS__;\n    if (!(m && typeof m.get === 'function' && m.size)) return OWN_BLOCKS;\n    const all = new Map(OWN_BLOCKS);\n    for (const [tag, spec] of m) {\n      if (tag === 'Khí_vận') continue;\n      if (tag === 'Kết_cục' && spec && typeof spec.render === 'function') all.set(tag, { render: (part, kit) => (qyEnded(kit.env && kit.env.stat) ? qyEnding(part, kit) : spec.render(part, kit)) });\n      else all.set(tag, spec);\n    }\n    return all;\n  }\n\n  /* 气运内置块（<气运>、<结局>） */\n  const QY_TN = { Thải: 'Thải giai', Kim: 'Kim giai', Hồng: 'Hồng giai', Tử: 'Tử giai', Hoàng: 'Hoàng giai', Bạch: 'Bạch giai', Ách: 'ách vận', Tuyệt: '绝命' };\n  const QY_DOWN = { Thải: 'Kim', Kim: 'Hồng', Hồng: 'Tử', Tử: 'Hoàng', Hoàng: 'Bạch' };\n  const QY_OMEN = ['chưa hiện', 'sắp đến', 'cận kề'];\n  const QY_HEAD = ['Từ_điều', 'Sự_kiện', 'Nguyên_nhân_chết', 'Hung_thủ'];\n  const qyNote = (n) => {\n    try {\n      const dyn = window.__DL_LUCK__ && typeof window.__DL_LUCK__.notes === 'function' ? window.__DL_LUCK__.notes() : null;\n      if (dyn && dyn[n]) return dyn[n];\n    } catch (_) { /* ignore */ }\n    return (typeof LUCK_NOTES === 'object' && LUCK_NOTES && LUCK_NOTES[n]) || {};\n  };\n  const qyOf = (stat) => (stat && stat.Nhân_vật_chính && stat.Nhân_vật_chính.Khí_vận && typeof stat.Nhân_vật_chính.Khí_vận === 'object' ? stat.Nhân_vật_chính.Khí_vận : null);\n  const qyEntry = (stat, n) => { const q = qyOf(stat); return (q && q.Từ_điều && typeof q.Từ_điều === 'object' && q.Từ_điều[n]) || null; };\n  const qyEnded = (stat) => { const q = qyOf(stat); return !!(q && q.Kết_cục && q.Kết_cục.Đã_kết_thúc === true); };\n  function qyHead(inner) {\n    const lines = String(inner || '').replace(/^\\s*\\n|\\n\\s*$/gu, '').split('\\n');\n    const meta = {};\n    let i = 0;\n    for (; i < lines.length; i++) {\n      const m = /^\\s*([^｜|\\s]{1,4})\\s*[｜|]\\s*(.*)$/u.exec(lines[i]);\n      if (!m || !QY_HEAD.includes(m[1])) break;\n      meta[m[1]] = m[2].trim();\n    }\n    return { meta, body: lines.slice(i).join('\\n').trim() };\n  }\n  const qyPlay = (kit) => { const t = kit && typeof kit.playAt === 'function' ? kit.playAt() : null; return t == null ? {} : { 'data-play': true, style: { '--dlp-t': `-${t.toFixed(2)}s` } }; };\n  function qyBlock(part, kit) {\n    const stat = kit.env && kit.env.stat, raw = String(part.inner || '').trim(), writing = part.closed ? null : true;\n    const shell = (cls, tier, more) => Object.assign({ class: 'dlp dlp-qy ' + cls, 'data-tier': tier, 'data-writing': writing }, qyPlay(kit), more || {});\n    if (!raw.includes('\\n')) {\n      const cut = raw.search(/[｜|]/u);\n      const name = (cut < 0 ? raw : raw.slice(0, cut)).trim(), line = cut < 0 ? '' : raw.slice(cut + 1).trim();\n      const e = qyEntry(stat, name);\n      return h('div', shell('dlp-qy-line', (e && e.Phẩm_giai) || 'Bạch'), h('b', { text: name }), line ? h('span', { text: line }) : null);\n    }\n    const { meta, body } = qyHead(raw);\n    const name = meta.Từ_điều || '', e = qyEntry(stat, name);\n    const ev = meta.Sự_kiện || (e && e.Tử_kiếp ? 'Kiếp_triệu' : '');\n    const text = body ? h('div', { class: 'dlp-qy-body' }, kit.sub(body)) : null;\n    if (ev === 'Tấn_giai') {\n      const to = e && QY_TN[e.Phẩm_giai] ? e.Phẩm_giai : null, from = to && QY_DOWN[to];\n      return h('section', shell('dlp-qy-blk dlp-qy-up', to || 'Kim'),\n        h('header', null, h('span', { class: 'dlp-qy-k', text: 'Khí vận · Tấn giai' })),\n        from ? h('div', { class: 'dlp-qy-tr' }, h('span', { class: 'dlp-qy-chip', 'data-tier': from, text: QY_TN[from] }), h('i', { class: 'dlp-qy-arr', 'aria-hidden': 'true' }), h('span', { class: 'dlp-qy-chip to', 'data-tier': to, text: QY_TN[to] })) : null,\n        h('h4', { class: 'dlp-qy-t', text: name }),\n        e && e.Hiệu_quả ? h('p', { class: 'dlp-qy-eff', text: e.Hiệu_quả }) : null, text);\n    }\n    if (ev === 'Hoá_giải' || ev === 'áp chế') {\n      const press = ev === 'áp chế' || !!(e && e.Trạng_thái === 'áp chế');\n      return h('section', shell('dlp-qy-blk dlp-qy-fix', (e && e.Phẩm_giai) || 'Ách', { 'data-kind': press ? 'press' : 'free' }),\n        h('header', null, h('span', { class: 'dlp-qy-k', text: press ? 'Khí vận · Áp chế' : 'Khí vận · Hoá giải' })),\n        h('h4', { class: 'dlp-qy-t' }, press ? name : h('s', { text: name })),\n        e && e.Hoá_giải && e.Hoá_giải.Điều_kiện ? h('p', { class: 'dlp-qy-eff', text: e.Hoá_giải.Điều_kiện }) : null, text);\n    }\n    if (ev === 'Kiếp_triệu') {\n      const stage = e && e.Tử_kiếp && QY_OMEN.includes(e.Tử_kiếp.Kiếp_triệu) ? e.Tử_kiếp.Kiếp_triệu : 'sắp đến', idx = QY_OMEN.indexOf(stage);\n      const warn = (qyNote(name).Cảnh_báo || [])[idx] || '';\n      return h('section', shell('dlp-qy-blk dlp-qy-omen', (e && e.Phẩm_giai) || 'Tuyệt', { 'data-stage': String(idx) }),\n        sv('svg', { class: 'dlp-qy-crack', viewBox: '0 0 120 28', 'aria-hidden': 'true' }, sv('path', { d: 'M0 16 L24 10 L42 20 L68 6 L92 18 L120 12' })),\n        h('header', null, h('span', { class: 'dlp-qy-k', text: 'Khí vận · Kiếp triệu' }),\n          h('span', { class: 'dlp-qy-st' }, QY_OMEN.map((s, i) => h('i', { class: (i <= idx ? 'on' : '') + (i === idx ? ' cur' : '') || null, text: s })))),\n        h('h4', { class: 'dlp-qy-t', 'data-text': 'Kiếp_triệu' + stage, text: 'Kiếp triệu' + stage }),\n        h('p', { class: 'dlp-qy-who' }, name, e && e.Đếm_ngược != null ? [' · ', h('b', { text: e.Đếm_ngược }), ' ngày'] : null),\n        warn ? h('p', { class: 'dlp-qy-warn', text: warn }) : null, text,\n        idx === 2 ? h('p', { class: 'dlp-qy-hint', text: 'Hoá giải:' + ((e && e.Hoá_giải && e.Hoá_giải.Điều_kiện) || 'Điều kiện không rõ') }) : null);\n    }\n    return h('section', shell('dlp-qy-line', (e && e.Phẩm_giai) || 'Bạch', { style: { display: 'block' } }), h('b', { text: name || 'Khí_vận' }), text);\n  }\n  function qyEnding(part, kit) {\n    const { meta, body } = qyHead(part.inner);\n    const E = (qyOf(kit.env && kit.env.stat) || {}).Kết_cục || {};\n    const rows = [['Nguyên_nhân_chết', meta.Nguyên_nhân_chết || E.Nguyên_nhân_chết], ['Hung_thủ', meta.Hung_thủ || E.Hung_thủ]].filter(([, v]) => v);\n    return h('section', Object.assign({ class: 'dlp dlp-qy dlp-qy-blk dlp-qy-end', 'data-tier': 'Tuyệt', 'data-writing': part.closed ? null : true }, qyPlay(kit)),\n      h('header', null, h('span', { class: 'dlp-qy-k', text: 'Khí vận đã tận' })),\n      h('h4', { class: 'dlp-qy-t' }, E.Từ_điều || 'Tử_kiếp', h('small', { text: '应验' })),\n      rows.length ? h('dl', null, rows.map(([k, v]) => [h('dt', { text: k }), h('dd', { text: v })])) : null,\n      body ? h('div', { class: 'dlp-qy-body' }, kit.sub(body)) : null,\n      part.closed ? h('p', { class: 'dlp-qy-endf', text: 'Cục diện này đã xong, sau này không tiếp tục xúc tiến nữa.' }) : null);\n  }\n  const OWN_BLOCKS = new Map([['Khí_vận', { render: qyBlock }], ['Kết_cục', { render: qyEnding }]]);\n\n  // 掩码保护：代码块、st-chatu8 生图提示词标签与配对的非斗罗容器标签原样保留，绝不拆坏\n  const escRe = (s) => String(s).replace(/[.*+?^${}()|[\\]\\\\]/gu, '\\\\$&');\n  function chatu8TagPattern() {\n    let startTag = 'image###', endTag = '###';\n    try {\n      if (typeof window !== 'undefined' && window) {\n        const ctxSettings = window.SillyTavern && typeof window.SillyTavern.getContext === 'function' && window.SillyTavern.getContext().extensionSettings;\n        const cfg = (ctxSettings && ctxSettings['st-chatu8']) || (window.extension_settings && window.extension_settings['st-chatu8']);\n        if (cfg && typeof cfg.startTag === 'string' && cfg.startTag) startTag = cfg.startTag;\n        if (cfg && typeof cfg.endTag === 'string' && cfg.endTag) endTag = cfg.endTag;\n      }\n    } catch (_) { /* 读不到扩展配置时用默认标签 */ }\n    return new RegExp(`${escRe(startTag)}[\\\\s\\\\S]*?${escRe(endTag)}`, 'gu');\n  }\n  const INLINE_HTML = new Set(['a', 'b', 'strong', 'i', 'em', 'u', 's', 'del', 'ins', 'mark', 'small', 'sub', 'sup', 'span', 'font', 'ruby', 'rt', 'rp', 'q', 'cite', 'abbr', 'kbd']);\n  const VOID_HTML = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'wbr', 'col', 'area', 'base', 'embed', 'param', 'source', 'track']);\n  const FOREIGN_TOK = /<(\\/?)([A-Za-z][\\w:-]{0,31}|[\\u4e00-\\u9fa5][\\w\\u4e00-\\u9fa5:-]{0,15})(?:\\s[^<>]*?)?(\\/?)>/gu;\n  function ownTagSet() {\n    const set = new Set(['story', 'scene', 'skill', 'content', 'updatevariable', 'inner_voice']);\n    const table = blockTable();\n    if (table) for (const k of table.keys()) if (typeof k === 'string' && k) set.add(k.toLowerCase());\n    return set;\n  }\n  function maskCode(text) {\n    let coded = String(text).replace(/(`{3,}|~{3,})[\\s\\S]*?(?:\\1|$)|`[^`\\n]*`/gu, (m) => m.replace(/[^\\n]/gu, ' '));\n    const imgRe = chatu8TagPattern();\n    coded = coded.replace(imgRe, (m) => m.replace(/[^\\n]/gu, ' '));\n    if (!coded.includes('<')) return coded;\n    const own = ownTagSet(), stack = [], spans = [];\n    FOREIGN_TOK.lastIndex = 0;\n    for (let m = FOREIGN_TOK.exec(coded); m; m = FOREIGN_TOK.exec(coded)) {\n      const closing = m[1] === '/', name = m[2].toLowerCase(), self = m[3] === '/';\n      if (self || own.has(name) || INLINE_HTML.has(name) || VOID_HTML.has(name)) continue;\n      if (!closing) { stack.push({ name, start: m.index }); continue; }\n      for (let k = stack.length - 1; k >= 0; k -= 1) {\n        if (stack[k].name !== name) continue;\n        spans.push([stack[k].start, m.index + m[0].length]);\n        stack.length = k;\n        break;\n      }\n    }\n    if (!spans.length) return coded;\n    spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);\n    let out = '', pos = 0;\n    for (const [s, e] of spans) {\n      if (e <= pos) continue;\n      if (s > pos) out += coded.slice(pos, s);\n      const from = Math.max(s, pos);\n      out += coded.slice(from, e).replace(/[^\\n]/gu, ' ');\n      pos = e;\n    }\n    return out + coded.slice(pos);\n  }\n  function blockRanges(masked) {\n    const table = blockTable();\n    if (!table) return [];\n    const names = [...table.keys()].filter((t) => typeof t === 'string' && t);\n    if (!names.length) return [];\n    const open = new RegExp(`^[ \\\\t]*<(${names.map(escRe).join('|')})(?:\\\\s[^<>]*)?>`, 'gmu');\n    const out = [];\n    for (let m = open.exec(masked); m; m = open.exec(masked)) {\n      const tag = m[1], from = m.index + m[0].length;\n      const close = new RegExp(`</${escRe(tag)}\\\\s*>`, 'u').exec(masked.slice(from));\n      const innerEnd = close ? from + close.index : masked.length, end = close ? innerEnd + close[0].length : masked.length;\n      out.push({ start: m.index, from, innerEnd, end, tag, closed: !!close });\n      open.lastIndex = end;\n    }\n    return out;\n  }\n  function pendingCut(masked) {\n    let cut = -1;\n    const lt = masked.lastIndexOf('<');\n    if (lt !== -1) {\n      const tail = masked.slice(lt).toLowerCase();\n      const table = blockTable(), tags = table ? TAGS.concat([...table.keys()]) : TAGS;\n      if (!tail.includes('>') && !/\\n/u.test(tail) && (tail === '<' || tail === '</' || tags.some((t) => `<${t}>`.startsWith(tail) || `</${t}>`.startsWith(tail)) || VOICE_HALF.test(tail))) cut = lt;\n    }\n    const brace = masked.lastIndexOf('{');\n    if (brace !== -1 && !/[}\\n]/u.test(masked.slice(brace)) && masked.length - brace <= NAME_LIMIT) cut = cut === -1 ? brace : Math.min(cut, brace);\n    const lineStart = masked.lastIndexOf('\\n') + 1;\n    const only = NAME_ONLY.exec(masked.slice(lineStart));\n    if (only && isName(only[1])) cut = cut === -1 ? lineStart : Math.min(cut, lineStart);\n    return cut;\n  }\n  function closeQuote(line, at) {\n    const open = line[at], close = CLOSE_OF[open];\n    let depth = 0;\n    for (let i = at; i < line.length; i++) {\n      const ch = line[i];\n      if (open === close) { if (i > at && ch === close) return i; }\n      else if (ch === open) depth++;\n      else if (ch === close && --depth === 0) return i;\n    }\n    return -1;\n  }\n  function sayLine(line, masked) {\n    const items = [];\n    let rest = line, restMasked = masked;\n    for (;;) {\n      const m = SAY_START.exec(restMasked);\n      if (!m || !isName(m[1])) break;\n      const quoteAt = m[0].length, end = closeQuote(restMasked, quoteAt);\n      items.push({ type: 'say', name: m[1].trim(), mood: (m[2] || '').trim(), speech: rest.slice(quoteAt + 1, end === -1 ? rest.length : end).trim(), closed: end !== -1 });\n      const after = end === -1 ? rest.length : end + 1;\n      rest = rest.slice(after); restMasked = restMasked.slice(after);\n    }\n    if (!items.length) return null;\n    if (!TRAILING.test(rest)) items.push({ type: 'text', text: rest.trim() });\n    return items;\n  }\n  function textParts(text, masked, out) {\n    let offset = 0;\n    for (const line of text.split(/(?<=\\n)/u)) {\n      const body = line.replace(/\\r?\\n$/u, '');\n      const items = sayLine(body, masked.slice(offset, offset + body.length));\n      if (items) out.push(...items, { type: 'text', text: line.slice(body.length) });\n      else out.push({ type: 'text', text: line });\n      offset += line.length;\n    }\n  }\n  const cells = (inner) => String(inner).split(/[｜|]/u).map((c) => c.trim());\n  function storyFields(inner) {\n    const out = { date: '', arc: '', no: null, title: '' };\n    const raw = String(inner).replace(/(当前(?:时间|日期)|当前篇章?|当前幕|(?:[Nn]gày|[Tt]hời gian|[Tt]hiên|[Mm]àn) hiện tại)\\s*[:：]\\s*/gu, '｜').replace(/\\s{2,}/gu, '｜');\n    for (const cell of cells(raw)) {\n      if (!cell) continue;\n      const act = /^(?:第|[Mm]àn)\\s*([0-9〇零一二两三四五六七八九十]{1,4})\\s*幕?[\\s·:：、.\\-—]*(.*)$/u.exec(cell);\n      if (act) { out.no = cnNumber(act[1]); out.title = act[2].trim(); continue; }\n      if (!out.date && /\\d+\\s*年|năm\\s*\\d+|^\\d{1,6}[-/.]\\d{1,2}[-/.]\\d{1,2}$/u.test(half(cell))) { out.date = cell; continue; }\n      const both = /^(.+?篇|[^·]+?)[\\s·]*(?:第|[Mm]àn)\\s*([0-9〇零一二两三四五六七八九十]{1,4})\\s*幕?[\\s·:：、.\\-—]*(.*)$/u.exec(cell);\n      if (both) { out.arc = both[1]; out.no = cnNumber(both[2]); out.title = both[3].trim(); continue; }\n      if (!out.arc && /篇$/u.test(cell)) { out.arc = cell; continue; }\n      if (!out.title) out.title = cell;\n    }\n    return out;\n  }\n  function storyDate(text) {\n    const m = /(前)?\\s*(\\d{1,6})\\s*[年\\-/.]\\s*(\\d{1,2})\\s*[月\\-/.]\\s*(\\d{1,2})/u.exec(__vnDate(half(text)));\n    return m ? { bc: !!m[1], y: +m[2], m: +m[3], d: +m[4] } : null;\n  }\n  function skillFields(inner) {\n    const c = cells(inner);\n    if (c.length < 2 || !c[0]) return null;\n    return c.length === 2 ? { who: c[0], kind: '', name: c[1], years: '', effect: '' } : { who: c[0], kind: c[1], name: c[2] || '', years: c[3] || '', effect: c.slice(4).join('｜') };\n  }\n  const moodKey = (m) => String(m == null ? '' : m).replace(/\\s+/gu, '');\n  function voiceRanges(text, masked) {\n    const out = [];\n    VOICE_OPEN.lastIndex = 0;\n    for (let m = VOICE_OPEN.exec(masked); m; m = VOICE_OPEN.exec(masked)) {\n      const open = text.slice(m.index, m.index + m[0].length);\n      const attr = (k) => { const r = new RegExp(`\\\\b${k}\\\\s*=\\\\s*(?:\"([^\"]*)\"|'([^']*)'|([^\\\\s\"'>]+))`, 'iu').exec(open); return r ? [r[1], r[2], r[3]].find((x) => x != null).trim() : ''; };\n      const from = m.index + m[0].length;\n      const close = /<\\/inner_voice\\s*>/iu.exec(masked.slice(from));\n      const innerEnd = close ? from + close.index : masked.length, end = close ? innerEnd + close[0].length : masked.length;\n      out.push({ start: m.index, from, innerEnd, end, voice: true, name: attr('name') || attr('role'), mood: attr('mood'), closed: !!close });\n      VOICE_OPEN.lastIndex = end;\n    }\n    return out;\n  }\n  function flatParts(text, masked, parts) {\n    const marks = [];\n    TAG_OPEN.lastIndex = 0;\n    for (let m = TAG_OPEN.exec(masked); m; m = TAG_OPEN.exec(masked)) {\n      const tag = m[1].toLowerCase(), from = m.index + m[0].length;\n      const nl = masked.indexOf('\\n', from), lineEnd = nl === -1 ? masked.length : nl;\n      const close = new RegExp(`</${tag}\\\\s*>`, 'iu').exec(masked.slice(from, lineEnd));\n      if (!close && nl === -1) { marks.push({ start: m.index, end: masked.length, part: null }); break; }\n      const innerEnd = close ? from + close.index : lineEnd, end = close ? innerEnd + close[0].length : lineEnd;\n      const inner = text.slice(from, innerEnd).trim();\n      let part = null;\n      if (tag === 'story') { const f = storyFields(inner); if (f.date || f.arc || f.no || f.title) part = { type: 'story', fields: f }; }\n      else if (tag === 'scene') { const c = cells(inner); if (c[0] || c[1]) part = { type: 'scene', place: c[0] || '', time: c.slice(1).join(' ') }; }\n      else { const f = skillFields(inner); if (f) part = { type: 'skill', ...f }; }\n      marks.push({ start: m.index, end, part });\n      TAG_OPEN.lastIndex = end;\n    }\n    let cursor = 0;\n    for (const mark of marks) {\n      textParts(text.slice(cursor, mark.start), masked.slice(cursor, mark.start), parts);\n      if (mark.part) parts.push(mark.part);\n      cursor = mark.end;\n    }\n    textParts(text.slice(cursor), masked.slice(cursor), parts);\n  }\n  function parse(raw) {\n    let text = String(raw == null ? '' : raw).replace(/<(?:zh|ja)(?:[ ][^>]*)?>[^]*?(?:<[/](?:zh|ja)[ ]*>|$)/giu, ''), masked = maskCode(text);\n    const cut = pendingCut(masked);\n    if (cut !== -1) { text = text.slice(0, cut); masked = masked.slice(0, cut); }\n    const parts = [];\n    let at = 0;\n    const ranges = blockRanges(masked).concat(voiceRanges(text, masked)).sort((a, b) => a.start - b.start);\n    for (const b of ranges) {\n      if (b.start < at) continue;\n      flatParts(text.slice(at, b.start), masked.slice(at, b.start), parts);\n      const inner = text.slice(b.from, b.innerEnd).replace(/^[ \\t]*\\r?\\n/u, '').replace(/\\s+$/u, '');\n      if (!b.voice) parts.push({ type: 'block', tag: b.tag, inner, closed: b.closed });\n      else {\n        const body = inner.replace(/^\\$\\{\\s*/u, '').replace(/\\s*\\}$/u, '').trim();\n        if (b.name && (body || !b.closed)) parts.push({ type: 'voice', name: b.name, mood: b.mood, body, closed: b.closed });\n        else flatParts(inner, maskCode(inner), parts);\n      }\n      at = b.end;\n    }\n    flatParts(text.slice(at), masked.slice(at), parts);\n    const merged = [];\n    let last = null, lastMood = '';\n    for (const part of parts) {\n      if (part.type === 'text') {\n        if (!part.text) continue;\n        const prev = merged[merged.length - 1];\n        if (prev && prev.type === 'text') prev.text += part.text; else merged.push({ ...part });\n        if (part.text.trim()) last = null;\n      } else if (part.type === 'say') {\n        const k = moodKey(part.mood), same = last === part.name;\n        merged.push({ ...part, cont: same && !(k && k !== lastMood) });\n        lastMood = k || (same ? lastMood : '');\n        last = part.name;\n      } else { merged.push(part); last = null; }\n    }\n    return { parts: merged, cut: cut !== -1 };\n  }\n  function has(text) {\n    const value = maskCode(String(text == null ? '' : text));\n    if (/<\\/?(?:story|scene|skill)\\s*>/iu.test(value)) return true;\n    if (blockRanges(value).length || /<inner_voice\\b/iu.test(value)) return true;\n    for (const m of value.matchAll(new RegExp(INLINE_NAME, 'gu'))) if (isName(m[1])) return true;\n    return pendingCut(value) !== -1;\n  }\n\n  /* ═══════════════ 3. 认人：颜色、头像、最高魂环外圈、变量档案 ═══════════════ */\n  function context(env) {\n    const stat = env.stat || null, lib = env.avatars || null;\n    const part = (stat && stat.Thời_không && stat.Thời_không.Bộ_hiện_tại) || null;\n    const hero = (stat && stat.Nhân_vật_chính) || null;\n    const idOf = (name) => (lib ? lib.identity(name, part) : String(name).trim());\n    const heroId = hero && hero.Họ_tên ? idOf(hero.Họ_tên) : null;\n    function person(name) {\n      if (!stat) return null;\n      const tries = [String(name).trim()].concat(lib ? lib.alsoKnownAs(name, part) : []);\n      for (const n of tries) {\n        if (hero && hero.Họ_tên === n) return hero;\n        if (stat.Nhân_vật && stat.Nhân_vật[n]) return Object.assign({ Họ_tên: n }, stat.Nhân_vật[n]);\n      }\n      return null;\n    }\n    function tone(name) {\n      const id = idOf(name);\n      if (heroId && id === heroId) return 'hero';\n      let hash = 2166136261;\n      for (const ch of id) { hash ^= ch.codePointAt(0); hash = Math.imul(hash, 16777619); }\n      return String((hash >>> 0) % 8);\n    }\n    const chosen = env.chosen || {};\n    function avatar(name) {\n      const n = String(name).trim(), p = person(n);\n      const canon = lib ? lib.canon(n, part) : null;\n      const mine = chosen[n] || (canon && chosen[canon]) || (p && chosen[p.Họ_tên]) || null;\n      if (mine && mine.src) return mine.src;\n      const hit = lib ? lib.pick(n, { part, age: p ? p.Tuổi : null, choice: mine && mine.pick }) || (p ? lib.pick(p.Họ_tên, { part, age: p.Tuổi, choice: mine && mine.pick }) : null) : null;\n      if (hit) return hit.src;\n      return heroId && idOf(n) === heroId ? env.persona || null : null;\n    }\n    const dress = new Map();\n    function look(name, mood, salt) {\n      if (!mood || !lib || typeof lib.expr !== 'function') return null;\n      const n = String(name).trim(), p = person(n), id = idOf(n);\n      const canonName = lib.canon(n, part);\n      const mine = chosen[n] || (canonName && chosen[canonName]) || (p && chosen[p.Họ_tên]) || null;\n      const ask = { part, age: p ? p.Tuổi : null, choice: mine && mine.pick, active: dress.has(id) ? dress.get(id) : undefined, mood, salt };\n      const hit = lib.expr(n, ask) || (p && p.Họ_tên !== n ? lib.expr(p.Họ_tên, ask) : null);\n      if (hit && hit.outfit) dress.set(id, hit.outfit);\n      return hit;\n    }\n    function rim(name) {\n      const p = person(name);\n      if (!p) return null;\n      const souls = entries(p.Võ_hồn).map(([, w]) => w);\n      const soul = souls.find((w) => w.Đang_dùng && (w.Hồn_hoàn || []).length) || souls.find((w) => (w.Hồn_hoàn || []).length);\n      if (soul) return ringLook(topRing(soul.Hồn_hoàn)).color;\n      return p.Niên_hạn_tu_vi ? ringLook({ Niên_hạn: p.Niên_hạn_tu_vi, Hung_thú: p.Hung_thú }).color : null;\n    }\n    const date = stat && stat.Thời_không ? stat.Thời_không.Ngày_thế_giới : null;\n    function shown(name) {\n      const n = String(name).trim(), p = person(n);\n      return lib && lib.persona ? lib.persona(n, { part, date, call: p && p.Họ_tên === n ? p.Cách_gọi : null }) || n : n;\n    }\n    const known = new Set(lib ? lib.names(part) : []);\n    if (hero && hero.Họ_tên) known.add(hero.Họ_tên);\n    for (const [n] of entries(stat && stat.Nhân_vật)) known.add(n);\n    const list = [...known].filter((n) => [...n].length >= 2 && !(lib && lib.ambiguous(n))).sort((a, b) => b.length - a.length);\n    const esc = (s) => s.replace(/[.*+?^${}()|[\\]\\\\]/gu, '\\\\$&');\n    const finder = new RegExp(INLINE_NAME + (list.length ? '|(' + list.map(esc).join('|') + ')' : ''), 'gu');\n    return { env, stat, lib, part, hero, heroId, idOf, person, tone, avatar, rim, finder, shown, look };\n  }\n\n  function nameGlyphs(name) {\n    const chars = [...String(name == null ? '' : name)];\n    let marked;\n    if (/^[A-Za-z]/u.test(chars[0] || '')) marked = [0];\n    else {\n      const counted = chars.map((ch, i) => (SEP.test(ch) ? -1 : i)).filter((i) => i !== -1);\n      marked = counted.length <= 1 ? counted : counted.filter((_, k) => k % 2 === 0 && k < counted.length - 1);\n    }\n    return chars.map((ch, i) => ({ ch, hi: marked.includes(i) }));\n  }\n  function nameTag(name, ctx) {\n    return h('span', { class: 'dlp-name', 'data-dlp-tone': ctx.tone(name), 'data-id': ctx.idOf(name) },\n      h('b', { text: String(name == null ? '' : name) }));\n  }\n\n  /* ═══════════════ 4. 技能签解析（查变量优先，正文补写兜底） ═══════════════ */\n  function skillKind(raw) {\n    const s = String(raw || '').replace(/\\s+/gu, '');\n    let m = /^(?:(.+?)[·・\\-—:：])?(?:第([0-9〇零一二两三四五六七八九十]+)(?:魂技|魂环技?|环)|[Hh]ồn(?:kỹ|hoàn)(?:thứ)?([0-9]+))$/u.exec(s);\n    if (m) { const n = cnNumber(m[2] || m[3]); return { kind: 'ring', soul: m[1] || null, n, label: `Hồn kỹ thứ ${n}` }; }\n    m = /^(?:(.+?)[·・\\-—:：])?(?:(?:武魂)?真身|(?:[Vv]õhồn)?[Cc]hânthân)$/u.exec(s);\n    if (m) return { kind: 'body', soul: m[1] || null, label: 'Võ hồn chân thân' };\n    if (/魂骨|[Hh]ồncốt/u.test(s)) return { kind: 'bone', part: s.replace(/(?:魂骨|[Hh]ồncốt).*$/u, '').replace(/[·・]$/u, ''), label: String(raw || '').trim() || 'Hồn cốt' };\n    if (/领域|[Ll]ĩnhvực/u.test(s)) return { kind: 'domain', label: 'Lĩnh vực' };\n    if (/融合|[Dd]unghợp/u.test(s)) return { kind: 'fusion', label: 'Kỹ năng dung hợp võ hồn' };\n    if (/魂兽|天赋|[Hh]ồnthú|[Tt]hiênphú/u.test(s)) return { kind: 'beast', label: /魂兽|[Hh]ồnthú/u.test(s) ? 'Hồn thú kỹ' : 'Thiên phú' };\n    if (/功法|心法|[Cc]ông ?pháp|[Tt]âm ?pháp/u.test(s)) return { kind: 'art', label: 'Công pháp' };\n    if (/自创|绝学|秘技|[Tt]ựsáng|[Tt]ự sáng|[Tt]uyệthọc|[Tt]uyệt học|[Bb]íkỹ|[Bb]í kỹ/u.test(s)) return { kind: 'self', label: 'Hồn kỹ tự sáng' };\n    if (/魂技|[Hh]ồnkỹ/u.test(s)) return { kind: 'ring', soul: null, n: null, label: 'Hồn kỹ' };\n    return { kind: 'other', label: String(raw || '').trim() || 'Kỹ năng' };\n  }\n  const sameName = (a, b) => !!a && !!b && (a === b || a.includes(b) || b.includes(a));\n  function findRing(p, k, name) {\n    const souls = entries(p.Võ_hồn).filter(([, w]) => w && Array.isArray(w.Hồn_hoàn));\n    const named = k.soul ? souls.filter(([n]) => sameName(n, k.soul)) : [];\n    const pool = named.length ? named : souls.slice().sort((a, b) => (b[1].Đang_dùng ? 1 : 0) - (a[1].Đang_dùng ? 1 : 0));\n    const hasSkill = (r, exact) => (r.Hồn_kỹ || []).find((s) => (exact ? s.Tên === name : sameName(s.Tên, name)));\n    for (const exact of [true, false]) {\n      if (k.n) for (const [sn, w] of pool) { const r = w.Hồn_hoàn[k.n - 1]; if (r && hasSkill(r, exact)) return { soul: sn, rings: w.Hồn_hoàn, index: k.n - 1, skill: hasSkill(r, exact) }; }\n      if (name) for (const [sn, w] of pool) { const i = w.Hồn_hoàn.findIndex((r) => hasSkill(r, exact)); if (i !== -1) return { soul: sn, rings: w.Hồn_hoàn, index: i, skill: hasSkill(w.Hồn_hoàn[i], exact) }; }\n    }\n    if (k.n) for (const [sn, w] of pool) if (w.Hồn_hoàn[k.n - 1]) return { soul: sn, rings: w.Hồn_hoàn, index: k.n - 1, skill: null };\n    return null;\n  }\n  function resolveSkill(tag, ctx) {\n    const k = skillKind(tag.kind), p = ctx.person(tag.who);\n    const said = yearsOf(tag.years);\n    const out = { who: tag.who, kind: k.kind, label: k.label, name: tag.name, sub: '', look: null, rings: null, index: -1, gold: 0, years: null, beast: '', cost: '', effect: '', extra: '', limit: '', loose: false, numeral: '' };\n    let hit = false;\n    if (p && k.kind === 'ring') {\n      const f = findRing(p, k, tag.name);\n      if (f) {\n        hit = true;\n        const r = f.rings[f.index];\n        Object.assign(out, { sub: f.soul, rings: f.rings.map(ringLook), index: f.index, look: ringLook(r), beast: r.Hồn_thú_nguồn || (r.Hồn_linh && r.Hồn_linh.Tên) || '', label: `Hồn kỹ thứ ${cnOrdinal(f.index + 1)}`, numeral: cnOrdinal(f.index + 1) });\n        if (f.skill) { out.effect = f.skill.Hiệu_quả || ''; out.cost = f.skill.Tiêu_hao || ''; if (!out.name) out.name = f.skill.Tên; }\n      }\n    } else if (p && k.kind === 'body') {\n      const souls = entries(p.Võ_hồn).filter(([, w]) => w && (w.Hồn_hoàn || []).length);\n      const f = souls.find(([n]) => k.soul && sameName(n, k.soul)) || souls.find(([n]) => sameName(n, tag.name)) || souls.find(([, w]) => w.Đang_dùng) || souls[0];\n      if (f) { hit = true; Object.assign(out, { sub: f[0], rings: f[1].Hồn_hoàn.map(ringLook), look: ringLook(topRing(f[1].Hồn_hoàn)) }); }\n    } else if (p && k.kind === 'bone') {\n      const f = entries(p.Hồn_cốt).find(([, b]) => b.Tên === tag.name || (b.Kỹ_năng || []).some((s) => s.Tên === tag.name))\n        || entries(p.Hồn_cốt).find(([part]) => k.part && (sameName(part, k.part) || (k.part === 'ngoại phụ' && part === 'ngoại phụ hai')));\n      if (f) {\n        hit = true;\n        const [part, b] = f, sk = (b.Kỹ_năng || []).find((s) => s.Tên === tag.name) || (b.Kỹ_năng || [])[0];\n        const isExt = part === 'ngoại phụ' || part === 'ngoại phụ hai';\n        Object.assign(out, { sub: b.Tên === out.name ? '' : b.Tên, label: (isExt ? 'Ngoại phụ hồn cốt' : part + 'Hồn_cốt'), look: ringLook({ Niên_hạn: b.Niên_hạn }), beast: b.Hồn_thú_nguồn || '', effect: sk ? sk.Hiệu_quả || '' : '' });\n      }\n    } else if (p && k.kind === 'domain') {\n      const f = entries(p.Lĩnh_vực).find(([n]) => sameName(n, tag.name));\n      if (f) { hit = true; Object.assign(out, { effect: f[1].Hiệu_quả || '', extra: f[1].Tầng_thứ === 'Thần_cấp' ? 'Lĩnh vực thần cấp' : '', look: f[1].Tầng_thứ === 'Thần_cấp' ? ringLook({ Thần_cấp: true }) : null, sub: f[1].Gia_thành_môi_trường || '' }); }\n    } else if (p && k.kind === 'fusion') {\n      const f = entries(p.Kỹ_năng_dung_hợp).find(([n]) => sameName(n, tag.name));\n      if (f) { hit = true; Object.assign(out, { effect: f[1].Hiệu_quả || '', partners: f[1].Cộng_sự || [], extra: f[1].Độ_khế_hợp != null ? `Độ khế hợp ${f[1].Độ_khế_hợp}%` : '' }); }\n    } else if (p && k.kind === 'self') {\n      const list = entries(p.Hồn_kỹ_tự_sáng), f = list.find(([n]) => n === tag.name) || list.find(([n]) => sameName(n, tag.name));\n      if (f) {\n        hit = true;\n        const x = f[1];\n        Object.assign(out, { effect: x.Hiệu_quả || '', cost: x.Tiêu_hao || '', sub: x.Dựa_vào || '', limit: x.Hạn_chế || '', extra: [x.Độ_thuần_thục, x.Người_sáng_tạo ? 'do ' + x.Người_sáng_tạo + ' sáng tạo' : ''].filter(Boolean).join(' · ') });\n        if (!out.name) out.name = f[0];\n      }\n    } else if (p && k.kind === 'beast') {\n      const tList = entries(p.Năng_lực_thiên_phú);\n      const f = tList.find(([n]) => n === tag.name) || tList.find(([n]) => sameName(n, tag.name));\n      if (f) {\n        hit = true;\n        out.effect = f[1].Hiệu_quả || '';\n        out.cost = f[1].Tiêu_hao || '';\n        if (!out.name) out.name = f[0];\n        if (!p.Niên_hạn_tu_vi && Array.isArray(f[1].Loại) && f[1].Loại.length) out.extra = f[1].Loại.join(' · ');\n      }\n      if (p.Niên_hạn_tu_vi) {\n        hit = true;\n        out.look = ringLook({ Niên_hạn: p.Niên_hạn_tu_vi, Hung_thú: p.Hung_thú });\n        out.sub = p.Chủng_tộc || '';\n        out.label = 'Kỹ năng hồn thú';\n      } else {\n        out.label = 'Thiên_phú';\n        out.sub = p.Chủng_tộc || '';\n      }\n    } else if (p && k.kind === 'art') {\n      const aList = entries(p.Công_pháp);\n      const f = aList.find(([n]) => n === tag.name) || aList.find(([n]) => sameName(n, tag.name));\n      if (f) {\n        hit = true;\n        const x = f[1] || {};\n        out.effect = x.Giới_thiệu || x.Hiệu_quả || '';\n        out.sub = x.Phân_loại || '';\n        out.extra = [x.Số_tầng ? (typeof x.Số_tầng === 'number' ? `thứ ${x.Số_tầng}层` : String(x.Số_tầng)) : '', x.Độ_thuần_thục || ''].filter(Boolean).join(' · ');\n        if (!out.name) out.name = f[0];\n      }\n    }\n    if (p && !hit && (k.kind === 'other' || k.kind === 'self')) {\n      const aList = entries(p.Công_pháp);\n      const fa = aList.find(([n]) => n === tag.name) || aList.find(([n]) => sameName(n, tag.name));\n      if (fa) {\n        hit = true;\n        const x = fa[1] || {};\n        out.kind = 'art';\n        out.label = 'Công_pháp';\n        out.effect = x.Giới_thiệu || x.Hiệu_quả || '';\n        out.sub = x.Phân_loại || '';\n        out.extra = [x.Số_tầng ? (typeof x.Số_tầng === 'number' ? `thứ ${x.Số_tầng}层` : String(x.Số_tầng)) : '', x.Độ_thuần_thục || ''].filter(Boolean).join(' · ');\n        if (!out.name) out.name = fa[0];\n      } else if (k.kind === 'other') {\n        const tList = entries(p.Năng_lực_thiên_phú);\n        const ft = tList.find(([n]) => n === tag.name) || tList.find(([n]) => sameName(n, tag.name));\n        if (ft) {\n          hit = true;\n          out.kind = 'beast';\n          out.label = p.Niên_hạn_tu_vi ? 'Kỹ năng hồn thú' : 'Thiên_phú';\n          out.effect = ft[1].Hiệu_quả || '';\n          out.cost = ft[1].Tiêu_hao || '';\n          out.sub = p.Chủng_tộc || '';\n          if (p.Niên_hạn_tu_vi) out.look = ringLook({ Niên_hạn: p.Niên_hạn_tu_vi, Hung_thú: p.Hung_thú });\n          else if (Array.isArray(ft[1].Loại) && ft[1].Loại.length) out.extra = ft[1].Loại.join(' · ');\n          if (!out.name) out.name = ft[0];\n        }\n      }\n    }\n    if (!out.look && said) { out.look = ringLook({ Niên_hạn: said.years, Thần_cấp: said.god }); out.loose = true; }\n    if (!out.effect && tag.effect) { out.effect = tag.effect; out.loose = true; }\n    if (!hit && !out.loose && (tag.years || tag.effect)) out.loose = true;\n    if (out.kind === 'ring' && !out.numeral) { out.numeral = k.n ? cnOrdinal(k.n) : ''; if (!out.rings && out.look) { out.rings = [out.look]; out.index = 0; } }\n    if (out.look) { out.years = out.look.years; out.gold = out.look.gold; }\n    if (out.kind === 'fusion') {\n      const mine = ctx.rim(tag.who), other = (out.partners || []).map((n) => ctx.rim(n)).find(Boolean);\n      out.pair = [mine, other || mine];\n    }\n    return out;\n  }\n\n  /* ═══════════════ 5. 渲染节点（严格对齐三张设计稿） ═══════════════ */\n  const PART_MARK = { 'Đấu La 1': 'I', 'Đấu La 2': 'II', 'Thần giới': 'Thần', 'Anh hùng truyện': 'Anh', 'Đấu La 3': 'III', 'Đấu La 4': 'IV' };\n  const two = (v) => String(v).padStart(2, '0');\n\n  function storyCard(fields, ctx, key) {\n    const act = ctx.env.acts && ctx.env.acts.resolve ? ctx.env.acts.resolve({ arc: fields.arc, no: fields.no, title: fields.title, part: ctx.part }) : null;\n    const known = !!(act && act.known);\n    const part = (act && act.part) || ctx.part;\n    const ymd = storyDate(fields.date);\n    const no = known ? act.no : fields.no;\n    const mark = PART_MARK[part] || 'Màn';\n    const t = ctx.env.playAt ? ctx.env.playAt(key) : null;\n    return h('div', { class: 'dlp dlp-story', 'data-known': String(known), 'data-play': t != null ? true : null, style: { '--dlp-t': t != null ? `-${t.toFixed(2)}s` : null } },\n      h('span', { class: 'dlp-st-mark', 'aria-hidden': 'true', text: mark }),\n      h('span', { class: 'dlp-st-main' },\n        h('span', { class: 'dlp-st-top' },\n          fields.date ? h('span', { class: 'dlp-st-date', text: ymd ? `ngày ${two(ymd.d)} tháng ${two(ymd.m)} năm ${ymd.bc ? 'trước ' : ''}${ymd.y} Đấu La lịch` : fields.date }) : null,\n          (known ? act.arc : fields.arc) ? h('span', { text: known ? act.arc : fields.arc }) : null),\n        h('strong', { class: 'dlp-st-title', text: (known ? act.title : fields.title) || (no ? `Màn ${cnOrdinal(no)}` : '') })),\n      no ? h('span', { class: 'dlp-st-no' },\n        h('span', { class: 'dlp-st-no-lbl' }, h('b', { text: `Màn ${cnOrdinal(no)}` }), known ? h('small', { text: 'thiên này' }) : null),\n        known ? h('span', { class: 'dlp-st-no-dig' }, h('em', { text: two(act.at) }), h('span', { text: '/' + two(act.of) })) : null) : null,\n      h('i', { class: 'dlp-st-div', 'aria-hidden': 'true' }));\n  }\n\n  function sceneLine(part) {\n    return h('div', { class: 'dlp dlp-scene' },\n      h('i', { class: 'dlp-sc-rule', 'aria-hidden': 'true' }),\n      h('span', { class: 'dlp-sc-tag' }, h('span', { class: 'dlp-sr', text: 'Chuyển cảnh: ' }), part.place ? h('b', { text: part.place }) : null, part.time ? h('small', { text: part.time }) : null),\n      h('i', { class: 'dlp-sc-rule', 'aria-hidden': 'true' }));\n  }\n\n  function face(name, ctx, expr) {\n    const src = (expr && expr.src) || ctx.avatar(name), rim = ctx.rim(name);\n    const glyph = () => [h('i', { class: 'dlp-face-ring', 'aria-hidden': 'true' }), h('b', { text: ([...name].find((ch) => !SEP.test(ch)) || '?').toUpperCase() })];\n    const inner = h('span', { class: 'dlp-face-in' });\n    if (!src) add(inner, glyph());\n    else {\n      const img = h('img', { src, alt: '', decoding: 'async', draggable: 'false' });\n      img.addEventListener('error', () => inner.replaceChildren(...glyph()), { once: true });\n      inner.append(img);\n    }\n    return h('span', { class: 'dlp-face', 'aria-hidden': 'true', style: { '--dlp-rim': rim } },\n      inner,\n      h('span', { class: 'dlp-face-ticks', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'), h('i')));\n  }\n\n  function sayRow(part, ctx) {\n    const me = !!ctx.heroId && ctx.idOf(part.name) === ctx.heroId;\n    const name = ctx.shown(part.name);\n    const expr = part.mood ? ctx.look(part.name, part.mood, part.speech) : null;\n    return h('div', { class: 'dlp dlp-say', 'data-side': me ? 'me' : 'them', 'data-cont': part.cont || null, 'data-dlp-tone': ctx.tone(part.name), 'data-mood': part.mood || null },\n      part.cont ? h('span', { class: 'dlp-gap', 'aria-hidden': 'true' }) : face(name, ctx, expr),\n      h('div', { class: 'dlp-col' },\n        part.cont ? h('span', { class: 'dlp-sr', text: name + '：' }) : nameTag(name, ctx),\n        h('p', { class: 'dlp-bubble' }, h('i', { class: 'dlp-say-bar', 'aria-hidden': 'true' }), part.speech, part.closed ? null : h('i', { class: 'dlp-caret', 'aria-hidden': 'true' }), h('i', { class: 'dlp-say-ul', 'aria-hidden': 'true' }))));\n  }\n\n  function voiceCard(part, ctx) {\n    const name = ctx.shown(part.name), expr = part.mood ? ctx.look(part.name, part.mood, part.body) : null;\n    const paras = part.body.split(/\\n+/u).map((t) => t.trim()).filter(Boolean);\n    return h('details', { class: 'dlp dlp-voice', 'data-dlp-tone': ctx.tone(part.name), 'data-mood': part.mood || null },\n      h('summary', { class: 'dlp-vo-h' }, face(name, ctx, expr),\n        h('span', { class: 'dlp-vo-dots', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),\n        h('span', { class: 'dlp-vo-t' }, nameTag(name, ctx), h('small', { text: ' · tiếng lòng' }))),\n      h('div', { class: 'dlp-vo-b' }, paras.map((t) => h('p', { text: t })), part.closed ? null : h('i', { class: 'dlp-caret', 'aria-hidden': 'true' })));\n  }\n\n  // 象牙暖白专属交织花环 SVG（围绕方框单字大印，颜色随本招魂环色）\n  function ivoryWreathSvg() {\n    const s = sv('svg', { class: 'dlp-sk-wreath', viewBox: '0 0 80 80', 'aria-hidden': 'true' });\n    const g = sv('g', { fill: 'none', stroke: 'var(--dlp-rcv)', 'stroke-width': 1.25, opacity: .82 });\n    g.append(\n      sv('circle', { cx: 40, cy: 40, r: 30, opacity: .45 }),\n      sv('circle', { cx: 40, cy: 40, r: 25, 'stroke-dasharray': '3 3', opacity: .55 }),\n    );\n    for (let i = 0; i < 8; i++) {\n      g.appendChild(sv('ellipse', { cx: 40, cy: 40, rx: 31, ry: 21, transform: `rotate(${i * 22.5} 40 40)`, opacity: i % 2 ? .32 : .55 }));\n    }\n    s.appendChild(g);\n    return s;\n  }\n\n  const SKILL_GLYPH = { domain: 'Vực', bone: 'Cốt', body: 'Chân', fusion: 'Dung', self: 'Sáng', beast: 'Thú', art: 'Pháp', other: 'Kỹ' };\n  function skillGlyphOf(info) {\n    if (info.kind === 'ring') return info.numeral || 'Kỹ';\n    if (info.kind === 'beast' && info.label === 'Thiên phú') return 'Phú';\n    return SKILL_GLYPH[info.kind] || 'Kỹ';\n  }\n\n  function skillCard(part, ctx, key) {\n    const info = resolveSkill(part, ctx);\n    const look = info.look;\n    const color = look && look.color ? look.color : info.kind === 'fusion' && info.pair && info.pair[0] ? info.pair[0] : (info.kind === 'self' || info.kind === 'art' || (info.kind === 'beast' && !look)) ? ctx.rim(info.who) || null : null;\n    const t = ctx.env.playAt ? ctx.env.playAt(key) : null;\n    const meta = [];\n    if (info.kind === 'body' && info.rings) {\n      meta.push(h('span', { class: 'dlp-sk-dot', 'aria-hidden': 'true' }), h('b', { text: `${info.rings.length} hồn hoàn` }));\n      if (info.years != null) meta.push(h('span', { text: 'cao nhất ' + fmtYears(info.years) }));\n    } else if (look && look.color) {\n      meta.push(h('span', { class: 'dlp-sk-dot', 'aria-hidden': 'true' }));\n      const what = info.kind === 'ring' ? 'Hồn_hoàn' : info.kind === 'bone' ? 'Hồn_cốt' : info.kind === 'beast' ? 'Tu vi' : '';\n      meta.push(h('b', { text: (what ? what + ' ' : '') + look.band }));\n      if (info.years != null) meta.push(h('span', { text: fmtYears(info.years) }));\n    }\n    if (info.beast) meta.push(h('span', { text: info.beast }));\n    if (info.gold && info.kind !== 'body') meta.push(h('span', { text: `${info.gold} đạo kim văn` }));\n    if (info.partners && info.partners.length) meta.push(h('span', {}, '搭档 ', info.partners.map((n, i) => [i ? '、' : '', nameTag(n, ctx)])));\n    if (info.extra) meta.push(h('span', { text: info.extra }));\n    if (info.cost) meta.push(h('span', { text: 'Tiêu hao: ' + info.cost }));\n    if (info.limit) meta.push(h('span', { text: '限制 ' + info.limit }));\n    if (info.kind !== 'ring' && info.kind !== 'bone' && info.kind !== 'body' && info.sub && info.kind !== 'beast' && info.kind !== 'art') meta.push(h('span', { text: (info.kind === 'domain' ? 'Gia thành môi trường: ' : info.kind === 'self' ? 'Dựa vào: ' : '') + info.sub }));\n    if (info.loose) meta.push(h('span', { class: 'dlp-sk-loose', title: 'Niên hạn hoặc hiệu quả của thẻ này lấy từ chính văn, trong biến chưa có ghi chép', text: 'Chưa vào hồ sơ' }));\n\n    return h('div', {\n      class: 'dlp dlp-skill', 'data-kind': info.kind, 'data-dark': look && look.dark ? true : null,\n      'data-play': t != null ? true : null, 'data-dlp-tone': ctx.tone(info.who),\n      style: { '--dlp-rc': color, '--dlp-t': t != null ? `-${t.toFixed(2)}s` : null },\n    },\n    h('i', { class: 'dlp-sk-rule', 'aria-hidden': 'true' }),\n    h('span', { class: 'dlp-sk-em', 'aria-hidden': 'true' },\n      h('span', { class: 'dlp-sk-box' },\n        ivoryWreathSvg(),\n        h('span', { class: 'dlp-sk-corners' }, h('i'), h('i'), h('i'), h('i')),\n        h('span', { class: 'dlp-sk-glyph', text: skillGlyphOf(info), style: { 'font-size': String(skillGlyphOf(info)).length > 3 ? '15px' : String(skillGlyphOf(info)).length > 1 ? '18px' : null } }))),\n    h('div', { class: 'dlp-sk-body' },\n      h('div', { class: 'dlp-sk-top' }, nameTag(ctx.shown(info.who), ctx),\n        (info.kind === 'ring' || info.kind === 'body' || info.kind === 'bone' || info.kind === 'beast' || info.kind === 'art') && info.sub ? h('span', { text: info.sub }) : null,\n        h('b', { class: 'dlp-sk-kind', text: info.label })),\n      h('strong', { class: 'dlp-sk-name', text: info.name || info.label }),\n      meta.length ? h('div', { class: 'dlp-sk-meta' }, meta) : null,\n      info.effect ? h('p', { class: 'dlp-sk-fx', text: info.effect }) : null),\n    h('i', { class: 'dlp-sk-sweep', 'aria-hidden': 'true' }));\n  }\n\n  /* ── 名字着色与关键节点首段汉字首字放大（Q3=A；跳过第三方按钮与生图提示词区间） ── */\n  const EXT_SKIP_SEL = 'button, .TH-render, [class*=\"custom-\"], .image-tag-button, .st-chatu8-image-button, .st-chatu8-image-span, .st-chatu8-image-container, .st-chatu8-collapse-wrapper, [data-chatu8-managed]';\n  const NAME_SKIP = `code, pre, textarea, script, style, details, summary, ${EXT_SKIP_SEL}, .dlp-story, .dlp-scene, .dlp-name, .dlp-face, .dlp-sk-meta, .dlp-sk-name, .dlp-sk-kind, .dlp-nodeco, .dlp-ctrl`;\n  function decorateNames(root, ctx) {\n    const imgRe = chatu8TagPattern();\n    const walker = document.createTreeWalker(root, 4);\n    const hits = [];\n    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.trim() && !(node.parentElement && node.parentElement.closest(NAME_SKIP))) hits.push(node);\n    for (const node of hits) {\n      const text = node.nodeValue, pieces = [];\n      const skipRanges = [];\n      imgRe.lastIndex = 0;\n      for (let im = imgRe.exec(text); im; im = imgRe.exec(text)) skipRanges.push([im.index, im.index + im[0].length]);\n      let cursor = 0;\n      ctx.finder.lastIndex = 0;\n      for (const m of text.matchAll(ctx.finder)) {\n        const name = (m[1] != null ? m[1] : m[2] || '').trim();\n        if (!name || (m[1] != null && !isName(name))) continue;\n        const ms = m.index, me = ms + m[0].length;\n        if (skipRanges.some(([s, e]) => ms < e && me > s)) continue;\n        pieces.push(text.slice(cursor, ms), nameTag(name, ctx));\n        cursor = me;\n      }\n      if (!pieces.length) continue;\n      pieces.push(text.slice(cursor));\n      node.replaceWith(...pieces.filter((p) => p !== ''));\n    }\n  }\n  function markLeadParagraphs(holder) {\n    const imgRe = chatu8TagPattern();\n    let wantLead = true;\n    for (const node of [...holder.children]) {\n      if (node.classList && (node.classList.contains('dlp-story') || node.classList.contains('dlp-skill') || node.classList.contains('dlp-scene') || node.classList.contains('dlp-qy-blk') || node.classList.contains('dlp-block'))) {\n        wantLead = true;\n        continue;\n      }\n      if (node.classList && (node.classList.contains('dlp-say') || node.classList.contains('dlp-voice') || node.classList.contains('TH-render'))) {\n        wantLead = false;\n        continue;\n      }\n      if (wantLead && node.tagName === 'P' && !node.classList.contains('dlp') && !node.closest(EXT_SKIP_SEL) && !node.querySelector(EXT_SKIP_SEL)) {\n        const txt = (node.textContent || '').trim();\n        imgRe.lastIndex = 0;\n        if (txt.length >= 12 && /^[\\u4e00-\\u9fa5]/u.test(txt) && !imgRe.test(txt)) {\n          node.classList.add('dlp-lead');\n          wantLead = false;\n        }\n      }\n    }\n  }\n\n  function blockEl(part, env, key) {\n    const table = blockTable(), spec = table && table.get(part.tag);\n    const sub = (text) => build(String(text == null ? '' : text), env);\n    if (spec && typeof spec.render === 'function') {\n      try {\n        const out = spec.render(part, { h, sv, sub, env, key, playAt: env.playAt ? () => env.playAt(key) : () => null });\n        if (out && out.nodeType) return out;\n      } catch (e) { console.error(`[Chính văn bản thể] Nhãn khối <${part.tag}> chưa vẽ ra được, hiển thị theo chính văn bình thường`, e); }\n    }\n    return h('div', { class: 'dlp dlp-block', 'data-tag': part.tag }, sub(part.inner));\n  }\n\n  const SLOT = /DLPSLOT(\\d+)Q/gu;\n  function build(text, env) {\n    const ctx = context(env || {});\n    const { parts } = parse(text);\n    const made = [];\n    let source = '', skills = 0, stories = 0, blocksSeen = 0;\n    for (const part of parts) {\n      if (part.type === 'text') { source += part.text; continue; }\n      const floor = env && env.floor != null ? env.floor : '';\n      const el = part.type === 'story' ? storyCard(part.fields, ctx, `${floor}:st${stories++}`)\n        : part.type === 'scene' ? sceneLine(part)\n        : part.type === 'skill' ? skillCard(part, ctx, `${floor}:${skills++}:${part.who}:${part.name}`)\n        : part.type === 'block' ? blockEl(part, env, `${floor}:b${blocksSeen++}:${part.tag}`)\n        : part.type === 'voice' ? voiceCard(part, ctx)\n        : sayRow(part, ctx);\n      source += `\\n\\nDLPSLOT${made.length}Q\\n\\n`;\n      made.push(el);\n    }\n    const holder = document.createElement('div');\n    if (source.trim()) holder.innerHTML = env && env.format ? env.format(source) : '';\n    const placed = new Set();\n    const take = (i) => { const el = made[+i]; if (!el || placed.has(el)) return null; placed.add(el); return el; };\n    const SLOT_SKIP = 'code, pre, textarea, script, style';\n    const walker = document.createTreeWalker(holder, 4), hits = [];\n    for (let node = walker.nextNode(); node; node = walker.nextNode()) if (node.nodeValue.includes('DLPSLOT') && !(node.parentElement && node.parentElement.closest(SLOT_SKIP))) hits.push(node);\n    for (const node of hits) {\n      const tokens = [...node.nodeValue.matchAll(SLOT)], parent = node.parentElement;\n      if (tokens.length === 1 && parent && parent !== holder && parent.textContent.trim() === tokens[0][0]) { const el = take(tokens[0][1]); if (el) parent.replaceWith(el); else parent.remove(); continue; }\n      const out = [];\n      let cursor = 0;\n      for (const tk of tokens) { out.push(node.nodeValue.slice(cursor, tk.index)); const el = take(tk[1]); if (el) out.push(el); cursor = tk.index + tk[0].length; }\n      out.push(node.nodeValue.slice(cursor));\n      node.replaceWith(...out.filter((p) => p !== ''));\n    }\n    if (placed.size < made.length && env && env.format) {\n      holder.replaceChildren();\n      let i = 0;\n      for (const part of parts) {\n        if (part.type !== 'text') { holder.append(made[i++]); continue; }\n        if (!part.text.trim()) continue;\n        const box = document.createElement('div');\n        box.innerHTML = env.format(part.text);\n        holder.append(...box.childNodes);\n      }\n    }\n    for (const el of made) if (!holder.contains(el)) holder.append(el);\n    decorateNames(holder, ctx);\n    markLeadParagraphs(holder);\n    if (env && env.streaming) {\n      const last = holder.lastElementChild;\n      if (last && last.tagName === 'P' && !last.classList.contains('dlp') && !last.querySelector('.dlp-caret')) {\n        last.append(h('i', { class: 'dlp-caret', 'aria-hidden': 'true' }));\n      }\n    }\n    return [...holder.childNodes];\n  }\n\n  /* ═══════════════ 6. 画卷背景装饰与右上角 Aa 控制浮层 ═══════════════ */\n  let ornUid = 0;\n  function createOrnaments() {\n    const gid = 'dlp-pg-' + (++ornUid);\n    const ivoryAstro = (cls) => sv('svg', { class: cls, viewBox: '0 0 160 160', 'aria-hidden': 'true' },\n      sv('g', { fill: 'none', stroke: '#B89352', 'stroke-width': .9 },\n        sv('circle', { cx: 80, cy: 80, r: 66 }), sv('circle', { cx: 80, cy: 80, r: 52, 'stroke-dasharray': '2 4' }),\n        sv('circle', { cx: 80, cy: 80, r: 34 }),\n        sv('line', { x1: 80, y1: 6, x2: 80, y2: 154, opacity: .6 }),\n        sv('line', { x1: 6, y1: 80, x2: 154, y2: 80, opacity: .6 }),\n        sv('path', { d: 'M80 28 L85 75 L132 80 L85 85 L80 132 L75 85 L28 80 L75 75 Z', fill: 'rgba(184,147,82,.10)' })));\n    const seal = sv('svg', { class: 'dlp-orn-seal', viewBox: '0 0 36 36', 'aria-hidden': 'true' },\n      sv('rect', { x: 2, y: 2, width: 32, height: 32, rx: 3, fill: 'none', stroke: '#B8473C', 'stroke-width': 1.8 }),\n      sv('text', { x: 18, y: 23, 'text-anchor': 'middle', fill: '#B8473C', 'font-size': 8, 'font-family': 'Noto Serif SC, serif', 'font-weight': 700, text: 'Quyển' }));\n    const p1 = sv('svg', { class: 'dlp-orn-p1', viewBox: '0 0 300 220', 'aria-hidden': 'true' },\n      sv('defs', null,\n        sv('linearGradient', { id: gid, x1: 0, y1: 0, x2: 1, y2: 1 },\n          sv('stop', { offset: '0%', 'stop-color': '#5EC8FF', 'stop-opacity': '.34' }),\n          sv('stop', { offset: '50%', 'stop-color': '#A682FF', 'stop-opacity': '.14' }),\n          sv('stop', { offset: '100%', 'stop-color': '#F278A8', 'stop-opacity': '.04' }))),\n      sv('polygon', { points: '120,0 300,0 240,128', fill: `url(#${gid})`, stroke: 'rgba(150,210,255,.26)', 'stroke-width': .8 }),\n      sv('polygon', { points: '220,30 300,90 265,215 170,130', fill: 'rgba(166,130,255,.07)', stroke: 'rgba(242,120,168,.24)', 'stroke-width': .8 }),\n      sv('polygon', { points: '250,0 300,0 300,82', fill: 'rgba(95,228,196,.12)', stroke: 'rgba(255,255,255,.2)', 'stroke-width': .6 }));\n    const p2 = sv('svg', { class: 'dlp-orn-p2', viewBox: '0 0 240 190', 'aria-hidden': 'true' },\n      sv('polygon', { points: '240,30 240,190 90,190 165,98', fill: 'rgba(94,200,255,.07)', stroke: 'rgba(140,210,255,.22)', 'stroke-width': .8 }),\n      sv('polygon', { points: '140,190 240,118 240,190', fill: 'rgba(242,198,109,.06)', stroke: 'rgba(242,198,109,.2)', 'stroke-width': .7 }));\n    const p3 = sv('svg', { class: 'dlp-orn-p3', viewBox: '0 0 110 160', 'aria-hidden': 'true' },\n      sv('polygon', { points: '0,16 74,78 0,144', fill: 'rgba(166,130,255,.06)', stroke: 'rgba(166,130,255,.22)', 'stroke-width': .8 }));\n    return h('div', { class: 'dlp-orn', 'aria-hidden': 'true' },\n      h('div', { class: 'dlp-orn-ivory' }, ivoryAstro('dlp-orn-tr'), ivoryAstro('dlp-orn-bl'), seal),\n      h('div', { class: 'dlp-orn-prism' }, p1, p2, p3));\n  }\n\n  const OWNER_TOKEN = {};\n  let openKey = null;\n  function createPopover() {\n    const themeBtns = [\n      ['ivory', 'Trắng ngà ấm', '#EFE5CE'],\n      ['minimal', 'Trắng tối giản', '#FFFFFF'],\n      ['prism', 'Lăng kính quang học', '#161E30'],\n    ].map(([k, lbl, sw]) => h('button', { type: 'button', 'data-dlp-act': 'theme', 'data-k': k }, h('i', { class: 'dlp-cp-sw', style: { background: sw } }), lbl));\n\n    const bgBtns = [\n      ['card', 'Nền cuộn tranh'],\n      ['native', 'Nền gốc'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'bg', 'data-bg': k }, lbl));\n\n    const fsLabel = h('b', { 'data-dlp-fs-lbl': '1', text: '15px' });\n    const fsSlider = h('input', { type: 'range', 'data-dlp-act': 'fs-range', min: '13', max: '20', step: '1', value: '15', 'aria-label': 'Cỡ chữ chính văn' });\n    const fsMinus = h('button', { type: 'button', 'data-dlp-act': 'fs-dec', 'aria-label': 'Giảm cỡ chữ' }, 'A-');\n    const fsPlus = h('button', { type: 'button', 'data-dlp-act': 'fs-inc', 'aria-label': 'Tăng cỡ chữ' }, 'A+');\n\n    const avLabel = h('b', { 'data-dlp-av-lbl': '1', text: '64px' });\n    const avSlider = h('input', { type: 'range', 'data-dlp-act': 'av-range', min: '40', max: '96', step: '2', value: '64', 'aria-label': 'Kích thước avatar chính văn' });\n    const avMinus = h('button', { type: 'button', 'data-dlp-act': 'av-dec', 'aria-label': 'Thu nhỏ avatar' }, '−');\n    const avPlus = h('button', { type: 'button', 'data-dlp-act': 'av-inc', 'aria-label': 'Phóng to avatar' }, '+');\n\n    const fontBtns = [\n      ['serif', 'Chữ có chân'],\n      ['sans', 'Chữ không chân'],\n      ['kai', 'Chữ viết tay'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'font', 'data-k': k }, lbl));\n\n    const motionBtns = [\n      ['full', 'hoàn chỉnh'],\n      ['reduced', 'Giảm'],\n      ['off', 'Tắt'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'motion', 'data-k': k }, lbl));\n\n    const sayStyleBtns = [\n      ['editorial', 'Cuộn sách không khung'],\n      ['classic', 'Bóng thoại kinh điển'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'say-style', 'data-k': k }, lbl));\n\n    const quoteBtns = [\n      ['single', 'Dấu ngoặc đơn'],\n      ['double', 'Dấu ngoặc kép'],\n      ['off', 'Tắt'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'quote', 'data-k': k }, lbl));\n\n    const heroBtns = [\n      ['left', 'Nhân vật chính bên trái'],\n      ['right', 'Nhân vật chính bên phải'],\n    ].map(([k, lbl]) => h('button', { type: 'button', 'data-dlp-act': 'hero-align', 'data-k': k }, lbl));\n\n    return h('div', { class: 'dlp-ctrl-pop', role: 'dialog', 'aria-label': 'Cài đặt cuộn tranh chính văn' },\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: 'Chủ đề chính văn' })), h('div', { class: 'dlp-cp-seg' }, themeBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: 'Nền chính văn' })), h('div', { class: 'dlp-cp-seg dlp-cp-seg--2' }, bgBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: 'Kiểu đối thoại' })), h('div', { class: 'dlp-cp-seg dlp-cp-seg--2' }, sayStyleBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: 'Cỡ chữ đọc' }), fsLabel), h('div', { class: 'dlp-cp-size' }, fsMinus, fsSlider, fsPlus)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: 'Kích thước avatar' }), avLabel), h('div', { class: 'dlp-cp-size' }, avMinus, avSlider, avPlus)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: 'Dấu ngoặc đối thoại' })), h('div', { class: 'dlp-cp-seg' }, quoteBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: 'Hướng đối thoại' })), h('div', { class: 'dlp-cp-seg dlp-cp-seg--2' }, heroBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: 'Kiểu phông chữ' })), h('div', { class: 'dlp-cp-seg' }, fontBtns)),\n      h('div', { class: 'dlp-cp-row' }, h('div', { class: 'dlp-cp-hd' }, h('span', { text: 'Hiệu ứng động vi mô' })), h('div', { class: 'dlp-cp-seg' }, motionBtns)));\n  }\n  function closeAllPopovers(except) {\n    if (!except) openKey = null;\n    if (typeof document === 'undefined') return;\n    for (const c of document.querySelectorAll('.dlp-ctrl.open')) {\n      if (c === except) continue;\n      c.classList.remove('open');\n      const b = c.querySelector('.dlp-ctrl-btn');\n      if (b) b.setAttribute('aria-expanded', 'false');\n      const pop = c.querySelector(':scope > .dlp-ctrl-pop');\n      if (pop) pop.remove();\n      const box = c.closest('[data-dlp-theme]');\n      if (box && box !== document.documentElement) delete box.dataset.dlpOpen;\n    }\n  }\n  function openToolbar(wrap, prefs) {\n    if (!wrap) return;\n    closeAllPopovers(wrap);\n    if (!wrap.querySelector(':scope > .dlp-ctrl-pop')) wrap.append(createPopover());\n    wrap.classList.add('open');\n    const b = wrap.querySelector('.dlp-ctrl-btn');\n    if (b) b.setAttribute('aria-expanded', 'true');\n    const box = wrap.closest('[data-dlp-theme]');\n    if (box && box !== document.documentElement) box.dataset.dlpOpen = '1';\n    openKey = box && box.dataset ? box.dataset.dlpKey || null : null;\n    syncToolbarDom(wrap, prefs || getPrefs());\n  }\n  function bindDocEvents() {\n    if (typeof document === 'undefined' || !document || typeof document.addEventListener !== 'function' || typeof window === 'undefined' || !window) return;\n    if (window.__DL_PROSE_CLOSE__) {\n      if (window.__DL_PROSE_CLOSE__.owner === OWNER_TOKEN) return;\n      try { if (typeof window.__DL_PROSE_CLOSE__.off === 'function') window.__DL_PROSE_CLOSE__.off(); } catch (_) { /* ignore */ }\n    }\n    const targetEl = (e) => (e && e.target ? (e.target.nodeType === 1 ? e.target : e.target.parentElement) : null);\n    const onClick = (e) => {\n      const t = targetEl(e);\n      if (!t || !t.closest) { closeAllPopovers(null); return; }\n      const toggleBtn = t.closest('.dlp-ctrl-btn');\n      if (toggleBtn) {\n        const wrap = toggleBtn.closest('.dlp-ctrl');\n        if (!wrap) return;\n        e.preventDefault();\n        e.stopPropagation();\n        if (wrap.classList.contains('open')) closeAllPopovers(null);\n        else openToolbar(wrap, getPrefs());\n        return;\n      }\n      const actBtn = t.closest('.dlp-ctrl-pop button[data-dlp-act]');\n      if (actBtn) {\n        e.preventDefault();\n        e.stopPropagation();\n        const act = actBtn.dataset.dlpAct;\n        if (act === 'theme' && actBtn.dataset.k) setPrefs({ theme: actBtn.dataset.k });\n        else if (act === 'bg') setPrefs({ nativeBg: actBtn.dataset.bg === 'native' });\n        else if (act === 'font' && actBtn.dataset.k) setPrefs({ font: actBtn.dataset.k });\n        else if (act === 'motion' && actBtn.dataset.k) setPrefs({ motion: actBtn.dataset.k });\n        else if (act === 'say-style' && actBtn.dataset.k) setPrefs({ sayStyle: actBtn.dataset.k });\n        else if (act === 'quote' && actBtn.dataset.k) setPrefs({ quote: actBtn.dataset.k });\n        else if (act === 'hero-align' && actBtn.dataset.k) setPrefs({ heroAlign: actBtn.dataset.k });\n        else if (act === 'fs-dec') setPrefs({ fontSize: getPrefs().fontSize - 1 });\n        else if (act === 'fs-inc') setPrefs({ fontSize: getPrefs().fontSize + 1 });\n        else if (act === 'av-dec') setPrefs({ avatarSize: getPrefs().avatarSize - 4 });\n        else if (act === 'av-inc') setPrefs({ avatarSize: getPrefs().avatarSize + 4 });\n        return;\n      }\n      if (t.closest('.dlp-ctrl')) return;\n      closeAllPopovers(null);\n    };\n    const onRange = (e) => {\n      const t = targetEl(e);\n      if (!t || !t.matches) return;\n      if (t.matches('.dlp-ctrl-pop input[data-dlp-act=\"fs-range\"]')) setPrefs({ fontSize: Number(t.value) });\n      else if (t.matches('.dlp-ctrl-pop input[data-dlp-act=\"av-range\"]')) setPrefs({ avatarSize: Number(t.value) });\n    };\n    const onKey = (e) => { if (e.key === 'Escape') closeAllPopovers(null); };\n    // 捕获阶段监听 click：即使原生酒馆开了 .TH-streaming 克隆或外挂拦截气泡点击，Aa 控件照样 100% 响应\n    document.addEventListener('click', onClick, true);\n    document.addEventListener('input', onRange, true);\n    document.addEventListener('change', onRange, true);\n    document.addEventListener('keydown', onKey);\n    window.__DL_PROSE_CLOSE__ = {\n      owner: OWNER_TOKEN,\n      off() {\n        document.removeEventListener('click', onClick, true);\n        document.removeEventListener('input', onRange, true);\n        document.removeEventListener('change', onRange, true);\n        document.removeEventListener('keydown', onKey);\n        if (window.__DL_PROSE_CLOSE__ && window.__DL_PROSE_CLOSE__.owner === OWNER_TOKEN) delete window.__DL_PROSE_CLOSE__;\n      },\n    };\n  }\n  bindDocEvents();\n\n  function createToolbar() {\n    bindDocEvents();\n    // 默认只放轻量 Aa 按钮（文字直落 <button> 内部，不被 st-chatu8 等文本扫描插件误当正文；点开时再挂载浮层）\n    return h('div', { class: 'dlp-ctrl' },\n      h('button', {\n        type: 'button', class: 'dlp-ctrl-btn', 'data-dlp-act': 'toggle', 'aria-haspopup': 'dialog', 'aria-expanded': 'false',\n        title: 'Cài đặt giao diện chính văn (Chủ đề · Nền · Cỡ chữ · Avatar · Phông chữ · Động thái)',\n      }, h('i', { class: 'dlp-ctrl-dot', 'aria-hidden': 'true' }), 'Aa'));\n  }\n\n  // 给正文画卷容器挂载三主题属性、背景装饰与右上角 Aa 控件；传 null 摘除\n  function look(el, o) {\n    if (!el) return;\n    if (!o) {\n      delete el.dataset.dlpTheme; delete el.dataset.dlpMotion; delete el.dataset.dlpSurface; delete el.dataset.dlpHost; delete el.dataset.dlpFont; delete el.dataset.dlpBg; delete el.dataset.dlpOpen; delete el.dataset.dlpQuote; delete el.dataset.dlpHero; delete el.dataset.dlpSay; delete el.dataset.dlpFb;\n      el.style.removeProperty('--dlp-fs');\n      el.style.removeProperty('--dlp-av');\n      const orn = el.querySelector(':scope > .dlp-orn'); if (orn) orn.remove();\n      const ctrl = el.querySelector(':scope > .dlp-ctrl'); if (ctrl) ctrl.remove();\n      return;\n    }\n    const p = normPrefs(Object.assign(getPrefs(), o));\n    const hostSurf = (o.hostSurface === 'dark' || o.hostSurface === 'light') ? o.hostSurface : detectNativeSurface();\n    const surf = p.nativeBg\n      ? ((o.surface === 'dark' || o.surface === 'light') ? o.surface : hostSurf)\n      : (p.theme === 'prism' ? 'dark' : 'light');\n    if (el.dataset.dlpTheme !== p.theme) el.dataset.dlpTheme = p.theme;\n    if (el.dataset.dlpFont !== p.font) el.dataset.dlpFont = p.font;\n    if (el.dataset.dlpMotion !== p.motion) el.dataset.dlpMotion = p.motion;\n    if (el.dataset.dlpQuote !== p.quote) el.dataset.dlpQuote = p.quote;\n    if (el.dataset.dlpHero !== p.heroAlign) el.dataset.dlpHero = p.heroAlign;\n    if (el.dataset.dlpSay !== p.sayStyle) el.dataset.dlpSay = p.sayStyle;\n    if (o.fbTheme && el.dataset.dlpFb !== o.fbTheme) el.dataset.dlpFb = o.fbTheme;\n    if (el.dataset.dlpSurface !== surf) el.dataset.dlpSurface = surf;\n    if (el.dataset.dlpHost !== hostSurf) el.dataset.dlpHost = hostSurf;\n    if (p.nativeBg) { if (el.dataset.dlpBg !== 'native') el.dataset.dlpBg = 'native'; }\n    else if (el.dataset.dlpBg != null) delete el.dataset.dlpBg;\n    const fsVal = p.fontSize + 'px', avVal = p.avatarSize + 'px';\n    if (el.style.getPropertyValue('--dlp-fs') !== fsVal) el.style.setProperty('--dlp-fs', fsVal);\n    if (el.style.getPropertyValue('--dlp-av') !== avVal) el.style.setProperty('--dlp-av', avVal);\n    if (typeof document !== 'undefined') {\n      if (document.documentElement.dataset.dlpRoot !== p.theme) document.documentElement.dataset.dlpRoot = p.theme;\n      if (document.documentElement.dataset.dlpHost !== hostSurf) document.documentElement.dataset.dlpHost = hostSurf;\n      if (p.nativeBg) { if (document.documentElement.dataset.dlpBg !== 'native') document.documentElement.dataset.dlpBg = 'native'; }\n      else if (document.documentElement.dataset.dlpBg != null) delete document.documentElement.dataset.dlpBg;\n      if (!el.querySelector(':scope > .dlp-orn')) el.prepend(createOrnaments());\n      let ctrl = el.querySelector(':scope > .dlp-ctrl');\n      if (!ctrl) {\n        ctrl = createToolbar();\n        el.append(ctrl);\n        if (openKey && el.dataset.dlpKey === openKey) openToolbar(ctrl, p);\n      } else if (ctrl.classList.contains('open')) syncToolbarDom(ctrl, p);\n    }\n  }\n  const themeOf = () => getPrefs().theme;\n  function detach() {\n    if (typeof window !== 'undefined' && window.__DL_PROSE_CLOSE__ && typeof window.__DL_PROSE_CLOSE__.off === 'function') {\n      window.__DL_PROSE_CLOSE__.off();\n    }\n    openKey = null;\n  }\n\n  window.DLProse = {\n    build, has, look, getPrefs, setPrefs, detach, THEMES, SAY_STYLES, BUB_THEMES, fallbackBubbleTheme, themeOf,\n    pure: { parse, nameGlyphs, cnNumber, yearsOf, fmtYears, ringLook, skillKind, resolveSkill, context, storyFields, normPrefs, fallbackBubbleTheme },\n  };\n})();";
const DL_ACTS = [["Đấu La 1","Thánh Hồn Thôn",["Chuyển sinh từ vách núi, bước vào phong ba","Giáo hoàng đổi ngôi, tứ tộc lưu lạc","Thù cũ phong hào, độc ngầm hoàng thất","Ấu tử thí luyện, song hồn sơ tỉnh"]],["Đấu La 1","Nặc Đinh",["Bái sư kết bạn, cùng vào hồn đồ","Cha gửi con, huynh muội nhận nhau","Sáu năm học hành, các phe ngầm động"]],["Đấu La 1","Học viện Quái Vật",["Giao phong ở Tác Thác, vượt ải nhập học","Kiêu ngạo vấp ngã, trận đấu hồn đầu tiên"]],["Đấu La 1","Rừng Tinh Đấu",["Xúc xích tấn giai, tranh hồn hoàn rắn","Đuổi theo em gái, săn nhện, ngoại phụ hồn cốt"]],["Đấu La 1","Đấu hồn Tác Thác",["Cùng gánh gánh nặng, cùng qua khổ luyện","Thất Quái đeo mặt nạ nghênh chiến Hoàng Đấu","Sư môn trùng phùng, mưu tính viễn hành"]],["Đấu La 1","Học viện Thiên Đấu",["Biệt viện viễn hành, bị đuổi khỏi hoàng thành","Cầu sinh trong độc cốc, thầy cô tới cứu","Nửa năm trị độc, mang tiên thảo trở về","Cửu Bảo kinh tông, Lực Vương bại trận","Hắc chuỳ nhận chủ, ký ước ám khí","Gửi tình đêm trăng, lên đường săn hồn","Độc trận dụ thú, hồn hoàn vạn năm"]],["Đấu La 1","Đại hội Tinh Anh",["Khai mạc dương uy, kết giao thái tử","Khống chế đội phá giáp, Tàn Mộng mai phục","Giữ kín hồn cốt, lại thắng Sí Hỏa","Phá ảo trận, vượt qua vòng loại","Nhu kỹ khai ngộ, trận đầu sau khi tấn cấp","Phượng Hoàng dương uy, Lôi Đình kịch chiến","Hắc chuỳ phá gió, tới thành gặp phục kích"]],["Đấu La 1","Chung kết Võ Hồn Thành",["Tử cục Tinh La, Thất Quái cùng phá","Tam cường tranh trước, chân thân phá cục","Lật ngược đoạt quán quân, thân phận chấn động"]],["Đấu La 1","Sát Lục Chi Đô",["Ly biệt vào cốc, phong hồn rèn luyện","Thác cạn hoàng tỉnh, bước vào Sát Đô","Trăm trận toàn thắng, kết minh lại xông huyết lộ","Từ huyết hồ trở về, Nguyệt Hiên gột tâm","Lại săn hồn, về cốc biết người thân"]],["Đấu La 1","Trở về Hạo Thiên",["Trả cốt về tông, lập ước Thiết Sách","Năm năm trùng tụ, tông môn biến cố","Chôn cốt lập thệ, một mình tìm Vũ","Song Vương bị vây, huyết tế cứu tình","Hồi sinh có hy vọng, về trường gặp thầy"]],["Đấu La 1","Đường Môn dị giới",["Nhận lại người yêu, lập chí Đường Môn","Xa tới tứ tộc, Ngự tộc gia nhập Đường Môn","Cậu ông nhận thân, phá thương hợp lưu","Bạn cũ tranh viện, chỉnh bị mua sắm","Thần Tượng gia nhập, mang bảo vật về thành","Bệnh đế nguy kịch, vạch mặt thái tử","Hộ đế phá vây, loạn quân tan rã","Cùng ra hải đảo, giao phó tông môn","Đính hôn trước mặt mẹ, bái sư nhận bảo","Tây hành gặp sói, tới hải thành"]],["Đấu La 1","Hải Thần Đảo",["Thử nước chuẩn bị ra khơi, hải tặc dụ kình","Thất lạc được cứu, trùng tụ trên đảo","Từ biệt Cát Tường, lên đảo nhận khảo","Cửu khảo giáng lâm, sơ thám thần giai","Khổ tu thần hoàn, sắp đột phá","Hợp lực lên đỉnh, lại đón vòng biển","Luyện chiến biển cá mập, Phượng Hoàng thất thủ","Phá biển qua ải, sóng dữ rèn thân","Huyết chiến cá mập và kình, Hải Quang sơ thành","Tích lực chuẩn bị, mở đầu thất trụ","Liên chiến thất trụ, người cá bày cục","Chuỳ Long định ước, tế ti sát cục","Mượn lực thoát thân, thần kích nhận chủ"]],["Đấu La 1","Hồi sinh trở về",["Đế quốc biến cục, giết vương nhận thân","Song Vương hiến tế, Tiểu Vũ hồi hồn","Hai nơi quyết biệt, cha mẹ hồi sinh","Trở về tông môn, rửa oan cho cha"]],["Đấu La 1","Thánh chiến Gia Lăng Quan",["Đế Sư về quân, lo giữ đường lương","Chặn lương phá địch, đại quân sơ thắng","Bị thương lui địch, lại mưu công quan","Phá cổng gặp viện, chuỳ của cha cứu quân","Đình binh cầu thần, truyền thừa Thiên Sứ","Tổ tế thành thần, săn hồn hoàn trong rừng","Nuốt nhện săn kiến, Thiên Sứ chặn đường","Nổ hoàn đánh cược, Quan Âm phá thần","Nhật kiếm truy sát, trùng tụ bên biển","Kịch chiến ma kình, hoàn thành tám khảo","Viếng tổ từ tế, bước vào thần điện","Trải hết thất tình, Hải Thần tái hiện","Thần chiến bên bờ biển, song phụ được chọn","Cửu hoàn đủ cả, Thiên Sứ giữ quan","Hải Thần lâm quân, Thất Quái phá quan","Thần chiến phá địch, Hải Vũ nạp hàng","La Sát phản công, Hải Thần vẫn thân","Thần hồn bế quan, hai thần cùng tồn","Bốn ước chấm dứt chiến tranh, làng cũ lưu danh"]],["Đấu La 2","Thiếu niên Linh Mâu",["Thiếu niên rời phủ vào Đường Môn"]],["Đấu La 2","Tân sinh Sử Lai Khắc",["Nhập học ở chung phòng, đấu hồn lần đầu","Tẩy tuỷ lập đội, vượt khảo hạch","Hồn lực tương thông, kết Hạo Đông","Hoàng kim sơ hiện, tranh hồn cốt","Sư môn tranh nhân tài, chuẩn bị chung kết","Đoạt quán quân chia cốt, nhập hồn đạo","Mới học hồn đạo, vượt qua thù cũ","Hồn đạo thành khí và kỳ nghỉ"]],["Đấu La 2","Chuyến đi Cực Bắc",["Băng Đế đổi cốt, thành song hồn","Về muộn, lại bái hai thầy","Mô phỏng hồng hoàn chấn động trường thi","Cực băng điểm tuyệt đối, tranh quy thuộc"]],["Đấu La 2","Đội dự bị Sử Lai Khắc",["Song hệ cùng dưỡng, gặp chặn giết","Tụ bảo tôi thể, thành dự bị","Đối kháng hỗn biên, nắm chủ khống","Giám sát xuất chinh, gặp cha ruột","Thi bạo gãy cánh, tới Tinh La"]],["Đấu La 2","Đại hội đầu tiên",["Trận tàn khuyết đầu tiên, dương danh Đường Môn","Cá nhân liên thắng, mua hồn khí","Đao hung Sinh Linh và cường địch","Chính Thiên nghịch chiến, Hạo Thiên lộ diện","Hiểm hậu bênh con, chuẩn bị Đấu Linh","Bảo vật đỉnh cấp gây tranh đoạt","Đổi khí bằng bảo vật, thắng Đấu Linh","Sinh Linh mở mắt, chiến Tinh La","Băng Kim hộ tỷ, đẩy lui Bản Thể","Chung kết lộ cục, chiến Nhật Nguyệt","Huyết chiến Huyền Vũ, phá Băng Thiềm","Hắc Hoàng Nghê Thường đoạt quế quan","Đường về quán quân, ngầm dâng sóng"]],["Đấu La 2","Lịch luyện Tinh Đấu",["Thất Quái trọn đời, Đường Nhã biến cố","Bái sư giải độc, mời Hồng Trần","Băng bạo săn gấu, dung hợp Khủng Trảo","Người thú gặp nhau, mở ra vận mệnh","Phong hoàn khai nhãn, thử đơn binh","Trường tu biệt thầy, nhận di mệnh","Bế quan tiếc biệt, đi giao lưu"]],["Đấu La 2","Giao lưu Minh Đô",["Kiểm tra thể chất lập ước, thầy trò gặp nhau","Tình cũ bên đồ nướng, sói vây bắt đầu","Ngân lang lấy hoàn, liều thân hộ bạn","Tư hình hoàng thất, Quất từ biệt","Tập kích ngầm Minh Đức, đoạt Cự Nhân","Phong tuyết bản nguyên, trăm trận lập uy","Kịch chiến Kiếm Si, vào U Minh sâu","Tịnh hồn cứu Na, vào Hải Thần","Đông Nhi trở về trùng phùng, cứu doanh của Quất","Hồi phục, dẫn Đông Nhi xông Hạo Thiên","Đốt thần thức lưu hồn, tuyết anh ra đời","Thử Thái ở tuyết vực, trăm ngày chế khí","Kỳ tác đổi vảy, từ biệt Minh Đức"]],["Đấu La 2","Hải Thần Duyên",["Long Hoàng chặn đường, sững sờ thấy bóng Thu","Dưới đèn tháo nón, kể chuyện thiếu niên","Duyên định Đông Nhi, Nghê Thường trở về","Hồn khế nhập các, chuẩn bị săn hoàn"]],["Đấu La 2","Đường Môn lớn mạnh",["Thất Quái tái tụ, mài chiến trận","Song vương lấy hoàn, gặp gấu săn","Thương gãy ba tà, vận mệnh dung hợp","Cứu thương nuôi trẻ, mỗi người lấy hoàn","Kiếm sư nhập môn, hai đội thành hình","Kim thương phá trận, nương tay vì tình","Thiên Mộng làm linh, mở cẩm nang","Đường hiểm băng hỏa, thử lòng thật","Tuyết kiếm đoạt thư, máu nhuộm đỏ","Hai nữ giữ tình, thức trắng chăm người hôn mê","Dẫn hàn phục hồn, ngồi xe lăn xuất chinh"]],["Đấu La 2","Đại hội Minh Đô",["Ngồi xe lăn tới Minh Đô, lần đầu gặp Nhã","Mua sắm song ước, nhiếp chính khai mạc","Tuyết Linh liên thắng, thu nhận Thu Thu","Thất thuẫn nghịch thời, đổi đội tấn cấp","Lập uy dưới lòng đất, gặp kình địch","Băng tuyết phá đội cũ Nhật Nguyệt","Đổi trận phong long, lại giành thắng","Giải đấu đen kim loại, thêm bạn mới","Kim long thương quyết, Hồng Trần lưu luyến","Thần Lộ truyền pháp, hôi hoàn thức tỉnh","Bối Bối trở về thử giới, chia hai giải","Kiêu Dương mượn mặt trời, thắng lôi đài","Song sinh long hợp, đánh bại tuyết ma","Mưu kho phong thành, tranh suất vào vòng trong","Gọi Nhã bỏ thắng, đoàn phá tà","Lui tà hội minh, cung biến nổi lên","Phân thần dự giải, ngầm lẻn vào kho","Lấy kim trộm kho, vừa kịp thành giáp","Tai bạo đoạt quán quân, rời Tây Sơn"]],["Đấu La 2","Càn Khôn Vấn Tình",["Hồ khoá hỏi tình, mổ xẻ niệm cũ","Hỏi yêu giữa sinh tử, cùng vượt ải","Bỏ ải cứu cha rồi cứu anh","Chân tâm đều rõ, sinh tử luyện","Liều mạng cứu Đông Nhi, Mộng tạm chìm"]],["Đấu La 2","Giải cứu Nhật Thăng",["Từ biệt Đông Nhi phục hồi chân, lại mưu cứu tù","Đổi cánh dẫn đội, vòng đường biển và đất","Thuê thuyền trà trộn vào thành, đêm thấy bóng tù","Tịnh oán cứu bạn, gọi Tiểu Đào trở lại","Pha thuốc mở ngục, phá trận phía nam mở đường","Cứu mẹ gặp phục kích, đốt niệm tru tà","Thuỵ thú hiến tế, chở vận quyết biệt"]],["Đấu La 2","Thú Thần Truyền Linh",["Một mình tìm tà nhãn, thú triều áp thành","Liên pháo giết hổ, bạo thuẫn hộ thê","Vong linh đẩy thú, bình định sinh tồn chi tranh","Khế ước bình đẳng, hồn linh đầu tiên thành công","Lập tháp ba tháng, nghịch lân lưu thân"]],["Đấu La 2","Quân ngũ Bạch Hổ",["Bát Giác thành linh, Đông Nhi tỉnh lại mất trí nhớ","Đổi tên nhập ngũ, Hổ đệ khai huyết","Phòng tuyến Tây Cương vỡ, huyễn quân cứu cha","Nhỏ máu nhận em, vô tình trúng kiềm chế","Tử Thần Bạch Quang thúc lập tân quân"]],["Đấu La 2","Hồn hạch Minh Đấu",["Thông linh bỏ săn, kim thuẫn hồi nhận","Nhận nhầm bên suối, mùi xưa tình cũ","Hàn không xúc ngộ, trộm thám cao tầng","Liên thủ giết Cuồng Ngưu, đêm xoa vết thương cũ","Răng hổ biệt đệ, lẻn vào Minh Đấu","Tử Thần áp đỉnh, bóng thú lui địch","Liều ngưng hồn hạch, bị trách một mình","Cảm xúc kết hạch, trù tính bắc hành"]],["Đấu La 2","Tập kích băng nguyên",["Hái tuỷ ở Long Thành, Tuyết Đế tỉnh lại","Thử nhiệt biến xảo, thoát Hỏa Phượng","Soái doanh từ chối xuất chiến, đặt chân lên băng nguyên","Truyền vị tụ thú, tập kích mỏ trong tuyết","Phá mỏ lẻn vào đô thành, băng bạo báo thù","Long Hoàng chặn đường, bắt đồng đội"]],["Đấu La 2","Long đan cứu Nhã",["Chịu đủ chín đao, mượn long đan","Chế pháo được duyệt, tới Thiên Linh","Giả tà tìm Nhã, nổ đoàn thứ hai","Bỏ vai đỡ thương, đưa Nhã trở về"]],["Đấu La 2","Ký ức Đông Nhi quy nhất",["Treo thưởng nguồn thuốc, bạch hùng độ kiếp","Bốn kỹ dung hợp lại, nhận người về","Cùng tu nối tình, lưu niệm ở thần cốc","Thần đao thành lò, luyện bảy đan"]],["Đấu La 2","Chia đan tích thế",["Chia đan trường tu, ba đoàn chờ lệnh","Mười bảy cường giả lẻn vào Minh Đô","Độc cháy vong mạng, bắt con tranh sống","Không đòi giá, đưa con về cung"]],["Đấu La 2","Kỳ binh Bắc Hải",["Ba đoàn nhảy cóc, bắc cương chấn động","Tịnh oán Đông Dương, đồng môn thử kỹ","Thần ảnh dừng sát, người cá làm linh","Hải tu nam tập, mưu chấn đế đô","Lệ ca thanh thiên, Thái A nổ cung","Cỏ cây dẫn đường, hoàng thảo nguyện theo"]],["Đấu La 2","Song hạch vây thành",["Hoàng thảo đánh thức Nhã, sáu linh ngưng hạch","Song hạch nghênh đế, đêm hỏi lời hứa của Quất"]],["Đấu La 2","Cứu vong Đấu Linh",["Chém đầu kinh thành, pháo xa hao địch","Vong linh vu oan, Từ nhiếp Đấu Linh","Ép giáo mười trận, hồn diệt Ô Vân","Cứu Đào tịnh long, băng bạo chém Liêu","Ma khôi đả thương Vũ, cầu cứu Hạo Thiên","Âm dương song hạch định Đấu Linh"]],["Đấu La 2","Diệt Thánh Linh",["Ép Hồng Trần hỏi quân, thấy cốc bị tập kích","Liên huyết thúc quân, tiến vào Hỏa Phượng","Long Diệp truyền công, cuối cùng tan hết","Thái A diệt giáo, chém tà nhãn","Ám sát đế ở ám hải, phản khống tà hồn"]],["Đấu La 2","Tam hạch bình thế",["Ba năm ba hạch, chiến vây Tinh La","Đổi cha diệt quân, vạch thân đình chiến"]],["Đấu La 2","Thần vị Cảm Xúc",["Trước mộ buông hận, bại thú thăng thần","Thất tình phá khảo, đoàn tụ Thiên Đấu"]],["Thần giới","Sóng ngầm Thần Khu",["Ủy viên tranh chấp, tin vui con trai","Mưu kín cổ bảo, nửa năm im lặng","Nguyên tội đột kích, chư thần bị vây","Bạch Hổ phá phong, trao chìa bảo vệ vợ"]],["Thần giới","Cầu viện Thần Cấm",["Thần Khu bành trướng, lẻn vào cấm địa","Băng Hỏa phá chướng, cha con trùng phùng","Tu La tỉnh thần, sư tôn xuất sơn","Sinh Mệnh rơi lệ, nguyên tố quy tâm"]],["Thần giới","Thần chiến cổ bảo",["Đối đầu cổ bảo, vợ chồng quyết liệt","Nguyên tội thần phạt, hóa khải tử chiến","Hạo Đông tam tuyệt, thiêu hồn một kích","Ôn lại chuyện xưa, Vũ Lân phá phong"]],["Thần giới","Thất Quái quyết thắng",["Thất Quái tái hợp, chúc phúc Sinh Mệnh","Tu La huyết kiếm, Thực Thần kinh thế","Hải Thần trấn địch, Phá Hoại trở giáo","Điểm xám thành kiếp, chư thần chung thuyền"]],["Thần giới","Sáng thế gửi con",["Song Vương quy nguyên, sáng thế hộ giới","Kim Long phá kén, Tu La dụ địch","Tam Giới Thẩm Phán, thần hạch rót vào hài nhi","Mười tám huyết phong, Thần giới viễn độn"]],["Anh hùng truyện","Hắc động định thần",["Nhớ con tim run, khóc máu thoát loạn lưu","Phân thần dò mộ, trúc viện gặp đế","Thu liễm phong mang, dẫn giới vào trận","Đàm phán bàn tiệc, một địch sáu"]],["Anh hùng truyện","Vượt giới nhận con",["Kỳ binh thay thế, Tiên Cung sợ vợ","Tử Thần cởi nút, Ma Trù lộ đao","Cuồng Thiên chuẩn bị chiến, vượt giới nhận con","Thần quyến tụ hội, cổ tích định quy"]],["Anh hùng truyện","Tranh phong cổ tích",["Bát Chỉ cấm không, Thất Diệu sơ minh","Tử Quang cự địch, Thánh Kiếm cứu trận","Thần thức chấn trường, thiện ác đồng sinh","Anh hồn đối lũy, lưỡng cực phá trận"]],["Anh hùng truyện","Thất Diệu phá cục",["Thần trảo khống trường, song chuỳ kỳ tập","Thất Diệu vịnh thán, lòng nhân cứu địch","Thần kích về tay, một mình chiến ba vương","Xá lợi vấn tâm, trả kích cho Lân nhi"]],["Anh hùng truyện","Hỗn độn tạo vòng",["Bảy giới giao tâm, quyết biệt chuẩn bị chiến","Chư giới va chạm, đồng lòng cứu Thần Khu","Nhện mâu khoá Thần Khu, chúng vương sáng thế","Vĩnh Hằng mở mắt, nghìn năm tìm Lân"]],["Đấu La 3","Tuổi thơ Ngạo Lai",["Cổ Nguyệt Na phá hồ dẫn đàn thú rời khỏi Tinh Đấu Đại Sâm Lâm","Nguyên Ân Thiên Đãng đốt hồn hạch tuẫn thê được phong ấn tu vi giữ mạng","Na Nhi để lại mặt dây chuyền rời nhà khiến Đường Vũ Lân tìm kiếm khắp nơi"]],["Đấu La 3","Nhập học Đông Hải",["Một mình tới Đông Hải, vào lớp năm","Cổ Nguyệt vào lớp, ba bạn cùng luyện","Đường Vũ Lân tung quyền đập tan tiên phong giúp lớp năm thắng mở màn trước lớp bốn","Đường Vũ Lân hoàn thành Thiên Đoán trong nửa canh giờ mượn vật liệu nghênh đón ải rồng"]],["Đấu La 3","Lớp Không Đông Hải",["Học viện Đông Hải thành lập lớp Không và ký cam kết ở lại trường","Trương Dương Tử đụng độ bầy chim ưng buộc phải rút lui trước","Ba tháng hợp luyện giúp năm người mài giũa thành tiểu đội","Cổ Nguyệt dụ mâu phá tan Băng Trượng của huynh muội họ Hứa","Đường Vũ Lân và Tạ Giải vào Đường Môn trong khi Cổ Nguyệt từ chối","Bạch kiếm phá Tam Nhãn Ma Viên Đường Vũ Lân vô tình hấp thu linh lực","Lên đường tới Thiên Hải Đường Vũ Lân ngủ dậy phá cấp mười bảy","Không phục vì ăn thua Từ Lạp Trí tự sáng tạo phương pháp Đại Cật","Liên tiếp chiến thắng mài giũa công lực và cùng nhau lập chí chế tạo đấu khải","Tư Mã Kim Trì mang Trảm Long Đao gia nhập quân đội bại nhiều vẫn chiến","Mộ Hi xin cha giữ Đường Vũ Lân không thành đành phải buông tay"]],["Đấu La 3","Đấu khải tân sinh",["Rời Đông Hải lên tàu cao tốc lần đầu đặt chân tới thành Sử Lai Khắc","Đường Vũ Lân dùng kim trảo đỡ đao cõng bạn vượt ải","Hứa Tiểu Ngôn dùng tinh toả lạc chuỳ khéo léo thắng đối thủ cầu thuỷ tinh","Cổ Nguyệt chịu nhượng bộ mở lời nhận lỗi với Thái lão","Đường Vũ Lân bán rèn đổi cơm kết giao cùng Nguyên Ân Dạ Huy","Từ Du Trình cầm Ám Ma Liêm Đao bốn hoàn đuổi trảm đối thủ","Bốn nghề hợp khoá chia nhóm cân bằng chế tạo cơ giáp","Đường Vũ Lân mượn dược lực phong phú phá giải phong ấn thứ ba","Đường Vũ Lân bồi thường sắt khoe huy chương dẫn Nhạc Chính Vũ giám định bạc","Nhóm Đường Vũ Lân phá tuyết đuổi gấu giữ lại một con để nghỉ ngơi","Đường Vũ Lân luyện tam dung hợp kim bận rộn suốt cả tháng trời","Tạ Giải liều mình bị thương phá chiêu Ám Ma Liêm Đao của Từ Du Trình","Đường Vũ Lân rèn titan từ bên trong tạo sinh mệnh đánh bại Hà Tiêu Bành"]],["Đấu La 3","Lịch luyện Thập Thành",["Bị thu hết tài nguyên mỗi người tự lên đường","Nhận ra sư bá xin quy giải thưởng thành tiền mặt","Gánh trách nhiệm làm thầy mời cơm tỏ rõ lòng","Bịt tai giải toả thế trận dàn hình tác chiến","Mặc Lam hồi phục kiên quyết quay lại đoàn tàu","Va chạm riêng tư làm tổn thương Nguyên Ân và Tạ Giải"]],["Đấu La 3","Vượt cấp chuẩn bị giáp",["Nghe tin Mặc Lam tỉnh lại chuẩn bị trả ơn bảo vệ","Mang nguyện ước bảo hộ bước vào đấu hồn","Thánh tượng thử tài khích lệ Trường Cung Diễn","Huyết chuỳ trấn áp ác linh giành chiến thắng","Được cấp đủ vật liệu ngày đêm bàn kế tác chiến","Trước khi đi lưu luyến Cổ Nguyệt hỏi chuyện thích"]],["Đấu La 3","Hải trình Tinh La",["Bàn giao lớp học lưu luyến từ biệt rồi lên đường tới Thiên Hải Thành","Bái sư Mục Dã và trải qua bốn mươi tám ngày khổ luyện trên biển","Thăm hỏi tông chủ không vui rồi phái ngân cầu đưa tin"]],["Đấu La 3","Thiên tài Tinh La",["Hỏi chuyện sát thủ không tin rồi vui vẻ dạo phố chạm trán công chúa","Giả vờ chậm chạp tung song kích đánh bại hai anh em","Rút trúng Hồ Vương đặt cược linh vật vạn năm","Ngồi trên xích đu nhớ anh trai vẫn quyết tâm tự mình mạnh lên","Kể về bản nguyên Kim Ngân Long chỉ rõ cách khắc chế Sơn Long","Bỏ tích lực áp sát sau lưng đập tan ván cược cuối của Ảnh Vương","Nhường trận giữ sức mở đường cho trận chung kết song long quyết đấu","Kìm nén suốt một tuần để hoàn thiện toàn bộ Tinh Ngân giáp","Địa Ngục Ma Ảnh kết hợp Thái Thản quật ngã Hổ Vương"]],["Đấu La 3","Long Cốc táng cốt",["Kết bạn vào Long Cốc tìm long mộ","Ngân Long xé cốc, giữ người táng cốt","Táng long xong, được quần hồn đáp tặng"]],["Đấu La 3","Nhân duyên Long Thương",["Về trường kịp Hải Thần Duyên","Phân thân bóng đêm hái bốn nón Tạ Giải vẫn chưa thấy Nguyên Ân","Hai người bạn cùng ngỏ lời yêu Vũ Ti Đoá đều từ chối","Từ chối hai cô gái tỏ tình đến lượt Na Nhi cất lời"]],["Đấu La 3","Ma đảo Bắc Hải",["Huyết vụ thu trọn giáp nhất tự đấu khải hoàn chỉnh thành bộ","Lam Ngân Hoàng kết nối cả đảo Kim lão ban tặng tạo hoá","Trọng áp trói dơi hút máu Bá Vương Long phun lửa thiêu rụi","Bốn ngày ngồi xe Thất Quái bàn lại kế hoạch hợp luyện","Một mình xông qua luồng khí xé rách Đường Vũ Lân vào Sinh Mệnh Cốc","Đường Vũ Lân vượt biển đào địa đạo vào quân đoàn","Lão ma tiết lộ lịch sử giảng giải quy củ ma đảo"]],["Đấu La 3","Thánh thành sụp đổ",["Thánh Linh Giáo đánh bom Thiên Đấu quan chức Mặc Vũ hy sinh","Tiếng gầm chặt đứt oán linh phá nát khô lâu khổng lồ","Uống Long Huyết Tửu phá phong ấn thứ chín tạo song tuần hoàn","Cổ Nguyệt chấn áp thuộc hạ từ chối hợp mưu Thánh Linh Giáo","Vũ Trường Không bảo vệ học viên dưới lòng đất một năm","Mơ thấy long tộc gặp nạn tỉnh lại tạ ơn di sản","Mật hội trà lâu, lại thăm Băng Hỏa","Song long hộ Kỳ Nhung Thông Thiên Cúc cùng chia sẻ dược lực"]],["Đấu La 3","Huyết Thần tòng quân",["Vạn dặm tây hành đêm trên sa mạc nương tựa bên nhau","Được phá lệ phong quân hàm thiếu uý nhận chức tại đội Đặc Cần","Nghe thâm uyên triều lui gấp tâm điểm Huyết Thần tiếp quản phòng tuyến"]],["Đấu La 3","Chiến võng phá uyên",["Truyền Linh Tháp bàn giải đấu mới nhằm mở rộng thanh thế","Đứng nguyên vị trí thử thương, phá giáp thắng trận đầu","Ba phi tiêu vây khốn cơ giáp, triệu hoán cự long giành thắng lợi","Hứa hẹn thăng thượng tá, thử uy lực bạch kim thương","Mượn quyền rèn thân, liên thắng vào vòng trong","Bên tách cà phê nói rõ lòng mình, từ chối giữ lại hy vọng hão huyền","Xem ghi hình nhận ra cường giả, hẹn địch ở quán cà phê","Bồi thường vé tạm dừng mạng, gia cố sân đổi khoang thi đấu","Ba hồn linh hợp lực bày trận, đoạt song quán quân","Chín tà hồn sư bạo khởi, tập kích các Huyết Thần","Giả hình phạt trói trên tuyết, ép lên tiếng cầu cứu"]],["Đấu La 3","Hội tụ Minh Đô",["Đội Long Nguyệt đổi xe bí mật lẻn vào Minh Đô","Trở về gặp hai vị ân sư hứa hẹn kế thừa Thần Tượng","Đao hồn thức tỉnh Tư Mã Kim Trì nhận Vũ Lân làm chủ","Vô Tình Đấu La từ chức cùng tiến cử Đường Vũ Lân","Thiên Cổ Đông Phong bỏ ra bảy mươi tỷ đấu giá Băng Tâm","Tiếng tim đập giải vây Kim Ngân phản khống chế toàn trường"]],["Đấu La 3","Bão Thiên Hải",["Gió biển trút bỏ gánh nặng thẳng thắn mong ước có một mái nhà","Tiếc tài năng thúc giục chế độ luân chuyển giữa hai quân"]],["Đấu La 3","Đấu Linh cứu thân",["Thiên Linh Hào lặn sâu xuống biển bí mật hướng tới Đấu Linh","Huyết Long mất kiểm soát Trấn Ngục Phá Thần huỷ diệt phân tháp","Trước lúc chia tay để lại phương thuốc vạch rõ không phải con ruột"]],["Đấu La 3","Ngũ Thần Chi Quyết",["Hồ Kiệt tươi cười nghênh đón môn chủ và hẹn đêm giao đấu","Đường Vũ Lân từ chối liên hôn vì không thể đổi tình lấy quốc gia","Kẻ bại trận Hoàng Chính Dương giữ ước phân tích trận đấu được kính trọng","Nhã Lỵ bồi bạn tản bộ còn Trương Qua Dương thực hiện giao ước","Thánh Linh Đấu La vượt qua cực hạn cả đời chúc phúc cho con","Thực hiện hiệp ước bàn giao hàng hoá vào cung dự tiệc tiễn biệt"]],["Đấu La 3","Về biển phục viện",["Rời Tinh La trước kỳ hạn trở về bằng tàu ngầm","Hoàn của cha phong ấn lôi đình Đường Vũ Lân đúc thành cửu hoàn","Nghị viện định tội đóng cửa Đường Môn và phong toả cảng biển","Nửa tháng dựng màn chắn bảo vệ cựu học sinh hội tụ góp sức"]],["Đấu La 3","Ngân Long kén rể",["Mượn cớ nghi thức công khai hiến kế tổ chức đại hội chiêu thân","Ba chuỳ rèn mẫu độ kiếp chỉ thiếu một tia lôi kiếp","Đường Vũ Lân bảo vệ vượn khổng lồ đánh lui Hồn Đấu La hỏa rìu","Đường Vũ Lân điều khiển cơ giáp đen đạt chứng nhận cấp tám","Vòng đấu tuần hoàn khai chiến Vạn Thú Đài mở cửa đón khách","Ba ngày trầm tư ánh sáng bảy màu hoà vào tinh thần hải","Ảo ảnh Thần kích minh chứng huyết thống hai bên tương nhận","Vòng cuối phá bài, Long Hoàng đả thương địch","Nước mắt rồng thông linh nhận lời uỷ thác phục hưng long tộc"]],["Đấu La 3","Ma tai Thái Thản",["Trù tính phòng ngự hồ Hải Thần chia đường rời khỏi Minh Đô","Huyết chủng bảo vệ tâm linh bố trí sẵn cạm bẫy dụ sát ác ma","Ngộ long văn bản nguyên Đường Vũ Lân tấn thăng Siêu Cấp Đấu La"]],["Đấu La 3","Song viện tranh phong",["Treo thưởng lớn chiêu sinh Truyền Linh Tháp ngầm đặt phong toả chèn ép","Lam Mộc Tử dùng Dương Mộc tam điệp trảm chém thắng Thị Huyết Đấu La","Đường Vũ Lân ngạnh kháng chuẩn thần được Sinh Mệnh Cổ Thụ bảo vệ"]],["Đấu La 3","Chiến điện đoạt pháo",["Quyết đoạt Vĩnh Hằng Thiên Quốc liên hệ Đường Môn tìm viện trợ","Kiếp lôi gột rửa tử khí, dùng kích khống chế thoát vây","Đấm lui đám lính côn đồ, mượn hỗn loạn thoát thân","Cược bốn bộ đấu khải lấy hai trăm tấn kim loại quý","Mười tám động thiên bị cường giả Truyền Linh Tháp mai phục","Vạn chuỳ thuận tự nhiên, thiên đoán ban sinh linh","Con gái khuyên dừng giết chóc liền bị Ma Hoàng tát tai"]],["Đấu La 3","Huyết chiến Cực Bắc",["Dùng uy áp mở đường, hai thức cấm kỹ đánh bại Thiên Cổ Đông Phong","Thánh vũ phủ khắp trận địa, ba vị chuẩn thần đẩy lui triều dâng","Đội trinh sát hỏa lực át chủ bài bị bầy ong tiêu diệt","Lôi thương cùng thánh vũ chỉ đổi lấy được sự tạm hoãn","Đường Vũ Lân ôm Cổ Nguyệt Na ngưng tụ tam hạch phá cực","Đường Vũ Lân thăng cấp hồn hoàn nhận hồn cốt lưu lại ước hẹn cầu băng","Ba đại Linh Long Vương nuốt quân phá kế sách tiêu hao","Lãnh Vũ Lai đâm chết chị gái hai nữ phượng hoàng cùng vẫn lạc"]],["Đấu La 3","Quần hùng đánh cược",["Đôi bên lập ước phong toả Đường Vũ Lân cùng Cổ Nguyệt Na liên thủ","Lam Mộc Tử truyền đao cảnh báo mưu đồ của Trí Đế chưa dứt"]],["Đấu La 3","Thần Vương thu lưới",["Long Hoàng Diệu bộc phát Lam Phật Tử liều mình đỡ đao cho mẹ","Cổ Nguyệt Na dặn Đường Vũ Lân tuyệt đối không mở phong ấn cuối","Lục Quái nghiên cứu hợp trận tính kế chống lại cường địch thần cấp"]],["Đấu La 3","Kim Ngân vĩnh đông",["Sáng sớm từ biệt lão Trần Đường Vũ Lân một mình đi cầu hôn","Mặc Lam điều động quân đội Lăng Tử Thần dựng lập phòng tuyến","Ký ức hiện rõ hết trước mắt Cổ Nguyệt Na vẫn khẳng định không hối tiếc"]],["Đấu La 4","Tuổi thơ Thiên La",["Trứng băng nở vỏ, cha mẹ mất trí nhớ","Mạch ngầm tuổi thơ và chiến tranh cũ ở sao xa","Song sinh võ hồn giữ bí mật nhập học","Long uy cuối kỳ và chuyến viễn hành đầu tiên","Trùng phùng ở bảo tàng, cầu nhà văn làm thầy","Song huyết sơ hiểm, Na Na truyền pháp","Cha tới sao xa, Kiêu Long bày cục","Biến cố ở trung tâm thương mại, Ngân Long cứu con"]],["Đấu La 4","Thiếu niên Cao Năng",["Tiễn thầy chờ cha, sơ khảo cao năng","Hôn Nhi được cứu, tân ca hộ sinh","Dời thành vào lớp, ba bạn quen nhau","Gọi tới Thiên Thu, song thảo định phụ trợ","Lật ngược ở mê cung, ba bạn đoạt hạng nhất","Bái sư Tinh Chiến, cực huấn nghênh khảo","Giữ lôi đài vượt cấp, hai thầy cùng dạy","Ba năm trưởng thành, đường sao mỗi người một ngả","Chuyện cũ đồng song và tiền duyên viễn hành","Thiếu niên lái cơ giáp, kim long phá hạm","Trùng phùng Thiên Đấu, song Hoàng phá quan"]],["Đấu La 4","Hải tuyển Sử Lai Khắc",["Về trường thử lần đầu, leo vách tìm cơ hội","Đoạt khôi hải tuyển, nhường hồn cốt cho bạn","Kết bạn với ma viên, phản sát kẻ đuổi","Hỗn chiến tận thế, thải bạo giữ điểm","Khảo thêm hỏi tâm, cùng vào hiểm đồ","Kết minh vào tháp, cùng đẩy lui thụ yêu"]],["Đấu La 4","Khảo hạch Sử Lai Khắc",["Viễn hành về tinh cầu mẹ, thân hoà sinh mệnh","Kiểm tra thể chất, lôi đài thật, ba hoàn nghịch thắng","Phân khoa liều mạng, dẫn bạn vào vòng trong","Song dương thí luyện, chín người hợp săn","Viên vương phá vây, chín người về doanh"]],["Đấu La 4","Chiến đội Hi Kỳ",["Chính thức nhập viện, ba bạn chọn thầy","Buổi học đầu rõ trách nhiệm, lần đầu tranh đồ đệ Sinh Mệnh","Quái đội ra mắt, đấu hồn vượt cấp","Một mũi tên chấn trường, song võ được chẩn","Cửu thải vào tay, mỗi người gặp dị biến","Tinh hạch hoá rồng, dị thú thành linh","Chia nghề học rèn, kim thú nuốt hồ","Gặp lại Đường Lạc, sắt thường thông linh"]],["Đấu La 4","Lịch luyện tinh cầu tài nguyên",["Tu luyện nghèo lại đánh cược, liên thủ tranh thưởng","Sương mù chia cường địch, thần kích định thắng","Song liên vào hồ, tích rèn để dành giáp","Thiên đoán thành tài, chuẩn bị khảo, tụ đội","Liên đội khai mỏ, nhà băng hộ thân","Thổ linh trợ ải, liều thân đoạn hậu","Thầy trò gặp nhau, năm ngày chỉnh kỹ","Đoạt thương ở đấu giá, Ngân Long đẩy lui địch"]],["Đấu La 4","Cả lớp tranh suất",["Cả lớp liên danh tranh lễ Thú Thần","Cường khống thắng lôi, chân kích đẩy lui cốt","Tiền lớn mua bảo, chuẩn bị chiến đao khách","Tam khống đoạn đao, liên thắng trả nợ","Đốt giáp dung tiễn, cưỡng phá nhị khải","Cả lớp cầm cự, Bỉ Mông thức tỉnh"]],["Đấu La 4","Tinh Linh Tinh",["Đường xa xem lễ, Hổ Vương nhận em","An Lạc song tuyển, bầy thú chọn người","Lặn hồ ăn quả, hổ hoá nhân hình","Đế Thiên nhận chủ, song hung thành linh"]],["Đấu La 4","Tinh chiến thực nghiệm",["Lớp sao lập ước, hoàn sinh mệnh chọn chủ","Hợp luyện chuẩn bị bay, thi ở Thiên Đường Tinh","Hắc Giác bị vây, cưỡng xông Đại Hắc Nha","Phá quán thoát vây, áp giải thầy đoạt hạm","Ẩn hạm về nhà, song long định uyên","Thầy hộ ước chiến, thắng hạm về viện"]],["Đấu La 4","Long Nguyên Tinh",["Tích học thành giáp, giả về tu duyên nhà","Song hung hoá hình, lại thám đường Đấu Thiên","Đổ bộ độc tinh, lần đầu cứu quân bạn","Giữ trận đầu thành, cục diện cuồng chiến nguy hiểm","Chia công săn luyện, bên hồ dặn hậu sự","Thiên Dực thành danh, thần điện nhận huyết"]],["Đấu La 4","Thiên Dực sơ hành",["Phục kích hải tặc, ẩn hạm bán vàng","Ám thám không công, về trường tranh suất","Từng trận tranh phong, tám chọi một định"]],["Đấu La 4","Sâm La Tinh",["Tới Sâm La, song tuyền nhận tổ duyên","Năm người luân chiến, toàn thắng sân nhà","Đấu thú tiếp sức, ải cuối áp trục","Long uy phá kỷ lục, động cốt chọn bạn","Thụ tinh thúc thuốc, song tuyền luyện thân"]],["Đấu La 4","Học phái Sinh Mệnh",["Trường tu sắp xong, mỗi nhà giấu lo","Tam thảo hộ ải, ngũ hồng thành hạch","Sinh thái hạm nhận chủ, giữ át chủ bài","Tân giáp truyền tình, cùng gánh bệnh mẹ","Lửa giúp hồn rèn, tình cũ lại động","Dự luyện Tinh Chiến, tuần diễn tìm ký ức","Linh đài cao cấp, bão tố phá giáp","Thoát xoáy rời tháp, cả lớp chuẩn bị thi","Tốt nghiệp đoạt hạm, Thiên Dực hiển uy","Thánh Uyên nhận con, ẩn tình dần sáng"]],["Đấu La 4","Hạch tâm Thần Vương",["Về Long Nguyên Tinh, thám sâu sương xám","Thần thức khoá hạm, Na Na hộ sinh","Bốn phương tranh viện, lại tới hằng tinh","Ba lần thám biển lửa, cứu về ngân đản","Đại bi định chí, về nhà nhận ơn nuôi dưỡng","Cả lớp vào nội viện, một mình xông huyết môn","Thí luyện huyết hải, thương của cha nhận thân"]],["Đấu La 4","Hạm đội số Bảy",["Thụ hàm viễn hành, cả Thiên Dực nhập quân","Hạm đội đối luỹ, phụng lệnh trinh sát tự do","Lẻn vào khoáng tinh, trộm Không Chi Trùng","Lần đầu lẻn vào Thiên Long, cược đá lập thân phận","Đấu giá tinh thạch thám kho, vu oan thoát thân"]],["Đấu La 4","Tiềm Long song xu",["Về viện nộp tinh thạch, tẩy lễ phá sáu","Chuyển linh được phép, thần lôi sơ thành","Lập công đặc biệt được huân chương, lại lẻn vào Thiên Long","Hoàng gia nhận con gái, ám chú khoá thân","Công chúa kim long được kỵ sĩ bảo hộ","Đồng đội luyện huyết, cả Thiên Dực tôi thể"]],["Đấu La 4","Thăng Long đoạt khôi",["Thần giáp long thương cùng tới Thăng Long","Song hống đoạt nhất, ngưng thần thức trước","Nhận chủ tấn vị, ba thắng vào vòng trong","Huyết khế đổi tuỷ, luyện thể chờ đấu","Trận đầu vòng tròn, tiên khí nhuận mọi người","Long thương giết địch, song xu liên thắng","Lục dực huyết chiến, thánh đài ban thải","Chung kết tổ hợp, nắm tay vào top tám","Tinh cốt song thưởng, các kỵ sĩ bàn chuyện huyết","Đốt huyết khổ chiến, thuấn di đoạt khôi"]],["Đấu La 4","Thất Quái nội viện",["Thưởng lớn định chỗ, thực vật về quê","Cha mẹ con đoàn tụ, thải liên tặng con","Đèn trên hồ, tình cũ đáp nhau","Ngân Long thức tỉnh, vạn năm tương phùng","Thất Quái chính danh, luân chiến nội viện","Tên chém hồng liên, độ kiếp thành thần","Bình kiếm định hiệu, thân tình tương thủ"]],["Đấu La 4","Long sảnh lôi tôi",["Cha mẹ hộ lôi, tiếp nhận Ngân Bằng","Một mình báo quân, dẫn giám lẻn vào sao","Thủ toạ triệu kiến, thất thải chọn chủ","Long sảnh triều dâng, Đế Thiên nhận ra mộ","Quang ám tôi thể, mài vảy ứng biến"]],["Đấu La 4","Hội minh Thiên Mã",["Long xá gặp Thiên Dưỡng, vượt cửa tới hội","Kén rể mở lôi đài, song xu liên thắng","Thần ma khổ đấu, sáng huỷ vào thân","Nghị chính hợp minh, lôi chiến chưa dứt","Lôi lui thần ma, từ chối cầu hôn","Thâm Hồng tới hội, Liên bang thành lập","Thư riêng ra sao, trăm ngày áp cảnh"]],["Đấu La 4","Con đường Long Thần",["Thất thải kiếp khởi, Đế Thiên hiến tế","Ước hẹn mười năm, song long thành thần","Về thành giúp bạn, lại được giới lệnh","Long cốt hỏi chí, đắc lực trở về","Lĩnh quân chế án, thần giáp thành khí","Giúp lão hồi xuân, Trương nhận con nuôi"]],["Đấu La 4","Long Mã tranh bảo",["Trứng rồng tinh kim, đấu giá được thần kiếm","Thần khí đã định, ngầm bàn hộ thân","Lên Thần quả, hạch Thiên Dưỡng đấu giá","Chia bảo tụ bạn, chỉnh trang quân Lam Hải"]],["Đấu La 4","Khói lửa Thiên Hoà",["Thiên Hoà nhận cục, huyết vực giáng sao","Tứ tộc chỉnh quân, chờ lệnh lẻn trinh sát","Thử thương phá về, viện hạm đâm thuẫn","Ngầm hút long tuỷ, cha mẹ hộ hiểm","Cự trùng truy chiến, Mị Hoàng ép quan","Địa chiến giữ tiền, hai bạn thành thần","Chủ tớ định khế, viện tới, vực độn"]],["Đấu La 4","Huyết chiến Thiên Mã",["Thiên Dưỡng giữ sao, bảy lão tới tử ước","Di mệnh thần hỏa, quần cốt hộ vương","Ngân Long phá vực, mẫu hạm hợp giáp","Nhận di mệnh làm sứ Liên bang"]],["Đấu La 4","Đi sứ Liên bang",["Hạm từ chối sứ đoàn, sinh thái pháo nát sao","Về viện chờ đàm, Ngân Long nắm lại tháp","Quốc hội trình nguy, Thanh Phong từ bộ","Ký ước liên phòng, Không Trùng giúp thăng cấp"]],["Đấu La 4","Song tinh thủ ngự",["Ép hoàng giao hạm, long giới đón chủ","Huyết vực lại tập kích, tứ cường cùng chiến","Kim Ngân tới viện, pháo hạm đẩy lui mẫu hạm","Tàn Thánh đoạt xá, Tú Tú hiến tế","Tân vương đăng cơ, ba tháng chuẩn bị kiếp"]],["Đấu La 4","Khảo hạch cuối của Long Thần",["Long Thần bế khảo, Thần Vương áp cảnh","Trong khảo cứu con, lại tìm đường thần tinh","Thiên Dưỡng bỏ thần thức, Vô Song tới tuyệt cảnh","Thần giới trở về, chư vương luyện long","Trả lại Kim Ngân, chấp pháp qua khảo","Quyết biệt chứng hôn, Lam Diễm đuổi theo vợ"]]];
/* 斗罗变量 · 共用规则（纯函数，不碰 z、不碰宿主）
 * 构建时原样拼进 ZOD 脚本；测试时用 vm 载入。
 * 数值依据：设计决定.md §4、§5、§9；考据 A、B、C。改规则先改设计决定，再改这里。
 */

// ───────── 小工具 ─────────
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const clampN = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const entriesOf = (o) => (isObj(o) ? Object.entries(o) : []);

const CN_DIGIT = '零一二三四五六七八九';
// 0–9999 的中文数字（够年限、点数显示用）
function cnSmall(n) { return String(Math.floor(n)); }
function __cnSmallZh(n) {
  n = Math.floor(n);
  if (n === 0) return '零';
  const units = [['千', 1000], ['百', 100], ['十', 10]];
  let out = '', zero = false;
  for (const [u, base] of units) {
    const d = Math.floor(n / base) % 10;
    if (d) { if (zero) out += '零'; out += (d === 1 && u === '十' && !out ? '' : CN_DIGIT[d]) + u; zero = false; }
    else if (out) zero = true;
  }
  const last = n % 10;
  if (last) out += (zero ? '零' : '') + CN_DIGIT[last];
  return out;
}
function cnNumber(n) { return Math.round(n).toLocaleString('vi-VN'); }
function __cnNumberZh(n) {
  n = Math.round(n);
  if (n < 10000) return cnSmall(n);
  const wan = Math.floor(n / 10000), rest = n % 10000;
  if (wan >= 10000) return cnNumber(Math.floor(wan / 10000)) + ' ức' + (wan % 10000 ? cnSmall(wan % 10000) + ' vạn' : '');
  return cnSmall(wan) + ' vạn' + (rest ? (rest < 1000 ? '零' : '') + cnSmall(rest) : '');
}

// “3.2万”“十万年”“32000”“二十万”“+10”“两万五”“1万5千”“＋２５％” → 数字；认不出返回 null
const CN_VAL = { 零: 0, 〇: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
function parseCnInt(s) {
  let sign = 1;
  if (s.startsWith('-')) { sign = -1; s = s.slice(1); }
  if (!s) return null;
  let total = 0, section = 0, num = 0, seen = false, lastUnit = 0, sawZero = false;
  for (const ch of s) {
    if (ch in CN_VAL) {
      if (CN_VAL[ch] === 0) { sawZero = true; lastUnit = 0; }
      num = CN_VAL[ch];
      seen = true;
    } else if (ch === '十' || ch === '百' || ch === '千') {
      const m = ch === '十' ? 10 : ch === '百' ? 100 : 1000;
      section += (num || (ch === '十' ? 1 : 0)) * m;
      num = 0;
      seen = true;
      lastUnit = m;
      sawZero = false;
    } else if (ch === '万' || ch === '亿') {
      const m = ch === '万' ? 1e4 : 1e8;
      total += (section + num) * m;
      section = 0;
      num = 0;
      seen = true;
      lastUnit = m;
      sawZero = false;
    } else return null;
  }
  if (!seen) return null;
  // 中文口语缩位：如“两万五”→25000、“三千二”→3200、“二百五”→250（若中间显式带“零”如“两万零五”则不补权）
  const tail = (!sawZero && num > 0 && lastUnit >= 100) ? num * (lastUnit / 10) : num;
  return sign * (total + section + tail);
}
function parseAmount(v) {
  if (isNum(v)) return v;
  if (typeof v !== 'string') return null;
  // 全角数字与常用符号先归半角
  const norm = v
    .replace(/[０-９]/gu, (c) => String.fromCharCode(c.charCodeAt(0) - 0xFEE0))
    .replace(/[＋]/gu, '+')
    .replace(/[－—–]/gu, '-')
    .replace(/[．]/gu, '.')
    .replace(/(\d),(\d{1,2})(?=\D|$)/gu, '$1.$2')
    .replace(/[\s,，]/gu, '');
  let s = norm
    .replace(/(\d)(vạn|nghìn|ngàn|triệu|ức|trăm)/giu, (a, b, u) => b + { vạn: '万', nghìn: '千', ngàn: '千', triệu: '百万', ức: '亿', trăm: '百' }[u.toLowerCase()])
    .replace(/^((?:大约|约|近|逾|khoảng|chừng|gần|hơn|cấp)*[+~～≈-]?\d{1,3})((?:\.\d{3})+)(?=\D|$)/u, (a, b, c) => b + c.replace(/\./g, ''))
    .replace(/^[+~～≈]+/u, '')
    .replace(/^(?:大约|约|近|逾|khoảng|chừng|gần|hơn|cấp)+/u, '')
    .replace(/[+]+$/u, '')
    .replace(/(?:字斗铠|年|级|点|字|%|％|枚|个|件|颗|株|块|条|张|次|余|多|左右|chữđấukhải|năm|cấp|điểm|chữ|viên|cái|chiếc|món|khối|cây|tấm|lần)+$/u, '')
    .replace(/[+]+$/u, '');
  if (!s) return null;
  let m = s.match(/^([+-]?\d+(?:\.\d+)?)(十万|百万|千万|万|千|百|亿)?$/u);
  if (m) {
    const mult = { 百: 1e2, 千: 1e3, 万: 1e4, 十万: 1e5, 百万: 1e6, 千万: 1e7, 亿: 1e8 }[m[2]] || 1;
    return Number(m[1]) * mult;
  }
  // 数汉混写：“1万5千”→15000、“1万5000”→15000、“1万5”→15000、“1万05”→10005
  m = s.match(/^([+-]?\d+(?:\.\d+)?)万(\d+)(千|百|十)?$/u);
  if (m) {
    const base = Number(m[1]);
    const sign = base < 0 || m[1].startsWith('-') ? -1 : 1;
    const subUnit = { 千: 1e3, 百: 1e2, 十: 10 }[m[3]] || 0;
    const sub = subUnit
      ? Number(m[2]) * subUnit
      : (m[2].length === 1 && !m[2].startsWith('0') ? Number(m[2]) * 1e3 : Number(m[2]));
    return base * 1e4 + sign * sub;
  }
  return parseCnInt(s);
}

// ───────── 斗罗历日期 ─────────
// 日期键 = 年×10000 + 月×100 + 日；“前N年”为负年。只用来比先后。
function dateKey(text) {
  if (isNum(text)) return Math.trunc(text);
  if (typeof text !== 'string') return null;
  const s = __vnDate(text).replace(/\s/g, '').replace(/^斗罗历/u, '');
  const m = s.match(/^(前)?(\d{1,9})年(?:(\d{1,2})月(?:(\d{1,2})日)?)?/u);
  if (!m) return null;
  const y = (m[1] ? -1 : 1) * Number(m[2]), mo = m[3] ? Number(m[3]) : 1, d = m[4] ? Number(m[4]) : 1;
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return y * 10000 + mo * 100 + d;
}
function splitKey(k) {
  const y = Math.floor(k / 10000), md = k - y * 10000;
  return [y, Math.floor(md / 100), md % 100];
}
const pad2 = (n) => String(n).padStart(2, '0');
function fmtKey(k) {
  const [y, m, d] = splitKey(k);
  return 'ngày ' + pad2(d) + ' tháng ' + pad2(m) + ' năm ' + (y < 0 ? -y + ' trước' : String(y));
}
const fmtDate = (k) => fmtKey(k) + ' Đấu La lịch';
const fmtRange = (a, b) => (a === b ? fmtDate(a) : fmtDate(a) + ' đến ' + fmtKey(b));
// 日期键 ↔ 日序（按公历大小月、闰年算，只用来数天数：气运死劫倒计时、开局后 N 天的期限）
function dayNo(k) {
  const [y0, m, d] = splitKey(k);
  const y = y0 - (m <= 2 ? 1 : 0), era = Math.floor(y / 400), yoe = y - era * 400;
  const doy = Math.floor((153 * ((m + 9) % 12) + 2) / 5) + d - 1;
  return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
}
function keyOfDay(n) {
  const era = Math.floor(n / 146097), doe = n - era * 146097;
  const yoe = Math.floor((doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365);
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100)), mp = Math.floor((5 * doy + 2) / 153);
  const d = doy - Math.floor((153 * mp + 2) / 5) + 1, m = mp < 10 ? mp + 3 : mp - 9;
  return (yoe + era * 400 + (m <= 2 ? 1 : 0)) * 10000 + m * 100 + d;
}
const addDays = (k, n) => keyOfDay(dayNo(k) + n);

const PARTS = Object.freeze(['Đấu La 1', 'Đấu La 2', 'Thần giới', 'Anh hùng truyện', 'Đấu La 3', 'Đấu La 4']);
const PART_START = Object.freeze({ 'Đấu La 1': 26310101, 'Đấu La 2': 126310101, 'Thần giới': 224450101, 'Anh hùng truyện': 226461001, 'Đấu La 3': 226310101, 'Đấu La 4': 326310101 });
const NEXT_PART = Object.freeze({ 'Đấu La 1': 'Đấu La 2', 'Đấu La 2': 'Thần giới', 'Thần giới': 'Đấu La 3', 'Anh hùng truyện': 'Đấu La 4', 'Đấu La 3': 'Đấu La 4', 'Đấu La 4': null });
// 日历默认部（凡间主线）：斗1 部起点之前也算斗1（前史）；与斗3同期的神界支线《唐门英雄传》由 wantsHeroTrack 粘性识别
function partOf(key) {
  if (!isNum(key)) return null;
  if (key >= PART_START['Đấu La 4']) return 'Đấu La 4';
  if (key >= PART_START['Đấu La 3']) return 'Đấu La 3';
  if (key >= PART_START['Thần giới']) return 'Thần giới';
  if (key >= PART_START['Đấu La 2']) return 'Đấu La 2';
  return 'Đấu La 1';
}
const partNo = (p) => PARTS.indexOf(p);

/** 一部正篇的最后结束日（幕索引里没有这一部时为 null） */
function partEnd(index, part) {
  const b = ((index && index.部) || []).find((x) => x.名 === part);
  return b && b.正篇.length ? Math.max(...b.正篇.map((a) => a[2])) : null;
}
function explicitHeroTrack(index, hint) {
  if (!hint) return false;
  if (hint === 'Anh hùng truyện') return true;
  if (!isObj(hint)) return false;
  if (hint.Bộ_hiện_tại === 'Anh hùng truyện') return true;
  if (typeof hint.Màn === 'string' && hint.Màn) {
    const hb = ((index && index.部) || []).find((b) => b.名 === 'Anh hùng truyện');
    if (hb) {
      if (hb['tiền sử'] && hint.Màn.startsWith(hb['tiền sử'])) return true;
      if (hb.前史.some((a) => a[0] === hint.Màn) || hb.正篇.some((a) => a[0] === hint.Màn)) return true;
    }
  }
  return false;
}
function wantsHeroTrack(index, hint) {
  if (explicitHeroTrack(index, hint)) return true;
  return isObj(hint) && hint.Bộ_hiện_tại === 'Thần giới' && hint.Tầng_thời_không === 'Thần giới';
}
function inHeroSpan(index, key, explicit) {
  const yxEnd = partEnd(index, 'Anh hùng truyện');
  if (yxEnd == null) return false;
  if (explicit) return key <= yxEnd;
  const sjEnd = partEnd(index, 'Thần giới');
  const lo = sjEnd != null ? sjEnd : PART_START['Thần giới'];
  return key > lo && key <= yxEnd;
}
// 斗3《龙王传说前史篇》第 4–14 幕（16346–22625 年凡间历史）与《神界传说》时间重叠：
// 当玩家开局选斗3 或当前已在斗3 凡间线（未显式切入神界时层）且未越过斗3 正篇终局时，粘性保持归属“斗3”
function explicitDou3Track(index, hint) {
  if (!hint) return false;
  if (hint === 'Đấu La 3') return true;
  if (!isObj(hint)) return false;
  if (hint.Tầng_thời_không === 'Thần giới') return false;
  if (hint.Bộ_hiện_tại === 'Đấu La 3') return true;
  if (typeof hint.Màn === 'string' && hint.Màn) {
    const d3 = ((index && index.部) || []).find((b) => b.名 === 'Đấu La 3');
    if (d3) {
      if (d3['tiền sử'] && hint.Màn.startsWith(d3['tiền sử'])) return true;
      if (d3.前史.some((a) => a[0] === hint.Màn) || d3.正篇.some((a) => a[0] === hint.Màn)) return true;
    }
  }
  return false;
}
function inDou3MortalSpan(index, key) {
  const d3End = partEnd(index, 'Đấu La 3');
  if (d3End == null) return false;
  const d2End = partEnd(index, 'Đấu La 2');
  const lo = d2End != null ? d2End : PART_START['Đấu La 2'];
  return key > lo && key <= d3End;
}
/** 剧情归哪一部管（= 当前部）：先按部起点落到日历上的部；过了这一部正篇的结尾，就归下一部（下一部的前史）。
 *  若明确在《唐门英雄传》支线（或从神界传说在神界时层延续下来），在英雄传尾声前都保持为“英雄”，之后并入“斗4”；
 *  若明确在《龙王传说》凡间线（含 16346–22625 年与神界传说重叠的凡间前史）且未入神界时层，在斗3 终局前保持为“斗3”。 */
function findActBook(index, actName) {
  if (!index || !actName || actName === 'giữa các màn') return null;
  for (const b of index.部 || []) {
    const preIdx = (b.前史 || []).findIndex((a) => a[0] === actName);
    if (preIdx >= 0) return { book: b, kind: 'pre', idx: preIdx };
    const mainIdx = (b.正篇 || []).findIndex((a) => a[0] === actName);
    if (mainIdx >= 0) return { book: b, kind: 'main', idx: mainIdx };
  }
  return null;
}
function contentPart(index, key, hint) {
  if (isObj(hint) && hint.Khoá_màn) {
    const hit = findActBook(index, hint.Khoá_màn);
    if (hit) return hit.book.名;
    if (hint.Khoá_màn === 'giữa các màn' && hint.Bộ_hiện_tại && PARTS.includes(hint.Bộ_hiện_tại)) return hint.Bộ_hiện_tại;
  }
  if (!isNum(key)) return null;
  if (wantsHeroTrack(index, hint) && inHeroSpan(index, key, explicitHeroTrack(index, hint))) return 'Anh hùng truyện';
  if (explicitDou3Track(index, hint) && inDou3MortalSpan(index, key)) return 'Đấu La 3';
  const p = partOf(key);
  if (!p) return null;
  const end = partEnd(index, p);
  const next = NEXT_PART[p];
  return end != null && key > end && next ? next : p;
}

// ───────── 原作指导：按外界日期定位当前幕 ─────────
// 索引格式（build.py 生成）：{ 部: [{ 名, 前史篇, 前史: [[幕名, 起, 止, 事]], 正篇: [[幕名, 起, 止, 事]] }] }
// 事 = [[事件号, 起, 止, 标题]]
const EMPTY_LOC = Object.freeze({ Nguồn: 'không', 篇: null, Màn: null, Màn_kế_tiếp: null, 指导名: null, Sự_kiện: [] });
const actPian = (name) => (name ? String(name).split('·')[0].trim() : null);

function pickPrehistory(book, key) {
  const all = [];
  book.前史.forEach((act, i) => act[3].forEach(([no, a, b, title]) => all.push({ id: `Màn ${i + 1} sự kiện ${no}`, a, b, title })));
  all.sort((x, y) => x.a - y.a || x.b - y.b);
  const ongoing = all.filter((e) => e.a <= key && key <= e.b);
  const past = all.filter((e) => e.b < key).sort((x, y) => x.b - y.b).slice(-2);
  const next = all.filter((e) => e.a > key).slice(0, Math.max(3, 6 - ongoing.length));
  const picked = [...past, ...ongoing.slice(-4), ...next];
  const seen = new Set();
  return picked.filter((e) => !seen.has(e.id) && seen.add(e.id)).sort((x, y) => x.a - y.a).map((e) => [e.id, e.a, e.b, e.title]);
}
function prehistoryLoc(book, key) {
  const first = book.正篇[0];
  return {
    Nguồn: 'tiền sử', 篇: book['tiền sử'], Màn: null, Màn_kế_tiếp: first ? first[0] : null,
    指导名: book['tiền sử'] + '（Lấy theo ngày）', Sự_kiện: pickPrehistory(book, key),
  };
}

/**
 * @param index  幕索引
 * @param key    外界日期键
 * @param prev   { 幕: 上一次的指导名, 事件: {id: {状态}} }，用于同一天开始的几幕依次推进
 * @param hint   可选：当前部名或 { 当前部, 幕, 时层 }，用于识别与斗3同期的《唐门英雄传》支线
 */
function locateAct(index, key, prev, hint, opts) {
  if (!index) return { ...EMPTY_LOC };
  const manualPin = prev && typeof prev.Khoá_màn === 'string' && prev.Khoá_màn.trim() ? prev.Khoá_màn.trim() : null;
  const pinHit = manualPin && manualPin !== 'giữa các màn' ? findActBook(index, manualPin) : null;
  if (!isNum(key) && !pinHit && manualPin !== 'giữa các màn') return { ...EMPTY_LOC };

  const explicitHero = explicitHeroTrack(index, hint) || explicitHeroTrack(index, prev);
  const useHero = explicitHero || wantsHeroTrack(index, hint) || wantsHeroTrack(index, prev);
  const hintBlocksDou3 = hint === 'Thần giới' || hint === 'Anh hùng truyện' || (isObj(hint) && (hint.Tầng_thời_không === 'Thần giới' || (hint.Bộ_hiện_tại && hint.Bộ_hiện_tại !== 'Đấu La 3')));
  const useDou3 = !useHero && !hintBlocksDou3 && (explicitDou3Track(index, hint) || explicitDou3Track(index, prev)) && (isNum(key) ? inDou3MortalSpan(index, key) : true);
  const autoPart = isNum(key) ? (useHero && inHeroSpan(index, key, explicitHero) ? 'Anh hùng truyện' : useDou3 ? 'Đấu La 3' : partOf(key)) : null;
  const hintPart = typeof hint === 'string' ? hint : (isObj(hint) ? hint.Bộ_hiện_tại : null);
  const part = pinHit ? pinHit.book.名 : (manualPin === 'giữa các màn' && PARTS.includes(hintPart) ? hintPart : (autoPart || (PARTS.includes(hintPart) ? hintPart : null)));
  const books = index.部 || [];
  const book = books.find((b) => b.名 === part);
  const heroBook = books.find((b) => b.名 === 'Anh hùng truyện');
  const nextName = part === 'Thần giới' && useHero && heroBook && heroBook.正篇.length ? 'Anh hùng truyện' : NEXT_PART[part];
  const nextBook = nextName ? books.find((b) => b.名 === nextName) : null;
  if (!book || !book.正篇.length) return { ...EMPTY_LOC };
  const acts = book.正篇;

  // 玩家手动锁幕（ADR 0027）：锚定前史幕、正篇幕或幕间自由过渡，不受外界日期回退/快进影响；该幕事件全部结算完毕时自动顺延下一幕
  if (manualPin === 'giữa các màn') {
    let nextAct = acts[0][0];
    let pian = actPian(nextAct);
    if (isNum(key)) {
      const idx = acts.findIndex((a) => a[1] > key);
      if (idx >= 0) {
        nextAct = acts[idx][0];
        pian = actPian(acts[Math.max(0, idx - 1)][0]);
      } else {
        nextAct = nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null;
        pian = actPian(acts[acts.length - 1][0]);
      }
    }
    return { Nguồn: 'giữa các màn', 篇: pian, Màn: null, Màn_kế_tiếp: nextAct, 指导名: null, Sự_kiện: [], Khoá_màn: 'giữa các màn' };
  }
  if (pinHit && pinHit.book.名 === book.名) {
    const batchLock = !!(opts && opts.lockAct);
    const isSettledAll = (actTuple) => {
      if (batchLock || !prev || prev.Màn !== actTuple[0]) return false;
      const evs = actTuple[3] || [];
      if (!evs.length) return false;
      const st = prev.Sự_kiện || {};
      return evs.every(([no]) => st['Sự kiện ' + no] && st['Sự kiện ' + no].Trạng_thái && st['Sự kiện ' + no].Trạng_thái !== 'chưa xảy ra');
    };
    if (pinHit.kind === 'pre') {
      const preList = book.前史 || [];
      let pCur = pinHit.idx;
      if (isSettledAll(preList[pCur])) {
        if (pCur + 1 < preList.length) {
          pCur += 1;
        } else {
          const firstMain = acts[0];
          return {
            Nguồn: 'Màn_hiện_tại', 篇: actPian(firstMain[0]), Màn: firstMain[0],
            Màn_kế_tiếp: acts[1] ? acts[1][0] : (nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null),
            指导名: firstMain[0], Sự_kiện: firstMain[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
            Khoá_màn: firstMain[0],
          };
        }
      }
      const pAct = preList[pCur];
      const pNext = preList[pCur + 1] ? preList[pCur + 1][0] : acts[0][0];
      return {
        Nguồn: 'tiền sử', 篇: actPian(pAct[0]) || book['tiền sử'], Màn: pAct[0], Màn_kế_tiếp: pNext,
        指导名: pAct[0], Sự_kiện: pAct[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
        Khoá_màn: pAct[0],
      };
    }
    let mCur = pinHit.idx;
    if (isSettledAll(acts[mCur])) {
      if (mCur + 1 < acts.length) {
        mCur += 1;
      } else {
        return nextBook && nextBook.正篇.length && isNum(key)
          ? prehistoryLoc(nextBook, key)
          : { Nguồn: 'giữa các màn', 篇: actPian(acts[mCur][0]), Màn: null, Màn_kế_tiếp: nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null, 指导名: null, Sự_kiện: [], Khoá_màn: null };
      }
    }
    const mAct = acts[mCur];
    return {
      Nguồn: 'Màn_hiện_tại', 篇: actPian(mAct[0]), Màn: mAct[0],
      Màn_kế_tiếp: acts[mCur + 1] ? acts[mCur + 1][0] : (nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null),
      指导名: mAct[0], Sự_kiện: mAct[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
      Khoá_màn: mAct[0],
    };
  }

  if (!isNum(key)) return { ...EMPTY_LOC };
  if (key < acts[0][1]) return prehistoryLoc(book, key);
  let last = 0;
  for (let lo = 0, hi = acts.length - 1; lo <= hi;) {
    const mid = (lo + hi) >> 1;
    if (acts[mid][1] <= key) { last = mid; lo = mid + 1; } else hi = mid - 1;
  }
  // 幕的时间跨度彼此重叠（长事件把“本幕时间”拉长）。推进规则：
  // 从上一轮所在的幕出发（没有就从“开始日 ≤ 外界日期的最后一幕”所在的同日组第一幕出发），
  // 这一幕已经整段过去，或它到期的事件都有了结果，才推进到下一幕；最远推进到开始日 ≤ 外界日期的最后一幕。
  // 批处理中（opts.lockAct）：整轮 <JSONPatch> 尚未执行完毕前锁在当前幕，防止第 1 条补丁提前跳幕导致后续同编号事件串台写入下一幕。
  let g0 = last;
  while (g0 > 0 && acts[g0 - 1][1] === acts[last][1]) g0 -= 1;
  const pi = prev && prev.Màn ? acts.findIndex((a) => a[0] === prev.Màn) : -1;
  const lockAct = !!(opts && opts.lockAct && pi >= 0);
  let cur = lockAct ? pi : (pi >= 0 && pi <= last ? pi : g0);
  if (!lockAct) {
    while (cur < last) {
      const [, , end, evs] = acts[cur];
      if (key > end) { cur += 1; continue; }
      const st = cur === pi ? (prev && prev.Sự_kiện) || {} : {};
      const due = evs.filter((e) => e[1] <= key);
      if (due.every(([no]) => st['Sự kiện ' + no] && st['Sự kiện ' + no].Trạng_thái && st['Sự kiện ' + no].Trạng_thái !== 'chưa xảy ra')) cur += 1;
      else break;
    }
  }
  if (!lockAct && cur === last) {
    const lastEnd = Math.max(...acts.map((a) => a[2]));
    if (last === acts.length - 1 && key > lastEnd) {
      // 两部之间：用下一部的前史篇
      return nextBook && nextBook.正篇.length ? prehistoryLoc(nextBook, key) : { ...EMPTY_LOC };
    }
    if (key > acts[last][2] && last + 1 < acts.length && key < acts[last + 1][1]) {
      return { Nguồn: 'giữa các màn', 篇: actPian(acts[last + 1][0]), Màn: null, Màn_kế_tiếp: acts[last + 1][0], 指导名: null, Sự_kiện: [] };
    }
  }
  const act = acts[cur];
  return {
    Nguồn: 'Màn_hiện_tại', 篇: actPian(act[0]), Màn: act[0], Màn_kế_tiếp: acts[cur + 1] ? acts[cur + 1][0] : (nextBook && nextBook.正篇[0] ? nextBook.正篇[0][0] : null),
    指导名: act[0], Sự_kiện: act[3].map(([no, a, b, title]) => ['Sự kiện ' + no, a, b, title]),
  };
}

// 篇级时间表（外界日期未设定时给 AI 定日期用）
function pianTable(index) {
  const rows = [];
  for (const book of (index && index.部) || []) {
    const by = new Map();
    for (const [name, a] of book.正篇) {
      const p = actPian(name);
      if (!by.has(p)) by.set(p, { 篇: p, 起: a, 幕数: 0 });
      by.get(p).幕数 += 1;
    }
    rows.push(...[...by.values()].map((r) => ({ 部: book.名, ...r })));
  }
  return rows;
}

// ───────── 力量辅助（3.0.0 综合战力与对抗骰详见 共用/战力.js，ADR 0016）─────────
const GOD_LEVEL = Object.freeze({ 'thần quan': 99, 'thần cấp ba': 100, 'thần cấp hai': 110, 'thần cấp một': 120, 'Chuẩn Thần Vương': 135, 'Thần Vương': 150 });
const BEAST_POINTS = [[10, 10], [100, 24], [1e3, 44], [1e4, 70], [5e4, 86], [1e5, 95], [1e6, 109]];
const FIERCE_POINTS = [[2e5, 98], [3e5, 100], [4e5, 101], [5e5, 103], [7e5, 105], [8e5, 108], [9e5, 108], [9.9e5, 109], [1e6, 109]];
const NON_COMBAT_BEAST = /天梦冰蚕|非战斗魂兽|不擅战斗|无战斗力|无攻击力|Thiên Mộng Băng Tằm|hồn thú phi chiến đấu|không giỏi chiến đấu|không có (?:sức chiến đấu|chiến lực|lực công kích)/u;
function isNonCombatBeast(p) {
  if (!p) return false;
  const text = [p.Họ_tên, p.Chủng_tộc, p.Thân_phận, p.Ghi_chú].filter(Boolean).join(' ');
  return NON_COMBAT_BEAST.test(text);
}
function logInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (Math.log10(x) - Math.log10(x0)) / (Math.log10(x1) - Math.log10(x0)) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
function linInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) return y0 + (x - x0) / (x1 - x0) * (y1 - y0);
  }
  return points[points.length - 1][1];
}
// 魂兽修为年限 → 魂力池容量参考阶（供 maxSoulPower 派生蓝条上限用）
function beastLevel(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 1e6) return 109;
  if (fierce || years >= 2e5) return Math.round(logInterp(FIERCE_POINTS, Math.max(years, 2e5)));
  if (years < 10) return Math.max(1, Math.round(years));
  return Math.round(logInterp(BEAST_POINTS, years));
}
function activeSoul(p) {
  const list = entriesOf(p && p.Võ_hồn).filter(([, w]) => w && w.Hình_thái !== 'Huyết_mạch');
  const on = list.find(([, w]) => w.Đang_dùng);
  return on ? on[1] : list[0] ? list[0][1] : null;
}
const hasSeat = (p) => !!(p && p.Thần_đồ && p.Thần_đồ.Thần_vị);
const isTrueGod = (p) => hasSeat(p) || !!(p && p.Thần_giai && GOD_LEVEL[p.Thần_giai] >= 100);
const PEAK_TIERS = Object.freeze(['chuẩn bán thần', 'bán thần', 'chuẩn thần']);
// 极限阶位的显示：斗3（及神界、英雄）用原名；斗4 准神叫半步神级、另两层不另标；斗1、斗2 不出现这三个词
function peakLabel(tier, part) {
  if (!PEAK_TIERS.includes(tier)) return null;
  if (part === 'Đấu La 1' || part === 'Đấu La 2') return null;
  if (part === 'Đấu La 4') return tier === 'chuẩn thần' ? 'Bán bước thần cấp' : null;
  return tier;
}

// ───────── 称号、下一道坎、精神力境界 ─────────
const TITLES = ['Hồn Sĩ', 'Hồn Sư', 'Đại Hồn Sư', 'Hồn Tôn', 'Hồn Tông', 'Hồn Vương', 'Hồn Đế', 'Hồn Thánh', 'Hồn Đấu La', 'Phong Hào Đấu La'];
function beastTitle(years, fierce) {
  if (!isNum(years)) return 'hồn thú';
  if (years >= 1e6) return 'Hồn thú triệu năm';
  if (fierce) return 'Hung_thú';
  if (years >= 1e5) return 'Hồn thú mười vạn năm';
  if (years >= 1e4) return 'Hồn thú vạn năm';
  if (years >= 1e3) return 'Hồn thú ngàn năm';
  if (years >= 100) return 'Hồn thú trăm năm';
  return 'Hồn thú mười năm';
}
function titleOf(p, part) {
  const seat = p.Thần_đồ && p.Thần_đồ.Thần_vị;
  if (seat && seat.Thần_giai) return seat.Thần_giai;
  if (p.Thần_giai && GOD_LEVEL[p.Thần_giai]) return p.Thần_giai;
  const L = p.Cấp_hồn_lực;
  if (!isNum(L)) return p.Xuất_thân === 'hồn thú' || isNum(p.Niên_hạn_tu_vi) ? beastTitle(p.Niên_hạn_tu_vi, p.Hung_thú) : '';
  if (L >= 100 && part === 'Đấu La 4') return L >= 120 ? 'siêu thần' : L >= 110 ? 'chân thần' : 'Thần_cấp';
  if (L >= 99) return part === 'Đấu La 1' ? 'Tuyệt Thế Đấu La' : 'Cực Hạn Đấu La';
  if (L >= 95) return part === 'Đấu La 1' ? 'Đỉnh Phong Đấu La' : 'Siêu Cấp Đấu La';
  // 卡在整十级时，已经拿到下一个魂环就算进了下一档（30 级三环＝魂尊）
  const idx = Math.max(Math.ceil(L / 10) - 1, Math.min(ringCount(p), Math.floor(L / 10)));
  return TITLES[clampN(idx, 0, 9)];
}
const RING_ORD = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
function ringCount(p) {
  let n = 0;
  for (const [, w] of entriesOf(p.Võ_hồn)) {
    if (!w || w.Hình_thái === 'Huyết_mạch') continue;
    n = Math.max(n, (w.Hồn_hoàn || []).filter((r) => r && !r.Thần_cấp).length);
  }
  return n;
}
// 魂核（§27.5）：第一颗斗1、斗2、神界、英雄 90 级，斗3、斗4 70 级；99 级要第二颗。凝成、开裂、受损、封印都算有；只提醒，不拦升级
const CORE_HELD = Object.freeze(['ngưng thành', 'nứt vỡ', 'tổn hại', 'phong ấn']);
const coreGate = (part) => (part === 'Đấu La 3' || part === 'Đấu La 4' ? 70 : 90);
const coresHeld = (p) => (Array.isArray(p && p.Hồn_hạch) ? p.Hồn_hạch.filter((c) => c && CORE_HELD.includes(c.Giai_đoạn)).length : 0);
const coresNeeded = (level, part) => (!isNum(level) ? 0 : level >= 99 ? 2 : level >= coreGate(part) ? 1 : 0);
function nextHurdle(p, part, isHero) {
  const res = ringHurdle(p, part, isHero);
  const L = p.Cấp_hồn_lực;
  if (!res || !isNum(L) || (p.Thần_đồ && p.Thần_đồ.Thần_vị) || (p.Thần_giai && GOD_LEVEL[p.Thần_giai]) || L > 99) return res;
  // NPC 没记过魂核时当资料不全，不提醒（同魂环）
  if (!isHero && !(Array.isArray(p.Hồn_hạch) && p.Hồn_hạch.length)) return res;
  const held = coresHeld(p), nowNeed = coresNeeded(L, part);
  const ord = (n) => RING_ORD[n] || n;
  // 魂核的话插在“；再往上需……”前面
  const put = (txt) => ({ ...res, Ghi_chú: res.Ghi_chú.includes('; Lên trên nữa') ? res.Ghi_chú.replace('; Lên trên nữa', txt + '; Lên trên nữa') : res.Ghi_chú + txt });
  if (nowNeed > held) {
    const why = held === 0 ? `từ cấp ${coreGate(part)} phải có hồn hạch` : 'cấp 99 cần hồn hạch thứ hai';
    return put(`; thiếu hồn hạch thứ ${held + 1} (${why}, hiện có ${held} viên; không chặn lên cấp)`);
  }
  const T = res.Cấp;
  if (isNum(T) && T <= 99 && coresNeeded(T, part) > held) return put(`, đồng thời ngưng tụ hồn hạch thứ ${held + 1}`);
  return res;
}
function ringHurdle(p, part, isHero) {
  const L = p.Cấp_hồn_lực;
  const peak = part === 'Đấu La 1' ? 'Tuyệt Thế Đấu La' : 'Cực Hạn Đấu La';
  const seat = p.Thần_đồ && p.Thần_đồ.Thần_vị;
  if (!isNum(L)) {
    const y = p.Niên_hạn_tu_vi;
    if (!isNum(y)) return null;
    if (y < 1e5) return { Cấp: null, Ghi_chú: `Thiên kiếp mười vạn năm · Còn lại${cnNumber(1e5 - y)} năm` };
    if (y < 1e6) return { Cấp: null, Ghi_chú: p.Hung_thú ? 'Thiên kiếp lần tới · Hướng tới triệu năm' : 'Thiên kiếp mười vạn năm đã tới · Vượt qua liền thành hung thú' };
    return { Cấp: null, Ghi_chú: 'Triệu năm · Cận thần' };
  }
  if (seat && part !== 'Đấu La 4') return { Cấp: null, Ghi_chú: 'Đã thành thần · Thăng cấp thần giai theo cốt truyện' };
  if (part === 'Đấu La 4') {
    if (L >= 120) return { Cấp: 150, Ghi_chú: 'Thần Vương (suy đoán cấp 150 trở lên)' };
    if (L >= 110) return { Cấp: 120, Ghi_chú: 'Cấp 120 · Siêu thần' };
    if (L >= 100) return { Cấp: 110, Ghi_chú: 'Cấp 110 · Chân thần' };
    if (L >= 99) return { Cấp: 100, Ghi_chú: 'Cấp 100 · Thần cấp (giai thứ mười)' };
  } else if (L >= 99) return { Cấp: null, Ghi_chú: `Cấp 99 · ${peak}; muốn lên cao hơn cần kế thừa thần vị` };
  if (L >= 90) return { Cấp: 99, Ghi_chú: part === 'Đấu La 4' ? `Cấp 99 · ${peak}` : `Cấp 99 · ${peak}; muốn lên cao hơn cần thần vị` };
  const rings = ringCount(p);
  // 等级已经越过了魂环数撑得住的瓶颈（不硬压，只提醒）。NPC 一个魂环都没记时当资料不全，不提醒。
  const owed = p.Hồn_lực_tiên_thiên >= 20 && L <= 20 ? 0 : Math.min(9, Math.ceil(L / 10) - 1);
  if (rings < owed && (isHero || rings > 0)) {
    return { Cấp: (rings + 1) * 10, Ghi_chú: `${L} cấp nên có ${owed} hồn hoàn, hiện ghi ${rings} · thiếu hồn hoàn thứ ${RING_ORD[rings + 1] || rings + 1}` };
  }
  let T = Math.max(10, Math.ceil(L / 10) * 10);
  while (rings >= T / 10 && T < 90) T += 10;
  const need = Math.min(T / 10, rings + 1); if (need < T / 10) T = Math.max(need * 10, p.Hồn_lực_tiên_thiên >= 20 ? 20 : 0);
  return { Cấp: T, Ghi_chú: `Bình cảnh cấp ${T} · cần hồn hoàn thứ ${need}` };
}
const SPIRIT_REALMS = ['Linh Nguyên cảnh', 'Linh Thông cảnh', 'Linh Hải cảnh', 'Linh Uyên cảnh', 'Linh Vực cảnh', 'Thần Nguyên cảnh'];
function spiritRealm(points, part) {
  if (!isNum(points)) return null;
  const cut = part === 'Đấu La 4' ? [50, 500, 5000, 20000, 50000] : [100, 500, 5000, 20000, 50000];
  let i = 0;
  while (i < cut.length && points >= cut[i]) i += 1;
  return SPIRIT_REALMS[i];
}

// ───────── 魂环颜色 ─────────
function ringColor(r) {
  if (r.Thần_cấp) return 'Thần kim';
  if (r.Hung_thú) return 'Chanh kim';
  const y = r.Niên_hạn;
  if (!isNum(y)) return 'Đặc thù'; // 血脉魂环等不按年限计的，显示看特殊色
  if (y >= 1e6) return 'Kim';
  if (y >= 1e5) return 'Hồng';
  if (y >= 1e4) return 'Hắc';
  if (y >= 1e3) return 'Tử';
  if (y >= 100) return 'Hoàng';
  return 'Bạch';
}
const goldLines = (r, color) => (color === 'Hồng' && isNum(r.Niên_hạn) ? Math.floor(r.Niên_hạn / 1e5) : 0);

// ───────── 好感 ─────────
const AFFECTION_STAGES = Object.freeze([
  [-151, 'không đội trời chung'], [-101, 'thù hận'], [-51, 'địch ý'], [-21, 'cảnh giác'], [20, 'người dưng'],
  [50, 'thân thiện'], [100, 'tin tưởng'], [150, 'thân cận'], [Infinity, 'bạn sinh tử'],
]);
function affectionStage(v) {
  if (!isNum(v)) return 'người dưng';
  if (v <= -151) return 'không đội trời chung';
  for (const [hi, name] of AFFECTION_STAGES.slice(1)) if (v <= hi) return name;
  return 'bạn sinh tử';
}

// ───────── 时层 ─────────
const LAYERS = Object.freeze(['lịch sử thực', 'Thần giới', 'tiểu thế giới', 'ảo cảnh', 'thế giới ảo']);
const DAMAGE_MODE = Object.freeze({ 'lịch sử thực': 'thật', 'Thần giới': 'thật', 'tiểu thế giới': 'thật', 'ảo cảnh': 'chỉ trừ tinh thần', 'thế giới ảo': 'Khí_huyết_hình_chiếu' });

// ───────── 真实魂力容量池（ADR 0007）─────────
const SOUL_POOL_PTS = Object.freeze([
  [0, 20], [10, 100], [20, 240], [30, 500], [40, 1000], [50, 2000], [60, 4000],
  [70, 8000], [80, 15000], [90, 30000], [95, 50000], [99, 80000],
  [100, 150000], [108, 280000], [110, 350000], [120, 800000], [135, 1500000], [150, 2500000], [160, 3500000],
]);
function nicePool(n) {
  const v = Math.max(20, n);
  const step = v < 200 ? 5 : v < 2000 ? 10 : v < 20000 ? 100 : v < 200000 ? 1000 : 5000;
  return Math.round(v / step) * step;
}
function maxSoulPower(p, part) {
  let lv = 0;
  if (p && isNum(p.Cấp_hồn_lực)) lv = p.Cấp_hồn_lực;
  else if (p && isNum(p.Niên_hạn_tu_vi)) lv = isNonCombatBeast(p) && p.Niên_hạn_tu_vi >= 1e5 ? 100 : beastLevel(p.Niên_hạn_tu_vi, p.Hung_thú);
  const seat = p && p.Thần_đồ && p.Thần_đồ.Thần_vị;
  if (seat && part !== 'Đấu La 4' && GOD_LEVEL[seat.Thần_giai]) lv = Math.max(lv, GOD_LEVEL[seat.Thần_giai]);
  if (!seat && p && part !== 'Đấu La 4' && GOD_LEVEL[p.Thần_giai]) lv = Math.max(lv, GOD_LEVEL[p.Thần_giai]);
  return nicePool(linInterp(SOUL_POOL_PTS, Math.max(0, lv)));
}

// ───────── 明文三币钱包与币种校验（ADR 0007）─────────
const SOUL_COIN_UNIT = Object.freeze({
  'Kim hồn tệ': 100, 金币: 100, Kim: 100,
  'Ngân hồn tệ': 10, 银币: 10, Ngân: 10,
  'Đồng hồn tệ': 1, 铜币: 1, đồng: 1, 魂币: 1, 铜魂币总计: 1,
});
const PART_CURRENCIES = Object.freeze({
  'Đấu La 3': new Set(['Đồng liên bang', 'Tinh La tệ', 'Đấu Linh tệ']),
  'Đấu La 4': new Set(['Đồng liên bang', 'Đấu La tệ', 'Long Mã tệ']),
  'Thần giới': new Set(),
  'Anh hùng truyện': new Set(),
});
function parseSoulCoinValue(val, defaultCopper = 100) {
  if (isNum(val)) return val * defaultCopper;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[\s,，]/g, '').replace(/^(?:约|khoảng|cấp)/u, '');
  if (!s) return null;
  const segRe = /(-?\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)(?:枚|个)?(金魂币|银魂币|铜魂币|金币|银币|铜币|金|银|铜|[Kk]imhồntệ|[Nn]gânhồntệ|[Đđ]ồnghồntệ|[Kk]im|[Nn]gân|[Đđ]ồng)/gu;
  let sum = 0, matched = '', m;
  while ((m = segRe.exec(s)) !== null) {
    const n = parseAmount(m[1]);
    if (n == null) return null;
    const u = (/^(?:金|[Kk]im)/u.test(m[2]) ? 100 : /^(?:银|[Nn]gân)/u.test(m[2]) ? 10 : 1);
    sum += n * u;
    matched += m[0];
  }
  if (matched && s.replace(segRe, '') === '') return sum;
  const plain = s.replace(/(?:(?:枚|个)?(?:魂币|币)|hồntệ|tệ|xu)$/u, '');
  const n = parseAmount(plain);
  return n == null ? null : n * defaultCopper;
}
function splitCopper(totalCopper) {
  const c = Math.max(0, Math.round(totalCopper || 0));
  return { 'Kim hồn tệ': Math.floor(c / 100), 'Ngân hồn tệ': Math.floor((c % 100) / 10), 'Đồng hồn tệ': c % 10 };
}
function parseModernCoinValue(val) {
  if (isNum(val)) return val;
  if (typeof val !== 'string') return null;
  const s = val.replace(/[\s,，]/g, '').replace(/^(?:约|khoảng|cấp)/u, '').replace(/(?:联邦币|星罗币|斗灵币|斗罗币|龙马币|币|元|[Đđ]ồngliênbang|[Tt]inh[Ll]atệ|[Đđ]ấu[Ll]inhtệ|[Đđ]ấu[Ll]atệ|[Ll]ong[Mm]ãtệ|tệ|đồng)$/u, '');
  return parseAmount(s);
}
function normalizeWallet(raw, part) {
  if (!isObj(raw)) return {};
  const keys = Object.keys(raw);
  if (!keys.length) return {};
  const hasSoulCoin = keys.some((k) => Object.prototype.hasOwnProperty.call(SOUL_COIN_UNIT, k));
  if (part === 'Đấu La 1' || part === 'Đấu La 2' || (!part && hasSoulCoin)) {
    let copper = 0, seen = false;
    for (const [k, v] of Object.entries(raw)) {
      const unit = SOUL_COIN_UNIT[String(k).trim()];
      if (!unit) continue;
      const c = parseSoulCoinValue(v, unit);
      if (c != null) { copper += c; seen = true; }
    }
    return seen ? splitCopper(copper) : { 'Kim hồn tệ': 0, 'Ngân hồn tệ': 0, 'Đồng hồn tệ': 0 };
  }
  if (part && Object.prototype.hasOwnProperty.call(PART_CURRENCIES, part)) {
    const allow = PART_CURRENCIES[part];
    if (!allow.size) return {};
    const out = {};
    for (const [k, v] of Object.entries(raw)) {
      const key = String(k).trim();
      if (!allow.has(key)) continue;
      const n = parseModernCoinValue(v);
      if (n != null) out[key] = Math.max(0, Math.round(n));
    }
    return out;
  }
  const out = {};
  for (const [k, v] of Object.entries(raw)) {
    const n = parseModernCoinValue(v);
    if (n != null) out[String(k).trim()] = Math.max(0, Math.round(n));
  }
  return out;
}
/** 从玩家开场想法/背景文字中识别显式初始钱数（如“一开始只有1000铜魂币”“身无分文”“500联邦币”）；未提及时返回 null */
function parseWalletHint(text, part) {
  const s = String(text || '');
  if (!s.trim()) return null;
  if (/身无分文|分文皆无|一文不名|分文未带|兜比脸干净|[Kk]hông (?:có )?(?:một )?(?:xu|đồng)(?: dính túi| nào)?|[Tt]rắng tay|[Rr]ỗng túi|[Kk]hông một xu/u.test(s)) {
    if (part === 'Đấu La 1' || part === 'Đấu La 2') return { 'Kim hồn tệ': 0, 'Ngân hồn tệ': 0, 'Đồng hồn tệ': 0 };
    if (part === 'Đấu La 3' || part === 'Đấu La 4') return { 'Đồng liên bang': 0 };
    return {};
  }
  if (part === 'Đấu La 1' || part === 'Đấu La 2') {
    const re = /(\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)\s*(?:枚|个)?\s*(金魂币|银魂币|铜魂币|金币|银币|铜币|[Kk]im hồn tệ|[Nn]gân hồn tệ|[Đđ]ồng hồn tệ)/gu;
    let copper = 0, hit = false, m;
    while ((m = re.exec(s)) !== null) {
      const n = parseAmount(m[1]);
      if (n == null) continue;
      const u = (/^(?:金|[Kk]im)/u.test(m[2]) ? 100 : /^(?:银|[Nn]gân)/u.test(m[2]) ? 10 : 1);
      copper += n * u;
      hit = true;
    }
    return hit ? splitCopper(copper) : null;
  }
  if (part === 'Đấu La 3' || part === 'Đấu La 4') {
    const re = /(\d+(?:\.\d+)?(?:万|亿)?|[零〇一二两三四五六七八九十百千万亿]+)\s*(联邦币|星罗币|斗灵币|斗罗币|龙马币|Đồng liên bang|Tinh La tệ|Đấu Linh tệ|Đấu La tệ|Long Mã tệ)/gu;
    const out = {};
    let hit = false, m;
    const allow = PART_CURRENCIES[part];
    while ((m = re.exec(s)) !== null) {
      if (!allow.has(m[2])) continue;
      const n = parseAmount(m[1]);
      if (n == null) continue;
      out[m[2]] = (out[m[2]] || 0) + Math.max(0, Math.round(n));
      hit = true;
    }
    return hit ? out : null;
  }
  return null;
}

/* 斗罗变量 · 3.1.0 全维度综合战力与真战斗 2d10 对抗骰引擎（纯函数，不碰 DOM / z / 宿主）
 * 依赖（同一作用域）：共用/规则.js；宗门血脉加载后可读 bloodTier / bloodLine / BLOOD_TIERS。
 * 设计依据：ADR 0016、ADR 0018（全维度乘算战力、五槽同源统合血脉、凡神平滑收敛与纯交战 2d10 对抗骰参考）。
 */

// ───────── 1. 基准修为战力标尺与双向折算 ─────────
// 裸装 + 同级标准最佳配环下的修为基准锚点（对数线性插值，严格单调递增）
const BASE_POWER_PTS = Object.freeze([
  [0, 8], [1, 15], [10, 100], [20, 300], [30, 1000], [40, 3200],
  [50, 10000], [60, 32000], [70, 120000], [80, 400000], [89, 1100000],
  [90, 1500000], [91, 2200000], [92, 3300000], [93, 5000000], [94, 7500000],
  [95, 16000000], [96, 24000000], [97, 36000000], [98, 55000000], [99, 90000000],
  [100, 800000000], [110, 3000000000], [120, 12000000000], [135, 50000000000],
  [150, 200000000000], [160, 500000000000],
]);

// 99 级极限斗罗三阶基准（准半神 9,000万 / 半神 1.5亿 / 准神 2.6亿；神元境再拔高 18%）
const PEAK_BASE_POWER = Object.freeze({ 'chuẩn bán thần': 90000000, 'bán thần': 150000000, 'chuẩn thần': 260000000 });

// 神位神阶基准（斗1–斗3 及神界/英雄；斗4 100+ 级与神阶取高）
const GOD_BASE_POWER = Object.freeze({
  'thần quan': 90000000,
  'thần cấp ba': 800000000,
  'thần cấp hai': 3000000000,
  'thần cấp một': 12000000000,
  'Chuẩn Thần Vương': 50000000000,
  'Thần Vương': 200000000000,
});

// 魂兽与凶兽修为年限基准（已内含该年限魂兽常规体魄与本族基础血脉；帝天 80 万年常态约 3.8 亿）
const BEAST_POWER_PTS = Object.freeze([
  [1, 15], [10, 100], [100, 250], [1000, 4500], [10000, 120000],
  [50000, 650000], [99999, 9500000], [100000, 18000000], [199999, 48000000],
]);
const FIERCE_POWER_PTS = Object.freeze([
  [200000, 65000000], [300000, 100000000], [400000, 135000000],
  [500000, 190000000], [700000, 280000000], [800000, 380000000],
  [900000, 430000000], [990000, 480000000], [1000000, 520000000],
]);

// 对数空间的线性插值（y 取对数，保证指数曲线平滑）
function expInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  const [x0, y0] = points[points.length - 2], [x1, y1] = points[points.length - 1];
  const slope = (Math.log(y1) - Math.log(y0)) / Math.max(1, x1 - x0);
  return Math.exp(Math.log(y1) + Math.min(30, x - x1) * slope);
}

// x 与 y 均取对数插值（用于魂兽年限）
function logLogInterp(points, x) {
  if (x <= points[0][0]) return points[0][1];
  for (let i = 1; i < points.length; i += 1) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    if (x <= x1) {
      const t = (Math.log10(Math.max(1, x)) - Math.log10(Math.max(1, x0))) / Math.max(1e-9, Math.log10(x1) - Math.log10(x0));
      return Math.exp(Math.log(y0) + t * (Math.log(y1) - Math.log(y0)));
    }
  }
  return points[points.length - 1][1];
}

/** 任意修为参考等级（0–160）对应的标准基准战力 */
function basePowerAtLv(lv) {
  if (!isNum(lv) || lv <= 0) return 8;
  return Math.round(expInterp(BASE_POWER_PTS, clampN(lv, 0, 165)));
}

/** 由战力数值反推连续参考阶数（0–160，保留 1 位小数；供折算境界、宗门实力与旧成就条件无损映射） */
function realmLvOfPower(power) {
  const p = isNum(power) ? Math.max(8, power) : 8;
  if (p <= BASE_POWER_PTS[0][1]) return 0;
  for (let i = 1; i < BASE_POWER_PTS.length; i += 1) {
    const [x0, y0] = BASE_POWER_PTS[i - 1], [x1, y1] = BASE_POWER_PTS[i];
    if (p <= y1) {
      // 99 级（9000万）与 100 级神级（8亿）之间是准神/高阶凶兽战力带（映射为 99.0–99.9，满 8 亿才算破百入神级）
      if (x0 === 99 && x1 === 100) {
        if (p < y1) {
          const r = (Math.log(p) - Math.log(y0)) / (Math.log(y1) - Math.log(y0));
          return Math.round((99 + r * 0.9) * 10) / 10;
        }
        return 100;
      }
      const t = (Math.log(p) - Math.log(y0)) / Math.max(1e-9, Math.log(y1) - Math.log(y0));
      return Math.round((x0 + t * (x1 - x0)) * 10) / 10;
    }
  }
  return 160;
}

/** 战力大数字可读化：850 / 3,200 / 12.5万 / 1,850万 / 3.80亿 / 2,000亿 */
function fmtPower(n) {
  if (!isNum(n) || n <= 0) return '0';
  const v = Math.round(n);
  if (v < 10000) return v.toLocaleString('vi-VN');
  if (v < 100000000) {
    const w = v / 10000;
    const s = w >= 100 ? Math.round(w).toLocaleString('vi-VN') : w >= 10 ? w.toFixed(1).replace(/\.0$/, '') : w.toFixed(2).replace(/\.?0+$/, '');
    return s + ' vạn';
  }
  const y = v / 100000000;
  if (y >= 10000) {
    const wy = y / 10000;
    return (wy >= 100 ? Math.round(wy).toLocaleString('vi-VN') : wy.toFixed(1).replace(/\.0$/, '')) + ' vạn ức';
  }
  const s = y >= 100 ? Math.round(y).toLocaleString('vi-VN') : y >= 10 ? y.toFixed(1).replace(/\.0$/, '') : y.toFixed(2).replace(/0$/, '').replace(/\.$/, '');
  return s + ' ức';
}

/** 战力数值 → 直观折算境界评语（只读辅助显示，不参与判定） */
function realmTextOfPower(power, part) {
  if (!isNum(power) || power <= 0) return 'Phàm tục chưa nhập lưu';
  const p1 = part === 'Đấu La 1';
  if (power >= 150000000000) return 'Chiến lực cảnh giới Thần Vương';
  if (power >= 40000000000) return part === 'Đấu La 4' ? 'Xấp xỉ chuẩn Thần Vương (cấp 135+)' : 'Chiến lực bán bộ Thần Vương';
  if (power >= 9500000000) return part === 'Đấu La 4' ? 'Xấp xỉ siêu thần cấp (cấp 120+)' : 'Xấp xỉ thần kỳ cấp một';
  if (power >= 2400000000) return part === 'Đấu La 4' ? 'Xấp xỉ chân thần cấp (cấp 110+)' : 'Xấp xỉ thần kỳ cấp hai';
  if (power >= 720000000) return part === 'Đấu La 4' ? 'Xấp xỉ thần cấp (cấp 100+)' : 'Xấp xỉ thần kỳ cấp ba';
  if (power >= 450000000) return 'Cực cảnh bán bộ chân thần';
  if (power >= 230000000) return part === 'Đấu La 4' ? 'Xấp xỉ bán bộ thần cấp' : 'Xấp xỉ chuẩn thần cấp 99';
  if (power >= 135000000) return p1 ? 'Xấp xỉ Tuyệt Thế Đấu La cấp 99 cao đoạn' : 'Xấp xỉ bán thần cấp 99';
  if (power >= 80000000) return p1 ? 'Xấp xỉ Tuyệt Thế Đấu La cấp 99' : 'Xấp xỉ Cực Hạn Đấu La cấp 99';
  const lv = Math.max(1, Math.min(98, Math.round(realmLvOfPower(power))));
  if (lv >= 95) return `Xấp xỉ ${p1 ? 'Đỉnh Phong Đấu La' : 'Siêu Cấp Đấu La'} cấp ${lv}`;
  if (lv >= 91) return `Xấp xỉ Phong Hào Đấu La cấp ${lv}`;
  if (lv === 90) return 'Xấp xỉ chuẩn Phong Hào cấp 90';
  const idx = clampN(Math.ceil(lv / 10) - 1, 0, 8);
  const titles = ['Hồn Sĩ', 'Hồn Sư', 'Đại Hồn Sư', 'Hồn Tôn', 'Hồn Tông', 'Hồn Vương', 'Hồn Đế', 'Hồn Thánh', 'Hồn Đấu La'];
  return `Xấp xỉ ${titles[idx]} cấp ${lv}`;
}

/** 魂兽修为年限 → 基准战力 */
function beastBasePower(years, fierce) {
  if (!isNum(years) || years <= 0) return 10;
  if (years >= 1000000) return Math.round(520000000 * Math.pow(years / 1000000, 0.6));
  if (fierce || years >= 200000) return Math.round(logLogInterp(FIERCE_POWER_PTS, Math.max(years, 200000)));
  return Math.round(logLogInterp(BEAST_POWER_PTS, years));
}

// ───────── 2. 三大乘区全维度战力拆解与凡神平滑收敛 ─────────
// 温和递减压缩：防止极端叠加失控，同时保留高配神脉断层优势
function softGain(x, knee = 0.8, tail = 0.45) {
  if (!isNum(x) || x <= 0) return x || 0;
  return x <= knee ? x : knee + (x - knee) * tail;
}

// 凡神平滑收敛：凡间中低阶（≤75级）神脉与越限魂环全额释放跨大阶潜力；高阶凡俗至百级神阶后基准已内含神躯与神环质变，超额配置增幅平滑收窄防破神王线
function divineScale(lv) {
  if (!isNum(lv) || lv <= 75) return 1.0;
  if (lv <= 95) return 1.0 - 0.35 * ((lv - 75) / 20);
  if (lv <= 100) return 0.65 - 0.41 * ((lv - 95) / 5);
  if (lv <= 120) return 0.24 - 0.08 * ((lv - 100) / 20);
  return 0.14;
}

const SOUL_QUALITY_GAIN = Object.freeze({
  phế: -0.30, 'bình thường': 0, 'ưu tú': 0.12, 'đỉnh cấp': 0.30, Thần_cấp: 0.80, 'siêu thần cấp': 1.65,
});
// 双生/三生次强非血脉武魂品质阶梯（ADR 0020）：消除“顶级+超神”与“废+超神”同分断层
const SUB_SOUL_QUALITY_BONUS = Object.freeze({
  phế: 0, 'bình thường': 0, 'ưu tú': 0.04, 'đỉnh cấp': 0.08, Thần_cấp: 0.15, 'siêu thần cấp': 0.22,
});
// 极致属性本源乘区（ADR 0020）：非战斗生活类折半、多极致强递减封顶、按最高武魂品质本源重叠折算
const NON_COMBAT_ULT_ATTR_RE = /^(?:食|食物|炼丹|炼器|知识|厨艺|烹饪|锻造|医药|医术|农耕|种植|书画|经商|理财|鉴定|制符|生活|杂艺|工艺|织造|垂钓)$/u;
const ULT_QUALITY_FACTOR = Object.freeze({
  phế: 1.0, 'bình thường': 1.0, 'ưu tú': 1.0, 'đỉnh cấp': 1.0, Thần_cấp: 0.60, 'siêu thần cấp': 0.40,
});
const ULT_ATTR_BASE_GAIN = 0.20;
const ULT_ATTR_CAP_MULT = 1.65;

function normalizeAttrName(raw) {
  return String(raw || '').trim().replace(/^极致(?:之)?/u, '').trim();
}

function collectUltimateAttrs(p) {
  const seen = new Map();
  for (const [, w] of entriesOf(p && p.Võ_hồn)) {
    for (const a of (w && w.Thuộc_tính) || []) {
      if (!a || !a.Cực_trí || !a.Tên) continue;
      const name = normalizeAttrName(a.Tên);
      if (!name || seen.has(name)) continue;
      const weight = NON_COMBAT_ULT_ATTR_RE.test(name) ? 0.5 : 1.0;
      seen.set(name, { name, weight });
    }
  }
  return [...seen.values()].sort((a, b) => b.weight - a.weight);
}

function calcUltimateAttrGain(p, bestQuality, lvScale) {
  const list = collectUltimateAttrs(p);
  if (!list.length) return { gain: 0, names: [] };
  let weighted = 0;
  for (let i = 0; i < list.length; i += 1) {
    const decay = i === 0 ? 1.0 : i === 1 ? 0.45 : 0.15;
    weighted += list[i].weight * decay;
  }
  const qFactor = ULT_QUALITY_FACTOR[bestQuality] ?? 1.0;
  const gain = Math.min(ULT_ATTR_CAP_MULT, weighted) * ULT_ATTR_BASE_GAIN * qFactor * lvScale;
  return { gain, names: list.map((x) => x.name) };
}
const BLOOD_TIER_GAIN = Object.freeze({
  'phàm huyết': 0.06, 'linh huyết': 0.14, 'chân linh': 0.35, 'đế hoàng': 1.05, 'chí tôn': 3.10, 'thái sơ': 5.20,
});
// 血脉气血魂环阶梯威能（如金龙王十八封每两封一环：前4环各+12%，5-7环各+20%，8-9环各+28%）
function calcBloodRingGain(count) {
  let g = 0;
  const n = clampN(Math.round(count || 0), 0, 10);
  for (let i = 1; i <= n; i += 1) g += i <= 4 ? 0.12 : i <= 7 ? 0.20 : 0.28;
  return Math.min(2.0, g);
}
// 魂兽本体基准已含自身年限对应的常规血脉，仅超出年限预期的上位血脉计额外本源增幅
function beastExpectedBloodGain(years, fierce) {
  if (!isNum(years) || years <= 0) return 0;
  if (years >= 700000) return 0.55;
  if (fierce || years >= 200000) return 0.35;
  if (years >= 100000) return 0.22;
  if (years >= 10000) return 0.10;
  return 0.05;
}

const LUCK_COMBAT_RE = /战力|交战|对敌|杀伐|破防|攻伐|强攻|暴击|锋芒|霸体|不败|越阶|越级|死战|血战|神威|剑意|枪意|拳意|锤意|无敌|护体|减伤|压制对手|chiến lực|giao chiến|đối địch|sát phạt|phá phòng|công phạt|cường công|bạo kích|phong mang|bá thể|bất bại|vượt giai|vượt cấp|tử chiến|huyết chiến|thần uy|kiếm ý|thương ý|quyền ý|chùy ý|chuỳ ý|vô địch|hộ thể|giảm thương|áp chế đối thủ/u;
const LUCK_COMBAT_TIER = Object.freeze({ Bạch: 0.03, Hoàng: 0.06, Tử: 0.10, Hồng: 0.16, Kim: 0.25, Thải: 0.38, Ách: -0.08, Tuyệt: -0.12 });

// 标准最佳配环各环参考年限（两黄两紫五黑）
const STD_RING_YEARS = Object.freeze([400, 700, 1500, 4500, 10000, 20000, 40000, 65000, 90000]);
const BONE_SLOT_WEIGHT = Object.freeze({ thân: 1.5, 'ngoại phụ': 1.35, 'ngoại phụ hai': 1.35, đầu: 1.3, 'tay phải': 1.1, 'tay trái': 1.0, 'chân trái': 0.9, 'chân phải': 0.9 });
const CORE_FORM_GAIN = Object.freeze({ Hồn_hạch: 0.12, 'tinh thần hồn hạch': 0.14, 'đồng vị cộng hưởng': 0.18, 'âm dương hỗ bổ': 0.24, 'long hạch': 0.26, 'tam hồn hạch': 0.30 });
const SELF_SKILL_GAIN = Object.freeze({ 'sơ thành': 0.04, 'tiểu thành': 0.08, 'đại thành': 0.14, 'viên mãn': 0.22 });

// 斗铠 1–6 字穿戴乘数（在宿主修为阶数上平滑衰减：低阶跨大阶，高阶稳步增幅且不虚胖）
const ARMOR_MUL_PTS = Object.freeze({
  1: [[10, 2.20], [50, 1.85], [70, 1.45], [80, 1.28], [90, 1.15], [99, 1.05], [120, 1.02]],
  2: [[10, 3.20], [60, 2.40], [70, 1.85], [80, 1.52], [90, 1.28], [95, 1.15], [99, 1.08], [120, 1.03]],
  3: [[10, 4.50], [60, 3.40], [70, 2.50], [80, 1.90], [90, 1.52], [95, 1.32], [99, 1.18], [120, 1.06]],
  4: [[10, 6.50], [70, 4.50], [80, 3.20], [90, 2.45], [95, 2.15], [99, 1.95], [100, 1.55], [110, 1.32], [120, 1.18], [150, 1.08]],
  5: [[70, 5.50], [90, 3.10], [99, 2.40], [100, 1.95], [110, 1.62], [120, 1.38], [135, 1.22], [150, 1.12]],
  6: [[70, 7.00], [90, 3.80], [99, 2.95], [100, 2.45], [110, 2.05], [120, 1.75], [135, 1.48], [150, 1.25]],
});

const MECH_POWER_FLOOR = Object.freeze({ Bạch: 300, Hoàng: 3500, Tử: 25000, Hắc: 250000, Hồng: 2500000 });
const ARTIFACT_SUPER_RE = /龙神枪|龙神战甲|升龙柱|海神三叉戟|三叉戟|修罗剑|修罗魔剑|修罗血剑|黄金龙枪|白银龙枪|银龙枪|天圣裂渊戟|龙神核心|龙神之心|永恒之眼|三界审判之剑|混沌之剑|恨地无环|审判天平|超神器|Long Thần Thương|Long Thần Chiến Giáp|Thăng Long Trụ|Tam Xoa Kích|Tu La (?:Ma |Huyết )?Kiếm|Hoàng Kim Long Thương|Bạch Ngân Long Thương|Ngân Long Thương|Thiên Thánh Liệt Uyên Kích|Long Thần Hạch Tâm|hạch tâm Long Thần|Long Thần Chi Tâm|Vĩnh Hằng Chi Nhãn|Tam Giới Thẩm Phán Chi Kiếm|Hỗn Độn Chi Kiếm|Hận Địa Vô Hoàn|Thẩm Phán Thiên Bình|[Ss]iêu thần khí/u;
const ARTIFACT_HALF_RE = /半神器|伪神器|神器雏形|残片|仿品|[Bb]án thần khí|[Nn]gụy thần khí|phôi thai thần khí|mảnh vụn|tàn phiến|phỏng phẩm|hàng nhái|bản phỏng chế/u;
const ARTIFACT_GAIN = Object.freeze({ 'bán thần khí': 0.25, Thần_khí: 0.75, 'Siêu thần khí': 1.85 });

const FUSION_SUPER_RE = /龙神变|九彩神龙|双神龙变|神王融合|Long Thần Biến|Cửu Thải Thần Long|Thần Long chín màu|Song Thần Long Biến|[Dd]ung hợp Thần Vương|Thần Vương dung hợp/u;
const FUSION_GOD_RE = /双神共存|复活之光|璀璨中的凋零|黄金之路|极冻中的炽烈|天帝之锤|紫金蝶龙变|冰霜中的独舞|女神蝶|Song Thần Cộng Tồn|Phục Hoạt Chi Quang|Điêu (?:Linh|Tàn) Trong Rực Rỡ|Thôi Xán Trung Đích Điêu Linh|Hoàng Kim Chi Lộ|Cực Đống Trung Đích Sí Liệt|Thiên Đế Chi Chu[ỳy]|Tử Kim Điệp Long Biến|Băng Sương Trung Đích Độc Vũ|Nữ Thần Điệp/u;
const FUSION_TOP_RE = /幽冥白虎|妖魅|冰雪飘零|黄金圣龙|天罗地网|U Minh Bạch Hổ|Yêu Mị|Băng Tuyết Phiêu Linh|Hoàng Kim Thánh Long|Thiên La Địa Võng/u;
const FUSION_TIER_MUL = Object.freeze({ 'bình thường': 1.8, 'đỉnh cấp': 2.8, Thần_cấp: 4.5, 'siêu thần cấp': 8.0 });

// 一次性杀器：定装魂导炮弹（1–12级）单发威能峰值 & 绝世唐门暗器表
const SHELL_PEAK_POWER = Object.freeze({
  1: 250, 2: 800, 3: 2800, 4: 9000, 5: 35000, 6: 150000,
  7: 800000, 8: 6000000, 9: 180000000, 10: 700000000, 11: 2500000000, 12: 8500000000,
});
const HIDDEN_WEAPONS = Object.freeze([
  { 名: 'Quan Âm Hữu Lệ', Khớp: /观音有泪|Quan Âm Hữu Lệ/u, Đỉnh_điểm: 450000000, Pháp_tắc_phá_phòng: true, Cạn_hồn_lực: true, Cần_tứ_tuyệt: true, Ghi_chú: 'Bỏ qua phòng ngự xuyên thấu một điểm, đánh trúng có thể vượt giai trọng thương chân thần (chịu ràng buộc bởi tính bất tử của thần khu không thể hạ gục tức khắc chân thần đầy máu), dùng xong hồn lực về không' },
  { 名: 'Phật Nộ Đường Liên', Khớp: /佛怒唐莲|Phật Nộ Đường Liên/u, Đỉnh_điểm: 35000000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Cơ quan tuyệt đỉnh Đường Môn oanh tạc diện rộng, đủ để trọng thương hoặc oanh sát Phong Hào Đấu La tầm thường' },
  { 名: 'Bồ Đề Huyết', Khớp: /菩提血|Bồ Đề Huyết/u, Đỉnh_điểm: 22000000, Pháp_tắc_phá_phòng: true, Cạn_hồn_lực: false, Cần_tứ_tuyệt: true, Ghi_chú: 'Ngưng huyết hoá tinh phá phòng tập kích bất ngờ' },
  { 名: 'Diêm Vương Thiếp', Khớp: /阎王帖|Diêm Vương Thiếp/u, Đỉnh_điểm: 12000000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Châm bám xương kịch độc Cực trí, người không có thần quang hộ thể hoặc thanh tẩy Cực trí trúng đòn ắt trọng thương' },
  { 名: 'Bạo Vũ Lê Hoa Châm', Khớp: /暴雨梨花针|Bạo Vũ Lê Hoa Châm/u, Đỉnh_điểm: 9000000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Hai mươi bảy phát liên châu bắn dồn phá cương khí hộ thể' },
  { 名: 'Khổng Tước Linh', Khớp: /孔雀翎|Khổng Tước Linh/u, Đỉnh_điểm: 1800000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Ba trăm sáu mươi lăm ám khí hình nan quạt bao phủ cường giả trung hạ giai' },
  { 名: 'Tử Mẫu Truy Hồn Đoạt Mệnh Đảm', Khớp: /追魂夺命胆|Truy Hồn Đoạt Mệnh Đảm/u, Đỉnh_điểm: 450000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Tập kích bất ngờ song cầu sương độc' },
  { 名: 'Gia Cát Thần Nỏ', Khớp: /诸葛神弩|Gia Cát Thần Nỏ/u, Đỉnh_điểm: 35000, Pháp_tắc_phá_phòng: false, Cạn_hồn_lực: false, Cần_tứ_tuyệt: false, Ghi_chú: 'Nỏ mạnh cơ quan đồng loạt bắn uy hiếp dưới Hồn Tông' },
]);

function inferArtifactTier(name, rawTier, desc) {
  if (rawTier === 'bán thần khí' || rawTier === 'Thần_khí' || rawTier === 'Siêu thần khí') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (ARTIFACT_SUPER_RE.test(text)) return 'Siêu thần khí';
  if (ARTIFACT_HALF_RE.test(text)) return 'bán thần khí';
  return 'Thần_khí';
}

function inferFusionTier(name, rawTier, desc) {
  if (rawTier === 'bình thường' || rawTier === 'đỉnh cấp' || rawTier === 'Thần_cấp' || rawTier === 'siêu thần cấp') return rawTier;
  const text = `${name || ''} ${desc || ''}`;
  if (FUSION_SUPER_RE.test(text)) return 'siêu thần cấp';
  if (FUSION_GOD_RE.test(text)) return 'Thần_cấp';
  if (FUSION_TOP_RE.test(text)) return 'đỉnh cấp';
  return 'bình thường';
}

/** 生命大层次编号：斗4 以前 0=凡俗, 1=持神位真神, 2=神王；斗4 0=非神, 1=神级, 2=真神, 3=超神, 4=神王 */
function lifeTierOf(p, part) {
  const seat = p && p.Thần_đồ && p.Thần_đồ.Thần_vị;
  const rank = (seat && seat.Thần_giai) || (p && p.Thần_giai) || '';
  const L = p && isNum(p.Cấp_hồn_lực) ? p.Cấp_hồn_lực : 0;
  if (part === 'Đấu La 4') {
    if (rank === 'Thần Vương' || L >= 150) return 4;
    if (rank === 'Chuẩn Thần Vương' || rank === 'thần cấp một' || L >= 120) return 3;
    if (rank === 'thần cấp hai' || L >= 110) return 2;
    if (rank === 'thần cấp ba' || L >= 100) return 1;
    return 0;
  }
  if (rank === 'Thần Vương') return 2;
  if (seat || (rank && GOD_BASE_POWER[rank] >= 800000000)) return 1;
  return 0;
}

/** 计算人物修为基准战力（尚未乘三大配置乘区） */
function calcBasePower(p, part) {
  if (!p) return 10;
  let base = 10;
  const isBeast = !isNum(p.Cấp_hồn_lực) && isNum(p.Niên_hạn_tu_vi);
  if (isNum(p.Cấp_hồn_lực)) {
    base = basePowerAtLv(p.Cấp_hồn_lực);
    if (p.Cấp_hồn_lực === 99 && !isTrueGod(p)) {
      if (PEAK_BASE_POWER[p.Bậc_cực_hạn]) base = Math.max(base, PEAK_BASE_POWER[p.Bậc_cực_hạn]);
      const sp = p.Tinh_thần_lực || {};
      if (!sp.Thần_thức && spiritRealm(sp.Điểm_số, part) === 'Thần Nguyên cảnh') base = Math.round(base * 1.18);
    }
  } else if (isBeast) {
    base = beastBasePower(p.Niên_hạn_tu_vi, p.Hung_thú);
    if (isNonCombatBeast(p)) base = Math.min(base, 45000);
  }
  const seat = p.Thần_đồ && p.Thần_đồ.Thần_vị;
  if (seat && GOD_BASE_POWER[seat.Thần_giai]) base = Math.max(base, GOD_BASE_POWER[seat.Thần_giai]);
  if (!seat && p.Thần_giai && GOD_BASE_POWER[p.Thần_giai]) base = Math.max(base, GOD_BASE_POWER[p.Thần_giai]);
  // 斗4 无神位野神同阶底蕴弱于持神位正神约 25%
  if (part === 'Đấu La 4' && p.Thần_đồ && p.Thần_đồ.Dã_thần && !seat && isNum(p.Cấp_hồn_lực) && p.Cấp_hồn_lực >= 100) {
    base = Math.round(base * 0.75);
  }
  return Math.max(8, Math.round(base));
}

/** 计算乘区一：天赋本源区（武魂子乘区 × 血脉气运子乘区；支持血脉形态超神武魂、幼年期渐进释放、五槽跨系血脉与凡神收敛） */
function calcOriginMultiplier(p, baseLv, details) {
  let soulSum = 0;
  let bloodSum = 0;
  const isBeastOnly = !isNum(p && p.Cấp_hồn_lực) && isNum(p && p.Niên_hạn_tu_vi);
  const souls = entriesOf(p && p.Võ_hồn).filter(([, w]) => w && w.Hình_thái !== 'Huyết_mạch');
  const bloodRings = entriesOf(p && p.Võ_hồn).filter(([, w]) => w && w.Hình_thái === 'Huyết_mạch');
  const lvScale = isNum(baseLv) && baseLv < 30 ? (0.35 + 0.65 * clampN(baseLv / 30, 0, 1)) : 1;

  let bestQuality = null;
  if (souls.length || bloodRings.length) {
    // 遍历全部武魂（含非血脉多武魂与血脉形态武魂），恒取最高品质（ADR 0020）
    let bestQg = -Infinity;
    for (const [, sw] of [...souls, ...bloodRings]) {
      const q = sw && sw.Phẩm_chất;
      if (q == null || !(q in SOUL_QUALITY_GAIN)) continue;
      const qg = SOUL_QUALITY_GAIN[q];
      if (qg > bestQg) { bestQg = qg; bestQuality = q; }
    }
    if (!Number.isFinite(bestQg)) bestQg = 0;
    if (bestQg !== 0) {
      const effQg = bestQg > 0 ? bestQg * lvScale : bestQg;
      soulSum += effQg;
      details.push(`Võ hồn ${bestQuality} ${effQg > 0 ? '+' : ''}${Math.round(effQg * 100)}%`);
    }
    if (souls.length >= 2) {
      const ranked = [...souls].sort((a, b) => (SOUL_QUALITY_GAIN[b[1] && b[1].Phẩm_chất] ?? 0) - (SOUL_QUALITY_GAIN[a[1] && a[1].Phẩm_chất] ?? 0));
      const subQuality = ranked[1] && ranked[1][1] ? ranked[1][1].Phẩm_chất : null;
      const subBonus = SUB_SOUL_QUALITY_BONUS[subQuality] ?? 0;
      const extra = ((souls.length >= 3 ? 0.32 : 0.20) + subBonus) * lvScale;
      soulSum += extra;
      details.push(`Nội tình võ hồn ${souls.length >= 3 ? 'tam sinh' : 'song sinh'} +${Math.round(extra * 100)}%`);
    } else if (souls.length === 1 && bloodRings.length >= 1) {
      const extra = 0.18 * lvScale;
      soulSum += extra;
      details.push(`Võ hồn khí huyết song tu +${Math.round(extra * 100)}%`);
    }
    const ult = calcUltimateAttrGain(p, bestQuality, lvScale);
    if (ult.gain >= 0.01) {
      soulSum += ult.gain;
      const label = ult.names.slice(0, 3).join('、') + (ult.names.length > 3 ? ` (tổng ${ult.names.length} mục)` : '');
      details.push(`Thuộc tính Cực trí (${label}） +${Math.round(ult.gain * 100)}%`);
    }
  }
  if (isNum(p && p.Hồn_lực_tiên_thiên) && p.Hồn_lực_tiên_thiên >= 10) {
    const inn = p.Hồn_lực_tiên_thiên >= 20 ? 0.12 : 0.05;
    soulSum += inn;
  }

  // 五槽血脉（主血脉全额，其余跨系次脉按 48% 叠加；同源龙神统合已在 finishBloods 去重；觉醒层渐进释放防幼年爆表）
  let sealRings = 0;
  const bList = entriesOf(p && p.Huyết_mạch).map(([bn, b]) => {
    const pur = clampN(isNum(b && b.Nồng_độ) ? b.Nồng_độ : 60, 0, 100);
    const tier = (b && b.Phẩm_giai) || (typeof bloodTier === 'function' && b ? bloodTier(b.Nguồn_vị, pur) : 'phàm huyết');
    const baseG = BLOOD_TIER_GAIN[tier] || 0.06;
    const cap = Math.max(1, isNum(b && b.Giới_hạn_thức_tỉnh) && b.Giới_hạn_thức_tỉnh > 0 ? b.Giới_hạn_thức_tỉnh : 9);
    const wake = clampN(isNum(b && b.Tầng_thức_tỉnh) ? b.Tầng_thức_tỉnh : 0, 0, cap);
    if (cap === 18 && wake >= 2) sealRings = Math.max(sealRings, Math.min(9, Math.floor(wake / 2)));
    const pK = 0.42 + 0.58 * (pur / 100);
    const wK = 0.28 + 0.72 * Math.pow(wake / cap, 1.15);
    const g = baseG * pK * wK * lvScale;
    return { bn, tier, g };
  }).sort((a, b) => b.g - a.g);

  if (bList.length) {
    let bg = bList[0].g + bList.slice(1).reduce((acc, x) => acc + x.g * 0.48, 0);
    if (isBeastOnly) bg = Math.max(0, bg - beastExpectedBloodGain(p.Niên_hạn_tu_vi, p.Hung_thú));
    if (bg >= 0.02) {
      bloodSum += bg;
      const subCnt = bList.length - 1;
      details.push(`${bList[0].bn} (${bList[0].tier}${subCnt > 0 ? ` + ${subCnt} mạch phụ` : ''}) +${Math.round(bg * 100)}%`);
    }
  }

  // 金龙王/血脉气血魂环威能（显式气血魂环数与十八封破封环数取高，不重算也不漏算）
  let brCount = 0;
  for (const [, bw] of bloodRings) brCount += ((bw && bw.Hồn_hoàn) || []).length;
  const effBrCount = Math.max(brCount, sealRings);
  if (effBrCount > 0) {
    const brg = calcBloodRingGain(effBrCount) * lvScale;
    bloodSum += brg;
    details.push(`Khí huyết hồn hoàn ×${effBrCount} +${Math.round(brg * 100)}%`);
  }

  // 战斗相关气运词条（仅主角有，受控上限）
  if (p && p.Khí_vận && isObj(p.Khí_vận.Từ_điều)) {
    let lg = 0;
    for (const [, e] of entriesOf(p.Khí_vận.Từ_điều)) {
      if (!e || e.Trạng_thái !== 'hiệu lực') continue;
      if (e.Phẩm_giai === 'Ách' || e.Phẩm_giai === 'Tuyệt') {
        if (/虚弱|重伤|反噬|体弱|折损|hư nhược|suy yếu|trọng thương|phản phệ|thể nhược|tổn hao/u.test(e.Cái_giá || e.Hiệu_quả || '')) lg += LUCK_COMBAT_TIER[e.Phẩm_giai] || -0.08;
      } else if (e.Phân_loại === 'thể chất' || e.Phân_loại === 'Huyết_mạch' || LUCK_COMBAT_RE.test(e.Hiệu_quả || '')) {
        lg += LUCK_COMBAT_TIER[e.Phẩm_giai] || 0.04;
      }
    }
    lg = clampN(lg, -0.25, 0.55);
    if (Math.abs(lg) >= 0.02) {
      bloodSum += lg;
      details.push(`Khí vận mệnh cách ${lg > 0 ? '+' : ''}${Math.round(lg * 100)}%`);
    }
  }

  const dScale = divineScale(baseLv);
  const sScaled = soulSum > 0 ? soulSum * dScale : soulSum;
  const bScaled = bloodSum > 0 ? bloodSum * dScale : bloodSum;
  const mSoul = Math.max(0.55, 1 + softGain(sScaled, 2.2, 0.60));
  const mBlood = Math.max(0.70, 1 + softGain(bScaled, 4.2, 0.62));
  return Math.max(0.55, Math.round((mSoul * mBlood) * 1000) / 1000);
}

function calcSingleSoulRingGain(rings) {
  if (!Array.isArray(rings) || !rings.length) return 0;
  let rg = 0;
  rings.forEach((r, idx) => {
    if (!r) return;
    if (r.Thần_cấp) { rg += 0.24; return; }
    const y = isNum(r.Niên_hạn) ? r.Niên_hạn : null;
    if (y != null && y >= 1000000) { rg += 0.44 + (idx < 6 ? 0.14 : 0); return; }
    if (r.Hung_thú || (y != null && y >= 200000)) {
      const yy = Math.max(200000, y || 200000);
      rg += 0.26 + 0.09 * Math.log10(yy / 100000) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y >= 100000) {
      const gl = Math.max(1, Math.floor(y / 100000));
      rg += 0.20 + 0.03 * (gl - 1) + (idx < 6 ? 0.16 : 0);
      return;
    }
    if (y != null && y > 0 && idx < STD_RING_YEARS.length) {
      const std = STD_RING_YEARS[idx];
      const ratio = Math.max(10, y) / std;
      if (ratio <= 2.0) {
        rg += clampN(0.055 * Math.log10(ratio), -0.05, 0.03);
      } else {
        rg += clampN(0.055 * Math.log10(2.0) + 0.24 * Math.log10(ratio / 2.0), 0, 0.34);
      }
    }
  });
  return rg;
}

/** 计算乘区二：修为构筑区（主武魂与双生副武魂魂环年限偏离［未填环NPC按标准配环兜底］、六部位+外附魂骨、魂核形态、有意识魂灵、精神力越阶、功法与自创魂技） */
function calcBuildMultiplier(p, part, baseLv, details) {
  let sum = 0;
  const isBeastOnly = !isNum(p && p.Cấp_hồn_lực) && isNum(p && p.Niên_hạn_tu_vi);
  const souls = entriesOf(p && p.Võ_hồn).filter(([, sw]) => sw && sw.Hình_thái !== 'Huyết_mạch');

  // 2.1 魂环配置偏离（常态战力脱离“使用中”切换：取有环武魂中配置分最高者全额 + 其余副武魂正向魂环按 50% 协同；ADR 0020）
  const ringedSouls = souls
    .filter(([, sw]) => Array.isArray(sw.Hồn_hoàn) && sw.Hồn_hoàn.length > 0)
    .map(([, sw]) => ({ sw, g: calcSingleSoulRingGain(sw.Hồn_hoàn), q: SOUL_QUALITY_GAIN[sw.Phẩm_chất] ?? 0 }))
    .sort((a, b) => (b.g - a.g) || (b.sw.Hồn_hoàn.length - a.sw.Hồn_hoàn.length) || (b.q - a.q));
  if (ringedSouls.length) {
    let rg = ringedSouls[0].g;
    let subRg = 0;
    for (let i = 1; i < ringedSouls.length; i += 1) {
      subRg += Math.max(0, ringedSouls[i].g) * 0.50;
    }
    rg += subRg;
    if (Math.abs(rg) >= 0.03) {
      sum += rg;
      details.push(`Cấu hình hồn hoàn${subRg >= 0.05 ? '（Bao gồm hồn hoàn phó võ hồn）' : ''} ${rg > 0 ? '+' : ''}${Math.round(rg * 100)}%`);
    }
  }

  // 2.2 魂骨总成（躯干 > 外附/外附二 > 头 > 右臂 > 左臂 > 双腿 + 常规六件套共鸣，双外附不顶替常规六肢躯干缺口）
  const bones = entriesOf(p && p.Hồn_cốt);
  if (bones.length) {
    let bg = 0;
    const mainSlotSet = new Set();
    for (const [slot, b] of bones) {
      if (!b) continue;
      const isExt = slot === 'ngoại phụ' || slot === 'ngoại phụ hai';
      const wt = BONE_SLOT_WEIGHT[slot] || (isExt ? 1.35 : 1.0);
      if (!isExt && BONE_SLOT_WEIGHT[slot]) mainSlotSet.add(slot);
      const y = isNum(b.Niên_hạn) ? b.Niên_hạn : 10000;
      let unit = 0.055;
      if (y >= 1000000) unit = 0.26;
      else if (y >= 200000) unit = 0.18 + 0.04 * Math.log10(y / 200000);
      else if (y >= 100000) unit = 0.13;
      else if (y >= 50000) unit = 0.085;
      else if (y >= 10000) unit = 0.055;
      else unit = 0.03;
      bg += unit * wt;
    }
    const mainSlots = mainSlotSet.size;
    if (mainSlots >= 6) bg += 0.30; // 全身常规六魂骨共鸣
    bg = softGain(bg, 0.80, 0.5);
    if (bg >= 0.02) {
      sum += bg;
      details.push(`Hồn cốt ×${bones.length}${mainSlots >= 6 ? '(Cộng hưởng trọn bộ)' : ''} +${Math.round(bg * 100)}%`);
    }
  }

  // 2.3 魂核形态（开裂/受损/封印反扣；高阶凶兽基准已含 1 颗本命兽核）
  const cores = Array.isArray(p && p.Hồn_hạch) ? p.Hồn_hạch : [];
  if (cores.length) {
    let cg = 0;
    for (const c of cores) {
      if (!c) continue;
      if (c.Giai_đoạn === 'ngưng thành') cg += CORE_FORM_GAIN[c.Hình_thái] || 0.12;
      else if (c.Giai_đoạn === 'sơ hình') cg += 0.04;
      else if (c.Giai_đoạn === 'nứt vỡ') cg -= 0.16;
      else if (c.Giai_đoạn === 'tổn hại') cg -= 0.10;
      else if (c.Giai_đoạn === 'phong ấn') cg -= 0.06;
    }
    if (isBeastOnly && p.Niên_hạn_tu_vi >= 100000 && cg > 0) cg = Math.max(0, cg - 0.16);
    cg = clampN(cg, -0.35, 0.72);
    if (Math.abs(cg) >= 0.03) {
      sum += cg;
      details.push(`Hồn hạch ×${cores.length} ${cg > 0 ? '+' : ''}${Math.round(cg * 100)}%`);
    }
  }

  // 2.4 有意识高阶魂灵助战
  let spg = 0;
  for (const [, sw] of entriesOf(p && p.Võ_hồn)) {
    for (const [, sp] of entriesOf(sw && sw.Hồn_linh)) {
      if (!sp || sp.Trạng_thái !== 'vận hành' || sp.Có_ý_thức === false) continue;
      const y = isNum(sp.Niên_hạn) ? sp.Niên_hạn : 0;
      if (y >= 1000000) spg += 0.14;
      else if (sp.Hung_thú || y >= 200000) spg += 0.10;
      else if (y >= 100000) spg += 0.06;
      else if (y >= 10000) spg += 0.025;
    }
  }
  spg = Math.min(0.38, spg);
  if (spg >= 0.03) {
    sum += spg;
    details.push(`Hồn linh phối hợp +${Math.round(spg * 100)}%`);
  }

  // 2.5 精神力境界越阶与提前修出神识
  const sp = (p && p.Tinh_thần_lực) || {};
  const L = isNum(p && p.Cấp_hồn_lực) ? p.Cấp_hồn_lực : isBeastOnly ? Math.min(99, realmLvOfPower(beastBasePower(p.Niên_hạn_tu_vi, p.Hung_thú))) : 0;
  if (sp.Thần_thức && !isTrueGod(p) && L < 100) {
    sum += 0.45;
    details.push('Thân phàm tu ra thần thức +45%');
  } else if (isNum(sp.Điểm_số) && L > 0 && L < 100) {
    const curRealm = SPIRIT_REALMS.indexOf(spiritRealm(sp.Điểm_số, part));
    const expRealm = L < 20 ? 0 : L < 45 ? 1 : L < 70 ? 2 : L < 88 ? 3 : L < 98 ? 4 : 5;
    const diff = curRealm - expRealm;
    if (diff > 0) {
      const sg = Math.min(0.32, diff * 0.11);
      sum += sg;
      details.push(`Tinh thần vượt cấp (${SPIRIT_REALMS[curRealm]}) +${Math.round(sg * 100)}%`);
    }
  }

  // 2.6 功法与自创魂技（取最高前 3 招熟练度 + 运转功法）
  let artG = 0;
  for (const [, a] of entriesOf(p && p.Công_pháp)) {
    if (!a || (a.Nhãn_công_pháp && a.Nhãn_công_pháp.Đang_vận_hành === false)) continue;
    const txt = `${a.Độ_thuần_thục || ''} ${a.Số_tầng || ''}`;
    if (/圆满|浩瀚|大成|入微|第九|第八|第七|极境|viên mãn|hạo hãn|đại thành|nhập vi|thứ chín|thứ tám|thứ bảy|cực cảnh/u.test(txt)) artG += 0.08;
    else if (/精通|小成|第六|第五|第四|芥子|tinh thông|tiểu thành|thứ sáu|thứ năm|thứ tư|giới tử/u.test(txt)) artG += 0.05;
    else artG += 0.025;
  }
  artG = Math.min(0.24, artG);

  const moveScores = entriesOf(p && p.Hồn_kỹ_tự_sáng).map(([, m]) => {
    const prof = String((m && m.Độ_thuần_thục) || '');
    for (const [k, v] of Object.entries(SELF_SKILL_GAIN)) if (prof.includes(k)) return v;
    return 0.05;
  }).sort((a, b) => b - a);
  const moveG = Math.min(0.42, moveScores.slice(0, 3).reduce((a, b) => a + b, 0));
  if (artG + moveG >= 0.03) {
    sum += artG + moveG;
    details.push(`Công pháp và tuyệt học tự tạo +${Math.round((artG + moveG) * 100)}%`);
  }

  const dScale = divineScale(baseLv);
  const scaledSum = sum > 0 ? sum * dScale : sum;
  return Math.max(0.60, Math.round((1 + softGain(scaledSum, 2.6, 0.62)) * 1000) / 1000);
}

/** 穿戴斗铠独立乘数（含字数衰减、核心部件与契合度） */
function calcArmorMul(armor, refLv) {
  if (!armor || armor.Trạng_thái !== 'đang mặc') return 1;
  const w = clampN(Math.round(Number(armor.Số_chữ) || 1), 1, 6);
  const fullMul = linInterp(ARMOR_MUL_PTS[w], Math.max(10, refLv));
  const gain = Math.max(0, fullMul - 1);
  const coreK = /核心|[Hh]ạch tâm|[Cc]ốt lõi/u.test(armor.Hình_thái || '') ? 0.6 : 1;
  const fitK = isNum(armor.Độ_khế_hợp) ? clampN(0.5 + 0.5 * (clampN(armor.Độ_khế_hợp, 0, 100) / 100), 0.5, 1) : 1;
  return 1 + gain * coreK * fitK;
}

/** 整理枚举化与自动生效状态（封死 AI 手写 +999 超模加成） */
const MANUAL_BUFF_MAP = Object.freeze({
  'tăng phúc nhỏ': 0.15, 'tăng phúc phụ trợ': 0.30, 'bí pháp bộc phát': 0.35, 'nổ hoàn tử chiến': 0.75,
});
const MANUAL_DEBUFF_MAP = Object.freeze({
  'bị khống chế nhẹ': 0.15, 'trọng thương bị khống chế': 0.35, 'pháp tắc phong cấm': 0.60,
});

function manualEffectRate(name, e) {
  if (!e || e.Tự_động) return 0;
  const label = `${name || ''} ${e.Mức || ''} ${e.Nguồn || ''}`;
  if (e.Loại === 'Hạn_chế') {
    if (e.Mức && MANUAL_DEBUFF_MAP[e.Mức]) return -MANUAL_DEBUFF_MAP[e.Mức];
    if (/封禁|封印|禁锢|phong cấm|phong ấn|cấm cố|giam cầm/u.test(label)) return -0.55;
    if (/重伤|重创|反噬|trọng thương|trọng sáng|phản phệ/u.test(label)) return -0.35;
    const raw = Math.abs(Number(e.Trị_số) || 0);
    return -clampN(raw > 1 ? raw / 100 : raw || 0.15, 0.05, 0.65);
  }
  if (e.Loại === 'gia thành') {
    if (/炸环|nổ hoàn|tạc hoàn/u.test(label)) return 0.75;
    if (e.Mức && MANUAL_BUFF_MAP[e.Mức]) return Math.min(0.35, MANUAL_BUFF_MAP[e.Mức]);
    const raw = Number(e.Trị_số) || 0;
    // 旧式写 +5/+10 转为温和比例，严禁超过 +35%
    const rate = raw > 1 ? Math.min(0.35, raw * 0.025) : raw;
    return clampN(rate, 0, 0.35);
  }
  return 0;
}

/** 计算单人完整战力面板（常态战力、实战战力、折算境界、乘区拆解与超神器凡人负荷；双人融合技在 finishRoot 二次合算） */
function calcPersonPower(p, part) {
  const details = [];
  const base = calcBasePower(p, part);
  const baseLv = Math.max(isNum(p && p.Cấp_hồn_lực) ? p.Cấp_hồn_lực : 0, realmLvOfPower(base));
  const mOrigin = calcOriginMultiplier(p, baseLv, details);
  const mBuild = calcBuildMultiplier(p, part, baseLv, details);
  const normal = Math.max(5, Math.round(base * mOrigin * mBuild));
  const refLv = realmLvOfPower(normal);

  // 乘区三：临场武装与状态折损
  let stateAdd = 0;
  let armorMul = 1;
  let mechFloor = 0;
  const g = (p && p.Trang_bị) || {};

  // 武魂真身展开
  for (const [wn, w] of entriesOf(p && p.Võ_hồn)) {
    if (w && w.Võ_hồn_chân_thân === 'đang triển khai') {
      const avatarG = w.Phẩm_chất === 'siêu thần cấp' ? 0.48 : w.Phẩm_chất === 'Thần_cấp' ? 0.40 : 0.32;
      stateAdd += avatarG;
      details.push(`${wn}: chân thân triển khai +${Math.round(avatarG * 100)}%`);
      break;
    }
  }

  // 领域展开
  for (const [dn, d] of entriesOf(p && p.Lĩnh_vực)) {
    if (!d || d.Trạng_thái !== 'đang triển khai') continue;
    const pct = clampN(Number(d.Phần_trăm_gia_thành) || 0, 0, 200);
    const dg = (d.Tầng_thứ === 'Thần_cấp' ? 0.60 : 0.22) + (pct / 100) * 0.35;
    stateAdd += dg;
    details.push(`${dn}: triển khai +${Math.round(dg * 100)}%`);
  }

  // 斗铠与机甲（支持双甲流协同）
  if (g.Đấu_khải && g.Đấu_khải.Trạng_thái === 'đang mặc') {
    armorMul = calcArmorMul(g.Đấu_khải, refLv);
    if (armorMul > 1.01) details.push(`Mặc đấu khải ${cnSmall(g.Đấu_khải.Số_chữ)} chữ ×${armorMul.toFixed(2)}`);
  }
  if (g.Cơ_giáp && /驾驶|出战|启动|启用|作战|[Ll]ái|[Xx]uất chiến|[Kk]hởi động|[Kk]ích hoạt|[Tt]ác chiến/u.test(g.Cơ_giáp.Trạng_thái || '')) {
    mechFloor = MECH_POWER_FLOOR[g.Cơ_giáp.Màu] || 0;
  }

  // 神器与超神器（主武器全额 + 其余已装备神器/超神器最多 2 件各按 32% 计协同威能；龙神枪统合黄金/白银双枪不重算）
  const rawArts = entriesOf(p && p.Thần_đồ && p.Thần_đồ.Thần_khí).filter(([, art]) => art && art.Đang_trang_bị !== false);
  const hasDragonGodSpear = rawArts.some(([an]) => /龙神枪|Long Thần Thương/u.test(an));
  const eqArts = [];
  let superBacklash = null;
  const mortalArtK = baseLv < 60 ? 1.85 : baseLv < 95 ? (1.85 - 0.85 * ((baseLv - 60) / 35)) : 1.0;
  for (const [an, art] of rawArts) {
    if (hasDragonGodSpear && /黄金龙枪|白银龙枪|银龙枪|Hoàng Kim Long Thương|Bạch Ngân Long Thương|Ngân Long Thương/u.test(an) && !/龙神枪|Long Thần Thương/u.test(an)) continue;
    const tier = inferArtifactTier(an, art.Phẩm_cấp, art.Ghi_chú);
    const aff = clampN(isNum(art.Độ_thân_hoà) ? art.Độ_thân_hoà : 50, 0, 100);
    const affK = 0.35 + 0.65 * (aff / 100);
    const baseAg = /龙神枪|三界审判之剑|Long Thần Thương|Tam Giới Thẩm Phán Chi Kiếm/u.test(an) ? 2.25 : (ARTIFACT_GAIN[tier] || 0.5);
    const ag = baseAg * affK * (tier === 'Siêu thần khí' ? mortalArtK : 1.0);
    eqArts.push({ an, tier, aff, ag });
  }
  eqArts.sort((a, b) => b.ag - a.ag);
  if (eqArts.length) {
    const bestArt = eqArts[0];
    const extraArts = eqArts.slice(1, 3);
    const extraAg = extraArts.reduce((acc, x) => acc + x.ag * 0.32, 0);
    const totalAg = bestArt.ag + extraAg;
    stateAdd += totalAg;
    const extraTxt = extraArts.length ? ` (hiệp đồng ${extraArts.map((x) => x.an).join(', ')})` : '';
    details.push(`Cầm ${bestArt.tier}「${bestArt.an}」${extraTxt} +${Math.round(totalAg * 100)}%`);
    if (bestArt.tier === 'Siêu thần khí' && lifeTierOf(p, part) === 0 && bestArt.aff < 80) {
      const hpCost = Math.max(5, Math.round((80 - bestArt.aff) * 0.35));
      superBacklash = { Thần_khí: bestArt.an, Độ_thân_hoà: bestArt.aff, Khí_huyết_trừ_mỗi_vòng: hpCost, Ghi_chú: `Phàm thân độ thân hoà thấp (${bestArt.aff}%) Gượng ép giục siêu thần khí, mỗi hiệp phản phệ khí huyết khoảng ${hpCost}%` };
    }
  }

  // 手写临场生效状态（严格受控）
  let manualBuff = 0, manualDebuff = 0;
  for (const [en, ef] of entriesOf(p && p.Hiệu_ứng_đang_có)) {
    const r = manualEffectRate(en, ef);
    if (r > 0) manualBuff = Math.max(manualBuff, r);
    else if (r < 0) manualDebuff += -r;
  }
  stateAdd += manualBuff;

  let combat = normal * armorMul * (1 + stateAdd);
  if (mechFloor > 0) {
    if (armorMul > 1.01) combat = Math.max(combat, mechFloor) * 1.18; // 双甲流协同
    else combat = Math.max(combat, mechFloor);
  }

  // 伤势、气血、魂力枯竭与受限折损
  let penaltyMul = Math.max(0.25, 1 - Math.min(0.75, manualDebuff));
  const res = (p && p.Tài_nguyên) || {};
  const hp = isNum(res.Khí_huyết_hình_chiếu) ? res.Khí_huyết_hình_chiếu : isNum(res.Khí_huyết) ? res.Khí_huyết : 100;
  const wounds = Array.isArray(p && p.Thương_thế) ? p.Thương_thế.join(' ') : '';
  if (hp <= 0 || /濒死|hấp hối|cận tử|sắp chết/u.test(wounds)) penaltyMul *= 0.25;
  else if (hp <= 20 || /重伤|经脉寸断|本源重创|trọng thương|kinh mạch đứt|bản nguyên trọng thương|bản nguyên bị trọng thương/u.test(wounds)) penaltyMul *= 0.58;
  else if (hp < 50) penaltyMul *= 0.85;

  if (isNum(res.Hồn_lực) && res.Hồn_lực <= 0) {
    penaltyMul *= 0.24; // 魂力枯竭无法动用魂技与领域
    details.push('Cạn hồn lực ×0.24');
  }
  combat = Math.max(1, Math.round(combat * penaltyMul));

  return {
    Thường_thái: normal,
    Thực_chiến: combat,
    Văn_bản_thường_thái: fmtPower(normal),
    Văn_bản_thực_chiến: fmtPower(combat),
    Bậc_quy_đổi: realmLvOfPower(combat),
    Cảnh_giới_quy_đổi: realmTextOfPower(combat, part),
    Vùng_hệ_số: {
      Cơ_chuẩn: base,
      Bản_nguyên: mOrigin,
      Cấu_trúc: mBuild,
      Trạng_thái: Math.round((combat / Math.max(1, normal)) * 100) / 100,
      Chi_tiết: details.slice(0, 8),
    },
    Phụ_tải_siêu_thần_khí: superBacklash,
  };
}

/** 武魂融合技施展合算：双人（或自体双神王血脉）合并实战战力 × 融合倍率（如九彩神龙变直入百亿级） */
function applyActiveFusions(root, part) {
  if (!root || !root.Nhân_vật_chính) return;
  const allPeople = { [root.Nhân_vật_chính.Họ_tên || 'Nhân_vật_chính']: root.Nhân_vật_chính, ...(root.Nhân_vật || {}) };
  // 先快照参与各方融合前的原始实战战力，避免双方同标「施展中」时后者叠加前者已放大战力导致二次放大
  const preCombat = new Map();
  for (const p of Object.values(allPeople)) {
    if (p && p.Chiến_lực && isNum(p.Chiến_lực.Thực_chiến)) preCombat.set(p, p.Chiến_lực.Thực_chiến);
  }
  const applyOne = (who) => {
    if (!who || !who.Chiến_lực) return;
    const selfPre = preCombat.has(who) ? preCombat.get(who) : who.Chiến_lực.Thực_chiến;
    for (const [fn, fu] of entriesOf(who.Kỹ_năng_dung_hợp)) {
      if (!fu || fu.Trạng_thái !== 'đang thi triển') continue;
      const tier = inferFusionTier(fn, fu.Phẩm_cấp, fu.Hiệu_quả);
      const fit = clampN(isNum(fu.Độ_khế_hợp) ? fu.Độ_khế_hợp : 80, 0, 100);
      const mul = (FUSION_TIER_MUL[tier] || 1.8) * (0.6 + 0.4 * (fit / 100));
      let partnerSum = 0;
      const partners = Array.isArray(fu.Cộng_sự) ? fu.Cộng_sự : [];
      for (const pn of partners) {
        const partner = allPeople[pn];
        if (partner && partner !== who && preCombat.has(partner)) partnerSum += preCombat.get(partner);
      }
      const fused = partnerSum > 0
        ? Math.round((selfPre + partnerSum) * mul)
        : Math.round(selfPre * (1 + (mul - 1) * 0.72));
      const shownMul = partnerSum > 0 ? mul : (1 + (mul - 1) * 0.72);
      if (fused > selfPre) {
        who.Chiến_lực.Thực_chiến = fused;
        who.Chiến_lực.Văn_bản_thực_chiến = fmtPower(fused);
        who.Chiến_lực.Bậc_quy_đổi = realmLvOfPower(fused);
        who.Chiến_lực.Cảnh_giới_quy_đổi = realmTextOfPower(fused, part);
        who.Chiến_lực.Vùng_hệ_số.Trạng_thái = Math.round((fused / Math.max(1, who.Chiến_lực.Thường_thái)) * 100) / 100;
        who.Chiến_lực.Vùng_hệ_số.Chi_tiết = [`${partnerSum > 0 ? 'Kỹ năng dung hợp võ hồn' : 'Tự thể võ hồn dung hợp'}「${fn}」（${tier}·×${shownMul.toFixed(1)}）`, ...who.Chiến_lực.Vùng_hệ_số.Chi_tiết].slice(0, 8);
      }
      break;
    }
  };
  applyOne(root.Nhân_vật_chính);
  for (const [, npc] of entriesOf(root.Nhân_vật)) applyOne(npc);
}

// ───────── 3. 战力比值对比与 2d10 对抗骰检定引擎 ─────────
function comparePower(heroPower, foePower) {
  const hp = Math.max(1, Number(heroPower) || 1);
  const fp = Math.max(1, Number(foePower) || 1);
  const ratio = hp / fp;
  const logR = Math.log10(ratio);
  const deltaP = clampN(Math.round(8 * logR), -24, 24);
  const fmtRatio = ratio >= 100 ? Math.round(ratio) + 'x' : ratio >= 10 ? ratio.toFixed(1) + 'x' : ratio.toFixed(2) + 'x';
  let Cục_thế;
  if (ratio >= 30) Cục_thế = 'nghiền ép tuyệt đối';
  else if (ratio >= 10) Cục_thế = 'nghiền ép';
  else if (ratio >= 3.2) Cục_thế = 'áp chế vững';
  else if (ratio >= 1.5) Cục_thế = 'chiếm ưu';
  else if (ratio > 0.66) Cục_thế = 'ngang tài ngang sức';
  else if (ratio > 0.31) Cục_thế = 'hơi lép vế';
  else if (ratio > 0.10) Cục_thế = 'bị địch áp chế';
  else if (ratio > 0.033) Cục_thế = 'bị địch nghiền ép';
  else Cục_thế = 'tuyệt cảnh thiên tiệm';

  const Bên_mạnh = ratio > 1.25 ? 'Nhân_vật_chính' : ratio < 0.8 ? 'đối phương' : 'tương đương';
  const Chế_độ_thoát_thân = deltaP <= -12;
  const invText = ratio >= 1 ? `Thực chiến nhân vật chính khoảng bằng đối phương ${fmtRatio}` : `Thực chiến đối phương khoảng bằng nhân vật chính ${(1 / ratio >= 100 ? Math.round(1 / ratio) : (1 / ratio).toFixed(1))} 倍`;
  return {
    Bội_suất: Math.round(ratio * 100) / 100,
    Văn_bản_bội_suất: fmtRatio,
    Cục_thế,
    Bên_mạnh,
    Hiệu_chỉnh_xúc_xắc: deltaP,
    Chế_độ_thoát_thân,
    Ghi_chú: `${invText}(Hiệu chỉnh chiến lực xúc xắc đối kháng ${deltaP >= 0 ? '+' + deltaP : deltaP}）`,
  };
}

// 属性克制与极致属性压制（纯代码核查，不靠 AI 自报）
const COUNTER_PAIRS = Object.freeze([
  [/光明|神圣|太阳|圣光|(?<!\p{L})(?:quang minh|thần thánh|thái dương|thánh quang|ánh sáng)(?!\p{L})/u, /黑暗|邪恶|死灵|怨灵|深渊|鬼|(?<!\p{L})(?:hắc ám|tà ác|tử linh|oán linh|thâm uyên|quỷ)(?!\p{L})/u],
  [/冰|寒|雪|(?<!\p{L})(?:băng|hàn|tuyết)(?!\p{L})/u, /火|炎|炽|(?<!\p{L})(?:hỏa|hoả|viêm|sí|lửa)(?!\p{L})/u],
  [/至阳|纯阳|烈阳|(?<!\p{L})(?:chí dương|thuần dương|liệt dương)(?!\p{L})/u, /至阴|极阴|幽冥|(?<!\p{L})(?:chí âm|cực âm|u minh)(?!\p{L})/u],
  [/生命|创生|(?<!\p{L})(?:sinh mệnh|sáng sinh)(?!\p{L})/u, /死亡|寂灭|毁灭|(?<!\p{L})(?:tử vong|tịch diệt|hủy diệt|huỷ diệt)(?!\p{L})/u],
  [/雷|雷霆|天雷|(?<!\p{L})(?:lôi|lôi đình|thiên lôi|sấm sét)(?!\p{L})/u, /邪|阴魂|死灵|(?<!\p{L})(?:tà|âm hồn|tử linh)(?!\p{L})/u],
]);

function extractSoulAttrs(p) {
  const normal = [], ultimate = [];
  for (const [, w] of entriesOf(p && p.Võ_hồn)) {
    for (const a of (w && w.Thuộc_tính) || []) {
      if (!a || !a.Tên) continue;
      const name = normalizeAttrName(a.Tên);
      if (!name) continue;
      if (!normal.includes(name)) normal.push(name);
      if (a.Cực_trí && !ultimate.includes(name)) ultimate.push(name);
    }
  }
  return { normal, ultimate };
}

function calcAttrMod(hero, foe) {
  const ha = extractSoulAttrs(hero), fa = extractSoulAttrs(foe);
  let mod = 0;
  const notes = [];
  // 极致属性对同属性非极致压制 (+2 / -2)
  for (const u of ha.ultimate) {
    if (fa.normal.includes(u) && !fa.ultimate.includes(u)) { mod += 2; notes.push(`Cực trí chi${u}Áp chế cùng thuộc tính +2`); break; }
  }
  for (const u of fa.ultimate) {
    if (ha.normal.includes(u) && !ha.ultimate.includes(u)) { mod -= 2; notes.push(`Bị Cực trí chi của địch${u}Áp chế -2`); break; }
  }
  // 属性相克（极致克普通得 +2，普通互克不白赚除非单向高纯度）
  for (const [rA, rB] of COUNTER_PAIRS) {
    const hUltA = ha.ultimate.some((x) => rA.test(x)), fHasB = fa.normal.some((x) => rB.test(x)), fUltB = fa.ultimate.some((x) => rB.test(x));
    const hUltB = ha.ultimate.some((x) => rB.test(x)), fHasA = fa.normal.some((x) => rA.test(x)), fUltA = fa.ultimate.some((x) => rA.test(x));
    if ((hUltA && fHasB && !fUltB) || (hUltB && fHasA && !fUltA)) { mod += 2; notes.push('Khắc chế Thuộc tính Cực trí +2'); break; }
    if ((fUltA && ha.normal.some((x) => rB.test(x)) && !hUltB) || (fUltB && ha.normal.some((x) => rA.test(x)) && !hUltA)) { mod -= 2; notes.push('Bị Thuộc tính Cực trí của địch khắc chế -2'); break; }
  }
  // 基础极致压制（ADR 0020）：未命中同名/克制对时，战斗/元素/法则类极致面对无任何极致对手获 +1 / -1
  if (mod === 0) {
    const haCombat = ha.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    const faCombat = fa.ultimate.filter((u) => !NON_COMBAT_ULT_ATTR_RE.test(u));
    if (haCombat.length && !fa.ultimate.length) {
      mod += 1;
      notes.push(`Cực trí chi${haCombat[0]}Áp chế đối thủ thông thường +1`);
    } else if (faCombat.length && !ha.ultimate.length) {
      mod -= 1;
      notes.push(`Bị Cực trí chi của địch${faCombat[0]}Áp chế -1`);
    }
  }
  return { mod: clampN(mod, -3, 3), notes };
}

/** 检查主角是否满足唐门四绝（观音有泪满威能前置） */
function hasTangFourArts(hero) {
  const arts = Object.keys((hero && hero.Công_pháp) || {}).join(' ');
  let hit = 0;
  for (const re of [/玄天功|Huyền Thiên Công/u, /紫极魔瞳|Tử Cực Ma Đồng/u, /鬼影迷踪|Quỷ Ảnh Mê Tung/u, /玄玉手|控鹤擒龙|Huyền Ngọc Thủ|Khống Hạc Cầm Long/u]) if (re.test(arts)) hit += 1;
  return hit >= 3;
}

/** 识别主角本轮是否可用并动用了定装炮弹或绝世暗器（必须核验库存真实存在！） */
function resolveDisposableWeapon(stat, tacticWeaponName, userText) {
  const h = (stat && stat.Nhân_vật_chính) || {};
  const shells = (h.Trang_bị && h.Trang_bị.Đạn_pháo_định_trang) || {};
  const bag = (stat && stat.Hành_trang) || {};
  const query = `${tacticWeaponName || ''} ${userText || ''}`.trim();
  if (!query) return null;

  // 1. 先核对定装魂导炮弹库存
  for (const [sn, sh] of entriesOf(shells)) {
    if (!sh || !(sh.Số_lượng > 0)) continue;
    if ((tacticWeaponName && tacticWeaponName === sn) || (sn.length >= 2 && query.includes(sn))) {
      const lv = clampN(Math.round(Number(sh.Cấp) || 1), 1, 12);
      return {
        Phân_loại: 'Đạn_pháo_định_trang', Tên: sn, Cấp: lv, Đỉnh_điểm: SHELL_PEAK_POWER[lv] || 1000,
        Pháp_tắc_phá_phòng: lv >= 12, Cạn_hồn_lực: false, Đường_dẫn_kho: 'Đạn_pháo_định_trang', Ghi_chú: `${lv}Cấp đạn pháo hồn đạo định trang đỉnh điểm một phát ${fmtPower(SHELL_PEAK_POWER[lv] || 1000)}`,
      };
    }
  }
  // 2. 再核对行囊里的唐门绝世暗器/一次性重宝
  for (const hw of HIDDEN_WEAPONS) {
    if (!hw.Khớp.test(query)) continue;
    const bagHit = entriesOf(bag).find(([bn, it]) => it && it.Số_lượng > 0 && hw.Khớp.test(bn));
    if (!bagHit) continue;
    let peak = hw.Đỉnh_điểm;
    let canPierce = hw.Pháp_tắc_phá_phòng;
    if (hw.Cần_tứ_tuyệt && !hasTangFourArts(h)) {
      peak = Math.round(peak * 0.15);
      canPierce = false;
    }
    return {
      Phân_loại: 'Ám khí tuyệt thế', Tên: bagHit[0], Đỉnh_điểm: peak, Pháp_tắc_phá_phòng: canPierce, Cạn_hồn_lực: hw.Cạn_hồn_lực,
      Đường_dẫn_kho: 'Hành_trang', Ghi_chú: hw.Ghi_chú + (hw.Cần_tứ_tuyệt && !canPierce ? '(Chưa tu thành Đường Môn tứ tuyệt, chưa thể kích hoạt cực cảnh bỏ qua phòng ngự)' : ''),
    };
  }
  return null;
}

const TERRAIN_MOD = Object.freeze({ 'sân nhà đại ưu': 2, 'có chút địa lợi': 1, 'trung lập': 0, 'địa hình bất lợi': -1, 'tuyệt địa bị khống chế': -2 });
const INIT_MOD = Object.freeze({ 'đánh lén đắc thủ': 2, 'chiếm tiên cơ': 1, 'giao phong bình thường': 0, 'bị tập kích vội vàng': -2, 'trúng phục bị khống chế': -3 });
const FOE_STATE_MOD = Object.freeze({ 'vận hành': 0, 'khinh địch sơ ý': 2, 'phân tâm bị khống chế': 2, 'tử chiến cuồng bạo': -1 });
const TACTIC_META = Object.freeze({
  'giao phong thông thường': { mod: 0, atkScale: 1, defScale: 1, label: 'giao phong thông thường' },
  'toàn lực cường công': { mod: 1, atkScale: 1.25, defScale: 1.25, label: 'Toàn lực cường công (thương tổn đôi bên khuếch đại, tiêu hao hồn lực nhân đôi)' },
  'du đấu súc thế': { mod: 0, atkScale: 0.5, defScale: 0.55, poiseNext: 2, label: 'Du đấu súc thế (thương tổn hiệp này giảm nửa, súc thế hiệp sau +2)' },
  'tử thủ ngạnh kháng': { mod: 1, atkScale: 0.2, defScale: 0.45, label: 'Tử thủ ngạnh kháng (từ bỏ cường công, hạ thấp đáng kể thương tổn bản thân)' },
  'át chủ bài sát khí': { mod: 1, atkScale: 1.35, defScale: 1.1, label: 'Át chủ bài sát khí (dốc sức tung một kích)' },
  'cưỡng hành phá vây': { mod: 0, atkScale: 0, defScale: 0.7, escape: true, label: 'Cưỡng hành phá vây (chuyên gieo kiểm tra rời khỏi chiến trường)' },
});

function roll2d10(rand = Math.random) {
  const d1 = 1 + Math.floor(rand() * 10);
  const d2 = 1 + Math.floor(rand() * 10);
  const crit = d1 === 10 && d2 === 10 ? 2 : d1 === 1 && d2 === 1 ? -2 : 0;
  return { d1, d2, sum: d1 + d2, crit, total: d1 + d2 + crit };
}

/** 真随机生成《本轮对抗骰检定》（仅在交战中或主动下达战术时提供 2d10 交锋档位与伤损参考，无防口胡硬回滚） */
function rollBattleVerdict(stat, opts = {}) {
  const rand = typeof opts.rand === 'function' ? opts.rand : Math.random;
  const userText = String(opts.userText || '');
  const part = (stat && stat.Thời_không && stat.Thời_không.Bộ_hiện_tại) || 'Đấu La 1';
  const H = (stat && stat.Nhân_vật_chính) || {};
  const B = (stat && stat.Chiến_đấu) || {};
  const heroP = (H.Chiến_lực && H.Chiến_lực.Thực_chiến) || calcPersonPower(H, part).Thực_chiến;

  // 确定主目标对手（仅从 战斗.对手 或明确指定的 战斗.战术.目标 取，绝不扫聊天关键词猜敌）
  let oppName = opts.targetName || null;
  let oppObj = null;
  let linkedNpc = null;
  const oppEntries = entriesOf(B.Đối_thủ);
  if (oppEntries.length) {
    const picked = (B.Chiến_thuật && B.Chiến_thuật.Mục_tiêu && B.Đối_thủ[B.Chiến_thuật.Mục_tiêu]) ? [B.Chiến_thuật.Mục_tiêu, B.Đối_thủ[B.Chiến_thuật.Mục_tiêu]]
      : oppEntries.slice().sort((a, b) => ((b[1].Chiến_lực && b[1].Chiến_lực.Thực_chiến) || 0) - ((a[1].Chiến_lực && a[1].Chiến_lực.Thực_chiến) || 0))[0];
    [oppName, oppObj] = picked;
    linkedNpc = oppObj && oppObj.Hồ_sơ && stat.Nhân_vật ? stat.Nhân_vật[oppObj.Hồ_sơ] : null;
  } else if (B.Chiến_thuật && B.Chiến_thuật.Mục_tiêu && stat && stat.Nhân_vật && stat.Nhân_vật[B.Chiến_thuật.Mục_tiêu]) {
    oppName = B.Chiến_thuật.Mục_tiêu;
    linkedNpc = stat.Nhân_vật[oppName];
  } else if (opts.ambushNpc && stat && stat.Nhân_vật && stat.Nhân_vật[opts.ambushNpc]) {
    oppName = opts.ambushNpc;
    linkedNpc = stat.Nhân_vật[oppName];
  }

  if (!oppObj && !linkedNpc) return null;

  const foeProfile = linkedNpc || oppObj;
  const foeP = (oppObj && oppObj.Chiến_lực && oppObj.Chiến_lực.Thực_chiến)
    || (linkedNpc && linkedNpc.Chiến_lực && linkedNpc.Chiến_lực.Thực_chiến)
    || calcPersonPower(foeProfile, part).Thực_chiến;
  const manualKiller = !!(B.Chiến_thuật && B.Chiến_thuật.Mệnh_lệnh === 'át chủ bài sát khí');

  // 碾压低两阶以上的对手（>= 50 倍且非神级对手）：免掷骰直接给出摧枯拉朽参考
  if (heroP / Math.max(1, foeP) >= 50 && lifeTierOf(foeProfile, part) === 0) {
    return {
      Chế_độ: 'Nghiền ép dọn sân',
      Hiệp: (Number(B.Hiệp) || 0) + 1,
      Tên_phe_ta: H.Họ_tên || 'Nhân_vật_chính',
      Tên_phe_địch: oppName,
      Chiến_lực_phe_ta: heroP,
      Chiến_lực_phe_địch: foeP,
      Văn_bản_bội_suất: comparePower(heroP, foeP).Văn_bản_bội_suất,
      Chiến_thuật: 'Nghiền ép ra tay',
      Xúc_xắc_phe_ta: null,
      Xúc_xắc_phe_địch: null,
      Chi_tiết_hiệu_chỉnh: [`Chiến lực thực chiến nghiền ép vượt 50 lần (${fmtPower(heroP)} vs ${fmtPower(foeP)}), Miễn kiểm định một hiệp chế địch`],
      Điểm_thắng_ròng: 20,
      Mức: 'thế như chẻ tre',
      Phe_địch_trừ_máu: [50, 100],
      Phe_ta_trừ_máu: [0, 0],
      Sát_khí_sử_dụng: null,
      Sát_khí_chủ_động: false,
    };
  }

  const tacKey = (B.Chiến_thuật && TACTIC_META[B.Chiến_thuật.Mệnh_lệnh]) ? B.Chiến_thuật.Mệnh_lệnh : (opts.forceEscape ? 'cưỡng hành phá vây' : 'giao phong thông thường');
  const tac = TACTIC_META[tacKey];
  const weapon = resolveDisposableWeapon(stat, B.Chiến_thuật && B.Chiến_thuật.Sát_khí, userText);
  const effHeroP = weapon ? Math.max(heroP, weapon.Đỉnh_điểm) : heroP;

  const cmp = comparePower(effHeroP, foeP);
  const mods = [];
  let myMod = 0;

  // 1. 战力对数修正 ΔP
  mods.push(`Tỷ lệ chiến lực ${cmp.Văn_bản_bội_suất}（ΔP ${cmp.Hiệu_chỉnh_xúc_xắc >= 0 ? '+' + cmp.Hiệu_chỉnh_xúc_xắc : cmp.Hiệu_chỉnh_xúc_xắc}）`);
  if (weapon) mods.push(`Dùng ${weapon.Phân_loại} 「${weapon.Tên}」 (đỉnh điểm ${fmtPower(weapon.Đỉnh_điểm)})`);

  // 2. 脚本确定性态势：血脉压制/威压、属性/极致克制、参战人数围攻、做减求空空度、游斗蓄势、战术修正
  const press = oppObj && oppObj.Áp_chế_huyết_mạch;
  if (press && press.方向) {
    const pm = press.威压 ? 1 : Math.min(3, Math.max(1, press.阶差 || 1));
    if (press.方向 === 'Ta áp người') { myMod += pm; mods.push(`血脉${press.威压 ? '威压' : 'áp chế'} +${pm}`); }
    else { myMod -= pm; mods.push(`Bị huyết mạch của địch${press.威压 ? '威压' : 'áp chế'} -${pm}`); }
  }
  const attr = calcAttrMod(H, foeProfile);
  if (attr.mod !== 0) { myMod += attr.mod; mods.push(...attr.notes); }

  const allyCnt = 1 + (Array.isArray(B.Phe_ta) ? B.Phe_ta.filter((n) => n && n !== H.Họ_tên).length : 0);
  const foeCnt = Math.max(1, oppEntries.length);
  if (allyCnt > foeCnt) { const m = Math.min(3, allyCnt - foeCnt); myMod += m; mods.push(`Phe ta ${allyCnt} đánh ${foeCnt}, hợp kích +${m}`); }
  else if (foeCnt > allyCnt) { const m = Math.min(3, foeCnt - allyCnt); myMod -= m; mods.push(`${allyCnt} chọi ${foeCnt}, bị vây -${m}`); }

  if (stat && stat.Hạt_nhân_tự_sự && stat.Hạt_nhân_tự_sự.Hạt_nhân === 'Tố Giảm Cầu Không' && isNum(stat.Hạt_nhân_tự_sự.Độ_không) && stat.Hạt_nhân_tự_sự.Độ_không >= 25) {
    const km = Math.min(3, Math.floor(stat.Hạt_nhân_tự_sự.Độ_không / 30));
    if (km > 0) { myMod += km; mods.push(`Tố Giảm Cầu Không · Trừng minh sơ hở +${km}`); }
  }
  if (isNum(B.Súc_thế) && B.Súc_thế > 0) {
    const poise = clampN(B.Súc_thế, 0, 4);
    myMod += poise;
    mods.push(`Hiệp trước du đấu súc thế +${poise}`);
  }
  if (tac.mod !== 0) { myMod += tac.mod; mods.push(`${tacKey} +${tac.mod}`); }

  // 3. 受控剧情态势枚举（先手仅第 1 回合有效）
  const sit = B.Thế_trận || {};
  const roundNo = (Number(B.Hiệp) || 0) + 1;
  const terM = TERRAIN_MOD[sit.Địa_lợi] || 0;
  if (terM !== 0) { myMod += terM; mods.push(`Địa lợi ·${sit.Địa_lợi} ${terM > 0 ? '+' + terM : terM}`); }
  if (roundNo === 1) {
    const iniM = INIT_MOD[sit.Tiên_thủ] || 0;
    if (iniM !== 0) { myMod += iniM; mods.push(`Hiệp đầu tiên thủ ·${sit.Tiên_thủ} ${iniM > 0 ? '+' + iniM : iniM}`); }
  }
  const fsM = FOE_STATE_MOD[sit.Trạng_thái_địch] || 0;
  if (fsM !== 0) { myMod += fsM; mods.push(`Địch ${sit.Trạng_thái_địch} ${fsM > 0 ? '+' + fsM : fsM}`); }

  const myRoll = roll2d10(rand);
  const foeRoll = roll2d10(rand);

  // 分支 A：法则破防绝世暗器（如观音有泪奇袭一级神千仞雪）
  if (weapon && weapon.Pháp_tắc_phá_phòng && cmp.Hiệu_chỉnh_xúc_xắc <= -6) {
    const spiritLv = SPIRIT_REALMS.indexOf((H.Tinh_thần_lực && H.Tinh_thần_lực.Cảnh_giới) || '');
    const eyeMod = (H.Tinh_thần_lực && H.Tinh_thần_lực.Thần_thức ? 4 : Math.max(0, spiritLv - 2)) + (FOE_STATE_MOD[sit.Trạng_thái_địch] || 0) + (roundNo === 1 ? 2 : 0);
    const foeGuard = lifeTierOf(foeProfile, part) >= 2 ? 6 : lifeTierOf(foeProfile, part) >= 1 ? 3 : 1;
    const pierceNet = (myRoll.total + eyeMod) - (foeRoll.total + foeGuard);
    mods.push(`Kiểm định xuyên thấu pháp tắc phá phòng (Hiệu chỉnh nhãn thuật tinh thần +${eyeMod} vs Cảnh giác hộ thể của địch +${foeGuard}）`);
    const foeIsGod = lifeTierOf(foeProfile, part) >= 1;
    const hit = pierceNet >= 0;
    return {
      Chế_độ: 'Pháp_tắc_phá_phòng',
      Hiệp: roundNo,
      Tên_phe_ta: H.Họ_tên || 'Nhân_vật_chính',
      Tên_phe_địch: oppName,
      Chiến_lực_phe_ta: heroP,
      Chiến_lực_phe_địch: foeP,
      Văn_bản_bội_suất: cmp.Văn_bản_bội_suất,
      Chiến_thuật: `${tacKey}·${weapon.Tên}`,
      Xúc_xắc_phe_ta: myRoll,
      Xúc_xắc_phe_địch: foeRoll,
      Chi_tiết_hiệu_chỉnh: mods,
      Điểm_thắng_ròng: pierceNet,
      Mức: hit ? 'Phá phòng trọng thương' : 'Phá phòng chệch hướng',
      Phe_địch_trừ_máu: hit ? [15, 32] : [0, 5],
      Khí_huyết_tối_thiểu_của_địch: foeIsGod ? 50 : 1,
      Phe_ta_trừ_máu: hit ? [0, 20] : [15, 45],
      Sát_khí_sử_dụng: weapon,
      Sát_khí_chủ_động: manualKiller,
      Súc_thế_vòng_sau: 0,
    };
  }

  // 分支 B：强行突围 或 战力悬殊超 30 倍（净差距 <= -12）→ 转为「生机/脱身检定」
  const totalAdv = cmp.Hiệu_chỉnh_xúc_xắc + myMod;
  if (tac.escape || totalAdv <= -12) {
    let escMod = clampN(Math.round(totalAdv * 0.25), -6, 4);
    const activeW = activeSoul(H);
    if (activeW && /敏攻|空间|飞行|mẫn công|không gian|phi hành/u.test(`${activeW.Hệ || ''} ${(activeW.Thuộc_tính || []).map((a) => a.Tên).join(' ')}`)) {
      escMod += 2;
      mods.push('Mẫn công/Không gian cơ động phá vây +2');
    }
    if (/鬼影迷踪|瞬移|空间传送|瀚海乾坤罩|隐身|Quỷ Ảnh Mê Tung|thuấn di|dịch chuyển không gian|truyền tống không gian|Hãn Hải Càn Khôn Tráo|ẩn thân|tàng hình/u.test(Object.keys(H.Công_pháp || {}).join(' ') + ' ' + userText)) {
      escMod += 2;
      mods.push('Thân pháp bí bảo yểm trợ +2');
    }
    const escNet = (myRoll.total + escMod) - foeRoll.total;
    let tier, myLoss;
    if (escNet >= 2) { tier = 'Thoát thân thành công'; myLoss = [0, 18]; }
    else if (escNet >= -4) { tier = 'Khổ sở chống đỡ quần thảo'; myLoss = [12, 35]; }
    else { tier = 'Phá vây mang thương'; myLoss = [30, 75]; }
    if (!tac.escape) mods.push('Thực lực chênh lệch hơn 30 lần: Tự động chuyển thành phán định sinh cơ thoát thân');
    return {
      Chế_độ: 'Kiểm tra thoát thân',
      Hiệp: roundNo,
      Tên_phe_ta: H.Họ_tên || 'Nhân_vật_chính',
      Tên_phe_địch: oppName,
      Chiến_lực_phe_ta: effHeroP,
      Chiến_lực_phe_địch: foeP,
      Văn_bản_bội_suất: cmp.Văn_bản_bội_suất,
      Chiến_thuật: tac.escape ? 'cưỡng hành phá vây' : 'Quần thảo nơi tuyệt cảnh',
      Xúc_xắc_phe_ta: myRoll,
      Xúc_xắc_phe_địch: foeRoll,
      Chi_tiết_hiệu_chỉnh: mods,
      Điểm_thắng_ròng: escNet,
      Mức: tier,
      Phe_địch_trừ_máu: [0, 3],
      Phe_ta_trừ_máu: myLoss,
      Sát_khí_sử_dụng: weapon,
      Sát_khí_chủ_động: manualKiller,
      Súc_thế_vòng_sau: 0,
    };
  }

  // 分支 C：常规 2d10 正面对抗检定
  let net = (myRoll.total + totalAdv) - foeRoll.total;
  if (cmp.Hiệu_chỉnh_xúc_xắc <= -6) net = Math.min(net, 3);
  else if (cmp.Hiệu_chỉnh_xúc_xắc <= -4) net = Math.min(net, 8);

  let tier, foeLoss, myLoss;
  if (net >= 9) {
    tier = 'thế như chẻ tre'; foeLoss = [35, 100]; myLoss = [0, 5];
  } else if (net >= 4) {
    tier = 'chiếm ưu phá phòng'; foeLoss = [15, 35]; myLoss = [0, 10];
  } else if (net >= -3) {
    tier = 'cân sức đổi đòn'; foeLoss = [5, 18]; myLoss = [5, 18];
  } else if (net >= -8) {
    tier = 'bị cản mang thương'; foeLoss = [0, 10]; myLoss = [15, 35];
  } else {
    tier = 'tan vỡ trọng thương'; foeLoss = [0, 5]; myLoss = [35, 85];
  }

  const scaleRange = ([lo, hi], k) => [Math.round(lo * k), Math.min(100, Math.round(hi * k))];
  foeLoss = scaleRange(foeLoss, tac.atkScale);
  myLoss = scaleRange(myLoss, tac.defScale);

  return {
    Chế_độ: 'Đối kháng trực diện',
    Hiệp: roundNo,
    Tên_phe_ta: H.Họ_tên || 'Nhân_vật_chính',
    Tên_phe_địch: oppName,
    Chiến_lực_phe_ta: effHeroP,
    Chiến_lực_phe_địch: foeP,
    Văn_bản_bội_suất: cmp.Văn_bản_bội_suất,
    Chiến_thuật: tacKey,
    Xúc_xắc_phe_ta: myRoll,
    Xúc_xắc_phe_địch: foeRoll,
    Chi_tiết_hiệu_chỉnh: mods,
    Điểm_thắng_ròng: net,
    Mức: tier,
    Phe_địch_trừ_máu: foeLoss,
    Phe_ta_trừ_máu: myLoss,
    Sát_khí_sử_dụng: weapon,
    Sát_khí_chủ_động: manualKiller,
    Súc_thế_vòng_sau: tac.poiseNext ? clampN((Number(B.Súc_thế) || 0) + tac.poiseNext, 0, 4) : 0,
  };
}

/** 构造注入发前系统提示词的《本轮对抗骰检定》叙事参考文本（无锁血、无禁杀、无禁收战、无战斗审查） */
function formatVerdictPrompt(v) {
  if (!v) return '';
  const diceLine = v.Xúc_xắc_phe_ta && v.Xúc_xắc_phe_địch
    ? `Phe ta 2d10 [${v.Xúc_xắc_phe_ta.d1}+${v.Xúc_xắc_phe_ta.d2}${v.Xúc_xắc_phe_ta.crit ? (v.Xúc_xắc_phe_ta.crit > 0 ? ' Hai số mười đại vận +2' : ' Hai số một thất thủ -2') : ''}] vs Phe địch 2d10 [${v.Xúc_xắc_phe_địch.d1}+${v.Xúc_xắc_phe_địch.d2}${v.Xúc_xắc_phe_địch.crit ? (v.Xúc_xắc_phe_địch.crit > 0 ? ' +2' : ' -2') : ''}]｜Điểm thắng ròng ${v.Điểm_thắng_ròng >= 0 ? '+' + v.Điểm_thắng_ròng : v.Điểm_thắng_ròng}`
    : 'Chiến lực chênh lệch miễn kiểm tra';
  const lines = [
    '<本轮对抗骰检定>',
    `【Xúc xắc đối kháng 2d10 giao phong · Hiệp ${v.Hiệp} hiệp · ${v.Chế_độ}】`,
    `- Đối trận:${v.Tên_phe_ta}(Chiến lực thực chiến ${fmtPower(v.Chiến_lực_phe_ta)}） vs ${v.Tên_phe_địch}(Chiến lực thực chiến ${fmtPower(v.Chiến_lực_phe_địch)}, Tỷ lệ chiến lực ${v.Văn_bản_bội_suất})｜Chiến thuật:${v.Chiến_thuật}`,
    `- Đổ xắc:${diceLine}`,
    `- Hiệu chỉnh:${(v.Chi_tiết_hiệu_chỉnh || []).join('；')}`,
    `- Mức giao phong hiệp này: 【${v.Mức}】(Biên độ tổn thương tham khảo: Khí huyết phe địch khoảng −${v.Phe_địch_trừ_máu[0]}%～${v.Phe_địch_trừ_máu[1]}%${v.Khí_huyết_tối_thiểu_của_địch ? `［Thần khu chân thần đề xuất mức sàn ${v.Khí_huyết_tối_thiểu_của_địch}%］` : ''}, Khí huyết phe ta khoảng −${v.Phe_ta_trừ_máu[0]}%～${v.Phe_ta_trừ_máu[1]}%）。`,
    '- Ghi chú tự sự và kết thúc trận: Nếu tình tiết hiệp này đôi bên thực sự tiếp tục giao thủ, vui lòng tham khảo mức xúc xắc đối kháng và tỷ lệ chiến lực nêu trên để miêu tả thăng trầm công thủ cùng biến đổi tài nguyên và thương thế; nếu tình tiết hiệp này đôi bên đã phân thắng bại, đột phá vòng vây thoát thân, dừng tay đình chiến, nghị hoà hoặc chuyển sang hằng ngày đi đường, chỉ cần trực tiếp đặt /Chiến_đấu/Đang_giao_chiến thành false và làm trống /Chiến_đấu/Đối_thủ là được, cảnh không giao thủ không cần khấu trừ khí huyết.',
  ];
  if (v.Sát_khí_sử_dụng) {
    lines.push(`- Nhắc nhở tiêu hao át chủ bài: Nếu hiệp này thực tế đã kích hoạt「${v.Sát_khí_sử_dụng.Tên}」, vui lòng đồng bộ khấu trừ số lượng tồn kho của nó${v.Sát_khí_sử_dụng.Cạn_hồn_lực ? 'Và đưa hồn lực của nhân vật chính về 0' : ''}。`);
  }
  lines.push('</本轮对抗骰检定>');
  return lines.join('\n');
}

// ───────── 4. settleBattleDice：对抗骰纯记账（推进回合/蓄势、主动杀器弹药核销；零气血回滚、零禁杀、零禁收战） ─────────
function settleBattleDice(prev, next, verdict) {
  if (!next || !isObj(next.Nhân_vật_chính) || !isObj(next.Chiến_đấu)) return null;
  const H = next.Nhân_vật_chính;
  const prevH = (prev && prev.Nhân_vật_chính) || {};
  const B = next.Chiến_đấu;
  const prevB = (prev && prev.Chiến_đấu) || {};
  if (!verdict) {
    B.Phán_quyết = null;
    return null;
  }

  const hpField = (next.Thời_không && next.Thời_không.Tầng_thời_không === 'thế giới ảo') ? 'Khí_huyết_hình_chiếu' : 'Khí_huyết';
  const getHp = (p) => {
    const r = (p && p.Tài_nguyên) || {};
    return isNum(r[hpField]) ? r[hpField] : isNum(r.Khí_huyết) ? r.Khí_huyết : 100;
  };

  // 判断本轮是否实际发生了交手（仍处于交战中，或收战当轮有人受损/被击败离场）；若是日常赶路/和平停手收战则不挂骰点卡、不扣弹药
  let fought = !!B.Đang_giao_chiến;
  if (!fought) {
    const oppName = verdict.Tên_phe_địch;
    const heroHurt = getHp(H) < getHp(prevH);
    const prevOpp = (prevB.Đối_thủ && prevB.Đối_thủ[oppName]) || (prev && prev.Nhân_vật && prev.Nhân_vật[oppName]) || null;
    const curOpp = (B.Đối_thủ && B.Đối_thủ[oppName]) || (next.Nhân_vật && next.Nhân_vật[oppName]) || null;
    const foeHurt = prevOpp && curOpp && getHp(curOpp) < getHp(prevOpp);
    const foeDefeated = !!(oppName && prev && prev.Nhân_vật && (oppName in prev.Nhân_vật) && !(oppName in (next.Nhân_vật || {})));
    fought = !!(heroHurt || foeHurt || foeDefeated);
  }

  B.Chiến_thuật = null;
  if (!fought) {
    B.Hiệp = 0;
    B.Súc_thế = 0;
    B.Phán_quyết = null;
    return null;
  }

  // 玩家主动在战术面板选定「底牌杀器」且本轮确实开打时，若 AI 漏扣库存则顺手核销 1 枚
  const wp = verdict.Sát_khí_chủ_động ? verdict.Sát_khí_sử_dụng : null;
  if (wp) {
    if (wp.Đường_dẫn_kho === 'Đạn_pháo_định_trang') {
      const prevCnt = (prevH.Trang_bị && prevH.Trang_bị.Đạn_pháo_định_trang && prevH.Trang_bị.Đạn_pháo_định_trang[wp.Tên] && prevH.Trang_bị.Đạn_pháo_định_trang[wp.Tên].Số_lượng) || 0;
      const curSh = H.Trang_bị && H.Trang_bị.Đạn_pháo_định_trang && H.Trang_bị.Đạn_pháo_định_trang[wp.Tên];
      if (curSh && curSh.Số_lượng >= prevCnt && prevCnt > 0) {
        curSh.Số_lượng = prevCnt - 1;
        if (curSh.Số_lượng <= 0) delete H.Trang_bị.Đạn_pháo_định_trang[wp.Tên];
      }
    } else if (wp.Đường_dẫn_kho === 'Hành_trang') {
      const prevCnt = (prev && prev.Hành_trang && prev.Hành_trang[wp.Tên] && prev.Hành_trang[wp.Tên].Số_lượng) || 0;
      const curIt = next.Hành_trang && next.Hành_trang[wp.Tên];
      if (curIt && curIt.Số_lượng >= prevCnt && prevCnt > 0) {
        curIt.Số_lượng = prevCnt - 1;
        if (curIt.Số_lượng <= 0) delete next.Hành_trang[wp.Tên];
      }
    }
    if (wp.Cạn_hồn_lực && H.Tài_nguyên && H.Tài_nguyên.Hồn_lực > 0) {
      H.Tài_nguyên.Hồn_lực = 0;
    }
  }

  if (B.Đang_giao_chiến) {
    B.Hiệp = verdict.Hiệp;
    B.Súc_thế = verdict.Súc_thế_vòng_sau || 0;
  } else {
    B.Hiệp = 0;
    B.Súc_thế = 0;
  }
  B.Phán_quyết = JSON.parse(JSON.stringify(verdict));
  return null;
}

// 楼层显示前的文字清理（只影响显示，不改聊天原文，也不改发给 AI 的内容）。做法照参考的道诡楼层。
// 1 excludeFloorText：玩家在“排除渲染”里填的起止标签，把包着的内容藏起来
// 2 cleanPresetTags：拆开包着协议标签的代码块，去掉预设常见的 <thinking>/<think>、<Interleaving>、<type>；别的代码块原样留着

function unwrapProtocolFences(raw) {
  const text = String(raw == null ? '' : raw);
  const opening = /(^|\n)[ \t]{0,3}(`{3,}|~{3,})[^\n]*\n/gu;
  let out = '';
  let cursor = 0;
  let match;
  while ((match = opening.exec(text))) {
    const bodyStart = opening.lastIndex;
    const protocol = /^\s*<(content|UpdateVariable|Interleaving)\b[^>]*>/iu.exec(text.slice(bodyStart));
    const closeFence = new RegExp(`^[ \\t]{0,3}${match[2][0]}{${match[2].length},}[ \\t]*$`, 'gmu');
    if (protocol) {
      // 代码块里包的是协议标签：去掉围栏，标签里的内容整段保留，直到配对的收尾围栏
      const element = new RegExp(`<(content|UpdateVariable|Interleaving|thinking|think|type)\\b[^>]*>|^[ \\t]{0,3}${match[2][0]}{${match[2].length},}[ \\t]*$`, 'gimu');
      element.lastIndex = bodyStart;
      let item;
      let fence = null;
      while ((item = element.exec(text))) {
        if (!item[1]) { fence = item; break; }
        const closeTag = new RegExp(`<\\/${item[1]}\\s*>`, 'giu');
        closeTag.lastIndex = element.lastIndex;
        if (!closeTag.exec(text)) {
          // 围栏内的协议标签未闭合时，若末尾紧跟收尾围栏且之后无正文或接下一协议块，也一并剥掉收尾围栏防泄漏 ```
          closeFence.lastIndex = element.lastIndex;
          const tailFence = closeFence.exec(text);
          if (tailFence && /^\s*(?:<(?:content|UpdateVariable|Interleaving)\b|$)/iu.test(text.slice(tailFence.index + tailFence[0].length))) {
            fence = tailFence;
          }
          break;
        }
        element.lastIndex = closeTag.lastIndex;
      }
      out += text.slice(cursor, match.index) + match[1] + text.slice(bodyStart, fence ? fence.index : text.length);
      cursor = fence ? fence.index + fence[0].length : text.length;
      opening.lastIndex = cursor;
      continue;
    }
    closeFence.lastIndex = bodyStart;
    const fence = closeFence.exec(text);
    const from = cursor;
    cursor = fence ? fence.index + fence[0].length : text.length;
    out += text.slice(from, cursor);
    opening.lastIndex = cursor;
  }
  return out + text.slice(cursor);
}

function cleanPresetTags(raw, keep) {
  const text = unwrapProtocolFences(raw);
  const token = /^[ \t]{0,3}(`{3,}|~{3,})[^\n]*$|<(think(?:ing)?|zh|ja)\b[^>]*>|<\/?Interleaving\b[^>]*>|<type\b[^>]*>/gimu;
  let out = '';
  let cursor = 0;
  let protectedTail = false;
  let match;
  while ((match = token.exec(text))) {
    out += text.slice(cursor, match.index);
    if (match[1]) {
      // 普通代码块：整块跳过，里面的标签不算
      const endFence = new RegExp(`^[ \\t]{0,3}${match[1][0]}{${match[1].length},}[ \\t]*$`, 'gmu');
      endFence.lastIndex = token.lastIndex + 1;
      const close = endFence.exec(text);
      cursor = close ? close.index + close[0].length : text.length;
      out += text.slice(match.index, cursor);
      protectedTail = !close;
    } else if (match[2]) {
      const close = new RegExp(`<\\/${match[2]}\\s*>`, 'giu');
      close.lastIndex = token.lastIndex;
      const end = close.exec(text);
      cursor = end ? close.lastIndex : text.length;
      if (keep && keep.think) out += text.slice(match.index, cursor);
    } else if (/^<type\b/iu.test(match[0])) {
      const close = /<\/type\s*>/giu;
      close.lastIndex = token.lastIndex;
      const end = close.exec(text);
      cursor = end ? close.lastIndex : text.length;
      const value = text.slice(token.lastIndex, end ? end.index : text.length).trim();
      if ((keep && keep.type) || !/^(?:non|none|normal)$/iu.test(value)) out += text.slice(match.index, cursor);
    } else {
      cursor = token.lastIndex;
      if (keep && keep.interleave) out += match[0];
    }
    token.lastIndex = cursor;
  }
  out += text.slice(cursor);
  if (!protectedTail) {
    // AI 正写到一半的预设标签（如 "<thin"）先藏起来；若外部显示正则接管对应标签则留给它
    const tags = [];
    if (!(keep && keep.think)) tags.push('<thinking>', '<think>'); tags.push('<zh>', '</zh>', '<ja>', '</ja>');
    if (!(keep && keep.interleave)) tags.push('<interleaving>', '</interleaving>');
    if (!(keep && keep.type)) tags.push('<type>');
    const at = tags.length ? out.lastIndexOf('<') : -1;
    if (at >= 0) {
      const tail = out.slice(at).toLowerCase();
      if (tail.length >= 3 && tags.some((tag) => tag.startsWith(tail))) out = out.slice(0, at);
    }
  }
  return out;
}

// 玩家填的是原样文本，不当成正则
function excludeFloorText(raw, range) {
  const text = String(raw == null ? '' : raw);
  const start = (range && range.start) || '';
  const end = (range && range.end) || '';
  if (!end) return text;
  if (!start) {
    const at = text.indexOf(end);
    if (at !== -1) return text.slice(at + end.length);
    // 只填 </标签> 时，流式输出已出现配对开头、尚未写到结尾，也先藏住
    const opening = end.startsWith('</') && end.endsWith('>') ? `<${end.slice(2)}` : '';
    return opening && text.includes(opening) ? '' : text;
  }
  let out = '';
  let cursor = 0;
  let at;
  while ((at = text.indexOf(start, cursor)) !== -1) {
    out += text.slice(cursor, at);
    const close = text.indexOf(end, at + start.length);
    if (close === -1) return out;
    cursor = close + end.length;
  }
  const tail = text.slice(cursor);
  // 流式正写到开头标签的一半时不露出半截标签
  for (let size = Math.min(start.length - 1, tail.length); size >= 2; size -= 1) {
    if (tail.endsWith(start.slice(0, size))) return out + tail.slice(0, -size);
  }
  return out + tail;
}

/* 结局锁（设计决定 §22、§24.3）：结局写下以后，这个聊天不再推进。
 * 几个脚本各管自己的结局、共用页面上同一把锁：七个叙事核心脚本看 叙事核心.结局，斗罗楼层看气运死劫的 主角.气运.结局。
 * 每个脚本按最新一层变量登记或撤下自己这一份（锁主），还有一份在就锁着，全撤下才解锁。
 * 锁着时：藏起发送、继续、重新生成、代写和最后一层的右滑，输入框只读；
 *   Enter / Ctrl+Enter / Alt+Enter 和这些按钮的点击在捕获阶段拦下（酒馆的“重新生成”会先删掉最后一层再生成，生成开始后才拦就晚了）；
 *   兜底：真有一次主聊天生成漏进来，生成前（GENERATION_AFTER_COMMANDS）用酒馆的 stopGeneration 停掉。
 * 想重来只能删掉结局那一层；删了以后最新一层不再是结局，自动解锁。
 * html 上的 data-dlc-ended 写最早登记、仍在的那一份的名字（核心名，或“气运”）。
 * 用法：const lock = createEndingLock(主页面 window, 锁主名, 提示用的脚本名)；lock.set(结局 | null)；lock.attach(listen) 接上按键、点击、生成兜底；lock.detach()。 */
const LOCK_ATTR = 'data-dlc-ended';
const SLASH_ATTR = 'data-dlc-slash';
const LOCK_BTNS_ALWAYS = ['#mes_continue', '#mes_impersonate', '#option_regenerate', '#option_continue', '#option_impersonate', '#chat .last_mes .swipe_right'];
const LOCK_BTNS = ['#send_but', ...LOCK_BTNS_ALWAYS];
const LOCK_TIP = 'Ván này đã kết thúc. Muốn chơi lại thì xoá tầng kết cục trước (vẫn nhập được / lệnh gạch chéo).';
const LOCK_STYLE = 'dl-end-lock';

function createEndingLock(W, owner, label) {
  const D = W.document;
  let mine = null; // 锁着时是 { 死因 }
  let checkEnded = null;
  let pollTimer = 0;
  let mainGenArm = null;
  const table = () => {
    const m = W.__DL_END_LOCK__;
    if (m && typeof m.get === 'function' && typeof m.set === 'function') return m;
    return (W.__DL_END_LOCK__ = new W.Map());
  };
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };

  function stopPoll() {
    if (pollTimer) {
      try { W.clearInterval(pollTimer); } catch (_) { /* ignore */ }
      pollTimer = 0;
    }
  }
  function startPoll() {
    if (pollTimer || !checkEnded || typeof W.setInterval !== 'function') return;
    pollTimer = W.setInterval(syncFromHost, 1400);
  }
  function syncFromHost() {
    if (!mine || !checkEnded) return false;
    try {
      if (!checkEnded()) {
        set(null);
        return true;
      }
    } catch (_) { /* ignore */ }
    return false;
  }

  // 页面跟着锁主表走：有锁主就锁（属性写最早那一份），一个都没有就复原
  // 不给 #send_textarea 硬设 readOnly（避免手机端软键盘弹不出、无法输入 /del 等斜杠命令）
  function paint() {
    const m = table(), root = D.documentElement, ta = D.getElementById('send_textarea');
    const first = m.size ? m.keys().next().value : null;
    if (first) {
      if (root.getAttribute(LOCK_ATTR) !== first) root.setAttribute(LOCK_ATTR, first);
      let st = D.getElementById(LOCK_STYLE);
      if (!st) { st = D.createElement('style'); st.id = LOCK_STYLE; D.head.appendChild(st); }
      const css = `html[${LOCK_ATTR}] :is(${LOCK_BTNS_ALWAYS.join(',')}){display:none !important}html[${LOCK_ATTR}]:not([${SLASH_ATTR}="1"]) #send_but{display:none !important}`;
      if (st.textContent !== css) st.textContent = css;
      if (ta) {
        if (!('dlcPlaceholder' in ta.dataset)) {
          ta.dataset.dlcPlaceholder = ta.placeholder || '';
          ta.dataset.dlcReadOnly = ta.readOnly ? '1' : '0';
          ta.placeholder = LOCK_TIP;
        }
        if (isSlashInput(ta)) root.setAttribute(SLASH_ATTR, '1');
        else root.removeAttribute(SLASH_ATTR);
      }
      return;
    }
    root.removeAttribute(LOCK_ATTR);
    root.removeAttribute(SLASH_ATTR);
    const st = D.getElementById(LOCK_STYLE);
    if (st) st.remove();
    if (ta && 'dlcPlaceholder' in ta.dataset) {
      ta.placeholder = ta.dataset.dlcPlaceholder;
      delete ta.dataset.dlcPlaceholder;
      ta.readOnly = ta.dataset.dlcReadOnly === '1';
      delete ta.dataset.dlcReadOnly;
      delete ta.dataset.dlcSlash;
    }
  }
  function set(ending) {
    const m = table();
    if (ending) {
      mine = { Nguyên_nhân_chết: ending.Nguyên_nhân_chết || '' };
      m.set(owner, mine);
      startPoll();
    } else {
      mine = null;
      m.delete(owner);
      stopPoll();
    }
    paint();
  }
  function note() {
    try {
      const why = mine && mine.Nguyên_nhân_chết ? `（${String(mine.Nguyên_nhân_chết).slice(0, 40)}）` : '';
      if (W.toastr && W.toastr.warning) W.toastr.warning(`Ván này đã kết thúc${why}, trò chuyện sẽ không tiếp tục tiến triển nữa. Muốn làm lại, hãy xoá tầng kết cục đó trước.`, label, { preventDuplicates: true, timeOut: 6000 });
    } catch (_) { /* 没有 toastr */ }
  }
  function isSendArea(el, ta) {
    if (!el) return false;
    if (ta && el === ta) return true;
    return !!(el.closest && el.closest('#send_form'));
  }
  function isSlashInput(ta) {
    return !!(ta && /^\s*\//u.test(String(ta.value || '')));
  }
  function syncSlashMode(e) {
    if (!mine) return;
    if (syncFromHost()) return;
    const ta = D.getElementById('send_textarea');
    if (!ta || (e && e.target && e.target !== ta && !isSendArea(e.target, ta))) return;
    const root = D.documentElement;
    if (isSlashInput(ta)) {
      root.setAttribute(SLASH_ATTR, '1');
      if (ta.readOnly) { ta.readOnly = false; ta.dataset.dlcSlash = '1'; }
    } else {
      root.removeAttribute(SLASH_ATTR);
    }
  }
  function onSendFocus(e) {
    if (!mine) return;
    const ta = D.getElementById('send_textarea');
    if (!isSendArea(e && e.target, ta)) return;
    if (syncFromHost()) return;
    syncSlashMode(e);
  }
  function blockKeys(e) {
    if (!mine || e.isComposing) return;
    const ta = D.getElementById('send_textarea');
    const inSend = isSendArea(D.activeElement, ta) || isSendArea(e.target, ta);
    if (inSend && syncFromHost()) return;
    if (e.key !== 'Enter') return;
    if (!inSend) return; // 仅拦截主聊天发送区快捷键，绝不劫持小手机/天机/世界书/第三方弹窗的 Ctrl+Enter
    if (e.ctrlKey && D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done')) {
      const btn = D.querySelector('#chat .mes_edit_done, #chat .mes_reasoning_edit_done');
      if (btn && btn.offsetParent) return; // 正在改某一层：Ctrl+Enter 是确认修改，放行
    }
    if (isSlashInput(ta)) return; // 以 / 开头的酒馆斜杠命令放行执行
    if (e.ctrlKey || e.altKey || (D.activeElement === ta && !e.shiftKey)) { e.preventDefault(); e.stopImmediatePropagation(); note(); }
  }
  function blockClicks(e) {
    if (!mine || !e.target || !e.target.closest) return;
    const ta = D.getElementById('send_textarea');
    if (isSendArea(e.target, ta) && syncFromHost()) return;
    if (e.target.closest('#send_but') && isSlashInput(ta)) return;
    if (e.target.closest(LOCK_BTNS.join(','))) {
      if (syncFromHost()) return;
      e.preventDefault(); e.stopImmediatePropagation(); note();
    }
  }
  // 生成前兜底：仅拦截经两段握手确认的真实主聊天生成（不误伤小手机/天机后台 generateRaw）；并现查最新一层变量
  const stopper = (isEnded) => (type, _opt, dry) => {
    const armed = mainGenArm && Date.now() - mainGenArm.at <= 5000;
    mainGenArm = null;
    if (dry || type === 'quiet' || !armed) return;
    if (!isEnded()) {
      if (mine) set(null);
      return;
    }
    try { const c = ctx(); if (c && typeof c.stopGeneration === 'function') c.stopGeneration(); } catch (e) { console.warn(`[${label}] Không dừng được lượt tạo này`, e); }
    note();
  };
  let attached = false;
  // listen(事件名, 处理函数)：调用方自己的监听（随脚本收走）；isEnded 给生成兜底和手改解除自检用
  function attach(listen, isEnded) {
    checkEnded = typeof isEnded === 'function' ? isEnded : null;
    const evs = window.tavern_events || W.tavern_events || {};
    listen(evs.GENERATION_STARTED || 'generation_started', (type, _opt, dry) => {
      if (dry || type === 'quiet') return;
      mainGenArm = { at: Date.now() };
    });
    listen(evs.GENERATION_STOPPED || 'generation_stopped', () => { mainGenArm = null; });
    listen(evs.GENERATION_ENDED || 'generation_ended', () => { mainGenArm = null; });
    listen(evs.CHAT_CHANGED || 'chat_id_changed', () => { mainGenArm = null; });
    listen(evs.GENERATION_AFTER_COMMANDS || 'GENERATION_AFTER_COMMANDS', stopper(isEnded));
    W.addEventListener('keydown', blockKeys, true);
    D.addEventListener('input', syncSlashMode, true);
    D.addEventListener('blur', syncSlashMode, true);
    D.addEventListener('focusin', onSendFocus, true);
    D.addEventListener('pointerdown', onSendFocus, true);
    D.addEventListener('click', blockClicks, true);
    attached = true;
    if (mine) startPoll();
  }
  function detach() {
    stopPoll();
    mainGenArm = null;
    checkEnded = null;
    if (attached) {
      W.removeEventListener('keydown', blockKeys, true);
      D.removeEventListener('input', syncSlashMode, true);
      D.removeEventListener('blur', syncSlashMode, true);
      D.removeEventListener('focusin', onSendFocus, true);
      D.removeEventListener('pointerdown', onSendFocus, true);
      D.removeEventListener('click', blockClicks, true);
      attached = false;
    }
    try { set(null); } catch (_) { /* 主页面已关 */ }
  }
  return { set, attach, detach, sync: syncFromHost, locked: () => !!mine };
}

/* 斗罗楼层（酒馆助手脚本）
 * build.py 在本段之前注入：
 *   PROSE_CSS / PROSE_CODE  样稿/正文样稿.html 的 <style id="dlp-style"> 与“正文本体”脚本（定义 window.DLProse）
 *   DL_ACTS                 [[部, 篇, [幕名…]]…]，核对幕签用
 *   以及 楼层/清理.js 的 excludeFloorText、cleanPresetTags，共用/结局锁.js 的 createEndingLock
 * 1 AI 回复里的 <UpdateVariable> 块显示成一张可折叠的“变量更新”卡片；块还没写完时显示“变量更新中”。
 * 2 正文格式：幕签 <story>、对白 {全名}「」、转场 <scene>、技能签 <skill> 交给正文本体画；外观全在本体里，不在这里改。
 * 3 发给 AI 之前，只保留最近 N 层的更新块（N = 脚本变量“保留更新块层数”，默认 3），更早的删掉省篇幅。
 * 4 去掉 MVU 的 <StatusPlaceHolderImpl/> 占位符；在每层 AI 回复末尾留一个快照徽章位 [data-dl-snap]，由状态栏脚本填。
 * 5 脚本按钮“排除渲染”：隐藏预设输出的思维链等标签；另外自动去掉 <thinking>、<think> 等常见预设标签。只影响显示。
 * 6 气运死劫的结局锁（设计决定 §24.3）：最新一层 主角.气运.结局 写下了，这个聊天不再推进；不选叙事核心也锁。叙事核心自己的结局由核心脚本锁，两边共用一把锁。
 * 运行环境：酒馆助手脚本 iframe；操作的是酒馆主页面（window.parent）的聊天区。
 */
(function () {
  'use strict';
  const NAME = 'Tầng Đấu La';
  const GLOBAL = '__DL_FLOOR__';
  const KEEP_KEY = 'Số tầng giữ lại khối cập nhật';
  const DEFAULT_KEEP = 3;
  const OPEN = '<UpdateVariable>', CLOSE = '</UpdateVariable>';
  const HAS_UPD_OPEN = /<UpdateVariable(?:\s[^<>]*)?>/iu;
  const BLOCKS = /<UpdateVariable(?:\s[^<>]*)?>[\s\S]*?<\/UpdateVariable\s*>/giu;
  const HAS_BLOCK = /<UpdateVariable(?:\s[^<>]*)?>[\s\S]*?<\/UpdateVariable\s*>/iu; // 不带 g，避免 lastIndex 残留
  // 写到一半的块（MVU 不认，发给 AI 时一律删）；遇下一段行首 <content 时立即止界，绝不连带删掉后文正文
  const UNCLOSED = /<UpdateVariable(?:\s[^<>]*)?>(?:(?!<\/UpdateVariable\s*>|<UpdateVariable(?:\s[^<>]*)?>|^[ \t]*<content\b)[\s\S])*(?:(?=^[ \t]*<content\b)|(?=<UpdateVariable(?:\s[^<>]*)?>)|(?![\s\S]))/gimu;
  // 正文区（ADR 0022）：只认行首第 0 列单独成行的 <content>，容忍尾空格与属性；遇 </content> 或 <UpdateVariable> 立即止界，防紧贴吞变量块。
  // 卡里的“斗罗正文区”显示正则（build.py 5b）用同一写法，两边切出来的段数完全一致，同层外部前端与预设正则节点一个都不动。
  const CONTENT_ALL = /^<content(?:\s[^<>]*)?>[ \t]*(?:\r?\n|$)((?:(?!^<content(?:\s[^<>]*)?>[ \t]*(?:\r?\n|$))[\s\S])*?)(?:(<\/content\s*>)|(?=<UpdateVariable(?:\s[^<>]*)?>)|(?![\s\S]))/gimu;
  const CONTENT_LOOSE = /^[ \t]*<content(?:\s[^<>]*)?>[ \t]*(?:\r?\n|$)((?:(?!^[ \t]*<content(?:\s[^<>]*)?>[ \t]*(?:\r?\n|$))[\s\S])*?)(?:(<\/content\s*>)|(?=<UpdateVariable(?:\s[^<>]*)?>)|(?![\s\S]))/gimu;
  const HAS_CONTENT = /^<content(?:\s[^<>]*)?>[ \t]*(?:\r?\n|$)/imu;
  const UPD_ALL = /(?:^[ \t]*|(?<=<\/content\s*>|<div data-dl-content="1"><\/div>)[ \t]*)<UpdateVariable(?:\s[^<>]*)?>((?:(?!<UpdateVariable(?:\s[^<>]*)?>|^[ \t]*(?:<content\b|<div data-dl-content="1"><\/div>))[\s\S])*?)(?:(<\/UpdateVariable\s*>)|(?=^[ \t]*(?:<content\b|<div data-dl-content="1"><\/div>))|(?![\s\S]))/gimu;
  const SLOT_CONTENT = '[data-dl-content]', SLOT_UPD = '[data-dl-upd]';
  // 外部活组件（酒馆助手 .TH-render、st-chatu8 智绘姬按钮/图片容器及任意第三方前端按钮/iframe）：同文仅变量或外观刷新时原位保留，绝不擦除
  const EXT_LIVE_SEL = '.TH-render, .image-tag-button, .st-chatu8-image-button, .st-chatu8-image-span, .st-chatu8-image-container, .st-chatu8-collapse-wrapper, [data-chatu8-managed], button, iframe';
  const EXT_WIDGET_SEL = '.TH-render, .TH-streaming, .dlp-ctrl, .dlp-orn, .dl-first-guard, .dl-snap-slot, .dl-snap-badge, .dl-upd, .dl-verdict, .image-tag-button, .st-chatu8-image-button, .st-chatu8-image-span, .st-chatu8-image-container, .st-chatu8-collapse-wrapper, [data-chatu8-managed]';
  const OWN_REGEX = /^(?:斗罗正文区|Khu chính văn Đấu La)/u;
  const FMT_HOOK = '__DL_FMT_HOOK__';
  const IS_FRONTEND = /html>|<head>|<body/u;
  const PLACEHOLDER = /<StatusPlaceHolderImpl\s*\/?>/giu;
  const HAS_PLACEHOLDER = /<StatusPlaceHolderImpl\s*\/?>/iu;
  const STORE_KEY = 'dl-statusbar:v1'; // 状态栏的本浏览器设置，头像的选择存在这里
  const PROSE_KEY = 'dl-prose:v1'; // 正文画卷独立本浏览器设置（与状态栏彻底解耦）
  const EX_START = 'Nhãn bắt đầu loại trừ render', EX_END = 'Nhãn kết thúc loại trừ render';
  const ITEMS = ['Thời_không', 'Hướng_dẫn_nguyên_tác', 'Hiệu_ứng_cánh_bướm', 'Nhân vật có mặt', 'Tu vi', 'Hiệu_ứng_đang_có', 'Tài nguyên và thương thế', 'Chiến_đấu', 'Vật phẩm và ví tiền', 'Quan_hệ', 'Thế_lực', 'Hạt_nhân_tự_sự', 'Khí_vận', 'Bàn_Tay_Vàng'];
  // 核心审查与战斗审查：卡里的“斗罗核心审查（隐藏）”正则在显示和发给 AI 时都删掉它们；脚本变量“显示核心审查”为 true 时，
  // 这里从原文里取出来画成折叠卡片放在正文区前面，方便调试。没写结束标签时取到 <content> 之前
  const REVIEW_KEY = 'Hiển thị thẩm tra hạt nhân';
  const REVIEW = /<(核心审查|战斗审查)>([\s\S]*?)(?:<\/\1\s*>|(?=^[ \t]*<content\b)|(?![\s\S]))/imu;
  const REVIEW_ALL = /<(?:核心审查|战斗审查)>([\s\S]*?)(?:<\/(?:核心审查|战斗审查)\s*>|(?=^[ \t]*<content\b)|(?![\s\S]))/gimu;

  const W = (() => { try { if (window.parent && window.parent !== window && window.parent.document) return window.parent; } catch (_) { /* 跨域时退回本窗口 */ } return window; })();
  const D = W.document;
  const ctx = () => { try { return W.SillyTavern && W.SillyTavern.getContext ? W.SillyTavern.getContext() : null; } catch (_) { return null; } };
  const chat = () => { const c = ctx(); return c && Array.isArray(c.chat) ? c.chat : []; };

  // ───────── 拆块与解析（纯函数） ─────────
  function splitBlocks(text) {
    const s = String(text || '');
    const parts = [];
    const openRe = /<UpdateVariable(?:\s[^<>]*)?>/giu;
    const closeRe = /<\/UpdateVariable\s*>/giu;
    const nextContentRe = /^[ \t]*<content\b/gimu;
    let pos = 0;
    for (;;) {
      openRe.lastIndex = pos;
      const mOpen = openRe.exec(s);
      if (!mOpen) { parts.push({ text: s.slice(pos) }); break; }
      const i = mOpen.index;
      parts.push({ text: s.slice(pos, i) });
      const bodyStart = openRe.lastIndex;
      closeRe.lastIndex = bodyStart;
      const mClose = closeRe.exec(s);
      nextContentRe.lastIndex = bodyStart;
      const mContent = nextContentRe.exec(s);
      if (mContent && (!mClose || mContent.index < mClose.index)) {
        // 未闭合 <UpdateVariable> 遇下一段行首 <content> 立即止界，保留后文正文
        parts.push({ block: s.slice(bodyStart, mContent.index), closed: false });
        pos = mContent.index;
        continue;
      }
      if (!mClose) { parts.push({ block: s.slice(bodyStart), closed: false }); break; }
      parts.push({ block: s.slice(bodyStart, mClose.index), closed: true });
      pos = closeRe.lastIndex;
    }
    return parts;
  }
  function pickTag(body, tag) {
    const m = body.match(new RegExp(`<${tag}>([\\s\\S]*?)(?:</${tag}>|$)`, 'u'));
    return m ? m[1].trim() : '';
  }
  function parseBlock(body) {
    const analysis = pickTag(body, 'analysis');
    const patchText = pickTag(body, 'JSONPatch');
    const rows = analysis.split(/\r?\n/u).map((l) => l.trim()).filter(Boolean).map((l) => {
      const k = l.indexOf('｜');
      return k > 0 ? [l.slice(0, k).trim(), l.slice(k + 1).trim()] : ['', l];
    });
    let ops = null, error = '';
    if (patchText) {
      try {
        const v = JSON.parse(patchText);
        if (Array.isArray(v)) ops = v; else error = 'JSONPatch không phải là mảng';
      } catch (e) { error = 'JSONPatch không phải JSON hợp lệ: ' + e.message; }
    } else error = 'Không có JSONPatch';
    return { rows, ops, error };
  }
  const short = (v, n = 90) => { let s; try { s = typeof v === 'string' ? v : JSON.stringify(v); } catch (_) { s = String(v); } return s && s.length > n ? s.slice(0, n) + '…' : s; };
  const decodePath = (p) => String(p || '').split('/').slice(1).map((x) => x.replace(/~1/gu, '/').replace(/~0/gu, '~')).join(' › ');
  const OP_NAME = { add: 'Thêm mới', replace: 'Đổi thành', remove: 'Xoá', move: 'Di chuyển' };

  // ───────── 卡片 ─────────
  function el(tag, attrs, ...kids) {
    const n = D.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v == null || v === false) continue;
      if (k === 'text') n.textContent = v; else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c.nodeType ? c : D.createTextNode(String(c)));
    return n;
  }
  function card(part) {
    if (!part.closed) {
      return el('div', { class: 'dl-upd', 'data-pending': true, role: 'status' },
        el('span', { class: 'dl-upd-dot', 'aria-hidden': 'true' }), 'Đang cập nhật biến…',
        el('small', { text: 'Tạo xong mà vẫn dừng ở đây, chứng tỏ khối cập nhật chưa viết hoàn chỉnh (thiếu </UpdateVariable>), biến lượt này sẽ không cập nhật.' }));
    }
    const r = parseBlock(part.block);
    const changes = r.ops ? r.ops.length : 0;
    const kept = r.rows.filter(([, v]) => /^(?:保持|[Gg]iữ nguyên)/u.test(v)).length;
    const sum = el('summary', null,
      el('b', { text: 'Cập nhật biến' }),
      el('span', { class: 'dl-upd-n', text: r.error ? r.error : changes ? `Thay đổi ${changes} chỗ` : 'Không có thay đổi' }),
      r.rows.length ? el('span', { class: 'dl-upd-n', text: `${r.rows.length - kept} Mục có thay đổi` }) : null);
    const rows = r.rows.map(([k, v]) => el('div', { class: 'dl-upd-r', 'data-keep': /^(?:保持|[Gg]iữ nguyên)/u.test(v) ? 'true' : null, 'data-unknown': k && !ITEMS.includes(k) ? 'true' : null },
      el('span', { class: 'dl-upd-k', text: k || '—' }), el('span', { text: v })));
    const ops = (r.ops || []).filter((o) => o && typeof o === 'object' && !Array.isArray(o)).map((o) => el('li', null,
      el('code', { text: OP_NAME[o.op] || String(o.op == null ? '' : o.op) }), ' ', el('span', { class: 'dl-upd-p', text: decodePath(o.path || o.from) }),
      o.op === 'move' ? el('span', { text: ' → ' + decodePath(o.to || o.path) }) : null,
      Object.prototype.hasOwnProperty.call(o, 'value') ? el('span', { class: 'dl-upd-v', text: ' ＝ ' + short(o.value) }) : null));
    return el('details', { class: 'dl-upd', 'data-error': r.error ? 'true' : null }, sum,
      el('div', { class: 'dl-upd-b' }, rows.length ? el('div', { class: 'dl-upd-rows' }, rows) : null, ops.length ? el('ol', { class: 'dl-upd-ops' }, ops) : null));
  }

  const CSS = `
:is(.mes_text,.TH-streaming) .dl-upd{margin:.6em 0;border:1px solid var(--SmartThemeBorderColor,#5557);border-left-width:3px;padding:0;font-size:.92em;line-height:1.55;background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#000) 35%,transparent)}
:is(.mes_text,.TH-streaming) .dl-upd>summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:.3em .9em;align-items:baseline;padding:.35em .7em;list-style:none}
:is(.mes_text,.TH-streaming) .dl-upd>summary::-webkit-details-marker{display:none}
:is(.mes_text,.TH-streaming) .dl-upd>summary::before{content:"▸";opacity:.7}
:is(.mes_text,.TH-streaming) .dl-upd[open]>summary::before{content:"▾"}
:is(.mes_text,.TH-streaming) .dl-upd-n{opacity:.75;font-size:.92em}
:is(.mes_text,.TH-streaming) .dl-upd[data-error] .dl-upd-n:first-of-type{color:var(--warning,#d98b3a);opacity:1}
:is(.mes_text,.TH-streaming) .dl-upd-b{padding:.2em .7em .6em;border-top:1px dashed var(--SmartThemeBorderColor,#5557)}
:is(.mes_text,.TH-streaming) .dl-upd-r{display:grid;grid-template-columns:6.5em minmax(0,1fr);gap:.6em;padding:.12em 0}
:is(.mes_text,.TH-streaming) .dl-upd-r[data-keep]{opacity:.55}
:is(.mes_text,.TH-streaming) .dl-upd-k{font-weight:600}
:is(.mes_text,.TH-streaming) .dl-upd-r[data-unknown] .dl-upd-k{text-decoration:underline dotted}
:is(.mes_text,.TH-streaming) .dl-upd-ops{margin:.4em 0 0;padding-left:1.6em;font-size:.92em}
:is(.mes_text,.TH-streaming) .dl-upd-ops code{font-size:.92em}
:is(.mes_text,.TH-streaming) .dl-upd-v{opacity:.8;word-break:break-all}
:is(.mes_text,.TH-streaming) .dl-review-b{white-space:pre-wrap;font-size:.92em;opacity:.85}
:is(.mes_text,.TH-streaming) .dl-upd[data-pending]{display:flex;flex-wrap:wrap;align-items:center;gap:.5em;padding:.35em .7em}
:is(.mes_text,.TH-streaming) .dl-upd[data-pending] small{flex-basis:100%;opacity:.6}
:is(.mes_text,.TH-streaming) .dl-upd-dot{width:.55em;height:.55em;border-radius:50%;background:currentColor;opacity:.6;animation:dl-upd-pulse 1.2s ease-in-out infinite}
@keyframes dl-upd-pulse{50%{opacity:.15}}
@media (prefers-reduced-motion:reduce){:is(.mes_text,.TH-streaming) .dl-upd-dot{animation:none}}
:is(.mes_text,.TH-streaming) .dl-snap-slot:empty{display:none}
:is(.mes_text,.TH-streaming) .dl-first-guard{display:none!important}
:is(.mes_text,.TH-streaming) .dl-verdict{margin:.55em 0;border:1px solid color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 48%,#5557);border-left:3px solid var(--SmartThemeQuoteColor,#d4af37);background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#000) 42%,transparent);font-size:.9em;line-height:1.55;border-radius:4px}
:is(.mes_text,.TH-streaming) .dl-verdict>summary{cursor:pointer;display:flex;flex-wrap:wrap;gap:.3em .75em;align-items:center;padding:.38em .75em;list-style:none}
:is(.mes_text,.TH-streaming) .dl-verdict>summary::-webkit-details-marker{display:none}
:is(.mes_text,.TH-streaming) .dl-verdict-tag{padding:1px 7px;border-radius:2px;font-weight:700;font-size:.88em;background:color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 22%,transparent);border:1px solid color-mix(in srgb,var(--SmartThemeQuoteColor,#d4af37) 55%,transparent)}
:is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"]{border-left-color:#d9534f}
:is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"] .dl-verdict-tag{background:rgba(217,83,79,.2);border-color:rgba(217,83,79,.6);color:#ffb3b0}
:is(.mes_text,.TH-streaming) .dl-verdict-b{padding:.35em .8em .65em;border-top:1px dashed var(--SmartThemeBorderColor,#5557);font-size:.92em;display:grid;gap:.25em}
/* 区外折叠条（变量更新 / 审查 / 2d10 交锋）跟随正文画卷三主题视觉和谐（ADR 0022）；关闭正文背景切原生模式时自动退回酒馆原生样式 */
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-upd{background:#F6F1E6;color:#28221B;border-color:rgba(184,151,98,.42);border-left-color:#B89352;border-radius:4px}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-upd-b{border-top-color:rgba(184,151,98,.35)}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-verdict{background:#F8F2E7;color:#28221B;border-color:rgba(184,151,98,.46);border-left-color:#C66E4B}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-verdict-tag{background:rgba(198,110,75,.12);border-color:rgba(198,110,75,.48);color:#9B4527}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"] .dl-verdict-tag{background:rgba(192,46,46,.12);border-color:rgba(192,46,46,.5);color:#A82424}
html:not([data-dlp-bg="native"])[data-dlp-root="ivory"] :is(.mes_text,.TH-streaming) .dl-verdict-b{border-top-color:rgba(184,151,98,.35)}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-upd{background:#FAF9F5;color:#181818;border-color:rgba(24,24,24,.18);border-left-color:#181818;border-radius:2px}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-upd-b{border-top-color:rgba(24,24,24,.16)}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-verdict{background:#FAF9F5;color:#181818;border-color:rgba(24,24,24,.22);border-left-color:#C02E2E;border-radius:2px}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-verdict-tag{background:rgba(192,46,46,.08);border-color:rgba(192,46,46,.42);color:#A31F1F}
html:not([data-dlp-bg="native"])[data-dlp-root="minimal"] :is(.mes_text,.TH-streaming) .dl-verdict-b{border-top-color:rgba(24,24,24,.16)}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-upd{background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#0e131f) 72%,rgba(255,255,255,.04));color:var(--SmartThemeBodyColor,#E4E9F5);border-color:rgba(128,176,255,.26);border-left-color:#72B6FF;border-radius:5px}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-upd-b{border-top-color:rgba(128,176,255,.2)}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict{background:color-mix(in srgb,var(--SmartThemeBlurTintColor,#101624) 74%,rgba(255,255,255,.04));color:var(--SmartThemeBodyColor,#E4E9F5);border-color:rgba(166,130,255,.32);border-left-color:#A682FF;border-radius:5px}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict-tag{background:rgba(114,182,255,.16);border-color:rgba(114,182,255,.48);color:#AEE0FF}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"]{border-left-color:#FF6E8A}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict[data-bad="1"] .dl-verdict-tag{background:rgba(255,110,138,.18);border-color:rgba(255,110,138,.55);color:#FFB3C1}
html:not([data-dlp-bg="native"])[data-dlp-root="prism"] :is(.mes_text,.TH-streaming) .dl-verdict-b{border-top-color:rgba(166,130,255,.22)}
#dl-ex{box-sizing:border-box;width:min(32rem,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 32px);margin:auto;padding:20px;overflow:auto;border:1px solid #6c6658;border-radius:2px;background:#191b1d;color:#e4dfd3;font:14px/1.65 system-ui,"Microsoft YaHei",sans-serif;text-align:left}
#dl-ex::backdrop{background:rgba(0,0,0,.65)}
#dl-ex form{display:grid;gap:10px;margin:0}
#dl-ex h2{margin:0;color:inherit;font-size:18px}
#dl-ex p{margin:0;color:#c1bbaf;overflow-wrap:anywhere}
#dl-ex label{color:inherit;font-weight:600}
#dl-ex input{box-sizing:border-box;width:100%;min-width:0;min-height:44px;margin:0;padding:8px;border:1px solid #6c6658;border-radius:2px;background:#111315;color:#eee9df;font:14px/1.5 ui-monospace,Consolas,monospace}
#dl-ex footer{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}
#dl-ex button{min-height:40px;padding:6px 14px;border:1px solid #6c6658;border-radius:2px;background:#24272a;color:#eee9df;font:inherit;cursor:pointer}
#dl-ex button[type="submit"]{background:#e4dfd3;color:#191b1d;border-color:#e4dfd3}`;

  // ───────── 正文本体与它要的资料 ─────────
  let Prose = null;
  function loadProse() {
    try { new W.Function(PROSE_CODE)(); Prose = W.DLProse || null; } catch (e) { console.error(`[${NAME}] Tải nội dung chính văn thất bại, chính văn hiển thị theo nguyên bản của SillyTavern`, e); Prose = null; }
  }
  // 幕签核对：先按“篇＋第几幕”找，篇对不上再按幕名找；都找不到返回 null，幕签照 AI 写的显示
  const ACTS = (() => {
    const byArc = new Map(), byTitle = new Map();
    for (const [part, arc, titles] of DL_ACTS) {
      byArc.set(arc, { part, titles });
      titles.forEach((t, i) => { if (!byTitle.has(t)) byTitle.set(t, [arc, i + 1]); });
    }
    return {
      resolve(q) {
        const arcName = String((q && q.arc) || '').replace(/\s+/gu, '');
        let hit = byArc.has(arcName) && q.no >= 1 && q.no <= byArc.get(arcName).titles.length ? [arcName, q.no] : null;
        if (!hit && q && q.title && byTitle.has(q.title)) hit = byTitle.get(q.title);
        if (!hit) return null;
        const a = byArc.get(hit[0]);
        return { known: true, part: a.part, arc: hit[0], no: hit[1], title: a.titles[hit[1] - 1], at: hit[1], of: a.titles.length };
      },
    };
  })();
  // 这一层的变量；AI 正在写的那层还没有，就往前找最近的一层
  const statCache = new Map();
  function statAt(id) {
    try {
      const v = getVariables({ type: 'message', message_id: id });
      const st = v && v.stat_data;
      return st && typeof st === 'object' && st.Nhân_vật_chính && st.Thời_không ? st : null;
    } catch (_) { return null; }
  }
  function statFor(id) {
    if (statCache.has(id)) return statCache.get(id);
    let found = null;
    for (let i = id, n = 0; i >= 0 && n < 8 && !found; i -= 1, n += 1) found = statAt(i);
    statCache.set(id, found);
    return found;
  }
  let chosenCache = null;
  function chosen() {
    if (chosenCache) return chosenCache;
    try { chosenCache = (JSON.parse(W.localStorage.getItem(STORE_KEY) || '{}').avatars) || {}; } catch (_) { chosenCache = {}; }
    return chosenCache;
  }
  const persona = () => { try { return (typeof getPersonaAvatarPath === 'function' && getPersonaAvatarPath('current')) || null; } catch (_) { return null; } };
  // 检测酒馆原生聊天区底色深浅（关闭正文背景切原生模式时自动适配高对比文字与人名色）
  function surface() {
    try {
      const m = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/u.exec(W.getComputedStyle(D.querySelector('#chat .mes_text') || D.getElementById('chat') || D.body).color || '');
      if (!m) return 'dark';
      return (0.2126 * Number(m[1]) + 0.7152 * Number(m[2]) + 0.0722 * Number(m[3])) / 255 > 0.5 ? 'dark' : 'light';
    } catch (_) { return 'dark'; }
  }
  // 正文外观（主题 / 背景 / 字号 / 头像大小 / 字体 / 动效）由 dl-prose:v1 统一管理（右上角 Aa 浮层与状态栏设置页实时同步）
  let version = 0; // 头像、扩展、排除设置变了就加一，已画过的正文区据此重画
  let statVersion = 0; // 变量更新了就加一，只重画最后几层
  function currentLook() {
    const p = Prose && typeof Prose.getPrefs === 'function'
      ? Prose.getPrefs()
      : { theme: 'ivory', fontSize: 15, font: 'serif', motion: 'full', nativeBg: false, avatarSize: 64, quote: 'single', heroAlign: 'left', sayStyle: 'editorial' };
    let motion = p.motion;
    if (motion === 'full') {
      try { if (W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches) motion = 'reduced'; } catch (_) { /* 无 matchMedia */ }
    }
    const nativeBg = !!p.nativeBg;
    const hostSurf = surface();
    const look = {
      theme: p.theme,
      fontSize: p.fontSize,
      font: p.font,
      motion,
      nativeBg,
      avatarSize: p.avatarSize || 64,
      quote: p.quote || 'single',
      heroAlign: p.heroAlign || 'left',
      sayStyle: p.sayStyle || 'editorial',
      hostSurface: hostSurf,
      surface: nativeBg ? hostSurf : (p.theme === 'prism' ? 'dark' : 'light'),
    };
    // 主题/背景/字号/头像大小/引号/对齐/字体/动效全靠 CSS 变量与属性即时生效，不进内容重绘键，避免调节时重建正文 DOM 或关掉 Aa 浮层
    look.key = String(version);
    return look;
  }
  // 技能卡动画：只有这次生成刚写出来的最新一层才播，而且只播一次；3 秒内的重画接着播
  const played = new Map();
  let generating = false, generatingAt = 0, generatedAt = -1e9, streamGuardUntil = 0;
  let mainGenArm = null;
  let activeMainGen = null;
  const isHostGenerating = () => {
    const bodyGen = !!(D.body && D.body.dataset && D.body.dataset.generating === 'true');
    if (generating && !bodyGen && Date.now() - generatingAt > 6000 && D.body && D.body.dataset) {
      generating = false;
      activeMainGen = null;
    }
    return generating || bodyGen;
  };
  const isStreamActive = () => isHostGenerating() || W.performance.now() < streamGuardUntil;
  const chatKey = () => { try { const c = ctx(); return String(c && c.getCurrentChatId ? c.getCurrentChatId() : ''); } catch (_) { return ''; } };
  function playAt(key, id) {
    const now = W.performance.now();
    if (played.has(key)) { const t = (now - played.get(key)) / 1000; return t < 3 ? t : null; }
    const live = (isHostGenerating() || now - generatedAt < 2500) && id === chat().length - 1;
    played.set(key, live ? now : -1e9);
    return live ? 0 : null;
  }

  // ───────── 排除渲染（脚本变量，只影响显示） ─────────
  function readExclusion() {
    try {
      const v = getVariables({ type: 'script' }) || {};
      return { start: typeof v[EX_START] === 'string' ? v[EX_START].trim() : '', end: typeof v[EX_END] === 'string' ? v[EX_END].trim() : '' };
    } catch (_) { return { start: '', end: '' }; }
  }
  let exclusion = { start: '', end: '' };
  let showReview = false;
  function readReview() {
    try { const v = (getVariables({ type: 'script' }) || {})[REVIEW_KEY]; return v === true || v === 'true'; } catch (_) { return false; }
  }
  function syncReview(textEl, raw) {
    const old = textEl.querySelector('.dl-review');
    const all = showReview ? [...raw.matchAll( new RegExp(REVIEW.source, 'gmu'))] : [];
    const body = all.map((m) => `【${m[1]}】\n${m[2].trim()}`).filter(Boolean).join('\n\n');
    if (!body) { if (old) old.remove(); return; }
    if (old && old.__dlSrc === body) return;
    const node = el('details', { class: 'dl-upd dl-review' },
      el('summary', null, el('b', { text: 'Ghi chép thẩm tra (Hạt nhân / Chiến đấu)' }), el('span', { class: 'dl-upd-n', text: 'Hiển thị gỡ lỗi (biến script "Hiển thị thẩm tra hạt nhân"); AI không nhìn thấy đoạn này' })),
      el('div', { class: 'dl-upd-b dl-review-b', text: body }));
    node.__dlSrc = body;
    if (old) { old.replaceWith(node); return; }
    const slot = textEl.querySelector(SLOT_CONTENT);
    if (slot && slot.parentNode) slot.parentNode.insertBefore(node, slot); else textEl.prepend(node);
  }

  // ───────── 真战斗 2d10 对抗骰与「天机战鼓 · 交锋骰点卡」（仅交战中或主动下达战斗战术时生效，无猜词与防口胡回滚） ─────────
  const ESCAPE_INTENT_RE = /(?:逃跑|撤退|突围|遁走|逃命|转身就跑|拉开距离逃)/u;

  function latestUserMessage() {
    const c = chat();
    for (let i = c.length - 1; i >= 0; i -= 1) {
      const m = c[i];
      if (!m || m.is_system) continue;
      if (m.is_user) return String(m.mes || '');
      break; // 最新一层已经是 AI（重生成场景：继续往前找紧邻的那条用户消息）
    }
    for (let i = c.length - 1; i >= 0; i -= 1) {
      const m = c[i];
      if (m && m.is_user && !m.is_system) return String(m.mes || '');
    }
    return '';
  }

  function prepareBattleVerdict(stat, userText, rand = Math.random) {
    if (!stat || !stat.Nhân_vật_chính || typeof rollBattleVerdict !== 'function') return null;
    const B = stat.Chiến_đấu || {};
    const hasOpps = Object.keys(B.Đối_thủ || {}).length > 0;
    const hasTactic = !!(B.Chiến_thuật && B.Chiến_thuật.Mệnh_lệnh);
    if (!B.Đang_giao_chiến && !hasTactic) return null;
    if (!hasOpps && !(B.Chiến_thuật && B.Chiến_thuật.Mục_tiêu && stat.Nhân_vật && stat.Nhân_vật[B.Chiến_thuật.Mục_tiêu])) return null;
    const txt = String(userText || '');
    const forceEscape = !hasTactic && ESCAPE_INTENT_RE.test(txt);
    return rollBattleVerdict(stat, { userText: txt, forceEscape, rand });
  }

  function syncBattleWidgets(mes, textEl, raw, id) {
    const oldCard = textEl.querySelector('.dl-verdict');
    const ownStat = statAt(id);
    const v = ownStat && ownStat.Chiến_đấu && ownStat.Chiến_đấu.Phán_quyết;
    if (!v || typeof v !== 'object') {
      if (oldCard) oldCard.remove();
      return;
    }
    const bad = /^(?:受挫挂彩|溃败重创|突围受创|破防偏斜)$/u.test(v.Mức || '');

    const diceTxt = v.Xúc_xắc_phe_ta && v.Xúc_xắc_phe_địch
      ? `2d10 [${v.Xúc_xắc_phe_ta.d1}+${v.Xúc_xắc_phe_ta.d2}] vs [${v.Xúc_xắc_phe_địch.d1}+${v.Xúc_xắc_phe_địch.d2}] (ròng ${v.Điểm_thắng_ròng >= 0 ? '+' + v.Điểm_thắng_ròng : v.Điểm_thắng_ròng}）`
      : v.Chế_độ;
    const sumText = `${v.Tên_phe_ta || 'Nhân_vật_chính'} ${typeof fmtPower === 'function' ? fmtPower(v.Chiến_lực_phe_ta) : v.Chiến_lực_phe_ta}${v.Chiến_lực_phe_địch ? ` vs ${v.Tên_phe_địch} ${typeof fmtPower === 'function' ? fmtPower(v.Chiến_lực_phe_địch) : v.Chiến_lực_phe_địch}（${v.Văn_bản_bội_suất}）` : ` vs ${v.Tên_phe_địch}`}`;
    const vKey = JSON.stringify([v.Hiệp, v.Mức, v.Điểm_thắng_ròng]);

    if (!oldCard || oldCard.__dlKey !== vKey) {
      const cardNode = el('details', { class: 'dl-verdict', 'data-bad': bad ? '1' : null },
        el('summary', null,
          el('b', { text: `⚔️ Hiệp ${v.Hiệp || 1} giao tranh` }),
          el('span', { class: 'dl-verdict-tag', text: v.Mức || '对峙' }),
          el('span', { class: 'dl-upd-n', text: `${sumText} ｜ ${diceTxt}` })),
        el('div', { class: 'dl-verdict-b' },
          el('div', { text: `Chiến thuật:${v.Chiến_thuật || 'giao phong thông thường'} ｜ Chế độ:${v.Chế_độ}` }),
          (v.Chi_tiết_hiệu_chỉnh && v.Chi_tiết_hiệu_chỉnh.length) ? el('div', { text: `Chi tiết hiệu chỉnh:${v.Chi_tiết_hiệu_chỉnh.join('；')}` }) : null,
          el('div', { text: `Tổn thương tham khảo: Phe địch khoảng ${v.Phe_địch_trừ_máu ? v.Phe_địch_trừ_máu.join('%～') + '%' : '—'} ｜ Phe ta khoảng ${v.Phe_ta_trừ_máu ? v.Phe_ta_trừ_máu.join('%～') + '%' : '—'}` })));
      cardNode.__dlKey = vKey;
      if (oldCard) oldCard.replaceWith(cardNode);
      else {
        const anchor = textEl.querySelector(SLOT_CONTENT) || textEl.firstChild;
        if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(cardNode, anchor);
        else textEl.prepend(cardNode);
      }
    }
  }

  // ───────── 与酒馆正则及外部前端协同 ─────────
  let inInnerFormat = false;
  let keepsCache;
  let selfEmitDepth = 0;
  const pendingNotify = new Map();

  // 酒馆正则按 全局 → 预设 → 角色卡 顺序跑（engine.js）。若预设正则先把 <content> 或 <UpdateVariable> 拆了，
  // 卡里的“斗罗正文区”正则就造不出占位，退回整层重画时会把同层别的前端清掉。
  // 这里在所有正则之前（MessageFormatter.BEFORE_REGEX）先把 <content> 和 <UpdateVariable> 换成空占位。
  function beforeRegex(mes, info) {
    if (inInnerFormat || typeof mes !== 'string' || !mes) return mes;
    if (info && (info.isSystem || info.isUser || info.isReasoning)) return mes;
    if (info && Number(info.messageId) === 0 && mes.includes('<opening_create>')) return mes;
    const s = typeof unwrapProtocolFences === 'function' && /(`{3,}|~{3,})/u.test(mes) ? unwrapProtocolFences(mes) : mes;
    const hasContent = HAS_CONTENT.test(s);
    const hasUpd = HAS_UPD_OPEN.test(s);
    if (!hasContent && !hasUpd) return mes;
    let out = s;
    if (hasContent) {
      out = out.replace(REVIEW_ALL, '').replace(CONTENT_ALL, '<div data-dl-content="1"></div>');
    }
    if (hasUpd) out = out.replace(UPD_ALL, '<div data-dl-upd="1"></div>');
    return out;
  }
  function ensureFormatHook() {
    const c = ctx(), mf = c && c.messageFormatter;
    if (!mf || typeof mf.addHook !== 'function' || W[FMT_HOOK]) return;
    const stage = (mf.stage && mf.stage.BEFORE_REGEX) || 'beforeRegex';
    const order = mf.order && typeof mf.order.EARLIEST === 'number' ? mf.order.EARLIEST : 0;
    try {
      mf.addHook((mes, info) => {
        const cur = W[GLOBAL];
        return cur && typeof cur._beforeRegex === 'function' ? cur._beforeRegex(mes, info) : mes;
      }, { stage, order });
      W[FMT_HOOK] = true;
    } catch (_) { /* 旧版酒馆无此接口时仍靠角色显示正则 */ }
  }
  function activeDisplayRegexes() {
    if (typeof getTavernRegexes !== 'function') return [];
    const all = [];
    let ok = false;
    for (const opt of [{ type: 'global' }, { type: 'preset', name: 'in_use' }, { type: 'character', name: 'current' }]) {
      try {
        const res = getTavernRegexes(opt);
        if (Array.isArray(res)) { ok = true; all.push(...res); }
      } catch (_) { /* 旧版酒馆助手退回 scope 写法 */ }
    }
    if (!ok) {
      try { const res = getTavernRegexes({ scope: 'all', enable_state: 'enabled' }); if (Array.isArray(res)) all.push(...res); } catch (_) { return []; }
    }
    return all.filter((r) => r && r.enabled !== false && !OWN_REGEX.test(String(r.script_name || '')) && !/^斗罗核心审查/u.test(String(r.script_name || ''))
      && (!r.destination || r.destination.display !== false) && (!r.source || r.source.ai_output !== false));
  }
  function currentKeeps() {
    if (keepsCache !== undefined) return keepsCache;
    const list = activeDisplayRegexes();
    if (!list.length) { keepsCache = null; return null; }
    let think = false, interleave = false, type = false;
    for (const r of list) {
      const f = String(r.find_regex || '');
      if (!think && /think/iu.test(f)) think = true;
      if (!interleave && /interleaving/iu.test(f)) interleave = true;
      if (!type && /<\\?\/?type\b/iu.test(f)) type = true;
    }
    keepsCache = think || interleave || type ? { think, interleave, type } : null;
    return keepsCache;
  }
  function hasUnrenderedFrontend(root) {
    if (!root) return false;
    for (const pre of root.querySelectorAll('pre')) {
      if (!pre.closest('.TH-render') && IS_FRONTEND.test(pre.textContent || '')) return true;
    }
    return false;
  }
  // 流式期间实时同步酒馆助手 .TH-streaming 镜像容器：避免开启「流式渲染前端界面」的玩家在生成过程中看到未水合空占位闪烁
  function syncStreamingMirror(mes, textEl, now) {
    if (!mes || !textEl || !Prose) return;
    const streamEl = mes.querySelector('.TH-streaming');
    if (!streamEl) return;
    const srcSlots = [...textEl.querySelectorAll(SLOT_CONTENT)];
    const dstSlots = [...streamEl.querySelectorAll(SLOT_CONTENT)];
    dstSlots.forEach((mSlot, i) => {
      const sSlot = srcSlots[i];
      if (!sSlot) return;
      if (sSlot.dataset.dlpKey && mSlot.dataset.dlpKey !== sSlot.dataset.dlpKey) mSlot.dataset.dlpKey = sSlot.dataset.dlpKey;
      const sFlow = sSlot.querySelector(':scope > .dlp-flow');
      if (sFlow) {
        let mFlow = mSlot.querySelector(':scope > .dlp-flow');
        if (!mFlow) {
          mFlow = D.createElement('div');
          mFlow.className = 'dlp-flow';
          mSlot.append(mFlow);
        }
        const clones = [...sFlow.childNodes].map((n) => n.cloneNode(true));
        patchFlow(mFlow, clones, true);
      }
      Prose.look(mSlot, sSlot.dataset.dlpFb ? Object.assign({}, now, { fbTheme: sSlot.dataset.dlpFb }) : now);
    });
    const srcUpds = [...textEl.querySelectorAll(SLOT_UPD)];
    const dstUpds = [...streamEl.querySelectorAll(SLOT_UPD)];
    dstUpds.forEach((mUpd, i) => {
      const sUpd = srcUpds[i];
      if (!sUpd || mUpd.__dlSrc === sUpd.__dlSrc) return;
      mUpd.replaceChildren(...[...sUpd.childNodes].map((n) => n.cloneNode(true)));
      mUpd.__dlSrc = sUpd.__dlSrc;
    });
  }
  // 正文区异步填入后，若里面有预设正则变出来的 HTML 代码块（或酒馆助手开了流式镜像 .TH-streaming），
  // 通知酒馆助手重新扫描这一层把前端 iframe 挂起来（MVU 不监听这两个渲染事件，不会重复跑变量更新）
  function notifyFrontend(mes, textEl, id, notifyKey) {
    if (generating || !mes || !Number.isInteger(id) || id < 0) return;
    if (mes.__dlNotifiedSrc === notifyKey) return;
    const unrendered = hasUnrenderedFrontend(textEl);
    const needStreamSlot = !!mes.querySelector('.TH-streaming [data-dl-content]:not([data-dlp-theme])');
    if (!unrendered && !needStreamSlot) return;
    if (pendingNotify.has(id)) return;
    const E = typeof tavern_events === 'object' && tavern_events ? tavern_events : {};
    const tid = W.setTimeout(async () => {
      pendingNotify.delete(id);
      if (!W[GLOBAL] || !mes.isConnected) return;
      const needPre = hasUnrenderedFrontend(textEl);
      const needStream = !!mes.querySelector('.TH-streaming [data-dl-content]:not([data-dlp-theme])');
      mes.__dlNotifiedSrc = notifyKey;
      if (!needPre && !needStream) return;
      const c = ctx(), es = c && c.eventSource;
      if (!es || typeof es.emit !== 'function') return;
      selfEmitDepth += 1;
      try {
        if (needPre) await es.emit(E.MESSAGE_UPDATED || 'message_updated', id);
        if (needPre || needStream) await es.emit(E.CHARACTER_MESSAGE_RENDERED || 'character_message_rendered', id);
      } catch (_) { /* 外部监听报错不连累楼层 */ } finally {
        selfEmitDepth -= 1;
      }
    }, 0);
    pendingNotify.set(id, tid);
  }

  // ───────── 显示与流式防回顶（适配 TT 酒馆 block-content morphdom + bounded ChatSurface） ─────────
  const seen = new WeakMap(); // .mes_text → 上次处理时的原文与外观
  const streamCache = new WeakMap(); // .mes → Map<slotKey, { flow, orn, ctrl }>，防止 TT 酒馆 morphdom 每 token 清空重造节点
  let streamFloor = { textEl: null, maxH: 0, timer: 0 };
  function releaseStreamFloor(immediate) {
    if (streamFloor.timer) { W.clearTimeout(streamFloor.timer); streamFloor.timer = 0; }
    const clear = () => {
      if (streamFloor.textEl) {
        try { streamFloor.textEl.style.removeProperty('min-height'); delete streamFloor.textEl.dataset.dlStreamLock; } catch (_) { /* 已移走 */ }
      }
      streamFloor.textEl = null;
      streamFloor.maxH = 0;
      streamFloor.timer = 0;
    };
    if (immediate || !streamFloor.textEl) { clear(); return; }
    streamFloor.timer = W.setTimeout(clear, 260);
  }
  // 流式期间在 .mes_text 上维护单调不减的高度底线：TT 酒馆 block-content.js 的 morphdom 只清 .mes_text 子节点、不碰 .mes_text 自身样式，
  // 从而彻底避免每收到一个 token 时楼层瞬间塌成 0px 引发滚动条归零回顶或虚拟列表重测跳顶
  function pinStreamHeight(textEl) {
    if (!textEl || !textEl.isConnected) return;
    if (streamFloor.timer) { W.clearTimeout(streamFloor.timer); streamFloor.timer = 0; }
    if (streamFloor.textEl && streamFloor.textEl !== textEl) releaseStreamFloor(true);
    const h = Math.ceil(Math.max(textEl.offsetHeight || 0, (textEl.getBoundingClientRect && textEl.getBoundingClientRect().height) || 0));
    if (h <= 0) return;
    if (streamFloor.textEl !== textEl) { streamFloor.textEl = textEl; streamFloor.maxH = h; }
    else if (h > streamFloor.maxH) streamFloor.maxH = h;
    const px = streamFloor.maxH + 'px';
    if (textEl.style.minHeight !== px) textEl.style.minHeight = px;
    if (textEl.dataset.dlStreamLock !== '1') textEl.dataset.dlStreamLock = '1';
  }
  function nodeSig(n) {
    if (!n) return '';
    if (n.nodeType === 3) return '#t:' + n.nodeValue;
    if (n.nodeType === 1) return n.outerHTML;
    return '#o:' + n.nodeType;
  }
  function hasExtLive(n) {
    return !!(n && n.nodeType === 1 && ((n.matches && n.matches(EXT_LIVE_SEL)) || (n.querySelector && n.querySelector(EXT_LIVE_SEL))));
  }
  // st-chatu8（智绘姬）会把 .mes_text > div:first-of-type 误当思维链整段跳过；
  // 当首个直接 <div> 正好是斗罗正文画卷时，前置一个 0 字隐藏哨兵，保证正文 100% 对插图插件可见。
  function ensureFirstDivGuard(textEl) {
    if (!textEl) return;
    const firstDiv = textEl.querySelector(':scope > div');
    if (!firstDiv || firstDiv.classList.contains('dl-first-guard')) return;
    if (firstDiv.matches(SLOT_CONTENT + ', [data-dl-zone]') || firstDiv.querySelector(SLOT_CONTENT + ', [data-dl-zone]')) {
      const guard = textEl.querySelector(':scope > .dl-first-guard') || el('div', { class: 'dl-first-guard', hidden: true, 'aria-hidden': 'true' });
      textEl.prepend(guard);
    }
  }
  function resetStaleChatu8Markers(textEl) {
    if (!textEl || textEl.querySelector('.image-tag-button, .st-chatu8-image-button, .st-chatu8-image-container')) return;
    if (textEl.dataset) {
      if ('chatu8Processed' in textEl.dataset) delete textEl.dataset.chatu8Processed;
      if ('chatu8ContentLength' in textEl.dataset) delete textEl.dataset.chatu8ContentLength;
    }
    for (const attr of [...(textEl.attributes || [])]) {
      if (attr.name && attr.name.startsWith('data-tag-inserted-')) textEl.removeAttribute(attr.name);
    }
  }
  function syncSayPreservingBubble(a, b) {
    let changed = false;
    if (a.dataset.side !== b.dataset.side) { a.dataset.side = b.dataset.side; changed = true; }
    if (a.dataset.dlpTone !== b.dataset.dlpTone) { a.dataset.dlpTone = b.dataset.dlpTone; changed = true; }
    const fa = a.querySelector(':scope > .dlp-face'), fb = b.querySelector(':scope > .dlp-face');
    if (fa && fb && fa.outerHTML !== fb.outerHTML) { fa.replaceWith(fb); changed = true; }
    const na = a.querySelector(':scope > .dlp-col > .dlp-name'), nb = b.querySelector(':scope > .dlp-col > .dlp-name');
    if (na && nb && na.outerHTML !== nb.outerHTML) { na.replaceWith(nb); changed = true; }
    return changed;
  }
  // 增量补丁 .dlp-flow：已定型的前置段落、幕签、技能卡与带图头像行原位保留，绝不整块 replaceChildren 抹掉滚动锚点或重复解码头像；
  // preserveExt=true 时（同文仅 MVU 变量/头像刷新），保留含第三方活组件（如 st-chatu8 生图按钮/成图、.TH-render iframe）的节点不动；返回是否实际改动了 DOM。
  function patchFlow(flow, nextNodes, preserveExt) {
    const cur = [...flow.childNodes];
    if (preserveExt && flow.querySelector(EXT_LIVE_SEL)) {
      let changed = false;
      if (cur.length === nextNodes.length) {
        for (let i = 0; i < cur.length; i += 1) {
          const a = cur[i], b = nextNodes[i];
          if (a.nodeType === b.nodeType && nodeSig(a) === nodeSig(b)) continue;
          if (hasExtLive(a)) {
            if (a.nodeType === 1 && b.nodeType === 1 && a.classList.contains('dlp-say') && b.classList.contains('dlp-say')) {
              if (syncSayPreservingBubble(a, b)) changed = true;
            }
            continue;
          }
          a.replaceWith(b);
          changed = true;
        }
        return changed;
      }
      for (const cls of ['dlp-story', 'dlp-skill', 'dlp-qy', 'dlp-voice', 'dlp-say']) {
        const curList = cur.filter((n) => n.nodeType === 1 && n.classList.contains(cls));
        const nextList = nextNodes.filter((n) => n.nodeType === 1 && n.classList.contains(cls));
        if (curList.length !== nextList.length) continue;
        for (let i = 0; i < curList.length; i += 1) {
          const a = curList[i], b = nextList[i];
          if (nodeSig(a) === nodeSig(b)) continue;
          if (hasExtLive(a)) {
            if (cls === 'dlp-say' && syncSayPreservingBubble(a, b)) changed = true;
            continue;
          }
          a.replaceWith(b);
          changed = true;
        }
      }
      return changed;
    }
    let i = 0;
    const min = Math.min(cur.length, nextNodes.length);
    let sayPatched = false;
    while (i < min) {
      const a = cur[i], b = nextNodes[i];
      if (a.nodeType === b.nodeType && nodeSig(a) === nodeSig(b)) { i += 1; continue; }
      // 同一位角色正在流式吐字的对白行：原地更新 .dlp-bubble，仅在头像/表情/名牌真变化时才刷新 .dlp-face/.dlp-name，零闪烁且不滞后
      if (a.nodeType === 1 && b.nodeType === 1 && a.classList.contains('dlp-say') && b.classList.contains('dlp-say')
        && a.dataset.side === b.dataset.side && a.hasAttribute('data-cont') === b.hasAttribute('data-cont')) {
        const na = a.querySelector(':scope > .dlp-col > .dlp-name'), nb = b.querySelector(':scope > .dlp-col > .dlp-name');
        const ba = a.querySelector(':scope > .dlp-col > .dlp-bubble'), bb = b.querySelector(':scope > .dlp-col > .dlp-bubble');
        if (ba && bb && ((na && nb && na.textContent === nb.textContent) || (!na && !nb))) {
          if (syncSayPreservingBubble(a, b)) sayPatched = true;
          if (ba.outerHTML !== bb.outerHTML) { ba.replaceWith(bb); sayPatched = true; }
          i += 1;
          continue;
        }
      }
      break;
    }
    if (i === cur.length && i === nextNodes.length) return sayPatched;
    while (flow.childNodes.length > i) flow.lastChild.remove();
    if (i < nextNodes.length) flow.append(...nextNodes.slice(i));
    return true;
  }
  function slotBucket(mes) {
    let m = streamCache.get(mes);
    if (!m) { m = new Map(); streamCache.set(mes, m); }
    return m;
  }
  function formatted(text, msg, id) {
    const t = String(text || '').replace(PLACEHOLDER, '');
    if (!t.trim()) return '';
    const c = ctx();
    inInnerFormat = true;
    try {
      try { if (c && typeof c.messageFormatting === 'function') return c.messageFormatting(t, msg.name, !!msg.is_system, !!msg.is_user, id); } catch (_) { /* 退回酒馆助手的格式化 */ }
      try { if (typeof formatAsDisplayedMessage === 'function') return formatAsDisplayedMessage(t, { message_id: id }); } catch (_) { /* 退回纯文本 */ }
      const p = D.createElement('p'); p.textContent = t; return p.outerHTML;
    } finally {
      inInnerFormat = false;
    }
  }
  let snapEmitTimer = 0;
  function notifySnapSlots() {
    if (snapEmitTimer) return;
    snapEmitTimer = W.setTimeout(() => {
      snapEmitTimer = 0;
      try { if (W[GLOBAL] && W.dispatchEvent && W.CustomEvent) W.dispatchEvent(new W.CustomEvent('dl-snap-slots-ready')); } catch (_) { /* ignore */ }
    }, 30);
  }
  function ensureSlot(textEl, id) {
    if (textEl.querySelector(':scope > [data-dl-snap]')) return;
    textEl.append(el('div', { class: 'dl-snap-slot', 'data-dl-snap': String(id) }));
    notifySnapSlots();
  }
  // 一段正文 → 节点。有正文本体就交给它（幕签、对白、转场、技能签、人名上色），出错或为空时安全降级回酒馆排版/纯文本，绝不白屏
  function proseNodes(text, msg, id, partNo, look, streaming) {
    const clean = String(text || '').replace(PLACEHOLDER, '');
    if (!clean.trim()) return [];
    if (Prose) {
      try {
        const base = `${chatKey()}:${id}:${msg.swipe_id || 0}:${partNo}`;
        const built = Prose.build(clean, {
          format: (src) => formatted(src, msg, id), stat: statFor(id), acts: ACTS, avatars: W.DLAvatars || null, chosen: chosen(), persona: persona(),
          floor: base, playAt: (key) => playAt(key, id), streaming: !!streaming,
        });
        if (Array.isArray(built) && (built.length || streaming)) return built;
      } catch (e) { console.error(`[${NAME}] Tầng ${id} chưa kết xuất được chính văn, hiển thị theo nguyên bản của SillyTavern`, e); }
    }
    const box = D.createElement('div');
    box.innerHTML = formatted(clean, msg, id);
    if (box.childNodes.length) return [...box.childNodes];
    const fallbackP = D.createElement('p');
    fallbackP.textContent = clean;
    return [fallbackP];
  }
  // 正文区模式：只填占位（含无 <content> 仅有 [data-dl-upd] 槽位的楼层）。占位不在（显示正则没开）返回 false，交给严格切片回退模式
  let warnedNoSlot = false;
  function fillSlots(mes, textEl, raw, msg, id, look) {
    const srcRaw = typeof unwrapProtocolFences === 'function' && /(`{3,}|~{3,})/u.test(raw) ? unwrapProtocolFences(raw) : raw;
    const hasStrictContent = HAS_CONTENT.test(srcRaw);
    let slots = [...textEl.querySelectorAll(SLOT_CONTENT)];
    let updSlots = [...textEl.querySelectorAll(SLOT_UPD)];
    if (hasStrictContent && !slots.length && W[FMT_HOOK] && textEl.__dlReformatted !== raw) {
      const c = ctx();
      if (c && typeof c.messageFormatting === 'function') {
        try {
          textEl.__dlReformatted = raw;
          textEl.innerHTML = c.messageFormatting(raw, msg.name, !!msg.is_system, !!msg.is_user, id);
          mes.__dlNotifiedSrc = '';
          slots = [...textEl.querySelectorAll(SLOT_CONTENT)];
          updSlots = [...textEl.querySelectorAll(SLOT_UPD)];
        } catch (_) { /* 退回原逻辑 */ }
      }
    }
    if (!slots.length && !updSlots.length) {
      if (hasStrictContent && !warnedNoSlot) {
        warnedNoSlot = true;
        const text = `Phản hồi có chứa <content>, nhưng regex hiển thị "Khu chính văn Đấu La" trong thẻ chưa có hiệu lực (Regex của nhân vật chưa được cho phép, hoặc đã bị tắt). Tầng này tạm thời chỉ phân tách khu <content> để hiển thị, các frontend khác cùng tầng có thể bị vẽ lại; vui lòng cho phép regex của nhân vật này trong cài đặt regex.`;
        console.warn(`[${NAME}]`, text);
        try { if (W.toastr && W.toastr.warning) W.toastr.warning(text, NAME, { timeOut: 12000 }); } catch (_) { /* 没有 toastr */ }
      }
      return false;
    }
    if (hasStrictContent && !slots.length) return false;
    const now = look || currentLook();
    const keeps = currentKeeps();
    const keepsKey = keeps ? `${+!!keeps.think}${+!!keeps.interleave}${+!!keeps.type}` : '';
    let inners = [...srcRaw.matchAll(CONTENT_ALL)].map((m) => ({ body: m[1], closed: !!m[2] }));
    // 若正则生成了占位槽但原文 <content> 带有轻微行首缩进导致严格正则未匹配，则安全退回宽松提取绝不白屏
    if (slots.length > inners.length) {
      const loose = [...srcRaw.matchAll(CONTENT_LOOSE)].map((m) => ({ body: m[1], closed: !!m[2] }));
      if (loose.length > inners.length) inners = loose;
    }
    const live = id >= chat().length - 2 ? statVersion : 0;
    const isLast = id === chat().length - 1;
    const genNow = isHostGenerating();
    const bucket = isLast ? slotBucket(mes) : null;
    const srcParts = [];
    let textRebuilt = false;
    let domChanged = false;
    slots.forEach((slot, i) => {
      const seg = inners[i] || { body: '', closed: true };
      let inner = cleanPresetTags(excludeFloorText(seg.body, exclusion), keeps);
      if (!inner.trim() && seg.body && seg.body.trim()) {
        // 清理标签后若意外清空但原段非空（仅在未主动排除或异常嵌套时），降级保留纯文本绝不白屏
        const stripped = seg.body.replace(/<\/?content\b[^>]*>/giu, '').trim();
        if (stripped && !(exclusion && exclusion.end)) inner = stripped;
      }
      const isStreaming = genNow && isLast && !seg.closed;
      const textKey = [inner, msg.swipe_id || 0, keepsKey, isStreaming ? 1 : 0].join('\u0000');
      const src = [textKey, now.key, live].join('\u0000');
      srcParts.push(src);
      const sKey = `${id}:${i}`;
      if (slot.dataset.dlpKey !== sKey) slot.dataset.dlpKey = sKey;
      const cached = bucket && bucket.get(sKey);
      let flow = slot.querySelector(':scope > .dlp-flow');
      const restored = !flow && cached && cached.flow;
      if (restored) {
        // TT 酒馆 morphdom 把 slot 清空后，立即把缓存的 orn / flow / ctrl 整组挂回，零重建闪烁
        if (cached.orn && !slot.querySelector(':scope > .dlp-orn')) slot.append(cached.orn);
        flow = cached.flow;
        slot.append(flow);
        if (cached.ctrl && !slot.querySelector(':scope > .dlp-ctrl')) slot.append(cached.ctrl);
        domChanged = true;
      }
      if (slot.__dlSrc !== src || !flow) {
        const sameText = slot.__dlTextKey === textKey && !!flow && flow.childNodes.length > 0;
        if (!flow) {
          flow = D.createElement('div');
          flow.className = 'dlp-flow';
          slot.append(flow);
          domChanged = true;
        }
        const nextNodes = proseNodes(inner, msg, id, i, now, isStreaming);
        if (sameText && flow.querySelector(EXT_LIVE_SEL)) {
          if (patchFlow(flow, nextNodes, true)) domChanged = true;
        } else if (isLast && (genNow || restored || flow.childNodes.length)) {
          if (patchFlow(flow, nextNodes, false)) domChanged = true;
        } else {
          flow.replaceChildren(...nextNodes);
          domChanged = true;
        }
        if (!sameText) textRebuilt = true;
        slot.__dlTextKey = textKey;
        slot.__dlSrc = src;
      }
      if (Prose) {
        const fbTheme = typeof Prose.fallbackBubbleTheme === 'function' ? Prose.fallbackBubbleTheme(statFor(id)) : 'shouzha';
        Prose.look(slot, Object.assign({}, now, { fbTheme }));
      }
      if (bucket) {
        bucket.set(sKey, {
          flow,
          orn: slot.querySelector(':scope > .dlp-orn'),
          ctrl: slot.querySelector(':scope > .dlp-ctrl'),
        });
      }
    });
    const blocks = [...srcRaw.matchAll(UPD_ALL)].map((m) => ({ block: m[1], closed: !!m[2] }));
    updSlots.forEach((slot, i) => {
      const part = blocks[i];
      const src = part ? `${part.closed}\u0000${part.block}` : '';
      srcParts.push(src);
      if (slot.__dlSrc === src) return;
      if (slots.length) {
        // 含正文区的楼层：保留 [data-dl-upd] 外壳并将卡片画入其内（满足 [data-dl-upd] .dl-upd 契约）
        slot.replaceChildren(...(part ? [card(part)] : []));
        slot.__dlSrc = src;
      } else if (part) {
        // 无正文区仅有更新块占位的楼层：就地替换占位为带 data-dl-upd 的直接子卡片（满足 .mes_text > .dl-upd 且不碰同层第三方节点）
        const nextCard = card(part);
        nextCard.setAttribute('data-dl-upd', '1');
        nextCard.__dlSrc = src;
        slot.replaceWith(nextCard);
      } else {
        const emptySlot = el('div', { 'data-dl-upd': '1' });
        emptySlot.__dlSrc = '';
        slot.replaceWith(emptySlot);
      }
      domChanged = true;
    });
    if (domChanged) mes.__dlNotifiedSrc = '';
    if (textEl.dataset.dlpTheme && Prose) Prose.look(textEl, null); // 只让正文区带画卷外观，绝不污染整层
    if (slots.length) ensureFirstDivGuard(textEl);
    if (textRebuilt) resetStaleChatu8Markers(textEl);
    syncReview(textEl, raw);
    syncBattleWidgets(mes, textEl, raw, id);
    if (!genNow || !isLast) ensureSlot(textEl, id);
    if (slots.length && isLast && genNow) pinStreamHeight(textEl);
    else if (streamFloor.textEl === textEl && (!slots.length || !isStreamActive())) releaseStreamFloor(true);
    if (slots.length || updSlots.length) syncStreamingMirror(mes, textEl, now);
    const notifyKey = domChanged || !mes.__dlNotifiedSrc ? srcParts.join('\u0001') : mes.__dlNotifiedSrc;
    notifyFrontend(mes, textEl, id, notifyKey);
    return true;
  }
  function plainNodes(text, msg, id) {
    const clean = String(text || '').replace(PLACEHOLDER, '');
    if (!clean.trim()) return [];
    const box = D.createElement('div');
    box.innerHTML = formatted(clean, msg, id);
    return [...box.childNodes];
  }
  function process(mes, look) {
    if (!mes || !mes.isConnected) return;
    const id = Number(mes.getAttribute('mesid'));
    if (!Number.isInteger(id) || mes.getAttribute('is_user') === 'true' || mes.getAttribute('is_system') === 'true') return;
    const textEl = mes.querySelector('.mes_text');
    if (!textEl || textEl.querySelector('textarea')) return; // 正在编辑
    const msg = chat()[id];
    if (!msg || msg.is_user || msg.is_system) return;
    // 有翻译等显示用文本时按显示文本来
    const raw = String(msg.extra && typeof msg.extra.display_text === 'string' ? msg.extra.display_text : msg.mes == null ? '' : msg.mes);
    if (id === 0 && raw.includes('<opening_create>')) return; // 开局封面归斗罗开局脚本画
    const unwrappedRaw = typeof unwrapProtocolFences === 'function' && /(`{3,}|~{3,})/u.test(raw) ? unwrapProtocolFences(raw) : raw;
    if ((HAS_CONTENT.test(unwrappedRaw) || textEl.querySelector(SLOT_CONTENT) || textEl.querySelector(SLOT_UPD)) && fillSlots(mes, textEl, raw, msg, id, look)) return;
    const keeps = currentKeeps();
    const keepsKey = keeps ? `${+!!keeps.think}${+!!keeps.interleave}${+!!keeps.type}` : '';
    const shown = cleanPresetTags(excludeFloorText(raw, exclusion), keeps);
    const zoned = HAS_CONTENT.test(shown); // ADR 0022：严格只渲染行首独行 <content>，不再对无 <content> 的整层触发正文美化
    if (zoned || shown !== raw || HAS_UPD_OPEN.test(shown) || HAS_PLACEHOLDER.test(shown) || seen.has(textEl)) {
      const now = look || currentLook();
      const isLast = id === chat().length - 1;
      const genNow = isHostGenerating();
      const zoneTextKey = [shown, msg.swipe_id || 0, keepsKey, zoned && genNow && isLast ? 1 : 0].join('\u0000');
      const src = [zoneTextKey, zoned ? now.key : '', zoned && id >= chat().length - 2 ? statVersion : 0].join('\u0000');
      if (seen.get(textEl) !== src || ((!genNow || !isLast) && !textEl.querySelector(':scope > [data-dl-snap]'))) {
        const sameZoneText = zoned && textEl.__dlZoneTextKey === zoneTextKey;
        const liveZones = sameZoneText ? [...textEl.querySelectorAll('[data-dl-zone]')] : [];
        if (sameZoneText && liveZones.length && liveZones.some((z) => hasExtLive(z))) {
          let zi = 0;
          splitBlocks(shown).forEach((part, i) => {
            if (part.block != null) return;
            let k = 0;
            for (const m of part.text.matchAll(CONTENT_ALL)) {
              const box = liveZones[zi++];
              const flow = box && box.querySelector(':scope > .dlp-flow');
              if (box && flow) {
                const isStreaming = genNow && isLast && !m[2];
                const nextNodes = proseNodes(m[1], msg, id, `${i}.${k}`, now, isStreaming);
                patchFlow(flow, nextNodes, true);
                if (Prose) Prose.look(box, Object.assign({}, now, { fbTheme: typeof Prose.fallbackBubbleTheme === 'function' ? Prose.fallbackBubbleTheme(statFor(id)) : 'shouzha' }));
              }
              k += 1;
            }
          });
          seen.set(textEl, src);
          mes.__dlNotifiedSrc = '';
        } else {
          const bucket = zoned && isLast ? slotBucket(mes) : null;
          const nodes = [];
          splitBlocks(shown).forEach((part, i) => {
            if (part.block != null) nodes.push(card(part));
            else if (!zoned) nodes.push(...plainNodes(part.text, msg, id));
            else {
              let pos = 0, k = 0;
              for (const m of part.text.matchAll(CONTENT_ALL)) {
                nodes.push(...plainNodes(part.text.slice(pos, m.index), msg, id));
                const isStreaming = genNow && isLast && !m[2];
                const zKey = `${id}:z${i}.${k}`;
                const cached = bucket && bucket.get(zKey);
                let flow, box;
                const nextNodes = proseNodes(m[1], msg, id, `${i}.${k}`, now, isStreaming);
                if (cached && cached.box && cached.flow) {
                  box = cached.box;
                  flow = cached.flow;
                  patchFlow(flow, nextNodes, false);
                } else {
                  flow = el('div', { class: 'dlp-flow' }, ...nextNodes);
                  box = el('div', { 'data-dl-zone': '', 'data-dlp-key': zKey }, flow);
                }
                k += 1;
                if (Prose) Prose.look(box, Object.assign({}, now, { fbTheme: typeof Prose.fallbackBubbleTheme === 'function' ? Prose.fallbackBubbleTheme(statFor(id)) : 'shouzha' }));
                if (bucket) bucket.set(zKey, { box, flow });
                nodes.push(box);
                pos = m.index + m[0].length;
              }
              nodes.push(...plainNodes(part.text.slice(pos), msg, id));
            }
          });
          textEl.replaceChildren(...nodes);
          textEl.__dlZoneTextKey = zoneTextKey;
          if (!sameZoneText) resetStaleChatu8Markers(textEl);
          seen.set(textEl, src);
          mes.__dlNotifiedSrc = '';
        }
      } else if (zoned && Prose) {
        const fbTheme = typeof Prose.fallbackBubbleTheme === 'function' ? Prose.fallbackBubbleTheme(statFor(id)) : 'shouzha';
        textEl.querySelectorAll('[data-dl-zone]').forEach((box) => Prose.look(box, Object.assign({}, now, { fbTheme })));
      }
      if (textEl.dataset.dlpTheme && Prose) Prose.look(textEl, null);
      if (zoned) ensureFirstDivGuard(textEl);
      syncReview(textEl, raw);
      syncBattleWidgets(mes, textEl, raw, id);
      if (!genNow || !isLast) ensureSlot(textEl, id);
      if (zoned && isLast && genNow) pinStreamHeight(textEl);
      else if (streamFloor.textEl === textEl && (!zoned || !isStreamActive())) releaseStreamFloor(true);
      notifyFrontend(mes, textEl, id, src);
      return;
    } else if (textEl.dataset.dlpTheme && Prose) Prose.look(textEl, null);
    if (streamFloor.textEl === textEl && !isStreamActive()) releaseStreamFloor(true);
    syncReview(textEl, raw);
    syncBattleWidgets(mes, textEl, raw, id);
    ensureSlot(textEl, id);
  }
  function rescan() {
    keepsCache = undefined;
    showReview = readReview();
    const look = currentLook();
    for (const mes of D.querySelectorAll('#chat .mes')) {
      try { process(mes, look); } catch (e) { console.error(`[${NAME}] Xử lý tầng bị lỗi, đã tách riêng tầng đó`, e); }
    }
  }

  // ───────── 气运死劫的结局锁 ─────────
  const luckEnding = (st) => {
    const q = st && st.Nhân_vật_chính && st.Nhân_vật_chính.Khí_vận;
    return q && q.Kết_cục && typeof q.Kết_cục === 'object' && q.Kết_cục.Đã_kết_thúc === true ? q.Kết_cục : null;
  };
  function latestStat() {
    for (let i = chat().length - 1; i >= 0; i -= 1) { const st = statAt(i); if (st) return st; }
    return null;
  }
  const luckLock = createEndingLock(W, 'Khí_vận', NAME);
  function relock() { try { luckLock.set(luckEnding(latestStat())); } catch (e) { console.warn(`[${NAME}] Khoá kết cục chưa được cập nhật`, e); } }

  // ───────── 发给 AI 前裁剪 ─────────
  function keepCount() {
    try {
      const v = getVariables({ type: 'script' })[KEEP_KEY];
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_KEEP;
    } catch (_) { return DEFAULT_KEEP; }
  }
  const textOf = (m) => (typeof m.content === 'string' ? m.content : Array.isArray(m.content) ? m.content.filter((p) => p && p.type === 'text').map((p) => p.text).join('\n') : '');
  function mapText(m, fn) {
    if (typeof m.content === 'string') m.content = fn(m.content);
    else if (Array.isArray(m.content)) m.content.forEach((p) => { if (p && p.type === 'text' && typeof p.text === 'string') p.text = fn(p.text); });
  }
  // 聊天记录里“最近 N 层以外”的更新块原文（按原文精确删除，避免碰到格式说明里的示例块）
  function oldBlocks(n) {
    const floors = [], unclosed = [];
    const c = chat();
    for (let i = c.length - 1; i >= 0; i -= 1) {
      const m = c[i];
      if (!m || m.is_user || m.is_system) continue;
      const text = String(m.mes || '');
      const found = text.match(BLOCKS);
      if (found) floors.push(found);
      const cuts = text.match(UNCLOSED);
      if (cuts) unclosed.push(...cuts);
    }
    return floors.slice(n).flat().concat(unclosed);
  }
  const dropExact = (text, blocks, blockSet) => {
    if (!blocks || !blocks.length || typeof text !== 'string' || !HAS_UPD_OPEN.test(text)) return text;
    const set = blockSet || new Set(blocks);
    let out = text.replace(BLOCKS, (m) => (set.has(m) ? '' : m));
    if (HAS_UPD_OPEN.test(out)) out = out.replace(UNCLOSED, (m) => (set.has(m) ? '' : m));
    return out;
  };
  function trimChat(list, n) {
    let removed = 0;
    const withBlock = [];
    // 只数有完整更新块的助手楼层；写到一半的块不占“保留层数”，且绝不跨角色/跨位置误删新楼或系统/用户示例块
    list.forEach((m, i) => { if (m && m.role === 'assistant' && HAS_BLOCK.test(textOf(m))) withBlock.push(i); });
    const keep = new Set(withBlock.slice(Math.max(0, withBlock.length - n)));
    for (const i of withBlock) {
      if (keep.has(i)) continue;
      mapText(list[i], (t) => t.replace(BLOCKS, () => { removed += 1; return ''; }));
    }
    list.forEach((m) => {
      if (m && m.role === 'assistant') {
        mapText(m, (t) => t.replace(UNCLOSED, () => { removed += 1; return ''; }).replace(PLACEHOLDER, ''));
      }
    });
    return removed;
  }
  function trimText(prompt, n) {
    const old = oldBlocks(n);
    const oldSet = old.length ? new Set(old) : null;
    let removed = 0;
    let out = prompt;
    if (oldSet && typeof prompt === 'string' && HAS_UPD_OPEN.test(prompt)) {
      out = out.replace(BLOCKS, (m) => (oldSet.has(m) ? (removed += 1, '') : m));
      if (HAS_UPD_OPEN.test(out)) out = out.replace(UNCLOSED, (m) => (oldSet.has(m) ? (removed += 1, '') : m));
    }
    out = out.replace(PLACEHOLDER, '');
    return { out, removed };
  }

  // ───────── “排除渲染”设置框 ─────────
  let exDialog = null;
  function closeExclusion() { if (exDialog) { try { if (exDialog.open) exDialog.close(); } catch (_) { /* 已关 */ } exDialog.remove(); exDialog = null; } }
  function openExclusion(onSaved) {
    if (exDialog && exDialog.isConnected) { const first = exDialog.querySelector('input'); if (first) first.focus(); return; }
    const saved = readExclusion();
    const input = (id, value, hint) => el('input', { id, type: 'text', value, maxlength: '200', autocomplete: 'off', spellcheck: 'false', placeholder: hint });
    const start = input('dl-ex-start', saved.start, '<thinking>'), end = input('dl-ex-end', saved.end, '</thinking>');
    const status = el('p', { role: 'status', 'aria-live': 'polite' });
    const button = (text, type) => el('button', { type: type || 'button', text });
    const save = button('Lưu và áp dụng', 'submit'), clear = button('Xoá trống và vô hiệu hoá'), cancel = button('Huỷ');
    const form = el('form', null,
      el('h2', { id: 'dl-ex-title', text: 'Loại trừ render' }),
      el('p', { text: 'Điền hai nhãn để ẩn nội dung được chúng bao bọc và chính các nhãn đó. Khi chỉ điền nhãn kết thúc, sẽ ẩn toàn bộ văn bản của tầng này từ đầu đến nhãn kết thúc.' }),
      el('label', { for: 'dl-ex-start', text: 'Nhãn bắt đầu (có thể để trống)' }), start,
      el('label', { for: 'dl-ex-end', text: 'Nhãn kết thúc' }), end,
      el('p', { text: 'Chỉ ảnh hưởng hiển thị tầng, không đổi lịch sử trò chuyện, cũng không đổi nội dung gửi cho AI. Sau khi lưu sẽ có hiệu lực với cả tầng hiện có lẫn tầng sau này.' }),
      status, el('footer', null, clear, cancel, save));
    const dialog = el('dialog', { id: 'dl-ex', 'aria-labelledby': 'dl-ex-title' }, form);
    let busy = false;
    async function apply(disable) {
      if (busy) return;
      const next = disable ? { start: '', end: '' } : { start: start.value.trim(), end: end.value.trim() };
      if (next.start && !next.end) { status.textContent = 'Vui lòng điền nhãn kết thúc; khi chỉ loại trừ theo nhãn kết thúc, hãy để trống nhãn bắt đầu.'; end.focus(); return; }
      if (next.start && next.start === next.end) { status.textContent = 'Nhãn bắt đầu và nhãn kết thúc phải khác nhau.'; end.focus(); return; }
      busy = true;
      status.textContent = 'Đang lưu…';
      try {
        if (typeof insertOrAssignVariables !== 'function') throw new Error('Không tìm thấy cổng lưu biến script, vui lòng xác nhận Tavern Assistant đã bật');
        await insertOrAssignVariables({ [EX_START]: next.start, [EX_END]: next.end }, { type: 'script' });
        closeExclusion();
        onSaved();
      } catch (e) { status.textContent = 'Lưu thất bại: ' + ((e && e.message) || 'Vui lòng thử lại'); } finally { busy = false; }
    }
    form.addEventListener('submit', (e) => { e.preventDefault(); apply(false); });
    clear.addEventListener('click', () => apply(true));
    cancel.addEventListener('click', closeExclusion);
    dialog.addEventListener('close', closeExclusion);
    exDialog = dialog;
    D.body.append(dialog);
    try { dialog.showModal(); } catch (_) { dialog.setAttribute('open', ''); }
    start.focus();
  }
  // 开着的正则也在处理同样的东西时提醒一次：两边一起做会重复或互相打架
  function warnRegexes() {
    const list = activeDisplayRegexes();
    const hit = list.filter((r) => {
      const find = String(r.find_regex || '');
      if (!W[FMT_HOOK] && /UpdateVariable/iu.test(find)) return true;
      return /StatusPlaceHolder|<\\?\/?(?:story|scene|skill)\b/iu.test(find) || (/\\\{|\{\(/u.test(find) && /[「“]/u.test(find));
    }).map((r) => `「${r.script_name || 'Chưa đặt tên'}」`);
    if (!hit.length) return;
    const text = `Các regex đang bật này cũng đang xử lý khối cập nhật biến, thẻ màn, chuyển cảnh, thẻ kỹ năng hoặc đối thoại: ${hit.join('、')}. Những mục này hiện do “${NAME}” script hiển thị, cả hai bên cùng làm sẽ bị trùng lặp hoặc xung đột, khuyến nghị nên tắt chúng.`;
    console.warn(`[${NAME}]`, text);
    try { if (W.toastr && W.toastr.warning) W.toastr.warning(text, NAME, { timeOut: 15000 }); } catch (_) { /* 没有 toastr */ }
  }

  // ───────── 生命周期 ─────────
  function start() {
    try { if (W[GLOBAL] && typeof W[GLOBAL].destroy === 'function') W[GLOBAL].destroy(); } catch (_) { /* 旧实例已失效 */ }
    const style = D.createElement('style');
    style.id = 'dl-floor-style';
    style.textContent = CSS;
    const old = D.getElementById(style.id);
    if (old) old.remove();
    D.head.append(style);
    const proseStyle = D.createElement('style');
    proseStyle.id = 'dlp-style';
    proseStyle.textContent = PROSE_CSS;
    const oldProse = D.getElementById(proseStyle.id);
    if (oldProse) oldProse.remove();
    D.head.append(proseStyle);
    loadProse();
    exclusion = readExclusion();

    const stops = [];
    const on = (name, fn) => { if (!name) return; try { const r = eventOn(name, fn); if (r && typeof r.stop === 'function') stops.push(() => r.stop()); } catch (e) { console.warn(`[${NAME}] Lắng nghe ${name} thất bại`, e); } };
    let timer = 0;
    const later = () => { if (selfEmitDepth > 0) return; statCache.clear(); keepsCache = undefined; if (!timer) timer = W.setTimeout(() => { timer = 0; rescan(); relock(); }, 40); };
    // 头像、设置、主题变了：已画过的楼层都重画一遍
    const restyle = () => { version += 1; chosenCache = null; later(); };
    const clearBattleVerdict = () => { try { delete W.__DL_BATTLE_VERDICT__; } catch (_) { /* ignore */ } };
    const E = typeof tavern_events === 'object' && tavern_events ? tavern_events : {};
    ['CHARACTER_MESSAGE_RENDERED', 'MESSAGE_UPDATED', 'MESSAGE_EDITED', 'MESSAGE_SWIPED', 'MESSAGE_DELETED', 'MORE_MESSAGES_LOADED', 'CHAT_CHANGED', 'GENERATION_ENDED'].forEach((k) => {
      on(E[k], k === 'MESSAGE_SWIPED' ? () => { clearBattleVerdict(); later(); } : later);
    });
    // 两段握手识别真实主聊天生成：GENERATION_STARTED 仅武装 5s 短效令牌，通过斜杠命令进入 GENERATION_AFTER_COMMANDS 后才激活 generating 与 activeMainGen
    on(E.GENERATION_STARTED, (_type, _opt, dryRun) => {
      if (dryRun || _type === 'quiet') return;
      mainGenArm = { at: Date.now(), type: String(_type || 'normal') };
    });
    on(E.GENERATION_AFTER_COMMANDS || 'GENERATION_AFTER_COMMANDS', (_type, _opt, dryRun) => {
      const armed = mainGenArm && Date.now() - mainGenArm.at <= 5000;
      const genType = String(_type || (mainGenArm && mainGenArm.type) || 'normal');
      mainGenArm = null;
      if (dryRun || _type === 'quiet' || !armed) return;
      generating = true;
      generatingAt = Date.now();
      streamGuardUntil = W.performance.now() + 600;
      activeMainGen = { at: Date.now(), type: genType, injected: false, promptText: '' };
    });
    const ended = () => {
      mainGenArm = null;
      if (generating) { generating = false; generatedAt = W.performance.now(); }
      streamGuardUntil = W.performance.now() + 300;
      releaseStreamFloor(false);
      activeMainGen = null;
      later();
    };
    on(E.GENERATION_ENDED, ended);
    on(E.GENERATION_STOPPED, () => { clearBattleVerdict(); ended(); });
    on(E.CHAT_CHANGED, () => {
      clearBattleVerdict();
      mainGenArm = null;
      generating = false; generatingAt = 0; generatedAt = -1e9; streamGuardUntil = 0; activeMainGen = null; played.clear();
      releaseStreamFloor(true);
      resetScrollTrack();
    });
    // 变量更新完：技能卡要用到新写进去的魂环，最后几层重画；优先响应 ZOD 落盘完成事件，兜底定时器纳入 destroy 清理
    let mvuTimer = 0;
    const bump = () => { if (dead) return; statVersion += 1; later(); };
    W.addEventListener('dl-mvu-settled', bump);
    (async () => {
      try {
        await waitGlobalInitialized('Mvu');
        if (dead) return;
        on(Mvu.events.VARIABLE_INITIALIZED, bump);
        on(Mvu.events.VARIABLE_UPDATE_ENDED, () => {
          bump();
          if (mvuTimer) W.clearTimeout(mvuTimer);
          mvuTimer = W.setTimeout(() => { mvuTimer = 0; bump(); }, 900);
        });
      } catch (_) { /* 没有 MVU 时技能卡只用正文补写的资料 */ }
    })();
    const syncProseLook = () => {
      if (!Prose) return;
      const now = currentLook();
      D.documentElement.dataset.dlpRoot = now.theme;
      D.documentElement.dataset.dlpHost = now.hostSurface;
      if (now.nativeBg) D.documentElement.dataset.dlpBg = 'native';
      else delete D.documentElement.dataset.dlpBg;
      D.querySelectorAll('#chat [data-dlp-theme]').forEach((s) => Prose.look(s, now));
    };
    syncProseLook();
    W.addEventListener('dl-avatars-ready', restyle);
    W.addEventListener('dl-settings-changed', restyle);
    W.addEventListener('dl-ext-changed', restyle); // 叙事核心登记、撤下块标签时重画
    W.addEventListener('dl-ext-registry-changed', restyle);
    W.addEventListener('dl-luck-changed', restyle);
    W.addEventListener('dl-prose-prefs-changed', syncProseLook);
    W.addEventListener('dlp-prefs-changed', syncProseLook);
    const onStorage = (e) => {
      if (!e || e.key === STORE_KEY) restyle();
      else if (e.key === PROSE_KEY) syncProseLook();
    };
    W.addEventListener('storage', onStorage);
    try { if (typeof getButtonEvent === 'function') on(getButtonEvent('Loại trừ render'), () => openExclusion(() => { exclusion = readExclusion(); restyle(); })); } catch (e) { console.warn(`[${NAME}] Nút "Loại trừ render" chưa được kết nối`, e); }
    function ensureGenVerdict() {
      if (!activeMainGen || Date.now() - activeMainGen.at > 45000) return '';
      if (activeMainGen.promptText) return activeMainGen.promptText;
      const st = latestStat();
      const uText = latestUserMessage();
      const v = prepareBattleVerdict(st, uText);
      if (!v) return '';
      const cList = chat();
      const genType = activeMainGen.type || 'normal';
      const isInPlace = genType === 'swipe' || genType === 'continue';
      const targetFloor = isInPlace ? Math.max(0, cList.length - 1) : cList.length;
      const tail = cList[cList.length - 1];
      const swipeId = isInPlace ? (tail && typeof tail.swipe_id === 'number' ? tail.swipe_id : 0) : 0;
      W.__DL_BATTLE_VERDICT__ = { at: Date.now(), chatId: String(chatKey() || ''), floor: targetFloor, swipeId, verdict: v };
      const out = formatVerdictPrompt(v);
      activeMainGen.promptText = out;
      return out;
    }
    on(E.CHAT_COMPLETION_PROMPT_READY, (data) => {
      if (!data || !Array.isArray(data.chat)) return;
      const removed = trimChat(data.chat, keepCount());
      if (removed && !data.dryRun) console.info(`[${NAME}] Trước khi gửi cho AI đã xoá ${removed} khối cập nhật biến cũ, giữ lại gần nhất ${keepCount()} tầng`);
      if (!data.dryRun) {
        const vp = ensureGenVerdict();
        if (vp && !activeMainGen.injected) {
          activeMainGen.injected = true;
          const insertAt = Math.max(0, data.chat.length - 1);
          data.chat.splice(insertAt, 0, { role: 'system', content: vp });
          console.info(`[${NAME}] Đã truyền vào tham khảo xúc xắc đối kháng 2d10 hiệp này`);
        }
      }
    });
    on(E.GENERATE_AFTER_COMBINE_PROMPTS, (data) => {
      if (!data || typeof data.prompt !== 'string') return;
      const r = trimText(data.prompt, keepCount());
      data.prompt = r.out;
      if (r.removed && !data.dryRun) console.info(`[${NAME}] Trước khi gửi cho AI đã xoá ${r.removed} khối cập nhật biến cũ`);
      if (!data.dryRun && activeMainGen && !activeMainGen.injected) {
        const vp = ensureGenVerdict();
        if (vp) {
          activeMainGen.injected = true;
          data.prompt = data.prompt + '\n' + vp + '\n';
        }
      }
    });

    // 历史楼层离屏暂停无限 CSS 动效（保留最新 2 楼与视口内楼层流畅播放，大幅降低长对话 GPU 负担）
    let io = null;
    const observedMes = new WeakSet();
    function watchOffscreen(mes) {
      if (!io || !mes || observedMes.has(mes)) return;
      observedMes.add(mes);
      io.observe(mes);
    }
    if (W.IntersectionObserver) {
      io = new W.IntersectionObserver((entries) => {
        const lastIdx = chat().length - 1;
        for (const ent of entries) {
          const mes = ent.target;
          const id = Number(mes.getAttribute('mesid'));
          const recent = Number.isInteger(id) && lastIdx >= 0 && id >= lastIdx - 1;
          if (ent.isIntersecting || recent) mes.removeAttribute('data-dl-offscreen');
          else mes.setAttribute('data-dl-offscreen', '1');
        }
      }, { rootMargin: '200px 0px' });
    }
    const baseRescan = rescan;
    rescan = () => {
      baseRescan();
      if (io) D.querySelectorAll('#chat .mes').forEach(watchOffscreen);
    };

    // 流式生成时酒馆每次重写 .mes_text（原生 innerHTML / TT 酒馆 block-content.js morphdom），beforeRegex 会把 <content> 与 <UpdateVariable> 换成 0px 空占位；
    // 1) 在当前 MutationObserver 微任务内立即恢复缓存并增量补丁正文；
    // 2) 对无用户滚动意图却被 TT 酒馆虚拟列表 / morphdom 意外拉回顶部的 scrollTop 做非侵入式保护（绝不干扰用户手动滚回顶部）。
    const queue = new Set();
    let mo = null;
    const root = D.getElementById('chat');
    let lastUserInputAt = -1e9;
    let scrollGuardRaf = 0;
    const scrollTrack = { top: 0, atBottom: true, valid: false };
    function resetScrollTrack() {
      scrollTrack.top = 0; scrollTrack.atBottom = true; scrollTrack.valid = false;
      if (scrollGuardRaf && W.cancelAnimationFrame) { W.cancelAnimationFrame(scrollGuardRaf); scrollGuardRaf = 0; }
    }
    const onUserInput = () => {
      lastUserInputAt = W.performance.now();
      if (scrollGuardRaf && W.cancelAnimationFrame) { W.cancelAnimationFrame(scrollGuardRaf); scrollGuardRaf = 0; }
    };
    const USER_EVENTS = ['wheel', 'touchstart', 'touchmove', 'pointerdown', 'keydown'];
    USER_EVENTS.forEach((ev) => D.addEventListener(ev, onUserInput, { capture: true, passive: true }));
    const onChatScroll = () => {
      if (!root) return;
      const nowT = W.performance.now();
      const top = root.scrollTop;
      const maxTop = Math.max(0, root.scrollHeight - root.clientHeight);
      const userRecent = nowT - lastUserInputAt < 400;
      if (!userRecent && isStreamActive() && scrollTrack.valid && scrollTrack.top > 80 && top < scrollTrack.top - 60 && maxTop > 80) {
        const target = scrollTrack.atBottom ? maxTop : Math.min(scrollTrack.top, maxTop);
        if (target > top + 40) {
          root.scrollTop = target;
          return;
        }
      }
      scrollTrack.top = top;
      scrollTrack.atBottom = maxTop - top < 28;
      scrollTrack.valid = true;
    };
    if (root) {
      root.addEventListener('scroll', onChatScroll, { passive: true });
      const initMax = Math.max(0, root.scrollHeight - root.clientHeight);
      scrollTrack.top = root.scrollTop;
      scrollTrack.atBottom = initMax - root.scrollTop < 28;
      scrollTrack.valid = true;
    }
    if (root && W.MutationObserver) {
      mo = new W.MutationObserver((records) => {
        for (const r of records) {
          const t = r.target.nodeType === 1 ? r.target : r.target.parentElement;
          const thStream = t && t.closest ? t.closest('.TH-streaming') : null;
          if (thStream) {
            if (thStream.querySelector('[data-dl-content]:not([data-dlp-theme])')) {
              const m = thStream.closest('.mes');
              if (m) queue.add(m);
            }
            continue;
          }
          if (t && t.closest && t.closest(EXT_WIDGET_SEL)) continue;
          const changed = [...(r.addedNodes || []), ...(r.removedNodes || [])];
          if (r.type === 'childList' && changed.length && changed.every((n) => n.nodeType === 1 && n.matches && n.matches(EXT_WIDGET_SEL))) {
            for (const n of r.addedNodes || []) {
              if (n.nodeType === 1 && n.matches && n.matches('.TH-streaming') && n.querySelector('[data-dl-content]:not([data-dlp-theme])')) {
                const m = n.closest('.mes');
                if (m) queue.add(m);
              }
            }
            continue;
          }
          const mes = t && t.closest ? t.closest('.mes') : null;
          if (mes) queue.add(mes);
          for (const n of r.addedNodes || []) if (n.nodeType === 1) { if (n.matches && n.matches('.mes')) queue.add(n); else if (n.querySelectorAll) n.querySelectorAll('.mes').forEach((m) => queue.add(m)); }
        }
        const batch = [...queue];
        queue.clear();
        if (!batch.length || dead) return;
        const nowT = W.performance.now();
        const streamGuard = isStreamActive() && (nowT - lastUserInputAt >= 400);
        const beforeTop = root.scrollTop;
        const beforeMax = Math.max(0, root.scrollHeight - root.clientHeight);
        const jumpedBefore = streamGuard && scrollTrack.valid && scrollTrack.top > 80 && beforeTop < scrollTrack.top - 60;
        const anchorTop = jumpedBefore ? scrollTrack.top : beforeTop;
        const anchorBottom = jumpedBefore ? scrollTrack.atBottom : (beforeMax - beforeTop < 28);
        const look = currentLook();
        batch.forEach((mes) => {
          if (!mes.isConnected) return;
          try { process(mes, look); watchOffscreen(mes); } catch (e) { console.error(`[${NAME}] Xử lý tầng bị lỗi, đã tách riêng tầng đó`, e); }
        });
        if (streamGuard && anchorTop > 40) {
          const restore = () => {
            if (dead || !root.isConnected || W.performance.now() - lastUserInputAt < 400) return;
            const curMax = Math.max(0, root.scrollHeight - root.clientHeight);
            if (curMax <= 40) return;
            const curTop = root.scrollTop;
            if (anchorBottom) {
              if (curTop < Math.max(0, anchorTop - 40)) root.scrollTop = Math.max(anchorTop, curMax);
            } else if (curTop < anchorTop - 40) {
              root.scrollTop = Math.min(anchorTop, curMax);
            }
          };
          restore();
          if (W.requestAnimationFrame) {
            if (scrollGuardRaf && W.cancelAnimationFrame) W.cancelAnimationFrame(scrollGuardRaf);
            scrollGuardRaf = W.requestAnimationFrame(() => { scrollGuardRaf = 0; restore(); });
          }
        }
      });
      mo.observe(root, { childList: true, subtree: true, characterData: true });
    }

    let dead = false;
    const api = {
      rescan,
      _beforeRegex: beforeRegex,
      destroy() {
        if (dead) return;
        dead = true;
        stops.splice(0).forEach((f) => { try { f(); } catch (_) { /* 已停 */ } });
        if (mo) mo.disconnect();
        if (io) io.disconnect();
        if (timer) { W.clearTimeout(timer); timer = 0; }
        if (mvuTimer) { W.clearTimeout(mvuTimer); mvuTimer = 0; }
        if (snapEmitTimer) { W.clearTimeout(snapEmitTimer); snapEmitTimer = 0; }
        clearBattleVerdict();
        releaseStreamFloor(true);
        resetScrollTrack();
        USER_EVENTS.forEach((ev) => D.removeEventListener(ev, onUserInput, { capture: true }));
        if (root) root.removeEventListener('scroll', onChatScroll);
        pendingNotify.forEach((tid) => W.clearTimeout(tid));
        pendingNotify.clear();
        luckLock.detach();
        W.removeEventListener('dl-mvu-settled', bump);
        W.removeEventListener('dl-avatars-ready', restyle);
        W.removeEventListener('dl-settings-changed', restyle);
        W.removeEventListener('dl-ext-changed', restyle);
        W.removeEventListener('dl-ext-registry-changed', restyle);
        W.removeEventListener('dl-luck-changed', restyle);
        W.removeEventListener('dl-prose-prefs-changed', syncProseLook);
        W.removeEventListener('dlp-prefs-changed', syncProseLook);
        W.removeEventListener('storage', onStorage);
        closeExclusion();
        style.remove();
        proseStyle.remove();
        D.querySelectorAll('#chat .dl-first-guard').forEach((g) => g.remove());
        D.querySelectorAll('#chat [data-dlp-theme]').forEach((t) => {
          if (Prose && typeof Prose.look === 'function') Prose.look(t, null);
          else { delete t.dataset.dlpTheme; delete t.dataset.dlpMotion; delete t.dataset.dlpSurface; delete t.dataset.dlpHost; delete t.dataset.dlpFont; delete t.dataset.dlpBg; delete t.dataset.dlpOpen; delete t.dataset.dlpQuote; delete t.dataset.dlpHero; delete t.dataset.dlpSay; delete t.dataset.dlpFb; t.style.removeProperty('--dlp-fs'); t.style.removeProperty('--dlp-av'); }
        });
        delete D.documentElement.dataset.dlpRoot;
        delete D.documentElement.dataset.dlpHost;
        delete D.documentElement.dataset.dlpBg;
        try { if (Prose && typeof Prose.detach === 'function') Prose.detach(); } catch (_) { /* ignore */ }
        try { if (Prose && W.DLProse === Prose) delete W.DLProse; } catch (_) { /* 主页面已关 */ }
        if (W[GLOBAL] === api) delete W[GLOBAL];
      },
      // 测试用
      pure: { splitBlocks, parseBlock, trimChat, trimText, acts: ACTS, playAt, prepareBattleVerdict },
    };
    W[GLOBAL] = api;
    ensureFormatHook();
    rescan();
    warnRegexes();
    // 结局锁的接线单独兜住：出错不能连累正文显示
    try { luckLock.attach(on, () => !!luckEnding(latestStat())); relock(); } catch (e) { console.warn(`[${NAME}] Khoá Kết cục chưa nối vào, sau Kết cục Khí vận sẽ không chặn gửi`, e); }
    window.addEventListener('pagehide', () => api.destroy(), { once: true });
  }

  try { start(); } catch (e) { console.error(`[${NAME}] Khởi động thất bại`, e); }
})();
// 斗罗远程正文结束
