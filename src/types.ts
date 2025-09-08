import type { PrimeVueConfiguration } from 'primevue/config';

export type PathResolver = (options: ResolvePathOptions) => string;

export interface ConstructsType {
  prefix?: string | undefined;
  name?: (item: unknown) => string | undefined;
  include?:
    | '*'
    | Array<string | { name: string; use?: { as: string } }>
    | ((list: unknown) => string[] | undefined)
    | undefined;
  exclude?:
    | '*'
    | Array<string | { name: string; use?: { as: string } }>
    | ((list: unknown) => string[] | undefined)
    | undefined;
}

export interface ModuleOptions {
  usePrimeVue?: boolean;
  autoImport?: boolean;
  resolvePath?: PathResolver;
  cssLayerOrder?: string;
  importPT?: ImportOptions;
  importTheme?: ImportOptions;
  loadStyles?: boolean;
  options?: PrimeVueOptions;
  components?: ConstructsType;
  directives?: ConstructsType;
  composables?: Omit<ConstructsType, 'prefix'>;
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface PrimeVueOptions extends PrimeVueConfiguration {}

export interface ImportOptions {
  as?: string;
  from: string;
}

export interface ResolvePathOptions {
  name?: string;
  as?: string;
  from: string;
  type?: 'config' | 'component' | 'directive' | 'composable' | 'service' | 'style' | undefined;
}

declare module '@nuxt/schema' {
  interface NuxtConfig {
    primevue?: ModuleOptions;
  }
  interface NuxtOptions {
    primevue?: ModuleOptions;
  }
}
