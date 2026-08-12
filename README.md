# SkillGraph — Graph-powered career explorer

SkillGraph is a graph-backed career explorer for roles, skills, technologies, projects, companies, and learning resources.

## Why a graph database?

The useful questions are about connections: which skills a role requires, which skills are related, which projects demonstrate them, and which connected path can take a learner from a current skill toward a target role. These are multi-hop traversals. A relational schema can represent the entities, but would need several joins and relationship tables; Cypher expresses the traversals directly and keeps relationships first-class.

## Data model

```mermaid
graph LR
 Role -- REQUIRES --> Skill
 Skill -- RELATED_TO --> Skill
 Skill -- IMPLEMENTED_WITH --> Technology
 Project -- USES --> Technology
 Project -- DEMONSTRATES --> Skill
 Company -- HIRES_FOR --> Role
 Resource -- TEACHES --> Skill
```

## Stack
React + TypeScript + Vite, Express + TypeScript, official Neo4j JavaScript driver, CognoDB over Bolt.

## Setup

1. Create a free instance at https://console.cognodb.com/signup.
2. Copy its `bolt+s://...` URI and one-time password.
3. Create `server/.env` from `server/.env.example`.
4. Run:

```bash
npm install
npm run install:all
npm run seed
npm run dev
```

Client: `http://localhost:5173`. API: `http://localhost:4000`.

## Environment

```env
COGNODB_URI=bolt+s://YOUR-INSTANCE.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=YOUR_PASSWORD
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
```

Never commit credentials.

## Graph queries

Role requirements:
```cypher
MATCH (r:Role {name: $role})-[req:REQUIRES]->(s:Skill)
RETURN s.name AS skill, req.importance AS importance
ORDER BY CASE req.importance WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, s.name
```

Multi-hop traversal:
```cypher
MATCH (r:Role {name: $role})-[:REQUIRES]->(skill:Skill)-[:RELATED_TO*1..2]->(related:Skill)
RETURN DISTINCT related.name AS skill ORDER BY skill
```

Skill co-occurrence:
```cypher
MATCH (r:Role)-[:REQUIRES]->(s1:Skill), (r)-[:REQUIRES]->(s2:Skill)
WHERE s1.name < s2.name
RETURN s1.name AS skill1, s2.name AS skill2, count(r) AS roleCount
ORDER BY roleCount DESC LIMIT 20
```

All application queries are parameterized through the official Neo4j driver.

## API
`GET /api/health`, `/api/roles`, `/api/roles/:role`, `/api/roles/:role/graph`, `/api/skills/:skill`, `/api/search?q=`, `/api/insights/pairs`.

The API returns a normalized 503 when CognoDB is unavailable.

## Structure

```text
client/ React UI
server/ Express API + graph service
server/src/queries/ Cypher
scripts/ seed data
```

Hosted demo and screen recording should be added before final submission.