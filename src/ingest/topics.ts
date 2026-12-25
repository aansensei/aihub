const RULES: { topic: string; words: string[] }[] = [
  { topic: "agents", words: ["agent", "tool use", "mcp", "workflow"] },
  { topic: "reasoning", words: ["reason", "cot", "chain-of-thought", "think"] },
  { topic: "vision", words: ["vision", "image", "video", "multimodal", "diffusion"] },
  { topic: "speech", words: ["speech", "audio", "voice", "asr", "tts"] },
  { topic: "robotics", words: ["robot", "embodied", "manipulation"] },
  { topic: "systems", words: ["inference", "serving", "gpu", "latency", "throughput", "cuda"] },
  { topic: "safety", words: ["safety", "alignment", "jailbreak", "eval"] },
  { topic: "code", words: ["code", "software", "compiler", "program"] },
  { topic: "retrieval", words: ["rag", "retrieval", "embedding", "search"] },
  { topic: "training", words: ["pretrain", "fine-tune", "rlhf", "distill", "dataset"] },
];

export function inferTopics(text: string): string[] {
  const hay = text.toLowerCase();
  const hits = RULES.filter((rule) => rule.words.some((word) => hay.includes(word))).map((rule) => rule.topic);
  return hits.length ? hits.slice(0, 4) : ["general"];
}
