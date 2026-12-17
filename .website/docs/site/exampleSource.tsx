import { cx } from "@crab-dev/css";
import * as contentStyles from "./styles/content.js";
import * as readingStyles from "./styles/reading.js";
import * as responsiveStyles from "./styles/responsive.js";
import * as surfacesStyles from "./styles/surfaces.js";
import { useId, useState } from "@crab-dev/aot-dom";
import Button from "@crab-dev/rc-button";
import CodeHighlight from "@crab-dev/rc-code-highlight";
import SiteIcon from "./siteIcon.js";

export default function ExampleSource({ code, title, expanded = false }: {
    code: string;
    title: string;
    expanded?: boolean;
}) {
    const id = useId();
    const [visible, setVisible] = useState(expanded);
    const [copied, setCopied] = useState("");
    const [failed, setFailed] = useState(false);
    const copy = async () => {
        const text = code;
        try {
            await navigator.clipboard.writeText(text);
            setFailed(false);
            setCopied(text);
        } catch {
            setFailed(true);
            setVisible(true);
        }
    };
    return <div className={readingStyles.exampleSource}>
        <div className={readingStyles.sourceActions} role="group" aria-label={title + "代码操作"}>
            <Button size="s" appearance="text" icon={<SiteIcon name="code" />}
                aria-expanded={visible} aria-controls={id} onClick={() => setVisible(value => !value)}>
                {visible ? "收起源码" : "查看源码"}
            </Button>
            <Button size="s" appearance="text" icon={<SiteIcon name="copy" />} aria-label="复制代码"
                onClick={copy}><span role="status">{copied === code && !failed ? "已复制" : "复制"}</span></Button>
        </div>
        <div id={id} hidden={!visible}>
            {failed && <p role="status">无法访问剪贴板，请手动复制下方代码。</p>}
            {visible && <div className={cx(contentStyles.code, responsiveStyles.code, surfacesStyles.code, "crab-docs-code")}>
                <CodeHighlight code={code} aria-label={title + "源码"} />
            </div>}
        </div>
    </div>;
}
