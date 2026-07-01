import dotenv from 'dotenv';
import app from './app';

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 CampusConnect Express server running on http://localhost:${PORT}`);
  console.log(`👉 Access health check at http://localhost:${PORT}/api/health`);
});

