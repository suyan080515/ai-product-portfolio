import {RoguelikeCardEngine} from './engine.js'

// Each entry references just one illustration or one tile. CSS never holds a full sprite sheet.
async function compactArt(config,art,presetId) {
  const game=new RoguelikeCardEngine(null)
  Object.assign(game,{config,preset:presetId,artUrls:art})
  const sheets={worlds:[2,2,950],people:[4,2,268],foes:[4,2,268],powers:[4,3,226]}
  const sources=new Map()
  function read(url){
    if(!sources.has(url)){
      const img=new Image()
      img.src=url
      sources.set(url,img.decode().then(()=>img))
    }
    return sources.get(url)
  }
  const jobs=[]
  for(const tile of game.usedTiles()){
    const [sheet,index]=tile.split('-')
    const [cols,rows,width]=sheets[sheet]
    jobs.push({tile,src:read('./'+sheet+'.png'),cols,rows,x:index%cols,y:Math.floor(index/cols),width})
  }
  for(const [slot,url] of Object.entries(art)){
    if(url)jobs.push({slot,src:read(url),cols:1,rows:1,x:0,y:0,width:slot==='bg'?1120:slot.startsWith('card')?432:512})
  }
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  for(const scale of [1,.84,.68,.5,.36]){
    let rules=''
    const images={}
    for(const job of jobs){
      const img=await job.src
      const w=img.naturalWidth/job.cols,h=img.naturalHeight/job.rows
      canvas.width=Math.round(Math.min(w,job.width*scale))
      canvas.height=Math.round(canvas.width*h/w)
      ctx.imageSmoothingQuality='high'
      const trim=job.tile?2:0
      ctx.drawImage(img,w*job.x+trim,h*job.y+trim,w-trim*2,h-trim*2,0,0,canvas.width,canvas.height)
      let uri=canvas.toDataURL('image/webp',.82)
      if(!uri.startsWith('data:image/webp'))uri=canvas.toDataURL('image/jpeg',.82)
      if(job.tile)rules+='#battleRoot [data-tile="'+job.tile+'"]{background-image:url('+uri+');background-size:100% 100%;background-position:center}'
      else images[job.slot]=uri
    }
    if(rules.length+JSON.stringify(images).length<1260000)return {rules,images}
  }
  throw Error('插画压缩失败')
}

export async function exportStandaloneHtml(config, artUrls,presetId='') {
  const [cssText, sfxText, engineText] = await Promise.all([
    fetch('./style.css').then(r => r.text()),
    fetch('./sfx.js').then(r => r.text()),
    fetch('./engine.js').then(r => r.text())
  ])

  const {rules,images:inlineArt}=await compactArt(config,artUrls,presetId)
  const css=cssText.replace(/url\(\.\/(people|worlds|powers|foes)\.png\)/g,'none')+'\n'+rules

  const cleanSfx = sfxText.replace(/export\s+const\s+sfx\s*=/, 'const sfx =')
  const cleanEngine = engineText
    .replace(/import\s+\{\s*sfx\s*\}\s+from\s+['"]\.\/sfx\.js['"]\s*;?/, '')
    .replace(/export\s+class\s+RoguelikeCardEngine/, 'class RoguelikeCardEngine')

  const safeTitle = String(config?.meta?.title || 'CardForge-Game').replace(/[<>:"/\\|?*]/g, '_')
  const game=structuredClone(config)
  delete game.backgroundPrompt
  for(const item of [game.hero,...game.stages,...game.cards])delete item.imagePrompt
  const safeJson = JSON.stringify(game).replace(/<\/script/gi, '<\\/script')
  const safeArt = JSON.stringify(inlineArt).replace(/<\/script/gi, '<\\/script')

  const html = `<!doctype html>
<html lang="zh-CN" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'">
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle} · CardForge 作品</title>
  <style>
${css}
    body { padding: clamp(6px,2vw,18px); }
    .standalone-wrap { max-width: 1020px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
    .standalone-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 10px; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; padding: 12px 16px; }
    .standalone-head h1 { margin: 0; font-size: 18px; }
    .standalone-head p { margin: 2px 0 0; font-size: 12.5px; color: var(--muted); }
  </style>
</head>
<body>
  <div class="standalone-wrap">
    <div class="standalone-head">
      <div>
        <h1>${safeTitle}</h1>
        <p>${String(config?.meta?.tagline || '')} · 由 CardForge 生成</p>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <div id="stagePills" class="stage-pills"></div>
        <button id="btnMute" class="btn ghost sm" type="button">🔊</button>
        <button id="btnRestart" class="btn primary sm" type="button">重开</button>
      </div>
    </div>
    <div id="battleRoot" class="battle-root"></div>
  </div>

  <script>
${cleanSfx}
${cleanEngine}
  const originalPage = '<!doctype html>'+document.documentElement.outerHTML;
  const GAME_CONFIG = ${safeJson};
  const GAME_ART = ${safeArt};
  for(const [slot,data] of Object.entries(GAME_ART)){
    const bytes=Uint8Array.from(atob(data.split(',')[1]),c=>c.charCodeAt(0))
    GAME_ART[slot]=URL.createObjectURL(new Blob([bytes],{type:data.split(';')[0].slice(5)}))
  }

  const pills = document.getElementById('stagePills');
  function updatePills(activeIdx, status) {
    pills.textContent = status==='victory'?'冒险完成':activeIdx>8?'无尽 · 第 '+activeIdx+' 层':'第 '+activeIdx+' / 8 层'
  }

  const engine = new RoguelikeCardEngine(document.getElementById('battleRoot'), {
    onStageChange: updatePills,
    onExport: () => {
      const link=document.createElement('a')
      link.href=URL.createObjectURL(new Blob([originalPage],{type:'text/html;charset=utf-8'}))
      link.download=GAME_CONFIG.meta.title+'-CardForge.html'
      link.click()
      setTimeout(()=>URL.revokeObjectURL(link.href),1500)
    }
  });
  engine.loadGame(GAME_CONFIG, GAME_ART, ${JSON.stringify(presetId).replaceAll('<','\\u003c')});

  document.getElementById('btnRestart').onclick = () => engine.openRestart();
  document.getElementById('btnMute').onclick = (e) => {
    sfx.muted = !sfx.muted;
    e.target.textContent = sfx.muted ? '🔇' : '🔊';
  };
  </script>
</body>
</html>`

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  if(blob.size>1500000)throw Error('文件超出体积限制')
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${safeTitle}-CardForge.html`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1200)
}
