import Realm from '../index.js';

declare module '../index.js' {
    interface RealmRegistry {
        'https://ui.example.com/orders/v1/OrderCard': {
            props: { orderId: string; view?: 'summary' | 'detail' };
            events: { open: { orderId: string } };
            slots: { footer: HTMLElement };
        };
        'https://ui.example.com/orders/v1/Status': { props: {}; events: {} };
    }
}

const card = 'https://ui.example.com/orders/v1/OrderCard';
const status = 'https://ui.example.com/orders/v1/Status';

function examples(url: string, footer: HTMLElement) {
    // @ts-expect-error 字面量同样要求 orderId
    void <Realm src="https://ui.example.com/orders/v1/OrderCard" />;
    // @ts-expect-error 明确的地址必须使用对应数据
    void <Realm<typeof card> src={card} />;
    void <Realm src={url} remoteProps={{ query: [1, '2'] }} />;
    void <Realm src={status} />;
    // @ts-expect-error 无业务参数的地址拒绝额外字段
    void <Realm src={status} remoteProps={{ orderId: '42' }} />;
    // @ts-expect-error 纯动态地址的事件详情必须先缩窄
    void <Realm src={url} events={{ open: detail => detail.orderId }} />;
    void <Realm src={card} remoteProps={{ orderId: '1' }} slots={{ footer }} events={{
        open: detail => {
            detail.orderId.toUpperCase();
            // @ts-expect-error 未声明的详情字段
            void detail.amount;
        },
    }} />;
    // @ts-expect-error 已知地址的必填属性不能通过 string 兜底
    void <Realm src={card} />;
    // @ts-expect-error 非法枚举
    void <Realm src={card} remoteProps={{ orderId: '1', view: 'compact' }} />;
    // @ts-expect-error 非法事件
    void <Realm src={card} remoteProps={{ orderId: '1' }} events={{ save: () => {} }} />;
    // @ts-expect-error 未声明插槽
    void <Realm src={card} remoteProps={{ orderId: '1' }} slots={{ header: footer }} />;
    // @ts-expect-error 相同的 URL 组件不允许切换挂载模式
    void <Realm src={url} sandbox />;
    // @ts-expect-error 业务属性不可携带回调
    void <Realm src={url} remoteProps={{ cb: () => {} }} />;
}
void examples;
