import { test, expect, configurations, environmentCases, applyEnvironment } from '../../../test/visual/component-fixture.mjs';
import { sitePages, openSite, chooseMode, assertSiteConfiguration, assertDocumentWidth, recordNaturalSite } from './site-visual-support.mjs';

test.describe.configure({ timeout: 120_000 });
test.use({video:'on'});
const guide=sitePages.find(page=>page.id==='design');
const viewports=environmentCases.filter(environment=>['narrow','tablet','desktop'].includes(environment.id));
for(const config of configurations) for(const environment of viewports) {
    test('Site appearance preserves drafts '+[config.designSystem,config.colorMode,environment.id].join(' '),{
        tag:['@website','@site-appearance',...(environment.id!=='desktop'?['@chromium-only']:[])],
        annotation:{type:'site',description:JSON.stringify({...config,viewport:environment.id,state:'appearance-draft-retention'})},
    },async({page,previewOrigin},info)=>{
        await applyEnvironment(page,environment);
        await openSite(page,previewOrigin,guide,config);
        const showcase=page.getByRole('group',{name:'三种风格交互对照',exact:true});
        const name=showcase.getByRole('textbox',{name:'项目名称',exact:true});
        const draft=showcase.getByRole('textbox',{name:'项目说明',exact:true});
        await name.fill('Quarterly Planning 工作区'); await draft.fill('保存真实项目草稿，不因站点配置切换而重建。');
        const choice=showcase.getByRole('checkbox',{name:'未选择',exact:true});
        const choiceInstance=await choice.elementHandle();
        // Checkbox's clipped native input is activated through its visible label.
        await choice.locator('..').click();
        await expect(choice).toBeChecked();
        const nameInstance=await name.elementHandle(),draftInstance=await draft.elementHandle();
        const next={designSystem:config.designSystem,colorMode:config.colorMode==='light'?'dark':'light'}; await chooseMode(page,next.colorMode);
        await assertSiteConfiguration(page,next);
        await expect(showcase).toHaveAttribute('data-crab-design',next.designSystem);
        await expect(showcase).toHaveAttribute('data-theme',next.colorMode);
        await expect(name).toHaveValue('Quarterly Planning 工作区');
        await expect(draft).toHaveValue('保存真实项目草稿，不因站点配置切换而重建。');
        await expect(choice).toBeChecked();
        expect(await name.evaluate((node,previous)=>node===previous,nameInstance)).toBe(true);
        expect(await draft.evaluate((node,previous)=>node===previous,draftInstance)).toBe(true);
        expect(await choice.evaluate((node,previous)=>node===previous,choiceInstance)).toBe(true);
        await draft.scrollIntoViewIfNeeded();
        await recordNaturalSite(page,showcase,info,'appearance-live-viewport');
        await assertDocumentWidth(page,info);
    });
}
