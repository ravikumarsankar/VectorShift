// A graph-native co-occurrence analysis: skills commonly required together.
MATCH (r:Role)-[:REQUIRES]->(s1:Skill), (r)-[:REQUIRES]->(s2:Skill)
WHERE s1.name < s2.name
RETURN s1.name AS skill1, s2.name AS skill2, count(r) AS roleCount
ORDER BY roleCount DESC LIMIT 20;

// Find connected learning targets from a current skill to skills required by a role.
MATCH (start:Skill {name:$currentSkill}), (target:Role {name:$targetRole}),
      (target)-[:REQUIRES]->(required:Skill)
MATCH path = shortestPath((start)-[:RELATED_TO|IMPLEMENTED_WITH*..5]-(required))
RETURN required.name AS skill, length(path) AS distance
ORDER BY distance LIMIT 10;
