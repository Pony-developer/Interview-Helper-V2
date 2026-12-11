import { htmlA11yGymModule } from "./html-modules/html-a11y-gym";
import { htmlAccessibilityModule } from "./html-modules/html-accessibility";
import { htmlAndJavascriptModule } from "./html-modules/html-and-javascript";
import { htmlAndWebModule } from "./html-modules/html-and-web";
import { htmlAriaModule } from "./html-modules/html-aria";
import { htmlBugHuntModule } from "./html-modules/html-bug-hunt";
import { htmlBugHuntThreeModule } from "./html-modules/html-bug-hunt-three";
import { htmlBugHuntTwoModule } from "./html-modules/html-bug-hunt-two";
import { htmlCheatSheetsModule } from "./html-modules/html-cheat-sheets";
import { htmlChoicesModule } from "./html-modules/html-choices";
import { htmlCleanCodeModule } from "./html-modules/html-clean-code";
import { htmlComponentsGymModule } from "./html-modules/html-components-gym";
import { htmlContentModelModule } from "./html-modules/html-content-model";
import { htmlDocumentModule } from "./html-modules/html-document";
import { htmlDynamicsGymModule } from "./html-modules/html-dynamics-gym";
import { htmlEmailsMarkupModule } from "./html-modules/html-emails-markup";
import { htmlFinalModule } from "./html-modules/html-final";
import { htmlFirstStepsModule } from "./html-modules/html-first-steps";
import { htmlForDynamicsModule } from "./html-modules/html-for-dynamics";
import { htmlFormsModule } from "./html-modules/html-forms";
import { htmlFormsAdvancedModule } from "./html-modules/html-forms-advanced";
import { htmlFormsGymModule } from "./html-modules/html-forms-gym";
import { htmlFrameworksModule } from "./html-modules/html-frameworks";
import { htmlFromBriefModule } from "./html-modules/html-from-brief";
import { htmlHeadGymModule } from "./html-modules/html-head-gym";
import { htmlI18nModule } from "./html-modules/html-i18n";
import { htmlImagesModule } from "./html-modules/html-images";
import { htmlInputsModule } from "./html-modules/html-inputs";
import { htmlInteractiveModule } from "./html-modules/html-interactive";
import { htmlInterviewModule } from "./html-modules/html-interview";
import { htmlLinksModule } from "./html-modules/html-links";
import { htmlListsModule } from "./html-modules/html-lists";
import { htmlMarathonModule } from "./html-modules/html-marathon";
import { htmlMarathonTwoModule } from "./html-modules/html-marathon-two";
import { htmlMediaModule } from "./html-modules/html-media";
import { htmlModernModule } from "./html-modules/html-modern";
import { htmlOneMinuteModule } from "./html-modules/html-one-minute";
import { htmlPagesGymModule } from "./html-modules/html-pages-gym";
import { htmlPerformanceModule } from "./html-modules/html-performance";
import { htmlSecurityModule } from "./html-modules/html-security";
import { htmlSemanticsModule } from "./html-modules/html-semantics";
import { htmlSeoModule } from "./html-modules/html-seo";
import { htmlSvgGymModule } from "./html-modules/html-svg-gym";
import { htmlSvgMathModule } from "./html-modules/html-svg-math";
import { htmlTablesModule } from "./html-modules/html-tables";
import { htmlTablesGymModule } from "./html-modules/html-tables-gym";
import { htmlTemplatesModule } from "./html-modules/html-templates";
import { htmlTextModule } from "./html-modules/html-text";
import { htmlValidationModule } from "./html-modules/html-validation";
import { htmlWebAppModule } from "./html-modules/html-web-app";
import { htmlWireframesModule } from "./html-modules/html-wireframes";
import type { ModuleDef } from "./types";

/**
 * The "HTML" course: from the first tag to accessible pages, forms, SEO, security and interview drills.
 * Lecture and task texts live in content/course-modules/html/<slide>.<en|uk>.md. Practices are markup that the
 * learner writes in the browser (src/lib/html-check); tests/unit/html-practice.test.ts checks every one of them.
 */
export const htmlModules: ModuleDef[] = [
  htmlFirstStepsModule,
  htmlDocumentModule,
  htmlTextModule,
  htmlListsModule,
  htmlLinksModule,
  htmlImagesModule,
  htmlMediaModule,
  htmlTablesModule,
  htmlSemanticsModule,
  htmlFormsModule,
  htmlInputsModule,
  htmlChoicesModule,
  htmlValidationModule,
  htmlAccessibilityModule,
  htmlAriaModule,
  htmlInteractiveModule,
  htmlTemplatesModule,
  htmlSeoModule,
  htmlPerformanceModule,
  htmlSecurityModule,
  htmlI18nModule,
  htmlSvgMathModule,
  htmlAndJavascriptModule,
  htmlEmailsMarkupModule,
  htmlForDynamicsModule,
  htmlCleanCodeModule,
  htmlAndWebModule,
  htmlContentModelModule,
  htmlFormsAdvancedModule,
  htmlModernModule,
  htmlFrameworksModule,
  htmlWebAppModule,
  htmlComponentsGymModule,
  htmlFormsGymModule,
  htmlTablesGymModule,
  htmlBugHuntModule,
  htmlBugHuntTwoModule,
  htmlOneMinuteModule,
  htmlA11yGymModule,
  htmlDynamicsGymModule,
  htmlHeadGymModule,
  htmlSvgGymModule,
  htmlWireframesModule,
  htmlPagesGymModule,
  htmlBugHuntThreeModule,
  htmlFromBriefModule,
  htmlMarathonModule,
  htmlMarathonTwoModule,
  htmlInterviewModule,
  htmlCheatSheetsModule,
  htmlFinalModule,
];
