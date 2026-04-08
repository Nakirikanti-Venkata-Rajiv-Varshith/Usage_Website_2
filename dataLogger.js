'use strict';


  // dataLogger.js — lightweight CSV read/write helper 

const fs   = require('fs');
const path = require('path');

const CSV_PATH = path.join(__dirname, 'usage_log.csv');

const HEADERS = [
  'timestamp', 'cpu',
  'ram_used_gb', 'ram_total_gb', 'ram_percent',
  'disk_percent', 'disk_used_gb', 'disk_total_gb',
  'gpu_load', 'gpu_temp', 'gpu_mem_percent',
  'cpu_temp',
];

      // Append one metrics snapshot to the CSV file. 


      // this function with no auto deleting stuff
// function logMetrics(metrics) {
//   try {
//     // Write header row if file doesn't exist yet
//     if (!fs.existsSync(CSV_PATH)) {
//       fs.writeFileSync(CSV_PATH, HEADERS.join(',') + '\n', 'utf8');
//     }
//     const row = HEADERS.map(h => metrics[h] ?? 0).join(',') + '\n';
//     fs.appendFileSync(CSV_PATH, row, 'utf8');
//   } catch (err) {
//     console.error('[DataLogger write]', err.message);
//   }
// }

             // --- NEW: The Counter Variable ---
   // This lives in the server's RAM and resets to 0 if the server restarts.
let updateCounter = 0;
function logMetrics(metrics) {
  try {
    const fileExists = fs.existsSync(CSV_PATH);
    
    if (!fileExists) {
      fs.writeFileSync(CSV_PATH, HEADERS.join(',') + '\n', 'utf8');
    }

    const row = HEADERS.map(h => metrics[h] ?? 0).join(',') + '\n';
    fs.appendFileSync(CSV_PATH, row, 'utf8');

    updateCounter++;

    //  TRIGGER PURGE AT 2000 
    if (updateCounter >= 2000) {
      const lines = fs.readFileSync(CSV_PATH, 'utf8').trim().split('\n');
      
      if (lines.length > 1000) {
        const header = lines[0];
        const last1000 = lines.slice(-1000);
        
        const newContent = [header, ...last1000].join('\n') + '\n';
        fs.writeFileSync(CSV_PATH, newContent, 'utf8');
        
        console.log(`🧹 Maintenance: Cleaned CSV after 2000 updates.`);
      }

      // Reset the counter back to zero
      updateCounter = 0; 
    }
  } catch (err) {
    console.error('[DataLogger write]', err.message);
  }
}


//  Return the last `n` rows from the CSV as an array of objects. 
function getHistory(n = 60) {
  try {
    if (!fs.existsSync(CSV_PATH)) return [];

    const lines   = fs.readFileSync(CSV_PATH, 'utf8').trim().split('\n').filter(Boolean);
    if (lines.length <= 1) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    return lines.slice(1).slice(-n).map(line => {
      const vals = line.split(',');
      const obj  = {};
      headers.forEach((h, i) => {
        const v = vals[i]?.trim();
        obj[h] = v !== undefined && v !== '' && !isNaN(v) ? Number(v) : v;
      });
      return obj;
    });
  } catch (err) {
    console.error('[DataLogger read]', err.message);
    return [];
  }
}

module.exports = { logMetrics, getHistory };
