import fs from 'node:fs';
import path from 'node:path';

export interface DiagnosticEntry {
  id: string;
  category: string;
  symptom: string;
  keywords: string[];
  probableCauses: string[];
  repairGuide: string[];
  estimatedParts: string[];
  severity: 'critical' | 'warning' | 'info';
}

export interface DiagnosticMatch {
  entry: DiagnosticEntry;
  score: number;
}

interface IndexedEntry {
  entry: DiagnosticEntry;
  vector: Map<string, number>;
  norm: number;
}

const KB_PATH = path.resolve(process.cwd(), 'server/data/diagnostics-kb.json');

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9%]+/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1);
}

class LightweightVectorStore {
  private entries: DiagnosticEntry[] = [];
  private idf = new Map<string, number>();
  private index: IndexedEntry[] = [];
  private loaded = false;

  private load() {
    if (this.loaded) return;
    const raw = fs.readFileSync(KB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as { entries: DiagnosticEntry[] };
    this.entries = parsed.entries ?? [];

    const docCount = this.entries.length || 1;
    const df = new Map<string, number>();

    const docTokens = this.entries.map((entry) => {
      const text = [
        entry.category,
        entry.symptom,
        ...entry.keywords,
        ...entry.probableCauses,
      ].join(' ');
      const tokens = tokenize(text);
      const unique = new Set(tokens);
      for (const tok of unique) {
        df.set(tok, (df.get(tok) ?? 0) + 1);
      }
      return tokens;
    });

    for (const [term, count] of df.entries()) {
      this.idf.set(term, Math.log((docCount + 1) / (count + 1)) + 1);
    }

    this.index = this.entries.map((entry, idx) => {
      const vec = this.buildVector(docTokens[idx]);
      return {
        entry,
        vector: vec.map,
        norm: vec.norm,
      };
    });

    this.loaded = true;
  }

  private buildVector(tokens: string[]): { map: Map<string, number>; norm: number } {
    const tf = new Map<string, number>();
    for (const tok of tokens) {
      tf.set(tok, (tf.get(tok) ?? 0) + 1);
    }
    const map = new Map<string, number>();
    let sumSq = 0;
    for (const [term, count] of tf.entries()) {
      const weight = count * (this.idf.get(term) ?? 1);
      map.set(term, weight);
      sumSq += weight * weight;
    }
    return { map, norm: Math.sqrt(sumSq) || 1 };
  }

  public search(query: string, topK = 3, minScore = 0.08): DiagnosticMatch[] {
    this.load();
    const tokens = tokenize(query);
    if (tokens.length === 0) return [];

    const qVec = this.buildVector(tokens);
    const results: DiagnosticMatch[] = [];

    for (const item of this.index) {
      let dot = 0;
      for (const [term, qWeight] of qVec.map.entries()) {
        const dWeight = item.vector.get(term);
        if (dWeight !== undefined) {
          dot += qWeight * dWeight;
        }
      }
      const score = dot / (qVec.norm * item.norm);
      if (score >= minScore) {
        results.push({ entry: item.entry, score: Number(score.toFixed(4)) });
      }
    }

    results.sort((a, b) => b.score - a.score);
    return results.slice(0, topK);
  }

  public listAll(): DiagnosticEntry[] {
    this.load();
    return this.entries;
  }
}

export const diagnosticsVectorStore = new LightweightVectorStore();
