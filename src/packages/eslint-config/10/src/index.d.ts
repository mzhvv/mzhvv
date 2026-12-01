import type { Linter } from 'eslint';

declare const config: Linter.Config[];
export default config;

export declare function createAppConfig(options?: { ignores?: string[] }): Linter.Config[];
