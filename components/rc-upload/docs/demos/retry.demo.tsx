export const meta = {
    order: 20,
    title: '上传与重试',
    description: '首次模拟传输会失败。点击重试完成上传，也可以暂停或取消。演示不会发送文件。',
};

import Upload, { type UploadRequest } from '@crab-dev/rc-upload';

export default function RetryDemo() {
    const failed = new WeakSet<File>();
    const request: UploadRequest = ({ file, signal, onProgress }) => new Promise((resolve, reject) => {
        let percent = 0;
        const cancel = () => {
            clearInterval(timer);
            reject(signal.reason);
        };
        const timer = setInterval(() => {
            percent += 10;
            onProgress(percent);
            if (percent < 100) return;
            clearInterval(timer);
            signal.removeEventListener('abort', cancel);
            if (failed.has(file)) resolve({ name: file.name });
            else {
                failed.add(file);
                reject(new Error('模拟网络中断，请重试'));
            }
        }, 180);
        signal.addEventListener('abort', cancel, { once: true });
    });
    return <Upload multiple request={request} description="本地模拟传输，首次失败后可重试" />;
}
