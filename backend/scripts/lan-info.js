import os from 'node:os';
import QRCode from 'qrcode';

const port = process.env.FRONTEND_PORT || '5173';
const interfaces = Object.entries(os.networkInterfaces())
  .flatMap(([name, addresses]) => (addresses || [])
    .filter((address) => address.family === 'IPv4' && !address.internal)
    .map((address) => ({ name, address: address.address })));

if (interfaces.length === 0) {
  console.error('Aucune adresse IPv4 de réseau local détectée.');
  process.exitCode = 1;
} else {
  for (const { name, address } of interfaces) {
    const url = `http://${address}:${port}`;
    console.log(`\nCarte réseau : ${name}`);
    console.log(`Lien du site : ${url}`);
    console.log(`Adresse à saisir dans l’APK : http://${address}:5000`);
    console.log(await QRCode.toString(url, { type: 'terminal', small: true }));
  }
}
