# Backend 규칙

`AGENTS.md` 가 이 파일보다 우선합니다. `backend/` 를 수정할 때 적용합니다.
출처: 2026-11-26 회의록 (API 컨벤션, 코드 규칙), Notion 「DB 테이블 정의서 (최종본)」 2026-12-27
(DB 명명 규칙, 회원 도메인 값).

## 패키지 구조

기능 패키지는 `com.community` 아래에 둡니다. 프론트엔드의 기능 폴더와 이름을 맞춥니다.

| 패키지 | 내용 |
| --- | --- |
| `com.community.common` | 공통 설정, 응답 형식, 예외 처리 |
| `com.community.auth` | 로그인, 회원가입, 인증 |
| `com.community.user` | 회원 정보, 마이페이지, 즐겨찾기 |
| `com.community.community` | 게시판, 게시글, 댓글 |
| `com.community.admin` | 관리자 전용 API |

새 기능 패키지를 추가하기 전에 사용자에게 확인합니다.

## Java 네이밍

| 대상 | 규칙 | 예 |
| --- | --- | --- |
| 클래스, 인터페이스, enum | PascalCase | `PostService`, `UserRole` |
| 변수, 메서드 | camelCase | `findPostById` |
| 상수 | UPPER_SNAKE_CASE | `MAX_PAGE_SIZE` |
| 패키지 | 소문자 | `com.community.auth` |
| 클래스 파일명 | 클래스 이름과 같게 | `PostController.java` |

역할에 따라 접미사를 붙입니다: `Controller`, `Service`, `Repository`.

## API 규칙

- CRUD 는 HTTP 메서드로 표현합니다: `GET` 조회, `POST` 등록, `PUT` 수정, `DELETE` 삭제
- 경로에는 동사 대신 리소스 명사를 쓰고, 컬렉션은 복수형으로 씁니다. 예: `/posts`, `/posts/{postId}`
- 경로는 소문자만 쓰고, 단어 구분은 `-` 로 합니다 (`_` 사용 금지). 예: `/notice-posts`
- DB 테이블 이름이 아니라 업무 리소스 이름을 씁니다
- CRUD 로 표현되지 않는 별도 업무 동작만 동작 경로를 둡니다. 예: `POST /users/{userId}/suspend`

## DB 연결

로컬 실행과 테스트는 Neon `dev` 브랜치에만 연결하고, `production`에는 사용자 확인 없이 접속하거나 변경하지 않습니다.
연결 방법은 `docs/database.md`를 따릅니다.

## DB 명명 규칙 (테이블 정의서)

| 대상 | 규칙 | 예 |
| --- | --- | --- |
| 테이블 | `<업무 영역 코드>_<테이블명>_TB`, 대문자와 `_` | `MEM_USERS_TB`, `BBS_POSTS_TB` |
| 컬럼 | 소문자 snake_case | `user_id`, `created_at` |

업무 영역 코드는 다음 세 가지입니다.

- `MEM`: 회원·계정 (계정, 인증, 개인 설정, 팔로우, 관심 게시판, 알림)
- `BBS`: 게시판·콘텐츠 (게시판, 게시글, 댓글, 추천, 북마크)
- `OPS`: 서비스 운영 (신고, 제재, 관리자 메모, 공지, 운영 설정)

PostgreSQL 은 따옴표 없는 이름을 소문자로 바꾸므로, 대문자 테이블명은 SQL 과 엔티티 매핑에서
큰따옴표로 감쌉니다. 예: `SELECT id FROM "MEM_USERS_TB";`

Java 쪽 이름은 테이블명을 따르지 않고 위의 Java 네이밍 규칙을 따릅니다. 예: `MEM_USERS_TB` → `User`.

## 회원 도메인 값 (테이블 정의서 최종본, 2026-12-27)

- 권한: `member`, `admin` 두 가지만 씁니다
- 상태: `active`, `suspended`(정지), `dormant`(휴면)를 씁니다. `dormant` 유지 여부는 아직 미결정이므로
  휴면 기능을 구현하기 전에 사용자에게 확인합니다
- 정지: `status`를 `suspended`로 바꾸고 종료 시각을 `suspended_until`에 저장합니다. 정지는 종료일 24시에
  끝나며, 매일 0시 배치가 기간이 지난 회원을 `active`로 되돌립니다
- 탈퇴: 상태 값으로 두지 않고 회원 행을 실제로 삭제합니다. 같은 트랜잭션에서 임시저장 글(`draft`)과
  비공개 글(`is_public = false`)을 먼저 삭제한 뒤 회원 행을 삭제합니다

2026-12-06 회의록의 `withdrawn` 상태와 "정지 기간으로만 판단"은 정의서 최종본에서 바뀌었으므로 쓰지 않습니다.

프론트엔드에서 같은 값을 다룰 때도 이 값을 그대로 쓰고, `enum` 대신 `as const` 객체로 정의합니다.

## 게시판·신고 도메인 값 (테이블 정의서 최종본, 2026-12-27)

- 태그: 모든 게시판에서 필수이며 글당 1~5개입니다. 최소 1개인지는 글 등록 API에서 검사합니다
- 답변 채택: 질문게시판에서만 씁니다. 질문게시판만 `use_answer_accept`를 `true`로 둡니다
- 신고 처리 건 상태: `pending`(대기), `resolved`(처리 완료), `rejected`(반려) 세 가지만 씁니다

## 미결정 항목

테이블 정의서의 나머지 항목(연결 테이블의 uuid 사용 여부, 게시판 status, 신고 action 허용값, 익명 표시,
댓글 단계 등)은 아직 논의 중입니다. 확정 전에는 임의로 정하지 않고 사용자에게 확인합니다.
