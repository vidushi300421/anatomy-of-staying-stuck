<script>
    import { onMount, onDestroy } from "svelte";
    import * as d3 from "d3";
  
    import bounceData from "../data/act3_bounce_back.json";
    import upsetData from "../data/act3_offbook_upset.json";
    import winrateData from "../data/act3_offbook_winrate.json";
  
    let sectionEl;
    let svgEl;
  
    const STAGES = 3; // 0 = win rate bars, 1 = upset rate bars, 2 = bounce back
    const DUR = 900;
  
    let stage = 0;
    let lastStage = -1;
  
    let width = 0;
    let height = 0;
  
    let svg, g;
    let axisX, axisY;
    let tooltipG;
  
    const COLORS = {
      ink: "#111111",
      fast: "#2f6fed",
      plateau: "#ef5b5b",
      draw: "#44c28a",
      loss: "#e8e8e8",
      note: "#fff2a8"
    };
  
    // Process win rate data
    const winrateGroups = winrateData?.groups || ["Fast Improvers", "Plateau Players"];
    const winrateBuckets = winrateData?.buckets || [];
    const winrateRates = winrateData?.win_rates || [];
  
    // Process upset data
    const upsetGroups = upsetData?.groups || ["Fast Improvers", "Plateau Players"];
    const upsetBuckets = upsetData?.buckets || [];
    const upsetRates = upsetData?.upset_rates || [];
  
    // Process bounce data
    const bounceGroups = bounceData?.groups || ["Fast Improvers", "Plateau Players"];
    const bounceRates = bounceData?.bounce_rate || [];
  
    // Create all cells for morphing
    const allCells = [];
    
    // Win rate cells (3 buckets x 2 groups = 6 cells)
    winrateGroups.forEach((group, gi) => {
      winrateBuckets.forEach((bucket, bi) => {
        allCells.push({
          id: `${gi}-${bi}`,
          group,
          groupIdx: gi,
          bucket,
          bucketIdx: bi,
          winRate: winrateRates[gi]?.[bi] || 0,
          upsetRate: upsetRates[gi]?.[bi] || 0,
          bounceRate: bounceRates[gi] || 0
        });
      });
    });
  
    const margin = () => {
      const m = Math.round(Math.min(width, height) * 0.06);
      return { top: m * 2.5, right: m * 1.5, bottom: m * 2.2, left: m * 2.8 };
    };
  
    function setSize() {
      const rect = sectionEl?.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect?.width || window.innerWidth));
      height = Math.max(360, Math.floor(rect?.height || window.innerHeight));
    }
  
    function toWinRateBars() {
      const m = margin();
      const innerW = width - m.left - m.right;
      const innerH = height - m.top - m.bottom;
  
      const x0 = d3.scaleBand().domain(winrateBuckets).range([0, innerW]).padding(0.25);
      const x1 = d3.scaleBand().domain([0, 1]).range([0, x0.bandwidth()]).padding(0.15);
      const y = d3.scaleLinear().domain([0, 0.65]).range([innerH, 0]);
  
      axisX
        .transition()
        .duration(DUR * 0.7)
        .style("opacity", 1)
        .attr("transform", `translate(0,${innerH})`)
        .call(d3.axisBottom(x0).tickSize(0))
        .call((g) => {
          g.select(".domain").remove();
          g.selectAll("text")
            .style("text-anchor", "middle")
            .attr("transform", "")
            .attr("dx", "0")
            .attr("dy", "1em");
        });
  
      axisY
        .transition()
        .duration(DUR * 0.7)
        .style("opacity", 1)
        .attr("transform", `translate(0,0)`)
        .call(
          d3
            .axisLeft(y)
            .tickFormat((d) => `${Math.round(d * 100)}%`)
            .ticks(5)
            .tickSize(0)
        )
        .call((g) => g.select(".domain").remove());
  
      g.selectAll("rect.cell")
        .transition()
        .duration(DUR)
        .ease(d3.easeCubicInOut)
        .attr("x", (d) => x0(d.bucket) + x1(d.groupIdx))
        .attr("y", (d) => y(d.winRate))
        .attr("width", x1.bandwidth())
        .attr("height", (d) => innerH - y(d.winRate))
        .attr("rx", 4)
        .attr("ry", 4)
        .attr("fill", (d) => (d.groupIdx === 0 ? COLORS.fast : COLORS.plateau))
        .attr("stroke", "#fff")
        .attr("stroke-width", 2)
        .attr("opacity", 0.9);
    }
  
    function toUpsetRateBars() {
      const m = margin();
      const innerW = width - m.left - m.right;
      const innerH = height - m.top - m.bottom;
  
      const x0 = d3.scaleBand().domain(upsetBuckets).range([0, innerW]).padding(0.25);
      const x1 = d3.scaleBand().domain([0, 1]).range([0, x0.bandwidth()]).padding(0.15);
      const y = d3.scaleLinear().domain([0, 0.45]).range([innerH, 0]);
  
      axisX
        .transition()
        .duration(DUR * 0.7)
        .style("opacity", 1)
        .attr("transform", `translate(0,${innerH})`)
        .call(d3.axisBottom(x0).tickSize(0))
        .call((g) => {
          g.select(".domain").remove();
          g.selectAll("text")
            .style("text-anchor", "middle")
            .attr("transform", "")
            .attr("dx", "0")
            .attr("dy", "1em");
        });
  
      axisY
        .transition()
        .duration(DUR * 0.7)
        .style("opacity", 1)
        .attr("transform", `translate(0,0)`)
        .call(
          d3
            .axisLeft(y)
            .tickFormat((d) => `${Math.round(d * 100)}%`)
            .ticks(5)
            .tickSize(0)
        )
        .call((g) => g.select(".domain").remove());
  
      g.selectAll("rect.cell")
        .transition()
        .duration(DUR)
        .ease(d3.easeCubicInOut)
        .attr("x", (d) => x0(d.bucket) + x1(d.groupIdx))
        .attr("y", (d) => y(d.upsetRate))
        .attr("width", x1.bandwidth())
        .attr("height", (d) => innerH - y(d.upsetRate))
        .attr("rx", 4)
        .attr("ry", 4)
        .attr("fill", (d) => (d.groupIdx === 0 ? COLORS.fast : COLORS.plateau))
        .attr("stroke", "#fff")
        .attr("stroke-width", 2)
        .attr("opacity", 0.9);
    }
  
    function toBounceBars() {
      const m = margin();
      const innerW = width - m.left - m.right;
      const innerH = height - m.top - m.bottom;
  
      const x = d3.scaleBand().domain(bounceGroups).range([0, innerW]).padding(0.3);
      const y = d3.scaleLinear().domain([0, 0.6]).range([innerH, 0]);
  
      axisX
        .transition()
        .duration(DUR * 0.7)
        .style("opacity", 1)
        .attr("transform", `translate(0,${innerH})`)
        .call(d3.axisBottom(x).tickSize(0))
        .call((g) => {
          g.select(".domain").remove();
          g.selectAll("text")
            .style("text-anchor", "middle")
            .attr("transform", "")
            .attr("dx", "0")
            .attr("dy", "1em");
        });
  
      axisY
        .transition()
        .duration(DUR * 0.7)
        .style("opacity", 1)
        .attr("transform", `translate(0,0)`)
        .call(
          d3
            .axisLeft(y)
            .tickFormat((d) => `${Math.round(d * 100)}%`)
            .ticks(5)
            .tickSize(0)
        )
        .call((g) => g.select(".domain").remove());
  
      // For bounce back, we only show first 2 cells (one per group)
      g.selectAll("rect.cell")
        .transition()
        .duration(DUR)
        .ease(d3.easeCubicInOut)
        .attr("x", (d) => {
          if (d.bucketIdx === 0) return x(d.group);
          return -1000; // hide other cells
        })
        .attr("y", (d) => {
          if (d.bucketIdx === 0) return y(d.bounceRate);
          return innerH;
        })
        .attr("width", (d) => (d.bucketIdx === 0 ? x.bandwidth() : 0))
        .attr("height", (d) => {
          if (d.bucketIdx === 0) return innerH - y(d.bounceRate);
          return 0;
        })
        .attr("rx", 6)
        .attr("ry", 6)
        .attr("fill", (d) => (d.groupIdx === 0 ? COLORS.fast : COLORS.plateau))
        .attr("stroke", "#fff")
        .attr("stroke-width", 2)
        .attr("opacity", (d) => (d.bucketIdx === 0 ? 0.9 : 0));
    }
  
    function applyStage(next) {
      if (!g) return;
      if (next === lastStage) return;
      lastStage = next;
  
      if (next === 0) toWinRateBars();
      if (next === 1) toUpsetRateBars();
      if (next === 2) toBounceBars();
    }
  
    function nextStage() {
      stage = Math.min(STAGES - 1, stage + 1);
      applyStage(stage);
    }
  
    function prevStage() {
      stage = Math.max(0, stage - 1);
      applyStage(stage);
    }
  
    function tooltipText(d) {
      if (stage === 0) {
        const pct = (d.winRate * 100).toFixed(1);
        return `${d.group} • ${d.bucket} • ${pct}% win rate`;
      } else if (stage === 1) {
        const pct = (d.upsetRate * 100).toFixed(1);
        return `${d.group} • ${d.bucket} • ${pct}% upset rate`;
      } else {
        const pct = (d.bounceRate * 100).toFixed(1);
        return `${d.group} • ${pct}% bounce-back`;
      }
    }
  
    function showTooltip(d, evt) {
      if (!tooltipG) return;
      const [mx, my] = d3.pointer(evt, svgEl);
      tooltipG.style("opacity", 1);
      tooltipG.select("text").text(tooltipText(d));
  
      const pad = 8;
      const textNode = tooltipG.select("text").node();
      const bb = textNode?.getBBox?.();
      const w = (bb?.width ?? 180) + pad * 2;
      const h = (bb?.height ?? 14) + pad * 2;
  
      tooltipG.select("rect").attr("width", w).attr("height", h);
  
      tooltipG.attr(
        "transform",
        `translate(${Math.min(mx + 12, width - w - 8)},${Math.max(my - h - 12, 8)})`
      );
      tooltipG.select("text").attr("x", pad).attr("y", pad + (bb?.height ?? 14));
    }
  
    function hideTooltip() {
      if (!tooltipG) return;
      tooltipG.style("opacity", 0);
    }
  
    function init() {
      setSize();
  
      svg = d3.select(svgEl);
      svg.attr("width", width).attr("height", height).attr("viewBox", `0 0 ${width} ${height}`);
      svg.selectAll("*").remove();
  
      const m = margin();
      g = svg.append("g").attr("transform", `translate(${m.left},${m.top})`);
  
      axisX = g.append("g").attr("class", "axis axis-x");
      axisY = g.append("g").attr("class", "axis axis-y");
  
      tooltipG = svg.append("g").attr("class", "tooltip").style("opacity", 0);
      tooltipG.append("rect").attr("rx", 10).attr("ry", 10);
      tooltipG.append("text");
  
      g.selectAll("rect.cell")
        .data(allCells, (d) => d.id)
        .enter()
        .append("rect")
        .attr("class", "cell")
        .style("cursor", "pointer")
        .on("mousemove", (evt, d) => showTooltip(d, evt))
        .on("mouseleave", hideTooltip);
  
      applyStage(stage);
    }
  
    function onResize() {
      init();
      applyStage(stage);
    }
  
    function onKeyDown(e) {
      const key = e.key;
  
      if (key === "ArrowDown" || key === "ArrowUp" || key === " " || key === "Enter") {
        e.preventDefault();
      }
  
      if (key === "ArrowDown" || key === " " || key === "Enter") nextStage();
      if (key === "ArrowUp") prevStage();
    }
  
    const noteCopy = (s) => {
      if (s === 0)
        return "Fast improvers maintain 57-58% win rates even after leaving book. Plateau players struggle at 34-39%, showing weaker improvisation skills.";
      if (s === 1)
        return "Against stronger opponents, fast improvers achieve 35-40% upset rates when going off-book. Creative chaos works better for them.";
      return "Fast improvers bounce back with 49% win rate after losses. Plateau players drop to 32%, revealing weaker mental resilience.";
    };
  
    const stageTitle = (s) => {
      if (s === 0) return "Off-Book Win Rate";
      if (s === 1) return "Off-Book Upsets";
      return "Bounce-Back";
    };
  
    onMount(() => {
      init();
      window.addEventListener("resize", onResize);
      window.addEventListener("keydown", onKeyDown, { passive: false });
    });
  
    onDestroy(() => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
    });
  </script>
  
  <section bind:this={sectionEl} class="act3">
    <div class="sticky">
      <div class="frame">
        <svg bind:this={svgEl} class="viz"></svg>
      </div>
  
      <div class="note" aria-label="Act 3 controls">
        <div class="note-top">
          <div class="note-title">
            Act 3
            <span class="note-sub">
              {stageTitle(stage)}
            </span>
          </div>
  
          <div class="controls">
            <button class="btn" on:click={prevStage} disabled={stage === 0} aria-label="Previous">
              ↑
            </button>
            <button
              class="btn"
              on:click={nextStage}
              disabled={stage === STAGES - 1}
              aria-label="Next"
            >
              ↓
            </button>
          </div>
        </div>
  
        <div class="note-body">{noteCopy(stage)}</div>
  
        <div class="hint">Use <strong>↑</strong> / <strong>↓</strong> to morph</div>
  
        <div class="legend">
          <span class="dot fast"></span><span>Fast</span>
          <span class="dot plateau"></span><span>Plateau</span>
        </div>
      </div>
    </div>
  </section>
  
  <style>
    :global(.axis text) {
      font-family: system-ui, -apple-system, Segoe UI, sans-serif;
      font-size: 12px;
      fill: #222;
    }
  
    :global(.tooltip rect) {
      fill: rgba(17, 17, 17, 0.92);
    }
    :global(.tooltip text) {
      fill: #fff;
      font-family: system-ui, -apple-system, Segoe UI, sans-serif;
      font-size: 12px;
    }
  
    .act3 {
      position: relative;
      width: 100%;
      min-height: 120vh;
    }
  
    .sticky {
      position: sticky;
      top: 0;
      height: 100vh;
      display: grid;
      place-items: center;
    }
  
    .frame {
      width: min(1100px, 92vw);
      height: min(680px, 84vh);
      background: rgba(255, 255, 255, 0.96);
      border: 3px solid #111;
      box-shadow: 10px 10px 0 rgba(0, 0, 0, 0.08);
      border-radius: 14px;
      overflow: hidden;
      position: relative;
    }
  
    .viz {
      width: 100%;
      height: 100%;
      display: block;
    }
  
    .note {
      position: absolute;
      top: 4vh;
      right: 4vw;
      width: 250px;
      background: #fff2a8;
      border: 2px solid #111;
      border-radius: 12px;
      padding: 12px;
      box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.1);
      z-index: 5;
      user-select: none;
    }
  
    .note-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 10px;
    }
  
    .note-title {
      font-weight: 800;
      color: #111;
      font-family: system-ui, -apple-system, Segoe UI, sans-serif;
      font-size: 14px;
      display: flex;
      gap: 8px;
      align-items: baseline;
    }
  
    .note-sub {
      font-weight: 700;
      opacity: 0.75;
      font-size: 12px;
    }
  
    .controls {
      display: flex;
      gap: 6px;
    }
  
    .btn {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      border: 2px solid #111;
      background: #fff;
      font-weight: 900;
      cursor: pointer;
      box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.12);
      line-height: 1;
    }
    .btn:disabled {
      opacity: 0.4;
      cursor: default;
    }
  
    .note-body {
      margin-top: 8px;
      font-size: 12.5px;
      line-height: 1.35;
      color: #111;
      font-family: system-ui, -apple-system, Segoe UI, sans-serif;
    }
  
    .hint {
      margin-top: 8px;
      font-size: 12px;
      opacity: 0.8;
      font-family: system-ui, -apple-system, Segoe UI, sans-serif;
    }
  
    .legend {
      margin-top: 10px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: #111;
      font-family: system-ui, -apple-system, Segoe UI, sans-serif;
    }
  
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 999px;
      display: inline-block;
      border: 1.5px solid #111;
    }
    .dot.fast {
      background: #2f6fed;
    }
    .dot.plateau {
      background: #ef5b5b;
    }
  
    @media (max-width: 820px) {
      .frame {
        width: 94vw;
        height: 78vh;
      }
      .note {
        width: 220px;
        top: 3vh;
        right: 3vw;
      }
    }
  
    @media (max-width: 520px) {
      .note {
        width: 200px;
        top: 2.5vh;
        right: 2.5vw;
        padding: 10px;
      }
      :global(.axis text) {
        font-size: 10px;
      }
    }
  </style>