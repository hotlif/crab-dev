import { useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import { DownloadIcon, FileIcon, RetryIcon, SuccessIcon } from "@crab-dev/rc-icon";
import { ContentPrototype } from "./contentPrototype.js";
import * as styles from "./contentPrototype.styles.js";

export default function IconPrototype() {
    const [downloaded, setDownloaded] = useState(false);
    return <ContentPrototype route="icon" title="Icon 图标"
        description="试用报告工具栏。下载只模拟状态变化，浏览器不会保存文件。"
        scene="巡检报告工具栏" rules={[
            ["文字与图形", "文件名旁的图标继承文字颜色。下载按钮已有文字，两处图标都从读屏顺序中省略。"],
            ["独立状态", "完成后出现带有“已下载”名称的状态图标。读屏软件可以读出它代表的结果。"],
            ["纯图标操作", "重置按钮自身提供名称，图标随按钮改变颜色。用 Tab 找到按钮，再按 Enter 或空格操作。"],
        ]}>
        <div className={styles.contentActions}>
            <FileIcon size={24} />
            <strong>设备巡检报告.pdf</strong>
            <span role="status">{downloaded && <SuccessIcon size={20} label="已下载" />}</span>
        </div>
        <div className={styles.contentActions}>
            <Button icon={<DownloadIcon />} appearance="primary"
                onClick={() => setDownloaded(true)}>{downloaded ? "再次下载" : "下载报告"}</Button>
            <Button icon={<RetryIcon />} aria-label="重置下载状态" title="重置下载状态"
                appearance="outlined" onClick={() => setDownloaded(false)} />
        </div>
    </ContentPrototype>;
}
