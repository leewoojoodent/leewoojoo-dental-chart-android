# 이우주치과 전자진료차트 Android 앱

현재 통합 HTML을 Android WebView 앱으로 감싼 프로젝트입니다.

## 앱에서 달라지는 점

- 최초 1회 저장 위치를 선택하면 선택한 위치 아래에 `환자` 폴더를 생성합니다.
- 환자별로 `환자명_차트번호` 폴더를 자동 생성합니다.
- 치료확정 화면의 `환자폴더 저장`을 누르면 PDF와 HTML을 같은 환자 폴더에 저장합니다.
- 같은 이름의 파일이 있으면 `_2`, `_3`을 붙여 기존 자료를 덮어쓰지 않습니다.
- `출력 후 차트로`를 누르면 Android 인쇄 화면을 엽니다.
- 차트의 `차트 저장`도 환자 폴더에 저장합니다.

## 최초 사용

1. 앱 실행
2. `환자 폴더 설정` 선택
3. 보통 `내부 저장공간 > Download`를 선택
4. 앱이 `Download/환자/환자명_차트번호` 구조를 만듭니다.

## Android Studio에서 APK 만들기

1. Android Studio에서 이 폴더를 엽니다.
2. Gradle Sync 완료 후 `Build > Build APK(s)`를 실행합니다.
3. 결과: `app/build/outputs/apk/debug/app-debug.apk`

## GitHub Actions로 만들기

프로젝트 전체를 GitHub 저장소의 main 브랜치에 올리면 `.github/workflows/build-apk.yml`이 APK를 빌드합니다. Actions 실행 결과의 Artifacts에서 APK를 받을 수 있습니다.

## 주의

이 버전은 로컬 저장 기능을 갖춘 1차 앱 전환본입니다. 환자정보 암호화, 직원별 로그인, 중앙 서버 동기화, 감사기록은 다음 서버 단계에서 추가해야 합니다. 공식 전자의무기록으로 사용하기 전에는 보안 및 관련 법규 검토가 필요합니다.
