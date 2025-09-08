import type { MetaType } from '@primevue/metadata';
import type { PrimeVueConfiguration } from 'primevue/config';
import type { ConstructsType, ModuleOptions, PathResolver } from './types';

import { addComponent, addImports } from '@nuxt/kit';

import { Utils } from './utils';

import { isNotEmpty, isString, resolve } from '@primeuix/utils/object';
import { components, composables, directives } from '@primevue/metadata';

function registerItems(items: MetaType[] = [], options: ConstructsType = {}, params: unknown) {
  const included = resolve(options.include, params);
  const excluded = resolve(options.exclude, params);
  const isMatched = (name: string, tName?: string | Record<string, unknown>) =>
    name?.toLowerCase() === (isString(tName) ? tName?.toLowerCase() : (<string>tName?.name)?.toLowerCase());

  return items.filter((item) => {
    const name = item?.name;
    const matchedIn =
      included === '*' || included === undefined
        ? true
        : isNotEmpty(included)
          ? included.some((inc) => isMatched(name!, inc))
          : false;
    const matchedEx =
      included === '*' && excluded === '*'
        ? false
        : excluded === '*'
          ? true
          : isNotEmpty(excluded)
            ? excluded?.some((exc) => isMatched(name!, exc))
            : false;

    return matchedIn && !matchedEx;
  });
}

function registerConfig(resolvePath: PathResolver) {
  return [
    {
      name: 'PrimeVue',
      as: 'PrimeVue',
      from: resolvePath({ name: 'PrimeVue', as: 'PrimeVue', from: `primevue/config`, type: 'config' }),
    },
  ];
}

function registerComponents(resolvePath: PathResolver, moduleOptions: ModuleOptions) {
  const options: ConstructsType = moduleOptions.components || {};
  const items: MetaType[] = registerItems(components, options, { components });

  return items.map((item: MetaType) => {
    const _item = { ...item, name: item.name, as: item.name, from: item.from };
    const name = Utils.object.getName(_item, options)!;
    const from = resolvePath({ name, as: _item.as, from: _item.from!, type: 'component' });
    const opt = {
      export: 'default',
      name,
      filePath: from,
      global: true,
    };

    if (moduleOptions.autoImport) addComponent(opt);

    return { ..._item, ...opt };
  });
}

function registerDirectives(resolvePath: PathResolver, moduleOptions: ModuleOptions) {
  const options: ConstructsType = moduleOptions.directives || {};
  const items: MetaType[] = registerItems(directives, options, { directives });

  return items.map((item: MetaType) => {
    const name = Utils.object.getName(item, options);
    const opt = {
      ...item,
      name,
      from: resolvePath({ name, as: item.as, from: item.from!, type: 'directive' }),
    };

    return opt;
  });
}

function registerComposables(resolvePath: PathResolver, moduleOptions: ModuleOptions) {
  const options: ConstructsType = moduleOptions.composables || {};
  const items: MetaType[] = registerItems(composables, options, { composables });

  return items.map((item: MetaType) => {
    const name = item.name!; //Utils.object.getName(item, options);
    const opt = {
      ...item,
      name,
      from: resolvePath({ name, as: item.as, from: item.from!, type: 'composable' }),
    };

    addImports(opt);

    return opt;
  });
}

function registerServices(resolvePath: PathResolver, registered: Registered) {
  const services = new Set<string>();

  registered?.components?.forEach((component) => component?.use && services.add(component.use.as!));

  return [...services].map((service) => ({
    name: service,
    as: service,
    from: resolvePath({
      name: service,
      as: service,
      from: `primevue/${service.toLowerCase()}`,
      type: 'service',
    }),
  }));
}

function registerStyles(resolvePath: PathResolver, registered: Registered, moduleOptions: ModuleOptions) {
  const options: PrimeVueConfiguration = moduleOptions.options || {};

  const styles: MetaType[] = [
    {
      name: 'BaseStyle',
      as: 'BaseStyle',
      from: resolvePath({
        name: 'BaseStyle',
        as: 'BaseStyle',
        from: '@primevue/core/base/style',
        type: 'style',
      }),
    },
  ];

  if (!moduleOptions.autoImport && !options?.unstyled) {
    if (isNotEmpty(registered?.components)) {
      styles.push({
        name: 'BaseComponentStyle',
        as: 'BaseComponentStyle',
        from: resolvePath({
          name: 'BaseComponentStyle',
          as: 'BaseComponentStyle',
          from: '@primevue/core/basecomponent/style',
          type: 'style',
        }),
      });
    }

    [registered.components, registered.directives]
      .flat()
      .reduce(
        (acc: MetaType[], citem) =>
          acc.some((item) => item.as?.toLowerCase() === citem.as?.toLowerCase()) ? acc : [...acc, citem],
        []
      )
      .forEach((item) =>
        styles.push({
          name: `${item.as}Style`,
          as: `${item.as}Style`,
          from: resolvePath({
            name: `${item.as}Style`,
            as: `${item.as}Style`,
            from: `${item.from?.toLowerCase()}/style`,
            type: 'style',
          }),
        })
      );
  }

  return styles;
}

function registerInjectStylesAsString(_moduleOptions: ModuleOptions) {
  return [];
}

function registerInjectStylesAsStringToTop(moduleOptions: ModuleOptions) {
  /** @todo - Remove `cssLayerOrder` */
  return [
    Utils.object.createStyleAsString(
      moduleOptions.cssLayerOrder ? `@layer ${moduleOptions.cssLayerOrder}` : '',
      { name: 'layer-order' }
    ),
  ];
}

export function register(moduleOptions: ModuleOptions) {
  const resolvePath: PathResolver = (resolveOptions) =>
    Utils.object.getPath(moduleOptions.resolvePath, resolveOptions);

  const config = registerConfig(resolvePath);
  const components = registerComponents(resolvePath, moduleOptions);
  const directives = registerDirectives(resolvePath, moduleOptions);
  const composables = registerComposables(resolvePath, moduleOptions);
  const registered = {
    components,
    directives,
    composables,
  };
  const services = registerServices(resolvePath, registered);
  const styles = registerStyles(resolvePath, registered, moduleOptions);
  const injectStylesAsString = registerInjectStylesAsString(moduleOptions);
  const injectStylesAsStringToTop = registerInjectStylesAsStringToTop(moduleOptions);

  return {
    config,
    ...registered,
    services,
    styles,
    injectStylesAsString,
    injectStylesAsStringToTop,
  };
}

type Registered = {
  components: MetaType[];
  directives: MetaType[];
  composables: MetaType[];
};
