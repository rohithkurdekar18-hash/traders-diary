import { defineConfig, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';

function excelDbPlugin(): Plugin {
  const dataDir = path.resolve(__dirname, 'data');
  const excelPath = path.join(dataDir, 'Traders_Diary_Database.xlsx');

  const attachMiddleware = (middlewares: any) => {
    middlewares.use('/api/excel-db', (req: any, res: any, next: any) => {
      if (req.method === 'GET') {
        try {
          if (!fs.existsSync(excelPath)) {
            res.statusCode = 204;
            res.end();
            return;
          }
          const buf = fs.readFileSync(excelPath);
          res.statusCode = 200;
          res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          );
          res.end(buf);
        } catch (err: any) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err?.message || 'Failed to read Excel database' }));
        }
        return;
      }

      if (req.method === 'POST') {
        const chunks: Buffer[] = [];
        req.on('data', (chunk: Buffer) => chunks.push(chunk));
        req.on('end', () => {
          try {
            if (!fs.existsSync(dataDir)) {
              fs.mkdirSync(dataDir, { recursive: true });
            }
            const buffer = Buffer.concat(chunks);
            fs.writeFileSync(excelPath, buffer);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(
              JSON.stringify({
                ok: true,
                path: 'data/Traders_Diary_Database.xlsx',
                size: buffer.length,
                updatedAt: new Date().toISOString(),
              })
            );
          } catch (err: any) {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: err?.message || 'Failed to write Excel database' }));
          }
        });
        return;
      }

      next();
    });
  };

  return {
    name: 'excel-db-middleware',
    configureServer(server) {
      attachMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), excelDbPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('xlsx')) return 'vendor-xlsx';
            if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
            if (id.includes('jspdf') || id.includes('html2canvas')) return 'vendor-pdf';
            if (id.includes('react') || id.includes('scheduler') || id.includes('zustand')) {
              return 'vendor-react';
            }
          }
        },
      },
    },
  },
});
