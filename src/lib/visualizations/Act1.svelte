<script>
  import { onMount, onDestroy } from "svelte";
  import * as d3 from "d3";

  import outcomeHeatmap from "../data/act1_outcome_heatmap.json";
  import totalWins from "../data/act1_total_wins.json";
  import upsetWins from "../data/act1_upset_wins.json";

  let sectionEl;
  let svgEl;

  const N_GAMES = 30;
  const STAGES = 3; // 0 heatmap, 1 wins, 2 upset wins
  const DUR = 900;

  // --- stage state (keyboard driven) ---
  let stage = 0;
  let lastStage = -1;

  let width = 0;
  let height = 0;

  let svg, g;
  let axisX, axisY;
  let tooltipG;

  const players = Array.isArray(totalWins?.players) ? totalWins.players.slice(0, 20) : [];
  const groups = Array.isArray(totalWins?.group) ? totalWins.group.slice(0, 20) : [];
  const winsArr = Array.isArray(totalWins?.wins) ? totalWins.wins.slice(0, 20) : [];
  const upsetArr = Array.isArray(upsetWins?.upset_wins) ? upsetWins.upset_wins.slice(0, 20) : [];

  const displayPlayers = players.map((_, i) => `Player ${i + 1}`);

  const allPlayers = Array.isArray(outcomeHeatmap?.players) ? outcomeHeatmap.players : [];
  const allGames = Array.isArray(outcomeHeatmap?.games) ? outcomeHeatmap.games : d3.range(1, N_GAMES + 1);
  const matrix = Array.isArray(outcomeHeatmap?.values) ? outcomeHeatmap.values : [];

  const cells = [];
  for (let p = 0; p < players.length; p++) {
    const rawName = players[p];
    const rowIdx = allPlayers.indexOf(rawName);
    if (rowIdx === -1) continue;
    const row = matrix[rowIdx];
    if (!Array.isArray(row)) continue;

    for (let gi = 0; gi < Math.min(N_GAMES, allGames.length, row.length); gi++) {
      cells.push({
        id: `${p}-${gi}`,
        pIdx: p,
        playerRaw: rawName,
        player: displayPlayers[p],
        group: groups[p] || (p < 10 ? "Fast" : "Plateau"),
        game: allGames[gi],
        gIdx: gi,
        outcome: row[gi]
      });
    }
  }

  const isWin = (v) => v === 1;
  const isDraw = (v) => v === 2;

  const COLORS = {
    ink: "#111111",
    fast: "#2f6fed",
    plateau: "#ef5b5b",
    draw: "#44c28a",
    loss: "#e8e8e8",
    note: "#fff2a8"
  };

  function outcomeFill(d) {
    if (isWin(d.outcome)) return COLORS.fast;
    if (isDraw(d.outcome)) return COLORS.draw;
    return COLORS.loss;
  }
  function groupStroke(d) {
    return d.group === "Fast" ? COLORS.fast : COLORS.plateau;
  }

  const margin = () => {
    const m = Math.round(Math.min(width, height) * 0.06);
    return { top: m * 2, right: m, bottom: m * 1.6, left: m * 2.2 };
  };

  function setSize() {
    const rect = sectionEl?.getBoundingClientRect();
    width = Math.max(320, Math.floor(rect?.width || window.innerWidth));
    height = Math.max(360, Math.floor(rect?.height || window.innerHeight));
  }

  function scalesHeatmap(innerW, innerH) {
    const games = allGames.slice(0, N_GAMES);
    const x = d3.scaleBand().domain(games).range([0, innerW]).padding(0.08);
    const y = d3.scaleBand().domain(displayPlayers).range([0, innerH]).padding(0.08);
    return { x, y, games };
  }

  function scalesBars(innerW, innerH, maxY) {
    const x = d3.scaleBand().domain(displayPlayers).range([0, innerW]).padding(0.18);
    const y = d3.scaleLinear().domain([0, maxY]).nice().range([innerH, 0]);
    return { x, y };
  }

  function toHeatmap() {
    const m = margin();
    const innerW = width - m.left - m.right;
    const innerH = height - m.top - m.bottom;

    const { x, y, games } = scalesHeatmap(innerW, innerH);

    axisX
      .transition()
      .duration(DUR * 0.7)
      .style("opacity", 1)
      .attr("transform", `translate(0,0)`)
      .call(
        d3.axisTop(x)
          .tickValues(games.filter((d) => d % 5 === 0))
          .tickSize(0)
      )
      .call((g) => g.select(".domain").remove());

    axisY
      .transition()
      .duration(DUR * 0.7)
      .style("opacity", 1)
      .attr("transform", `translate(0,0)`)
      .call(d3.axisLeft(y).tickSize(0))
      .call((g) => g.select(".domain").remove());

    g.selectAll("rect.cell")
      .transition()
      .duration(DUR)
      .ease(d3.easeCubicInOut)
      .attr("x", (d) => x(d.game))
      .attr("y", (d) => y(d.player))
      .attr("width", x.bandwidth())
      .attr("height", y.bandwidth())
      .attr("rx", 3)
      .attr("ry", 3)
      .attr("fill", (d) => outcomeFill(d))
      .attr("stroke", (d) => groupStroke(d))
      .attr("stroke-width", 1.2)
      .attr("opacity", 0.95);
  }

  function toWinsBars() {
    const m = margin();
    const innerW = width - m.left - m.right;
    const innerH = height - m.top - m.bottom;

    const maxWins = d3.max(winsArr) ?? 30;
    const { x, y } = scalesBars(innerW, innerH, maxWins);

    axisX
      .transition()
      .duration(DUR * 0.7)
      .style("opacity", 1)
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickSize(0))
      .call((g) => g.select(".domain").remove());

    axisY
      .transition()
      .duration(DUR * 0.7)
      .style("opacity", 1)
      .attr("transform", `translate(0,0)`)
      .call(d3.axisLeft(y).ticks(6).tickSize(0))
      .call((g) => g.select(".domain").remove());

    const winStackIndexByCellId = new Map();
    for (let p = 0; p < displayPlayers.length; p++) {
      const playerCells = cells.filter((c) => c.pIdx === p);
      const winCells = playerCells.filter((c) => isWin(c.outcome)).sort((a, b) => a.gIdx - b.gIdx);
      winCells.forEach((c, idx) => winStackIndexByCellId.set(c.id, idx));
    }

    const barW = () => Math.max(6, x.bandwidth() * 0.78);
    const barX = (d) => x(d.player) + (x.bandwidth() - barW()) / 2;

    g.selectAll("rect.cell")
      .transition()
      .duration(DUR)
      .ease(d3.easeCubicInOut)
      .attr("x", (d) => barX(d))
      .attr("width", barW())
      .attr("rx", 4)
      .attr("ry", 4)
      .attr("fill", (d) => (d.group === "Fast" ? COLORS.fast : COLORS.plateau))
      .attr("stroke", (d) => groupStroke(d))
      .attr("stroke-width", 1.4)
      .attr("opacity", (d) => (isWin(d.outcome) ? 0.95 : 0))
      .attr("height", (d) => {
        if (!isWin(d.outcome)) return 0;
        const w = winsArr[d.pIdx] ?? 0;
        if (w <= 0) return 0;
        const totalH = innerH - y(w);
        return totalH / Math.max(1, w);
      })
      .attr("y", (d) => {
        if (!isWin(d.outcome)) return innerH;
        const w = winsArr[d.pIdx] ?? 0;
        const idx = winStackIndexByCellId.get(d.id);
        if (w <= 0 || idx == null) return innerH;
        const totalH = innerH - y(w);
        const segH = totalH / Math.max(1, w);
        return innerH - (idx + 1) * segH;
      });
  }

  function toUpsetBars() {
    const m = margin();
    const innerW = width - m.left - m.right;
    const innerH = height - m.top - m.bottom;

    const maxU = d3.max(upsetArr) ?? 10;
    const { x, y } = scalesBars(innerW, innerH, Math.max(1, maxU));

    axisX
      .transition()
      .duration(DUR * 0.7)
      .style("opacity", 1)
      .attr("transform", `translate(0,${innerH})`)
      .call(d3.axisBottom(x).tickSize(0))
      .call((g) => g.select(".domain").remove());

    axisY
      .transition()
      .duration(DUR * 0.7)
      .style("opacity", 1)
      .attr("transform", `translate(0,0)`)
      .call(d3.axisLeft(y).ticks(6).tickSize(0))
      .call((g) => g.select(".domain").remove());

    const upsetUseByCellId = new Map();
    for (let p = 0; p < displayPlayers.length; p++) {
      const playerCells = cells.filter((c) => c.pIdx === p);
      const winCells = playerCells.filter((c) => isWin(c.outcome)).sort((a, b) => a.gIdx - b.gIdx);
      const k = Math.max(0, upsetArr[p] ?? 0);
      winCells.slice(0, k).forEach((c, idx) => upsetUseByCellId.set(c.id, idx));
    }

    const barW = () => Math.max(6, x.bandwidth() * 0.78);
    const barX = (d) => x(d.player) + (x.bandwidth() - barW()) / 2;

    g.selectAll("rect.cell")
      .transition()
      .duration(DUR)
      .ease(d3.easeCubicInOut)
      .attr("x", (d) => barX(d))
      .attr("width", barW())
      .attr("rx", 4)
      .attr("ry", 4)
      .attr("fill", (d) => (d.group === "Fast" ? COLORS.fast : COLORS.plateau))
      .attr("stroke", (d) => groupStroke(d))
      .attr("stroke-width", 1.4)
      .attr("opacity", (d) => (upsetUseByCellId.has(d.id) ? 0.95 : 0))
      .attr("height", (d) => {
        const k = upsetArr[d.pIdx] ?? 0;
        if (!upsetUseByCellId.has(d.id) || k <= 0) return 0;
        const totalH = innerH - y(k);
        return totalH / Math.max(1, k);
      })
      .attr("y", (d) => {
        const k = upsetArr[d.pIdx] ?? 0;
        const idx = upsetUseByCellId.get(d.id);
        if (idx == null || k <= 0) return innerH;
        const totalH = innerH - y(k);
        const segH = totalH / Math.max(1, k);
        return innerH - (idx + 1) * segH;
      });
  }

  function applyStage(next) {
    if (!g) return;
    if (next === lastStage) return;
    lastStage = next;

    if (next === 0) toHeatmap();
    if (next === 1) toWinsBars();
    if (next === 2) toUpsetBars();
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
    const outcome = isWin(d.outcome) ? "Win" : isDraw(d.outcome) ? "Draw" : "Loss";
    return `${d.player} • Game ${d.game} • ${outcome}`;
  }

  function showTooltip(d, evt) {
    if (!tooltipG) return;
    const [mx, my] = d3.pointer(evt, svgEl);
    tooltipG.style("opacity", 1);
    tooltipG.select("text").text(tooltipText(d));

    const pad = 8;
    const textNode = tooltipG.select("text").node();
    const bb = textNode?.getBBox?.();
    const w = (bb?.width ?? 140) + pad * 2;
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
      .data(cells, (d) => d.id)
      .enter()
      .append("rect")
      .attr("class", "cell")
      .attr("opacity", 0.95)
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

    // prevent page scroll on arrows/space while user is viewing this viz
    if (key === "ArrowDown" || key === "ArrowUp" || key === " " || key === "Enter") {
      e.preventDefault();
    }

    if (key === "ArrowDown" || key === " " || key === "Enter") nextStage();
    if (key === "ArrowUp") prevStage();
  }

  const noteCopy = (s) => {
    if (s === 0) return "Fast players show dense win streaks early on. Plateau players have scattered wins throughout.";
    if (s === 1) return "Fast players accumulate 20-25 wins. Plateau players cluster around 10-15 total wins.";
    return "Fast players dominate upset wins with 6-8 each. Plateau players rarely exceed 3 upset victories.";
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

<section bind:this={sectionEl} class="act1">
  <div class="sticky">
    <div class="frame">
      <svg bind:this={svgEl} class="viz"></svg>
    </div>

    <div class="note" aria-label="Act 1 controls">
      <div class="note-top">
        <div class="note-title">
          Act 1
          <span class="note-sub">
            {stage === 0 ? "Heatmap" : stage === 1 ? "Total Wins" : "Upset Wins"}
          </span>
        </div>

        <div class="controls">
          <button class="btn" on:click={prevStage} disabled={stage === 0} aria-label="Previous">
            ↑
          </button>
          <button class="btn" on:click={nextStage} disabled={stage === STAGES - 1} aria-label="Next">
            ↓
          </button>
        </div>
      </div>

      <div class="note-body">{noteCopy(stage)}</div>

      <div class="hint">
        Use <strong>↑</strong> / <strong>↓</strong> to morph
      </div>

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

  .act1 {
    position: relative;
    width: 100%;
    min-height: 120vh; /* gives some breathing room */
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