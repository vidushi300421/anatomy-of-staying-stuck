<script>
  import Hero from './lib/Hero.svelte';
  import Disappointment from './lib/Disappointment.svelte';
  import Investigation from './lib/Investigation.svelte';
  import Conclusion from './lib/Conclusion.svelte';
  import Act1 from './lib/visualizations/Act1.svelte';
  import Act2 from './lib/visualizations/Act2.svelte';
  import Act3 from './lib/visualizations/Act3.svelte';
</script>

<main>
  <div class="chess-background"></div>

  <Hero />
  <Disappointment />
  <Investigation />
  <!-- Visualizations section (Act 1,2,3) -->
  <Act1 />
  <Act2 />
  <Act3 />
  <Conclusion />
</main>

<style>
  main {
    position: relative;
    width: 100%;
    min-height: 100vh;
  }

  .chess-background {
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    background-image: url('/assets/chessboard.svg');
    background-size: cover;
    background-position: center;
    background-repeat: no-repeat;
    z-index: -1;
  }
</style>
