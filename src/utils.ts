import type { MetaType } from '@primevue/metadata';
import type { ConstructsType, PathResolver, ResolvePathOptions } from './types';

import { isFunction } from '@primeuix/utils/object';
import { createStyleAsString } from '@primeuix/utils/dom';

export const Utils = {
  object: {
    getName(item: MetaType, options: ConstructsType) {
      return isFunction(options?.name) ? options.name(item) : `${options.prefix}${item.name}`;
    },
    getPath(fn: PathResolver | undefined, options: ResolvePathOptions) {
      return isFunction(fn) ? fn(options) : options.from;
    },
    createStyleAsString(css: string | undefined, options = { name: '' }) {
      const { name, ...rest } = options;

      return createStyleAsString(css, { 'data-primevue-style-id': name, ...rest });
    },
  },
};
