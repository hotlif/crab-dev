import { flushSync } from "@crab-dev/aot-dom";
import { beforeEach, describe, expect, it, mock } from "@crab-dev/wake/test";
import { render, renderComponent, screen } from "@crab-dev/wake/test/dom";
import { useRef } from "@crab-dev/aot-dom";
import Notification from "../notification.js";
import useNotification from "../hooks/useNotification.js";
import type { Direction } from "../types.js";
beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, "showPopover", {
        configurable: true,
        writable: true,
        value: mock.fn(),
    });
});
// ─── Notification component ───────────────────────────────────────────────────
describe("Notification", () => {
    it('updates countdown timing through canonical progress variables', async () => {
        const { container, updateProps } = await renderComponent(Notification, { open: true, duration: 5000, remaining: 2000, paused: true, children: "Timing" });
        const progress = container.querySelector<HTMLElement>('[data-paused]');
        expect(progress?.style.getPropertyValue('--notification-progress-animation-duration')).toBe('5000ms');
        expect(progress?.style.getPropertyValue('--notification-progress-animation-delay')).toBe('-3000ms');
        expect(progress?.getAttribute('data-paused')).toBe('true');
        await updateProps({ open: true, duration: 6000, remaining: 6000, children: "Timing" });
        const resumed = container.querySelector<HTMLElement>('[data-paused]');
        expect(resumed?.style.getPropertyValue('--notification-progress-animation-duration')).toBe('6000ms');
        expect(resumed?.style.getPropertyValue('--notification-progress-animation-delay')).toBe('0ms');
        expect(resumed?.getAttribute('data-paused')).toBe('false');
    });

    it("renders title and children content", async () => {
        const { container, unmount } = await render(<Notification open={true} onOpenChange={() => { }} title="Alert Title">
                Alert body
        </Notification>);
        expect(container.textContent).toContain("Alert Title");
        expect(container.textContent).toContain("Alert body");
        await unmount();
    });
    it("renders only children when title is not provided", async () => {
        const { container, unmount } = await render(<Notification open={true} onOpenChange={() => { }}>
                Body only
        </Notification>);
        expect(container.textContent).toContain("Body only");
        // No title section means no close icon SVG
        expect(container.querySelectorAll("svg").length).toBe(0);
        await unmount();
    });
    it("clicking the close button calls onOpenChange(false)", async () => {
        const onOpenChange = mock.fn();
        const { container, unmount } = await render(<Notification open={true} onOpenChange={onOpenChange} title="Closable">
                Content
        </Notification>);
        const closeButton = container.querySelector("svg")?.parentElement as HTMLElement;
        flushSync(() => {
            closeButton.click();
        });
        expect(onOpenChange).toHaveBeenCalledWith(false, expect.objectContaining({ reason: 'close-button' }));
        await unmount();
    });
    it("shows one more element when showProgress is true than when false", async () => {
        const { container: withProgress, unmount: u1 } = await render(<Notification open={true} onOpenChange={() => { }} title="T" showProgress={true}>
                C
        </Notification>);
        const countWithProgress = withProgress.querySelectorAll("div").length;
        await u1();
        const { container: withoutProgress, unmount: u2 } = await render(<Notification open={true} onOpenChange={() => { }} title="T" showProgress={false}>
                C
        </Notification>);
        const countWithoutProgress = withoutProgress.querySelectorAll("div").length;
        await u2();
        // The progress bar adds exactly one additional div
        expect(countWithProgress).toBe(countWithoutProgress + 1);
    });
    it("does not render progress bar when showProgress is false", async () => {
        const { container, unmount } = await render(<Notification open={true} onOpenChange={() => { }} title="T" showProgress={false}>
                C
        </Notification>);
        expect(container.querySelector('[data-paused]')).toBeNull();
        await unmount();
    });
    it("forwards extra props to the root element", async () => {
        const { container, unmount } = await render(<Notification open={true} onOpenChange={() => { }} title="T" data-testid="notif-root">
                C
        </Notification>);
        expect(container.querySelector('[data-testid="notif-root"]')).not.toBeNull();
        await unmount();
    });
    it("renders without crashing when duration is zero or negative", async () => {
        const { container, unmount } = await render(<Notification open={true} onOpenChange={() => { }} title="T" duration={0} remaining={-10}>
                C
        </Notification>);
        expect(container.textContent).toContain("T");
        await unmount();
    });
});
// ─── useNotification hook ─────────────────────────────────────────────────────
const NotificationHost = ({ title = "Toast Title", description = "Toast Desc", direction, }: {
    title?: string;
    description?: string;
    direction?: Direction;
} = {}) => {
    const [instance, content] = useNotification();
    return (<>
        <button data-testid="open-btn" onClick={() => instance.open({ title, description, direction })}>
                Open
        </button>
        {content}
    </>);
};
describe("useNotification", () => {
    it("returns an instance with open/close methods and a renderedDom", async () => {
        let capturedInstance: {
            open: unknown;
            close: unknown;
        } | undefined;
        const Wrapper = () => {
            const [instance, content] = useNotification();
            capturedInstance = instance;
            return <>{content}</>;
        };
        const { unmount } = await render(<Wrapper />);
        expect(typeof capturedInstance?.open).toBe("function");
        expect(typeof capturedInstance?.close).toBe("function");
        await unmount();
    });
    it("open() renders a notification with the provided title and description", async () => {
        const { container, unmount } = await render(<NotificationHost title="My Toast" description="My Description"/>);
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        expect(container.textContent).toContain("My Toast");
        expect(container.textContent).toContain("My Description");
        await unmount();
    });
    it("open() can be called multiple times to stack notifications", async () => {
        const Host = () => {
            const [instance, content] = useNotification();
            const countRef = useRef(0);
            return (<>
                <button data-testid="open-btn" onClick={() => {
                    countRef.current += 1;
                    instance.open({
                        title: `Toast ${countRef.current}`,
                        description: `Desc ${countRef.current}`,
                    });
                }}>
                        Open
                </button>
                {content}
            </>);
        };
        const { container, unmount } = await render(<Host />);
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        expect(container.textContent).toContain("Toast 1");
        expect(container.textContent).toContain("Toast 2");
        expect(container.textContent).toContain("Toast 3");
        await unmount();
    });
    it("clicking the notification close button removes it from the DOM", async () => {
        const { container, unmount } = await render(<NotificationHost title="Removable" description="Desc"/>);
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        expect(container.textContent).toContain("Removable");
        const closeButton = container.querySelector("svg")?.parentElement as HTMLElement;
        flushSync(() => {
            closeButton.click();
        });
        flushSync();
        expect(container.textContent).not.toContain("Removable");
        await unmount();
    });
    it("limits visible notifications to the last 3 when more than 3 are opened in the same direction", async () => {
        const Host = () => {
            const [instance, content] = useNotification();
            const countRef = useRef(0);
            return (<>
                <button data-testid="open-btn" onClick={() => {
                    countRef.current += 1;
                    instance.open({
                        title: `Item ${countRef.current}`,
                        description: `Desc ${countRef.current}`,
                        direction: "topRight",
                    });
                }}>
                        Open
                </button>
                {content}
            </>);
        };
        const { container, unmount } = await render(<Host />);
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        // 4th notification pushes the first one out of the visible window
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        expect(container.textContent).not.toContain("Item 1");
        expect(container.textContent).toContain("Item 2");
        expect(container.textContent).toContain("Item 3");
        expect(container.textContent).toContain("Item 4");
        await unmount();
    });
    it.each<Direction>([
        "top", "topLeft", "topRight", "bottom", "bottomLeft", "bottomRight",
    ])("supports direction '%s'", async (direction) => {
        const { container, unmount } = await render(<NotificationHost title={`Toast-${direction}`} description="" direction={direction}/>);
        flushSync(() => {
            screen.getByTestId("open-btn").click();
        });
        expect(container.textContent).toContain(`Toast-${direction}`);
        await unmount();
    });
    it("instance.close() removes a specific notification by id", async () => {
        let api!: ReturnType<typeof useNotification>[0];
        function Host() {
            const [instance, content] = useNotification();
            api = instance;
            return content;
        }
        const { container, unmount } = await render(<Host />);
        const handle = flushSync(() => api.open({ title: "Targeted", description: "Will be closed" }));
        expect(container.textContent).toContain("Targeted");
        flushSync(() => api.close(handle.id));
        flushSync();
        expect(container.textContent).not.toContain("Targeted");
        await unmount();
    });
});

describe('Notification open ownership', () => {
    it('closes an uncontrolled initial notification without a callback', async () => {
        const view = await render(<Notification defaultOpen title="Initial notification">Content</Notification>);
        const button = screen.getByRole('button', { name: '关闭通知' });
        flushSync(() => button.click());
        expect(view.container.querySelector('[data-state="open"]')).toBeNull();
    });
});
