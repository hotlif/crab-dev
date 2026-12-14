/**
 * 手写的 var 格式 Module Federation 容器（非构建产物）, 供 script-entry demo
 * 端到端验证「script 注入 → init(shareScope) → get(module)」完整链路。
 * 它从 init 收到的 share scope 里取宿主 JSX 运行包——恰好验证 share scope 注入生效。
 */
(function () {
    'use strict';

    var hostJsx = null;

    globalThis.crabRealmDemo = {
        init: function (shareScope) {
            var jsxVersions = shareScope && shareScope['@crab-dev/aot-dom/jsx-runtime'];
            var versions = jsxVersions ? Object.keys(jsxVersions) : [];
            if (versions.length === 0) {
                return Promise.reject(new Error('share scope 中没有 JSX 运行包'));
            }
            return jsxVersions[versions[0]].get().then(function (factory) {
                var mod = factory();
                hostJsx = mod && mod.default ? mod.default : mod;
            });
        },
        get: function (moduleId) {
            if (moduleId !== './Widget') {
                return Promise.reject(new Error('unknown module: ' + moduleId));
            }
            return Promise.resolve(function () {
                return {
                    default: function RemoteWidget(props) {
                        return hostJsx.jsxs('div', {
                            style: { padding: '12px', border: '1px dashed currentColor' },
                            children: [
                                hostJsx.jsx('p', { children: '来自 remoteEntry.js，使用宿主共享的 AOT DOM 渲染。' }),
                                hostJsx.jsx('p', { children: function () { return 'message = ' + String(props.message); } }),
                            ],
                        });
                    },
                };
            });
        },
    };
})();
