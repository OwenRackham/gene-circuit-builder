import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { initDatabase, getDatabase } from './db.js';
import { getLevelCount } from '../src/levels/levels.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize database
initDatabase();

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 20;
    const db = getDatabase();
    
    const scores = db.prepare(`
      SELECT nickname, maxLevel, updatedAt 
      FROM scores 
      ORDER BY maxLevel DESC, updatedAt ASC 
      LIMIT ?
    `).all(limit);
    
    const totalCount = db.prepare('SELECT COUNT(*) as count FROM scores').get().count;
    
    res.json({
      items: scores,
      levelCount: getLevelCount(),
      totalCount
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Submit score
app.post('/api/score', (req, res) => {
  try {
    const { nickname, maxLevel } = req.body;
    
    // Validation
    if (!nickname || typeof nickname !== 'string' || nickname.length < 2 || nickname.length > 16) {
      return res.status(400).json({ error: 'Nickname must be 2-16 characters' });
    }
    
    if (!maxLevel || typeof maxLevel !== 'number' || maxLevel < 1 || maxLevel > getLevelCount()) {
      return res.status(400).json({ error: `Max level must be between 1 and ${getLevelCount()}` });
    }
    
    // Simple offensive word filter (basic implementation)
    const offensiveWords = ['admin', 'root', 'system', 'test'];
    if (offensiveWords.some(word => nickname.toLowerCase().includes(word))) {
      return res.status(400).json({ error: 'Nickname contains inappropriate content' });
    }
    
    const db = getDatabase();
    
    // Check if nickname exists
    const existing = db.prepare('SELECT * FROM scores WHERE nickname = ?').get(nickname);
    
    if (existing) {
      // Update only if new maxLevel is higher
      if (maxLevel > existing.maxLevel) {
        db.prepare('UPDATE scores SET maxLevel = ?, updatedAt = CURRENT_TIMESTAMP WHERE nickname = ?')
          .run(maxLevel, nickname);
        res.json({ success: true, message: 'Score updated' });
      } else {
        res.json({ success: true, message: 'Score not updated (not higher)' });
      }
    } else {
      // Insert new score
      db.prepare('INSERT INTO scores (nickname, maxLevel) VALUES (?, ?)')
        .run(nickname, maxLevel);
      res.json({ success: true, message: 'Score recorded' });
    }
  } catch (error) {
    console.error('Error submitting score:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin endpoint for level validation
app.post('/api/admin/validate-level', (req, res) => {
  const adminToken = req.headers['x-admin-token'];
  
  if (adminToken !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // This would implement level validation logic
  res.json({ 
    message: 'Level validation endpoint - implementation needed',
    solvable: true 
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
app.listen(PORT, () => {
  console.log(`Gene Circuit Builder API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Leaderboard: http://localhost:${PORT}/api/leaderboard`);
});
