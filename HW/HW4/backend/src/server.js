import express from 'express';

const app = express();
const host = '127.0.0.1';
const port = Number(process.env.PORT ?? 3004);

const server = app.listen(port, host);
server.on('listening', () => {
  console.log(`HW4 backend scaffold listening on http://${host}:${server.address().port}`);
});
