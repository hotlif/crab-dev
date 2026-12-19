export const meta = {
    order: 30,
    title: '图片预览与校验',
    description: '选择 PNG 或 JPEG 图片。单张最多 2 MB，最多添加 3 张。',
};

import Upload from '@crab-dev/rc-upload';

export default function ImagesDemo() {
    return <Upload multiple preview accept="image/png,image/jpeg" maxSize={2 * 1024 ** 2} maxCount={3}
        label="添加图片" description="PNG、JPEG · 每张最多 2 MB · 最多 3 张" />;
}
