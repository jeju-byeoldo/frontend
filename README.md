# 제주도는 별도: 프론트

가게 화면을 올리면 AI가 찾은 제주 추가금을 확인하고, 지원금을 뺀 남는 부담을 보여 주는 웹.
React, TypeScript, Tailwind, Vite를 쓴다.

## 켜기

VS Code에서 터미널을 열고(Ctrl + `) 아래를 적는다.

```
npm install      처음 한 번만
npm run dev      http://localhost:5173 을 연다. 파일을 저장하면 바로 바뀐다.
npm test         계산 규칙 시험
npm run build    배포할 파일을 dist에 만든다
```

휴대폰에서 보려면 `npm run dev:phone`을 켜고, 같은 와이파이의 휴대폰에서 터미널에 나온 Network 주소를 연다.

## 어디를 고치나

| 바꿀 것 | 파일 |
|---|---|
| 색, 글꼴 | `src/index.css` |
| 지원금 금액, 결과 화면 이름, 사진 제한 | `src/config.ts` |
| 글자 크기, 색 | `src/index.css` 위쪽 |
| 로고 | `src/assets/`의 파일, 고르는 곳은 `src/components/Header.tsx` |
| 화면의 글과 모양 | `src/screens/` (첫 화면 Home, 예시 Examples, 올리기 Upload, 읽는 중 Reading, 확인 Confirm, 고치기 Edit, 결과 Result, 금액 없음 Missing, 실패 Failure) |
| 단추, 줄, 사진 모양 | `src/components/` |
| 예시 3개의 화면과 답 | `src/examples/` |
| 계산 규칙과 물어볼 문장 | `src/lib/calc.ts` (고친 뒤 `npm test`) |
| 화면 이동 순서 | `src/App.tsx` |

## 백엔드와 연결

지금은 백엔드가 없어 사진을 올려도 `src/fake`의 가짜 답이 나온다. 위쪽에 "개발용 가짜 답"이라고 보인다.

- 다른 답 보기: 주소 뒤에 번호를 적는다. 예: `http://localhost:5173/?fake=02`, 실패는 `?fake=실패3`
- 진짜 백엔드 쓰기: `.env.development`의 `VITE_FAKE_API`를 `false`로 바꾸고 `npm run dev`를 다시 켠다. `/api` 요청이 `http://localhost:8080`으로 간다.
- 배포용 빌드에는 가짜 답이 들어가지 않는다. 백엔드 주소가 다르면 빌드할 때 `VITE_API_BASE`에 적는다.

## 공개하기 전에

- [ ] `src/examples`의 답 3개를 실제 AI가 준 답으로 바꾼다. **지금은 손으로 쓴 답이라 공개하면 안 된다.**
- [ ] 실제 휴대폰(아이폰, 안드로이드)에서 처음부터 끝까지 해 본다.
- [ ] 아이폰의 HEIC 사진이 JPEG로 들어오는지 본다.
