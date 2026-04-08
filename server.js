'use strict';

  // Usage_Website — Express API Server

const express = require('express');
const cors    = require('cors');
const os      = require('os');                    // built-in — used for RAM & platform info
const si      = require('systeminformation');
const { spawn } = require('child_process');
const path    = require('path');
const fs      = require('fs');
const { logMetrics, getHistory } = require('./dataLogger');

const app  = express();
const PORT = 3001;  
// choosen this Port caz i like it 😁and  we also configer this in our vite so froentend caz talk with this

app.use(cors());
app.use(express.json());

                        //  Collect Metrics Data  🤖 the Data Provider of our model 

async function fetchMetrics() {

  //  RAM — via Node.js os module 
  const totalRamBytes = os.totalmem();
  const freeRamBytes  = os.freemem();
  const usedRamBytes  = totalRamBytes - freeRamBytes;
  const ramPercent    = Math.round((usedRamBytes / totalRamBytes) * 100);
  const ramUsedGB     = +(usedRamBytes  / 1_073_741_824).toFixed(2);
  const ramTotalGB    = +(totalRamBytes / 1_073_741_824).toFixed(2);

                     //  CPU / Disk / GPU / Temp — via systeminformation 

  // doing namakarnam 🤣 for my variables to store system information 😒

  const [cpuLoad, fsData, gpuData, tempData] = await Promise.allSettled([
    si.currentLoad(),
    si.fsSize(),
    si.graphics(),
    si.cpuTemperature(),
  ]);

                            // CPU % (cpuLoad is our variable)

  const cpuPercent = cpuLoad.status === 'fulfilled'
    ? Math.round(cpuLoad.value.currentLoad || 0)
    : 0;


                       // Disk take largest partition one (fsData is our variable)

  let diskPercent = 0, diskUsedGB = 0, diskTotalGB = 0;
  if (fsData.status === 'fulfilled' && fsData.value.length > 0) {
    const disks = fsData.value.filter(d => d.size > 1_000_000_000);
    const main  = disks.find(d =>
      d.mount === '/' ||
      d.mount.toUpperCase().startsWith('C')
    ) || disks[0] || fsData.value[0];

    diskPercent = Math.round(main.use  || 0);
    diskUsedGB  = +((main.used || 0) / 1_073_741_824).toFixed(0);
    diskTotalGB = +((main.size || 0) / 1_073_741_824).toFixed(0);
  }

                      // GPU  ** The star 🌟 of our prediction (gpuData our variable)

  let gpuLoad = 0, gpuTemp = 0, gpuMemPercent = 0, gpuName = 'N/A';
  if (gpuData.status === 'fulfilled' && gpuData.value.controllers?.length > 0) {
    const gpu   = gpuData.value.controllers[0];
    gpuLoad      = Math.round(gpu.utilizationGpu || 0);
    gpuTemp      = Math.round(gpu.temperatureGpu || 0);
    gpuName      = gpu.model || 'GPU';
    if (gpu.memoryTotal && gpu.memoryUsed) {
      gpuMemPercent = Math.round((gpu.memoryUsed / gpu.memoryTotal) * 100);
    }
  }

                        // CPU Temperature (tempData is our variable here)
  let cpuTemp = 0;
  if (tempData.status === 'fulfilled') {
    cpuTemp = Math.round(tempData.value.main || 0);
  }

  return {
    timestamp:       Date.now(),
    cpu:             cpuPercent,
    ram_used_gb:     ramUsedGB,
    ram_total_gb:    ramTotalGB,
    ram_percent:     ramPercent,
    disk_percent:    diskPercent,
    disk_used_gb:    diskUsedGB,
    disk_total_gb:   diskTotalGB,
    gpu_load:        gpuLoad,
    gpu_temp:        gpuTemp,
    gpu_mem_percent: gpuMemPercent,
    gpu_name:        gpuName,
    cpu_temp:        cpuTemp,
    platform:        os.platform(),
    arch:            os.arch(),
    cpu_model:       os.cpus()[0]?.model || 'Unknown CPU',
    cpu_cores:       os.cpus().length,
  };
}

// CSV Logging every 5 s automatic
setInterval(async () => {
  try {
    logMetrics(await fetchMetrics());
  } catch (err) {
    console.error('[Logger]', err.message);
  }
}, 5000);

                                 //  Routes 💘 of our model 🤖 It's the Manager 

app.get('/api/metrics', async (req, res) => {
  try {
    res.json(await fetchMetrics());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/history', (req, res) => {
  try {
    res.json(getHistory(60));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/predict', (req, res) => {
  const scriptPath = path.join(__dirname, 'predict.py');
  const csvPath    = path.join(__dirname, 'usage_log.csv');

  const proc = spawn('python', [scriptPath, csvPath], { shell: true });
  let out = '', errOut = '';

  proc.stdout.on('data', d => { out    += d.toString(); });
  proc.stderr.on('data', d => { errOut += d.toString(); });

  proc.on('close', code => {
    if (code !== 0) {
      console.error('[Predict]', errOut);
      return res.status(500).json({ error: errOut || 'Python failed', predictions: [], history: [] });
    }
    try {
      res.json(JSON.parse(out));
    } catch {
      res.status(500).json({ error: 'Invalid JSON from predict.py' });
    }
  });

  proc.on('error', e =>
    res.status(500).json({ error: `Python not found: ${e.message}`, predictions: [], history: [] })
  );
});


//  Serve built React app 
const staticPath = path.join(__dirname, 'dist');
app.use(express.static(staticPath));

// 2. The "Catch-all" - must be AFTER API routes
// This syntax is safe for Express 5
app.get(/^(?!\/api).+/, (req, res) => {
  const indexFile = path.join(staticPath, 'index.html');
  if (fs.existsSync(indexFile)) {
    res.sendFile(indexFile);
  } else {
    res.status(404).send('Frontend build (dist) not found. Build may have failed.');
  }
});

                                      //  Starting Server
app.listen(PORT, () => {
  console.log(`\n🚀  Usage_Website API   →  http://localhost:${PORT}`);
  console.log(`📊  /api/metrics        →  live hardware stats`);
  console.log(`📜  /api/history        →  CSV history (last 60 rows)`);
  console.log(`🔮  /api/predict        →  ML forecast (next 60 min)\n`);
});