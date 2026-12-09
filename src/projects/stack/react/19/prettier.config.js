// @ts-check

import {
  prettierConfig,
  prettierPluginSortImportsName,
  prettierPluginSortImportsOptions,
  prettierPluginTailwindName,
  prettierPluginTailwindOptions as prettierPluginTailwindOptionsDefault,
} from '@workspace/prettier-config';

/** @type {import("prettier-plugin-tailwindcss").PluginOptions} */
const prettierPluginTailwindOptions = {
  ...prettierPluginTailwindOptionsDefault,
  tailwindStylesheet: 'src/app/styles/index.css',
};

/** @type {import("prettier").Config} */
const config = {
  ...prettierConfig,
  plugins: [prettierPluginSortImportsName, prettierPluginTailwindName],
  ...prettierPluginSortImportsOptions,
  ...prettierPluginTailwindOptions,
};

export default config;
