import type { NitroApp } from 'nitropack/types';
// @ts-expect-error - Primevue Specific Import
import { styles, stylesToTop, themes } from '#primevue-style';

type NitroAppPlugin = (nitro: NitroApp) => void;

interface NuxtRenderHTMLContext {
  htmlAttrs: string[];
  head: string[];
  bodyAttrs: string[];
  bodyPreprend?: string[];
  body: string[];
  bodyAppend: string[];
}

const defineNitroPlugin = (def: NitroAppPlugin): NitroAppPlugin => def;

export default defineNitroPlugin(async (nitroApp) => {
  nitroApp.hooks.hook('render:html', (html: NuxtRenderHTMLContext) => {
    html.head.push(styles);
    html.head.push(themes);

    if (stylesToTop.trim()) {
      html.head.unshift(stylesToTop);
    }
  });
});
