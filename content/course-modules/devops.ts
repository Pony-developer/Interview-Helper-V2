import { cicdModule, githubActionsModule } from "./devops-modules/cicd";
import { cloudModule, observabilityModule } from "./devops-modules/cloud-observability";
import { composeModule } from "./devops-modules/compose";
import { dockerBasicsModule } from "./devops-modules/docker-basics";
import { dockerfilesModule } from "./devops-modules/dockerfiles";
import { foundationsModule } from "./devops-modules/foundations";
import { k8sAppsModule } from "./devops-modules/k8s-apps";
import { k8sBasicsModule } from "./devops-modules/k8s-basics";
import { k8sPlatformModule } from "./devops-modules/k8s-platform";
import { linuxModule } from "./devops-modules/linux";
import { iacModule, otherCiModule } from "./devops-modules/pipelines-iac";
import { devopsInterviewModule, devsecopsModule, sreModule } from "./devops-modules/security-sre-interview";
import type { ModuleDef } from "./types";

/**
 * The "DevOps" course: culture and metrics, Linux and shell, Docker, Kubernetes, CI/CD pipelines,
 * Terraform and Ansible, cloud, observability, security, SRE and interview questions.
 * Lecture and task texts live in content/course-modules/devops/<slide>.<en|uk>.md.
 * Most practices are "config" ones: the learner writes a Dockerfile, a manifest or a pipeline and a
 * checklist grades it (src/lib/config-check). Check them with:
 *   npx tsx scripts/verify-config-practice.ts
 * The SQL and Git practices are checked by verify-sql-practice.ts and verify-git-practice.ts.
 */
export const devopsModules: ModuleDef[] = [
  foundationsModule,
  linuxModule,
  dockerBasicsModule,
  dockerfilesModule,
  composeModule,
  k8sBasicsModule,
  k8sAppsModule,
  k8sPlatformModule,
  cicdModule,
  githubActionsModule,
  otherCiModule,
  iacModule,
  cloudModule,
  observabilityModule,
  devsecopsModule,
  sreModule,
  devopsInterviewModule,
];
