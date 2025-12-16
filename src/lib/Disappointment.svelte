<script>
    import { onMount } from 'svelte';
    import * as d3 from 'd3';
    import { addOrUpdateLine, addOrUpdateThumbPin } from './utils.js';
  
    let svg;
    let contentBox;
    let svgWidth, svgHeight;
    let d3Svg;
    let initialSetup = true;
    let connectingLine = false;
    
    const MAX_LINE_DELAY = 750;
    
    let lineToBox = { line: null, startingPos: null, endingPos: null };
    let lineFromBox = { line: null, startingPos: null, endingPos: null };
  
    let topPin = { ellipse: null, pos: [0, 0] };
    let boxTopPin = { ellipse: null, pos: [0, 0] };
    let boxBottomPin = { ellipse: null, pos: [0, 0] };
  
    function updatePositions() {
      if (!svg || !contentBox) return;
  
      svgWidth = svg.clientWidth;
      svgHeight = svg.clientHeight;
  
      const svgRect = svg.getBoundingClientRect();
      const boxRect = contentBox.getBoundingClientRect();
      
      topPin.pos = [svgWidth / 2, 0];
  
      boxTopPin.pos = [
        boxRect.left - svgRect.left + boxRect.width / 2,
        boxRect.top - svgRect.top
      ];
  
      boxBottomPin.pos = [
        boxRect.left - svgRect.left + boxRect.width / 2,
        boxRect.bottom - svgRect.top
      ];
    }
  
    function setup() {
      updatePositions();
      
      if (initialSetup) {
        // Use IntersectionObserver to trigger when box scrolls into view
        const observer = new IntersectionObserver(entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting && !connectingLine) {
              connectingLine = true;
              
              // Step 1: Top pin appears
              addOrUpdateThumbPin(d3Svg, topPin);
  
              // Step 2: Box top pin appears, then line draws
              setTimeout(() => {
                addOrUpdateThumbPin(d3Svg, boxTopPin);
                setTimeout(() => {
                  addOrUpdateLine(d3Svg, lineToBox, topPin.pos, boxTopPin.pos);
                }, MAX_LINE_DELAY / 2);
              }, MAX_LINE_DELAY);
  
              // Step 3: Box bottom pin appears, then line draws
              setTimeout(() => {
                addOrUpdateThumbPin(d3Svg, boxBottomPin);
                setTimeout(() => {
                  const lineEndY = svgHeight * 0.95;
                  addOrUpdateLine(d3Svg, lineFromBox, boxBottomPin.pos, [boxBottomPin.pos[0], lineEndY]);
                }, MAX_LINE_DELAY / 2);
              }, MAX_LINE_DELAY * 3);
            }
          });
        }, {
          threshold: 0.5
        });
  
        observer.observe(contentBox);
        initialSetup = false;
      } else {
        // Immediate update on resize if lines already drawn
        if (connectingLine) {
          addOrUpdateThumbPin(d3Svg, topPin);
          addOrUpdateThumbPin(d3Svg, boxTopPin);
          addOrUpdateThumbPin(d3Svg, boxBottomPin);
          addOrUpdateLine(d3Svg, lineToBox, topPin.pos, boxTopPin.pos);
          const lineEndY = svgHeight * 0.95;
          addOrUpdateLine(d3Svg, lineFromBox, boxBottomPin.pos, [boxBottomPin.pos[0], lineEndY]);
        }
      }
    }
  
    onMount(() => {
      d3Svg = d3.select(svg);
      
      setTimeout(() => {
        setup();
      }, 100);
  
      window.addEventListener('resize', () => {
        updatePositions();
        if (connectingLine) {
          addOrUpdateThumbPin(d3Svg, topPin);
          addOrUpdateThumbPin(d3Svg, boxTopPin);
          addOrUpdateThumbPin(d3Svg, boxBottomPin);
          addOrUpdateLine(d3Svg, lineToBox, topPin.pos, boxTopPin.pos);
          const lineEndY = svgHeight * 0.95;
          addOrUpdateLine(d3Svg, lineFromBox, boxBottomPin.pos, [boxBottomPin.pos[0], lineEndY]);
        }
      });
    });
  </script>
  
  <section class="section">
    <svg bind:this={svg} class="decorative-svg"></svg>
  
    <div class="disappointment-box" bind:this={contentBox}>
      <div class="box-inner">
        <div class="text-content">
          <h2 class="section-heading">I Tried Something New and Wasn't Immediately Perfect at It: A Tragedy</h2>
          <p><strong>Day 1:</strong> Downloaded chess app. Played first game. Lost spectacularly. "It's fine," I said, "everyone starts somewhere."</p>
          <p><strong>Day 141:</strong> Still losing. Still saying "it's fine." My Elo rating? It's plateaued so hard it might as well be a geological formation.</p>
          <p>My Duolingo streak for learning chess openings? <strong>87 consecutive days.</strong> My improvement? Let's just say the graph is flatter than my motivation after hanging my queen for the 47th time.</p>
        </div>
        
        <div class="image-container">
          <img src="assets/duolingo_rating.png" alt="Chess rating" />
        </div>
      </div>
    </div>
  </section>
  
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Grotesk:wght@400;700&display=swap');
  
    .section {
      position: relative;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 100px 20px;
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
  
    .disappointment-box {
      position: relative;
      background: rgba(255, 255, 255, 0.98);
      border: 4px solid #000;
      padding: 60px;
      max-width: 1200px;
      width: 85%;
      box-shadow: 12px 12px 0px rgba(0, 0, 0, 0.1);
      z-index: 2;
    }
  
    .box-inner {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: 40px;
      align-items: center;
    }
  
    .text-content {
      font-family: 'Space Grotesk', sans-serif;
      line-height: 1.8;
      font-size: 18px;
    }
  
    .section-heading {
      font-family: 'Bebas Neue', sans-serif;
      font-size: clamp(28px, 4vw, 42px);
      font-weight: 400;
      margin-bottom: 25px;
      color: #222;
      line-height: 1.2;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
  
    .text-content p {
      margin-bottom: 20px;
    }
  
    .text-content strong {
      color: #00CDB7;
      font-weight: 700;
    }
  
    .image-container img {
      width: 100%;
      border: 3px solid #000;
      box-shadow: 6px 6px 0px rgba(0, 0, 0, 0.1);
    }
  
    @media (max-width: 968px) {
      .box-inner {
        grid-template-columns: 1fr;
      }
  
      .image-container {
        max-width: 350px;
        margin: 0 auto;
      }
    }
  </style>