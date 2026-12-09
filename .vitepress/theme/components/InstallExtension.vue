<script setup lang="ts">
// The one place the site offers the Extension. Published: an "Add to Chrome"
// button to its store listing. In review: a notice that points to loading it
// from source instead. Which one is decided by ../../extension.ts alone.
import {chromeWebStoreUrl} from '../../extension';
</script>

<template>
  <div v-if="chromeWebStoreUrl" class="install-extension">
    <a class="install-button" :href="chromeWebStoreUrl" target="_blank" rel="noreferrer">
      Add to Chrome
    </a>
    <span class="install-note">Free, from the Chrome Web Store. Chrome 116 or later.</span>
  </div>
  <div v-else class="custom-block tip install-pending">
    <p class="custom-block-title">Coming to the Chrome Web Store</p>
    <p>
      The extension is waiting for Google's review. Until it is listed there,
      <a href="/editors/install#load-it-from-source">load it from source</a>:
      a developer builds it once and you add the folder to Chrome.
    </p>
  </div>
</template>

<style scoped>
.install-extension {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  margin: 16px 0;
}

.vp-doc a.install-button {
  display: inline-block;
  padding: 0 20px;
  border-radius: var(--radius-control);
  line-height: 40px;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  color: var(--primary-text);
  background: var(--primary);
}

.vp-doc a.install-button:hover {
  color: var(--primary-text);
  opacity: 0.9;
}

.install-note {
  font-size: 14px;
  color: var(--text-muted);
}
</style>
