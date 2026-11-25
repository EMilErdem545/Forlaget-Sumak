/* Fælles header, footer, kurv, slideshow og interaktion */
(function(){
  const page = document.body.dataset.page;
  const F = SUMAK.forlag;
  const nav = [["index.html","Forside","home"],["esme.html","Esme – roman","esme"],["forfatter.html","Forfatteren","author"],["kontakt.html","Forlaget & kontakt","contact"]];

  document.getElementById("header").outerHTML = `
  <a class="skip" href="#indhold">Spring til indhold</a>
  <div class="topbar">Fri fragt ved køb over [000] kr. · Sendes inden for 1–2 hverdage · Signerede eksemplarer så længe lager haves</div>
  <header class="site">
    <div class="hrow">
      <a class="logo" href="index.html">SUMAK<small>FORLAG</small></a>
      <form class="search" role="search" onsubmit="return sumakSearch(event)">
        <input id="q" type="search" placeholder="Søg efter titel, forfatter eller ISBN" aria-label="Søg">
        <button aria-label="Søg">⌕</button>
      </form>
      <a class="cart" href="esme.html#koeb" aria-label="Kurv">🛒 Kurv <b id="cartCount">0</b></a>
      <button class="burger" aria-label="Menu" aria-expanded="false" onclick="this.setAttribute('aria-expanded',document.querySelector('nav.main').classList.toggle('open'))">☰</button>
    </div>
    <nav class="main" aria-label="Hovedmenu"><ul>
      ${nav.map(n=>`<li><a href="${n[0]}" ${n[2]===page?'aria-current="page"':''}>${n[1]}</a></li>`).join("")}
    </ul></nav>
  </header>`;

  document.getElementById("footer").outerHTML = `
  <footer class="site">
    <div class="fgrid wrap">
      <div><h4>${F.navn}</h4><p>Et uafhængigt dansk forlag grundlagt af forfatteren Adil Erdem. Vi udgiver litteratur med rødder og vinger.</p></div>
      <div><h4>Udforsk</h4><ul>${nav.map(n=>`<li><a href="${n[0]}">${n[1]}</a></li>`).join("")}</ul></div>
      <div><h4>Kundeservice</h4><ul><li><a href="kontakt.html">Levering & fragt</a></li><li><a href="kontakt.html">Returnering</a></li><li><a href="kontakt.html">Handelsbetingelser</a></li><li><a href="kontakt.html">Presse & forhandlere</a></li></ul></div>
      <div><h4>Kontakt</h4><p>${F.adresse}<br>E-mail: <a href="mailto:${F.email}">${F.email}</a><br>Tlf.: ${F.telefon}<br><b style="color:#fff">CVR-nr.: ${F.cvr}</b></p></div>
    </div>
    <div class="legal wrap"><span>© ${new Date().getFullYear()} ${F.navn} · <b>CVR ${F.cvr}</b> · Alle rettigheder forbeholdes</span><span>Betaling: Dankort · Visa · Mastercard · MobilePay</span></div>
  </footer>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  /* Kurv */
  const getCart=()=>JSON.parse(localStorage.getItem("sumakCart")||"[]");
  const renderCount=()=>{document.getElementById("cartCount").textContent=getCart().reduce((s,i)=>s+i.qty,0)};
  window.addToCart=(item)=>{const c=getCart();c.push(item);localStorage.setItem("sumakCart",JSON.stringify(c));renderCount();toast(`✓ ${item.qty} × ${item.titel} (${item.format}) lagt i kurven`)};
  window.toast=(t)=>{const el=document.getElementById("toast");el.textContent=t;el.classList.add("on");setTimeout(()=>el.classList.remove("on"),3200)};
  renderCount();

  /* Søgning */
  window.sumakSearch=(e)=>{e.preventDefault();const q=document.getElementById("q").value.trim().toLowerCase();
    const hit=SUMAK.books.find(b=>(b.titel+" "+b.forfatter).toLowerCase().includes(q));
    if(hit) location.href=hit.url; else toast("Ingen titler matchede – prøv fx “Esme”");return false};

  /* Bogkort på forsiden */
  const grid=document.getElementById("books");
  if(grid){
    grid.innerHTML=SUMAK.books.map(b=>`
      <article class="card">
        <a class="img" href="${b.url}"><img src="${b.cover}" alt="Forside: ${b.titel}"></a>
        ${b.ny?'<span class="badge">Nyhed</span>':''}
        <h3><a href="${b.url}" style="color:inherit;text-decoration:none">${b.titel}</a></h3>
        <div class="by">${b.forfatter} · ${b.undertitel}</div>
        <div class="price">Fra ${b.formater[0].pris} kr.</div>
        <a class="btn" href="${b.url}" style="margin-top:auto;text-align:center">Se bogen</a>
      </article>`).join("")+`
      <article class="card soon"><div><div style="font-size:2rem">✦</div><h3>Kommer snart</h3><p>Flere udgivelser fra Sumak er på vej.<br>Tilmeld dig nyhedsbrevet.</p></div></article>`;
  }

  /* Anmelder-slideshow – skifter hvert 15. sekund */
  const sl=document.getElementById("slider");
  if(sl){
    const R=SUMAK.anmeldelser, DUR=15000; let i=0,timer,start,paused=false,left=DUR;
    sl.innerHTML=R.map((r,k)=>`<figure class="slide ${k?'':'on'}" aria-hidden="${k?'true':'false'}">
      <div class="medie">${r.medie}</div>
      ${r.stjerner?`<div class="stars" aria-label="${r.stjerner} stjerner">${"★".repeat(r.stjerner)}</div>`:''}
      <blockquote>“${r.citat}”</blockquote><figcaption>— ${r.anmelder}, ${r.medie}</figcaption></figure>`).join("");
    const dots=document.getElementById("dots"), bar=document.querySelector(".progress i");
    dots.innerHTML=R.map((r,k)=>`<button class="dot ${k?'':'on'}" aria-label="Vis anmeldelse fra ${r.medie}"></button>`).join("");
    const show=n=>{i=(n+R.length)%R.length;sl.querySelectorAll(".slide").forEach((s,k)=>{s.classList.toggle("on",k===i);s.setAttribute("aria-hidden",k!==i)});
      dots.querySelectorAll(".dot").forEach((d,k)=>d.classList.toggle("on",k===i));restart()};
    const anim=()=>{bar.style.transition="none";bar.style.width=(100*(1-left/DUR))+"%";bar.offsetWidth;bar.style.transition=`width ${left}ms linear`;bar.style.width="100%"};
    const restart=()=>{clearTimeout(timer);left=DUR;if(!paused){start=Date.now();timer=setTimeout(()=>show(i+1),left);anim()}else{bar.style.transition="none";bar.style.width="0"}};
    dots.querySelectorAll(".dot").forEach((d,k)=>d.onclick=()=>show(k));
    document.getElementById("prev").onclick=()=>show(i-1);document.getElementById("next").onclick=()=>show(i+1);
    const wrap=sl.closest(".reviews");
    wrap.onmouseenter=()=>{paused=true;clearTimeout(timer);left-=Date.now()-start;bar.style.transition="none";bar.style.width=(100*(1-left/DUR))+"%"};
    wrap.onmouseleave=()=>{paused=false;start=Date.now();timer=setTimeout(()=>show(i+1),left);anim()};
    restart();
  }

  /* Scroll-animationer */
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.12});
  document.querySelectorAll(".reveal").forEach(el=>io.observe(el));

  /* Nyhedsbrev + kontaktformular (demo – forbindes til fx Mailchimp/Formspree) */
  document.querySelectorAll("form[data-demo]").forEach(f=>f.onsubmit=e=>{e.preventDefault();toast(f.dataset.demo);f.reset()});
})();
