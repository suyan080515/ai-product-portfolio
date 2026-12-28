import {person} from './data/content.js';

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
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const link=(text,path,type='external')=>'<a class="plain" href="'+path+'" '+(!path.startsWith('https:')?'':'target="_blank" rel="noopener noreferrer"')+'>'+text+icon(type)+'</a>';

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

initResume()
