<<<<<<< HEAD
-- 제공받은 메뉴 데이터와 개발 중 사용할 테스트 회원·주문 등의 초기 데이터를 팀이 합의한 스키마에 맞춰 등록하는 SQL 파일이다.
=======
-- 제공받은 메뉴 데이터와 개발 중 사용할 테스트 회원·주문 등의 초기 데이터를 팀이 합의한 스키마에 맞춰 등록하는 SQL 파일이다.

-- 메뉴 옵션 데이터 (schema.sql의 옵션 테이블을 만든 뒤 한 번만 실행)
BEGIN;

INSERT INTO public.option_groups (id, name, admin_name, is_required, ice_only, sort_order) VALUES
    (1, '사이즈',  '사이즈 기본',      true,  false, 1),
    (2, '우유',    '우유 기본',        true,  false, 2),
    (3, '얼음 양', '얼음 양 기본',     true,  true,  4),
    (4, '샷 추가', '샷 추가 기본',     false, false, 5),
    (5, '시럽',    '시럽 기본',        false, false, 3),
    (6, '시럽',    '시럽 (바닐라만)',   false, false, 3),
    (7, '시럽',    '시럽 (헤이즐넛만)', false, false, 3),
    (8, '시럽',    '시럽 (카라멜만)',   false, false, 3);

INSERT INTO public.options (id, group_id, name, summary, charge, is_default, max_quantity) VALUES
    (1,  1, 'Regular',       NULL,            0,    true,  1),
    (2,  1, 'Large',         NULL,            500,  false, 1),
    (3,  1, 'Venti',         NULL,            1000, false, 1),
    (4,  2, '일반 우유',     NULL,            0,    true,  1),
    (5,  2, '저지방',        '저지방 우유',   0,    false, 1),
    (6,  2, '오트',          '오트밀크',      500,  false, 1),
    (7,  2, '두유',          NULL,            500,  false, 1),
    (8,  3, '적게',          '얼음 적게',     0,    false, 1),
    (9,  3, '보통',          '얼음 보통',     0,    true,  1),
    (10, 3, '많이',          '얼음 많이',     0,    false, 1),
    (11, 4, '에스프레소 샷', '샷',            500,  false, 3),
    (12, 5, '바닐라',        '바닐라 시럽',   500,  false, 3),
    (13, 5, '헤이즐넛',      '헤이즐넛 시럽', 500,  false, 3),
    (14, 5, '카라멜',        '카라멜 시럽',   500,  false, 3),
    (15, 6, '바닐라',        '바닐라 시럽',   500,  false, 3),
    (16, 7, '헤이즐넛',      '헤이즐넛 시럽', 500,  false, 3),
    (17, 8, '카라멜',        '카라멜 시럽',   500,  false, 3);

-- id를 직접 넣었으므로 다음 자동 번호를 맞춤
SELECT setval(pg_get_serial_sequence('public.option_groups', 'id'), (SELECT MAX(id) FROM public.option_groups));
SELECT setval(pg_get_serial_sequence('public.options', 'id'), (SELECT MAX(id) FROM public.options));

-- 사이즈: 전체 메뉴
INSERT INTO public.product_option_groups (product_id, group_id)
SELECT id, 1 FROM public.products;

-- 우유: 라떼·밀크티 (우유 종류가 정해진 오트라떼·두유라떼 제외)
INSERT INTO public.product_option_groups (product_id, group_id)
SELECT id, 2 FROM public.products
WHERE category[2] IN ('라떼', '밀크티')
  AND name NOT LIKE '%오트라떼'
  AND name NOT LIKE '%두유라떼';

-- 얼음 양: 프라페·스무디 제외
INSERT INTO public.product_option_groups (product_id, group_id)
SELECT id, 3 FROM public.products
WHERE category[1] <> '프라페·스무디';

-- 샷 추가: 커피
INSERT INTO public.product_option_groups (product_id, group_id)
SELECT id, 4 FROM public.products
WHERE category[1] = '커피';

-- 시럽: 커피·음료 (시럽 맛이 정해진 메뉴는 그 시럽만)
INSERT INTO public.product_option_groups (product_id, group_id)
SELECT id,
       CASE
           WHEN name LIKE '%바닐라라떼' THEN 6
           WHEN name LIKE '%헤이즐넛라떼' THEN 7
           WHEN name LIKE '%카라멜마키아토' THEN 8
           ELSE 5
       END
FROM public.products
WHERE category[1] IN ('커피', '음료');

COMMIT;
>>>>>>> origin/main
