const fs = require('fs');
const https = require('https');

https.get('https://raw.githubusercontent.com/nawafalqari/hisn-almuslim/master/hisn.json', (res) => {
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });
  res.on('end', () => {
    fs.writeFileSync('hisn.json', data);
    console.log('Downloaded hisn.json');
  });
}).on('error', (err) => {
  console.error(err);
});
