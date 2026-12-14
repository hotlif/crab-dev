import Button from "@crab-dev/rc-button";
import { libraryInventory } from "../../_generated/library.js";
import HeroPreview from "./heroPreview.js";
import { designPresentation } from "../designPresentation.js";

export interface HomeSectionProps {
    readonly href: (slug: string) => string;
}

export default function HomeHero({ href }: HomeSectionProps) {
    const presentation = designPresentation;
    return (
        <section className="crab-home-hero" aria-label="Crab UI 组件文档">
            <div className="crab-home-intro">
                <div className="crab-home-title-group crab-site-enter">
                    <span className="crab-home-eyebrow">{libraryInventory.count} 个组件与工具包</span>
                    <h1>Crab UI</h1>
                    <p className="crab-home-headline">{presentation.headline}</p>
                    <p className="crab-home-lead">{presentation.introduction}</p>
                </div>
                <div className="crab-home-intro-actions crab-site-enter" data-enter-step="actions">
                    <div className="crab-home-actions">
                        <Button size="s" appearance="primary" href={href("guides/getting-started")} iconAfter={<span aria-hidden="true">→</span>}>开始使用</Button>
                        <Button size="s" appearance="outlined" href={href("learn/components")}>组件目录</Button>
                    </div>
                    <nav className="crab-home-quick-links" aria-label="首页快速入口">
                        <Button appearance="text" size="s" href={href("components/rc-token-semantic")}>设计令牌</Button>
                        <Button appearance="text" size="s" href={href("guides/accessibility")}>无障碍</Button>
                    </nav>
                    <nav className="crab-home-examples" aria-label="可运行示例">
                        <span>试用示例</span>
                        <a href={href("components/rc-table-pro#demo-order-operations")}>订单工作台</a>
                        <a href={href("components/rc-form#demo-validation")}>表单校验</a>
                        <a href={href("components/rc-bar-chart#demo-live-update")}>动态图表</a>
                    </nav>
                </div>
            </div>
            <div className="crab-home-stage crab-site-enter" data-enter-step="stage"><HeroPreview /></div>
        </section>
    );
}
