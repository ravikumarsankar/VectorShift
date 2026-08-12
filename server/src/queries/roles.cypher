// Parameterized role requirements
MATCH (r:Role {name: $role})-[req:REQUIRES]->(s:Skill)
RETURN s.name AS skill, req.importance AS importance
ORDER BY CASE req.importance WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, s.name;

// Multi-hop role -> skill -> related skill
MATCH (r:Role {name: $role})-[:REQUIRES]->(skill:Skill)-[:RELATED_TO*1..2]->(related:Skill)
RETURN DISTINCT related.name AS skill ORDER BY skill;
