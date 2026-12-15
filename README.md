# Catch the Ball

MediaPipe 손 인식을 이용해 손바닥 위치를 움직이고 주먹을 쥐어 공을 잡는 웹 게임입니다.

## 실행 방법

1. 저장소를 내려받습니다.
2. 로컬 웹 서버 또는 GitHub Pages처럼 HTTPS가 지원되는 환경에서 실행합니다.
3. 페이지에서 **카메라 시작하기**를 누르고 카메라 권한을 허용합니다.
4. 손바닥을 카메라에 보여주고 손바닥 중앙으로 커서를 움직입니다.
5. 공의 중심에서 공 반지름 + 42px 이내일 때 주먹을 쥐면 공을 잡을 수 있습니다.

> 카메라 접근은 보안상 HTTPS 또는 localhost 환경에서만 허용됩니다.

## 조작 방법

- 손바닥 중앙: 게임 커서 이동
- 주먹 쥐기: 공 하나 잡기
- 주먹을 계속 쥐고 있으면 추가로 잡히지 않습니다. 손을 폈다가 다시 주먹을 쥐어야 합니다.
- 제한 시간: 30초

## 사용 기술

- HTML / CSS / JavaScript
- MediaPipe Tasks Vision - Hand Landmarker

MediaPipe 모델과 WASM 파일은 CDN 및 Google Cloud Storage에서 불러옵니다.
