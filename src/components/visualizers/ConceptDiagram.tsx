"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ConceptDiagramKind, ExecutionTraceStep } from "@/types/worlds";

interface ConceptDiagramProps {
  kind: ConceptDiagramKind;
  step: ExecutionTraceStep;
  languageLabel: string;
}

export function ConceptDiagram({
  kind,
  step,
  languageLabel,
}: ConceptDiagramProps) {
  const prefersReduced = useReducedMotion();
  const dur = prefersReduced ? 0 : 0.35;
  const activeStep = step.stepNumber;
  const activeIdx = step.activeIndex ?? Math.max(0, (activeStep - 1) % 4);
  const snapshotEntries = Object.entries(step.stateSnapshot ?? {});

  return (
    <div className="rounded-2xl border border-cyan-400/25 bg-[#040817] p-4">
      <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-cyan-300">
        <span>Visual Concept Diagram • {kind.replace("_", " ")}</span>
        <span className="text-slate-400">{languageLabel}</span>
      </div>

      {/* VARIABLES: Animated Memory Box with address, type, name, assigned value */}
      {kind === "variables" && (
        <svg viewBox="0 0 420 150" className="h-36 w-full" role="img" aria-label="Variable memory allocation diagram">
          <motion.rect
            x="24"
            y="24"
            width="160"
            height="102"
            rx="14"
            fill="#0b1536"
            stroke="#22D3EE"
            strokeWidth="2"
            initial={{ opacity: 0.4, scale: prefersReduced ? 1 : 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: dur }}
          />
          <text x="38" y="46" fill="#94A3B8" fontSize="10" fontFamily="monospace">
            ADDR: 0x1040 • NAMED BOX
          </text>
          <text x="38" y="72" fill="#E2E8F0" fontSize="15" fontWeight="bold" fontFamily="monospace">
            {snapshotEntries[0]?.[0] ?? "variable"}
          </text>
          <motion.rect
            x="38"
            y="84"
            width="132"
            height="28"
            rx="8"
            fill={activeStep >= 2 ? "#0e2b38" : "#070d22"}
            stroke={activeStep >= 2 ? "#34D399" : "#475569"}
            strokeWidth="1.5"
          />
          <text x="104" y="102" textAnchor="middle" fill="#67E8F9" fontSize="12" fontWeight="bold" fontFamily="monospace">
            {activeStep >= 2 ? (snapshotEntries[0]?.[1] ?? "Value Bound") : "uninitialized"}
          </text>

          <motion.path
            d="M196 75 H254"
            stroke="#A855F7"
            strokeWidth="2.5"
            strokeDasharray="4 4"
            animate={{ strokeDashoffset: activeStep >= 2 ? 0 : 16 }}
            transition={{ duration: dur }}
          />
          <polygon points="254,69 266,75 254,81" fill="#A855F7" />

          <rect x="272" y="34" width="124" height="82" rx="12" fill="#0c122d" stroke={activeStep >= 3 ? "#34D399" : "#6366F1"} strokeWidth="2" />
          <text x="334" y="58" textAnchor="middle" fill="#C084FC" fontSize="10" fontFamily="monospace">
            PROGRAM STATE
          </text>
          <text x="334" y="84" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="bold" fontFamily="monospace">
            {step.outputSoFar ? step.outputSoFar.slice(0, 18) : `Step ${activeStep} OK`}
          </text>
        </svg>
      )}

      {/* CONDITIONALS: Decision diamond flowchart highlighting TRUE vs FALSE */}
      {kind === "conditionals" && (
        <svg viewBox="0 0 420 155" className="h-36 w-full" role="img" aria-label="Conditional branch decision flowchart">
          <polygon
            points="125,22 215,75 125,128 35,75"
            fill="#11193b"
            stroke="#22D3EE"
            strokeWidth="2.2"
          />
          <text x="125" y="71" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="bold" fontFamily="monospace">
            Condition?
          </text>
          <text x="125" y="88" textAnchor="middle" fill="#67E8F9" fontSize="10" fontFamily="monospace">
            {activeStep >= 2 ? (step.activeBranch === "false" ? "FALSE" : "TRUE") : "Check"}
          </text>

          <path d="M215 75 L278 44" stroke={step.activeBranch !== "false" ? "#34D399" : "#475569"} strokeWidth="2.5" />
          <path d="M215 75 L278 108" stroke={step.activeBranch === "false" ? "#F43F5E" : "#475569"} strokeWidth="2.5" />

          <motion.rect
            x="282"
            y="22"
            width="118"
            height="44"
            rx="10"
            fill={step.activeBranch !== "false" ? "#063b2d" : "#0b1126"}
            stroke={step.activeBranch !== "false" ? "#34D399" : "#334155"}
            strokeWidth="2"
            animate={{ scale: step.activeBranch !== "false" && activeStep >= 2 && !prefersReduced ? 1.03 : 1 }}
            transition={{ duration: dur }}
          />
          <text x="341" y="42" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold" fontFamily="monospace">
            TRUE BRANCH
          </text>
          <text x="341" y="57" textAnchor="middle" fill="#E2E8F0" fontSize="9.5" fontFamily="monospace">
            Executes Path A
          </text>

          <rect
            x="282"
            y="88"
            width="118"
            height="44"
            rx="10"
            fill={step.activeBranch === "false" ? "#3f0c1d" : "#0b1126"}
            stroke={step.activeBranch === "false" ? "#FB7185" : "#334155"}
            strokeWidth="2"
          />
          <text x="341" y="108" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="bold" fontFamily="monospace">
            FALSE / ELSE
          </text>
          <text x="341" y="123" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
            Fallback Path B
          </text>
        </svg>
      )}

      {/* LOOPS: Iteration counter, body execution cycle & stop boundary */}
      {kind === "loops" && (
        <svg viewBox="0 0 420 150" className="h-36 w-full" role="img" aria-label="Loop iteration cycle diagram">
          {[0, 1, 2].map((idx) => {
            const highlighted = activeIdx === idx;
            return (
              <g key={idx}>
                <motion.rect
                  x={26 + idx * 96}
                  y="30"
                  width="76"
                  height="64"
                  rx="12"
                  fill={highlighted ? "#12264f" : "#090f24"}
                  stroke={highlighted ? "#22D3EE" : "#334155"}
                  strokeWidth={highlighted ? "2.4" : "1.5"}
                  animate={{ y: highlighted && !prefersReduced ? 24 : 30 }}
                  transition={{ duration: dur }}
                />
                <text x={64 + idx * 96} y="54" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
                  ITER {idx + 1}
                </text>
                <text x={64 + idx * 96} y="75" textAnchor="middle" fill={highlighted ? "#67E8F9" : "#CBD5E1"} fontSize="11" fontWeight="bold" fontFamily="monospace">
                  {idx < 2 ? "Update" : "Check End"}
                </text>
              </g>
            );
          })}
          <path d="M102 62 H122 M198 62 H218 M294 62 H318" stroke="#A855F7" strokeWidth="2.2" />
          <rect x="320" y="34" width="80" height="56" rx="12" fill={activeStep === 3 ? "#063b2d" : "#0b1126"} stroke={activeStep === 3 ? "#34D399" : "#475569"} strokeWidth="2" />
          <text x="360" y="58" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="bold" fontFamily="monospace">
            EXIT LOOP
          </text>
          <text x="360" y="75" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontFamily="monospace">
            Done
          </text>
          <text x="210" y="128" textAnchor="middle" fill="#C084FC" fontSize="11" fontFamily="monospace">
            {step.title}: {step.outputSoFar ? step.outputSoFar.slice(0, 32) : "Iterating cleanly"}
          </text>
        </svg>
      )}

      {/* ARRAYS: Indexed contiguous memory blocks [0][1][2][3] */}
      {kind === "arrays" && (
        <svg viewBox="0 0 420 145" className="h-36 w-full" role="img" aria-label="Indexed array memory blocks">
          {[0, 1, 2, 3].map((slot) => {
            const active = slot === activeIdx;
            return (
              <g key={slot}>
                <motion.rect
                  x={42 + slot * 84}
                  y="38"
                  width="76"
                  height="58"
                  rx="10"
                  fill={active ? "#132952" : "#090f25"}
                  stroke={active ? "#22D3EE" : "#475569"}
                  strokeWidth={active ? "2.5" : "1.5"}
                  animate={{ y: active && !prefersReduced ? 32 : 38 }}
                  transition={{ duration: dur }}
                />
                <text x={80 + slot * 84} y="28" textAnchor="middle" fill={active ? "#22D3EE" : "#94A3B8"} fontSize="11" fontWeight="bold" fontFamily="monospace">
                  idx [{slot}]
                </text>
                <text x={80 + slot * 84} y="71" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="bold" fontFamily="monospace">
                  el[{slot}]
                </text>
              </g>
            );
          })}
          <text x="210" y="126" textAnchor="middle" fill="#A855F7" fontSize="11" fontFamily="monospace">
            Contiguous O(1) index access • Active slot [{activeIdx}]
          </text>
        </svg>
      )}

      {/* POINTERS: Variable box + Pointer address reference arrow + dereference */}
      {kind === "pointers" && (
        <svg viewBox="0 0 420 150" className="h-36 w-full" role="img" aria-label="Pointer address reference and dereference diagram">
          <rect x="26" y="34" width="136" height="80" rx="12" fill="#13163b" stroke="#A855F7" strokeWidth="2" />
          <text x="94" y="56" textAnchor="middle" fill="#C084FC" fontSize="10" fontFamily="monospace">
            POINTER (ptr)
          </text>
          <text x="94" y="80" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="bold" fontFamily="monospace">
            0x7FF0
          </text>
          <text x="94" y="100" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="monospace">
            holds target addr
          </text>

          <motion.path
            d="M164 74 H244"
            stroke="#22D3EE"
            strokeWidth="2.8"
            animate={{ strokeOpacity: activeStep >= 2 ? 1 : 0.4 }}
            transition={{ duration: dur }}
          />
          <polygon points="244,68 256,74 244,80" fill="#22D3EE" />
          <text x="210" y="62" textAnchor="middle" fill="#67E8F9" fontSize="10" fontFamily="monospace">
            {activeStep >= 3 ? "*ptr deref" : "&target"}
          </text>

          <rect x="260" y="34" width="136" height="80" rx="12" fill={activeStep >= 3 ? "#063b2d" : "#0b1536"} stroke={activeStep >= 3 ? "#34D399" : "#22D3EE"} strokeWidth="2.2" />
          <text x="328" y="56" textAnchor="middle" fill="#67E8F9" fontSize="10" fontFamily="monospace">
            TARGET @ 0x7FF0
          </text>
          <text x="328" y="82" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="bold" fontFamily="monospace">
            {activeStep >= 3 ? "*ptr Value" : "Data Slot"}
          </text>
          <text x="328" y="102" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontFamily="monospace">
            {step.activeBranch === "true" ? "Valid Guard" : "Verify != NULL"}
          </text>
        </svg>
      )}

      {/* SQL TABLES: Relational table rows -> WHERE/GROUP filter -> result */}
      {kind === "sql_table" && (
        <svg viewBox="0 0 420 150" className="h-36 w-full" role="img" aria-label="SQL query filtering and projection diagram">
          <rect x="20" y="24" width="146" height="102" rx="10" fill="#091128" stroke="#38BDF8" strokeWidth="1.8" />
          <text x="93" y="42" textAnchor="middle" fill="#38BDF8" fontSize="10" fontWeight="bold" fontFamily="monospace">
            SOURCE TABLE
          </text>
          {[0, 1, 2].map((r) => (
            <rect
              key={r}
              x="30"
              y={52 + r * 22}
              width="126"
              height="16"
              rx="4"
              fill={r !== 1 || activeStep === 1 ? "#112247" : "#2a1220"}
              stroke={r !== 1 && activeStep >= 2 ? "#34D399" : "#334155"}
            />
          ))}

          <path d="M172 75 H226" stroke="#A855F7" strokeWidth="2.4" />
          <polygon points="226,69 238,75 226,81" fill="#A855F7" />
          <text x="205" y="64" textAnchor="middle" fill="#C084FC" fontSize="9.5" fontFamily="monospace">
            FILTER
          </text>

          <rect x="244" y="34" width="154" height="84" rx="10" fill="#062924" stroke="#2DD4BF" strokeWidth="2" />
          <text x="321" y="54" textAnchor="middle" fill="#5EEAD4" fontSize="10" fontWeight="bold" fontFamily="monospace">
            RESULT SET
          </text>
          <text x="321" y="78" textAnchor="middle" fill="#F8FAFC" fontSize="10.5" fontFamily="monospace">
            Matched &amp; Sorted
          </text>
          <text x="321" y="98" textAnchor="middle" fill="#99F6E4" fontSize="9.5" fontFamily="monospace">
            Projected Columns Only
          </text>
        </svg>
      )}

      {/* OTHER DOMAINS (functions, oop, web_dom, stack_queue, linked_list, tree_graph, data_types, operators) */}
      {![
        "variables",
        "conditionals",
        "loops",
        "arrays",
        "pointers",
        "sql_table",
      ].includes(kind) && (
        <svg viewBox="0 0 420 145" className="h-36 w-full" role="img" aria-label={`${kind} execution concept diagram`}>
          {[0, 1, 2].map((idx) => {
            const labels =
              kind === "functions"
                ? ["Arguments In", "Body Frame", "Return Out"]
                : kind === "oop"
                  ? ["Class Blueprint", "Object Instance", "Method Dispatch"]
                  : kind === "web_dom"
                    ? ["HTML Structure", "CSS Layout", "JS Events"]
                    : kind === "linked_list"
                      ? ["Node [data|next]", "Node [data|next]", "NULL End"]
                      : kind === "stack_queue"
                        ? ["Push / Enqueue", "Container Buffer", "Pop / Dequeue"]
                        : kind === "tree_graph"
                          ? ["Root / Start", "Visited Set", "Target Reached"]
                          : ["Input Values", "Rule / Transform", "Final Output"];
            const active = idx === Math.min(2, activeStep - 1);
            return (
              <g key={idx}>
                <motion.rect
                  x={18 + idx * 136}
                  y="36"
                  width="112"
                  height="64"
                  rx="12"
                  fill={active ? "#122650" : "#080f24"}
                  stroke={active ? "#22D3EE" : "#475569"}
                  strokeWidth={active ? "2.4" : "1.5"}
                  animate={{ y: active && !prefersReduced ? 30 : 36 }}
                  transition={{ duration: dur }}
                />
                <text x={74 + idx * 136} y="60" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
                  STEP {idx + 1}
                </text>
                <text x={74 + idx * 136} y="80" textAnchor="middle" fill={active ? "#67E8F9" : "#E2E8F0"} fontSize="10.5" fontWeight="bold" fontFamily="monospace">
                  {labels[idx]}
                </text>
                {idx < 2 && (
                  <path d={`M${132 + idx * 136} 68 H${152 + idx * 136}`} stroke="#A855F7" strokeWidth="2.2" />
                )}
              </g>
            );
          })}
          <text x="210" y="128" textAnchor="middle" fill="#6EE7B7" fontSize="10.5" fontFamily="monospace">
            {step.title}
          </text>
        </svg>
      )}
    </div>
  );
}
