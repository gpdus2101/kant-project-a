// 재고 확인·차감·복구 (모두 트랜잭션 안에서 client를 받아 실행)
import "server-only";
import type { PoolClient } from "pg";

// 재고 때문에 처리할 수 없을 때 던지는 오류 (던지면 트랜잭션이 취소됨)
export class StockError extends Error {
    constructor(
        readonly reason: "soldout" | "stock", // 품절 | 재고보다 많음
        readonly menuNames: string[],
    ) {
        super(`재고 부족: ${menuNames.join(", ")}`);
    }
}

// 메뉴 재고를 잠그고 조회 (동시에 담거나 주문해도 순서대로 처리)
export async function lockStock(client: PoolClient, productId: number) {
    const result = await client.query<{ name: string; stock: number }>(
        "SELECT name, stock FROM public.products WHERE id = $1 FOR NO KEY UPDATE",
        [productId],
    );
    return result.rows[0];
}

// 주문에 담긴 메뉴별 수량과 현재 재고 (교착 상태를 막기 위해 항상 id 순으로 잠금)
async function lockOrderStocks(client: PoolClient, orderId: number) {
    const result = await client.query<{ id: number; name: string; stock: number; quantity: number }>(
        `SELECT p.id, p.name, p.stock, i.quantity
         FROM public.products p
         JOIN (
             SELECT product_id, SUM(quantity)::int AS quantity
             FROM public.order_items WHERE order_id = $1
             GROUP BY product_id
         ) i ON i.product_id = p.id
         ORDER BY p.id
         FOR NO KEY UPDATE OF p`,
        [orderId],
    );
    return result.rows;
}

// 주문한 만큼 재고 차감 (하나라도 부족하면 StockError)
export async function deductOrderStock(client: PoolClient, orderId: number) {
    const products = await lockOrderStocks(client, orderId);
    const shortages = products.filter(({ stock, quantity }) => stock < quantity);
    if (shortages.length > 0) {
        throw new StockError(
            "stock",
            shortages.map(({ name }) => name),
        );
    }
    for (const { id, quantity } of products) {
        await client.query("UPDATE public.products SET stock = stock - $2 WHERE id = $1", [id, quantity]);
    }
}

// 취소한 주문의 재고 복구
export async function restoreOrderStock(client: PoolClient, orderId: number) {
    for (const { id, quantity } of await lockOrderStocks(client, orderId)) {
        await client.query("UPDATE public.products SET stock = stock + $2 WHERE id = $1", [id, quantity]);
    }
}
