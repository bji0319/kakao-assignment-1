## React Todo 마이그레이션 Plan

### 1. Summary

`kakaotech-1`의 Vanilla JS Todo 앱을 `kakaotech-2`에서 React Function Component 구조로 마이그레이션한다.

기능 요구사항은 `FEATURE.md`를 기준으로 하고, 이 문서는 구현 순서와 Definition of Done을 관리한다.

큰 구현 순서는 다음과 같다.

```txt
정적 JSX 마이그레이션
→ CRUD
→ 상태별 필터링
→ Todo 일간 뷰
→ localStorage 연동
→ 리팩토링
```

계획은 고정된 문서가 아니라 구현 중 알게 된 내용을 반영해 `replan`한다.

### 2. 기존 기능

- Todo 추가
- Todo 수정
- Todo 삭제
- Todo 완료 상태 토글
- 전체, 진행 중, 완료 필터링
- 날짜 선택
- 이전 달, 다음 달 이동
- 선택한 날짜별 Todo 표시
- localStorage 저장과 불러오기
- 사용자 안내 메시지 표시

### 3. 컴포넌트 구조

```txt
src/
  components/
    Calendar.jsx
    TodoForm.jsx
    FilterTabs.jsx
    TodoList.jsx
    TodoItem.jsx
```

- `App.jsx`: 전체 state 관리와 컴포넌트 조립
- `Calendar.jsx`: 날짜 선택과 월 이동 UI
- `TodoForm.jsx`: Todo 입력과 추가
- `FilterTabs.jsx`: 상태 필터 선택
- `TodoList.jsx`: Todo 배열 렌더링
- `TodoItem.jsx`: Todo 한 개 렌더링과 버튼 이벤트

### 4. 정적 JSX 마이그레이션

기존 `kakaotech-1/index.html`의 정적 HTML 구조를 React JSX 컴포넌트 구조로 옮긴다.

이 단계는 기능 로직을 완성하기 전에 화면 뼈대와 컴포넌트 책임을 먼저 안정시키기 위한 작업이다.

> NOTE: 정석 순서는 정적 구조 이식 후 CRUD 구현이지만, 본 프로젝트에서는 CRUD 일부를 먼저 구현한 뒤 구조를 사후 정리했다. 상세 경위와 교훈은 `RETROSPECTIVE_NOTES.md`의 "구조 이식이 CRUD 뒤에 온 이유"를 참고한다.

작업:

- `index.html`은 React 앱을 mount하는 최소 구조로 유지한다.
  - `<div id="root"></div>`
  - `/src/main.jsx` 연결
- 기존 `<main class="todo-app">`와 `<section class="todo-panel">` 구조는 `App.jsx`로 옮긴다.
- 기존 HTML의 `class`는 JSX에서 `className`으로 변환한다.
- `label`의 `for`는 JSX에서 `htmlFor`로 변환한다.
- `id` 기반 DOM 조작을 전제로 둔 구조는 제거하고, 이후 state와 props 기반으로 연결할 수 있게 정리한다.
- 달력, 입력 폼, 필터, 목록 영역은 각각 `Calendar`, `TodoForm`, `FilterTabs`, `TodoList` 컴포넌트와 대응되게 나눈다.
- 기존 CSS class 이름은 가능한 유지해서 스타일 마이그레이션 비용을 줄인다.

Definition of Done:

- `App.jsx`가 전체 화면 레이아웃을 가진다.
- `Calendar`, `TodoForm`, `FilterTabs`, `TodoList`가 기존 HTML 영역과 대응된다.
- `index.html`에는 앱 mount에 필요한 최소 구조만 남는다.
- 기존 CRUD 로직이 특정 DOM 구조나 `querySelector`, `innerHTML` 방식에 의존하지 않는다.
- JSX 문법 변환이 끝나 React 렌더링 에러가 없다.
- `npm.cmd run build`가 통과한다.

### 5. State와 Props 방향

공통 state는 `App.jsx`에서 관리한다.

| state | 타입 | 초기값 | 설명 |
| --- | --- | --- | --- |
| `todos` | Todo[] | localStorage에서 불러온 배열, 저장 데이터가 없으면 `[]` | 전체 Todo 목록 |
| `currentFilter` | `"all"` \| `"active"` \| `"completed"` | `"all"` | 현재 선택된 상태 필터 |
| `selectedDate` | Date | 앱 로드 시점의 오늘 날짜 | Todo를 추가하거나 조회할 날짜 |
| `visibleDate` | Date | `selectedDate`가 속한 달의 1일 | 달력에서 보고 있는 월 |
| `message` | string | `""` | 사용자 안내 메시지 |

`selectedDate`와 `visibleDate`는 React state 안에서는 Date 객체로 관리한다. Todo에 저장되는 `date` 필드는 `YYYY-MM-DD` 문자열로 변환해서 저장한다.

컴포넌트 내부에서만 필요한 state는 해당 컴포넌트에 둔다.

- `TodoForm.jsx`
  - `todoText`: 입력창에 작성 중인 Todo 내용
- `TodoItem.jsx`
  - `isEditing`: 수정 모드 여부
  - `editText`: 수정 중인 Todo 텍스트

기본 props 흐름:

```txt
App
→ TodoForm: onAddTodo
→ FilterTabs: currentFilter, onFilterChange
→ Calendar: selectedDate, visibleDate, onDateSelect, onMonthMove
→ TodoList: todos, onToggleTodo, onDeleteTodo, onEditTodo
→ TodoItem: todo, onToggleTodo, onDeleteTodo, onEditTodo
```

### 6. 데이터 스키마 결정

localStorage에 저장될 Todo 객체는 한번 저장되면 이후 기능과도 연결되므로, 스키마에 영향을 주는 결정은 미리 정한다.

#### 6-1. Todo id

현재 학습 단계에서는 `Date.now()`를 사용한다.

```js
{
  id: Date.now(),
  text: trimmedText,
  isCompleted: false,
  date: "YYYY-MM-DD"
}
```

선택 이유:

- 기존 `kakaotech-1` 코드와 흐름이 비슷하다.
- 숫자 id라서 처음 학습하기 쉽다.
- 현재 Todo 추가는 사용자 입력 기반이라 같은 밀리초에 여러 Todo가 생성될 가능성이 낮다.

주의점:

- `Date.now()`는 완전히 안전한 고유 id 생성 방식은 아니다.
- 나중에 `crypto.randomUUID()`로 바꾸면 기존 localStorage 데이터의 id 타입이 숫자에서 문자열로 바뀐다.
- 따라서 localStorage 연동 이후에는 id 전략을 쉽게 바꾸지 않는다.

결론:

- 이번 마이그레이션에서는 `Date.now()`를 유지한다.
- `crypto.randomUUID()`는 리팩토링 학습 후보로만 기록하고, 저장 데이터 스키마를 바꾸지는 않는다.

#### 6-2. Todo date

Todo는 처음 생성될 때부터 `date` 값을 가진다.

사용할 포맷:

```txt
YYYY-MM-DD
```

예시:

```js
{
  id: Date.now(),
  text: trimmedText,
  isCompleted: false,
  date: "2026-06-10"
}
```

선택 이유:

- 기존 `kakaotech-1` 코드의 날짜 저장 방식과 같다.
- 문자열 비교로 날짜별 Todo 필터링이 쉽다.
- localStorage에 저장해도 직렬화와 복원이 단순하다.

주의점:

- `date` 포맷을 바꾸면 저장된 Todo 데이터를 나중에 변환해야 할 수 있다.
- 날짜 객체 `Date` 자체를 저장하지 않고, 저장용 문자열을 저장한다.

#### 6-3. localStorage 저장 구조

Todo 목록은 localStorage의 하나의 key에 배열 전체를 저장한다.

```txt
key: todo-app-items
value: JSON.stringify(todos)
```

선택 이유:

- 기존 `kakaotech-1` 저장 흐름과 비슷하다.
- 날짜별, 상태별, Todo별로 key를 나누지 않아 저장 구조가 단순하다.
- 날짜별 조회와 상태별 필터링은 저장 구조가 아니라 React state에서 계산한다.

주의점:

- key 이름을 바꾸면 기존 저장 데이터를 읽지 못할 수 있다.
- 저장된 값이 없거나 잘못된 값이면 빈 배열로 시작한다.
- 앱 시작 시 localStorage 값을 먼저 읽어 `todos` 초기값으로 사용한 뒤, 이후 `todos` 변경을 저장한다.

### 7. 구현 단계와 Definition of Done

#### 7-1. CRUD

현재 단계에서는 localStorage를 연결하지 않지만, Todo 객체에는 처음부터 `date`를 포함한다.

```js
{
  id: Date.now(),
  text: trimmedText,
  isCompleted: false,
  date: "YYYY-MM-DD"
}
```

작업:

- Create: Todo 입력과 추가
- Read: TodoList와 TodoItem 렌더링
- Update: 완료 상태 토글
- Delete: Todo 삭제
- Edit: Todo 텍스트 수정
- Create 시 `selectedDate`를 `YYYY-MM-DD` 문자열로 변환해 `date`로 저장
- 빈 Todo 추가 실패와 Todo 추가 성공 시 `message`를 갱신

Definition of Done:

- Todo를 추가하면 목록에 표시된다.
- 빈 문자열이나 공백만 있는 Todo는 추가되지 않는다.
- Todo를 추가하면 현재 선택된 날짜의 `date`가 함께 저장된다.
- 현재 상태 필터 때문에 새 Todo가 목록에 보이지 않더라도 성공 메시지가 표시된다.
- 완료 버튼을 누르면 완료/취소 상태가 바뀐다.
- 삭제 버튼을 누르면 해당 Todo가 목록에서 사라진다.
- 텍스트 수정 기능은 특정 Todo의 `text`만 바꾸고 `id`, `date`, `isCompleted`는 바꾸지 않는다.
- `npm.cmd run build`가 통과한다.

#### 7-2. 상태별 필터링

작업:

- `currentFilter` state 추가
- 전체, 진행 중, 완료 버튼 구현
- 원본 `todos` 배열은 유지하고 화면에 보여줄 목록만 필터링
- `currentFilter` state를 기준으로 화면에 보여줄 `visibleTodos`를 계산한다.

Definition of Done:

- 전체 필터는 선택 날짜의 모든 Todo를 보여준다.
- 진행 중 필터는 선택 날짜의 `isCompleted === false`인 Todo만 보여준다.
- 완료 필터는 선택 날짜의 `isCompleted === true`인 Todo만 보여준다.
- 상태 필터는 선택 날짜 조건과 AND 조건으로 함께 적용된다.
- 필터를 바꿔도 원본 `todos` 배열 길이는 변하지 않는다.
- 필터를 적용한 뒤에도 원본 `todos` 배열 순서를 유지한다.
- `npm.cmd run build`가 통과한다.

현재 단계의 검증 범위:

- 코드상으로는 상태 필터와 선택 날짜 조건을 `AND` 조건으로 함께 계산한다.
- 다만 아직 Todo 일간 뷰가 구현되지 않아 사용자가 `selectedDate`를 바꿀 수 없으므로, 현재 단계에서는 오늘 날짜 Todo 안에서 상태 필터가 동작하는지만 확인한다.
- 여러 날짜의 Todo가 섞여 있을 때 `선택 날짜 조건 + 상태 조건`이 함께 적용되는지는 `7-3. Todo 일간 뷰` 구현 후 다시 검증한다.

#### 7-3. Todo 일간 뷰

작업:

- `selectedDate`와 `visibleDate` state 추가
- 선택 날짜의 Todo만 보여주기
- 월 이동과 날짜 선택 구현
- 오늘 날짜와 선택 날짜 표시
- 오늘 날짜는 앱 로드 시점을 기준으로 계산

Definition of Done:

- 날짜를 선택하면 해당 날짜의 Todo만 보인다.
- Todo를 추가하면 현재 선택된 날짜의 Todo로 저장된다.
- 이전 달/다음 달 버튼으로 달력이 이동한다.
- 선택 날짜와 오늘 날짜가 구분되어 표시된다.
- `selectedDate`와 `visibleDate`는 Date 객체로 관리하고, Todo의 `date`는 `YYYY-MM-DD` 문자열로 저장된다.
- `npm.cmd run build`가 통과한다.

#### 7-4. localStorage 연동

작업:

- 앱 시작 시 localStorage 값을 먼저 읽어 `todos` 초기값으로 사용
- `todos` 변경 시 `useEffect`에서 localStorage에 저장
- 개별 이벤트 핸들러에서는 localStorage 저장을 직접 호출하지 않음
- 저장 데이터가 없으면 빈 배열로 시작
- JSON 파싱 실패 시 앱이 깨지지 않도록 처리

Definition of Done:

- 저장 key는 `todo-app-items`를 사용한다.
- Todo를 추가한 뒤 새로고침해도 유지된다.
- 완료/삭제/수정 후 새로고침해도 상태가 유지된다.
- 저장 데이터가 없어도 앱이 정상 시작된다.
- 잘못된 저장 데이터가 있어도 앱이 흰 화면으로 깨지지 않는다.
- 앱 시작 직후 빈 배열로 기존 저장 데이터를 덮어쓰지 않는다.
- `npm.cmd run build`가 통과한다.

### 8. 검증 피드백 루프

각 기능은 다음 순서로 진행한다.

```txt
작은 기능 계획
→ 구현
→ 화면 확인
→ build 확인
→ 필요하면 RETROSPECTIVE_NOTES.md 업데이트
→ 다음 단계로 이동 또는 replan
```

각 단계에서 "됐다"의 기준은 Definition of Done으로 판단한다.

### 9. 리팩토링 전략

기능 구현 후 AI에게 다음 관점으로 비판적 리뷰를 요청한다.

- state 위치가 적절한가?
- props 전달이 과도하게 깊어지고 있지 않은가?
- 컴포넌트가 한 가지 역할에 집중하는가?
- 배열과 객체를 직접 수정하지 않고 새 참조를 만들고 있는가?
- 날짜 유틸이나 localStorage 로직을 분리할 필요가 있는가?
- 사용자에게 빈 상태와 에러 상태가 자연스럽게 보이는가?

리팩토링은 기능 구현과 분리해서 진행한다.
