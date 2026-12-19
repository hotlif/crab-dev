import { useState } from "@crab-dev/aot-dom";
import Upload, { type UploadFile } from "@crab-dev/rc-upload";

export default function Example() {
    const [files, setFiles] = useState<UploadFile[]>([]);
    return <>
        <Upload label="添加报告" description="最多 3 份 PDF，每份不超过 5 MiB。"
            multiple accept=".pdf" maxCount={3} maxSize={5 * 1024 * 1024}
            value={files} onValueChange={setFiles} />
        <output>已选 {files.length} 份报告</output>
    </>;
}
