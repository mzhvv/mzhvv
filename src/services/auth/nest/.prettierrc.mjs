import { prettierConfig } from '@workspace/prettier-config';

/**
 * NestJS uses legacy decorators. The repository-wide Prettier config enables
 * @ianvs/prettier-plugin-sort-imports, whose Babel parser rejects decorators,
 * so this project opts out of import sorting and keeps the shared style rules.
 *
 * @type {import("prettier").Config}
 */
export default prettierConfig;
