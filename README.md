# Catch the Ball

MediaPipe 손 인식을 이용해 손바닥으로 공을 잡는 간단한 웹 게임입니다.

## 실행 방법

1. 저장소를 내려받습니다.
2. 로컬 웹 서버 또는 GitHub Pages처럼 HTTPS가 지원되는 환경에서 실행합니다.
3. 페이지에서 **카메라 시작하기**를 누르고 카메라 권한을 허용합니다.
4. 손바닥을 카메라에 보여주고 화면에서 손바닥을 움직여 공을 잡습니다.

> 카메라 접근은 보안상 HTTPS 또는 localhost 환경에서만 허용됩니다.

## 조작 방법

- 손바닥 중앙 위치: 게임 커서 이동
- 손바닥 커서로 공에 가까이 다가가기: 공 잡기
- 제한 시간: 30초

공은 이전보다 크고 천천히 나타나며, 손바닥 주변의 넓은 범위에서 잡힙니다.

## 사용 기술

- HTML / CSS / JavaScript
- MediaPipe Tasks Vision - Hand Landmarker

MediaPipe 모델과 WASM 파일은 CDN 및 Google Cloud Storage에서 불러옵니다.
