// Small interactions: reveal-on-scroll and dynamic year.
const siteNav=document.querySelector('.nav');
const menuToggle=document.querySelector('.nav-menu-toggle');
if(siteNav&&menuToggle){
  const closeMenu=()=>{
    siteNav.classList.remove('is-mobile-open');
    menuToggle.setAttribute('aria-expanded','false');
    menuToggle.setAttribute('aria-label','Open navigation');
    document.body.classList.remove('menu-open');
  };
  menuToggle.addEventListener('click',()=>{
    const opening=!siteNav.classList.contains('is-mobile-open');
    siteNav.classList.toggle('is-mobile-open',opening);
    menuToggle.setAttribute('aria-expanded',String(opening));
    menuToggle.setAttribute('aria-label',opening?'Close navigation':'Open navigation');
    document.body.classList.toggle('menu-open',opening);
  });
  siteNav.querySelectorAll('nav a').forEach(link=>link.addEventListener('click',closeMenu));
  window.addEventListener('resize',()=>{if(window.innerWidth>800)closeMenu();});
}

document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
    const target=document.querySelector(a.getAttribute('href'));
    if(target){e.preventDefault();target.scrollIntoView({behavior:'smooth'});}
  });
});
const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}
  });
},{threshold:.12});
document.querySelectorAll('.project,.cap,.about-copy,.statement h2,.section-head').forEach(el=>{
  el.classList.add('reveal'); observer.observe(el);
});

document.querySelectorAll('[data-carousel]').forEach(carousel=>{
  carousel.querySelectorAll('[data-direction]').forEach(button=>{
    button.addEventListener('click',()=>{
      const track=button.closest('.carousel-group')?.querySelector('.video-carousel')||button.closest('.gallery-panel')?.querySelector('.video-carousel')||carousel.querySelector('.video-carousel');
      if(!track)return;
      const direction=button.dataset.direction==='next'?1:-1;
      track.scrollBy({left:track.clientWidth*.8*direction,behavior:'smooth'});
    });
  });
});

// Open playable work in an immersive viewer with familiar video controls.
const openVideoLightbox=({title,type,src,videoId,start=0,poster='',portrait=false})=>{
  document.querySelector('.video-lightbox')?.remove();
  const lightbox=document.createElement('div');
  lightbox.className=`video-lightbox${portrait?' is-portrait':''}`;
  lightbox.setAttribute('role','dialog');
  lightbox.setAttribute('aria-modal','true');
  lightbox.setAttribute('aria-label',title||'Video player');
  const stage=document.createElement('div');
  stage.className='video-lightbox-stage';
  if(poster){
    const backdrop=document.createElement('img');
    backdrop.className='video-lightbox-backdrop';
    backdrop.src=poster;
    backdrop.alt='';
    backdrop.setAttribute('aria-hidden','true');
    stage.appendChild(backdrop);
  }
  const close=document.createElement('button');
  close.className='video-lightbox-close';
  close.type='button';
  close.setAttribute('aria-label','Close video');
  close.textContent='×';
  if(type==='youtube'){
    const iframe=document.createElement('iframe');
    iframe.title=title||'YouTube video';
    iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen=true;
    iframe.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&controls=1&rel=0&playsinline=1&start=${start}`;
    iframe.className='video-lightbox-media';
    stage.appendChild(iframe);
  }else if(type==='x'){
    const iframe=document.createElement('iframe');
    iframe.title=title||'Sutton United video';
    iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen=true;
    iframe.src=`https://platform.twitter.com/embed/Tweet.html?id=${encodeURIComponent(videoId)}&theme=dark`;
    iframe.className='video-lightbox-media';
    stage.appendChild(iframe);
  }else{
    const video=document.createElement('video');
    video.src=src;
    video.poster=poster;
    video.controls=true;
    video.autoplay=true;
    video.playsInline=true;
    video.setAttribute('playsinline','');
    video.setAttribute('referrerpolicy','no-referrer');
    video.className='video-lightbox-media';
    stage.appendChild(video);
  }
  const closeLightbox=()=>{
    document.removeEventListener('keydown',handleKey);
    lightbox.remove();
    document.body.classList.remove('video-modal-open');
  };
  const handleKey=event=>{if(event.key==='Escape')closeLightbox();};
  close.addEventListener('click',closeLightbox);
  lightbox.addEventListener('click',event=>{if(event.target===lightbox)closeLightbox();});
  document.addEventListener('keydown',handleKey);
  lightbox.append(stage,close);
  document.body.appendChild(lightbox);
  document.body.classList.add('video-modal-open');
  close.focus();
};

document.addEventListener('click',event=>{
  const link=event.target.closest('.social-post-card a[href*="/status/"]');
  if(!link)return;
  const match=link.href.match(/\/status\/(\d+)/);
  if(!match)return;
  event.preventDefault();
  event.stopPropagation();
  const title=link.closest('.social-post-card')?.querySelector('.social-post-label')?.textContent.trim()||link.textContent.trim()||'Sutton United social media video';
  openVideoLightbox({title,type:'x',videoId:match[1],portrait:true});
},true);

document.querySelectorAll('.video-card[href*="youtube.com/watch"]').forEach(card=>{
  card.addEventListener('click',event=>{
    event.preventDefault();
    const url=new URL(card.href);
    const videoId=url.searchParams.get('v');
    if(!videoId)return;
    openVideoLightbox({
      title:card.querySelector('span')?.textContent.trim()||'YouTube video',
      type:'youtube',
      videoId,
      start:parseInt(url.searchParams.get('t'),10)||0,
      poster:card.querySelector('img')?.currentSrc||card.querySelector('img')?.src||''
    });
  });
});

// Replace full X post cards with direct, dependable video players and a branded play control.
const socialFallbackPosters={
  '2100592660301926511':'https://pbs.twimg.com/amplify_video_thumb/2100591856966864897/img/Wc3T9hBx9huj0w6e?format=webp&name=medium',
  '2100177878356742593':'https://pbs.twimg.com/amplify_video_thumb/2100156489176412160/img/4MbFTaFiAz7EUreF?format=webp&name=medium'
};
const createNativeSocialPlayer=({title,src,poster,onError})=>{
  const player=document.createElement('div');
  player.className='social-video-player';
  const video=document.createElement('video');
  video.className='social-video-embed';
  video.src=src;
  video.poster=poster||'';
  video.referrerPolicy='no-referrer';
  video.setAttribute('referrerpolicy','no-referrer');
  video.preload='metadata';
  video.controls=false;
  video.playsInline=true;
  video.setAttribute('playsinline','');
  video.setAttribute('aria-label',title);
  const play=document.createElement('button');
  play.className='social-video-play';
  play.type='button';
  play.setAttribute('aria-label',`Play ${title}`);
  play.innerHTML='<span aria-hidden="true">▶</span>';
  const openPlayer=()=>openVideoLightbox({title,type:'video',src,poster,portrait:true});
  play.addEventListener('click',openPlayer);
  video.addEventListener('click',openPlayer);
  if(window.matchMedia('(hover: hover) and (pointer: fine)').matches){
    player.addEventListener('mouseenter',()=>{
      video.muted=true;
      video.play().catch(()=>{});
    });
    player.addEventListener('mouseleave',()=>video.pause());
  }
  video.addEventListener('play',()=>player.classList.add('is-playing'));
  video.addEventListener('pause',()=>player.classList.remove('is-playing'));
  video.addEventListener('ended',()=>player.classList.remove('is-playing'));
  if(onError)video.addEventListener('error',onError,{once:true});
  player.append(video,play);
  return player;
};
document.querySelectorAll('.social-post-card .twitter-tweet').forEach(tweet=>{
  const link=tweet.querySelector('a[href*="/status/"]');
  const match=link?.href.match(/\/status\/(\d+)/);
  const source=match&&window.SOCIAL_VIDEO_SOURCES?.[match[1]];
  if(!match)return;
  let player=document.createElement('div');
  player.className='social-video-player';
  const makeXFallback=()=>{
    if(player.classList.contains('is-x-link'))return;
    player.replaceChildren();
    player.classList.add('is-x-link');
    const title=tweet.closest('.social-post-card')?.querySelector('.social-post-label')?.textContent.trim()||'Sutton United social media video';
    const poster=source?.poster||socialFallbackPosters[match[1]];
    if(poster)player.style.backgroundImage=`url("${poster}")`;
    const fallbackPlay=document.createElement('button');
    fallbackPlay.className='social-video-play';
    fallbackPlay.type='button';
    fallbackPlay.setAttribute('aria-label',`Open ${title}`);
    fallbackPlay.innerHTML='<span aria-hidden="true">▶</span>';
    fallbackPlay.addEventListener('click',()=>openVideoLightbox({
      title,
      type:'x',
      videoId:match[1],
      poster,
      portrait:true
    }));
    player.append(fallbackPlay);
  };
  if(!source){
    tweet.replaceWith(player);
    makeXFallback();
    return;
  }
  const title=tweet.closest('.social-post-card')?.querySelector('.social-post-label')?.textContent.trim()||'Sutton United social media video';
  player=createNativeSocialPlayer({title,src:source.src,poster:source.poster,onError:makeXFallback});
  tweet.replaceWith(player);
});

// Locally hosted clips use the exact same player path as every direct X video.
document.querySelectorAll('.social-post-card[data-local-video]').forEach(card=>{
  const title=card.getAttribute('aria-label')||'Sutton United social media video';
  card.appendChild(createNativeSocialPlayer({
    title,
    src:card.dataset.localVideo,
    poster:card.dataset.localPoster||''
  }));
});

// Use the same direct sources for the muted decorative homepage reel.
document.querySelectorAll('.hero-social-card iframe').forEach(frame=>{
  const match=frame.src.match(/\/tweet\/(\d+)/);
  const source=match&&window.SOCIAL_VIDEO_SOURCES?.[match[1]];
  if(!source)return;
  const video=document.createElement('video');
  video.src=source.src;
  video.poster=source.poster;
  video.referrerPolicy='no-referrer';
  video.setAttribute('referrerpolicy','no-referrer');
  video.autoplay=true;
  video.muted=true;
  video.defaultMuted=true;
  video.setAttribute('muted','');
  video.loop=true;
  video.playsInline=true;
  video.preload='metadata';
  video.setAttribute('aria-hidden','true');
  video.tabIndex=-1;
  frame.replaceWith(video);
  video.play().catch(()=>{});
});

// On devices with a real hover pointer, preview YouTube interviews in place.
if(window.matchMedia('(hover: hover) and (pointer: fine)').matches){
  document.querySelectorAll('.video-card[href*="youtube.com/watch"]').forEach(card=>{
    let preview;
    const startPreview=()=>{
      if(preview)return;
      const url=new URL(card.href);
      const videoId=url.searchParams.get('v');
      const start=parseInt(url.searchParams.get('t'),10)||0;
      if(!videoId)return;
      preview=document.createElement('iframe');
      preview.className='video-hover-preview';
      preview.title=`${card.textContent.trim()} video preview`;
      preview.allow='autoplay; encrypted-media; picture-in-picture';
      preview.allowFullscreen=true;
      preview.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&mute=1&playsinline=1&controls=0&rel=0&start=${start}`;
      card.classList.add('is-previewing');
      card.appendChild(preview);
    };
    const stopPreview=()=>{
      if(!preview)return;
      preview.remove();
      preview=undefined;
      card.classList.remove('is-previewing');
    };
    card.addEventListener('mouseenter',startPreview);
    card.addEventListener('mouseleave',stopPreview);
  });
}

// Mobile and touch devices autoplay YouTube work silently as each card enters view.
if(window.matchMedia('(hover: none), (pointer: coarse)').matches){
  const autoplayCards=[...document.querySelectorAll('.video-card[href*="youtube.com/watch"]')];
  const makePreview=card=>{
    if(card.querySelector('.video-hover-preview'))return;
    const url=new URL(card.href);
    const videoId=url.searchParams.get('v');
    const start=parseInt(url.searchParams.get('t'),10)||0;
    if(!videoId)return;
    const preview=document.createElement('iframe');
    preview.className='video-hover-preview';
    preview.title=`${card.querySelector('span')?.textContent.trim()||'Video'} autoplay preview`;
    preview.allow='autoplay; encrypted-media; picture-in-picture';
    preview.allowFullscreen=true;
    preview.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&mute=1&playsinline=1&controls=0&rel=0&loop=1&playlist=${encodeURIComponent(videoId)}&start=${start}`;
    card.classList.add('is-previewing');
    card.appendChild(preview);
  };
  const stopPreview=card=>{
    card.querySelector('.video-hover-preview')?.remove();
    card.classList.remove('is-previewing');
  };
  const autoplayObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>entry.isIntersecting?makePreview(entry.target):stopPreview(entry.target));
  },{threshold:.62});
  autoplayCards.forEach(card=>autoplayObserver.observe(card));
}

document.querySelectorAll('[data-filter-gallery]').forEach(gallery=>{
  const filters=[...gallery.querySelectorAll(':scope > .gallery-filters [data-filter]')];
  const panels=[...gallery.querySelectorAll(':scope > .gallery-panel')];
  const loadPanelImages=panel=>{
    panel.querySelectorAll('img[loading="lazy"]').forEach(image=>{
      image.loading='eager';
      image.decode?.().catch(()=>{});
    });
  };
  panels.filter(panel=>!panel.hidden).forEach(loadPanelImages);
  filters.forEach(filter=>{
    filter.addEventListener('click',()=>{
      filters.forEach(item=>{
        const active=item===filter;
        item.classList.toggle('is-active',active);
        item.setAttribute('aria-selected',String(active));
      });
      panels.forEach(panel=>{
        const active=panel.dataset.panel===filter.dataset.filter;
        panel.hidden=!active;
        panel.classList.toggle('is-active',active);
        if(active)loadPanelImages(panel);
      });
    });
  });
});

document.querySelectorAll('.club-letter-picker [data-letter-jump]').forEach(button=>{
  button.addEventListener('click',()=>{
    const picker=button.closest('.stadium-club-gallery');
    const track=picker?.querySelector('.stadium-club-filters');
    const target=[...(track?.querySelectorAll('[data-filter]')||[])].find(item=>item.textContent.trim().toUpperCase().startsWith(button.dataset.letterJump));
    if(!track||!target)return;
    track.scrollTo({left:Math.max(0,target.offsetLeft-track.offsetLeft),behavior:'smooth'});
    button.parentElement.querySelectorAll('button').forEach(item=>item.classList.toggle('is-active',item===button));
  });
});

// Stable click-to-open, natural-ratio viewer for photography and graphics.
const photoImages=[...document.querySelectorAll('.stadium-photo-grid .gallery-item img, .graphic-design-grid .graphic-gallery-item img')];
if(photoImages.length){
  const preview=document.createElement('div');
  preview.className='photo-hover-preview';
  preview.setAttribute('role','dialog');
  preview.setAttribute('aria-modal','true');
  preview.setAttribute('aria-hidden','true');
  const previewImage=document.createElement('img');
  const previewClose=document.createElement('button');
  previewClose.className='photo-preview-close';
  previewClose.type='button';
  previewClose.setAttribute('aria-label','Close image');
  previewClose.textContent='×';
  preview.append(previewImage,previewClose);
  document.body.appendChild(preview);
  let opening=false;
  const showPreview=async image=>{
    if(opening||preview.classList.contains('is-visible'))return;
    opening=true;
    const source=image.currentSrc||image.src;
    const preload=new Image();
    preload.src=source;
    try{await preload.decode();}catch(error){}
    previewImage.src=source;
    previewImage.alt=image.alt;
    preview.classList.add('is-visible');
    preview.setAttribute('aria-hidden','false');
    document.body.classList.add('image-modal-open');
    opening=false;
    previewClose.focus({preventScroll:true});
  };
  const hidePreview=()=>{
    preview.classList.remove('is-visible');
    preview.setAttribute('aria-hidden','true');
    document.body.classList.remove('image-modal-open');
    previewImage.removeAttribute('src');
    opening=false;
  };
  photoImages.forEach(image=>{
    const item=image.closest('.gallery-item, .graphic-gallery-item');
    item.tabIndex=0;
    item.setAttribute('role','button');
    item.setAttribute('aria-label',`Enlarge ${image.alt||'image'}`);
    item.addEventListener('pointerdown',()=>{if(!image.complete){const preload=new Image();preload.src=image.currentSrc||image.src;}});
    item.addEventListener('click',event=>{event.preventDefault();showPreview(image);});
    item.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();showPreview(image);}});
  });
  previewClose.addEventListener('click',hidePreview);
  preview.addEventListener('click',event=>{if(event.target===preview)hidePreview();});
  document.addEventListener('keydown',event=>{if(event.key==='Escape')hidePreview();});
}

// Give long pages a discreet, keyboard-accessible route back to the top.
const backToTop=document.createElement('button');
backToTop.className='back-to-top';
backToTop.type='button';
backToTop.setAttribute('aria-label','Back to top');
backToTop.innerHTML='<span aria-hidden="true">↑</span> Back to top';
document.body.appendChild(backToTop);
const updateBackToTop=()=>backToTop.classList.toggle('is-visible',window.scrollY>Math.max(650,window.innerHeight*.75));
window.addEventListener('scroll',updateBackToTop,{passive:true});
backToTop.addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
updateBackToTop();

const aboutToggle=document.querySelector('.about-toggle');
const aboutMore=document.querySelector('#about-more');
if(aboutToggle&&aboutMore){
  aboutToggle.addEventListener('click',()=>{
    const isOpen=aboutToggle.getAttribute('aria-expanded')==='true';
    aboutToggle.setAttribute('aria-expanded',String(!isOpen));
    aboutMore.hidden=isOpen;
    aboutToggle.innerHTML=isOpen?'Read more <span>↓</span>':'Read less <span>↑</span>';
  });
}

// Use each club article's own Open Graph feature image instead of a page screenshot.
document.querySelectorAll('.written-article').forEach(article=>{
  const link=article.querySelector('.written-read-more');
  const image=article.querySelector('img');
  if(!link||!image)return;
  image.addEventListener('error',()=>{
    image.remove();
    article.classList.add('without-image');
  },{once:true});
  if(link.hostname.endsWith('suttonunited.net')||link.hostname.endsWith('borehamwoodfootballclub.co.uk')){
    image.src=`https://api.microlink.io/?url=${encodeURIComponent(link.href)}&embed=image.url`;
  }
});

const heroCarousel=document.querySelector('[data-hero-carousel]');
if(heroCarousel){
  const track=heroCarousel.querySelector('.hero-carousel-track');
  const slides=[...track.querySelectorAll('img')];
  const firstClone=slides[0].cloneNode(true);
  const lastClone=slides[slides.length-1].cloneNode(true);
  firstClone.classList.add('hero-loop-clone','hero-loop-first-clone');
  lastClone.classList.add('hero-loop-clone','hero-loop-last-clone');
  firstClone.setAttribute('aria-hidden','true');
  lastClone.setAttribute('aria-hidden','true');
  firstClone.alt='';
  lastClone.alt='';
  track.appendChild(firstClone);
  track.appendChild(lastClone);
  track.style.scrollBehavior='auto';
  track.scrollLeft=track.clientWidth;
  requestAnimationFrame(()=>track.style.removeProperty('scroll-behavior'));
  let wrapTimer;
  let resetting=false;
  track.addEventListener('scroll',()=>{
    if(resetting)return;
    clearTimeout(wrapTimer);
    wrapTimer=setTimeout(()=>{
      const current=Math.round(track.scrollLeft/track.clientWidth);
      if(current>=slides.length+1||current<=0){
        resetting=true;
        track.style.scrollBehavior='auto';
        track.scrollLeft=track.clientWidth*(current<=0?slides.length:1);
        requestAnimationFrame(()=>{
          track.style.removeProperty('scroll-behavior');
          resetting=false;
        });
      }
    },120);
  },{passive:true});
  heroCarousel.querySelectorAll('[data-hero-direction]').forEach(button=>{
    button.addEventListener('click',()=>{
      const direction=button.dataset.heroDirection==='next'?1:-1;
      const current=Math.round(track.scrollLeft/track.clientWidth);
      const target=Math.max(0,Math.min(current+direction,slides.length+1));
      track.scrollTo({left:track.clientWidth*target,behavior:'smooth'});
    });
  });
}
