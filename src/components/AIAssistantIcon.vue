<template>
  <span class="ai-icon" aria-hidden="true">
    <span class="ai-core"></span>
    <span class="ai-orbit orbit-one"></span>
    <span class="ai-orbit orbit-two"></span>
    <span class="ai-spark spark-one"></span>
    <span class="ai-spark spark-two"></span>
  </span>
</template>

<style scoped>
.ai-icon {
  position: relative;
  display: inline-grid;
  width: var(--ai-icon-size, 72px);
  height: var(--ai-icon-size, 72px);
  place-items: center;
  border-radius: 50%;
  background:
    radial-gradient(circle at 34% 26%, rgba(255, 255, 255, 0.92), transparent 20%),
    linear-gradient(135deg, #0a8cff 0%, #3455ff 48%, #8d5cff 100%);
  box-shadow:
    0 22px 45px rgba(39, 105, 255, 0.32),
    inset 0 1px 8px rgba(255, 255, 255, 0.34);
  isolation: isolate;
}

.ai-core {
  width: 42%;
  height: 42%;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #ffffff, rgba(255, 255, 255, 0.18) 46%, transparent 68%);
  opacity: 0.42;
}

.ai-orbit {
  position: absolute;
  border: 1px solid rgba(255, 255, 255, 0.36);
  border-radius: 50%;
  content: '';
}

.orbit-one {
  width: 74%;
  height: 34%;
  transform: rotate(-24deg);
}

.orbit-two {
  width: 34%;
  height: 74%;
  transform: rotate(24deg);
}

.ai-spark {
  position: absolute;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 14px rgba(255, 255, 255, 0.88);
}

.spark-one {
  top: 20%;
  right: 22%;
}

.spark-two {
  bottom: 22%;
  left: 24%;
  width: 5px;
  height: 5px;
}
</style>
