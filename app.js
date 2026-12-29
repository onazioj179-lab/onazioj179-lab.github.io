/* Interactions for Onazi Treasure OJ Portfolio — focused, crisp, zero bloat */
(function(){
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EMAIL = 'Onazi75@gmail.com';

  // ===== Toast =====
  let toastTimer = null;
  function showToast(msg){
    const el = document.getElementById('toast');
    if(!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>el.classList.remove('show'), 2400);
  }

  // ===== Progress Bar =====
  const prog = document.getElementById('progress');
  if(prog){
    const updateProg = ()=>{
      const h = document.documentElement;
      const pct = h.scrollTop / ((h.scrollHeight - h.clientHeight) || 1) * 100;
      prog.style.width = pct + '%';
    };
    addEventListener('scroll', updateProg, { passive:true });
    updateProg();
  }

  // ===== Image Loading States =====
  document.querySelectorAll('.media-stage img').forEach(img=>{
    const stage = img.closest('.media-stage');
    const done = ()=>{
      img.classList.add('loaded');
      if(stage) stage.classList.add('is-loaded');
    };
    if(img.complete && img.naturalWidth > 0) done();
    else{
      img.addEventListener('load', done, { once:true });
      img.addEventListener('error', done, { once:true });
    }
  });

  // ===== Scroll Reveals =====
  function revealAll(){ document.querySelectorAll('.reveal:not(.in)').forEach(el=>el.classList.add('in')); }
  if('IntersectionObserver' in window){
    const io = new IntersectionObserver(entries=>{
      entries.forEach(en=>{
        if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold:.08 });
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));
    addEventListener('load', ()=>setTimeout(revealAll, 1000));
  } else {
    revealAll();
  }

  // ===== Mobile Menu =====
  const mbtn = document.getElementById('menu-btn');
  const mmenu = document.getElementById('mobile-menu');
  if(mbtn && mmenu){
    const setMenu = open =>{
      mbtn.classList.toggle('open', open);
      mmenu.classList.toggle('open', open);
      mbtn.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if(window.__lenis){ open ? window.__lenis.stop() : window.__lenis.start(); }
    };
    mbtn.addEventListener('click', ()=>setMenu(!mmenu.classList.contains('open')));
    mmenu.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>setMenu(false)));
    addEventListener('keydown', e=>{ if(e.key === 'Escape' && mmenu.classList.contains('open')) setMenu(false); });
  }

  // ===== Live Lenis Smooth Scroll =====
  if(typeof window.Lenis !== 'undefined' && !REDUCED){
    try{
      const lenis = new window.Lenis({
        duration:1.1,
        easing:t=>Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel:true
      });
      window.__lenis = lenis;
      const rafLenis = time =>{ lenis.raf(time); requestAnimationFrame(rafLenis); };
      requestAnimationFrame(rafLenis);
    }catch(_){}
  }

  // ===== Live 3D Hero Animation (Three.js — detailed geodesic rig, works in BOTH dark and light mode) =====
  const bg = document.getElementById('bg3d');
  if(bg && typeof window.THREE !== 'undefined'){
    try{
      const THREE = window.THREE;
      const headerEl = bg.closest('header');
      const renderer = new THREE.WebGLRenderer({ canvas:bg, alpha:true, antialias:true, powerPreference:'low-power' });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      const scene = new THREE.Scene();
      const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
      cam.position.z = 9.5;

      // Crisp circular particle sprite texture (eliminates blocky square WebGL dots)
      function makeDotTexture(){
        const c = document.createElement('canvas');
        c.width = 64; c.height = 64;
        const g = c.getContext('2d');
        const grad = g.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.35, 'rgba(255,255,255,0.85)');
        grad.addColorStop(0.7, 'rgba(255,255,255,0.18)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(c);
      }
      const dotTex = makeDotTexture();

      // Background ambient star/dust field
      const N = 620, pos = new Float32Array(N * 3);
      for(let i = 0; i < N; i++){
        pos[i*3]   = (Math.random() - 0.5) * 24;
        pos[i*3+1] = (Math.random() - 0.5) * 14;
        pos[i*3+2] = (Math.random() - 0.5) * 10 - 1;
      }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const dustMat = new THREE.PointsMaterial({ size:0.11, map:dotTex, transparent:true, depthWrite:false });
      const dust = new THREE.Points(pg, dustMat);
      scene.add(dust);

      // Accent sparks
      const N2 = 110, pos2 = new Float32Array(N2 * 3);
      for(let i = 0; i < N2; i++){
        pos2[i*3]   = (Math.random() - 0.5) * 21;
        pos2[i*3+1] = (Math.random() - 0.5) * 12;
        pos2[i*3+2] = (Math.random() - 0.5) * 8;
      }
      const pg2 = new THREE.BufferGeometry();
      pg2.setAttribute('position', new THREE.BufferAttribute(pos2, 3));
      const sparkMat = new THREE.PointsMaterial({ size:0.19, map:dotTex, transparent:true, depthWrite:false });
      const sparks = new THREE.Points(pg2, sparkMat);
      scene.add(sparks);

      // Master precision rig (geodesic shell + vertex nodes + orbital rings + inner core)
      const rig = new THREE.Group();
      scene.add(rig);

      // 1. High-detail geodesic outer wireframe
      const icoGeo = new THREE.IcosahedronGeometry(3.05, 2);
      const icoMat = new THREE.LineBasicMaterial({ transparent:true });
      const ico = new THREE.LineSegments(new THREE.EdgesGeometry(icoGeo), icoMat);
      rig.add(ico);

      // 2. Crisp vertex node dots sitting on outer geodesic vertices
      const nodeMat = new THREE.PointsMaterial({ size:0.14, map:dotTex, transparent:true, depthWrite:false });
      const nodes = new THREE.Points(icoGeo, nodeMat);
      rig.add(nodes);

      // 3. Inner faceted accent core
      const coreGeo = new THREE.IcosahedronGeometry(1.42, 0);
      const coreMat = new THREE.LineBasicMaterial({ transparent:true });
      const core = new THREE.LineSegments(new THREE.EdgesGeometry(coreGeo), coreMat);
      rig.add(core);

      const coreNodeMat = new THREE.PointsMaterial({ size:0.20, map:dotTex, transparent:true, depthWrite:false });
      const coreNodes = new THREE.Points(coreGeo, coreNodeMat);
      core.add(coreNodes);

      // 4. Precision orbital ring A (tilted with hairline tick marks)
      const ringGroup = new THREE.Group();
      ringGroup.rotation.x = Math.PI * 0.36;
      ringGroup.rotation.y = 0.22;
      const ringMat = new THREE.LineBasicMaterial({ transparent:true });
      const ringPts = [];
      const R = 3.85, segs = 128;
      for(let i = 0; i <= segs; i++){
        const a = (i / segs) * Math.PI * 2;
        ringPts.push(new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0));
      }
      const ringLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), ringMat);
      ringGroup.add(ringLine);

      // Tick marks around orbital ring
      const tickPos = [];
      const ticks = 48;
      for(let i = 0; i < ticks; i++){
        const a = (i / ticks) * Math.PI * 2;
        const inner = i % 4 === 0 ? R - 0.22 : R - 0.11;
        tickPos.push(Math.cos(a) * inner, Math.sin(a) * inner, 0);
        tickPos.push(Math.cos(a) * R, Math.sin(a) * R, 0);
      }
      const tickGeo = new THREE.BufferGeometry();
      tickGeo.setAttribute('position', new THREE.Float32BufferAttribute(tickPos, 3));
      const tickMat = new THREE.LineBasicMaterial({ transparent:true });
      ringGroup.add(new THREE.LineSegments(tickGeo, tickMat));
      rig.add(ringGroup);

      // 5. Secondary counter-tilted thin orbital ring
      const ring2Mat = new THREE.LineBasicMaterial({ transparent:true });
      const ring2Pts = [];
      const R2 = 4.35;
      for(let i = 0; i <= segs; i++){
        const a = (i / segs) * Math.PI * 2;
        ring2Pts.push(new THREE.Vector3(Math.cos(a) * R2, Math.sin(a) * R2, 0));
      }
      const ring2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ring2Pts), ring2Mat);
      ring2.rotation.x = -Math.PI * 0.28;
      ring2.rotation.y = 0.55;
      rig.add(ring2);

      function layoutGeo(){
        const w = headerEl.clientWidth || innerWidth;
        const h = headerEl.clientHeight || innerHeight;
        renderer.setSize(w, h, false);
        cam.aspect = w / h;
        cam.updateProjectionMatrix();
        if(w < 760){
          rig.position.set(0, 0.2, -1.8);
          rig.scale.setScalar(0.68);
        } else {
          rig.position.set(4.1, 0.55, -0.8);
          rig.scale.setScalar(0.96);
        }
      }
      layoutGeo();
      addEventListener('resize', layoutGeo);

      // Automatic dark / light contrast adaptation
      const darkMq = matchMedia('(prefers-color-scheme: dark)');
      const MESH_DARK = 0xF4F2EC, MESH_LIGHT = 0x0C0C0E, ACC_DARK = 0x00C8FF, ACC_LIGHT = 0x007AA3;
      function applyBgTheme(){
        const dark = darkMq.matches;
        dustMat.color.setHex(dark ? MESH_DARK : MESH_LIGHT);     dustMat.opacity = dark ? 0.36 : 0.42;
        sparkMat.color.setHex(dark ? ACC_DARK : ACC_LIGHT);      sparkMat.opacity = dark ? 0.85 : 0.78;
        icoMat.color.setHex(dark ? MESH_DARK : MESH_LIGHT);      icoMat.opacity = dark ? 0.16 : 0.22;
        nodeMat.color.setHex(dark ? MESH_DARK : MESH_LIGHT);     nodeMat.opacity = dark ? 0.38 : 0.42;
        coreMat.color.setHex(dark ? ACC_DARK : ACC_LIGHT);       coreMat.opacity = dark ? 0.62 : 0.66;
        coreNodeMat.color.setHex(dark ? ACC_DARK : ACC_LIGHT);   coreNodeMat.opacity = dark ? 0.92 : 0.88;
        ringMat.color.setHex(dark ? ACC_DARK : ACC_LIGHT);       ringMat.opacity = dark ? 0.34 : 0.40;
        tickMat.color.setHex(dark ? MESH_DARK : MESH_LIGHT);     tickMat.opacity = dark ? 0.26 : 0.30;
        ring2Mat.color.setHex(dark ? MESH_DARK : MESH_LIGHT);    ring2Mat.opacity = dark ? 0.12 : 0.16;
      }
      applyBgTheme();
      darkMq.addEventListener('change', applyBgTheme);

      let mx = 0, my = 0;
      addEventListener('mousemove', e=>{
        mx = e.clientX / innerWidth * 2 - 1;
        my = e.clientY / innerHeight * 2 - 1;
      }, { passive:true });

      let bgVisible = true;
      if('IntersectionObserver' in window){
        new IntersectionObserver(es=>{ bgVisible = es[0].isIntersecting; }, { threshold:0 }).observe(headerEl);
      }

      const start = performance.now();
      function renderBg(now){
        if(bgVisible){
          const t = (now - start) * 0.001;
          const scrollRatio = Math.min(scrollY / (headerEl.clientHeight || 800), 1);

          dust.rotation.y = t * 0.018;
          sparks.rotation.y = -t * 0.015;
          ico.rotation.y = t * 0.065;
          ico.rotation.x = t * 0.022;
          nodes.rotation.copy(ico.rotation);
          core.rotation.y = -t * 0.14;
          core.rotation.z = t * 0.05;
          ringGroup.rotation.z = t * 0.04;
          ring2.rotation.z = -t * 0.028;

          // Subtle scroll drift + damped mouse parallax
          cam.position.x += ((mx * 0.75) - cam.position.x) * 0.04;
          cam.position.y += ((-my * 0.42 - scrollRatio * 0.85) - cam.position.y) * 0.04;
          cam.lookAt(0, 0, 0);
          renderer.render(scene, cam);
        }
        requestAnimationFrame(renderBg);
      }
      requestAnimationFrame(renderBg);
    }catch(_){}
  }

  // ===== Copy Email =====
  document.querySelectorAll('[data-copy-email]').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      try{
        await navigator.clipboard.writeText(EMAIL);
        showToast('Copied ' + EMAIL);
      }catch(_){
        showToast(EMAIL);
      }
    });
  });

  // ===== Statement Scroll Highlight =====
  const stmt = document.getElementById('statement');
  if(stmt){
    const words = [...stmt.querySelectorAll('.word')];
    const updateStmt = ()=>{
      if(REDUCED){ words.forEach(w=>w.classList.add('lit')); return; }
      const r = stmt.getBoundingClientRect();
      const vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.68)));
      const lit = Math.round(p * words.length);
      words.forEach((w,i)=>w.classList.toggle('lit', i < lit));
    };
    addEventListener('scroll', updateStmt, { passive:true });
    updateStmt();
  }

  // ===== Active Nav =====
  const navLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
  if(navLinks.length && 'IntersectionObserver' in window){
    const sections = navLinks.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
    const nio = new IntersectionObserver(es=>{
      es.forEach(en=>{
        if(en.isIntersecting){
          const id = '#' + en.target.id;
          navLinks.forEach(a=>a.classList.toggle('active', a.getAttribute('href') === id));
        }
      });
    }, { rootMargin:'-42% 0px -50% 0px' });
    sections.forEach(s=>nio.observe(s));
  }

  // ===== Work Filter =====
  const filterTabs = document.querySelectorAll('.filter-tab[data-filter]');
  const allProjects = [...document.querySelectorAll('[data-project]')];
  const workCount = document.getElementById('work-count');
  if(filterTabs.length && allProjects.length){
    filterTabs.forEach(tab=>{
      tab.addEventListener('click', ()=>{
        const f = tab.dataset.filter;
        filterTabs.forEach(t=>t.classList.toggle('active', t === tab));
        let shown = 0;
        allProjects.forEach(el=>{
          const cats = (el.dataset.cats || '').split(' ');
          const ok = f === 'all' || cats.includes(f);
          el.classList.toggle('hidden', !ok);
          if(ok) shown++;
        });
        if(workCount) workCount.textContent = shown + (shown === 1 ? ' project' : ' projects');
      });
    });
  }

  // ===== Real Product Screenshot Switchers (with loading fade) =====
  document.querySelectorAll('[data-gallery-card]').forEach(frame=>{
    const stage = frame.querySelector('.media-stage');
    const img = stage?.querySelector('img');
    const tabs = [...frame.querySelectorAll('.frame-tab[data-src]')];
    if(!img || !tabs.length) return;
    tabs.forEach(tab=>{
      tab.addEventListener('click', ()=>{
        if(tab.classList.contains('active')) return;
        tabs.forEach(t=>t.classList.toggle('active', t === tab));
        stage.classList.remove('is-loaded');
        img.classList.remove('loaded');
        img.onload = ()=>{ img.classList.add('loaded'); stage.classList.add('is-loaded'); };
        img.src = tab.dataset.src;
        img.alt = tab.dataset.alt || img.alt;
      });
    });
  });

  // ===== DEX Preview Tabs & Phantom Mode =====
  document.querySelectorAll('[data-mock-tabs]').forEach(frame=>{
    const tabs = [...frame.querySelectorAll('.frame-tab[data-pane]')];
    const panes = [...frame.querySelectorAll('.demo-pane[data-pane-id]')];
    tabs.forEach(tab=>{
      tab.addEventListener('click', ()=>{
        const target = tab.dataset.pane;
        tabs.forEach(t=>t.classList.toggle('active', t === tab));
        panes.forEach(p=>p.classList.toggle('active', p.dataset.paneId === target));
      });
    });
  });
  const phantomBtn = document.getElementById('dex-phantom-btn');
  if(phantomBtn){
    let on = false;
    phantomBtn.addEventListener('click', ()=>{
      on = !on;
      phantomBtn.classList.toggle('on', on);
      phantomBtn.textContent = on ? 'Phantom Mode: On' : 'Phantom Mode: Off';
      const set = (id, v)=>{ const el = document.getElementById(id); if(el) el.textContent = v; };
      set('dex-cpu', on ? '4%' : '14%');
      set('dex-ram', on ? '182 MB' : '410 MB');
      set('dex-mode-lbl', on ? 'Background paused · Low power' : 'Balanced · 20+ apps ready');
      const b1 = document.getElementById('dex-cpu-bar'), b2 = document.getElementById('dex-ram-bar');
      if(b1) b1.style.width = on ? '12%' : '36%';
      if(b2) b2.style.width = on ? '22%' : '54%';
    });
  }

  // ===== PathMap Device / Server Toggle =====
  const pmTabs = document.querySelectorAll('[data-pm-mode]');
  const pmDev = document.getElementById('pm-device');
  const pmSrv = document.getElementById('pm-server');
  const pmStatus = document.getElementById('pm-status');
  if(pmTabs.length && pmDev && pmSrv){
    pmTabs.forEach(tab=>{
      tab.addEventListener('click', ()=>{
        const srv = tab.dataset.pmMode === 'server';
        pmTabs.forEach(t=>t.classList.toggle('active', t === tab));
        pmDev.style.display = srv ? 'none' : 'flex';
        pmSrv.style.display = srv ? 'flex' : 'none';
        if(pmStatus) pmStatus.textContent = srv ? 'Server view · Encrypted ciphertext only' : 'Device view · Decrypted locally';
      });
    });
  }

  // ===== HAMMA Format Switcher =====
  const hammaData = {
    zip:  { engine:'Local Processor', note:'Universal archive for sharing across Windows, macOS, and Linux.', saved:'38% smaller', priv:'On-device only' },
    xz:   { engine:'Local Processor', note:'High-ratio compression suited for large backups and logs.', saved:'64% smaller', priv:'On-device only' },
    spk:  { engine:'Browser Engine',  note:'Packs and restores directly inside the browser.', saved:'51% smaller', priv:'Zero uploads' },
    zstd: { engine:'Native Engine',   note:'Fast verified compression built for large folders.', saved:'58% smaller', priv:'On-device only' }
  };
  document.querySelectorAll('[data-hamma-fmt]').forEach(tab=>{
    tab.addEventListener('click', ()=>{
      const d = hammaData[tab.dataset.hammaFmt]; if(!d) return;
      document.querySelectorAll('[data-hamma-fmt]').forEach(t=>t.classList.toggle('active', t === tab));
      const set = (id, v)=>{ const el = document.getElementById(id); if(el) el.textContent = v; };
      set('hamma-engine', d.engine);
      set('hamma-note', d.note);
      set('hamma-saved', d.saved);
      set('hamma-priv', d.priv);
    });
  });

  // ===== Screenshot Inspector Modal =====
  const modal = document.getElementById('modal');
  if(modal && window.PROJECTS){
    const mTitle = document.getElementById('m-title');
    const mMedia = document.getElementById('m-media');
    const mImg = document.getElementById('m-img');
    const mCap = document.getElementById('m-cap');
    const mCount = document.getElementById('m-count');
    const mPrev = document.getElementById('m-prev');
    const mNext = document.getElementById('m-next');
    const mCase = document.getElementById('m-case');
    let gallery = [], idx = 0, lastFocus = null;

    const render = ()=>{
      if(!gallery.length){ mMedia.classList.remove('show'); return; }
      const item = gallery[idx];
      mImg.src = item.src; mImg.alt = item.label || '';
      mCap.textContent = item.label || '';
      mCount.textContent = `${idx + 1} / ${gallery.length}`;
      const multi = gallery.length > 1;
      mPrev.style.display = multi ? 'inline-flex' : 'none';
      mNext.style.display = multi ? 'inline-flex' : 'none';
      mCount.style.display = multi ? 'inline' : 'none';
      mMedia.classList.add('show');
    };
    const open = (id, startSrc)=>{
      const p = window.PROJECTS[id]; if(!p) return;
      mTitle.textContent = p.title;
      mCase.href = 'case.html?p=' + id;
      gallery = p.gallery || [];
      idx = 0;
      if(startSrc){
        const found = gallery.findIndex(g=>startSrc.includes(g.src));
        if(found > -1) idx = found;
      }
      render();
      lastFocus = document.activeElement;
      modal.classList.add('open'); modal.setAttribute('aria-hidden','false');
      if(window.__lenis) window.__lenis.stop();
      document.body.style.overflow = 'hidden';
      modal.querySelector('.modal-close').focus();
    };
    const close = ()=>{
      modal.classList.remove('open'); modal.setAttribute('aria-hidden','true');
      if(window.__lenis) window.__lenis.start();
      document.body.style.overflow = '';
      if(lastFocus && lastFocus.focus) lastFocus.focus();
    };
    mPrev?.addEventListener('click', ()=>{ idx = (idx - 1 + gallery.length) % gallery.length; render(); });
    mNext?.addEventListener('click', ()=>{ idx = (idx + 1) % gallery.length; render(); });
    modal.addEventListener('click', e=>{ if(e.target === modal) close(); });
    modal.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click', close));
    addEventListener('keydown', e=>{
      if(!modal.classList.contains('open')) return;
      if(e.key === 'Escape') close();
      if(e.key === 'ArrowRight' && gallery.length > 1){ idx = (idx + 1) % gallery.length; render(); }
      if(e.key === 'ArrowLeft' && gallery.length > 1){ idx = (idx - 1 + gallery.length) % gallery.length; render(); }
    });
    document.querySelectorAll('[data-open-modal]').forEach(el=>{
      const fire = ()=>{
        const img = el.querySelector('img');
        open(el.dataset.openModal, img ? img.getAttribute('src') : null);
      };
      el.addEventListener('click', fire);
      el.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); fire(); } });
    });
  }

  // ===== Contact Form with Loading State =====
  const cf = document.getElementById('cform');
  const note = document.getElementById('form-note');
  const submitBtn = document.getElementById('form-submit');
  if(cf && note && submitBtn){
    const defaultBtnHTML = submitBtn.innerHTML;
    cf.addEventListener('submit', async ev=>{
      ev.preventDefault();
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span class="spin" aria-hidden="true"></span>Sending…';
      note.className = 'form-note';
      note.textContent = '';
      try{
        const r = await fetch(cf.action, { method:'POST', body:new FormData(cf), headers:{ 'Accept':'application/json' } });
        if(r.ok){
          cf.reset();
          note.className = 'form-note ok';
          note.textContent = 'Sent. I will get back to you within 24 hours.';
        } else {
          note.textContent = 'Could not send right now. Please email ' + EMAIL + '.';
        }
      }catch(_){
        note.textContent = 'Network issue. Please email ' + EMAIL + '.';
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = defaultBtnHTML;
      }
    });
  }

  // ===== Live Browser Synth (Web Audio API) =====
  const synthEl = document.getElementById('synth-studio');
  if(synthEl){
    let actx = null, analyser = null, masterGain = null, filterNode = null, driveNode = null, delayNode = null, delayGain = null;
    let waveform = 'sawtooth', arpTimer = null;
    const scope = document.getElementById('scope');
    const sctx = scope ? scope.getContext('2d') : null;
    const cutoffEl = document.getElementById('syn-cutoff');
    const driveEl = document.getElementById('syn-drive');
    const spaceEl = document.getElementById('syn-space');
    const cutoffVal = document.getElementById('syn-cutoff-v');
    const driveVal = document.getElementById('syn-drive-v');
    const spaceVal = document.getElementById('syn-space-v');
    const arpBtn = document.getElementById('syn-arp');
    const chordBtn = document.getElementById('syn-chord');

    function makeCurve(amount){
      const k = amount * 2.2, n = 256, curve = new Float32Array(n);
      for(let i = 0; i < n; i++){
        const x = i * 2 / n - 1;
        curve[i] = k ? (1 + k) * x / (1 + k * Math.abs(x)) : x;
      }
      return curve;
    }
    function initAudio(){
      if(actx){ if(actx.state === 'suspended') actx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) return;
      actx = new AC();
      filterNode = actx.createBiquadFilter();
      filterNode.type = 'lowpass';
      filterNode.frequency.value = +cutoffEl.value;
      filterNode.Q.value = 3.0;

      driveNode = actx.createWaveShaper();
      driveNode.curve = makeCurve(+driveEl.value);

      delayNode = actx.createDelay();
      delayNode.delayTime.value = 0.28;
      delayGain = actx.createGain();
      delayGain.gain.value = +spaceEl.value / 100 * 0.45;
      const fb = actx.createGain(); fb.gain.value = 0.34;

      masterGain = actx.createGain();
      masterGain.gain.value = 0.28;

      analyser = actx.createAnalyser();
      analyser.fftSize = 1024;

      filterNode.connect(driveNode);
      driveNode.connect(masterGain);
      driveNode.connect(delayNode);
      delayNode.connect(fb); fb.connect(delayNode);
      delayNode.connect(delayGain); delayGain.connect(masterGain);
      masterGain.connect(analyser);
      analyser.connect(actx.destination);

      drawScope();
    }
    function playNote(freq, dur = 0.48, keyEl = null){
      initAudio();
      if(!actx) return;
      const now = actx.currentTime;
      const osc = actx.createOscillator();
      const sub = actx.createOscillator();
      const env = actx.createGain();
      osc.type = waveform; osc.frequency.setValueAtTime(freq, now);
      sub.type = 'sine'; sub.frequency.setValueAtTime(freq / 2, now);
      const subG = actx.createGain(); subG.gain.value = 0.32;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(0.85, now + 0.018);
      env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(env); sub.connect(subG); subG.connect(env);
      env.connect(filterNode);
      osc.start(now); sub.start(now);
      osc.stop(now + dur + 0.04); sub.stop(now + dur + 0.04);

      if(keyEl){
        keyEl.classList.add('active');
        setTimeout(()=>keyEl.classList.remove('active'), Math.min(dur * 650, 300));
      }
    }
    function drawScope(){
      if(!sctx || !scope || !analyser) return;
      const buf = new Uint8Array(analyser.fftSize);
      const render = ()=>{
        const dpr = Math.min(devicePixelRatio || 1, 2);
        const w = scope.clientWidth, h = scope.clientHeight;
        if(scope.width !== w * dpr || scope.height !== h * dpr){
          scope.width = w * dpr; scope.height = h * dpr;
          sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        analyser.getByteTimeDomainData(buf);
        sctx.fillStyle = '#08080A';
        sctx.fillRect(0, 0, w, h);
        sctx.strokeStyle = 'rgba(255,255,255,.07)';
        sctx.lineWidth = 1;
        sctx.beginPath(); sctx.moveTo(0, h/2); sctx.lineTo(w, h/2); sctx.stroke();
        sctx.strokeStyle = '#00C8FF';
        sctx.lineWidth = 1.8;
        sctx.beginPath();
        const slice = w / buf.length;
        for(let i = 0; i < buf.length; i++){
          const y = (buf[i] / 128.0) * h / 2;
          if(i === 0) sctx.moveTo(0, y); else sctx.lineTo(i * slice, y);
        }
        sctx.stroke();
        requestAnimationFrame(render);
      };
      requestAnimationFrame(render);
    }
    if(sctx && scope){
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = scope.clientWidth || 400, h = scope.clientHeight || 140;
      scope.width = w * dpr; scope.height = h * dpr; sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.strokeStyle = 'rgba(0,200,255,.45)'; sctx.lineWidth = 1.5;
      sctx.beginPath();
      for(let x = 0; x <= w; x += 4){
        const y = h/2 + Math.sin(x * 0.04) * 14 * Math.sin(x / w * Math.PI);
        if(x === 0) sctx.moveTo(x, y); else sctx.lineTo(x, y);
      }
      sctx.stroke();
    }

    const keyBtns = [...synthEl.querySelectorAll('.key-btn[data-freq]')];
    keyBtns.forEach(btn=>btn.addEventListener('pointerdown', ()=>playNote(+btn.dataset.freq, 0.55, btn)));
    synthEl.querySelectorAll('.wave-btn[data-wave]').forEach(btn=>{
      btn.addEventListener('click', ()=>{
        waveform = btn.dataset.wave;
        synthEl.querySelectorAll('.wave-btn').forEach(b=>b.classList.toggle('active', b === btn));
      });
    });
    cutoffEl?.addEventListener('input', ()=>{
      if(cutoffVal) cutoffVal.textContent = cutoffEl.value + ' Hz';
      if(filterNode && actx) filterNode.frequency.setTargetAtTime(+cutoffEl.value, actx.currentTime, 0.03);
    });
    driveEl?.addEventListener('input', ()=>{
      if(driveVal) driveVal.textContent = driveEl.value + '%';
      if(driveNode) driveNode.curve = makeCurve(+driveEl.value);
    });
    spaceEl?.addEventListener('input', ()=>{
      if(spaceVal) spaceVal.textContent = spaceEl.value + '%';
      if(delayGain && actx) delayGain.gain.setTargetAtTime(+spaceEl.value / 100 * 0.45, actx.currentTime, 0.04);
    });
    chordBtn?.addEventListener('click', ()=>{
      [261.63, 329.63, 392.00, 493.88].forEach((f, i)=>{
        const k = keyBtns.find(b=>Math.abs(+b.dataset.freq - f) < 2);
        setTimeout(()=>playNote(f, 0.95, k), i * 40);
      });
    });
    arpBtn?.addEventListener('click', ()=>{
      if(arpTimer){
        clearInterval(arpTimer); arpTimer = null;
        arpBtn.textContent = 'Arp'; arpBtn.classList.remove('primary');
        return;
      }
      const seq = [0, 2, 4, 7, 4, 2, 5, 3];
      let step = 0;
      const fire = ()=>{
        const btn = keyBtns[seq[step % seq.length]];
        if(btn) playNote(+btn.dataset.freq, 0.32, btn);
        step++;
      };
      fire();
      arpTimer = setInterval(fire, 190);
      arpBtn.textContent = 'Stop'; arpBtn.classList.add('primary');
    });
    const keyMap = { a:0, s:1, d:2, f:3, g:4, h:5, j:6, k:7 };
    addEventListener('keydown', e=>{
      if(e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
      const i = keyMap[e.key.toLowerCase()];
      if(i !== undefined && keyBtns[i]) playNote(+keyBtns[i].dataset.freq, 0.5, keyBtns[i]);
    });
  }
})();
