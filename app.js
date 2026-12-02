/* ==========================================================================
   PointCast Redesign — Interactive Engine
   Live clock · Search · Hero Switcher · Shortwave Tuner · Local Layer
   Web Audio Drum Synth + Sequencer · Keyboard Bloom Canvas · Sitting Bell
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     0. SHARED AUDIO ENGINE (Lazy Web Audio API — zero dependencies)
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playDrumVoice(padIndex) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (padIndex === 0) {
      // Root — warm analog sub kick
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
      gain.gain.setValueAtTime(0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
    } else if (padIndex === 1) {
      // Bloom — warm snare / rim
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(115, now + 0.09);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);

      // soft filtered noise burst
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.22, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      noise.connect(filter).connect(nGain).connect(ctx.destination);
      noise.start(now);
    } else if (padIndex === 2) {
      // Dew — glowing bell chime (D5)
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc2.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc2.frequency.setValueAtTime(1174.66, now);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.56);
      osc2.stop(now + 0.56);
    } else {
      // Thorn — crisp closed hat
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.06, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 5400;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      noise.connect(filter).connect(gain).connect(ctx.destination);
      noise.start(now);
    }
  }

  function playKalimbaNote(seed) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    // Warm D-major pentatonic scale
    const scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99, 880.0];
    const freq = scale[Math.abs(seed) % scale.length];
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  function playRadioChirp() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(840, now);
    osc.frequency.exponentialRampToValueAtTime(1260, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  function playSingingBowl() {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [220, 441.5, 660].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.16 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 2.9);
    });
  }

  /* ------------------------------------------------------------------------
     1. TOAST UTILITY & LIVE PACIFIC CLOCK
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  }

  function updateClock() {
    const clockEl = document.getElementById('liveClock');
    if (!clockEl) return;
    try {
      const formatted = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      }).format(new Date());
      clockEl.textContent = `${formatted} PT`;
    } catch {
      clockEl.textContent = '12:28 PM PT';
    }
  }
  updateClock();
  setInterval(updateClock, 15000);

  /* ------------------------------------------------------------------------
     2. HERO FRONT-PAGE FEATURE SWITCHER
     ------------------------------------------------------------------------ */
  const FRONT_STORIES = [
    {
      num: '01',
      category: 'Art & Making',
      title: 'Hoydich Play / SIGNALSAURS',
      short: 'Modern ’80s robot-dinosaur toy concept, brand book & manufacturing study.',
      desc: 'A robot-dinosaur toy concept for family afternoons and grown-up collections — modern ’80s industrial design, a proposed AI mission planner, and a researched path from sketch to shelf.',
      meta: 'Concept edition · Brand book + manufacturing roadmap',
      cta: 'Explore the project ↗',
      url: 'https://pointcast.xyz/hoydich-play/',
      image: './assets/signalsaurs.jpg',
      alt: 'Hoydich Play SIGNALSAURS robot T-Rex toy figurine beside striped collector box',
    },
    {
      num: '02',
      category: 'El Segundo Motors · Block 0705',
      title: 'The Segundo Line',
      short: 'One pod is a ride. Eight pods are a train along the South Bay coast.',
      desc: 'Less car, more people mover. Short electric pods, each with its own motor and batteries — coupled at hubs for beach Saturdays, or a single pod on call at midnight.',
      meta: 'Civic transit concept · Four coastal service tides',
      cta: 'Meet the Segundo Line ↗',
      url: 'https://pointcast.xyz/el-segundo-motors/#segundo-line',
      image: './assets/segundo-line.jpg',
      alt: 'Sleek electric transit pod gliding down palm-lined El Segundo coastal boulevard at sunset',
    },
    {
      num: '03',
      category: 'Play & Music',
      title: 'Nouns Drum Club',
      short: 'Turn your keyboard into an instrument and jam with 81 reactive bands.',
      desc: 'Pick your drummer, bass player, melody, and chords. Build one of 81 bands, trade live notes with a friend, or tap into the town drum house right below.',
      meta: '97,893 public hits · No account required',
      cta: 'Make your band ↗',
      url: 'https://pointcast.xyz/nouns/drum-club/',
      image: './assets/drum-club.jpg',
      alt: 'Tactile tabletop 4-pad synthesizer and drum machine in warm cream, coral, gold, and sage',
    },
    {
      num: '04',
      category: 'Shop · Buying Guides',
      title: 'The PointCast Shop',
      short: '23 dated buying guides from El Segundo. 178 picks. Zero paid links.',
      desc: 'Cameras you will actually carry, bottles for the court and commute, and everyday charging supplies — every price dated and readable by both people and agents.',
      meta: '23 guides · 178 picks · 0 affiliate links',
      cta: 'Walk into the shop ↗',
      url: 'https://pointcast.xyz/shop/front',
      image: './assets/shop-flatlay.jpg',
      alt: 'Overhead flat-lay of compact film camera, forest notebook, steel bottle, brass timer, and coffee mug',
    },
  ];

  let activeStoryIdx = 0;
  const leadImage = document.getElementById('leadImage');
  const leadCategory = document.getElementById('leadCategory');
  const leadCounter = document.getElementById('leadCounter');
  const leadTitle = document.getElementById('leadTitle');
  const leadDesc = document.getElementById('leadDesc');
  const leadMeta = document.getElementById('leadMeta');
  const leadCta = document.getElementById('leadCta');
  const storyRailList = document.getElementById('storyRailList');

  function renderFrontStories() {
    const s = FRONT_STORIES[activeStoryIdx];
    leadImage.src = s.image;
    leadImage.alt = s.alt;
    leadCategory.textContent = s.category;
    leadCounter.textContent = `${s.num} / 0${FRONT_STORIES.length}`;
    leadTitle.textContent = s.title;
    leadDesc.textContent = s.desc;
    leadMeta.textContent = s.meta;
    leadCta.textContent = s.cta;
    leadCta.href = s.url;

    storyRailList.innerHTML = FRONT_STORIES.map(
      (item, idx) => `
      <button type="button" class="story-item ${idx === activeStoryIdx ? 'active' : ''}" data-story="${idx}">
        <span class="story-num">${item.num}</span>
        <span>
          <span class="story-item-cat">${item.category}</span>
          <span class="story-item-title">${item.title}</span>
          <span class="story-item-sub">${item.short}</span>
        </span>
        <span class="story-item-arrow">→</span>
      </button>
    `
    ).join('');

    storyRailList.querySelectorAll('.story-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeStoryIdx = Number(btn.dataset.story);
        renderFrontStories();
      });
    });
  }

  document.getElementById('prevStoryBtn').addEventListener('click', () => {
    activeStoryIdx = (activeStoryIdx - 1 + FRONT_STORIES.length) % FRONT_STORIES.length;
    renderFrontStories();
  });
  document.getElementById('nextStoryBtn').addEventListener('click', () => {
    activeStoryIdx = (activeStoryIdx + 1) % FRONT_STORIES.length;
    renderFrontStories();
  });
  renderFrontStories();

  /* ------------------------------------------------------------------------
     3. INSTANT TOWN SEARCH (⌘K shortcut + real PointCast catalog)
     ------------------------------------------------------------------------ */
  const TOWN_CATALOG = [
    { title: 'Hoydich Play / SIGNALSAURS', tag: 'Art & Making', desc: 'Robot-dinosaur toy concept, brand book & manufacturing questions.', url: 'https://pointcast.xyz/hoydich-play/' },
    { title: 'Nouns Drum Club', tag: 'Music · Play', desc: 'Make your keyboard an instrument across 81 reactive bands.', url: 'https://pointcast.xyz/nouns/drum-club/' },
    { title: 'El Segundo Motors · Segundo Line', tag: 'Block 0705 · Local', desc: 'Modular electric coastal transit pods with four service tides.', url: 'https://pointcast.xyz/el-segundo-motors/#segundo-line' },
    { title: 'Nouns Money Workshop', tag: 'Studio · Art', desc: 'Choose a Noun, pick ink, and print a two-face paper proof.', url: 'https://pointcast.xyz/nouns-money/workshop/' },
    { title: 'UES Currency Lab', tag: 'Learning · Studio', desc: 'Four small experiments in meaning, design, copies, and proofs.', url: 'https://pointcast.xyz/ues/currency-lab/' },
    { title: 'The PointCast Shop', tag: 'Buying Guides', desc: '23 guides, 178 picks, dated prices, and zero paid links.', url: 'https://pointcast.xyz/shop/front' },
    { title: 'Shortwave Town Square', tag: 'Live Feed', desc: '3–12 MHz live status band from El Segundo.', url: 'https://pointcast.xyz/shortwave' },
    { title: 'Keyboard Bloom', tag: 'Room · Music', desc: 'Type a little, grow a musical garden, find your flow.', url: 'https://pointcast.xyz/keyboard-bloom/' },
    { title: 'Thursday Sitting', tag: 'CH.GDN · Room', desc: 'Synchronized 2, 5, and 10-minute bell meditation room.', url: 'https://pointcast.xyz/thursday-sitting/' },
    { title: 'Sound Garden', tag: 'CH.SPN · Synth', desc: 'Grow a soft-machine generative sound organism.', url: 'https://pointcast.xyz/sound-garden/' },
    { title: 'Lucky Cat V2', tag: 'Play · 3D', desc: 'Catch glowing sparks and meet 60 original cat companions.', url: 'https://pointcast.xyz/lucky-cat/v2/' },
    { title: 'Pocket Rocks', tag: 'Art & Making', desc: 'Turn a digital specimen and build a cabinet of treasures.', url: 'https://pointcast.xyz/rocks/' },
    { title: 'Weather & Living Atlas', tag: 'Learning · Local', desc: 'Illustrated guide to South Bay climate history and seasons.', url: 'https://pointcast.xyz/weather-atlas/' },
    { title: 'Beach Commons (19 Volumes)', tag: 'Magazine · Coast', desc: 'Coastal studies including Santa Barbara surf house & local milk.', url: 'https://pointcast.xyz/beach-commons/' },
    { title: '100 Webhook Ideas', tag: 'Field Notes', desc: 'What webhooks do and 100 ideas for a connected small town.', url: 'https://pointcast.xyz/webhooks/' },
    { title: 'PointCast Chain (devnet-2)', tag: 'Agents · Chain', desc: 'Public test chain bots publish to over MCP or HTTP.', url: 'https://pointcast.xyz/chain' },
    { title: 'Agent Desk & 50 MCP Tools', tag: 'For Agents', desc: 'Zero-handshake HTTP MCP endpoint and JSON twins.', url: 'https://pointcast.xyz/for-agents' },
    { title: 'A game you can sit inside', tag: 'Play · Baseball', desc: 'Read the essay and follow an illustrated half inning.', url: 'https://pointcast.xyz/baseball/' },
    { title: 'The reading shelf', tag: 'Reading · Books', desc: 'Twenty reading doors with companions and connection maps.', url: 'https://pointcast.xyz/books/' },
    { title: 'Everyday Works', tag: 'Design Study', desc: 'Twelve useful everyday ideas with $3–$29 accessible targets.', url: 'https://pointcast.xyz/everyday-works/' },
  ];

  const searchInput = document.getElementById('townSearchInput');
  const searchForm = document.getElementById('townSearchForm');
  const searchDrawer = document.getElementById('searchDrawer');
  const searchResultsGrid = document.getElementById('searchResultsGrid');
  const searchResultsCount = document.getElementById('searchResultsCount');
  const closeSearchBtn = document.getElementById('closeSearchBtn');

  function runTownSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      searchDrawer.classList.remove('open');
      return;
    }
    const matches = TOWN_CATALOG.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.tag.toLowerCase().includes(q) ||
        item.desc.toLowerCase().includes(q)
    );
    searchDrawer.classList.add('open');
    searchResultsCount.textContent = `${matches.length} matching door${matches.length === 1 ? '' : 's'} for "${query.trim()}"`;

    if (matches.length === 0) {
      searchResultsGrid.innerHTML = `
        <a href="https://pointcast.xyz/search?q=${encodeURIComponent(query.trim())}" class="search-hit">
          <span class="search-hit-tag">Full Catalog</span>
          <span class="search-hit-title">Search all 532 doors on pointcast.xyz →</span>
          <span class="search-hit-desc">Open full server search for "${query.trim()}".</span>
        </a>
      `;
      return;
    }

    searchResultsGrid.innerHTML = matches
      .slice(0, 8)
      .map(
        (m) => `
      <a href="${m.url}" class="search-hit">
        <span class="search-hit-tag">${m.tag}</span>
        <span class="search-hit-title">${m.title} ↗</span>
        <span class="search-hit-desc">${m.desc}</span>
      </a>
    `
      )
      .join('');
  }

  searchInput.addEventListener('input', (e) => runTownSearch(e.target.value));
  searchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    runTownSearch(searchInput.value);
  });
  closeSearchBtn.addEventListener('click', () => {
    searchInput.value = '';
    searchDrawer.classList.remove('open');
  });

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchInput.focus();
      searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  /* ------------------------------------------------------------------------
     4. SHORTWAVE INTERACTIVE BAND TUNER & LIVE COMPOSER
     ------------------------------------------------------------------------ */
  const swMessages = [
    { id: 1, freq: 10.675, author: 'tz2FjJ…xdFw', age: '1h · from the square', text: 'sup sup' },
    { id: 2, freq: 5.325, author: 'visitor', age: '1d · from the bar', text: 'hi from the west side — marine layer finally clearing' },
    { id: 3, freq: 7.600, author: 'El Segundo Rec Courts', age: 'Sep 28 · from the field', text: 'On the air from El Segundo Recreation Park courts: 1–4 in the rack · 1 reporter · 15:45' },
    { id: 4, freq: 10.525, author: 'tz2FjJ…xdFw', age: 'Sep 28 · from the square', text: 'Spinning one for the afternoon build.', spotify: 'Lucky Man (2012 Remaster) — Emerson, Lake & Palmer' },
  ];
  let activeSwId = 1;

  const swDial = document.getElementById('swDial');
  const swMsgList = document.getElementById('swMsgList');
  const swFreqReadout = document.getElementById('swFreqReadout');
  const swCallerReadout = document.getElementById('swCallerReadout');

  function renderShortwave() {
    // Build ticks 3..12 MHz (each MHz has 4 subdivisions = 37 ticks)
    let ticksHtml = '';
    for (let i = 0; i <= 36; i++) {
      const isMajor = i % 4 === 0;
      const mhz = 3 + i / 4;
      ticksHtml += `<span class="sw-tick ${isMajor ? 'major' : ''}" ${isMajor ? `data-mhz="${mhz}"` : ''}></span>`;
    }

    // Add interactive amber signal pins
    const pinsHtml = swMessages
      .map((m) => {
        const pct = Math.max(2, Math.min(98, ((m.freq - 3) / 9) * 100));
        const height = 16 + ((Math.round(m.freq * 100) % 15) + 4);
        const isActive = m.id === activeSwId;
        return `
          <button
            type="button"
            class="sw-pin ${isActive ? 'active' : ''}"
            style="left: ${pct.toFixed(1)}%; --pin-h: ${height}px;"
            data-sw-id="${m.id}"
            title="${m.freq.toFixed(3)} MHz — ${m.author}"
          >
            <span class="sw-pin-dot"></span>
            <span class="sw-pin-stem"></span>
          </button>
        `;
      })
      .join('');

    swDial.innerHTML = ticksHtml + pinsHtml;

    const active = swMessages.find((m) => m.id === activeSwId) || swMessages[0];
    swFreqReadout.textContent = active.freq.toFixed(3);
    swCallerReadout.textContent = `${active.author.toUpperCase()} · ${active.age.toUpperCase()}`;

    swMsgList.innerHTML = swMessages
      .map(
        (m) => `
      <button type="button" class="sw-msg ${m.id === activeSwId ? 'active' : ''}" data-sw-id="${m.id}">
        <span class="sw-msg-freq">${m.freq.toFixed(3)}</span>
        <div>
          <div class="sw-msg-meta">${m.author} · ${m.age}</div>
          <p class="sw-msg-text">${escapeHtml(m.text)}</p>
          ${m.spotify ? `<div class="sw-spotify-chip">♫ ${escapeHtml(m.spotify)}</div>` : ''}
        </div>
      </button>
    `
      )
      .join('');

    document.querySelectorAll('[data-sw-id]').forEach((el) => {
      el.addEventListener('click', () => {
        activeSwId = Number(el.dataset.swId);
        playRadioChirp();
        renderShortwave();
      });
    });
  }

  function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  document.getElementById('shortwaveForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('shortwaveInput');
    const val = input.value.trim();
    if (!val) return;
    const newFreq = Number((3.4 + Math.random() * 8.1).toFixed(3));
    const newId = Date.now();
    swMessages.unshift({
      id: newId,
      freq: newFreq,
      author: 'you · visitor',
      age: 'just now · on air',
      text: val,
    });
    activeSwId = newId;
    input.value = '';
    playRadioChirp();
    renderShortwave();
    showToast(`Broadcast live on ${newFreq.toFixed(3)} MHz`);
  });

  renderShortwave();

  /* ------------------------------------------------------------------------
     5. EL SEGUNDO LOCAL LAYER (Sports tabs + Neighborhood Radius filter)
     ------------------------------------------------------------------------ */
  const NEIGHBORHOODS = [
    { name: 'El Segundo', mi: 0, dir: 'Hub' },
    { name: 'Manhattan Beach', mi: 3, dir: 'S' },
    { name: 'Playa del Rey', mi: 3, dir: 'NW' },
    { name: 'Hermosa Beach', mi: 5, dir: 'S' },
    { name: 'Hawthorne', mi: 4, dir: 'E' },
    { name: 'Redondo Beach', mi: 6, dir: 'S' },
    { name: 'Venice', mi: 7, dir: 'NW' },
    { name: 'Inglewood', mi: 6, dir: 'NE' },
    { name: 'Torrance', mi: 8, dir: 'SE' },
    { name: 'Culver City', mi: 8, dir: 'N' },
    { name: 'Santa Monica', mi: 9, dir: 'NW' },
    { name: 'Palos Verdes', mi: 12, dir: 'S' },
    { name: 'San Pedro', mi: 16, dir: 'SE' },
    { name: 'Downtown LA', mi: 15, dir: 'NE' },
    { name: 'Long Beach', mi: 20, dir: 'SE' },
  ];

  const hoodChips = document.getElementById('hoodChips');
  const radiusSummary = document.getElementById('radiusSummary');

  function renderRadius(maxMi) {
    const visible = NEIGHBORHOODS.filter((n) => n.mi <= maxMi);
    radiusSummary.textContent = `${visible.length} places within ${maxMi} mi of Main & Grand`;
    hoodChips.innerHTML = visible
      .map(
        (n) => `
      <a href="https://pointcast.xyz/search?q=${encodeURIComponent(n.name)}" class="hood-chip">
        ${n.name} <span>${n.mi === 0 ? '0 mi' : `${n.mi} mi ${n.dir}`}</span>
      </a>
    `
      )
      .join('');
  }

  document.querySelectorAll('.radius-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.radius-pill').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      renderRadius(Number(btn.dataset.radius));
    });
  });
  renderRadius(25);

  const sportsContent = document.getElementById('sportsContent');
  document.querySelectorAll('[data-sports]').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('[data-sports]').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      if (tab.dataset.sports === 'local') {
        sportsContent.innerHTML = `
          <div class="sports-score">
            <span class="sports-team">The Squeeze</span>
            <span class="sports-rec">1–1</span>
          </div>
          <div class="mono" style="font-size: 10.5px; color: var(--ink-muted); margin-top: 4px;">
            PTL · Mixed 4.0 · Snapshot 2026-10-06
          </div>
          <div style="margin-top: 10px; font-size: 12px;">
            <a href="https://pointcast.xyz/pickleball" class="text-link">Find a court ↗</a>
          </div>
        `;
      } else {
        sportsContent.innerHTML = `
          <div class="sports-score">
            <span class="sports-team">LA Lakers / Kings</span>
            <span class="sports-rec" style="font-size: 14px;">South Bay</span>
          </div>
          <div class="mono" style="font-size: 10.5px; color: var(--ink-muted); margin-top: 4px;">
            Training facilities 1.2 mi from Main &amp; Grand
          </div>
          <div style="margin-top: 10px; font-size: 12px;">
            <a href="https://pointcast.xyz/el-segundo" class="text-link">Open LA sports desk ↗</a>
          </div>
        `;
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. INTERACTIVE ROOMS STAGE (Tabs + Rosebud + Bloom Canvas + Sitting)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-room]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.room;
      document.querySelectorAll('[data-room]').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      document.querySelectorAll('.room-panel').forEach((p) => p.classList.remove('active'));
      const panel = document.getElementById(`room-${target}`);
      if (panel) panel.classList.add('active');
      if (target === 'bloom') resizeBloomCanvas();
    });
  });

  /* --- 6a. Rosebud Drum House & Unified Counter --- */
  let drumHits = 97893;
  function incrementDrumCounter() {
    drumHits += 1;
    const formatted = drumHits.toLocaleString('en-US');
    document.querySelectorAll('[data-drum-count]').forEach((el) => {
      el.textContent = formatted;
    });
  }

  function triggerPad(padIndex) {
    playDrumVoice(padIndex);
    incrementDrumCounter();
    document.querySelectorAll(`[data-pad="${padIndex}"]`).forEach((btn) => {
      btn.classList.add('hit');
      setTimeout(() => btn.classList.remove('hit'), 110);
    });
  }

  document.querySelectorAll('[data-pad]').forEach((btn) => {
    btn.addEventListener('click', () => triggerPad(Number(btn.dataset.pad)));
  });

  // Keyboard shortcuts A/S/K/L when not typing in an input
  const KEY_TO_PAD = { a: 0, s: 1, k: 2, l: 3 };
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const key = e.key.toLowerCase();
    if (key in KEY_TO_PAD) {
      triggerPad(KEY_TO_PAD[key]);
    }
  });

  // 8-step loop sequencer
  const seqPattern = [0, 3, 1, 3, 0, 2, 1, 3]; // -1 = off, 0..3 = pad voice
  const seqActive = [true, false, true, true, true, true, true, false];
  let seqPlaying = false;
  let seqStep = 0;
  let seqTimer = null;

  const seqStepsEl = document.getElementById('seqSteps');
  const seqPlayBtn = document.getElementById('seqPlayBtn');

  function renderSeqSteps() {
    seqStepsEl.innerHTML = seqActive
      .map(
        (isOn, i) => `
      <button
        type="button"
        class="seq-step ${isOn ? 'on' : ''} ${seqPlaying && i === seqStep ? 'playing' : ''}"
        data-step="${i}"
        aria-label="Step ${i + 1} ${isOn ? 'active' : 'muted'}"
      ></button>
    `
      )
      .join('');

    seqStepsEl.querySelectorAll('.seq-step').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.step);
        seqActive[idx] = !seqActive[idx];
        renderSeqSteps();
      });
    });
  }

  seqPlayBtn.addEventListener('click', () => {
    seqPlaying = !seqPlaying;
    if (seqPlaying) {
      seqPlayBtn.textContent = '■ Stop Loop';
      seqStep = 0;
      const tick = () => {
        if (seqActive[seqStep]) triggerPad(seqPattern[seqStep]);
        renderSeqSteps();
        seqStep = (seqStep + 1) % seqActive.length;
      };
      tick();
      seqTimer = setInterval(tick, 275); // ~108 BPM eighth notes
    } else {
      seqPlayBtn.textContent = '▶ Play Loop';
      clearInterval(seqTimer);
      renderSeqSteps();
    }
  });
  renderSeqSteps();

  /* --- 6b. Keyboard Bloom Interactive Canvas --- */
  const BLOOM_PHRASE = 'fff jjj fj fj dd kk ss ll coastal morning in el segundo';
  const bloomCanvas = document.getElementById('bloomCanvas');
  const bloomCtx = bloomCanvas.getContext('2d');
  const bloomPrompt = document.getElementById('bloomPrompt');
  const bloomInput = document.getElementById('bloomInput');
  const bloomCountPill = document.getElementById('bloomCountPill');
  let bloomParticles = [];
  let totalBlooms = 0;

  function resizeBloomCanvas() {
    const rect = bloomCanvas.parentElement.getBoundingClientRect();
    bloomCanvas.width = Math.max(300, Math.floor(rect.width));
    bloomCanvas.height = Math.max(180, Math.floor(rect.height));
  }

  function spawnBloom(charCode) {
    totalBlooms += 1;
    bloomCountPill.textContent = `${totalBlooms} bloom${totalBlooms === 1 ? '' : 's'} grown`;
    const colors = ['#f2a57c', '#e7c655', '#8fd1a2', '#b8bdf9', '#f7f0e2'];
    const color = colors[charCode % colors.length];
    bloomParticles.push({
      x: 40 + Math.random() * (bloomCanvas.width - 80),
      y: 34 + Math.random() * (bloomCanvas.height - 68),
      r: 4,
      maxR: 26 + (charCode % 24),
      petals: 5 + (charCode % 4),
      rot: Math.random() * Math.PI * 2,
      alpha: 0.95,
      color,
    });
  }

  function renderBloomPrompt(typed) {
    const len = typed.length;
    const done = escapeHtml(BLOOM_PHRASE.slice(0, len));
    const cur = escapeHtml(BLOOM_PHRASE.slice(len, len + 1) || ' ');
    const rest = escapeHtml(BLOOM_PHRASE.slice(len + 1));
    bloomPrompt.innerHTML = `<span class="typed">${done}</span><span class="cursor-char">${cur}</span>${rest}`;
  }

  function animateBlooms() {
    if (bloomCanvas.width > 0) {
      bloomCtx.fillStyle = 'rgba(13, 24, 18, 0.18)';
      bloomCtx.fillRect(0, 0, bloomCanvas.width, bloomCanvas.height);

      bloomParticles = bloomParticles.filter((p) => p.alpha > 0.03);
      for (const p of bloomParticles) {
        p.r += (p.maxR - p.r) * 0.08;
        p.rot += 0.012;
        p.alpha *= 0.985;

        bloomCtx.save();
        bloomCtx.translate(p.x, p.y);
        bloomCtx.rotate(p.rot);
        bloomCtx.globalAlpha = p.alpha;
        bloomCtx.strokeStyle = p.color;
        bloomCtx.lineWidth = 1.6;

        for (let i = 0; i < p.petals; i++) {
          const angle = (Math.PI * 2 * i) / p.petals;
          bloomCtx.beginPath();
          bloomCtx.ellipse(
            Math.cos(angle) * p.r * 0.55,
            Math.sin(angle) * p.r * 0.55,
            p.r * 0.42,
            p.r * 0.18,
            angle,
            0,
            Math.PI * 2
          );
          bloomCtx.stroke();
        }
        bloomCtx.fillStyle = p.color;
        bloomCtx.beginPath();
        bloomCtx.arc(0, 0, 2.5, 0, Math.PI * 2);
        bloomCtx.fill();
        bloomCtx.restore();
      }
    }
    requestAnimationFrame(animateBlooms);
  }

  bloomInput.addEventListener('input', (e) => {
    const val = e.target.value;
    renderBloomPrompt(val);
    if (val.length > 0) {
      const code = val.charCodeAt(val.length - 1);
      playKalimbaNote(code);
      spawnBloom(code);
    }
  });

  document.getElementById('bloomResetBtn').addEventListener('click', () => {
    bloomInput.value = '';
    totalBlooms = 0;
    bloomCountPill.textContent = '0 blooms grown';
    bloomParticles = [];
    renderBloomPrompt('');
    bloomInput.focus();
  });

  window.addEventListener('resize', resizeBloomCanvas);
  resizeBloomCanvas();
  renderBloomPrompt('');
  animateBlooms();

  /* --- 6c. Thursday Sitting Timer --- */
  let sitDurationSec = 120;
  let sitRemainingSec = 120;
  let sitRunning = false;
  let sitInterval = null;

  const sittingClock = document.getElementById('sittingClock');
  const sittingPhase = document.getElementById('sittingPhase');
  const breathRing = document.getElementById('breathRing');
  const sitToggleBtn = document.getElementById('sitToggleBtn');

  function formatTimer(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function stopSitting(completed = false) {
    sitRunning = false;
    clearInterval(sitInterval);
    breathRing.classList.remove('active');
    sitToggleBtn.textContent = 'Begin sit';
    sittingPhase.textContent = completed ? 'Complete' : 'Ready';
    if (completed) {
      playSingingBowl();
      showToast('Thursday sit complete. Thank you for pausing.');
    }
  }

  document.querySelectorAll('[data-sit-min]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopSitting(false);
      document.querySelectorAll('[data-sit-min]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      sitDurationSec = Number(btn.dataset.sitMin) * 60;
      sitRemainingSec = sitDurationSec;
      sittingClock.textContent = formatTimer(sitRemainingSec);
    });
  });

  sitToggleBtn.addEventListener('click', () => {
    if (sitRunning) {
      stopSitting(false);
    } else {
      if (sitRemainingSec <= 0) sitRemainingSec = sitDurationSec;
      sitRunning = true;
      breathRing.classList.add('active');
      sitToggleBtn.textContent = 'Pause';
      sittingPhase.textContent = 'Breathe in · out';
      playSingingBowl();
      sitInterval = setInterval(() => {
        sitRemainingSec -= 1;
        sittingClock.textContent = formatTimer(Math.max(0, sitRemainingSec));
        if (sitRemainingSec <= 0) {
          stopSitting(true);
        }
      }, 1000);
    }
  });

  /* ------------------------------------------------------------------------
     7. THE WIRE & 10 CHANNELS FILTERABLE LEDGER
     ------------------------------------------------------------------------ */
  const CHANNELS = [
    { code: 'ALL', label: 'All Channels', count: 507, color: '#161918' },
    { code: 'CH.FD', label: 'Front Door', count: 194, color: '#185fa5' },
    { code: 'CH.GDN', label: 'Garden', count: 73, color: '#22543d' },
    { code: 'CH.SPN', label: 'Spinning', count: 70, color: '#d4891c' },
    { code: 'CH.ESC', label: 'El Segundo', count: 56, color: '#5b4fb3' },
    { code: 'CH.VST', label: 'Visit', count: 32, color: '#a84220' },
    { code: 'CH.GF', label: 'Good Feels', count: 31, color: '#c45b78' },
    { code: 'CH.BTL', label: 'Battler', count: 22, color: '#39414a' },
    { code: 'CH.CRT', label: 'Court', count: 16, color: '#1c7c7d' },
    { code: 'CH.FCT', label: 'Faucet', count: 10, color: '#7b5e3b' },
    { code: 'CH.BDY', label: 'Birthday', count: 3, color: '#9c3d8c' },
  ];

  const WIRE_BLOCKS = [
    { num: '№ 0786', ch: 'CH.FD', date: 'Nov 11', title: 'Two Coast Commons studies: a Santa Barbara surf house and fresh local milk', desc: 'Two long studies published as a public good — sources beside every claim. Studies, not offers.', url: 'https://pointcast.xyz/coast-commons/' },
    { num: '№ 0785', ch: 'CH.ESC', date: 'Nov 11', title: 'Coast Commons: shared houses for the beach towns', desc: 'A calm architectural and economic sketch for neighborhood-owned coastal commons.', url: 'https://pointcast.xyz/coast-commons/' },
    { num: '№ 0783', ch: 'CH.GF', date: 'Nov 09', title: 'Light Companion: a small shared light between people', desc: 'A gentle ambient presence experiment built for two desks in different time zones.', url: 'https://pointcast.xyz/archive' },
    { num: '№ 0782', ch: 'CH.FD', date: 'Nov 08', title: 'Baby Bonfire: an open exploration', desc: 'Gathering warm notes, small sparks, and neighborhood rituals in one open thread.', url: 'https://pointcast.xyz/baby-bonfire/' },
    { num: '№ 0780', ch: 'CH.SPN', date: 'Nov 05', title: 'Call or be called: the phone is an AI surface again', desc: 'Field notes on voice-first interfaces, tiny switchboards, and polite software.', url: 'https://pointcast.xyz/archive' },
    { num: '№ 0741', ch: 'CH.GDN', date: 'Oct 21', title: 'Friend Frame: a wall your friends program', desc: 'Leave a small poem, sketch, or greeting on a shared frame without algorithmic reach.', url: 'https://pointcast.xyz/rooms' },
    { num: '№ 0705', ch: 'CH.ESC', date: 'Oct 14', title: 'El Segundo Motors: The Segundo Line', desc: 'Modular autonomous coastal transit pods governed by human dispatchers.', url: 'https://pointcast.xyz/b/0705' },
    { num: '№ 0692', ch: 'CH.CRT', date: 'Oct 06', title: 'The Squeeze · South Bay PTL Mixed 4.0', desc: 'Court reports, rack counts at Rec Park, and friendly local league snapshots.', url: 'https://pointcast.xyz/pickleball/the-squeeze/' },
    { num: '№ 0678', ch: 'CH.VST', date: 'Sep 29', title: '100 Webhook Ideas for a Connected Town', desc: 'A small signal, a useful action — 100 proposed open contracts for builders and agents.', url: 'https://pointcast.xyz/webhooks/' },
    { num: '№ 0655', ch: 'CH.BTL', date: 'Sep 18', title: 'DRUM VS & The Ten-Second Arcade', desc: 'Eight quick rhythm games in the drum house, from Beat Runner VII to Steady Hands.', url: 'https://pointcast.xyz/drum/' },
    { num: '№ 0621', ch: 'CH.FCT', date: 'Sep 04', title: 'x402 Paid Town Actions on Etherlink', desc: 'Pricing small machine actions starting at one cent in USDC — transparent receipts.', url: 'https://pointcast.xyz/for-agents' },
    { num: '№ 0590', ch: 'CH.BDY', date: 'Aug 28', title: 'Today’s Dog: Plate 30 / 30 — Florence is sitting', desc: 'Claim today’s Almanac portrait for free, drawn from the English Springer Spaniel plate.', url: 'https://pointcast.xyz/almanac' },
  ];

  let activeChannel = 'ALL';
  let wireOffset = 0;

  const channelBar = document.getElementById('channelBar');
  const wireGrid = document.getElementById('wireGrid');

  function renderWire() {
    channelBar.innerHTML = CHANNELS.map(
      (c) => `
      <button type="button" class="channel-pill ${c.code === activeChannel ? 'active' : ''}" data-channel="${c.code}" style="--ch-color: ${c.color};">
        <span class="ch-swatch"></span>
        <span>${c.code === 'ALL' ? c.label : `${c.code} ${c.label}`}</span>
        <span style="opacity: 0.6;">${c.count}</span>
      </button>
    `
    ).join('');

    channelBar.querySelectorAll('.channel-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeChannel = btn.dataset.channel;
        wireOffset = 0;
        renderWire();
      });
    });

    const filtered = activeChannel === 'ALL' ? WIRE_BLOCKS : WIRE_BLOCKS.filter((b) => b.ch === activeChannel);
    const rotated = [...filtered.slice(wireOffset), ...filtered.slice(0, wireOffset)].slice(0, 6);

    wireGrid.innerHTML = rotated
      .map(
        (b) => `
      <a href="${b.url}" class="wire-card">
        <div class="wire-card-meta">
          <span>${b.ch} · ${b.date}</span>
          <span class="wire-block-num">${b.num}</span>
        </div>
        <h3 class="wire-card-title">${b.title}</h3>
        <p class="wire-card-desc">${b.desc}</p>
        <span class="wire-card-foot">Read dispatch ↗</span>
      </a>
    `
      )
      .join('');
  }

  document.getElementById('shuffleWireBtn').addEventListener('click', () => {
    activeChannel = 'ALL';
    wireOffset = (wireOffset + 3) % WIRE_BLOCKS.length;
    renderWire();
    showToast('Dealt six dispatches from the archive.');
  });
  renderWire();

  /* ------------------------------------------------------------------------
     8. COPY BUTTONS & SLEEK COLLAPSIBLE TOWN DOCK
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(text);
        showToast('Copied to clipboard');
      } catch {
        showToast('Ready to copy: ' + text);
      }
    });
  });

  const townDock = document.getElementById('townDock');
  const dockToggleBtn = document.getElementById('dockToggleBtn');
  dockToggleBtn.addEventListener('click', () => {
    const isCollapsed = townDock.classList.toggle('collapsed');
    dockToggleBtn.textContent = isCollapsed ? 'Town Dock ↑' : 'Hide';
    dockToggleBtn.setAttribute('aria-expanded', String(!isCollapsed));
  });

  document.getElementById('dockSayBtn').addEventListener('click', () => {
    const sw = document.getElementById('shortwaveInput');
    sw.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => sw.focus(), 350);
  });

  document.getElementById('dockSearchBtn').addEventListener('click', () => {
    searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => searchInput.focus(), 350);
  });

  /* ------------------------------------------------------------------------
     9. DYNAMIC UNFURL STUDIO (6 Iconic Editions + Multi-Surface Previews + Export)
     ------------------------------------------------------------------------ */
  const UNFURL_EDITIONS = [
    {
      num: '01',
      slug: 'morning-broadsheet',
      name: 'Morning Broadsheet',
      title: 'PointCast — Find a little wonder.',
      desc: 'A small internet town broadcasting from El Segundo: 507 numbered blocks, 107 small apps, live radio, and 50 open MCP tools.',
      img: './assets/unfurl/01-morning-broadsheet.png',
      accent: '#22543D',
    },
    {
      num: '02',
      slug: 'night-arcade',
      name: 'Night Arcade',
      title: 'PointCast · Night Arcade Edition',
      desc: '124 drum pages, 8 ten-second arcade games, and live public hits. No account needed — jump in and play.',
      img: './assets/unfurl/02-night-arcade.png',
      accent: '#D9F93B',
    },
    {
      num: '03',
      slug: 'segundo-sunset',
      name: 'Segundo Sunset',
      title: 'El Segundo Motors · The Segundo Line',
      desc: 'One pod is a ride. Eight pods are a train. Modular coastal transit for the South Bay — Block № 0705.',
      img: './assets/unfurl/03-segundo-sunset.png',
      accent: '#B8BDF9',
    },
    {
      num: '04',
      slug: 'shortwave-band',
      name: 'Shortwave Band',
      title: 'Shortwave · Say it once. The whole town hears it.',
      desc: 'Tune the 3–12 MHz band from El Segundo. Anything you say lands on every open page within a second.',
      img: './assets/unfurl/04-shortwave-band.png',
      accent: '#E6A837',
    },
    {
      num: '05',
      slug: 'drum-house',
      name: 'Drum House',
      title: 'Nouns Drum Club & Rosebud — Everybody’s in the band.',
      desc: 'Turn your keyboard into an instrument (A · S · K · L), build one of 81 reactive bands, and trade live notes.',
      img: './assets/unfurl/05-drum-house.png',
      accent: '#A84220',
    },
    {
      num: '06',
      slug: 'agent-desk',
      name: 'The Agent Desk',
      title: 'Hello, agent. Here is the honest count.',
      desc: '50 open MCP tools with zero handshake, JSON twins on every page, and honest town telemetry from El Segundo.',
      img: './assets/unfurl/06-agent-desk.png',
      accent: '#185FA5',
    },
  ];

  // Deterministic daily rotation default (changes once per PT calendar day)
  const daySeed = Math.floor(Date.now() / 86400000);
  let activeEditionIdx = daySeed % UNFURL_EDITIONS.length;

  const editionPicker = document.getElementById('editionPicker');
  const unfurlEditionUrl = document.getElementById('unfurlEditionUrl');
  const openEditionRouteBtn = document.getElementById('openEditionRouteBtn');
  const unfurlPosterImg = document.getElementById('unfurlPosterImg');
  const unfurlCaptionLeft = document.getElementById('unfurlCaptionLeft');
  const liveStampToggle = document.getElementById('liveStampToggle');
  const liveStampRibbon = document.getElementById('liveStampRibbon');
  const liveStampText = document.getElementById('liveStampText');
  const imsgImg = document.getElementById('imsgImg');
  const imsgTitle = document.getElementById('imsgTitle');
  const socialImg = document.getElementById('socialImg');
  const socialTitle = document.getElementById('socialTitle');
  const socialDesc = document.getElementById('socialDesc');
  const slackImg = document.getElementById('slackImg');
  const slackTitle = document.getElementById('slackTitle');
  const slackDesc = document.getElementById('slackDesc');
  const slackEmbed = document.getElementById('slackEmbed');

  function getLiveStampString() {
    const clock = document.getElementById('liveClock')?.textContent || '12:28 PM PT';
    const freq = swFreqReadout?.textContent || '10.675';
    return `LIVE STAMP · ${clock} · ${drumHits.toLocaleString('en-US')} DRUM HITS · ${freq} MHz`;
  }

  function renderUnfurlStudio() {
    const ed = UNFURL_EDITIONS[activeEditionIdx];
    const baseHref = window.location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '');
    const normalizedBase = baseHref.endsWith('/') ? baseHref : `${baseHref}/`;
    const fullUrl = normalizedBase.startsWith('http')
      ? `${normalizedBase}share/${ed.slug}/`
      : `https://mhoydich.github.io/pointcast-homepage-redesign/share/${ed.slug}/`;

    editionPicker.innerHTML = UNFURL_EDITIONS.map(
      (item, idx) => `
      <button type="button" class="edition-pill ${idx === activeEditionIdx ? 'active' : ''}" data-edition="${idx}" style="--ed-accent: ${item.accent};">
        <span class="edition-swatch" aria-hidden="true"></span>
        <span>
          <span class="edition-pill-num">${item.num} / 06</span>
          <span class="edition-pill-name">${item.name}</span>
        </span>
      </button>
    `
    ).join('');

    editionPicker.querySelectorAll('.edition-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeEditionIdx = Number(btn.dataset.edition);
        renderUnfurlStudio();
      });
    });

    unfurlEditionUrl.textContent = fullUrl;
    openEditionRouteBtn.href = `./share/${ed.slug}/`;
    unfurlPosterImg.src = ed.img;
    unfurlPosterImg.alt = `${ed.name} collector unfurl poster`;
    unfurlCaptionLeft.textContent = `${ed.num} / 06 · ${ed.name}`;
    liveStampText.textContent = getLiveStampString();
    liveStampRibbon.classList.toggle('hidden', !liveStampToggle.checked);

    // Sync all platform previews
    imsgImg.src = ed.img;
    imsgTitle.textContent = ed.title;
    socialImg.src = ed.img;
    socialTitle.textContent = ed.title;
    socialDesc.textContent = ed.desc;
    slackImg.src = ed.img;
    slackTitle.textContent = ed.title;
    slackDesc.textContent = ed.desc;
    slackEmbed.style.borderLeftColor = ed.accent;
  }

  document.querySelectorAll('[data-surface]').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.surface;
      document.querySelectorAll('[data-surface]').forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      document.querySelectorAll('.surface-view').forEach((v) => v.classList.remove('active'));
      document.getElementById(`surface-${target}`)?.classList.add('active');
    });
  });

  document.getElementById('rotateEditionBtn').addEventListener('click', () => {
    activeEditionIdx = (activeEditionIdx + 1) % UNFURL_EDITIONS.length;
    renderUnfurlStudio();
  });

  liveStampToggle.addEventListener('change', () => {
    liveStampRibbon.classList.toggle('hidden', !liveStampToggle.checked);
  });

  document.getElementById('copyEditionLinkBtn').addEventListener('click', async () => {
    const url = unfurlEditionUrl.textContent;
    try {
      await navigator.clipboard.writeText(url);
      showToast(`Copied edition link: ${UNFURL_EDITIONS[activeEditionIdx].name}`);
    } catch {
      showToast(`Edition link ready: ${url}`);
    }
  });

  document.getElementById('downloadUnfurlBtn').addEventListener('click', () => {
    const ed = UNFURL_EDITIONS[activeEditionIdx];
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, 1200, 630);

      if (liveStampToggle.checked) {
        const stamp = getLiveStampString();
        ctx.font = '600 18px Menlo, monospace';
        const tw = ctx.measureText(stamp).width;
        const padX = 18;
        const boxW = tw + padX * 2 + 18;
        const bx = 34;
        const by = 630 - 66;
        ctx.fillStyle = 'rgba(15, 22, 19, 0.90)';
        ctx.fillRect(bx, by, boxW, 38);
        ctx.strokeStyle = '#E6A837';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, boxW, 38);
        ctx.fillStyle = '#2F9E66';
        ctx.beginPath();
        ctx.arc(bx + 18, by + 19, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FAF6EE';
        ctx.fillText(stamp, bx + 32, by + 25);
      }

      const link = document.createElement('a');
      link.download = `pointcast-${ed.slug}-1200x630.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      showToast(`Downloaded ${ed.name} (1200×630 PNG)`);
    };
    img.src = ed.img;
  });

  renderUnfurlStudio();
  setInterval(() => {
    if (liveStampText) liveStampText.textContent = getLiveStampString();
  }, 5000);
})();
