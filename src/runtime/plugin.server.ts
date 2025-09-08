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

    const isStyleArray = Array.isArray(stylesToTop) && stylesToTop.length > 0;
    const isStyleString = typeof stylesToTop == 'string' && !!stylesToTop.trim();

    if (isStyleArray || isStyleString) html.head.unshift(stylesToTop);
  });
});
