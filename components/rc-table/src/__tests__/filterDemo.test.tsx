import { expect, it } from "@crab-dev/wake/test/dom";
import { filterOrders } from "../../docs/demos/_operations.js";
import { makeOrders } from "../../docs/demos/_mock.js";

it("reuses the full dataset for empty criteria and reads only the active field once per order", () => {
    const orders = makeOrders(30);
    const touched: string[] = [];
    for (const order of orders) {
        const { orderNo, customer } = order.dataRef;
        Object.defineProperties(order.dataRef, {
            orderNo: { enumerable: true, get() { touched.push("orderNo"); return orderNo; } },
            customer: { enumerable: true, get() { touched.push("customer"); return customer; } },
        });
    }
    expect(filterOrders(orders, { "$.customer": " " }) === orders).toBe(true);
    expect(touched).toEqual([]);
    expect(filterOrders(orders, { "$.orderNo": "0020" }).map(row => row.id)).toEqual(["SO-2026-000020"]);
    expect(touched).toEqual(Array(orders.length).fill("orderNo"));
});
