<script setup lang="ts">
// The one place the site offers the Extension: an "Add to Chrome" button to its
// store listing, whose address is in ../../extension.ts.
import {chromeWebStoreUrl} from '../../extension';
</script>

<template>
  <div class="install-extension">
    <a class="install-button" :href="chromeWebStoreUrl" target="_blank" rel="noreferrer">
      Add to Chrome
    </a>
    <span class="install-note">Free, from the Chrome Web Store. Chrome 116 or later.</span>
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
