// TMDB-powered Netflix clone (client-side demo)
const API_KEY = "9baed4c9886f86fba9cb315138dfa78e";
const IMG_BASE = 'https://image.tmdb.org/t/p/original';
const POSTER_BASE = 'https://image.tmdb.org/t/p/w500';

if(!API_KEY || API_KEY.includes('REPLACE')){
  console.warn('TMDB API  KEY.');
  // still continue but will show messages
}

async function fetchFromTMDB(path, params={}){
  const url = new URL(`https://api.themoviedb.org/3${path}`);
  url.searchParams.set('api_key', API_KEY);
  Object.keys(params).forEach(k => url.searchParams.set(k, params[k]));
  const res = await fetch(url.toString());
  if(!res.ok) throw new Error('TMDB fetch failed: ' + res.status);
  return res.json();
}

function el(tag, cls){ const e = document.createElement(tag); if(cls) e.className = cls; return e; }

function createCard(item, large=false, isTv=false){
  const card = el('div','card' + (large ? ' card--large' : ''));
  const img = el('img');
  const path = item.poster_path || item.backdrop_path;
  img.src = path ? (POSTER_BASE + path) : 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="%23222"/><text x="50%" y="50%" font-size="20" text-anchor="middle" fill="%23fff">No Image</text></svg>';
  img.alt = item.title || item.name || 'Poster';
  card.appendChild(img);

  const meta = el('div','meta');
  meta.textContent = (item.title || item.name) + ' • ' + (item.release_date || item.first_air_date || '');
  card.appendChild(meta);

  card.addEventListener('click', ()=> openModal(item, isTv));
  return card;
}

async function setHeroFrom(item){
  const hero = document.getElementById('hero');
  const title = document.getElementById('hero-title');
  const overview = document.getElementById('hero-overview');

  const backdrop = item.backdrop_path ? (IMG_BASE + item.backdrop_path) : '';
  if(backdrop) hero.style.backgroundImage = `url('${backdrop}')`;
  title.textContent = item.title || item.name || 'Untitled';
  overview.textContent = item.overview || '';
  document.getElementById('playBtn').onclick = () => openModal(item, item.media_type === 'tv');
  document.getElementById('moreBtn').onclick = () => openModal(item, item.media_type === 'tv');
}

async function openModal(item, isTv=false){
  const modal = document.getElementById('modal');
  const body = document.getElementById('modalBody');
  body.innerHTML = '<p>Loading...</p>';

  // fetch videos
  const type = isTv ? 'tv' : (item.media_type === 'tv' ? 'tv' : 'movie');
  try{
    const data = await fetchFromTMDB(`/${type}/${item.id}/videos`);
    let trailer = data.results && data.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
    if(!trailer) trailer = data.results && data.results.find(v => v.site === 'YouTube');
    body.innerHTML = '';
    const h = el('h2'); h.textContent = item.title || item.name;
    body.appendChild(h);
    const p = el('p'); p.textContent = item.overview || '';
    body.appendChild(p);

    if(trailer){
      const iframeWrap = el('div');
      iframeWrap.style.position='relative';
      iframeWrap.style.paddingTop='56.25%';
      const iframe = document.createElement('iframe');
      iframe.src = `https://www.youtube.com/embed/${trailer.key}?autoplay=1&rel=0`;
      iframe.style.position='absolute';
      iframe.style.top='0'; iframe.style.left='0'; iframe.style.width='100%'; iframe.style.height='100%';
      iframe.setAttribute('frameborder','0');
      iframe.setAttribute('allow','autoplay; encrypted-media; picture-in-picture');
      iframeWrap.appendChild(iframe);
      body.appendChild(iframeWrap);
    } else {
      const noVid = el('p'); noVid.textContent = 'No trailer available.';
      body.appendChild(noVid);
    }

    // info row
    const info = el('p'); info.style.marginTop='8px'; info.style.color='#bdbdbd';
    info.textContent = 'Rating: ' + (item.vote_average || 'N/A') + ' • Release: ' + (item.release_date || item.first_air_date || 'N/A');
    body.appendChild(info);

  }catch(err){
    body.innerHTML = '<p>Failed to load trailer or details. ' + err.message + '</p>';
  }

  modal.setAttribute('aria-hidden','false');
}

function closeModal(){ document.getElementById('modal').setAttribute('aria-hidden','true'); }

document.getElementById('closeModal').addEventListener('click', closeModal);

async function populate(){
  if(!API_KEY || API_KEY.includes('REPLACE')){
    // Show demo text in rows explaining how to set API key
    const rows = ['row-trending','row-popular','row-toprated'];
    rows.forEach(id => {
      const elRow = document.getElementById(id);
      elRow.innerHTML = '<div style="color:#ddd;padding:20px">TMDB API key not set. Open <code>app.js</code> and set <code>const API_KEY</code> with your key to load real data.</div>';
    });
    document.getElementById('hero-title').textContent = 'Insert your TMDB API key in app.js';
    return;
  }

  try{
    // Trending (week)
    const trending = await fetchFromTMDB('/trending/all/week');
    const tRow = document.getElementById('row-trending');
    tRow.innerHTML = '';
    trending.results.slice(0,10).forEach((item,i)=> tRow.appendChild(createCard(item, i===0)));

    // Popular movies
    const popular = await fetchFromTMDB('/movie/popular',{language:'en-US',page:1});
    const pRow = document.getElementById('row-popular');
    pRow.innerHTML='';
    popular.results.slice(0,10).forEach((item,i)=> pRow.appendChild(createCard(item,false)));

    // Top rated
    const top = await fetchFromTMDB('/movie/top_rated',{language:'en-US',page:1});
    const topRow = document.getElementById('row-toprated');
    topRow.innerHTML='';
    top.results.slice(0,10).forEach((item,i)=> topRow.appendChild(createCard(item,i===0)));

    // set hero - pick a random trending item
    if(trending.results && trending.results.length>0){
      const featured = trending.results[Math.floor(Math.random()*trending.results.length)];
      await setHeroFrom(featured);
    }
  }catch(err){
    console.error(err);
    const rows = ['row-trending','row-popular','row-toprated'];
    rows.forEach(id => {
      const elRow = document.getElementById(id);
      elRow.innerHTML = '<div style="color:#ddd;padding:20px">Failed to load data. Check console for details.</div>';
    });
    document.getElementById('hero-title').textContent = 'Failed to load TMDB data';
  }
}

// search support
document.getElementById('search').addEventListener('keydown', async (e)=>{
  if(e.key === 'Enter'){
    const q = e.target.value.trim();
    if(!q) return;
    try{
      const results = await fetchFromTMDB('/search/multi',{query:q,page:1});
      const target = document.getElementById('row-trending');
      target.innerHTML = '';
      results.results.slice(0,12).forEach(r => target.appendChild(createCard(r,false,r.media_type==='tv')));
      document.getElementById('hero-title').textContent = 'Search: ' + q;
      document.getElementById('hero-overview').textContent = '';
    }catch(err){
      alert('Search failed: ' + err.message);
    }
  }
});

// init
populate();
