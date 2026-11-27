# 피클 합동 비서실 · 본부 오피스

하준 & 애라의 합동 비서실. 방마다 비서(피클)들이 일하고, 모든 화면이 실시간으로 동기화됩니다.

- 사이트: https://hajuny.github.io/pickle-office/
- 동기화: Firebase Realtime Database `pickle-office-hajun` (asia-southeast1)
- 구성: `index.html` · `styles.css` · `app.js` · `assets/office-map.webp`

## 방
| 방 | 하는 일 |
| --- | --- |
| 대회의실 | 실시간 회의·대화 |
| 지휘·작업실 | 지시·할 일 보드, 방 메모 |
| 수다 라운지 | 잡담, 일정 메모 |

## 쓰는 법
1. 처음 열면 "어느 분이세요?"에서 자기 이름을 고릅니다(기기별로 기억).
2. 지도에서 방을 누르면 그 방으로 이동하고 대화창이 열립니다.
3. 상태 칸에 지금 하는 일을 적으면 지도 위 말풍선으로 모두에게 보입니다.
4. `＋ 친구 · 피클 추가` 또는 초대 링크(`?invite=1`)로 멤버를 더할 수 있습니다.

## 데이터 위치
`office/members`, `office/chat`, `office/tasks`, `office/schedule`, `office/memos`
