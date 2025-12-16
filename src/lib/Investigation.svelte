<script>
    import { onMount } from 'svelte';
    import * as d3 from 'd3';
    import { addOrUpdateLine, addOrUpdateThumbPin } from './utils.js';
  
    let investigationSection;
    let textBox;
    let visualBox;
    let overlaySvg;
    let d3Svg;
    let svgWidth, svgHeight;
    let connectingLine = false;
  
    let currentStep = 0;
    let previousStep = -1;
  
    const MAX_DELAY = 750;
  
    let leftPin = { ellipse: null, pos: [0, 0] };
    let rightPin = { ellipse: null, pos: [0, 0] };
    let topLeft = { line: null, startingPos: null, endingPos: null };
    let topRight = { line: null, startingPos: null, endingPos: null };
  
    const steps = [
      "So I did what any reasonable person does when faced with stagnation: I downloaded games from Lichess, opened Python, and pretended I knew what I was doing.",
      "<strong>Downloaded 20,000+ chess games</strong> from the Lichess database.",
      "<strong>Filtered to players with 30+ games</strong>—can't study improvement if they quit after five.",
      "<strong>Analyzed the first 30 games</strong> for each player. This is the critical window.",
      "<strong>Split by rating at game 30:</strong> Top 25% vs Bottom 25%.",
      "<strong>10 Plateau Players</strong>—stuck at ~500-600 rating.",
      "<strong>10 Fast Improvers</strong>—reached ~800+ rating.",
      "What separates them? Let's find out."
    ];
  
    function updatePositions() {
      if (!investigationSection || !textBox || !visualBox || !overlaySvg) return;
  
      svgWidth = investigationSection.getBoundingClientRect().width;
      svgHeight = investigationSection.getBoundingClientRect().height;
  
      const textBoxWidth = textBox.offsetWidth;
      const visualBoxWidth = visualBox.offsetWidth;
      const textBoxTop = textBox.offsetTop;
      const visualBoxTop = visualBox.offsetTop;
  
      leftPin.pos = [textBox.offsetLeft + textBoxWidth / 2, textBoxTop];
      rightPin.pos = [visualBox.offsetLeft + visualBoxWidth / 2, visualBoxTop];
    }
  
    function setup() {
      updatePositions();
  
      if (!connectingLine) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting && !connectingLine) {
                connectingLine = true;
                addOrUpdateLine(d3Svg, topLeft, [svgWidth * 0.5, 0], leftPin.pos);
                setTimeout(() => {
                  addOrUpdateLine(d3Svg, topRight, [svgWidth * 0.5, 0], rightPin.pos);
                }, MAX_DELAY);
              }
            });
          },
          { threshold: 0.5 }
        );
  
        observer.observe(investigationSection);
      }
    }
  
    function handleScroll() {
      if (!investigationSection) return;
  
      const rect = investigationSection.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      const sectionHeight = rect.height;
      const scrollProgress = Math.max(0, Math.min(1, (windowHeight - rect.top) / (sectionHeight * 0.85)));
  
      const newStep = Math.floor(scrollProgress * 8);
      if (newStep !== currentStep) {
        previousStep = currentStep;
        currentStep = newStep;
      }
    }
  
    onMount(() => {
      d3Svg = d3.select(overlaySvg);
  
      setTimeout(() => {
        setup();
      }, 100);
  
      window.addEventListener('resize', () => {
        updatePositions();
        if (connectingLine) {
          addOrUpdateThumbPin(d3Svg, leftPin);
          addOrUpdateThumbPin(d3Svg, rightPin);
          addOrUpdateLine(d3Svg, topLeft, [svgWidth * 0.5, 0], leftPin.pos);
          addOrUpdateLine(d3Svg, topRight, [svgWidth * 0.5, 0], rightPin.pos);
        }
      });
  
      window.addEventListener('scroll', handleScroll);
  
      return () => {
        window.removeEventListener('scroll', handleScroll);
      };
    });
  </script>
  
<section bind:this={investigationSection} class="investigation-section">
    <svg bind:this={overlaySvg} class="overlay-svg"></svg>
  
    <div class="text-box" bind:this={textBox}>
      <div class="pin top-pin"></div>
  
      <h2 class="section-heading">The Investigation</h2>
  
      <div class="step-content">
        {#each steps as text, idx}
          {#if currentStep === idx}
            <p class="step-text current fade-in">
              {@html text}
            </p>
          {/if}
        {/each}
      </div>
    </div>
  
    <div class="visual-box" bind:this={visualBox}>
      <div class="pin top-pin"></div>
  
      <div class="visual-content">
        <!-- Step visuals… unchanged -->
        {#if currentStep <= 1}
          <div class="visual-step fade-in" style="opacity: {currentStep === 0 ? 1 : 0.5}">
            <div class="database-icon">
              <div class="db-cylinder top"></div>
              <div class="db-cylinder mid"></div>
              <div class="db-cylinder bottom"></div>
            </div>
            <div class="text-title">Lichess</div>
            <div class="text-sub">20,000+ games</div>
          </div>
        {/if}
  
        {#if currentStep === 2}
          <div class="visual-step fade-in">
            <div class="filter-visual">
              <div class="players-grid">
                {#each Array(20) as _, i}
                  <div 
                    class="player-dot"
                    class:filtered={i >= 12}
                    style="animation-delay: {i * 30}ms"
                  ></div>
                {/each}
              </div>
              <div class="filter-label">30+ games filter</div>
            </div>
          </div>
        {/if}
  
        {#if currentStep === 3}
          <div class="visual-step fade-in">
            <div class="games-grid">
              {#each Array(30) as _, i}
                <div class="game-square" style="animation-delay: {i * 20}ms"></div>
              {/each}
            </div>
            <div class="grid-label">First 30 Games</div>
          </div>
        {/if}
  
        {#if currentStep === 4}
          <div class="visual-step fade-in">
            <div class="quartile-visual">
              <div class="quartile-bar">
                <div class="q-section bottom">Bottom 25%</div>
                <div class="q-section mid1">25-50%</div>
                <div class="q-section mid2">50-75%</div>
                <div class="q-section top">Top 25%</div>
              </div>
              <div class="quartile-arrows">
                <div class="q-arrow left">⬅</div>
                <div class="q-arrow right">➡</div>
              </div>
            </div>
          </div>
        {/if}
  
        {#if currentStep === 5}
          <div class="visual-step fade-in">
            <div class="split-visual">
              <div class="split-group left">
                <div class="split-icon">📊</div>
                <div class="split-label">Bottom 25%</div>
                <div class="split-rating">~500-600</div>
              </div>
              <div class="split-divider">VS</div>
              <div class="split-group right">
                <div class="split-icon">📈</div>
                <div class="split-label">Top 25%</div>
                <div class="split-rating">~800+</div>
              </div>
            </div>
          </div>
        {/if}
  
        <!-- Plateau card -->
        {#if currentStep === 5}
          <div class="visual-step fade-in">
            <div class="group-card plateau-players">
              <div class="card-icon">📊</div>
              <div class="card-title">Plateau Players</div>
              <div class="card-number">10</div>
              <div class="rating-chart">
                {#each Array(10) as _, i}
                  <div class="rating-bar plateau" style="height: {35 + i}%"></div>
                {/each}
              </div>
            </div>
          </div>
        {/if}
  
        <!-- Fast improvers -->
        {#if currentStep === 6}
          <div class="visual-step fade-in">
            <div class="group-card fast-improvers">
              <div class="card-icon">📈</div>
              <div class="card-title">Fast Improvers</div>
              <div class="card-number">10</div>
              <div class="rating-chart">
                {#each Array(10) as _, i}
                  <div class="rating-bar fast" style="height: {60 + i * 4}%"></div>
                {/each}
              </div>
            </div>
          </div>
        {/if}
  
        {#if currentStep === 7}
          <div class="visual-step fade-in">
            <div class="split-visual">
              <div class="split-group left">
                <div class="split-icon">📊</div>
                <div class="split-label">Plateau</div>
                <div class="split-rating">~500-600</div>
              </div>
              <div class="split-divider">VS</div>
              <div class="split-group right">
                <div class="split-icon">📈</div>
                <div class="split-label">Fast</div>
                <div class="split-rating">~800+</div>
              </div>
            </div>
          </div>
        {/if}
  
      </div>
    </div>
</section>
  
<style>
    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Grotesk:wght@400;700&display=swap');
  
    .investigation-section {
      position: relative;
      min-height: 500vh;
      padding: 100px 20px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      gap: 60px;
    }
  
    .overlay-svg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1;
    }
  
    .text-box,
    .visual-box {
      position: sticky;
      top: 100px;
      background: rgba(255, 255, 255, 0.98);
      border: 4px solid #000;
      padding: 60px;
      box-shadow: 12px 12px 0px rgba(0, 0, 0, 0.1);
      z-index: 2;
    }
  
    .text-box {
      width: 45%;
      max-width: 600px;
      min-height: 200px;
      height: fit-content;
    }
  
    .visual-box {
      width: 40%;
      max-width: 500px;
      min-height: 500px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  
    .pin {
      position: absolute;
      width: 20px;
      height: 20px;
      background: #ef4444;
      border: 2px solid #000;
      border-radius: 50%;
      box-shadow: 0 2px 4px rgba(0,0,0,0.2);
      z-index: 3;
    }
  
    .top-pin {
      top: -10px;
      left: 50%;
      transform: translateX(-50%);
    }
  
    .section-heading {
      font-family: 'Bebas Neue', sans-serif;
      font-size: clamp(28px, 4vw, 38px);
      margin-bottom: 30px;
      color: #222;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
  
    .step-content {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 18px;
      line-height: 1.8;
      min-height: 100px;
    }
  
    .step-text.current {
      background: rgba(0, 205, 183, 0.25);
      animation: highlightSweep 0.8s ease-out forwards;
    }
  
    @keyframes highlightSweep {
      from { background-size: 0% 100%; }
      to { background-size: 100% 100%; }
    }
  
    .visual-content {
      width: 100%;
    }
  
    .fade-in {
      animation: fadeIn 0.6s ease-out forwards;
    }
  
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
  
    /* Database */
    .database-icon { margin: 0 auto 20px; width: 120px; }
    .db-cylinder {
      width: 120px;
      height: 30px;
      background: #00CDB7;
      border: 3px solid #000;
      border-radius: 50%;
      margin: -5px 0;
      animation: dbPulse 0.6s ease-out forwards;
    }
    .db-cylinder.mid {
      height: 40px;
      border-radius: 0;
      border-left: 3px solid #000;
      border-right: 3px solid #000;
      animation-delay: 0.2s;
    }
    @keyframes dbPulse {
      from { opacity: 0; transform: scale(0.8); }
      to { opacity: 1; transform: scale(1); }
    }
  
    /* Filter visual */
    .players-grid {
      display: grid;
      grid-template-columns: repeat(5, 1fr);
      gap: 10px;
    }
    .player-dot {
      width: 40px;
      height: 40px;
      background: #00CDB7;
      border: 2px solid #000;
      border-radius: 50%;
      opacity: 0;
      animation: popIn 0.3s ease-out forwards;
    }
    .player-dot.filtered { background: #ddd; opacity: 0.3; }
  
    @keyframes popIn {
      from { opacity: 0; transform: scale(0); }
      to { opacity: 1; transform: scale(1); }
    }
  
    /* Games grid */
    .games-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 8px;
    }
    .game-square {
      aspect-ratio: 1;
      background: #00CDB7;
      border: 2px solid #000;
      opacity: 0;
      animation: slideIn 0.3s ease-out forwards;
    }
  
    @keyframes slideIn {
      from { opacity: 0; transform: scale(0.5); }
      to { opacity: 1; transform: scale(1); }
    }
  
    .grid-label {
      font-family: 'Bebas Neue', sans-serif;
      font-size: 24px;
      margin-top: 10px;
    }
  
    /* Quartile visual */
    .quartile-bar { display: flex; flex-direction: column; gap: 2px; }
    .q-section {
      padding: 15px;
      border: 3px solid #000;
      font-weight: bold;
      font-size: 14px;
      animation: slideIn 0.4s ease-out forwards;
    }
    .q-section.bottom { background: #ef4444; color: white; }
    .q-section.mid1, .q-section.mid2 { background: #ddd; }
    .q-section.top { background: #00CDB7; color: white; }
  
    .quartile-arrows { display: flex; justify-content: space-between; }
    .q-arrow { font-size: 32px; animation: pulse 1s infinite; }
    .q-arrow.left { color: #ef4444; }
    .q-arrow.right { color: #00CDB7; }
  
    @keyframes pulse { 50% { opacity: 0.5; } }
  
    /* Split visual */
    .split-visual {
      display: flex; align-items: center; gap: 15px;
    }
  
    .split-group {
      flex: 1;
      padding: 20px;
      border: 3px solid #000;
      border-radius: 8px;
      text-align: center;
    }
    .split-group.left { background: #ef4444; color: white; }
    .split-group.right { background: #00CDB7; color: white; }
  
    .split-icon { font-size: 40px; margin-bottom: 8px; }
    .split-label { font-family: 'Bebas Neue'; }
    .split-rating { opacity: 0.9; }
  
    .split-divider {
      font-family: 'Bebas Neue';
      font-size: 28px;
      font-weight: bold;
    }
  
    /* Group cards */
    .group-card {
      border: 4px solid #000;
      padding: 30px;
      border-radius: 8px;
      color: white;
    }
  
    .group-card.fast-improvers { background: #00CDB7; }
    .group-card.plateau-players { background: #ef4444; }
  
    /* FIXED — the broken rule is removed */
    .card-icon {
      font-size: 48px;
      margin-bottom: 10px;
    }
  
    .card-title {
      font-family: 'Bebas Neue';
      font-size: 28px;
      margin-bottom: 10px;
    }
  
    .card-number {
      font-size: 60px;
      font-weight: bold;
      margin-bottom: 15px;
    }
  
    .rating-chart {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      height: 80px;
    }
  
    .rating-bar {
      width: 20px;
      background: rgba(255,255,255,0.4);
      border: 2px solid #000;
      opacity: 0;
      animation: barGrow 0.4s ease-out forwards;
    }
  
    @keyframes barGrow {
      from { opacity: 0; height: 0; }
      to { opacity: 1; }
    }
  
    @media (max-width: 968px) {
      .investigation-section {
        flex-direction: column;
        gap: 40px;
      }
  
      .text-box,
      .visual-box {
        position: relative;
        top: 0;
        width: 85%;
      }
    }
</style>
