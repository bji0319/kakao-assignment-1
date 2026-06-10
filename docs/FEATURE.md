# Todo 기능 요구사항

`kakaotech-1`의 Vanilla JS Todo 앱 기능을 `kakaotech-2`에서 React 구조로 마이그레이션하기 위한 기능 요구사항이다.

이 문서는 구현 순서를 지시하는 plan이 아니라, 앱이 사용자에게 제공해야 하는 기능과 주요 결정 사항을 정리한다.

## 1. 미리 확정한 결정

### 1-1. Todo 데이터 구조

Todo는 처음 생성될 때부터 `date`를 포함한다.

Todo 하나는 다음 구조를 기준으로 한다.

```js
{
  id: Date.now(),
  text: "과제 제출하기",
  isCompleted: false,
  date: "2026-06-10"
}
```

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `id` | number | Todo를 구분하기 위한 값 |
| `text` | string | 사용자가 입력한 Todo 내용 |
| `isCompleted` | boolean | Todo 완료 여부 |
| `date` | string | Todo가 속한 날짜, `YYYY-MM-DD` 형식 |

`id`는 현재 학습 단계에서 `Date.now()`를 사용한다. 동일 밀리초에 여러 Todo가 생성되면 충돌 가능성이 있지만, 이번 마이그레이션에서는 기존 `kakaotech-1` 흐름을 우선해 이 리스크를 수용한다.

### 1-2. localStorage 저장 구조

Todo 목록은 localStorage의 하나의 key에 배열 전체를 저장한다.

```txt
key: todo-app-items
value: JSON.stringify(todos)
```

- 날짜별, 상태별, Todo별로 key를 나누지 않는다.
- 날짜별 조회와 상태별 필터링은 저장 구조가 아니라 React state에서 계산한다.
- 저장된 값이 없거나 잘못된 값이면 빈 배열로 시작한다.

### 1-3. State 소유 위치

여러 컴포넌트가 함께 사용하는 state는 `App.jsx`에서 관리한다.

- `todos`: 전체 Todo 목록
- `currentFilter`: 현재 선택된 상태 필터
- `selectedDate`: 현재 선택한 날짜
- `visibleDate`: 달력에서 보고 있는 월
- `message`: 사용자 안내 메시지

컴포넌트 내부에서만 필요한 state는 해당 컴포넌트가 관리한다.

- `TodoForm.jsx`: `todoText`
- `TodoItem.jsx`: `isEditing`, `editText`

주요 state의 타입과 초기값은 다음을 기준으로 한다.

| state | 타입 | 초기값 |
| --- | --- | --- |
| `todos` | Todo[] | localStorage에서 불러온 배열, 저장 데이터가 없으면 `[]` |
| `currentFilter` | `"all"` \| `"active"` \| `"completed"` | `"all"` |
| `selectedDate` | Date | 앱 로드 시점의 오늘 날짜 |
| `visibleDate` | Date | `selectedDate`가 속한 달의 1일 |
| `message` | string | `""` |

`selectedDate`와 `visibleDate`는 React state 안에서는 Date 객체로 관리한다. Todo에 저장되는 `date` 필드는 `YYYY-MM-DD` 문자열로 변환해서 저장한다.

## 2. Todo CRUD

### 2-1. Todo 생성

사용자는 입력창에 Todo 내용을 입력하고 추가할 수 있다.

요구사항:

- 입력창에 내용을 입력한 뒤 추가 버튼을 누르면 Todo가 생성된다.
- Enter로 form을 제출해도 Todo가 생성된다.
- 입력값의 앞뒤 공백은 제거한다.
- 빈 문자열 또는 공백만 있는 값은 Todo로 생성하지 않는다.
- 새 Todo의 `isCompleted` 값은 `false`로 시작한다.
- 새 Todo는 현재 선택된 날짜의 `date` 값을 함께 저장한다.
- 새 Todo는 원본 `todos` 배열의 끝에 추가된다.
- Todo가 생성되면 현재 날짜/필터 조건에 맞는 경우 목록의 마지막에 바로 표시된다.
- 새 Todo가 현재 상태 필터 조건에 맞지 않아 목록에 보이지 않더라도, 추가 성공 메시지를 보여줘 생성이 완료되었음을 알린다.

### 2-2. Todo 목록 표시

사용자는 생성된 Todo 목록을 볼 수 있다.

요구사항:

- `todos` 배열을 기준으로 Todo 목록을 렌더링한다.
- React에서는 빈 DOM을 직접 채우지 않고 `{todos.map(...)}`으로 `TodoItem` 목록을 만든다.
- 선택 날짜와 상태 필터를 적용한 뒤에도 원본 `todos` 배열의 순서를 유지한다.
- 별도의 가나다순, 최신순, 완료 상태 우선 정렬은 현재 이식 범위에 포함하지 않는다.
- Todo 텍스트가 길어도 목록 영역 안에서 자연스럽게 줄바꿈된다.
- 완료된 Todo는 완료 상태를 시각적으로 구분한다.

### 2-3. Todo 수정

사용자는 기존 Todo의 텍스트를 수정할 수 있다.

요구사항:

- 각 Todo 항목에는 수정 버튼이 있다.
- 수정 버튼을 누르면 해당 Todo가 수정 모드로 전환된다.
- 수정 입력창에는 기존 Todo 텍스트가 들어간 상태로 시작한다.
- 저장하면 해당 Todo의 `text`만 변경된다.
- 취소하면 수정 전 텍스트를 유지하고 표시 모드로 돌아간다.
- 빈 문자열 또는 공백만 있는 값은 저장하지 않는다.
- 텍스트 수정 기능은 `text`만 변경하며, `id`, `date`, `isCompleted`는 건드리지 않는다.
- `isCompleted`의 전환은 완료/취소 기능이 담당한다.

### 2-4. Todo 완료/취소

사용자는 Todo의 완료 상태를 바꿀 수 있다.

요구사항:

- 완료 버튼을 누르면 해당 Todo의 `isCompleted` 값이 `true`가 된다.
- 완료된 Todo는 취소선 등으로 완료 상태를 시각적으로 표시한다.
- 완료된 Todo의 취소 버튼을 누르면 `isCompleted` 값이 `false`가 된다.
- 완료/취소는 Todo의 `id`를 기준으로 해당 Todo에만 적용한다.

### 2-5. Todo 삭제

사용자는 Todo를 삭제할 수 있다.

요구사항:

- 각 Todo 항목에는 삭제 버튼이 있다.
- 삭제 버튼을 누르면 해당 Todo가 목록에서 제거된다.
- 삭제는 Todo의 `id`를 기준으로 해당 Todo에만 적용한다.
- localStorage 연동 이후에는 삭제 결과도 저장되어야 한다.

## 3. 상태별 필터링

사용자는 Todo를 상태별로 볼 수 있다.

필터 종류:

- 전체
- 진행 중
- 완료

요구사항:

- 전체 필터는 모든 Todo를 보여준다.
- 진행 중 필터는 `isCompleted === false`인 Todo만 보여준다.
- 완료 필터는 `isCompleted === true`인 Todo만 보여준다.
- 상태 필터는 선택 날짜 조건과 AND 조건으로 함께 적용한다.
- 필터를 바꿔도 원본 `todos` 배열은 변경하지 않는다.
- 현재 선택된 필터 버튼은 시각적으로 구분된다.

## 4. Todo 일간 뷰

사용자는 날짜를 선택하고, 선택한 날짜의 Todo만 볼 수 있다.

요구사항:

- 앱은 기본적으로 오늘 날짜를 선택한 상태로 시작한다.
- 오늘 날짜는 앱 로드 시점을 기준으로 한다.
- 사용자는 이전 달/다음 달 버튼으로 달력의 월을 이동할 수 있다.
- 사용자는 달력의 날짜를 클릭해 날짜를 선택할 수 있다.
- Todo를 생성하면 현재 선택한 날짜의 `date` 값으로 저장된다.
- 선택한 날짜와 같은 `date`를 가진 Todo만 목록에 표시된다.
- 날짜 조건은 상태 필터와 AND 조건으로 함께 적용한다.
- 오늘 날짜와 선택된 날짜는 시각적으로 구분된다.

날짜 저장 형식:

```txt
YYYY-MM-DD
```

## 5. localStorage 연동

사용자는 새로고침 후에도 Todo 데이터를 유지할 수 있다.

요구사항:

- 앱 시작 시 localStorage에서 저장된 Todo 배열을 불러온다.
- 저장된 데이터가 없으면 빈 배열로 시작한다.
- 저장된 데이터가 잘못되어 파싱할 수 없으면 앱이 깨지지 않고 빈 배열로 시작한다.
- Todo 생성, 수정, 완료/취소, 삭제 결과는 localStorage에 저장된다.
- 저장 key는 `todo-app-items`를 사용한다.
- 앱 시작 시 localStorage 값을 먼저 읽어 `todos` 초기값으로 사용한다.
- 이후 `todos` state가 변경될 때마다 `useEffect`에서 localStorage에 저장한다.
- 저장은 개별 이벤트 핸들러에서 직접 호출하지 않고, `todos` state 변경을 감지하는 `useEffect`에서 일괄 처리한다.

저장 방식:

```js
useEffect(() => {
  localStorage.setItem("todo-app-items", JSON.stringify(todos))
}, [todos])
```

불러오기 방식:

```js
const [todos, setTodos] = useState(() => {
  const savedTodos = localStorage.getItem("todo-app-items")
  return savedTodos ? JSON.parse(savedTodos) : []
})
```

## 6. 사용자 안내 메시지

사용자는 잘못된 입력이나 성공 결과를 안내받을 수 있다.

요구사항:

- 빈 Todo를 추가하려고 하면 안내 메시지를 보여준다.
- Todo 추가 성공 시 성공 메시지를 보여준다.
- 메시지는 화면 흐름을 방해하지 않는 위치에 표시한다.
- 메시지 구현 방식과 노출 시간은 구현 중 조정할 수 있다.

## 7. 추후 리팩토링/개선 후보

다음 항목은 현재 마이그레이션의 필수 요구사항에 포함하지 않고, 필요하면 리팩토링 또는 추가 기능 단계에서 다시 검토한다.

- `Date.now()` id 충돌 가능성 보완
- `crypto.randomUUID()` 기반 id 전환
- localStorage 저장 실패(`QuotaExceededError`) 안내
- 삭제 전 확인 처리
- Todo 글자 수 제한
- 메시지 state를 `{ type, text }` 구조로 확장
- 생성 직후에는 목록 마지막에 표시하되, 이후 재조회 시 가나다순 정렬 적용 검토
- 과거/미래 날짜 Todo의 상태 전이 정책
- Pagination
- 서버 저장
- 로그인과 사용자별 Todo
- 테스트 코드
