<script>
  import { onMount } from 'svelte';
  import * as d3 from 'd3';
  import { addOrUpdateLine, addOrUpdateThumbPin } from './utils.js';

  let svg;
  let conclusionContent;
  let svgWidth, svgHeight;
  let d3Svg;
  let initialSetup = true;
  
  const MAX_LINE_DELAY = 750;
  
  let line = { line: null, startingPos: null, endingPos: null };
  let topPin = { ellipse: null, pos: [0, 0] };

  function updatePositions() {
    if (!svg || !conclusionContent) return;

    svgWidth = svg.clientWidth;
    svgHeight = svg.clientHeight;

    const boxRect = conclusionContent.getBoundingClientRect();
    const svgRect = svg.getBoundingClientRect();
    
    const pinX = boxRect.left - svgRect.left + boxRect.width / 2;
    const pinY = boxRect.top - svgRect.top;
    
    topPin.pos = [pinX, pinY];
  }

  function setup() {
    updatePositions();
    
    if (initialSetup) {
      // Step 1: Draw line from top
      setTimeout(() => {
        const lineStartY = svgHeight * 0.05;
        addOrUpdateLine(d3Svg, line, [topPin.pos[0], lineStartY], topPin.pos);
        
        // Step 2: Add pin at top of box after delay
        setTimeout(() => {
          addOrUpdateThumbPin(d3Svg, topPin);
        }, MAX_LINE_DELAY / 2);
      }, MAX_LINE_DELAY);
      
      initialSetup = false;
    } else {
      // Immediate update on resize
      const lineStartY = svgHeight * 0.05;
      addOrUpdateLine(d3Svg, line, [topPin.pos[0], lineStartY], topPin.pos);
      addOrUpdateThumbPin(d3Svg, topPin);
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

<section class="conclusion-section">
  <svg bind:this={svg} class="decorative-svg"></svg>

  <div class="conclusion-box" bind:this={conclusionContent}>
    <h2>The Verdict: Staying Stuck Is a Skill (Sort Of)</h2>
    <p>
      So what separates fast improvers from plateau players?
    </p>
    <p>
      It's not talent. It's not memorization. It's not even winning more games early on.
    </p>
    <p>
      It's <strong>adaptability</strong>. Fast improvers thrive in unfamiliar positions. They bounce back from losses harder. They beat stronger opponents when the game goes off-script. They dominate the opening and maintain their edge throughout.
    </p>
    <p>
      Plateau players (myself included) rely on structure and theory. When preparation ends and chaos begins, we crumble. Our win rates plummet against stronger opposition. We tilt after losses instead of resetting.
    </p>
    <p>
      <strong>The good news?</strong> This is learnable. The bad news? It requires embracing chaos instead of avoiding it. It means playing positions you don't understand. Losing more intentionally. Fighting back immediately after getting crushed.
    </p>
    <p>
      Fast improvers don't just study more—they <em>struggle</em> more productively. They've learned what plateau players haven't: <strong>improvement happens in the discomfort zone, not the comfort zone.</strong>
    </p>
    <p style="margin-top: 50px; font-size: 18px; color: #666; font-style: italic;">
      Case closed. Rating unchanged. Ego thoroughly bruised but now armed with data and a gameplan.
    </p>
    <p style="margin-top: 20px; font-size: 16px; color: #999;">
      Time to go lose some games on purpose. For science.
    </p>
  </div>
</section>

<style>
  .conclusion-section {
    position: relative;
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 100px 20px;
    background: linear-gradient(135deg, #fafafa 0%, #f0f0f0 100%);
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

  .conclusion-box {
    position: relative;
    z-index: 2;
    background: rgba(255, 255, 255, 0.98);
    border: 4px solid #000;
    border-radius: 20px;
    padding: 60px 80px;
    max-width: 950px;
    box-shadow: 12px 12px 0 rgba(0, 0, 0, 0.1);
    text-align: center;
  }

  .conclusion-box h2 {
    font-size: 44px;
    margin-bottom: 35px;
    font-weight: 900;
    color: #ef5b5b;
    line-height: 1.2;
  }

  .conclusion-box p {
    font-size: 19px;
    line-height: 1.75;
    margin-bottom: 22px;
    color: #222;
    font-family: system-ui, -apple-system, Segoe UI, sans-serif;
  }

  .conclusion-box strong {
    color: #ef5b5b;
    font-weight: 700;
  }

  .conclusion-box em {
    color: #2f6fed;
    font-style: italic;
    font-weight: 600;
  }

  @media (max-width: 820px) {
    .conclusion-box {
      padding: 50px 40px;
      max-width: 90%;
    }
    
    .conclusion-box h2 {
      font-size: 36px;
    }
    
    .conclusion-box p {
      font-size: 17px;
    }
  }

  @media (max-width: 520px) {
    .conclusion-section {
      padding: 60px 20px;
    }
    
    .conclusion-box {
      padding: 40px 30px;
      border-radius: 16px;
    }
    
    .conclusion-box h2 {
      font-size: 28px;
      margin-bottom: 25px;
    }
    
    .conclusion-box p {
      font-size: 16px;
      line-height: 1.65;
    }
  }
</style>