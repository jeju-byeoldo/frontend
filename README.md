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

`.env.development.local` 파일을 만들고 아래 두 줄을 적은 뒤 `npm run dev`를 켠다. 이 파일은 깃에 올라가지 않는다. 주소는 팀에 물어본다.

```
VITE_FAKE_API=false
BACKEND_URL=https://백엔드-주소
```

- **연습용 답:** 백엔드가 예시 모드(`X-Read-Mode: mock`)면 사진을 읽지 않고 준비한 답을 준다. 그때는 화면 위에 "연습용 답이에요"라고 보인다.
- 예시 모드에서 답 고르기: 주소 뒤에 번호를 적는다. 예: `http://localhost:5173/?mock=02`, 실패는 `?mock=error3`
- 백엔드 없이 보기: `VITE_FAKE_API=true`면 `src/fake`의 답이 나온다. 이때는 `?fake=02`, `?fake=실패3`
- 배포할 때: 빌드 설정의 `VITE_API_BASE`에 백엔드 주소를 적는다. 백엔드도 웹 주소를 CORS로 허락해야 한다.

## 공개하기 전에

- [ ] 사진을 읽는 AI가 정해지면 `src/config.ts`의 `PRIVACY_NOTE`가 그 회사 약관과 맞는지 본다.
- [ ] 백엔드의 예시 모드를 끄고 실제 사진으로 확인한다.
- [ ] `src/examples`의 답 3개를 실제 AI가 준 답으로 바꾼다. **지금은 손으로 쓴 답이라 공개하면 안 된다.**
- [ ] 실제 휴대폰(아이폰, 안드로이드)에서 처음부터 끝까지 해 본다.
- [ ] 아이폰의 HEIC 사진이 JPEG로 들어오는지 본다.
