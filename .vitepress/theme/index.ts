// The default theme, reskinned to match the Extension. See ./style.css.
import DefaultTheme from 'vitepress/theme';
import type {Theme} from 'vitepress';
import InstallExtension from './components/InstallExtension.vue';
import './style.css';

export default {
  extends: DefaultTheme,
  enhanceApp({app}) {
    // Usable in any page as <InstallExtension />.
    app.component('InstallExtension', InstallExtension);
  }
} satisfies Theme;
