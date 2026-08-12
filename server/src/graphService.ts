import { driver } from './database.js';

export type QueryResult = { records: Array<Record<string, unknown>> };

export async function run<T extends Record<string, unknown>>(cypher: string, params: Record<string, unknown> = {}): Promise<T[]> {
  const session = driver.session();
  try {
    const result = await session.run(cypher, params);
    return result.records.map((record) => record.toObject() as T);
  } finally { await session.close(); }
}

export async function getRoles() {
  return run<{ name: string; description: string; skillCount: number }>(
    `MATCH (r:Role) OPTIONAL MATCH (r)-[:REQUIRES]->(s:Skill)
     RETURN r.name AS name, r.description AS description, count(s) AS skillCount ORDER BY r.name`
  );
}

export async function getRole(name: string) {
  const rows = await run<{ name: string; description: string; skills: unknown[] }>(
    `MATCH (r:Role {name: $name})
     OPTIONAL MATCH (r)-[req:REQUIRES]->(s:Skill)
     RETURN r.name AS name, r.description AS description,
            collect({name:s.name, importance:req.importance}) AS skills`, { name });
  return rows[0] ?? null;
}

export async function getRoleGraph(name: string) {
  const rows = await run<{ role: string; skills: unknown[]; related: unknown[] }>(
    `MATCH (r:Role {name:$name})
     OPTIONAL MATCH (r)-[req:REQUIRES]->(s:Skill)
     OPTIONAL MATCH (s)-[:RELATED_TO]->(related:Skill)
     RETURN r.name AS role,
       collect(DISTINCT {name:s.name, importance:req.importance, type:'Skill'}) AS skills,
       collect(DISTINCT {name:related.name, type:'RelatedSkill'}) AS related`, { name });
  return rows[0] ?? null;
}

export async function getSkill(name: string) {
  const rows = await run<{ skill: string; roles: unknown[]; related: unknown[]; projects: unknown[] }>(
    `MATCH (s:Skill {name:$name})
     OPTIONAL MATCH (r:Role)-[:REQUIRES]->(s)
     OPTIONAL MATCH (s)-[:RELATED_TO]-(related:Skill)
     OPTIONAL MATCH (p:Project)-[:DEMONSTRATES]->(s)
     RETURN s.name AS skill,
       collect(DISTINCT r.name) AS roles,
       collect(DISTINCT related.name) AS related,
       collect(DISTINCT p.name) AS projects`, { name });
  return rows[0] ?? null;
}

export async function search(query: string) {
  const q = query.trim();
  return run<{ name: string; type: string }>(
    `CALL {
       MATCH (n:Role) WHERE toLower(n.name) CONTAINS toLower($q) RETURN n.name AS name, 'Role' AS type
       UNION ALL MATCH (n:Skill) WHERE toLower(n.name) CONTAINS toLower($q) RETURN n.name AS name, 'Skill' AS type
       UNION ALL MATCH (n:Technology) WHERE toLower(n.name) CONTAINS toLower($q) RETURN n.name AS name, 'Technology' AS type
     } RETURN name,type ORDER BY type,name LIMIT 20`, { q });
}

export async function getSkillPairs() {
  return run<{ skill1: string; skill2: string; roleCount: number }>(
    `MATCH (r:Role)-[:REQUIRES]->(s1:Skill), (r)-[:REQUIRES]->(s2:Skill)
     WHERE s1.name < s2.name
     RETURN s1.name AS skill1, s2.name AS skill2, count(r) AS roleCount
     ORDER BY roleCount DESC LIMIT 20`);
}
