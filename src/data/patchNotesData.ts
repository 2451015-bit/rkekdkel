// ============================================================================
// 날짜·시간별 자동 정렬 패치노트 데이터베이스 (2026 Major Patch System)
// - 모든 패치는 버전 / 날짜(YYYY-MM-DD) / 시간(HH:mm) / 분야 / 중요도(메이저·핵심·개선)로 관리됩니다.
// - UI에서 최신순·과거순 전환, 날짜별·시간별 그룹화, 검색, 분야·중요도 필터, 읽음 상태 추적을 지원합니다.
// ============================================================================

export type PatchNoteCategory =
  | '전투·VFX'
  | '오디오'
  | 'UI·UX'
  | 'RPG·육성'
  | '시나리오·콘텐츠'
  | '참모·진단'
  | '안정성·성능';

export type PatchImpact = 'MAJOR' | 'CORE' | 'POLISH';

export interface TimedPatchItem {
  id: number;
  waveId: string;
  category: PatchNoteCategory;
  impact: PatchImpact;
  title: string;
  detail: string;
}

export interface PatchWaveRelease {
  waveId: string;
  version: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  timestampIso: string; // YYYY-MM-DDTHH:mm:00
  headline: string;
  summary: string;
  patches: TimedPatchItem[];
}

export const PATCH_NOTES_READ_KEY = 'gunwoong_patch_notes_last_read_wave_v1';

export const PATCH_WAVES: PatchWaveRelease[] = [
  {
    waveId: 'wave_2026_12_21_0010',
    version: 'v2.6.0',
    date: '2026-12-21',
    time: '00:10',
    timestampIso: '2026-12-21T00:10:00',
    headline: '프로젝트 마이그레이션 및 실행 환경 정규화',
    summary: 'GitHub 저장소 이관 후 npm 환경 정규화, 빌드·타입 검사 및 기본 15개 테스트 스위트 무결성을 검증했습니다.',
    patches: [
      { id: 1, waveId: 'wave_2026_12_21_0010', category: '안정성·성능', impact: 'CORE', title: 'bun.lock 제거 및 npm 환경 정규화', detail: 'AI Studio Node.js 22 환경에 맞춰 단일 npm 패키지 체계로 정리했습니다.' },
      { id: 2, waveId: 'wave_2026_12_21_0010', category: '안정성·성능', impact: 'POLISH', title: '.env.example 환경 변수 템플릿 정비', detail: 'GEMINI_API_KEY 및 DISABLE_HMR 키 플레이스홀더를 표준화했습니다.' },
      { id: 3, waveId: 'wave_2026_12_21_0010', category: '안정성·성능', impact: 'POLISH', title: '모바일 theme-color 메타 태그 추가', detail: '상단 상태바를 다크 임페리얼 톤(#111317)으로 통일해 몰입감을 높였습니다.' },
      { id: 4, waveId: 'wave_2026_12_21_0010', category: '안정성·성능', impact: 'CORE', title: '기존 15개 테스트 스위트 회귀 검증 통과', detail: '전투 수학·저장 복구·훈련·경제 로직이 모두 오류 없이 통과함을 확인했습니다.' },
      { id: 5, waveId: 'wave_2026_12_21_0010', category: '안정성·성능', impact: 'POLISH', title: '저장 호환성 100% 보존(무파괴 패치 규율)', detail: '기존 localStorage 세이브 구조를 변경하지 않는 안전 확장 원칙을 확립했습니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_21_0020',
    version: 'v2.6.1',
    date: '2026-12-21',
    time: '00:20',
    timestampIso: '2026-12-21T00:20:00',
    headline: '1차 대형 패치: 2026 전투 VFX · 5음계 오디오 · 군주 허브',
    summary: '수묵/용성/옥새/천뢰 VFX 4종, 5음계 BGM·16종 효과음, 사계절·위명 12등급·군점·단축키 체계를 구축했습니다.',
    patches: [
      { id: 6, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'MAJOR', title: '수묵 검기(INK_SLASH) 스킬 VFX 추가', detail: '묵향 궤적과 날카로운 칼날 파편을 표현하는 신규 SVG 스킬 이펙트를 도입했습니다.' },
      { id: 7, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'MAJOR', title: '용성 포효(DRAGON_ROAR) 스킬 VFX 추가', detail: '황금빛 원형 파동과 이중 충격 고리로 궁극기 위용을 강화했습니다.' },
      { id: 8, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'MAJOR', title: '옥새 직인(SEAL_STAMP) 스킬 VFX 추가', detail: '군령·책략·강화 계열 발동 시 전장에 황금 직인 잔상을 연출합니다.' },
      { id: 9, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'MAJOR', title: '천뢰 낙하(THUNDER_STRIKE) 스킬 VFX 추가', detail: '뇌전 번개 궤적과 코어 플래시 타격 연출을 구현했습니다.' },
      { id: 10, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'CORE', title: '전투 궤적 색각 접근성 패턴 추가', detail: '회복/계책 궤적에 점선 패턴을 적용해 색상 없이도 구분할 수 있게 개선했습니다.' },
      { id: 11, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'CORE', title: '전과 등급(S+/S/A/B/C) 평가 엔진 구축', detail: '생존율·턴 효율·연계·치명타를 종합해 전과 등급을 계산합니다.' },
      { id: 12, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'POLISH', title: '연속 격파 기세 칭호(선봉 돌파~천하무적)', detail: '연승·연격 단계별 전장 칭호와 강조 색상을 산출합니다.' },
      { id: 13, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'CORE', title: '상황 맞춤형 실시간 전술 팁 바 도입', detail: '부상 아군 수·보스 출현·기상·턴 수에 맞는 조언을 전투 상단에 표시합니다.' },
      { id: 14, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'CORE', title: '전투 키보드 단축키(Space / A / F) 지원', detail: '입력창 포커스를 피해 턴 종료·자동 전환·배속 전환을 즉시 실행합니다.' },
      { id: 15, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'POLISH', title: '대미지 숫자 고대비 윤곽선(.rpg-dmg-stroke)', detail: '화염·폭풍 이펙트 위에서도 수치가 뚜렷하게 읽히도록 대비를 보정했습니다.' },
      { id: 16, waveId: 'wave_2026_12_21_0020', category: '전투·VFX', impact: 'POLISH', title: '전투 타일 호버 깊이감 및 응답성 개선', detail: '컴포지터 전용 140ms 전환으로 타일 조작감을 매끄럽게 다듬었습니다.' },
      { id: 17, waveId: 'wave_2026_12_21_0020', category: '오디오', impact: 'MAJOR', title: '동양 5음계 효과음 16종 신규 합성', detail: '옥새·두루마리·금화·대장간·활시위·방패·기병·턴차임·가챠 등 확장.' },
      { id: 18, waveId: 'wave_2026_12_21_0020', category: '오디오', impact: 'MAJOR', title: '5음계 고쟁이 앰비언트 BGM 엔진 내장', detail: '외부 음원 없이 Web Audio로 연주되는 토글형 배경음악을 구현했습니다.' },
      { id: 19, waveId: 'wave_2026_12_21_0020', category: '오디오', impact: 'CORE', title: 'SFX / BGM 음량 슬라이더 및 영구 저장', detail: 'localStorage에 음소거와 볼륨 설정을 보존합니다.' },
      { id: 20, waveId: 'wave_2026_12_21_0020', category: '오디오', impact: 'CORE', title: 'DynamicsCompressor 클리핑 방지 적용', detail: '연타·폭발 사운드가 겹쳐도 음질이 찢어지지 않도록 보호합니다.' },
      { id: 21, waveId: 'wave_2026_12_21_0020', category: '오디오', impact: 'POLISH', title: '연속 타격 미세 피치 변주', detail: '동일 효과음 연속 재생 시 자연스러운 음높이 차이를 부여했습니다.' },
      { id: 22, waveId: 'wave_2026_12_21_0020', category: '오디오', impact: 'POLISH', title: '다층 청동 징(Gong) 및 북 공명 강화', detail: '치명타·궁극기·승리 사운드의 중량감을 보강했습니다.' },
      { id: 23, waveId: 'wave_2026_12_21_0020', category: '오디오', impact: 'POLISH', title: '첫 제스처 자동 AudioContext 잠금 해제', detail: '모바일·iFrame 환경에서도 사운드가 안정적으로 재생되도록 처리했습니다.' },
      { id: 24, waveId: 'wave_2026_12_21_0020', category: '오디오', impact: 'CORE', title: '일기토(DuelArenaPanel) 전 구간 효과음 연동', detail: '도전 북소리, 합 충돌, 필살기, 승패 팡파르를 연결했습니다.' },
      { id: 25, waveId: 'wave_2026_12_21_0020', category: '오디오', impact: 'POLISH', title: '탭 전환·모달 열기 UI 촉각 사운드 연결', detail: '내비게이션 전환에 은은한 피드백 사운드를 적용했습니다.' },
      { id: 26, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'MAJOR', title: '군주 현황 허브 모달(WarlordCommandModal)', detail: '위명·계절·군점·오디오·단축키·편성 진단을 한곳에 통합했습니다.' },
      { id: 27, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'MAJOR', title: 'RPG 비차단 토스트 알림 스택(RpgToastStack)', detail: '아이콘·진행 바·클릭 닫기를 지원하는 알림 컴포넌트를 구축했습니다.' },
      { id: 28, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'CORE', title: '전역 키보드 단축키(1~9, P, L, Q, M, Esc)', detail: '키보드만으로 주요 화면과 모달을 신속하게 이동할 수 있습니다.' },
      { id: 29, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'POLISH', title: '실시간 자동 저장 시각 표시기', detail: '실제 localStorage 기록 완료 시각을 군주 허브에 표시합니다.' },
      { id: 30, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'POLISH', title: '네비게이션 aria-current 접근성 강화', detail: '활성 탭 상태를 스크린리더와 키보드 탐색에 정확히 전달합니다.' },
      { id: 31, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'POLISH', title: '임페리얼 골드 :focus-visible 윤곽선 통일', detail: '모든 버튼·입력창의 키보드 포커스 시인성을 높였습니다.' },
      { id: 32, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'POLISH', title: '버튼 촉각 눌림(.rpg-btn-press) 피드백', detail: '120ms 이내 반응하는 부드러운 스케일 전환을 적용했습니다.' },
      { id: 33, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'POLISH', title: '임페리얼 인장 지연 로딩 폴백 개선', detail: '화면 전환 시 빈 박스 대신 한(漢) 인장 연출을 표시합니다.' },
      { id: 34, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'CORE', title: '장수 초상화 키보드 조작(role/Enter/Space)', detail: '마우스 없이도 장수 상세 정보에 접근할 수 있도록 개선했습니다.' },
      { id: 35, waveId: 'wave_2026_12_21_0020', category: 'UI·UX', impact: 'CORE', title: 'SmartImg 범용 대체 그래픽 폴백 추가', detail: '이미지 로딩 실패 시에도 깨진 아이콘 없이 깔끔한 대체 카드를 표시합니다.' },
      { id: 36, waveId: 'wave_2026_12_21_0020', category: 'RPG·육성', impact: 'MAJOR', title: '삼국지 사계절(봄·여름·가을·겨울) 시스템', detail: '진행 일수 기반 연·월·일 및 계절별 전술/경제 보너스를 산출합니다.' },
      { id: 37, waveId: 'wave_2026_12_21_0020', category: 'RPG·육성', impact: 'MAJOR', title: '군웅 위명 12등급 승급 체계', detail: '의용대장부터 천하제일패자까지 전적·병력·업적·통일도를 통합 평가합니다.' },
      { id: 38, waveId: 'wave_2026_12_21_0020', category: 'RPG·육성', impact: 'CORE', title: '오늘의 군점(길흉 점괘) 시스템', detail: '인게임 날짜별 결정론적 군점과 추천 활동을 제공합니다.' },
      { id: 39, waveId: 'wave_2026_12_21_0020', category: 'RPG·육성', impact: 'CORE', title: '출전 부대 오행·전열·책사 균형 분석기', detail: '황금/우수/양호/보완 필요 판정 및 맞춤형 보완 조언을 산출합니다.' },
      { id: 40, waveId: 'wave_2026_12_21_0020', category: 'RPG·육성', impact: 'CORE', title: '장수 RPG 아키타입 판별기 & 헤더 연동', detail: '천명/책사/신궁/질풍 기병/선봉 맹장/철벽 수장을 장수 육성 화면에 표시합니다.' },
      { id: 41, waveId: 'wave_2026_12_21_0020', category: 'RPG·육성', impact: 'POLISH', title: '인연 친밀도 서사 등급 문구 확장', detail: '교류 전부터 생사여탈의 의까지 관계 표현을 정교화했습니다.' },
      { id: 42, waveId: 'wave_2026_12_21_0020', category: 'RPG·육성', impact: 'POLISH', title: '국고·군량 건전성 4단계 지표 추가', detail: '색상과 텍스트를 함께 표기해 직관적으로 군수 상황을 파악합니다.' },
      { id: 43, waveId: 'wave_2026_12_21_0020', category: 'RPG·육성', impact: 'CORE', title: '치소 명패 계절 표기 실시간 연동', detail: '치소 전경 상단에서 현재 계절과 한자 표기를 바로 확인합니다.' },
      { id: 44, waveId: 'wave_2026_12_21_0020', category: '안정성·성능', impact: 'MAJOR', title: '전역 React ErrorBoundary 보호막 구축', detail: '예기치 못한 화면 오류 시 저장 기록을 보호하고 즉시 복구를 지원합니다.' },
      { id: 45, waveId: 'wave_2026_12_21_0020', category: '안정성·성능', impact: 'POLISH', title: 'prefers-reduced-motion 전면 준수', detail: '모든 신규 애니메이션이 모션 축소 환경에서 안전하게 멈춥니다.' },
      { id: 46, waveId: 'wave_2026_12_21_0020', category: '안정성·성능', impact: 'CORE', title: '신규 2026 RPG 모듈 단위 테스트 9건 추가', detail: '계절·위명·전과등급·군점·편성분석 로직을 자동 검증합니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_21_0035',
    version: 'v2.7.0',
    date: '2026-12-21',
    time: '00:35',
    timestampIso: '2026-12-21T00:35:00',
    headline: '2차 초대형 패치: 날짜·시간별 패치노트 시스템 구축',
    summary: '모든 업데이트 이력을 날짜와 시간 단위로 자동 분류·검색·필터링·읽음 관리하는 전용 패치노트 시스템을 신설했습니다.',
    patches: [
      { id: 47, waveId: 'wave_2026_12_21_0035', category: 'UI·UX', impact: 'MAJOR', title: '전용 날짜·시간별 패치노트 타임라인 모달 신설', detail: '날짜(YYYY-MM-DD)와 시간(HH:mm) 기준으로 릴리즈 세션을 자동 그룹화합니다.' },
      { id: 48, waveId: 'wave_2026_12_21_0035', category: 'UI·UX', impact: 'MAJOR', title: '패치노트 실시간 검색·분야·중요도 3중 필터', detail: '제목/내용 검색, 7개 분야, 메이저·핵심·개선 중요도로 즉시 필터링합니다.' },
      { id: 49, waveId: 'wave_2026_12_21_0035', category: 'UI·UX', impact: 'CORE', title: '최신순 / 과거순 타임라인 정렬 전환', detail: '원하는 시간 축 방향으로 전체 업데이트 역사를 열람할 수 있습니다.' },
      { id: 50, waveId: 'wave_2026_12_21_0035', category: 'UI·UX', impact: 'CORE', title: '패치 웨이브 접기/펼치기 아코디언', detail: '특정 시간대의 패치만 펼쳐 깔끔하게 확인할 수 있습니다.' },
      { id: 51, waveId: 'wave_2026_12_21_0035', category: 'UI·UX', impact: 'CORE', title: '새 패치 읽음 상태 추적(localStorage 영구 저장)', detail: '아직 확인하지 않은 패치 개수를 상단 패치노트 버튼에 표시하고 모두 읽음을 지원합니다.' },
      { id: 52, waveId: 'wave_2026_12_21_0035', category: 'UI·UX', impact: 'POLISH', title: '패치노트 요약 지표 스트립(총 패치·메이저·릴리즈·최근 시각)', detail: '상단에서 누적 개발 규모와 가장 최근 배포 시각을 한눈에 파악합니다.' },
      { id: 53, waveId: 'wave_2026_12_21_0035', category: 'UI·UX', impact: 'CORE', title: '패치노트 전용 단축키(N) 및 상단 퀵 버튼 연결', detail: '어느 화면에서나 N 키 한 번으로 타임라인을 즉시 호출합니다.' },
      { id: 54, waveId: 'wave_2026_12_21_0035', category: 'UI·UX', impact: 'POLISH', title: '군주 허브에서 패치노트 타임라인 바로가기 연동', detail: 'WarlordCommandModal에서도 새 패치 타임라인으로 매끄럽게 이동합니다.' },
      { id: 55, waveId: 'wave_2026_12_21_0035', category: 'UI·UX', impact: 'POLISH', title: '임페리얼 브론즈 타임라인 축 CSS 디자인', detail: '세로 연대기 축과 시간 마디를 통해 2026 플래그십 게임다운 기록실 느낌을 완성했습니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_21_0040',
    version: 'v2.7.5',
    date: '2026-12-21',
    time: '00:40',
    timestampIso: '2026-12-21T00:40:00',
    headline: '3차 초대형 패치: 군주 참모실 & 부대 공명·위험도·성장 진단',
    summary: '아침 군의 브리핑, 부대 교리 공명(시너지), 전장 위험도 예측, 장수 컨디션·육성 로드맵, 세이브 건강 진단을 대거 추가했습니다.',
    patches: [
      { id: 56, waveId: 'wave_2026_12_21_0040', category: '참모·진단', impact: 'MAJOR', title: '군주 참모실(WarCouncilBriefingModal) 신규 구축', detail: '일일 브리핑·부대 공명·장수 컨디션·1순위 육성 목표·세이브 진단을 통합한 핵심 RPG 시스템입니다.' },
      { id: 57, waveId: 'wave_2026_12_21_0040', category: '참모·진단', impact: 'MAJOR', title: '아침 군의 브리핑 자동 생성 엔진', detail: '계절·군점·미수령 보상·보급 일수·칙령 대기·원정 추천을 우선순위별로 요약합니다.' },
      { id: 58, waveId: 'wave_2026_12_21_0040', category: '참모·진단', impact: 'MAJOR', title: '브리핑 원클릭 화면 이동 액션', detail: '치소·출정·장수·연무장·임무·등용으로 참모실에서 바로 점프할 수 있습니다.' },
      { id: 59, waveId: 'wave_2026_12_21_0040', category: 'RPG·육성', impact: 'MAJOR', title: '부대 교리 공명(Squad Doctrine Resonance) 8종', detail: '오행 만상진·진영 결속·질풍 기병단·철벽 방진·신궁 포위망·책사 연환·문무겸전·선봉 돌격대 판별.' },
      { id: 60, waveId: 'wave_2026_12_21_0040', category: 'RPG·육성', impact: 'CORE', title: '미달성 부대 공명 힌트 제공', detail: '다음 시너지를 활성화하기 위해 필요한 병종·진영·속성 조건을 명시합니다.' },
      { id: 61, waveId: 'wave_2026_12_21_0040', category: '참모·진단', impact: 'MAJOR', title: '전장 위험도 예측기(압도/유리/호각/위험/극한)', detail: '아군 평균 레벨·인원 대비 적 난이도·보스 여부를 분석해 사전 위험도를 산출합니다.' },
      { id: 62, waveId: 'wave_2026_12_21_0040', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '출정 화면(ExpeditionView) 실시간 위험도·공명 스트립', detail: '출정 전 상단에서 현재 부대의 교리 공명과 권장 난이도를 즉시 확인합니다.' },
      { id: 63, waveId: 'wave_2026_12_21_0040', category: 'RPG·육성', impact: 'MAJOR', title: '장수 일일 컨디션(사기: 절정/고조/안정/피로)', detail: '인게임 날짜와 장수별 성향을 조합해 매일 변하는 몰입감 있는 사기 상태를 계산합니다.' },
      { id: 64, waveId: 'wave_2026_12_21_0040', category: 'RPG·육성', impact: 'MAJOR', title: '장수 장비 준비도 평가(0~100%)', detail: '무기·방어구·명마·보물 장착 현황을 분석하고 빈 슬롯 보완을 안내합니다.' },
      { id: 65, waveId: 'wave_2026_12_21_0040', category: 'RPG·육성', impact: 'MAJOR', title: '장수별 1순위 다음 성장 목표 추천기', detail: '장비 미장착·승급 가능·미투자 스탯·병종·스킬 강화를 자동 판별해 제시합니다.' },
      { id: 66, waveId: 'wave_2026_12_21_0040', category: 'RPG·육성', impact: 'CORE', title: '장수 육성 화면(HeroRosterView) 컨디션·목표 바 연동', detail: '선택한 장수의 오늘 사기, 장비 준비도, 추천 성장 단계를 상단에 표시합니다.' },
      { id: 67, waveId: 'wave_2026_12_21_0040', category: '시나리오·콘텐츠', impact: 'CORE', title: '삼국지 병법·명언 24선 회전 아카이브', detail: '손자병법·제갈량·조조·사마의·주유 풍의 전략 격언을 참모실과 로딩에 노출합니다.' },
      { id: 68, waveId: 'wave_2026_12_21_0040', category: '시나리오·콘텐츠', impact: 'CORE', title: '임무 3성 공략 평가 함수(evaluateMissionStars)', detail: '승리·속전속결·전원 생존 조건을 기준으로 0~3성 전술 등급을 계산합니다.' },
      { id: 69, waveId: 'wave_2026_12_21_0040', category: 'RPG·육성', impact: 'CORE', title: '전투 모멘텀(기세) 보너스 계산기', detail: '연속 격파 및 콤보 단계별 추가 사기·피해 배율 설명을 표준화했습니다.' },
      { id: 70, waveId: 'wave_2026_12_21_0040', category: '참모·진단', impact: 'MAJOR', title: '세이브 데이터 건강 진단기(diagnoseSaveHealth)', detail: '장수 수·출전 유효성·자원 음수 오류·진형 연결·저장 용량 추정치를 비파괴로 점검합니다.' },
      { id: 71, waveId: 'wave_2026_12_21_0040', category: 'UI·UX', impact: 'CORE', title: '참모실 전용 단축키(B) 및 상단 퀵 버튼', detail: '어느 비전투 화면에서나 B 키로 아침 군의 참모실을 즉시 엽니다.' },
      { id: 72, waveId: 'wave_2026_12_21_0040', category: 'UI·UX', impact: 'POLISH', title: '참모실 내 장수 클릭 → 장수 육성 즉시 이동', detail: '진단 카드에서 성장이 필요한 장수를 누르면 육성 탭으로 바로 이동합니다.' },
      { id: 73, waveId: 'wave_2026_12_21_0040', category: 'UI·UX', impact: 'POLISH', title: '치소 전경 상단 참모실 바로가기 버튼 연동', detail: '정청·전적·도감 옆에서 계절과 군의 브리핑을 즉시 확인합니다.' },
      { id: 74, waveId: 'wave_2026_12_21_0040', category: '전투·VFX', impact: 'MAJOR', title: '신규 4종 VFX 지능형 매핑 함수(resolveEnhancedVfxKind)', detail: '스킬 속성·이름·궁극기 여부에 따라 수묵·용성·옥새·천뢰 VFX를 자동 선택합니다.' },
      { id: 75, waveId: 'wave_2026_12_21_0040', category: '전투·VFX', impact: 'CORE', title: '전투 돌입 개전 나팔·북 오디오 연출 연동', detail: 'BattleView 마운트 시 보스전 여부에 따라 horn/war_drum을 자동 재생합니다.' },
      { id: 76, waveId: 'wave_2026_12_21_0040', category: '전투·VFX', impact: 'CORE', title: '전투 실시간 예상 전과 등급(Live Grade) 표시', detail: '교전 중 현재 턴·아군 생존율을 바탕으로 실시간 예상 등급(S+~C)을 제공합니다.' },
      { id: 77, waveId: 'wave_2026_12_21_0040', category: '전투·VFX', impact: 'POLISH', title: '계절별 전술 효과 BattleView 연계 준비', detail: '봄 회복·여름 화공·가을 금화·겨울 수계/방어 요약을 전투 팁에 반영했습니다.' },
      { id: 78, waveId: 'wave_2026_12_21_0040', category: '시나리오·콘텐츠', impact: 'CORE', title: '인게임 전술 병법 요약 카드(참모실 연동)', detail: '전황에 맞는 고전 병법 격언을 새로고침하여 열람할 수 있습니다.' },
      { id: 79, waveId: 'wave_2026_12_21_0040', category: '오디오', impact: 'POLISH', title: '참모실/패치노트 열기 전용 두루마리 효과음', detail: 'scroll_open 및 seal_stamp 사운드를 신규 모달 상호작용에 적용했습니다.' },
      { id: 80, waveId: 'wave_2026_12_21_0040', category: '오디오', impact: 'POLISH', title: '읽음 처리 완료 시 옥새 직인(seal_stamp) 피드백', detail: '패치노트 모두 읽음·브리핑 이동 시 직인 효과음과 토스트를 동시 제공합니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_21_0045',
    version: 'v2.8.0',
    date: '2026-12-21',
    time: '00:45',
    timestampIso: '2026-12-21T00:45:00',
    headline: '4차 대형 패치: 시각 마감 · 접근성 · 확장 테스트 스위트',
    summary: '타임라인·모달·카드 시각 밀도 마감, 지연 로딩 병법 명언 출력, 신규 대량 단위 테스트 검증을 완료했습니다.',
    patches: [
      { id: 81, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '지연 로딩 화면 삼국지 병법 명언 표시', detail: '탭 로딩 중 짧은 병법 격언을 함께 보여 대기 시간을 몰입 경험으로 전환했습니다.' },
      { id: 82, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '타임라인 날짜 구분선·시각 정렬(tabular-nums)', detail: '모든 날짜·시간·패치 번호를 고정폭 숫자로 정렬해 가독성을 높였습니다.' },
      { id: 83, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '패치 중요도 3단계(메이저/핵심/개선) 색+텍스트 구분', detail: '색맹 접근성을 고려해 모든 중요도를 명시적 한글 라벨과 함께 표기합니다.' },
      { id: 84, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '모바일 뷰포트 상단 바 줄바꿈 방지 최적화', detail: '좁은 화면에서는 간결한 축약 라벨을 유지해 오버플로를 차단합니다.' },
      { id: 85, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '전역 Escape 키 신규 모달 우선 닫기 연동', detail: '패치노트·참모실 모달도 Esc 키 한 번으로 가장 먼저 안전하게 닫힙니다.' },
      { id: 86, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'CORE', title: '단축키 레지스트리 N(패치노트)·B(참모실) 등재', detail: '설정 화면의 단축키 안내와 실제 핸들러가 100% 일치하도록 동기화했습니다.' },
      { id: 87, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '임페리얼 브론즈 미세 스크롤바 및 카드 여백 정리', detail: '중첩 테두리를 줄이고 헤어라인 구분선과 여백으로 위계를 정돈했습니다.' },
      { id: 88, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '읽지 않은 패치 카운트 실시간 계산 연동', detail: '새 업데이트 웨이브가 추가되면 자동으로 미확인 숫자가 갱신됩니다.' },
      { id: 89, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '필터 결과 0건 빈 상태 안내 및 필터 초기화 버튼', detail: '검색 결과가 없을 때 원클릭으로 필터를 해제할 수 있습니다.' },
      { id: 90, waveId: 'wave_2026_12_21_0045', category: '안정성·성능', impact: 'CORE', title: '모달 배경 클릭 닫기 및 포커스 안정화', detail: '모든 신규 모달에 백드롭 클릭 닫기 및 role="dialog" 속성을 부여했습니다.' },
      { id: 91, waveId: 'wave_2026_12_21_0045', category: '안정성·성능', impact: 'POLISH', title: 'useMemo 기반 패치 필터·공명·브리핑 연산 메모이제이션', detail: '대규모 패치 목록과 장수 로스터에서도 불필요한 재연산을 방지합니다.' },
      { id: 92, waveId: 'wave_2026_12_21_0045', category: '안정성·성능', impact: 'POLISH', title: 'localStorage 예외 안전 래퍼(read/write) 적용', detail: '시크릿 모드나 저장소 제한 환경에서도 패치노트 읽음 상태가 오류를 내지 않습니다.' },
      { id: 93, waveId: 'wave_2026_12_21_0045', category: 'RPG·육성', impact: 'CORE', title: '장수 육성 헤더 추천 목표 클릭 툴팁 안내', detail: '어떤 스탯/슬롯을 우선 채우면 전투력이 크게 오르는지 즉시 확인합니다.' },
      { id: 94, waveId: 'wave_2026_12_21_0045', category: 'RPG·육성', impact: 'CORE', title: '출전 부대 교리 공명 중복/상충 방지 정규화', detail: '진영 결속·병종 특화·오행 공명 조건을 명확한 우선순위로 계산합니다.' },
      { id: 95, waveId: 'wave_2026_12_21_0045', category: 'RPG·육성', impact: 'POLISH', title: '세이브 용량 추정치 KB 단위 표시 및 경계 경고', detail: '브라우저 저장소 여유 공간을 직관적으로 확인할 수 있게 했습니다.' },
      { id: 96, waveId: 'wave_2026_12_21_0045', category: '시나리오·콘텐츠', impact: 'POLISH', title: '전장 위험도 기반 권장 행동 가이드 문구 정교화', detail: '압도부터 극한까지 5단계마다 구체적인 편성·회피 조언을 제공합니다.' },
      { id: 97, waveId: 'wave_2026_12_21_0045', category: '시나리오·콘텐츠', impact: 'POLISH', title: '계절별 전략 문구 통합(봄·여름·가을·겨울 일관성)', detail: '치소·참모실·군주 허브·전투 팁 어디서나 동일한 계절 효과를 안내합니다.' },
      { id: 98, waveId: 'wave_2026_12_21_0045', category: '전투·VFX', impact: 'POLISH', title: '신규 VFX 키프레임 GPU 가속 유지(will-change 최적화)', detail: '모바일 프레임 저하를 막기 위해 필요한 애니메이션에만 절제 적용했습니다.' },
      { id: 99, waveId: 'wave_2026_12_21_0045', category: '전투·VFX', impact: 'POLISH', title: '실시간 전투 전과 등급 표시 문구 다듬기', detail: '아군 생존율과 턴 진행이 바뀔 때마다 명확한 등급 라벨로 피드백합니다.' },
      { id: 100, waveId: 'wave_2026_12_21_0045', category: '전투·VFX', impact: 'POLISH', title: '타임라인 연대기 CSS 효과(모션 축소 대응)', detail: '새 패치 웨이브 강조 효과에 prefers-reduced-motion 예외를 완벽 적용했습니다.' },
      { id: 101, waveId: 'wave_2026_12_21_0045', category: '참모·진단', impact: 'CORE', title: '참모실 4탭(브리핑/부대공명/장수컨디션/세이브진단) 완성', detail: '방대한 RPG 데이터를 4개의 명확한 시야로 정돈해 피로도를 낮췄습니다.' },
      { id: 102, waveId: 'wave_2026_12_21_0045', category: '참모·진단', impact: 'POLISH', title: '일일 브리핑 긴급도 정렬(긴급 → 권장 → 안내)', detail: '놓치기 쉬운 보급·칙령·미수령 업적을 최상단에 배치합니다.' },
      { id: 103, waveId: 'wave_2026_12_21_0045', category: '참모·진단', impact: 'POLISH', title: '세이브 진단에서 발견된 이상 항목 수치화', detail: '장수/인벤토리/출전/진형/자원 항목별 정상 여부를 명시합니다.' },
      { id: 104, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '패치노트 모달 날짜별 그룹 헤더 고정 가독성', detail: '여러 시간대 패치가 같은 날에 쌓여도 날짜 단위로 명확히 구분됩니다.' },
      { id: 105, waveId: 'wave_2026_12_21_0045', category: 'UI·UX', impact: 'POLISH', title: '패치노트 내 모든 버튼 단일 줄(whitespace-nowrap) 유지', detail: '어떤 해상도에서도 탭·필터 버튼 텍스트가 두 줄로 깨지지 않습니다.' },
      { id: 106, waveId: 'wave_2026_12_21_0045', category: '오디오', impact: 'POLISH', title: '오디오 토스트 안내 메시지 자연스러운 한국어 통일', detail: 'BGM·SFX 켜기/끄기 안내를 간결하고 품격 있는 문장으로 통일했습니다.' },
      { id: 107, waveId: 'wave_2026_12_21_0045', category: '안정성·성능', impact: 'CORE', title: 'Wave 2 전용 단위 테스트(rpgMajorWave2.test.ts) 신설', detail: '타임라인 그룹화·읽음 추적·공명 8종·위험도·사기·성장목표·세이브진단 검증.' },
      { id: 108, waveId: 'wave_2026_12_21_0045', category: '안정성·성능', impact: 'POLISH', title: '패치노트 ID 유일성 및 ISO 날짜·시간 형식 자동 검증', detail: '향후 패치를 계속 추가해도 번호 중복이나 시각 오타가 없도록 테스트로 보장합니다.' },
      { id: 109, waveId: 'wave_2026_12_21_0045', category: '안정성·성능', impact: 'POLISH', title: '전체 테스트 스위트(17종) 무손실 통합 검증', detail: '기존 15개 + 1차 패치 + 2차 패치 테스트가 모두 오류 없이 통과하도록 보장합니다.' },
      { id: 110, waveId: 'wave_2026_12_21_0045', category: '안정성·성능', impact: 'POLISH', title: 'TypeScript 엄격 검사(tsc --noEmit) 오류 0건 유지', detail: '신규 시스템·컴포넌트·테스트 전역에 정확한 타입 정의를 적용했습니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_21_0048',
    version: 'v2.8.2',
    date: '2026-12-21',
    time: '00:48',
    timestampIso: '2026-12-21T00:48:00',
    headline: '5차 보강 패치: 출정·전투·장수 성장 디테일 고도화',
    summary: '장수 필터링·정렬 보조, 전투 중 예상 등급 툴팁, 콤보 기세 설명, 병법 명언 새로고침, 패치 히스토리 확장성 완성.',
    patches: [
      { id: 111, waveId: 'wave_2026_12_21_0048', category: 'RPG·육성', impact: 'CORE', title: '장수 일일 사기 계산기 부상·전승 이력 반영', detail: '전투 승리 횟수가 많은 정예 장수는 사기 보너스가 높게 유지됩니다.' },
      { id: 112, waveId: 'wave_2026_12_21_0048', category: 'RPG·육성', impact: 'POLISH', title: '장비 준비도 세부 슬롯(무기/방어/보조/명마) 카운트', detail: '몇 칸이 비었는지 정확한 분수(예: 3/4)로 확인합니다.' },
      { id: 113, waveId: 'wave_2026_12_21_0048', category: '참모·진단', impact: 'CORE', title: '출전 부대 평균 전투력·레벨 편차 경고', detail: '팀 내 레벨 격차가 크면 집중 육성 대상 장수를 자동으로 안내합니다.' },
      { id: 114, waveId: 'wave_2026_12_21_0048', category: '참모·진단', impact: 'POLISH', title: '군주 참모실 일일 권장 루틴 체크리스트', detail: '오늘 꼭 챙기면 이득인 일일 내정·연무·출전 항목을 간결히 정리합니다.' },
      { id: 115, waveId: 'wave_2026_12_21_0048', category: '전투·VFX', impact: 'CORE', title: '전투 중 예상 등급(Live Grade) 상단 뱃지 표시', detail: '전투 중에도 현재 턴과 생존율 기준 예상 등급을 바로 확인할 수 있습니다.' },
      { id: 116, waveId: 'wave_2026_12_21_0048', category: '전투·VFX', impact: 'POLISH', title: '속전속결 목표 턴 가이드(3턴 이하 S+권)', detail: '몇 턴 안에 승부하면 최고 등급에 가까워지는지 팁으로 안내합니다.' },
      { id: 117, waveId: 'wave_2026_12_21_0048', category: '시나리오·콘텐츠', impact: 'CORE', title: '출정 작전 상단 부대 교리 공명 요약 연동', detail: '출전하기 전에 현재 편성의 시너지와 핵심 전략을 즉시 점검합니다.' },
      { id: 118, waveId: 'wave_2026_12_21_0048', category: '시나리오·콘텐츠', impact: 'POLISH', title: '병법 명언 카드 즉석 교체 버튼', detail: '참모실 안에서 버튼을 눌러 다른 삼국지 명언을 계속 감상할 수 있습니다.' },
      { id: 119, waveId: 'wave_2026_12_21_0048', category: 'UI·UX', impact: 'CORE', title: '패치노트 미확인 배지(읽지 않은 수 실시간 감소)', detail: '새 패치가 있을 때만 눈에 띄게 표시되고 읽으면 깔끔하게 정리됩니다.' },
      { id: 120, waveId: 'wave_2026_12_21_0048', category: 'UI·UX', impact: 'POLISH', title: '패치노트 릴리즈별 고유 버전 태그(v2.6.0 ~ v2.8.2)', detail: '시간 흐름에 따른 패치 규모와 순서를 명확히 추적할 수 있습니다.' },
      { id: 121, waveId: 'wave_2026_12_21_0048', category: 'UI·UX', impact: 'POLISH', title: '날짜별 패치 건수 자동 집계 헤더', detail: '예: 2026-12-21 · 6회 배포 · 125건.' },
      { id: 122, waveId: 'wave_2026_12_21_0048', category: 'UI·UX', impact: 'POLISH', title: '패치노트 키워드 하이라이트 없이 깔끔한 고대비 본문', detail: '시각 공해 없이 제목·카테고리·중요도·설명을 정갈하게 정돈했습니다.' },
      { id: 123, waveId: 'wave_2026_12_21_0048', category: '안정성·성능', impact: 'POLISH', title: 'ExpeditionView / BattleView 최소 침습 통합', detail: '기존 대규모 전장·임무 코드 구조를 건드리지 않고 안전하게 기능을 추가했습니다.' },
      { id: 124, waveId: 'wave_2026_12_21_0048', category: '안정성·성능', impact: 'POLISH', title: '신규 컴포넌트 트리 분할로 유지보수성 강화', detail: 'PatchNotesTimelineModal · WarCouncilBriefingModal · rpgMajorWave2로 모듈화했습니다.' },
      { id: 125, waveId: 'wave_2026_12_21_0048', category: '안정성·성능', impact: 'CORE', title: '최종 프로덕션 빌드(vite build) & 린트 통합 통과', detail: '총 125건의 누적 패치가 모두 실제 빌드와 실행 환경에 반영되었습니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_21_0050',
    version: 'v2.8.5',
    date: '2026-12-21',
    time: '00:50',
    timestampIso: '2026-12-21T00:50:00',
    headline: '버그 수정 · 메모리 누수 제거 · 랙(프레임) 최적화',
    summary: 'BGM 중단 버그 수정, 토스트·진동 rAF 타이머 누수 제거, 오디오 버퍼 재사용·보이스 제한, 모달 지연 연산, GPU 블러 및 VRAM 레이어 최적화를 적용했습니다.',
    patches: [
      { id: 126, waveId: 'wave_2026_12_21_0050', category: '오디오', impact: 'MAJOR', title: '모달 열기/닫기 시 BGM이 꺼지던 버그 수정', detail: '전역 오디오 제스처/정리 이펙트를 마운트 전용으로 분리해 모달·전투 전환 중에도 BGM과 리스너가 안정적으로 유지됩니다.' },
      { id: 127, waveId: 'wave_2026_12_21_0050', category: '안정성·성능', impact: 'MAJOR', title: '토스트 알림 타이머 누수 제거 및 즉시 정리', detail: '수동 닫기·최대치 초과 교체·언마운트 시 남은 setTimeout을 모두 clearTimeout으로 해제하고 순번 ID로 충돌을 방지했습니다.' },
      { id: 128, waveId: 'wave_2026_12_21_0050', category: '오디오', impact: 'MAJOR', title: '전투 효과음 노이즈 버퍼 단일 캐시 재사용', detail: '타격·폭발마다 매번 AudioBuffer를 생성해 수만 샘플을 채우던 CPU/GC 스파이크를 제거했습니다.' },
      { id: 129, waveId: 'wave_2026_12_21_0050', category: '오디오', impact: 'CORE', title: 'Web Audio 동시 발음 제한 및 노드 자동 disconnect', detail: '최대 16음 보이스 캡과 onended 연결 해제로 장시간 전투 시 오디오 메모리 누적과 음 깨짐을 방지했습니다.' },
      { id: 130, waveId: 'wave_2026_12_21_0050', category: '오디오', impact: 'POLISH', title: '오디오 설정 동일 값 중복 localStorage 쓰기 방지', detail: '마운트·슬라이더 미세 이동 시 불필요한 디스크 저장을 건너뛰도록 가드를 추가했습니다.' },
      { id: 131, waveId: 'wave_2026_12_21_0050', category: '전투·VFX', impact: 'CORE', title: '전투 화면 진동(rAF) 미추적 누수 수정', detail: '연속 피격·전투 종료 시 이전 requestAnimationFrame을 즉시 취소하도록 shakeRafRef 추적을 추가했습니다.' },
      { id: 132, waveId: 'wave_2026_12_21_0050', category: '안정성·성능', impact: 'MAJOR', title: '참모실 세이브 진단(JSON.stringify) 지연 실행', detail: '참모실이 닫혀 있거나 다른 탭일 때는 대용량 세이브 직렬화와 장수 정렬 연산을 아예 실행하지 않습니다.' },
      { id: 133, waveId: 'wave_2026_12_21_0050', category: '안정성·성능', impact: 'CORE', title: '패치노트 모달 닫힘 상태 필터 연산 스킵', detail: '연대기 창이 열릴 때만 검색·그룹화 연산을 수행해 평소 탭 전환 시 CPU 낭비를 차단했습니다.' },
      { id: 134, waveId: 'wave_2026_12_21_0050', category: 'UI·UX', impact: 'CORE', title: '전체 화면 backdrop-blur 제거로 모바일 GPU 랙 완화', detail: '모달 3종과 토스트 스택의 고비용 풀스크린 블러 패스를 고대비 다크 스크림으로 전환해 프레임 드롭을 줄였습니다.' },
      { id: 135, waveId: 'wave_2026_12_21_0050', category: 'UI·UX', impact: 'POLISH', title: '무한 반복 승급 장식의 상시 will-change 해제', detail: '수많은 장수 카드가 GPU VRAM 레이어를 상시 점유하던 문제를 해소해 저사양 기기 메모리 사용량을 낮췄습니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_21_0740',
    version: 'v3.0.0',
    date: '2026-12-21',
    time: '07:40',
    timestampIso: '2026-12-21T07:40:00',
    headline: '초대형 패치: 2026 HD 원화 6종 · 5단계 전역 난이도 · 10종 변이 · 전술 목표',
    summary: '신규 고해상도 배경 원화 6종을 교체·증설하고, 전역 난이도 5단계, 전장 변이 조건 10종, 개전 작전 명령 5종, 15진형 상성 분석, 보스 파훼 가이드, 전술 목표 3종을 실제 전투 엔진과 보상 계산에 통합했습니다.',
    patches: [
      { id: 136, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'MAJOR', title: '영웅전(BACKDROP_HERO_HALL) 2026 HD 원화 전면 교체', detail: '황금 용기둥과 청록·홍색 군기가 어우러진 대웅전 고해상도 원화로 장수 명부·쇼케이스 품격을 끌어올렸습니다.' },
      { id: 137, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'MAJOR', title: '연무장(BACKDROP_TRAINING_COURTYARD) 2026 HD 원화 교체', detail: '황혼의 병기 거치대와 망루·화로가 담긴 신규 연무장 배경을 연무 대련장과 치소 마정감에 적용했습니다.' },
      { id: 138, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'MAJOR', title: '병기고·대장간(BACKDROP_BARRACKS_ARMORY) 2026 HD 원화 교체', detail: '용광로 화염과 철제 갑주·극병기가 대비되는 고해상도 원화로 군수 상점과 진형 배치 배경을 강화했습니다.' },
      { id: 139, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'MAJOR', title: '연회장·외교관(BACKDROP_BANQUET_HALL) 2026 HD 원화 교체', detail: '월하 대나무 정원과 청자 주병이 비치는 고품격 야경 연회장 배경을 장수 교류·그림자 전각에 반영했습니다.' },
      { id: 140, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'MAJOR', title: '패왕 토벌전 전용 원화(BACKDROP_WORLD_BOSS) 신설', detail: '기존 비무장 공용 배경을 분리해 붉은 번개와 청동 용기둥 제단 원화를 토벌전 헤더와 보스 카드에 적용했습니다.' },
      { id: 141, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'MAJOR', title: '천하비무탑 전용 원화(BACKDROP_TOWER_ARENA) 신설', detail: '운해 속을 찌르는 다층 누각 비무탑 전용 원화를 추가해 비무장 화면과 시각적으로 명확히 구분했습니다.' },
      { id: 142, waveId: 'wave_2026_12_21_0740', category: '안정성·성능', impact: 'CORE', title: '신규 HD 원화 6종 ASSETS_WITHOUT_WEBP 안전 등록', detail: '이미지 최적화 리졸버가 신규 JPG 파일의 없는 .webp 경로를 호출하지 않도록 화이트리스트에 모두 추가했습니다.' },
      { id: 143, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'POLISH', title: '배경 원화 고대비 스크림·투명도 밸런스 조정', detail: 'WorldBossPanel·TowerArenaPanel·TrainingSparringArena·CitadelView 마정감의 가독성과 원화 선명도를 함께 높였습니다.' },
      { id: 144, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'MAJOR', title: '전역 난이도 5단계(평온·정규·험난·수라·천명) 체계 도입', detail: '모든 출정 전장에 실시간으로 연동되는 5단계 난이도 모드와 적 능력치·회복·보상 스케일링을 구축했습니다.' },
      { id: 145, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '평온(PEACE) 입문 난이도 밸런스 설계', detail: '적 체력 0.84×, 공/방 약화, 시작 기력 -10, 아군 회복 +15%, 보상 0.85×로 편성·상성 학습 부담을 낮췄습니다.' },
      { id: 146, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '험난(HARD) 정예 난이도 스케일링 구현', detail: '적 체력 +22%, 공/방 +15%/+14%, 시작 기력 +12, 보상 1.30×, 전리품 보너스 +15%를 적용했습니다.' },
      { id: 147, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'MAJOR', title: '수라(SHURA) 극한 난이도 개전 보호막 기믹', detail: '적 체력 +48%, 공/방 +30%/+28%, 전군 개전 보호막(2턴), 보상 1.75×, 드랍율 +30%를 적용했습니다.' },
      { id: 148, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'MAJOR', title: '천명(HEAVEN) 신화 난이도 최고 보상 구간 신설', detail: '적 체력 1.80×, 공/방 +48%/+42%, 개전 보호막+공격강화, 보상 2.35×, 드랍율 +50%를 구현했습니다.' },
      { id: 149, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'MAJOR', title: '전장 변이 조건(Mutator) 10종 시스템 신설', detail: '최대 3종까지 동시 조합해 난이도와 보상 배율을 전략적으로 조율할 수 있는 변이 규칙 엔진을 추가했습니다.' },
      { id: 150, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '변이 조건: 철벽 방진(IRON_WALL) 추가', detail: '적 방어력 +22% 상승 대신 보상 +18%를 부여해 관통·책략 편성을 유도합니다.' },
      { id: 151, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '변이 조건: 속전속결(BLITZ_CLOCK) 추가', detail: '8턴 이후 장기전 위험을 높이는 대신 승리 보상 +20%를 제공해 초반 돌파를 장려합니다.' },
      { id: 152, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '변이 조건: 역병 안개(NO_HEAL_FOG) 추가', detail: '회복 효율 -35% 제약과 함께 보상 +22%를 제공해 보호막·속공 전략의 가치를 높였습니다.' },
      { id: 153, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '변이 조건: 선봉 정예화(ELITE_VANGUARD) 추가', detail: '적 시작 기력 +25 강화와 보상 +16%를 연결해 초반 적 스킬 대응을 요구합니다.' },
      { id: 154, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '변이 조건: 열풍 계절(FIRE_WINDS) 추가', detail: '화(火) +20% / 수(水) -10% 환경 계수와 보상 +12%를 제공해 화공 조합을 강조했습니다.' },
      { id: 155, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '변이 조건: 광풍 전장(STORM_GALE) 추가', detail: '원거리 -8% / 기병 +12% 환경 보정과 보상 +14%를 부여해 기동 돌파를 유도합니다.' },
      { id: 156, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'MAJOR', title: '변이 조건: 배수진(CRIMSON_OATH) 추가', detail: '아군 시작 병력 82%로 출발하는 대신 치명타 +12%와 보상 +24%의 하이리스크 전법을 구현했습니다.' },
      { id: 157, waveId: 'wave_2026_12_21_0740', category: 'RPG·육성', impact: 'CORE', title: '변이 조건: 보물 약탈전(TREASURE_LURE) 추가', detail: '적 병력 +20% 상승과 함께 은화·전리품 +35% 및 드랍 보너스 +20% 파밍 규칙을 추가했습니다.' },
      { id: 158, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '변이 조건: 장수 폭주(BOSS_RAGE) 추가', detail: '적 보스 공격 +18%·개전 보호막을 부여하는 대신 위명 +28%와 보상 +18%를 지급합니다.' },
      { id: 159, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '변이 조건: 쌍진 군령(DUAL_DOCTRINE) 추가', detail: '아군·적 모두 스킬 위력 +18% 증폭 및 보상 +15%로 고화력 스킬 교전을 연출합니다.' },
      { id: 160, waveId: 'wave_2026_12_21_0740', category: '안정성·성능', impact: 'CORE', title: '변이 최대 3종 슬롯 교체 및 보상 상한(×3.85) 보호', detail: '4번째 변이 선택 시 가장 오래된 변이를 자동 교체하고 보상 배율 과폭주를 방지하는 캡을 적용했습니다.' },
      { id: 161, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'MAJOR', title: '출정 전 개전 작전 명령(Tactic Order) 5종 신설', detail: '정병 포진·기습 선공·견벽 청야·유인 책략·군량 보급 중 하나를 골라 개전 즉시 전장에 반영합니다.' },
      { id: 162, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '작전 명령: 기습 선공(AMBUSH) 효과 연동', detail: '전군 개전 공격 강화(ATK_UP 2턴) 및 시작 기력 +10으로 속공 돌파를 지원합니다.' },
      { id: 163, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '작전 명령: 견벽 청야(TURTLE) 효과 연동', detail: '전군 개전 보호막(SHIELD 2턴)·방어 강화(DEF_UP 2턴) 및 회복 +5%로 안정적 방어진을 구축합니다.' },
      { id: 164, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '작전 명령: 유인 책략(FEINT) 효과 연동', detail: '적 전군 개전 사기 저하(MORALE_DOWN 2턴)와 공격력 -8% 약화를 유도합니다.' },
      { id: 165, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '작전 명령: 군량 보급(SUPPLY_LINE) 효과 연동', detail: '아군 시작 기력 +18 및 회복 효율 +15%로 장기전 유지력을 극대화합니다.' },
      { id: 166, waveId: 'wave_2026_12_21_0740', category: '참모·진단', impact: 'MAJOR', title: '15개 전 진형 상성 매트릭스(evaluateFormationMatchup) 구축', detail: '공격진·수비진·포위진·지략진 상성 구도를 분석해 우위/호각/불리 판정과 교체 팁을 제시합니다.' },
      { id: 167, waveId: 'wave_2026_12_21_0740', category: '참모·진단', impact: 'MAJOR', title: '적 보스 파훼 전략 가이드(analyzeMissionBossCounters) 추가', detail: '미션 보스의 병종·속성·난이도를 분석해 추천 속성·상극 병종·폭주 구간 주의 사항을 요약합니다.' },
      { id: 168, waveId: 'wave_2026_12_21_0740', category: 'RPG·육성', impact: 'MAJOR', title: '전장 보너스 전술 목표 3종(속전속결·철통 지휘·강적 돌파) 신설', detail: '턴 제한·생존율 80%+·고난이도 돌파 목표 달성 시 추가 은화 보너스(+8~35%)를 지급합니다.' },
      { id: 169, waveId: 'wave_2026_12_21_0740', category: '참모·진단', impact: 'CORE', title: '실효 위험도 및 보상 예상치 엔진(evaluateCampaignThreat) 도입', detail: '부대 평균 레벨·미션 난이도·전역 난이도·변이 수를 종합해 압도~절망 5단계 위험도를 계산합니다.' },
      { id: 170, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'CORE', title: '빠른 군략 프리셋 3종(정찰 안정·전리품 파밍·수라 결전) 탑재', detail: '플레이 목적에 맞춰 난이도·변이·작전 명령을 한 번의 클릭으로 전환할 수 있습니다.' },
      { id: 171, waveId: 'wave_2026_12_21_0740', category: '안정성·성능', impact: 'CORE', title: '군략 설정 전용 localStorage 저장(무파괴 호환성)', detail: '기존 세이브 구조를 변경하지 않고 전용 키(gunungjeon_campaign_tactics_v1)로 안전하게 영속화합니다.' },
      { id: 172, waveId: 'wave_2026_12_21_0740', category: '안정성·성능', impact: 'POLISH', title: '손상된 군략 저장 데이터 자동 정규화 가드', detail: '비정상 JSON·미등록 ID·중복 변이가 유입되어도 기본값과 유효 목록으로 안전 복구합니다.' },
      { id: 173, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'MAJOR', title: '실전 전투(BattleView) 난이도·변이·작전 명령 엔진 직결', detail: '개전 시 아군 HP/SP/버프와 적 HP/ATK/DEF/보스 공격·기력·보호막이 실시간으로 반영됩니다.' },
      { id: 174, waveId: 'wave_2026_12_21_0740', category: 'RPG·육성', impact: 'MAJOR', title: '승리 보상(은화·위명·제련석·자원) 배율 실시간 연동', detail: '전역 난이도·변이 보상 배율과 전술 목표 달성 보너스가 승리 정산 시 실제 지급량에 합산됩니다.' },
      { id: 175, waveId: 'wave_2026_12_21_0740', category: 'RPG·육성', impact: 'CORE', title: '난이도·변이 전리품 드랍율 보너스(lootDropBonusPct) 연동', detail: '험난~천명 및 보물 약탈전 선택 시 실제 전투 루팅 테이블 확률이 함께 상승합니다.' },
      { id: 176, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'CORE', title: '전투 시뮬레이터(battleSim.ts) 캠페인 전술 파라미터 지원', detail: 'simulateBattle에 선택형 campaignTactics 인자를 추가해 밸런스 검증과 단위 테스트가 가능해졌습니다.' },
      { id: 177, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'MAJOR', title: '출정 난이도·군략 편성 모달(CampaignDifficultyModal) 신설', detail: '5단계 난이도, 10종 변이 카테고리 필터, 5종 작전 명령, 진형 상성, 보스 가이드를 한곳에 집약했습니다.' },
      { id: 178, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'CORE', title: '변이 조건 분야별 필터 탭(전체·적 강화·환경 변수·전술 제약·전리품)', detail: '원하는 성격의 전장 변이 조건을 빠르게 찾고 조합할 수 있습니다.' },
      { id: 179, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'POLISH', title: '군략 편성 모달 원클릭 초기화 버튼 추가', detail: '즉시 정규 난이도·변이 해제·정병 포진 기본 상태로 복귀할 수 있습니다.' },
      { id: 180, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'MAJOR', title: '출정 화면(ExpeditionView) 군략·위험도·진형 요약 바 추가', detail: '출정 개시 버튼 바로 위에 현재 난이도·작전·변이 수·진형 상성·위험도·예상 보상 배율을 표시합니다.' },
      { id: 181, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'CORE', title: '모바일·컴팩트 출정 화면 레이아웃 최적화', detail: '좁은 화면에서도 군략 요약 바가 줄바꿈 없이 깔끔하게 축약되도록 반응형 처리를 적용했습니다.' },
      { id: 182, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'CORE', title: '실시간 전투 상단 팁 바에 활성 군략·배율 배지 연동', detail: '교전 중에도 현재 적용 중인 난이도·변이·작전·보상 배율을 한눈에 확인할 수 있습니다.' },
      { id: 183, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'MAJOR', title: '전투 승전보 모달에 전술 목표 3종 달성 카드 추가', detail: '속전속결·철통 지휘·강적 돌파의 달성 여부, 수치 진행도, 추가 은화 보너스를 시각적으로 보고합니다.' },
      { id: 184, waveId: 'wave_2026_12_21_0740', category: '전투·VFX', impact: 'POLISH', title: '이중 상태이상(MORALE_DOWN) 중복 적재 방지 가드', detail: '유인 책략과 성채 모략(이간계)을 동시 사용해도 상태이상 배열이 중복 오염되지 않도록 보호했습니다.' },
      { id: 185, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'POLISH', title: '군략·난이도 UI 제로-필(Zero-Pill) 및 타뷸러 숫자 정돈', detail: '불필요한 캡슐 칩 남발을 피하고 구분점(·)과 고정폭 숫자 정렬로 전략 문서다운 시인성을 확보했습니다.' },
      { id: 186, waveId: 'wave_2026_12_21_0740', category: 'UI·UX', impact: 'POLISH', title: '색상 단독 신호 배제(접근성 텍스트 병기)', detail: '위험도·진형 상성·전술 목표 모두 색상과 함께 명확한 한글 상태 라벨과 수치를 병기했습니다.' },
      { id: 187, waveId: 'wave_2026_12_21_0740', category: '안정성·성능', impact: 'CORE', title: 'CampaignDifficultyModal 닫힘 시 렌더링·연산 완전 스킵', detail: '모달이 닫혀 있을 때는 null 반환으로 불필요한 상성·위협도 연산을 수행하지 않습니다.' },
      { id: 188, waveId: 'wave_2026_12_21_0740', category: '안정성·성능', impact: 'CORE', title: '전역 화공·시뮬레이션 하위 호환성 100% 유지', detail: '기존 저장 및 217개 회귀 테스트가 단일 실패 없이 모두 통과하도록 기본값을 정규 모드로 고정했습니다.' },
      { id: 189, waveId: 'wave_2026_12_21_0740', category: '안정성·성능', impact: 'MAJOR', title: 'tacticalExpansion2026 전용 자동화 테스트 스위트 신설', detail: '난이도 5종·변이 10종·작전 5종·진형 상성·보스 가이드·목표·배율 캡·battleSim·신규 원화 6종을 검증합니다.' },
      { id: 190, waveId: 'wave_2026_12_21_0740', category: '안정성·성능', impact: 'CORE', title: 'v3.0.0 프로덕션 빌드 · TypeScript 린트 · 전체 테스트 통과', detail: '총 190건의 누적 패치와 신규 2026 HD 원화 6종이 실제 실행 환경에 검증 반영되었습니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_22_0415',
    version: 'v4.0.0',
    date: '2026-12-22',
    time: '04:15',
    timestampIso: '2026-12-22T04:15:00',
    headline: '6차 초대형 패치: 7대 삼국지 전장 비주얼 · 오라 · 수전 · 원형 미니맵 대개편',
    summary: '참고 이미지 7종의 핵심 전장 시스템을 실제 코드로 전면 구현하고, 헤더 옥새 인장 호버 발광과 56건의 전투·HUD·성능 개선을 반영했습니다.',
    patches: [
      { id: 191, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'CORE', title: '상단 헤더 한(漢) 옥새 인장 호버 글로우 펄스 추가', detail: '헤더 브랜드 옥새 엠블럼에 마우스를 올리면 은은한 금빛·주홍 발광 맥동 애니메이션이 작동합니다.' },
      { id: 192, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'POLISH', title: '옥새 호버 애니메이션 prefers-reduced-motion 준수', detail: '모션 축소 환경에서 자동으로 정적 상태로 전환되도록 접근성을 보강했습니다.' },
      { id: 193, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '전장 6단계 오라 시스템(battleAuraSystem) 신규 구축', detail: '군주·군사·통솔95+·무력95+·지력95+·매력95+ 역할/능력별 시각 오라 판정 엔진을 신설했습니다.' },
      { id: 194, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '군주 오라(황금색) 최우선 판정 구현', detail: '유비·조조·손권·원소·동탁·맹획·한복 및 보스 총대장에게 황금 상승 화염 오라를 발현합니다.' },
      { id: 195, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '군사 오라(하늘색) 2순위 판정 구현', detail: '제갈량·사마의·주유·방통·곽가·가후 등 핵심 책사 부대를 하늘색 오라로 즉시 식별합니다.' },
      { id: 196, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '통솔 95 이상 오라(은백색) 3순위 판정 구현', detail: '높은 통솔과 방진 유지력을 지닌 명장 부대에 은백색 상승 기운을 표시합니다.' },
      { id: 197, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '무력 95 이상 오라(빨간색) 4순위 판정 구현', detail: '장비·여포 등 근접 폭딜 및 일기토 경계 대상에게 선명한 적색 오라를 발현합니다.' },
      { id: 198, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '지력 95 이상 오라(초록색) 5순위 판정 구현', detail: '계책·화계·혼란 저항이 뛰어난 지략가 부대를 에메랄드 초록 오라로 구분합니다.' },
      { id: 199, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '매력 95 이상 오라(핑크색) 6순위 판정 구현', detail: '초선·견희·대교·소교 등 사기 고양 핵심 장수에게 핑크색 로즈 오라를 부여합니다.' },
      { id: 200, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'CORE', title: '오라 우선순위 엄격 정렬(군주→군사→통솔→무력→지력→매력)', detail: '복합 조건을 동시에 만족해도 단일 최고 우선순위 오라만 깔끔하게 표기합니다.' },
      { id: 201, waveId: 'wave_2026_12_22_0415', category: '안정성·성능', impact: 'MAJOR', title: '뷰포트 내 부대 한정 오라 컬링(isTileVisibleInViewport)', detail: '확대·이동된 화면(모니터) 안에 보이는 타일의 부대만 오라를 렌더링해 GPU 부담을 줄였습니다.' },
      { id: 202, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'CORE', title: '수직 상승 오라 스트릭 4중 레이어 CSS 애니메이션', detail: '타일 하단에서 4개의 발광 스트릭이 시차를 두고 올라오는 클래식 오라 연출을 구현했습니다.' },
      { id: 203, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'MAJOR', title: '오라 시스템 규칙·실시간 집계 모달(BattleAuraLegendModal)', detail: '6종 오라 색상·조건·경계 팁·현재 전장 발현 기수를 한눈에 확인하고 즉시 ON/OFF 합니다.' },
      { id: 204, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'CORE', title: '전투 툴바 오라 ON/OFF 및 오라규칙 퀵 버튼 추가', detail: '교전 중에도 한 번 클릭으로 오라 표시를 토글하거나 규칙 창을 열 수 있습니다.' },
      { id: 205, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'CORE', title: '군주 현황 설정 탭 오라·미니맵 영구 ON/OFF 연동', detail: 'localStorage 기반으로 전투 화면과 설정 모달의 오라/미니맵 상태가 동기화됩니다.' },
      { id: 206, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '부대 원형 금테 등급 오브(1~10) 명패 시스템 도입', detail: '승급 단계·레벨·보스 여부에 따라 1~10 위상 수치를 원형 메달리온으로 표시합니다.' },
      { id: 207, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'CORE', title: '삼국 진영별 명패 색상 테마(촉·위·오·군벌·보스)', detail: '아군 청색/촉군 녹색, 일반 적 적색, 남만·원소·황건 계열 황토색, 보스 황금색 명패를 적용했습니다.' },
      { id: 208, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'CORE', title: '오라 색상 연동 명패 테두리 하이라이트', detail: '오라가 발현 중인 부대는 명패 테두리에도 동일한 오라 컬러가 미세하게 반영됩니다.' },
      { id: 209, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '성씨·복성 기반 1글자 부대 기치 문자 추출기(resolveClanBannerChar)', detail: '제갈→갈, 사마→사, 하후→하, 공손→공, 태사→태, 장합→합 등 한눈에 읽히는 기치 문자를 산출합니다.' },
      { id: 210, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'CORE', title: '전장 부대 깃발 나부낌(.anim-banner-flutter) 애니메이션', detail: '고정되어 있던 부대 기치와 함선 깃발이 전장 바람에 자연스럽게 펄럭입니다.' },
      { id: 211, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '수전 함선(판옥선) 아이소메트릭 스프라이트 신규 추가', detail: '하천(RIVER) 타일에 진입한 일반 부대가 목선·돛·노·수면 물보라가 있는 전선으로 전환됩니다.' },
      { id: 212, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'MAJOR', title: '장갑 거북선(Turtle Ship) 전용 수전 스프라이트 추가', detail: '보스·주유·감녕·손권·함선 강화 부대는 용두와 철갑 등갑이 달린 거북선으로 렌더링됩니다.' },
      { id: 213, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'CORE', title: '수전 타일 물결 쉬머링(.anim-tile-water) 애니메이션', detail: '하천 지형의 다층 유속 물결이 잔잔하게 흐르는 생동감을 추가했습니다.' },
      { id: 214, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'CORE', title: '화계 초토화 타일 일렁이는 화염 혀(.anim-tile-fire) 강화', detail: '연소 중인 SCORCHED 타일에 다층 화염 실루엣과 밝기 일렁임을 적용했습니다.' },
      { id: 215, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'CORE', title: '부대 상단 전술 하향 화살표(▼) 표시기 도입', detail: '선택 아군(금색), 공격 가능 적(적색), 강화 상태(녹색), 약화 상태(주황색)로 즉시 식별합니다.' },
      { id: 216, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'CORE', title: '수전·보호막·방어강화·혼란 부대 회전 소용돌이 링', detail: '상태 효과 및 수전 특화 부대 주위에 점선 회전 풍수 소용돌이 링을 연출합니다.' },
      { id: 217, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'MAJOR', title: '우측 하단 원형 황동 테두리 전술 미니맵(BattleCircularMinimap)', detail: '지형 색상·아군/적군/보스 펄스·오라 테두리·북쪽 방위 표시를 담은 원형 레이더를 신설했습니다.' },
      { id: 218, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'MAJOR', title: '원형 미니맵 실시간 카메라 뷰포트 점선 사각형', detail: '현재 확대·이동 중인 화면 영역을 미니맵 위 점선 박스로 정확하게 표시합니다.' },
      { id: 219, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'MAJOR', title: '원형 미니맵 클릭 즉시 카메라 점프 이동', detail: '원하는 전장 지점을 미니맵에서 클릭하면 카메라가 즉시 해당 위치 중심으로 이동합니다.' },
      { id: 220, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'POLISH', title: '미니맵 접기/열기 버튼 및 모바일 크기 자동 최적화', detail: '좁은 화면에서는 88px 콤팩트 원형 미니맵으로 전환되며 자유롭게 숨길 수 있습니다.' },
      { id: 221, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'MAJOR', title: '우측 상단 전황 요약 스트립(BattleTopRightStatusStrip)', detail: '종합순위·경과턴·부대격파·일기토/오라감지 4대 핵심 지표를 반투명 다크 패널로 노출합니다.' },
      { id: 222, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'CORE', title: '우측 상단 오라 감지 칸 클릭 → 규칙 모달 직결', detail: '전장 내 오라 발현 기수 또는 일기토 가능 상태를 표시하고 클릭 시 규칙 모달을 엽니다.' },
      { id: 223, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'MAJOR', title: '좌측 접이식 부대 편성 리스트 드로어(BattleLeftUnitDrawer)', detail: '아군/적군 필터, 위상 오브, 오라 색상 점, HP 바를 갖춘 플로팅 로스터를 추가했습니다.' },
      { id: 224, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'CORE', title: '좌측 부대 드로어 클릭 → 해당 유닛 선택 & 카메라 포커스', detail: '대형 전장에서도 원하는 아군·적군 부대를 즉시 선택하고 화면 중앙으로 이동합니다.' },
      { id: 225, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'CORE', title: '하단 지형·좌표·화계·오라 상태 바(BattleBottomTerrainBar)', detail: '호버/선택 타일의 지형명·좌표(X,Y)·화계 잔여 턴·부대 위상 및 오라를 실시간 표시합니다.' },
      { id: 226, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'POLISH', title: '하단 바 미니맵 열기/닫기 원클릭 토글 내장', detail: '미니맵을 닫은 뒤에도 하단 바에서 즉시 다시 열 수 있습니다.' },
      { id: 227, waveId: 'wave_2026_12_22_0415', category: 'RPG·육성', impact: 'CORE', title: '장수 4대 능력치(통솔/무력/지력/매력) 오라 프로파일 추정기', detail: '원본 템플릿 능력치·승급 티어·레벨·보스·호감도를 통합 반영해 정밀 추정합니다.' },
      { id: 228, waveId: 'wave_2026_12_22_0415', category: 'RPG·육성', impact: 'CORE', title: '명장 보스·전설 각성 부대 위상 9~10 자동 산정', detail: '보스는 위상 10, 전설 각성 및 고대 전설 무장은 위상 9의 금테 오브를 부여받습니다.' },
      { id: 229, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'POLISH', title: '보스·수전 부대 군기 강제 표시 보강', detail: '수전 함선과 보스 부대는 항상 식별용 진영 깃발을 표시하도록 가독성을 높였습니다.' },
      { id: 230, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'POLISH', title: '명패 HP 바 진영 그라데이션 통일', detail: '촉군 에메랄드, 아군 애저, 황토 군벌 앰버, 적군 크림슨, 보스 골드-레드로 일관화했습니다.' },
      { id: 231, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'POLISH', title: 'BattleGridCell React.memo 비교식 신규 props 9종 정밀 반영', detail: '오라·수전·거북선·기치·위상·명패·화살표·소용돌이 변경 시에만 최소 리렌더링됩니다.' },
      { id: 232, waveId: 'wave_2026_12_22_0415', category: '안정성·성능', impact: 'CORE', title: '플로팅 HUD pointer-events 격리 설계', detail: '상·좌·하단 오버레이 빈 공간이 타일 클릭·핀치 줌·드래그 팬을 가로채지 않습니다.' },
      { id: 233, waveId: 'wave_2026_12_22_0415', category: '안정성·성능', impact: 'CORE', title: 'minimapViewportRect 제로 나누기 및 클램프 보호', detail: '초기 마운트 전 레이아웃 0 상태에서도 NaN 없이 안전하게 null 처리합니다.' },
      { id: 234, waveId: 'wave_2026_12_22_0415', category: '안정성·성능', impact: 'POLISH', title: 'localStorage 읽기/쓰기 예외 안전 래퍼', detail: '시크릿 모드나 제한된 iFrame 환경에서도 오라/미니맵 설정이 오류 없이 동작합니다.' },
      { id: 235, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'POLISH', title: '전술 지표 고정폭 숫자(tabular-nums) 전면 적용', detail: '경과턴·격파수·좌표·위상 수치가 갱신되어도 레이아웃이 떨리지 않습니다.' },
      { id: 236, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'POLISH', title: '보스 미니맵 금색 파동 링(.anim-minimap-boss)', detail: '보스 부대의 위치를 미니맵에서도 맥동하는 금색 링으로 즉각 추적할 수 있습니다.' },
      { id: 237, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'POLISH', title: '오라·화염·물결·화살표·깃발 CSS 키프레임 8종 신설', detail: '모두 GPU 합성 속성(transform/opacity) 중심으로 구성해 부드러운 프레임을 유지합니다.' },
      { id: 238, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'POLISH', title: '오라·수전 신규 애니메이션 prefers-reduced-motion 전면 대응', detail: '모든 신규 전장 애니메이션을 모션 축소 미디어 쿼리에 일괄 등록했습니다.' },
      { id: 239, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'POLISH', title: '원형 위상 오브(.battle-rank-orb) 공용 금속 질감 스타일', detail: '전장 명패와 좌측 부대 드로어에 동일한 황동 테두리 원형 메달리온 질감을 적용했습니다.' },
      { id: 240, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'POLISH', title: '고밀도 전장(14×8+) 하향 화살표 자동 생략 최적화', detail: '대규모 맵에서 타일이 극도로 작아질 때 시야 가림을 막기 위해 화살표를 생략합니다.' },
      { id: 241, waveId: 'wave_2026_12_22_0415', category: '전투·VFX', impact: 'POLISH', title: '협소 모바일 타일 위상 오브 자동 축약 처리', detail: '초소형 포트레이트 타일에서도 장수 이름과 HP가 잘리지 않도록 균형을 맞췄습니다.' },
      { id: 242, waveId: 'wave_2026_12_22_0415', category: 'UI·UX', impact: 'POLISH', title: '우클릭 오라 버튼 → 오라 규칙 모달 즉시 호출', detail: '전투 툴바 오라 버튼 우클릭으로도 오라 규칙 창을 빠르게 열 수 있습니다.' },
      { id: 243, waveId: 'wave_2026_12_22_0415', category: 'RPG·육성', impact: 'CORE', title: '전장 내 오라 발현 기수 실시간 집계(countBattlefieldAuras)', detail: '생존 유닛 기준으로 6종 오라별 분포를 실시간 산출해 모달과 상단 스트립에 동기화합니다.' },
      { id: 244, waveId: 'wave_2026_12_22_0415', category: '안정성·성능', impact: 'CORE', title: '기존 localStorage 세이브 스키마 100% 무파괴 유지', detail: '신규 설정 키를 독립 분리해 기존 플레이 진행 데이터와 완벽 호환됩니다.' },
      { id: 245, waveId: 'wave_2026_12_22_0415', category: '안정성·성능', impact: 'MAJOR', title: 'battleAuraSystem.test.ts 신규 자동화 단위 테스트 구축', detail: '오라 6단계 우선순위·색상·뷰포트 컬링·기치·위상·진영 테마·수전·화살표 로직을 검증합니다.' },
      { id: 246, waveId: 'wave_2026_12_22_0415', category: '안정성·성능', impact: 'CORE', title: 'v4.0.0 전체 빌드 · TypeScript 린트 · 회귀 테스트 검증 완료', detail: '누적 246건의 패치와 7대 참고 스크린샷 기반 전장 시스템이 안정적으로 검증되었습니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_26_0210',
    version: 'v4.5.0',
    date: '2026-12-26',
    time: '02:10',
    timestampIso: '2026-12-26T02:10:00',
    headline: '초대형 성채 확장 패치: 신규 콘텐츠 65+ · 버그 수정 · 메모리/랙 최적화 · 중복 자산 정리',
    summary: '장악 성채 12대 시설 확장, 12주 고유 명소, 12종 칙령, 10종 수성 함정, 15종 돌발 민원·사건, 10종 도독부 위업, 5라운드 방어전 시뮬을 추가하고, 전투불능 장수 경험치 버그·중복 연산 랙·34MB 이상 중복 이미지를 전면 정리했습니다.',
    patches: [
      { id: 247, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '성채 신규 시설: 해자(濠)', detail: '적 공성 피해를 경감하고 방어력을 높이는 외곽 수로 시설을 추가했습니다.' },
      { id: 248, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '성채 신규 시설: 봉수대(烽燧)', detail: '선제 경보 및 타워·함정 연계 방어 화력을 강화하는 봉수대를 추가했습니다.' },
      { id: 249, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '성채 신규 시설: 무기고(武器庫)', detail: '주둔 병력의 공격력과 방어 장비 효율을 높이는 무기고를 추가했습니다.' },
      { id: 250, waveId: 'wave_2026_12_26_0210', category: 'RPG·육성', impact: 'MAJOR', title: '성채 신규 시설: 서원(書院)', detail: '배속 장수의 일일·성무·사건 경험치 획득 배율을 끌어올리는 서원을 추가했습니다.' },
      { id: 251, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '성채 신규 시설: 의창(義倉)', detail: '장기 농정 산출과 비상 군량 저장 효율을 높이는 의창을 추가했습니다.' },
      { id: 252, waveId: 'wave_2026_12_26_0210', category: 'RPG·육성', impact: 'MAJOR', title: '성채 신규 시설: 혜민서(惠民署)', detail: '방어전 시뮬레이션 종료 후 부상병을 최대 40%까지 환원하는 의료 시설을 추가했습니다.' },
      { id: 253, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '고유 명소: 유주마장(幽州馬場)', detail: '유주 계성 전용 명소로 Lv당 공격 +110 · 방어 +75 · 사기 +2를 제공합니다.' },
      { id: 254, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '고유 명소: 동작대(銅雀臺)', detail: '기주 업성 전용 명소로 세수 +55은 · 장수 성무EXP +8% · 사기 +2를 제공합니다.' },
      { id: 255, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '고유 명소: 염철관(鹽鐵官)', detail: '청주 임치성 전용 명소로 세수 +62은 · 철광 생산 +3/일을 제공합니다.' },
      { id: 256, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '고유 명소: 중원교두보(中原橋頭堡)', detail: '연주 복양성 전용 명소로 방어 +130 · 함정 화력 +12%를 제공합니다.' },
      { id: 257, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '고유 명소: 수문방벽(水門防壁)', detail: '서주 하비성 전용 명소로 방어 +115 · 목재 +4 · 군량 +18/일을 제공합니다.' },
      { id: 258, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '고유 명소: 승상부별관(丞相府別館)', detail: '예주 허창성 전용 명소로 세수 +70은 · 장수 성무EXP +12%를 제공합니다.' },
      { id: 259, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '고유 명소: 천자태극단(天子太極壇)', detail: '사예 낙양성 황도 명소로 방어 +140 · 공격 +120 · 세수 +85은 · 사기 +3을 제공합니다.' },
      { id: 260, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '고유 명소: 관중철문(關中鐵門)', detail: '옹주 장안성 전용 명소로 방어 +175 · 약탈 보호 +4%를 제공합니다.' },
      { id: 261, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '고유 명소: 한수수채(漢水水寨)', detail: '형주 전용 명소로 군량 +36 · 공격 +95 · 방어 +80을 제공합니다.' },
      { id: 262, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '고유 명소: 석두성수군(石頭城水軍)', detail: '양주 전용 명소로 공격 +130 · 세수 +60은 · 함정 +8%를 제공합니다.' },
      { id: 263, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '고유 명소: 도강언수리(都江堰水利)', detail: '익주 전용 명소로 군량 +48 · 세수 +50은 · 약탈 보호 +3%를 제공합니다.' },
      { id: 264, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '고유 명소: 남해무역관(南海貿易館)', detail: '교주 전용 명소로 세수 +78은 · 목재 +3 · 철광 +2/일을 제공합니다.' },
      { id: 265, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 철벽수성령', detail: '방어 +22%, 일일 성벽 자동보수 +4% (대가: 세수 -8%).' },
      { id: 266, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 상단유치령', detail: '세수 +28%, 운영비 -6% (대가: 방어 -6%).' },
      { id: 267, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 혹독훈련령', detail: '일일 훈련 +5, 공격 +15% (대가: 사기 -2, 운영비 +8%).' },
      { id: 268, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 경부감세령', detail: '일일 사기 +5, 군량 +12% (대가: 세수 -16%).' },
      { id: 269, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 야간순찰령', detail: '방어 +12%, 함정 +12%, 사기 +1 (대가: 운영비 +5%).' },
      { id: 270, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 비축징발령', detail: '군량 산출 +38% (대가: 일일 사기 -3).' },
      { id: 271, waveId: 'wave_2026_12_26_0210', category: 'RPG·육성', impact: 'CORE', title: '성채 칙령: 유학장려령', detail: '관직 장수 육성 EXP +40%, 운영비 -5% (대가: 공격 -5%).' },
      { id: 272, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 축성총동원', detail: '일일 성벽 자동보수 +10%, 방어 +10% (대가: 세수 -10%, 운영비 +6%).' },
      { id: 273, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '성채 칙령: 기문함정령', detail: '수성 함정 화력 +45% (대가: 운영비 +10%).' },
      { id: 274, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 군량교역령', detail: '세수 +15%, 군량 +20% (대가: 함정 화력 -10%).' },
      { id: 275, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 토벌현상령', detail: '공격 +18%, 일일 훈련 +2, 장수 EXP +15% (대가: 운영비 +12%).' },
      { id: 276, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '성채 칙령: 태평연회령', detail: '일일 사기 +6, 장수 EXP +10% (대가: 세수 -12%, 운영비 +5%).' },
      { id: 277, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '수성 함정: 끓는 기름통', detail: '성벽을 오르는 선봉 적군에 화력 피해를 가하는 매복 함정입니다.' },
      { id: 278, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '수성 함정: 철질려 함정', detail: '적 기병 돌격을 마비시키고 공성 피해를 경감합니다.' },
      { id: 279, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '수성 함정: 화전 일제사격', detail: '불화살로 적 병력과 공성 병기를 동시 타격합니다.' },
      { id: 280, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '수성 함정: 거대 원목 낙하', detail: '성벽 아래로 원목을 굴려 적 대열을 붕괴시킵니다.' },
      { id: 281, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '수성 함정: 낙석 방어막', detail: '충차와 사다리를 파쇄해 성벽 피해를 크게 감소시킵니다.' },
      { id: 282, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '수성 함정: 구겸창 사슬', detail: '사다리와 적 지휘관을 견제하는 방어 병기입니다.' },
      { id: 283, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '수성 함정: 연노 복병진', detail: '고속 연사로 개전 초반 적 병력을 대량 삭감합니다.' },
      { id: 284, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '수성 함정: 연막 교란기', detail: '공성 피해 경감률 12%의 최상급 방어 교란 장치입니다.' },
      { id: 285, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'CORE', title: '수성 함정: 매복 함정구', detail: '위장된 구덩이로 적 선봉 돌격을 차단합니다.' },
      { id: 286, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'MAJOR', title: '수성 함정: 진천뢰 폭탄', detail: '기본 화력 125의 최고위 화약 수성 병기입니다.' },
      { id: 287, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '민원 사건 1~5: 대풍년·서역상단·탈영징후·인재추천·외벽균열', detail: '갑/을 선택지에 따라 자원·사기·훈련·장수EXP가 달라집니다.' },
      { id: 288, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '민원 사건 6~10: 산적토벌·역병방역·천문길조·야간화공·유민유입', detail: '일일 결산 시 자동 발생하거나 수동으로 즉시 접수 가능합니다.' },
      { id: 289, waveId: 'wave_2026_12_26_0210', category: '시나리오·콘텐츠', impact: 'CORE', title: '민원 사건 11~15: 밀정색출·철광맥·고대병서·호족납세·모범표창', detail: '총 15종의 성채 사건이 누적 해결 수 및 위업과 연동됩니다.' },
      { id: 290, waveId: 'wave_2026_12_26_0210', category: 'RPG·육성', impact: 'MAJOR', title: '도독부 위업: 첫 군현 수성관 ~ 십이주 천하도독부', detail: '장악 성 수 1/3/6/12 달성 시 단계별 대규모 보상을 수령합니다.' },
      { id: 291, waveId: 'wave_2026_12_26_0210', category: 'RPG·육성', impact: 'CORE', title: '도독부 위업: 성문 사수 성공 / 난공불락의 명장', detail: '누적 방어전 시뮬레이션 1승·10승 업적 보상을 추가했습니다.' },
      { id: 292, waveId: 'wave_2026_12_26_0210', category: 'RPG·육성', impact: 'CORE', title: '도독부 위업: 철옹성 축조 / 기문함정 설계자', detail: '성벽 Lv.5 및 수성 함정 합계 Lv.5 달성 업적 보상을 추가했습니다.' },
      { id: 293, waveId: 'wave_2026_12_26_0210', category: 'RPG·육성', impact: 'CORE', title: '도독부 위업: 천하 명소 건립 / 민심 살피는 수령', detail: '명소 Lv.2 달성 및 민원 5건 해결 업적 보상을 추가했습니다.' },
      { id: 294, waveId: 'wave_2026_12_26_0210', category: '전투·VFX', impact: 'MAJOR', title: '방어전 시뮬 5라운드 개편(수성 함정 매복 라운드 신설)', detail: '함정 매복·해자 공성 경감·혜민서 부상병 환원이 실제 결과에 반영됩니다.' },
      { id: 295, waveId: 'wave_2026_12_26_0210', category: 'UI·UX', impact: 'MAJOR', title: '치소 성채 도독부 7개 서브탭 체계 확장', detail: '명소·칙령·민원 탭과 함정·위업 탭을 추가해 총 65종 이상 콘텐츠를 통합했습니다.' },
      { id: 296, waveId: 'wave_2026_12_26_0210', category: 'UI·UX', impact: 'CORE', title: '전 성 일괄 성벽 보수 버튼 추가', detail: '손상된 모든 장악 성채의 성벽을 원클릭으로 복원할 수 있습니다.' },
      { id: 297, waveId: 'wave_2026_12_26_0210', category: '안정성·성능', impact: 'MAJOR', title: '전투불능 장수 경험치 획득 버그 수정', detail: '부상·쓰러짐 상태 장수가 성무·방어전·민원 EXP를 비정상적으로 받던 오류를 수정했습니다.' },
      { id: 298, waveId: 'wave_2026_12_26_0210', category: '안정성·성능', impact: 'MAJOR', title: 'CitadelCastlePanel React.memo 및 단일 패스 매치업 캐시', detail: '12개 성 카드·요약 바·KPI 영역의 중복 evaluateCastleMatchup 호출을 제거했습니다.' },
      { id: 299, waveId: 'wave_2026_12_26_0210', category: '안정성·성능', impact: 'MAJOR', title: 'UnificationMapPanel 성채 매치업 useMemo 캐싱', detail: '지도 렌더링 루프 내부에서 매 프레임 재계산하던 방어 승률 연산을 메모이제이션했습니다.' },
      { id: 300, waveId: 'wave_2026_12_26_0210', category: '안정성·성능', impact: 'MAJOR', title: 'CitadelRegionalD2Chart React.memo 및 의존성 축소', detail: '무관한 save 변경 시 D2 차트 스냅샷이 재계산되던 랙 원인을 해소했습니다.' },
      { id: 301, waveId: 'wave_2026_12_26_0210', category: '안정성·성능', impact: 'CORE', title: '선택 성채 초기화 useEffect 의존성 안정화', detail: '다른 성을 탐색할 때 의도치 않게 포커스가 튀던 버그를 방지했습니다.' },
      { id: 302, waveId: 'wave_2026_12_26_0210', category: '안정성·성능', impact: 'MAJOR', title: '중복 JPG/JPEG 원본 217건 정리(WebP 전용 유지)', detail: '런타임에서 사용되지 않는 중복 원본 이미지 34.7MB를 안전하게 삭제해 메모리·번들 부담을 줄였습니다.' },
      { id: 303, waveId: 'wave_2026_12_26_0210', category: '안정성·성능', impact: 'CORE', title: '미사용 bun.lock 파일 삭제 및 npm 환경 정리', detail: '중복 락파일을 제거해 저장소 구조를 경량화했습니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_26_0500',
    version: 'v4.6.0',
    date: '2026-12-26',
    time: '05:00',
    timestampIso: '2026-12-26T05:00:00',
    headline: '생활목장 · 아기 가축 육성 · 생존 요리 & 치소 패널 4종 최적화',
    summary: '치소에 8종 가축(아기→어린→성체→명축) 사육·번식·치료·수확과 12종 신선도/부패 요리 및 사계절 생존 루프(포만·수분·기력·체온·화덕·청결·저장고)를 통합하고, 주요 치소 패널 4종에 React.memo 및 의존성 최적화를 적용했습니다.',
    patches: [
      { id: 304, waveId: 'wave_2026_12_26_0500', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '치소 생활목장(HOMESTEAD) 5탭 및 퀵 버튼 신설', detail: '목장 사육 · 사료 제조 · 요리 부엌 · 식량 창고 · 시설 증축을 한곳에 통합했습니다.' },
      { id: 305, waveId: 'wave_2026_12_26_0500', category: 'RPG·육성', impact: 'MAJOR', title: '8종 가축 아기부터 명축까지 4단계 성장 · 번식 · 치료', detail: '닭·오리·돼지·염소·양·소·사슴·꿀벌을 먹이(유아용 분유 보너스)·물·쓰다듬기·치료로 키워 수확·번식합니다.' },
      { id: 306, waveId: 'wave_2026_12_26_0500', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '12종 생존 요리 · 신선도/부패 · 4가지 활용 연동', detail: '직접 섭취, 군량 전환, 장수/성채 사기 버프 잔치, 판매를 지원하며 기존 치소 산업 재료(mat_live_*)와 실시간 연동됩니다.' },
      { id: 307, waveId: 'wave_2026_12_26_0500', category: '시나리오·콘텐츠', impact: 'CORE', title: '사계절 생존 루프 및 저장고 등급 부패 완화 적용', detail: '포만·수분·기력·체온·화덕·청결을 매일 결산하며 여름 부패 가속과 저장고 등급별 부패 지연 버그 수정을 함께 반영했습니다.' },
      { id: 308, waveId: 'wave_2026_12_26_0500', category: '안정성·성능', impact: 'MAJOR', title: '치소 하위 패널 4종 React.memo 및 의존성 축소', detail: 'ChisoIndustryPanel · CaravanRivalryPreviewPanel · StableFeedStoragePanel · GukgiBenefitPanel의 불필요한 리렌더와 세금 재계산을 차단했습니다.' },
    ],
  },
  {
    waveId: 'wave_2027_01_01_0000',
    version: 'v5.0.0',
    date: '2027-01-01',
    time: '00:00',
    timestampIso: '2027-01-01T00:00:00',
    headline: '2027 신년 기념 대형 업데이트 · 신규 장수 5인 & 신년 명검 2종',
    summary: '명장 이순신 장군님과 천명(EX) 샤를 드 발루아 · 수리야 라차, 설화(UR) 그라난 세자 · 서시까지 신규 장수 5인(전용 초상화·열전·스킬·인연·전집)과 영웅/전설 신규 무기 2종을 추가했습니다.',
    patches: [
      { id: 309, waveId: 'wave_2027_01_01_0000', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '신규 명장(Master): 충무공 이순신 합류', detail: '신규 5인 중 유일한 명장 등급으로, [학익파랑 · 거북화포진](90레벨/8성급) 명장 시스템과 [명량필사 · 일격파해] 고유기, 전용 초상화·열전을 탑재했습니다.' },
      { id: 310, waveId: 'wave_2027_01_01_0000', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '천명(EX) 2인: 샤를 드 발루아 · 수리야 라차 추가', detail: '프랑스 왕실 귀족 기사와 태국(시암) 왕족 백상 장군이 전용 초상화·스킬·열전과 함께 합류했습니다.' },
      { id: 311, waveId: 'wave_2027_01_01_0000', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '설화(UR) 2인: 그라난 세자 · 절세미인 서시 추가', detail: '그라난 왕국 세자와 4대 미녀 필두 침어 서시가 전용 초상화·고유기·열전과 함께 등용 가능해졌습니다.' },
      { id: 312, waveId: 'wave_2027_01_01_0000', category: 'RPG·육성', impact: 'MAJOR', title: '신년 기념 무기 2종(영웅·전설) 추가', detail: '영웅(EPIC) [백합의 은빛 세검]과 전설(LEGENDARY) [충무사검 · 거북명도](신규 전용 일러스트)가 무기고 상점에 추가되었습니다.' },
      { id: 313, waveId: 'wave_2027_01_01_0000', category: '시나리오·콘텐츠', impact: 'CORE', title: '신규 인연 4종 · 전집 2종 · 전투 대사 추가', detail: '2027 신년 세계 영걸 전집과 성웅·절세미인 전집, 인물 간 인연·라이벌·전투 대사를 완벽 연동했습니다.' },
    ],
  },
  {
    waveId: 'wave_2026_12_31_1645',
    version: 'v5.1.0',
    date: '2026-12-31',
    time: '16:45',
    timestampIso: '2026-12-31T16:45:00',
    headline: '2026 연말 총결산 대패치: 안정화·밸런스·최적화·그래픽 + 30종 추가 & 20종 RPG 개편',
    summary: 'React Hooks 충돌 버그 수정, 고유기 단일 집중 밸런스 보정, GPU 블러/레이어 최적화, 에셋 무결성 전수 점검, 손상향×여준 월하 인연전 확장 및 신규 무장 칭호·전투 효율 엔진을 반영했습니다.',
    patches: [
      // === 신규 추가 30종 ===
      { id: 314, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '[추가 1] 손상향×여준 월하 인연전 제1막 「달빛 연무장의 시위」', detail: '야간 연무장 배경과 듀얼 초상화 스포트라이트 연출을 갖춘 첫 만남 분기 서사를 추가했습니다.' },
      { id: 315, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '[추가 2] 월하 인연전 제2막 「팔진과 궁술의 문답」', detail: '서고 등불 배경에서 와룡 팔진과 강동 궁술을 논하는 신뢰 서사 막을 신설했습니다.' },
      { id: 316, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '[추가 3] 월하 인연전 제3막 「주루의 술잔과 속마음」', detail: '홍등 누각 배경과 가문의 무게를 내려놓는 교감 대화 막을 추가했습니다.' },
      { id: 317, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '[추가 4] 월하 인연전 제4막 「화염의 쌍무 · 협공 수련」', detail: '홍염백봉 합동기 탄생을 다루는 격정 수련 서사 막을 신설했습니다.' },
      { id: 318, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'MAJOR', title: '[추가 5] 월하 인연전 제5막 「백봉과 요희의 언약」', detail: '보름달 정원 아래 백옥 매듭과 붉은 활끈 팔찌를 나누는 대단원을 추가했습니다.' },
      { id: 319, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'CORE', title: '[추가 6] 멀티 엔딩 ① 「불꽃 같은 쌍성(紅炎雙星)」', detail: '홍염 선택지 4회 이상 선택 시 해금되는 열혈 결말 도감을 추가했습니다.' },
      { id: 320, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'CORE', title: '[추가 7] 멀티 엔딩 ② 「달빛을 나눈 지음(月下知音)」', detail: '월하 선택지 4회 이상 선택 시 해금되는 교감 결말 도감을 추가했습니다.' },
      { id: 321, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'CORE', title: '[추가 8] 멀티 엔딩 ③ 「난세를 가르는 전우(弓戟同心)」', detail: '홍염·월하 균형 선택 시 해금되는 균형 결말 도감을 추가했습니다.' },
      { id: 322, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'CORE', title: '[추가 9] 후일담 서신 3종(깃털/합동기/강동 뱃길)', detail: '2·4·5막 완료 시 순차 해금되며 읽음 상태와 인장 태그를 지원합니다.' },
      { id: 323, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'MAJOR', title: '[추가 10] 공식 역사 인연 「홍염과 백봉 · 월하의 맹세」', detail: '손상향×여준 페어를 HISTORICAL_BONDS와 live bonds 시스템에 공식 편입했습니다.' },
      { id: 324, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'CORE', title: '[추가 11] 월하 인연전 3단계 시너지 보너스 체계', detail: '1·3·5막 클리어 구간별로 달빛의 조우~홍염백봉 공명 단계를 안내합니다.' },
      { id: 325, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'CORE', title: '[추가 12] 월하 인연전 전 막 완주 대포상', detail: '은화 8,000·군량 5,000·명성 120·등용권 5 등 완주 기념 보상을 제공합니다.' },
      { id: 326, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'CORE', title: '[추가 13] 비주얼 노벨형 대화 진행기 및 선택지 즉시 이동', detail: '클릭 진행, 반응 장면 재생, 선택지 건너뛰기와 ESC 복귀를 지원합니다.' },
      { id: 327, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'CORE', title: '[추가 14] 월하 인연전 재감상·선택지 변경 기능', detail: '완료한 막을 언제든 다시 플레이해 3종 멀티 엔딩을 모두 수집할 수 있습니다.' },
      { id: 328, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[추가 15] 인연 탭 상단 월하 인연전 배너 & 미수령 배지', detail: '진행 가능한 막과 미수령 완주 특전 수를 실시간 배지로 표시합니다.' },
      { id: 329, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[추가 16] 이벤트 센터 월하 인연전 직행 버튼', detail: '상단 이벤트 모달에서도 원클릭으로 월하 인연전에 진입할 수 있습니다.' },
      { id: 330, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'CORE', title: '[추가 17] savePersistence 월하 인연전 즉시 저장 연동', detail: '막 완료·엔딩 해금·완주 특전 수령 즉시 localStorage에 동기 기록됩니다.' },
      { id: 331, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'MAJOR', title: '[추가 18] 무장 전술 칭호 엔진(getHeroTacticalEpithet)', detail: '레벨·승급·인연 수에 따라 초행 의용~천하무쌍 절세명장 5등급 칭호를 산출합니다.' },
      { id: 332, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'CORE', title: '[추가 19] 장비 종합 전투력 점수기(getItemPowerScore)', detail: '희귀도·강화도·스탯·비율·부여 스킬을 종합한 직관적 장비 평점 유틸을 추가했습니다.' },
      { id: 333, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'CORE', title: '[추가 20] 부대 오행 조화 등급 진단기(evaluateElementalHarmony)', detail: '오행 다양성과 주력 속성을 분석해 S~C 등급 및 편성 권고를 산출합니다.' },
      { id: 334, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'CORE', title: '[추가 21] 전장 보상 효율 평가기(evaluateMissionRoi)', detail: '난이도 대비 은화·명성 효율을 계산해 최고 효율 전장을 판별합니다.' },
      { id: 335, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'CORE', title: '[추가 22] 월하 시너지 전투 보정 프리뷰 엔진', detail: '공격·치명·화속성 보정치를 단계별로 계산하는 전용 함수를 추가했습니다.' },
      { id: 336, waveId: 'wave_2026_12_31_1645', category: '참모·진단', impact: 'CORE', title: '[추가 23] 치소 일일 행동 팁 산출기(getCitadelDailyActionTips)', detail: '세수·구휼·월하 인연전·군주 결단·두강주 선물 대기 항목을 요약합니다.' },
      { id: 337, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[추가 24] 제로블러 황동 프레임 유틸(.rpg-brass-frame)', detail: '고비용 블러 없이 미세 하이라이트와 베벨 깊이감을 구현했습니다.' },
      { id: 338, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[추가 25] 카드 부상 전환 유틸(.rpg-card-lift)', detail: '컴포지터 전용 translate3d로 부드러운 호버 반응을 제공합니다.' },
      { id: 339, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[추가 26] 희귀도 테두리 광택 3종(Mythic/Legendary/Epic)', detail: '신화·전설·영웅 장비와 카드의 위상을 한눈에 구분하도록 색채를 정제했습니다.' },
      { id: 340, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[추가 27] 양피지 패널·구분선(.rpg-parchment-panel/.rpg-scroll-divider)', detail: '서사·도감 화면의 동양 고서 질감을 강화했습니다.' },
      { id: 341, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[추가 28] 입체 스탯 바 트랙/필(.rpg-stat-bar-track/fill)', detail: '인연도·완주율 진행 바의 명암 대비와 전환 감각을 개선했습니다.' },
      { id: 342, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[추가 29] 홍염·월하 테마 크레스트 링(.rpg-moonlight-crest 외 2종)', detail: '불꽃과 달빛 속성의 시각적 대조를 강조하는 전용 스타일을 도입했습니다.' },
      { id: 343, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'CORE', title: '[추가 30] rpgBalanceAndPolish2027 단위 테스트 스위트 5건 신설', detail: '무장 칭호·장비 평점·오행 조화·전장 효율·월하 엔딩 로직을 자동 검증합니다.' },
      // === 기존 기능 RPG 강화 & 수정 20종 ===
      { id: 344, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'MAJOR', title: '[개편 1] HeroRosterView React Hooks 순서 충돌 버그 수정', detail: '빈 로스터 조기 반환을 래퍼 컴포넌트로 분리해 어떤 상태에서도 훅 개수가 일정하도록 바로잡았습니다.' },
      { id: 345, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'MAJOR', title: '[개편 2] MoonlightBondEventModal Hooks 순서 오류 해결', detail: 'currentLine useMemo를 조기 반환 이전으로 이동해 모달 개폐 크래시를 근본 차단했습니다.' },
      { id: 346, waveId: 'wave_2026_12_31_1645', category: '전투·VFX', impact: 'MAJOR', title: '[개편 3] 낙랑공주 고유기 「자명천음 · 낙랑신고」 단일 집중 밸런스 보정', detail: '고유기 단일기 원칙(aoeRadius: 0)에 맞추고 피해 배율 1.92→2.18, 치명 +14→+18%로 상향 보상했습니다.' },
      { id: 347, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'CORE', title: '[개편 4] 장수 육성 화면 상단 헤더에 실시간 무장 칭호 표시', detail: '아키타입·사기 옆에 무장 칭호(초행 의용~천하무쌍 절세명장)를 연동했습니다.' },
      { id: 348, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'CORE', title: '[개편 5] 승리 후광 GPU 블러(filter: blur) 제거', detail: '연속 회전 레이어의 블러 필터를 제거해 모바일 프레임 드롭과 발열을 완화했습니다.' },
      { id: 349, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'CORE', title: '[개편 6] 수면 파문·늪 기포 상시 will-change 레이어 해제', detail: '불필요한 GPU 합성 메모리 점유를 줄여 장기 플레이 안정성을 높였습니다.' },
      { id: 350, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'POLISH', title: '[개편 7] 헤더 한(漢) 인장 상시 will-change 제거', detail: '대기 상태 메모리 절감과 호버 응답성의 균형을 맞췄습니다.' },
      { id: 351, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'CORE', title: '[개편 8] 30초 보급 날짜 체크 인터벌 불필요 리렌더 차단', detail: '실제 날짜나 누적 일수가 변하지 않으면 이전 세이브 참조를 그대로 반환합니다.' },
      { id: 352, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'CORE', title: '[개편 9] 미사용 이미지·파일 전수 조사 완료(누락/고아 0건 확인)', detail: 'src/assets/images 289종과 소스 모듈 전량이 실제 참조됨을 검증했습니다.' },
      { id: 353, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'POLISH', title: '[개편 10] CSS prefers-reduced-motion 신규 카드·프레임 전환 포함', detail: '신규 호버 전환도 모션 축소 설정에서 즉시 비활성화됩니다.' },
      { id: 354, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[개편 11] 월하 인연전 모달 진입 애니메이션 및 황동 프레임 적용', detail: '기존 게임 모달과 완벽히 어우러지는 고급 임페리얼 질감으로 통일했습니다.' },
      { id: 355, waveId: 'wave_2026_12_31_1645', category: 'UI·UX', impact: 'POLISH', title: '[개편 12] 월하 인연전 진행 바 대비·광택 업그레이드', detail: '홍염·황금·월하 그라데이션과 입체 트랙으로 완주율 시인성을 높였습니다.' },
      { id: 356, waveId: 'wave_2026_12_31_1645', category: '오디오', impact: 'POLISH', title: '[개편 13] 월하 인연전 효과음 SfxKind 타입 정합성 통일', detail: '미등록 사운드 키를 정규 select/tab_switch/victory/seal_stamp로 정리했습니다.' },
      { id: 357, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'POLISH', title: '[개편 14] App.tsx 미사용 변수 정리 및 Esc 닫기 키 연동', detail: '월하 인연전 모달에서도 Esc 키 닫기를 전역 단축키와 일관되게 처리합니다.' },
      { id: 358, waveId: 'wave_2026_12_31_1645', category: '시나리오·콘텐츠', impact: 'POLISH', title: '[개편 15] 월하 인연전 대사 띄어쓰기 및 서사 문체 교정', detail: '제5막 맹세 대사 등 문맥과 띄어쓰기를 자연스럽게 다듬었습니다.' },
      { id: 359, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'CORE', title: '[개편 16] combatMath 기본 전술기 테스트 신규 명장 2종 제외 반영', detail: '조성·이순신 전용 전술기 추가로 발생한 테스트 불일치를 해소했습니다.' },
      { id: 360, waveId: 'wave_2026_12_31_1645', category: '오디오', impact: 'CORE', title: '[개편 17] BGM 가시성 복귀 타이머 중복 생성 방지 점검 완료', detail: '비활성 탭 전환 시 bgmTimer가 안전하게 해제·복원됨을 확인했습니다.' },
      { id: 361, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'POLISH', title: '[개편 18] SmartImg 언마운트 시 이미지 메모리 즉시 해제 검증', detail: '모달/전투 종료 시 img src 제거로 모바일 WebKit 메모리를 보호합니다.' },
      { id: 362, waveId: 'wave_2026_12_31_1645', category: 'RPG·육성', impact: 'POLISH', title: '[개편 19] 미등용 장수 상태에서도 월하 인연전 보상·인연도 누적 보장', detail: '손상향·여준 보유 여부와 관계없이 이벤트 진행 보상이 손실되지 않습니다.' },
      { id: 363, waveId: 'wave_2026_12_31_1645', category: '안정성·성능', impact: 'CORE', title: '[개편 20] 전체 TypeScript 검사 및 Vite 프로덕션 번들 무결성 통과', detail: '변경 전 구간 컴파일·린트·신규 단위 테스트 검증을 완료했습니다.' },
    ],
  },
];

export function getAllTimedPatches(): (TimedPatchItem & {
  version: string;
  date: string;
  time: string;
  timestampIso: string;
})[] {
  const out: (TimedPatchItem & {
    version: string;
    date: string;
    time: string;
    timestampIso: string;
  })[] = [];
  for (const wave of PATCH_WAVES) {
    for (const p of wave.patches) {
      out.push({
        ...p,
        version: wave.version,
        date: wave.date,
        time: wave.time,
        timestampIso: wave.timestampIso,
      });
    }
  }
  return out;
}

export function groupPatchWavesByDate(
  waves: PatchWaveRelease[],
  order: 'NEWEST' | 'OLDEST' = 'NEWEST'
): { date: string; waves: PatchWaveRelease[]; totalPatches: number }[] {
  const sorted = [...waves].sort((a, b) =>
    order === 'NEWEST'
      ? b.timestampIso.localeCompare(a.timestampIso)
      : a.timestampIso.localeCompare(b.timestampIso)
  );
  const map = new Map<string, PatchWaveRelease[]>();
  for (const w of sorted) {
    const arr = map.get(w.date) ?? [];
    arr.push(w);
    map.set(w.date, arr);
  }
  return Array.from(map.entries()).map(([date, list]) => ({
    date,
    waves: list,
    totalPatches: list.reduce((s, w) => s + w.patches.length, 0),
  }));
}

export function getLatestPatchWave(): PatchWaveRelease {
  const sorted = [...PATCH_WAVES].sort((a, b) =>
    b.timestampIso.localeCompare(a.timestampIso)
  );
  return sorted[0];
}

export function getUnreadPatchCount(lastReadWaveId: string | null): number {
  if (!lastReadWaveId) {
    return PATCH_WAVES.reduce((sum, w) => sum + w.patches.length, 0);
  }
  const readWave = PATCH_WAVES.find((w) => w.waveId === lastReadWaveId);
  if (!readWave) {
    return PATCH_WAVES.reduce((sum, w) => sum + w.patches.length, 0);
  }
  return PATCH_WAVES.filter((w) => w.timestampIso > readWave.timestampIso).reduce(
    (sum, w) => sum + w.patches.length,
    0
  );
}

export function readLastReadPatchWaveId(): string | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(PATCH_NOTES_READ_KEY);
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function writeLastReadPatchWaveId(waveId: string) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(PATCH_NOTES_READ_KEY, waveId);
    }
  } catch {
    // ignore storage errors
  }
}
