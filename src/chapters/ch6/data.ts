// 6장 데이터 — 번역본 문구 그대로 (원본 플랫폼 app.js 6장 블록에서 node vm으로 자동 추출)
/** PDCA 네 단계 확인 항목 · p.114 · [단계, 문구] */
export const PDCA: [string, string][] = [
 [
  "Plan",
  "SMS의 목표와 세부 목표가 조직의 비전에 기초해 정해져 있다 (4장)"
 ],
 [
  "Plan",
  "기대하는 결과를 리더십 팀과 합의해 두었다"
 ],
 [
  "Do",
  "교육·훈련·소통을 누가·무엇을·언제·어디서·어떻게 할지 정했다"
 ],
 [
  "Do",
  "모든 직원이 새 방향의 '왜'를 알도록 전환을 시작했다"
 ],
 [
  "Check",
  "요소가 실행되는 동안 정기 검토·설문으로 목표 기준점 도달 여부를 확인한다"
 ],
 [
  "Check",
  "정기 점검에서 우려와 문제를 다뤄 변화 저항을 줄인다"
 ],
 [
  "Act",
  "Check에서 효과적으로 확인된 것을 SMS에 통합한다"
 ],
 [
  "Act",
  "효과가 없다고 판단된 행동·프로세스를 고치거나 버린다"
 ]
];
/** DMAIC 15단계 · pp.115–119 · [국면, 단계] */
export const DMAIC: [string, string][] = [
 [
  "Define",
  "Step 1 범위 정의"
 ],
 [
  "Define",
  "Step 2 조직문화 현 상태 정의"
 ],
 [
  "Define",
  "Step 3 지표 정의"
 ],
 [
  "Define",
  "Step 4 목표('evergreen') 수립"
 ],
 [
  "Define",
  "Step 5 SMS 팀 선정·조직"
 ],
 [
  "Measure",
  "Step 6 조직도·네트워크 지도·흐름도로 거시 개관"
 ],
 [
  "Measure",
  "Step 7 파레토 차트 등으로 과제 정의"
 ],
 [
  "Measure",
  "Step 8 SMS 활동 데이터 수집 전략(계기판)"
 ],
 [
  "Analyze",
  "Step 9 기본 품질 도구로 프로세스 정제"
 ],
 [
  "Analyze",
  "Step 10 실행상 근본 원인 파악"
 ],
 [
  "Improve",
  "Step 11 '실험' 설계·실시"
 ],
 [
  "Improve",
  "Step 12 Y = f(x) 관계 정의"
 ],
 [
  "Control",
  "Step 13 측정·해결책 재정의·최적화"
 ],
 [
  "Control",
  "Step 14 핵심 X 통제·Y 감시"
 ],
 [
  "Control",
  "Step 15 변화 검증과 지속적 데이터 수집"
 ]
];
export type StdKey = "z10" | "iso" | "csa" | "ohsas" | "ilo";
export type Std = { n: string; rows: [string, string][] };
/** 표 6.1~6.4 · ISO 45001 */
export const STDS: Record<StdKey, Std> = {
 "z10": {
  "n": "ANSI/ASSE Z10-2012 (표 6.1, p.125)",
  "rows": [
   [
    "Management Leadership and Employee Participation 경영 리더십과 직원 참여",
    "OHS Policy / Responsibility and Authority / Employee Participation"
   ],
   [
    "Planning 계획",
    "Identify and prioritize OHSMS issues / Develop objectives for risk control / Formulate implementation plans"
   ],
   [
    "Implementation and Operation 실행과 운영",
    "Hierarchy of Controls / Design Review and Management of Change / Procurement and Contractors / Emergency Preparedness / Education, Training, Competence"
   ],
   [
    "Evaluation and Corrective Action 평가와 시정조치",
    "Monitoring, Measurement, Assessment, Incident Investigations, Audits / Corrective Action"
   ],
   [
    "Management Review 경영검토",
    "Annual Review of OHSM"
   ]
  ]
 },
 "iso": {
  "n": "ISO 45001:2018 (p.124)",
  "rows": [
   [
    "Leadership and worker participation 리더십과 근로자 참여",
    ""
   ],
   [
    "Planning 계획",
    ""
   ],
   [
    "Support 지원",
    ""
   ],
   [
    "Operation 운영",
    ""
   ],
   [
    "Performance evaluation 성과 평가",
    ""
   ],
   [
    "Improvement 개선",
    ""
   ]
  ]
 },
 "csa": {
  "n": "CSA Z1000 (표 6.2, p.127)",
  "rows": [
   [
    "OHS-Safety management system",
    "Responsibility, Accountability, and Authority / Management Representatives / Worker Participation / OHS Policy"
   ],
   [
    "Planning",
    "Review / Legal and Other Requirements / Hazard and Risk Identification and Assessment / OHS Objectives and Targets"
   ],
   [
    "Implementation",
    "Preventative and Protective Measures / Emergency Prevention, Preparedness, and Response / Competence and Training / Communication and Awareness / Procurement / Contracting / Management of Change"
   ],
   [
    "Documentation",
    "Control of Documents / Control of Records"
   ],
   [
    "Evaluation and corrective action",
    "Monitoring and Measurement / Incident Investigation and Analysis / Internal Audits / Preventive and Corrective Action"
   ],
   [
    "Management review",
    "Continual Improvement / Review Input / Review Output"
   ]
  ]
 },
 "ohsas": {
  "n": "OHSAS 18001 (표 6.3, p.128)",
  "rows": [
   [
    "General Requirements",
    "Establish an OHSMS for your Organization"
   ],
   [
    "Planning Requirements",
    "Analyze OH&S Hazards and Select Controls / Respect Legal and Nonlegal Requirements / Establish Objectives and Programs"
   ],
   [
    "Implementation Requirements",
    "Responsibility and Accountability / Competence and Training / Communication and Participation / Documents / Operational Control / Emergency Management"
   ],
   [
    "Checking Requirements",
    "Monitor and Measure Performance / Evaluate Compliance / Investigate Incidents / Corrective and Preventive Action / Records / Internal Audits"
   ],
   [
    "Review Requirements",
    "Review the Performance of your OHSMS"
   ]
  ]
 },
 "ilo": {
  "n": "ILO-OSH 2001 (표 6.4, p.129)",
  "rows": [
   [
    "Policy",
    "OSH policy / Worker participation"
   ],
   [
    "Organizing",
    "Responsibility and accountability / Competence and training / Documentation / Communication"
   ],
   [
    "Planning and implementation",
    "Initial review / System planning / OSH objectives / Hazard prevention / Prevention and control measures / Management of change / Emergency / Procurement / Contracting"
   ],
   [
    "Evaluation",
    "Performance monitoring and measurement / Investigation / Audit / Management review"
   ],
   [
    "Action for improvement",
    "Preventive and corrective action / Continual improvement"
   ]
  ]
 }
};
export const STD_ORDER: StdKey[] = [
 "z10",
 "iso",
 "csa",
 "ohsas",
 "ilo"
];
/** SMS의 단점 여섯 경우 · p.121 */
export const CONS6: string[] = [
 "제대로 실행되지 않아 다른 경영 프로세스와 통합되지 않은 '기성품(canned)' 접근처럼 보인다 — 표방 가치는 있지만 조직을 이끌지 못한다",
 "범위가 너무 좁게 실행되어 전체론적 프로세스가 아니라 일회성 프로그램의 연속으로 보인다",
 "활동·프로세스 측정이 성실하고 일관되지 않아 거짓 안전감이 생긴다 — '펜슬 휘핑'(허위 문서 작성)",
 "잘한 실행과 못한 실행 모두에 결과(consequences)가 없다 — 직원은 또 하나의 행정 업무로 본다",
 "시간이 너무 많이 든다고 인식되고 SMS의 '왜'가 이해되지 않는다 — '손실 없음 = 위험 없음' 인식",
 "조직에 맞춤화되지 않아 조직 구조와 기존 문화를 고려하지 않는다 — 거부하거나 표방만 한다"
];
/** 부록 6.1 프로세스 도구 19종 · [이름, 설명, 쪽, 문제 유형] */
export const TOOLS: [string, string, string, string[]][] = [
 [
  "카이젠(Kaizen)",
  "분해해 이해한 뒤 더 낫게 만드는 지속적 개선. 계획·준비 / 실행 / 발표·후속 세 국면",
  "p.131–132",
  [
   "improve"
  ]
 ],
 [
  "카이젠 블리츠",
  "촉진자가 이끄는 3–5일 단기 집중 개선. 해 보면서 배운다",
  "p.132",
  [
   "improve"
  ]
 ],
 [
  "실행계획(Action Planning)",
  "원하는 결과를 이룰 단계와 시점을 정해 문서로 남기고 정기 검토 (서식: 부록 6.5)",
  "p.132",
  [
   "plan"
  ]
 ],
 [
  "브레인스토밍",
  "모두의 참여로 아이디어를 빠르게 많이 낸다. '분석 마비'를 피한다 (그림 6.11, 표 6.5)",
  "p.132–133",
  [
   "idea"
  ]
 ],
 [
  "친화도(Affinity Diagram)",
  "말로 나눈 논의를 시각적 패턴으로. 구체 아이디어에서 넓은 범주로 (그림 6.12)",
  "p.133–134",
  [
   "idea",
   "root"
  ]
 ],
 [
  "특성요인도(피쉬본)",
  "결과와 그에 영향을 주는 모든 요인의 관계. 근본 원인 결정, 데이터 부족 영역 확인 (그림 6.8)",
  "p.134–135",
  [
   "root"
  ]
 ],
 [
  "체크시트",
  "자료를 체계적으로 기록·집계해 패턴·추세를 찾는 양식 (예: 부록 6.6)",
  "p.135",
  [
   "measure"
  ]
 ],
 [
  "관리도(Control Chart)",
  "평균·관리 상한·하한으로 변동이 관리 상태인지 이탈인지 판단 (그림 6.13)",
  "p.135",
  [
   "measure"
  ]
 ],
 [
  "흐름도(Flow Chart)",
  "현재 프로세스가 어떻게 작동하고 요소가 어떻게 상호작용하는지 (그림 6.4)",
  "p.135",
  [
   "measure",
   "root"
  ]
 ],
 [
  "간트 차트",
  "일정, 과업, 의존 관계, 책임자·자원 (그림 6.14)",
  "p.135–136",
  [
   "plan"
  ]
 ],
 [
  "파레토 차트",
  "막대를 긴 것부터. 원인이 많을 때 가장 중요한 것에 집중 (그림 6.5, 80/20)",
  "p.135",
  [
   "priority"
  ]
 ],
 [
  "5 Why",
  "'왜?'를 되풀이해 근본 원인을 찾고 잘못된 가정을 드러낸다. 사람이 아니라 프로세스에 집중 (그림 6.15)",
  "p.136",
  [
   "root"
  ]
 ],
 [
  "가치흐름도(Value Stream Map)",
  "단계를 그려 가치를 더하는 요소와 아닌 요소를 구분해 후자를 없앤다 (그림 6.16)",
  "p.136–137",
  [
   "improve"
  ]
 ],
 [
  "5S",
  "정리·정돈·청소·청결·습관화 (+안전). 깨끗하고 안전한 작업 환경 문화",
  "p.137, 139",
  [
   "workplace"
  ]
 ],
 [
  "갭 분석",
  "현재 상태와 바라는 상태의 차이를 찾아 고칠 공백을 강조",
  "p.139",
  [
   "gap"
  ]
 ],
 [
  "히스토그램",
  "자료 분포 — 값이 어디에 몰리는지, 극단값, 공백 (그림 6.17)",
  "p.139",
  [
   "measure"
  ]
 ],
 [
  "마인드맵",
  "가운데 개념에서 관련 아이디어를 덧붙여 개요를 잡는다. 3장 네트워크 지도와 닮음 (그림 6.18)",
  "p.139–140",
  [
   "idea"
  ]
 ],
 [
  "칸반",
  "카드·용기 같은 시각 신호로 작업과 보충을 촉발",
  "p.139",
  [
   "workplace",
   "plan"
  ]
 ],
 [
  "SWOT 분석",
  "강점·약점·기회·위협 스냅숏. 강점으로 기회를, 위협과 맞물린 약점을 줄이는 목표 (그림 6.19)",
  "p.139–140",
  [
   "gap",
   "plan"
  ]
 ]
];
/** 풀려는 문제 8가지 · [키, 문구] */
export const NEEDS: [string, string][] = [
 [
  "root",
  "사고·문제의 근본 원인을 찾고 싶다"
 ],
 [
  "idea",
  "개선 아이디어를 많이 모으고 정리하고 싶다"
 ],
 [
  "priority",
  "원인이 많아 어디에 집중할지 정하고 싶다"
 ],
 [
  "measure",
  "활동이 제대로 돌아가는지 데이터로 감시하고 싶다"
 ],
 [
  "plan",
  "실행 일정과 책임자를 정하고 싶다"
 ],
 [
  "gap",
  "현재와 목표 사이의 격차를 보고 싶다"
 ],
 [
  "improve",
  "프로세스 자체를 짧은 기간에 고치고 싶다"
 ],
 [
  "workplace",
  "작업 환경을 정돈하고 유지하고 싶다"
 ]
];
export type ApKey = "purpose" | "evidence" | "eval" | "goal" | "result" | "cwho" | "chow" | "cfreq";
/** 부록 6.5 실행계획 서식 칸 · [키, 이름, 안내] */
export const APF: [ApKey, string, string][] = [
 [
  "purpose",
  "목적 (Purpose)",
  "개선 노력과 실행으로 이루려는 것을 짧게"
 ],
 [
  "evidence",
  "성공의 증거",
  "진척되고 있음을 어떻게 알 것인가? 기준점은?"
 ],
 [
  "eval",
  "평가 과정",
  "목표에 도달했음을 어떻게 판단할 것인가? 측정은?"
 ],
 [
  "goal",
  "목표 (Goal)",
  ""
 ],
 [
  "result",
  "결과·성과 (Results/Accomplishments)",
  ""
 ],
 [
  "cwho",
  "소통 계획 — 누가 관여하는가",
  ""
 ],
 [
  "chow",
  "소통 계획 — 어떤 방법으로",
  ""
 ],
 [
  "cfreq",
  "소통 계획 — 얼마나 자주",
  ""
 ]
];
