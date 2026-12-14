# 조효정 포트폴리오

HTML, CSS, JavaScript만으로 만든 반응형 포트폴리오 웹사이트입니다. 라이브러리 없이 시맨틱 태그로 구조를 만들고, CSS 변수·Flexbox·Grid·미디어 쿼리로 반응형 레이아웃과 다크 모드를 구현했으며, JavaScript로 GitHub API에서 실제 저장소 목록을 불러와 프로젝트 카드로 보여줍니다.

## 사용 기술

- HTML5: 시맨틱 태그(header, nav, main, section, article, footer)
- CSS3: CSS 변수, Flexbox, Grid, 미디어 쿼리(모바일 퍼스트)
- JavaScript ES6+: 화살표 함수, 템플릿 리터럴, 구조 분해 할당, fetch, async/await, localStorage, IntersectionObserver
- GitHub API: 저장소 목록 조회
- GitHub Pages: 배포

## 배포 주소

https://gippm00.github.io/codyssey-self-introduce/

## 주요 기능

- 반응형 레이아웃: 모바일 햄버거 메뉴, 768px·1024px 미디어 쿼리
- 다크 모드: 버튼으로 전환하고 localStorage에 저장해 새로고침해도 유지
- 부드러운 스크롤과 스크롤 애니메이션(IntersectionObserver)
- GitHub API 프로젝트 카드: 로딩·성공·에러(다시 시도)·빈 상태 4가지 화면
- 연락 폼 유효성 검사: 이름·이메일 형식·메시지 확인과 에러 메시지 표시

## 기준값

- 맨 위로 버튼 표시: 스크롤 300px 초과
- 헤더 배경 표시: 스크롤 60px 초과
- 스크롤 애니메이션 threshold: 0.2

## 스크린샷

### 데스크톱

![데스크톱 스크린샷](images/screenshot-desktop.png)

### 모바일

![모바일 스크린샷](images/screenshot-mobile.png)
