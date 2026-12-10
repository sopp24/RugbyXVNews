import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root=process.cwd();
const required=['index.html','style.css','app.js','sw.js','offline.html','manifest.webmanifest','icon.svg','robots.txt','sitemap.xml','data/sports-data.json','data/articles.json','data/gallery.json','data/locales.json','assets/fonts/montserrat-latin-wght-normal.woff2','assets/fonts/montserrat-latin-wght-italic.woff2','assets/fonts/OFL.txt'];
for(const file of required)assert.ok(fs.existsSync(path.join(root,file)),'Missing file: '+file);

const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'style.css'),'utf8');
const app=fs.readFileSync(path.join(root,'app.js'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const sports=JSON.parse(fs.readFileSync(path.join(root,'data/sports-data.json'),'utf8'));
const articles=JSON.parse(fs.readFileSync(path.join(root,'data/articles.json'),'utf8'));
const gallery=JSON.parse(fs.readFileSync(path.join(root,'data/gallery.json'),'utf8'));
const locales=JSON.parse(fs.readFileSync(path.join(root,'data/locales.json'),'utf8'));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));

assert.match(html,/id="main"/,'Main landmark missing');
assert.match(html,/class="social"[^>]*aria-label="Réseaux et contact"/,'Footer must expose a labelled social links group');
assert.match(html,/aria-label="Instagram"[^>]*><svg/,'Instagram footer link must use an inline SVG icon');
assert.match(html,/aria-label="TikTok"[^>]*><svg/,'TikTok footer link must use an inline SVG icon');
assert.match(html,/aria-label="LinkedIn — Rugby XV News"[^>]*><svg/,'LinkedIn footer link must use an inline SVG icon');
assert.match(html,/aria-label="Spotify — Podcast RUGBYXVNEWS"[^>]*><svg/,'Spotify footer link must use an inline SVG icon');
assert.match(html,/href="mailto:contact@rugbyxvnew\.com"[^>]*aria-label="Envoyer un e-mail à Rugby XV News"[^>]*><svg/,'Email footer link must use an inline SVG icon');
assert.equal((html.match(/class="social-link /g)||[]).length,5,'Footer must contain exactly five social/contact icon links');
assert.match(css,/\.social \.social-link\{[^}]*width:42px;height:42px/s,'Social icons need consistent touch targets');
assert.match(css,/\.social \.social-link:focus-visible/,'Social icon links must have a visible keyboard focus');
assert.ok(locales.ui['Réseaux & contact']&&locales.ui['Envoyer un e-mail à Rugby XV News'],'Footer social labels need English translations');
assert.doesNotMatch((html.match(/<ul id="navlinks">([\s\S]*?)<\/ul>/)||['',''])[1],/data-nav="directory"|view=directory/i,'Clubs and players must not take space in the primary navigation');
assert.match(html,/rel="manifest"/,'PWA manifest not linked');
assert.ok(html.includes('rel="icon" href="./icon.svg?v=5"'),'Versioned SVG favicon must be linked');
assert.ok(manifest.icons.some(icon=>icon.src.includes('icon.svg?v=5')),'PWA manifest must include the branded SVG favicon');
assert.ok(html.includes('rel="apple-touch-icon" href="./apple-touch-icon.png?v=5"'),'iPhone home-screen icon must be explicitly linked');
const brandIcon=fs.readFileSync(path.join(root,'icon.svg'),'utf8');
assert.ok(brandIcon.includes('viewBox="0 0 874 874"')&&brandIcon.includes('translate(-185.5 16)')&&brandIcon.includes('fill="#5533EC"'),'Favicon must use the traced Instagram monogram silhouette');
assert.ok(manifest.icons.some(icon=>icon.src.includes('apple-touch-icon.png?v=5')&&icon.sizes==='180x180'),'PWA manifest must include the exact iPhone PNG icon');
assert.match(sw,/const CACHE_NAME='rugbyxvnews-v\d+'/,'Service worker cache must use a versioned cache name');
assert.ok(sw.includes('icon.svg?v=5'),'Versioned favicon must be included in the offline cache');

assert.match(html,/data-lang-toggle/,'Language switch missing');
assert.match(html,/class="mastactions">[\s\S]*?data-open-search[\s\S]*?<\/div>\s*<div class="tagline">/,'Search icon must be placed before the left-aligned masthead tagline');
assert.match(css,/\.tagline\{[^}]*text-align:left/s,'Masthead tagline must be left-aligned');
assert.match(html,/id="global-search-suggestions"[^>]*aria-live="polite"/,'Global search must expose live suggestions accessibly');
assert.match(app,/function searchArticles\(value\)/,'A shared article-search function must power suggestions and results');
assert.ok(app.includes('split(/\\s+/)'),'Article search must split multi-word queries into individual keywords');
assert.match(app,/translated\.title[\s\S]*translatedSections/,'Article search must include English and full article content');
assert.match(app,/globalSearchInput\.addEventListener\('input',renderGlobalSearchSuggestions\)/,'Global search must update results while typing');
assert.match(app,/globalSearch\.addEventListener\('submit'/,'Global search must support form submission');
assert.match(app,/const found=q\?searchArticles\(q\):\[\]/,'Search results page must query the actual article dataset');
assert.match(app,/function renderGlobalSearchSuggestions\(\)/,'Global search suggestions renderer missing');
assert.match(css,/\.search-suggestion-list\{[^}]*overflow:auto/s,'Live search results must remain scrollable');
assert.match(html,/data-theme-toggle/,'Theme switch missing');
assert.ok(html.includes('<a class="mast-podcast-cta" data-nav="media" href="?view=podcasts">Podcasts</a>'),'Podcasts CTA must sit in the masthead beside the strapline');
assert.ok(!html.includes('class="nav-podcast-cta"'),'Podcasts CTA must not remain in navigation tools');
assert.match(app,/function initNavigation\(\)/,'Navigation must have a dedicated early initializer');
assert.match(app,/initThemeToggle\(\);\s*initNavigation\(\);\s*await Promise\.all/,'Navigation and theme controls must work before asynchronous content loads');
assert.match(css,/\.mast-podcast-cta\{[^}]*display:inline-flex/s,'Podcasts CTA must remain visible beside the masthead strapline');
assert.match(html,/class="mast-podcast-cta"[^>]*href="\?view=podcasts"/,'Header Podcasts CTA must point to the podcast page');
assert.match(css,/\.theme-control \[data-theme-label\]\{display:inline/,'Theme action label must remain visible on mobile');
assert.match(css,/\.nav-tools\{[^}]*flex:0 0 auto/s,'Navigation tools must not shrink or disappear');
assert.match(fs.readFileSync(path.join(root,'icon.svg'),'utf8'),/fill="#5533EC"/,'Favicon must use the Instagram-inspired brand violet monogram');
assert.match(html,/name="viewport"/,'Viewport meta missing');
assert.match(html,/style\.css/,'Stylesheet not linked');
assert.match(html,/app\.js/,'Application script not linked');
assert.match(css,/@media\(max-width:390px\)/,'Small phone breakpoint missing');
assert.match(css,/@media\(max-width:820px\)/,'Tablet/mobile breakpoint missing');
assert.match(css,/prefers-reduced-motion/,'Reduced motion support missing');
assert.match(css,/:focus-visible/,'Visible keyboard focus missing');
assert.match(css,/@media print/,'Print stylesheet missing');
assert.match(app,/async function loadEditorialData/,'Editorial data loader missing');
assert.match(app,/function renderLive/,'Live centre missing');
assert.match(app,/function renderCompetition/,'Competition pages missing');
assert.match(app,/function renderArticle/,'Article page missing');
assert.match(app,/function applyTheme/,'Theme handler missing');
assert.match(app,/function initThemeToggle\(\)/,'Theme control must be initialized independently of asynchronous data loading');
assert.match(app,/applyTheme\(initialTheme,false\);\s*initThemeToggle\(\);\s*initNavigation\(\);\s*await Promise\.all/,'Theme control must be wired before data loaders');
assert.doesNotMatch(app,/const theme=e\.target\.closest\('\[data-theme-toggle\]'\)/,'Theme control must not be double-bound through delegated clicks');
assert.match(css,/@media\(max-width:1150px\)/,'Compact navigation breakpoint missing');
assert.match(css,/\.nav-tools\{[^}]*flex:0 0 auto/s,'Navigation preferences must not shrink into adjacent links');
assert.match(sw,/const CACHE_NAME='rugbyxvnews-v\d+'/,'Service worker cache must be versioned after core UI fixes');
assert.match(app,/function applySiteLanguage/,'Language handler missing');
assert.match(app,/const \$=\(s,root=document\)=>root\.querySelector\(s\)/,'Single-element selector helper contract missing');
assert.match(app,/const \$\$=\(s,root=document\)=>Array\.from\(root\.querySelectorAll\(s\)\)/,'Multi-element selector helper contract missing');
assert.match(app,/\$\$\('input,button,a,\[aria-label\],\[title\],\[alt\]'\)\.forEach/,'Language translation must iterate all text and accessible controls');
assert.match(app,/\$\$\('\[data-dock\]'\)\.forEach/,'Mobile dock state must update across all navigation links');
assert.match(app,/\$\$\('\[data-save\]'\)\.filter/,'Favorite state must update across all matching article cards');
assert.doesNotMatch(app,/(?<!\$)\$\([^;\n]*\)\.(?:forEach|filter|map)\(/,'Single-element querySelector must not be used as a collection');
assert.match(app,/const lang=e\.target\.closest\('\[data-lang-toggle\]'\)[\s\S]*?localStorage\.setItem\('rxn-lang',next\)[\s\S]*?location\.reload\(\)/,'Language switch must persist the selected language and reload the site');
assert.match(app,/updateSavedCount\(\);\s*applySiteLanguage\(\);/,'Every route render must apply the selected language');
assert.match(app,/if\(view==='saved'\)renderSaved\(\);\s*applySiteLanguage\(\);/,'Saved stories must retain the active language after an update');
assert.match(app,/title=translateValue\(title,buildTranslationMap\(\)\)/,'Article headlines must be translated before markup splits them');
assert.match(app,/el\.textContent=currentLang==='en'\?translateValue\(message,buildTranslationMap\(\)\):message/,'Transient notices must use the active language');
assert.ok(locales.ui['La passion du jeu.']&&locales.ui["L'info, au cœur du terrain."],'Masthead strapline translations are required');
assert.ok(locales.ui['Navigation principale']&&locales.ui['Fermer la recherche'],'Accessibility labels must be translated');
assert.match(app,/localStorage\.setItem\('rxn-lang'/,'Language preference persistence missing');
assert.match(app,/localStorage\.setItem\('rxn-theme'/,'Theme preference persistence missing');
assert.match(app,/themeButton\.addEventListener\('click'/,'Theme control must have a direct click handler');
assert.match(app,/function renderMatch/,'Match detail page missing');
assert.match(app,/function matchWidget\([\s\S]*?class="match-widget-stack"/,'Sidebar match results must use a dedicated stacked layout');
assert.match(app,/function teamMark\([\s\S]*?team-emblem-letters/,'All results must have a team crest or a legible monogram fallback');
assert.match(css,/\.match-widget-team-name\{[^}]*word-break:normal[^}]*writing-mode:horizontal-tb/s,'Sidebar team names must stay horizontal');
assert.match(css,/\.team-emblem img\{[^}]*object-fit:contain/s,'Club crests must fit within their badges');
assert.match(html,/class="icon-button saved-header"[^>]*href="\?view=saved"[\s\S]*?class="saved-header-label">Mes articles sauvegardés/,'Desktop users need a visible saved-articles shortcut in the header');
assert.doesNotMatch((html.match(/<div class="footbottom">([\s\S]*?)<\/div>/)||['',''])[1],/view=saved|Mes articles sauvegardés/,'Saved articles link must be moved out of the footer legal row');
assert.match(html,/class="social-link social-linkedin"[\s\S]*?fill="#0A66C2"/,'LinkedIn footer icon must use the recognizable official blue square');
assert.doesNotMatch(html,/class="brand-monogram"/,'The visible XV wordmark badge must be removed');
assert.match(html,/class="brand-rugby">RUGBY<\/span><img class="brand-logo"[\s\S]*?<span class="brand-news">NEWS<\/span>/,'Desktop masthead wordmark must read RUGBY, logo, NEWS');
assert.match(html,/class="brand-rugby">RUGBY<\/span><img class="brand-logo"[\s\S]*?<span class="brand-news">NEWS<\/span>/,'Mobile and desktop mastheads must both read RUGBY, logo, NEWS in that order');
assert.doesNotMatch(css,/\.brand-logo\{order:-1\}/,'Mobile logo must stay between RUGBY and NEWS');
assert.match(css,/\.nav ul\{flex-direction:column;flex-wrap:nowrap;overflow-x:hidden/,'Mobile navigation menu must remain a vertical dropdown');
assert.match(css,/\.hero-primary:after\{display:none/,'The large decorative XV watermark must be removed');
assert.match(css,/\.news-visual:after\{[^}]*width:76px;height:76px/s,'The black image-corner decoration must be reduced');
assert.match(app,/const clubs=q\?/,'Universal club search missing');
assert.match(app,/const players=q\?/,'Universal player search missing');
assert.match(sw,/endsWith\('\.json'\)/,'Sports JSON should use network-first caching');
assert.ok(Array.isArray(sports.competitions),'Sports competitions must be an array');
assert.ok(Array.isArray(articles.articles),'Articles must be an array');
assert.ok(Array.isArray(gallery.items),'Gallery items must be an array');
assert.match(app,/data-gallery-prev/,'Gallery viewer must expose a previous-item arrow');
assert.match(app,/data-gallery-next/,'Gallery viewer must expose a next-item arrow');
assert.match(app,/function navigateGallery\(direction\)/,'Gallery viewer must support previous/next navigation');
assert.match(app,/e\.key==='ArrowLeft'\|\|e\.key==='ArrowRight'/,'Gallery viewer must support keyboard arrow navigation');
assert.match(app,/galleryNavigationIndices\(\)/,'Gallery navigation must follow the currently visible filtered items');
assert.match(css,/\.gallery-dialog-arrow\{[^}]*width:48px;height:48px/s,'Gallery navigation arrows must have large touch targets');
assert.ok(locales.ui['Fichier précédent']&&locales.ui['Fichier suivant'],'Gallery arrow labels need English translations');
assert.ok(locales.ui&&Object.keys(locales.ui).length>100,'English UI translation catalogue missing');
assert.ok(locales.articleTranslations&&Object.keys(locales.articleTranslations).length>=articles.articles.length,'English article translations are incomplete');
assert.ok(locales.competitionTranslations&&Object.keys(locales.competitionTranslations).length===4,'English competition translations missing');
assert.ok(sw.includes('data/locales.json'),'English locale should be cached');
assert.match(css,/body\[data-theme=dark\]/,'Dark palette missing');
assert.ok(css.includes('html[data-theme=light]')&&css.includes('--rxn-black:#F6F5FA'),'Light theme must define a complete light surface palette');
assert.ok(css.includes('body[data-theme=light] .widget-dark{')&&css.includes('background:var(--rxn-violet)'),'Branded violet widgets must retain white-on-violet contrast in light mode');
assert.ok(css.includes('body[data-theme=light] .mobile-dock{'),'Mobile navigation must invert with the light theme');
assert.match(css,/--rxn-violet:\s*#5533EC/i,'Official brand violet token missing');
assert.match(css,/--rxn-black:\s*#111111/i,'Official black token missing');
assert.match(css,/--rxn-white:\s*#FFFFFF/i,'Official white token missing');
assert.match(css,/@font-face[^}]*font-family:"Montserrat"/s,'Self-hosted Montserrat font face missing');
assert.match(css,/montserrat-latin-wght-normal\.woff2/,'Local normal Montserrat font missing');
assert.match(css,/montserrat-latin-wght-italic\.woff2/,'Local italic Montserrat font missing');
assert.doesNotMatch(html,/fonts\.googleapis\.com|fonts\.gstatic\.com/,'Google Fonts should not be requested');
assert.match(html,/assets\/fonts\/montserrat-latin-wght-normal\.woff2/,'Normal font preload missing');
assert.match(sw,/assets\/fonts\/montserrat-latin-wght-normal\.woff2/,'Offline normal font cache missing');
assert.match(sw,/assets\/fonts\/montserrat-latin-wght-italic\.woff2/,'Offline italic font cache missing');
assert.match(app,/const scoreMarkup=/,'Winner/loser score component missing');
assert.match(app,/const headline=/,'Violet headline highlight helper missing');
assert.match(app,/hero-media/,'Full-bleed hero media component missing');
assert.match(app,/let initialTheme='dark'/,'Dark-first boot default missing');
assert.match(css,/aspect-ratio:4\/5/,'Portrait image ratio missing');
assert.match(css,/--ui-control-height:44px/,'Unified interactive control size missing');
assert.match(css,/\.news-card-body\{display:flex;flex:1;flex-direction:column/,'Editorial cards must share a consistent vertical structure');
assert.match(css,/\.filterbar\{display:grid;grid-template-columns:repeat\(2,minmax\(0,1fr\)\)\}/,'Mobile-friendly filter layout missing');
assert.match(css,/\.article-layout\{grid-template-columns:minmax\(0,1fr\) minmax\(245px,290px\)/,'Article reading layout must use consistent column proportions');
assert.match(app,/data-reset-news-filters/,'News page must provide a reset filters action');
assert.ok(app.includes('const image=safeHttpUrl(g.image)')&&app.includes('loading="lazy" width="900" height="1200"'),'Gallery thumbnails must display configured images with reserved dimensions');
assert.ok(app.includes("g.credit?' · Crédit : '+esc(g.credit):''"),'Gallery cards must display configured media credits');
assert.doesNotMatch(app,/role="tablist"|role="tab"|aria-selected=/,'Page-to-page navigation must use links and aria-current, not tab semantics');
assert.match(css,/\.tab\[aria-current=page\]/,'Active page navigation tab style missing');
assert.ok(locales.ui['Navigation des médias']&&locales.ui['Filtres du centre de match'],'Navigation landmark labels need English translations');
assert.match(app,/applyNewsFilters\(\);\s*\}/,'Initial news result count must be computed');
assert.match(app,/view==='news'\|\|view==='article'\|\|view==='search'/,'Article and search routes must retain active news navigation');
assert.doesNotMatch(app,/style="margin-top:/,'Layout spacing should use named CSS classes instead of inline styles');
assert.match(css,/--rxn-grey-bar:\s*#3C3C3C/i,'Official standings bar grey missing');
assert.equal(new Set(articles.articles.map(a=>a.id)).size,articles.articles.length,'Article IDs must be unique');
for(const article of articles.articles){
 assert.ok(article.id&&article.title&&article.category,'Article core fields are required');
 assert.ok(locales.articleTranslations[article.id]?.title,'English title missing for '+article.id);
 assert.ok(Array.isArray(article.sections),'Article sections must be an array');
}
for(const competition of sports.competitions||[]){
 assert.ok(Array.isArray(competition.matches),'Competition matches must be an array');
 assert.ok(Array.isArray(competition.standings),'Competition standings must be an array');
 for(const match of competition.matches){
  assert.ok(['scheduled','upcoming','live','finished','postponed'].includes(match.status),'Unknown match status');
  if(match.status==='live')assert.ok(match.updatedAt||competition.updatedAt||sports.updatedAt,'Live match needs an update timestamp');
 }
}
assert.equal(manifest.background_color,'#111111','PWA background must use official black');
assert.equal(manifest.theme_color,'#5533EC','PWA theme must use official violet');
assert.ok(manifest.start_url&&manifest.scope,'PWA start_url and scope required');

assert.match(css,/\.table-wrap\s*\{[^}]*overflow-x:\s*auto/s,'Tables must remain horizontally scrollable on narrow screens');
assert.match(css,/\.standings th:nth-child\(n\),\.standings td:nth-child\(n\)\{display:table-cell!important\}/,'Mobile standings must retain every data column');
assert.match(css,/\.hero-primary \.hero-copy h1\.headline mark\.highlight-yellow\s*\{[^}]*background-color:\s*#FFF000;[^}]*color:\s*#111111;/s,'Top 14 lead headline must keep its yellow highlight above the generic violet title rule');
assert.match(app,/escText\(first\)==='top 14'\?' class="highlight-yellow"'/,'Top 14 title helper must emit its yellow-specific class');
assert.match(app,/class="table-wrap" tabindex="0" role="region" aria-label="Tableau de données, défilement horizontal possible"/,'Data tables must be keyboard accessible on narrow screens');
for(const team of ['Afrique du Sud','Écosse','Argentine','Angleterre','Nouvelle-Zélande','Pays de Galles','Japon','Irlande','Australie','Fidji','Italie'])assert.ok(locales.ui[team],'International team translation missing for '+team);
assert.match(css,/body\{padding-bottom:calc\(84px \+ env\(safe-area-inset-bottom\)\)\}/,'Mobile content must clear the fixed dock and iPhone safe area');
assert.match(css,/body\{padding-bottom:calc\(70px \+ env\(safe-area-inset-bottom\)\)\}/,'Short landscape screens must clear the reduced-height dock');
assert.match(css,/\.mobile-dock a,\.mobile-dock button\{min-height:48px;font-size:10px/,'Mobile dock actions must remain readable and comfortably tappable');
assert.match(css,/\.menu\{width:44px;height:44px;min-width:44px\}/,'Mobile menu button must have a 44px touch target');
assert.match(css,/\.nav-control\{min-height:44px\}/,'Navigation preference controls must have a 44px minimum touch target');
assert.match(css,/max-height:calc\(100dvh - 24px\)/,'Dialogs must fit the dynamic mobile viewport');
assert.match(css,/\.article-body iframe\{display:block;width:100%;aspect-ratio:16\/9;height:auto/,'Embedded media must resize fluidly in article content');
assert.match(css,/@media\(max-height:520px\) and \(max-width:820px\)/,'Short landscape mobile screens need a dedicated layout');
assert.match(css,/\.theme-control \[data-theme-label\]\{display:none\}/,'Small phones must use a compact theme control without losing its accessible label');


assert.match(css,/\.footer\{[^}]*position:relative[^}]*overflow:visible/s,'Footer must remain in normal document flow and must not clip content');
assert.match(css,/\.footer>\.wrap,[\s\S]*?\.footbottom>div\{[^}]*overflow:visible/s,'Footer columns and legal links must not be clipped');
assert.match(css,/body\[data-theme=light\] \.footer,[\s\S]*?\.footbottom\{color:var\(--ui-text\)\}/,'Footer text and links need an explicit dark foreground in light mode');
assert.match(css,/body\[data-theme=light\] \.footer p,[\s\S]*?color:var\(--ui-muted\)/,'Footer supporting text needs readable muted contrast in light mode');
assert.match(css,/body\[data-theme=light\] \.search-page-form input/,'Search page inputs must use the light-theme foreground token');
assert.match(css,/body\[data-theme=light\] \.score-num \.is-winner,[\s\S]*?color:var\(--ui-text\)/,'Winner and draw scores must remain legible in light mode');


assert.match(css,/body\[data-theme=light\]\{[\s\S]*?--rxn-white:#5533EC;[\s\S]*?--ui-text:#5533EC;[\s\S]*?--ui-muted:#5533EC;/,'Light theme text tokens must use the official brand violet');
assert.match(css,/body\[data-theme=light\] \.nav li a,[\s\S]*?\.mobile-dock button\{[\s\S]*?color:var\(--rxn-violet\)/,'Navigation text on light surfaces must use brand violet');
assert.match(css,/body\[data-theme=light\] \.section-head h2,[\s\S]*?\.footer h3\{[\s\S]*?background-image:linear-gradient\(90deg,#5533EC 0 52%,#2D1A96 52% 100%\)/,'Light-theme headings must use the split-violet title treatment');
assert.match(css,/body\[data-theme=light\] \.widget-dark p,[\s\S]*?color:#FFFFFF/,'White text must remain white on branded violet blocks');


assert.match(css,/body\[data-theme=light\] \.pageintro h1\{[\s\S]*?linear-gradient\(90deg,#FFFFFF 0 40%,#5533EC 40% 100%\)/,'Page intro titles must switch from white to brand violet over the pale disc');
assert.match(css,/body\[data-theme=light\] \.pageintro p\{[\s\S]*?linear-gradient\(90deg,#F0EDFF 0 58%,#5533EC 58% 100%\)/,'Page intro descriptions must remain legible over the pale disc');
assert.match(css,/body\[data-theme=light\] \.cta h2\{[\s\S]*?linear-gradient\(90deg,#FFFFFF 0 66%,#5533EC 66% 100%\)/,'CTA headings must switch to brand violet over the pale decorative shape');
assert.match(css,/body\[data-theme=light\] \.mobile-dock\{[\s\S]*?background:#FFFFFF;[\s\S]*?backdrop-filter:none/s,'Light mobile dock must be opaque so content does not bleed through');
assert.match(css,/@media\(max-width:820px\)\{[\s\S]*?body\[data-theme=light\] \.pageintro h1\{[\s\S]*?46%[\s\S]*?body\[data-theme=light\] \.pageintro p\{[\s\S]*?38%/,'Mobile page intro split points must follow the decorative disc');


// Intégrité du précache, du sitemap, des traductions et du verrou d'accès
const precache=(sw.match(/const CORE_FILES=\[([^\]]*)\]/)||['',''])[1].split(',').map(x=>x.trim().replace(/^'|'$/g,'').split('?')[0]).filter(x=>x!=='');
for(const file of precache)assert.ok(fs.existsSync(path.join(root,file)),'Service worker precache entry missing on disk: '+file);
assert.ok(precache.includes('sopp-gate.js'),'Access gate must be precached');
for(const page of ['index.html','offline.html']){
 const source=fs.readFileSync(path.join(root,page),'utf8');
 const head=source.slice(0,source.indexOf('</head>'));
 assert.ok(/<script src="sopp-gate\.js"><\/script>/.test(head),'Access gate script missing in '+page);
 assert.equal(head.indexOf('<script'),head.indexOf('<script src="sopp-gate.js">'),'Access gate must be the first script in '+page);
 assert.match(source,/<meta name="robots" content="noindex, ?nofollow">/,'Gated page must be noindex: '+page);
}
const sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
for(const m of sitemap.matchAll(/[?&]id=([a-z0-9-]+)/g))assert.ok(articles.articles.some(a=>a.id===m[1]),'Sitemap references an unknown article: '+m[1]);
assert.match(fs.readFileSync(path.join(root,'robots.txt'),'utf8'),/^Disallow: \/$/m,'robots.txt must block crawling while the access gate is active');
for(const article of articles.articles){
 const en=locales.articleTranslations[article.id];
 assert.equal((en.sections||[]).length,article.sections.length,'English sections count differs for '+article.id);
 assert.equal((en.tags||[]).length,(article.tags||[]).length,'English tags count differs for '+article.id);
 for(const section of article.sections)assert.ok(Array.isArray(section)&&section.length===2&&section.every(x=>typeof x==='string'&&x),'Invalid section in '+article.id);
 for(const key of ['excerpt','lead','author','published','read','type'])assert.ok(article[key],'Missing '+key+' in '+article.id);
 if(article.image&&!/^https?:/.test(article.image))assert.ok(fs.existsSync(path.join(root,article.image)),'Missing image file for '+article.id);
}
for(const item of gallery.items){
 assert.ok(locales.galleryTranslations[item.title],'English gallery translation missing for '+item.title);
 if(item.image&&!/^https?:/.test(item.image))assert.ok(fs.existsSync(path.join(root,item.image)),'Missing gallery image: '+item.image);
}

console.log('RugbyXVNews quality checks passed.');
