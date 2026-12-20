import { useState } from "@crab-dev/aot-dom";
import Upload, { type UploadFile } from "@crab-dev/rc-upload";
import { LoadingPrototype } from "./loadingPrototype.js";
import * as styles from "./loadingPrototype.styles.js";

export default function UploadPrototype() {
    const [reports, setReports] = useState<UploadFile[]>([]);
    return <LoadingPrototype route="upload" title="Upload 上传"
        description="为巡检记录添加附件，检查文件格式、大小和数量。演示仅在本地选择文件。"
        scene="补充巡检报告" rules={[
            ["选择方式", "通过按钮、拖放或粘贴选择报告。开始前说明允许的类型与上限。"],
            ["校验反馈", "不合规的文件不计入待提交数量。其他符合要求的文件仍保留在列表中。"],
            ["提交前核对", "移除某个文件后核对待提交数量。只有实际发起请求并收到成功响应后，才能提示上传成功。"],
        ]}>
        <Upload label="选择报告" description="最多 3 份 PDF，每份不超过 5 MiB。"
            accept=".pdf" maxSize={5 * 1024 * 1024} maxCount={3} multiple
            value={reports} onValueChange={setReports} />
        <p className={styles.loadingSupport} role="status" data-upload-summary>
            {reports.length ? `待提交 ${reports.length} 份报告` : "尚未选择报告"}
        </p>
    </LoadingPrototype>;
}
