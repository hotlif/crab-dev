export const meta = {
    order: 10,
    title: '选择附件',
    description: '点击、拖放或粘贴多个附件。文件仅保留在本地，可从清单中移除。',
};

import Upload from '@crab-dev/rc-upload';

export default function BasicDemo() {
    return <Upload multiple />;
}
