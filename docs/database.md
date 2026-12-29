# 데이터베이스 (Neon)

PostgreSQL은 Neon을 사용합니다. 이 문서는 로컬 백엔드 연결 방법과 Neon 사용 시 주의할 점을 정리합니다.

- 테이블 구조: Notion 「테이블 정의서」
- DB 명명 규칙: [`.claude/rules/backend.md`](../.claude/rules/backend.md)

## 브랜치

| 브랜치       | 용도                                                       |
| ------------ | ---------------------------------------------------------- |
| `production` | 운영용. 로컬에서 연결하지 않습니다                         |
| `dev`        | 개발용. 로컬 실행과 테스트에 사용합니다. 만료일이 없습니다 |

## 로컬 백엔드 연결

1. `backend/.env.example`을 `backend/.env`로 복사합니다.
2. Neon 콘솔에서 `dev` 브랜치의 연결 정보를 확인해 값을 채웁니다.
3. `backend/`에서 `./gradlew test`를 실행해 연결을 확인합니다.

`backend/.env`는 Git에서 제외됩니다. 비밀번호를 커밋, 이슈, PR, 이 문서에 적지 않습니다.
같은 이름의 환경 변수가 있으면 `.env`보다 우선합니다.
`.env`가 없으면 `application.yml`의 기본값인 `localhost:5432/community`로 연결합니다.

### 연결 주소

- Neon이 주는 `postgresql://사용자:비밀번호@호스트/DB` 주소는 그대로 쓸 수 없습니다.
  `jdbc:postgresql://호스트/DB` 형식으로 바꾸고, 사용자와 비밀번호는 별도 변수에 넣습니다.
- 호스트에 `-pooler`가 없는 직접 연결 주소를 사용합니다. Spring이 자체 커넥션 풀(HikariCP)을 쓰고,
  스키마 변경 SQL은 직접 연결에서 실행해야 하기 때문입니다.

## 스키마와 테스트 데이터

| 파일                      | 내용                                                          |
| ------------------------- | ------------------------------------------------------------- |
| `backend/db/schema.sql`   | 테이블, 인덱스, 트리거. 테이블 정의서 최종본(2026-12-27) 기준 |
| `backend/db/seed-dev.sql` | 개발용 테스트 데이터. `production`에는 실행하지 않습니다      |

`dev`에는 두 파일이 이미 적용되어 있으므로 다시 실행하지 않습니다.

새 빈 DB에는 `schema.sql`, `seed-dev.sql` 순서로 한 번씩 실행합니다. Neon 콘솔의 SQL Editor에서
대상 브랜치를 확인한 뒤 파일 내용을 붙여 넣거나, `psql`이 있으면 `backend/`에서 다음 명령을 사용합니다.

```bash
psql "<직접 연결 주소>" -v ON_ERROR_STOP=1 -f db/schema.sql
psql "<직접 연결 주소>" -v ON_ERROR_STOP=1 -f db/seed-dev.sql
```

두 파일은 각각 한 트랜잭션으로 실행되어, 오류가 나면 그 파일의 변경이 모두 취소됩니다.

테스트 계정은 `admin@example.com`, `user1@example.com`~`user4@example.com`,
`suspended@example.com`(정지 회원)이고 비밀번호는 모두 `test1234!`입니다.

### 테이블을 변경할 때

백엔드는 `ddl-auto: validate`로 실행됩니다. 엔티티와 테이블을 비교만 하고 테이블을 바꾸지 않으며,
엔티티에 해당하는 테이블이나 컬럼이 없거나 타입이 다르면 실행이 실패합니다. 엔티티만 고치지 말고 DB도 함께 변경합니다.

1. 테이블 정의서를 먼저 수정합니다.
2. `ALTER TABLE` 등으로 `dev`에 적용하고, `schema.sql`도 같은 내용으로 고칩니다.
3. `backend/`에서 `./gradlew test`로 확인합니다.

마이그레이션 도구는 아직 정하지 않았습니다. 정해지면 이 절차를 바꿉니다.

## 주의할 점

- `dev`는 팀원이 함께 씁니다. 테이블이나 데이터를 바꾸면 다른 팀원에게도 영향이 갑니다.
- 브랜치를 지정하지 않은 `neon` 명령은 `.neon`에 적힌 브랜치에 적용됩니다.
  실행 전에 `neon branches list`의 `[current]` 표시를 확인합니다.
- `.neon`과 루트 `.env.local`은 백엔드 연결에 영향을 주지 않습니다.

## 브랜치 만료

`neon checkout <이름> --create`로 새로 만든 브랜치는 `neon.ts`의 `ttl: "7d"` 설정에 따라
7일 뒤 삭제됩니다. 임시 브랜치가 쌓이지 않게 하려는 설정입니다.

```bash
# 이미 만든 브랜치의 만료 해제 (--expires-at 을 생략하면 해제됩니다)
neon branches set-expiration <이름>

# 처음부터 만료 없이 생성
neon branches create --name <이름> --parent production --no-secrets
```
