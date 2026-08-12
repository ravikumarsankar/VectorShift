import 'dotenv/config';
import neo4j from 'neo4j-driver';

const uri=process.env.COGNODB_URI, user=process.env.COGNODB_USERNAME, password=process.env.COGNODB_PASSWORD;
if(!uri||!user||!password) throw new Error('Missing CognoDB environment variables');
const driver=neo4j.driver(uri,neo4j.auth.basic(user,password));
const session=driver.session();

const roles=[
 ['Frontend Engineer','Builds accessible, performant web interfaces.',['JavaScript','TypeScript','React','CSS','Testing','Git','REST API']],
 ['Backend Engineer','Builds reliable services and APIs.',['JavaScript','TypeScript','Node.js','REST API','Databases','Testing','Git']],
 ['Full Stack Engineer','Owns product features across the stack.',['JavaScript','TypeScript','React','Node.js','REST API','Databases','Testing','Git']],
 ['DevOps Engineer','Automates delivery and infrastructure.',['Linux','Docker','Kubernetes','CI/CD','Cloud','Git','Monitoring']],
 ['Cloud Engineer','Designs scalable cloud infrastructure.',['Cloud','AWS','Docker','Kubernetes','Networking','Security']],
 ['AI Engineer','Builds AI-powered production systems.',['Python','Machine Learning','LLMs','APIs','Vector Databases','Docker','Cloud']]
];
const skills=['JavaScript','TypeScript','React','CSS','Testing','Git','REST API','Node.js','Databases','Docker','Kubernetes','CI/CD','Cloud','Linux','Monitoring','AWS','Networking','Security','Python','Machine Learning','LLMs','APIs','Vector Databases','GraphQL','Next.js','Redux'];
const tech=['React','TypeScript','Node.js','Docker','Kubernetes','AWS','GitHub Actions','GraphQL','PostgreSQL','Redis','OpenAI API','Neo4j'];
const projects=[['Analytics Dashboard',['React','TypeScript','GraphQL']],['Developer Platform',['React','Node.js','Docker']],['AI Assistant',['Python','LLMs','Vector Databases']],['Deployment Pipeline',['Docker','Kubernetes','CI/CD']]];
const companies=[['Acme Cloud','Cloud Engineer'],['Nova Labs','Frontend Engineer'],['Orbit Systems','Backend Engineer'],['Wexa Demo','AI Engineer']];
const resources=[['React Performance Guide','React'],['TypeScript Handbook','TypeScript'],['Docker Fundamentals','Docker'],['GraphQL Guide','GraphQL'],['Kubernetes Basics','Kubernetes'],['LLM Application Patterns','LLMs']];

try {
 await session.run('CREATE CONSTRAINT role_name IF NOT EXISTS FOR (n:Role) REQUIRE n.name IS UNIQUE');
 await session.run('CREATE CONSTRAINT skill_name IF NOT EXISTS FOR (n:Skill) REQUIRE n.name IS UNIQUE');
 await session.run('CREATE CONSTRAINT tech_name IF NOT EXISTS FOR (n:Technology) REQUIRE n.name IS UNIQUE');
 for(const [name,description,reqs] of roles) await session.run(`MERGE (r:Role {name:$name}) SET r.description=$description WITH r UNWIND $reqs AS skill MERGE (s:Skill {name:skill}) MERGE (r)-[rel:REQUIRES]->(s) SET rel.importance=CASE WHEN skill IN ['JavaScript','TypeScript','React','Node.js','Docker','Cloud','Python'] THEN 'high' ELSE 'medium' END`,{name,description,reqs});
 for(const name of skills) await session.run('MERGE (:Skill {name:$name})',{name});
 for(const name of tech) await session.run('MERGE (:Technology {name:$name})',{name});
 const related=[['JavaScript','TypeScript'],['TypeScript','React'],['React','Next.js'],['React','Redux'],['Node.js','REST API'],['REST API','APIs'],['Docker','Kubernetes'],['Kubernetes','Cloud'],['AWS','Cloud'],['Python','Machine Learning'],['Machine Learning','LLMs'],['LLMs','Vector Databases'],['Git','CI/CD'],['GraphQL','React'],['Testing','React']];
 for(const [a,b] of related) await session.run('MATCH (a:Skill {name:$a}),(b:Skill {name:$b}) MERGE (a)-[:RELATED_TO]-(b)',{a,b});
 const implementations=[['React','React'],['TypeScript','TypeScript'],['Node.js','Node.js'],['Docker','Docker'],['Kubernetes','Kubernetes'],['AWS','AWS'],['GraphQL','GraphQL'],['Git','GitHub Actions']];
 for(const [s,t] of implementations) await session.run('MATCH (s:Skill {name:$s}),(t:Technology {name:$t}) MERGE (s)-[:IMPLEMENTED_WITH]->(t)',{s,t});
 for(const [name,techs] of projects){await session.run('MERGE (p:Project {name:$name})',{name}); for(const t of techs) await session.run('MATCH (p:Project {name:$name}),(t:Technology {name:$t}) MERGE (p)-[:USES]->(t)',{name,t}); for(const s of techs) await session.run('MATCH (p:Project {name:$name}),(s:Skill {name:$s}) MERGE (p)-[:DEMONSTRATES {level:$level}]->(s)',{name,s,level:'strong'});}
 for(const [company,role] of companies) await session.run('MERGE (c:Company {name:$company}) WITH c MATCH (r:Role {name:$role}) MERGE (c)-[:HIRES_FOR]->(r)',{company,role});
 for(const [title,skill] of resources) await session.run('MERGE (r:Resource {name:$title}) WITH r MATCH (s:Skill {name:$skill}) MERGE (r)-[:TEACHES]->(s)',{title,skill});
 console.log('Seed complete');
} finally {await session.close(); await driver.close();}
