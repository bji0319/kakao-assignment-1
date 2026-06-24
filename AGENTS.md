# AGENTS.md

## 작업 범위

* 현재 과제 작업은 `kakaotech-3` 폴더 안에서만 진행한다.
* 사용자가 요청하지 않는 한 `kakaotech-1`, `kakaotech-2`는 수정하지 않는다.
* 요청받은 범위 밖의 파일 수정, 구조 변경, 리팩터링은 하지 않는다.

## 프로젝트 목표

`kakaotech-3`는 React/Vite 기반 Todo 앱을 Next.js App Router 구조로 다시 만들고, FastAPI CRUD API와 연동하는 풀스택 Todo 앱이다.

## 작업 방식

* 한 번에 큰 코드를 만들지 말고 작은 단위로 구현한다.
* 구현 전, 어떤 파일을 수정할지와 그 이유를 먼저 확인한다.
* 기능 구현 중에는 리팩터링하지 않는다.
* 리팩터링은 기능 동작 확인 후 별도 단계에서 진행한다.
* 작업 순서는 `docs/IMPLEMENTATION_PLAN.md`를 따른다.
* 기능 정의와 API 흐름은 `docs/FEATURE.md`를 따른다.

## 프론트엔드 기준

* Next.js App Router 구조를 사용한다.
* 기본은 Server Component로 작성한다.
* 상태 관리나 이벤트 처리가 필요한 부분만 Client Component로 분리한다.
* Client Component에만 필요한 경우 `"use client"`를 추가한다.
* 클라이언트 요청은 우선 Next.js API Route를 거쳐 FastAPI로 전달한다.
* Todo 상태는 로컬스토리지가 아니라 서버 API 기반으로 관리한다.

## 백엔드 기준

* FastAPI로 Todo CRUD API를 구현한다.
* DB는 SQLite를 사용한다.
* ORM은 SQLAlchemy를 사용한다.
* 요청/응답 스키마는 Pydantic v2 기준으로 작성한다.

## 코드 작성 기준

* 기존 코드 스타일을 우선 따른다.
* 불필요한 `any`를 사용하지 않는다.
* 중복 상수, 중복 타입을 만들지 않는다.
* API 주소, 설정값, 민감한 값은 하드코딩하지 않고 환경변수로 관리한다.
* 비동기 작업에는 실패 상황을 고려한다.
* 설명이 필요한 로직에만 짧은 주석을 작성한다.

## 작업 후 확인

작업 후 다음 내용을 짧게 보고한다.

1. 수정한 파일
2. 변경한 내용
3. 왜 그 위치를 수정했는지
4. 실행 또는 확인한 방법
5. 확인하지 못한 부분
6. 잠재적 문제점
