# 스트레칭·운동 타이머 (단일 파일 PWA)

GitHub Pages로 배포되는 휴대폰용 운동·스트레칭 타이머. 사용자는 비바(고등학교 윤리 교사)이며 한국어로 소통한다.

## 파일 구성
- `index.html`: 앱 전체(HTML·CSS·JS). 운동 루틴, 세트 기록, 설정 화면 포함.
- `sw.js`: 서비스 워커. 맨 위 `VERSION`이 캐시 이름이라 숫자를 올려야 휴대폰이 새 파일로 바뀐다.
- `images.js`: 운동 그림 데이터. `STRETCH_IMAGES_VERSION`을 가진다.
- `manifest.webmanifest`, 아이콘 png: 설치용.

## 버전 규칙 (수정할 때마다)
1. `sw.js`의 `VERSION`(예: 'v64')을 한 단계 올린다.
2. `index.html`의 "앱 버전 vNN" 문구를 같은 숫자로 맞춘다.
3. 이미지를 바꾼 경우에만 이미지 버전 네 곳을 같은 숫자로 올린다.
   - `images.js`의 `STRETCH_IMAGES_VERSION`
   - `index.html`의 `IMG_VERSION`
   - `index.html`의 `images.js?v=NN`
   - `sw.js` APP_FILES의 `./images.js?v=NN`

## 코드 구조 메모
- `logDefault(st,setNo,setTotal,sid)`: 세트 기록 화면에 미리 채울 무게·횟수·힌트. 모든 세트가 상단 횟수를 채우면 증량을 제안하되, 무게를 낮춘 세트가 있으면 증량을 보류한다.
- 완료 판정: `R.did`에 실제로 기록한 본 세트를 표시하고, `enough(tally(...))`가 절반 이상일 때만 `markDone`으로 운동 횟수에 넣는다. 마지막 세트·끝내기·그만두기·앱 종료(`settleRun`)에 모두 같은 기준을 쓴다.
- `R.draft`: 세트 완료 전에 고친 무게·횟수. 화면을 다시 그리거나 앱이 꺼져도 유지된다.
- `ALTS`: 기본 운동 이름 → 대체 운동 목록 `[이름, 횟수, perCode, 예상시간, 팁]`.
- `IMGS[루틴id][단계]`, `ALT_IMGS['m:이름' | 'f:이름']`: 운동 그림.
- 바벨: `BARBELL` 정규식에 맞는 운동만 원판 계산을 보여 준다. `settings.bars[운동명]`은 운동별 빈 바 무게(0kg 가능), `settings.bar`는 기본값, `barOf(name)`·`plateText(w,bar)`가 계산한다.
- 근력은 한 루틴 안에서 같은 대체 운동을 두 자리에 쓸 수 없다(기록 이름이 같아 서로 덮어쓴다).
- `sw.js`의 캐시 이름은 `stretch-timer-`로 시작해야 한다. 저장 공간을 같은 주소의 다른 앱과 함께 쓰므로 이 이름으로 시작하는 캐시만 지운다.

## 배포
```
git add -A && git commit -m "vNN: 내용" && git pull --rebase && git push
```
커밋 메시지 끝에는 세션이 알려 준 attribution 줄을 붙인다.

## 작업 방식
- 답변은 간결한 한국어로 쓰고, 대명사 대신 가리키는 대상을 직접 쓴다.
- 파일명은 줄이지 않고 설명적으로 유지한다.
- 릴리스 후에는 항상 안내한다: 앱을 두 번 새로고침하고, 설정 화면의 "앱 버전 vNN"을 확인할 것. 실제 휴대폰에서는 테스트하지 못했다는 점도 밝힌다.
- jsdom 테스트에서는 스크립트 내부 함수에 접근할 수 없으므로, 로직은 해당 부분을 떼어 낸 node 스크립트로 확인한다.
