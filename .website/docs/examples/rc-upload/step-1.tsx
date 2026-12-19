import Upload from "@crab-dev/rc-upload";

export default function Example() {
    return <Upload label="选择报告" description="选择 PDF 文件，仅在本地保留。" accept=".pdf" />;
}
