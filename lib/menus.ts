import { connection } from 'next/server';
import { pool } from '@/lib/db';
import { Menu } from '@/types/menu';

// 전체 메뉴(상품) 데이터 반환
export async function getMenus(): Promise<Menu[]> {
    await connection();
    const result = await pool.query<Menu>(
        'SELECT * FROM public.products ORDER BY id DESC'
    );

    return result.rows;
}

// 특정 id의 데이터 반환
export async function getMenu(id: number): Promise<Menu> {
    const result = await pool.query<Menu>(
        'SELECT * FROM public.products WHERE id = $1',
        [id]
    );
    return result.rows[0];
}
