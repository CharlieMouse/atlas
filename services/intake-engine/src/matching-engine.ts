import { randomUUID } from "node:crypto";
import {
  CapabilityMatchResultSchema,
  type CapabilityMatchResult,
  type ImpactedSystem,
  type ModificationScope,
  type RiskLevel,
  type StructuredRequirementSpec,
  type SuggestedAction,
  type TaxonomyConfiguration,
  type TechnologyAsset,
} from "@atlas/schemas";

const STOP_WORDS = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "be",
  "by",
  "for",
  "from",
  "in",
  "into",
  "is",
  "it",
  "of",
  "on",
  "or",
  "that",
  "the",
  "then",
  "this",
  "to",
  "when",
  "with",
  "given",
  "string",
  "number",
  "boolean",
  "object",
  "array",
  "system",
  "service",
]);

function stemToken(token: string): string {
  return token
    .replace(/(ations?|ings?|ments?|ities|ers?|ies|ed|es|s)$/i, "")
    .slice(0, 12);
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

function extractSpecTokens(spec: StructuredRequirementSpec): {
  raw: Set<string>;
  stemmed: Set<string>;
} {
  const parts: string[] = [spec.title, spec.domain];

  for (const fr of spec.functional_requirements) {
    parts.push(fr.description);
    parts.push(...Object.keys(fr.input_data));
    parts.push(...Object.keys(fr.output_data));
  }

  for (const ac of spec.acceptance_criteria) {
    parts.push(ac.title, ...ac.given, ...ac.when, ...ac.then);
  }

  const tokens = tokenize(parts.join(" "));
  return {
    raw: new Set(tokens),
    stemmed: new Set(tokens.map(stemToken)),
  };
}

function extractAssetTokens(
  asset: TechnologyAsset,
  taxonomy: TaxonomyConfiguration,
): {
  raw: Set<string>;
  stemmed: Set<string>;
  matchedCapabilityIds: string[];
} {
  const linkedCaps = taxonomy.capabilities.filter((c) =>
    c.supporting_system_ids.includes(asset.asset_id),
  );
  const linkedProcesses = taxonomy.processes.filter(
    (p) =>
      p.assisted_by_system_ids.includes(asset.asset_id) ||
      asset.supported_process_ids.includes(p.process_id),
  );

  const parts: string[] = [
    asset.asset_id,
    asset.name,
    asset.description,
    asset.runtime_stack.primary_language,
    ...(asset.runtime_stack.frameworks ?? []),
    ...Object.keys(asset.tags),
    ...Object.values(asset.tags).map(String),
    ...linkedCaps.flatMap((c) => [c.capability_id, c.name, c.domain_tag]),
    ...linkedProcesses.flatMap((p) => [p.process_id, p.name, p.description]),
  ];

  const tokens = tokenize(parts.join(" "));
  return {
    raw: new Set(tokens),
    stemmed: new Set(tokens.map(stemToken)),
    matchedCapabilityIds: linkedCaps.map((c) => c.capability_id),
  };
}

function computeOverlapRecall(
  specSet: Set<string>,
  assetSet: Set<string>,
): number {
  if (specSet.size === 0 || assetSet.size === 0) return 0;
  let hits = 0;
  for (const token of assetSet) {
    if (specSet.has(token)) {
      hits += 1;
    }
  }
  const denom = Math.max(4, Math.min(specSet.size, assetSet.size) * 0.35);
  return Math.min(1, hits / denom);
}

function inferModificationScope(
  asset: TechnologyAsset,
  spec: StructuredRequirementSpec,
): ModificationScope {
  if (asset.asset_type === "legacy_database") {
    return "DATABASE_MIGRATION";
  }
  if (asset.asset_type === "excel_model") {
    return "BUSINESS_LOGIC";
  }
  if (
    asset.asset_type === "api_gateway" ||
    asset.asset_type === "web_service"
  ) {
    const text = `${spec.title} ${spec.functional_requirements.map((f) => f.description).join(" ")}`;
    if (/\b(ui|dashboard|screen|form|portal)\b/i.test(text)) {
      return "UI_COMPONENT";
    }
    return "API_ENDPOINT";
  }
  return "BUSINESS_LOGIC";
}

function inferRiskLevel(asset: TechnologyAsset): RiskLevel {
  if (
    asset.governance_tier === "TIER_1" &&
    asset.data_sensitivity === "RESTRICTED"
  ) {
    return "CRITICAL";
  }
  if (
    asset.governance_tier === "TIER_1" ||
    asset.asset_type === "excel_model" ||
    asset.business_criticality === "MISSION_CRITICAL"
  ) {
    return "HIGH";
  }
  if (asset.governance_tier === "TIER_2") {
    return "MEDIUM";
  }
  return "LOW";
}

/**
 * Evaluates a compiled StructuredRequirementSpec against the enterprise
 * TaxonomyConfiguration using dual-channel lexical + stemmed semantic scoring
 * and the Subsystem B deterministic extension matrix.
 */
export function evaluateCapabilityMatch(
  spec: StructuredRequirementSpec,
  taxonomy: TaxonomyConfiguration,
): CapabilityMatchResult {
  const specTokens = extractSpecTokens(spec);

  const scoredCandidates = taxonomy.technology_assets.map((asset) => {
    const assetTokens = extractAssetTokens(asset, taxonomy);
    const lexicalScore = computeOverlapRecall(specTokens.raw, assetTokens.raw);
    const semanticScore = computeOverlapRecall(
      specTokens.stemmed,
      assetTokens.stemmed,
    );
    const relevance = Math.min(
      1,
      Math.round((0.6 * semanticScore + 0.4 * lexicalScore) * 1000) / 1000,
    );

    return {
      asset,
      relevance,
      matchedCapabilityIds:
        assetTokens.matchedCapabilityIds.length > 0
          ? assetTokens.matchedCapabilityIds
          : [asset.asset_id],
    };
  });

  scoredCandidates.sort((a, b) => b.relevance - a.relevance);
  const top = scoredCandidates[0];
  const topScore = top?.relevance ?? 0;

  let suggestedAction: SuggestedAction;
  let rationale: string;

  if (!top || topScore < 0.4) {
    suggestedAction = "GREENFIELD";
    rationale = `No existing technology asset met the 0.40 relevance threshold (top score: ${topScore.toFixed(2)}). Recommending GREENFIELD build for '${spec.title}'.`;
  } else {
    const isLegacyOrExcel =
      top.asset.asset_type === "excel_model" ||
      top.asset.asset_type === "legacy_database" ||
      Boolean(top.asset.tags.hasVbaPassword);

    if (topScore >= 0.75 && isLegacyOrExcel) {
      suggestedAction = "HYBRID_INTEGRATION";
      rationale = `Matched '${top.asset.name}' (${top.asset.asset_id}) with relevance ${topScore.toFixed(2)}, but asset_type is '${top.asset.asset_type}'. Recommending HYBRID_INTEGRATION to wrap or migrate legacy logic safely.`;
    } else if (
      topScore >= 0.75 &&
      (top.asset.governance_tier === "TIER_1" ||
        top.asset.governance_tier === "TIER_2")
    ) {
      suggestedAction = "EXTEND";
      rationale = `Matched '${top.asset.name}' (${top.asset.asset_id}, ${top.asset.governance_tier}) with relevance ${topScore.toFixed(2)}. Recommending EXTEND to reuse existing enterprise capabilities.`;
    } else {
      suggestedAction = "HYBRID_INTEGRATION";
      rationale = `Partial match with '${top.asset.name}' (${top.asset.asset_id}) at relevance ${topScore.toFixed(2)}. Recommending HYBRID_INTEGRATION to bridge existing capabilities with new logic.`;
    }
  }

  const impactedSystems: ImpactedSystem[] = scoredCandidates
    .filter((c) => c.relevance >= 0.25)
    .slice(0, 5)
    .map((c) => ({
      system_id: c.asset.asset_id,
      relevance_score: c.relevance,
      matched_capabilities: c.matchedCapabilityIds,
      modification_scope: inferModificationScope(c.asset, spec),
      risk_level: inferRiskLevel(c.asset),
    }));

  const confidenceScore =
    suggestedAction === "GREENFIELD"
      ? Math.min(0.39, Math.round(topScore * 1000) / 1000)
      : Math.min(1, Math.round(topScore * 1000) / 1000);

  return CapabilityMatchResultSchema.parse({
    match_id: randomUUID(),
    spec_id: spec.spec_id,
    suggested_action: suggestedAction,
    confidence_score: confidenceScore,
    impacted_systems: impactedSystems,
    rationale,
  });
}
