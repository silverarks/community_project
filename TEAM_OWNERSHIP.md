# Team Ownership

이 문서는 Community 프로젝트의 담당 영역을 정의한다.

Team Lead는 임의로 담당자를 재분배하지 않는다.

각 Worker는 본인의 담당 영역을 우선적으로 작업하며,
다른 담당자의 영역 변경이 필요한 경우 Team Lead를 통해 조율한다.

---

## 이은석

### Components

- common
- community
- user

### Screens

- user
- community

### Backend API

- `com.community.common`
- `com.community.user`
- `com.community.community`

### Main responsibility

- 커뮤니티 화면 및 유저 화면
- 공통 ui 컴포넌트
- figma 화면 설계
- git 관리 및 세팅 설정

---

## 김민식

### Components

- auth
- admin

### Screens

- auth
- admin

### Backend API

- `com.community.auth`
- `com.community.admin`

### Main responsibility

- 로그인 화면 및 관리자 화면
- admin 컴포넌트 및 auth 컴포넌트
- 데이터 관리 및 db

---

## Backend 담당 기준

각 담당자는 프론트엔드 영역과 같은 이름의 백엔드 API 영역을 함께 맡는다.
`backend/` 의 기능 패키지는 같은 이름의 프론트엔드 영역 담당자가 담당한다.

`com.community.common` (공통 설정, 응답 형식, 예외 처리) 은 프론트엔드 common 과 같이
이은석이 담당한다.

---

# Ownership Rules

## 1. 기존 담당 우선

Team Lead는 작업 내용을 확인한 뒤 새로운 담당자를 지정하지 않는다.

기존 담당 범위에 따라 적절한 Worker를 호출한다.

---

## 2. 담당 영역 중복

Admin처럼 여러 담당자가 참여하는 영역은
작업 시작 시 Team Lead가 실제 변경 파일을 기준으로 ownership을 확정한다.

동일 파일을 두 Worker가 동시에 수정하지 않는다.

---

## 3. Common

Common의 기본 담당자는 이은석이다.

다른 Worker가 공통 기능이 필요하다고 판단해도
독립적으로 Common 컴포넌트를 새로 만들지 않는다.

다음 절차를 따른다.

1. 기존 Common 검색
2. 재사용 가능 여부 확인
3. Team Lead에게 shared change 요청
4. 필요 시 Common 담당자에게 변경 할당

---

## 4. Cross-owner dependency

다른 담당자의 변경이 필요한 경우:

1. 직접 수정하지 않는다.
2. Team Lead에게 dependency를 보고한다.
3. Team Lead가 해당 담당자에게 작업을 요청한다.
4. dependency 해결 후 기존 작업을 계속한다.

---

## 5. File ownership

병렬 작업 전 Team Lead는 각 Worker가 수정할 파일 범위를 정한다.

동일 파일에 둘 이상의 active owner를 허용하지 않는다.
