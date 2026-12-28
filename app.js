import {indexItems,games,workshop,person} from './data/content.js';

const $=id=>document.getElementById(id);
const icons={
  pause:'M8 5v14m8-14v14',expand:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
  down:'M12 4v16m-6-6 6 6 6-6',up:'M12 20V4m-6 6 6-6 6 6',
  external:'M5 19 19 5M6 5h13v13',right:'M9 6l6 6-6 6',arrow:'M3 12h18m-6-6 6 6-6 6',
  download:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
  cards:'m8 4-5 1a2 2 0 0 0-1 2l3 13a2 2 0 0 0 2 1.5l3-.5M13 2l8 1.5a2 2 0 0 1 1.5 2.3l-2.6 13.1a2 2 0 0 1-2.3 1.6L9.6 19a2 2 0 0 1-1.5-2.4l2.6-13A2 2 0 0 1 13 2Zm3 5.5 1.7 4.1-3.2 2.6-1.7-3.7Z',
  scan:'M5 21V3h10l4 4v5M15 3v5h4M8 9h3M8 13h2M5 21h6m10 1-3.1-3.1M19 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0',
  phone:'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 3h4m-3 14h2',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z',
  box:'m12 2 9 5v10l-9 5-9-5V7l9-5ZM3 7l9 5 9-5m-9 5v10m-5-17.3 9.5 5.1',
  print:'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zM17 11h1',
  close:'M5 5l14 14M5 19 19 5',zoom:'M20 20l-5-5m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-10 0h6m-3-3v6',
  play:'m6 4 14 8-14 8z',check:'m4 12 5 5L20 6',lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3m-4 4v3',
  layout:'M3 3h18v18H3zM3 8h18M9 8v13',
  mail:'M2 4h20v16H2zM2 5l10 8L22 5',call:'M4 3h5l1 5-3 2q2 5 7 7l2-3 5 1v5q-1 2-5 1A18 18 0 0 1 3 8q-1-4 1-5Z'
};
const icon=key=>'<svg aria-hidden="true" class="ico" viewBox="0 0 24 24"><path d="'+icons[key]+'"/></svg>';
const page=document.body.dataset.page;
const pages=[
  ['index','体验思考','回到体验思考'],
  ['demo','成品 Demo','CardForge'],
  ['report','Kimi 体验报告','Kimi 体验报告'],
  ['resume','个人简历','查看个人简历']
];
const current=pages.findIndex(([id])=>id===page);
const [next,,summary]=pages[(current+1)%pages.length];
document.querySelector('.bar').innerHTML=`
    <div class="wrap toolbar">
      <a href="index.html" class="brand" aria-label="李智博，回到首页">
        <svg width="29" height="29" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="m1 9 15-7 15 7-15 7zM1 13l15 7 15-7v4l-15 7L1 17zM1 21l15 7 15-7v3l-15 7L1 24z"/></svg>
        李智博
      </a>
      <nav aria-label="作品集导航">${pages.map(([id,title])=>
        '<a href="'+id+'.html"'+(page===id?' aria-current="page"':'')+'>'+title+'</a>').join('')}</nav>
      <div class="tools">
        <a class="github" target="_blank" rel="noopener noreferrer" href="https://github.com/suyan080515">GitHub <i data-icon="external"></i></a>
      </div>
    </div>`;
document.querySelector('footer').innerHTML=`
  <a href="${next}.html" class="next"><strong>${next==='index'?'':'下一站 · '}${summary}</strong><i data-icon="arrow"></i></a>
`;
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const link=(text,path,type='external')=>'<a class="plain" href="'+path+'" '+(!path.startsWith('https:')?'':'target="_blank" rel="noopener noreferrer"')+'>'+text+icon(type)+'</a>';
if(page==='index')$('work-index').innerHTML=indexItems.map(([title,to,note])=>'<a href="'+to+'"><span><strong>'+title+'</strong><span>'+note+'</span></span>'+icon('arrow')+'</a>').join('');

function initDemo(){
  const frame=$('maker').querySelector('iframe'),stage=$('stage'),compact=matchMedia('(max-width:800px)');
  let chosen;
  const isLocalHost=['127.0.0.1','localhost'].includes(location.hostname);
  const preview=isLocalHost && location.port==='4380';
  const offline={online:false};
  function showMode(status){
    const online=!!(status.online && status.kimi?.configured);
    $('mode').dataset.online=String(online);
    $('mode').textContent=online?'Kimi 已连接':'离线试玩';
    if(!chosen){
      $('rule').textContent=online?'按用量计费，点「Kimi 已连接」可切至离线。':'';
      $('separate').href='assets/workshop/index.html'+(online?'':'?mode=offline');
    }
  }
  // All same-origin workshop frames share the parent's one initial health check.
  async function health(){
    if(!preview)return offline;
    // Stop waiting after 2.5 s. A late reply must not switch the player's mode.
    let timeout;
    const deadline=new Promise(resolve=>{timeout=setTimeout(()=>resolve(offline),2500)});
    const check=fetch('./api/health',{cache:'no-store'})
      .then(r=>r.ok?r.json():offline).catch(()=>offline);
    try{return await Promise.race([check,deadline])||offline}
    finally{clearTimeout(timeout)}
  }
  let activeStatus;
  function applyMode(status,source){
    activeStatus=status;
    showMode(status);
    for(const el of [frame,remix.querySelector('iframe')]){
      if(el && el.contentWindow!==source)el.contentWindow?.setForgeMode?.(status);
    }
  }
  window.addEventListener('message',e=>{
    if(e.origin!==location.origin||!e.source)return;
    const sender=[frame,remix.querySelector('iframe')].find(el=>el?.contentWindow===e.source);
    if(!sender)return;
    if(e.data?.type==='forge-mode')applyMode(e.data.status,e.source);
    if(e.data?.type==='forge-play'&&sender.offsetWidth)sender.scrollIntoView({block:'start'});
  });
  const remix=$('remix-stage');
  function clearRemix(){
    remix.replaceChildren();
    remix.hidden=true;
    $('remix').innerHTML=icon('cards')+'改编这款';
  }
  $('remix').onclick=()=>{
    if(!chosen)return;
    if(!remix.hidden){
      clearRemix();
      stage.hidden=false;
      $('rule').textContent=chosen.intro;
      mountGame();return;
    }
    stage.replaceChildren();
    stage.hidden=true;
    stage.style.removeProperty('height');
    $('reload').hidden=true;
    $('remix').textContent='返回原作';
    $('rule').textContent='正在改编《'+chosen.name+'》，导出后可分享。';
    const editor=document.createElement('iframe');
    editor.title='改编'+chosen.name;
    editor.src='assets/workshop/index.html?edit='+chosen.id;
    editor.onload=()=>attachWorkshop(editor);
    remix.hidden=false;
    remix.replaceChildren(editor);
    remix.scrollIntoView({block:'start'});
  };
  function mountGame(){
    if(!chosen)return;
    const el=document.createElement('iframe');
    el.title='试玩'+chosen.name;
    el.src=$('separate').getAttribute('href');
    // Measure the exported game's natural height. Fit both axes, including the hand.
    el.onload=()=>{
      if(!el.isConnected)return;
      const doc=el.contentDocument,body=doc.body;
      body.style.cssText+=';display:flow-root;min-height:0';
      const fit=()=>{
        if(!el.isConnected||!stage.clientWidth)return;
        const width=stage.clientWidth;
        const height=Math.max(300,Math.ceil(body.getBoundingClientRect().height),body.scrollHeight)+2;
        const available=Math.max(480,innerHeight-document.querySelector('.bar').offsetHeight-24);
        const scale=Math.min(width/el.offsetWidth,available/height);
        if(el.height!==String(height))el.height=height;
        el.style.transform='scale('+scale+')';
        el.style.left=Math.max(0,(width-el.offsetWidth*scale)/2)+'px';
        stage.style.height=Math.ceil(height*scale)+'px';
      };
      const observer=new ResizeObserver(fit);
      observer.observe(body);observer.observe($('game-panel'));
      window.addEventListener('resize',fit);
      el.contentWindow.addEventListener('pagehide',()=>{
        observer.disconnect();window.removeEventListener('resize',fit);
      },{once:true});
      fit();
      el.focus({preventScroll:true});
      stage.scrollIntoView({block:'start',behavior:'instant'});
    };
    stage.replaceChildren(el);
    $('reload').hidden=false;
  }
  function choose(game){
    clearRemix();
    chosen=game;
    $('remix').hidden=$('back').hidden=!chosen;
    $('maker').hidden=!!chosen;
    $('mode').hidden=!!chosen;
    stage.hidden=!chosen;
    $('game-name').textContent=game?.name||'创作工坊';
    $('rule').textContent=game?.intro||'';
    $('separate').querySelector('span').textContent=game?'全屏试玩':'新窗口创作';
    if(game){
      $('separate').href='assets/demos/'+game.id+'.html';
      mountGame();
    }else{
      stage.replaceChildren();
      $('reload').hidden=true;
      sizeMaker(frame);
      showMode(activeStatus||offline);
      $('game-panel').scrollIntoView({block:'start'});
    }
  }
  $('reload').onclick=mountGame;
  $('make').onclick=$('back').onclick=()=>choose();
  games.forEach((g,i)=>{
    const card=document.createElement('a');
    card.href='assets/demos/'+g.id+'.html';
    card.target='_blank';
    card.rel='noopener noreferrer';
    card.id='game-'+(i+1);
    card.innerHTML='<img src="assets/covers/'+g.id+'.jpg" alt=""><div><h3>'+g.name+'</h3><p>'+g.intro+'</p><span class="plain">立即试玩'+icon('arrow')+'</span></div>';
    card.onclick=e=>{
      if(compact.matches||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();choose(g);
    };
    $('games').append(card);
  });

  function sizeMaker(frame){
    const d=frame.contentDocument;
    if(!d?.getElementById('wizardView')||!frame.isConnected||!frame.offsetWidth)return;
    const size=Math.ceil(d.body.getBoundingClientRect().height)+14;
    if(size>100 && frame.height!==String(size)) frame.height=size;
  }
  function attachWorkshop(frame){
    const doc=frame.contentDocument;
    if(!doc)return;
    const watch=new ResizeObserver(()=>requestAnimationFrame(()=>sizeMaker(frame)));
    watch.observe(doc.body);sizeMaker(frame);
    frame.contentWindow.addEventListener('pagehide',()=>watch.disconnect(),{once:true});
    doc.addEventListener('click',e=>{
      if(e.target.closest('#btnWizNext,#btnWizPrev,#btnBackWizard,.step-tab,#btnResume,#btnLogo'))
        requestAnimationFrame(()=>frame.scrollIntoView({block:'start'}));
      if(e.target.closest('#drawer')){
        const anchor=doc.querySelector('.copilot-column.open') || doc.getElementById('battleRoot');
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          const target=frame.getBoundingClientRect().top+anchor.getBoundingClientRect().top;
          window.scrollBy({top:target-document.querySelector('.bar').offsetHeight-12,behavior:'instant'});
        }));
      }
    });
  };
  frame.onload=()=>attachWorkshop(frame);
  const initialHealth=health().then(status=>{
    activeStatus=status;
    showMode(status);
    return status;
  });
  window.getForgeHealth=()=>activeStatus||initialHealth;
  frame.src='assets/workshop/index.html';
}

function initResume(){
  const {name,email,phone,github,partTime,projects,campus}=person;
  const description=text=>text.split('|').map(s=>'<p>'+s+'</p>').join('');
  const paragraphs=rows=>rows.map(([h,d])=>'<p><b>'+h+'</b>'+d+'</p>').join('');
  const contacts=[
    phone && '<a href="tel:'+phone+'">'+icon('call')+phone+'</a>',
    email && '<a href="mailto:'+email+'">'+icon('mail')+email+'</a>',
    link(github.slice(8),github)
  ].filter(Boolean).join('');
  $('cv').innerHTML=
    '<div class="profile"><img alt="'+name+'" width="88" height="110" src="assets/profile/avatar.png" loading="lazy"><div><h3>'+name+'</h3><p>湖南师范大学　人工智能 · 本科　2025 级</p><div class="contacts">'+contacts+'</div></div></div>'+
    '<h3>实践与兼职经历</h3><article id="youmind"><div class="row"><h4>'+partTime.name+'<span>'+partTime.role+'</span></h4></div>'+description(partTime.body)+'</article>'+
    '<h3>核心项目经历</h3>'+projects.map(pr=>'<article'+(pr.id?' id="'+pr.id+'"':'')+'><div class="row"><h4>'+pr.name+(pr.sub?'<span>'+pr.sub+'</span>':'')+'</h4><span>'+(pr.role?pr.role+' · ':'')+pr.date+(pr.link?link(pr.action,pr.link,pr.link.startsWith('https:')?'external':'arrow'):'')+'</span></div>'+description(pr.body)+'</article>').join('')+
    '<h3>校园实践</h3><article>'+paragraphs(campus)+'</article>';
  $('print').onclick=()=>window.print();

  if(['#qilu','#youmind'].includes(location.hash))$(location.hash.slice(1)).scrollIntoView({behavior:'instant'});
}

function initViewer(){
  const dialog=$('viewer'),body=dialog.querySelector('.light-body');
  let restoreVideo;
  function show(title,item){
    $('caption').textContent=title;
    if(item)body.replaceChildren(item);
    dialog.showModal();
    body.scrollTo(0,0);
  }
  function showImage(src,title){
    const img=new Image();
    img.id='full-img';img.src=src;img.alt=title;
    img.onclick=toggleZoom;
    show(title,img);
  }
  function toggleZoom(){
    dialog.classList.toggle('zoomed');
    body.scrollTo(0,0);
  }
  $('zoom').onclick=toggleZoom;
  $('close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog||e.target===body)dialog.close()};
  dialog.onclose=()=>{
    restoreVideo?.();
    restoreVideo=null;
    body.replaceChildren();
    dialog.classList.remove('zoomed');
  };
  function play(video){
    video.muted=true;
    video.play().catch(()=>{}); // User can start playback when autoplay is blocked.
  }
  function expand(video,restart=false){
    const stage=video.parentElement;
    const click=video.onclick;
    // Keep the existing player and its buffer when moving into the dialog.
    function move(target,anchor){
      if(target.moveBefore)target.moveBefore(video,anchor);
      else{
        const time=video.currentTime,paused=video.paused;
        target.insertBefore(video,anchor);
        video.currentTime=time;
        if(paused)video.pause();else play(video);
      }
    }
    restoreVideo=()=>{
      move(stage,stage.firstChild);
      video.controls=false;
      video.onclick=click;
    };
    video.onclick=null;
    video.controls=true;
    show(video.getAttribute('aria-label'));
    move(body,null);
    if(restart){video.currentTime=0;play(video)}
  }
  for(const stage of document.querySelectorAll('.video-stage')){
    const video=stage.querySelector('video');
    const toggle=document.createElement('button'),large=document.createElement('button');
    toggle.className='toggle';
    large.className='enlarge';
    large.setAttribute('aria-label','放大查看'+video.getAttribute('aria-label'));
    large.innerHTML=icon('expand');
    stage.append(toggle,large);
    function sync(){
      toggle.innerHTML=icon(video.paused?'play':'pause')+(video.paused?'播放':'暂停');
      toggle.setAttribute('aria-label',toggle.textContent+video.getAttribute('aria-label'));
    }
    video.onplay=video.onpause=sync;
    video.onclick=toggle.onclick=()=>video.paused?play(video):video.pause();
    large.onclick=()=>expand(video);
    sync();
    play(video);
  }
  if($('watch'))$('watch').onclick=()=>expand(document.querySelector('video'),true);
  if($('proof'))$('proof').onclick=()=>showImage($('proof').querySelector('img').src,'要换的只有搜索词');
  if($('workshop'))for(const [file,title] of workshop){
    const button=document.createElement('button');
    button.innerHTML='<img loading="lazy" src="assets/cardforge-shots/thumb-'+file+'.png" alt=""><span>'+title+icon('external')+'</span>';
    button.onclick=()=>showImage('assets/cardforge-shots/'+file+'.png',title);
    $('workshop').append(button);
  }
}

if(page==='demo')initDemo();
if($('viewer'))initViewer();
if(page==='resume')initResume();
