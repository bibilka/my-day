import { createApp } from 'vue';
import App from './App.vue';
import './style.css';
import { contentFeedback } from './directives/contentFeedback';

createApp(App).directive('content-feedback', contentFeedback).mount('#app');
