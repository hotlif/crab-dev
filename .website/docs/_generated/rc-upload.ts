/**
 * THIS FILE IS AUTO-GENERATED. DO NOT MODIFY MANUALLY.
 */

import type { ComponentDemoRecord } from "../site/componentDemos.js";

export const demos = [
    {
        "id": "docs/demos/basic.demo.tsx",
        "title": "选择附件",
        "description": "点击、拖放或粘贴多个附件。文件仅保留在本地，可从清单中移除。",
        "learning": {
            "components": [
                "Upload"
            ],
            "props": [
                "multiple"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Upload from \"@crab-dev/rc-upload\";\n\nexport default function BasicDemo() {\n    return \u003cUpload multiple />;\n}\n",
        "previewPath": "/components/rc-upload/workbench/?__wake_demo=docs%2Fdemos%2Fbasic.demo.tsx",
        "workbenchPath": "/components/rc-upload/workbench/#/components/docs%2Fdemos%2Fbasic.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/directory.demo.tsx",
        "title": "选择文件夹",
        "description": "在支持目录选择的浏览器中，通过系统选择器保留文件的相对路径。",
        "learning": {
            "components": [
                "Upload"
            ],
            "props": [
                "directory",
                "maxCount",
                "description"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Upload from \"@crab-dev/rc-upload\";\n\nexport default function DirectoryDemo() {\n    return \u003cUpload directory maxCount={20} description=\"选择包含子目录的文件夹，最多保留 20 个文件\" />;\n}\n",
        "previewPath": "/components/rc-upload/workbench/?__wake_demo=docs%2Fdemos%2Fdirectory.demo.tsx",
        "workbenchPath": "/components/rc-upload/workbench/#/components/docs%2Fdemos%2Fdirectory.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/images.demo.tsx",
        "title": "图片预览与校验",
        "description": "选择 PNG 或 JPEG 图片。单张最多 2 MB，最多添加 3 张。",
        "learning": {
            "components": [
                "Upload"
            ],
            "props": [
                "multiple",
                "preview",
                "accept",
                "maxSize",
                "maxCount",
                "label",
                "description"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Upload from \"@crab-dev/rc-upload\";\n\nexport default function ImagesDemo() {\n    return \u003cUpload multiple preview accept=\"image/png,image/jpeg\" maxSize={2 * 1024 ** 2} maxCount={3}\n        label=\"添加图片\" description=\"PNG、JPEG · 每张最多 2 MB · 最多 3 张\" />;\n}\n",
        "previewPath": "/components/rc-upload/workbench/?__wake_demo=docs%2Fdemos%2Fimages.demo.tsx",
        "workbenchPath": "/components/rc-upload/workbench/#/components/docs%2Fdemos%2Fimages.demo.tsx",
        "density": "regular",
        "group": null
    },
    {
        "id": "docs/demos/retry.demo.tsx",
        "title": "上传与重试",
        "description": "首次模拟传输会失败。点击重试完成上传，也可以暂停或取消。演示不会发送文件。",
        "learning": {
            "components": [
                "Upload"
            ],
            "props": [
                "multiple",
                "request",
                "description"
            ],
            "events": [],
            "hasState": false
        },
        "sourceCode": "import Upload, { type UploadRequest } from \"@crab-dev/rc-upload\";\n\nexport default function RetryDemo() {\n    const failed = new WeakSet\u003cFile>();\n    const request: UploadRequest = ({ file, signal, onProgress }) => new Promise((resolve, reject) => {\n        let percent = 0;\n        const cancel = () => {\n            clearInterval(timer);\n            reject(signal.reason);\n        };\n        const timer = setInterval(() => {\n            percent += 10;\n            onProgress(percent);\n            if (percent \u003c 100) return;\n            clearInterval(timer);\n            signal.removeEventListener('abort', cancel);\n            if (failed.has(file)) resolve({ name: file.name });\n            else {\n                failed.add(file);\n                reject(new Error('模拟网络中断，请重试'));\n            }\n        }, 180);\n        signal.addEventListener('abort', cancel, { once: true });\n    });\n    return \u003cUpload multiple request={request} description=\"本地模拟传输，首次失败后可重试\" />;\n}\n",
        "previewPath": "/components/rc-upload/workbench/?__wake_demo=docs%2Fdemos%2Fretry.demo.tsx",
        "workbenchPath": "/components/rc-upload/workbench/#/components/docs%2Fdemos%2Fretry.demo.tsx",
        "density": "regular",
        "group": null
    }
] as const satisfies readonly ComponentDemoRecord[];
