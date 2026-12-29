-- 개발용 테스트 데이터. dev 브랜치 전용이며 production에는 실행하지 않습니다.
-- backend/db/schema.sql 적용 직후의 빈 테이블에 한 번만 실행합니다. (다시 실행하면 중복 오류로 전체 취소)
-- 모든 계정의 비밀번호는 test1234!, 비밀번호 찾기 답변은 test 입니다. (bcrypt)
-- 질문 문구, 카테고리, 태그, 금칙어는 팀에서 확정하기 전의 임시 값입니다.

BEGIN;

-- 고정된 id를 만들어 테이블 사이의 참조를 읽기 쉽게 합니다. n이 NULL이면 NULL입니다. 접속이 끝나면 사라집니다.
-- 1 질문, 2 회원, 3 게시판, 4 카테고리, 5 게시글, 6 태그, 7 댓글, 8 신고 처리 건, 9 공지
CREATE FUNCTION pg_temp.seed_id(kind integer, n integer) RETURNS uuid LANGUAGE sql STRICT AS $$
	SELECT format('00000000-0000-4000-8000-%s%s', lpad(kind::text, 4, '0'), lpad(n::text, 8, '0'))::uuid
$$;

INSERT INTO "MEM_SECURITY_QUESTIONS_TB" (id, code, question, sort_order) VALUES
	(pg_temp.seed_id(1, 1), 1, '가장 기억에 남는 여행지는?', 1),
	(pg_temp.seed_id(1, 2), 2, '졸업한 초등학교 이름은?', 2),
	(pg_temp.seed_id(1, 3), 3, '가장 좋아하는 음식은?', 3),
	(pg_temp.seed_id(1, 99), 99, '직접입력', 99);

INSERT INTO "MEM_USERS_TB"
	(id, email, password_hash, nickname, bio, security_question_id, security_question_custom,
		security_answer_hash, role, level, exp_point, last_active_at, created_at)
SELECT pg_temp.seed_id(2, n), email, '$2b$10$mb27j/3.TZ4BXH3gYNFEG.1xkugb49lsXVI5gnAHfaS/Qow58Cb7W', nickname, bio, pg_temp.seed_id(1, question), custom,
	'$2b$10$.v2l0PsgNIGa1oG9md9fd.zO6vKuFIVdIhIdnzTsFP4Pq7Umb92VW', role, level, exp_point, now() - n * interval '1 hour', now() - days * interval '1 day'
FROM (VALUES
	(1, 'admin@example.com', '관리자', '커뮤니티를 관리합니다', 1, NULL, 'admin', 10, 5000, 120),
	(2, 'user1@example.com', '하늘', '개발과 산책을 좋아해요', 1, NULL, 'member', 5, 1200, 90),
	(3, 'user2@example.com', '바다', '프론트엔드 공부 중', 2, NULL, 'member', 3, 450, 60),
	(4, 'user3@example.com', '별빛', NULL, 99, '처음 키운 반려동물 이름은?', 'member', 2, 150, 30),
	(5, 'user4@example.com', '새싹', '가입한 지 얼마 안 됐어요', 3, NULL, 'member', 1, 0, 1),
	(6, 'suspended@example.com', '노을', NULL, 3, NULL, 'member', 2, 180, 45)
) AS u (n, email, nickname, bio, question, custom, role, level, exp_point, days);

INSERT INTO "MEM_USER_SETTINGS_TB" (user_id) SELECT id FROM "MEM_USERS_TB";
UPDATE "MEM_USER_SETTINGS_TB" SET theme = 'dark', show_last_active = true
WHERE user_id = pg_temp.seed_id(2, 2);
UPDATE "MEM_USER_SETTINGS_TB" SET show_activity = false, show_follows = false
WHERE user_id = pg_temp.seed_id(2, 4);

INSERT INTO "MEM_FOLLOWS_TB" (follower_id, following_id)
SELECT pg_temp.seed_id(2, a), pg_temp.seed_id(2, b)
FROM (VALUES (2, 3), (3, 2), (4, 2), (5, 2), (5, 3)) AS f (a, b);

INSERT INTO "BBS_BOARDS_TB"
	(id, slug, name, description, sort_order, write_min_level, use_answer_accept) VALUES
	(pg_temp.seed_id(3, 1), 'free', '자유게시판', '자유롭게 이야기하는 공간', 1, 1, false),
	(pg_temp.seed_id(3, 2), 'qna', '질문게시판', '궁금한 것을 묻고 답하는 공간', 2, 1, true),
	(pg_temp.seed_id(3, 3), 'dev', '개발게시판', '개발 지식을 나누는 공간', 3, 2, false),
	(pg_temp.seed_id(3, 4), 'hobby', '취미게시판', '취미를 공유하는 공간', 4, 1, false);

INSERT INTO "BBS_BOARD_CATEGORIES_TB" (id, board_id, name, sort_order) VALUES
	(pg_temp.seed_id(4, 1), pg_temp.seed_id(3, 1), '일상', 1),
	(pg_temp.seed_id(4, 2), pg_temp.seed_id(3, 1), '개발', 2),
	(pg_temp.seed_id(4, 3), pg_temp.seed_id(3, 3), '프론트엔드', 1),
	(pg_temp.seed_id(4, 4), pg_temp.seed_id(3, 3), '백엔드', 2);

INSERT INTO "MEM_USER_INTEREST_BOARDS_TB" (user_id, board_id)
SELECT pg_temp.seed_id(2, u), pg_temp.seed_id(3, b)
FROM (VALUES (2, 1), (2, 3), (3, 3), (4, 4), (5, 2)) AS i (u, b);

-- 게시글 1~12는 상태별 예시입니다. 작성자가 NULL이면 탈퇴한 회원입니다.
INSERT INTO "BBS_POSTS_TB"
	(id, board_id, category_id, user_id, title, content, is_anonymous, is_public, allow_comments,
		status, view_count, published_at, created_at)
SELECT pg_temp.seed_id(5, n), pg_temp.seed_id(3, board), pg_temp.seed_id(4, category),
	pg_temp.seed_id(2, author), title, content, is_anonymous, is_public, allow_comments, status, views,
	CASE WHEN status <> 'draft' THEN now() - hours * interval '1 hour' END,
	now() - hours * interval '1 hour'
FROM (VALUES
	(1, 1, 1, 2, '오늘 날씨가 정말 좋네요', '점심에 산책하고 왔어요. 다들 좋은 하루 보내세요!', false, true, true, 'published', 152, 2),
	(2, 1, 2, 3, '개발 공부 같이 하실 분 구해요', '주말마다 온라인으로 모여서 공부하려고 합니다.', false, true, true, 'published', 87, 5),
	(3, 2, NULL, 5, 'React에서 상태 관리는 어떻게 하나요?', '처음 배우는 중인데 어떤 방법이 좋은지 궁금합니다.', false, true, true, 'published', 64, 8),
	(4, 2, NULL, 4, '비밀번호는 어떻게 저장해야 하나요?', '해시로 저장하라는데 이유를 알고 싶어요.', false, true, true, 'published', 31, 20),
	(5, 3, 4, 2, 'JPA에서 대문자 테이블명 쓰기', '큰따옴표로 감싸지 않으면 테이블을 찾지 못합니다.', false, true, true, 'published', 210, 26),
	(6, 4, NULL, 4, '주말에 다녀온 등산 후기', '정상에서 본 풍경이 정말 멋졌습니다.', false, true, true, 'published', 45, 30),
	(7, 1, 1, 3, '익명으로 고민 하나 올립니다', '진로를 바꿔야 할지 고민이에요.', true, true, true, 'published', 98, 33),
	(8, 1, 1, NULL, '예전에 남긴 글입니다', '작성자가 탈퇴해도 글은 남습니다.', false, true, true, 'published', 12, 700),
	(9, 1, 1, 2, '나만 보는 메모', '비공개 글이라 작성자 본인만 볼 수 있습니다.', false, false, true, 'published', 1, 40),
	(10, 3, 3, 3, '작성 중인 글', '아직 다 쓰지 못한 임시저장 글입니다.', false, true, true, 'draft', 0, 1),
	(11, 1, 1, 6, '광고성 글', '관리자가 숨김 처리한 글입니다.', false, true, true, 'hidden', 22, 50),
	(12, 1, NULL, 4, '삭제한 글', '작성자가 삭제한 글입니다.', false, true, false, 'deleted', 9, 60)
) AS p (n, board, category, author, title, content, is_anonymous, is_public, allow_comments, status,
	views, hours);

-- 게시글 101~130은 목록과 페이지 처리 확인용입니다.
INSERT INTO "BBS_POSTS_TB"
	(id, board_id, category_id, user_id, title, content, view_count, published_at, created_at)
SELECT pg_temp.seed_id(5, 100 + n), pg_temp.seed_id(3, 1), pg_temp.seed_id(4, 1),
	pg_temp.seed_id(2, 2 + n % 3), format('목록 확인용 게시글 %s', n), format('%s번째 테스트 글입니다.', n),
	n * 3, now() - n * interval '1 day', now() - n * interval '1 day'
FROM generate_series(1, 30) AS n;

INSERT INTO "BBS_TAGS_TB" (id, name) VALUES
	(pg_temp.seed_id(6, 1), '일상'),
	(pg_temp.seed_id(6, 2), '개발'),
	(pg_temp.seed_id(6, 3), 'React'),
	(pg_temp.seed_id(6, 4), 'Spring'),
	(pg_temp.seed_id(6, 5), '스터디'),
	(pg_temp.seed_id(6, 6), '취미');

-- 모든 글에 태그가 1개 이상 있어야 합니다. 게시글 2는 최대치인 5개입니다.
INSERT INTO "BBS_POST_TAGS_TB" (post_id, tag_id)
SELECT pg_temp.seed_id(5, p), pg_temp.seed_id(6, t)
FROM (VALUES (1, 1), (2, 1), (2, 2), (2, 3), (2, 4), (2, 5), (3, 2), (3, 3), (4, 2), (5, 2), (5, 4),
	(6, 6), (7, 1), (8, 1), (9, 1), (10, 3), (11, 1), (12, 1)) AS pt (p, t)
UNION ALL
SELECT pg_temp.seed_id(5, 100 + n), pg_temp.seed_id(6, 1) FROM generate_series(1, 30) AS n;

-- 부모 댓글이 먼저 있어야 하므로 번호 순서대로 넣습니다.
INSERT INTO "BBS_COMMENTS_TB" (id, post_id, user_id, parent_id, content, status, created_at)
SELECT pg_temp.seed_id(7, n), pg_temp.seed_id(5, post), pg_temp.seed_id(2, author),
	pg_temp.seed_id(7, parent), content, status, now() - minutes * interval '1 minute'
FROM (VALUES
	(1, 1, 3, NULL, '저도 산책 다녀왔어요!', 'visible', 100),
	(2, 1, 2, 1, '어디로 다녀오셨어요?', 'visible', 90),
	(3, 1, 3, 2, '근처 공원이요. 추천합니다.', 'visible', 80),
	(4, 1, 4, NULL, '작성자가 삭제한 댓글의 원문', 'deleted', 70),
	(5, 1, 5, 4, '삭제된 댓글 아래의 답글입니다.', 'visible', 60),
	(6, 1, 6, NULL, '관리자가 숨긴 댓글입니다.', 'hidden', 50),
	(7, 3, 2, NULL, '간단한 상태는 useState로 시작해 보세요.', 'visible', 400),
	(8, 3, 3, NULL, '여러 화면에서 쓰면 Zustand도 좋아요.', 'visible', 380),
	(9, 5, NULL, NULL, '탈퇴한 회원이 남긴 댓글입니다.', 'visible', 1000),
	(10, 7, 4, NULL, '천천히 생각해 보세요. 응원합니다!', 'visible', 1500)
) AS c (n, post, author, parent, content, status, minutes)
ORDER BY n;

-- 질문게시판의 채택된 답변입니다.
UPDATE "BBS_POSTS_TB" SET accepted_comment_id = pg_temp.seed_id(7, 7)
WHERE id = pg_temp.seed_id(5, 3);

-- 추천 수와 댓글 수는 트리거가 계산합니다. 회원이 NULL이면 탈퇴한 회원의 추천입니다.
INSERT INTO "BBS_POST_VOTES_TB" (user_id, post_id, value)
SELECT pg_temp.seed_id(2, u), pg_temp.seed_id(5, p), v
FROM (VALUES (3, 1, 1), (4, 1, 1), (5, 1, 1), (NULL, 1, 1), (2, 2, 1), (2, 3, 1), (3, 5, 1), (4, 5, 1),
	(2, 7, 1), (4, 7, -1), (2, 11, -1), (3, 11, -1)) AS pv (u, p, v);

INSERT INTO "BBS_COMMENT_VOTES_TB" (user_id, comment_id)
SELECT pg_temp.seed_id(2, u), pg_temp.seed_id(7, c)
FROM (VALUES (2, 1), (4, 1), (5, 7), (3, 7), (3, 10)) AS cv (u, c);

INSERT INTO "BBS_BOOKMARKS_TB" (user_id, post_id)
SELECT pg_temp.seed_id(2, u), pg_temp.seed_id(5, p)
FROM (VALUES (2, 5), (3, 5), (3, 1), (5, 3)) AS b (u, p);

INSERT INTO "OPS_REPORT_CASES_TB"
	(id, target_type, target_id, status, action, handled_by, handled_at, created_at) VALUES
	(pg_temp.seed_id(8, 1), 'post', pg_temp.seed_id(5, 2), 'pending', NULL, NULL, NULL,
		now() - interval '3 hours'),
	(pg_temp.seed_id(8, 2), 'post', pg_temp.seed_id(5, 11), 'resolved', 'hide',
		pg_temp.seed_id(2, 1), now() - interval '40 hours', now() - interval '48 hours'),
	(pg_temp.seed_id(8, 3), 'comment', pg_temp.seed_id(7, 10), 'rejected', NULL,
		pg_temp.seed_id(2, 1), now() - interval '10 hours', now() - interval '20 hours'),
	(pg_temp.seed_id(8, 4), 'user', pg_temp.seed_id(2, 6), 'resolved', 'suspend',
		pg_temp.seed_id(2, 1), now() - interval '1 day', now() - interval '2 days');

INSERT INTO "OPS_REPORTS_TB" (case_id, reporter_id, reason, detail)
SELECT pg_temp.seed_id(8, c), pg_temp.seed_id(2, u), reason, detail
FROM (VALUES
	(1, 4, 'off_topic', '게시판 주제와 맞지 않아요.'),
	(1, 5, 'spam', NULL),
	(2, 2, 'spam', '광고 글입니다.'),
	(2, NULL, 'spam', '신고한 회원이 탈퇴한 경우입니다.'),
	(3, 6, 'etc', '기타 사유입니다.'),
	(4, 3, 'abuse', '반복해서 욕설을 합니다.')
) AS r (c, u, reason, detail);

-- 회원 6: 경고 1회 후 정지. 정지는 한국 시간으로 7일 뒤 날짜의 24시에 끝납니다.
INSERT INTO "OPS_SANCTIONS_TB"
	(user_id, report_case_id, type, reason, starts_at, ends_at, admin_id, created_at)
SELECT pg_temp.seed_id(2, 6), pg_temp.seed_id(8, c), type, reason, now() - days * interval '1 day',
	CASE WHEN type = 'suspension' THEN
		(date_trunc('day', now() AT TIME ZONE 'Asia/Seoul') + interval '8 days')
			AT TIME ZONE 'Asia/Seoul'
	END,
	pg_temp.seed_id(2, 1), now() - days * interval '1 day'
FROM (VALUES (2, 'warning', '광고 글 게시', 2), (4, 'suspension', '반복적인 욕설', 1))
	AS s (c, type, reason, days);

UPDATE "MEM_USERS_TB" AS u
SET status = 'suspended', warning_count = 1, suspended_until = s.ends_at
FROM "OPS_SANCTIONS_TB" AS s
WHERE s.user_id = u.id AND s.type = 'suspension';

INSERT INTO "OPS_ADMIN_MEMOS_TB" (user_id, admin_id, content) VALUES
	(pg_temp.seed_id(2, 6), pg_temp.seed_id(2, 1), '정지 해제 후 활동을 지켜볼 것');

INSERT INTO "OPS_NOTICES_TB"
	(id, author_id, board_id, title, content, is_banner, is_pinned, starts_at, ends_at, status) VALUES
	(pg_temp.seed_id(9, 1), pg_temp.seed_id(2, 1), NULL, '커뮤니티 이용 안내',
		'서로 존중하는 커뮤니티를 만들어 주세요.', true, true, now() - interval '30 days', NULL,
		'published'),
	(pg_temp.seed_id(9, 2), pg_temp.seed_id(2, 1), pg_temp.seed_id(3, 2), '질문 작성 방법',
		'상황과 시도한 방법을 함께 적어 주세요.', false, true, now() - interval '10 days', NULL,
		'published'),
	(pg_temp.seed_id(9, 3), NULL, NULL, '서버 점검 예정', '점검 시간에는 접속할 수 없습니다.', false,
		false, now() + interval '30 days', now() + interval '31 days', 'scheduled'),
	(pg_temp.seed_id(9, 4), pg_temp.seed_id(2, 1), NULL, '지난 이벤트', '종료된 이벤트입니다.', false,
		false, now() - interval '20 days', now() - interval '10 days', 'ended');

INSERT INTO "MEM_NOTIFICATIONS_TB"
	(user_id, actor_id, type, target_type, target_id, message, is_read) VALUES
	(pg_temp.seed_id(2, 2), pg_temp.seed_id(2, 3), 'comment', 'post', pg_temp.seed_id(5, 1),
		'바다님이 회원님의 글에 댓글을 남겼습니다.', false),
	(pg_temp.seed_id(2, 3), pg_temp.seed_id(2, 2), 'reply', 'comment', pg_temp.seed_id(7, 2),
		'하늘님이 회원님의 댓글에 답글을 남겼습니다.', false),
	(pg_temp.seed_id(2, 2), pg_temp.seed_id(2, 4), 'vote', 'post', pg_temp.seed_id(5, 1),
		'별빛님이 회원님의 글을 추천했습니다.', true),
	(pg_temp.seed_id(2, 2), NULL, 'notice', 'notice', pg_temp.seed_id(9, 1),
		'새 공지: 커뮤니티 이용 안내', true);

INSERT INTO "MEM_AUTH_ATTEMPTS_TB" (user_id, email, type, success, created_at) VALUES
	(pg_temp.seed_id(2, 2), 'user1@example.com', 'login', false, now() - interval '3 days'),
	(pg_temp.seed_id(2, 2), 'user1@example.com', 'login', true, now() - interval '3 days'),
	(NULL, 'unknown@example.com', 'login', false, now() - interval '2 days');

INSERT INTO "OPS_BANNED_WORDS_TB" (word, created_by) VALUES
	('금칙어예시', pg_temp.seed_id(2, 1)),
	('광고예시', pg_temp.seed_id(2, 1));

COMMIT;
