import { a11yDeepModule } from "./css-modules/a11y-deep";
import { anchorsPopoversModule } from "./css-modules/anchors-popovers";
import { animationsModule } from "./css-modules/animations";
import { backgroundsBordersModule } from "./css-modules/backgrounds-borders";
import { boxModelModule } from "./css-modules/box-model";
import { cascadeModule } from "./css-modules/cascade";
import { cloneGymModule } from "./css-modules/clone-gym";
import { colorDeepModule } from "./css-modules/color-deep";
import { componentsGymModule } from "./css-modules/components-gym";
import { cssAndJavascriptModule } from "./css-modules/css-and-javascript";
import { cssArchitectureModule } from "./css-modules/css-architecture";
import { cssArtModule } from "./css-modules/css-art";
import { cssBattlesModule } from "./css-modules/css-battles";
import { cssBugHuntModule } from "./css-modules/css-bug-hunt";
import { cssBugHuntTwoModule } from "./css-modules/css-bug-hunt-two";
import { cssCheatSheetsModule } from "./css-modules/css-cheat-sheets";
import { cssFinalModule } from "./css-modules/css-final";
import { cssForDynamicsModule } from "./css-modules/css-for-dynamics";
import { cssInterviewModule } from "./css-modules/css-interview";
import { cssMarathonModule } from "./css-modules/css-marathon";
import { cssMarathonTwoModule } from "./css-modules/css-marathon-two";
import { customPropertiesModule } from "./css-modules/custom-properties";
import { designBasicsModule } from "./css-modules/design-basics";
import { displayFlowModule } from "./css-modules/display-flow";
import { dynamicsGymModule } from "./css-modules/dynamics-gym";
import { firstStepsModule } from "./css-modules/first-steps";
import { flexboxModule } from "./css-modules/flexbox";
import { frameworksCssModule } from "./css-modules/frameworks-css";
import { gridDeepModule } from "./css-modules/grid-deep";
import { gridModule } from "./css-modules/grid";
import { htmlEmailsModule } from "./css-modules/html-emails";
import { htmlForCssModule } from "./css-modules/html-for-css";
import { i18nWritingModule } from "./css-modules/i18n-writing";
import { interfaceGymModule } from "./css-modules/interface-gym";
import { layoutGymModule } from "./css-modules/layout-gym";
import { modernCssModule } from "./css-modules/modern-css";
import { performanceDebuggingModule } from "./css-modules/performance-debugging";
import { positioningModule } from "./css-modules/positioning";
import { responsiveModule } from "./css-modules/responsive";
import { sassToolingModule } from "./css-modules/sass-tooling";
import { scrollingModule } from "./css-modules/scrolling";
import { selectorsGymModule } from "./css-modules/selectors-gym";
import { selectorsModule } from "./css-modules/selectors";
import { statesFormsModule } from "./css-modules/states-forms";
import { svgCssModule } from "./css-modules/svg-css";
import { tablesA11yPrintModule } from "./css-modules/tables-a11y-print";
import { transformsTransitionsModule } from "./css-modules/transforms-transitions";
import { typographyDeepModule } from "./css-modules/typography-deep";
import { typographyModule } from "./css-modules/typography";
import { valuesUnitsModule } from "./css-modules/values-units";
import { visualEffectsModule } from "./css-modules/visual-effects";
import type { ModuleDef } from "./types";

/**
 * The "CSS" course: from the first rule to layouts, responsive design, animation, architecture and interview
 * drills. Lecture and task texts live in content/course-modules/css/<slide>.<en|uk>.md. Practices are pages the
 * learner styles in the browser; check them with:
 *   npx tsx scripts/verify-css-practice.ts
 */
export const cssModules: ModuleDef[] = [
  firstStepsModule,
  selectorsModule,
  cascadeModule,
  valuesUnitsModule,
  boxModelModule,
  typographyModule,
  backgroundsBordersModule,
  displayFlowModule,
  flexboxModule,
  gridModule,
  positioningModule,
  responsiveModule,
  statesFormsModule,
  transformsTransitionsModule,
  animationsModule,
  customPropertiesModule,
  modernCssModule,
  visualEffectsModule,
  tablesA11yPrintModule,
  cssArchitectureModule,
  performanceDebuggingModule,
  htmlForCssModule,
  cssAndJavascriptModule,
  designBasicsModule,
  svgCssModule,
  frameworksCssModule,
  sassToolingModule,
  htmlEmailsModule,
  colorDeepModule,
  typographyDeepModule,
  i18nWritingModule,
  anchorsPopoversModule,
  scrollingModule,
  a11yDeepModule,
  gridDeepModule,
  cssForDynamicsModule,
  componentsGymModule,
  layoutGymModule,
  cssBugHuntModule,
  selectorsGymModule,
  interfaceGymModule,
  cssArtModule,
  dynamicsGymModule,
  cssBugHuntTwoModule,
  cssMarathonModule,
  cloneGymModule,
  cssBattlesModule,
  cssMarathonTwoModule,
  cssInterviewModule,
  cssCheatSheetsModule,
  cssFinalModule,
];
