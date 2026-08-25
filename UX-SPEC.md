# 기프티매니저 UX 설계안

## 기준 기기

- 주 사용 기기: 기본형 iPhone 17
- 기준 디스플레이: 2622 × 1206px, 3x 스케일 기준 402 × 874pt
- Dynamic Island와 상·하단 Safe Area를 침범하지 않도록 설계
- 더 작은 화면과 Pro Max 화면에서도 깨지지 않는 적응형 SwiftUI 레이아웃 적용

## 핵심 설계 원칙

1. 앱 진입 즉시 첫 화면 상단에서 `이번 주 만료 개수`와 `가장 급한 쿠폰`을 확인한다.
2. 목록 카드에서 금액 → D-day → 만료일 순으로 시선이 흐르도록 정보 위계를 구성한다.
3. 등록은 항상 보이는 중앙 Floating Action Button에서 시작하며, OCR 결과를 저장 전에 직접 확인·수정한다.
4. 사용 완료 쿠폰은 삭제하지 않고 상태를 변경해 언제든 필터로 다시 확인할 수 있게 한다.

## UX Flow

```text
앱 실행
  └─ 홈 대시보드
      ├─ 만료 임박 카드 → 쿠폰 상세 → 사용 완료
      ├─ 전체 보기 → 쿠폰함 → 검색/필터/정렬 → 쿠폰 상세
      ├─ 등록 FAB → 앨범/카메라/드롭 → OCR → 정보 수정 → 저장
      └─ 설정 → 알림 시점 / 다크 모드 / 상태별 보관함
```

## 화면 구조

- `Home`: 총 사용 가능 금액, 보유 수량, 이번 주 만료, D-30 이내 우선 노출
- `CouponList`: 검색, 상태 필터, 만료일/금액/등록일 정렬, 카드 목록
- `CouponDetail`: 원본 이미지, 금액, D-day, 만료일, 상품권번호, 인증번호, 사용 완료
- `CouponImport`: 앨범, 카메라, 드래그 앤 드롭
- `OCRReview`: 자동 추출 결과 확인과 직접 수정
- `Settings`: 로컬 알림 시점, 다크 모드, 사용 완료/만료 보관함

## 만료 상태 표현

| 기준 | 색상 | 역할 |
|---|---|---|
| D-30 이하 | 노랑 | 주의 환기 |
| D-14 이하 | 주황 | 사용 권장 |
| D-7 이하 | 빨강 | 즉시 행동 유도 |
| 만료 | 회색 | 비활성 상태 |

색상만으로 상태를 구분하지 않고 모든 경우에 `D-day` 또는 텍스트 라벨을 함께 표시한다.

## 컨펌 후 SwiftUI 프로젝트 구조

```text
GiftiManager/
├─ App/
│  ├─ GiftiManagerApp.swift
│  └─ AppContainer.swift
├─ Domain/
│  ├─ Models/Coupon.swift
│  ├─ Repositories/CouponRepository.swift
│  └─ Services/ExpirationPolicy.swift
├─ Data/
│  ├─ Persistence/SwiftDataCouponRepository.swift
│  ├─ OCR/VisionOCRService.swift
│  ├─ Notifications/NotificationService.swift
│  └─ Images/CouponImageStore.swift
├─ Features/
│  ├─ Home/
│  ├─ CouponList/
│  ├─ CouponDetail/
│  ├─ CouponImport/
│  ├─ OCRReview/
│  └─ Settings/
├─ DesignSystem/
│  ├─ Theme/
│  ├─ Components/
│  └─ Assets.xcassets
└─ Tests/
   ├─ UnitTests/
   └─ UITests/
```

MVVM을 기능 단위로 나누고, OCR·알림·저장소는 프로토콜 뒤에 격리해 테스트와 교체가 쉽도록 구성한다. 최소 지원 버전은 컨펌 시 확정하며, iOS 17 이상이면 SwiftData를 기본 저장소로 사용한다.

## 컨펌 체크포인트

- 홈의 정보 밀도와 파란색 요약 카드
- 만료 임박 카드의 크기와 D-day 강조 수준
- 하단 중앙 등록 버튼 위치
- 쿠폰함 카드의 이미지/정보 비율
- 상세 화면의 원본 이미지 크기
- 라이트/다크 모드의 전반적인 톤
