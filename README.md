# Catch the Ball

MediaPipe 손 인식을 이용해 손으로 공을 잡는 간단한 웹 게임입니다.

## 실행 방법

1. 저장소를 내려받습니다.
2. 로컬 웹 서버 또는 GitHub Pages처럼 HTTPS가 지원되는 환경에서 실행합니다.
3. 페이지에서 **카메라 시작하기**를 누르고 카메라 권한을 허용합니다.
4. 손을 카메라에 보여주고 검지와 엄지를 붙여 공을 잡습니다.

> 카메라 접근은 보안상 HTTPS 또는 localhost 환경에서만 허용됩니다.

## 조작 방법

- 검지 끝 위치: 게임 커서 이동
- 엄지와 검지 붙이기: 공 잡기
- 제한 시간: 30초

## 사용 기술

- HTML / CSS / JavaScript
- MediaPipe Tasks Vision - Hand Landmarker

MediaPipe 모델과 WASM 파일은 CDN 및 Google Cloud Storage에서 불러옵니다.