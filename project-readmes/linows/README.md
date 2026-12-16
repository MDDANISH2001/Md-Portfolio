<div align="center">

# 🛡️ Linows

**A security-first, local-first desktop operating system for x86_64, designed in the open, one architecture decision at a time.**

Strong process isolation · No mandatory accounts, cloud or telemetry · Owner-controlled keys, updates and recovery

[![Status](https://img.shields.io/badge/status-pre--implementation-orange)](#-project-status)
[![Milestone](https://img.shields.io/badge/milestone-M0_%28toolchain_%26_CI%29-blue)](#-roadmap)
[![Rust](https://img.shields.io/badge/Rust-1.100.1_%28pinned%29-000000?logo=rust&logoColor=white)](rust-toolchain.toml)
![Target](https://img.shields.io/badge/target-x86__64-6E4C13)
[![ADRs](https://img.shields.io/badge/ADRs-7-8A2BE2)](docs/architecture/decisions/)
[![SBOM](https://img.shields.io/badge/SBOM-CycloneDX-4B9CD3)](#-build-and-verify)
[![License](https://img.shields.io/badge/license-not_yet_chosen-lightgrey)](#-license)

</div>

> [!IMPORTANT]
> **Linows is pre-implementation.** No kernel, driver, desktop or userspace code exists yet. What this repository contains today is a complete architecture proposal (10 design documents and 7 Architecture Decision Records), a repository skeleton that follows it, and a verified M0 Rust toolchain, CI and supply-chain pipeline. Every capability described below is a **design target with acceptance criteria, not a shipped feature.**

> [!NOTE]
> The project was originally called **customOS**, and the documents, crate descriptions and paths in this repository still use that name. Linows is the same project.

---

## 📑 Table of contents

- [Vision](#-vision)
- [Design principles](#-design-principles)
- [Project status](#-project-status)
- [The two-track kernel strategy](#-the-two-track-kernel-strategy)
- [System architecture (Track A)](#-system-architecture-track-a)
- [Security model](#-security-model)
- [Windows compatibility, honestly scoped](#-windows-compatibility-honestly-scoped)
- [Architecture Decision Records](#-architecture-decision-records)
- [Repository layout](#-repository-layout)
- [Build and verify](#-build-and-verify)
- [Roadmap](#-roadmap)
- [Reading the design docs](#-reading-the-design-docs)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)

---

## 🎯 Vision

A general-purpose desktop OS for Intel and AMD x86_64 machines where the **owner of the device is in control**:

- **Strong process and application isolation.** Every GUI app, first-party ones included, runs sandboxed. A permission prompt is backed by kernel-level enforcement, not by an in-process check.
- **Local-first operation.** No mandatory vendor account, cloud service or telemetry. There is no code path that phones home unless it is a visible, user-owned feature.
- **Owner-controlled trust.** Secure Boot keys, update-signing keys, disk-encryption recovery and permissions belong to the owner, not to a vendor.
- **A modern graphical desktop** with an original Wayland compositor and native developer tooling.
- **Windows application and game compatibility**, scoped and measured instead of assumed.

The documents are candid about the cost of that combination. The design opens by noting that ReactOS, the project that has pushed hardest on "from-scratch kernel plus Windows compatibility", is about 30 years old and still alpha software. That evidence is why Linows uses a two-track strategy instead of betting everything on one kernel.

---

## 🧭 Design principles

These are treated as non-negotiable in the project charter:

1. Inspect and evaluate existing open-source components **before** writing new implementations.
2. Prefer mature, maintained, legally compatible components.
3. Keep upstream code strictly separate from original code (`third_party/`, with a patch series instead of in-place edits).
4. Never assume Windows compatibility just because the kernel is compatible.
5. Security is part of every architectural decision, not polish applied afterwards.
6. Every claim needs evidence, tests and documented acceptance criteria.
7. No silent external dependencies and no privileged scripts fetched at runtime.
8. Every significant decision gets an ADR.
9. Nothing is called complete without verification.

---

## 📊 Project status

| Milestone | Scope | Status |
| --- | --- | --- |
| **M0** Decisions and environment | Ratify ADRs, pinned toolchain, CI, SBOM, license scanning, reference hardware | 🟡 **In progress** (details below) |
| **M1** Track A: hardened boot-to-desktop | Hardened Linux kernel, UEFI Secure Boot with owner keys, Smithay compositor "hello desktop", LUKS2 + TPM2 | ⚪ Not started |
| **M2** Sandboxing and permission broker | Namespaces, seccomp-bpf, Landlock, cgroups v2; deny-by-default broker; first-party apps; signed A/B updates; audit log | ⚪ Not started |
| **M3** Windows compatibility MVP | Wine + DXVK/VKD3D-Proton inside the sandbox; automated harness; ~20-title corpus with five-tier results | ⚪ Not started |
| **M4** Hardware breadth and perf/reliability gates | Validated hardware matrix; performance and crash-recovery budgets enforced in CI | ⚪ Not started |
| **M5** Track B: microkernel skeleton | Long mode, GDT/IDT/paging, minimal scheduler, capability/IPC primitive, serial console | ⚪ Not started (separate repository) |
| **M6** Re-evaluate Track B | Decide Track B's future against measured results and ADR-0005 criteria | ⚪ Not started |

### What M0 has actually delivered

Taken from [`m0-verification-report.md`](docs/architecture/m0-verification-report.md), which only marks something done if it was run and observed (second pass, 2026-11-28, WSL2 Ubuntu):

| Check | Result |
| --- | --- |
| `cargo xtask check` (rustfmt, clippy `-D warnings`, tests) | ✅ Pass |
| `cargo xtask deny` (license and advisory scan) | ✅ Pass |
| `cargo xtask sbom` (CycloneDX JSON for each crate) | ✅ Pass; SBOMs committed |
| ADR-0001, 0005, 0006, 0007 | ✅ Accepted (2026-11-25) |
| Track B UEFI smoke test booting under QEMU + OVMF, GDB attach | ✅ Pass (in the separate Track B repository) |
| CI workflow observed green on a GitHub runner | ⏳ Not yet confirmed in the report; every command it runs was verified locally |
| ADR-0002 (Rust) and ADR-0004 (compositor) ratified | ⏳ Still `Proposed` |
| Project license chosen | ⏳ Open |
| Intel and AMD reference machines acquired | ⏳ Open |

The verification pass also documents eight real problems it found and fixed, including a stale toolchain pin, a workspace-wide target misconfiguration, wrong OVMF firmware filenames and a failed tool install whose exit code was masked by a pipe. The point of the report is that "written" and "verified" are kept separate.

---

## 🔀 The two-track kernel strategy

Decided in [ADR-0001](docs/architecture/decisions/0001-kernel-track-strategy.md) after comparing three approaches in [`01-kernel-approach-comparison.md`](docs/architecture/01-kernel-approach-comparison.md): a pure custom kernel, an NT-compatible kernel (ReactOS-style), and a Linux-based system.

```mermaid
flowchart LR
    subgraph A["Track A: production (this repository)"]
        direction TB
        A1["Hardened Linux kernel"] --> A2["Original userspace:<br/>sandbox, permission broker,<br/>update service"]
        A2 --> A3["Smithay-based compositor<br/>and first-party apps"]
        A2 --> A4["Wine + DXVK/VKD3D-Proton<br/>as an ordinary sandboxed app"]
    end
    subgraph B["Track B: research (separate repository)"]
        direction TB
        B1["Capability microkernel<br/>(from scratch or seL4-derived)"] --> B2["User-space drivers<br/>and IPC servers"]
    end
    G{{"ADR-0005<br/>measurable transition gate"}}
    B -. "only if all criteria are met" .-> G
    G -. "may be considered for production" .-> A
```

| | Track A | Track B |
| --- | --- | --- |
| Purpose | Ship a usable, hardened desktop | Kernel independence as genuine R&D |
| Kernel | Linux, hardened config | Capability microkernel; seL4 base vs. from scratch is still open |
| Desktop | Yes, from M1 | Explicitly not in early milestones |
| Windows compatibility | Yes, via Wine/Proton (M3) | **No promise** until experimentally demonstrated |
| Where | This repository | Its own repository and build pipeline ([ADR-0006](docs/architecture/decisions/0006-track-b-repository-separation.md)) |

ADR-0001 was accepted with **eight binding owner conditions**. Linux is the initial production kernel, not a permanent one. The custom kernel gets its own repo. The desktop gets one narrow platform interface. Subsystem boundaries are documented. Windows compatibility is its own subsystem. No Wine-on-Track-B promise is made. Transition criteria are measurable. Full cross-kernel portability is out of scope from day one.

> [!NOTE]
> The Track B repository (`customos-kernel`) is referenced throughout the docs as a local sibling folder. It is not linked from here because a relative link to a sibling repository does not resolve on GitHub.
> <!-- TODO (author): once the Track B repository is published, replace this note with a link such as https://github.com/MDDANISH2001/<track-b-repo-name> -->

---

## 🏗️ System architecture (Track A)

The layering proposed in [`03-system-architecture.md`](docs/architecture/03-system-architecture.md) §3.1, from firmware up:

```mermaid
flowchart TB
    Apps["Applications: first-party and third-party, sandboxed and unprivileged<br/>(including the Windows-compatibility container)"]
    subgraph Desktop["Desktop layer"]
        Comp["Original Wayland compositor (Smithay) + PipeWire"]
        FP["First-party apps: file manager, settings, terminal, store"]
        PI["Platform interface (ADR-0007)<br/>display, input, audio, session<br/>one backend: DRM-KMS, libinput, PipeWire"]
    end
    subgraph Iso["Isolation and trust services"]
        Sandbox["Sandbox: namespaces + seccomp-bpf + Landlock + cgroups v2"]
        Broker["Permission broker<br/>(privileged, policy decision point)"]
        Update["Update service<br/>(signed, image-based, A/B)"]
    end
    Core["Core privileged userspace: minimal init, device manager (udev),<br/>network manager (default-deny firewall), logging and audit"]
    Kernel["Linux kernel: hardened config, enforced module signing, lockdown mode,<br/>KASLR, SMEP, SMAP, CFI, shadow stacks"]
    Boot["Firmware and boot: UEFI Secure Boot with owner-controlled keys,<br/>TPM2 measured boot, signed initramfs"]

    Apps --> Desktop
    Desktop --> Iso
    Iso --> Core
    Core --> Kernel
    Kernel --> Boot
    Comp --- PI
```

Key decisions behind this layering:

- **The permission broker is a real trust boundary.** Capability grants (camera, microphone, file paths, network, devices) are applied through namespace, seccomp and Landlock configuration **before** the sandboxed process starts, so an app can't bypass them by calling a lower-level syscall.
- **No "trusted app" exception list.** Every GUI app runs in the sandbox, first-party ones included.
- **The Windows-compatibility container is just another sandboxed app.** It gets exactly what the user granted, nothing more.
- **Updates are image-based A/B (OSTree/dm-verity style) and signed with owner-held keys.** They can come from any mirror or be sideloaded; the signature is what's trusted, not the transport.
- **Exactly one abstraction seam.** Only the compositor's platform-facing surface is abstracted ([ADR-0007](docs/architecture/decisions/0007-platform-abstraction-boundary.md)). The broker, sandbox, update service and compat container are written directly against Linux on purpose.

### Documented subsystem interfaces

| Subsystem | Interface boundary |
| --- | --- |
| Permission broker | Request/grant protocol (capability, requesting process identity, decision) that every sandboxed process must go through, enforced by kernel sandbox primitives |
| Platform interface | Display, input, audio and session backend trait for the compositor; one implementation today |
| Update service | Signed image manifest format and an A/B slot-switch protocol |
| Windows-compatibility container | Same sandbox boundary as any app; Wine, DXVK and VKD3D-Proton are pinned dependencies, not forks |

---

## 🔐 Security model

Summarised from [`05-security-threat-model.md`](docs/architecture/05-security-threat-model.md). The document's opening rule is that nothing here should be read as "unhackable". Every mitigation states its residual risk.

**Trust chain (Track A).** Each arrow is a point where a capability check happens, not an implicit extension of trust:

```mermaid
flowchart LR
    FW["Firmware / boot<br/>owner Secure Boot keys,<br/>measured boot"] --> K["Kernel"]
    K --> PS["Privileged services"]
    PS --> PB["Permission broker"]
    PB --> SA["Sandboxed apps"]
    PB --> WC["Windows-compat container<br/>(an ordinary sandboxed app)"]
```

| Adversary | Main mitigations |
| --- | --- |
| Malicious or compromised app | Deny-by-default broker, per-app namespaces, seccomp-bpf, Landlock and cgroups v2 |
| Malicious Windows binary under Wine | The same sandbox as any app; Wine's own attack surface is an accepted residual risk |
| Remote network attacker | Default-deny firewall, hardened services, no default SSH or remote-admin listener |
| Physical / "evil maid" | Owner-keyed Secure Boot, TPM2 measured boot, dm-verity system partition, LUKS2 with TPM2-sealed keys, IOMMU DMA protection |
| Supply chain | Pinned and reviewed dependencies, reproducible builds, SBOMs, signing keys kept out of CI and out of the source tree |
| Malicious update | Signature verification, A/B rollback, measured-boot attestation |

**Accepted residual risks, stated openly:** compromise of the owner's own signing keys; speculative-execution hardware flaws (mitigated, not eliminated); invasive physical attacks such as chip-off or bus probing; and the extra attack surface that Wine adds.

The threat model also refuses an easy shortcut: **a formally verified kernel is not the same as a secure OS.** seL4's proofs cover its kernel, not the brand-new drivers and services built on top of it. So each track's security case is argued on its own terms.

---

## 🎮 Windows compatibility, honestly scoped

From [`04-windows-compatibility-feasibility.md`](docs/architecture/04-windows-compatibility-feasibility.md) and [ADR-0003](docs/architecture/decisions/0003-windows-compatibility-strategy.md):

- **Reuse, don't reimplement.** Use Wine plus DXVK/VKD3D-Proton on Track A, the same architecture Valve ships at scale with Proton. Writing an NT-compatible subsystem from scratch is rejected.
- **Measured, not claimed.** A named test corpus of about 20 titles, an automated harness and a **five-tier classification** per title, version and hardware: not supported, loads but fails, runs with missing features, functional, and verified.
- **Permanent non-goals.** Kernel-mode Windows drivers and kernel-mode anti-cheat will not work on either track. This is stated up front, not discovered later.
- **Clean-room only.** Work is based on public Microsoft documentation and black-box observation, never on leaked source.

---

## 📜 Architecture Decision Records

All ADRs live in [`docs/architecture/decisions/`](docs/architecture/decisions/) and follow a common [template](docs/architecture/decisions/TEMPLATE.md): context, options considered, decision, what would change it, consequences, and a migration or rollback path.

| ADR | Title | Status | Decision in one line |
| --- | --- | --- | --- |
| [0001](docs/architecture/decisions/0001-kernel-track-strategy.md) | Kernel track strategy | ✅ Accepted (2026-11-25) | Two tracks: a hardened Linux production track plus an independent microkernel R&D track, under 8 binding owner conditions |
| [0002](docs/architecture/decisions/0002-primary-systems-language.md) | Primary systems language | 📝 Proposed | Rust for all new code; C only for early boot and FFI shims, and every `unsafe` block reviewed like C |
| [0003](docs/architecture/decisions/0003-windows-compatibility-strategy.md) | Windows compatibility strategy | 📝 Proposed (amended 2026-11-25) | Reuse Wine + DXVK/VKD3D-Proton on Track A only, inside the normal sandbox; no Track B compatibility promise |
| [0004](docs/architecture/decisions/0004-graphics-and-display-stack.md) | Graphics and display stack | 📝 Proposed (revisit at M1) | An original compositor on the Smithay toolkit, with Mesa and PipeWire, instead of forking a desktop environment |
| [0005](docs/architecture/decisions/0005-kernel-transition-criteria.md) | Kernel transition criteria | ✅ Accepted (2026-11-25) | Track B can only be *considered* for production after six measurable criteria: hardware, drivers, POSIX host surface, a measured Wine smoke corpus, security parity and resourcing |
| [0006](docs/architecture/decisions/0006-track-b-repository-separation.md) | Track B repository separation | ✅ Accepted (2026-11-25) | The custom kernel lives in its own repository with its own CI; this repo keeps only a pointer |
| [0007](docs/architecture/decisions/0007-platform-abstraction-boundary.md) | Platform abstraction boundary | ✅ Accepted (2026-11-25) | Abstract only the compositor's display, input, audio and session backend; everything else stays Linux-native |

---

## 🗂️ Repository layout

```text
linows/
├── README.md
├── Cargo.toml                  # Rust workspace: xtask + crates/*
├── Cargo.lock
├── rust-toolchain.toml         # pinned toolchain (1.100.1, rustfmt, clippy)
├── deny.toml                   # cargo-deny policy: licenses, advisories, bans, sources
├── .cargo/config.toml          # `cargo xtask` alias
├── .github/workflows/ci.yml    # Track A CI: check → deny → SBOM → upload artifact
├── xtask/                      # build orchestration (`cargo xtask check | deny | sbom`)
│   └── xtask.cdx.json          # generated CycloneDX SBOM
├── crates/
│   └── toolchain-check/        # M0 toolchain smoke-test crate (not product code)
├── docs/architecture/
│   ├── 00-overview.md … 09-risks-and-open-decisions.md
│   ├── m0-setup-guide.md       # step-by-step WSL2 dev environment
│   ├── m0-verification-report.md
│   └── decisions/              # ADR-0001 … ADR-0007 + TEMPLATE.md
├── third_party/
│   └── NOTICE.md               # index of vendored code (empty so far)
├── legal/
│   ├── sbom/                   # release SBOMs (placeholder)
│   └── license-audit/          # per-component license reviews (placeholder)
├── tools/
│   ├── ci/                     # placeholder
│   └── scripts/setup-dev-env.sh # idempotent WSL2/Ubuntu workstation setup
├── tests/
│   ├── corpus/                 # future Windows-compat test corpus (placeholder)
│   └── harness/                # future compat/regression harness (placeholder)
├── track-a-linux-based/        # where Track A code will land (README only today)
└── track-b-custom-kernel/      # pointer stub; Track B lives in its own repository
```

The planned Track A subfolders (`userspace/compositor`, `permission-broker`, `update-service`, `sandbox`, `packaging`) are described in [`07-repository-structure.md`](docs/architecture/07-repository-structure.md) and do not exist yet.

---

## 🔧 Build and verify

Development happens in **Linux, or WSL2 Ubuntu on Windows**. The reasons are in [`m0-setup-guide.md`](docs/architecture/m0-setup-guide.md): Track A is Linux-based, and CI runs on `ubuntu-latest`.

```bash
# one-time setup (idempotent): build tools, clang/llvm, rustup, cargo-deny, cargo-cyclonedx
bash tools/scripts/setup-dev-env.sh
```

```bash
cargo xtask check   # cargo fmt --all --check, clippy --workspace --all-targets -D warnings, cargo test --workspace
cargo xtask deny    # cargo deny check: license allowlist, RustSec advisories, bans, allowed sources
cargo xtask sbom    # cargo cyclonedx --format json  ->  <crate>/<crate>.cdx.json
```

`xtask` is a small dependency-free Rust binary. Its own source notes that four subcommands don't justify pulling in an argument-parsing crate.

**Supply-chain policy (`deny.toml`).** Third-party licenses are limited to MIT, Apache-2.0 (including the LLVM exception), BSD-2/3-Clause, ISC and Unicode-3.0. Yanked crates are denied, wildcard versions are denied, and only the crates.io registry is allowed (unknown registries and git sources are denied).

**CI (`.github/workflows/ci.yml`).** On every push to `main`/`master` and every pull request it installs the pinned toolchain, then runs `cargo xtask check`, `cargo xtask deny` and `cargo xtask sbom`, and uploads every `*.cdx.json` as a build artifact. It is deliberately independent of Track B's CI, with no shared jobs or caches.

**SBOMs.** `xtask/xtask.cdx.json` and `crates/toolchain-check/toolchain-check.cdx.json` are CycloneDX 1.3 documents generated by `cargo-cyclonedx` 0.5.10. They list zero components, which is correct because there are no third-party dependencies yet.

---

## 🗺️ Roadmap

Every milestone in [`08-implementation-roadmap.md`](docs/architecture/08-implementation-roadmap.md) has scope, explicit non-goals and the evidence needed to call it done. "It booted once in QEMU" does not count.

- [ ] **M0** Ratify ADR-0002 and ADR-0004, choose a project license, acquire Intel and AMD reference machines, see CI green on GitHub
- [ ] **M1** Reproducible signed boot (QEMU and real hardware) to a minimal compositor scene, plus a tested disk-encryption recovery path
- [ ] **M2** An abuse-case test suite proving a sandboxed app can't reach an ungranted capability, plus update and rollback on real hardware
- [ ] **M3** Compat harness results for every corpus title, re-run on every change to the compat, graphics or audio stack
- [ ] **M4** CI fails a pull request that regresses a performance budget; documented crash-recovery test (panic or power loss during update)
- [ ] **M5** Track B kernel test suite (scheduling, IPC, capability revocation) passing on QEMU and real hardware
- [ ] **M6** Evidence-based decision on Track B's future

Still intentionally undecided: Track B's syscall/capability ABI, the first-party GUI toolkit, the package format and multi-user scope. The roadmap's own timeline note says a solo effort should expect a multi-year horizon.

---

## 📚 Reading the design docs

Start with the overview and read in order:

1. [`00-overview.md`](docs/architecture/00-overview.md): the central tension in the brief and how to read the set
2. [`01-kernel-approach-comparison.md`](docs/architecture/01-kernel-approach-comparison.md): custom vs. NT-compatible vs. Linux-based
3. [`02-component-inventory.md`](docs/architecture/02-component-inventory.md): candidate upstream components, licenses and maintenance signals
4. [`03-system-architecture.md`](docs/architecture/03-system-architecture.md): layering for both tracks
5. [`04-windows-compatibility-feasibility.md`](docs/architecture/04-windows-compatibility-feasibility.md)
6. [`05-security-threat-model.md`](docs/architecture/05-security-threat-model.md)
7. [`06-development-environment.md`](docs/architecture/06-development-environment.md): languages, toolchain, testing, CI integrity
8. [`07-repository-structure.md`](docs/architecture/07-repository-structure.md)
9. [`08-implementation-roadmap.md`](docs/architecture/08-implementation-roadmap.md)
10. [`09-risks-and-open-decisions.md`](docs/architecture/09-risks-and-open-decisions.md)

---

## 🤝 Contributing

The project is at the design stage, so the most useful contributions right now are **reviews of the architecture and ADRs**: challenge an assumption, point out a missed risk, or bring evidence about a component. Please open an issue.

Before writing code, the development-environment spec asks contributors to:

1. Read the ADRs for the subsystem being touched.
2. Make sure any new dependency has passed the per-component review in `02-component-inventory.md` (license read from the pinned release, maintenance status, pinned version) **before** it is added.
3. Know whether the change belongs to Track A or Track B, because the two have different acceptance criteria.

Vendored code goes into `third_party/` untouched, with an entry in `third_party/NOTICE.md`. Local patches live in a tracked patch series next to it. Significant decisions get a new ADR from the template.

---

## ⚖️ License

**No license has been chosen yet**, and there is no `LICENSE` file. Until one is added, default copyright applies and the code and documents may not be reused without permission. The `AGPL-3.0-or-later` value in `Cargo.toml` is explicitly recorded as a placeholder in the M0 verification report, not a decision.

<!-- TODO (author): pick a project license, add a top-level LICENSE file, update Cargo.toml's workspace license field, and record the choice in an ADR. -->

Third-party components will keep their own licenses and notices, indexed in [`third_party/NOTICE.md`](third_party/NOTICE.md).

---

## 👤 Author

**MD Danish**

[![GitHub](https://img.shields.io/badge/GitHub-MDDANISH2001-181717?logo=github)](https://github.com/MDDANISH2001)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-MD_Danish-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/md-danish-8366b4223/)
