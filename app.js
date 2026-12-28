import {indexItems,games,workshop,safeguards,reportFile,metrics,tests,evidence,person} from './data/content.js';

const $=id=>document.getElementById(id);
const icons={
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
  ['demo','成品 Demo','亲自试玩 CardForge V4.2'],
  ['report','Kimi 体验报告','查看 Kimi 体验报告与优化 PRD'],
  ['resume','个人简历','查看个人简历']
];
const current=pages.findIndex(([id])=>id===page);
const [next,,summary]=pages[(current+1)%pages.length];
const reportUrl='assets/kimi-report/'+reportFile;
document.querySelector('.bar').innerHTML=`
    <div class="wrap toolbar">
      <a href="index.html" class="brand" aria-label="李智博，回到首页">
        <svg width="29" height="29" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="m1 9 15-7 15 7-15 7zM1 13l15 7 15-7v4l-15 7L1 17zM1 21l15 7 15-7v3l-15 7L1 24z"/></svg>
        李智博
      </a>
      <nav aria-label="作品集导航">${pages.map(([id,title])=>
        '<a href="'+id+'.html"'+(page===id?' aria-current="page"':'')+'>'+title+'</a>').join('')}</nav>
      <div class="tools">
        ${page==='report'?'<a class="btn primary" href="resume.html">查看个人简历</a>':'<a class="btn primary" href="'+reportUrl+'" download>下载体验报告</a>'}
        <a class="github" target="_blank" rel="noopener noreferrer" href="https://github.com/suyan080515">GitHub <i data-icon="external"></i></a>
      </div>
    </div>`;
document.querySelector('footer').innerHTML=`
  <a href="${next}.html" class="next"><strong>${next==='index'?'':'下一步 · '}${summary}</strong><i data-icon="arrow"></i></a>
  ${next==='index'?'<a class="plain" href="demo.html">直接试玩 CardForge V4.2 <i data-icon="arrow"></i></a>':''}`;
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const link=(text,path,type='external')=>'<a class="plain" href="'+path+'" '+(!path.startsWith('https:')?'':'target="_blank" rel="noopener noreferrer"')+'>'+text+icon(type)+'</a>';
if(page==='index')$('work-index').innerHTML=indexItems.map(([title,to])=>'<a href="'+to+'"><strong>'+title+'</strong>'+icon('arrow')+'</a>').join('');

// Tabs support direct selection, arrow keys and Home/End.
function tabs(name,labels,change){
  const bar=$(name+'-tabs'),panel=$(name+'-panel');
  let selected=-1;
  const items=labels.map((label,i)=>{
    const el=document.createElement('button');
    el.type='button';el.id=name+'-'+i;el.setAttribute('role','tab');
    el.setAttribute('aria-controls',panel.id);
    el.textContent=label;
    el.onclick=()=>activate(i);
    el.onkeydown=e=>{
      const next={ArrowLeft:(i+labels.length-1)%labels.length,ArrowRight:(i+1)%labels.length,Home:0,End:labels.length-1}[e.key];
      if(next!==undefined){e.preventDefault();items[next].focus();activate(next)}
    };
    bar.append(el);return el;
  });
  function activate(i){
    if(selected===i)return;
    selected=i;
    items.forEach((el,index)=>{el.setAttribute('aria-selected',String(i===index));el.tabIndex=i===index?0:-1});
    panel.setAttribute('aria-labelledby',items[i].id);
    change(i);
  }
  activate(0);
}

function initDemo(){
  $('safeguards').innerHTML=safeguards.map(([h,d])=>'<article><h4>'+h+'</h4><p>'+d+'</p></article>').join('');
  const frame=$('maker').querySelector('iframe'),stage=$('stage'),compact=matchMedia('(max-width:800px)');
  let chosen;
  const isLocalHost=['127.0.0.1','localhost'].includes(location.hostname);
  const preview=isLocalHost && location.port==='4380';
  const offline={online:false};
  function showMode(status){
    const online=!!(status.online && status.kimi?.configured);
    $('mode').dataset.online=String(online);
    $('mode').textContent=online?(status.ark?.configured?'实时模式 · Kimi + 火山方舟':'实时模式 · 已接入 Kimi'):'离线试玩模式 · 4 套成品与本地工坊';
    if(!chosen){
      $('rule').textContent=online?'生成、问答、改牌按模型用量计费。可点「Kimi 已连接」切换离线体验。':
        '任选一套原型，或试试「每出牌增加 7 点杂音」。';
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
      showCover();return;
    }
    stage.replaceChildren();
    stage.hidden=true;
    stage.style.removeProperty('height');
    $('reload').hidden=true;
    $('remix').textContent='返回原作';
    $('rule').textContent='正在改编《'+chosen.name+'》的初始牌组。通过冒险助手改牌，导出后即可独立分享。';
    const editor=document.createElement('iframe');
    editor.title='改编'+chosen.name;
    editor.src='assets/workshop/index.html?edit='+chosen.id;
    editor.onload=()=>attachWorkshop(editor);
    remix.hidden=false;
    remix.replaceChildren(editor);
    remix.scrollIntoView({block:'start'});
  };
  function mountGame(){
    if(!chosen||compact.matches)return;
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
  function showCover(){
    stage.style.removeProperty('height');
    stage.replaceChildren();
    $('reload').hidden=true;
    if(!chosen)return;
    const img=document.createElement('img');
    img.src='assets/covers/'+chosen.id+'.jpg';
    img.alt=chosen.name+'，开局手牌和对手';
    const control=document.createElement(compact.matches?'a':'button');
    control.className='cover';
    control.setAttribute('aria-label',compact.matches?'点击全屏试玩':'点击立即在页内试玩');
    if(compact.matches){
      control.href=$('separate').href;control.target='_blank';control.rel='noopener noreferrer';
    }else{
      control.innerHTML='<span class="btn primary">'+icon('play')+'点击立即在页内试玩</span>';
      control.onclick=mountGame;
    }
    control.prepend(img);
    stage.append(control);
  }
  $('reload').onclick=mountGame;
  compact.addEventListener('change',()=>{if(chosen&&remix.hidden)showCover()});
  tabs('game',['亲手做一局',...games.map(g=>g.name)],i=>{
    clearRemix();
    chosen=games[i-1];
    $('remix').hidden=!chosen;
    $('maker').hidden=!!chosen;
    stage.hidden=!chosen;
    $('rule').textContent=chosen?chosen.intro:'正在检查连接…';
    $('separate').href=chosen?'assets/demos/'+chosen.id+'.html':'assets/workshop/index.html';
    $('separate').querySelector('.desktop').textContent=chosen?'新窗口全屏试玩':'新窗口创作';
    $('separate').querySelector('.mobile').textContent=chosen?'点击全屏试玩':'全屏创作';
    showCover();
    if(!chosen){sizeMaker(frame);if(activeStatus)showMode(activeStatus)}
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

function initReport(){
  $('download').href=reportUrl;
  $('download').download=reportFile;
  $('metrics').innerHTML=metrics.map(([n,h])=>'<article><b>'+n+'</b><h4>'+h+'</h4></article>').join('');
  tabs('test',tests.map(t=>t.name),i=>{
    const {name,columns,rows}=tests[i];
    $('test-panel').innerHTML='<table aria-label="'+name+'"><thead><tr>'+columns.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(([site,task,status,tone,result])=>'<tr><th scope="row">'+site+'</th><td>'+task+'</td><td><span class="badge '+tone+'">'+status+'</span></td><td>'+result+'</td></tr>').join('')+'</tbody></table>';
  });

  initProposals();
}

function initGallery(){
  const dialog=$('viewer');
  const lightBody=dialog.querySelector('.light-body');
  function gallery(id,list,path){
    list.forEach(([file,title])=>{
      const b=document.createElement('button');
      const src='assets/'+path+'/'+file+'.png';
      const isDetail=id==='workshop',focus=isDetail||/^fig[456]_/.test(file);
      const thumb=focus?'assets/'+path+'/thumb-'+file+'.png':src;
      b.dataset.shot=file.split('_')[0];
      b.innerHTML='<span class="pic"><img loading="lazy" src="'+thumb+'" alt="'+title+'"></span><span class="legend"><strong>'+title+'</strong>'+icon('external')+'</span>';
      b.onclick=()=>{
        $('caption').textContent=title;
        const image=new Image();
        image.id='full-img';image.alt=title;image.src=src;
        image.onclick=toggleZoom;
        lightBody.replaceChildren(image);
        lightBody.scrollTo(0,0);
        dialog.showModal();
      };
      $(id).append(b);
    });
  }
  if(page==='demo')gallery('workshop',workshop,'cardforge-shots');
  else gallery('evidence',evidence,'kimi-report');
  $('close').onclick=()=>dialog.close();
  dialog.onclick=e=>{if(e.target===dialog||e.target.matches('.light-body'))dialog.close()};
  dialog.onclose=()=>dialog.classList.remove('zoomed');
  $('zoom').onclick=toggleZoom;
  function toggleZoom(){
    dialog.classList.toggle('zoomed');lightBody.scrollTo(0,0);
  };

}
function initProposals(){
  function choice(id,feedback){
    const group=$(id),buttons=[...group.querySelectorAll('button')];
    buttons.forEach((button,i)=>button.onclick=()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      group.querySelector('output').textContent=feedback[i];
    });
    buttons[0].click();
  }
  choice('tracking',['录制中 · 搜索和筛选已记录。','继续录制 · 已跟进新标签，选集操作计入本次任务。','录制已暂停，私人页面上的操作不会保存。']);
  choice('schedule',['可定时 · 每周一只读检索并生成摘要。','定时已禁用 · 提交表单需要本人确认。']);
  function expandTarget(){
    const target=document.getElementById(location.hash.slice(1));
    if(target?.matches('#proposals details')){
      target.open=true;
      target.scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('hashchange',expandTarget);
  expandTarget();
  const chips=[...$('strategy').querySelectorAll('button')];
  chips.forEach((chip,i)=>chip.onclick=()=>{
    chips.forEach(other=>other.setAttribute('aria-pressed',String(other===chip)));
    $('strategy').querySelector('output').textContent=[
      '按下载量打开当前第一名。无需填写模型名。',
      '锁定 Qwen/Qwen3-14B，即使排名变化也打开它。',
      '回放前询问目标名称。新增必填参数 target_model。'
    ][i];
  });
  chips[0].click();
  for(const id of ['allow','deny'])$(id).onclick=()=>{
    $('approve').querySelector('output').textContent=id==='allow'?'已放行本次搜索与筛选。提交或删除仍需单独确认。':'已拒绝，本次任务停止。';
    for(const other of ['allow','deny'])$(other).setAttribute('aria-pressed',String(id===other));
  };
  $('shortcut').onsubmit=e=>{
    e.preventDefault();
    const a=$('keywords').value.trim(),b=$('request').value.trim();
    e.currentTarget.querySelector('output').textContent=a?'在 arXiv 标题中搜索「'+a+'」 → 打开结果'+(b?' → '+b:''):'请填写关键词。';
  };

}
function initResume(){
  const {name,email,phone,github,intro,partTime,projects,campus}=person;
  const paragraphs=rows=>rows.map(([h,d])=>'<p><b>'+h+'</b>'+d+'</p>').join('');
  const contacts=[
    phone && '<a href="tel:'+phone+'">'+icon('call')+phone+'</a>',
    email && '<a href="mailto:'+email+'">'+icon('mail')+email+'</a>',
    link(github.slice(8),github)
  ].filter(Boolean).join('');
  $('cv').innerHTML=
    '<div class="profile"><img alt="'+name+'" width="88" height="110" src="assets/profile/avatar.png" loading="lazy"><div><h3>'+name+'</h3><p>湖南师范大学　人工智能 · 本科　2025 级</p><div class="contacts">'+contacts+'</div></div></div>'+
    '<div class="cv-intro">'+paragraphs(intro)+'</div>'+
    '<h3>实践与兼职经历</h3><article id="youmind"><div class="row"><h4>'+partTime.name+'<span>'+partTime.role+'</span></h4><span>'+partTime.date+'</span></div><p>'+partTime.body+'</p></article>'+
    '<h3>核心项目经历</h3>'+projects.map(pr=>'<article'+(pr.id?' id="'+pr.id+'"':'')+'><div class="row"><h4>'+pr.name+(pr.sub?'<span>'+pr.sub+'</span>':'')+'</h4><span>'+(pr.role?pr.role+' · ':'')+pr.date+(pr.link?link(pr.action,pr.link,pr.link.startsWith('https:')?'external':'arrow'):'')+'</span></div><p>'+pr.body+'</p>'+(pr.features?'<div class="features">'+paragraphs(pr.features)+'</div>':'')+'</article>').join('')+
    '<h3>校园实践</h3><article>'+paragraphs(campus)+'</article>';
  $('print').onclick=()=>window.print();

  if(['#qilu','#youmind'].includes(location.hash))$(location.hash.slice(1)).scrollIntoView({behavior:'instant'});
}

if(page==='demo')initDemo();
if(page==='report')initReport();
if($('viewer'))initGallery();
if(page==='resume')initResume();