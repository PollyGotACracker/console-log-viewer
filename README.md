# Console Log Viewer

JavaScript 함수를 실행하고 console 출력을 화면에서 확인하는 도구

[데모](https://pollygotacracker.github.io/console-log-viewer/)

![Console Log Viewer 화면](docs/screenshot.png)

## 주요 기능

- **console 출력 표시**: `log`, `info`, `debug`, `warn`, `error`를 종류별 색상으로 구분
- **비동기 출력 표시**: `setTimeout`과 `await` 이후의 로그를 출력 순서대로 추가
- **자료형별 표시**: `Map`, `Set`, `Error`, `undefined`, `NaN`의 내용과 순환 참조 위치 표시
- **예외 표시**: 예외 이전의 로그와 예외 메시지를 함께 표시

## 기술 스택

- [Next.js](https://nextjs.org/)
- [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Web Worker](https://developer.mozilla.org/ko/docs/Web/API/Web_Workers_API): 화면과 분리된 스레드에서 함수 실행

## 로컬 실행

Node.js 22.18 이상이 필요하다.

```bash
# 의존성 설치
npm ci

# 개발 서버 실행
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속한다.

## 사용 방법

1. **함수 코드**에 함수 하나를 입력하거나 예제를 선택한다.
2. **실행하기**를 누르면 **출력**에 로그가 표시된다.

```js
async function example() {
  console.log("시작");
  await null;
  console.log("await 이후");
}
```

## 실행 제한

- 함수는 실행 후 5초가 지나면 중단된다.
- 로그가 1,000개를 넘으면 실행이 중단된다.
- Web Worker에서 실행되므로 `document`와 `window`는 사용할 수 없다.

## 테스트

```bash
# 출력 형식 테스트
npm test
```
