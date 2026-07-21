# POP! CALC
yarn dev --port 3000 --host 0.0.0.0
Flutter로 제작한 POP! CALC를 토스 미니앱(React + Granite) 환경에 맞춰
이식한 계산기입니다.

- 사칙연산, 연속 연산, 소수점, 부호 전환, 퍼센트, 초기화
- 0으로 나눌 때 친근한 오류 안내
- 키보드 입력 및 토스 앱 햅틱 지원
- 작은 화면과 Safe Area 대응
- 결과 확인 시 폭죽 애니메이션
- 전면형·보상형 인앱광고 테스트 화면 유지

> 출시 전 `src/pages/InAppAdsPage.tsx`의 테스트 광고그룹 ID를
> 앱인토스 콘솔에서 발급한 실제 ID로 교체하세요.

## 시작하기

```bash
yarn dev
```

## 배포하기

- 앱인토스 배포 API 키는 [앱인토스 콘솔](https://apps-in-toss.toss.im/) > 워크스페이스 > API 키 > 콘솔 API 키 에서 발급받을 수 있어요.

```bash
yarn build
yarn deploy
```

## 유용한 링크

- [앱인토스 콘솔](https://apps-in-toss.toss.im/)
- [앱인토스 개발자센터](https://developers-apps-in-toss.toss.im/)
- [앱인토스 개발자 커뮤니티](https://techchat-apps-in-toss.toss.im/)

AI를 사용하시는 경우 [여기](https://developers-apps-in-toss.toss.im/development/llms.html)를 확인해보세요.
