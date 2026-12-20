export const meta = {
    order: 40,
    title: '选择文件夹',
    description: '在支持目录选择的浏览器中，通过系统选择器保留文件的相对路径。',
};

import Upload from '@crab-dev/rc-upload';

export default function DirectoryDemo() {
    return <Upload directory maxCount={20} description="选择包含子目录的文件夹，最多保留 20 个文件" />;
}
