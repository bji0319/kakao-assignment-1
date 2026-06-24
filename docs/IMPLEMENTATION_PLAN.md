# kakaotech-3 구현 계획

## 목적

이 문서는 `kakaotech-3` 구현의 기준이 되는 plan이다.

구현자는 코드를 작성하기 전에 `AGENTS.md`, `docs/FEATURE.md`, 이 문서를 먼저 읽고, 과제에서 제시한 0~6단계 순서대로만 진행한다.

## 문서 역할

| 문서 | 역할 |
| --- | --- |
| `AGENTS.md` | AI 작업 원칙, 기술 스택, 코드 작성 기준 |
| `docs/FEATURE.md` | 기능 정의, Todo 데이터 구조, API 스펙, 프론트엔드/백엔드 역할 분리 |
| `docs/IMPLEMENTATION_PLAN.md` | 과제 순서에 맞춘 단계별 체크리스트 |

## 0. 전체 구조 잡기

### 목표

프론트엔드와 백엔드를 분리한 풀스택 Todo 앱 구조를 문서로 먼저 정리한다.

### 기준 문서

- `AGENTS.md`
- `docs/FEATURE.md`
- `docs/IMPLEMENTATION_PLAN.md`

### 결정 사항

- 작업 위치는 `kakaotech-3/` 안으로 제한한다.
- 기존 `kakaotech-1`, `kakaotech-2`는 수정하지 않는다.
- 2차 과제의 Todo 기능은 유지하되, 저장 책임은 localStorage에서 FastAPI와 SQLite로 이동한다.
- Todo 데이터 구조와 API 스펙은 `docs/FEATURE.md`를 기준으로 한다.

### 현재 상태

0단계 문서 정리는 완료된 상태다.

## 1. 프론트엔드 프로젝트 세팅하기

### 목표

`frontend/` 디렉토리에 Next.js App Router 기반 프론트엔드 프로젝트를 생성한다.

### 작업 범위

- `kakaotech-3/frontend` 생성
- Next.js 프로젝트 생성
- TypeScript, Tailwind CSS, App Router 설정
- 기본 개발 서버 실행 확인

### 생성 기준

```text
npx create-next-app@latest frontend
```

생성 옵션은 과제 예시 구조에 맞춘다.

| 항목 | 선택 |
| --- | --- |
| TypeScript | Yes |
| ESLint | Yes |
| Tailwind CSS | Yes |
| `src/` directory | No |
| App Router | Yes |
| import alias | 기본값 |

### 확인 포인트

- `frontend/`가 `kakaotech-3/` 안에 생성되었는가?
- `frontend/app/layout.tsx`, `frontend/app/page.tsx`, `frontend/app/globals.css`가 생성되었는가?
- `frontend/package.json`이 생성되었는가?
- `npm run dev` 실행 후 `http://localhost:3000`에서 기본 화면을 볼 수 있는가?

## 2. 백엔드 프로젝트 세팅하기

### 목표

`backend/` 디렉토리에 FastAPI 프로젝트를 만들고, `http://localhost:8000`에서 기본 JSON 응답을 확인한다.

### 작업 범위

- `kakaotech-3/backend` 생성
- 가상환경 생성
- `requirements.txt` 작성
- 패키지 설치
- 기본 `main.py` 작성
- FastAPI 개발 서버 실행 확인

### 생성 기준

```text
mkdir backend
cd backend
python -m venv .venv
```

가상환경 활성화 명령은 운영체제에 맞게 사용한다.

```text
Mac/Linux: source .venv/bin/activate
Windows:   .venv\Scripts\activate
```

`requirements.txt` 내용은 과제 안내를 따른다.

```text
fastapi>=0.111.0
uvicorn[standard]>=0.29.0
sqlalchemy>=2.0.0
pydantic>=2.0.0
```

초기 `main.py`는 서버 실행 확인만 담당한다.

```py
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def root():
    return {"message": "Hello World"}
```

### 확인 포인트

- `backend/requirements.txt`가 생성되었는가?
- `backend/main.py`가 생성되었는가?
- `uvicorn main:app --reload`로 서버가 실행되는가?
- `http://localhost:8000`에서 `{"message": "Hello World"}` 응답이 보이는가?

## 3. FastAPI로 Todo CRUD API 구현하기

### 목표

`backend/main.py`에 Todo 데이터 모델, DB 설정, Pydantic 스키마, CRUD 엔드포인트를 구현한다.

### 작업 범위

- SQLite 연결
- SQLAlchemy Todo 모델
- Pydantic 요청/응답 스키마
- Todo CRUD 엔드포인트
- CORS 설정
- `todos.db` 생성 확인

`AGENTS.md`의 코드 작성 기준에 따라 DB URL과 CORS origin은 코드에서 환경변수를 먼저 읽도록 작성한다.
다만 `.env.local` 파일 생성과 하드코딩 설정값의 최종 정리는 6단계에서 진행한다.

이번 과제의 백엔드는 학습 목적상 `backend/main.py`에 앱, DB 연결, 모델, 스키마, 의존성, 엔드포인트를 모아 작성한다.

단일 파일로 작성하더라도 다음 구역을 구분해 읽기 쉽게 정리한다.

- DB 설정
- SQLAlchemy 모델
- Pydantic 스키마
- FastAPI 앱과 CORS 설정
- DB 세션 의존성
- CRUD 엔드포인트

기능이 커져 파일 분리가 필요해지면 구현 전에 plan을 먼저 수정한다.

### API 기준

API 상세 스펙은 `docs/FEATURE.md`의 API 목록과 요청/응답 예시를 따른다.

과제 안내의 기본 API는 다음 네 가지다.

```text
GET    /todos
POST   /todos
PUT    /todos/{id}
DELETE /todos/{id}
```

### 확인 포인트

- `http://localhost:8000/docs`에서 Todo 엔드포인트가 보이는가?
- `backend/todos.db` 파일이 생성되었는가?
- Todo 생성 후 목록 조회 응답에 생성한 데이터가 포함되는가?
- Todo 수정과 삭제가 의도한 대로 동작하는가?

## 4. Next.js에서 Todo 페이지 구현하기

### 목표

`frontend/app/todos` 아래에 Todo 목록, 생성, 수정 페이지를 만든다.

### 작업 범위

- `app/todos/page.tsx`
- `app/todos/new/page.tsx`
- `app/todos/[todoId]/page.tsx`
- `app/todos/error.tsx`
- `app/todos/loading.tsx`
- 필요한 Client Component 분리

### 기준

라우팅과 프론트엔드 역할 기준은 `docs/FEATURE.md`를 따른다.

기본 컴포넌트는 Server Component로 두고, 클릭이나 입력처럼 사용자 인터랙션이 필요한 부분만 Client Component로 분리한다.

### 확인 포인트

- `http://localhost:3000/todos`에서 목록 페이지가 보이는가?
- `http://localhost:3000/todos/new`에서 생성 페이지가 보이는가?
- 수정 페이지 경로가 준비되었는가?
- `"use client"`가 필요한 컴포넌트에만 선언되어 있는가?
- `loading.tsx`와 `error.tsx`가 Todo 라우트 안에 작성되어 있는가?

## 5. API Route 작성하고 프론트-백엔드 연동하기

### 목표

Next.js와 FastAPI를 연결해서 Todo 목록 조회, 생성, 수정, 삭제 흐름이 실제 DB와 연동되도록 만든다.

### 작업 범위

- `frontend/app/api/todos/route.ts`
- `frontend/app/api/todos/[todoId]/route.ts`
- `frontend/app/actions.ts`
- Todo 페이지에서 Server Action 호출
- FastAPI API와 데이터 연동
- 생성, 수정, 삭제 후 화면 갱신

### 기준

`route.ts`와 `actions.ts` 역할 구분은 `docs/FEATURE.md`를 따른다.

기본 흐름은 다음과 같다.

```text
브라우저
  -> Next.js 페이지 또는 Server Action
  -> Next.js API Route
  -> FastAPI
  -> SQLite
```

### 확인 포인트

- Todo를 생성했을 때 FastAPI DB에 실제로 저장되는가?
- 목록 페이지에서 생성한 Todo가 표시되는가?
- 수정 후 목록에 변경된 내용이 반영되는가?
- 삭제 후 목록에서 제거되는가?

## 6. 환경변수 설정하기

### 목표

환경에 따라 달라지는 URL과 DB 설정을 `.env.local`로 분리하고, 코드에 하드코딩된 설정값을 제거한다.

### 작업 범위

- `frontend/.env.local`
- `backend/.env.local`
- `.gitignore` 확인
- 하드코딩 URL 제거

### 환경변수 기준

```text
frontend/.env.local
  NEXT_PUBLIC_API_URL=http://localhost:3000/api
  BACKEND_URL=http://localhost:8000

backend/.env.local
  DATABASE_URL=sqlite:///./todos.db
  CORS_ORIGINS=http://localhost:3000
```

### 확인 포인트

- `.env.local`이 `.gitignore`에 포함되어 있는가?
- `NEXT_PUBLIC_` 접두사가 있는 변수와 없는 변수의 차이를 설명할 수 있는가?
- 코드에 `http://localhost:8000` 같은 백엔드 URL이 직접 남아 있지 않은가?
- 환경변수로 교체한 뒤에도 기능이 동일하게 동작하는가?

## 최종 검증 기준

- 프론트엔드 개발 서버가 정상 실행된다.
- 백엔드 개발 서버가 정상 실행된다.
- FastAPI `/docs`에서 CRUD API를 확인할 수 있다.
- Todo 생성, 조회, 수정, 삭제가 실제 DB에 반영된다.
- Next.js 화면에서 Todo 기능을 사용할 수 있다.
- 문서와 실제 구현 구조가 서로 어긋나지 않는다.
