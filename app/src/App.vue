<script setup>
import { onMounted, ref } from 'vue';

const status = ref('Проверяем API…');

onMounted(async () => {
  try {
    const response = await fetch('/api/health');

    if (!response.ok) {
      throw new Error('API request failed');
    }

    const data = await response.json();

    status.value = data.message;
  } catch {
    status.value = 'Не удалось подключиться к API';
  }
});
</script>

<template>
  <main class="flex min-h-screen items-center justify-center bg-[#EEE9E7] p-6 text-[#20251F]">
    <section class="rounded-2xl border border-[#D8DCD4] bg-[#FDFDFD] p-10 text-center shadow-sm">
      <h1 class="text-4xl font-semibold text-[#61825A]">Hello World</h1>
      <p class="mt-4 text-[#62675F]">Мой день — начало разработки</p>
      <p class="mt-6" role="status">{{ status }}</p>
    </section>
  </main>
</template>
