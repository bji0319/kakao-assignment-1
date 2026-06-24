# kakaotech-3 기능 정리

## 목적

이 문서는 `kakaotech-2`의 React/Vite Todo 앱 기능을 `kakaotech-3`에서 Next.js 프론트엔드와 FastAPI 백엔드로 나누기 위한 기준을 정리한다.

2차 과제에서는 브라우저의 React state와 localStorage가 대부분의 역할을 맡았다. 3차 과제에서는 화면과 사용자 입력은 Next.js가 담당하고, Todo 데이터 저장과 변경은 FastAPI와 SQLite가 담당한다.

## 2차 과제에서 가져올 기능

다음 기능은 3차 과제에서도 유지한다.

- Todo 생성
- Todo 목록 조회
- Todo 텍스트 수정
- Todo 완료/취소
- Todo 삭제
- 상태별 필터링: 전체, 진행 중, 완료
- 날짜별 Todo 보기
- 빈 입력값에 대한 안내
- 완료된 Todo의 시각적 구분

## 기능 완료 기준

사용자 관점에서 다음 흐름이 가능하면 기본 기능이 완료된 것으로 본다.

- 사용자는 날짜를 선택하고 해당 날짜의 Todo 목록을 볼 수 있다.
- 사용자는 선택한 날짜에 새 Todo를 추가할 수 있다.
- 사용자는 Todo 내용을 수정할 수 있다.
- 사용자는 Todo를 완료 또는 진행 중 상태로 바꿀 수 있다.
- 사용자는 Todo를 삭제할 수 있다.
- 사용자는 전체, 진행 중, 완료 필터로 목록을 나누어 볼 수 있다.
- 사용자는 새로고침 후에도 서버에 저장된 Todo를 다시 볼 수 있다.
- 사용자는 빈 Todo를 추가하거나 수정하려 할 때 안내를 받을 수 있다.

## 3차 과제에서 달라지는 점

### localStorage에서 서버 API로 이동

2차 과제에서는 `src/utils/storage.js`가 localStorage에 Todo 배열을 저장했다.

3차 과제에서는 localStorage를 사용하지 않고, FastAPI API가 SQLite에 Todo를 저장한다.

```text
2차 과제
React state -> localStorage

3차 과제
Next.js 화면 -> Next.js API Route -> FastAPI -> SQLite
```

이 변화 때문에 Todo의 `id`도 `Date.now()`로 직접 만들지 않고, 백엔드 데이터베이스가 생성한 값을 사용한다.

### React state에서 서버 데이터로 이동

2차 과제의 `App.jsx`는 전체 Todo 배열을 state로 가지고 있었다.

3차 과제에서는 Todo 목록을 서버에서 가져온다. 따라서 여러 컴포넌트가 공유하던 `todos` state는 프론트엔드의 영구 저장소가 아니라, 서버 응답을 화면에 표시하기 위한 데이터가 된다.

브라우저 안에서 계속 관리할 수 있는 값은 다음과 같다.

- 현재 선택한 상태 필터
- 현재 선택한 날짜
- 달력에서 보고 있는 월
- 입력 중인 Todo 텍스트
- 수정 중인 Todo 텍스트
- 사용자 안내 메시지

서버가 관리하는 값은 다음과 같다.

- Todo 목록
- Todo 생성 결과
- Todo 수정 결과
- Todo 완료 여부
- Todo 삭제 결과

## Todo 데이터 구조

문서와 코드에서 사용할 Todo의 canonical 스키마는 프론트엔드 기준 camelCase로 통일한다.

```ts
type Todo = {
  id: number
  text: string
  isCompleted: boolean
  date: string
  createdAt: string
  updatedAt: string
}
```

백엔드 내부에서는 Python과 데이터베이스 관례에 맞게 snake_case를 사용한다.

```py
id
text
is_completed
date
created_at
updated_at
```

FastAPI 응답은 Next.js에서 바로 사용하기 쉽도록 camelCase로 변환해서 내려주는 것을 기본 방향으로 한다. 따라서 문서, 프론트엔드 타입, API 응답 예시는 `text`, `isCompleted`, `createdAt`, `updatedAt`을 기준으로 작성한다.

## 프론트엔드가 담당할 기능

Next.js 프론트엔드는 화면, 라우팅, 사용자 입력, 요청 중계를 담당한다.

### 화면 라우팅

```text
app/page.tsx                 루트 페이지
app/todos/page.tsx           Todo 목록 페이지
app/todos/new/page.tsx       Todo 생성 페이지
app/todos/[todoId]/page.tsx  Todo 수정 페이지
```

### 화면 상태

다음 값은 프론트엔드 화면에서 관리한다.

- 선택 날짜
- 상태 필터
- 입력 폼의 현재 값
- 수정 폼의 현재 값
- 안내 메시지

### Server Actions

`app/actions.ts`는 Todo 생성, 수정, 삭제 요청을 처리한다.

Server Action은 페이지나 컴포넌트에서 직접 호출하는 서버 함수다. 목록 조회처럼 서버에서 처리할 수 있는 작업은 `actions.ts`에서 FastAPI를 직접 호출할 수 있다.

### API Route

`app/api/todos/route.ts`와 `app/api/todos/[todoId]/route.ts`는 FastAPI 백엔드를 호출하는 중계 역할을 한다.

클라이언트에서 목록 조회와 생성 요청을 보낼 때는 `app/api/todos/route.ts`를 거친다.
개별 Todo 수정과 삭제 요청은 `app/api/todos/[todoId]/route.ts`를 거쳐 FastAPI로 전달한다.

`route.ts`와 `actions.ts`는 둘 다 서버에서 실행되지만 역할이 다르다.

| 구분 | `route.ts` | `actions.ts` |
| --- | --- | --- |
| 역할 | HTTP 요청을 받아 FastAPI로 전달하는 프록시 | 페이지/컴포넌트에서 직접 호출하는 서버 함수 |
| 호출 방식 | `fetch("/api/todos")`, `fetch("/api/todos/1")` | `import { createTodo } from "@/app/actions"` |
| 사용 위치 | 외부 HTTP 요청 처리 | Server/Client Component에서 직접 호출 |

## 백엔드가 담당할 기능

FastAPI 백엔드는 Todo 데이터의 생성, 조회, 수정, 삭제와 SQLite 저장을 담당한다.

이번 과제 기준에 따라 다음 내용을 `backend/main.py`에 모아 작성한다.

- FastAPI 앱 생성
- SQLite 연결
- SQLAlchemy 모델
- Pydantic 요청/응답 스키마
- Todo CRUD 라우트

## API 목록

```text
GET    /todos          Todo 목록 조회
POST   /todos          Todo 생성
PUT    /todos/{id}     Todo 수정 또는 완료 상태 변경
DELETE /todos/{id}     Todo 삭제
```

목록 조회는 날짜와 상태 필터를 쿼리스트링으로 받을 수 있게 한다.

```text
GET /todos?date=2026-06-24&status=active
```

필터 조건은 다음 기준으로 해석한다.

- `status=all`: 전체
- `status=active`: 완료되지 않은 Todo
- `status=completed`: 완료된 Todo

쿼리 파라미터 기본 규칙은 다음과 같다.

| 파라미터 | 형식 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `date` | `YYYY-MM-DD` | 없음 | 값이 있으면 해당 날짜의 Todo만 조회한다. |
| `status` | `all` \| `active` \| `completed` | `all` | 완료 상태 필터를 지정한다. |

## API 요청과 응답 예시

### Todo 목록 조회

```http
GET /todos?date=2026-06-24&status=active
```

성공 응답은 `200 OK`를 사용한다.

```json
[
  {
    "id": 1,
    "text": "과제 구조 정리하기",
    "isCompleted": false,
    "date": "2026-06-24",
    "createdAt": "2026-06-24T09:00:00",
    "updatedAt": "2026-06-24T09:00:00"
  }
]
```

### Todo 생성

```http
POST /todos
```

요청 본문은 다음과 같다.

```json
{
  "text": "FastAPI CRUD API 만들기",
  "date": "2026-06-24"
}
```

성공 응답은 `201 Created`를 사용한다.

```json
{
  "id": 2,
  "text": "FastAPI CRUD API 만들기",
  "isCompleted": false,
  "date": "2026-06-24",
  "createdAt": "2026-06-24T09:10:00",
  "updatedAt": "2026-06-24T09:10:00"
}
```

### Todo 수정 또는 완료 상태 변경

```http
PUT /todos/2
```

요청 본문은 수정 후 Todo 값을 보낸다.

```json
{
  "text": "FastAPI CRUD API 구현하기",
  "isCompleted": true,
  "date": "2026-06-24"
}
```

성공 응답은 `200 OK`를 사용한다.

```json
{
  "id": 2,
  "text": "FastAPI CRUD API 구현하기",
  "isCompleted": true,
  "date": "2026-06-24",
  "createdAt": "2026-06-24T09:10:00",
  "updatedAt": "2026-06-24T09:20:00"
}
```

### Todo 삭제

```http
DELETE /todos/2
```

성공 응답은 `204 No Content`를 사용한다.

### 에러 응답

에러 응답은 FastAPI 기본 형식인 `detail`을 기준으로 한다.

```json
{
  "detail": "Todo를 찾을 수 없습니다."
}
```

기본 상태 코드는 다음과 같이 사용한다.

| 상황 | 상태 코드 |
| --- | --- |
| 잘못된 요청값 | `400 Bad Request` |
| 존재하지 않는 Todo | `404 Not Found` |
| 요청 본문 검증 실패 | `422 Unprocessable Entity` |
| 서버 오류 | `500 Internal Server Error` |

## 기능 분리 기준

| 기능 | Next.js | FastAPI |
| --- | --- | --- |
| 페이지 라우팅 | 담당 | 해당 없음 |
| Todo 입력 폼 | 담당 | 해당 없음 |
| Todo 목록 렌더링 | 담당 | 해당 없음 |
| 날짜 선택 UI | 담당 | 해당 없음 |
| 상태 필터 UI | 담당 | 해당 없음 |
| Todo 데이터 저장 | 요청만 보냄 | 담당 |
| Todo 생성 | 요청만 보냄 | 담당 |
| Todo 수정 | 요청만 보냄 | 담당 |
| Todo 완료/취소 | 요청만 보냄 | 담당 |
| Todo 삭제 | 요청만 보냄 | 담당 |
| 데이터 검증 | 기본 검증 | 최종 검증 |

## 현재 결정

- 2차 과제의 사용자 기능은 유지한다.
- localStorage는 더 이상 사용하지 않는다.
- Todo 데이터는 FastAPI와 SQLite가 관리한다.
- Next.js는 App Router 기반으로 페이지를 나누고, API Route로 FastAPI 요청을 중계한다.
- 구현은 과제에서 제시한 0~6단계 순서를 따른다.
