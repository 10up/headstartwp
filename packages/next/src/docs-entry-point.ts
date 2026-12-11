/**
 * ## @headstartwp/next/app
 *
 * The App Router API of the `@headstartwp/next` package. Since 2.0, the package has no root
 * export: the Pages Router API was removed.
 *
 * ### Usage
 *
 * ```tsx
 * import { queryPost } from '@headstartwp/next/app';
 * ```
 */
export * from './rsc';

/**
 * ## @headstartwp/next/middlewares
 *
 * The middlewares export of the `@headstartwp/next' package.
 *
 * ### Usage
 *
 * ```tsx
 * import { appMiddleware } from '@headstartwp/next/middlewares';
 * ```
 */
export * as middlewares from './middlewares';

/**
 * ## @headstartwp/next/config
 *
 * The config export of the `@headstartwp/next` package.
 *
 * ### Usage
 *
 * ```tsx
 * import { withHeadlessConfig } from '@headstartwp/next/config';
 * ```
 */
export * as config from './config';
