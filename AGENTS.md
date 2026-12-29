# AGENTS.md

이 파일은 AI 코딩 도구(Claude Code, Kiro 등)가 이 저장소에서 작업할 때 따라야 할 규칙입니다. 사람이 읽어도 됩니다. 팀 합의의 원본은 Notion의 Git Convention 문서이며, 이 파일에는 코드 작업에 직접 영향을 주는 규칙만 정리합니다.

## 프로젝트 소개

이 프로젝트는 사용자가 정보를 서로 공유하고, 관리자가 관리자 화면에서 사용자를 관리하는 커뮤니티 홈페이지입니다.

주요 화면은 다음과 같습니다.

- 로그인 화면
- 개인정보 화면
- 자유게시판
- 관리자 화면

## 작업 방식

- 코드를 수정하기 전에 관련 파일을 먼저 읽습니다. 읽지 않은 파일은 수정하지 않습니다.
- 여러 파일을 변경해야 한다면, 변경 대상과 내용을 먼저 제안하고 사용자의 확인을 받은 뒤 구현합니다.
- 작업 중 처음 요청과 다른 범위를 수정해야 한다면 멈추고 다시 확인합니다. 임의로 범위를 넓히지 않습니다.
- 질문, 설명, 디버깅 논의에는 위 절차를 적용하지 않고 바로 답합니다.
- 작업 완료를 알리기 전에 `bun run check`를 실행하고 통과 여부를 확인합니다.

## 팀 작업 승인 방식

담당 영역은 `TEAM_OWNERSHIP.md`를 기준으로 합니다. 팀 워크플로우 실행 방법은 `.claude/`에 있습니다.

- 일반 단독 작업에서는 여러 파일을 수정하기 전에 변경 계획을 사용자에게 제안합니다.
- 팀 작업에서는 사용자가 승인한 작업 범위 안에서 Team Lead가 내부 작업을 조율할 수 있습니다.
- Worker는 담당 범위와 Team Lead가 허용한 파일 범위 안에서 별도 사용자 승인을 요청하지 않아도 됩니다.
- Worker는 담당 범위를 임의로 확장하지 않습니다.
- 다른 담당자의 영역을 수정해야 한다면 직접 수정하지 않고 Team Lead에게 필요한 의존성을 알립니다.
- Team Lead도 사용자가 처음 요청한 범위를 벗어나는 작업은 승인 없이 진행하지 않습니다.

## 금지 사항

- 외부 URL을 코드에 넣지 않습니다. CDN, 웹 폰트, 이미지 호스팅을 포함합니다.
- `npm`, `yarn`, `pnpm` 명령을 사용하지 않습니다. 패키지 매니저는 Bun만 사용합니다.
- `frontend/src/`에 Bun 전용 API(`Bun.file`, `bun:sqlite` 등)를 사용하지 않습니다. Bun은 패키지 관리와 개발 명령에만 사용합니다.
- `package.json`의 `"type": "module"`을 삭제하지 않습니다.
- 색상을 직접 지정하지 않습니다. `frontend/src/styles/globals.css`에 정의된 색상 토큰만 사용합니다. (디자인 토큰 확정 후 생성 예정)
- `enum`과 `namespace`를 사용하지 않습니다. `erasableSyntaxOnly` 설정에 맞춰 `as const` 객체를 사용합니다.

## 코드 규칙

- 들여쓰기는 탭을 사용하고, 한 줄은 최대 100자로 작성합니다. `bun run check`로 확인합니다.
- 문자열에는 큰따옴표를 사용하고, 문장 끝에는 세미콜론을 붙입니다. 여러 줄의 객체나 배열에는 후행 쉼표를 사용합니다.
- UI 치수는 1920×1080 화면을 기준으로 px 단위로 작성합니다. 화면 크기와 비율에 따른 전체 스케일 조정은 최상위 스케일 로직이 담당합니다.
- Zustand 상태는 항상 셀렉터와 함께 읽습니다. 예: `useAuthStore((s) => s.isLoggedIn)`.
- Zod에서는 `.parse` 대신 `.safeParse`를 사용합니다. 예외가 발생해 화면이 중단되는 일을 방지합니다.
- `frontend/src/` 내부 import에는 `@/` 별칭을 사용합니다. 같은 폴더의 파일도 상대 경로(`./`) 대신 `@/`를 사용합니다. `@/`는 `frontend/src/`를 가리킵니다.
- 컴포넌트의 비활성 prop 이름은 HTML과 동일하게 `disabled`를 사용합니다. 한 컴포넌트 안의 여러 버튼을 각각 제어해야 할 때만 `isSaveDisabled`처럼 대상을 이름에 포함합니다.

## 폴더 구조와 경계

```text
frontend/
  src/
    pages/        화면 단위 (auth, user, community, admin)
    components/   재사용 UI (common, auth, user, community, admin)
    features/     기능별 API와 로직 (auth, user, community, admin)
    layout/
    store/
    hooks/
    types/
    styles/
    utils/
    assets/

backend/                          Spring Boot (Gradle Kotlin DSL)
  build.gradle.kts
  settings.gradle.kts
  src/
    main/
      java/com/community/         기능별 API 패키지 (common, auth, user, community, admin)
      resources/                  application.yml, static/, templates/
    test/java/com/community/      백엔드 테스트
```

백엔드 세부 규칙은 `.claude/rules/backend.md`를 따릅니다.

## 명령어

| 명령                | 설명                                |
| ------------------- | ----------------------------------- |
| `bun run dev`       | 개발 서버 실행                      |
| `bun run build`     | 배포용 파일 생성 (`dist/`)          |
| `bun run check`     | Biome 검사 (PR 필수 통과)           |
| `bun run check:fix` | Biome 자동 수정                     |
| `bun run typecheck` | 타입 검사                           |
| `bun test`          | 테스트 실행                         |
| `./gradlew test`    | 백엔드 테스트 (`backend/`에서 실행) |

## 브랜치와 PR

- 브랜치는 `develop`에서 생성하고 `develop`으로 병합합니다.
- 브랜치 이름은 `#{이슈번호}-{종류}-{작업설명}` 형식을 사용합니다. 예: `#11-feat-community-home`
- 커밋 메시지 형식은 자유입니다. `.gitmessage` 형식은 권장 사항입니다.
- PR 제목은 `#{이슈번호}{종류}:{작업설명}` 형식을 사용합니다. 예: `#11feat:커뮤니티 홈 화면 구현`
- PR 제목의 종류는 `feat`, `refactor`, `style`, `docs`, `chore` 중 하나를 사용합니다.
- PR은 `bun run check`를 통과해야 병합할 수 있습니다.
