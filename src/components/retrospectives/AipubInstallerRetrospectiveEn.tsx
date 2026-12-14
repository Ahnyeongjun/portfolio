import React from 'react';
import { Highlight, FlowNode, AccordionSection, Arrow } from './AipubInstallerRetrospective';

export function AipubInstallerRetrospectiveEn({ description }: { description?: string }) {
  return (
    <div className="space-y-8 text-muted-foreground leading-relaxed">

      {/* Architecture */}
      <div className="p-5 rounded-xl border border-border bg-muted/20 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Architecture - air-gapped install flow and the cluster it builds</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <FlowNode highlight sub="Install bundle, image list check">Packager</FlowNode>
          <FlowNode highlight sub="Pre-flight checks, run plan">Install TUI</FlowNode>
          <FlowNode highlight sub="Node prep, Kubernetes (public repo)">k8s-installer</FlowNode>
          <FlowNode highlight sub="CRDs first → parallel Helm installs, version record">Platform installer</FlowNode>
        </div>
        <Arrow>↓ installs</Arrow>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2 flex">
            <FlowNode sub="User entry point (LoadBalancer VIP)">Cilium Ingress / Gateway</FlowNode>
          </div>
          <FlowNode highlight sub="Fixed source IP (optional)">Egress Gateway</FlowNode>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <FlowNode sub="Own CRDs, own controllers, own GPU scheduler (dynamic partitioning)">AIPub platform</FlowNode>
          <FlowNode sub="Harbor, user images">Image registry</FlowNode>
          <FlowNode sub="VictoriaMetrics, OpenSearch">Monitoring</FlowNode>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2 flex">
            <FlowNode highlight sub="CloudNativePG → WAL and daily backups to S3 storage (RustFS)">Data module</FlowNode>
          </div>
          <FlowNode highlight sub="Installed version per module">Install record</FlowNode>
        </div>
        <div className="flex">
          <FlowNode sub="Cilium (eBPF, replaces kube-proxy), kube-vip, InfiniBand operator (optional)">Kubernetes (kubeadm)</FlowNode>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <FlowNode highlight sub="DNS, NTP, API VIP (change procedure), internal registry">Host services</FlowNode>
          <FlowNode sub="Ubuntu, RHEL family">Control plane nodes</FlowNode>
          <FlowNode sub="NVIDIA driver, container runtime">GPU worker nodes</FlowNode>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <div className="flex-1 border-t border-dashed border-border" />
          <span className="shrink-0 px-2">Colored boxes: parts I built or changed. Everything goes up from one install bundle, with no internet.</span>
          <div className="flex-1 border-t border-dashed border-border" />
        </div>
      </div>

      {description && <p>{description}</p>}
      <p>
        My job is to <Highlight>shorten install time and make upgrades and node additions leave running workloads alone</Highlight>.
        All numbers below were measured on internal test clusters, and only items marked &quot;in review&quot; are not yet merged into the team repos.
      </p>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Install Speed and Packaging</h2>

        <AccordionSection
          title="Parallel Helm installs - a custom DAG runner vs. helmfile"
          hint="Platform install stage 336-358s → 137-150s (DAG), 151s (helmfile)"
          module="Install time"
        >
          <p>
            Helm charts were installed one at a time, so the platform install stage was slow. I first mapped the
            dependencies between charts, then built <Highlight>two ways to install them in parallel</Highlight> along
            those dependencies (a custom DAG runner and helmfile) and compared them on the same cluster.
          </p>
          <p>
            AIPub runs on its own CRDs, controllers, and scheduler, so even in parallel the{" "}
            <Highlight>CRDs have to go up first</Highlight>. On a test cluster the stage went from{" "}
            <Highlight>336-358s to 137-150s (DAG) and 151s (helmfile)</Highlight>.
          </p>
        </AccordionSection>

        <AccordionSection
          title="Missing-image check at packaging time"
          hint="Catches at build time what used to surface only during on-site install"
          module="Packaging"
        >
          <p>
            In an air-gapped site, an image missing from the install bundle cannot be fetched. Yet missing images were
            invisible at packaging time and only showed up during the on-site install.
          </p>
          <p>
            I <Highlight>defined the list of required images in the installer</Highlight> and made the packager check
            the bundle against it; merged into the team repos.
          </p>
        </AccordionSection>
      </div>

      <div className="border-t border-border" />

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Upgrades and Operations</h2>

        <AccordionSection
          title="Upgrades based on an install record"
          hint="Installed version per module recorded in the cluster, read by the install TUI for pre-flight checks"
          module="Upgrade"
        >
          <p>
            Nothing recorded which versions were installed on a cluster, so upgrade decisions relied on memory. The
            installer now <Highlight>records each module&apos;s installed version in the cluster</Highlight>, and the
            install TUI reads that record for its pre-flight checks and run plan.
          </p>
          <p>I also wrote the upgrade guide and the release-tag rule; both are merged into the team repos.</p>
        </AccordionSection>

        <AccordionSection
          title="Release and versioning - package only from tags"
          hint="Commit and tag recorded in the bundle, Jenkins PR checks and version builds"
          module="Release"
        >
          <p>
            A bundle could be built from any commit, so it was hard to trace which code a site was running. Releases are
            now <Highlight>packaged only from the tag of the same name</Highlight> (test builds are marked as such), the
            bundle records its commit and tag, and tags follow a per-milestone rule.
          </p>
          <p>
            The team&apos;s CI is <Highlight>Jenkins</Highlight>: every PR is checked, and bumping the install TUI&apos;s
            version file makes Jenkins publish the tag and binaries. On top of that, the install record shows whether the
            installer, packager, and TUI versions match.
          </p>
        </AccordionSection>

        <AccordionSection
          title="Log pipeline - starting from the storage unit (index)"
          hint="Fluent Bit → OpenSearch, index rejections fixed, audit logs in purpose-specific indices"
          module="Observability"
        >
          <p>
            Logs were being collected, but some were silently dropped. One index received{" "}
            <Highlight>both string and structured logs</Highlight>, so the field type was fixed by whichever arrived first
            that day and the other kind was rejected every day. Aligning the field in Fluent Bit let both through.
          </p>
          <p>
            It was also hard to find &quot;who deleted this pod, and when&quot;. I changed the audit policy so node drains,
            pod deletions, and node changes are recorded, and sent those logs to{" "}
            <Highlight>purpose-specific indices with their own retention</Highlight>. How you split indices decides search
            speed, retention cost, and what you can ask later, so I settled the storage unit before collection.
          </p>
          <p>
            Metrics go to VictoriaMetrics and logs to OpenSearch, and I used these logs in a real{" "}
            <Highlight>incident analysis</Highlight> (reproducing a case where workloads went down during a node addition).
          </p>
        </AccordionSection>

        <AccordionSection
          title="Adding nodes without touching existing ones"
          hint="Targets only new nodes, node drains and deletions go to the audit log"
          module="Add node"
        >
          <p>
            The add-node playbook could restart the container runtime on existing nodes too. I changed it to{" "}
            <Highlight>target only the new nodes</Highlight> so running workloads are not affected, and made node drains
            and deletions show up in the audit log; merged into the team repos.
          </p>
        </AccordionSection>

        <AccordionSection
          title="Migration tool from the previous major version"
          hint="Backup → reinstall → restore, with a test script"
          module="Migration"
        >
          <p>
            Moving a cluster from the previous major version was a manual procedure. I wrote a migration tool that moves it
            by <Highlight>backup → reinstall → restore</Highlight>, plus a test script that repeats the process to verify
            it; merged into the team repos.
          </p>
        </AccordionSection>
      </div>

      <div className="border-t border-border" />

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Data and Networking</h2>

        <AccordionSection
          title="Data module - CloudNativePG with backups to S3-compatible storage"
          hint="S3 storage (RustFS) inside the cluster, 89s of write pause in the DB migration test"
          module="Data"
        >
          <p>
            The platform DB had to be backed up and restored on its own. I wrote a data module that moves it to{" "}
            <Highlight>CloudNativePG</Highlight> and sends WAL and daily backups to an{" "}
            <Highlight>S3-compatible object store (RustFS)</Highlight> deployed inside the cluster, plus a playbook that
            migrates the existing DB. If a site already has S3, backups can go there instead.
          </p>
          <p>
            In the migration test on a test cluster, <Highlight>writes paused for 89s</Highlight>; merged into the team repos.
          </p>
        </AccordionSection>

        <AccordionSection
          title="Fixed source IP - Cilium Egress Gateway and kube-vip"
          hint="About 20s of interruption when the gateway node fails"
          module="Network"
        >
          <p>
            Some sites have external firewalls that require a source-IP allowlist. I wrote an optional feature that pins the
            source IP of traffic leaving the cluster using <Highlight>Cilium Egress Gateway and kube-vip</Highlight>.
          </p>
          <p>
            When the gateway node was taken down on a test cluster, traffic was <Highlight>interrupted for about 20s</Highlight>; merged into the team repos.
          </p>
        </AccordionSection>

        <AccordionSection
          title="Changing the master IP and VIPs - without reinstalling"
          hint="30s of API interruption (same subnet), 44s (new subnet)"
          module="Network"
        >
          <p>
            Running clusters sometimes need a new master IP or subnet, and there was no written procedure. I wrote a
            procedure and scripts that change the <Highlight>master IP, API server VIP, and Ingress VIP</Highlight> of a
            single-master cluster without reinstalling, and rehearsed it on two versions.
          </p>
          <p>
            With an API server VIP, workers never reference the master IP, so a same-subnet change touches only the master.
            A new subnet also moves the VIP and the Ingress IP pool. Measured on a test cluster, the API was interrupted for{" "}
            <Highlight>30s (same subnet) and 44s (new subnet)</Highlight>, and Ingress for 0s and 8s.
          </p>
        </AccordionSection>

        <AccordionSection
          title="Install checks for the InfiniBand network operator"
          hint="Multus, IPoIB, checks for what gets missed when enabled after install"
          module="Network"
        >
          <p>
            Many GPU clusters use InfiniBand between nodes. AIPub exposes each node&apos;s InfiniBand ports as Kubernetes
            extended resources, so users <Highlight>request them by count</Highlight> like CPUs or GPUs (Multus, IPoIB CNI).
          </p>
          <p>
            Testing showed that enabling this operator after install missed some conditions, so I added a step that checks
            Multus is actually running and <Highlight>re-syncs the related permissions</Highlight>; merged into the team repos.
          </p>
        </AccordionSection>
      </div>

      <div className="border-t border-border" />

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">Background - How GPUs Are Allocated</h2>
        <p>
          To change the installer I needed to know how GPUs are split on top of it. Each GPU uses one of the modes below,
          and each mode is exposed under its own extended resource name that the scheduler counts.
        </p>

        <AccordionSection
          title="Four ways to split a GPU"
          hint="Whole GPU, MIG (hardware), MPS-based split (software), dynamic partitioning"
          module="GPU"
        >
          <ul className="space-y-1.5 list-disc pl-5">
            <li><Highlight>Whole GPU</Highlight> - not split; one pod uses the whole card. Training and large inference</li>
            <li><Highlight>MIG</Highlight> - NVIDIA hardware partitioning. Strongest isolation, but only on supported GPUs, and reconfiguring may need a reboot</li>
            <li><Highlight>MPS-based split</Highlight> - software limits on memory and compute share. Many small inference jobs. Workloads on the same GPU are not isolated</li>
            <li><Highlight>Dynamic partitioning</Highlight> - hands out compute units inside the GPU by space and gives idle share to other containers. Protects latency from noisy neighbors</li>
          </ul>
          <p>
            The finer you split, the higher the density and the weaker the isolation. With MPS-based modes, a fatal error in
            one workload can spread to others on the same GPU, so in operation it matters to{" "}
            <Highlight>avoid forced kills and OOM</Highlight>. That is also why I changed the installer so adding nodes or
            restarting runtimes leaves existing nodes alone.
          </p>
        </AccordionSection>
      </div>

      <div className="border-t border-border" />

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-foreground">On-Site Support and Open Source</h2>

        <AccordionSection
          title="Turning on-site problems into installer fixes"
          hint="Supported customer installs and version upgrades on site"
          module="On-site"
        >
          <p>
            Supporting customer installs and upgrades on site, I did not stop at workarounds: problems found there{" "}
            <Highlight>went back into the installer as fixes</Highlight>.
          </p>
          <ul className="space-y-1.5 list-disc pl-5">
            <li>A proxy dying on its open-file limit on nodes with many cores → an option that sets the worker count</li>
            <li>Swap coming back after reboot and taking kubelet down → masking the swap units</li>
            <li>Reset getting stuck on leftovers from a previous install → guards</li>
          </ul>
        </AccordionSection>

        <AccordionSection
          title="Contributions to the public k8s-installer repo"
          hint="Pre-install checks, swap off, virtualenv repair, reset guards (in review)"
          module="Open source"
        >
          <p>
            <Highlight>k8s-installer</Highlight>, the Kubernetes installer, is a public repo. I opened PRs for a pre-install
            node environment check, keeping swap off after reboot, automatic repair of a broken virtualenv, and reset guards
            (in review).
          </p>
        </AccordionSection>
      </div>
    </div>
  );
}
