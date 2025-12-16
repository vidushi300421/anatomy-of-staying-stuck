<script>
    import { onMount } from 'svelte';
    import * as d3 from 'd3';
    import { addOrUpdateLine, addOrUpdateThumbPin } from './utils.js';
  
    let svg;
    let heroContent;
    let svgWidth, svgHeight;
    let d3Svg;
    let initialSetup = true;
    
    const MAX_LINE_DELAY = 750;
    
    let line = { line: null, startingPos: null, endingPos: null };
    let bottomPin = { ellipse: null, pos: [0, 0] };
  
    function updatePositions() {
      if (!svg || !heroContent) return;
  
      svgWidth = svg.clientWidth;
      svgHeight = svg.clientHeight;
  
      const boxRect = heroContent.getBoundingClientRect();
      const svgRect = svg.getBoundingClientRect();
      
      const pinX = boxRect.left - svgRect.left + boxRect.width / 2;
      const pinY = boxRect.bottom - svgRect.top;
      
      bottomPin.pos = [pinX, pinY];
    }
  
    function setup() {
      updatePositions();
      
      if (initialSetup) {
        // Step 1: Add pin at bottom of box
        setTimeout(() => {
          addOrUpdateThumbPin(d3Svg, bottomPin);
          
          // Step 2: Draw line downward after delay
          setTimeout(() => {
            const lineEndY = svgHeight * 0.95;
            addOrUpdateLine(d3Svg, line, bottomPin.pos, [bottomPin.pos[0], lineEndY]);
          }, MAX_LINE_DELAY / 2);
        }, MAX_LINE_DELAY);
        
        initialSetup = false;
      } else {
        // Immediate update on resize
        addOrUpdateThumbPin(d3Svg, bottomPin);
        const lineEndY = svgHeight * 0.95;
        addOrUpdateLine(d3Svg, line, bottomPin.pos, [bottomPin.pos[0], lineEndY]);
      }
    }
  
    onMount(() => {
      d3Svg = d3.select(svg);
      setup();
  
      window.addEventListener('resize', setup);
      
      return () => {
        window.removeEventListener('resize', setup);
      };
    });
  </script>
  
  <section class="hero-section">
    <svg bind:this={svg} class="decorative-svg"></svg>
  
    <div class="hero-content" bind:this={heroContent}>
      <div class="title-container">
        <h1 class="hero-title">
          The anatomy of<br>
          <span class="highlight">staying stuck</span><br>
          in chess (and in life)
        </h1>
      </div>
  
      <div class="byline-container">
        <svg width="120" height="40" viewBox="0 0 120 40">
          <text x="0" y="25" class="byline-text">by Vidushi P</text>
        </svg>
      </div>
    </div>
  </section>
  
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Grotesk:wght@400;700&display=swap');
    
    .hero-section {
      position: relative;
      width: 100vw;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  
    .decorative-svg {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 1;
    }
  
    .hero-content {
      position: relative;
      z-index: 2;
      width: 85%;
      max-width: 1100px;
      padding: 80px 60px;
      background: rgba(255, 255, 255, 0.98);
      border: 4px solid #000;
      box-shadow: 12px 12px 0px rgba(0, 0, 0, 0.1);
    }
  
    .title-container {
      text-align: center;
      margin-bottom: 30px;
    }
  
    .hero-title {
      font-family: 'Bebas Neue', sans-serif;
      font-size: clamp(40px, 6vw, 80px);
      font-weight: 400;
      line-height: 1.1;
      margin: 0;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
  
    .highlight {
      color: #00CDB7;
      font-weight: 400;
    }
  
    .byline-container {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
  
    .byline-text {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 16px;
      font-style: italic;
      fill: #333;
      letter-spacing: 0.05em;
    }
  
    @media (max-width: 768px) {
      .hero-content {
        width: 90%;
        padding: 50px 30px;
      }
    }
  </style>