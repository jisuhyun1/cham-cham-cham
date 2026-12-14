# AIFFEL Campus Agent Code Review Templete
- 개발자 : 지수현
- 리뷰어 : 김대영

# ART(Agent Review Template)
[x]  **1. 원하는 기능이 의도한 대로 동작하나요?**

**요청 기능**: 골든리트리버 강아지 캐릭터와 함께하는 모바일 참참참 게임

**확인 결과**: ✅ 의도한 모든 기능 정상 동작

| 기능 | 결과 |
|------|------|
| 시작 화면 → 게임 진입 | ✅ |
| READY / GO! 카운트다운 | ✅ |
| 5방향 버튼(위/아래/왼쪽/오른쪽/가만히) 선택 | ✅ |
| 방향 불일치 시 말풍선 표시 | ✅ |
| 방향 일치 시 즉시 승리 처리 | ✅ |
| 도전 횟수 카운터 증가 | ✅ |
| 승리 화면 + 슬픈 강아지 말풍선 | ✅ |
| 다시하기 버튼 | ✅ |

**실행 화면 캡처**

> 시작 화면

![시작 화면](Review_fig/01_start_screen.jpg)

> 게임 플레이 화면 (방향 선택 전)

![게임 플레이](Review_fig/02_game_play.jpg)

> 방향 불일치 (피했다) 화면

![방향 불일치](Review_fig/03_miss.jpg)

> 승리 화면

![승리 화면](Review_fig/04_win.jpg)

---

[x]  **2. 보안 검토를 수행했나요?**

**확인 결과**: ✅ 보안 위험 없음

- API 키, 비밀번호 등 민감 정보 하드코딩 없음 — 순수 프론트엔드 게임으로 외부 서버 통신 없음
- 사용자 입력이 버튼 클릭으로만 제한되어 XSS·인젝션 공격 경로 없음
- 외부 CDN·라이브러리 의존성 없음 — 바닐라 JS와 로컬 이미지만 사용하여 공급망 위험 없음

---

[x]  **3. 에러가 난 부분을 디버깅하여 "문제를 해결한 기록"을 남겼나요?**

**확인 결과**: ⚠️ 코드 내 디버깅 흔적은 있으나 명시적 기록은 부족

- `styles.css?v=5` / `script.js?v=5` — 캐시 버스팅 파라미터가 v=5인 것으로 보아 최소 5회 이상 반복 수정·배포가 이루어졌음을 추정할 수 있음
- `script.js` 41, 106번째 줄 — CSS 애니메이션을 다시 재생하기 위한 `void el.offsetWidth` 강제 리플로우 패턴이 주석과 함께 2곳에 적용됨. 이는 "이미 실행 중인 애니메이션이 반복 트리거되지 않는" 브라우저 버그를 해결한 흔적
- `script.js` 27번째 줄 — 이미지 프리로딩 처리로 최초 방향 전환 시 이미지 깜빡임 문제를 해결한 흔적
- **단, 오류를 발견하고 수정한 과정을 서술한 별도 문서(README, 노트, 커밋 메시지 등)는 확인되지 않음**



# 참고 링크 및 코드 개선

## 1. 참고 링크

| 링크 | 설명 |
|------|------|
| [CSS Animation: triggering a reflow](https://css-tricks.com/restart-css-animation/) | `void el.offsetWidth` 패턴으로 CSS 애니메이션을 재트리거하는 방법. `script.js` 41, 106번째 줄에서 사용된 기법의 근거 |
| [MDN: Image() constructor — preloading](https://developer.mozilla.org/en-US/docs/Web/API/HTMLImageElement/Image) | `new Image().src`로 이미지를 미리 불러오는 프리로딩 패턴 |
| [MDN: ARIA role="status"](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/status_role) | 말풍선 요소에 적용된 `role="status"` 접근성 역할 설명 |

## 2. 코드 개선 제안

### 제안 1 — 디버깅 과정 문서화

**현재**: 코드 내에 `void el.offsetWidth` 같은 비직관적 패턴이 있고 짧은 주석만 달려 있음.

**개선**: 에이전트와의 대화에서 발생한 오류와 수정 과정을 README 또는 별도 노트에 기록하면, 나중에 코드를 다시 볼 때 "왜 이렇게 썼는지"를 바로 알 수 있음.

```js
// 현재
b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; // 말풍선 애니메이션 다시 재생

// 개선 — 함수로 추출하고 이유를 명확히
function replayAnimation(el) {
  // 이미 실행 중인 CSS animation은 class 재부착만으로 재트리거되지 않음.
  // offsetWidth 참조로 강제 리플로우를 일으켜 animation을 초기화함.
  el.style.animation = 'none';
  void el.offsetWidth;
  el.style.animation = '';
}
```

### 제안 2 — 연속 클릭 가드 강화

**현재**: 버튼을 `disabled`로 처리하지만, `setTimeout` 콜백이 쌓이는 극단적 케이스에서 `tries`가 의도치 않게 증가할 수 있음.

**개선**: `busy` 체크를 `play()` 최상단에서 하고 있어 대부분 안전하지만, `next()`에서 버튼을 활성화하기 전에 `busy = false`가 먼저 세팅되는 순서를 명확히 하면 더 견고해짐.

```js
function next() {
  // 버튼을 먼저 활성화한 뒤 busy 해제
  buttons.forEach(b => { b.disabled = false; b.classList.remove('selected'); });
  busy = false;
  // ...
}
```

# 총평

**잘된 점**

전체적으로 완성도가 높은 프로젝트입니다. 단순한 방향 맞추기 게임을 골든리트리버 캐릭터 콘셉트로 일관되게 구현했고, 디자인·인터랙션·게임 로직 모두 의도한 대로 동작합니다. 특히 순수 바닐라 JS와 로컬 리소스만으로 외부 의존성 없이 구현한 점, CSS 애니메이션 재트리거나 이미지 프리로딩처럼 실제 동작 중 발견할 수 있는 UX 문제들을 코드 수준에서 해결한 점이 인상적입니다. 보안적으로도 외부 통신·민감 정보가 전혀 없어 위험 요소가 없습니다.

**보완할 점**

에이전트와의 개발 과정에서 발생한 오류와 수정 흔적이 코드(`?v=5`, `void offsetWidth` 패턴 등)에는 남아 있으나, 이를 서술한 별도 기록이 없습니다. 어떤 문제가 생겼고 어떻게 해결했는지 짧은 메모라도 남기면 개발 경험의 학습 효과가 훨씬 커집니다. 또한 비직관적인 패턴을 함수로 추출해 재사용성을 높이는 리팩토링도 고려해 볼 수 있습니다.
