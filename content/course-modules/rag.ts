import { basicsModule } from "./rag-modules/basics";
import { embeddingsModule } from "./rag-modules/embeddings";
import { chunksModule } from "./rag-modules/chunks";
import { indexesModule } from "./rag-modules/indexes";
import { hybridModule } from "./rag-modules/hybrid";
import { rerankingModule } from "./rag-modules/reranking";
import { contextModule } from "./rag-modules/context";
import { productionModule } from "./rag-modules/production";
import { measuringModule } from "./rag-modules/measuring";
import { finalModule } from "./rag-modules/final";
import type { ModuleDef } from "./types";

/**
 * The "RAG and Vector Search" course: from embeddings and chunking to vector indexes, hybrid search, reranking,
 * citations, access rights and measuring. Lecture and task texts live in content/course-modules/rag/<slide>.<en|uk>.md.
 * Practices run on Pyodide, which has no network, so toy embeddings and scripted models stand in for real ones;
 * check them with:
 *   npx tsx scripts/verify-python-practice.ts
 * In the lectures, a `python` block followed directly by a `text` block shows a program and its exact output, which
 * rag-modules/course.test.ts checks. Calls to a real API have no such block: the tests only parse them.
 */
export const ragModules: ModuleDef[] = [
  basicsModule,
  embeddingsModule,
  chunksModule,
  indexesModule,
  hybridModule,
  rerankingModule,
  contextModule,
  productionModule,
  measuringModule,
  finalModule,
];
