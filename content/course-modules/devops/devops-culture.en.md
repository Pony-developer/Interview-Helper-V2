**DevOps** is a way of working in which the people who build software and the people who run it share one goal: deliver changes to users **quickly and safely**. It is a culture first, a set of practices second, and a list of tools only third.

## The problem it solves

In the classic split, developers were rewarded for *change* and operations for *stability*. Code was "thrown over the wall": releases were rare, huge and scary, and when one failed, each side blamed the other.

| Before | With DevOps |
| --- | --- |
| Release every few months | Release many times a day |
| Manual, documented in a wiki | Automated pipeline |
| "Works on my machine" | Same image everywhere |
| Dev and Ops are separate | One team owns the service in production |
| Find the guilty | Blameless postmortem |

## CALMS

A popular checklist for how DevOps a team really is:

- **C**ulture: shared responsibility, "you build it, you run it".
- **A**utomation: builds, tests, deployments, infrastructure.
- **L**ean: small batches, less work in progress, no waste.
- **M**easurement: you can't improve what you don't measure.
- **S**haring: knowledge, dashboards, on-call, lessons from failures.

## The Three Ways

From *The Phoenix Project* and *The DevOps Handbook*:

1. **Flow**: make work move quickly from idea to production. Small changes, few handoffs.
2. **Feedback**: learn about problems early. Tests, monitoring, alerts.
3. **Continual learning**: experiment, rehearse failures, improve a little every day.

## DevOps, SRE, platform engineering

- **DevOps** says *what* to aim for: shared ownership and fast, safe delivery.
- **SRE** (Site Reliability Engineering, from Google) is a concrete *how*: reliability targets (SLOs), error budgets, automation of operations work.
- **Platform engineering** builds an internal product, the **developer platform**, so that teams get pipelines, environments and monitoring by self-service.

## In an interview

"What is DevOps?" is almost always the first question. Avoid "it's Docker and Jenkins". A good answer: *"A culture of shared responsibility for delivering and running software, supported by automation such as CI/CD, infrastructure as code and monitoring. The result is small, frequent, low-risk releases."*
