(function(){
  var d=document,root=d.documentElement;
  function lang(l){
    root.lang=l==='hi'?'hi-Latn':'en';
    d.querySelectorAll('[data-hi]').forEach(function(e){
      if(e.dataset.en===undefined)e.dataset.en=e.innerHTML;
      e.innerHTML=l==='hi'?e.dataset.hi:e.dataset.en;
    });
    d.querySelectorAll('.lang button').forEach(function(b){b.setAttribute('aria-pressed',String(b.value===l));});
    try{localStorage.setItem('lang',l);}catch(x){}
    d.querySelectorAll('video').forEach(subs);
  }
  function subs(v){
    if(v.dataset.cc)return;
    var hi=root.lang!=='en';
    [].forEach.call(v.textTracks,function(k){k.mode=(k.language.indexOf('hi')===0)===hi?'showing':'disabled';});
  }
  d.querySelectorAll('.lang button').forEach(function(b){b.addEventListener('click',function(){
    lang(b.value);
    if(/[?&]lang=/.test(location.search))history.replaceState(null,'',location.pathname+location.hash);
  });});
  var want=new URLSearchParams(location.search).get('lang');
  if(!want){try{want=localStorage.getItem('lang');}catch(x){}}
  if(want==='hi')lang('hi');else d.querySelectorAll('video').forEach(subs);

  function see(o){
    var r=o.getBoundingClientRect();
    if(r.top>innerHeight*.55||r.bottom<80)o.scrollIntoView({block:r.height>innerHeight*.8?'start':'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  }
  d.querySelectorAll('[role=tablist]').forEach(function(list){
    var tabs=[].slice.call(list.querySelectorAll('[role=tab]'));
    function pick(t,focus){
      tabs.forEach(function(x){var on=x===t;x.setAttribute('aria-selected',String(on));x.tabIndex=on?0:-1;d.getElementById(x.getAttribute('aria-controls')).hidden=!on;});
      if(focus)t.focus();
    }
    function show(t){see(d.getElementById(t.getAttribute('aria-controls')));}
    tabs.forEach(function(t,i){
      t.addEventListener('click',function(){pick(t);show(t);});
      t.addEventListener('keydown',function(e){
        var n=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:e.key==='Home'?0:e.key==='End'?tabs.length-1:null;
        if(n===null)return;e.preventDefault();pick(tabs[(n+tabs.length)%tabs.length],true);
      });
    });
  });
  var rail=d.querySelector('.tags');if(rail)rail.classList.add('ready');

  var qs=[].slice.call(d.querySelectorAll('.qs button')),narrow=matchMedia('(max-width:900px)'),home=qs.length&&d.getElementById('a0').parentNode;
  function ans(b){return d.getElementById(b.getAttribute('aria-controls'));}
  function place(){qs.forEach(function(b){var o=ans(b);if(narrow.matches)b.after(o);else home.appendChild(o);});}
  if(qs.length){place();if(narrow.addEventListener)narrow.addEventListener('change',place);}
  qs.forEach(function(b){b.addEventListener('click',function(){
    qs.forEach(function(x){var on=x===b;x.setAttribute('aria-pressed',String(on));ans(x).hidden=!on;});
    var y=b.getBoundingClientRect().top;
    if(narrow.matches){if(y<0||y>innerHeight*.6)b.scrollIntoView({block:'start'});}else see(ans(b));
  });});

  var vs=[].slice.call(d.querySelectorAll('video')),net=navigator.connection||{};
  function light(v){
    if(v.dataset.small)return;v.dataset.small='1';
    var t=v.currentTime,go=!v.paused,modern=v.canPlayType('video/mp4; codecs="av01.0.04M.08, opus"');
    v.src='/assets/'+v.dataset.name+(modern?'-light-av1.mp4':'-light.mp4');v.load();
    if(t)v.addEventListener('loadedmetadata',function(){v.currentTime=t;},{once:true});
    if(go){var p=v.play();if(p&&p.catch)p.catch(function(){});}
    var b=d.querySelector('.lighter[aria-controls="'+v.id+'"]');if(b)b.hidden=true;
  }
  vs.forEach(function(v){
    var stops=0,timer;
    v.textTracks.addEventListener('change',function(){
      if(v.paused&&!v.currentTime)return;
      var on=[].filter.call(v.textTracks,function(k){return k.mode==='showing';})[0],hi=root.lang!=='en';
      if(!on||(on.language.indexOf('hi')===0)!==hi)v.dataset.cc='1';
    });
    v.addEventListener('play',function(){vs.forEach(function(o){if(o!==v)o.pause();});});
    v.addEventListener('waiting',function(){
      if(v.seeking||!v.played.length||v.currentTime<1)return;
      stops++;clearTimeout(timer);
      if(stops>1)light(v);else timer=setTimeout(function(){if(!v.paused&&v.readyState<3)light(v);},2500);
    });
    v.addEventListener('playing',function(){clearTimeout(timer);});
    if(net.saveData||/2g/.test(net.effectiveType||'')||net.downlink<.3)light(v);
  });
  addEventListener('load',function(){setTimeout(function(){vs.forEach(function(v){if(v.preload==='none')v.preload='metadata';});},1200);});
  d.querySelectorAll('.lighter').forEach(function(b){b.addEventListener('click',function(){var v=d.getElementById(b.getAttribute('aria-controls'));light(v);v.play();});});
  d.querySelectorAll('[data-play]').forEach(function(a){a.addEventListener('click',function(e){
    var v=a.dataset.video?d.getElementById(a.dataset.video):vs[0];
    if(!v)return;e.preventDefault();v.scrollIntoView({block:'center'});
    var t=+a.dataset.play;
    if(v.readyState)v.currentTime=t;else v.addEventListener('loadedmetadata',function(){v.currentTime=t;},{once:true});
    v.play();
  });});
  var stick=d.querySelector('.stick');
  if(stick&&'IntersectionObserver' in window){
    var shown={},io=new IntersectionObserver(function(list){
      list.forEach(function(e){shown[e.target.id||'hero']=e.isIntersecting;});
      var on=!shown.hero&&!shown.sale&&!shown.contact;
      stick.classList.toggle('on',on);d.body.classList.toggle('sticky-room',on);
    });
    ['.hero','#sale','#contact'].forEach(function(s){var e=d.querySelector(s);if(e)io.observe(e);});
  }
})();
