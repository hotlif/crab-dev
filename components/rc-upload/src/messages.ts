import { useLocale } from '@crab-dev/rc-config-provider';

const labels = {
    'zh-CN': {
        directory: '选择文件夹', hint: '拖放文件或聚焦后粘贴', directoryHint: '包含所有子文件夹中的文件',
        start: '上传', pause: '暂停', resume: '继续',
        ready: '已选择', paused: '已暂停', canceled: '已取消', success: '已上传', error: '上传失败',
        type: '不支持此文件类型', size: '文件过大', count: '超出文件数量上限',
    },
    'en-US': {
        directory: 'Choose folder', hint: 'Drop files or focus here to paste', directoryHint: 'Includes files in all subfolders',
        start: 'Upload', pause: 'Pause', resume: 'Resume',
        ready: 'Selected', paused: 'Paused', canceled: 'Canceled', success: 'Uploaded', error: 'Upload failed',
        type: 'Unsupported file type', size: 'File too large', count: 'Too many files',
    },
};

export function useUploadMessages() {
    const locale = useLocale();
    return () => ({ ...locale.messages.upload, cancel: locale.messages.common.cancel, ...labels[locale.locale] });
}
