-- 커뮤니티 DB 스키마 (PostgreSQL 18)
-- 출처: Notion 「DB 테이블 정의서 (최종본)」 2026-12-27
-- 빈 DB에 한 번만 실행합니다. 정의서 6장의 미결정 제안은 포함하지 않습니다.

BEGIN;

-- 1. 회원·계정

CREATE TABLE "MEM_SECURITY_QUESTIONS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	code integer NOT NULL CONSTRAINT security_questions_code_key UNIQUE,
	question varchar(100) NOT NULL,
	is_active boolean NOT NULL DEFAULT true,
	sort_order integer NOT NULL DEFAULT 0
);

CREATE TABLE "MEM_USERS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	email varchar(255) NOT NULL,
	password_hash varchar(255) NOT NULL,
	nickname varchar(30) NOT NULL,
	bio varchar(60),
	avatar_url varchar(500),
	security_question_id uuid NOT NULL
		REFERENCES "MEM_SECURITY_QUESTIONS_TB" (id) ON DELETE RESTRICT,
	security_question_custom varchar(100),
	security_answer_hash varchar(255) NOT NULL,
	role text NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
	level integer NOT NULL DEFAULT 1 CHECK (level >= 1),
	exp_point integer NOT NULL DEFAULT 0 CHECK (exp_point >= 0),
	status text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'dormant')),
	warning_count integer NOT NULL DEFAULT 0,
	suspended_until timestamptz,
	nickname_changed_at timestamptz,
	last_login_at timestamptz,
	last_active_at timestamptz,
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "MEM_USER_SETTINGS_TB" (
	user_id uuid PRIMARY KEY REFERENCES "MEM_USERS_TB" (id) ON DELETE CASCADE,
	show_activity boolean NOT NULL DEFAULT true,
	show_follows boolean NOT NULL DEFAULT true,
	show_level_badge boolean NOT NULL DEFAULT true,
	show_last_active boolean NOT NULL DEFAULT false,
	theme text NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
	notify_comment boolean NOT NULL DEFAULT true,
	notify_mention boolean NOT NULL DEFAULT true,
	notify_vote boolean NOT NULL DEFAULT true,
	notify_notice boolean NOT NULL DEFAULT true,
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "MEM_AUTH_ATTEMPTS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	user_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE CASCADE,
	email varchar(255) NOT NULL,
	type text NOT NULL CHECK (type IN ('login', 'password_reset')),
	success boolean NOT NULL,
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "MEM_FOLLOWS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	follower_id uuid NOT NULL REFERENCES "MEM_USERS_TB" (id) ON DELETE CASCADE,
	following_id uuid NOT NULL REFERENCES "MEM_USERS_TB" (id) ON DELETE CASCADE,
	created_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT follows_follower_id_following_id_key UNIQUE (follower_id, following_id)
);

CREATE TABLE "MEM_NOTIFICATIONS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	user_id uuid NOT NULL REFERENCES "MEM_USERS_TB" (id) ON DELETE CASCADE,
	actor_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	type text NOT NULL CHECK (type IN ('comment', 'reply', 'mention', 'vote', 'notice')),
	target_type text NOT NULL CHECK (target_type IN ('post', 'comment', 'notice')),
	target_id uuid NOT NULL,
	message varchar(300) NOT NULL,
	is_read boolean NOT NULL DEFAULT false,
	created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. 게시판·콘텐츠

CREATE TABLE "BBS_BOARDS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	slug varchar(30) NOT NULL CONSTRAINT boards_slug_key UNIQUE,
	name varchar(50) NOT NULL,
	description varchar(200),
	icon varchar(20),
	sort_order integer NOT NULL DEFAULT 0,
	write_min_level integer NOT NULL DEFAULT 1,
	use_answer_accept boolean NOT NULL DEFAULT false,
	max_images integer NOT NULL DEFAULT 10,
	status text NOT NULL DEFAULT 'public' CHECK (status IN ('public', 'hidden', 'archived')),
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "MEM_USER_INTEREST_BOARDS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	user_id uuid NOT NULL REFERENCES "MEM_USERS_TB" (id) ON DELETE CASCADE,
	board_id uuid NOT NULL REFERENCES "BBS_BOARDS_TB" (id) ON DELETE CASCADE,
	created_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT user_interest_boards_user_id_board_id_key UNIQUE (user_id, board_id)
);

CREATE TABLE "BBS_BOARD_CATEGORIES_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	board_id uuid NOT NULL REFERENCES "BBS_BOARDS_TB" (id) ON DELETE CASCADE,
	name varchar(30) NOT NULL,
	sort_order integer NOT NULL DEFAULT 0,
	CONSTRAINT board_categories_board_id_name_key UNIQUE (board_id, name)
);

CREATE TABLE "BBS_POSTS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	board_id uuid NOT NULL REFERENCES "BBS_BOARDS_TB" (id) ON DELETE RESTRICT,
	category_id uuid REFERENCES "BBS_BOARD_CATEGORIES_TB" (id) ON DELETE SET NULL,
	user_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	title varchar(80) NOT NULL,
	content text NOT NULL,
	is_anonymous boolean NOT NULL DEFAULT false,
	is_public boolean NOT NULL DEFAULT true,
	allow_comments boolean NOT NULL DEFAULT true,
	status text NOT NULL DEFAULT 'published'
		CHECK (status IN ('draft', 'published', 'hidden', 'deleted')),
	accepted_comment_id uuid,
	view_count integer NOT NULL DEFAULT 0,
	upvote_count integer NOT NULL DEFAULT 0,
	downvote_count integer NOT NULL DEFAULT 0,
	comment_count integer NOT NULL DEFAULT 0,
	published_at timestamptz,
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "BBS_POST_IMAGES_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	post_id uuid NOT NULL REFERENCES "BBS_POSTS_TB" (id) ON DELETE CASCADE,
	url varchar(500) NOT NULL,
	size_bytes integer NOT NULL CHECK (size_bytes BETWEEN 1 AND 10485760),
	sort_order integer NOT NULL DEFAULT 0,
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "BBS_TAGS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	name varchar(30) NOT NULL,
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "BBS_POST_TAGS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	post_id uuid NOT NULL REFERENCES "BBS_POSTS_TB" (id) ON DELETE CASCADE,
	tag_id uuid NOT NULL REFERENCES "BBS_TAGS_TB" (id) ON DELETE CASCADE,
	CONSTRAINT post_tags_post_id_tag_id_key UNIQUE (post_id, tag_id)
);

CREATE TABLE "BBS_COMMENTS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	post_id uuid NOT NULL REFERENCES "BBS_POSTS_TB" (id) ON DELETE CASCADE,
	user_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	parent_id uuid REFERENCES "BBS_COMMENTS_TB" (id) ON DELETE CASCADE,
	content text NOT NULL,
	upvote_count integer NOT NULL DEFAULT 0,
	status text NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden', 'deleted')),
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

-- 게시글과 댓글이 서로 참조하므로 댓글 테이블을 만든 뒤에 추가합니다.
ALTER TABLE "BBS_POSTS_TB"
	ADD FOREIGN KEY (accepted_comment_id) REFERENCES "BBS_COMMENTS_TB" (id) ON DELETE SET NULL;

CREATE TABLE "BBS_POST_VOTES_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	user_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	post_id uuid NOT NULL REFERENCES "BBS_POSTS_TB" (id) ON DELETE CASCADE,
	value smallint NOT NULL CHECK (value IN (1, -1)),
	created_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT post_votes_user_id_post_id_key UNIQUE (user_id, post_id)
);

CREATE TABLE "BBS_COMMENT_VOTES_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	user_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	comment_id uuid NOT NULL REFERENCES "BBS_COMMENTS_TB" (id) ON DELETE CASCADE,
	created_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT comment_votes_user_id_comment_id_key UNIQUE (user_id, comment_id)
);

CREATE TABLE "BBS_BOOKMARKS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	user_id uuid NOT NULL REFERENCES "MEM_USERS_TB" (id) ON DELETE CASCADE,
	post_id uuid NOT NULL REFERENCES "BBS_POSTS_TB" (id) ON DELETE CASCADE,
	created_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT bookmarks_user_id_post_id_key UNIQUE (user_id, post_id)
);

-- 3. 서비스 운영

CREATE TABLE "OPS_REPORT_CASES_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	target_type text NOT NULL CHECK (target_type IN ('post', 'comment', 'user')),
	target_id uuid NOT NULL,
	status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'resolved', 'rejected')),
	action text CHECK (action IN ('hide', 'delete', 'move', 'warn', 'suspend')),
	handled_by uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	handled_at timestamptz,
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "OPS_REPORTS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	case_id uuid NOT NULL REFERENCES "OPS_REPORT_CASES_TB" (id) ON DELETE CASCADE,
	reporter_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	reason text NOT NULL
		CHECK (reason IN ('spam', 'abuse', 'sexual', 'privacy', 'off_topic', 'etc')),
	detail varchar(300),
	created_at timestamptz NOT NULL DEFAULT now(),
	CONSTRAINT reports_case_id_reporter_id_key UNIQUE (case_id, reporter_id)
);

CREATE TABLE "OPS_SANCTIONS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	user_id uuid NOT NULL REFERENCES "MEM_USERS_TB" (id) ON DELETE CASCADE,
	report_case_id uuid REFERENCES "OPS_REPORT_CASES_TB" (id) ON DELETE SET NULL,
	type text NOT NULL CHECK (type IN ('warning', 'suspension', 'withdrawal')),
	reason varchar(200) NOT NULL,
	starts_at timestamptz NOT NULL DEFAULT now(),
	ends_at timestamptz,
	is_auto boolean NOT NULL DEFAULT false,
	admin_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	released_at timestamptz,
	released_by uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "OPS_ADMIN_MEMOS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	user_id uuid NOT NULL REFERENCES "MEM_USERS_TB" (id) ON DELETE CASCADE,
	admin_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	content text NOT NULL,
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "OPS_NOTICES_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	author_id uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	board_id uuid REFERENCES "BBS_BOARDS_TB" (id) ON DELETE CASCADE,
	title varchar(100) NOT NULL,
	content text NOT NULL,
	is_banner boolean NOT NULL DEFAULT false,
	is_pinned boolean NOT NULL DEFAULT false,
	starts_at timestamptz NOT NULL DEFAULT now(),
	ends_at timestamptz,
	status text NOT NULL DEFAULT 'published'
		CHECK (status IN ('draft', 'scheduled', 'published', 'ended')),
	view_count integer NOT NULL DEFAULT 0,
	created_at timestamptz NOT NULL DEFAULT now(),
	updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "OPS_BANNED_WORDS_TB" (
	id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	word varchar(50) NOT NULL,
	created_by uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE "OPS_SITE_SETTINGS_TB" (
	setting_key varchar(50) PRIMARY KEY,
	setting_value jsonb NOT NULL,
	description varchar(200),
	updated_by uuid REFERENCES "MEM_USERS_TB" (id) ON DELETE SET NULL,
	updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4. 인덱스

CREATE INDEX ix_users_status_created ON "MEM_USERS_TB" (status, created_at DESC);
CREATE UNIQUE INDEX ux_users_email ON "MEM_USERS_TB" (lower(email));
CREATE UNIQUE INDEX ux_users_nickname ON "MEM_USERS_TB" (lower(nickname));
CREATE INDEX ix_auth_attempts_lookup
	ON "MEM_AUTH_ATTEMPTS_TB" (lower(email), type, created_at DESC);
CREATE INDEX ix_follows_following ON "MEM_FOLLOWS_TB" (following_id);
CREATE INDEX ix_notifications_unread ON "MEM_NOTIFICATIONS_TB" (user_id) WHERE NOT is_read;
CREATE INDEX ix_notifications_user ON "MEM_NOTIFICATIONS_TB" (user_id, type, created_at DESC);

CREATE INDEX ix_posts_board_latest
	ON "BBS_POSTS_TB" (board_id, created_at DESC, id DESC) WHERE status = 'published';
CREATE INDEX ix_posts_board_popular
	ON "BBS_POSTS_TB" (board_id, upvote_count DESC, created_at DESC) WHERE status = 'published';
CREATE INDEX ix_posts_latest
	ON "BBS_POSTS_TB" (created_at DESC, id DESC) WHERE status = 'published';
CREATE INDEX ix_posts_user ON "BBS_POSTS_TB" (user_id, status, created_at DESC);
CREATE INDEX ix_post_images_post ON "BBS_POST_IMAGES_TB" (post_id, sort_order);
CREATE UNIQUE INDEX ux_tags_name ON "BBS_TAGS_TB" (lower(name));
CREATE INDEX ix_post_tags_tag ON "BBS_POST_TAGS_TB" (tag_id, post_id);
CREATE INDEX ix_comments_parent ON "BBS_COMMENTS_TB" (parent_id) WHERE parent_id IS NOT NULL;
CREATE INDEX ix_comments_post ON "BBS_COMMENTS_TB" (post_id, created_at, id);
CREATE INDEX ix_comments_user ON "BBS_COMMENTS_TB" (user_id, created_at DESC);
CREATE INDEX ix_post_votes_post ON "BBS_POST_VOTES_TB" (post_id);
CREATE INDEX ix_comment_votes_comment ON "BBS_COMMENT_VOTES_TB" (comment_id);
CREATE INDEX ix_bookmarks_user ON "BBS_BOOKMARKS_TB" (user_id, created_at DESC);

CREATE INDEX ix_report_cases_status ON "OPS_REPORT_CASES_TB" (status, created_at DESC);
CREATE UNIQUE INDEX ux_report_cases_open
	ON "OPS_REPORT_CASES_TB" (target_type, target_id) WHERE status = 'pending';
CREATE INDEX ix_reports_reporter ON "OPS_REPORTS_TB" (reporter_id, created_at DESC);
CREATE INDEX ix_sanctions_user ON "OPS_SANCTIONS_TB" (user_id, created_at DESC);
CREATE INDEX ix_admin_memos_user ON "OPS_ADMIN_MEMOS_TB" (user_id, created_at DESC);
CREATE INDEX ix_notices_active
	ON "OPS_NOTICES_TB" (board_id, is_pinned DESC, starts_at DESC) WHERE status = 'published';
CREATE INDEX ix_notices_scheduled ON "OPS_NOTICES_TB" (starts_at) WHERE status = 'scheduled';
CREATE UNIQUE INDEX ux_banned_words_word ON "OPS_BANNED_WORDS_TB" (lower(word));

-- 5. 트리거

CREATE FUNCTION set_updated_at() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	NEW.updated_at := now();
	RETURN NEW;
END;
$$;

CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON "MEM_USERS_TB"
	FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_user_settings_updated_at BEFORE UPDATE ON "MEM_USER_SETTINGS_TB"
	FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_boards_updated_at BEFORE UPDATE ON "BBS_BOARDS_TB"
	FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_posts_updated_at BEFORE UPDATE ON "BBS_POSTS_TB"
	FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_comments_updated_at BEFORE UPDATE ON "BBS_COMMENTS_TB"
	FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_report_cases_updated_at BEFORE UPDATE ON "OPS_REPORT_CASES_TB"
	FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_notices_updated_at BEFORE UPDATE ON "OPS_NOTICES_TB"
	FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_site_settings_updated_at BEFORE UPDATE ON "OPS_SITE_SETTINGS_TB"
	FOR EACH ROW EXECUTE FUNCTION set_updated_at();

CREATE FUNCTION check_comment_same_post() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	IF NEW.parent_id IS NOT NULL AND NOT EXISTS (
		SELECT 1 FROM "BBS_COMMENTS_TB" WHERE id = NEW.parent_id AND post_id = NEW.post_id
	) THEN
		RAISE EXCEPTION '부모 댓글이 같은 게시글에 없습니다.' USING ERRCODE = 'check_violation';
	END IF;
	RETURN NEW;
END;
$$;

CREATE TRIGGER trg_comments_same_post
	BEFORE INSERT OR UPDATE OF parent_id, post_id ON "BBS_COMMENTS_TB"
	FOR EACH ROW EXECUTE FUNCTION check_comment_same_post();

CREATE FUNCTION sync_post_comment_count() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	-- 보이는 댓글 수에 영향이 없는 변경(내용 수정, 탈퇴로 인한 작성자 비움 등)은 건너뜁니다.
	IF TG_OP = 'UPDATE' AND OLD.status = NEW.status AND OLD.post_id = NEW.post_id THEN
		RETURN NULL;
	END IF;
	IF TG_OP <> 'INSERT' AND OLD.status = 'visible' THEN
		UPDATE "BBS_POSTS_TB" SET comment_count = comment_count - 1 WHERE id = OLD.post_id;
	END IF;
	IF TG_OP <> 'DELETE' AND NEW.status = 'visible' THEN
		UPDATE "BBS_POSTS_TB" SET comment_count = comment_count + 1 WHERE id = NEW.post_id;
	END IF;
	RETURN NULL;
END;
$$;

CREATE TRIGGER trg_comments_count AFTER INSERT OR UPDATE OR DELETE ON "BBS_COMMENTS_TB"
	FOR EACH ROW EXECUTE FUNCTION sync_post_comment_count();

CREATE FUNCTION sync_post_vote_count() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	-- 회원 탈퇴로 user_id만 NULL이 되면 추천 수를 유지합니다.
	IF TG_OP = 'UPDATE' AND OLD.value = NEW.value AND OLD.post_id = NEW.post_id THEN
		RETURN NULL;
	END IF;
	IF TG_OP <> 'INSERT' THEN
		UPDATE "BBS_POSTS_TB"
		SET upvote_count = upvote_count - (OLD.value = 1)::integer,
			downvote_count = downvote_count - (OLD.value = -1)::integer
		WHERE id = OLD.post_id;
	END IF;
	IF TG_OP <> 'DELETE' THEN
		UPDATE "BBS_POSTS_TB"
		SET upvote_count = upvote_count + (NEW.value = 1)::integer,
			downvote_count = downvote_count + (NEW.value = -1)::integer
		WHERE id = NEW.post_id;
	END IF;
	RETURN NULL;
END;
$$;

CREATE TRIGGER trg_post_votes_count AFTER INSERT OR UPDATE OR DELETE ON "BBS_POST_VOTES_TB"
	FOR EACH ROW EXECUTE FUNCTION sync_post_vote_count();

CREATE FUNCTION sync_comment_vote_count() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
	IF TG_OP = 'INSERT' THEN
		UPDATE "BBS_COMMENTS_TB" SET upvote_count = upvote_count + 1 WHERE id = NEW.comment_id;
	ELSE
		UPDATE "BBS_COMMENTS_TB" SET upvote_count = upvote_count - 1 WHERE id = OLD.comment_id;
	END IF;
	RETURN NULL;
END;
$$;

CREATE TRIGGER trg_comment_votes_count AFTER INSERT OR DELETE ON "BBS_COMMENT_VOTES_TB"
	FOR EACH ROW EXECUTE FUNCTION sync_comment_vote_count();

COMMIT;
