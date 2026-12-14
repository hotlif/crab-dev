import { useNotification } from "@crab-dev/rc-notification";
import Button from "@crab-dev/rc-button";

export default function Example() {
    const [notification, holder] = useNotification();
    return <>
        {holder}
        <Button onClick={() => void notification.open({
            title: "导出完成",
            description: "本月报表已准备好。",
        })}>查看通知</Button>
    </>;
}
