<script setup>
import { onMounted, ref } from 'vue';

defineProps({ habitName: { type: String, required: true }, error: { type: String, default: '' } });
const emit = defineEmits(['close', 'confirm']);
const dialog = ref(null);

function confirmDeletion() {
  emit('confirm');
}

onMounted(() => {
  dialog.value.showModal();
});
</script>

<template>
  <dialog ref="dialog" v-content-feedback="[habitName]" class="habit-delete" aria-labelledby="habit-delete-title" aria-describedby="habit-delete-name habit-delete-note" @close="$emit('close')">
    <div class="habit-delete__header">
      <h2 id="habit-delete-title">Удалить привычку?</h2>
      <button class="habit-delete__close" type="button" aria-label="Закрыть подтверждение удаления" @click="dialog.close()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
    </div>

    <p id="habit-delete-name" class="habit-delete__name">«{{ habitName }}»</p>
    <p id="habit-delete-note" class="habit-delete__note">История выполнения тоже будет удалена.</p>

    <p v-if="error" class="habit-delete__note" role="alert">{{ error }}</p>

    <footer class="habit-delete__actions">
      <button class="habit-delete__cancel" type="button" autofocus @click="dialog.close()">Отмена</button>
      <button class="habit-delete__confirm" type="button" @click="confirmDeletion">Удалить</button>
    </footer>
  </dialog>
</template>

<style scoped>
.habit-delete {
  width: min(520px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 24px;
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: 20px;
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: 0 12px 40px rgb(32 37 31 / 16%);
}

.habit-delete::backdrop {
  background: rgb(32 37 31 / 30%);
}

.habit-delete__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

h2 {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
}

.habit-delete__close {
  display: grid;
  width: 44px;
  height: 44px;
  flex-shrink: 0;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--color-text-muted);
}

.habit-delete__close svg {
  width: 24px;
  height: 24px;
}

.habit-delete__name {
  margin: 16px 0 8px;
  overflow-wrap: anywhere;
  font-size: 18px;
}

.habit-delete__note {
  margin: 0;
  color: var(--color-text-muted);
}

.habit-delete__actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 28px;
}

.habit-delete__actions button {
  min-height: 44px;
  padding: 8px 20px;
  border: 1px solid var(--color-border);
  border-radius: 10px;
  font-weight: 700;
}

.habit-delete__cancel {
  background: transparent;
}

.habit-delete__actions .habit-delete__confirm {
  border-color: var(--color-danger);
  background: var(--color-danger);
  color: var(--color-surface);
}

.habit-delete__close:hover,
.habit-delete__cancel:hover {
  background: var(--color-primary-light);
}

.habit-delete__confirm:hover {
  filter: brightness(0.94);
}

@media (max-width: 599px) {
  .habit-delete {
    padding: 16px;
  }

  h2 {
    font-size: 20px;
  }

  .habit-delete__actions button {
    flex: 1;
    padding: 8px 12px;
  }
}
</style>
