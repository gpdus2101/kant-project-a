-- 반반커피 최종 메뉴 92종 시드 데이터 (#71 스펙 / #72 이슈)
-- category(text[]): {대분류,소분류} 2칸 고정
-- temp_option(varchar): BOTH(62종) / ICE(30종)
-- brand(text): '반반커피'

BEGIN;

-- 1) 기존 테스트 메뉴 정리
-- 주의: order_items / cart_items 등 참조 데이터가 없는 개발 초기화 환경에서 실행합니다.
TRUNCATE TABLE public.products RESTART IDENTITY CASCADE;

-- 2) 반반커피 92종 메뉴 적재 (id 1 ~ 92)
INSERT INTO public.products (
  id,
  name,
  category,
  temp_option,
  price,
  calories,
  carbs_g,
  protein_g,
  fat_g,
  sugar_g,
  sodium_mg,
  caffeine_mg,
  brand,
  image_url,
  source_url
) VALUES
  (1, '아메리카노', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 1900, 8, 1.3, 0.6, 0.0, 0.4, 14.3, 237.2, '반반커피', '/images/menus/menu-001.webp', NULL),
  (2, '콜드브루', ARRAY['커피', '아메리카노·콜드브루'], 'ICE', 2200, 7, 1.1, 0.7, 0.0, 0.5, 7.1, 227.8, '반반커피', '/images/menus/menu-002.webp', NULL),
  (3, '롱블랙', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 2100, 11, 1.6, 0.9, 0.1, 0.0, 7.1, 232.4, '반반커피', '/images/menus/menu-003.webp', NULL),
  (4, '반반블렌드 아메리카노', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 2100, 14, 2.4, 1.0, 0.0, 0.5, 8.8, 208.6, '반반커피', '/images/menus/menu-004.webp', NULL),
  (5, '에티오피아 드립커피', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 2300, 8, 1.3, 0.5, 0.1, 0.6, 15.9, 233.2, '반반커피', '/images/menus/menu-005.webp', NULL),
  (6, '콜롬비아 드립커피', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 2200, 18, 2.9, 0.8, 0.3, 0.5, 9.3, 230.4, '반반커피', '/images/menus/menu-006.webp', NULL),
  (7, '디카페인 아메리카노', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 2200, 13, 2.4, 0.5, 0.2, 0.4, 6.3, 8.4, '반반커피', '/images/menus/menu-010.webp', NULL),
  (8, '디카페인 콜드브루', ARRAY['커피', '아메리카노·콜드브루'], 'ICE', 2500, 16, 2.5, 0.8, 0.3, 0.6, 15.8, 12.0, '반반커피', '/images/menus/menu-011.webp', NULL),
  (9, '디카페인 드립커피', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 2400, 7, 1.1, 0.7, 0.0, 0.1, 7.0, 13.5, '반반커피', '/images/menus/menu-012.webp', NULL),
  (10, '하프샷 아메리카노', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 2400, 12, 1.8, 0.9, 0.1, 0.5, 16.8, 108.8, '반반커피', '/images/menus/menu-013.webp', NULL),
  (11, '하프샷 롱블랙', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 2600, 9, 1.2, 0.8, 0.1, 0.2, 12.2, 121.9, '반반커피', '/images/menus/menu-014.webp', NULL),
  (12, '디카페인 반반블렌드', ARRAY['커피', '아메리카노·콜드브루'], 'BOTH', 2500, 12, 1.7, 1.2, 0.1, 0.2, 5.3, 5.4, '반반커피', '/images/menus/menu-015.webp', NULL),
  (13, '카페라떼', ARRAY['커피', '라떼'], 'BOTH', 2900, 205, 16.1, 9.2, 10.9, 13.5, 143.4, 247.8, '반반커피', '/images/menus/menu-037.webp', NULL),
  (14, '카푸치노', ARRAY['커피', '라떼'], 'BOTH', 3200, 175, 14.5, 7.6, 9.6, 12.6, 177.5, 231.9, '반반커피', '/images/menus/menu-038.webp', NULL),
  (15, '플랫화이트', ARRAY['커피', '라떼'], 'BOTH', 3100, 177, 15.3, 7.2, 9.7, 12.5, 140.2, 246.9, '반반커피', '/images/menus/menu-039.webp', NULL),
  (16, '오트라떼', ARRAY['커피', '라떼'], 'BOTH', 3300, 136, 8.5, 10.6, 6.6, 6.8, 147.6, 234.1, '반반커피', '/images/menus/menu-041.webp', NULL),
  (17, '두유라떼', ARRAY['커피', '라떼'], 'BOTH', 3200, 162, 12.7, 9.7, 8.0, 10.8, 125.3, 241.4, '반반커피', '/images/menus/menu-043.webp', NULL),
  (18, '디카페인 카페라떼', ARRAY['커피', '라떼'], 'BOTH', 3200, 196, 18.1, 9.4, 9.5, 14.1, 152.3, 5.1, '반반커피', '/images/menus/menu-046.webp', NULL),
  (19, '디카페인 카푸치노', ARRAY['커피', '라떼'], 'BOTH', 3500, 178, 17.8, 9.7, 7.5, 14.0, 110.7, 6.0, '반반커피', '/images/menus/menu-047.webp', NULL),
  (20, '디카페인 플랫화이트', ARRAY['커피', '라떼'], 'BOTH', 3400, 163, 12.9, 8.1, 8.8, 10.1, 157.4, 6.8, '반반커피', '/images/menus/menu-048.webp', NULL),
  (21, '하프샷 오트라떼', ARRAY['커피', '라떼'], 'BOTH', 3600, 138, 10.8, 7.0, 7.4, 7.5, 151.0, 102.9, '반반커피', '/images/menus/menu-050.webp', NULL),
  (22, '디카페인 두유라떼', ARRAY['커피', '라떼'], 'BOTH', 3600, 194, 14.8, 10.2, 10.5, 11.2, 171.9, 6.9, '반반커피', '/images/menus/menu-053.webp', NULL),
  (23, '바닐라라떼', ARRAY['커피', '라떼'], 'BOTH', 3600, 298, 32.2, 10.5, 14.1, 28.3, 164.9, 248.5, '반반커피', '/images/menus/menu-055.webp', NULL),
  (24, '돌체라떼', ARRAY['커피', '라떼'], 'BOTH', 3800, 354, 42.1, 13.0, 14.3, 39.4, 182.0, 247.8, '반반커피', '/images/menus/menu-056.webp', NULL),
  (25, '카라멜마키아토', ARRAY['커피', '라떼'], 'BOTH', 3800, 272, 30.2, 8.3, 13.1, 26.4, 164.2, 247.5, '반반커피', '/images/menus/menu-057.webp', NULL),
  (26, '카페모카', ARRAY['커피', '라떼'], 'BOTH', 3800, 293, 39.5, 10.1, 10.5, 38.2, 169.8, 247.2, '반반커피', '/images/menus/menu-058.webp', NULL),
  (27, '헤이즐넛라떼', ARRAY['커피', '라떼'], 'BOTH', 4000, 282, 31.2, 8.8, 13.5, 29.3, 163.6, 212.5, '반반커피', '/images/menus/menu-059.webp', NULL),
  (28, '디카페인 바닐라라떼', ARRAY['커피', '라떼'], 'BOTH', 3900, 278, 33.6, 7.0, 12.9, 29.8, 143.1, 11.5, '반반커피', '/images/menus/menu-064.webp', NULL),
  (29, '디카페인 돌체라떼', ARRAY['커피', '라떼'], 'BOTH', 4200, 302, 38.3, 8.5, 12.7, 37.1, 153.1, 8.0, '반반커피', '/images/menus/menu-065.webp', NULL),
  (30, '디카페인 카라멜마키아토', ARRAY['커피', '라떼'], 'BOTH', 4100, 293, 32.6, 9.9, 13.7, 30.7, 124.7, 8.7, '반반커피', '/images/menus/menu-066.webp', NULL),
  (31, '디카페인 카페모카', ARRAY['커피', '라떼'], 'BOTH', 4100, 263, 34.3, 7.5, 10.6, 32.0, 175.2, 11.1, '반반커피', '/images/menus/menu-067.webp', NULL),
  (32, '하프샷 헤이즐넛라떼', ARRAY['커피', '라떼'], 'BOTH', 4300, 313, 42.1, 8.2, 12.4, 39.5, 100.0, 103.6, '반반커피', '/images/menus/menu-068.webp', NULL),
  (33, '라이트 딸기스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 3700, 130, 29.9, 0.9, 0.8, 23.4, 27.3, 0.0, '반반커피', '/images/menus/menu-073.webp', NULL),
  (34, '라이트 망고스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 3900, 118, 27.2, 0.9, 0.6, 19.4, 28.1, 0.0, '반반커피', '/images/menus/menu-075.webp', NULL),
  (35, '딸기스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 3700, 283, 67.4, 1.4, 0.9, 62.1, 18.7, 0.0, '반반커피', '/images/menus/menu-079.webp', NULL),
  (36, '망고스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 3800, 272, 64.6, 1.4, 0.9, 57.5, 19.6, 0.0, '반반커피', '/images/menus/menu-080.webp', NULL),
  (37, '라이트 말차레몬스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 3900, 124, 29.7, 1.2, 0.1, 22.9, 39.9, 46.6, '반반커피', '/images/menus/menu-085.webp', NULL),
  (38, '라이트 얼그레이복숭아스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 4000, 132, 29.4, 1.5, 0.9, 23.4, 17.7, 24.6, '반반커피', '/images/menus/menu-086.webp', NULL),
  (39, '얼그레이딸기스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 3900, 231, 56.7, 0.6, 0.2, 50.0, 45.0, 28.5, '반반커피', '/images/menus/menu-091.webp', NULL),
  (40, '홍차레몬스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 4000, 272, 64.2, 1.6, 1.0, 56.4, 43.2, 24.0, '반반커피', '/images/menus/menu-092.webp', NULL),
  (41, '라이트 플레인요거트스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 3900, 243, 30.7, 8.4, 9.6, 20.3, 102.1, 0.0, '반반커피', '/images/menus/menu-097.webp', NULL),
  (42, '라이트 딸기요거트스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 4000, 276, 40.7, 6.4, 9.7, 31.8, 127.1, 0.0, '반반커피', '/images/menus/menu-098.webp', NULL),
  (43, '망고요거트스무디', ARRAY['프라페·스무디', '스무디'], 'ICE', 3900, 366, 68.4, 5.1, 15.8, 65.8, 127.0, 0.0, '반반커피', '/images/menus/menu-103.webp', NULL),
  (44, '쿠키초코프라페', ARRAY['프라페·스무디', '프라페'], 'ICE', 3900, 551, 69.8, 8.8, 26.2, 59.2, 484.0, 0.8, '반반커피', '/images/menus/menu-106.webp', NULL),
  (45, '라이트 말차프라페', ARRAY['프라페·스무디', '프라페'], 'ICE', 3900, 270, 36.2, 7.8, 10.5, 25.4, 139.1, 51.7, '반반커피', '/images/menus/menu-109.webp', NULL),
  (46, '라이트 다크초코프라페', ARRAY['프라페·스무디', '프라페'], 'ICE', 4000, 209, 28.0, 7.8, 7.3, 20.2, 148.2, 17.7, '반반커피', '/images/menus/menu-110.webp', NULL),
  (47, '녹차프라페', ARRAY['프라페·스무디', '프라페'], 'ICE', 4100, 450, 67.6, 8.9, 16.0, 57.6, 217.6, 25.1, '반반커피', '/images/menus/menu-115.webp', NULL),
  (48, '리얼초코프라페', ARRAY['프라페·스무디', '프라페'], 'ICE', 4200, 495, 73.8, 8.5, 18.4, 63.6, 185.7, 17.3, '반반커피', '/images/menus/menu-116.webp', NULL),
  (49, '제로 레몬에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3400, 17, 3.1, 0.8, 0.2, 0.2, 11.2, 0.0, '반반커피', '/images/menus/menu-121.webp', NULL),
  (50, '제로 자몽에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3500, 9, 1.4, 0.2, 0.3, 0.1, 7.3, 0.0, '반반커피', '/images/menus/menu-122.webp', NULL),
  (51, '오렌지착즙주스', ARRAY['에이드·주스', '주스'], 'ICE', 3600, 88, 20.9, 0.8, 0.1, 18.2, 13.7, 0.0, '반반커피', '/images/menus/menu-127.webp', NULL),
  (52, '자몽에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3500, 200, 49.4, 0.4, 0.2, 48.5, 28.7, 0.0, '반반커피', '/images/menus/menu-133.webp', NULL),
  (53, '레몬에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3600, 195, 47.5, 0.5, 0.3, 46.2, 15.4, 0.0, '반반커피', '/images/menus/menu-134.webp', NULL),
  (54, '청포도에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3700, 185, 44.7, 0.9, 0.3, 42.7, 25.8, 0.0, '반반커피', '/images/menus/menu-135.webp', NULL),
  (55, '제로 레몬홍차에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3600, 18, 3.0, 0.6, 0.4, 0.2, 30.9, 26.3, '반반커피', '/images/menus/menu-145.webp', NULL),
  (56, '제로 복숭아홍차에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3700, 15, 2.3, 0.9, 0.2, 0.3, 29.6, 26.5, '반반커피', '/images/menus/menu-146.webp', NULL),
  (57, '제로 자몽홍차에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3800, 14, 2.1, 1.0, 0.2, 0.1, 9.5, 34.2, '반반커피', '/images/menus/menu-147.webp', NULL),
  (58, '허니자몽홍차에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3700, 184, 44.4, 0.9, 0.3, 43.3, 28.9, 26.8, '반반커피', '/images/menus/menu-157.webp', NULL),
  (59, '레몬홍차에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3800, 184, 45.2, 0.6, 0.1, 42.5, 28.8, 23.1, '반반커피', '/images/menus/menu-158.webp', NULL),
  (60, '복숭아홍차에이드', ARRAY['에이드·주스', '에이드'], 'ICE', 3900, 168, 40.6, 0.7, 0.3, 38.9, 32.4, 22.3, '반반커피', '/images/menus/menu-159.webp', NULL),
  (61, '라이트 곡물라떼', ARRAY['음료', '라떼'], 'BOTH', 3300, 228, 26.4, 10.9, 8.7, 15.0, 163.1, 0.0, '반반커피', '/images/menus/menu-169.webp', NULL),
  (62, '라이트 고구마라떼', ARRAY['음료', '라떼'], 'BOTH', 3400, 251, 36.2, 10.1, 7.3, 25.5, 154.5, 0.0, '반반커피', '/images/menus/menu-170.webp', NULL),
  (63, '라이트 단호박라떼', ARRAY['음료', '라떼'], 'BOTH', 3500, 262, 41.7, 6.6, 7.7, 24.2, 101.3, 0.0, '반반커피', '/images/menus/menu-171.webp', NULL),
  (64, '라이트 흑임자라떼', ARRAY['음료', '라떼'], 'BOTH', 3600, 312, 45.2, 9.6, 10.3, 27.5, 167.4, 0.0, '반반커피', '/images/menus/menu-172.webp', NULL),
  (65, '검은콩라떼', ARRAY['음료', '라떼'], 'BOTH', 3300, 227, 29.3, 10.0, 7.8, 25.1, 132.9, 0.0, '반반커피', '/images/menus/menu-173.webp', NULL),
  (66, '고구마라떼', ARRAY['음료', '라떼'], 'BOTH', 3500, 384, 68.1, 7.0, 8.8, 42.1, 113.0, 0.0, '반반커피', '/images/menus/menu-178.webp', NULL),
  (67, '곡물라떼', ARRAY['음료', '라떼'], 'BOTH', 3300, 505, 71.9, 16.8, 16.2, 47.9, 150.0, 0.0, '반반커피', '/images/menus/menu-179.webp', NULL),
  (68, '단호박라떼', ARRAY['음료', '라떼'], 'BOTH', 3500, 366, 62.5, 6.5, 10.0, 40.3, 110.9, 0.0, '반반커피', '/images/menus/menu-180.webp', NULL),
  (69, '흑임자라떼', ARRAY['음료', '라떼'], 'BOTH', 3600, 398, 65.1, 9.7, 11.0, 42.0, 133.5, 0.0, '반반커피', '/images/menus/menu-181.webp', NULL),
  (70, '미숫가루라떼', ARRAY['음료', '라떼'], 'BOTH', 3300, 383, 64.6, 9.3, 9.7, 46.3, 147.8, 0.0, '반반커피', '/images/menus/menu-186.webp', NULL),
  (71, '말차라떼', ARRAY['음료', '라떼'], 'BOTH', 3400, 182, 16.1, 7.2, 9.9, 13.3, 135.2, 25.0, '반반커피', '/images/menus/menu-187.webp', NULL),
  (72, '호지차라떼', ARRAY['음료', '라떼'], 'BOTH', 3500, 218, 31.7, 7.1, 7.0, 24.5, 116.3, 28.3, '반반커피', '/images/menus/menu-188.webp', NULL),
  (73, '라이트 초코라떼', ARRAY['음료', '라떼'], 'BOTH', 3600, 213, 29.4, 10.3, 6.0, 26.5, 100.4, 15.0, '반반커피', '/images/menus/menu-189.webp', NULL),
  (74, '얼그레이라떼', ARRAY['음료', '라떼'], 'BOTH', 3700, 179, 17.7, 6.1, 9.3, 15.6, 153.2, 32.2, '반반커피', '/images/menus/menu-190.webp', NULL),
  (75, '라이트 밀크티', ARRAY['음료', '밀크티'], 'BOTH', 3500, 215, 22.8, 8.6, 9.9, 20.1, 130.3, 62.7, '반반커피', '/images/menus/menu-192.webp', NULL),
  (76, '녹차라떼', ARRAY['음료', '라떼'], 'BOTH', 3600, 326, 50.3, 11.0, 9.0, 43.6, 140.8, 48.0, '반반커피', '/images/menus/menu-196.webp', NULL),
  (77, '초코라떼', ARRAY['음료', '라떼'], 'BOTH', 3700, 325, 45.8, 10.3, 11.2, 38.2, 169.2, 20.7, '반반커피', '/images/menus/menu-197.webp', NULL),
  (78, '흑당밀크티', ARRAY['음료', '밀크티'], 'BOTH', 3800, 296, 45.0, 7.1, 9.7, 39.6, 140.8, 39.9, '반반커피', '/images/menus/menu-198.webp', NULL),
  (79, '민트초코라떼', ARRAY['음료', '라떼'], 'BOTH', 3900, 298, 43.7, 9.3, 9.6, 38.1, 113.7, 23.1, '반반커피', '/images/menus/menu-199.webp', NULL),
  (80, '로얄밀크티', ARRAY['음료', '밀크티'], 'BOTH', 3600, 300, 41.5, 6.5, 12.0, 37.8, 166.5, 56.9, '반반커피', '/images/menus/menu-200.webp', NULL),
  (81, '캐모마일 허브티', ARRAY['티', '차'], 'BOTH', 3200, 5, 1.0, 0.1, 0.0, 0.2, 5.0, 0.0, '반반커피', '/images/menus/menu-205.webp', NULL),
  (82, '페퍼민트 허브티', ARRAY['티', '차'], 'BOTH', 3200, 4, 0.8, 0.1, 0.0, 0.1, 4.5, 0.0, '반반커피', '/images/menus/menu-206.webp', NULL),
  (83, '루이보스 허브티', ARRAY['티', '차'], 'BOTH', 3300, 6, 1.2, 0.1, 0.0, 0.2, 6.0, 0.0, '반반커피', '/images/menus/menu-207.webp', NULL),
  (84, '얼그레이 블랙티', ARRAY['티', '차'], 'BOTH', 3300, 8, 1.5, 0.2, 0.0, 0.3, 5.2, 42.0, '반반커피', '/images/menus/menu-208.webp', NULL),
  (85, '잉글리시 브렉퍼스트티', ARRAY['티', '차'], 'BOTH', 3300, 7, 1.4, 0.2, 0.0, 0.2, 4.8, 48.0, '반반커피', '/images/menus/menu-209.webp', NULL),
  (86, '자스민 그린티', ARRAY['티', '차'], 'BOTH', 3400, 6, 1.1, 0.2, 0.0, 0.2, 5.5, 32.0, '반반커피', '/images/menus/menu-210.webp', NULL),
  (87, '꿀 유자차', ARRAY['티', '차'], 'BOTH', 3600, 185, 45.2, 0.4, 0.1, 42.5, 12.0, 0.0, '반반커피', '/images/menus/menu-211.webp', NULL),
  (88, '꿀 레몬차', ARRAY['티', '차'], 'BOTH', 3600, 172, 42.0, 0.3, 0.1, 39.8, 10.5, 0.0, '반반커피', '/images/menus/menu-212.webp', NULL),
  (89, '꿀 생강대추차', ARRAY['티', '차'], 'BOTH', 3700, 190, 46.5, 0.6, 0.2, 41.2, 14.0, 0.0, '반반커피', '/images/menus/menu-213.webp', NULL),
  (90, '허니 자몽블랙티', ARRAY['티', '차'], 'BOTH', 3800, 180, 44.0, 0.5, 0.1, 41.0, 15.0, 35.0, '반반커피', '/images/menus/menu-214.webp', NULL),
  (91, '허니 복숭아블랙티', ARRAY['티', '차'], 'BOTH', 3800, 176, 43.2, 0.4, 0.1, 40.5, 13.5, 30.0, '반반커피', '/images/menus/menu-215.webp', NULL),
  (92, '애플 시나몬홍차', ARRAY['티', '차'], 'BOTH', 3900, 188, 45.8, 0.4, 0.2, 42.8, 11.2, 38.0, '반반커피', '/images/menus/menu-216.webp', NULL);

-- 3) 시퀀스 동기화 (이후 신규 INSERT 시 id 충돌 방지)
SELECT setval(
  pg_get_serial_sequence('public.products', 'id'),
  (SELECT COALESCE(MAX(id), 1) FROM public.products),
  true
);

COMMIT;

-- ============================================================================
-- 4) 적재 검증 쿼리 (참고용 — 필요 시 별도 실행)
-- ============================================================================
/*
-- (A) 총 개수 및 대분류·소분류별 집계 (총 92건, 5대분류 · 9소분류)
SELECT
  category[1] AS main_category,
  category[2] AS sub_category,
  COUNT(*) AS menu_count,
  COUNT(*) FILTER (WHERE temp_option = 'BOTH') AS both_count,
  COUNT(*) FILTER (WHERE temp_option = 'ICE') AS ice_count
FROM public.products
GROUP BY category[1], category[2]
ORDER BY category[1], category[2];

-- (B) 5단계 이분법 추천 28개 조합 검증 (모든 조합 3 ~ 8건, 0건 없음)
WITH combos(step1_cat, step2_temp, step3_tex, step4_sweet, step5_caf) AS (
  VALUES
    ('coffee',    'HOT', 'clear',  'skip',  'high'),
    ('coffee',    'HOT', 'clear',  'skip',  'low'),
    ('coffee',    'HOT', 'creamy', 'light', 'high'),
    ('coffee',    'HOT', 'creamy', 'light', 'low'),
    ('coffee',    'HOT', 'creamy', 'sweet', 'high'),
    ('coffee',    'HOT', 'creamy', 'sweet', 'low'),
    ('coffee',    'ICE', 'clear',  'skip',  'high'),
    ('coffee',    'ICE', 'clear',  'skip',  'low'),
    ('coffee',    'ICE', 'creamy', 'light', 'high'),
    ('coffee',    'ICE', 'creamy', 'light', 'low'),
    ('coffee',    'ICE', 'creamy', 'sweet', 'high'),
    ('coffee',    'ICE', 'creamy', 'sweet', 'low'),
    ('noncoffee', 'HOT', 'clear',  'light', 'high'),
    ('noncoffee', 'HOT', 'clear',  'light', 'low'),
    ('noncoffee', 'HOT', 'clear',  'sweet', 'high'),
    ('noncoffee', 'HOT', 'clear',  'sweet', 'low'),
    ('noncoffee', 'HOT', 'creamy', 'light', 'high'),
    ('noncoffee', 'HOT', 'creamy', 'light', 'low'),
    ('noncoffee', 'HOT', 'creamy', 'sweet', 'high'),
    ('noncoffee', 'HOT', 'creamy', 'sweet', 'low'),
    ('noncoffee', 'ICE', 'clear',  'light', 'high'),
    ('noncoffee', 'ICE', 'clear',  'light', 'low'),
    ('noncoffee', 'ICE', 'clear',  'sweet', 'high'),
    ('noncoffee', 'ICE', 'clear',  'sweet', 'low'),
    ('noncoffee', 'ICE', 'creamy', 'light', 'high'),
    ('noncoffee', 'ICE', 'creamy', 'light', 'low'),
    ('noncoffee', 'ICE', 'creamy', 'sweet', 'high'),
    ('noncoffee', 'ICE', 'creamy', 'sweet', 'low')
)
SELECT
  c.step1_cat,
  c.step2_temp,
  c.step3_tex,
  c.step4_sweet,
  c.step5_caf,
  COUNT(p.id) AS matched_count
FROM combos c
LEFT JOIN public.products p
  ON (
    (c.step1_cat = 'coffee' AND '커피' = ANY(p.category))
    OR (c.step1_cat = 'noncoffee' AND NOT ('커피' = ANY(p.category)))
  )
  AND (
    (c.step2_temp = 'HOT' AND p.temp_option IN ('HOT', 'BOTH'))
    OR (c.step2_temp = 'ICE' AND p.temp_option IN ('ICE', 'BOTH'))
  )
  AND (
    (c.step3_tex = 'clear' AND p.fat_g < 5)
    OR (c.step3_tex = 'creamy' AND p.fat_g >= 5)
  )
  AND (
    c.step4_sweet = 'skip'
    OR (c.step1_cat = 'coffee' AND c.step4_sweet = 'light' AND p.sugar_g < 20)
    OR (c.step1_cat = 'coffee' AND c.step4_sweet = 'sweet' AND p.sugar_g >= 20)
    OR (c.step1_cat = 'noncoffee' AND c.step4_sweet = 'light' AND p.sugar_g < 35)
    OR (c.step1_cat = 'noncoffee' AND c.step4_sweet = 'sweet' AND p.sugar_g >= 35)
  )
  AND (
    (c.step1_cat = 'coffee' AND c.step5_caf = 'high' AND p.caffeine_mg >= 150)
    OR (c.step1_cat = 'coffee' AND c.step5_caf = 'low' AND p.caffeine_mg < 150)
    OR (c.step1_cat = 'noncoffee' AND c.step5_caf = 'high' AND p.caffeine_mg >= 10)
    OR (c.step1_cat = 'noncoffee' AND c.step5_caf = 'low' AND p.caffeine_mg < 10)
  )
GROUP BY c.step1_cat, c.step2_temp, c.step3_tex, c.step4_sweet, c.step5_caf
ORDER BY c.step1_cat, c.step2_temp, c.step3_tex, c.step4_sweet, c.step5_caf;
*/
