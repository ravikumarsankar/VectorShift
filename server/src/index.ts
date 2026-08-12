import express from 'express';
import cors from 'cors';
import { verifyDatabase, closeDatabase } from './database.js';
import { getRoles, getRole, getRoleGraph, getSkill, search, getSkillPairs } from './graphService.js';

const app = express();
const port = Number(process.env.PORT ?? 4000);
const origin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';
app.use(cors({ origin }));
app.use(express.json());

app.get('/api/health', async (_req,res) => {
  try { await verifyDatabase(); res.json({ status:'ok', database:'connected' }); }
  catch { res.status(503).json({ status:'error', database:'unavailable' }); }
});

const safe = (handler: express.RequestHandler): express.RequestHandler => async (req,res,next) => {
  try { await handler(req,res,next); } catch (error) { console.error(error); res.status(503).json({ error:'GRAPH_DATABASE_UNAVAILABLE', message:'The graph database is temporarily unavailable.' }); }
};

app.get('/api/roles', safe(async (_req,res) => res.json(await getRoles())));
app.get('/api/roles/:role', safe(async (req,res) => { const item=await getRole(req.params.role); item ? res.json(item) : res.status(404).json({error:'NOT_FOUND'}); }));
app.get('/api/roles/:role/graph', safe(async (req,res) => { const item=await getRoleGraph(req.params.role); item ? res.json(item) : res.status(404).json({error:'NOT_FOUND'}); }));
app.get('/api/skills/:skill', safe(async (req,res) => { const item=await getSkill(req.params.skill); item ? res.json(item) : res.status(404).json({error:'NOT_FOUND'}); }));
app.get('/api/search', safe(async (req,res) => res.json(await search(String(req.query.q ?? '')))));
app.get('/api/insights/pairs', safe(async (_req,res) => res.json(await getSkillPairs())));

app.listen(port, () => console.log(`SkillGraph API listening on ${port}`));
process.on('SIGTERM', async () => { await closeDatabase(); process.exit(0); });
