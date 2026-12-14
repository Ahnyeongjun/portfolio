import React from 'react';

export function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span className="px-1.5 py-0.5 bg-primary/10 text-primary rounded text-sm font-medium">
      {children}
    </span>
  );
}

export function FlowNode({ children, highlight, sub }: { children: React.ReactNode; highlight?: boolean; sub?: string }) {
  return (
    <div className={`px-3 py-1.5 rounded-md border text-xs font-medium text-center flex-1 ${highlight
      ? "bg-primary/10 border-primary/30 text-primary"
      : "bg-background border-border text-foreground"
      }`}>
      {children}
      {sub && <div className="font-normal text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}

export function AccordionSection({
  title,
  hint,
  module: moduleName,
  children,
  defaultOpen,
}: {
  title: string;
  hint?: string;
  module?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className="group border border-border rounded-xl overflow-hidden" open={defaultOpen}>
      <summary className="flex items-center gap-3 px-5 py-4 cursor-pointer select-none bg-muted/20 hover:bg-muted/30 transition-colors [list-style:none] [&::-webkit-details-marker]:hidden">
        <div className="flex-1 min-w-0">
          <span className="font-semibold text-foreground text-sm">{title}</span>
          {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
        </div>
        {moduleName && (
          <span className="shrink-0 px-1.5 py-0.5 text-[10px] font-medium rounded bg-primary/10 text-primary">
            {moduleName}
          </span>
        )}
        <svg
          className="w-4 h-4 text-muted-foreground shrink-0 transition-transform duration-200 group-open:rotate-180"
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="px-5 pt-5 pb-4 space-y-4 text-muted-foreground border-t border-border">
        {children}
      </div>
    </details>
  );
}

export function Arrow({ children = '↓' }: { children?: React.ReactNode }) {
  return <div className="flex justify-center text-muted-foreground text-xs">{children}</div>;
}

export function AipubInstallerRetrospective({ description }: { description?: string }) {
  return (
    <div className="space-y-8 text-muted-foreground leading-relaxed">

      {/* 아키텍처 */}
      <div className="p-5 rounded-xl border border-border bg-muted/20 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">아키텍처 - 에어갭 설치 흐름과 설치되는 클러스터</p>

        {/* 설치 흐름 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <FlowNode highlight sub="설치 패키지 · 이미지 목록 대조">패키저</FlowNode>
          <FlowNode highlight sub="사전 점검 · 실행 계획">설치 TUI</FlowNode>
          <FlowNode highlight sub="노드 준비 · Kubernetes (공개 저장소)">k8s-installer</FlowNode>
          <FlowNode highlight sub="CRD 먼저 → Helm 병렬 설치 · 버전 기록">플랫폼 설치기</FlowNode>
        </div>
        <Arrow>↓ 설치</Arrow>

        {/* 클러스터 계층 */}
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2 flex">
            <FlowNode sub="사용자 진입점 (LoadBalancer VIP)">Cilium Ingress · Gateway</FlowNode>
          </div>
          <FlowNode highlight sub="출발지 IP 고정 (선택)">Egress Gateway</FlowNode>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <FlowNode sub="자체 CRD · 자체 컨트롤러 · 자체 GPU 스케줄러 (동적 분할)">AIPub 플랫폼</FlowNode>
          <FlowNode sub="Harbor · 사용자 이미지">이미지 레지스트리</FlowNode>
          <FlowNode sub="VictoriaMetrics · OpenSearch">모니터링</FlowNode>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2 flex">
            <FlowNode highlight sub="CloudNativePG → S3 스토리지(RustFS)에 WAL·일일 백업">데이터 모듈</FlowNode>
          </div>
          <FlowNode highlight sub="모듈별 설치 버전">설치 기록</FlowNode>
        </div>
        <div className="flex">
          <FlowNode sub="Cilium (eBPF, kube-proxy 대체) · kube-vip · InfiniBand 오퍼레이터(선택)">Kubernetes (kubeadm)</FlowNode>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <FlowNode highlight sub="DNS · NTP · API VIP(변경 절차) · 내부 레지스트리">호스트 서비스</FlowNode>
          <FlowNode sub="Ubuntu · RHEL 계열">컨트롤 플레인 노드</FlowNode>
          <FlowNode sub="NVIDIA 드라이버 · 컨테이너 런타임">GPU 워커 노드</FlowNode>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <div className="flex-1 border-t border-dashed border-border" />
          <span className="shrink-0 px-2">색이 들어간 칸: 직접 만들거나 고친 부분 · 인터넷 없이 설치 패키지 하나로 전부 올림</span>
          <div className="flex-1 border-t border-dashed border-border" />
        </div>
      </div>

      {/* 도입부 */}
      {description && <p>{description}</p>}
      <p>
        제 역할은 이 설치기의 <Highlight>설치 시간을 줄이고, 업그레이드와 노드 추가가 운영 중인 워크로드를 건드리지 않게</Highlight> 하는 것입니다. 아래 수치는 모두
        사내 테스트 클러스터에서 잰 값이고, &quot;리뷰 중&quot;이라고 적은 항목만 아직 팀 저장소에 반영되기 전입니다.
      </p>

      {/* 설치 속도·패키징 */}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">설치 속도·패키징</h2>

        <AccordionSection
          title="Helm 병렬 설치 - 자체 DAG 러너와 helmfile 비교"
          hint="플랫폼 설치 단계 336~358초 → DAG 137~150초, helmfile 151초"
          module="설치 시간"
        >
          <p>
            Helm 차트를 하나씩 순서대로 설치하고 있어 플랫폼 설치 단계가 오래 걸렸습니다. 차트 사이의
            의존 관계를 먼저 정리한 뒤, 그 관계를 따라 <Highlight>병렬로 설치하는 두 방식</Highlight>(자체
            DAG 러너, helmfile)을 각각 구현해 같은 클러스터에서 비교했습니다.
          </p>
          <p>
            AIPub은 자체 CRD와 컨트롤러·스케줄러로 동작하기 때문에, 병렬로 돌리더라도{" "}
            <Highlight>CRD를 먼저 올리고</Highlight> 그 뒤에 나머지를 올리는 순서는 지켜야 합니다.
            테스트 클러스터에서 해당 단계가 <Highlight>336~358초 → DAG 137~150초, helmfile 151초</Highlight>로
            줄었습니다.
          </p>
        </AccordionSection>

        <AccordionSection
          title="패키징 단계의 이미지 누락 검사"
          hint="현장 설치 중에야 드러나던 누락을 패키지를 만들 때 잡음"
          module="패키징"
        >
          <p>
            에어갭 환경에서는 설치 패키지에 컨테이너 이미지가 하나라도 빠지면 현장에서 받아 올 방법이 없습니다.
            그런데 빠진 이미지는 패키징 때는 알 수 없고 현장 설치 중에야 드러났습니다.
          </p>
          <p>
            설치에 필요한 <Highlight>이미지 목록을 설치기에 정의</Highlight>하고, 패키저가 패키징 단계에서
            그 목록과 대조하도록 고쳐 팀 저장소에 반영했습니다.
          </p>
        </AccordionSection>
      </div>

      <div className="border-t border-border" />

      {/* 업그레이드·운영 */}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">업그레이드·운영</h2>

        <AccordionSection
          title="설치 기록 기반 업그레이드"
          hint="모듈별 설치 버전을 클러스터에 기록 · 설치 TUI가 읽어 사전 점검"
          module="업그레이드"
        >
          <p>
            클러스터에 어떤 버전이 설치돼 있는지 남는 기록이 없어 업그레이드 판단이 사람 기억에 의존했습니다.
            설치기가 <Highlight>모듈별 설치 버전을 클러스터에 기록</Highlight>하게 하고, 설치 TUI가 그 기록을
            읽어 사전 점검과 실행 계획에 쓰도록 확장했습니다.
          </p>
          <p>
            업그레이드 절차 문서와 릴리스 태그 규칙도 함께 정리해 팀 저장소에 반영했습니다.
          </p>
        </AccordionSection>

        <AccordionSection
          title="릴리스·버저닝 - 태그에서만 패키징"
          hint="패키지에 커밋·태그 기록 · Jenkins PR 검사와 버전 빌드·릴리스"
          module="릴리스"
        >
          <p>
            설치 패키지를 아무 커밋에서나 만들 수 있어, 현장에 깔린 패키지가 어느 코드인지 되짚기 어려웠습니다.
            릴리스는 <Highlight>같은 이름의 태그에서만 패키징</Highlight>하게 하고(시험용 패키지는 따로 표시),
            패키지 안에 커밋과 태그를 기록하게 했습니다. 태그는 마일스톤 단위로 붙이는 규칙으로 정리했습니다.
          </p>
          <p>
            팀의 CI는 <Highlight>Jenkins</Highlight>입니다. PR마다 검사가 돌고, 설치 TUI는 버전 파일을 올리면
            Jenkins가 태그·바이너리 릴리스까지 만듭니다. 이 흐름 위에서 설치기·패키저·TUI의 버전이 서로 맞는지
            설치 기록으로 확인할 수 있게 이어 붙였습니다.
          </p>
        </AccordionSection>

        <AccordionSection
          title="로그 파이프라인 - 저장 단위(색인)부터 다시 보기"
          hint="Fluent Bit → OpenSearch · 색인 거부 해결 · 감사 로그를 용도별 색인으로"
          module="관측"
        >
          <p>
            로그는 쌓이고 있었지만 일부가 조용히 빠지고 있었습니다. 한 색인에 <Highlight>문자열 로그와 구조화
            로그가 섞여</Highlight> 들어가, 그날 먼저 들어온 쪽으로 필드 형식이 굳고 다른 쪽은 날마다 색인이
            거부되고 있었습니다. Fluent Bit 단계에서 필드를 맞춰 양쪽이 다 들어가게 고쳤습니다.
          </p>
          <p>
            운영 중에 &quot;누가 언제 이 파드를 지웠나&quot;를 찾기 어렵다는 문제도 있었습니다. 노드 비우기·파드 삭제·노드
            변경이 감사 로그에 남도록 정책을 고치고, 이 로그를 <Highlight>용도별 색인으로 나눠 보존 기간을
            따로</Highlight> 두었습니다. 색인을 어떻게 나누느냐가 검색 속도와 보존 비용, 그리고 나중에 무엇을
            물어볼 수 있는지를 정하기 때문에, 수집보다 저장 단위를 먼저 정하는 쪽으로 접근했습니다.
          </p>
          <p>
            메트릭은 VictoriaMetrics, 로그는 OpenSearch에 모이고, 이 로그를 실제 <Highlight>장애 원인
            분석</Highlight>(노드 추가 중 워크로드가 함께 내려간 사례의 재현)에 썼습니다.
          </p>
        </AccordionSection>

        <AccordionSection
          title="기존 노드를 건드리지 않는 노드 추가"
          hint="새 노드만 대상으로 · 노드 비우기·삭제를 감사 로그에"
          module="노드 추가"
        >
          <p>
            노드를 추가하는 플레이북이 기존 노드의 컨테이너 런타임까지 재시작할 수 있었습니다. 운영 중인
            워크로드에 영향이 가지 않도록 <Highlight>새 노드만 대상</Highlight>으로 삼게 고치고, 노드
            비우기·삭제가 감사 로그에 남게 해 팀 저장소에 반영했습니다.
          </p>
        </AccordionSection>

        <AccordionSection
          title="이전 메이저 버전 이관 도구"
          hint="백업 → 재설치 → 복원 · 시험 스크립트"
          module="이관"
        >
          <p>
            이전 메이저 버전 클러스터를 새 버전으로 옮기는 절차가 수작업이었습니다.{" "}
            <Highlight>백업 → 재설치 → 복원</Highlight>으로 옮기는 이관 도구와, 그 과정을 되풀이해 확인하는
            시험 스크립트를 작성해 팀 저장소에 반영했습니다.
          </p>
        </AccordionSection>
      </div>

      <div className="border-t border-border" />

      {/* 데이터·네트워크 */}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">데이터·네트워크</h2>

        <AccordionSection
          title="데이터 모듈 - CloudNativePG와 S3 호환 스토리지 백업"
          hint="클러스터 안 S3 스토리지(RustFS) 구축 · DB 이전 시험에서 쓰기 정지 89초"
          module="데이터"
        >
          <p>
            플랫폼 DB를 따로 떼어 백업·복구할 수 있어야 했습니다. <Highlight>CloudNativePG</Highlight>로
            분리하고, 클러스터 안에 <Highlight>S3 호환 오브젝트 스토리지(RustFS)</Highlight>를 함께 구축해 WAL과 일일 백업을
            보내는 데이터 모듈, 그리고 기존 DB에서 옮겨 오는 이전 플레이북을 작성했습니다. 사이트에 이미 S3가 있으면
            바깥 S3로 백업을 보낼 수도 있습니다.
          </p>
          <p>
            테스트 클러스터 이전 시험에서 <Highlight>쓰기가 89초 멈췄고</Highlight>, 팀 저장소에 반영했습니다.
          </p>
        </AccordionSection>

        <AccordionSection
          title="출발지 IP 고정 - Cilium Egress Gateway와 kube-vip"
          hint="게이트웨이 노드 장애 시 끊김 약 20초"
          module="네트워크"
        >
          <p>
            클러스터 밖 방화벽이 출발지 IP 허용 목록을 요구하는 환경이 있습니다.{" "}
            <Highlight>Cilium Egress Gateway와 kube-vip</Highlight>로 클러스터 밖으로 나가는 트래픽의 출발지
            IP를 고정하는 기능을, 켜고 끌 수 있는 선택 기능으로 작성했습니다.
          </p>
          <p>
            테스트 클러스터에서 게이트웨이 노드를 내렸을 때 <Highlight>약 20초 끊겼고</Highlight>, 팀 저장소에 반영했습니다.
          </p>
        </AccordionSection>

        <AccordionSection
          title="마스터 IP·VIP 변경 - 재설치 없이"
          hint="API 끊김 30초(같은 대역) · 44초(대역 변경)"
          module="네트워크"
        >
          <p>
            운영 중인 클러스터에서 마스터 IP나 대역이 바뀌는 경우가 있는데, 정리된 절차가 없었습니다. 단일 마스터
            클러스터의 <Highlight>마스터 IP·API 서버 VIP·Ingress VIP</Highlight>를 재설치 없이 바꾸는 절차서와
            스크립트를 만들고, 두 버전에서 리허설했습니다.
          </p>
          <p>
            API 서버 VIP를 쓰는 구성이면 워커에는 마스터 IP가 한 곳도 남지 않아, 같은 대역에서 IP만 바뀔 때는
            마스터 한 대만 고치면 됩니다. 대역이 바뀌면 VIP와 Ingress IP 풀도 같이 옮깁니다. 테스트 클러스터 실측으로
            API 끊김은 <Highlight>30초(같은 대역) · 44초(대역 변경)</Highlight>, Ingress 끊김은 0초 · 8초였습니다.
          </p>
        </AccordionSection>

        <AccordionSection
          title="InfiniBand 네트워크 오퍼레이터 설치 검증"
          hint="Multus · IPoIB · 설치 뒤에 켤 때 빠지는 조건을 검사로"
          module="네트워크"
        >
          <p>
            GPU 클러스터는 노드 사이 통신에 InfiniBand를 쓰는 곳이 많습니다. AIPub은 노드의 InfiniBand 포트를
            쿠버네티스 확장 리소스로 만들어, 사용자가 CPU나 GPU처럼 <Highlight>개수로 요청</Highlight>하게 합니다
            (Multus · IPoIB CNI).
          </p>
          <p>
            이 오퍼레이터를 설치 뒤에 따로 켤 때 빠지는 조건이 있는 것을 시험으로 찾아, 설치기가 Multus가 실제로
            떠 있는지 확인하고 관련 컴포넌트의 권한 설정을 <Highlight>다시 맞추는 단계</Highlight>를 추가해
            팀 저장소에 반영했습니다.
          </p>
        </AccordionSection>
      </div>

      <div className="border-t border-border" />

      {/* GPU 할당 */}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">알아 두는 것 - GPU 할당 방식</h2>
        <p>
          설치기를 고치려면 그 위에서 GPU가 어떻게 나뉘는지 알아야 해서 정리해 둔 내용입니다. GPU 한 장마다
          아래 중 하나를 고르고, 방식마다 다른 확장 리소스 이름으로 노출돼 스케줄러가 그 개수로 배치합니다.
        </p>

        <AccordionSection
          title="GPU를 나누는 네 가지 방식"
          hint="통째로 · MIG(하드웨어) · MPS 기반 분할(소프트웨어) · 동적 분할"
          module="GPU"
        >
          <ul className="space-y-1.5 list-disc pl-5">
            <li><Highlight>통째로</Highlight> - 나누지 않고 한 장을 파드 하나가 씀. 학습·대형 추론</li>
            <li><Highlight>MIG</Highlight> - NVIDIA 하드웨어 분할. 격리가 가장 강하지만 지원 GPU가 정해져 있고, 구성을 바꿀 때 재부팅이 필요할 수 있음</li>
            <li><Highlight>MPS 기반 분할</Highlight> - 소프트웨어로 메모리·연산 비율을 제한. 작은 추론을 여럿 올릴 때. 같은 GPU를 쓰는 워크로드끼리 격리되지 않음</li>
            <li><Highlight>동적 분할</Highlight> - GPU 안의 연산 단위를 공간으로 나눠 주고, 쉬는 몫은 다른 컨테이너에 다시 나눠 줌. 시끄러운 이웃으로부터 응답 시간을 지킬 때</li>
          </ul>
          <p>
            나눠 쓸수록 밀도는 올라가지만 격리는 약해집니다. MPS를 쓰는 방식은 한 워크로드의 치명적 오류가 같은
            GPU의 다른 워크로드로 번질 수 있어, 운영에서는 <Highlight>강제 종료·OOM을 피하는 것</Highlight>이 중요합니다.
            노드를 추가하거나 런타임을 재시작할 때 기존 노드를 건드리지 않도록 설치기를 고친 것도 이 때문입니다.
          </p>
        </AccordionSection>
      </div>

      <div className="border-t border-border" />

      {/* 현장·오픈소스 */}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">현장 대응·오픈소스</h2>

        <AccordionSection
          title="현장에서 나온 문제를 설치기 수정으로"
          hint="고객사 설치·버전 업그레이드 현장(출장) 지원"
          module="현장 대응"
        >
          <p>
            고객사 설치·버전 업그레이드 현장을 지원하면서, 현장에서 나온 문제를 그 자리의 우회로 끝내지 않고{" "}
            <Highlight>설치기 수정으로 되돌렸습니다</Highlight>.
          </p>
          <ul className="space-y-1.5 list-disc pl-5">
            <li>코어 수가 많은 노드에서 프록시가 파일 열기 한도로 죽는 문제 → 워커 수를 정하는 옵션</li>
            <li>재부팅 뒤 swap이 다시 켜져 kubelet이 내려가는 문제 → swap 유닛 차단</li>
            <li>이전 설치 흔적 때문에 초기화가 멈추는 문제 → 방어 로직</li>
          </ul>
        </AccordionSection>

        <AccordionSection
          title="공개 저장소 k8s-installer 기여"
          hint="설치 전 환경 점검 · swap 차단 · 가상환경 복구 · 초기화 방어 로직 (리뷰 중)"
          module="오픈소스"
        >
          <p>
            Kubernetes 설치기인 <Highlight>k8s-installer</Highlight>는 공개 저장소입니다. 설치 전 노드 환경
            점검, 재부팅 뒤 swap 차단, 깨진 가상환경 자동 복구, 초기화 방어 로직 등을 PR로 올렸습니다. (리뷰 중)
          </p>
        </AccordionSection>
      </div>
    </div>
  );
}
