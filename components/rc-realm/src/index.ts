// Include the remote-only subpath in Wake's JS and declaration graphs.
import './remote.js';
export type {} from './remote.js';
import RealmView from './realm.js';
import { preload } from './runtime.js';
import type { RealmProps as ComponentRealmProps, RealmData } from './types.js';

export type RealmProps<T extends string | RealmData = string> = T extends string
    ? ComponentRealmProps<T>
    : Omit<ComponentRealmProps<string>, 'remoteProps'> & { remoteProps?: T };

/** 由宿主项目的 Wake 声明索引按 URL 扩展。 */
export interface RealmRegistry {}

export type {
    RealmData,
    RealmValue,
    LegacyRealmProps,
    RealmRemoteProps,
    RealmErrorCode,
    MountLifecycle,
    RemoteContainer,
    ShareScope,
    SharedVersionEntry,
    SharedConfig,
    SharedEntryConfig,
} from './types.js';
export { RealmError } from './types.js';
export { default as LegacyRealm } from './legacyRealm.js';
export { loadRemoteModule, preloadRemote, clearRemoteCache } from './loader.js';
export type { LoadRemoteOptions } from './loader.js';
export { vars as TokenVars } from './token.js';
export { vars } from './token.js';
const Realm: typeof RealmView & { preload: typeof preload } = Object.assign(RealmView, { preload });
export default Realm;
