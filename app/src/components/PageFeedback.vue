<script setup>
import { pageFeedbackActive, pageFeedbackRevision } from '../composables/pageFeedback';
</script>

<template>
  <Teleport to="body">
    <div v-if="pageFeedbackActive" :key="pageFeedbackRevision" class="page-feedback" role="status" aria-live="polite">
      <div class="page-feedback__indicator">
        <span class="page-feedback__spinner" aria-hidden="true"></span>
        <span>Обновление…</span>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.page-feedback {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  background: rgb(253 253 253 / 18%);
  backdrop-filter: blur(3px);
  pointer-events: none;
  animation: page-feedback-pulse 500ms ease both;
}

.page-feedback__indicator {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 18px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 4px 20px rgb(32 37 31 / 10%);
}

.page-feedback__spinner {
  width: 22px;
  height: 22px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: content-spin 650ms linear infinite;
}

@keyframes page-feedback-pulse {
  0%, 100% { opacity: 0; }
  20%, 80% { opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .page-feedback,
  .page-feedback__spinner {
    animation: none;
  }
}
</style>
